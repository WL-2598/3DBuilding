# E10 exterior reference freeze and opening alignment

Freeze date: 2026-12-03 · E10-B0: `v001` · Room 1 / Room 2 sources frozen at the approved v001 artifacts.

This audit records the files actually available before exterior construction. Perspective images are appearance references only; the envelope and the already-built room GLBs control architectural coordinates and apertures. No new wall opening or room-envelope change is approved by this audit.

## Coordinate authority

| Datum | Frozen value | Authority |
| --- | --- | --- |
| Frame | `+Y` up, `+X` east, `+Z` south / courtyard; origin at ground-floor finished-floor centre | `e10/spec/envelope.mjs` |
| Units | metres | `E10_B0.units` |
| Interior wall limits | `x = −4.12…+4.12`, `z = −3.02…+3.02`; wall thickness `0.28` | `E10_B0.interior`, `wallThickness` |
| Outer wall faces | `x = ±4.40`, `z = ±3.30` | `E10_B0.exterior` |
| Levels | floor `0.00`; deck soffit/top `2.62/2.86`; eave `4.90`; ridge `x=−0.10, y=7.40`; loft edge `z=0.55` | `E10_B0.levels` |
| Main roof | west/east slopes `0.6219/0.5924`, running along Z; nominal covering thickness `0.20` | `E10_B0.roof` |

Room 1 v001 GLB was parsed, not inferred from a perspective: root `E10_PinkTeddyHouse`, room `Room_01_LivingRoom`; the walls and the door/window nodes live under `Architecture/Walls` and `Openings`. Its measured bounds are `x −4.43…+4.43`, `y −0.10…7.40`, `z −3.33…+3.33` (including owned trim/plinth details). The fireplace masonry occupies `x −4.12…−3.56`, `z 0.58…2.96`, and reaches `y=7.40`; the exterior chimney must continue this west-side alignment above the roof, not move the fireplace.

Room 2 v001 GLB was parsed: it contains the loft-only roof lining and furniture, including `Furniture/BayWindowReadingCorner`, but no wall, opening, window frame, window leaf, glazing or exterior shell. The reading-seat geometry is on the west side (approximately `x −4.12…−3.04`, `z −1.52…+0.04`); its authoring note explicitly says no wall aperture or glazing is represented. Room 1 owns the west wall, which is solid in the approved E10-B0 opening schedule. The requested “Room 2 bay-window reading area” therefore has **no approved exterior-window geometry to align to in either v001 GLB or E10-B0**. This discrepancy is not resolved by this exterior asset: do not cut a west/east/loft opening based on the reading-seat name, I01 perspective, or an unmeasured Gemini view. The mismatch is listed as a review item in the handoff.

## Sources visually inspected and hashed

| Source file | Bytes / image size | SHA-256 | Direct visual observations / permitted use |
| --- | ---: | --- | --- |
| `e10/reference/E10_粉色小熊庭院木屋_首批样板建筑.webp` | 312,582 bytes · 1376×768 WEBP | `16102b74c6ce168266fc81f29da7758624929b9c5d5ad62dd6fc61585eb63ce5` | Newly uploaded, nearly frontal winter-night view of a timber-and-stone cottage. It visibly has a steep snow-covered primary roof, a smaller projecting porch canopy with timber supports, stone piers, a tall masonry chimney, warm front glazing, an arched central entry, icicles, and a yard with trees, fence, lanterns, path and characters. Style/layout reference only; do not copy the yard into the exterior asset or derive building dimensions/openings from this perspective. |
| `e10/reference/E10_A1-approved-main-visual.png` | 1,353,755 bytes · 1376×768 PNG | `b8398a2fbec94d1d8c544c47be5e44e131839314a211196481667f2df5611efc` | Approved front-facing winter-cottage reference: steep snow roof and front gable, exposed dark timber framing, stone lower façade and porch piers, central arched door, front windows and upper gable window, chimney and warm interior light. Style and broad composition reference; the E10-B0 schedule remains the numeric authority. |
| `e10/reference/I03_粉色小熊壁炉客厅.webp` | 299,154 bytes · 1376×768 WEBP | `70fcad7499389c93d08ef0f603acfd14443b2f2005efeba54501f5c054d49c2e` | Interior view from just inside the south/front entry toward the north: fireplace at west/left, kitchen at north, dining glazing at east/right. Used to cross-check Room 1 ownership and opening identity; not projected as an exterior texture. |
| `e10/reference/I01_双层阁楼卧室剖面_粉色玩偶.webp` | 297,762 bytes · 1376×768 WEBP | `86f99907a3a6134c46064e075d623a5907cb621004110654d8d739d669a672ea` | Cutaway through a timber-lined loft and lower room, with furniture, teddy figures and windows visible in the reference composition. It supports SUP-11 proportions/style only; it does not supply validated metric opening dimensions or override E10-B0. |

The A1, I01 and I03 byte counts and digests were recomputed from the local files. The newly attached WEBP is copied unchanged into `e10/reference/` and its digest matches the upload.

## Gemini A2–A5 availability

The image binaries for A2–A5 are not present in the workspace, so there is no local filename, byte count, pixel size or SHA-256 to report and no direct pixel inspection is claimed. The following are only the user-verified textual descriptions already recorded in `architecture.md`:

| View | User-verified text summary used | Exterior decision |
| --- | --- | --- |
| A2 · south/front | S1 arched entry, S2 left double four-pane, S3 right single four-pane and S4 upper four-pane; courtyard props belong to the later courtyard asset | Keep the six E10-B0 apertures and levels; no additional opening. |
| A3 · north/rear | Two symmetric ground-floor windows and a centred loft window are explicitly Gemini inference; chimney appears image-right from the rear | Do not cut the three unlisted rear windows; keep only N1 on the north wall. Align the chimney to the west fireplace. |
| A4 · west/chimney side | A ground-floor double four-pane window, flower box and sconce are described, but no position or opening dimensions are supplied | SUP-07 remains unmeasured; keep the west wall solid. A sconce/trim cannot imply a wall cut. |
| A5 · east/opposite side | E1 has four panes; an east-side loft window is described without dimensions or cross-gable coordinates | Keep E1 at its B0 schedule. SUP-08 remains unmeasured; do not add the loft aperture. |

A6/A7 are likewise text-only in the workspace. Their recorded qualitative constraints (cross-gable/valley junction, roof snow/ice transitions and chimney penetration; fireplace/chimney and stair alignment) may guide exterior finish geometry, but they supply no additional opening coordinates. No image hash is attributed to any missing A2–A7 binary.

## Opening alignment schedule

`Exterior face` below means the outer surface of the Room 1-owned wall (`z=+3.30` south, `z=−3.30` north, `x=+4.40` east, `x=−4.40` west). The surface normal faces outward. Intervals are the nominal clear aperture from `E10_B0.openings`; perimeter casing, stone surrounds and projecting exterior joinery do not enlarge the wall cut. Room 1 owns the actual wall cut and interior opening; the exterior asset may supply its outward-facing door/window finish only.

| ID / indoor counterpart | Wall / exterior position & normal | E10-B0 clear aperture (world coordinates, metres) | Room 1 / Room 2 v001 verification | Exterior rule |
| --- | --- | --- | --- | --- |
| S1 front door · `Openings/Door/FrontDoorLeaf_S1` | South, plane `z=+3.30`, normal `+Z` | `x −0.65…+0.45`; sill `y=0`; nominal height `2.15`, arched crown rise `0.30` (crown `y=2.45`) | Room 1 has the named leaf and south-wall cut; tested corrected opening edges | Exterior leaf, jambs and arch remain centred at `x=−0.10`; do not shift or widen the opening. |
| S2 left double window · `Openings/WindowFrame_S2` | South, `z=+3.30`, normal `+Z` | `x −3.40…−1.70`; `y=0.90…2.20` | Room 1 has S2 frame, two leaves, four panes | Four exterior lights/panes in the same aperture; no extra bay or side lite. |
| S3 right single window · `Openings/WindowFrame_S3` | South, `z=+3.30`, normal `+Z` | `x +1.575…+2.525`; `y=1.00…2.25` | Room 1 has S3 frame, one leaf, four panes | Four exterior panes inside the same aperture. |
| S4 upper gable window · `Openings/WindowFrame_S4` | South, `z=+3.30`, normal `+Z` | `x −0.725…+0.525`; `y=4.35…5.65` | Room 1 has S4 frame and four panes; above double-height bay | Four exterior panes; keep clear of the B0 gable/roof line. |
| N1 kitchen window · `Openings/WindowFrame_N1` | North, `z=−3.30`, normal `−Z` | `x −0.20…+0.90`; `y=1.28…2.23` | Room 1 has N1 frame and four panes | Exterior window only at this B0 north opening; do not add A3's three inferred windows. |
| E1 dining casement · `Openings/WindowFrame_E1` | East, `x=+4.40`, normal `+X` | `z +1.025…+2.875`; `y=0.85…2.70` | Room 1 has two leaves and four panes, as corrected for A5 | Keep four total panes and the two-leaf identity; no east loft window without a new approved schedule. |
| Room 2 `BayWindowReadingCorner` | West interior side seat; no exterior aperture plane is defined in B0 | **No opening in E10-B0.** Room 2 furniture is at `x −4.12…−3.04`, `z −1.52…+0.04`; west wall has no scheduled opening | Room 2 includes the seat only; Room 1's west wall is solid. No window frame/leaf/glass in either approved GLB. | Do not invent or add a bay/window. This is an unresolved scope/visual mismatch, not a passed alignment. |

`E10_B0.openings` contains exactly S1–S4, N1 and E1. A4's west window (SUP-07), A5's east loft window (SUP-08), A3's north windows (SUP-06) and the Room 2 reading-seat/bay expectation are explicitly not part of that list. Any change to those apertures requires a separately approved envelope/room revision; the exterior asset must not silently change Room 1 v001 or Room 2 v001.

## Exterior v001 build record · 2026-12-03 · pre-review

The exterior source is `e10/exterior/exterior.mjs` with material registration in
`e10/exterior/materials.mjs`; the direct reproducible command is
`node e10/exterior/exterior.mjs`. The generated
`e10/assets/e10-pink-teddy-house-exterior-v001.glb` measures 4,173,056 bytes,
SHA-256 `36a5c0a2275b990ffdf7a34b5929aeb0cc9be354252dae01c0c3e641efdf1c3f`.
It contains 86 nodes, 58 meshes, 103,812 vertices, 39,158 triangles, 11
materials, four embedded 1024×1024 JPEG maps (276,721 bytes) and no animation
clips. The measured bounds are `x −4.50…+4.54`, `y −0.000…8.4325`,
`z −3.48…+5.36` metres. Shared validation, semantic ownership checks, all six
opening alignments, roof/chimney/porch geometry, and deterministic rebuild
passed in `tests/e10/exterior-structure.mjs` (11/11).

The primary roof follows the B0 pitch and its full exterior bounds. Roof mesh
underside/top offsets are `0.02/0.22` m from `E10_B0.roofY(x)`; its snow crest
reaches but does not exceed `y=7.72`. The shaft aligns to the measured west
fireplace bounds (`x −4.08…−3.60`, `z +1.47…+2.07`) and is a roof-only
penetration. The front porch begins at the south outer wall face `z=3.30` and
projects to `z=4.75`; these and the finish/eave choices are local supplemental
design dimensions, not measurements derived from A1 or the supplemental WEBP.
They are identified as proposed `SUP-12` and remain subject to independent
review; A2–A7 supply no additional metric authority.

`e10/exterior/texture-manifest.json` records the four unchanged embedded JPEG
sources, their hashes, material uses and total byte count. The five preview
files are all 1280×900 and rendered by the SwiftShader review rig with Room 1
and Room 2 as render-only context; no room shell or loft furniture is packed
into the exterior GLB. Previews are visual inspection evidence, not final
acceptance. The exterior GLB remains separate from any E10 assembly.

A1's qualitative reference includes a stone lower façade. The preview therefore
shows Room 1's existing cream outer wall skin; no stone wall veneer was added
because Room 1 owns both wall skins. Exterior stone is confined to the chimney,
door surround and porch piers. Any wider stone finish needs an approved,
non-duplicating wall-material decision; it was left for independent review.

### Refreshed preview record · 2026-12-03

All five previews were regenerated after the window inset changed to 0.22 m.
They are 1280×900 renders from the current exterior GLB, with the approved
Room 1/2 GLBs used only as context. The following hashes identify the current
PNG files:

| View | Bytes | SHA-256 |
| --- | ---: | --- |
| `exterior-overview` | 375,928 | `1e0d366048ef97338f60e8c8c3032a962cd8b6061ed12ba3fcb0fe4f1ecb1786` |
| `exterior-front` | 451,134 | `523093b13d45476a02a4e7af4a6266569c62479f534746630a0d2bd60f3f59a4` |
| `exterior-rear` | 226,741 | `acb88f148dd77c5caea008d51e07a8ce9a82679e9f3b7fc272dd8b581650ffab` |
| `exterior-side` | 199,271 | `5437a9075a5644a88dcd6cdf2ab95038de8e70381a7cef4a0e68f1136fa3a082` |
| `exterior-roof-attic` | 434,959 | `aa1febbab0913e22adc8f4e82e763b4300e8bfd241a1d272256470c95b10c044` |

Visual inspection found no distinct free-floating glow object in these views,
but the entry shows a strong amber hotspot. The exterior overview/front
preview rigs include a render-only point light near the entry, while the GLB
has emissive lantern glass; the previous detached-glow report has therefore
not been source-isolated or formally resolved. Keep it open for independent
review rather than treating the renders as proof of absence.

The rear preview also exposes a missing north gable infill above the `y=4.90`
eave: approved Room 1 v001 supplies the north wall only up to the eave, while
the exterior asset adds gable timber but no wall panel. The rear gable is open
and the roof framing/interior are visible. This is not a window cutout, and no
unmeasured A3 window was added. Because Room 1 owns the walls and the exterior
must not duplicate its shell, do not close this with exterior geometry without
an explicit ownership/model revision. Treat it as an open independent-review
finding, not an approved rear elevation.

A1's qualitative reference includes a stone lower façade. The preview therefore
shows Room 1's existing cream outer wall skin; no stone wall veneer was added
because Room 1 owns both wall skins. Exterior stone is confined to the chimney,
door surround and porch piers. Any wider stone finish needs an approved,
non-duplicating wall-material decision; it was left for independent review.

Remaining review inputs are unchanged: the Room 2 bay/window mismatch, A3/A4/A5
unmeasured openings, and the cross-gable/valley junction (SUP-09). No additional
wall openings were fabricated to satisfy them. The exterior v001 is submitted
in the active branch PR for independent review; it remains unaccepted and
unreleased.
