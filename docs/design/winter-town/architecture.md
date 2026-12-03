# E10 · Pink Teddy House — spatial envelope (E10-B0 v001)

One coordinate system for every E10 asset. Rooms, exterior, courtyard and the
final assembly all read their numbers from
`e10/spec/envelope.mjs`; no asset re-derives a level or a wall line.

## Frame

| | |
| --- | --- |
| up | `+Y` |
| east | `+X` |
| south (towards the courtyard) | `+Z` |
| origin | centre of the ground-floor finished floor, `y = 0` there |
| units | metres |

## Composition, read off the references

`E10_A1` and `I03` agree on the sequence, which is why the envelope can be fixed
before either room is finished:

- **west wall** — the floor-to-ceiling stone fireplace
- **north wall** — the kitchen run, window over the sink
- **east wall** — the dining casement, the staircase up to the loft
- **south wall** — front door (arched), left double window, right single window,
  upper gable window above the double-height bay

So I03's camera stands just inside the front door looking north.

## Levels

| Datum | y | Note |
| --- | --- | --- |
| ground finished floor | 0.00 | both rooms measure from here |
| loft deck soffit | 2.62 | kitchen ceiling |
| loft deck top | 2.86 | loft finished floor; 2.04 headroom at the eave, 4.54 at the ridge |
| interior eave | 4.90 | wall head at x = ±4.12 |
| ridge underside | 7.40 | ridge at x = −0.10, running along Z |
| loft edge | z = 0.55 | north of it is decked, south of it is open to the roof |

Roof slopes: west `0.6219`, east `0.5924` rise per metre of run. `roofY(x)` in the
spec returns the underside height anywhere.

## Openings

| id | wall | centre | size | sill | head |
| --- | --- | --- | --- | --- | --- |
| S1 front door | south | x −0.10 | 1.10 × 2.15 | 0 | arched, +0.30 rise |
| S2 left double 4-pane | south | x −2.55 | 1.70 × 1.30 | 0.90 | flat |
| S3 right single 4-pane | south | x +2.05 | 0.95 × 1.25 | 1.00 | flat |
| S4 upper gable 4-pane | south | x −0.10 | 1.25 × 1.30 | 4.35 | flat |
| N1 kitchen 4-pane | north | x +0.35 | 1.10 × 0.95 | 1.28 | flat |
| E1 dining double casement | east | z +1.95 | 1.85 × 1.85 | 0.85 | flat |

## Ownership — the anti-duplication contract

Rooms 1 and 2 ship as separate GLBs and the final house is an assembly of them.
Double floors, two wall skins and two ceilings are prevented by giving every
shared element exactly one owner:

| Element | Owner |
| --- | --- |
| floor, all four walls (both skins), loft deck + soffit + top boards | room-01 |
| loft guard balustrade at z = 0.55 | room-01 |
| beams, structural columns | room-01 |
| stair and its deck opening (SUP-01) | room-01 |
| loft furniture and decoration | room-02 |
| loft ceiling / roof lining | room-02 |
| roof covering, snow, chimney above eaves, porch, gable trim, outside faces of doors/windows | exterior |
| ground, path, fence, lanterns, bench, tree, snowman | courtyard |
| assembly | nothing but instancing in this frame |

`E10_B0.ownership` is the machine-readable copy; Room 1's `Metadata` node embeds
its own list, and the test fails if `Floor`, `Walls`, `Ceiling`, `Beams` or
`StructuralColumns` appears more than once inside the room.

## Supplementary design

Connections the references do not show, recorded so they are reviewable as
decisions rather than accidents:

| id | Addition | Why |
| --- | --- | --- |
| SUP-01 | cabin stair on the east wall + its deck opening | I03 shows the loft rail but no stair; the two rooms still need a connection |
| SUP-02 | front bay / porch projection | A1 shows an arched porch; B0 keeps the interior wall plane flat at z = 3.02 and leaves the projection to the exterior asset |
| SUP-03 | dining casement 1.85 × 1.85 | I03 shows a large double casement at the table; A1 only shows a small side window |
| SUP-04 | double-height bay over the front 2.47 m | I03 shows the loft rail looking down into the living volume |
| SUP-05 | this ownership table | separate room GLBs cannot share one mesh without an owner rule |

## Building bounds

Walls to their outer faces: `x ±4.40`, `z ±3.30`; floor to snow-capped ridge
`y 0…7.72`. The porch, chimney cap, courtyard and fence extend beyond and belong
to later assets.
