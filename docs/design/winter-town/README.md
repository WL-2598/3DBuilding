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
| **E10 exterior** | **v001 pre-review PR requested/open for independent review; not accepted, merged or released** |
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

# Exterior · Room 1 remains the sole owner of the shell and wall openings
node e10/exterior/exterior.mjs
node tests/e10/exterior-structure.mjs

# E02 regression only if shared generator code changes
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

Exterior previews use Room 1/2 only as render context; these GLBs are not
embedded in the exterior asset.

```bash
LD_LIBRARY_PATH=/tmp/al2023/lib \
  node e10/tools/render.mjs e10/assets/e10-pink-teddy-house-exterior-v001.glb e10/results \
  --views=exterior-overview,exterior-front,exterior-rear,exterior-side,exterior-roof-attic \
  --context-glbs=e10/assets/e10-pink-teddy-house-room-01-living-room-v001.glb,e10/assets/e10-pink-teddy-house-room-02-loft-bedroom-v001.glb \
  --size=1280x900
```

## Documents

- [`architecture.md`](architecture.md) — E10-B0 envelope, levels, openings, ownership
- [`asset-register.csv`](asset-register.csv) — every asset with measured metadata
- [`task-book.md`](task-book.md) — what the brief asks, what is actually available
- [`visual-style-guide.md`](visual-style-guide.md) — palette, light, materials
- [`production-pipeline.md`](production-pipeline.md) — commands, toolchain, limits
- [`performance-budget.md`](performance-budget.md) — node/triangle/texture budgets
- [`handoff.md`](handoff.md) — Room 1/Room 2 checkpoint history, pre-review PR handoff and release freeze
- [`exterior-reference-audit.md`](exterior-reference-audit.md) — frozen sources, approved openings and unresolved geometry inputs
- `e10/exterior/texture-manifest.json` — exterior texture source/embed hashes and material bindings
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
| review / release | included in the active branch PR for independent review; not merged or released |

## Exterior at a glance · v001 pre-review branch PR

| | |
| --- | --- |
| GLB | `e10/assets/e10-pink-teddy-house-exterior-v001.glb` |
| generator / materials / test | `e10/exterior/exterior.mjs` / `e10/exterior/materials.mjs` / `tests/e10/exterior-structure.mjs` |
| size / SHA-256 | 4,173,056 bytes / `36a5c0a2275b990ffdf7a34b5929aeb0cc9be354252dae01c0c3e641efdf1c3f` |
| nodes / meshes / vertices / triangles | 86 / 58 / 103,812 / 39,158 |
| materials / embedded images / texture bytes | 11 / 4 / 276,721 bytes (four 1024² JPEGs) |
| world bounds | `x −4.50…+4.54`, `y 0…8.43`, `z −3.48…+5.36` m; porch/chimney extents are declared supplements |
| tests | 11/11; includes exact six-opening alignment, no unlisted aperture, bounds, texture manifest and byte-identical rebuild |
| previews | five 1280×900 views in `e10/results/e10-pink-teddy-house-exterior-v001-exterior-{overview,front,rear,side,roof-attic}.png` |
| texture manifest | `e10/exterior/texture-manifest.json`; embedded bytes match source hashes |
| ownership / review | Room 1/2 render contexts are not in this GLB. The open north gable, missing stone wainscot and unresolved entry-glow report are called out in the handoff; PR is for independent review only, not final acceptance. |

## Repo layout

```
e10/
  spec/envelope.mjs            E10-B0, the single frame + ownership table
  rooms/room-01/               Room 1 generator (architecture, fireplace, interior, materials)
  rooms/room-02/               Room 2 loft bedroom generator and inferred layout
  exterior/                     exterior generator/materials + texture manifest
  assets/                      versioned GLBs
  textures/                     deterministic tileable PBR set
  tools/                        make-textures.sh, normalmap.py, render.mjs, views.json
  reference/                   the approved reference images, as supplied
shared/generator/              shared glTF authoring kit (ADR-005)
tests/lib/validate-glb.mjs     shared GLB validator
tests/e10/                     per-asset tests
docs/design/winter-town/       this directory
```
