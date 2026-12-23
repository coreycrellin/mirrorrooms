// Cultural rooms and rooms with real walls (art, shelves). Same spec format as rooms.js.
const F = (x, y, z) => [x, y, z];
const CAT = (breed, clip, pos, rotY = 0, extra = {}) => ({ glb: `/models/cats/${breed}.glb`, clip, pos, rotY, ...extra });
const BIG = (name, clip, pos, rotY = 0, extra = {}) => ({ glb: `/models/big-cats/${name}.glb`, clip, pos, rotY, ...extra });
// a cat walking a slow circle: placed at (cx + r, y, cz), orbiting the centre
const WALK = (breed, c, r, speed = 0.4, phase = 0) => ({ glb: `/models/cats/${breed}.glb`, clip: 'Walk', pos: [c[0] + r, c[1], c[2]], rotY: Math.PI, phase, anim: { orbit: { center: c, radius: r, speed } } });
const ring = (n, r, y = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return F(Math.cos(a) * r, y, Math.sin(a) * r); });

const column = (pos, h = 4.3) => ([
  { prim: 'cylinder', size: [0.42, h - 0.31], pos: F(pos[0], 0.15, pos[2]), color: 0xe9e4d8, roughness: 0.55, detail: 40 },
  { prim: 'cylinder', size: [0.6, 0.15], pos: F(pos[0], 0, pos[2]), color: 0xe9e4d8, roughness: 0.55, detail: 40 },
  { prim: 'box', size: [0.7, 0.16, 0.7], pos: F(pos[0], h - 0.16, pos[2]), color: 0xe9e4d8, roughness: 0.55 },
]);

export const ROOMS2 = [
  {
    id: 'egypt', name: 'Egypt', sound: 'wind', sky: 0xffe3b0, ground: 0x6a4a28,
    floor: { tex: 'sand_02', tile: 3 },
    lights: [{ pos: F(2, 4.3, -2), color: 0xffd9a0, intensity: 34 }],
    objects: [
      { prim: 'box', size: [0.5, 3.6, 0.5], pos: F(0, 0, 0), color: 0xcfa75a, roughness: 0.4, metalness: 0.6 },
      { prim: 'cone', size: [0.5, 0.45], pos: F(0, 3.6, 0), color: 0xf2d27a, roughness: 0.25, metalness: 0.9, detail: 4 },
      { prim: 'cone', size: [1.9, 1.25], pos: F(-1.5, 0, -1.3), rotY: Math.PI / 4, color: 0xd9b57a, roughness: 0.9, detail: 4 },
      { prim: 'cone', size: [1.1, 0.7], pos: F(1.6, 0, 1.2), rotY: Math.PI / 4, color: 0xd9b57a, roughness: 0.9, detail: 4 },
      { model: 'brass_vase_01', pos: F(1.3, 0, -1.4), scale: 1.4 }, { model: 'brass_vase_02', pos: F(-1.4, 0, 1.4), scale: 1.4 }, CAT('sphynx', 'Sit', F(0.9, 0, 0.9), -0.7),
    ],
    particles: [{ type: 'dust', count: 300, size: 0.012, color: 0xffe0a0, intensity: 1.5 }],
  },
  {
    id: 'rome', name: 'Rome', sound: 'birds', sky: 0xd8e4f2, ground: 0x6c6358,
    floor: { tex: 'marble_tiles', tile: 1.6 },
    lights: [{ pos: F(0, 4.3, 0), color: 0xfff6e6, intensity: 32 }],
    objects: [...ring(8, 1.9).flatMap(p => column(p)), { model: 'marble_bust_01', pos: F(0, 0, 0), height: 1.9, anim: { spin: { axis: [0, 1, 0], speed: 0.08, pivot: F(0, 0, 0) } } }, { model: 'bronze_ray_statue', pos: F(0, 1.1, -0.9), noFloor: true, scale: 0.8 }],
  },
  {
    id: 'china', name: 'China', sound: 'chimes', sky: 0xf0c8b0, ground: 0x3a1c14,
    floor: { tex: 'dark_wooden_planks', tile: 2 },
    surfaces: { nz: { tex: 'rough_plasterbrick_05', tile: 2.5, color: 0xd8c9b0 }, py: { tex: 'dark_wooden_planks', tile: 2, color: 0x7a5a3a } },
    lights: [{ pos: F(0, 2.6, 0), color: 0xff6a2a, intensity: 10 }, { pos: F(1.5, 3.8, 1), color: 0xffe2c0, intensity: 18 }],
    objects: [
      { model: 'chinese_tea_table', pos: F(0, 0, 0.2) }, { model: 'tea_set_01', pos: F(0, 0.48, 0.2), scale: 0.9 },
      { model: 'chinese_armchair', pos: F(-1.1, 0, 0.2), rotY: Math.PI / 2 }, { model: 'chinese_armchair', pos: F(1.1, 0, 0.2), rotY: -Math.PI / 2 },
      { model: 'chinese_cabinet', pos: F(1.4, 0, -1.9), rotY: 0 },
      { model: 'chinese_screen_panels', pos: F(-1.2, 0, -2.0) },
      { model: 'chinese_chandelier', pos: F(0, 3.1, 0), noFloor: true, scale: 0.8 },
      { prim: 'sphere', size: [0.36], pos: F(-1.6, 2.6, 1.4), color: 0xff2a1a, emissive: 0xff3a1a, emissiveIntensity: 1.2, roughness: 0.8, anim: { bob: { amp: [0, 0.03, 0], freq: 0.8 } } },
      { prim: 'sphere', size: [0.36], pos: F(1.6, 2.6, 1.4), color: 0xff2a1a, emissive: 0xff3a1a, emissiveIntensity: 1.2, roughness: 0.8, anim: { bob: { amp: [0, 0.03, 0], freq: 0.8, phase: 2 } } },
    ],
  },
  {
    id: 'japan', name: 'Japan', sound: 'water', sky: 0xf4e9dc, ground: 0x4a3a2c,
    floor: { tex: 'tatami_mat', tile: 1.8 },
    surfaces: { nz: { color: 0xf6efe2, roughness: 0.95 }, py: { tex: 'dark_wooden_planks', tile: 2.2, color: 0xc9b08a } },
    lights: [{ pos: F(1, 1.2, 1), color: 0xffe9c8, intensity: 12 }, { pos: F(-1.5, 3.9, -1), color: 0xfff6ea, intensity: 16 }],
    objects: [
      { model: 'katana_stand_01', pos: F(0, 0, -1.6), rotY: 0 }, CAT('calico', 'Sit', F(-0.6, 0, 0.6), 0.3), { model: 'antique_katana_01', pos: F(0, 0.62, -1.6), noFloor: true, rot: [0, 0, 0.0] },
      { model: 'ceramic_vase_01', pos: F(-1.4, 0, -1.2), scale: 1.2 }, { model: 'antique_ceramic_vase_01', pos: F(1.5, 0, 0.8) },
      { prim: 'box', size: [0.5, 0.5, 0.5], pos: F(1, 0, 1), color: 0xfff1d6, emissive: 0xffd9a0, emissiveIntensity: 1.4, roughness: 1 },
      { prim: 'box', size: [0.52, 0.04, 0.52], pos: F(1, 0.5, 1), color: 0x2a1a10, roughness: 0.6 },
    ],
    particles: [{ type: 'petals', count: 300, size: 0.03, color: 0xffd1e0 }],
  },
  {
    id: 'tibet', name: 'Tibet', sound: 'drone', sky: 0xbcd4e8, ground: 0x3a3028,
    floor: { tex: 'monastery_stone_floor', tile: 2.5 },
    lights: [{ pos: F(0, 0.9, 0), color: 0xffb060, intensity: 8, flicker: true }, { pos: F(0, 4.2, 0), color: 0xdde8ff, intensity: 18 }],
    objects: [
      { model: 'brass_pot_01', pos: F(0, 0, 0), scale: 1.6 },
      { model: 'brass_diya_lantern', pos: F(0.9, 0, 0.6) }, { model: 'brass_diya_lantern', pos: F(-0.8, 0, 0.7), rotY: 1 }, { model: 'brass_vase_02', pos: F(-1.3, 0, -1.3) },
    ],
    scatter: [
      { prim: 'plane', size: [0.22, 0.16], count: 7, seed: 61, spread: 0.45, y: 0.62, rel: true, color: 0x2f6fd8, roughness: 1, rot: [Math.PI / 2, 0, 0], anim: { bob: { amp: [0.04, 0.02, 0.04], freq: 1.3 } } },
      { prim: 'plane', size: [0.22, 0.16], count: 7, seed: 62, spread: 0.45, y: 0.64, rel: true, color: 0xf3f3f3, roughness: 1, rot: [Math.PI / 2, 0, 0], anim: { bob: { amp: [0.04, 0.02, 0.04], freq: 1.1 } } },
      { prim: 'plane', size: [0.22, 0.16], count: 7, seed: 63, spread: 0.45, y: 0.66, rel: true, color: 0xe03a2a, roughness: 1, rot: [Math.PI / 2, 0, 0], anim: { bob: { amp: [0.04, 0.02, 0.04], freq: 1.4 } } },
      { prim: 'plane', size: [0.22, 0.16], count: 7, seed: 64, spread: 0.45, y: 0.68, rel: true, color: 0x2a9a4a, roughness: 1, rot: [Math.PI / 2, 0, 0], anim: { bob: { amp: [0.04, 0.02, 0.04], freq: 1.2 } } },
      { prim: 'plane', size: [0.22, 0.16], count: 7, seed: 65, spread: 0.45, y: 0.7, rel: true, color: 0xf2c82a, roughness: 1, rot: [Math.PI / 2, 0, 0], anim: { bob: { amp: [0.04, 0.02, 0.04], freq: 1.5 } } },
    ],
  },
  {
    id: 'india', name: 'India', sound: 'chimes', sky: 0xffd9a8, ground: 0x5a2a18,
    floor: { tex: 'patterned_terracotta_tiling', tile: 1.5 },
    lights: [{ pos: F(0, 1.0, 0), color: 0xffa040, intensity: 10, flicker: true }, { pos: F(-1.5, 4, 1.5), color: 0xffe6c8, intensity: 20 }],
    objects: [{ model: 'carved_wooden_elephant', pos: F(0, 0, 0), rotY: 0.6, scale: 2.2 }, { model: 'brass_goblets', pos: F(1.3, 0, 0.9) }, { model: 'carved_wooden_plate', pos: F(-1.2, 0, 1.1) }],
    scatter: [{ model: 'brass_diya_lantern', count: 8, seed: 71, spread: 0.4, scaleRange: [0.9, 1.2] }],
    particles: [{ type: 'petals', count: 400, size: 0.025, color: 0xff9a1a }],
  },
  {
    id: 'morocco', name: 'Morocco', sound: 'wind', sky: 0xffd0a0, ground: 0x3a2214,
    floor: { tex: 'old_mosaic_floor', tile: 1.2 },
    lights: [{ pos: F(0, 2.4, 0), color: 0xffa050, intensity: 14, flicker: true }],
    objects: [{ model: 'ceramic_pot', pos: F(-1.2, 0, -1.1), scale: 1.5 }, { model: 'brass_vase_01', pos: F(1.2, 0, -0.9) }, { model: 'planter_pot_clay', pos: F(1.0, 0, 1.3) }, { model: 'potted_plant_04', pos: F(-1.4, 0, 1.2), scale: 1.2 }],
    scatter: [{ model: 'lantern_chandelier_01', count: 5, seed: 81, spread: 0.35, y: 2.4, noFloor: true, scaleRange: [0.5, 0.8], anim: { bob: { amp: [0.01, 0.02, 0.01], freq: 0.6 } } }],
    particles: [{ type: 'sparkle', count: 300, size: 0.015, color: 0xffb060, intensity: 2.5 }],
  },
  {
    id: 'castle', name: 'Castle', sound: 'fire', sky: 0x5a5048, ground: 0x1a1612,
    floor: { tex: 'medieval_blocks_05', tile: 2 },
    surfaces: { nz: { tex: 'medieval_blocks_05', tile: 2 }, py: { tex: 'dark_wooden_planks', tile: 2, color: 0x6a5238 } },
    lights: [{ pos: F(1.2, 1.1, 0.8), color: 0xffa040, intensity: 12, flicker: true }, { pos: F(-1.5, 1.1, -0.5), color: 0xffa040, intensity: 10, flicker: true }],
    objects: [
      { model: 'large_castle_door', pos: F(0, 0, -2.2), scale: 0.9 }, { model: 'GothicBed_01', pos: F(-1.3, 0, 0.6), rotY: Math.PI / 2 },
      { model: 'gothic_coffee_table', pos: F(1.2, 0, 0.6) }, { model: 'wooden_candlestick', pos: F(1.2, 0.5, 0.8), noFloor: true, scale: 1.2 }, { model: 'gothic_statue', pos: F(1.6, 0, -1.6), rotY: -0.5 },
      { model: 'kite_shield', pos: F(-1.7, 1.4, -2.2), noFloor: true },
    ],
    particles: [{ type: 'dust', count: 200, size: 0.012, color: 0xffd0a0 }],
  },
  {
    id: 'greece', name: 'Greece', sound: 'ocean', sky: 0xcfe6ff, ground: 0x6c6358,
    floor: { tex: 'marble_01', tile: 2 },
    lights: [{ pos: F(-2, 4.3, 2), color: 0xffffff, intensity: 34 }],
    objects: [...ring(6, 1.8).flatMap(p => column(p, 4.0)), { model: 'antique_ceramic_vase_01', pos: F(0, 0, 0), scale: 2 }, { model: 'ceramic_vase_03', pos: F(0.9, 0, -0.7), scale: 1.4 }],
    particles: [{ type: 'dust', count: 120, size: 0.01, color: 0xffffff }],
  },
  {
    id: 'viking', name: 'Norse hall', sound: 'fire', sky: 0x4a4a52, ground: 0x15110e,
    floor: { tex: 'dark_wooden_planks', tile: 2 },
    lights: [{ pos: F(0, 0.6, 0), color: 0xff8a2a, intensity: 16, flicker: true }],
    objects: [{ model: 'stone_fire_pit', pos: F(0, 0, 0) }, { model: 'wooden_crate_01', pos: F(1.5, 0, -1.2), rotY: 0.3 }, { model: 'wooden_bucket_01', pos: F(-1.4, 0, 1.2) }, { model: 'wooden_axe', pos: F(1.3, 0, 1.3), rot: [0, 0.4, 0.2] }, { model: 'kite_shield', pos: F(-1.6, 0.0, -1.4), rotY: 0.6 }],
    particles: [{ type: 'embers', count: 140, size: 0.02, color: 0xff7a1a, intensity: 4, box: [0.7, 2.6, 0.7], center: [0, 0.3, 0] }, { type: 'snow', count: 300, size: 0.02, color: 0xffffff }],
  },
  {
    id: 'savanna', name: 'Namaqualand', sound: 'birds', sky: 0xffe6c0, ground: 0x6a3a1a,
    floor: { tex: 'sand_02', tile: 3, color: 0xd09060 },
    lights: [{ pos: F(2, 4.3, -1), color: 0xffe8c0, intensity: 34 }],
    objects: [{ model: 'quiver_tree_01', pos: F(0.4, 0, -0.6), height: 3.8 }, BIG('cheetah', 'Trot', F(1.6, 0, 0.4), Math.PI, { fps: 24, anim: { orbit: { center: [0.2, 0, 0.4], radius: 1.4, speed: 0.9 } } }), { model: 'namaqualand_boulder_02', pos: F(-1.5, 0, 1.0), scale: 1.2 }, { model: 'namaqualand_boulder_02', pos: F(1.6, 0, 1.4), rotY: 2, scale: 0.8 }],
    particles: [{ type: 'birds', count: 4, size: 0.12, color: 0x202020, boxRel: [0.8, 0.3, 0.8], centerRel: [0, 0.75, 0] }],
  },
  {
    id: 'seoul', name: 'Seoul, night rain', sound: 'rain', sky: 0x4a6080, ground: 0x0e1218,
    floor: { tex: 'cobblestone_floor_03', tile: 2, roughness: 0.25, metalness: 0.6 },
    lights: [{ pos: F(0, 3.9, 0), color: 0xd8ffe8, intensity: 24 }, { pos: F(0.6, 1.4, -1.6), color: 0x80c0ff, intensity: 6, flicker: true }],
    objects: [{ model: 'korean_public_payphone_01', pos: F(0.6, 0, -1.6), rotY: 0.2 }, { model: 'mounted_fluorescent_lights', pos: F(0, 4.3, 0), noFloor: true, emissive: 0xd8ffe8, emissiveIntensity: 2 }],
    particles: [{ type: 'rain', count: 2500, size: 0.012, color: 0xd0dcea }],
  },
  {
    id: 'aztec', name: 'Aztec', sound: 'heartbeat', sky: 0xffb070, ground: 0x3a1a0a,
    floor: { tex: 'red_sandstone_tiles', tile: 2 },
    lights: [{ pos: F(1.6, 1.0, 1.6), color: 0xff9030, intensity: 12, flicker: true }, { pos: F(-1.6, 1.0, -1.6), color: 0xff9030, intensity: 12, flicker: true }],
    objects: [
      { prim: 'box', size: [2.4, 0.5, 2.4], pos: F(0, 0, 0), color: 0xb08860, roughness: 0.95 }, { prim: 'box', size: [1.8, 0.5, 1.8], pos: F(0, 0.5, 0), color: 0xb08860, roughness: 0.95 },
      { prim: 'box', size: [1.2, 0.5, 1.2], pos: F(0, 1.0, 0), color: 0xb08860, roughness: 0.95 }, { prim: 'box', size: [0.6, 0.5, 0.6], pos: F(0, 1.5, 0), color: 0xc8a070, roughness: 0.95 },
      { prim: 'cylinder', size: [0.08, 1.0], pos: F(1.6, 0, 1.6), color: 0x3a2a1a }, { prim: 'cylinder', size: [0.08, 1.0], pos: F(-1.6, 0, -1.6), color: 0x3a2a1a },
    ],
    particles: [{ type: 'embers', count: 60, size: 0.02, color: 0xff8020, intensity: 4, box: [0.3, 1.4, 0.3], center: [1.6, 1.0, 1.6] }, { type: 'embers', count: 60, size: 0.02, color: 0xff8020, intensity: 4, box: [0.3, 1.4, 0.3], center: [-1.6, 1.0, -1.6] }],
  },
  {
    id: 'library', name: 'Library', sound: 'clock', sky: 0xc9b08a, ground: 0x2a1e14,
    floor: { tex: 'herringbone_parquet', tile: 2 },
    surfaces: { nz: { tex: 'white_plaster_02', tile: 3, color: 0xcdb892 }, px: { tex: 'white_plaster_02', tile: 3, color: 0xcdb892 } },
    lights: [{ pos: F(-0.6, 1.5, 0.8), color: 0xffd9a6, intensity: 14 }, { pos: F(1, 4, -1), color: 0xffe8c8, intensity: 10 }],
    objects: [
      { model: 'wooden_bookshelf_worn', pos: F(-0.9, 0, -2.0) }, { model: 'wooden_bookshelf_worn', pos: F(0.9, 0, -2.0) }, { model: 'wooden_bookshelf_worn', pos: F(2.05, 0, 0.3), rotY: -Math.PI / 2 },
      { model: 'ArmChair_01', pos: F(-0.6, 0, 0.9), rotY: -0.6 }, { model: 'gothic_coffee_table', pos: F(0.8, 0, 0.9) }, { model: 'book_encyclopedia_set_01', pos: F(0.8, 0.46, 0.9), noFloor: true, scale: 0.9 },
      { model: 'vintage_grandfather_clock_01', pos: F(-1.9, 0, 0.6), rotY: Math.PI / 2 }, { model: 'wall_clock', pos: F(0, 2.6, -2.22), noFloor: true },
    ],
    particles: [{ type: 'dust', count: 150, size: 0.01, color: 0xffe0b0 }],
  },
  {
    id: 'gallery', name: 'Gallery', sound: 'hum', sky: 0xffffff, ground: 0x8a8a8a,
    floor: { tex: 'concrete_floor_02', tile: 3 },
    surfaces: { py: { color: 0xf8f8f6, roughness: 0.95 }, nz: { color: 0xf4f4f2, roughness: 0.95 }, px: { color: 0xf4f4f2, roughness: 0.95 }, nx: { color: 0xf4f4f2, roughness: 0.95 } },
    lights: [{ pos: F(0, 4.2, -1.2), color: 0xffffff, intensity: 26 }, { pos: F(0, 4.2, 1.2), color: 0xffffff, intensity: 22 }],
    objects: [
      { model: 'fancy_picture_frame_01', pos: F(-1.1, 1.5, -2.22), noFloor: true, scale: 1.2 }, { model: 'fancy_picture_frame_02', pos: F(1.1, 1.5, -2.22), noFloor: true, scale: 1.2 },
      { model: 'hanging_picture_frame_01', pos: F(2.22, 1.6, -0.9), noFloor: true, rotY: -Math.PI / 2 }, { model: 'hanging_picture_frame_02', pos: F(2.22, 1.6, 0.9), noFloor: true, rotY: -Math.PI / 2 },
      { model: 'hanging_picture_frame_03', pos: F(-2.22, 1.6, 0), noFloor: true, rotY: Math.PI / 2 },
      { model: 'standing_picture_frame_01', pos: F(0, 0, 0.6), rotY: 0.3 }, { model: 'marble_bust_01', pos: F(-1.3, 0, 0.8), height: 1.6 },
    ],
  },
  {
    id: 'workshop', name: 'Workshop', sound: 'hum', sky: 0x9aa0a8, ground: 0x24262a,
    floor: { tex: 'garage_floor', tile: 3 },
    surfaces: { nz: { tex: 'painted_concrete', tile: 2.5 }, nx: { tex: 'painted_concrete', tile: 2.5 } },
    lights: [{ pos: F(0, 3.8, 0), color: 0xfff4e0, intensity: 24 }, { pos: F(-2.0, 2.2, -1), color: 0xffd090, intensity: 6 }],
    objects: [
      { model: 'steel_frame_shelves_01', pos: F(-0.6, 0, -2.0) }, { model: 'Shelf_01', pos: F(-2.1, 1.4, 0.8), noFloor: true, rotY: Math.PI / 2 },
      { model: 'wooden_crate_01', pos: F(1.3, 0, -1.6), rotY: 0.2 }, { model: 'wooden_crate_01', pos: F(1.3, 0.55, -1.6), noFloor: true, rotY: 0.5, scale: 0.8 },
      { model: 'industrial_wall_lamp', pos: F(-2.2, 2.2, -1), noFloor: true, rotY: Math.PI / 2 }, { model: 'metal_toolbox', pos: F(0.8, 0, 0.6), rotY: 0.6 }, { model: 'wooden_ladder', pos: F(1.9, 0, 0.9), rotY: 1.3 },
    ],
  },
  {
    id: 'kitchen', name: 'Kitchen shelves', sound: 'clock', sky: 0xfff6e6, ground: 0x6a5a48,
    floor: { tex: 'square_tiles_03', tile: 1 },
    surfaces: { nz: { tex: 'white_plaster_02', tile: 3 }, py: { tex: 'white_plaster_02', tile: 3, color: 0xf4f1ea } },
    lights: [{ pos: F(0, 3.6, 0.5), color: 0xfff2dc, intensity: 26 }],
    objects: [
      { model: 'painted_wooden_shelves', pos: F(0, 0, -2.0) }, { model: 'wooden_display_shelves_01', pos: F(-1.6, 0, -2.0) },
      { model: 'ceramic_pot', pos: F(0.9, 0, -1.2) }, { model: 'brass_pot_01', pos: F(-0.6, 0, -1.0) }, { model: 'wicker_basket_01', pos: F(1.5, 0, 0.6), rotY: 0.4 }, { model: 'wooden_picnic_table', pos: F(0.4, 0, 1.0) }, { model: 'bananas', pos: F(0.4, 0.78, 1.0), noFloor: true }, { model: 'wall_clock', pos: F(1.4, 2.5, -2.22), noFloor: true }, WALK('scottish-fold', F(0.2, 0, 0.6), 1.0, 0.4),
    ],
  },
  {
    id: 'persia', name: 'Persia', sound: 'chimes', sky: 0xd8a070, ground: 0x3a1a1a,
    floor: { tex: 'dirty_carpet', tile: 2, color: 0xc04030 },
    lights: [{ pos: F(0, 2.4, 0), color: 0xffb060, intensity: 14, flicker: true }],
    objects: [{ model: 'sungka_board', pos: F(0, 0, 0.3), scale: 1.2 }, { model: 'brass_vase_01', pos: F(-1.2, 0, -1.0) }, { model: 'brass_vase_02', pos: F(1.3, 0, -1.2) }, { model: 'ceramic_vase_03', pos: F(1.4, 0, 1.2) }, { model: 'Lantern_01', pos: F(-1.3, 0, 1.3) }, { model: 'throw_pillows_01', pos: F(0, 0, -1.3) }],
    particles: [{ type: 'sparkle', count: 200, size: 0.015, color: 0xffc070, intensity: 2.5 }],
  },
  {
    id: 'zen', name: 'Zen garden', sound: 'wind', sky: 0xe8e8e0, ground: 0x6a6660,
    floor: { tex: 'sand_02', tile: 2, color: 0xe8e2d4 },
    lights: [{ pos: F(-1.5, 4.3, 1.5), color: 0xffffff, intensity: 28 }],
    objects: [{ model: 'boulder_01', pos: F(0.3, 0, -0.4), scale: 0.9 }, { model: 'moon_rock_01', pos: F(-1.3, 0, 0.9), scale: 1.2 }, { model: 'moss_01', pos: F(1.2, 0, 1.0) }, { model: 'wooden_lantern_01', pos: F(1.5, 0, -1.3) }],
  },
  {
    id: 'cafe', name: 'Cat café', sound: 'purr', sky: 0xf2e4d0, ground: 0x5a4a3a,
    floor: { tex: 'wood_floor_deck', tile: 2 },
    surfaces: { nz: { tex: 'white_plaster_02', tile: 3, color: 0xe8dcc8 }, py: { tex: 'white_plaster_02', tile: 3, color: 0xf2ebe0 } },
    lights: [{ pos: F(0, 3.6, 0.8), color: 0xfff0dc, intensity: 26 }],
    objects: [
      { model: 'mid_century_lounge_chair', pos: F(-1.3, 0, -1.2), rotY: 0.7 }, { model: 'coffee_table_round_01', pos: F(0.4, 0, -1.0) }, { model: 'potted_plant_02', pos: F(1.7, 0, -1.6) },
      CAT('calico', 'Sit', F(0.0, 0, 0.6), 0.5), CAT('black-cat', 'Idle', F(1.2, 0, 0.9), -0.8), CAT('maine-coon', 'Meow', F(-1.0, 0, 0.9), 0.3),
      WALK('orange-tabby', F(0.2, 0, -0.2), 1.3, 0.35), WALK('british-shorthair', F(0.2, 0, -0.2), 1.3, 0.35, 10),
    ],
  },
  {
    id: 'tiger', name: 'Tiger', sound: 'rustle', sky: 0x9fbf88, ground: 0x1a2a10,
    floor: { tex: 'forest_ground_06', tile: 3 },
    lights: [{ pos: F(0, 4.3, 0), color: 0xfff2d0, intensity: 28 }],
    objects: [BIG('tiger', 'Idle', F(0, 0, 0), 0.4)],
    scatter: [{ model: ['pachira_aquatica_01', 'calathea_orbifolia_01', 'fern_02', 'anthurium_botany_01'], count: 12, seed: 91, spread: 0.44, scaleRange: [1, 1.6], anim: { sway: { amp: 0.004, freq: 1 } } }],
  },
];
