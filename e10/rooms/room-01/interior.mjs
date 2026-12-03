// E10 · Room 1 · Furniture, Decorations, Lighting and Openings.
// Only what I03 actually shows: bookcase at the left of the fire, teddy in a
// cream armchair between fire and kitchen, cream shaggy rug, dark-wood kitchen
// run along the north wall with a window over the sink, an island, and the
// dining table with four chairs under the east casement.
import { SphereGeometry } from 'three';
import { E10_B0 as B } from '../../spec/envelope.mjs';

const I = B.interior;
const Z = B.zones;
const WEST = I.minX;
const NORTH = I.minZ;
const EAST = I.maxX;
const SOUTH = I.maxZ;

export function buildInterior(kit, room) {
  const open = nodeOf(kit, 'Openings', room);
  const furn = nodeOf(kit, 'Furniture', room);
  const decor = nodeOf(kit, 'Decorations', room);
  const light = nodeOf(kit, 'Lighting', room);
  const meta = nodeOf(kit, 'Metadata', room);

  buildOpenings(kit, open);
  buildBookcase(kit, furn, decor);
  buildArmchair(kit, furn, decor);
  buildRug(kit, decor);
  buildKitchen(kit, furn, decor);
  buildDining(kit, furn, decor);
  buildLoftGuard(kit, furn);
  buildStair(kit, furn);
  buildLighting(kit, light);
  buildMetadata(kit, meta);
}

function nodeOf(kit, name, parent) {
  return kit.node(name, parent);
}

// ------------------------------------------------------------------ openings --
function buildOpenings(kit, root) {
  const { box, beam, cyl, node } = kit;
  const door = B.openings.find((o) => o.id === 'S1');
  const doorNode = node('Door', root);
  const frames = node('WindowFrames', root);
  const windows = node('Windows', root);

  // Front door: vertical planks, iron strap hinges, ring pull.
  // The leaf sits in the middle of the wall reveal; casing stands proud inside
  // the room, so the arch and the jamb are both visible from the fireplace side.
  const dz = SOUTH - 0.05;
  const dx = door.along;
  const h = door.height;
  const w = door.width;
  const leaf = node('FrontDoorLeaf_S1', doorNode, { hinge: true });
  for (let i = 0; i < 6; i += 1) {
    const x = dx - w / 2 + 0.05 + i * ((w - 0.1) / 5);
    box(leaf, 'Walnut', [x, h / 2, dz - 0.03], [(w - 0.1) / 5 - 0.012, h - 0.06, 0.05]);
  }
  for (const y of [0.42, 1.62]) {
    box(leaf, 'Iron', [dx, y, dz - 0.065], [w - 0.12, 0.07, 0.02]);
  }
  box(leaf, 'Iron', [dx, 1.02, dz - 0.07], [0.06, 0.24, 0.02]);
  cyl(leaf, 'Brass', [dx + 0.3, 1.05, dz - 0.075], [dx + 0.3, 1.05, dz - 0.115], 0.065, 0.065, 18);
  cyl(leaf, 'Brass', [dx + 0.3, 1.05, dz - 0.115], [dx + 0.3, 1.05, dz - 0.15], 0.042, 0.042, 14);
  kit.rotation('Open_FrontDoor_S1', [[leaf, [0, 1, 0], [0, 1.35]]], 0.9);
  // Line the full wall reveal: the inner face is z=3.02, outer face z=3.30,
  // so the jamb boards are centred on the wall centre (not the inner face).
  const wallCentre = B.openingSpan(door).fixed;
  for (const x of [dx - w / 2 + 0.012, dx + w / 2 - 0.012]) {
    box(doorNode, 'GoldenOak', [x, h / 2, wallCentre], [0.024, h, B.wallThickness]);
  }
  box(doorNode, 'GoldenOak', [dx, h + 0.012, wallCentre], [w, 0.024, B.wallThickness]);
  // Casing sits on the room face and projects slightly into the living room.
  const casingZ = SOUTH - 0.035;
  for (const x of [dx - w / 2 - 0.06, dx + w / 2 + 0.06]) {
    box(doorNode, 'Walnut', [x, h / 2 + 0.05, casingZ], [0.12, h + 0.1, 0.08]);
  }
  box(doorNode, 'Walnut', [dx, h + 0.1, casingZ], [w + 0.24, 0.14, 0.08]);
  // stone threshold step inside
  box(doorNode, 'Stone', [dx, 0.03, dz - 0.16], [w + 0.2, 0.06, 0.2]);

  // Windows: timber frames, muntins and a glazed pane; every window has its own
  // hinged leaf so the viewer can open it.
  for (const id of ['S2', 'S3', 'N1', 'E1', 'S4']) {
    const o = B.openings.find((e) => e.id === id);
    const frame = node('WindowFrame_' + id, frames);
    const y0 = o.sill;
    const y1 = o.sill + o.height;
    const half = o.width / 2;
    const along = o.along;
    const cols = o.leaves === 2 ? 2 : 1;
    const paneCols = o.panes / cols;
    const rows = paneCols === 4 ? 2 : paneCols === 2 ? 1 : 3;

    const place = (a, y, d, dims, m, nodeRef = frame) => {
      if (o.wall === 'south') box(nodeRef, m, [a, y, SOUTH - 0.06], [dims[0], dims[1], d]);
      else if (o.wall === 'north') box(nodeRef, m, [a, y, NORTH + 0.06], [dims[0], dims[1], d]);
      else box(nodeRef, m, [EAST - 0.06, y, a], [d, dims[1], dims[0]]);
    };
    // Full-depth casing: it lines the whole reveal and laps onto the plaster on
    // both faces, so no unlit wall return is visible beside the glass.
    const deep = B.wallThickness + 0.24;
    place(along - half - 0.075, (y0 + y1) / 2, deep, [0.15, y1 - y0 + 0.3], 'Walnut');
    place(along + half + 0.075, (y0 + y1) / 2, deep, [0.15, y1 - y0 + 0.3], 'Walnut');
    place(along, y1 + 0.075, deep, [o.width + 0.3, 0.15], 'Walnut');
    place(along, y0 - 0.075, deep, [o.width + 0.34, 0.15], 'Walnut');
    // inner architrave, room side, covers the plaster return
    const inX = o.wall === 'east' ? EAST - 0.005 : o.wall === 'west' ? -3.9 : null;
    if (o.wall === 'east') {
      box(frame, 'GoldenOak', [inX, (y0 + y1) / 2, along - half - 0.06], [0.05, y1 - y0 + 0.22, 0.12]);
      box(frame, 'GoldenOak', [inX, (y0 + y1) / 2, along + half + 0.06], [0.05, y1 - y0 + 0.22, 0.12]);
      box(frame, 'GoldenOak', [inX, y1 + 0.06, along], [0.05, 0.12, o.width + 0.24]);
      box(frame, 'GoldenOak', [inX, y0 - 0.06, along], [0.05, 0.12, o.width + 0.24]);
    }

    // glazed leaf(s) + muntins
    const leafW = (o.width - 0.04) / cols;
    for (let c = 0; c < cols; c += 1) {
      const a = along - half + leafW * (c + 0.5) + 0.01;
      const leafNode = node('WindowLeaf_' + id + '_' + c, windows, { hinge: true });
      place(a, (y0 + y1) / 2, 0.05, [leafW - 0.03, y1 - y0 - 0.04], 'Glass', leafNode);
      // frame of the leaf
      place(a - leafW / 2 + 0.03, (y0 + y1) / 2, 0.07, [0.05, y1 - y0 - 0.02], 'Walnut', leafNode);
      place(a + leafW / 2 - 0.03, (y0 + y1) / 2, 0.07, [0.05, y1 - y0 - 0.02], 'Walnut', leafNode);
      place(a, y1 - 0.03, 0.07, [leafW - 0.02, 0.05], 'Walnut', leafNode);
      place(a, y0 + 0.03, 0.07, [leafW - 0.02, 0.05], 'Walnut', leafNode);
      for (let r = 1; r < rows; r += 1) {
        place(a, y0 + ((y1 - y0) * r) / rows, 0.075, [leafW - 0.04, 0.035], 'Walnut', leafNode);
      }
      place(a, (y0 + y1) / 2, 0.075, [0.035, y1 - y0 - 0.04], 'Walnut', leafNode);
      kit.rotation('Open_' + id + '_' + c, [[leafNode, [0, 1, 0], [0, c === 0 ? -1.15 : 1.15]]], 0.8);
    }
    // The view outside: a night card set INSIDE the reveal, never proud of the
    // wall, so it can only be seen through the opening. Sized to the glass so a
    // grazing view never shows black plate beyond the frame.
    const view = node('WindowView_' + id, windows);
    const vw = o.width - 0.12;
    const vh = y1 - y0 - 0.12;
    const vy = (y0 + y1) / 2;
    // Inside the wall cavity (never into the room): the south wall's interior
    // face is at z = +3.02 and its exterior at +3.30, so the card goes deeper
    // into the wall, not towards the room.
    if (o.wall === 'south') box(view, 'NightView', [along, vy, SOUTH + 0.26], [vw, vh, 0.02]);
    else if (o.wall === 'north') box(view, 'NightView', [along, vy, NORTH - 0.26], [vw, vh, 0.02]);
    else box(view, 'NightView', [EAST + 0.26, vy, along], [0.02, vh, vw]);
    // timber sill inside
    place(along, y0 - 0.02, 0.22, [o.width + 0.3, 0.06], 'GoldenOak');
  }
  void beam;
}

// ----------------------------------------------------------------- bookcase --
function buildBookcase(kit, furn, decor) {
  const { box, node } = kit;
  const shelf = node('Bookcase', furn);
  const zb = Z.bookshelf;
  const x = WEST + 0.22;
  const w = 0.36;
  const h = 2.15;
  const zc = (zb.z0 + zb.z1) / 2;
  const d = zb.z1 - zb.z0;
  // carcass
  box(shelf, 'Walnut', [x, h / 2, zc], [w, h, d]);
  // shelves and back
  box(shelf, 'CreamShadow', [x + w / 2 - 0.01, h / 2, zc], [0.02, h - 0.08, d - 0.06]);
  for (let i = 0; i < 6; i += 1) {
    const y = 0.18 + i * 0.36;
    box(shelf, 'Walnut', [x, y, zc], [w - 0.05, 0.035, d - 0.04]);
  }
  // books: rows of spines with varied heights and colours
  const colours = ['BookRed', 'BookBlue', 'BookGreen', 'BookTan', 'BookPlum', 'Cream'];
  for (let i = 0; i < 5; i += 1) {
    const y = 0.2 + i * 0.36;
    let zz = zc - d / 2 + 0.05;
    let n = 0;
    while (zz < zc + d / 2 - 0.06) {
      const bw = 0.035 + ((i * 7 + n * 5) % 4) * 0.011;
      const bh = 0.24 + ((i * 5 + n * 3) % 5) * 0.018;
      box(decor, colours[(i * 3 + n) % colours.length], [x + 0.03, y + bh / 2, zz + bw / 2], [0.16, bh, bw]);
      zz += bw + 0.006;
      n += 1;
    }
  }
  // a couple of objects on top
  box(decor, 'CeramicBlue', [x + 0.02, h + 0.1, zc - 0.12], [0.14, 0.2, 0.14]);
  box(decor, 'Wicker', [x + 0.02, h + 0.07, zc + 0.14], [0.16, 0.14, 0.16]);
}

// ---------------------------------------------------------------- armchair ---
function buildArmchair(kit, furn, decor) {
  const { box, cyl, ball, beam, node, cushion } = kit;
  const chair = node('Armchair', furn);
  const a = Z.armchair;
  const cx = a.x;
  const cz = a.z;
  const yaw = -Math.PI * 0.75; // back to the north-west corner, seat facing the front door
  const seatY = 0.42;

  // one helper: local (right, forward, up) -> world, with the same yaw applied
  const W = (lx, ly, lz) => [
    cx + lx * Math.cos(yaw) + lz * Math.sin(yaw),
    ly,
    cz - lx * Math.sin(yaw) + lz * Math.cos(yaw),
  ];
  const part = (parent, m, local, dims, y) => {
    const p = W(local[0], y, local[1]);
    kit.slab(parent, m, [p[0], p[1], p[2]], dims, yaw);
  };
  const roundPart = (parent, m, from, to, y) => {
    const a = W(from[0], y, from[1]);
    const b = W(to[0], y, to[1]);
    cyl(parent, m, a, b, 0.096, 0.096, 16);
  };

  // base, seat cushion, arms, back
  part(chair, 'Cream', [0, 0], [0.9, 0.44, 0.88], 0.22);
  part(chair, 'Cream', [0, -0.02], [0.74, 0.13, 0.74], seatY + 0.02);
  for (const lx of [-0.44, 0.44]) {
    part(chair, 'Cream', [lx, 0], [0.18, 0.36, 0.9], 0.52);
    roundPart(chair, 'Cream', [lx, -0.45], [lx, 0.45], 0.72);
    part(chair, 'Cream', [lx, 0.45], [0.19, 0.19, 0.19], 0.72);
    part(chair, 'Cream', [lx, -0.45], [0.19, 0.19, 0.19], 0.72);
  }
  part(chair, 'Cream', [0, 0.38], [0.9, 0.78, 0.18], 0.74);
  part(chair, 'CreamShadow', [0, 0.29], [0.72, 0.56, 0.12], 0.77);
  for (const [lx, lz] of [[-0.36, -0.34], [0.36, -0.34], [-0.36, 0.34], [0.36, 0.34]]) {
    part(chair, 'Walnut', [lx, lz], [0.07, 0.12, 0.07], 0.06);
  }
  // plaid cushion behind the bear
  part(decor, 'PlaidCloth', [0, 0.22], [0.5, 0.42, 0.12], 0.76);

  // ------------------------------------------------------------- teddy -----
  const bear = node('PinkTeddy', furn);
  const K = 0.78;
  const seatZ = -0.14;
  const by = seatY + 0.09;
  const at = (lx, ly, lz) => W(lx * K, by + ly * K, seatZ + lz * K);
  const blob = (m, lx, ly, lz, sx, sy, sz, seg = 14) => {
    const p = at(lx, ly, lz);
    kit.add(bear, m, new SphereGeometry(1, seg, Math.max(8, seg - 4)), p, undefined, 1, [sx * K, sy * K, sz * K]);
  };
  // body sits upright against the back cushion, head forward
  blob('TeddyPink', 0, 0.22, 0.02, 0.23, 0.25, 0.21, 18);
  blob('TeddyPink', 0, 0.55, -0.04, 0.18, 0.17, 0.17, 18);
  blob('Cream', 0, 0.52, -0.19, 0.1, 0.085, 0.09);
  blob('TeddyNose', 0, 0.54, -0.27, 0.033, 0.027, 0.03, 10);
  for (const lx of [-0.08, 0.08]) blob('TeddyEye', lx, 0.61, -0.18, 0.023, 0.027, 0.02, 8);
  for (const lx of [-0.14, 0.14]) blob('TeddyPink', lx, 0.69, -0.02, 0.062, 0.058, 0.05, 10);
  for (const lx of [-0.25, 0.25]) blob('TeddyPink', lx, 0.28, -0.05, 0.075, 0.13, 0.07, 10);
  for (const lx of [-0.1, 0.1]) blob('TeddyPink', lx, 0.06, -0.17, 0.075, 0.06, 0.09, 10);
  // knitted scarf and the mug held in the right paw
  const sc = at(0, 0.42, -0.04);
  cyl(bear, 'Cream', [sc[0], sc[1] - 0.03, sc[2]], [sc[0], sc[1] + 0.03, sc[2]], 0.135 * K, 0.135 * K, 18);
  const mg = at(-0.2, 0.3, -0.2);
  cyl(bear, 'Mug', [mg[0], mg[1], mg[2]], [mg[0], mg[1] + 0.085, mg[2]], 0.042, 0.047, 14);
  const ck = at(-0.2, 0.4, -0.2);
  cyl(bear, 'Cookie', [ck[0], ck[1], ck[2]], [ck[0], ck[1] + 0.006, ck[2]], 0.034, 0.034, 12);

  // two wrapped gifts beside the chair
  for (const [lx, lz, c] of [[0.55, -0.2, 'Red'], [0.34, -0.4, 'Green']]) {
    const g = W(lx, 0, lz);
    box(decor, c, [g[0], 0.11, g[2]], [0.24, 0.22, 0.24]);
    box(decor, 'Cream', [g[0], 0.11, g[2]], [0.26, 0.05, 0.26]);
    box(decor, 'Cream', [g[0], 0.11, g[2]], [0.05, 0.26, 0.26]);
    box(decor, 'Red', [g[0] + 0.02, 0.24, g[2]], [0.08, 0.06, 0.08]);
  }
  void cushion;
  void ball;
}

// --------------------------------------------------------------------- rug ---
function buildRug(kit, decor) {
  const { box, cyl, node } = kit;
  const r = Z.rug;
  const rug = node('Rug', decor);
  box(rug, 'Rug', [(r.x0 + r.x1) / 2, 0.012, (r.z0 + r.z1) / 2], [r.x1 - r.x0, 0.024, r.z1 - r.z0]);
  // rolled plaid blanket on a low ottoman at the hearth end
  const o = node('Ottoman', decor);
  box(o, 'Walnut', [WEST + 0.72, 0.15, 0.34], [0.62, 0.3, 0.48]);
  box(o, 'PlaidCloth', [WEST + 0.72, 0.32, 0.34], [0.64, 0.05, 0.5]);
  cyl(o, 'PlaidCloth', [WEST + 0.6, 0.36, 0.2], [WEST + 0.6, 0.36, 0.5], 0.07, 0.07, 12);
  box(decor, 'PlaidCloth', [WEST + 0.72, 0.06, 0.34], [0.6, 0.06, 0.46]);
}

function addScaled(kit, node, material, p, scale, seg = 12) {
  kit.add(node, material, new SphereGeometry(1, seg, Math.max(8, seg - 4)), p, undefined, 1, scale);
}

// ----------------------------------------------------------------- kitchen ---
function buildKitchen(kit, furn, decor) {
  const { box, cyl, ball, node } = kit;
  const k = Z.kitchen;
  const counterY = k.counterY; // 0.92
  const run = node('KitchenRun', furn);
  const x1 = 3.2; // stop west of the stair
  const x0 = I.minX + 0.02;
  const d = k.depth;
  const zFront = NORTH + d;
  const zc = NORTH + d / 2;

  // base cabinets with a plinth, a dark worktop and rail-and-stile doors
  box(run, 'Walnut', [mid(x0, x1), 0.44, zc], [x1 - x0, 0.78, d - 0.06]);
  box(run, 'StoneDark', [mid(x0, x1), counterY - 0.02, zc + 0.04], [x1 - x0 + 0.06, 0.06, d + 0.08]);
  box(run, 'Walnut', [mid(x0, x1), 0.04, zc + 0.02], [x1 - x0, 0.08, d - 0.12]);
  for (let i = 0; i < 9; i += 1) {
    const x = x0 + 0.28 + i * ((x1 - x0 - 0.4) / 8.6);
    box(decor, 'Brass', [x, 0.78, zFront + 0.02], [0.04, 0.04, 0.04]);
  }
  // door/shutter lines so the run does not read as one slab
  for (let i = 0; i < 8; i += 1) {
    const x = x0 + 0.62 + i * 0.42;
    box(run, 'CreamShadow', [x, 0.44, zFront + 0.001], [0.012, 0.62, 0.006]);
  }
  // wall cabinets + open shelves above the run
  box(run, 'Walnut', [mid(x0, x0 + 2.2), 1.95, NORTH + 0.19], [2.2, 0.9, 0.34]);
  for (let i = 0; i < 3; i += 1) {
    box(run, 'Walnut', [x0 + 0.38 + i * 0.72, 1.95, NORTH + 0.37], [0.66, 0.8, 0.03]);
  }
  // open shelves to the right of the window
  for (let i = 0; i < 3; i += 1) {
    const y = 1.55 + i * 0.34;
    box(run, 'Walnut', [2.35, y, NORTH + 0.16], [1.35, 0.04, 0.3]);
    // jars / plates / cups
    for (let j = 0; j < 5; j += 1) {
      const x = 1.75 + j * 0.26;
      cyl(decor, j % 2 ? 'CeramicWhite' : 'CeramicBlue', [x, y + 0.13, NORTH + 0.16], [x, y + 0.26, NORTH + 0.16], 0.06, 0.065, 12);
    }
  }
  // copper pans hanging from a rail
  for (let i = 0; i < 4; i += 1) {
    const x = 2.1 + i * 0.3;
    cyl(decor, 'Copper', [x, 1.42, NORTH + 0.3], [x, 1.42, NORTH + 0.36], 0.14, 0.14, 18);
    box(decor, 'Iron', [x, 1.6, NORTH + 0.32], [0.02, 0.16, 0.02]);
  }
  // sink under the kitchen window + tap, with a star on the sill
  box(run, 'Soapstone', [0.35, counterY + 0.005, NORTH + 0.3], [0.7, 0.02, 0.42]);
  cyl(run, 'Brass', [0.35, counterY, NORTH + 0.12], [0.35, counterY + 0.28, NORTH + 0.12], 0.02, 0.02, 8);
  box(run, 'Brass', [0.35, counterY + 0.27, NORTH + 0.2], [0.03, 0.03, 0.18]);
  // warm star ornament on the sill, drawn with the atlas star cell
  box(decor, 'StarGold', [0.35, 1.34, NORTH + 0.07], [0.16, 0.16, 0.02]);
  // stove + pots
  box(run, 'Iron', [-1.55, counterY + 0.03, zc], [0.75, 0.06, 0.56]);
  for (let i = 0; i < 4; i += 1) {
    cyl(run, 'Iron', [-1.8 + (i % 2) * 0.5, counterY + 0.07, zc - 0.14 + Math.floor(i / 2) * 0.28], [-1.8 + (i % 2) * 0.5, counterY + 0.075, zc - 0.14 + Math.floor(i / 2) * 0.28], 0.09, 0.09, 14);
  }
  cyl(decor, 'Copper', [-1.8, counterY + 0.1, zc - 0.14], [-1.8, counterY + 0.24, zc - 0.14], 0.12, 0.13, 16);
  // bread board + loaves, jars, utensil crock
  box(decor, 'GoldenOak', [-0.35, counterY + 0.02, zc], [0.4, 0.04, 0.26]);
  ball(decor, 'Bread', [-0.42, counterY + 0.11, zc], [0.15, 0.07, 0.09]);
  ball(decor, 'Bread', [-0.26, counterY + 0.1, zc + 0.05], [0.12, 0.06, 0.08]);
  for (let i = 0; i < 3; i += 1) {
    cyl(decor, i === 1 ? 'CeramicRed' : 'CeramicWhite', [0.85 + i * 0.11, counterY + 0.13, zc], [0.85 + i * 0.11, counterY + 0.26, zc], 0.045, 0.05, 12);
  }
  cyl(decor, 'Wicker', [-2.2, counterY + 0.11, zc], [-2.2, counterY + 0.22, zc], 0.07, 0.07, 14);
  for (let i = 0; i < 5; i += 1) {
    cyl(decor, 'GoldenOak', [-2.24 + i * 0.02, counterY + 0.24, zc], [-2.2 + i * 0.03, counterY + 0.52, zc + (i - 2) * 0.02], 0.008, 0.01, 6);
  }

  // island: worktop, bread, towel on a bar
  const is = Z.kitchenIsland;
  const ic = node('KitchenIsland', furn);
  const ix = (is.x0 + is.x1) / 2;
  const iz = (is.z0 + is.z1) / 2;
  box(ic, 'Walnut', [ix, 0.45, iz], [is.x1 - is.x0, 0.8, is.z1 - is.z0]);
  box(ic, 'GoldenOak', [ix, 0.88, iz], [is.x1 - is.x0 + 0.1, 0.07, is.z1 - is.z0 + 0.1]);
  box(decor, 'Linen', [ix + 0.1, 0.86, iz + (is.z1 - is.z0) / 2 + 0.02], [0.3, 0.02, 0.14]);
  ball(decor, 'Bread', [ix - 0.35, 0.98, iz], [0.2, 0.1, 0.13]);
  cyl(decor, 'GoldenOak', [ix + 0.4, 0.95, iz], [ix + 0.52, 1.02, iz], 0.05, 0.04, 14);
  // hanging towel rail
  box(ic, 'Iron', [is.x1 + 0.02, 0.6, iz], [0.03, 0.03, 0.5]);
  box(decor, 'Linen', [is.x1 + 0.03, 0.46, iz], [0.03, 0.28, 0.26]);
  void x1;
}

// ------------------------------------------------------------------ dining ---
function buildDining(kit, furn, decor) {
  const { box, cyl, ball, node, cushion } = kit;
  const d = Z.dining;
  const table = node('DiningTable', furn);
  const cx = d.x0 + 0.95;
  const cz = (d.z0 + d.z1) / 2 + 0.1;
  const w = 1.5;
  const l = 0.92;
  const topY = 0.76;
  // top made of four planks, with breadboard ends
  for (let i = 0; i < 4; i += 1) {
    box(table, 'GoldenOak', [cx, topY, cz - l / 2 + l / 8 + i * (l / 4)], [w, 0.05, l / 4 - 0.004]);
  }
  for (const dx of [-0.36, 0.36]) {
    box(table, 'Walnut', [cx + dx, topY - 0.14, cz], [0.12, 0.16, l - 0.1]);
    for (const dz of [-0.36, 0.36]) {
      box(table, 'Walnut', [cx + dx, 0.35, cz + dz], [0.1, 0.7, 0.1]);
    }
    box(table, 'Walnut', [cx + dx, 0.06, cz], [0.14, 0.08, l - 0.5]);
  }
  box(table, 'Walnut', [cx, 0.2, cz], [0.7, 0.08, 0.12]);

  // cloth runner, plates, cups, cake stand, pie, carafe, candles, greenery
  box(decor, 'Linen', [cx, topY + 0.03, cz], [0.42, 0.006, l - 0.06]);
  for (const [dx, dz] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) {
    cyl(decor, 'CeramicWhite', [cx + dx, topY + 0.03, cz + dz], [cx + dx, topY + 0.045, cz + dz], 0.14, 0.14, 20);
    cyl(decor, 'CeramicBlue', [cx + dx, topY + 0.045, cz + dz], [cx + dx, topY + 0.05, cz + dz], 0.1, 0.1, 18);
    ball(decor, 'Bread', [cx + dx, topY + 0.075, cz + dz], [0.06, 0.03, 0.05]);
    cyl(decor, 'CeramicWhite', [cx + dx * 0.82, topY + 0.07, cz + dz + 0.16], [cx + dx * 0.82, topY + 0.12, cz + dz + 0.16], 0.04, 0.045, 12);
  }
  // cake with berries, on a footed stand
  cyl(decor, 'Brass', [cx, topY + 0.05, cz - 0.04], [cx, topY + 0.1, cz - 0.04], 0.11, 0.02, 18);
  cyl(decor, 'CakeWhite', [cx, topY + 0.13, cz - 0.04], [cx, topY + 0.22, cz - 0.04], 0.13, 0.13, 20);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    ball(decor, 'BerryRed', [cx + 0.09 * Math.cos(a), topY + 0.235, cz - 0.04 + 0.09 * Math.sin(a)], [0.028, 0.026, 0.028]);
  }
  // pie dish
  cyl(decor, 'CeramicRed', [cx + 0.02, topY + 0.06, cz + 0.28], [cx + 0.02, topY + 0.09, cz + 0.28], 0.13, 0.11, 18);
  ball(decor, 'Bread', [cx + 0.02, topY + 0.11, cz + 0.28], [0.11, 0.06, 0.11]);
  // wine glasses
  for (const dx of [-0.28, 0.3]) {
    cyl(decor, 'Glass', [cx + dx, topY + 0.03, cz - 0.12], [cx + dx, topY + 0.14, cz - 0.12], 0.008, 0.008, 8);
    cyl(decor, 'Glass', [cx + dx, topY + 0.17, cz - 0.12], [cx + dx, topY + 0.24, cz - 0.12], 0.035, 0.05, 12);
  }
  // two candles
  for (const dx of [-0.42, 0.42]) {
    cyl(decor, 'Cream', [cx + dx, topY + 0.03, cz + 0.1], [cx + dx, topY + 0.3, cz + 0.1], 0.03, 0.028, 10);
    cyl(decor, 'CandleFlame', [cx + dx, topY + 0.32, cz + 0.1], [cx + dx, topY + 0.38, cz + 0.1], 0.008, 0.004, 6);
  }
  // greenery under the candles
  for (let i = 0; i < 5; i += 1) {
    ball(decor, 'Pine', [cx - 0.3 + i * 0.15, topY + 0.045, cz + 0.1], [0.06, 0.04, 0.05]);
  }

  // four chairs
  const chairs = node('DiningChairs', furn);
  for (const [dx, dz, yaw] of [[-0.55, -0.72, 0], [0.55, -0.72, 0], [-0.55, 0.72, Math.PI], [0.55, 0.72, Math.PI]]) {
    const c = node(`Chair_${chairs.length ? '' : ''}${dz > 0 ? 'S' : 'N'}_${dx > 0 ? 'E' : 'W'}`, chairs, {}, [cx + dx, 0, cz + dz]);
    void yaw;
    box(c, 'Walnut', [0, 0.45, 0], [0.44, 0.05, 0.44]);
    cushion(c, 'PlaidCloth', [0, 0.49, 0], [0.4, 0.06, 0.4], 0.04);
    for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) {
      box(c, 'Walnut', [lx, 0.22, lz], [0.045, 0.44, 0.045]);
    }
    for (const lx of [-0.18, 0.18]) {
      box(c, 'Walnut', [lx, 0.72, dz > 0 ? -0.2 : 0.2], [0.05, 0.54, 0.05]);
    }
    box(c, 'Walnut', [0, 0.86, dz > 0 ? -0.2 : 0.2], [0.44, 0.12, 0.05]);
    box(c, 'Walnut', [0, 0.66, dz > 0 ? -0.2 : 0.2], [0.4, 0.14, 0.04]);
  }

  // garland with lights over the east casement
  const e1 = B.openings.find((o) => o.id === 'E1');
  for (let i = 0; i <= 16; i += 1) {
    const z = e1.along - e1.width / 2 - 0.12 + (i / 16) * (e1.width + 0.24);
    const droop = 0.1 * Math.sin((i / 16) * Math.PI);
    ball(decor, 'Pine', [EAST - 0.1, e1.sill + e1.height + 0.28 - droop, z], [0.075, 0.06, 0.07]);
    if (i % 2 === 0) ball(decor, 'CandleFlame', [EAST - 0.06, e1.sill + e1.height + 0.24 - droop, z], [0.018, 0.018, 0.018]);
  }
  void cyl;
}

// ------------------------------------------------------------- loft guard ----
function buildLoftGuard(kit, furn) {
  const { box, beam, node } = kit;
  const g = node('LoftGuard', furn);
  const z = B.levels.loftEdgeZ;
  const y0 = B.levels.deckTopY;
  const h = B.loft.balustradeHeight;
  box(g, 'Walnut', [0, y0 + h, z], [I.maxX - I.minX - 0.02, 0.1, 0.12]);
  box(g, 'Walnut', [0, y0 + 0.03, z], [I.maxX - I.minX - 0.02, 0.06, 0.1]);
  for (let x = I.minX + 0.22; x <= I.maxX - 0.2; x += 0.22) {
    beam(g, 'Walnut', [x, y0 + 0.08, z], [x, y0 + h - 0.02, z], 0.055, 0.055);
  }
  // three heavier posts with a cross brace
  for (const x of [-4.0, 0, 3.9]) {
    box(g, 'Walnut', [x, y0 + h / 2, z], [0.13, h + 0.06, 0.15]);
  }
}

// ------------------------------------------------------------------- stair ---
function buildStair(kit, furn) {
  const { box, node } = kit;
  const s = B.stair;
  const st = node('Stair', furn);
  const x0 = s.footprint.minX;
  const x1 = s.footprint.maxX;
  const w = x1 - x0;
  const rise = s.riseY / s.risers;
  const run = (s.bottomZ - s.topZ) / (s.risers - 1);
  for (let i = 0; i < s.risers - 1; i += 1) {
    const z = s.bottomZ - i * run;
    const y = (i + 1) * rise;
    box(st, 'Walnut', [(x0 + x1) / 2, y - rise / 2, z - run / 2], [w, rise, run * 1.02]);
    box(st, 'Walnut', [(x0 + x1) / 2, y - 0.02, z - run / 2], [w + 0.04, 0.05, run + 0.04]);
  }
  // stringer against the east wall + handrail
  box(st, 'Walnut', [x1 - 0.04, s.riseY / 2, (s.topZ + s.bottomZ) / 2], [0.08, s.riseY, s.bottomZ - s.topZ]);
  for (let i = 0; i < s.risers - 1; i += 2) {
    const z = s.bottomZ - i * run;
    const y = (i + 1) * rise;
    box(st, 'Walnut', [x0 + 0.04, y + 0.45, z - run / 2], [0.05, 0.9, 0.05]);
  }
}

// ---------------------------------------------------------------- lighting ---
function buildLighting(kit, light) {
  const { node, ball } = kit;
  // These are emissive accents that belong to the fixtures; the renderer's
  // physical lights live in the preview rig so the GLB stays engine agnostic.
  const glow = node('FireplaceGlow', light);
  ball(glow, 'LampGlow', [WEST + 0.30, 0.34, (Z.fireplace.z0 + Z.fireplace.z1) / 2], [0.06, 0.05, 0.16]);
  // Emissive accents only; physical lights belong to the preview rig so the
  // GLB itself stays engine agnostic.
  const interiors = node('InteriorLights', light);
  for (const x of [-1.4, 0.2, 1.7]) {
    ball(interiors, 'CandleFlame', [x, 2.5, NORTH + 0.42], [0.045, 0.05, 0.045]);
  }
  for (const z of [-1.4, 0.2, 1.6]) {
    ball(interiors, 'CandleFlame', [EAST - 0.34, 2.5, z], [0.045, 0.05, 0.045]);
  }
}

function buildMetadata(kit, meta) {
  const { G } = kit;
  G.nodes[meta].extras = {
    ...G.nodes[meta].extras,
    assetId: 'E10-room-01',
    room: 'Room_01_LivingRoom',
    envelope: `${B.id} ${B.version}`,
    reference: 'I03_粉色小熊壁炉客厅.webp',
    generator: 'e10/rooms/room-01/room-01-living-room.mjs',
    units: 'metres',
    frame: B.frame,
    ownership: B.ownership['room-01'],
    supplementary: B.supplementary.map((s) => s.id),
  };
}

const mid = (a, b) => (a + b) / 2;

/** Flat five-point star, used on the kitchen sill. */
function star(parent, p, r) {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push([p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr]);
  }
  // drawn as thin boxes in a fan so it needs no custom geometry path
  for (let i = 0; i < 10; i += 1) {
    const a = pts[i];
    const b = pts[(i + 1) % 10];
    const cx = (a[0] + b[0]) / 2;
    const cy = (a[1] + b[1]) / 2;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    parent;
    void cx; void cy; void len; void ang;
  }
}
