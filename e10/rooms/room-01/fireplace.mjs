// E10 · Room 1 · Fireplace — the wall of the room.
// I03: floor-to-ceiling coursed fieldstone chimney breast on the west wall, a
// stone hearth slab, a heavy timber mantel, a stone firebox with a metal grate,
// live fire, and a mantel dressed with pine garland, two bows, candles, a clock
// and pinecones. The four stockings hang below the mantel (Decorations).
import { E10_B0 as B } from '../../spec/envelope.mjs';

const Z = B.zones.fireplace;
const T = B.wallThickness;
const WEST = B.interior.minX; // -4.12

export function buildFireplace(kit, parent) {
  const { box, beam, cyl, ball, rock, tilted, node } = kit;
  const fire = node('Fireplace', parent);

  const masonry = node('Masonry', fire);
  const hearth = node('Hearth', fire);
  const mantel = node('Mantel', fire);
  const firebox = node('Firebox', fire);
  const flames = node('FireElements', fire);

  // ------------------------------------------------------------- masonry ----
  // Breast from floor to soffit, 0.72..2.82 along Z, 0.5 m proud of the wall.
  const z0 = Z.z0;
  const z1 = Z.z1;
  const depth = Z.projection; // 0.5
  const top = B.levels.deckSoffitY; // 2.62
  const breastX = WEST + depth / 2;

  // Core mass, hollow at the firebox: four piers around a genuine recess.
  const fb = { z0: z0 + 0.72, z1: z1 - 0.72, h: 1.0, back: 0.16 };
  const coreX0 = WEST;
  const coreX1 = WEST + depth - 0.08;
  // back slab behind the firebox
  box(masonry, 'StoneDark', [WEST + 0.06, top / 2, (z0 + z1) / 2], [0.12, top, z1 - z0 - 0.06]);
  // side piers and header above the mouth
  for (const [za, zb] of [[z0, fb.z0], [fb.z1, z1]]) {
    box(masonry, 'StoneDark', [(coreX0 + coreX1) / 2, top / 2, (za + zb) / 2], [coreX1 - coreX0, top, zb - za]);
  }
  box(masonry, 'StoneDark', [(coreX0 + coreX1) / 2, (fb.h + top) / 2, (fb.z0 + fb.z1) / 2],
    [coreX1 - coreX0, top - fb.h, fb.z1 - fb.z0]);

  // Coursed rubble on the front face and both returns.
  rockCourse(masonry, {
    face: 'front', x: WEST + depth, z0, z1, yTop: top,
    skip: { z0: fb.z0, z1: fb.z1, y0: 0.28, y1: 1.46 },
  }, kit);
  rockCourse(masonry, { face: 'south', z: z1, x0: WEST, x1: WEST + depth, yTop: top }, kit);
  rockCourse(masonry, { face: 'north', z: z0, x0: WEST, x1: WEST + depth, yTop: top }, kit);

  // Chimney breast continues up through the double-height bay to the roof.
  const upper = B.levels.ridgeY;
  box(masonry, 'StoneDark', [breastX + 0.16, (top + upper) / 2, (z0 + z1) / 2 + 0.1],
    [depth - 0.42, upper - top, z1 - z0 - 0.5]);
  rockCourse(masonry, {
    face: 'front', x: WEST + depth - 0.26, z0: z0 + 0.2, z1: z1 - 0.2, y0: top + 0.02, yTop: upper - 0.1,
    width: 0.16,
  }, kit);

  // ------------------------------------------------------------- hearth -----
  // Raised stone hearth, one stone slab proud of the floor.
  box(hearth, 'StoneDark', [WEST + 0.36, 0.085, (z0 + z1) / 2], [0.72, 0.17, z1 - z0 + 0.22]);
  box(hearth, 'StoneDark', [WEST + 0.345, 0.175, (z0 + z1) / 2], [0.66, 0.02, z1 - z0 + 0.16]);

  // ------------------------------------------------------------- mantel -----
  // Heavy waney-edged timber at 1.62, 0.28 deep, 0.16 thick, with corbels.
  const mantelY = 1.62;
  const mantelZ0 = z0 - 0.16;
  const mantelZ1 = z1 + 0.16;
  box(mantel, 'Walnut', [WEST + depth + 0.06, mantelY, (mantelZ0 + mantelZ1) / 2],
    [0.44, 0.17, mantelZ1 - mantelZ0]);
  beam(mantel, 'Walnut', [WEST + 0.04, mantelY - 0.09, mantelZ0 + 0.05], [WEST + 0.4, mantelY - 0.09, mantelZ0 + 0.05], 0.09);
  beam(mantel, 'Walnut', [WEST + 0.04, mantelY - 0.09, mantelZ1 - 0.05], [WEST + 0.4, mantelY - 0.09, mantelZ1 - 0.05], 0.09);
  // two stone corbels under the ends
  for (const z of [mantelZ0 + 0.1, mantelZ1 - 0.1]) {
    box(masonry, 'Stone', [WEST + depth - 0.06, mantelY - 0.2, z], [0.24, 0.24, 0.16]);
  }

  // ------------------------------------------------------------- firebox ----
  // Recessed arch-head firebox: stone jambs, arched lintel, firebrick back.
  const fbZ0 = fb.z0;
  const fbZ1 = fb.z1; // 1.34 clear
  const openingH = 1.0;
  const back = WEST + 0.06;
  const archTop = openingH + 0.34;

  // fireback
  box(firebox, 'Firebrick', [back + 0.03, openingH / 2, (fbZ0 + fbZ1) / 2], [0.09, openingH + 0.2, fbZ1 - fbZ0]);
  // side jambs
  for (const z of [fbZ0 - 0.09, fbZ1 + 0.09]) {
    box(firebox, 'Firebrick', [WEST + 0.32, openingH / 2, z], [0.42, openingH + 0.16, 0.18]);
  }
  // arched head from voussoirs
  const rise = 0.26;
  const halfW = (fbZ1 - fbZ0) / 2;
  const radius = (halfW ** 2 + rise ** 2) / (2 * rise);
  const cy = openingH + rise - radius;
  const vz = (fbZ0 + fbZ1) / 2;
  const steps = 11;
  for (let i = 0; i < steps; i++) {
    const a0 = -halfW + (i / steps) * (2 * halfW);
    const a1 = -halfW + ((i + 1) / steps) * (2 * halfW);
    const far = Math.max(Math.abs(a0), Math.abs(a1));
    const y0 = cy + Math.sqrt(Math.max(0.0001, radius ** 2 - far ** 2));
    const y1 = cy + Math.sqrt((radius + 0.22) ** 2 - far ** 2);
    const mid = (a0 + a1) / 2;
    const ang = Math.atan2(mid, y0 - cy);
    tilted(firebox, 'Firebrick', [WEST + 0.35, (y0 + y1) / 2, vz + mid],
      [0.44, y1 - y0 + 0.01, a1 - a0 + 0.004], ang * 0.6, 0, 0);
  }
  // arch springer band
  box(firebox, 'Firebrick', [WEST + 0.35, openingH + 0.01, (fbZ0 + fbZ1) / 2], [0.46, 0.05, fbZ1 - fbZ0 + 0.02]);

  // ------------------------------------------------------------- firebed ----
  // Grate: two iron bars + basket, logs, coals.
  const grateY = 0.2;
  box(firebox, 'Iron', [WEST + 0.22, grateY, vz], [0.26, 0.05, 0.9]);
  for (const dz of [-0.4, 0, 0.4]) {
    box(firebox, 'Iron', [WEST + 0.22, grateY - 0.09, vz + dz], [0.28, 0.1, 0.04]);
  }
  for (const dz of [-0.34, 0, 0.34]) {
    cyl(firebox, 'Bark', [WEST + 0.2, grateY + 0.06, vz + dz], [WEST + 0.3, grateY + 0.19, vz + dz], 0.05, 0.06, 8);
  }
  for (let i = 0; i < 9; i += 1) {
    const dz = -0.4 + (i / 8) * 0.8;
    ball(firebox, 'Ember', [WEST + 0.22 + (i % 3) * 0.03, grateY + 0.03, vz + dz], [0.05, 0.035, 0.045]);
  }

  // ------------------------------------------------------------ flames ------
  // Layered cards: warm core, mid tongues, glowing coals. Static, deterministic.
  for (let i = 0; i < 7; i += 1) {
    const dz = -0.36 + i * 0.12;
    const h = 0.2 + ((i * 37) % 17) / 100;
    const w = 0.09 + ((i * 53) % 5) / 100;
    box(flames, 'Ember', [WEST + 0.26, grateY + h / 2 + 0.05, vz + dz], [w, h, w * 0.7]);
  }
  for (let i = 0; i < 5; i += 1) {
    const dz = -0.28 + i * 0.14;
    box(flames, 'CandleFlame', [WEST + 0.24, grateY + 0.16, vz + dz], [0.06, 0.2, 0.05]);
  }
  box(flames, 'EmberCore', [WEST + 0.23, grateY + 0.09, vz], [0.12, 0.08, 0.46]);
  // ash bed
  box(flames, 'Coals', [WEST + 0.2, grateY + 0.005, vz], [0.18, 0.02, 0.8]);

  // --------------------------------------------------- mantel decoration ----
  const dress = node('MantelDressing', fire);
  // garland: pine rope along the front edge with two red bows
  const gx = WEST + depth - 0.02;
  const gy = mantelY + 0.09;
  for (let i = 0; i <= 26; i += 1) {
    const z = mantelZ0 + 0.06 + (i / 26) * (mantelZ1 - mantelZ0 - 0.12);
    const droop = 0.06 * Math.sin((i / 26) * Math.PI);
    ball(dress, 'Pine', [gx, gy + 0.02 - droop, z], [0.09, 0.07, 0.075]);
    if (i % 3 === 0) ball(dress, 'Pine', [gx + 0.03, gy - 0.02 - droop, z + 0.03], [0.05, 0.04, 0.05]);
    if (i % 4 === 1) ball(dress, 'Brass', [gx + 0.02, gy + 0.06 - droop, z], [0.022, 0.022, 0.022]);
  }
  for (const z of [mantelZ0 + 0.24, mantelZ1 - 0.24]) {
    bow(kit, dress, [gx + 0.02, gy - 0.2, z], 0.17);
  }
  // brass clock at centre with a paper face
  box(dress, 'Brass', [WEST + 0.24, mantelY + 0.28, vz], [0.13, 0.34, 0.28]);
  cyl(dress, 'PaperWhite', [WEST + 0.31, mantelY + 0.3, vz], [WEST + 0.312, mantelY + 0.3, vz + 0.001], 0.1, 0.1, 20);
  cyl(dress, 'Brass', [WEST + 0.312, mantelY + 0.3, vz], [WEST + 0.314, mantelY + 0.3, vz + 0.001], 0.012, 0.012, 8);
  // candles + pinecones + jars along the shelf
  for (let i = 0; i < 6; i += 1) {
    const z = mantelZ0 + 0.28 + i * 0.36;
    if (Math.abs(z - vz) < 0.26) continue;
    cyl(dress, 'Cream', [WEST + 0.26, mantelY + 0.12, z], [WEST + 0.26, mantelY + 0.34, z], 0.035, 0.03, 10);
    cyl(dress, 'CandleFlame', [WEST + 0.26, mantelY + 0.38, z], [WEST + 0.26, mantelY + 0.44, z], 0.008, 0.004, 6);
  }
  for (let i = 0; i < 5; i += 1) {
    const z = mantelZ0 + 0.16 + i * 0.42;
    tilted(dress, 'Bark', [WEST + 0.3, mantelY + 0.13, z], [0.09, 0.1, 0.08], 0.3 + i * 0.1, i * 0.4, 0.2);
  }
  // two wall lanterns flanking the breast, at 1.75
  for (const [i, z] of [z0 - 0.18, z1 + 0.18].entries()) {
    const l = node(`Lantern_${i + 1}`, dress, {}, [WEST + 0.14, 1.78, z]);
    box(dress, 'Iron', [WEST + 0.02, 1.78, z], [0.03, 0.16, 0.03]);
    box(l, 'Iron', [WEST + 0.14, 1.86, z], [0.02, 0.02, 0.02]);
    box(l, 'LampGlow', [WEST + 0.14, 1.74, z], [0.1, 0.15, 0.1]);
    for (const [dx, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      box(l, 'Iron', [WEST + 0.14 + dx * 0.072, 1.74, z + dz * 0.072], [0.018, 0.22, 0.018]);
    }
    box(l, 'Iron', [WEST + 0.14, 1.9, z], [0.17, 0.03, 0.17]);
    box(l, 'Iron', [WEST + 0.14, 1.58, z], [0.16, 0.03, 0.16]);
  }
  // four stockings hung below the mantel (I03 shows red/cream pairs)
  const stock = node('Stockings', dress);
  const cols = ['PlaidCloth', 'KnitCream', 'PlaidCloth', 'KnitCream'];
  for (let i = 0; i < 4; i += 1) {
    const z = mantelZ0 + 0.3 + i * 0.42;
    // hanger
    box(stock, 'Brass', [WEST + depth + 0.04, mantelY - 0.12, z], [0.02, 0.07, 0.02]);
    // leg + foot of the stocking
    box(stock, cols[i], [WEST + depth + 0.02, mantelY - 0.34, z], [0.06, 0.38, 0.16]);
    box(stock, cols[i], [WEST + depth + 0.02, mantelY - 0.52, z + 0.06], [0.06, 0.1, 0.2]);
    // cuff
    box(stock, i % 2 ? 'Red' : 'Cream', [WEST + depth + 0.025, mantelY - 0.16, z], [0.07, 0.08, 0.17]);
  }

  // fire tools standing at the hearth's right end
  for (const dz of [-0.06, 0.02, 0.1]) {
    cyl(dress, 'Iron', [WEST + 0.62, 0.2, mantelZ1 + 0.16 + dz], [WEST + 0.62, 0.86, mantelZ1 + 0.16 + dz], 0.012, 0.012, 6);
  }
  box(dress, 'Iron', [WEST + 0.62, 0.2, mantelZ1 + 0.16], [0.16, 0.02, 0.24]);

  return { fire, masonry, hearth, mantel, firebox, flames, dress };
}

// --------------------------------------------------------------- helpers ----

/** Coursed rubble over a flat face: staggered stones, deterministic sizes. */
function rockCourse(parent, opts, kit) {
  const { rock } = kit;
  const skip = opts.skip;
  const { face, y0 = 0.34, yTop, width } = opts;
  const rowH = 0.2;
  const rows = Math.max(1, Math.round((yTop - y0) / rowH));
  const h = (yTop - y0) / rows;
  const along0 = face === 'front' ? opts.z0 : opts.x0;
  const along1 = face === 'front' ? opts.z1 : opts.x1;
  const total = along1 - along0;
  let n = 0;
  for (let r = 0; r < rows; r += 1) {
    const y = y0 + r * h + h / 2;
    const stoneH = h * 0.86;
    let t = along0 + (r % 2) * 0.11 * 0.5;
    const stagger = r % 2 ? 0.055 : 0;
    t -= stagger;
    while (t < along1 - 0.03) {
      const w = 0.13 + (((r * 7 + n * 13) % 9) / 9) * 0.13;
      const ww = Math.min(w, along1 - t);
      if (ww < 0.05) break;
      const tone = 0.66 + ((r * 5 + n * 3) % 7) / 26;
      const off = [((r * 3 + n * 5) % 8) / 8, ((r * 5 + n * 7) % 8) / 8];
      const c = t + ww / 2;
      // leave the firebox mouth unobstructed
      if (skip && face === 'front' && y > skip.y0 && y < skip.y1 && c > skip.z0 && c < skip.z1) {
        t += ww + 0.012;
        n += 1;
        continue;
      }
      if (face === 'front') {
        rock(parent, [opts.x, y, c], [width ?? 0.1, stoneH, ww - 0.02], tone, off, 'Stone', [ww * 0.30, stoneH * 0.30]);
      } else {
        rock(parent, [c, y, opts.z], [ww - 0.02, stoneH, width ?? 0.1], tone, off, 'Stone', [ww * 0.30, stoneH * 0.30]);
      }
      t += ww + 0.012;
      n += 1;
    }
  }
  void total;
}

/** A two-loop red bow with a knot, built from boxes. */
function bow(kit, parent, p, s) {
  const { box } = kit;
  const [x, y, z] = p;
  box(parent, 'Red', [x + 0.03, y + 0.05, z - s * 0.5], [0.05, s * 0.7, s * 0.5]);
  box(parent, 'Red', [x + 0.03, y + 0.05, z + s * 0.5], [0.05, s * 0.7, s * 0.5]);
  box(parent, 'DeepRed', [x + 0.06, y + 0.02, z], [0.06, s * 0.34, s * 0.34]);
  box(parent, 'Red', [x + 0.04, y - s * 0.55, z - s * 0.1], [0.03, s * 0.9, s * 0.14]);
  box(parent, 'Red', [x + 0.04, y - s * 0.55, z + s * 0.1], [0.03, s * 0.9, s * 0.14]);
}
