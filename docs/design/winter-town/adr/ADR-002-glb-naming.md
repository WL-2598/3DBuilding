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
