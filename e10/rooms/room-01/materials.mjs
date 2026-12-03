// E10 · Room 1 material table (ADR-004). Tiling PBR first; the only projected
// surfaces are the window views and the wall art, and they are bounded cards,
// never a whole reference image stretched over a room.
//
// tiling = [repeats per metre in u, repeats per metre in v]

export function registerRoom01Materials(kit) {
  const { material, normalMap } = kit;

  // ---- surfaces ----------------------------------------------------------
  material('FloorOak', 0xa8875f, { map: 'floor-color', tiling: [0.24, 0.24], rough: 0.7 });
  material('Walnut', 0xd8c8b4, { map: 'walnut-color', tiling: [0.55, 0.55], rough: 0.78 });
  material('GoldenOak', 0xffe6c4, { map: 'walnut-color', tiling: [1.0, 1.0], rough: 0.72 });
  material('Limewash', 0xf4efe4, { map: 'plaster-color', tiling: [0.34, 0.34], rough: 0.94 });
  material('Stone', 0xc9c2b6, { map: 'limestone-color', tiling: [0.75, 0.75], rough: 0.93 });
  material('StoneDark', 0x9c948a, { map: 'limestone-color', tiling: [0.9, 0.9], rough: 0.95 });
  material('PlaidCloth', 0xffffff, { map: 'cloth-plaid', tiling: [2.4, 2.4], rough: 0.95 });
  material('KnitCream', 0xffffff, { map: 'knit-cream', tiling: [3.2, 3.2], rough: 0.96 });
  material('Rug', 0xdccdb4, { map: 'rug-shag', tiling: [1.4, 1.4], rough: 0.99 });

  normalMap('FloorOak', 'floor-normal', 0.8);
  normalMap('Walnut', 'walnut-normal', 0.7);
  material('Firebrick', 0x4a4038, { map: 'limestone-color', tiling: [1.6, 1.6], rough: 0.97 });
  normalMap('Stone', 'limestone-normal', 1.0);
  normalMap('StoneDark', 'limestone-normal', 1.0);
  normalMap('Limewash', 'plaster-normal', 0.25);

  // ---- decoration atlas --------------------------------------------------
  // One card each; the atlas cell is picked in UV, so the whole sheet is never
  // smeared across a surface.

  // ---- window looking out on the snowy night ------------------------------
  material('NightView', 0xffffff, { map: 'night-window', tiling: [1, 1], glow: 0x1b3350, rough: 0.5 });

  // ---- flat colours ------------------------------------------------------
  material('TeddyPink', 0xf0a0b4, { rough: 1.0 });
  material('TeddyNose', 0x6b4750, { rough: 0.9 });
  material('TeddyEye', 0x2a2228, { rough: 0.35 });
  material('Cream', 0xf6ecda, { rough: 0.94 });
  material('CreamShadow', 0xe2d5bd, { rough: 0.95 });
  material('Red', 0x8f3029, { rough: 0.92 });
  material('DeepRed', 0x7c2320, { rough: 0.9 });
  material('Green', 0x2e5741, { rough: 0.9 });
  material('Pine', 0x24483a, { rough: 0.94 });
  material('Bark', 0x4a3524, { rough: 0.95 });
  material('Brass', 0xc79c5e, { metal: 0.6, rough: 0.36 });
  material('Iron', 0x33322f, { metal: 0.7, rough: 0.5 });
  material('Copper', 0xb2683c, { metal: 0.65, rough: 0.4 });
  material('Glass', 0xffe3ab, { alpha: 0.16, rough: 0.14, glow: 0x2a2113 });
  material('CandleFlame', 0xffc061, { glow: 0xff9a2e, rough: 0.6 });
  material('Ember', 0xff7b33, { glow: 0xff5a12, rough: 0.9 });
  material('EmberCore', 0xffd27a, { glow: 0xffb03a, rough: 0.85 });
  material('Coals', 0xff7732, { glow: 0xff681b, rough: 0.9 });
  material('Soapstone', 0x6c7276, { rough: 0.55 });
  material('PaperWhite', 0xf3ead6, { rough: 0.95 });
  material('BookRed', 0x8e2b26, { rough: 0.88 });
  material('BookBlue', 0x2c3f5c, { rough: 0.88 });
  material('BookGreen', 0x2e5741, { rough: 0.88 });
  material('BookTan', 0x8a6a3c, { rough: 0.88 });
  material('BookPlum', 0x6f3d52, { rough: 0.88 });
  material('CeramicBlue', 0x3f5f8a, { rough: 0.3 });
  material('CeramicWhite', 0xeef2f4, { rough: 0.28 });
  material('CeramicRed', 0xb03a34, { rough: 0.32 });
  material('Bread', 0xc99552, { rough: 0.85 });
  material('CakeWhite', 0xefe0c2, { rough: 0.9 });
  material('BerryRed', 0x8f1f24, { rough: 0.7 });
  material('Wicker', 0xb98d55, { rough: 0.92 });
  material('Linen', 0xd8ccb4, { rough: 0.96 });
  material('StarGold', 0xf7d47a, { metal: 0.4, rough: 0.45, glow: 0x7a5a10 });
  material('LampGlow', 0xffdca0, { glow: 0xffb556, rough: 0.5 });
  material('Mug', 0xe6dcc8, { rough: 0.4 });
  material('Cookie', 0xa9743a, { rough: 0.9 });
}
