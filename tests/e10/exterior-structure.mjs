#!/usr/bin/env node
// E10 · exterior regression/acceptance evidence (ADR-006).
// Run: node tests/e10/exterior-structure.mjs
// The complete wall shell remains Room 1-owned. This test checks the exterior
// finish package against E10-B0 and the two approved room GLBs.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { E10_B0 as B } from '../../e10/spec/envelope.mjs';
import { validateRoomGlb, parseGlb, indexNodes, pathOf } from '../lib/validate-glb.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const asset = 'e10-pink-teddy-house-exterior-v001';
const glb = path.join(repo, 'e10/assets', `${asset}.glb`);
const generator = path.join(repo, 'e10/exterior/exterior.mjs');
const room1Glb = path.join(repo, 'e10/assets/e10-pink-teddy-house-room-01-living-room-v001.glb');
const room2Glb = path.join(repo, 'e10/assets/e10-pink-teddy-house-room-02-loft-bedroom-v001.glb');
const sourceAudit = path.join(repo, 'docs/design/winter-town/exterior-reference-audit.md');
const textureManifestPath = path.join(repo, 'e10/exterior/texture-manifest.json');

const checks = [];
function check(name, fn) {
  try {
    const detail = fn();
    checks.push({ name, ok: true, detail });
  } catch (error) {
    checks.push({ name, ok: false, detail: error.message });
  }
}
function assert(condition, message) {
  if (!condition) throw new Error(message);
}
function near(a, b, eps = 1e-3) {
  return Math.abs(a - b) <= eps;
}
function readPositions(parsed, accessorIndex) {
  const accessor = parsed.json.accessors[accessorIndex];
  const view = parsed.json.bufferViews[accessor.bufferView];
  const stride = view.byteStride ?? 12;
  const base = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const out = [];
  for (let i = 0; i < accessor.count; i += 1) {
    const at = base + i * stride;
    out.push([
      parsed.bin.readFloatLE(at),
      parsed.bin.readFloatLE(at + 4),
      parsed.bin.readFloatLE(at + 8),
    ]);
  }
  return out;
}
function meshBounds(parsed, nodeIndex) {
  const node = parsed.json.nodes[nodeIndex];
  assert(node?.mesh !== undefined, `node ${node?.name ?? nodeIndex} has no geometry`);
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const primitive of parsed.json.meshes[node.mesh].primitives) {
    const a = parsed.json.accessors[primitive.attributes.POSITION];
    for (let k = 0; k < 3; k += 1) {
      min[k] = Math.min(min[k], a.min[k]);
      max[k] = Math.max(max[k], a.max[k]);
    }
  }
  return { min, max };
}
function positionsInNode(parsed, index, includeDescendants = false) {
  const json = parsed.json;
  const out = [];
  const visit = (i) => {
    const n = json.nodes[i];
    if (n.mesh !== undefined) {
      for (const primitive of json.meshes[n.mesh].primitives) {
        out.push(...readPositions(parsed, primitive.attributes.POSITION));
      }
    }
    if (includeDescendants) for (const child of n.children ?? []) visit(child);
  };
  visit(index);
  return out;
}
function boundsOfPoints(points) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const p of points) for (let k = 0; k < 3; k += 1) {
    min[k] = Math.min(min[k], p[k]);
    max[k] = Math.max(max[k], p[k]);
  }
  return { min, max };
}
function nodeIndex(parsed, name) {
  const matches = indexNodes(parsed.json).byName.get(name) ?? [];
  assert(matches.length === 1, `${name} must occur exactly once; found ${matches.length}`);
  return matches[0];
}
function sourceSha(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
function sourceShaFromBuffer(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

const spec = {
  assetName: asset,
  rootName: 'E10_PinkTeddyHouse',
  roomName: 'Exterior',
  requiredNodes: [
    'Architecture', 'Roof', 'MainRoof', 'MainRoof_WestSlope', 'MainRoof_EastSlope',
    'MainRoofRafters', 'RoofTrim', 'Chimney', 'ChimneyShaft', 'ChimneyCap',
    'FrontPorch', 'PorchDeck', 'PorchRoof', 'PorchPosts', 'StonePiers', 'PorchSteps',
    'Openings', 'OpeningAlignment', 'Door_S1', 'DoorLeaf_S1',
    'Window_S2', 'Window_S3', 'Window_S4', 'Window_N1', 'Window_E1',
    'FacadeDetails', 'GableTimber', 'Snow', 'MainRoofSnow', 'Icicles', 'Metadata',
  ],
  furnitureNodes: [],
  features: [],
  maxTriangles: 260000,
  minSize: [8.7, 8.2, 8.4],
  maxSize: [9.5, 8.6, 9.3],
  maxTextureSize: 1024,
};

let result;
let exterior;
let exteriorIndex;
let exteriorParent;
let room1;
let room1Index;
let room2;
let room2Index;

check('GLB parses and passes shared validation', () => {
  assert(fs.existsSync(glb), `missing ${path.relative(repo, glb)}`);
  result = validateRoomGlb(glb, spec);
  assert(result.ok, result.fail.join('; '));
  const parsed = parseGlb(glb);
  const roots = parsed.json.scenes[parsed.json.scene ?? 0].nodes.map((i) => parsed.json.nodes[i].name);
  assert(roots.length === 1 && roots[0] === 'E10_PinkTeddyHouse', `unexpected root list ${JSON.stringify(roots)}`);
  exterior = parsed;
  const idx = indexNodes(parsed.json);
  exteriorIndex = idx.byName.get('Exterior')?.[0];
  exteriorParent = idx.parent;
  assert(exteriorIndex !== undefined && idx.parent[exteriorIndex] === idx.byName.get('E10_PinkTeddyHouse')?.[0],
    'Exterior must be a direct child of the single E10 root');
  return `${result.info.nodeCount} nodes · ${Math.round(result.info.triangles)} tris · ${result.info.materialCount} materials · ${result.info.textureCount} embedded images`;
});

check('semantic exterior hierarchy and required building parts exist', () => {
  assert(exterior, 'exterior GLB was not parsed');
  const { byName, parent } = indexNodes(exterior.json);
  for (const name of spec.requiredNodes) {
    const idx = byName.get(name)?.[0];
    assert(idx !== undefined, `missing ${name}`);
    const p = pathOf(exterior.json, parent, idx);
    assert(p.startsWith('E10_PinkTeddyHouse/Exterior/'), `${name} lies outside Exterior (${p})`);
  }
  for (const forbidden of ['Room_01_LivingRoom', 'Room_02_LoftBedroom', 'Walls', 'Floor', 'Ceiling', 'Stair']) {
    assert(!byName.has(forbidden), `exterior duplicates room-owned ${forbidden}`);
  }
  return `${spec.requiredNodes.length} semantic nodes; no duplicate room shell`;
});

check('six E10-B0 openings have exterior counterparts with exact recorded coordinates', () => {
  assert(exterior, 'exterior GLB was not parsed');
  room1 = parseGlb(room1Glb);
  room1Index = indexNodes(room1.json);
  room2 = parseGlb(room2Glb);
  room2Index = indexNodes(room2.json);
  const byName = indexNodes(exterior.json).byName;
  const alignmentIndex = byName.get('OpeningAlignment')?.[0];
  assert(alignmentIndex !== undefined, 'missing OpeningAlignment record node');
  const records = exterior.json.nodes[alignmentIndex].extras?.records;
  assert(Array.isArray(records) && records.length === B.openings.length, 'opening record count must equal E10-B0');
  const actualIds = new Set(records.map((r) => r.id));
  assert(actualIds.size === records.length, 'opening alignment records contain duplicate IDs');
  const sideById = new Map(records.map((r) => [r.id, r]));
  for (const o of B.openings) {
    const r = sideById.get(o.id);
    assert(r, `missing record for ${o.id}`);
    const span = B.openingSpan(o);
    const axis = o.wall === 'south' || o.wall === 'north' ? 'x' : 'z';
    const nodeName = o.id === 'S1' ? 'Door_S1' : `Window_${o.id}`;
    const node = byName.get(nodeName)?.[0];
    assert(node !== undefined, `missing exterior node ${nodeName}`);
    assert(r.wall === o.wall && r.axis === axis, `${o.id} wall/axis differs from E10-B0`);
    assert(near(r.center, o.along) && near(r.width, o.width), `${o.id} centre/width differs from E10-B0`);
    assert(near(r.sill, o.sill) && near(r.height, o.height), `${o.id} sill/height differs from E10-B0`);
    assert(near(r.exteriorPlane, span.outer), `${o.id} exterior plane differs from the E10-B0 wall outer face`);
    assert(r.along.length === 2 && near(r.along[0], span.a[0]) && near(r.along[1], span.a[1]), `${o.id} horizontal interval differs from E10-B0`);
    assert(r.leaves === o.leaves && r.panes === o.panes, `${o.id} leaf/pane count differs from E10-B0`);
    const expectedNormal = o.wall === 'south' ? [0, 0, 1]
      : o.wall === 'north' ? [0, 0, -1]
        : o.wall === 'east' ? [1, 0, 0] : [-1, 0, 0];
    assert(r.outwardNormal.every((v, i) => near(v, expectedNormal[i])), `${o.id} normal is not outward`);
    const interiorName = o.id === 'S1' ? 'FrontDoorLeaf_S1' : `WindowFrame_${o.id}`;
    assert(room1Index.byName.has(interiorName), `Room 1 v001 lacks its corresponding ${interiorName}`);
    const exteriorRecord = exterior.json.nodes[node].extras?.opening;
    assert(exteriorRecord?.id === o.id, `${nodeName} does not carry the matching opening ID`);
    if (o.id !== 'S1') {
      const glass = byName.get(`WindowGlass_${o.id}`)?.[0];
      assert(glass !== undefined, `${o.id} missing physical glazing node`);
      const b = meshBounds(exterior, glass);
      const uAxis = axis === 'x' ? 0 : 2;
      const nAxis = o.wall === 'south' || o.wall === 'north' ? 2 : 0;
      assert(near(b.min[uAxis], span.a[0], 0.002) && near(b.max[uAxis], span.a[1], 0.002), `${o.id} glass width is not aligned to its aperture`);
      assert(near(b.min[1], o.sill, 0.002) && near(b.max[1], o.sill + o.height, 0.002), `${o.id} glass height/sill is not aligned to its aperture`);
      const sign = expectedNormal[nAxis];
      const plane = span.outer;
      const minOut = sign > 0 ? b.min[nAxis] - plane : plane - b.max[nAxis];
      const maxOut = sign > 0 ? b.max[nAxis] - plane : plane - b.min[nAxis];
      assert(minOut >= 0.03 - 0.002 && maxOut <= 0.061 + 0.002, `${o.id} glass is not just outside its wall plane (${minOut.toFixed(3)}…${maxOut.toFixed(3)} m)`);
    }
  }
  const doorBounds = meshBounds(exterior, nodeIndex(exterior, 'DoorLeaf_S1'));
  const door = B.openings.find((o) => o.id === 'S1');
  const doorSpan = B.openingSpan(door).a;
  assert(near(doorBounds.min[0], doorSpan[0], 0.002) && near(doorBounds.max[0], doorSpan[1], 0.002), 'front door leaf is shifted/widened from S1');
  assert(near(doorBounds.min[1], door.sill, 0.002) && near(doorBounds.max[1], door.sill + door.height + door.archRise, 0.01), 'front door leaf does not follow the E10-B0 arch');
  const approvedIds = new Set(B.openings.map((o) => o.id));
  for (const name of byName.keys()) {
    const match = /^Window(?:_|Frame_|Glass_|Leaves_|Leaf_)([A-Z][A-Z0-9]*)(?:_|$)/.exec(name);
    if (match) assert(approvedIds.has(match[1]), `unapproved exterior window object ${name}`);
  }
  const windowIds = [...byName.keys()].filter((n) => /^Window_[A-Z][0-9]+$/.test(n)).sort();
  assert(windowIds.join(',') === 'Window_E1,Window_N1,Window_S2,Window_S3,Window_S4',
    `unexpected window group set ${windowIds.join(',')}`);
  const doorIds = [...byName.keys()].filter((n) => /^Door_[A-Z][0-9]+$/.test(n)).sort();
  assert(doorIds.join(',') === 'Door_S1', `unexpected exterior door group set ${doorIds.join(',')}`);
  return `S1–S4, N1, E1: exact wall plane, intervals, sill/head, orientation and room counterpart`;
});

check('Room 2 bay-window discrepancy is explicit; no unapproved opening was made', () => {
  assert(room2 && room2Index, 'Room 2 v001 was not parsed');
  const r2 = room2Index.byName;
  assert(r2.has('BayWindowReadingCorner'), 'Room 2 reading seat is missing');
  for (const name of r2.keys()) {
    assert(!/^Window(Frame|Leaf|View)?_/.test(name), `Room 2 unexpectedly contains opening object ${name}`);
  }
  const eNames = indexNodes(exterior.json).byName;
  assert(!eNames.has('Window_West') && !eNames.has('Window_WestLoft'), 'unapproved west/loft window was added');
  const wall = room1Index.byName.get('Walls')?.[0];
  assert(wall !== undefined, 'Room 1 has no wall group');
  const audit = fs.readFileSync(sourceAudit, 'utf8');
  assert(audit.includes('no approved exterior-window geometry') && /do not cut a west\/east\/loft opening/i.test(audit),
    'handoff/audit does not surface the missing Room 2 bay-window aperture');
  return 'Room 2 v001 has the west reading seat only; missing bay opening is surfaced as unresolved, not fabricated';
});

check('main roof matches the B0 pitch and thickness without room-volume intrusion', () => {
  assert(exterior, 'exterior GLB was not parsed');
  const byName = indexNodes(exterior.json).byName;
  const expected = [
    ['MainRoof_WestSlope', B.exterior.minX, B.levels.ridgeX],
    ['MainRoof_EastSlope', B.levels.ridgeX, B.exterior.maxX],
  ];
  for (const [name, x0, x1] of expected) {
    const i = byName.get(name)?.[0];
    assert(i !== undefined, `missing ${name}`);
    const points = positionsInNode(exterior, i);
    assert(points.length > 0, `${name} has no geometry`);
    const b = boundsOfPoints(points);
    assert(near(b.min[0], x0, 0.002) && near(b.max[0], x1, 0.002), `${name} x range does not cover its B0 slope`);
    assert(near(b.min[2], B.exterior.minZ - 0.15, 0.002) && near(b.max[2], B.exterior.maxZ + 0.15, 0.002), `${name} z overhang is not consistent`);
    let low = Infinity;
    let high = -Infinity;
    for (const [x, y] of points) {
      const offset = y - B.roofY(x);
      low = Math.min(low, offset);
      high = Math.max(high, offset);
      assert(offset >= 0.019,
        `${name} dips below the B0 underside at x=${x.toFixed(3)} (offset ${offset.toFixed(3)})`);
      assert(offset <= B.roof.thickness + 0.021, `${name} is thicker than the E10-B0 roof allowance`);
    }
    assert(near(low, 0.02, 0.002) && near(high, B.roof.thickness + 0.02, 0.002), `${name} thickness offsets ${low.toFixed(3)}…${high.toFixed(3)} do not match the spec`);
  }
  for (const name of ['RoofShingles_west', 'RoofShingles_east']) {
    const i = byName.get(name)?.[0];
    assert(i !== undefined, `missing ${name}`);
    for (const [x, y] of positionsInNode(exterior, i)) {
      assert(y - B.roofY(x) >= B.roof.thickness + 0.018,
        `${name} falls below the top of the B0 roof at x=${x.toFixed(3)}`);
    }
  }
  const rafters = byName.get('MainRoofRafters')?.[0];
  assert(rafters !== undefined, 'missing main roof rafters');
  for (const [x, y] of positionsInNode(exterior, rafters)) {
    assert(y - B.roofY(x) >= 0.079,
      `main rafter enters the B0 roof underside at x=${x.toFixed(3)}`);
  }
  for (const name of ['RoofTrim', 'GableTimber', 'SnowEaveLips', 'Icicles']) {
    const i = byName.get(name)?.[0];
    assert(i !== undefined, `missing ${name}`);
    for (const [x, , z] of positionsInNode(exterior, i)) {
      if (x > B.interior.minX + 0.002 && x < B.interior.maxX - 0.002) {
        assert(z < B.interior.minZ - 0.002 || z > B.interior.maxZ + 0.002,
          `${name} enters the E10-B0 interior plan at x=${x.toFixed(3)}, z=${z.toFixed(3)}`);
      }
    }
  }
  const snowWest = byName.get('RoofSnow_West')?.[0];
  const snowEast = byName.get('RoofSnow_East')?.[0];
  assert(snowWest !== undefined && snowEast !== undefined, 'main roof snow cover is incomplete');
  assert(meshBounds(exterior, snowWest).max[1] <= B.bounds().max[1] + 0.002, 'west snow exceeds the E10-B0 snow-capped ridge limit');
  assert(meshBounds(exterior, snowEast).max[1] <= B.bounds().max[1] + 0.002, 'east snow exceeds the E10-B0 snow-capped ridge limit');
  return `B0 slope offsets 0.02/0.22 m; shingles and rafters stay outside the roof underside; eave trim/ice stay outside the interior plan; snow ≤ y=${B.bounds().max[1]}`;
});

check('porch is outside the shell and its snow stays below the S4 opening', () => {
  const byName = indexNodes(exterior.json).byName;
  const porch = byName.get('FrontPorch')?.[0];
  const porchSnow = byName.get('PorchSnow')?.[0];
  assert(porch !== undefined && porchSnow !== undefined, 'porch or porch snow group is missing');
  const pb = boundsOfPoints(positionsInNode(exterior, porch, true));
  assert(pb.min[2] >= B.exterior.maxZ - 0.002, `porch enters the room shell (z min ${pb.min[2]})`);
  const sb = boundsOfPoints(positionsInNode(exterior, porchSnow, true));
  const s4 = B.openings.find((o) => o.id === 'S4');
  assert(sb.max[1] < s4.sill - 0.02, `porch snow overlaps the upper gable opening (${sb.max[1]} ≥ ${s4.sill})`);
  return `front-only projection z≥${pb.min[2].toFixed(2)}; snow crest ${sb.max[1].toFixed(2)} below S4 sill ${s4.sill}`;
});

check('chimney penetrates only the main roof and stays over the existing west fireplace', () => {
  const byName = indexNodes(exterior.json).byName;
  const chimney = byName.get('ChimneyShaft')?.[0];
  assert(chimney !== undefined, 'missing chimney shaft');
  const points = positionsInNode(exterior, chimney);
  const b = boundsOfPoints(points);
  const measuredMasonry = meshBounds(room1, nodeIndex(room1, 'Masonry'));
  assert(b.min[0] >= measuredMasonry.min[0] - 0.002 && b.max[0] <= measuredMasonry.max[0] + 0.002,
    'chimney shaft shifts outside the Room 1 fireplace x footprint');
  assert(b.min[2] >= measuredMasonry.min[2] - 0.002 && b.max[2] <= measuredMasonry.max[2] + 0.002,
    'chimney shaft shifts outside the Room 1 fireplace z footprint');
  assert(b.min[2] > B.loft.bounds.maxZ, 'chimney shaft intrudes into the approved Room 2 loft volume');
  const topOffset = B.roof.thickness + 0.02;
  for (const [x, y] of points) assert(y >= B.roofY(x) + topOffset - 0.004,
    `chimney bottom cuts below the exterior roof skin at x=${x.toFixed(3)}`);
  const mainRoof = byName.get('MainRoof')?.[0];
  const penetration = exterior.json.nodes[mainRoof].extras?.chimneyPenetration;
  assert(penetration?.alignment === 'Room_01_LivingRoom/Fireplace/Masonry', 'roof penetration lacks the approved fireplace alignment');
  return `shaft ${b.min[0].toFixed(2)}…${b.max[0].toFixed(2)} × z ${b.min[2].toFixed(2)}…${b.max[2].toFixed(2)}; bottom follows roof skin; inside fireplace footprint`;
});

check('world bounding box is nonzero and matches the B0 shell plus declared porch/chimney supplements', () => {
  const all = [];
  for (const mesh of exterior.json.meshes) for (const primitive of mesh.primitives) {
    all.push(...readPositions(exterior, primitive.attributes.POSITION));
  }
  assert(all.length > 0, 'exterior has no mesh vertices');
  const b = boundsOfPoints(all);
  const size = b.max.map((v, i) => v - b.min[i]);
  assert(size.every((v) => Number.isFinite(v) && v > 0), `degenerate exterior bounds ${size}`);
  assert(b.min[0] >= B.exterior.minX - 0.15 && b.min[0] <= B.exterior.minX + 0.02, `west bound ${b.min[0]} deviates from the B0 shell`);
  assert(b.max[0] <= B.exterior.maxX + 0.15 && b.max[0] >= B.exterior.maxX - 0.02, `east bound ${b.max[0]} deviates from the B0 shell`);
  assert(b.min[1] >= -0.01 && b.min[1] <= 0.02, `base should meet y=0, got ${b.min[1]}`);
  assert(b.max[1] <= 8.45 && b.max[1] > B.levels.ridgeY, `unexpected top extent ${b.max[1]}`);
  assert(b.min[2] <= B.exterior.minZ - 0.14 && b.min[2] >= B.exterior.minZ - 0.182, `north roof extent ${b.min[2]} differs from the declared overhang`);
  assert(b.max[2] > B.exterior.maxZ + 1.8 && b.max[2] < B.exterior.maxZ + 2.2, `south porch/step extent ${b.max[2]} is outside the declared design`);
  return `x ${b.min[0].toFixed(2)}…${b.max[0].toFixed(2)} · y ${b.min[1].toFixed(2)}…${b.max[1].toFixed(2)} · z ${b.min[2].toFixed(2)}…${b.max[2].toFixed(2)}`;
});

check('approved reference binaries are present with the frozen hashes', () => {
  const expected = [
    ['e10/reference/E10_粉色小熊庭院木屋_首批样板建筑.webp', 312582, '16102b74c6ce168266fc81f29da7758624929b9c5d5ad62dd6fc61585eb63ce5'],
    ['e10/reference/E10_A1-approved-main-visual.png', 1353755, 'b8398a2fbec94d1d8c544c47be5e44e131839314a211196481667f2df5611efc'],
    ['e10/reference/I03_粉色小熊壁炉客厅.webp', 299154, '70fcad7499389c93d08ef0f603acfd14443b2f2005efeba54501f5c054d49c2e'],
    ['e10/reference/I01_双层阁楼卧室剖面_粉色玩偶.webp', 297762, '86f99907a3a6134c46064e075d623a5907cb621004110654d8d739d669a672ea'],
  ];
  for (const [rel, bytes, sha] of expected) {
    const file = path.join(repo, rel);
    assert(fs.statSync(file).size === bytes, `${rel} byte size changed`);
    assert(sourceSha(file) === sha, `${rel} SHA-256 changed`);
  }
  return `${expected.length} local source files match frozen size/SHA records; A2–A5 remain text-only`;
});

check('texture manifest hashes and embedded image bindings match the GLB', () => {
  assert(exterior && result?.info, 'exterior GLB was not validated');
  const manifest = JSON.parse(fs.readFileSync(textureManifestPath, 'utf8'));
  assert(manifest.asset === asset, 'texture manifest asset ID does not match');
  assert(manifest.images.length === exterior.json.images.length, 'manifest image count differs from GLB');
  let totalBytes = 0;
  const coveredTextureIndices = new Set();
  for (const entry of manifest.images) {
    const image = exterior.json.images[entry.imageIndex];
    const texture = exterior.json.textures[entry.textureIndex];
    assert(image && texture, `manifest image/texture index ${entry.imageIndex}/${entry.textureIndex} is missing`);
    assert(image.bufferView !== undefined && !image.uri, `${entry.source} must be embedded with no external URI`);
    assert(image.mimeType === entry.mimeType, `${entry.source} MIME type differs from the manifest`);
    assert(texture.source === entry.imageIndex, `${entry.source} texture does not point at its declared image`);
    const view = exterior.json.bufferViews[image.bufferView];
    const embedded = exterior.bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
    const source = fs.readFileSync(path.join(repo, entry.source));
    assert(source.length === entry.bytes && embedded.length === entry.bytes, `${entry.source} byte size differs`);
    const sha = sourceSha(path.join(repo, entry.source));
    assert(sha === entry.sha256, `${entry.source} source SHA-256 differs`);
    assert(sourceShaFromBuffer(embedded) === entry.sha256, `${entry.source} embedded SHA-256 differs`);
    assert(entry.embeddedUnchanged === true && source.equals(embedded), `${entry.source} was modified during embedding`);
    const dims = result.info.images[entry.imageIndex];
    assert(dims?.w === entry.width && dims?.h === entry.height, `${entry.source} dimensions differ from the manifest`);
    totalBytes += view.byteLength;
    coveredTextureIndices.add(entry.textureIndex);
    for (const name of entry.materials) {
      const material = exterior.json.materials.find((m) => m.name === name);
      assert(material, `manifest material ${name} is missing`);
      const textureRef = entry.role === 'sRGB base color'
        ? material.pbrMetallicRoughness?.baseColorTexture
        : material.normalTexture;
      assert(textureRef?.index === entry.textureIndex, `${name} is not bound to ${entry.source}`);
    }
  }
  assert(totalBytes === manifest.embeddedTextureBytes && totalBytes === result.info.textureBytes,
    `embedded texture byte sum ${totalBytes} differs from the manifest`);
  assert(coveredTextureIndices.size === exterior.json.textures.length,
    'manifest does not cover every GLB texture');
  for (const name of manifest.flatMaterials) {
    const material = exterior.json.materials.find((m) => m.name === name);
    assert(material, `flat material ${name} is missing`);
    assert(!material.normalTexture && !material.pbrMetallicRoughness?.baseColorTexture,
      `${name} unexpectedly references an image`);
  }
  return `${manifest.images.length} embedded 1024² JPEG maps · ${totalBytes} bytes · source/GLB hashes and material bindings match`;
});

check('generator is reproducible byte-for-byte', () => {
  const before = fs.readFileSync(glb);
  execFileSync('node', [generator], { cwd: repo, stdio: 'pipe' });
  const after = fs.readFileSync(glb);
  assert(before.length === after.length && Buffer.compare(before, after) === 0,
    'rebuild differs; exterior generator must be deterministic');
  return `${after.length} bytes, identical`;
});

// ------------------------------------------------------------------- report --
const pad = Math.max(...checks.map((c) => c.name.length));
for (const c of checks) console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name.padEnd(pad)}  ${c.detail ?? ''}`);
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
if (result?.info) {
  console.log(`asset: ${asset}.glb`);
  console.log(`size: ${result.info.fileSize} bytes · nodes ${result.info.nodeCount} · tris ${Math.round(result.info.triangles)} · materials ${result.info.materialCount} · images ${result.info.textureCount} · embedded texture bytes ${result.info.textureBytes}`);
  if (result.info.bounds) console.log(`bounds: ${result.info.bounds.min.map((x) => x.toFixed(3)).join(',')}…${result.info.bounds.max.map((x) => x.toFixed(3)).join(',')}`);
}
process.exit(failed.length ? 1 : 0);
