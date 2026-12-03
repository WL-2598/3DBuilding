// E10 · Room 2 loft bedroom materials (ADR-004).
// Reuses the established E10 PBR tiles; no E02 material kit is imported.
export function registerRoom02Materials(kit) {
  const { material, normalMap } = kit;

  material('LoftWalnut', 0xb4875b, { map: 'walnut-color', tiling: [0.7, 0.7], rough: 0.82 });
  normalMap('LoftWalnut', 'walnut-normal', 0.65);
  material('CarvedWalnut', 0x68462f, { map: 'walnut-color', tiling: [1.1, 1.1], rough: 0.78 });
  material('GoldenOak', 0xd5ad78, { map: 'walnut-color', tiling: [1.0, 1.0], rough: 0.74 });
  material('KnitCream', 0xf2e6d5, { map: 'knit-cream', tiling: [3.2, 3.2], rough: 0.96 });
  material('QuiltRose', 0xb85b75, { map: 'cloth-plaid', tiling: [2.4, 2.4], rough: 0.96 });
  material('QuiltGold', 0xd7aa58, { map: 'cloth-plaid', tiling: [2.4, 2.4], rough: 0.96 });
  material('QuiltTeal', 0x527b82, { map: 'cloth-plaid', tiling: [2.4, 2.4], rough: 0.96 });
  material('QuiltBlue', 0x657994, { map: 'cloth-plaid', tiling: [2.4, 2.4], rough: 0.96 });
  material('Rug', 0x9a7967, { map: 'rug-shag', tiling: [1.4, 1.4], rough: 0.99 });

  material('BearPink', 0xe88ca7, { rough: 0.98 });
  material('BearMuzzle', 0xffe2d2, { rough: 0.96 });
  material('BearNose', 0x68424a, { rough: 0.72 });
  material('BearEye', 0x241f27, { metal: 0.08, rough: 0.34 });
  material('BearMug', 0xe6dcc8, { rough: 0.38 });
  material('MugCoffee', 0x4a3024, { rough: 0.45 });
  material('BookRed', 0x922f32, { rough: 0.9 });
  material('BookBlue', 0x354b6d, { rough: 0.9 });
  material('BookGreen', 0x385847, { rough: 0.9 });
  material('BookTan', 0x9a7546, { rough: 0.9 });
  material('BookPlum', 0x75475d, { rough: 0.9 });
  material('Paper', 0xe9ddc5, { rough: 0.94 });
  material('Brass', 0xc69a5c, { metal: 0.58, rough: 0.4 });
  material('Iron', 0x39332e, { metal: 0.64, rough: 0.5 });
  material('LampGlow', 0xffd18b, { glow: 0xffab48, rough: 0.55 });
  material('Wicker', 0xae8251, { rough: 0.93 });
}
