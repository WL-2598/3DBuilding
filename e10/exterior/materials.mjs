// E10 exterior material registration (ADR-004).
// Reuses the project's tiled timber/stone PBR maps; glass, snow and ice are
// deliberately restrained flat PBR materials rather than stretched photos.
export function registerExteriorMaterials(kit) {
  const { material, normalMap } = kit;

  material('ExteriorTimber', 0x8b6547, { map: 'walnut-color', tiling: [0.78, 0.78], rough: 0.82 });
  normalMap('ExteriorTimber', 'walnut-normal', 0.72);
  material('ExteriorTimberDark', 0x4f3728, { map: 'walnut-color', tiling: [1.05, 1.05], rough: 0.84 });
  normalMap('ExteriorTimberDark', 'walnut-normal', 0.8);
  material('ExteriorRoofWood', 0x574231, { map: 'walnut-color', tiling: [1.1, 0.72], rough: 0.88 });
  normalMap('ExteriorRoofWood', 'walnut-normal', 0.62);
  material('ExteriorStone', 0xb9b1a5, { map: 'limestone-color', tiling: [0.95, 0.95], rough: 0.94 });
  normalMap('ExteriorStone', 'limestone-normal', 0.82);
  material('ExteriorStoneLight', 0xd4cbbb, { map: 'limestone-color', tiling: [0.72, 0.72], rough: 0.94 });
  normalMap('ExteriorStoneLight', 'limestone-normal', 0.68);

  material('RoofSnow', 0xf2f5f6, { rough: 0.96 });
  material('Ice', 0xa6c9d9, { alpha: 0.74, rough: 0.16, glow: 0x10212b });
  material('WindowGlass', 0xffd8a4, { alpha: 0.66, rough: 0.14, glow: 0x3b1b07 });
  material('LanternGlass', 0xffc45f, { alpha: 0.82, rough: 0.18, glow: 0xff922f });
  material('ExteriorIron', 0x302e2b, { metal: 0.72, rough: 0.42 });
  material('ChimneySoot', 0x242321, { rough: 0.9 });
}
