# ADR-004 · Hybrid PBR with bounded reference projection

- **Status:** accepted (binding for E10)
- **Date:** 2026-12-03

## Context

E01 projected whole reference images onto walls (a 1376×768 interior photo
stretched over an elevation). That reads well from one camera and badly from any
other; it also hard-codes one house's artwork into its geometry.

## Decision

1. Default to **reusable tiling PBR**: wood, plaster, stone, floor at 1024×1024;
   cloth at 512×512; small decoration sheets at 512×512.
2. Reference-image projection is allowed only where it demonstrably raises
   fidelity, on one bounded surface, at most 1024×1024, and never across a whole
   room.
3. `E10_A1` is a style reference. It is not an automatic texture source.
4. Colour, normal and (for decoration) atlas maps are separate files so a
   material can drop its normal map without re-baking anything.
5. All textures are generated deterministically by `e10/tools/make-textures.sh`
   (ImageMagick + a stdlib Python normal-map pass), so no bitmap is hand-edited.

## Consequences

- The 3 MB texture budget in the room test follows from these sizes.
- Room 1 uses 12 embedded images totalling ≈ 0.5 MB.

## Compliance evidence

| Need | Choice |
| --- | --- |
| floor | `floor-color.jpg` 1024², `floor-normal.jpg` |
| plaster walls | `plaster-color.jpg` 1024², `plaster-normal.jpg` |
| stone fireplace | `limestone-color.jpg` 1024², `limestone-normal.jpg` |
| timber | `walnut-color.jpg` 1024² |
| plaid | `cloth-plaid.jpg` 512² |
| rug | `rug-shag.jpg` 512² |
| knit | `knit-cream.jpg` 256² (below budget, used small) |
| small props | `atlas.png` 512² (atlas cells, see `atlasMaterial`) |
| window view | `night-window.jpg` 512² — bounded card in each opening |

Room 2 reuses `walnut-color.jpg`, `walnut-normal.jpg`, `knit-cream.jpg`,
`cloth-plaid.jpg` and `rug-shag.jpg`; the bear and small props use flat PBR
colors. Neither I01 nor I03 is embedded or projected: both are documentation
and modeling references only.
