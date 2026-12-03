# ADR-006 · Testing: shared validator plus per-asset tests

- **Status:** accepted (binding for E10)
- **Date:** 2026-12-03

## Context

`tests/structure.mjs` covers E01 only and hard-codes `Moonlight.glb`. E02 has no
automated test at all. Rooms will be built one at a time, so the test suite has
to grow per asset and still mean something.

## Decision

1. Keep `tests/structure.mjs` unchanged (E01 backward compatibility).
2. Add `tests/lib/validate-glb.mjs`: parses a GLB from bytes, indexes the scene
   graph, and returns structured facts plus hard failures.
3. Add one test per asset: `tests/e10/room-01-structure.mjs`, etc.
4. The Room 1 profile asserts:
   - the GLB exists, parses, and its declared length matches the file,
   - the scene has exactly one root and it is `E10_PinkTeddyHouse`,
   - the room node is `Room_01_LivingRoom` and is a direct child,
   - every required architectural node exists, at its documented path,
   - the fireplace is its own node with `Masonry/Hearth/Mantel/Firebox/FireElements`,
   - doors and windows are identifiable and have hinge clips,
   - furniture is not merged into `Architecture`,
   - every primitive has a material, every material is used,
   - no image or buffer uses an external URI,
   - the bounding box is non-zero, inside the expected room envelope, and
     actually fills it,
   - triangle count is inside the budget,
   - no NaN/Inf vertices, no index pointing past its buffer,
   - the generator reproduces the file byte-for-byte,
   - no duplicate node names,
   - the `Metadata` node declares the envelope and the ownership list.
5. The Room 1 test also asserts the design-level contract that the JSON alone cannot prove:
   the loft deck must stop at the loft edge (no ceiling over the
   double-height bay), and all six envelope openings must be present.

## Consequences

- `node tests/e10/room-01-structure.mjs` exits non-zero on any failure and prints
  a one-line reason per check.
- The validator is asset-agnostic; Room 2 supplies its own spec object.

## Compliance evidence

Run output (9/9, 2026-12-03):

```
PASS  south cutout, A5 pane count and A7 fireplace/stair anchors  S1 x=-0.65…0.45 · E1 2 leaves/4 panes · west fireplace to y=7.40 · east stair
PASS  GLB parses and passes shared validation                      61 nodes · 69990 tris · 48 materials
PASS  generator is reproducible byte-for-byte                      6417 KB, identical
PASS  node hierarchy follows ADR-003                               9 paths
PASS  envelope compliance                                         x -4.43..4.43 · y -0.10..7.40 · z -3.33..3.33
PASS  loft deck leaves the front bay open                          deck stops at z=0.67 (loft edge 0.55)
PASS  every opening in the envelope is realised                    6 openings, 8 clips
PASS  textures are embedded, sized and within budget               12 images, 496 KB
PASS  no wall, floor or ceiling is duplicated                      envelope E10-B0 v001, 7 owned elements
```

The south-wall check exercises the exact opening-edge decomposition that
prevents the S1 slits. E01 still passes: `node tests/structure.mjs` → all
assertions passed; the E02 rebuild remains byte-identical.

Room 2 selects the shared validator's `pinkTeddy` feature only; it does not
require Room 1's fireplace or opening nodes. Its test additionally enforces the
E10-B0 loft bounds/roof clearance, no duplicate floor/walls/deck/stair/openings,
semantic furniture paths, SUP-11 provenance and byte-identical generation.
Run output (7/7, 2026-12-03):

```
PASS  measured E10-B0 loft anchors and SUP-11 classification    loft floor 2.86 · ridge 7.4 · SUP-11 visually inferred
PASS  GLB parses and passes shared validation                   18 nodes · 10708 tris · 25 materials
PASS  generator is reproducible byte-for-byte                   912 KB, identical
PASS  semantic hierarchy follows ADR-003                        9 paths
PASS  all geometry stays in the loft and beneath the B0 roof    x -4.12…4.12 · y 2.86…7.33 · z -3.02…0.55
PASS  no Room 1 shell, stair or unlisted opening is duplicated  one loft-only asset · SUP-11 supplemental furniture, no shell/opening duplication
PASS  asset and image data are embedded and within budget       5 images · 90 KB embedded
```

## Exterior v001 evidence · 2026-12-03

`tests/e10/exterior-structure.mjs` applies the shared GLB validator with a
semantic exterior profile, then checks: all six E10-B0 opening records, the
five corresponding window glazing meshes and exterior door leaf, no unapproved
Room 2/A3/A4/A5 aperture, B0 roof slopes and
thickness/clearance, porch and chimney placements, measured global bounds,
reference source hashes, embedded texture-manifest bytes/bindings, and a
byte-identical rebuild. It intentionally does not require a duplicate Room 1
shell. Output: **11/11 checks passed**.

Measured exterior GLB: 4,173,056 bytes; 86 nodes, 58 meshes, 103,812 vertices,
39,158 triangles, 11 materials, four 1024×1024 embedded JPEGs (276,721 bytes),
no animations; SHA-256
`36a5c0a2275b990ffdf7a34b5929aeb0cc9be354252dae01c0c3e641efdf1c3f`. The test
also confirmed the texture manifest byte-for-byte against the source JPEGs.
Room 1 remained 9/9, Room 2 7/7, and E01 `tests/structure.mjs` passed in this
run. E02 was not rebuilt: no shared generator code changed in the exterior
work.
