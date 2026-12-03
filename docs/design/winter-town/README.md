# Winter Town · 3D programme

Eleven storybook houses, built one asset at a time. This directory is the
authoritative documentation set (ADR-007).

## Where things stand

| Asset | State |
| --- | --- |
| E01 Moonlight Bookstore | on `main`, tested, viewer |
| E02 Northwatch windmill cottage | on `main`, no automated test |
| **E10-B0 envelope** | **v001 shared frame; A2–A7 text audit recorded; un-dimensioned side/roof supplements pending** |
| **E10 Room 1 · living room** | **v001 GLB, 9/9 tests; south door gaps fixed; A2–A7 text-audited** |
| **E10 Room 2 · loft bedroom** | **v001 GLB, 7/7 tests; all requested furniture on loft; I01 proportions recorded as SUP-11 estimates** |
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

# Room 2 · loft bedroom
node e10/rooms/room-02/room-02-loft-bedroom.mjs
node tests/e10/room-02-structure.mjs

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
  --views=overview,fireplace,kitchen,dining,south,cutaway --size=1280x800

LD_LIBRARY_PATH=/tmp/al2023/lib \
  node e10/tools/render.mjs e10/assets/e10-pink-teddy-house-room-02-loft-bedroom-v001.glb e10/results \
  --views=loft-overview,loft-reading --size=1280x800
```

## Documents

- [`architecture.md`](architecture.md) — E10-B0 envelope, levels, openings, ownership
- [`asset-register.csv`](asset-register.csv) — every asset with measured metadata
- [`task-book.md`](task-book.md) — what the brief asks, what is actually available
- [`visual-style-guide.md`](visual-style-guide.md) — palette, light, materials
- [`production-pipeline.md`](production-pipeline.md) — commands, toolchain, limits
- [`performance-budget.md`](performance-budget.md) — node/triangle/texture budgets
- [`handoff.md`](handoff.md) — Room 1 correction, Room 2 local status and publication freeze
- [`adr/`](adr/) — ADR-001 … ADR-008

## Room 1 at a glance

| | |
| --- | --- |
| GLB | `e10/assets/e10-pink-teddy-house-room-01-living-room-v001.glb` |
| size / SHA-256 | 6,571,264 bytes / `d67a7674…f91b3a32` |
| nodes / triangles / materials / textures | 61 / 69,990 / 48 / 12 |
| animation clips | 8 (front door + 7 window leaves) |
| tests | 9/9 (`node tests/e10/room-01-structure.mjs`) |
| screenshots | `e10/results/*-{overview,fireplace,kitchen,dining,south,cutaway}.png` |

## Room 2 at a glance

| | |
| --- | --- |
| GLB | `e10/assets/e10-pink-teddy-house-room-02-loft-bedroom-v001.glb` |
| generator / test | `e10/rooms/room-02/room-02-loft-bedroom.mjs` / `tests/e10/room-02-structure.mjs` |
| size / SHA-256 | 933,480 bytes / `c301dcad…43ca9da` |
| nodes / triangles / materials / textures | 18 / 10,708 / 25 / 5 |
| tests | 7/7; includes byte-identical rebuild and E10-B0 clearance/ownership checks |
| previews | `e10/results/e10-pink-teddy-house-room-02-loft-bedroom-v001-{loft-overview,loft-reading}.png` |
| dimensions | furniture proportions inferred from I01 and recorded as SUP-11; not measured envelope data |
| publication | local checkpoint commit only; unpublished; no push or PR |

## Repo layout

```
e10/
  spec/envelope.mjs            E10-B0, the single frame + ownership table
  rooms/room-01/               Room 1 generator (architecture, fireplace, interior, materials)
  rooms/room-02/               Room 2 loft bedroom generator and inferred layout
  assets/                      versioned GLBs
  textures/                    deterministic tileable PBR set
  tools/                       make-textures.sh, normalmap.py, render.mjs, views.json
  reference/                   the approved reference images, as supplied
shared/generator/              shared glTF authoring kit (ADR-005)
tests/lib/validate-glb.mjs     shared GLB validator
tests/e10/                     per-asset tests
docs/design/winter-town/       this directory
```
