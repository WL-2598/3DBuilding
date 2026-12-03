// E02 adapter over the shared generator (ADR-005).
// The shared library lives in shared/generator/; E02 keeps its own material
// table and its study swatches here so the E10 build never imports E02 assets.
// This file used to contain the whole kit; the build below is byte-identical
// because the shared library reproduces the original code path exactly.
import { createKit, T } from '../shared/generator/index.mjs';

const kit = createKit({
  generator: 'E02 Alpine Observatory · metre-scale construction',
  textureBase: new URL('../textures/study/', import.meta.url),
});

for (const [n, c, o] of [
  ['Aged walnut', 0xdfd4c3, { map: 'walnut-color' }],
  ['Golden oak', 0xe4c7a0, { map: 'honey-color' }],
  ['Weatherboard', 0xd8c7b6, { map: 'walnut-color' }],
  ['Ashlar', 0xf2ede4, { map: 'limestone-color' }],
  ['Mortar', 0x66615c],
  ['Limewash', 0xf3e9db, { map: 'stucco-color' }],
  ['Snow', 0xe5eff9],
  ['Slate', 0x4a5564],
  ['Ice', 0xbbe1ef, { alpha: 0.59, rough: 0.16 }],
  ['Amber glazing', 0xffcf78, { alpha: 0.58, glow: 0xae712b, rough: 0.24 }],
  ['Glass', 0xffda9a, { alpha: 0.17, rough: 0.18 }],
  ['Lamp', 0xffce72, { glow: 0xffb24a }],
  ['Iron', 0x343536, { metal: 0.62 }],
  ['Brass', 0xc79c5e, { metal: 0.52 }],
  ['Linen', 0xd4c5a8],
  ['Red', 0x963c39],
  ['Pine', 0x2b513f],
  ['Sage', 0x60725b],
  ['Pages', 0xe3cfab],
  ['Leather', 0x996f50],
  ['Ink', 0x38475d],
  ['Soil', 0x58544d],
  ['Coals', 0xff7732, { glow: 0xff681b }],
  ['Mirror', 0x51697e, { metal: 0.46, rough: 0.18 }],
  ['Chart', 0xffffff, { map: 'atlas' }],
]) {
  kit.material(n, c, o);
}
kit.normalMap('Ashlar', 'limestone-normal', 0.85);

export const { G, mat, node, box, beam, cyl, ball, poly, surface, rand, tau, rotation, save, rock, cushion, V, v } =
  kit;
export { T };
