// E10-B0 · Pink Teddy House spatial envelope — the single frame every E10 asset
// is built in (rooms, exterior, courtyard, final assembly). Specification only:
// no finished look, no furniture.
//
//   +Y up · +X east · +Z south (towards the courtyard / street)
//   Origin = centre of the ground-floor finished floor; y = 0 is that floor.
//
// Composition is read off E10_A1 (exterior) and I03 (living room): fireplace on
// the west wall, kitchen along the north wall, dining casement on the east wall,
// front door and the two front windows on the south wall — so I03's camera stands
// just inside the front door looking north.
//
// OWNERSHIP is the anti-duplication contract: every shared element has exactly
// one owning asset. Assembly must not add a second floor, a second wall skin or
// a second ceiling for anything already owned.

export const OWNERSHIP = {
  'room-01': [
    'Floor', 'Walls (all four, both skins)', 'Ceiling: loft deck assembly, soffit and top boards',
    'Loft guard balustrade at z = loftEdge', 'Beams', 'StructuralColumns', 'Stair (SUP-01)',
  ],
  'room-02': [
    'Loft furniture and decoration only', 'Loft ceiling/roof lining', 'Any loft partition agreed later',
  ],
  exterior: ['Roof covering, snow, chimney above eaves, porch, gable trim, windows and doors seen from outside'],
  courtyard: ['Ground, path, fence, lanterns, bench, tree, snowman'],
  assembly: ['Nothing but instancing the assets above in this frame'],
};

export const E10_B0 = {
  id: 'E10-B0',
  version: 'v001',
  house: 'E10 Pink Teddy House',
  units: 'metres',
  frame: { up: '+Y', east: '+X', south: '+Z', origin: 'centre of ground-floor finished floor' },
  ownership: OWNERSHIP,

  // ---- shell -------------------------------------------------------------
  wallThickness: 0.28,
  interior: { minX: -4.12, maxX: 4.12, minZ: -3.02, maxZ: 3.02, floorY: 0 },
  exterior: { minX: -4.4, maxX: 4.4, minZ: -3.3, maxZ: 3.3 },

  // ---- levels ------------------------------------------------------------
  levels: {
    groundFloorY: 0.0, // finished floor; every room measures from this datum
    deckSoffitY: 2.62, // underside of the loft deck = kitchen ceiling
    deckTopY: 2.86, // top of that deck = loft finished floor
    eaveY: 4.9, // wall head at x = +/-4.12, interior
    ridgeY: 7.4, // underside of the ridge
    ridgeX: -0.1, // ridge runs along Z, slightly west of centre as in A1
    loftEdgeZ: 0.55, // front edge of the loft: north of it is decked, south is open
  },

  roof: {
    // two planes through (ridgeX, ridgeY); slope = rise per metre of run
    west: { eaveX: -4.12, slope: (7.4 - 4.9) / (4.12 - 0.1) }, // 0.6219
    east: { eaveX: 4.12, slope: (7.4 - 4.9) / (4.12 + 0.1) }, // 0.5924
    thickness: 0.2,
  },

  // ---- the loft slice of the building (Room 2 lives here) ----------------
  loft: {
    bounds: { minX: -4.12, maxX: 4.12, minZ: -3.02, maxZ: 0.55 },
    floorY: 2.86,
    headroomAtEave: 2.04, // 4.9 - 2.86
    headroomAtRidge: 4.54, // 7.4 - 2.86
    balustradeZ: 0.55,
    balustradeHeight: 0.95,
    void: { minZ: 0.55, maxZ: 3.02, note: 'double-height bay over the living room, open to the roof' },
  },

  // ---- stair connection (supplementary design, SUP-01) -------------------
  stair: {
    id: 'SUP-01',
    footprint: { minX: 3.34, maxX: 4.12 },
    bottomZ: -0.62,
    topZ: -2.86,
    risers: 12,
    riseY: 2.86,
    width: 0.78,
    deckOpening: { minX: 3.34, maxX: 4.12, minZ: -2.86, maxZ: -2.10 },
    handrail: 'east wall side only, 0.9 m above the nosing line',
    note: 'Cabin stair up the east wall into the north-east corner of the loft; the kitchen run stops west of it.',
  },

  // ---- openings ----------------------------------------------------------
  // along = centre in X for south/north walls, centre in Z for east/west walls.
  openings: [
    { id: 'S1', name: 'Front door', wall: 'south', along: -0.1, width: 1.1, height: 2.15,
      sill: 0, head: 'arch', archRise: 0.3, room: 'room-01', leaves: 1, panes: 0 },
    { id: 'S2', name: 'Left double four-pane window', wall: 'south', along: -2.55, width: 1.7,
      height: 1.3, sill: 0.9, head: 'flat', room: 'room-01', leaves: 2, panes: 4 },
    { id: 'S3', name: 'Right single four-pane window', wall: 'south', along: 2.05, width: 0.95,
      height: 1.25, sill: 1.0, head: 'flat', room: 'room-01', leaves: 1, panes: 4 },
    { id: 'S4', name: 'Upper gable four-pane window', wall: 'south', along: -0.1, width: 1.25,
      height: 1.3, sill: 4.35, head: 'flat', room: 'room-01', leaves: 1, panes: 4,
      note: 'In the south gable above the void, so it lights the double-height bay.' },
    { id: 'N1', name: 'Kitchen window', wall: 'north', along: 0.35, width: 1.1, height: 0.95,
      sill: 1.28, head: 'flat', room: 'room-01', leaves: 1, panes: 4 },
    { id: 'E1', name: 'Dining four-pane double casement', wall: 'east', along: 1.95, width: 1.85,
      height: 1.85, sill: 0.85, head: 'flat', room: 'room-01', leaves: 2, panes: 4,
      note: 'A5 specifies four panes; keep the double-leaf casement from I03 because A5 does not specify sash count.' },
  ],

  // ---- rooms -------------------------------------------------------------
  rooms: {
    'room-01': {
      name: 'Living room, ground floor',
      level: 'ground',
      bounds: { minX: -4.12, maxX: 4.12, minZ: -3.02, maxZ: 3.02, floorY: 0, ceilingY: 2.62 },
      openToRoof: { minZ: 0.55, maxZ: 3.02 },
      reference: 'I03_粉色小熊壁炉客厅.webp',
      composition: 'camera at the front door looking north: fireplace west, kitchen north, dining east',
    },
    'room-02': {
      name: 'Loft bedroom, upper floor',
      level: 'loft',
      bounds: { minX: -4.12, maxX: 4.12, minZ: -3.02, maxZ: 0.55, floorY: 2.86 },
      reference: 'e10/reference/I01_双层阁楼卧室剖面_粉色玩偶.webp',
    },
  },

  // ---- anchor zones read from I03 (used by the room builders) ------------
  zones: {
    fireplace: { wall: 'west', z0: 0.72, z1: 2.82, projection: 0.5, apronZ0: 0.42, apronZ1: 3.02 },
    kitchen: { wall: 'north', x0: -4.12, x1: 3.2, depth: 0.64, counterY: 0.92 },
    kitchenIsland: { x0: -0.35, x1: 1.95, z0: -1.52, z1: -0.72 },
    dining: { x0: 1.2, x1: 3.95, z0: 1.35, z1: 2.9 },
    armchair: { x: -1.05, z: 1.15, facing: 'north-west' },
    bookshelf: { wall: 'west', z0: -0.35, z1: 0.42 },
    rug: { x0: -2.6, x1: 1.5, z0: -0.25, z1: 1.95 },
  },

  // ---- supplementary design, not visible in either reference --------------
  supplementary: [
    { id: 'SUP-01', what: 'Cabin stair on the east wall and its deck opening',
      why: 'I03 shows the loft rail but no stair; rooms 1 and 2 still need a connection.', detail: 'see stair' },
    { id: 'SUP-02', what: 'Front bay / porch projection',
      why: 'A1 shows an arched porch; B0 keeps the interior wall plane flat at z = 3.02 and leaves the projection to the exterior asset.' },
    { id: 'SUP-03', what: 'Dining casement 1.85 x 1.85 on the east wall',
      why: 'I03 shows a large double casement at the dining table; A1 only shows a small side window.' },
    { id: 'SUP-04', what: 'Double-height bay over the front 2.47 m of the living room',
      why: 'I03 shows the loft rail looking down into the living volume; both rooms share the edge at z = 0.55.' },
    { id: 'SUP-05', what: 'Ownership table',
      why: 'Rooms 1 and 2 are separate GLBs; one owner per shared element is how the final assembly avoids a doubled floor, a second wall skin or two ceilings.' },
    { id: 'SUP-06', what: 'A3 north/rear window group: two ground-floor four-pane windows and one centred loft four-pane window',
      why: 'The user identified these A3 openings as Gemini inference, not A1 facts. Keep them as reference-only design until dimensions and approval are available; do not cut them into v001.' },
    { id: 'SUP-07', what: 'A4 west-side ground-floor double four-pane window, flower box and wall sconce',
      why: 'A4 describes the window, but its position and opening dimensions were not supplied. Record the conflict with the currently solid west wall; do not invent a cutout.' },
    { id: 'SUP-08', what: 'A5 east-side loft four-pane window and flower box',
      why: 'A5 describes a side gable window, but cross-gable geometry and opening dimensions are not yet specified. Keep it pending the exterior design step.' },
    { id: 'SUP-09', what: 'A2-A6 cross-gable roof, porch-roof projection, valleys, snow junction and chimney penetration',
      why: 'The supplied descriptions confirm this qualitative form but provide no numeric ridge/valley coordinates. Preserve the E10-B0 main ridge datum and defer the junction geometry to the exterior asset.' },
    { id: 'SUP-10', what: 'A7 vertical alignment constraint between the west fireplace and exterior chimney',
      why: 'Room 1 places the fireplace on the west wall and carries the masonry breast to ridgeY; the later exterior chimney must share that vertical alignment.' },
  ],

  /** Interior roof-underside height at a given x. */
  roofY(x) {
    const L = E10_B0.levels;
    const R = E10_B0.roof;
    return x <= L.ridgeX
      ? L.eaveY + (x - R.west.eaveX) * R.west.slope
      : L.eaveY + (R.east.eaveX - x) * R.east.slope;
  },

  /** World span of an opening, for cutting walls and for layout assertions. */
  openingSpan(o) {
    const half = o.width / 2;
    const c = E10_B0.wallThickness / 2; // wall centre offset from the interior face
    if (o.wall === 'south' || o.wall === 'north') {
      return {
        a: [o.along - half, o.along + half],
        fixed: o.wall === 'south' ? E10_B0.interior.maxZ + c : E10_B0.interior.minZ - c,
        inner: o.wall === 'south' ? E10_B0.interior.maxZ : E10_B0.interior.minZ,
        outer: o.wall === 'south' ? E10_B0.exterior.maxZ : E10_B0.exterior.minZ,
      };
    }
    return {
      a: [o.along - half, o.along + half],
      fixed: o.wall === 'east' ? E10_B0.interior.maxX + c : E10_B0.interior.minX - c,
      inner: o.wall === 'east' ? E10_B0.interior.maxX : E10_B0.interior.minX,
      outer: o.wall === 'east' ? E10_B0.exterior.maxX : E10_B0.exterior.minX,
    };
  },

  /** Bounding box of the finished building, snow roof included. */
  bounds() {
    return {
      min: [-4.4, 0, -3.3],
      max: [4.4, 7.72, 3.3],
      note: 'Walls to their outer faces; y from the floor to the snow-capped ridge. Porch, chimney cap, courtyard and fence belong to later assets.',
    };
  },
};

export const levelAt = (name) => E10_B0.levels[name];
export const opening = (id) => E10_B0.openings.find((o) => o.id === id);
export const roomOf = (id) => E10_B0.rooms[id];
export const zone = (name) => E10_B0.zones[name];
