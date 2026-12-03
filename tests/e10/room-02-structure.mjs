#!/usr/bin/env node
// E10 · Room 2 regression test (ADR-006).
//   node tests/e10/room-02-structure.mjs
// Checks the loft-only GLB, E10-B0 boundary compliance and deterministic build.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateRoomGlb, parseGlb, indexNodes, pathOf } from '../lib/validate-glb.mjs';
import { E10_B0 } from '../../e10/spec/envelope.mjs';
import { ROOM02_DESIGN } from '../../e10/rooms/room-02/room.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const asset = 'e10-pink-teddy-house-room-02-loft-bedroom-v001';
const glb = path.join(repo, 'e10/assets', `${asset}.glb`);
const generator = path.join(repo, 'e10/rooms/room-02/room-02-loft-bedroom.mjs');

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
function positionsOf(parsed, accessorIndex) {
  const accessor = parsed.json.accessors[accessorIndex];
  const view = parsed.json.bufferViews[accessor.bufferView];
  const stride = view.byteStride ?? 12;
  const base = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const points = [];
  for (let i = 0; i < accessor.count; i += 1) {
    const at = base + i * stride;
    points.push([
      parsed.bin.readFloatLE(at),
      parsed.bin.readFloatLE(at + 4),
      parsed.bin.readFloatLE(at + 8),
    ]);
  }
  return points;
}

const spec = {
  assetName: asset,
  rootName: 'E10_PinkTeddyHouse',
  roomName: 'Room_02_LoftBedroom',
  requiredNodes: [
    'Architecture', 'RoofLining', 'RoofRafters', 'Furniture', 'Bed',
    'BayWindowReadingCorner', 'Bookcases', 'Bookcase_West', 'Bookcase_East',
    'WritingDesk', 'Decorations', 'Lighting', 'Metadata',
  ],
  furnitureNodes: ['Bed', 'BayWindowReadingCorner', 'Bookcases', 'WritingDesk'],
  features: ['pinkTeddy'],
  maxTriangles: 260000,
  minSize: [8.0, 4.3, 3.4],
  maxSize: [8.4, 4.8, 3.8],
  maxTextureSize: 1024,
};

let result;
check('measured E10-B0 loft anchors and SUP-11 classification', () => {
  assert(E10_B0.loft.floorY === 2.86, `loft floor should be y=2.86, got ${E10_B0.loft.floorY}`);
  assert(E10_B0.levels.deckSoffitY === 2.62, 'deck soffit datum changed');
  assert(E10_B0.levels.deckTopY === 2.86, 'deck top datum changed');
  assert(E10_B0.levels.ridgeY === 7.4, 'ridge datum changed');
  assert(E10_B0.stair.footprint.minX === 3.34 && E10_B0.stair.footprint.maxX === 4.12,
    'shared stair strip changed');
  assert(ROOM02_DESIGN.id === 'SUP-11', 'visual furniture layout needs a supplementary design ID');
  assert(ROOM02_DESIGN.basis.includes('visually inferred'), 'inferred values are not clearly distinguished from measured envelope data');
  assert(ROOM02_DESIGN.placementRule.includes('all on the loft floor'), 'user-confirmed loft placement was not recorded');
  return `loft floor ${E10_B0.loft.floorY} · ridge ${E10_B0.levels.ridgeY} · ${ROOM02_DESIGN.id} visually inferred`;
});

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

check('semantic hierarchy follows ADR-003', () => {
  const parsed = parseGlb(glb);
  const { byName, parent } = indexNodes(parsed.json);
  const want = {
    RoofLining: 'E10_PinkTeddyHouse/Room_02_LoftBedroom/Architecture/RoofLining',
    RoofRafters: 'E10_PinkTeddyHouse/Room_02_LoftBedroom/Architecture/RoofLining/RoofRafters',
    Bed: 'E10_PinkTeddyHouse/Room_02_LoftBedroom/Furniture/Bed',
    BayWindowReadingCorner: 'E10_PinkTeddyHouse/Room_02_LoftBedroom/Furniture/BayWindowReadingCorner',
    Bookcase_West: 'E10_PinkTeddyHouse/Room_02_LoftBedroom/Furniture/Bookcases/Bookcase_West',
    Bookcase_East: 'E10_PinkTeddyHouse/Room_02_LoftBedroom/Furniture/Bookcases/Bookcase_East',
    WritingDesk: 'E10_PinkTeddyHouse/Room_02_LoftBedroom/Furniture/WritingDesk',
    PinkTeddy: 'E10_PinkTeddyHouse/Room_02_LoftBedroom/Decorations/PinkTeddy',
    Metadata: 'E10_PinkTeddyHouse/Room_02_LoftBedroom/Metadata',
  };
  for (const [name, expected] of Object.entries(want)) {
    const idx = byName.get(name)?.[0];
    assert(idx !== undefined, `missing ${name}`);
    const got = pathOf(parsed.json, parent, idx);
    assert(got === expected, `${name} at ${got}, expected ${expected}`);
  }
  return `${Object.keys(want).length} paths`;
});

check('all geometry stays in the loft and beneath the B0 roof', () => {
  const parsed = parseGlb(glb);
  const { minX, maxX, minZ, maxZ } = E10_B0.loft.bounds;
  let minY = Infinity;
  let maxY = -Infinity;
  let minXSeen = Infinity;
  let maxXSeen = -Infinity;
  let minZSeen = Infinity;
  let maxZSeen = -Infinity;
  let vertices = 0;
  for (const mesh of parsed.json.meshes) {
    for (const primitive of mesh.primitives) {
      for (const [x, y, z] of positionsOf(parsed, primitive.attributes.POSITION)) {
        vertices += 1;
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
        minXSeen = Math.min(minXSeen, x);
        maxXSeen = Math.max(maxXSeen, x);
        minZSeen = Math.min(minZSeen, z);
        maxZSeen = Math.max(maxZSeen, z);
        assert(x >= minX - 0.025 && x <= maxX + 0.025, `vertex x=${x.toFixed(3)} outside loft bounds`);
        assert(z >= minZ - 1e-4 && z <= maxZ + 1e-4, `vertex z=${z.toFixed(3)} outside loft bounds`);
        assert(y >= E10_B0.loft.floorY - 0.01, `geometry y=${y.toFixed(3)} drops below the loft floor`);
        assert(y <= E10_B0.roofY(x) + 0.05, `geometry at x=${x.toFixed(3)} rises through the B0 roof plane`);
      }
    }
  }
  assert(vertices > 0, 'no room geometry found');
  assert(minY >= 2.85 && minY <= 2.87, `lowest geometry should sit at the loft level; min y=${minY}`);
  assert(maxY < E10_B0.levels.ridgeY, `lining should remain beneath the ridge underside; max y=${maxY}`);
  return `x ${minXSeen.toFixed(2)}…${maxXSeen.toFixed(2)} · y ${minY.toFixed(2)}…${maxY.toFixed(2)} · z ${minZSeen.toFixed(2)}…${maxZSeen.toFixed(2)}`;
});

check('no Room 1 shell, stair or unlisted opening is duplicated', () => {
  const parsed = parseGlb(glb);
  const { byName } = indexNodes(parsed.json);
  for (const forbidden of ['Room_01_LivingRoom', 'Floor', 'Walls', 'LoftDeck', 'Stair', 'Door', 'Windows', 'WindowFrames']) {
    assert(!byName.has(forbidden), `Room 2 must not duplicate ${forbidden}`);
  }
  for (const name of byName.keys()) {
    assert(!name.startsWith('WindowLeaf_') && !name.startsWith('WindowView_'), `unapproved opening object ${name}`);
  }
  assert(E10_B0.openings.length === 6, 'E10-B0 opening schedule must remain the sole opening authority');
  const meta = parsed.json.nodes[byName.get('Metadata')[0]].extras;
  assert(meta.envelope === 'E10-B0 v001', `metadata points at ${meta.envelope}`);
  assert(meta.exclusions.includes('Floor') && meta.exclusions.includes('Stair'), 'ownership exclusions are missing');
  assert(meta.supplementaryDesign.id === ROOM02_DESIGN.id, 'GLB metadata lost the SUP-11 design record');
  const roomAnchors = meta.measuredEnvelopeAnchors;
  assert(roomAnchors.deckSoffitY === 2.62 && roomAnchors.deckTopY === 2.86 && roomAnchors.ridgeY === 7.4,
    'measured B0 anchors are not recorded separately');
  return `one loft-only asset · ${meta.supplementaryDesign.id} supplemental furniture, no shell/opening duplication`;
});

check('asset and image data are embedded and within budget', () => {
  const parsed = parseGlb(glb);
  const external = [...(parsed.json.buffers ?? []), ...(parsed.json.images ?? [])].filter((entry) => entry.uri);
  assert(external.length === 0, 'a buffer or image points at an external file');
  assert((parsed.json.images ?? []).length > 0, 'no textures embedded');
  const bytes = parsed.json.images.reduce((n, image) => n + parsed.json.bufferViews[image.bufferView].byteLength, 0);
  assert(bytes < 3 * 1024 * 1024, `embedded textures total ${(bytes / 1024).toFixed(0)} KB — over the 3 MB room budget`);
  return `${parsed.json.images.length} images · ${(bytes / 1024).toFixed(0)} KB embedded`;
});

// ------------------------------------------------------------------- report --
const pad = Math.max(...checks.map((entry) => entry.name.length));
for (const entry of checks) {
  console.log(`${entry.ok ? 'PASS' : 'FAIL'}  ${entry.name.padEnd(pad)}  ${entry.detail ?? ''}`);
}
const failed = checks.filter((entry) => !entry.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
if (result?.info) {
  console.log(`asset: ${asset}.glb`);
  console.log(`size: ${(result.info.fileSize / 1024).toFixed(0)} KB · nodes ${result.info.nodeCount} · tris ${Math.round(result.info.triangles)} · materials ${result.info.materialCount} · textures ${result.info.textureCount}`);
}
process.exit(failed.length ? 1 : 0);
