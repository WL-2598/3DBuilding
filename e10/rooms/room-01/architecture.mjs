// E10 · Room 1 · Architecture — floor, walls with real openings, ceiling and
// the heavy exposed frame. Every coordinate comes from E10_B0, so Room 2 and
// the exterior land on the same lines and no wall gets built twice.
import { E10_B0 as B } from '../../spec/envelope.mjs';
import { wallPanels } from './walls.mjs';

const I = B.interior;
const L = B.levels;
const T = B.wallThickness;
const HALF = T / 2;
const mid = (a, b) => (a + b) / 2;

export function buildArchitecture(kit, room) {
  const { box, beam, node } = kit;
  const arch = node('Architecture', room);
  const floor = node('Floor', arch);
  const walls = node('Walls', arch);
  const ceiling = node('Ceiling', arch);
  const beams = node('Beams', arch);
  const columns = node('StructuralColumns', arch);

  // ---------------------------------------------------------------- floor --
  box(floor, 'FloorOak', [0, -0.03, 0], [I.maxX - I.minX, 0.06, I.maxZ - I.minZ]);
  box(floor, 'Walnut', [B.openings[0].along, 0.014, I.maxZ - 0.08], [1.3, 0.03, 0.14]);

  // ---------------------------------------------------------------- walls --
  // South wall is column-wise: the gable slopes and four openings all fall out
  // of the same decomposition, so no opening can end up behind plaster.
  // Coarser columns: a wall panel must span several texture tiles so the
  // projected UVs stay locally affine; 0.5 m keeps 20 columns and a seamless look.
  // Below the eave: 0.5 m columns (coarse enough for clean UVs).
  for (const c of columnsOf(B.exterior.minX, B.exterior.maxX, 0.5, () => L.eaveY, [
    hole('S1'), hole('S2'), hole('S3'),
  ])) {
    box(walls, 'Limewash', [mid(c.a0, c.a1), mid(c.y0, c.y1), I.maxZ + HALF], [c.a1 - c.a0, c.y1 - c.y0, T]);
  }
  // Above the eave: one continuous gable prism with a straight rake, minus the
  // upper window. Stair-stepping columns here would show up on the silhouette.
  gablePrism(walls, {
    a0: B.exterior.minX, a1: B.exterior.maxX, yBase: L.eaveY,
    heightAt: (x) => Math.min(B.roofY(x), 7.62),
    z: I.maxZ + HALF, thickness: T, hole: hole('S4'), material: 'Limewash',
  }, kit);

  // North wall: kitchen window. East wall: the dining casement. West: solid.
  for (const p of wallPanels({
    a0: B.exterior.minX, a1: B.exterior.maxX, y0: 0, y1: L.eaveY, holes: [hole('N1')],
  })) {
    box(walls, 'Limewash', [mid(p.a0, p.a1), mid(p.y0, p.y1), I.minZ - HALF], [p.a1 - p.a0, p.y1 - p.y0, T]);
  }
  for (const p of wallPanels({
    a0: B.exterior.minZ, a1: B.exterior.maxZ, y0: 0, y1: L.eaveY, holes: [hole('E1')],
  })) {
    box(walls, 'Limewash', [I.maxX + HALF, mid(p.y0, p.y1), mid(p.a0, p.a1)], [T, p.y1 - p.y0, p.a1 - p.a0]);
  }
  box(walls, 'Limewash', [I.minX - HALF, L.eaveY / 2, 0], [T, L.eaveY, I.maxZ - I.minZ]);

  // Eave band: a timber wall-plate on all four sides closes the gap between the
  // flat wall tops and the sloping roof, so no cutaway shows daylight there.
  for (const [x, z, w, d] of [
    [0, I.maxZ + HALF, B.exterior.maxX - B.exterior.minX, T + 0.02],
    [0, I.minZ - HALF, B.exterior.maxX - B.exterior.minX, T + 0.02],
    [I.minX - HALF, 0, T + 0.02, B.exterior.maxZ - B.exterior.minZ],
    [I.maxX + HALF, 0, T + 0.02, B.exterior.maxZ - B.exterior.minZ],
  ]) {
    box(walls, 'Walnut', [x, L.eaveY - 0.12, z], [w, 0.24, d]);
  }
  // gable shoulder plates at both ends of the ridge, closing the open section
  for (const z of [I.maxZ + HALF, I.minZ - HALF]) {
    for (const side of [-1, 1]) {
      const xe = side * 4.4;
      const xi = side * 0.1;
      const pe = B.roofY(side * 4.4);
      const pm = B.roofY(side * 2.0);
      const beamLen = Math.hypot(xe - xi, pe - B.levels.ridgeY);
      void beamLen;
      void pm;
      // a thin wedge under the rake, drawn as a quad prism
      const { poly } = kit;
      const zF = z + T / 2 - 0.06;
      const zB = z - T / 2 + 0.06;
      const pts = [[xi, B.levels.ridgeY, 0], [xe, pe, 0]];
      void pts;
      poly(walls, 'Walnut', [
        [xi, B.levels.ridgeY - 0.2, zF], [xe, pe - 0.2, zF], [xe, pe - 0.2, zB], [xi, B.levels.ridgeY - 0.2, zB],
      ]);
      poly(walls, 'Walnut', [
        [xi, B.levels.ridgeY, zF], [xi, B.levels.ridgeY - 0.2, zF], [xe, pe - 0.2, zF], [xe, pe, zF],
      ]);
      poly(walls, 'Walnut', [
        [xi, B.levels.ridgeY, zB], [xe, pe, zB], [xe, pe - 0.2, zB], [xi, B.levels.ridgeY - 0.2, zB],
      ]);
    }
  }

  // Low stone plinth round the room, as in I03.
  for (const [x, z, w, d] of [
    [0, I.maxZ + HALF, B.exterior.maxX - B.exterior.minX, 0.34],
    [I.minX - HALF, 0, 0.34, B.exterior.maxZ - B.exterior.minZ],
    [I.maxX + HALF, 0, 0.34, B.exterior.maxZ - B.exterior.minZ],
    [0, I.minZ - HALF, B.exterior.maxX - B.exterior.minX, 0.34],
  ]) {
    box(walls, 'Stone', [x, 0.16, z], [w, 0.32, d]);
  }

  // Stone arch over the front door: a segmental ring, built only where it is
  // actually above the opening (the shoulders), so nothing hangs inside the door.
  const door = B.openings.find((o) => o.id === 'S1');
  const halfW = door.width / 2;
  const rise = door.archRise;
  const radius = (halfW ** 2 + rise ** 2) / (2 * rise);
  const cy = door.height + rise - radius;
  const steps = 9;
  for (let i = 0; i < steps; i += 1) {
    const a0 = -halfW + (i / steps) * door.width;
    const a1 = -halfW + ((i + 1) / steps) * door.width;
    // inner edge follows the arch: the block only exists where the arch is below it
    const inner = (a) => cy + Math.sqrt(Math.max(0, radius ** 2 - a * a));
    const y0 = Math.min(inner(a0), inner(a1));
    const y1 = Math.min(cy + Math.sqrt((radius + 0.26) ** 2 - Math.max(a0 * a0, a1 * a1)), door.height + rise + 0.05);
    if (y1 - y0 < 0.02) continue;
    box(walls, 'Stone', [(a0 + a1) / 2 + door.along, (y0 + y1) / 2, I.maxZ + HALF],
      [a1 - a0 + 0.004, y1 - y0, T + 0.03]);
  }
  // spandrel shoulders beside the arch, filling the wall up to the lintel band
  for (const sgn of [-1, 1]) {
    const xa = sgn * (halfW + 0.02);
    const xb = sgn * (halfW + 0.26);
    const y0 = door.height - 0.02;
    const y1 = door.height + rise;
    box(walls, 'Limewash', [(xa + xb) / 2 + door.along, (y0 + y1) / 2, I.maxZ + HALF],
      [Math.abs(xb - xa), y1 - y0, T]);
  }

  // --------------------------------------------------------------- ceiling --
  const loftEdge = B.levels.loftEdgeZ;
  box(ceiling, 'Walnut', [0, L.deckSoffitY - 0.12, mid(I.minZ, loftEdge)], [I.maxX - I.minX, 0.24, loftEdge - I.minZ]);
  box(ceiling, 'GoldenOak', [0, L.deckTopY + 0.012, mid(I.minZ, loftEdge)], [I.maxX - I.minX, 0.024, loftEdge - I.minZ]);
  box(ceiling, 'Walnut', [0, L.deckSoffitY - 0.06, loftEdge + 0.06], [I.maxX - I.minX, 0.3, 0.12]);

  // ------------------------------------------------------- roof underside --
  for (let z = 1.32; z < I.maxZ; z += 0.62) {
    beam(beams, 'Walnut', [I.minX, B.roofY(I.minX) - 0.1, z], [L.ridgeX, L.ridgeY - 0.1, z], 0.14, 0.19);
    beam(beams, 'Walnut', [I.maxX, B.roofY(I.maxX) - 0.1, z], [L.ridgeX, L.ridgeY - 0.1, z], 0.14, 0.19);
  }
  box(beams, 'Walnut', [L.ridgeX, L.ridgeY - 0.16, mid(loftEdge, I.maxZ)], [0.2, 0.32, I.maxZ - loftEdge]);
  for (const z of [1.62, 2.4]) {
    beam(beams, 'Walnut', [-3.2, B.roofY(-3.2) - 0.4, z], [3.0, B.roofY(3.0) - 0.4, z], 0.16, 0.2);
  }

  // ------------------------------------------------------------- big beams --
  for (const z of [0.35, loftEdge]) {
    box(beams, 'Walnut', [0, L.deckSoffitY - 0.2, z], [I.maxX - I.minX + 0.3, 0.34, 0.26]);
  }
  box(beams, 'Walnut', [0, L.deckSoffitY - 0.17, mid(I.minZ, loftEdge)], [0.26, 0.3, loftEdge - I.minZ]);

  // ------------------------------------------------------------ columns -----
  for (const [x, z] of [[-2.55, loftEdge], [1.0, 0.35], [3.55, loftEdge]]) {
    beam(columns, 'Walnut', [x, 0, z], [x, L.deckSoffitY - 0.02, z], 0.2, 0.2);
    box(columns, 'Walnut', [x, 0.06, z], [0.32, 0.12, 0.32]);
    beam(columns, 'Walnut', [x - 0.42, L.deckSoffitY - 0.42, z], [x + 0.42, L.deckSoffitY - 0.06, z], 0.16, 0.16);
  }
  for (const x of [-4.0, -1.5, 2.0]) {
    beam(columns, 'Walnut', [x, 0, I.minZ + 0.08], [x, L.deckSoffitY - 0.1, I.minZ + 0.08], 0.16, 0.16);
  }

  return { arch, floor, walls, ceiling, beams, columns };
}

function hole(id) {
  const o = B.openings.find((e) => e.id === id);
  const s = B.openingSpan(o);
  return { a0: s.a[0], a1: s.a[1], y0: o.sill, y1: o.sill + o.height };
}

/** Column-wise solid decomposition of a wall with a top profile and holes. */
export function columnsOf(a0, a1, step, topAt, holes, yFrom = 0) {
  // Keep the regular texture-friendly panel cadence, but also split exactly at
  // each opening edge. A panel that merely touched a hole must not make its
  // whole 0.5 m column disappear (which left dark side slits beside the door).
  const breaks = [a0, a1];
  for (let x = a0 + step; x < a1 - 1e-6; x += step) breaks.push(x);
  for (const h of holes) {
    if (h.a0 > a0 && h.a0 < a1) breaks.push(h.a0);
    if (h.a1 > a0 && h.a1 < a1) breaks.push(h.a1);
  }
  breaks.sort((a, b) => a - b);
  const xs = breaks.filter((x, i) => i === 0 || x - breaks[i - 1] > 1e-6);
  const out = [];
  for (let i = 0; i < xs.length - 1; i += 1) {
    const x = xs[i];
    const x1 = xs[i + 1];
    const midX = (x + x1) / 2;
    let intervals = [[yFrom, topAt(midX)]];
    if (intervals[0][1] - yFrom < 1e-3) continue;
    for (const h of holes) {
      // With every opening edge in `breaks`, this is now an all-or-nothing
      // horizontal intersection, so only the true opening span is subtracted.
      if (midX <= h.a0 || midX >= h.a1) continue;
      intervals = subtract(intervals, [h.y0, h.y1]);
    }
    for (const [y0, y1] of intervals) {
      if (y1 - y0 > 1e-4) out.push({ a0: x, a1: x1, y0, y1 });
    }
  }
  return out;
}

function subtract(intervals, [c0, c1]) {
  const out = [];
  for (const [a, b] of intervals) {
    if (c1 <= a || c0 >= b) { out.push([a, b]); continue; }
    if (c0 > a) out.push([a, Math.min(c0, b)]);
    if (c1 < b) out.push([Math.max(c1, a), b]);
  }
  return out;
}


/**
 * A gable wall as a single prism: two rake-edged faces plus the sloped top.
 * Built from a small set of quads so the silhouette is exactly the roof line;
 * an optional rectangular opening is cut by splitting each rake face in two.
 */
function gablePrism(parent, { a0, a1, yBase, heightAt, z, thickness, hole, material }, kit) {
  const { poly } = kit;
  const top = Math.max(heightAt(a0), heightAt(a1), heightAt((a0 + a1) / 2));
  void top;
  const y0 = (x) => heightAt(x);
  const zF = z + thickness / 2;
  const zB = z - thickness / 2;

  const xs = [a0, a1];
  if (hole) {
    xs.push(hole.a0, hole.a1);
  }
  xs.sort((p, q) => p - q);

  for (let i = 0; i < xs.length - 1; i += 1) {
    const xa = xs[i];
    const xb = xs[i + 1];
    if (xb - xa < 1e-5) continue;
    const inHole = hole && xa >= hole.a0 - 1e-6 && xb <= hole.a1 + 1e-6;
    const bands = inHole ? [[yBase, hole.y0], [hole.y1, null]] : [[yBase, null]];
    for (const [lo, hi] of bands) {
      if (hi !== null && hi - lo < 1e-4) continue;
      const ya0 = Math.max(lo, yBase);
      const ya1 = hi ?? y0(xa);
      const yb0 = Math.max(lo, yBase);
      const yb1 = hi ?? y0(xb);
      if (ya1 - ya0 < 1e-4 && yb1 - yb0 < 1e-4) continue;
      // front face
      poly(parent, material, [[xa, ya0, zF], [xb, yb0, zF], [xb, yb1, zF], [xa, ya1, zF]]);
      // back face
      poly(parent, material, [[xa, ya0, zB], [xa, ya1, zB], [xb, yb1, zB], [xb, yb0, zB]]);
    }
  }
  // sloped top surface between the two rake faces (two triangles per span)
  for (let i = 0; i < xs.length - 1; i += 1) {
    const xa = xs[i];
    const xb = xs[i + 1];
    if (xb - xa < 1e-5) continue;
    if (hole && xa >= hole.a0 - 1e-6 && xb <= hole.a1 + 1e-6) continue;
    poly(parent, material, [[xa, y0(xa), zF], [xb, y0(xb), zF], [xb, y0(xb), zB], [xa, y0(xa), zB]]);
  }
  // reveal around the opening
  if (hole) {
    poly(parent, material, [[hole.a0, hole.y0, zB], [hole.a0, hole.y0, zF], [hole.a0, hole.y1, zF], [hole.a0, hole.y1, zB]]);
    poly(parent, material, [[hole.a1, hole.y0, zF], [hole.a1, hole.y0, zB], [hole.a1, hole.y1, zB], [hole.a1, hole.y1, zF]]);
    poly(parent, material, [[hole.a0, hole.y1, zB], [hole.a0, hole.y1, zF], [hole.a1, hole.y1, zF], [hole.a1, hole.y1, zB]]);
  }
}
