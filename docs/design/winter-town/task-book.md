# Task book · what is required vs. what is available

Brief: `her-little-festival 冬日小镇3D工程开发任务书_v1.0` (2026-12-01).
The PDF/DOCX itself is **not** in this repository; it was read outside it. This
page records the requirements that bind the build and the honest availability of
every input.

## Requirements carried into the build

| Requirement | State |
| --- | --- |
| one house at a time, one room at a time, one small file at a time | followed |
| ground-floor living room built from `I03` | done, v001 |
| `E10_A1` used as style reference only | followed (not projected, not embedded) |
| walls, roof, snow, chimney, door, windows, furniture, teddy, snowman, lantern, fence, path as separate nodes | met inside Room 1 for everything it owns; snowman/lantern/fence/path belong to the exterior and courtyard assets and are not built yet |
| cutaway / hide walls, several interactive objects | walls grouped for hiding; 8 hinge clips (front door + 7 window leaves) |
| Blender `.blend` source + GLB | **GLB only** — Blender is not available in this environment; recorded as a deviation (ADR-001) |
| kebab-case versioned naming | followed (ADR-002) |
| vertex/triangle/material/texture report | `asset-register.csv` + each asset test's summary line |
| build and test evidence | `production-pipeline.md`, test output in ADR-006 |
| all 11 houses | **not** in scope for this round |

## Reference inputs — actual availability

| Input | Status |
| --- | --- |
| 20 original reference images (3 overview, 11 exteriors, 6 interiors) | only 3 supplied so far: `E10_A1` (exterior main visual), `I03` (living room), both now in `e10/reference/` |
| `I01` loft bedroom | **not supplied** — Room 2 is blocked |
| Gemini A2–A7 multi-view sheets | **not supplied**, not in the starter pack |
| technical drawings / section drawings | **not supplied** |
| standalone prop images | **not supplied** |

None of these are "Gemini technical drawings" by default; the starter pack
contains the 20 rendered reference images only. Missing items are listed as
external dependencies in `asset-register.csv`.

## Scope of this round

- in: E10-B0 envelope, Room 1 (living room), its tests, documentation, preview
- out: Room 2, exterior, courtyard, assembly, any other house, any
  `her-little-festival` integration
