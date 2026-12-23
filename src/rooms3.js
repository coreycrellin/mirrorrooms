// Thirty rooms that push harder: scale, motion, light, strangeness. Same spec format as rooms.js.
const F = (x, y, z) => [x, y, z];
const CAT = (breed, clip, pos, rotY = 0, extra = {}) => ({ glb: `/models/cats/${breed}.glb`, clip, pos, rotY, ...extra });
const BIG = (name, clip, pos, rotY = 0, extra = {}) => ({ glb: `/models/big-cats/${name}.glb`, clip, pos, rotY, ...extra });
const ring = (n, r, y = 0, phase = 0) => Array.from({ length: n }, (_, i) => { const a = phase + (i / n) * Math.PI * 2; return F(Math.cos(a) * r, y, Math.sin(a) * r); });
const PI = Math.PI;

export const ROOMS3 = [
  {
    // a lone chandelier swinging in slow arcs; the lattice turns it into a field of pendulums
    id: 'pendulum', name: 'Pendulum', sound: 'clock', sky: 0x1a1612, ground: 0x050403,
    lights: [{ pos: F(0, 2.6, 0), color: 0xffd8a0, intensity: 14 }],
    objects: [{ model: 'Chandelier_01', pos: F(0, 2.3, 0), noFloor: true, scale: 1.1, anim: { spin: { axis: [1, 0, 0], speed: 0.0, pivot: F(0, 4.4, 0) }, bob: { amp: [0.9, 0, 0], freq: 0.45 } } }],
    particles: [{ type: 'dust', count: 200, size: 0.012, color: 0xffe0b0, intensity: 1.2 }],
  },
  {
    // a column of rising red lanterns, each on its own slow orbit
    id: 'lanternspiral', name: 'Lantern spiral', sound: 'chimes', sky: 0x3a1208, ground: 0x120402,
    lights: [{ pos: F(0, 2.2, 0), color: 0xff7a40, intensity: 18, pulse: { speed: 0.6 } }],
    objects: ring(9, 1.4, 0).map((p, i) => ({ model: 'Lantern_01', pos: F(p[0], 0.4 + i * 0.4, p[2]), noFloor: true, scale: 0.9, phase: i * 0.7, anim: { orbit: { center: F(0, 0.4 + i * 0.4, 0), radius: 1.4, speed: 0.25 }, bob: { amp: [0, 0.08, 0], freq: 0.8 } } })),
    particles: [{ type: 'embers', count: 160, size: 0.02, color: 0xff9060, intensity: 2 }],
  },
  {
    // a ship under a hard white light, sailing on a rolling black sea
    id: 'nightsea', name: 'Night sea', sound: 'ocean', sky: 0x202838, ground: 0x02040a,
    lights: [{ pos: F(0, 4.0, 0), color: 0xffffff, intensity: 30 }],
    objects: [
      { prim: 'water', sizeRel: [1, 1], pos: F(0, 0.5, 0), color: 0x05080f, roughness: 0.03, metalness: 0.95, anim: { wave: { amp: 0.09, length: 2.6, speed: 0.9 } } },
      { model: 'dutch_ship_medium', pos: F(0, 0.42, 0), noFloor: true, rotY: 0.6, scale: 0.9, anim: { bob: { amp: [0, 0.07, 0], freq: 0.5 }, spin: { axis: [1, 0, 0.4], speed: 0, pivot: F(0, 0.5, 0) } } },
    ],
    particles: [{ type: 'rain', count: 500, size: 0.012, color: 0xa0b0c0 }],
  },
  {
    // an upside-down forest: trees hanging from the ceiling, their reflections standing on the floor
    id: 'inverted', name: 'Inverted grove', sound: 'wind', sky: 0x101410, ground: 0x303a2c,
    lights: [{ pos: F(0, 0.4, 0), color: 0xc8ffd0, intensity: 22 }],
    scatter: [{ model: ['pine_sapling_medium', 'fir_sapling', 'tree_small_02'], count: 6, seed: 31, spread: 0.4, y: 4.57, scaleRange: [0.9, 1.5], rot: [PI, 0, 0], noFloor: true, anim: { sway: { amp: 0.004, freq: 0.9 } } }],
    particles: [{ type: 'leaves', count: 60, size: 0.05, color: 0x7fa050 }],
  },
  {
    // a hundred rubber ducks drifting in rings on a pool
    id: 'duckpool', name: 'Duck pool', sound: 'water', sky: 0x9fd0e8, ground: 0x0e3a4c,
    lights: [{ pos: F(0, 3.8, 0), color: 0xffffff, intensity: 34 }],
    objects: [{ prim: 'water', sizeRel: [1, 1], pos: F(0, 0.3, 0), color: 0x1d6a84, roughness: 0.05, metalness: 0.8, anim: { wave: { amp: 0.02, length: 1.1, speed: 1.6 } } }],
    scatter: [
      { model: 'rubber_duck_toy', count: 18, seed: 5, spread: 0.0, y: 0.3, noFloor: true, scaleRange: [0.9, 1.1], anim: { orbit: { center: F(0, 0.3, 0), radius: 0.7, speed: 0.3 }, bob: { amp: [0, 0.02, 0], freq: 1.4 } } },
      { model: 'rubber_duck_toy', count: 30, seed: 6, spread: 0.0, y: 0.3, noFloor: true, scaleRange: [0.9, 1.1], anim: { orbit: { center: F(0, 0.3, 0), radius: 1.5, speed: -0.2 }, bob: { amp: [0, 0.02, 0], freq: 1.1 } } },
    ],
  },
  {
    // one bulb on a chain, swinging; everything else is its shadow
    id: 'swingbulb', name: 'Swinging bulb', sound: 'hum', sky: 0x0a0a0a, ground: 0x000000,
    lights: [{ pos: F(0, 2.2, 0), color: 0xffe2b8, intensity: 12, flicker: true }],
    objects: [
      { model: 'pull_chain_light_socket', pos: F(0, 2.2, 0), noFloor: true, scale: 1.2, anim: { bob: { amp: [0.5, 0, 0.25], freq: 0.55 } } },
      { model: 'wooden_stool_01', pos: F(0.3, 0, -0.2), rotY: 0.4 },
    ],
  },
  {
    // the floor is a chessboard and the pieces are two metres tall
    id: 'giantchess', name: 'Giant chess', sound: 'drone', sky: 0xd9d4c8, ground: 0x2a2a2a,
    floor: { tex: 'checkered_pavement_tiles', tile: 1.14, relief: 0.01 },
    lights: [{ pos: F(0, 4.2, 0), color: 0xffffff, intensity: 30 }],
    objects: [{ model: 'chess_set', pos: F(0, 0, 0), scale: 6 }],
  },
  {
    // a whale swimming in slow circles overhead
    id: 'whalesky', name: 'Whale overhead', sound: 'cave', sky: 0x08141c, ground: 0x02060a,
    lights: [{ pos: F(0, 0.5, 0), color: 0x7fc0ff, intensity: 20, pulse: { speed: 0.3 } }],
    objects: [{ model: 'bronze_whale_statue', pos: F(2.0, 3.2, 0), noFloor: true, scale: 3.5, rotY: PI, anim: { orbit: { center: F(0, 3.2, 0), radius: 2.0, speed: 0.18 }, bob: { amp: [0, 0.15, 0], freq: 0.3 } } }],
    particles: [{ type: 'bubbles', count: 200, size: 0.03, color: 0x9fd8ff }, { type: 'fog', count: 10, size: 1.6, color: 0x183a50, intensity: 0.4 }],
  },
  {
    // a hallway of doors on every wall, all real; the only way on is through the floor or the ceiling
    id: 'doors', name: 'Four doors', sound: 'wind', sky: 0x6a6056, ground: 0x1a1612,
    floor: { tex: 'old_wood_floor', tile: 2, relief: 0.015 },
    surfaces: { nz: { tex: 'white_plaster_02', tile: 3, color: 0xcbbfae }, pz: { tex: 'white_plaster_02', tile: 3, color: 0xcbbfae }, nx: { tex: 'white_plaster_02', tile: 3, color: 0xcbbfae }, px: { tex: 'white_plaster_02', tile: 3, color: 0xcbbfae } },
    lights: [{ pos: F(0, 3.8, 0), color: 0xfff0dc, intensity: 20 }],
    objects: [
      { model: 'large_castle_door', pos: F(0, 0, -2.2), rotY: 0, height: 3.4 }, { model: 'large_castle_door', pos: F(0, 0, 2.2), rotY: PI, height: 3.4 },
      { model: 'large_castle_door', pos: F(-2.2, 0, 0), rotY: PI / 2, height: 3.4 }, { model: 'large_castle_door', pos: F(2.2, 0, 0), rotY: -PI / 2, height: 3.4 },
      { model: 'wall_clock', pos: F(1.4, 2.6, -2.22), noFloor: true, scale: 0.9 },
    ],
  },
  {
    // a bronze ray gliding through a sunlit shallow
    id: 'ray', name: 'Ray', sound: 'ocean', sky: 0xbfe8ff, ground: 0x1b5a6a,
    floor: { tex: 'sand_02', tile: 2.5, color: 0xe3d7b8, relief: 0.01 },
    lights: [{ pos: F(0, 4.3, 0), color: 0xffffff, intensity: 36 }],
    objects: [
      { model: 'bronze_ray_statue', pos: F(1.3, 1.1, 0), noFloor: true, scale: 2.2, rotY: PI, anim: { orbit: { center: F(0, 1.1, 0), radius: 1.3, speed: 0.22 }, bob: { amp: [0, 0.1, 0], freq: 0.4 } } },
      { prim: 'water', sizeRel: [1, 1], pos: F(0, 2.6, 0), color: 0x6fc8e8, roughness: 0.05, metalness: 0.6, opacity: 0.6, transparent: true, anim: { wave: { amp: 0.05, length: 1.8, speed: 1.0 } } },
    ],
    particles: [{ type: 'sparkle', count: 120, size: 0.03, color: 0xffffff, intensity: 2 }],
  },
  {
    // a cube of hanging picture frames, each a window onto a painting, slowly turning
    id: 'framecloud', name: 'Frame cloud', sound: 'music_box', sky: 0xf0ece6, ground: 0x6a6460,
    lights: [{ pos: F(0, 3.9, 0), color: 0xfff4e4, intensity: 26 }],
    scatter: [{ model: ['hanging_picture_frame_01', 'hanging_picture_frame_02', 'hanging_picture_frame_03', 'fancy_picture_frame_01', 'fancy_picture_frame_02'], count: 22, seed: 44, spread: 0.38, y: 1.2, noFloor: true, scaleRange: [0.8, 1.6], anim: { spin: { axis: [0, 1, 0], speed: 0.15 }, bob: { amp: [0, 0.3, 0], freq: 0.25 } } }],
  },
  {
    // a bed floating in the middle of the room over black water, with a candle
    id: 'floatingbed', name: 'Floating bed', sound: 'heartbeat', sky: 0x1c1420, ground: 0x050308,
    lights: [{ pos: F(0.4, 1.6, 0.2), color: 0xffb070, intensity: 6, flicker: true }],
    objects: [
      { prim: 'water', sizeRel: [1, 1], pos: F(0, 0.2, 0), color: 0x05030a, roughness: 0.02, metalness: 1, anim: { wave: { amp: 0.015, length: 1.3, speed: 0.7 } } },
      { model: 'GothicBed_01', pos: F(0, 1.3, 0), noFloor: true, rotY: 0.3, anim: { bob: { amp: [0, 0.12, 0], freq: 0.3 }, spin: { axis: [0, 1, 0], speed: 0.05 } } },
      { model: 'wooden_candlestick', pos: F(0.5, 1.95, 0.4), noFloor: true, scale: 1.2, anim: { bob: { amp: [0, 0.12, 0], freq: 0.3 } } },
    ],
    particles: [{ type: 'fog', count: 8, size: 1.8, color: 0x2a1a30, intensity: 0.5 }],
  },
  {
    // a swarm of ukuleles orbiting a boombox
    id: 'ukeswarm', name: 'Ukulele swarm', sound: 'music_box', sky: 0xffd9b0, ground: 0x4a2a10,
    floor: { tex: 'diagonal_parquet', tile: 2, relief: 0.004 },
    lights: [{ pos: F(0, 3.6, 0), color: 0xfff0d8, intensity: 24 }],
    objects: [{ model: 'boombox', pos: F(0, 0, 0), scale: 2.2, rotY: 0.3 }],
    scatter: [{ model: 'Ukulele_01', count: 16, seed: 9, spread: 0, y: 1.6, noFloor: true, scaleRange: [0.9, 1.3], anim: { orbit: { center: F(0, 1.6, 0), radius: 1.6, speed: 0.6 }, spin: { axis: [0, 0, 1], speed: 1.2 }, bob: { amp: [0, 0.4, 0], freq: 0.5 } } }],
  },
  {
    // the room is tipped: a staircase of ladders climbs into the mirrors
    id: 'ladderclimb', name: 'Ladder climb', sound: 'wind', sky: 0xc8d4e0, ground: 0x3a3a40,
    lights: [{ pos: F(0, 4.0, 0), color: 0xffffff, intensity: 22 }],
    objects: [
      { model: 'wooden_ladder', pos: F(-1.4, 0, -1.4), rot: [0, 0.78, 0], height: 4.4 }, { model: 'wooden_ladder', pos: F(1.4, 0, 1.4), rot: [0, -2.36, 0], height: 4.4 },
      { model: 'wooden_ladder', pos: F(0, 1.6, 0), rot: [PI / 2, 0, 0.78], noFloor: true, height: 4.4 },
      { model: 'wooden_bucket_01', pos: F(0.6, 0, -0.4) }, { model: 'wooden_axe', pos: F(-0.5, 0, 0.6), rotY: 1.1 },
    ],
  },
  {
    // ten thousand fireflies in fog; a single stump to sit on
    id: 'fireflyfog', name: 'Firefly fog', sound: 'crickets', sky: 0x0a1008, ground: 0x030503,
    lights: [{ pos: F(0, 1.0, 0), color: 0x9fff80, intensity: 3 }],
    objects: [{ model: 'tree_stump_01', pos: F(0, 0, 0), scale: 1.4 }],
    particles: [{ type: 'fireflies', count: 500, size: 0.03, color: 0xbfff60, intensity: 3 }, { type: 'fog', count: 12, size: 1.8, color: 0x102010, intensity: 0.6 }],
  },
  {
    // a wine cellar with barrels to the ceiling, all real walls, lit by one lantern
    id: 'cellar', name: 'Cellar', sound: 'cave', sky: 0x3a2a1c, ground: 0x0a0604,
    floor: { tex: 'cobblestone_floor_03', tile: 1.5, relief: 0.04 },
    surfaces: { nz: { tex: 'medieval_blocks_05', tile: 2, relief: 0.03 }, px: { tex: 'medieval_blocks_05', tile: 2, relief: 0.03 }, nx: { tex: 'medieval_blocks_05', tile: 2, relief: 0.03 }, py: { tex: 'medieval_blocks_05', tile: 2, color: 0x6a5a48 } },
    lights: [{ pos: F(0.3, 2.0, 0.6), color: 0xffb060, intensity: 10, flicker: true }],
    objects: [
      ...ring(8, 1.7, 0, 0.3).map((p, i) => ({ model: 'wine_barrel_01', pos: F(p[0], 0, p[2]), rotY: i * 0.8, scale: 1.1 })),
      ...ring(8, 1.7, 0.95, 0.7).map((p, i) => ({ model: 'wine_barrel_01', pos: F(p[0], 0.95, p[2]), rotY: i * 0.8 + 0.4, scale: 1.1, noFloor: true })),
      { model: 'wooden_lantern_01', pos: F(0.3, 1.1, 0.6), noFloor: true }, { model: 'wooden_crate_01', pos: F(0, 0, 0.2), rotY: 0.3 }, { model: 'street_rat', pos: F(-0.6, 0, -0.3), rotY: 2.2 },
    ],
  },
  {
    // a jacaranda in bloom in a white room, petals falling forever
    id: 'jacaranda', name: 'Jacaranda', sound: 'birds', sky: 0xffffff, ground: 0xb0a0c0,
    floor: { tex: 'marble_01', tile: 2, relief: 0.003 },
    lights: [{ pos: F(0, 4.3, 0), color: 0xffffff, intensity: 40 }],
    objects: [{ model: 'jacaranda_tree', pos: F(0, 0, 0), height: 4.4, anim: { sway: { amp: 0.003, freq: 0.7 } } }],
    particles: [{ type: 'petals', count: 400, size: 0.03, color: 0xb48cff }],
  },
  {
    // a tornado of street rats running in a tight circle
    id: 'ratwheel', name: 'Rat wheel', sound: 'rustle', sky: 0x403830, ground: 0x0a0806,
    floor: { tex: 'concrete_floor_02', tile: 3, relief: 0.004 },
    lights: [{ pos: F(0, 3.4, 0), color: 0xd8e0ff, intensity: 16 }],
    scatter: [
      { model: 'street_rat', count: 24, seed: 12, spread: 0, y: 0, scaleRange: [0.9, 1.2], anim: { orbit: { center: F(0, 0, 0), radius: 1.2, speed: 1.3 } } },
      { model: 'street_rat', count: 24, seed: 13, spread: 0, y: 0, scaleRange: [0.9, 1.2], anim: { orbit: { center: F(0, 0, 0), radius: 1.9, speed: -0.9 } } },
    ],
    objects: [{ model: 'wooden_bucket_01', pos: F(0, 0, 0), scale: 1.3 }],
  },
  {
    // a dark red room where every mirror ring is lit by one bare fluorescent tube
    id: 'redtube', name: 'Red tube', sound: 'hum', sky: 0x400000, ground: 0x100000,
    lights: [{ pos: F(0, 4.2, 0), color: 0xff2020, intensity: 28 }],
    objects: [{ model: 'mounted_fluorescent_lights', pos: F(0, 4.45, 0), noFloor: true, scale: 1.4, rot: [PI, 0, 0] }, { model: 'wheelchair_01', pos: F(0.4, 0, 0.3), rotY: 2.5 }],
    particles: [{ type: 'dust', count: 300, size: 0.012, color: 0xff6060, intensity: 1.5 }],
  },
  {
    // the moon room's big sister: boulders floating at every height
    id: 'asteroids', name: 'Asteroids', sound: 'drone', sky: 0x101014, ground: 0x08080a,
    lights: [{ pos: F(2.0, 3.8, -1.5), color: 0xffffff, intensity: 30 }],
    scatter: [{ model: ['boulder_01', 'moon_rock_01', 'namaqualand_boulder_02'], count: 5, seed: 77, spread: 0.42, y: 2.2, noFloor: true, scaleRange: [0.3, 1.4], anim: { spin: { axis: [0.3, 1, 0.2], speed: 0.12 }, bob: { amp: [0, 0.5, 0], freq: 0.15 } } }],
    particles: [{ type: 'sparkle', count: 300, size: 0.015, color: 0xffffff, intensity: 1.5 }],
  },
  {
    // a tea party: a long table, goblets, a set, chairs; all beneath two chandeliers
    id: 'banquet', name: 'Banquet', sound: 'music_box', sky: 0xf4e8d4, ground: 0x4a3a28,
    floor: { tex: 'herringbone_parquet', tile: 2, relief: 0.004 },
    ceiling: { tex: 'white_plaster_02', tile: 3, color: 0xf2ece0 },
    lights: [{ pos: F(-1.2, 3.0, 0), color: 0xffe8c8, intensity: 16 }, { pos: F(1.2, 3.0, 0), color: 0xffe8c8, intensity: 16 }],
    objects: [
      { model: 'wooden_picnic_table', pos: F(0, 0, 0), scale: 1.3 }, { model: 'Chandelier_02', pos: F(-1.2, 2.6, 0), noFloor: true }, { model: 'Chandelier_02', pos: F(1.2, 2.6, 0), noFloor: true },
      { model: 'brass_goblets', pos: F(-0.5, 0.95, 0.1), noFloor: true }, { model: 'tea_set_01', pos: F(0.6, 0.95, -0.1), noFloor: true, scale: 1.1 }, { model: 'food_apple_01', pos: F(0.1, 0.95, 0.25), noFloor: true, scale: 1.3 },
      { model: 'bar_chair_round_01', pos: F(-0.9, 0, 1.0), rotY: PI }, { model: 'bar_chair_round_01', pos: F(0.9, 0, 1.0), rotY: PI }, { model: 'bar_chair_round_01', pos: F(0, 0, -1.0) },
      CAT('persian', 'Sit', F(-1.6, 0, 1.2), 0.9),
    ],
  },
  {
    // snow falling up: a snow room with gravity reversed for the flakes
    id: 'upsnow', name: 'Rising snow', sound: 'snow', sky: 0xe8eef8, ground: 0xb8c4d4,
    floor: { tex: 'snow_floor', tile: 3, relief: 0.02 },
    lights: [{ pos: F(0, 4.0, 0), color: 0xdce8ff, intensity: 26 }],
    objects: [{ model: 'street_lamp_01', pos: F(0.8, 0, -0.6), height: 4.2 }, { model: 'covered_car', pos: F(-0.6, 0, 0.9), rotY: 0.5, scale: 0.75 }],
    particles: [{ type: 'bubbles', count: 700, size: 0.02, color: 0xffffff }],
  },
  {
    // a wall of shelves full of vases and lanterns; three real walls, no floor
    id: 'curio', name: 'Curio', sound: 'clock', sky: 0xe6dccb, ground: 0x3a3026,
    surfaces: { nz: { tex: 'white_plaster_02', tile: 3, color: 0xcfc4b0 }, nx: { tex: 'white_plaster_02', tile: 3, color: 0xcfc4b0 }, px: { tex: 'white_plaster_02', tile: 3, color: 0xcfc4b0 } },
    lights: [{ pos: F(0, 3.6, 0.5), color: 0xfff2e0, intensity: 22 }],
    objects: [
      { model: 'wooden_display_shelves_01', pos: F(0, 0, -2.0), rotY: 0 }, { model: 'wooden_bookshelf_worn', pos: F(-2.0, 0, 0), rotY: PI / 2 }, { model: 'steel_frame_shelves_01', pos: F(2.0, 0, 0), rotY: -PI / 2 },
      { model: 'ceramic_vase_01', pos: F(-0.4, 1.05, -2.0), noFloor: true }, { model: 'ceramic_vase_03', pos: F(0.3, 1.05, -2.0), noFloor: true }, { model: 'antique_ceramic_vase_01', pos: F(0.0, 1.7, -2.0), noFloor: true, scale: 0.8 },
      { model: 'brass_pot_01', pos: F(2.0, 1.1, 0.3), noFloor: true }, { model: 'carved_wooden_elephant', pos: F(2.0, 1.1, -0.3), noFloor: true }, { model: 'wicker_basket_01', pos: F(-2.0, 1.2, 0.2), noFloor: true, scale: 0.8 },
      { model: 'ornate_mirror_01', pos: F(0, 1.3, 0), noFloor: true, scale: 1.3, anim: { spin: { axis: [0, 1, 0], speed: 0.2 } } },
    ],
  },
  {
    // a lion's head on every wall, all breathing fire-coloured light
    id: 'lions', name: 'Lion gates', sound: 'drone', sky: 0x4a2a10, ground: 0x100804,
    floor: { tex: 'large_sandstone_blocks_01', tile: 2, relief: 0.02 },
    lights: [{ pos: F(0, 1.8, 0), color: 0xff9a40, intensity: 18, pulse: { speed: 0.5 } }],
    objects: [
      { model: 'lion_head', pos: F(0, 1.6, -2.2), noFloor: true, scale: 2.4 }, { model: 'lion_head', pos: F(0, 1.6, 2.2), noFloor: true, scale: 2.4, rotY: PI },
      { model: 'lion_head', pos: F(-2.2, 1.6, 0), noFloor: true, scale: 2.4, rotY: PI / 2 }, { model: 'lion_head', pos: F(2.2, 1.6, 0), noFloor: true, scale: 2.4, rotY: -PI / 2 },
      { prim: 'sphere', size: [0.25], pos: F(0, 1.6, 0), noFloor: true, color: 0xff6a20, emissive: 0xff6a20, emissiveIntensity: 3, unlit: true, anim: { bob: { amp: [0, 0.3, 0], freq: 0.5 } } },
    ],
    particles: [{ type: 'embers', count: 200, size: 0.02, color: 0xffa040, intensity: 2 }],
  },
  {
    // the drowned library: shelves of encyclopedias under a metre of water
    id: 'drowned', name: 'Drowned library', sound: 'water', sky: 0x3a5a60, ground: 0x08181c,
    floor: { tex: 'dark_wooden_planks', tile: 2, relief: 0.008 },
    surfaces: { nz: { tex: 'white_plaster_02', tile: 3, color: 0x8aa0a0 } },
    lights: [{ pos: F(0, 4.0, 0), color: 0xc0f0ff, intensity: 28 }],
    objects: [
      { model: 'wooden_bookshelf_worn', pos: F(-1.2, 0, -2.0) }, { model: 'wooden_bookshelf_worn', pos: F(1.2, 0, -2.0) },
      { model: 'book_encyclopedia_set_01', pos: F(0, 0.5, 0.4), noFloor: true, rot: [0.4, 0.3, 0.5], anim: { bob: { amp: [0, 0.05, 0], freq: 0.6 } } },
      { model: 'ArmChair_01', pos: F(0.6, 0, 0.6), rotY: -2.4 },
      { prim: 'water', sizeRel: [1, 1], pos: F(0, 1.0, 0), color: 0x1f5a66, roughness: 0.04, metalness: 0.85, opacity: 0.75, transparent: true, anim: { wave: { amp: 0.02, length: 1.4, speed: 1.0 } } },
    ],
    particles: [{ type: 'bubbles', count: 160, size: 0.025, color: 0xcfefff, boxRel: [0.9, 0.2, 0.9], centerRel: [0, 0.1, 0] }],
  },
  {
    // a kinetic sculpture: three rings of spinning goblets, catching gold light
    id: 'goblets', name: 'Goblet orrery', sound: 'chimes', sky: 0x2a2214, ground: 0x0a0804,
    lights: [{ pos: F(0, 3.2, 0), color: 0xffd080, intensity: 20 }],
    scatter: [
      { model: 'brass_goblets', count: 10, seed: 21, spread: 0, y: 1.2, noFloor: true, scaleRange: [1, 1], anim: { orbit: { center: F(0, 1.2, 0), radius: 0.8, speed: 0.9 } } },
      { model: 'brass_goblets', count: 16, seed: 22, spread: 0, y: 1.8, noFloor: true, scaleRange: [1, 1], anim: { orbit: { center: F(0, 1.8, 0), radius: 1.4, speed: -0.5 } } },
      { model: 'brass_goblets', count: 22, seed: 23, spread: 0, y: 2.5, noFloor: true, scaleRange: [1, 1], anim: { orbit: { center: F(0, 2.5, 0), radius: 1.9, speed: 0.3 } } },
    ],
    objects: [{ prim: 'sphere', size: [0.35], pos: F(0, 1.8, 0), noFloor: true, color: 0xffd080, emissive: 0xffc060, emissiveIntensity: 2.5, unlit: true }],
  },
  {
    // a greenhouse where the ceiling is glass water and the plants are enormous
    id: 'greenhouse', name: 'Giant greenhouse', sound: 'rain', sky: 0xd8f0d0, ground: 0x203818,
    floor: { tex: 'patterned_terracotta_tiling', tile: 1.5, relief: 0.01 },
    lights: [{ pos: F(0, 4.2, 0), color: 0xf0ffe0, intensity: 34 }],
    scatter: [{ model: ['calathea_orbifolia_01', 'anthurium_botany_01', 'pachira_aquatica_01', 'fern_02', 'potted_plant_04'], count: 10, seed: 61, spread: 0.4, scaleRange: [2.2, 3.4], anim: { sway: { amp: 0.004, freq: 0.9 } } }],
    objects: [{ prim: 'water', sizeRel: [1, 1], pos: F(0, 4.5, 0), color: 0xa0d8e0, roughness: 0.02, metalness: 0.5, opacity: 0.5, transparent: true, noFloor: true, anim: { wave: { amp: 0.03, length: 1.0, speed: 1.3 } } }],
    particles: [{ type: 'rain', count: 300, size: 0.01, color: 0xc0e0ff }],
  },
  {
    // cannons facing each other across the room, in a black-and-white world
    id: 'cannons', name: 'Cannon row', sound: 'static', sky: 0xffffff, ground: 0x000000,
    floor: { tex: 'checkered_pavement_tiles', tile: 0.6, relief: 0.004 },
    lights: [{ pos: F(0, 4.0, 0), color: 0xffffff, intensity: 30 }],
    objects: [
      { model: 'cannon_01', pos: F(-1.4, 0, 0), rotY: -PI / 2, scale: 0.9 }, { model: 'cannon_01', pos: F(1.4, 0, 0), rotY: PI / 2, scale: 0.9 },
      { model: 'cannon_01', pos: F(0, 0, -1.4), rotY: 0, scale: 0.9 }, { model: 'cannon_01', pos: F(0, 0, 1.4), rotY: PI, scale: 0.9 },
      { prim: 'sphere', size: [0.18], pos: F(0, 0.9, 0), noFloor: true, color: 0x111111, roughness: 0.3, metalness: 0.9, anim: { bob: { amp: [0, 0.5, 0], freq: 0.9 } } },
    ],
  },
  {
    // a payphone ringing in the rain under a street lamp; nothing else
    id: 'payphone', name: 'Payphone', sound: 'rain', sky: 0x303848, ground: 0x0a0c10,
    floor: { tex: 'cobblestone_floor_01', tile: 2, relief: 0.03, roughness: 0.2 },
    lights: [{ pos: F(0.9, 3.9, -0.6), color: 0xffe0a0, intensity: 24, flicker: true }],
    objects: [{ model: 'korean_public_payphone_01', pos: F(-0.4, 0, 0.2), rotY: 0.6 }, { model: 'street_lamp_01', pos: F(0.9, 0, -0.6), height: 4.2 }],
    particles: [{ type: 'rain', count: 700, size: 0.012, color: 0xb0c0d0 }],
  },
  {
    // two tigers pacing, on a glass floor over a mirror void
    id: 'tigerpair', name: 'Tiger glass', sound: 'rustle', sky: 0x181818, ground: 0x040404,
    lights: [{ pos: F(0, 3.8, 0), color: 0xffffff, intensity: 24 }],
    objects: [
      BIG('tiger', 'Walk', F(1.5, 0, 0), PI, { fps: 24, anim: { orbit: { center: F(0, 0, 0), radius: 1.5, speed: 0.5 } } }),
      BIG('white-tiger', 'Walk', F(-1.5, 0, 0), 0, { fps: 24, phase: 7, anim: { orbit: { center: F(0, 0, 0), radius: 1.5, speed: 0.5 } } }),
      { prim: 'plane', sizeRel: [1, 1], pos: F(0, 0.004, 0), rot: [0, 0, 0], noFloor: true, color: 0xffffff, roughness: 0.02, metalness: 0.9, opacity: 0.25, transparent: true },
    ],
    particles: [{ type: 'dust', count: 200, size: 0.012, color: 0xffffff, intensity: 1 }],
  },
];
