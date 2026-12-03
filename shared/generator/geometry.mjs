// Geometry builders. Everything is batched per node + material, so a node keeps
// its identity while its surfaces stay cheap.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { V, v, tau } from './scene.mjs';

const ZERO2 = [0, 0];

export function createGeometryApi({ store, accessor, uv: uvRule, rng, emitColor = true, worldUV = false }) {
  const ident = new T.Quaternion();

  function add(n, m, g, p = [0, 0, 0], q = ident, tint = 1, scale = [1, 1, 1]) {
    let batch = store.batches.get(n);
    if (!batch) store.batches.set(n, (batch = new Map()));
    let data = batch.get(m);
    if (!data) batch.set(m, (data = { p: [], n: [], uv: [], c: [], idx: [] }));
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    const idx = g.index;
    const offset = data.p.length / 3;
    const M = new T.Matrix4().compose(v(p), q, v(scale));
    const N = new T.Matrix3().getNormalMatrix(M);
    const a = V(0, 0, 0);
    const b = a.clone();
    for (let i = 0; i < pos.count; i++) {
      a.fromBufferAttribute(pos, i).applyMatrix4(M);
      b.fromBufferAttribute(norm, i).applyMatrix3(N).normalize();
      data.p.push(a.x, a.y, a.z);
      data.n.push(b.x, b.y, b.z);
      data.uv.push(uv?.getX(i) ?? 0, uv?.getY(i) ?? 0);
      if (emitColor) data.c.push(tint, tint, tint);
    }
    for (let j = 0; j < (idx?.count ?? pos.count); j++) {
      data.idx.push(offset + (idx ? idx.getX(j) : j));
    }
    g.dispose();
  }

  /** Box with UVs projected in metres (or the legacy E02 projection).
   *  `uvOff` shifts the pattern, so repeated blocks can be made to look distinct. */
  function box(n, m, p, d, q = ident, tint = 1, uvOff = ZERO2) {
    const g = new T.BoxGeometry(...d);
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    const tile = uvRule(m);
    if (tile) {
      // Project UVs from world position on the two axes that span the face.
      // Continuous across neighbouring boxes (walls built column by column) and
      // never mirrored, so a tiled surface shows no seam and no vertical smear.
      for (let i = 0; i < pos.count; i++) {
        const nx = Math.abs(norm.getX(i));
        const ny = Math.abs(norm.getY(i));
        const nz = Math.abs(norm.getZ(i));
        let uAxis, vAxis;
        if (nx >= ny && nx >= nz) { uAxis = 2; vAxis = 1; }        // x faces: z / y
        else if (ny >= nx && ny >= nz) { uAxis = 0; vAxis = 2; }   // y faces: x / z
        else { uAxis = 0; vAxis = 1; }                             // z faces: x / y
        const u = pos.getComponent(i, uAxis) + (worldUV ? p[uAxis] : 0);
        const v = pos.getComponent(i, vAxis) + (worldUV ? p[vAxis] : 0);
        uv.setXY(i, u * tile.t[0] + tile.o[0] + uvOff[0], v * tile.t[1] + tile.o[1] + uvOff[1]);
      }
    } else if (!['Chart'].includes(m)) {
      for (let i = 0; i < pos.count; i++) {
        const idx = Math.abs(norm.getX(i)) > 0.8 ? 0 : Math.abs(norm.getY(i)) > 0.8 ? 1 : 2;
        let a = (idx + 1) % 3;
        let b = (idx + 2) % 3;
        if (d[a] > d[b]) [a, b] = [b, a];
        uv.setXY(i, pos.getComponent(i, a) * 1.9 + 0.13, pos.getComponent(i, b) * 0.89 + 0.1);
      }
    }
    if (m === 'Limewash' && d[0] < 0.2) {
      for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, (pos.getZ(i) + p[2]) * 0.24 + 0.52, (pos.getY(i) + p[1]) * 0.26);
      }
    }
    add(n, m, g, p, q, tint);
  }

  function beam(n, m, p, P, w, d = w) {
    const a = v(p);
    const b = v(P);
    const L = a.distanceTo(b);
    if (L < 1e-5) return;
    const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    box(n, m, a.lerp(b, 0.5).toArray(), [w, L, d], q);
  }

  function cyl(n, m, p, P, r, R = r, seg = 12, tint = 1) {
    const a = v(p);
    const b = v(P);
    const L = a.distanceTo(b);
    const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    add(n, m, new T.CylinderGeometry(R, r, L, seg), a.lerp(b, 0.5).toArray(), q, tint);
  }

  function ball(n, m, p, d) {
    add(n, m, new T.SphereGeometry(1, 10, 8), p, ident, 1, d);
  }

  function poly(n, m, pts, tint = 1) {
    const g = new T.BufferGeometry();
    const uv = [];
    const d = v(pts[1]).sub(v(pts[0])).normalize();
    const N = v(pts[2]).sub(v(pts[0])).cross(d).normalize();
    const h = N.cross(d).normalize();
    for (const p of pts) uv.push(v(p).dot(d), v(p).dot(h));
    g.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    const idx = [];
    for (let j = 1; j < pts.length - 1; j++) idx.push(0, j, j + 1);
    g.setIndex(idx);
    g.computeVertexNormals();
    add(n, m, g, undefined, ident, tint);
  }

  function surface(n, m, pts, idx) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(pts.flatMap((p) => [p[0], p[2]]), 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    add(n, m, g);
  }

  /**
   * Irregular stone block. `uvOff` shifts the pattern so neighbouring stones
   * never show the same piece of rock; `uvScale` fits the tile to the stone so
   * one block shows stone, not the whole wall texture.
   */
  function rock(n, p, d, tint, uvOff = ZERO2, m = 'Ashlar', uvScale = null) {
    const g = new RoundedBoxGeometry(...d, 1, Math.min(0.052, ...d.map((k) => k * 0.22)));
    if (uvScale !== null && g.attributes.uv) {
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, uv.getX(i) * uvScale[0] + uvOff[0], uv.getY(i) * uvScale[1] + uvOff[1]);
      }
    }
    add(
      n,
      m,
      g,
      p,
      new T.Quaternion().setFromEuler(
        new T.Euler(rng(-0.022, 0.022), rng(-0.024, 0.024), rng(-0.025, 0.025)),
      ),
      tint,
      [1, 1, 1],
    );
  }

  function cushion(n, m, p, d, r = 0.075) {
    add(n, m, new RoundedBoxGeometry(...d, 3, r), p);
  }

  /** A box rotated about Y only – the workhorse for furniture. */
  function slab(n, m, p, d, yaw = 0, tint = 1) {
    box(n, m, p, d, new T.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), tint);
  }

  /** Box with a full Euler rotation — stones, tilted lids, hanging things. */
  function tilted(n, m, p, d, rx = 0, ry = 0, rz = 0, tint = 1, uvOff = ZERO2) {
    box(n, m, p, d, new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), tint, uvOff);
  }

  return { add, box, beam, cyl, ball, poly, surface, rock, cushion, slab, tilted, ident };
}

export { RoundedBoxGeometry, tau };
