// GLB writer. The emitted layout is identical to the E02 kit's writer, which is
// why E02 still rebuilds byte-for-byte after the extraction (ADR-005).
import fs from 'node:fs';
import { BufferGeometry, Float32BufferAttribute, Quaternion } from 'three';
import { V, v } from './scene.mjs';

export function createExportApi({
  G, store, accessor, mat,
  emitColor = true,
  tangentMode = 'ashlar',
  weldVerts: doWeld = false,
}) {
  // Tangents exist for normal mapping: either the E02 rule (ashlar always) or
  // exactly those materials that actually carry a normalTexture.
  const wantsTangent = (m) =>
    tangentMode === 'ashlar' ? m === 'Ashlar'
      : tangentMode === 'all' ? true
        : tangentMode === 'normal' ? Boolean(G.materials[mat[m]]?.normalTexture)
          : false;

  function stoneTangents(d) {
    const g = new BufferGeometry();
    for (const [name, a, k] of [
      ['position', d.p, 3],
      ['normal', d.n, 3],
      ['uv', d.uv, 2],
    ]) {
      g.setAttribute(name, new Float32BufferAttribute(a, k));
    }
    g.setIndex(d.idx);
    g.computeTangents();
    const A = g.attributes.tangent.array;
    for (let i = 0; i < A.length; i += 4) {
      if (Math.hypot(A[i], A[i + 1], A[i + 2]) < 0.9) {
        const j = (i / 4) * 3;
        const n = V(...d.n.slice(j, j + 3));
        const t = n.cross(Math.abs(n.x) < 0.8 ? V(1, 0, 0) : V(0, 1, 0)).normalize();
        A.set([t.x, t.y, t.z, 1], i);
      }
    }
    return accessor(A, 4);
  }

  /** Collapses duplicate vertices before writing (indices stay valid). */
  function weldVerts(d) {
    const map = new Map();
    const p = [];
    const n = [];
    const uv = [];
    const idx = [];
    for (let i = 0; i < d.p.length / 3; i += 1) {
      const q = (v) => Math.round(v * 8192) / 8192;
      const key = `${q(d.p[i*3])},${q(d.p[i*3+1])},${q(d.p[i*3+2])}|${q(d.n[i*3])},${q(d.n[i*3+1])},${q(d.n[i*3+2])}|${q(d.uv[i*2])},${q(d.uv[i*2+1])}`;
      let v = map.get(key);
      if (v === undefined) {
        v = p.length / 3;
        map.set(key, v);
        p.push(d.p[i*3], d.p[i*3+1], d.p[i*3+2]);
        n.push(d.n[i*3], d.n[i*3+1], d.n[i*3+2]);
        uv.push(d.uv[i*2], d.uv[i*2+1]);
      }
      idx.push(v);
    }
    return { p, n, uv, idx, c: d.c };
  }

  /** Turns every batched node into a mesh, then writes the binary container. */
  function save(file, { extras } = {}) {
    for (const [n, batch] of store.batches) {
      // A node whose only additions were inherited (e.g. the FireElements node
      // received geometry through a child builder) must not emit an empty mesh.
      const real = [...batch].filter(([, d]) => d.p.length > 0);
      if (!real.length) { store.batches.delete(n); continue; }
      if (!real.some(([m]) => mat[m] !== undefined)) { store.batches.delete(n); continue; }
      G.nodes[n].mesh = G.meshes.push({
        name: G.nodes[n].name,
        primitives: real.map(([m, raw]) => ((d) => ({
          material: mat[m],
          attributes: {
            ...(wantsTangent(m) ? { TANGENT: stoneTangents(d) } : {}),
            POSITION: accessor(d.p, 3),
            NORMAL: accessor(d.n, 3),
            TEXCOORD_0: accessor(d.uv, 2),
            ...(emitColor ? { COLOR_0: accessor(d.c, 3) } : {}),
          },
          indices: accessor(d.idx, 1, 34963, true),
        }))(doWeld ? weldVerts(raw) : raw)),
      }) - 1;
    }
    if (extras) Object.assign(G, extras(G));
    G.buffers = [{ byteLength: store.size }];
    let json = Buffer.from(JSON.stringify(G));
    const pad = (4 - (json.length % 4)) % 4;
    json = Buffer.concat([json, Buffer.alloc(pad, 32)]);
    const head = Buffer.alloc(20);
    const bin = Buffer.alloc(8);
    head.write('glTF');
    head.writeUInt32LE(2, 4);
    head.writeUInt32LE(28 + json.length + store.size, 8);
    head.writeUInt32LE(json.length, 12);
    head.write('JSON', 16);
    bin.writeUInt32LE(store.size);
    bin.write('BIN\0', 4);
    fs.writeFileSync(file, Buffer.concat([head, json, bin, ...store.chunks]));
  }

  /** Hinge / mechanism clips, one channel per animated node. */
  function rotation(name, tracks, seconds) {
    const anim = { name, samplers: [], channels: [] };
    for (const [n, axis, angles] of tracks) {
      const N = angles.length;
      const a = accessor(angles.map((_, i) => (seconds * i) / (N - 1)), 1, null);
      const b = accessor(
        angles.flatMap((t) => new Quaternion().setFromAxisAngle(v(axis), t).toArray()),
        4,
        null,
      );
      anim.channels.push({ sampler: anim.samplers.length, target: { node: n, path: 'rotation' } });
      anim.samplers.push({ input: a, output: b, interpolation: 'LINEAR' });
    }
    G.animations.push(anim);
  }

  return { save, rotation, stoneTangents };
}
