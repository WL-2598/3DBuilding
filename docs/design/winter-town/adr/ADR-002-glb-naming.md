# ADR-002 · GLB naming and versioning

- **Status:** accepted (binding for E10)
- **Date:** 2026-12-03

## Context

E01 ships `Moonlight.glb`, E02 ships `e02/Northwatch.glb`. Both are single,
unversioned files; overwriting one loses the previous review state. The brief
asks for kebab-case names, and the programme will accumulate many assets.

## Decision

1. Every new E10 GLB is named
   `e10-pink-teddy-house-{asset}-v{NNN}.glb`, lower kebab-case.
2. Source files mirror the asset id: `room-01-living-room.mjs`,
   `room-01-living-room.py`, `exterior.mjs`, …
3. `Room.glb`, `final.glb`, `model.glb`, `untitled.glb` and friends are forbidden.
4. A new version means a new file. An existing version file is never overwritten
   without a register entry that records the change and the previous hash.
5. E01 and E02 keep their current names. Renaming them would break
   `tests/structure.mjs` and the README's documented commands.

## Consequences

- Assembly code refers to explicit versions, so Room 1 cannot be silently
  swapped under an exterior asset.
- The register's `output_file` and `version` columns are the source of truth.

## Compliance evidence

- Room 1: `e10-pink-teddy-house-room-01-living-room-v001.glb`
- Generator: `e10/rooms/room-01/room-01-living-room.mjs`
- `tests/e10/room-01-structure.mjs` asserts the exact file name.
- Room 2: `e10-pink-teddy-house-room-02-loft-bedroom-v001.glb`
- Generator: `e10/rooms/room-02/room-02-loft-bedroom.mjs`; test asserts the exact filename.
- Recorded v001 revision (2026-12-03): the prior branch artifact SHA-256
  `8d230ae642081b13a3cba7c22baddbb3683cad799a1d14d10dbffbeadfb4c795` was
  replaced on the session branch by the corrected south-opening/jamb geometry
  and A5 four-pane E1. The current artifact is 6,571,264 bytes with SHA-256
  `d67a76745f493c308f165bce94ddae583e184691de72e44efa939c04f91b3a32`; the
  register records both hashes. No history was rewritten and no push was made
  for this correction.
