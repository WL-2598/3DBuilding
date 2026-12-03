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
| walls, roof, snow, chimney, door, windows, furniture, teddy, snowman, lantern, fence, path as separate nodes | met across Room 1, Room 2 and exterior for the geometry each owns; courtyard-only snowman, yard lanterns, fence and path remain unbuilt |
| cutaway / hide walls, several interactive objects | walls grouped for hiding; 8 hinge clips (front door + 7 window leaves) |
| Blender `.blend` source + GLB | **GLB only** — Blender is not available in this environment; recorded as a deviation (ADR-001) |
| kebab-case versioned naming | followed (ADR-002) |
| vertex/triangle/material/texture report | `asset-register.csv` + each asset test's summary line |
| build and test evidence | `production-pipeline.md`, test output in ADR-006 |
| all 11 houses | **not** in scope for this round |

## Reference inputs — actual availability

| Input | Status |
| --- | --- |
| 20 original reference images (3 overview, 11 exteriors, 6 interiors) | E10 currently has local `E10_A1`, `I03`, `I01` and the newly uploaded supplemental exterior WEBP; see `exterior-reference-audit.md` for per-file bytes, visual notes and hashes |
| `I01` loft bedroom | supplied at `e10/reference/I01_双层阁楼卧室剖面_粉色玩偶.webp`; used as Room 2 style/proportion reference only, not as a measured opening schedule |
| Supplemental exterior WEBP | supplied 2026-12-03 at `e10/reference/E10_粉色小熊庭院木屋_首批样板建筑.webp`; appearance/layout reference only, no perspective-derived dimensions or added courtyard elements |
| Gemini A2–A7 multi-view sheets | image files are not in the workspace; user supplied verified textual summaries on 2026-12-03, so the A2–A7 audit is text-only (no direct pixel inspection); A2–A5 availability/constraints are frozen in `exterior-reference-audit.md` |
| technical drawings / section drawings | **not supplied** |
| standalone prop images | **not supplied** |

None of these are "Gemini technical drawings" by default; the starter pack
contains the 20 rendered reference images only. A2–A7 are documented here only
from the user-verified descriptions; A3's rear openings are explicitly marked as
Gemini-inferred supplementary design, not A1 facts. A4's west opening, A5's east
loft opening, and the cross-gable/valley junction lack metric dimensions, so no
unverified cutouts or roof geometry were fabricated. Missing items and these
follow-up inputs are recorded in `asset-register.csv` and `architecture.md`.

For Room 2, the user's placement instruction takes precedence over the lower-
floor bed shown in I01's cutaway: the carved bed, pink teddy, left reading nook,
bookcases and desk are all built on the loft. Their dimensions/positions are
visual-proportion estimates logged as supplementary design `SUP-11`, separate
from the measured E10-B0 envelope. The user's final SUP-11 ruling is that these
are supplemental estimates only, not validated source-image measurements; if a
collision or proportion mismatch appears during exterior review or assembly,
modify the furniture, never the envelope. The loft shell/opening schedule stays
unchanged. In particular, Room 2 v001 contains no bay-window opening: the
west-side reading seat is not authority to add glazing, and the discrepancy is
recorded for independent review in `exterior-reference-audit.md`.

## Scope of this round

- in: freeze E10-B0/Room 1/Room 2 references; build the exterior package and
  aligned exterior door/window details; add exterior structure tests, previews,
  source audit, handoff evidence and asset-register updates
- out: courtyard, E10 assembly, other houses, `her-little-festival`
  integration, merge, deployment, release push or tag; a branch push and PR are
  explicitly authorized for independent review only
