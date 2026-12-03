# ADR-001 · Procedural generation is the production path

- **Status:** accepted (binding for E10)
- **Date:** 2026-12-03
- **Supersedes:** nothing. Extends the E01/E02 approach into a recorded decision.

## Context

E01 is a Python generator (`model.py`, stdlib only) and E02 is a Node generator
(`e02/build.mjs`, three.js glTF authoring). Both were accepted on `main` without a
written rationale. The E10 brief asks for a Blender `.blend` source per asset,
which neither E01 nor E02 provides and which this environment cannot produce (no
Blender).

## Decision

1. The main pipeline stays **procedural, in Python or Node**. A `.blend` is not
   required for every asset.
2. Blender is used only where it measurably improves a complex asset (sculpted
   forms, cloth, character rigging). No such asset exists yet in the programme.
3. Every asset must ship:
   - reproducible source in the repository,
   - the generated GLB in the repository,
   - one documented build command,
   - the generator version recorded in the GLB `asset.generator` string and in
     `asset-register.csv`.

## Consequences

- `.blend` is recorded as a **deviation from the brief** in
  `asset-register.csv` and `production-pipeline.md`.
- Review can always rebuild byte-identically, so a binary diff is meaningful.
- Room 1 records generator
  `E10 Pink Teddy House · room-01-living-room v001 · shared-generator v001`.
- Room 2 records generator
  `E10 Pink Teddy House · room-02-loft-bedroom v001 · shared-generator v001`.

## Compliance evidence

| Requirement | Where |
| --- | --- |
| reproducible source | `e10/rooms/room-01/*.mjs`, `shared/generator/*` |
| final GLB | `e10/assets/e10-pink-teddy-house-room-01-living-room-v001.glb` |
| deterministic build command | `node e10/rooms/room-01/room-01-living-room.mjs` |
| generator version recorded | GLB `asset.generator`, `Metadata` node extras, register |
| byte-identical rebuild | `tests/e10/room-01-structure.mjs` and `tests/e10/room-02-structure.mjs` |
| Room 2 source / GLB | `e10/rooms/room-02/room-02-loft-bedroom.mjs` / `e10/assets/e10-pink-teddy-house-room-02-loft-bedroom-v001.glb` |
| Room 2 generator record | `E10 Pink Teddy House · room-02-loft-bedroom v001 · shared-generator v001` |
