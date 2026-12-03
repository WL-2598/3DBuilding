// Scene graph document + deterministic RNG for the shared E-series generator.
// Extracted from e02/kit.mjs (ADR-005) without changing any behaviour.
import * as T from 'three';

export const V = (x, y, z) => new T.Vector3(x, y, z);
export const v = (a) => V(...a);
export const tau = 2 * Math.PI;

/** Deterministic LCG. Same constants and default seed as the E02 kit. */
export function createRandom(seed = 8221) {
  let s = seed;
  return (a = 0, b = 1) => {
    s = (1664525 * s + 1013904223) >>> 0;
    return a + ((b - a) * s) / 4294967296;
  };
}

/**
 * Creates the glTF document. The key order here is part of the on-disk format:
 * E02 rebuilds byte-identically against this exact layout.
 */
export function createDocument(generator) {
  const G = {
    asset: { version: '2.0', generator },
    scene: 0,
    scenes: [{ nodes: [] }],
    nodes: [],
    meshes: [],
    materials: [],
    animations: [],
    textures: [],
    images: [],
    accessors: [],
    bufferViews: [],
  };
  const store = { chunks: [], size: 0, batches: new Map(), textures: new Map(), lights: [] };
  return { G, store };
}

export function createNodeApi({ G }) {
  function node(name, parent = null, extras = {}, translation) {
    const i = G.nodes.push({ name, extras, ...(translation ? { translation } : {}) }) - 1;
    if (parent === null) G.scenes[0].nodes.push(i);
    else (G.nodes[parent].children ??= []).push(i);
    return i;
  }
  return { node };
}

export function createBufferApi({ G, store }) {
  function bytes(data, target) {
    const buf = Buffer.isBuffer(data) ? data : Buffer.from(data.buffer, data.byteOffset, data.byteLength);
    const i = G.bufferViews.push({
      buffer: 0,
      byteOffset: store.size,
      byteLength: buf.length,
      ...(target ? { target } : {}),
    }) - 1;
    const pad = (4 - (buf.length % 4)) % 4;
    store.chunks.push(buf, Buffer.alloc(pad));
    store.size += buf.length + pad;
    return i;
  }

  function accessor(arr, dim, target = 34962, index = false) {
    const typed = index ? new Uint32Array(arr) : new Float32Array(arr);
    const lo = Array(dim).fill(Infinity);
    const hi = Array(dim).fill(-Infinity);
    for (let j = 0; j < arr.length; j++) {
      const k = j % dim;
      lo[k] = Math.min(lo[k], typed[j]);
      hi[k] = Math.max(hi[k], typed[j]);
    }
    return G.accessors.push({
      bufferView: bytes(typed, target),
      componentType: index ? 5125 : 5126,
      type: ['', 'SCALAR', 'VEC2', 'VEC3', 'VEC4'][dim],
      count: arr.length / dim,
      min: lo,
      max: hi,
    }) - 1;
  }

  return { bytes, accessor };
}
