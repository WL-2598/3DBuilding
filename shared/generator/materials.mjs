// Material table builder. `uv` documents the physical tile size of every mapped
// material so geometry can project UVs in metres (ADR-004: reusable tiling PBR).
import * as T from 'three';

export function createMaterialApi({ G, texture }) {
  const mat = {};
  const uv = {};

  function material(name, color, opt = {}) {
    const c = new T.Color(color);
    const pbr = {
      baseColorFactor: [...c.toArray(), opt.alpha ?? 1],
      metallicFactor: opt.metal ?? 0,
      roughnessFactor: opt.rough ?? 0.86,
    };
    if (opt.map) pbr.baseColorTexture = { index: texture(opt.map) };
    if (opt.metalRoughMap) {
      pbr.metallicRoughnessTexture = { index: texture(opt.metalRoughMap) };
    }
    const entry = {
      name,
      doubleSided: true,
      pbrMetallicRoughness: pbr,
      ...(opt.alpha ? { alphaMode: 'BLEND' } : {}),
      ...(opt.glow ? { emissiveFactor: new T.Color(opt.glow).toArray() } : {}),
    };
    if (opt.emissiveMap) entry.emissiveTexture = { index: texture(opt.emissiveMap) };
    mat[name] = G.materials.push(entry) - 1;
    if (opt.tiling) {
      // [u, v] repeats per metre, [du, dv] UV offset.
      uv[name] = { t: opt.tiling, o: opt.offset ?? [0, 0] };
    }
    return mat[name];
  }

  /**
   * Material drawn with an atlas cell. UVs stay in 0..1 across the surface, and
   * the cell rectangle is applied as the texture transform, so one 512 px sheet
   * serves many small props without smearing (ADR-004).
   */
  function atlasMaterial(name, sheet, cell, opt = {}) {
    const id = material(name, 0xffffff, { ...opt, map: sheet });
    const { col, row, cols = 4, rows = 4 } = cell;
    // glTF encodes the offset as (u) and v (flipped relative to image space)
    const s = 1 / cols;
    const t = 1 / rows;
    const ou = col * s;
    const ov = 1 - (row + 1) * t;
    G.materials[id].pbrMetallicRoughness.baseColorTexture.extensions = {
      KHR_texture_transform: { offset: [ou, ov], scale: [s, t] },
    };
    G.materials[id].extensions = { KHR_texture_transform: { texCoord: 0 } };
    G.extensionsUsed = [...new Set([...(G.extensionsUsed ?? []), 'KHR_texture_transform'])];
    return id;
  }

  /** Adds a normal map after the table is built (keeps texture order explicit). */
  function normalMap(name, mapName, scale = 1) {
    G.materials[mat[name]].normalTexture = { index: texture(mapName), scale };
  }

  return { mat, uv, material, normalMap, atlasMaterial };
}
