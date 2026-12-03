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
| E1 dining four-pane double casement | east | z +1.95 | 1.85 × 1.85 | 0.85 | flat |

## A2–A7 cross-check (2026-12-03)

The user reports that A2–A7 are six 1:1 square images, with no people, text or
watermarks, and in the A1-locked style. Their image binaries are not present in
this workspace. This audit uses only the user-verified descriptions supplied in
chat; it is not a direct pixel review, and no dimensions or positions have been
inferred beyond those descriptions.

| View | Compare with E10-B0 / Room 1 | Decision |
| --- | --- | --- |
| A2 · south/front | S1 arched door, S2 left double four-pane, S3 right single four-pane and S4 upper four-pane match the described front. Courtyard props remain owned by the later courtyard asset. | No opening or level changes. The main ridge datum remains `y=7.40`; A2 supplies no competing numeric height. |
| A3 · north/rear | B0 has N1, the I03 kitchen window. A3's two symmetric ground-floor windows and centred loft window are explicitly identified as Gemini inference, not A1 facts. The chimney appearing at image-right in the rear view is consistent with the west-side chimney when viewed from behind. | Openings recorded as SUP-06; no extra north holes cut in v001. No world-space chimney change. |
| A4 · west/chimney side | The west wall is currently solid; A4 describes a ground-floor double four-pane window, flower box and sconce. Its opening position and dimensions are not supplied. The visible porch side, stone piers, timber posts and entry step belong to the exterior asset. | Window recorded as SUP-07. No guessed cutout; this is an outstanding dimensional input for a later envelope/exterior revision. A4's chimney remains on the west side, matching the fireplace wall; porch geometry is left to the exterior asset. |
| A5 · east/opposite side | B0's E1 is the existing dining-side opening. A5 specifies four panes, so its pane count was reduced from eight to four while retaining the two-leaf casement from I03 (A5 does not state sash count). A5 also describes an east-side loft window, but gives no opening dimensions or cross-gable coordinates. | E1's four-pane correction is applied. The loft opening is recorded as SUP-08 and is not guessed into the wall. No side porch is added. |
| A2–A6 · roof/snow | B0 has a primary ridge at `y=7.40`, eaves at `y=4.90`, and the existing asymmetric west/east roof slopes. A2/A3/A6 descriptions do not give different numeric heights or pitches. They require a cross-gable, valley lines, rounded snow/ice junctions, chimney penetration and the porch-roof projection at the south edge; Room 1 does not own the exterior roof or snow. | Keep the primary datum and slopes. Record the un-dimensioned junction for the exterior asset as SUP-09; no snow/roof geometry is added to Room 1. |
| A7 · section | The fireplace zone is west; Room 1's masonry breast continues from the living-room base up to the `y=7.40` ridge datum. The future exterior chimney must align vertically with this west-side fireplace. The stair footprint is `x=3.34…4.12`, the eastmost ground-floor strip; its run is `z=-0.62…-2.86`, leading into the deck opening. | Alignment is recorded as SUP-10. Room 2 furniture uses the separate I01 proportion supplement below; no loft opening or shell dimensions were inferred. |

The only data-supported geometry change from this audit is E1's total pane count.
A4's west opening and the A3/A5 upper openings need actual dimensions before
cutting additional holes; the cross-gable/valley needs an exterior roof layout.
Those remain visible follow-up inputs rather than silently invented geometry.

### Room 1 v001 correction record

- The south-wall panel generator now splits at the exact horizontal edges of
  each opening. Previously, any 0.5 m panel that merely overlapped an opening
  was removed in full, leaving narrow dark gaps beside S1; the split is now
  exact and is covered by the Room 1 regression test.
- The S1 jamb lining is centred on the wall centre from `openingSpan()` and
  spans the full 0.28 m reveal. The walnut casing now laps the room-facing wall
  plane (`z=3.02`) and projects into the room, rather than sitting outside.
- The final south preview is
  `e10/results/e10-pink-teddy-house-room-01-living-room-v001-south.png`.
- E1's four-pane update is tracked in the envelope and asset register. The
  previous/current GLB hashes are recorded in ADR-002 and the register.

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

## Room 2 v001 · SUP-11 visual furniture supplement

The user supplied `e10/reference/I01_双层阁楼卧室剖面_粉色玩偶.webp` and
explicitly authorized visually inferred furniture proportions because no metric
prop schedule exists. Every Room 2 prop size and placement below is therefore a
**supplementary design estimate**, not measured E10-B0 geometry. The user also
confirmed that the carved bed, pink teddy, left reading nook, bookcases and desk
all belong on the loft; the lower-floor bed shown in I01 is not used as the Room
2 placement.

The shell remains anchored only to E10-B0: deck soffit `y=2.62`, loft floor /
deck top `y=2.86`, eaves `y=4.90`, ridge `x=-0.10, y=7.40`, loft bounds
`x=-4.12…4.12, z=-3.02…0.55`, and the existing east stair strip
`x=3.34…4.12`. No Room 2 wall, floor, deck, stair or new opening is generated.
The west-side reading seat is a built-in bay-like bench; no unlisted glazing or
wall aperture is represented.

| SUP-11 element | Visually inferred size / placement (metres) | Notes |
| --- | --- | --- |
| Carved bed | footprint `1.92 × 2.15`, headboard about `1.48` high; centre `x=0.15, z=-1.62` | headboard north, low footboard south |
| Pink teddy | seated about `0.91` high; seat anchor `x=0.68, z=-0.84` | placed on the loft bed; independent `PinkTeddy` node |
| West reading nook | footprint `1.08 × 1.56`, about `1.08` high; centre `x=-3.58, z=-0.74` | west/left built-in seat, cushions and reading light |
| Bookcases (2) | each `0.96 W × 0.34 D × 1.86 H`; centres `(-2.30,-2.82)` and `(1.78,-2.82)` | open timber shelving at north end |
| Writing desk | top `0.82 × 1.30`, about `0.85` high; centre `(2.62,-1.25)` | chair centre `(1.72,-1.25)`, estimated footprint `0.54 × 0.52`, height about `1.05` |
| Patchwork rug | `3.55 × 2.62`; centre `(0.15,-1.45)` | dressing only; no floor geometry |
| Travel chests | west `0.76 × 0.48 × 0.46`; east scaled to about `0.62 × 0.39 × 0.38` | supplementary storage props |
| Roof lining finish | set back `0.10` from `B.roofY(x)`, board thickness `0.06`; rafters about `0.13` wide at `0.92` spacing | the roof profile and extents remain exactly the B0 planes |

Small joinery, upholstery, bedding, books and lamp dimensions are proportioned
from the same I01 visual supplement. The machine-readable copy is embedded in
Room 2's `Metadata.supplementaryDesign`; the asset register also identifies
SUP-11 as inferred rather than measured. **Ruling:** these furniture dimensions
are accepted only as supplemental design estimates. They do not override the
validated E10-B0 envelope, must not be represented as measured/verified source
image dimensions, and do not change openings, wall lines, floor levels, stair
or outer roof. If exterior review or later assembly reveals a collision or
proportion mismatch, modify the furniture—not the envelope.

The exterior source freeze and full opening-to-room alignment schedule are
recorded in [`exterior-reference-audit.md`](exterior-reference-audit.md). In
particular, Room 2 v001's `BayWindowReadingCorner` is a west-side seat without
an aperture; neither the Room 2 GLB nor E10-B0 contains the exterior bay window
mentioned in the exterior brief. Do not infer or cut one without a separately
approved opening schedule.

## Supplementary design

Supplementary elements and geometry not fully dimensioned by the available
inputs are recorded so they remain reviewable decisions, not silent inferences:

| id | Addition | Why |
| --- | --- | --- |
| SUP-01 | cabin stair on the east wall + its deck opening | I03 shows the loft rail but no stair; the two rooms still need a connection |
| SUP-02 | front bay / porch projection | A1 shows an arched porch; B0 keeps the interior wall plane flat at z = 3.02 and leaves the projection to the exterior asset |
| SUP-03 | dining casement 1.85 × 1.85 | I03 shows a large double casement at the table; A1 only shows a small side window |
| SUP-04 | double-height bay over the front 2.47 m | I03 shows the loft rail looking down into the living volume |
| SUP-05 | this ownership table | separate room GLBs cannot share one mesh without an owner rule |
| SUP-12 | proposed exterior-only porch/finish/snow fit for v001 | local supplemental dimensions in `e10/exterior/exterior.mjs`; based on the B0 shell and qualitative references, not measured from perspective views; no wall/aperture changes; independent review pending |

## Building bounds

Walls to their outer faces: `x ±4.40`, `z ±3.30`; floor to the main snow-capped
ridge `y 0…7.72`. The exterior v001 supplements this shell with a front porch
and west-fireplace chimney; its measured extents are recorded in the handoff.
Courtyard and fence geometry remain separate later assets.
