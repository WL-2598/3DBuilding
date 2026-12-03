# Performance budget

Budgets are per asset, because rooms ship as separate GLBs and the house is an
assembly. They are enforced by `tests/lib/validate-glb.mjs` through each asset
test's spec object.

## Room budget (E10)

| Metric | Budget | Room 1 actual | Headroom |
| --- | --- | --- | --- |
| triangles | 260,000 | 69,990 | 73 % |
| nodes | 150 | 61 | 59 % |
| materials | 60 | 48 | 20 % |
| embedded images | 16 | 12 | 25 % |
| texture bytes | 3 MB | 496 KB | 83 % |
| single texture edge | 1024 px | 1024 px | at limit by design |
| GLB file size | 10 MB (LFS line) | 6.57 MB (6.27 MiB) | 34 % |
| draw-call primitives | 120 | 50 meshes / ≈ 60 primitives | — |

Room 1 vertices: ≈ 150 k (unwelded; welding halves this but tears hard edges, so
it is off — see `production-pipeline.md`).

### Room 2 v001 actual

| Metric | Budget | Room 2 actual | Headroom |
| --- | --- | --- | --- |
| triangles | 260,000 | 10,708 | 96 % |
| nodes | 150 | 18 | 88 % |
| materials | 60 | 25 | 58 % |
| embedded images | 16 | 5 | 69 % |
| texture bytes | 3 MB | 91,664 bytes (≈ 90 KB) | 97 % |
| single texture edge | 1024 px | 1024 px | at limit by design |
| GLB file size | 10 MB | 933,480 bytes (0.93 MB) | 91 % |
| draw-call primitives | 120 | 12 meshes / 60 primitives | 50 % |

Room 2's furniture proportions are I01-derived supplementary estimates (`SUP-11`);
these counts and file sizes are measured from the generated GLB.

### Exterior v001 actual

| Metric | Budget | Exterior actual | Headroom |
| --- | --- | --- | --- |
| triangles | 260,000 | 39,158 | 85 % |
| nodes | 150 | 86 | 43 % |
| materials | 60 | 11 | 82 % |
| embedded images | 16 | 4 | 75 % |
| texture bytes | 3 MB | 276,721 bytes (≈270 KB) | 91 % |
| single texture edge | 1024 px | 1024 px | at limit by design |
| GLB file size | 10 MB (LFS line) | 4,173,056 bytes (3.98 MiB) | 60 % |
| draw-call primitives | 120 | 58 meshes / 97 primitives | 19 % |

Exterior vertices: 103,812. Bounds are `x −4.50…+4.54`, `y ≈0…8.4325`,
`z −3.48…+5.36` m; the porch and chimney extensions are documented design
supplements. The roof shell follows E10-B0, and the asset omits Room 1-owned wall
volume. Metrics were measured from the generated GLB and are validated by
`tests/e10/exterior-structure.mjs`.

## House assembly budget (target, to be re-measured at assembly)

| Metric | Target |
| --- | --- |
| total triangles | ≤ 500,000 |
| total texture bytes | ≤ 8 MB |
| total GLB | ≤ 20 MB across all E10 parts |
| simultaneous animated clips | ≤ 20 |
| interactive hinge nodes | ≤ 20 |

## Reference points already in the repo

| Asset | Triangles | Nodes | Materials | Size | Note |
| --- | --- | --- | --- | --- | --- |
| E01 `Moonlight.glb` | 185,152 | 453 | 49 | 19.2 MB | flat node list, 453 nodes is the anti-pattern ADR-003 rejects |
| E02 `e02/Northwatch.glb` | 281,991 | 59 | 25 | 48.0 MB | batched assemblies, no room-level cutaway |
| E10 Room 1 | 69,990 | 61 | 48 | 6.57 MB (6.27 MiB) | semantic groups, per-room budget |
| E10 Room 2 | 10,708 | 18 | 25 | 0.93 MB | loft-only geometry; SUP-11 prop dimensions are inferred from I01 |
| E10 exterior | 39,158 | 86 | 11 | 3.98 MiB | exterior-only finish package; no duplicated Room 1 shell; SUP-12 fit awaits review |

## Why the budgets are set where they are

- **Triangles**: a room at 45 k renders comfortably in software SwiftShader
  during review and leaves room for Room 2 plus courtyard inside 500 k.
- **Textures**: 1024² tiling maps are the largest single surface the style needs;
  3 MB per room keeps the whole house under 8 MB embedded.
- **Materials**: every material costs a primitive; 60 leaves space for the
  kitchen dressings while still allowing per-material draw calls.
- **File size**: 10 MB is the LFS threshold, so a room that stays below it can be
  reviewed as a plain Git object.
