# Winter Town · 3D programme

Eleven storybook houses, built one asset at a time. This directory is the
authoritative documentation set (ADR-007).

## Where things stand

| Asset | State |
| --- | --- |
| E01 Moonlight Bookstore | on `main`, tested, viewer |
| E02 Northwatch windmill cottage | on `main`, no automated test |
| **E10-B0 envelope** | **v001, the shared frame for the whole house** |
| **E10 Room 1 · living room** | **v001 GLB, 8/8 tests, conditional visual sign-off** |
| E10 Room 2 · loft bedroom | blocked: awaits the `I01` reference image |
| E10 exterior | not started (after rooms) |
| E10 courtyard | not started |
| E10 assembly | not started |

## Build and test

```bash
npm ci                                             # three.js for the generators

# textures (deterministic, ImageMagick + python3 stdlib)
bash e10/tools/make-textures.sh

# Room 1
node e10/rooms/room-01/room-01-living-room.mjs
node tests/e10/room-01-structure.mjs

# E02 must keep rebuilding byte-identically after the shared-library extraction
node e02/build.mjs && git diff --quiet -- e02/Northwatch.glb

# E01 stays untouched
node tests/structure.mjs
```

Preview renders (needs the headless-Chromium tooling described in
`production-pipeline.md`):

```bash
LD_LIBRARY_PATH=/tmp/al2023/lib \
  node e10/tools/render.mjs e10/assets/e10-pink-teddy-house-room-01-living-room-v001.glb e10/results \
  --views=overview,fireplace,kitchen,south,cutaway --size=1280x800
```

## Documents

- [`architecture.md`](architecture.md) — E10-B0 envelope, levels, openings, ownership
- [`asset-register.csv`](asset-register.csv) — every asset with measured metadata
- [`task-book.md`](task-book.md) — what the brief asks, what is actually available
- [`visual-style-guide.md`](visual-style-guide.md) — palette, light, materials
- [`production-pipeline.md`](production-pipeline.md) — commands, toolchain, limits
- [`performance-budget.md`](performance-budget.md) — node/triangle/texture budgets
- [`adr/`](adr/) — ADR-001 … ADR-008

## Room 1 at a glance

| | |
| --- | --- |
| GLB | `e10/assets/e10-pink-teddy-house-room-01-living-room-v001.glb` |
| size / SHA-256 | 6,570,320 bytes / `8d230ae6…fb4c795` |
| nodes / triangles / materials / textures | 61 / 69,978 / 48 / 12 |
| animation clips | 8 (front door + 7 window leaves) |
| tests | 8/8 (`node tests/e10/room-01-structure.mjs`) |
| screenshots | `e10/results/*-{overview,fireplace,kitchen,dining,south,cutaway}.png` |

## Repo layout

```
e10/
  spec/envelope.mjs            E10-B0, the single frame + ownership table
  rooms/room-01/               Room 1 generator (architecture, fireplace, interior, materials)
  assets/                      versioned GLBs
  textures/                    deterministic tileable PBR set
  tools/                       make-textures.sh, normalmap.py, render.mjs, views.json
  reference/                   the approved reference images, as supplied
shared/generator/              shared glTF authoring kit (ADR-005)
tests/lib/validate-glb.mjs     shared GLB validator
tests/e10/                     per-asset tests
docs/design/winter-town/       this directory
```
