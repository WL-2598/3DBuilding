# ADR-007 · Authoritative documentation set

- **Status:** accepted (binding for E10)
- **Date:** 2026-12-03

## Context

The audit found no `docs/`, no asset register and no ADR anywhere in the repo.
The programme is about to accumulate eleven houses; undocumented assets become
unreviewable.

## Decision

Create `docs/design/winter-town/` containing:

| File | Purpose |
| --- | --- |
| `README.md` | entry point, status board, how to build and test |
| `architecture.md` | the spatial envelope E10-B0 and its ownership rules |
| `asset-register.csv` | one row per asset, verified metadata only |
| `task-book.md` | what the brief asks for and what is actually available |
| `visual-style-guide.md` | shared look: palette, light, materials, props |
| `production-pipeline.md` | commands, toolchain, reproducibility, environment limits |
| `performance-budget.md` | node/triangle/texture/size budgets |
| `handoff.md` | branch/publish status and correction handoff |
| `adr/ADR-001…008` | the decisions above |

Register columns are fixed:
`asset_id, house_id, asset_name, asset_type, source_file, output_file, version,
generator, triangle_count, node_count, material_count, texture_dependencies,
file_size_bytes, test_status, visual_review_status, production_status`.

Rules:

1. Only **verified** metadata is written (measured from the files, not recalled).
2. Missing material (A2–A7 image binaries, technical drawings, section drawings,
   prop sheets, `A1` before it was supplied) is recorded as an external
   dependency with its actual availability. User-verified A2–A7 text summaries
   are recorded as summaries, never as files in the repo.
3. E01 and E02 are registered too, with the same honesty about what is missing.

## Consequences

- The register is the single place where a reviewer can see storage status,
  test status and what is blocked on an external dependency.

## Compliance evidence

`docs/design/winter-town/` exists with the eight files above plus eight ADRs;
`asset-register.csv` carries 14 assets/references under the 16-column header,
including measured Room 2 GLB metadata and its SUP-11 inference note. A CSV parse
verified every row has exactly 16 fields.
