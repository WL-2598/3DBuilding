# ADR-003 · Semantic node hierarchy

- **Status:** accepted (binding for E10)
- **Date:** 2026-12-03

## Context

E01 flattens its model into 453 sibling nodes — impossible to select, hide or
reuse. E02 sits at the other extreme: walls, roof and snow are batched into a few
opaque assemblies, so a wall cannot be hidden for a cutaway and snow cannot be
turned off.

## Decision

Every E10 asset uses a semantic hierarchy:

```
E10_PinkTeddyHouse
└── Room_01_LivingRoom
    ├── Architecture        Floor, Walls, Ceiling, Beams, StructuralColumns
    ├── Fireplace           Masonry, Hearth, Mantel, Firebox, FireElements
    ├── Openings            Door, Windows, WindowFrames
    ├── Furniture           Bookcase, Armchair, KitchenRun, KitchenIsland,
    │                       DiningTable, DiningChairs, LoftGuard, Stair, PinkTeddy
    ├── Decorations         Rug, Stockings, MantelDressing, Ottoman
    ├── Lighting            FireplaceGlow, InteriorLights
    └── Metadata
```

Rules:

1. Groups are semantic, not cosmetic. A group that no cutaway or viewer control
   needs may be flattened into its parent material batch.
2. The pink teddy is always an independent object.
3. Furniture never lives under `Architecture`.
4. No invented furniture that contradicts the reference image.

## Consequences

- A viewer can hide `Walls` for a cutaway, toggle `Lighting` and pick the teddy.
- Room 2 reuses the same spine (`Room_02_LoftBedroom`) with `Architecture/RoofLining/RoofRafters`, `Furniture/Bed`, `Furniture/BayWindowReadingCorner`, `Furniture/Bookcases`, `Furniture/WritingDesk`, `Decorations/PinkTeddy`, `Lighting` and `Metadata`. Room 2 does not include Room 1's floor, walls, deck, openings or stair.

## Compliance evidence

`tests/e10/room-01-structure.mjs` checks the full path of `Fireplace`, its five
parts, `PinkTeddy`, `Rug` and `Floor`, and also fails if any furniture node is
found under `Architecture`.
