# ADR-005 · Extract a shared generator library

- **Status:** accepted (binding for E10)
- **Date:** 2026-12-03

## Context

E02's `kit.mjs` (37 lines of dense code) is the only glTF authoring layer in the
repo. E10 needs the same primitives. Copying it would fork the format, and
importing E02's module from E10 would drag E02's study textures and generator
string into every E10 asset.

## Decision

1. Extract the reusable parts into `3DBuilding/shared/generator/`:
   `scene.mjs` (document, RNG, node api, buffers), `geometry.mjs`, `materials.mjs`,
   `textures.mjs`, `export-glb.mjs`, `index.mjs` (the `createKit` composition).
2. `e02/kit.mjs` becomes a **thin adapter**: it creates the kit with E02's
   generator string and texture base, then declares E02's material table. It
   keeps its own study swatches.
3. E10 imports `shared/generator/index.mjs` with its own texture base
   (`e10/textures/`) and its own material table. E10 never imports `e02/`.
4. Extraction is only finished when E02 rebuilds **byte-identically**.

## Consequences

- Two generators, one format: GLB layout, accessor ordering and batching behave
  the same everywhere.
- E02's `Northwatch.glb` remains byte-identical (SHA-256
  `bc5d4f6e90cd7fb8bce000cd3156876abd3c61d0ae3893db93daf19d2e9f8866`), so the
  refactor cannot have changed E02's output.

## Options added while extracting (all default to the old behaviour)

| Option | Default (E02 behaviour) | E10 use |
| --- | --- | --- |
| `emitColor` | `true` (bakes a tint into `COLOR_0`) | `false` — saves 3 floats per vertex |
| `tangentMode` | `'ashlar'` | `'none'` — no normal-map tangents, three.js derives them |
| `worldUV` | `false` (each box restarts the tile) | `true` — a wall built from columns shows one unbroken surface |
| `weldVerts` | `false` | `false` (vertex welding tore hard-edged surfaces; see production-pipeline.md) |

## Compliance evidence

- `node e02/build.mjs` → `E02 exported: 59 assemblies, 16 clips`, then
  `git diff --quiet -- e02/Northwatch.glb` → unchanged.
- `node e10/rooms/room-01/room-01-living-room.mjs` imports only
  `shared/generator/index.mjs` and `e10/` files.
- `node e10/rooms/room-02/room-02-loft-bedroom.mjs` uses the same shared kit,
  E10 texture base and Room 2 material registration; it does not import `e02/`.
