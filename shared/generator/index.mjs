// Shared E-series generator (ADR-005). Composes the small pieces into the same
// surface the E02 kit exposed, so e02/build.mjs only needs its import changed.
import * as THREE from 'three';
import { createDocument, createNodeApi, createBufferApi, createRandom, V, v, tau } from './scene.mjs';
import { createTextureApi } from './textures.mjs';
import { createMaterialApi } from './materials.mjs';
import { createGeometryApi } from './geometry.mjs';
import { createExportApi } from './export-glb.mjs';

export const T = THREE;

/**
 * @param {object} options
 * @param {string} options.generator  glTF asset.generator string
 * @param {URL|string} [options.textureBase] directory holding <name>.<ext>
 * @param {string} [options.textureExtension]
 * @param {string} [options.textureMimeType]
 * @param {number} [options.seed]
 */
export function createKit({
  generator,
  textureBase,
  textureExtension = 'jpg',
  textureMimeType = 'image/jpeg',
  textureFiles = {},
  seed = 8221,
  emitColor = true,
  tangentMode = 'ashlar',
  worldUV = false,
  weldVerts = false,
} = {}) {
  const { G, store } = createDocument(generator);
  const { node } = createNodeApi({ G });
  const { bytes, accessor } = createBufferApi({ G, store });
  const { texture } = createTextureApi({
    G,
    store,
    bytes,
    base: textureBase,
    extension: textureExtension,
    mimeType: textureMimeType,
    files: textureFiles,
  });
  const { mat, uv, material, normalMap, atlasMaterial } = createMaterialApi({ G, texture });
  const rand = createRandom(seed);
  const geometry = createGeometryApi({ store, accessor, uv: (m) => uv[m], rng: rand, emitColor, worldUV });
  const exporter = createExportApi({ G, store, accessor, mat, emitColor, tangentMode, weldVerts });

  return {
    G,
    store,
    mat,
    uv,
    node,
    material,
    normalMap,
    atlasMaterial,
    texture,
    rand,
    ...geometry,
    save: exporter.save,
    rotation: exporter.rotation,
    V,
    v,
    tau,
  };
}

export { V, v, tau, createDocument, createNodeApi, createBufferApi };
