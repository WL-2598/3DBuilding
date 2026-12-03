# E10 handoff · room checkpoints, exterior pre-review and release freeze

Date: 2026-12-03 · Session branch: `arena/5fe16058-3dbuilding`

## Repository facts and publication deviation

- `main` remains at `9c26fcb3f4d4ff8eb447153f5994e8e1de2a6556`.
- Before the correction checkpoint, both `HEAD` and the local remote-tracking
  ref `origin/arena/5fe16058-3dbuilding` were at
  `03592e6bdb23992826a37c009804db3584d8674d`.
- **Process deviation:** `03592e6` had previously been pushed to the session
  remote branch despite the then-active no-push instruction. It is not an
  approved release. Its Room 1 GLB was the pre-correction artifact
  (6,570,320 bytes; SHA-256
  `8d230ae642081b13a3cba7c22baddbb3683cad799a1d14d10dbffbeadfb4c795`).
- The corrected Room 1 GLB supersedes that artifact in the review branch:
  `e10/assets/e10-pink-teddy-house-room-01-living-room-v001.glb`,
  6,571,264 bytes; SHA-256
  `d67a76745f493c308f165bce94ddae583e184691de72e44efa939c04f91b3a32`.
- The correction checkpoint was created as commit
  `619957ad9cd9da88e3d7ffe9f559967ddc02debf` directly on top of `03592e6`.
  It was local-only at that checkpoint; it is now part of the branch submitted
  for independent review. This handoff records checkpoint history separately
  from review/release status.
- The earlier no-push freeze applied to the Room 1/Room 2 checkpoints. On
  2026-12-03, the user explicitly requested a normal push of this active branch
  and a pull request for independent review. This review-only authorization
  does not permit force-push, history rewrite, direct main updates, merge,
  release, deployment, assembly or courtyard work.

## Verification at the Room 1 checkpoint

- Room 1 structural test: 9/9.
- E01 regression: passed.
- E02 rebuild: byte-identical to `e02/Northwatch.glb`.
- Asset register: all 14 data rows have the required 16 columns.
- At that checkpoint, the local remote-tracking ref was `03592e6`; no remote
  write had yet been made for the corrected artifact.

At the Room 1 checkpoint, the remote branch still pointed at the superseded
pre-correction GLB. That checkpoint fact is historical: the current branch is
now being submitted for independent review. The correction is tested but is not
a release sign-off.

## Room 2 local handoff · 2026-12-03

- Built `e10/assets/e10-pink-teddy-house-room-02-loft-bedroom-v001.glb`
  (933,480 bytes; SHA-256
  `c301dcad20e50f6392bde3295035389f63dc917911a3db55a34a9bcef43ca9da`).
- Room 2 structure test: 7/7; deterministic rebuild confirmed.
- Room 1 regression: 9/9. E01 regression: passed. E02 rebuild: byte-identical.
- Preview files are `e10/results/e10-pink-teddy-house-room-02-loft-bedroom-v001-loft-overview.png`
  and `e10/results/e10-pink-teddy-house-room-02-loft-reading.png`. The temporary
  render context (deck plane and north gable) is not included in the GLB; Room 1
  retains shell ownership.
- Furniture dimensions/positions are I01 visual-proportion estimates recorded
  as SUP-11, distinct from measured E10-B0 levels and openings. No new opening,
  floor, wall, deck or stair was added.
- Room 2 v001 was checkpointed in commit
  `b489a633cea2daeb2f9e0b6284d0ebd33658f040`; at that time no push or PR had
  been made and the origin tracking ref remained at `03592e6`. This historical
  publication state is superseded by the user's current request for a review
  PR. `main` remains at `9c26fcb` pending review; the branch will not be merged
  without separate authorization.
- At the Room 2 checkpoint, exterior/courtyard/assembly had not started; the exterior state below supersedes that checkpoint. Courtyard and assembly remain out of scope.

## Exterior handoff · 2026-12-03 · 14-point independent-review package

This is a **pre-review handoff, not final acceptance**. The user has requested
that the active branch `arena/5fe16058-3dbuilding` be pushed and opened as a
pull request for independent review. This does not authorize merge, release,
deployment, E10 assembly or courtyard work. The exterior must remain explicitly
pre-review until the open issues below are resolved and accepted.

1. **Authority and scope.** Exterior coordinates read `E10_B0 v001` and the
   approved Room 1/Room 2 v001 GLBs only. The exterior owns finish/detail/roof/
   porch/chimney geometry, not Room 1 walls, floor, deck or stair. Perspective
   references were not used to derive metric dimensions.
2. **Source freeze.** The local E10_A1, I03, I01 and supplemental exterior WEBP
   source bytes, image dimensions and SHA-256 digests are recorded in
   `exterior-reference-audit.md`. A2–A7 remain text-only; no pixel review or
   hashes are claimed for missing images.
3. **Reproducible authoring source.** `e10/exterior/exterior.mjs` plus
   `e10/exterior/materials.mjs` are the direct build source. Rebuild command:
   `node e10/exterior/exterior.mjs`. No shared generator module was changed.
4. **Output identity.** `e10/assets/e10-pink-teddy-house-exterior-v001.glb` is
   4,173,056 bytes, SHA-256
   `36a5c0a2275b990ffdf7a34b5929aeb0cc9be354252dae01c0c3e641efdf1c3f`.
5. **Measured GLB metrics.** Shared validator reports 86 nodes, 58 meshes,
   103,812 vertices, 39,158 triangles, 11 materials, four embedded images /
   276,721 texture bytes, no animation clips, and bounds `x −4.50…+4.54`,
   `y ≈0…8.4325`, `z −3.48…+5.36` metres. Asset remains below the 10 MB LFS
   threshold.
6. **Semantic organization and ownership.** The single root is
   `E10_PinkTeddyHouse/Exterior`; 31 required semantic nodes passed. The GLB
   contains no duplicate Room 1/Room 2 shell, wall, floor, ceiling or stair.
   Exterior must be inspected with Room 1 shell context; no assembly asset was
   created.
7. **Approved apertures.** S1–S4, N1 and E1 carry exact E10-B0 clear intervals,
   wall plane, sill/head and outward normal. Exterior glass and joinery align
   to the six Room 1 counterparts. No wall cut or opening dimension changed.
8. **Unresolved bay/opening requests.** Room 2 has the west-side
   `BayWindowReadingCorner` only; B0 and Room 1 contain no west aperture. The
   requested bay/window mismatch stays unresolved. SUP-06/A3 north windows,
   SUP-07/A4 west window, SUP-08/A5 loft window and SUP-09 cross-gable junction
   remain dimensionally unapproved; none was fabricated.
9. **Main roof.** East/west slope x intervals and z overhang match the B0
   envelope, the roof sits 0.02 m above the B0 underside and is 0.20 m thick
   (top offset 0.22 m). The roof-only chimney penetration is recorded in node
   extras; roof, shingle, rafter, snow and eave checks found no room-volume
   intrusion; overhanging trim/ice stays outside the B0 interior plan. Ridge
   snow does not exceed `y=7.72`.
10. **Chimney.** The shaft bounds are `x −4.08…−3.60`, `z +1.47…+2.07`, inside
    measured Room 1 fireplace masonry bounds. Its bottom follows the exterior
    roof skin; the penetration is SUP-09 roof-only, with no wall opening.
11. **Porch and total extents.** The front porch begins at the B0 south outer
    face `z=3.30` and projects south only; porch snow crest is `y=4.19`, below
    S4 sill `y=4.35`. Global bounds are nondegenerate and within the declared
    supplemental porch/chimney envelope.
12. **Texture manifest.** `e10/exterior/texture-manifest.json` maps the four
    1024×1024 JPEG images to their source hashes, embedded bytes and material
    bindings. The manifest test verified every byte/hash and the total 276,721
    embedded bytes. Six other materials are flat PBR and have no image maps.
13. **Automated verification.** Exterior structure/regression checks: 11/11,
    including deterministic byte-identical rebuild. Room 1: 9/9; Room 2: 7/7;
    E01 `node tests/structure.mjs`: passed. E02 was not rebuilt because no
    shared generator code changed (per task scope).
14. **Previews, deviations and stop point.** Five refreshed 1280×900 previews
    were rendered and reviewed: `exterior-overview`, `exterior-front`,
    `exterior-rear`, `exterior-side` and `exterior-roof-attic`; Room 1/2 GLBs
    are render-only context, not part of this asset. Preview-only `hideNodes`
    suppresses Room 1's interior `Lantern_1/2` props in these outside views.
    SwiftShader previews have no shadows/AO. The entry has a strong amber
    hotspot; no separate free-floating glow object is visible, but the earlier
    detached-glow report remains untraced and unresolved (the preview-only
    point light and emissive lantern glass are possible contributors). The rear
    preview also shows the north gable open above the eave: Room 1 v001 has no
    gable infill there, and the exterior did not duplicate the Room 1-owned
    wall. Do not close this without an approved ownership/model revision. Visible
    style deviation for review: the render uses Room 1's existing cream outer
    wall skin; no stone wainscot overlay was added because Room 1 owns both wall
    skins.
    Exterior stone is limited to the chimney, door surround and porch piers.
    Current PNG hashes are recorded in `exterior-reference-audit.md`. Blender
    `.blend` source is unavailable; source is the reproducible generator.
    Normal push and PR are authorized for independent review only. No courtyard,
    assembly, merge, deployment or final-acceptance claim is authorized.
