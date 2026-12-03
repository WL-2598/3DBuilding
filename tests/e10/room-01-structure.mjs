#!/usr/bin/env node
// E10 · Room 1 regression test (ADR-006).
//   node tests/e10/room-01-structure.mjs
// Checks the shipped GLB against the spatial envelope and the brief.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateRoomGlb, parseGlb, indexNodes, pathOf } from '../lib/validate-glb.mjs';
import { E10_B0 } from '../../e10/spec/envelope.mjs';
import { columnsOf } from '../../e10/rooms/room-01/architecture.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const asset = 'e10-pink-teddy-house-room-01-living-room-v001';
const glb = path.join(repo, 'e10/assets', `${asset}.glb`);
const generator = path.join(repo, 'e10/rooms/room-01/room-01-living-room.mjs');

const checks = [];
function check(name, fn) {
  try {
    const detail = fn();
    checks.push({ name, ok: true, detail });
  } catch (error) {
    checks.push({ name, ok: false, detail: error.message });
  }
}
function assert(cond, message) {
  if (!cond) throw new Error(message);
}

check('south cutout, A5 pane count and A7 fireplace/stair anchors', () => {
  const door = E10_B0.openings.find((o) => o.id === 'S1');
  const span = E10_B0.openingSpan(door).a;
  const panels = columnsOf(
    E10_B0.exterior.minX,
    E10_B0.exterior.maxX,
    0.5,
    () => E10_B0.levels.eaveY,
    [{ a0: span[0], a1: span[1], y0: door.sill, y1: door.sill + door.height }],
  );
  const leftEdge = panels.some((p) => Math.abs(p.a1 - span[0]) < 1e-6 && p.y0 === 0 && p.y1 === E10_B0.levels.eaveY);
  const rightEdge = panels.some((p) => Math.abs(p.a0 - span[1]) < 1e-6 && p.y0 === 0 && p.y1 === E10_B0.levels.eaveY);
  assert(leftEdge && rightEdge, 'full-height side panels must meet the exact door opening edges');
  assert(!panels.some((p) => p.a0 < span[1] && p.a1 > span[0] && p.y0 < door.sill + door.height && p.y1 > door.sill),
    'wall geometry overlaps the front-door cutout');
  const east = E10_B0.openings.find((o) => o.id === 'E1');
  assert(east.panes === 4, `A5 requires four east-window panes; got ${east.panes}`);

  const parsed = parseGlb(glb);
  const { json } = parsed;
  const { byName } = indexNodes(json);
  const masonryIndex = byName.get('Masonry')?.[0];
  assert(masonryIndex !== undefined && json.nodes[masonryIndex].mesh !== undefined, 'missing fireplace masonry');
  const masonry = json.meshes[json.nodes[masonryIndex].mesh];
  const masonryTop = Math.max(...masonry.primitives.map((p) => json.accessors[p.attributes.POSITION].max[1]));
  assert(Math.abs(masonryTop - E10_B0.levels.ridgeY) < 0.05, 'west fireplace breast must reach the shared ridge datum');
  assert(E10_B0.zones.fireplace.wall === 'west', 'A7 fireplace anchor must remain on the west wall');
  const stair = E10_B0.stair;
  assert(stair.footprint.maxX === E10_B0.interior.maxX && stair.footprint.minX > 3.0,
    'A7 stair must occupy the eastmost/right-hand strip of the ground floor');
  assert(!byName.has('Room_02_LoftBedroom'), 'Room 2 must not be included in the Room 1 GLB');
  return `S1 x=${span[0]}…${span[1]} · E1 ${east.leaves} leaves/${east.panes} panes · west fireplace y≤${masonryTop} · east stair`;
});

// ---------------------------------------------------------------- structure --
const spec = {
  assetName: asset,
  rootName: 'E10_PinkTeddyHouse',
  roomName: 'Room_01_LivingRoom',
  requiredNodes: [
    'Architecture', 'Floor', 'Walls', 'Ceiling', 'Beams', 'StructuralColumns',
    'Openings', 'Door', 'Windows', 'WindowFrames',
    'Furniture', 'Decorations', 'Lighting', 'Metadata',
  ],
  furnitureNodes: [
    'Bookcase', 'Armchair', 'KitchenRun', 'KitchenIsland', 'DiningTable',
    'DiningChairs', 'LoftGuard', 'Stair', 'PinkTeddy',
  ],
  maxTriangles: 260000,
  minSize: [7.8, 6.8, 6.0],
  maxSize: [9.2, 8.2, 7.2],
  maxTextureSize: 1024,
};

let result;
check('GLB parses and passes shared validation', () => {
  assert(fs.existsSync(glb), `missing ${path.relative(repo, glb)}`);
  result = validateRoomGlb(glb, spec);
  assert(result.ok, result.fail.join('; '));
  return `${result.info.nodeCount} nodes · ${Math.round(result.info.triangles)} tris · ${result.info.materialCount} materials`;
});

check('generator is reproducible byte-for-byte', () => {
  const before = fs.readFileSync(glb);
  execFileSync('node', [generator], { cwd: repo, stdio: 'pipe' });
  const after = fs.readFileSync(glb);
  assert(before.length === after.length, 'file size changed on rebuild');
  assert(Buffer.compare(before, after) === 0, 'rebuild is not byte-identical — generator is not deterministic');
  return `${(after.length / 1024).toFixed(0)} KB, identical`;
});

check('node hierarchy follows ADR-003', () => {
  const parsed = parseGlb(glb);
  const { byName, parent } = indexNodes(parsed.json);
  const want = {
    Fireplace: 'E10_PinkTeddyHouse/Room_01_LivingRoom/Fireplace',
    Masonry: 'E10_PinkTeddyHouse/Room_01_LivingRoom/Fireplace/Masonry',
    Hearth: 'E10_PinkTeddyHouse/Room_01_LivingRoom/Fireplace/Hearth',
    Mantel: 'E10_PinkTeddyHouse/Room_01_LivingRoom/Fireplace/Mantel',
    Firebox: 'E10_PinkTeddyHouse/Room_01_LivingRoom/Fireplace/Firebox',
    FireElements: 'E10_PinkTeddyHouse/Room_01_LivingRoom/Fireplace/FireElements',
    PinkTeddy: 'E10_PinkTeddyHouse/Room_01_LivingRoom/Furniture/PinkTeddy',
    Rug: 'E10_PinkTeddyHouse/Room_01_LivingRoom/Decorations/Rug',
    Floor: 'E10_PinkTeddyHouse/Room_01_LivingRoom/Architecture/Floor',
  };
  for (const [name, expected] of Object.entries(want)) {
    const idx = byName.get(name)?.[0];
    assert(idx !== undefined, `missing ${name}`);
    const got = pathOf(parsed.json, parent, idx);
    assert(got === expected, `${name} at ${got}, expected ${expected}`);
  }
  return `${Object.keys(want).length} paths`;
});

check('envelope compliance (levels, openings, loft edge)', () => {
  const parsed = parseGlb(glb);
  const { json } = parsed;
  const { min, max } = (function bounds() {
    const positions = [];
    for (const mesh of json.meshes) {
      for (const prim of mesh.primitives) {
        const acc = json.accessors[prim.attributes.POSITION];
        positions.push(acc.min, acc.max);
      }
    }
    const mn = [Infinity, Infinity, Infinity];
    const mx = [-Infinity, -Infinity, -Infinity];
    for (const p of positions) for (let k = 0; k < 3; k += 1) {
      mn[k] = Math.min(mn[k], p[k]);
      mx[k] = Math.max(mx[k], p[k]);
    }
    return { min: mn, max: mx };
  })();
  // the room must fill the envelope: interior plus wall thickness
  assert(Math.abs(min[0] + 4.4) < 0.05, `west extent ${min[0].toFixed(2)} should be -4.40`);
  assert(Math.abs(max[0] - 4.4) < 0.05, `east extent ${max[0].toFixed(2)} should be +4.40`);
  assert(Math.abs(min[2] + 3.3) < 0.05, `north extent ${min[2].toFixed(2)} should be -3.30`);
  assert(Math.abs(max[2] - 3.3) < 0.05, `south extent ${max[2].toFixed(2)} should be +3.30`);
  assert(min[1] > -0.2 && min[1] < 0.0, `floor should sit at y≈0, got ${min[1].toFixed(2)}`);
  assert(max[1] > 7.0 && max[1] < 7.8, `roof underside should reach the ridge, got ${max[1].toFixed(2)}`);
  return `x ${min[0].toFixed(2)}..${max[0].toFixed(2)} · y ${min[1].toFixed(2)}..${max[1].toFixed(2)} · z ${min[2].toFixed(2)}..${max[2].toFixed(2)}`;
});

check('loft deck leaves the front bay open to the roof', () => {
  const parsed = parseGlb(glb);
  const { byName } = indexNodes(parsed.json);
  const { json } = parsed;
  const ceilingIdx = byName.get('Ceiling')[0];
  const collected = [];
  (function walk(i) {
    collected.push(json.nodes[i]);
    for (const c of json.nodes[i].children ?? []) walk(c);
  })(ceilingIdx);
  assert(collected.some((n) => n.mesh !== undefined), 'ceiling carries no geometry');
  // the deck must not run over the double-height bay (loft edge at z = 0.55)
  let deckMaxZ = -Infinity;
  for (const n of collected) {
    if (n.mesh === undefined) continue;
    for (const prim of json.meshes[n.mesh].primitives) {
      const acc = json.accessors[prim.attributes.POSITION];
      deckMaxZ = Math.max(deckMaxZ, acc.max[2]);
    }
  }
  assert(deckMaxZ <= 0.75, `loft deck reaches z=${deckMaxZ.toFixed(2)} — it would close the double-height bay`);
  return `deck stops at z=${deckMaxZ.toFixed(2)} (loft edge 0.55)`;
});

check('every opening in the envelope is realised in geometry', () => {
  const parsed = parseGlb(glb);
  const { json } = parsed;
  const { byName } = indexNodes(json);
  const names = [...byName.keys()].join(' ');
  const want = ['S1', 'S2', 'S3', 'S4', 'N1', 'E1'];
  for (const id of want) assert(names.includes(id), `opening ${id} is not represented in the scene`);
  // the window leaves animate, the front door animates: the viewer can operate them
  const clips = (json.animations ?? []).map((a) => a.name);
  assert(clips.some((c) => c.includes('FrontDoor')), 'front door has no hinge clip');
  assert(clips.filter((c) => c.startsWith('Open_S')).length >= 2, 'front windows have no hinge clips');
  return `${want.length} openings, ${clips.length} clips`;
});

check('textures are embedded, sized and within budget', () => {
  const parsed = parseGlb(glb);
  const images = parsed.json.images ?? [];
  const external = [...(parsed.json.buffers ?? []), ...images].filter((b) => b.uri);
  assert(external.length === 0, 'a buffer or image points at an external file');
  assert(images.length > 0, 'no textures embedded');
  const bytes = images.reduce((n, i) => n + parsed.json.bufferViews[i.bufferView].byteLength, 0);
  assert(bytes < 3 * 1024 * 1024, `embedded textures total ${(bytes / 1024).toFixed(0)} KB — over the 3 MB room budget`);
  return `${images.length} images, ${(bytes / 1024).toFixed(0)} KB`;
});

check('no wall, floor or ceiling is duplicated', () => {
  // Rooms 1 and 2 exist as separate GLBs; inside Room 1 every shared element
  // must occur once, and the metadata must declare who owns what.
  const parsed = parseGlb(glb);
  const { byName } = indexNodes(parsed.json);
  for (const single of ['Floor', 'Walls', 'Ceiling', 'Beams', 'StructuralColumns']) {
    assert(byName.get(single)?.length === 1, `${single} must appear exactly once`);
  }
  const meta = parsed.json.nodes[byName.get('Metadata')[0]].extras;
  assert(meta.envelope === 'E10-B0 v001', `metadata points at ${meta.envelope}`);
  assert(Array.isArray(meta.ownership) && meta.ownership.length > 0, 'metadata does not declare ownership');
  return `envelope ${meta.envelope}, ${meta.ownership.length} owned elements`;
});

// ------------------------------------------------------------------- report --
const pad = Math.max(...checks.map((c) => c.name.length));
for (const c of checks) {
  console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name.padEnd(pad)}  ${c.detail ?? ''}`);
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
if (result?.info) {
  console.log(`asset: ${asset}.glb`);
  console.log(`size: ${(result.info.fileSize / 1024).toFixed(0)} KB · nodes ${result.info.nodeCount} · tris ${Math.round(result.info.triangles)} · materials ${result.info.materialCount} · textures ${result.info.textureCount}`);
}
process.exit(failed.length ? 1 : 0);
