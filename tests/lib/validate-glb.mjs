// Shared GLB validator (ADR-006).
// Parses a binary glTF, walks the scene graph and returns structured facts plus
// a list of hard failures. Every E-series asset test reuses this so the rules
// cannot drift between assets.
import fs from 'node:fs';
import path from 'node:path';

export function parseGlb(file) {
  const buf = fs.readFileSync(file);
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('not a GLB: bad magic');
  if (buf.readUInt32LE(4) !== 2) throw new Error('not glTF 2.0');
  const total = buf.readUInt32LE(8);
  if (total !== buf.length) throw new Error(`declared length ${total} != file length ${buf.length}`);
  let offset = 12;
  let json = null;
  const chunks = [];
  while (offset < buf.length) {
    const len = buf.readUInt32LE(offset);
    const type = buf.readUInt32LE(offset + 4);
    const start = offset + 8;
    if (type === 0x4e4f534a) json = JSON.parse(buf.subarray(start, start + len).toString('utf8'));
    else if (type === 0x004e4942) chunks.push({ start, len });
    offset = start + len;
  }
  if (!json) throw new Error('no JSON chunk');
  return { buf, json, bin: chunks[0] ? buf.subarray(chunks[0].start, chunks[0].start + chunks[0].len) : null };
}

function readAccessor({ json, bin }, index) {
  const acc = json.accessors[index];
  const view = json.bufferViews[acc.bufferView];
  const comps = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[acc.type];
  const bytes = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }[acc.componentType];
  const stride = view.byteStride ?? comps * bytes;
  const base = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const out = new Array(acc.count);
  for (let i = 0; i < acc.count; i += 1) {
    const at = base + i * stride;
    const row = [];
    for (let c = 0; c < comps; c += 1) {
      const o = at + c * bytes;
      switch (acc.componentType) {
        case 5126: row.push(bin.readFloatLE(o)); break;
        case 5125: row.push(bin.readUInt32LE(o)); break;
        case 5123: row.push(bin.readUInt16LE(o)); break;
        case 5121: row.push(bin.readUInt8(o)); break;
        case 5122: row.push(bin.readInt16LE(o)); break;
        default: row.push(bin.readInt8(o));
      }
    }
    out[i] = comps === 1 ? row[0] : row;
  }
  return out;
}

/** Name -> node index, and parent -> children, for hierarchy assertions. */
export function indexNodes(json) {
  const byName = new Map();
  const parent = new Array(json.nodes.length).fill(null);
  json.nodes.forEach((n, i) => {
    if (n.name) {
      if (!byName.has(n.name)) byName.set(n.name, []);
      byName.get(n.name).push(i);
    }
    for (const c of n.children ?? []) parent[c] = i;
  });
  return { byName, parent };
}

export function pathOf(json, parent, index) {
  const names = [];
  let at = index;
  while (at !== null && at !== undefined) {
    names.unshift(json.nodes[at].name ?? `#${at}`);
    at = parent[at];
  }
  return names.join('/');
}

/**
 * Validates a single room GLB.
 * @param {string} file
 * @param {object} spec
 * @param {string} spec.assetName      e.g. "e10-pink-teddy-house-room-01-living-room-v001"
 * @param {string} spec.rootName       e.g. "E10_PinkTeddyHouse"
 * @param {string} spec.roomName       e.g. "Room_01_LivingRoom"
 * @param {string[]} spec.requiredNodes
 * @param {string[]} spec.furnitureNodes   must NOT be children of Architecture
 * @param {string[]} [spec.features] E10 feature contracts; defaults to the Room 1 checks
 * @param {number} spec.maxTriangles
 * @param {[number,number,number]} spec.minSize  metres
 * @param {[number,number,number]} spec.maxSize
 * @param {number} [spec.maxTextureSize]
 */
export function validateRoomGlb(file, spec) {
  const parsed = parseGlb(file);
  const { json, bin } = parsed;
  const fail = [];
  const info = {};
  const { byName, parent } = indexNodes(json);
  // Room 1 remains the default profile; other rooms declare only the feature
  // contracts they actually own (for example, Room 2 has no fireplace or doors).
  const features = new Set(spec.features ?? ['fireplace', 'openings', 'pinkTeddy']);

  // --- file + structure --------------------------------------------------
  info.fileName = path.basename(file);
  info.fileSize = fs.statSync(file).size;
  if (info.fileName !== `${spec.assetName}.glb`) fail.push(`file name must be ${spec.assetName}.glb`);
  // ADR-008: 10 MB is the LFS threshold, so an asset under it can stay a plain
  // Git object. The per-room soft budget lives in performance-budget.md.
  if (info.fileSize > 10 * 1024 * 1024) {
    fail.push(`room GLB is ${(info.fileSize / 1e6).toFixed(2)} MB — over the 10 MB line, needs Git LFS (ADR-008)`);
  }

  // --- roots -------------------------------------------------------------
  const sceneRoots = json.scenes[json.scene ?? 0].nodes.map((i) => json.nodes[i].name);
  if (sceneRoots.length !== 1 || sceneRoots[0] !== spec.rootName) {
    fail.push(`scene root must be exactly "${spec.rootName}", found ${JSON.stringify(sceneRoots)}`);
  }
  const rootIdx = byName.get(spec.rootName)?.[0];
  if (rootIdx === undefined) fail.push(`missing root node ${spec.rootName}`);
  const roomIdx = byName.get(spec.roomName)?.[0];
  if (roomIdx === undefined) fail.push(`missing room node ${spec.roomName}`);
  else if (parent[roomIdx] !== rootIdx) fail.push(`${spec.roomName} must be a direct child of ${spec.rootName}`);

  // --- duplicates --------------------------------------------------------
  const dupes = [...byName.entries()].filter(([, v]) => v.length > 1).map(([k]) => k);
  if (dupes.length) fail.push(`duplicate node names: ${dupes.join(', ')}`);
  info.nodeCount = json.nodes.length;

  // --- required architecture --------------------------------------------
  info.requiredNodes = {};
  for (const n of spec.requiredNodes) {
    const idx = byName.get(n)?.[0];
    info.requiredNodes[n] = idx !== undefined;
    if (idx === undefined) { fail.push(`missing required node ${n}`); continue; }
    const p = pathOf(json, parent, idx);
    info.requiredNodes[n] = p;
    if (!p.startsWith(`${spec.rootName}/${spec.roomName}/`)) {
      fail.push(`node ${n} is not under ${spec.roomName} (path ${p})`);
    }
  }

  // --- opt-in feature contracts -----------------------------------------
  if (features.has('fireplace')) {
    const fireplace = byName.get('Fireplace')?.[0];
    if (fireplace === undefined) fail.push('the fireplace must be its own node');
    else {
      for (const part of ['Masonry', 'Hearth', 'Mantel', 'Firebox', 'FireElements']) {
        if (!byName.get(part)) fail.push(`fireplace part ${part} missing`);
      }
    }
  }
  if (features.has('openings')) {
    if (!byName.get('Door')) fail.push('no Door grouping node');
    if (!byName.get('Windows')) fail.push('no Windows grouping node');
    if (!byName.get('WindowFrames')) fail.push('no WindowFrames grouping node');
    const leaves = [...byName.keys()].filter((k) => k.startsWith('WindowLeaf_'));
    if (leaves.length < 3) fail.push(`expected several hinged window leaves, found ${leaves.length}`);
  }

  // --- furniture not merged into the shell ------------------------------
  const archIdx = byName.get('Architecture')?.[0];
  if (archIdx === undefined) fail.push('no Architecture node');
  info.furniture = {};
  for (const n of spec.furnitureNodes) {
    const idx = byName.get(n)?.[0];
    info.furniture[n] = idx !== undefined;
    if (idx === undefined) fail.push(`missing furniture node ${n}`);
    else {
      // walk up: must not sit under Architecture
      let at = parent[idx];
      let underArch = false;
      while (at !== null && at !== undefined) {
        if (at === archIdx) underArch = true;
        at = parent[at];
      }
      if (underArch) fail.push(`furniture ${n} is merged into Architecture`);
    }
  }
  if (features.has('pinkTeddy')) {
    const teddy = byName.get('PinkTeddy')?.[0];
    if (teddy === undefined) fail.push('Pink Teddy must be an independent object');
  }

  // --- materials --------------------------------------------------------
  info.materialCount = json.materials?.length ?? 0;
  if (!info.materialCount) fail.push('no materials');
  const used = new Set();
  let triangles = 0;
  let vertices = 0;
  const positions = [];
  let badNumbers = 0;
  let badIndex = 0;

  for (const mesh of json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (prim.material === undefined) fail.push(`mesh ${mesh.name} has a primitive with no material`);
      else used.add(prim.material);
      const pos = readAccessor(parsed, prim.attributes.POSITION);
      vertices += pos.length;
      positions.push(...pos);
      for (const v of pos) {
        if (!Number.isFinite(v[0]) || !Number.isFinite(v[1]) || !Number.isFinite(v[2])) badNumbers += 1;
      }
      const idx = prim.indices !== undefined ? readAccessor(parsed, prim.indices) : null;
      triangles += (idx ? idx.length : pos.length) / 3;
      if (idx) {
        for (const i of idx) if (i >= pos.length) badIndex += 1;
      }
    }
  }
  info.triangles = triangles;
  info.vertices = vertices;
  if (badNumbers) fail.push(`${badNumbers} non-finite vertex components`);
  if (badIndex) fail.push(`${badIndex} indices point past the end of their vertex buffer`);
  if (triangles > spec.maxTriangles) fail.push(`${triangles} triangles over budget ${spec.maxTriangles}`);
  for (let m = 0; m < info.materialCount; m += 1) {
    if (!used.has(m)) fail.push(`material ${json.materials[m].name} is unused`);
  }

  // --- bounds -----------------------------------------------------------
  if (positions.length) {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (const p of positions) for (let k = 0; k < 3; k += 1) {
      min[k] = Math.min(min[k], p[k]);
      max[k] = Math.max(max[k], p[k]);
    }
    info.bounds = { min, max, size: max.map((v, k) => v - min[k]) };
    const size = info.bounds.size;
    if (size.some((s) => !Number.isFinite(s) || s <= 0)) fail.push('degenerate bounding box');
    for (let k = 0; k < 3; k += 1) {
      if (size[k] < spec.minSize[k]) fail.push(`bounding box ${size[k].toFixed(2)} m is smaller than expected`);
      if (size[k] > spec.maxSize[k]) fail.push(`bounding box ${size[k].toFixed(2)} m is larger than expected`);
    }
  }

  // --- textures ---------------------------------------------------------
  info.images = [];
  info.textureBytes = 0;
  for (const img of json.images ?? []) {
    const view = json.bufferViews[img.bufferView];
    info.textureBytes += view.byteLength;
    if (img.uri) fail.push(`image ${img.name ?? ''} uses an external URI (${img.uri}); textures must be embedded`);
    if (img.bufferView === undefined) fail.push('image without a buffer view');
    // PNG / JPEG header sniffing for the pixel size, so the size limit is real
    const at = view.byteOffset ?? 0;
    let w = 0;
    let h = 0;
    if (bin[at] === 0x89 && bin[at + 1] === 0x50) {
      w = bin.readUInt32BE(at + 16);
      h = bin.readUInt32BE(at + 20);
    } else if (bin[at] === 0xff && bin[at + 1] === 0xd8) {
      let p = at + 2;
      while (p < at + view.byteLength) {
        if (bin[p] !== 0xff) { p += 1; continue; }
        const marker = bin[p + 1];
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          h = bin.readUInt16BE(p + 5);
          w = bin.readUInt16BE(p + 7);
          break;
        }
        p += 2 + bin.readUInt16BE(p + 2);
      }
    }
    info.images.push({ bytes: view.byteLength, w, h });
    if (!w || !h) fail.push('could not read an embedded image size');
    else if (Math.max(w, h) > (spec.maxTextureSize ?? 1024)) {
      fail.push(`embedded texture ${w}x${h} exceeds the ${spec.maxTextureSize ?? 1024} px limit`);
    }
  }
  info.textureCount = info.images.length;

  // --- animations -------------------------------------------------------
  info.animations = (json.animations ?? []).map((a) => ({
    name: a.name,
    targets: a.channels.length,
    valid: a.channels.every((c) => json.nodes[c.target.node]),
  }));
  for (const a of info.animations) if (!a.valid) fail.push(`animation ${a.name} targets a missing node`);

  // --- extras -----------------------------------------------------------
  const metaIdx = byName.get('Metadata')?.[0];
  if (metaIdx === undefined) fail.push('no Metadata node');
  else if (!json.nodes[metaIdx].extras?.assetId) fail.push('Metadata node has no assetId');

  info.extensions = json.extensionsUsed ?? [];
  return { ok: fail.length === 0, fail, info, json };
}
