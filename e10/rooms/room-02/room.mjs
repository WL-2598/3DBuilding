// E10 · Room 2 · Loft bedroom.
// Room 1 owns the shell, loft deck, openings and stair. Room 2 contributes only
// interior roof lining, loft furniture and decoration in the E10-B0 frame.
import { E10_B0 as B } from '../../spec/envelope.mjs';

const X0 = B.loft.bounds.minX;
const X1 = B.loft.bounds.maxX;
const Z0 = B.loft.bounds.minZ;
const Z1 = B.loft.bounds.maxZ;
const FLOOR = B.loft.floorY;

// SUP-11: all furniture sizes and positions below are visual-proportion
// inferences from I01, explicitly approved by the user. They are not measured
// values in E10-B0; architectural anchors continue to come only from B.
export const ROOM02_DESIGN = {
  id: 'SUP-11',
  source: 'e10/reference/I01_双层阁楼卧室剖面_粉色玩偶.webp',
  basis: 'Furniture dimensions and placements visually inferred from I01 proportions; not measured envelope data.',
  placementRule: 'Bed, teddy, reading seat, bookcases and desk are all on the loft floor, per user direction; the lower-floor bed in the cutaway is not used.',
  bed: { center: [0.15, -1.62], footprint: [1.92, 2.15], headboardHeight: 1.48 },
  pinkTeddy: { seatCenter: [0.68, -0.84], seatHeight: 0.61, overallHeight: 0.91 },
  readingCorner: { center: [-3.58, -0.74], footprint: [1.08, 1.56], overallHeight: 1.08 },
  bookcases: [
    { name: 'Bookcase_West', center: [-2.30, -2.82], size: [0.96, 0.34, 1.86] },
    { name: 'Bookcase_East', center: [1.78, -2.82], size: [0.96, 0.34, 1.86] },
  ],
  desk: { center: [2.62, -1.25], top: [0.82, 1.30], height: 0.85, chairCenter: [1.72, -1.25], chairFootprint: [0.54, 0.52], chairHeight: 1.05 },
  rug: { center: [0.15, -1.45], size: [3.55, 2.62] },
  trunks: [
    { name: 'TravelChest_West', center: [-2.72, -1.92], size: [0.76, 0.48, 0.46], scale: 1.0 },
    { name: 'TravelChest_East', center: [2.38, -2.28], size: [0.76, 0.48, 0.46], scale: 0.82 },
  ],
  basket: { center: [-3.45, -1.82], size: [0.34, 0.32, 0.34] },
  pendant: { center: [0.88, -1.62], drop: 1.95 },
  roofLining: { insetFromB0Roof: 0.10, boardThickness: 0.06, rafterSpacing: 0.92 },
};

export function buildRoom02(kit) {
  const root = kit.node('E10_PinkTeddyHouse');
  const room = kit.node('Room_02_LoftBedroom', root);

  const architecture = kit.node('Architecture', room);
  const roof = kit.node('RoofLining', architecture);
  buildRoofLining(kit, roof);

  const furniture = kit.node('Furniture', room);
  const decorations = kit.node('Decorations', room);
  const lighting = kit.node('Lighting', room);

  buildRug(kit, decorations);
  buildReadingCorner(kit, furniture, decorations, lighting);
  buildBookcases(kit, furniture, decorations);
  buildBed(kit, furniture, decorations);
  buildWritingDesk(kit, furniture, decorations, lighting);
  buildChests(kit, decorations);
  buildPendant(kit, lighting);

  const metadata = kit.node('Metadata', room);
  kit.G.nodes[metadata].extras = {
    assetId: 'E10-room-02',
    room: 'Room_02_LoftBedroom',
    envelope: `${B.id} ${B.version}`,
    reference: ROOM02_DESIGN.source,
    referenceInterpretation: ROOM02_DESIGN.placementRule,
    units: B.units,
    frame: B.frame,
    measuredEnvelopeAnchors: {
      loftBounds: B.loft.bounds,
      loftFloorY: B.loft.floorY,
      deckSoffitY: B.levels.deckSoffitY,
      deckTopY: B.levels.deckTopY,
      ridgeX: B.levels.ridgeX,
      ridgeY: B.levels.ridgeY,
      eaveY: B.levels.eaveY,
      stair: B.stair,
      openings: B.openings.map(({ id, wall, along, width, height, sill }) => ({ id, wall, along, width, height, sill })),
    },
    ownership: B.ownership['room-02'],
    exclusions: ['Floor', 'Walls', 'LoftDeck', 'Stair', 'Openings'],
    readingSeatNote: 'Built-in west-side reading seat only. No loft wall aperture or glazing is added; openings remain exactly those in E10-B0.',
    supplementaryDesign: ROOM02_DESIGN,
    generator: 'e10/rooms/room-02/room-02-loft-bedroom.mjs',
  };
  return { root, room };
}

function buildRoofLining(kit, parent) {
  // The two planes use the measured E10-B0 roofY(x) profile and loft bounds.
  // Panel setback/thickness and the secondary timber trim are visual finish
  // choices under SUP-11; they do not change the envelope roof or outer shell.
  const z = (Z0 + Z1) / 2;
  const depth = Z1 - Z0;
  const ridgeX = B.levels.ridgeX;
  const setback = ROOM02_DESIGN.roofLining.insetFromB0Roof;
  const thickness = ROOM02_DESIGN.roofLining.boardThickness;
  const leftSlope = Math.atan2(B.levels.ridgeY - B.levels.eaveY, ridgeX - B.roof.west.eaveX);
  const rightSlope = Math.atan2(B.levels.eaveY - B.levels.ridgeY, B.roof.east.eaveX - ridgeX);
  const leftInset = (thickness / 2) * Math.sin(Math.abs(leftSlope)) + 0.002;
  const rightInset = (thickness / 2) * Math.sin(Math.abs(rightSlope)) + 0.002;
  const leftX = X0 + leftInset;
  const rightX = X1 - rightInset;
  const addSlope = (x0, x1) => {
    const y0 = B.roofY(x0) - setback;
    const y1 = B.roofY(x1) - setback;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const length = Math.hypot(dx, dy);
    kit.tilted(parent, 'LoftWalnut', [(x0 + x1) / 2, (y0 + y1) / 2, z],
      [length, thickness, depth], 0, 0, Math.atan2(dy, dx));
  };
  addSlope(leftX, ridgeX);
  addSlope(ridgeX, rightX);

  const ridgeCapHeight = 0.12;
  kit.box(parent, 'CarvedWalnut', [ridgeX, B.levels.ridgeY - setback + thickness / 2 - ridgeCapHeight / 2, z],
    [0.16, ridgeCapHeight, depth]);

  // Slim exposed rafters echo I01 while staying beneath the same measured roof
  // planes. Their spacing and section are supplementary finish proportions.
  const rafters = kit.node('RoofRafters', parent);
  const step = ROOM02_DESIGN.roofLining.rafterSpacing;
  const centerlineDrop = setback + thickness / 2 + 0.055;
  for (let rz = Z0 + 0.30; rz <= Z1 - 0.20; rz += step) {
    const leftStartX = X0 + 0.08;
    const rightEndX = X1 - 0.08;
    kit.beam(rafters, 'CarvedWalnut',
      [leftStartX, B.roofY(leftStartX) - centerlineDrop, rz],
      [ridgeX, B.levels.ridgeY - centerlineDrop, rz], 0.13, 0.11);
    kit.beam(rafters, 'CarvedWalnut',
      [ridgeX, B.levels.ridgeY - centerlineDrop, rz],
      [rightEndX, B.roofY(rightEndX) - centerlineDrop, rz], 0.13, 0.11);
  }
}

function buildRug(kit, parent) {
  const { center: [x, z], size: [width, depth] } = ROOM02_DESIGN.rug;
  kit.box(parent, 'Rug', [x, FLOOR + 0.025, z], [width, 0.04, depth]);
  const inset = 0.07;
  for (const side of [-1, 1]) {
    kit.box(parent, 'QuiltRose', [x + side * (width / 2 - 0.045), FLOOR + 0.049, z],
      [0.035, 0.012, depth - 2 * inset]);
    kit.box(parent, 'QuiltRose', [x, FLOOR + 0.049, z + side * (depth / 2 - 0.045)],
      [width - 2 * inset, 0.012, 0.035]);
  }
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
    kit.ball(parent, 'QuiltGold', [x + dx * (width / 2 - 0.025), FLOOR + 0.066,
      z + dz * (depth / 2 - 0.025)], [0.045, 0.024, 0.045]);
  }
}

function buildReadingCorner(kit, furniture, decor, lighting) {
  const { center: [x, z], footprint: [width, length] } = ROOM02_DESIGN.readingCorner;
  const nook = kit.node('BayWindowReadingCorner', furniture);
  const backX = x - width / 2 + 0.17;
  const seatX = x + 0.06;
  const seatZ = z;

  // Projecting built-in window seat against the west side; it reads as a bay
  // nook in the I01 composition without inventing a wall opening or glass.
  kit.box(nook, 'CarvedWalnut', [x, FLOOR + 0.27, seatZ], [width, 0.20, length]);
  kit.box(nook, 'LoftWalnut', [backX, FLOOR + 0.66, seatZ], [0.12, 0.70, length - 0.14]);
  for (const side of [-1, 1]) {
    kit.tilted(nook, 'LoftWalnut', [x + width * 0.30, FLOOR + 0.42, z + side * (length / 2 - 0.10)],
      [0.48, 0.12, 0.13], 0, side * 0.16, 0);
  }
  kit.cushion(nook, 'KnitCream', [seatX, FLOOR + 0.44, seatZ], [width - 0.30, 0.16, length - 0.30], 0.075);
  kit.cushion(nook, 'QuiltRose', [backX + 0.12, FLOOR + 0.76, z - 0.30], [0.17, 0.34, 0.40], 0.07);
  kit.cushion(nook, 'QuiltTeal', [backX + 0.12, FLOOR + 0.76, z + 0.22], [0.17, 0.34, 0.40], 0.07);
  kit.box(nook, 'GoldenOak', [x + width * 0.34, FLOOR + 0.62, z], [0.22, 0.08, 0.62]);

  kit.box(decor, 'BookRed', [x + width * 0.34, FLOOR + 0.72, z - 0.12], [0.15, 0.05, 0.22]);
  kit.box(decor, 'BookBlue', [x + width * 0.36, FLOOR + 0.78, z - 0.11], [0.16, 0.05, 0.21]);

  const lampX = x + width * 0.43;
  const lampZ = z + length * 0.32;
  kit.cyl(lighting, 'CarvedWalnut', [lampX, FLOOR + 0.88, lampZ], [lampX, FLOOR + 1.17, lampZ], 0.035, 0.03, 10);
  kit.box(lighting, 'Brass', [lampX, FLOOR + 1.20, lampZ], [0.31, 0.10, 0.31]);
  kit.box(lighting, 'LampGlow', [lampX, FLOOR + 1.08, lampZ], [0.23, 0.16, 0.23]);
}

function buildBookcases(kit, furniture, decor) {
  const group = kit.node('Bookcases', furniture);
  for (const spec of ROOM02_DESIGN.bookcases) {
    makeBookcase(kit, group, decor, spec);
  }
}

function makeBookcase(kit, parent, decor, spec) {
  const shelf = kit.node(spec.name, parent);
  const [x, z] = spec.center;
  const [width, depth, height] = spec.size;
  const base = FLOOR;
  const side = 0.075;
  const board = 0.045;
  const frontZ = z + depth / 2;
  const backZ = z - depth / 2 + 0.025;

  // Open carcass: side stiles, a thin backboard, cap and plinth, not a solid box.
  for (const sx of [-1, 1]) {
    kit.box(shelf, 'CarvedWalnut', [x + sx * (width / 2 - side / 2), base + height / 2, z],
      [side, height, depth]);
  }
  kit.box(shelf, 'GoldenOak', [x, base + height / 2, backZ], [width - 2 * side, height - 0.10, 0.035]);
  kit.box(shelf, 'CarvedWalnut', [x, base + 0.045, z], [width, 0.09, depth]);
  kit.box(shelf, 'GoldenOak', [x, base + height - 0.045, z], [width + 0.06, 0.09, depth + 0.06]);

  const shelfY = [0.15, 0.49, 0.83, 1.17, 1.51].map((offset) => base + offset);
  const palette = ['BookRed', 'BookBlue', 'BookGreen', 'BookTan', 'BookPlum', 'BookTan'];
  for (let row = 0; row < shelfY.length; row += 1) {
    const y = shelfY[row];
    kit.box(shelf, 'LoftWalnut', [x, y, z + 0.01], [width - 2 * side, board, depth - 0.04]);
    if (row === shelfY.length - 1) continue;
    for (let col = 0; col < palette.length; col += 1) {
      const bx = x - 0.32 + col * 0.128;
      const bh = 0.21 + ((row + col) % 3) * 0.035;
      const bw = 0.085 + ((row * 2 + col) % 2) * 0.014;
      const bookZ = frontZ - 0.11;
      kit.box(decor, palette[(row + col) % palette.length],
        [bx, y + board / 2 + bh / 2, bookZ], [bw, bh, 0.18]);
      if ((row + col) % 3 === 0) {
        kit.box(decor, 'QuiltGold', [bx, y + board / 2 + bh * 0.68, bookZ + 0.092], [bw * 0.72, 0.012, 0.012]);
      }
    }
  }
}

function buildBed(kit, furniture, decor) {
  const bed = kit.node('Bed', furniture);
  const [cx, cz] = ROOM02_DESIGN.bed.center;
  const [width, length] = ROOM02_DESIGN.bed.footprint;
  const headZ = cz - length / 2 + 0.045;
  const footZ = cz + length / 2 - 0.045;
  const y = FLOOR;

  // Carved walnut frame, with the headboard at the north end of the loft.
  kit.box(bed, 'CarvedWalnut', [cx, y + 0.20, cz], [width, 0.24, length]);
  for (const x of [cx - width / 2 + 0.10, cx + width / 2 - 0.10]) {
    kit.box(bed, 'LoftWalnut', [x, y + 0.28, cz], [0.13, 0.34, length - 0.10]);
  }
  kit.box(bed, 'CarvedWalnut', [cx, y + 0.82, headZ], [width - 0.16, 0.92, 0.15]);
  // Low footboard leaves the plush bear visible when seated at the bed end.
  kit.box(bed, 'LoftWalnut', [cx, y + 0.40, footZ], [width - 0.20, 0.40, 0.13]);
  for (const x of [cx - width / 2 + 0.05, cx + width / 2 - 0.05]) {
    for (const z of [headZ, footZ]) {
      kit.cyl(bed, 'CarvedWalnut', [x, y + 0.08, z], [x, y + 1.13, z], 0.075, 0.055, 10);
      kit.ball(bed, 'GoldenOak', [x, y + 1.18, z], [0.105, 0.12, 0.105]);
      kit.box(bed, 'Brass', [x, y + 0.94, z], [0.15, 0.045, 0.15]);
    }
  }

  // Small segmented crown and diamond inset: a carved storybook headboard.
  const crownHeight = ROOM02_DESIGN.bed.headboardHeight;
  for (let i = -4; i <= 4; i += 1) {
    const t = i / 4;
    const archY = y + crownHeight - 0.20 + (1 - t * t) * 0.16;
    kit.box(bed, 'GoldenOak', [cx + i * 0.18, archY, headZ], [0.19, 0.12, 0.16]);
  }
  kit.tilted(bed, 'GoldenOak', [cx, y + 0.91, headZ + 0.085], [0.34, 0.34, 0.04], 0, 0, Math.PI / 4);
  kit.box(bed, 'Brass', [cx, y + 0.91, headZ + 0.12], [0.08, 0.08, 0.025]);
  for (const x of [cx - 0.52, cx + 0.52]) {
    kit.box(bed, 'GoldenOak', [x, y + 0.72, headZ + 0.09], [0.055, 0.46, 0.04]);
  }

  // Mattress, pillows and an inlaid patchwork cover.
  kit.cushion(bed, 'KnitCream', [cx, y + 0.43, cz], [width - 0.20, 0.30, length - 0.16], 0.10);
  kit.cushion(bed, 'KnitCream', [cx - 0.43, y + 0.62, cz - 0.72], [0.62, 0.16, 0.42], 0.07);
  kit.cushion(bed, 'KnitCream', [cx + 0.43, y + 0.62, cz - 0.72], [0.62, 0.16, 0.42], 0.07);
  const patch = ['QuiltRose', 'QuiltGold', 'QuiltTeal', 'QuiltBlue'];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const px = cx - 0.66 + col * 0.44;
      const pz = cz - 0.12 + row * 0.33;
      kit.box(decor, patch[(row * 3 + col) % patch.length], [px, y + 0.585, pz], [0.42, 0.035, 0.31]);
    }
  }
  kit.box(decor, 'QuiltRose', [cx, y + 0.61, cz + length * 0.39], [width - 0.36, 0.04, 0.17]);

  // Pink teddy is a separate selectable character, seated at the bed's south end.
  const teddy = kit.node('PinkTeddy', decor);
  const [teddyX, teddyZ] = ROOM02_DESIGN.pinkTeddy.seatCenter;
  buildTeddy(kit, teddy, [teddyX, y + ROOM02_DESIGN.pinkTeddy.seatHeight, teddyZ]);
}

function buildTeddy(kit, parent, [x, y, z]) {
  const ball = (mat, dx, dy, dz, sx, sy, sz) => kit.ball(parent, mat,
    [x + dx, y + dy, z + dz], [sx, sy, sz]);
  // Seated body, head, face, rounded ears and paws. The face points south (+Z)
  // so it remains visible from the loft overview / bedroom approach.
  ball('BearPink', 0, 0.28, 0, 0.23, 0.28, 0.20);
  ball('BearPink', 0, 0.65, -0.025, 0.21, 0.21, 0.19);
  ball('BearMuzzle', 0, 0.60, 0.155, 0.105, 0.085, 0.06);
  ball('BearNose', 0, 0.625, 0.205, 0.04, 0.033, 0.024);
  for (const ex of [-0.075, 0.075]) ball('BearEye', ex, 0.705, 0.152, 0.025, 0.03, 0.018);
  for (const ex of [-0.14, 0.14]) {
    ball('BearPink', ex, 0.82, -0.02, 0.072, 0.078, 0.06);
    ball('QuiltRose', ex, 0.82, 0.018, 0.034, 0.04, 0.016);
  }
  for (const ex of [-0.25, 0.25]) {
    ball('BearPink', ex, 0.36, 0.02, 0.085, 0.18, 0.09);
    ball('BearPink', ex * 0.74, 0.06, 0.10, 0.13, 0.07, 0.16);
  }
  // A small warm ceramic mug held against the teddy's left paw.
  const mugX = x - 0.28;
  const mugZ = z + 0.18;
  kit.cyl(parent, 'BearMug', [mugX, y + 0.16, mugZ], [mugX, y + 0.28, mugZ], 0.058, 0.052, 12);
  kit.cyl(parent, 'MugCoffee', [mugX, y + 0.273, mugZ], [mugX, y + 0.279, mugZ], 0.043, 0.043, 12);
  kit.beam(parent, 'BearMug', [mugX - 0.05, y + 0.25, mugZ], [mugX - 0.09, y + 0.23, mugZ], 0.018, 0.018);
  kit.beam(parent, 'BearMug', [mugX - 0.09, y + 0.23, mugZ], [mugX - 0.09, y + 0.19, mugZ], 0.018, 0.018);
  kit.beam(parent, 'BearMug', [mugX - 0.09, y + 0.19, mugZ], [mugX - 0.05, y + 0.17, mugZ], 0.018, 0.018);
  // A knitted collar and small bow tie echo the warm pink textile accents.
  kit.box(parent, 'QuiltRose', [x, y + 0.48, z + 0.15], [0.30, 0.07, 0.055]);
  kit.ball(parent, 'QuiltGold', [x, y + 0.49, z + 0.20], [0.045, 0.045, 0.035]);
  kit.ball(parent, 'QuiltRose', [x - 0.09, y + 0.49, z + 0.19], [0.07, 0.05, 0.035]);
  kit.ball(parent, 'QuiltRose', [x + 0.09, y + 0.49, z + 0.19], [0.07, 0.05, 0.035]);
}

function buildWritingDesk(kit, furniture, decor, lighting) {
  const desk = kit.node('WritingDesk', furniture);
  const { center: [x, z], top: [width, depth], height } = ROOM02_DESIGN.desk;
  const topY = FLOOR + height - 0.06;
  const topThickness = 0.12;
  kit.box(desk, 'CarvedWalnut', [x, topY, z], [width, topThickness, depth]);
  for (const dx of [-width * 0.38, width * 0.38]) for (const dz of [-depth * 0.40, depth * 0.40]) {
    kit.box(desk, 'LoftWalnut', [x + dx, FLOOR + (height - topThickness) / 2, z + dz],
      [0.09, height - topThickness, 0.09]);
  }
  kit.box(desk, 'GoldenOak', [x, FLOOR + 0.54, z + depth * 0.34], [width - 0.18, 0.25, 0.16]);
  kit.box(desk, 'Brass', [x, FLOOR + 0.57, z + depth * 0.42], [0.09, 0.045, 0.035]);

  // Chair faces east toward the writing surface, with a broad carved back.
  const [chairX, chairZ] = ROOM02_DESIGN.desk.chairCenter;
  kit.box(desk, 'CarvedWalnut', [chairX, FLOOR + 0.31, chairZ], [0.54, 0.12, 0.52]);
  kit.cushion(desk, 'KnitCream', [chairX, FLOOR + 0.39, chairZ], [0.47, 0.08, 0.45], 0.04);
  kit.box(desk, 'LoftWalnut', [chairX - 0.20, FLOOR + 0.69, chairZ], [0.10, 0.72, 0.52]);
  for (const dx of [-0.19, 0.19]) for (const dz of [-0.18, 0.18]) {
    kit.box(desk, 'LoftWalnut', [chairX + dx, FLOOR + 0.15, chairZ + dz], [0.07, 0.30, 0.07]);
  }

  // Open book, map and ink pot: small dressing inspired by I01's writing desk.
  kit.box(decor, 'Paper', [x - 0.12, topY + 0.075, z - 0.13], [0.39, 0.018, 0.46]);
  kit.box(decor, 'Paper', [x + 0.25, topY + 0.078, z - 0.13], [0.34, 0.018, 0.46]);
  for (const dz of [-0.24, -0.14, -0.04]) {
    kit.box(decor, 'QuiltGold', [x - 0.12, topY + 0.09, z + dz], [0.24, 0.006, 0.009]);
    kit.box(decor, 'QuiltTeal', [x + 0.25, topY + 0.09, z + dz], [0.21, 0.006, 0.009]);
  }
  kit.box(decor, 'BookBlue', [x + 0.18, topY + 0.06, z + 0.42], [0.27, 0.08, 0.33]);
  kit.cyl(decor, 'Iron', [x + 0.20, topY + 0.08, z + 0.12], [x + 0.20, topY + 0.24, z + 0.12], 0.045, 0.04, 10);
  kit.ball(decor, 'Brass', [x + 0.20, topY + 0.25, z + 0.12], [0.045, 0.035, 0.045]);

  const lampX = x + 0.22;
  const lampZ = z - depth * 0.34;
  kit.box(lighting, 'Brass', [lampX, topY + 0.13, lampZ], [0.16, 0.07, 0.16]);
  kit.box(lighting, 'CarvedWalnut', [lampX, topY + 0.38, lampZ], [0.055, 0.45, 0.055]);
  kit.box(lighting, 'LampGlow', [lampX, topY + 0.62, lampZ], [0.30, 0.20, 0.30]);
}

function buildChests(kit, decor) {
  for (const spec of ROOM02_DESIGN.trunks) {
    const [x, z] = spec.center;
    const scale = spec.scale;
    const [baseWidth, baseHeight, baseDepth] = spec.size;
    const chest = kit.node(spec.name, decor);
    const width = baseWidth * scale;
    const height = baseHeight * scale;
    const depth = baseDepth * scale;
    const y = FLOOR + height / 2;
    kit.box(chest, 'CarvedWalnut', [x, y, z], [width, height, depth]);
    kit.box(chest, 'LoftWalnut', [x, FLOOR + height + 0.035, z], [width + 0.02, 0.09, depth + 0.02]);
    for (const dx of [-width * 0.27, width * 0.27]) {
      kit.box(chest, 'Brass', [x + dx, y, z + depth / 2 + 0.008], [0.045, height * 0.78, 0.02]);
    }
    kit.box(chest, 'Iron', [x, FLOOR + height * 0.53, z + depth / 2 + 0.018], [0.16, 0.10, 0.035]);
    kit.ball(chest, 'Brass', [x, FLOOR + height * 0.53, z + depth / 2 + 0.05], [0.045, 0.045, 0.035]);
  }
  // Small woven blanket basket beside the west trunk, kept clear of the seat.
  const { center: [basketX, basketZ], size: [basketW, basketH, basketD] } = ROOM02_DESIGN.basket;
  kit.box(decor, 'Wicker', [basketX, FLOOR + basketH / 2, basketZ], [basketW, basketH, basketD]);
  kit.box(decor, 'KnitCream', [basketX, FLOOR + basketH + 0.02, basketZ], [basketW - 0.04, 0.06, basketD - 0.04]);
}

function buildPendant(kit, parent) {
  const [x, z] = ROOM02_DESIGN.pendant.center;
  const topY = B.roofY(x) - 0.15;
  const lampY = FLOOR + ROOM02_DESIGN.pendant.drop;
  kit.cyl(parent, 'Iron', [x, topY, z], [x, lampY + 0.22, z], 0.012, 0.012, 8);
  kit.box(parent, 'Brass', [x, lampY + 0.20, z], [0.30, 0.07, 0.30]);
  kit.box(parent, 'LampGlow', [x, lampY, z], [0.23, 0.34, 0.23]);
  kit.box(parent, 'Brass', [x, lampY - 0.19, z], [0.34, 0.05, 0.34]);
}
