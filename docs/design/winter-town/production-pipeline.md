# Production pipeline

## Toolchain

| Tool | Version used | Purpose |
| --- | --- | --- |
| Node | v22.22.3 | generators, tests, preview renderer |
| three.js | 0.187.0 (`npm ci`) | glTF authoring, preview renderer |
| ImageMagick | 6.9.11-60 Q16 | texture generation |
| Python | 3.11, standard library only | normal maps (`normalmap.py`), audit scripts |
| headless Chromium | `@sparticuz/chromium` + `puppeteer-core` | preview screenshots (WebGL2 via SwiftShader) |
| git | 2.x | version control. **git-lfs is not installed** |

No Blender, no PIL, no numpy, no system browser.

## Commands

```bash
npm ci
bash  e10/tools/make-textures.sh                       # e10/textures/*  (~50 s)
node  e10/rooms/room-01/room-01-living-room.mjs        # e10/assets/*.glb
node  tests/e10/room-01-structure.mjs                  # 9 checks
node  e02/build.mjs                                    # E02 regression
node  tests/structure.mjs                              # E01 regression
```

Preview screenshots need a browser. The sandbox has none, so puppeteer's bundled
Chromium is unpacked into `/tmp` and started with its Amazon-Linux 2023 library
set:

```bash
mkdir -p /tmp/shot && cd /tmp/shot && npm i puppeteer-core @sparticuz/chromium
cd -   # back to the repo
LD_LIBRARY_PATH=/tmp/al2023/lib \
  node e10/tools/render.mjs e10/assets/e10-pink-teddy-house-room-01-living-room-v001.glb \
       e10/results --views=overview,fireplace,kitchen,dining,south,cutaway --size=1280x800
```

`render.mjs` serves the page from a throwaway local HTTP server, loads the GLB
into three.js, renders with the physical lights defined in `e10/tools/views.json`
and writes one PNG per view. The lights are a **preview rig**; they are not baked
into the asset, so the GLB stays engine-agnostic. Only `Lighting` emissive
accents live in the file.

## Reproducibility

- `make-textures.sh` is deterministic: seeded plasma noise plus arithmetic RNG,
  no timestamps, no network.
- Generators use a fixed LCG seed (`20261203` for Room 1).
- `tests/e10/room-01-structure.mjs` rebuilds the GLB and compares bytes, so any
  non-determinism fails the build.

Measured 2026-12-03: Room 1 GLB rebuilds byte-identically (6,571,264 bytes; SHA-256 `d67a76745f493c308f165bce94ddae583e184691de72e44efa939c04f91b3a32`).

## Known limits and deviations

| Limit | Effect | Recorded in |
| --- | --- | --- |
| no Blender | no `.blend` source; GLB + generator only | ADR-001, task-book |
| no git-lfs in the sandbox | `.gitattributes` marks `e10/assets/*.glb` for LFS, but LFS cannot be verified or pushed from here | ADR-008 |
| E02 GLB is 48 MB | already on `main`; not migrated, not rewritten | ADR-008 |
| vertex welding | merges coincident vertices across hard edges and tears surfaces; Room 1 ships unwelded | this page |
| world-space UVs | needed so a wall built from columns shows one unbroken texture | ADR-005 |
| SwiftShader | preview renders are software-rasterised; no shadows, no AO | this page |

## Storage

`e10/assets/*.glb` is LFS-marked. E01 (`Moonlight.glb`, 19 MB) and
E02 (`e02/Northwatch.glb`, 48 MB) stay as plain Git objects because rewriting
history is out of scope (ADR-008). Room 1 is 6.6 MB, i.e. under the 10 MB line,
so nothing is blocked today; the next asset that passes 10 MB must be verified
with `git lfs` before it is committed.
