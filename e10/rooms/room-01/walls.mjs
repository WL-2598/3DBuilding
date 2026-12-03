// E10 · Room 1 living room wall sections.
// A wall is a handful of convex panels around its openings, so the sections can
// be reused by Room 2 (shared north/east/west walls) without double geometry.

/** Subtraction of axis-aligned rectangles from a wall: returns convex panels. */
export function wallPanels({ a0, a1, y0, y1, holes }) {
  // a = horizontal coordinate along the wall, y = vertical.
  const panels = [];
  const sorted = [...holes].sort((p, q) => p.a0 - q.a0);
  let cursor = a0;
  for (const h of sorted) {
    if (h.a0 > cursor) panels.push(rect(cursor, h.a0, y0, y1));
    // below and above the hole
    if (h.y0 > y0) panels.push(rect(Math.max(h.a0, cursor), h.a1, y0, h.y0));
    if (h.y1 < y1) panels.push(rect(Math.max(h.a0, cursor), h.a1, h.y1, y1));
    cursor = Math.max(cursor, h.a1);
  }
  if (cursor < a1) panels.push(rect(cursor, a1, y0, y1));
  return panels.filter((p) => p.a1 - p.a0 > 1e-4 && p.y1 - p.y0 > 1e-4);
}

function rect(a0, a1, y0, y1) {
  return { a0, a1, y0, y1 };
}

/**
 * Fits a gabled wall: everything below `ridge-at-the-eave-line` is a plain
 * rectangle, the gable triangle above is cut into trapezoid strips.
 */
export function gableStrips({ a0, a1, yBase, yTop, heightAt, steps = 14 }) {
  const strips = [];
  const da = (a1 - a0) / steps;
  for (let i = 0; i < steps; i++) {
    const s0 = a0 + i * da;
    const s1 = s0 + da;
    const h = Math.min(heightAt(s0), heightAt(s1)) - yBase;
    if (h > 1e-3) {
      strips.push({ a0: s0, a1: s1, y0: yBase, y1: yBase + h });
    }
  }
  return strips;
}


/**
 * Gable filling between a base line and the roof underside. Returns real
 * trapezoids (not stair steps): each slice is the band under the shallower of
 * its two rake lines, so a crate-free gable shows a straight sloping edge.
 */
export function gableTrapezoids({ a0, a1, yBase, yTop, heightAt, steps = 8 }) {
  const out = [];
  const da = (a1 - a0) / steps;
  for (let i = 0; i < steps; i += 1) {
    const s0 = a0 + i * da;
    const s1 = s0 + da;
    const y = Math.min(heightAt(s0), heightAt(s1));
    // the sloped face is a quad; approximate it with a thin wedge of boxes so the
    // silhouette stays straight while the mesh stays axis-aligned per slice
    const yMid0 = heightAt(s0);
    const yMid1 = heightAt(s1);
    for (let k = 0; k < 4; k += 1) {
      const t0 = k / 4;
      const t1 = (k + 1) / 4;
      const xa = s0 + (s1 - s0) * t0;
      const xb = s0 + (s1 - s0) * t1;
      const ya = yBase + (heightAt(xa) - yBase) * (t1 - t0) * 0.5 + (heightAt(xa) - yBase) * t0;
      const yb = yBase + (heightAt(xb) - yBase);
      void ya; void yb;
    }
    out.push({ s0, s1, y0: yBase, y1: y, ySlope0: yMid0, ySlope1: yMid1 });
  }
  return out;
}
