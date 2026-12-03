// E10 · Exterior package (ADR-001/002/003).
// Room 1 remains the sole owner of the four walls, their thickness, floor, deck
// and approved wall openings. This asset adds the outside-facing joinery,
// weather skin/roof, chimney continuation, timber framing and front porch; it
// does not copy the room shell or invent wall apertures.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createKit } from '../../shared/generator/index.mjs';
import { E10_B0 as B } from '../spec/envelope.mjs';
import { registerExteriorMaterials } from './materials.mjs';

export const EXTERIOR_DESIGN = {
  id: 'SUP-12',
  source: 'E10_B0 v001 + A1 and user-verified A2-A7 qualitative descriptions',
  basis: 'Porch/finish fit is an exterior-only supplemental construction choice; no metric dimensions are inferred from perspective images.',
  ownershipRule: 'Room 1 owns all four walls, both wall skins, floor, loft deck and stair. Exterior adds no duplicate wall volume or wall thickness.',
  porch: {
    centerX: -0.1,
    minX: -4.3,
    maxX: 4.3,
    backZ: 3.3,
    frontZ: 4.75,
    ridgeY: 3.92,
    eaveY: 3.45,
    roofThickness: 0.16,
    postX: [-3.92, -1.43, 1.24, 3.92],
    postZ: 4.58,
  },
  chimney: {
    alignment: 'centred over the measured west fireplace masonry in x/z; bottom follows the E10-B0 outer roof plane',
    shaftWidth: 0.48,
    shaftDepth: 0.60,
    capTopY: 8.43,
  },
  mainRoof: {
    xMin: B.exterior.minX,
    xMax: B.exterior.maxX,
    zMin: B.exterior.minZ - 0.15,
    zMax: B.exterior.maxZ + 0.15,
    undersideOffset: 0.02,
    topOffset: B.roof.thickness + 0.02,
  },
};

const MAIN_Z0 = EXTERIOR_DESIGN.mainRoof.zMin;
const MAIN_Z1 = EXTERIOR_DESIGN.mainRoof.zMax;
const FIREPLACE_CENTER_X = B.interior.minX + B.wallThickness;
const FIREPLACE_CENTER_Z = (B.zones.fireplace.z0 + B.zones.fireplace.z1) / 2;
const CHIMNEY = {
  x0: FIREPLACE_CENTER_X - EXTERIOR_DESIGN.chimney.shaftWidth / 2,
  x1: FIREPLACE_CENTER_X + EXTERIOR_DESIGN.chimney.shaftWidth / 2,
  z0: FIREPLACE_CENTER_Z - EXTERIOR_DESIGN.chimney.shaftDepth / 2,
  z1: FIREPLACE_CENTER_Z + EXTERIOR_DESIGN.chimney.shaftDepth / 2,
  cutX0: FIREPLACE_CENTER_X - 0.38,
  cutX1: FIREPLACE_CENTER_X + 0.38,
  cutZ0: FIREPLACE_CENTER_Z - 0.45,
  cutZ1: FIREPLACE_CENTER_Z + 0.45,
};

export function buildExterior(kit) {
  const root = kit.node('E10_PinkTeddyHouse');
  const exterior = kit.node('Exterior', root);
  const architecture = kit.node('Architecture', exterior);

  const roof = kit.node('Roof', architecture);
  buildMainRoof(kit, roof);
  buildRoofTrim(kit, roof);

  const chimney = kit.node('Chimney', architecture, {
    alignedTo: 'Room_01_LivingRoom/Fireplace/Masonry',
    opening: 'SUP-09 roof penetration around the existing west fireplace axis; no room-wall aperture',
  });
  buildChimney(kit, chimney);

  const porch = kit.node('FrontPorch', architecture, {
    supplementaryDesign: EXTERIOR_DESIGN.id,
    opensTo: '+Z / south',
  });
  buildPorch(kit, porch);

  const openings = kit.node('Openings', exterior);
  const records = B.openings.map(openingRecord);
  for (const o of B.openings) {
    if (o.id === 'S1') buildFrontDoor(kit, openings, o);
    else buildWindow(kit, openings, o);
  }
  const alignment = kit.node('OpeningAlignment', openings, {
    authority: 'E10_B0 v001 and the Room 1 v001 GLB',
    records,
    unlistedApertures: [],
    room02BayWindow: {
      status: 'not-present-in-approved-room-or-envelope',
      note: 'Room 2 v001 has a west-side reading seat but no exterior opening; the west wall is solid in E10_B0. No unapproved window was created.',
    },
  });
  void alignment;

  const facade = kit.node('FacadeDetails', exterior);
  buildGableTimber(kit, facade);
  buildFrontCornerDetails(kit, facade);
  buildWallLanterns(kit, facade);

  const snow = kit.node('Snow', exterior);
  buildMainRoofSnow(kit, snow);
  buildPorchSnow(kit, snow);
  buildIcicles(kit, snow);
  buildChimneySnow(kit, snow);

  const metadata = kit.node('Metadata', exterior);
  kit.G.nodes[metadata].extras = {
    assetId: 'E10-exterior',
    envelope: `${B.id} ${B.version}`,
    units: B.units,
    frame: B.frame,
    generator: 'e10/exterior/exterior.mjs',
    designSupplement: EXTERIOR_DESIGN,
    ownership: {
      room01: B.ownership['room-01'],
      exterior: B.ownership.exterior,
      note: 'The exterior GLB intentionally omits all Room 1 wall volume; build the approved room and exterior assets together for the complete house.',
    },
    openingAlignment: records,
    exclusions: [
      'Room 1 walls, floor, ceiling/deck and stair',
      'Room 2 roof lining and furniture',
      'unlisted A3/A4/A5 openings',
      'Room 2 bay-window aperture (absent from E10-B0 and both approved room GLBs)',
      'courtyard, trees, fence, path, yard lanterns, snowman and characters',
    ],
    sourceAudit: 'docs/design/winter-town/exterior-reference-audit.md',
  };
  return { root, exterior };
}

function openingRecord(o) {
  const span = B.openingSpan(o);
  const wall = o.wall;
  const axis = wall === 'south' || wall === 'north' ? 'x' : 'z';
  const outer = span.outer;
  const normal = wall === 'south' ? [0, 0, 1]
    : wall === 'north' ? [0, 0, -1]
      : wall === 'east' ? [1, 0, 0] : [-1, 0, 0];
  return {
    id: o.id,
    name: o.name,
    wall,
    axis,
    along: [...span.a],
    center: o.along,
    width: o.width,
    sill: o.sill,
    height: o.height,
    head: o.head,
    headY: o.sill + o.height,
    ...(o.archRise ? { archRise: o.archRise, crownY: o.sill + o.height + o.archRise } : {}),
    exteriorPlane: outer,
    outwardNormal: normal,
    leaves: o.leaves,
    panes: o.panes,
  };
}

function buildMainRoof(kit, parent) {
  const main = kit.node('MainRoof', parent, {
    envelope: `${B.id} ${B.version}`,
    roofFunction: 'E10_B0.roofY(x)',
    lowerSurfaceOffset: EXTERIOR_DESIGN.mainRoof.undersideOffset,
    upperSurfaceOffset: EXTERIOR_DESIGN.mainRoof.topOffset,
    zRange: [MAIN_Z0, MAIN_Z1],
    chimneyPenetration: {
      alignment: 'Room_01_LivingRoom/Fireplace/Masonry',
      cutout: [CHIMNEY.cutX0, CHIMNEY.cutX1, CHIMNEY.cutZ0, CHIMNEY.cutZ1],
      shaft: [CHIMNEY.x0, CHIMNEY.x1, CHIMNEY.z0, CHIMNEY.z1],
      note: 'SUP-09 roof-only penetration; no wall opening',
    },
  });
  const west = kit.node('MainRoof_WestSlope', main);
  const east = kit.node('MainRoof_EastSlope', main);
  const westRegions = regionsAroundChimney(B.exterior.minX, B.levels.ridgeX, MAIN_Z0, MAIN_Z1);
  const eastRegions = [[B.levels.ridgeX, B.exterior.maxX, MAIN_Z0, MAIN_Z1]];
  for (const [x0, x1, z0, z1] of westRegions) {
    roofPrism(kit, west, 'ExteriorRoofWood', (x) => B.roofY(x), x0, x1, z0, z1,
      EXTERIOR_DESIGN.mainRoof.undersideOffset, EXTERIOR_DESIGN.mainRoof.topOffset);
  }
  for (const [x0, x1, z0, z1] of eastRegions) {
    roofPrism(kit, east, 'ExteriorRoofWood', (x) => B.roofY(x), x0, x1, z0, z1,
      EXTERIOR_DESIGN.mainRoof.undersideOffset, EXTERIOR_DESIGN.mainRoof.topOffset);
  }
  buildShingles(kit, west, B.exterior.minX, B.levels.ridgeX, Math.atan(B.roof.west.slope), 'west');
  buildShingles(kit, east, B.levels.ridgeX, B.exterior.maxX, -Math.atan(B.roof.east.slope), 'east');
  buildMainRafters(kit, main);
}

function regionsAroundChimney(x0, x1, z0, z1) {
  const a = Math.max(x0, CHIMNEY.cutX0);
  const b = Math.min(x1, CHIMNEY.cutX1);
  const c = Math.max(z0, CHIMNEY.cutZ0);
  const d = Math.min(z1, CHIMNEY.cutZ1);
  if (a >= b || c >= d) return [[x0, x1, z0, z1]];
  return [
    ...(x0 < a ? [[x0, a, z0, z1]] : []),
    ...(b < x1 ? [[b, x1, z0, z1]] : []),
    ...(z0 < c ? [[a, b, z0, c]] : []),
    ...(d < z1 ? [[a, b, d, z1]] : []),
  ].filter(([xa, xb, za, zb]) => xb - xa > 1e-4 && zb - za > 1e-4);
}

function roofPrism(kit, parent, material, yAt, x0, x1, z0, z1, bottomOffset, topOffset) {
  const point = (x, z, offset) => [x, yAt(x) + offset, z];
  const top = [point(x0, z0, topOffset), point(x1, z0, topOffset), point(x1, z1, topOffset), point(x0, z1, topOffset)];
  const bottom = [point(x0, z0, bottomOffset), point(x1, z0, bottomOffset), point(x1, z1, bottomOffset), point(x0, z1, bottomOffset)];
  kit.poly(parent, material, top);
  kit.poly(parent, material, [...bottom].reverse());
  kit.poly(parent, material, [bottom[0], bottom[1], top[1], top[0]]);
  kit.poly(parent, material, [bottom[1], bottom[2], top[2], top[1]]);
  kit.poly(parent, material, [bottom[2], bottom[3], top[3], top[2]]);
  kit.poly(parent, material, [bottom[3], bottom[0], top[0], top[3]]);
}

function buildShingles(kit, parent, xStart, xEnd, angle, side) {
  const shingles = kit.node(`RoofShingles_${side}`, parent);
  const ny = Math.cos(angle);
  const xMin = Math.min(xStart, xEnd) + 0.22;
  const xMax = Math.max(xStart, xEnd) - 0.22;
  const step = 0.48;
  let row = 0;
  for (let x = xMin; x <= xMax + 1e-6; x += step, row += 1) {
    for (let z = MAIN_Z0 + 0.35 + (row % 2) * 0.30; z <= MAIN_Z1 - 0.30; z += 0.72) {
      if (side === 'west' && x > CHIMNEY.cutX0 - 0.31 && x < CHIMNEY.cutX1 + 0.31 &&
        z > CHIMNEY.cutZ0 - 0.35 && z < CHIMNEY.cutZ1 + 0.35) continue;
      const normalClearance = 0.02;
      const center = [x, B.roofY(x) + EXTERIOR_DESIGN.mainRoof.topOffset + normalClearance / ny, z];
      kit.tilted(shingles, 'ExteriorRoofWood', center, [0.46, 0.035, 0.68], 0, 0, angle);
    }
  }
}

function buildMainRafters(kit, parent) {
  const rafters = kit.node('MainRoofRafters', parent);
  for (let z = MAIN_Z0 + 0.30; z <= MAIN_Z1 - 0.25; z += 0.72) {
    const westStart = B.exterior.minX + 0.02;
    const eastEnd = B.exterior.maxX - 0.02;
    const safe = (x, side) => side === 'west'
      ? !(x > CHIMNEY.cutX0 - 0.12 && x < CHIMNEY.cutX1 + 0.12 && z > CHIMNEY.cutZ0 - 0.10 && z < CHIMNEY.cutZ1 + 0.10)
      : true;
    if (safe(westStart, 'west')) {
      kit.beam(rafters, 'ExteriorTimberDark',
        [westStart, B.roofY(westStart) + 0.14, z],
        [B.levels.ridgeX, B.levels.ridgeY + 0.14, z], 0.10, 0.12);
    }
    kit.beam(rafters, 'ExteriorTimberDark',
      [B.levels.ridgeX, B.levels.ridgeY + 0.14, z],
      [eastEnd, B.roofY(eastEnd) + 0.14, z], 0.10, 0.12);
  }
}

function buildRoofTrim(kit, parent) {
  const trim = kit.node('RoofTrim', parent);
  const zFront = MAIN_Z1;
  const zRear = MAIN_Z0;
  const ridgeX = B.levels.ridgeX;
  const eaveWest = B.exterior.minX;
  const eaveEast = B.exterior.maxX;
  for (const z of [zFront, zRear]) {
    kit.beam(trim, 'ExteriorTimberDark',
      [eaveWest, B.roofY(eaveWest) + 0.08, z], [ridgeX, B.levels.ridgeY + 0.08, z], 0.15, 0.06);
    kit.beam(trim, 'ExteriorTimberDark',
      [ridgeX, B.levels.ridgeY + 0.08, z], [eaveEast, B.roofY(eaveEast) + 0.08, z], 0.15, 0.06);
  }
  for (const x of [eaveWest, eaveEast]) {
    kit.box(trim, 'ExteriorTimberDark', [x, B.roofY(x) + 0.07, 0], [0.16, 0.20, MAIN_Z1 - MAIN_Z0]);
  }
  kit.box(trim, 'ExteriorTimberDark', [ridgeX, B.levels.ridgeY + 0.25, 0], [0.22, 0.10, MAIN_Z1 - MAIN_Z0 + 0.04]);
}

function buildChimney(kit, parent) {
  const shaft = kit.node('ChimneyShaft', parent, {
    center: [FIREPLACE_CENTER_X, null, FIREPLACE_CENTER_Z],
    footprint: [CHIMNEY.x0, CHIMNEY.x1, CHIMNEY.z0, CHIMNEY.z1],
    sourceFootprint: 'inside Room_01_LivingRoom/Fireplace/Masonry bounds',
  });
  const roofTop = (x) => B.roofY(x) + EXTERIOR_DESIGN.mainRoof.topOffset;
  const bottom0 = roofTop(CHIMNEY.x0);
  const bottom1 = roofTop(CHIMNEY.x1);
  const topY = 8.16;
  const p00 = [CHIMNEY.x0, bottom0, CHIMNEY.z0];
  const p10 = [CHIMNEY.x1, bottom1, CHIMNEY.z0];
  const p11 = [CHIMNEY.x1, bottom1, CHIMNEY.z1];
  const p01 = [CHIMNEY.x0, bottom0, CHIMNEY.z1];
  const q00 = [CHIMNEY.x0, topY, CHIMNEY.z0];
  const q10 = [CHIMNEY.x1, topY, CHIMNEY.z0];
  const q11 = [CHIMNEY.x1, topY, CHIMNEY.z1];
  const q01 = [CHIMNEY.x0, topY, CHIMNEY.z1];
  kit.poly(shaft, 'ExteriorStone', [p00, p10, q10, q00]);
  kit.poly(shaft, 'ExteriorStone', [p10, p11, q11, q10]);
  kit.poly(shaft, 'ExteriorStone', [p11, p01, q01, q11]);
  kit.poly(shaft, 'ExteriorStone', [p01, p00, q00, q01]);
  kit.poly(shaft, 'ExteriorStone', [q00, q10, q11, q01]);

  const masonry = kit.node('ChimneyStonework', parent);
  // Shallow stone courses are proud of the shaft but remain above its sloping
  // roof seat. Small joints give the stack physical relief without a second core.
  for (let y = bottom0 + 0.28, course = 0; y < topY - 0.32; y += 0.44, course += 1) {
    kit.box(masonry, 'ExteriorStoneLight', [FIREPLACE_CENTER_X, y, CHIMNEY.z1 + 0.018], [0.50, 0.035, 0.036]);
    kit.box(masonry, 'ExteriorStoneLight', [CHIMNEY.x1 + 0.018, y, FIREPLACE_CENTER_Z], [0.036, 0.035, 0.64]);
    if (course % 2 === 0) {
      kit.box(masonry, 'ExteriorStoneLight', [FIREPLACE_CENTER_X, y + 0.21, CHIMNEY.z0 - 0.018], [0.50, 0.035, 0.036]);
    }
  }
  const collar = kit.node('ChimneyFlashing', parent);
  // Four sloped flashing strips sit on the roof skin around the reserved chimney
  // penetration; the shaft's lower face follows the roof plane exactly.
  kit.beam(collar, 'ExteriorIron',
    [CHIMNEY.cutX0, roofTop(CHIMNEY.cutX0) + 0.02, CHIMNEY.cutZ0],
    [CHIMNEY.cutX1, roofTop(CHIMNEY.cutX1) + 0.02, CHIMNEY.cutZ0], 0.05, 0.06);
  kit.beam(collar, 'ExteriorIron',
    [CHIMNEY.cutX0, roofTop(CHIMNEY.cutX0) + 0.02, CHIMNEY.cutZ1],
    [CHIMNEY.cutX1, roofTop(CHIMNEY.cutX1) + 0.02, CHIMNEY.cutZ1], 0.05, 0.06);
  kit.beam(collar, 'ExteriorIron',
    [CHIMNEY.cutX0, roofTop(CHIMNEY.cutX0) + 0.02, CHIMNEY.cutZ0],
    [CHIMNEY.cutX0, roofTop(CHIMNEY.cutX0) + 0.02, CHIMNEY.cutZ1], 0.05, 0.06);
  kit.beam(collar, 'ExteriorIron',
    [CHIMNEY.cutX1, roofTop(CHIMNEY.cutX1) + 0.02, CHIMNEY.cutZ0],
    [CHIMNEY.cutX1, roofTop(CHIMNEY.cutX1) + 0.02, CHIMNEY.cutZ1], 0.05, 0.06);

  const cap = kit.node('ChimneyCap', parent);
  kit.cushion(cap, 'ExteriorStoneLight', [FIREPLACE_CENTER_X, 8.25, FIREPLACE_CENTER_Z], [0.78, 0.18, 0.86], 0.04);
  kit.box(cap, 'ExteriorStone', [FIREPLACE_CENTER_X, 8.37, FIREPLACE_CENTER_Z], [0.60, 0.08, 0.68]);
  kit.box(cap, 'ChimneySoot', [FIREPLACE_CENTER_X, 8.414, FIREPLACE_CENTER_Z], [0.27, 0.012, 0.34]);
  for (const x of [FIREPLACE_CENTER_X - 0.23, FIREPLACE_CENTER_X + 0.23]) {
    kit.box(cap, 'RoofSnow', [x, 8.415, FIREPLACE_CENTER_Z], [0.10, 0.035, 0.68]);
  }
}

function buildFrontDoor(kit, parent, o) {
  const record = openingRecord(o);
  const group = kit.node('Door_S1', parent, { opening: record, roomCounterpart: 'Room_01_LivingRoom/Openings/Door/FrontDoorLeaf_S1' });
  const span = B.openingSpan(o).a;
  const frontZ = o.wall === 'south' ? B.exterior.maxZ + 0.10 : B.exterior.minZ - 0.10;
  const backZ = o.wall === 'south' ? B.exterior.maxZ + 0.02 : B.exterior.minZ - 0.02;
  const half = o.width / 2;
  const radius = (half ** 2 + o.archRise ** 2) / (2 * o.archRise);
  const cy = o.sill + o.height + o.archRise - radius;
  const archY = (u) => cy + Math.sqrt(Math.max(0, radius ** 2 - u ** 2));
  const outline = [[span[0], o.sill, frontZ], [span[1], o.sill, frontZ], [span[1], o.sill + o.height, frontZ]];
  const steps = 16;
  for (let i = 1; i <= steps; i += 1) {
    const u = half - (i / steps) * o.width;
    outline.push([o.along + u, archY(u), frontZ]);
  }
  const leaf = kit.node('DoorLeaf_S1', group, { openingId: 'S1', clearWidth: o.width, sill: o.sill, archRise: o.archRise });
  kit.poly(leaf, 'ExteriorTimber', outline);
  kit.poly(leaf, 'ExteriorTimber', [...outline].reverse().map(([x, y]) => [x, y, backZ]));
  const backOutline = [...outline].reverse().map(([x, y]) => [x, y, backZ]);
  for (let i = 0; i < outline.length; i += 1) {
    const j = (i + 1) % outline.length;
    kit.poly(leaf, 'ExteriorTimberDark', [outline[i], outline[j], backOutline[outline.length - 1 - j], backOutline[outline.length - 1 - i]]);
  }

  const panels = kit.node('DoorPanels_S1', group);
  for (const x of [o.along - 0.29, o.along, o.along + 0.29]) {
    kit.box(panels, 'ExteriorTimberDark', [x, 1.04, frontZ + 0.024], [0.045, 1.62, 0.035]);
  }
  for (const y of [0.42, 1.06, 1.70]) {
    kit.box(panels, 'ExteriorTimberDark', [o.along, y, frontZ + 0.026], [0.76, 0.035, 0.035]);
  }
  kit.box(panels, 'ExteriorTimber', [o.along, 0.72, frontZ + 0.030], [0.44, 0.48, 0.04]);
  kit.box(panels, 'ExteriorTimber', [o.along, 1.40, frontZ + 0.030], [0.44, 0.48, 0.04]);

  const frame = kit.node('DoorFrame_S1', group);
  const surroundDepth = 0.18;
  for (const x of [span[0] - 0.09, span[1] + 0.09]) {
    kit.box(frame, 'ExteriorStone', [x, (o.sill + o.sill + o.height) / 2, B.exterior.maxZ + 0.09], [0.18, o.height, surroundDepth]);
  }
  buildArchRing(kit, frame, o, B.exterior.maxZ + 0.18, B.exterior.maxZ + 0.02, 0.17);

  const hardware = kit.node('DoorHardware_S1', group);
  kit.box(hardware, 'ExteriorIron', [o.along + 0.32, 1.02, frontZ + 0.06], [0.035, 0.22, 0.04]);
  kit.ball(hardware, 'ExteriorIron', [o.along + 0.32, 1.08, frontZ + 0.09], [0.07, 0.07, 0.045]);

  const wreath = kit.node('DoorWreath_S1', group);
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    const x = o.along + 0.27 * Math.cos(a);
    const y = 1.62 + 0.31 * Math.sin(a);
    kit.ball(wreath, 'ExteriorTimberDark', [x, y, frontZ + 0.075], [0.075, 0.09, 0.045]);
  }
  for (const [dx, dy] of [[-0.12, 0.04], [0.08, -0.13], [0.13, 0.10]]) {
    kit.ball(wreath, 'LanternGlass', [o.along + dx, 1.62 + dy, frontZ + 0.105], [0.045, 0.045, 0.035]);
  }
}

function buildArchRing(kit, parent, o, zFront, zBack, band) {
  const half = o.width / 2;
  const rise = o.archRise;
  const r = (half ** 2 + rise ** 2) / (2 * rise);
  const cy = o.sill + o.height + rise - r;
  const rOuter = r + band;
  const p0 = Math.asin(-half / r);
  const p1 = Math.asin(half / r);
  const segments = 12;
  for (let i = 0; i < segments; i += 1) {
    const a0 = p0 + (p1 - p0) * (i / segments);
    const a1 = p0 + (p1 - p0) * ((i + 1) / segments);
    const inner0 = [o.along + r * Math.sin(a0), cy + r * Math.cos(a0)];
    const inner1 = [o.along + r * Math.sin(a1), cy + r * Math.cos(a1)];
    const outer1 = [o.along + rOuter * Math.sin(a1), cy + rOuter * Math.cos(a1)];
    const outer0 = [o.along + rOuter * Math.sin(a0), cy + rOuter * Math.cos(a0)];
    const front = [[...inner0, zFront], [...inner1, zFront], [...outer1, zFront], [...outer0, zFront]];
    const back = front.map(([x, y]) => [x, y, zBack]).reverse();
    kit.poly(parent, 'ExteriorStoneLight', front);
    kit.poly(parent, 'ExteriorStoneLight', back);
    for (let j = 0; j < 4; j += 1) {
      const k = (j + 1) % 4;
      kit.poly(parent, 'ExteriorStone', [front[j], front[k], back[3 - k], back[3 - j]]);
    }
  }
}

function buildWindow(kit, parent, o) {
  const record = openingRecord(o);
  const group = kit.node(`Window_${o.id}`, parent, {
    opening: record,
    roomCounterpart: `Room_01_LivingRoom/Openings/WindowFrame_${o.id}`,
  });
  const face = B.openingSpan(o).outer;
  const normal = o.wall === 'south' ? 1 : o.wall === 'north' ? -1 : o.wall === 'east' ? 1 : -1;
  const u0 = o.along - o.width / 2;
  const u1 = o.along + o.width / 2;
  const y0 = o.sill;
  const y1 = o.sill + o.height;
  const frame = kit.node(`WindowFrame_${o.id}`, group);
  const stile = 0.085;
  const frameU0 = u0 - 0.09;
  const frameU1 = u1 + 0.09;
  const frameY0 = y0 - 0.075;
  const frameY1 = y1 + 0.075;
  wallBox(kit, frame, o.wall, frameU0, u0 + 0.018, frameY0, frameY1, 0.035, 0.10, 'ExteriorTimberDark');
  wallBox(kit, frame, o.wall, u1 - 0.018, frameU1, frameY0, frameY1, 0.035, 0.10, 'ExteriorTimberDark');
  wallBox(kit, frame, o.wall, frameU0, frameU1, frameY0, y0 + 0.025, 0.035, 0.10, 'ExteriorTimber');
  wallBox(kit, frame, o.wall, frameU0, frameU1, y1 - 0.02, frameY1, 0.035, 0.10, 'ExteriorTimber');
  // A shallow projecting sill stays within a small finish offset of the B0 face.
  wallBox(kit, frame, o.wall, frameU0 - 0.035, frameU1 + 0.035, y0 - 0.11, y0 - 0.035, 0.02, 0.10, 'ExteriorStoneLight');

  const glass = kit.node(`WindowGlass_${o.id}`, group, {
    openingId: o.id,
    clearAperture: { along: [u0, u1], y: [y0, y1], exteriorPlane: face },
  });
  wallBox(kit, glass, o.wall, u0, u1, y0, y1, 0.035, 0.025, 'WindowGlass');

  const leaves = kit.node(`WindowLeaves_${o.id}`, group);
  const leafCount = Math.max(1, o.leaves);
  const leafWidth = o.width / leafCount;
  for (let leafIndex = 0; leafIndex < leafCount; leafIndex += 1) {
    const leaf = kit.node(`WindowLeaf_${o.id}_${leafIndex}`, leaves, { openingId: o.id, leafIndex });
    const a0 = u0 + leafIndex * leafWidth;
    const a1 = a0 + leafWidth;
    const mid = (a0 + a1) / 2;
    // A real framed sash; the glass remains slightly behind the raised rails.
    wallBox(kit, leaf, o.wall, a0 + 0.02, a0 + stile, y0 + 0.02, y1 - 0.02, 0.08, 0.045, 'ExteriorTimber');
    wallBox(kit, leaf, o.wall, a1 - stile, a1 - 0.02, y0 + 0.02, y1 - 0.02, 0.08, 0.045, 'ExteriorTimber');
    wallBox(kit, leaf, o.wall, a0 + stile, a1 - stile, y0 + 0.02, y0 + stile, 0.08, 0.045, 'ExteriorTimber');
    wallBox(kit, leaf, o.wall, a0 + stile, a1 - stile, y1 - stile, y1 - 0.02, 0.08, 0.045, 'ExteriorTimber');
    if (o.panes >= 4) {
      wallBox(kit, leaf, o.wall, mid - 0.022, mid + 0.022, y0 + stile, y1 - stile, 0.095, 0.045, 'ExteriorTimberDark');
      wallBox(kit, leaf, o.wall, a0 + stile, a1 - stile, (y0 + y1) / 2 - 0.022, (y0 + y1) / 2 + 0.022, 0.095, 0.045, 'ExteriorTimberDark');
    }
  }
  // All window nodes carry a single explicit E10-B0 record. These outside
  // frames/glazing dress the wall-owned aperture; they do not cut or move it.
  void(normal);
}

function wallBox(kit, parent, wall, u0, u1, y0, y1, offset, depth, material) {
  const face = wall === 'south' ? B.exterior.maxZ
    : wall === 'north' ? B.exterior.minZ
      : wall === 'east' ? B.exterior.maxX : B.exterior.minX;
  const sign = wall === 'south' || wall === 'east' ? 1 : -1;
  const alongMid = (u0 + u1) / 2;
  const yMid = (y0 + y1) / 2;
  if (wall === 'south' || wall === 'north') {
    kit.box(parent, material, [alongMid, yMid, face + sign * (offset + depth / 2)], [u1 - u0, y1 - y0, depth]);
  } else {
    kit.box(parent, material, [face + sign * (offset + depth / 2), yMid, alongMid], [depth, y1 - y0, u1 - u0]);
  }
}

function buildGableTimber(kit, parent) {
  const group = kit.node('GableTimber', parent);
  const ridgeX = B.levels.ridgeX;
  for (const [z, sign] of [[MAIN_Z1, 1], [MAIN_Z0, -1]]) {
    const faceZ = z;
    kit.beam(group, 'ExteriorTimberDark',
      [B.exterior.minX, B.roofY(B.exterior.minX) + 0.10, faceZ],
      [ridgeX, B.levels.ridgeY + 0.10, faceZ], 0.18, 0.06);
    kit.beam(group, 'ExteriorTimberDark',
      [ridgeX, B.levels.ridgeY + 0.10, faceZ],
      [B.exterior.maxX, B.roofY(B.exterior.maxX) + 0.10, faceZ], 0.18, 0.06);
    // The horizontal tie is above S4, not across its clear opening.
    kit.beam(group, 'ExteriorTimber', [-2.1, 5.88, faceZ], [1.9, 5.88, faceZ], 0.15, 0.06);
    kit.beam(group, 'ExteriorTimber', [-0.92, 5.76, faceZ], [-0.92, 6.42, faceZ], 0.12, 0.06);
    kit.beam(group, 'ExteriorTimber', [0.72, 5.76, faceZ], [0.72, 6.42, faceZ], 0.12, 0.06);
    kit.beam(group, 'ExteriorTimberDark', [-3.55, 5.04, faceZ], [-1.05, 6.72, faceZ], 0.12, 0.06);
    kit.beam(group, 'ExteriorTimberDark', [0.82, 6.72, faceZ], [3.60, 5.02, faceZ], 0.12, 0.06);
    kit.beam(group, 'ExteriorTimber', [-0.10, 5.95, faceZ], [-0.10, 6.96, faceZ], 0.11, 0.06);
  }
}

function buildFrontCornerDetails(kit, parent) {
  const trim = kit.node('FrontFacadeTrim', parent);
  const z = B.exterior.maxZ + 0.04;
  // Exposed timber posts only occupy wall piers between scheduled openings.
  for (const x of [-4.12, -1.42, 1.02, 2.80, 4.12]) {
    kit.box(trim, 'ExteriorTimberDark', [x, 2.45, z], [0.12, 4.52, 0.045]);
  }
  kit.box(trim, 'ExteriorTimberDark', [0, 4.78, z], [8.34, 0.16, 0.045]);
  kit.box(trim, 'ExteriorTimber', [0, 0.38, z], [8.30, 0.14, 0.045]);
  // Small stone corner returns are proud finish blocks, not a second wall skin.
  for (const x of [-4.28, 4.28]) {
    for (const y of [0.44, 0.72, 1.00]) {
      kit.cushion(trim, 'ExteriorStone', [x, y, B.exterior.maxZ + 0.04], [0.24, 0.22, 0.10], 0.035);
    }
  }
}

function buildWallLanterns(kit, parent) {
  const lights = kit.node('EntryWallLanterns', parent);
  for (const [i, x] of [-0.96, 0.77].entries()) {
    const lamp = kit.node(`WallLantern_${i === 0 ? 'West' : 'East'}`, lights);
    const z = B.exterior.maxZ + 0.035;
    kit.box(lamp, 'ExteriorIron', [x, 2.18, z], [0.14, 0.30, 0.03]);
    kit.beam(lamp, 'ExteriorIron', [x, 2.32, z + 0.015], [x, 2.48, z + 0.07], 0.035, 0.025);
    kit.box(lamp, 'LanternGlass', [x, 2.64, z + 0.07], [0.22, 0.30, 0.12]);
    kit.box(lamp, 'ExteriorIron', [x, 2.82, z + 0.07], [0.30, 0.055, 0.16]);
    kit.box(lamp, 'ExteriorIron', [x, 2.45, z + 0.07], [0.25, 0.045, 0.14]);
    kit.box(lamp, 'ExteriorIron', [x, 2.60, z + 0.13], [0.04, 0.32, 0.025]);
  }
}

function porchRoofY(x) {
  const p = EXTERIOR_DESIGN.porch;
  const distance = x <= p.centerX ? p.centerX - p.minX : p.maxX - p.centerX;
  const run = Math.abs(x - p.centerX);
  return p.ridgeY - (p.ridgeY - p.eaveY) * (run / distance);
}

function buildPorch(kit, parent) {
  const p = EXTERIOR_DESIGN.porch;
  const deck = kit.node('PorchDeck', parent);
  kit.box(deck, 'ExteriorTimber', [0, 0.08, (p.backZ + p.frontZ) / 2], [p.maxX - p.minX, 0.16, p.frontZ - p.backZ]);
  for (let x = p.minX + 0.2; x <= p.maxX - 0.2; x += 0.48) {
    kit.box(deck, 'ExteriorTimberDark', [x, 0.165, (p.backZ + p.frontZ) / 2], [0.035, 0.012, p.frontZ - p.backZ - 0.06]);
  }

  const roof = kit.node('PorchRoof', parent, {
    centerX: p.centerX,
    xRange: [p.minX, p.maxX],
    zRange: [p.backZ, p.frontZ],
    ridgeY: p.ridgeY,
    eaveY: p.eaveY,
    thickness: p.roofThickness,
    status: 'SUP-02 exterior-only fit; not an E10-B0 wall or room dimension',
  });
  const west = kit.node('PorchRoof_WestSlope', roof);
  const east = kit.node('PorchRoof_EastSlope', roof);
  roofPrism(kit, west, 'ExteriorRoofWood', porchRoofY, p.minX, p.centerX, p.backZ, p.frontZ, 0.015, p.roofThickness);
  roofPrism(kit, east, 'ExteriorRoofWood', porchRoofY, p.centerX, p.maxX, p.backZ, p.frontZ, 0.015, p.roofThickness);
  buildPorchRafters(kit, roof);

  const piers = kit.node('StonePiers', parent);
  const posts = kit.node('PorchPosts', parent);
  const beams = kit.node('PorchBeams', parent);
  for (let i = 0; i < p.postX.length; i += 1) {
    const x = p.postX[i];
    const z = p.postZ;
    const pier = kit.node(`StonePier_${i + 1}`, piers);
    kit.cushion(pier, 'ExteriorStone', [x, 0.36, z], [0.50, 0.72, 0.50], 0.045);
    kit.cushion(pier, 'ExteriorStoneLight', [x, 0.76, z], [0.58, 0.10, 0.58], 0.035);
    const post = kit.node(`TimberPost_${i + 1}`, posts);
    const postTop = porchRoofY(x) - 0.015;
    kit.box(post, 'ExteriorTimberDark', [x, (0.82 + postTop) / 2, z], [0.17, postTop - 0.82, 0.17]);
    kit.box(post, 'ExteriorTimber', [x, 0.90, z], [0.27, 0.12, 0.27]);
    kit.box(post, 'ExteriorTimber', [x, postTop - 0.08, z], [0.25, 0.16, 0.25]);
    kit.beam(beams, 'ExteriorTimberDark', [x, postTop - 0.08, p.backZ + 0.04], [x, postTop - 0.08, p.frontZ - 0.04], 0.11, 0.12);
  }
  // Gable fascia and ridge beam at the porch front; all parts remain south of
  // the wall outer face (z >= 3.30).
  const frontZ = p.frontZ + 0.04;
  kit.beam(beams, 'ExteriorTimberDark', [p.minX, p.eaveY, frontZ], [p.centerX, p.ridgeY, frontZ], 0.15, 0.17);
  kit.beam(beams, 'ExteriorTimberDark', [p.centerX, p.ridgeY, frontZ], [p.maxX, p.eaveY, frontZ], 0.15, 0.17);
  kit.box(beams, 'ExteriorTimberDark', [p.centerX, p.ridgeY - 0.04, (p.backZ + p.frontZ) / 2], [0.17, 0.18, p.frontZ - p.backZ]);

  const steps = kit.node('PorchSteps', parent);
  kit.cushion(steps, 'ExteriorStoneLight', [p.centerX, 0.08, p.frontZ + 0.18], [1.75, 0.16, 0.36], 0.035);
  kit.cushion(steps, 'ExteriorStone', [p.centerX, 0.055, p.frontZ + 0.48], [1.48, 0.11, 0.26], 0.03);
}

function buildPorchRafters(kit, parent) {
  const p = EXTERIOR_DESIGN.porch;
  const rafters = kit.node('PorchRafters', parent);
  for (let z = p.backZ + 0.16; z <= p.frontZ - 0.10; z += 0.34) {
    kit.beam(rafters, 'ExteriorTimberDark', [p.minX + 0.02, porchRoofY(p.minX) - 0.06, z],
      [p.centerX, porchRoofY(p.centerX) - 0.06, z], 0.09, 0.11);
    kit.beam(rafters, 'ExteriorTimberDark', [p.centerX, porchRoofY(p.centerX) - 0.06, z],
      [p.maxX - 0.02, porchRoofY(p.maxX) - 0.06, z], 0.09, 0.11);
  }
}

function buildMainRoofSnow(kit, parent) {
  const snow = kit.node('MainRoofSnow', parent);
  const west = kit.node('RoofSnow_West', snow);
  const east = kit.node('RoofSnow_East', snow);
  const westRegions = regionsAroundChimney(B.exterior.minX, B.levels.ridgeX - 0.08, MAIN_Z0 + 0.10, MAIN_Z1 - 0.10);
  const eastRegions = [[B.levels.ridgeX + 0.08, B.exterior.maxX, MAIN_Z0 + 0.10, MAIN_Z1 - 0.10]];
  for (const [x0, x1, z0, z1] of westRegions) {
    roofPrism(kit, west, 'RoofSnow', (x) => B.roofY(x), x0, x1, z0, z1, 0.29, 0.32);
  }
  for (const [x0, x1, z0, z1] of eastRegions) {
    roofPrism(kit, east, 'RoofSnow', (x) => B.roofY(x), x0, x1, z0, z1, 0.29, 0.32);
  }
  const ridge = kit.node('MainRoofSnowRidge', snow);
  kit.cushion(ridge, 'RoofSnow', [B.levels.ridgeX, B.levels.ridgeY + 0.25, 0], [0.46, 0.14, MAIN_Z1 - MAIN_Z0 - 0.18], 0.065);
  // Rounded snow lips sit on the outside eaves; these have real volume and do
  // not enter the room volume (the eave line is outside x=±4.12).
  const lips = kit.node('SnowEaveLips', snow);
  for (const side of [-1, 1]) {
    const x = side * (B.exterior.maxX - 0.05);
    for (let z = MAIN_Z0 + 0.36, i = 0; z <= MAIN_Z1 - 0.30; z += 0.82, i += 1) {
      const y = B.roofY(x) + 0.26 + (i % 3) * 0.015;
      kit.cushion(lips, 'RoofSnow', [x, y, z], [0.26 + (i % 2) * 0.04, 0.13, 0.52], 0.055);
    }
  }
}

function buildPorchSnow(kit, parent) {
  const p = EXTERIOR_DESIGN.porch;
  const snow = kit.node('PorchSnow', parent);
  roofPrism(kit, snow, 'RoofSnow', porchRoofY, p.minX + 0.08, p.centerX, p.backZ + 0.06, p.frontZ - 0.06, p.roofThickness, p.roofThickness + 0.10);
  roofPrism(kit, snow, 'RoofSnow', porchRoofY, p.centerX, p.maxX - 0.08, p.backZ + 0.06, p.frontZ - 0.06, p.roofThickness, p.roofThickness + 0.10);
  const lip = kit.node('PorchSnowLip', snow);
  for (let x = p.minX + 0.25, i = 0; x <= p.maxX - 0.25; x += 0.54, i += 1) {
    kit.cushion(lip, 'RoofSnow', [x, porchRoofY(x) + 0.23, p.frontZ], [0.42, 0.12, 0.20], 0.05);
  }
}

function buildIcicles(kit, parent) {
  const group = kit.node('Icicles', parent);
  for (const side of [-1, 1]) {
    const x = side * (B.exterior.maxX - 0.025);
    for (let z = MAIN_Z0 + 0.28, i = 0; z <= MAIN_Z1 - 0.20; z += 0.48, i += 1) {
      if (side < 0 && z > CHIMNEY.cutZ0 - 0.35 && z < CHIMNEY.cutZ1 + 0.35) continue;
      const top = B.roofY(x) + 0.18;
      const length = 0.20 + (i % 4) * 0.065;
      kit.cyl(group, 'Ice', [x, top - length, z], [x, top, z], 0.006, 0.045 + (i % 2) * 0.006, 8);
    }
  }
  const p = EXTERIOR_DESIGN.porch;
  for (let x = p.minX + 0.20, i = 0; x <= p.maxX - 0.20; x += 0.48, i += 1) {
    if (p.postX.some((postX) => Math.abs(postX - x) < 0.20)) continue;
    const top = porchRoofY(x) + p.roofThickness + 0.015;
    const length = 0.14 + (i % 3) * 0.055;
    kit.cyl(group, 'Ice', [x, top - length, p.frontZ + 0.02], [x, top, p.frontZ + 0.02], 0.005, 0.036, 8);
  }
}

function buildChimneySnow(kit, parent) {
  const snow = kit.node('ChimneySnow', parent);
  const y = EXTERIOR_DESIGN.chimney.capTopY - 0.04;
  kit.cushion(snow, 'RoofSnow', [FIREPLACE_CENTER_X - 0.30, y, FIREPLACE_CENTER_Z], [0.16, 0.06, 0.66], 0.035);
  kit.cushion(snow, 'RoofSnow', [FIREPLACE_CENTER_X + 0.30, y, FIREPLACE_CENTER_Z], [0.16, 0.06, 0.66], 0.035);
}

// Direct build command (ADR-001/002): node e10/exterior/exterior.mjs
if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const kit = createKit({
    generator: `E10 Pink Teddy House · exterior v001 · shared-generator v001`,
    textureBase: new URL('../textures/', import.meta.url),
    seed: 20261203,
    emitColor: false,
    tangentMode: 'none',
    weldVerts: false,
    worldUV: true,
  });
  registerExteriorMaterials(kit);
  buildExterior(kit);
  kit.save(new URL('../assets/e10-pink-teddy-house-exterior-v001.glb', import.meta.url));
  console.log('Exterior exported:', kit.G.nodes.length, 'nodes,', kit.G.meshes.length, 'meshes,', kit.G.materials.length, 'materials');
}
