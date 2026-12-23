// Room specs. Positions: [x, heightAboveFloor, z] in metres from the room centre,
// or fractions of the room size when rel: true. Models sit on their base automatically.
import { ROOMS2 } from './rooms2.js';
import { ROOMS3 } from './rooms3.js';
import { ROOMS4 } from './rooms4.js';
const CAT = (breed, clip, pos, rotY = 0, extra = {}) => ({ glb: `/models/cats/${breed}.glb`, clip, pos, rotY, ...extra });
const BIG = (name, clip, pos, rotY = 0, extra = {}) => ({ glb: `/models/big-cats/${name}.glb`, clip, pos, rotY, ...extra });
const WALK = (breed, c, r, speed = 0.4, phase = 0) => ({ glb: `/models/cats/${breed}.glb`, clip: 'Walk', pos: [c[0] + r, c[1], c[2]], rotY: Math.PI, phase, anim: { orbit: { center: c, radius: r, speed } } });
const F = (x, y, z) => [x, y, z];

const BASE = [
  {
    id: 'plant', name: 'A plant in a pot', sound: 'rustle', sky: 0x9aa4b5, ground: 0x2a2521,
    lights: [{ pos: F(0, 3.2, 0), color: 0xfff1dc, intensity: 28 }],
    objects: [{ model: 'potted_plant_01', pos: F(0, 0, 0), height: 1.3, anim: { sway: { amp: 0.004, freq: 1.1 } } }],
  },
  {
    id: 'snow', floor: { tex: 'snow_floor', tile: 3 }, name: 'Snow', sound: 'snow', sky: 0xdfe6f2, ground: 0x6d7580,
    lights: [{ pos: F(0, 4, 0), color: 0xe8f0ff, intensity: 30 }],
    objects: [{ model: 'fir_sapling', pos: F(0.4, 0, -0.6), height: 1.6, anim: { sway: { amp: 0.003, freq: 0.8 } } }, BIG('snow-leopard', 'Idle', F(-0.6, 0, 0.7), 0.6)],
    particles: [{ type: 'snow', count: 2500, size: 0.025, color: 0xffffff, intensity: 1.6 }],
  },
  {
    id: 'fireflies', name: 'Fireflies', sound: 'crickets', sky: 0x151a28, ground: 0x0a0c10,
    lights: [{ pos: F(0, 2.2, 0), color: 0xb9ff8a, intensity: 6 }],
    objects: [{ model: 'grass_medium_01', pos: F(0, 0, 0), scale: 1, anim: { sway: { amp: 0.01, freq: 1.3 } } }],
    scatter: [{ model: 'grass_medium_01', count: 14, seed: 4, spread: 0.4, scaleRange: [0.8, 1.3], anim: { sway: { amp: 0.01, freq: 1.3 } } }],
    particles: [{ type: 'fireflies', count: 180, size: 0.05, color: 0xd4ff7a, intensity: 3 }],
  },
  {
    id: 'water', name: 'Water', sound: 'water', sky: 0x7fb0c8, ground: 0x0b2630,
    lights: [{ pos: F(0, 3.6, 0), color: 0xd8f3ff, intensity: 32 }],
    objects: [{ prim: 'water', sizeRel: [1, 1], pos: F(0, 0.35, 0), color: 0x0f3a4a, roughness: 0.04, metalness: 0.9, anim: { wave: { amp: 0.04, length: 1.6, speed: 1.4 } } }],
    particles: [{ type: 'bubbles', count: 120, size: 0.03, color: 0xcfefff, boxRel: [0.9, 0.08, 0.9], centerRel: [0, 0.04, 0] }],
  },
  {
    id: 'fan', ceiling: { tex: 'white_plaster_02', tile: 3, color: 0xf2efe8 }, floor: { tex: 'wood_floor_worn', tile: 2.5 }, name: 'Ceiling fan', sound: 'fan', sky: 0xb9b3a6, ground: 0x3a332c,
    lights: [{ pos: F(1.2, 3.9, 1.2), color: 0xffe3b8, intensity: 24 }],
    objects: [
      { model: 'ceiling_fan', pos: F(0, 2.9, 0), noFloor: true, scale: 1.1, anim: { spin: { axis: [0, 1, 0], speed: 7, pivot: F(0, 2.9, 0) } } },
      { model: 'Rockingchair_01', pos: F(-1.1, 0, 0.5), rotY: 0.6, anim: { spin: { axis: [1, 0, 0.3], speed: 0, pivot: F(-1.1, 0, 0.5) } } },
    ],
  },
  {
    id: 'bird', name: 'A bird', sound: 'birds', sky: 0xcfe3ff, ground: 0x4a5a3a,
    lights: [{ pos: F(0, 4.2, 0), color: 0xfff8ec, intensity: 30 }],
    objects: [{ model: 'tree_small_02', pos: F(0, 0, 0), height: 3.6, anim: { sway: { amp: 0.002, freq: 0.9 } } }],
    particles: [{ type: 'birds', count: 3, size: 0.16, color: 0x1a1a1a, boxRel: [0.8, 0.4, 0.8], centerRel: [0, 0.65, 0], speed: 1 }],
  },
  {
    id: 'twinkle', name: 'Twinkling lights', sound: 'chimes', sky: 0x1a1724, ground: 0x0c0a10,
    lights: [{ pos: F(0, 2.3, 0), color: 0xffd9a0, intensity: 6, pulse: { speed: 0.7 } }],
    objects: [{ model: 'Chandelier_01', pos: F(0, 3.2, 0), noFloor: true, scale: 0.9 }],
    particles: [{ type: 'sparkle', count: 700, size: 0.03, color: 0xffe2b0, intensity: 4 }],
  },
  {
    id: 'forest', floor: { tex: 'forest_ground_06', tile: 3 }, name: 'Forest', sound: 'birds', sky: 0x9fc3a8, ground: 0x1e2a18,
    lights: [{ pos: F(0, 4.3, 0), color: 0xfff4d6, intensity: 26 }],
    scatter: [{ model: ['pine_sapling_medium', 'fir_sapling', 'fir_tree_01'], count: 7, seed: 11, spread: 0.4, scaleRange: [0.7, 1.2], anim: { sway: { amp: 0.002, freq: 0.7 } } }, { model: ['fern_02', 'shrub_02'], count: 8, seed: 5, spread: 0.45, scaleRange: [0.8, 1.3] }],
    particles: [{ type: 'dust', count: 250, size: 0.015, color: 0xfff2d0, intensity: 1.5 }],
  },
  {
    id: 'rain', name: 'Rain', sound: 'rain', sky: 0x6f7a8a, ground: 0x1a1d22,
    lights: [{ pos: F(0, 4, 0), color: 0xc9d6ea, intensity: 24 }],
    objects: [{ model: 'street_lamp_01', pos: F(0.3, 0, -0.3), scale: 0.6, emissive: 0 }, { prim: 'water', sizeRel: [1, 1], pos: F(0, 0.01, 0), color: 0x14181c, roughness: 0.05, metalness: 0.8, anim: { wave: { amp: 0.004, length: 0.4, speed: 4 } } }],
    particles: [{ type: 'rain', count: 3000, size: 0.012, color: 0xd0dcea }],
  },
  {
    id: 'fire', floor: { tex: 'cobblestone_floor_01', tile: 2 }, name: 'Fire pit', sound: 'fire', sky: 0x2a1a12, ground: 0x120a06,
    lights: [{ pos: F(0, 0.5, 0), color: 0xff8a2a, intensity: 18, flicker: true }],
    objects: [{ model: 'stone_fire_pit', pos: F(0, 0, 0), scale: 1 }],
    particles: [{ type: 'embers', count: 160, size: 0.02, color: 0xff7a1a, intensity: 4, box: [0.7, 2.6, 0.7], center: [0, 0.3, 0] }, { type: 'fog', count: 20, size: 0.6, color: 0x2a1c14, box: [1.2, 2, 1.2], center: [0, 1.3, 0] }],
  },
  {
    id: 'clock', ceiling: { tex: 'white_plaster_02', tile: 3, color: 0xe9e2d2 }, floor: { tex: 'herringbone_parquet', tile: 2 }, name: 'Grandfather clock', sound: 'clock', sky: 0x7a6e60, ground: 0x241e18,
    lights: [{ pos: F(1.5, 3.5, 1), color: 0xffe0b8, intensity: 22 }],
    objects: [{ model: 'vintage_grandfather_clock_01', pos: F(0, 0, 0), rotY: Math.PI }],
  },
  {
    id: 'ship', name: 'A ship', sound: 'seagulls', sky: 0xa9c6dc, ground: 0x12303c,
    lights: [{ pos: F(0, 4.3, 0), color: 0xffffff, intensity: 30 }],
    objects: [{ model: 'dutch_ship_medium', pos: F(0, 0.3, 0), rotY: 0.4, height: 3.4, anim: { bob: { amp: [0, 0.05, 0], freq: 0.7 }, spin: { axis: [1, 0, 0], speed: 0, pivot: F(0, 0.3, 0) } } }, { prim: 'water', sizeRel: [1, 1], pos: F(0, 0.3, 0), color: 0x0c3140, roughness: 0.05, metalness: 0.9, anim: { wave: { amp: 0.05, length: 2.4, speed: 1.1 } } }],
  },
  {
    id: 'horse', name: 'Horse statue', sound: 'drone', sky: 0xc9c2b8, ground: 0x3b3833,
    lights: [{ pos: F(2, 4, -1), color: 0xfff6e8, intensity: 30 }],
    objects: [{ model: 'horse_statue_01', pos: F(0, 0, 0), height: 2.4, anim: { spin: { axis: [0, 1, 0], speed: 0.15, pivot: F(0, 0, 0) } } }],
  },
  {
    id: 'chess', floor: { tex: 'checkered_pavement_tiles', tile: 1.2 }, name: 'Chess', sound: 'music_box', sky: 0x8b8f99, ground: 0x1c1c20,
    lights: [{ pos: F(0, 3, 0), color: 0xffffff, intensity: 24 }],
    objects: [{ model: 'wooden_picnic_table', pos: F(0, 0, 0), scale: 1 }, { model: 'chess_set', pos: F(0, 0.78, 0), scale: 1 }],
  },
  {
    id: 'cat', ceiling: { tex: 'white_plaster_02', tile: 3, color: 0xf0ece4 }, floor: { tex: 'dirty_carpet', tile: 2 }, name: 'Cat', sound: 'purr', sky: 0xd9c9b4, ground: 0x4a3c30,
    lights: [{ pos: F(1, 3.5, 1.5), color: 0xffe9cc, intensity: 26 }],
    objects: [CAT('tuxedo', 'Idle', F(0.2, 0, 0.3), -0.6), { model: 'mid_century_lounge_chair', pos: F(-1.3, 0, -0.4), rotY: 0.9 }, CAT('siamese', 'Sit', F(-1.3, 0.42, -0.4), 0.9, { noFloor: true })],
  },
  {
    id: 'ducks', name: 'Rubber ducks', sound: 'water', sky: 0xbfe6ff, ground: 0x1a5566,
    lights: [{ pos: F(0, 3.8, 0), color: 0xffffff, intensity: 30 }],
    scatter: [{ model: 'rubber_duck_toy', count: 25, seed: 9, spread: 0.4, y: 0.32, scaleRange: [1, 1.3], anim: { bob: { amp: [0, 0.03, 0], freq: 1.4 } } }],
    objects: [{ prim: 'water', sizeRel: [1, 1], pos: F(0, 0.32, 0), color: 0x1f7f9a, roughness: 0.05, metalness: 0.8, anim: { wave: { amp: 0.02, length: 0.9, speed: 1.8 } } }],
  },
  {
    id: 'lamp', floor: { tex: 'concrete_floor_02', tile: 3 }, name: 'One bulb', sound: 'hum', sky: 0x2a2620, ground: 0x0e0c0a,
    lights: [{ pos: F(0, 2.4, 0), color: 0xffd79a, intensity: 14, flicker: true }],
    objects: [{ model: 'pull_chain_light_socket', pos: F(0, 2.6, 0), noFloor: true, scale: 1, emissive: 0xffd080, emissiveIntensity: 1.5 }],
  },
  {
    id: 'moon', floor: { tex: 'sand_02', tile: 3, color: 0x8a8a90 }, name: 'Moon rocks', sound: 'drone', sky: 0x202430, ground: 0x08090c,
    lights: [{ pos: F(-2, 4, 2), color: 0xbfd0ff, intensity: 30 }],
    scatter: [{ model: 'moon_rock_01', count: 12, seed: 3, spread: 0.42, scaleRange: [0.5, 1.6] }],
    particles: [{ type: 'sparkle', count: 400, size: 0.012, color: 0xffffff, intensity: 2 }],
  },
  {
    id: 'balloons', name: 'Balloons', sound: 'chimes', sky: 0xffe9f0, ground: 0x6a4b55,
    lights: [{ pos: F(0, 4.2, 0), color: 0xffffff, intensity: 30 }],
    scatter: [{ prim: 'sphere', size: [0.35], count: 30, seed: 21, spread: 0.42, y: 2.2, scaleRange: [0.8, 1.3], material: { roughness: 0.25 }, color: 0xff3b5c, anim: { bob: { amp: [0.05, 0.12, 0.05], freq: 0.6 } } }, { prim: 'sphere', size: [0.35], count: 20, seed: 22, spread: 0.42, y: 1.8, scaleRange: [0.8, 1.3], material: { roughness: 0.25 }, color: 0x3b7bff, anim: { bob: { amp: [0.05, 0.1, 0.05], freq: 0.5 } } }],
  },
  {
    id: 'jungle', name: 'Jungle', sound: 'rustle', sky: 0x8fbf8a, ground: 0x15230f,
    lights: [{ pos: F(0, 4.3, 0), color: 0xfff6dd, intensity: 26 }],
    scatter: [{ model: ['pachira_aquatica_01', 'calathea_orbifolia_01', 'anthurium_botany_01', 'potted_plant_02', 'potted_plant_04'], count: 16, seed: 31, spread: 0.44, scaleRange: [0.9, 1.5], anim: { sway: { amp: 0.004, freq: 1 } } }],
    particles: [{ type: 'dust', count: 200, size: 0.012, color: 0xf0ffd0 }],
  },
  {
    id: 'petals', name: 'Falling petals', sound: 'wind', sky: 0xf6dfe6, ground: 0x4b3a40,
    lights: [{ pos: F(0, 4, 0), color: 0xfff0f4, intensity: 28 }],
    objects: [{ model: 'jacaranda_tree', pos: F(0, 0, 0), height: 4.2 }],
    particles: [{ type: 'petals', count: 600, size: 0.035, color: 0xf2a6c9 }],
  },
  {
    id: 'tv', ceiling: { tex: 'grey_plaster', tile: 2.5, color: 0xb9b6ae }, floor: { tex: 'old_linoleum_flooring_01', tile: 1.5 }, name: 'Television static', sound: 'static', sky: 0x3a4a5a, ground: 0x101418,
    lights: [{ pos: F(0, 0.6, 0.6), color: 0x9fc4ff, intensity: 8, flicker: true }],
    objects: [{ model: 'Television_01', pos: F(0, 0, 0), rotY: Math.PI, scale: 1 }],
  },
  {
    id: 'boombox', floor: { tex: 'rubber_tiles', tile: 1 }, name: 'Boombox', sound: 'music_box', sky: 0xaa8ec4, ground: 0x241a30,
    lights: [{ pos: F(1, 3, 1), color: 0xffc8ff, intensity: 22, pulse: { speed: 2 } }],
    objects: [{ model: 'boombox', pos: F(0, 0, 0), rotY: 0.3, scale: 1.2, anim: { bob: { amp: [0, 0.01, 0], freq: 8 } } }],
  },
  {
    id: 'cannon', name: 'Cannon', sound: 'seagulls', sky: 0xb0b8c4, ground: 0x2b2a28,
    lights: [{ pos: F(-1.5, 4, 1), color: 0xfff4dc, intensity: 28 }],
    objects: [{ model: 'cannon_01', pos: F(0, 0, 0), rotY: 0.8 }],
  },
  {
    id: 'bust', floor: { tex: 'marble_tiles', tile: 1.5 }, name: 'Marble bust', sound: 'drone', sky: 0xe3dfd6, ground: 0x4a4540,
    lights: [{ pos: F(1.5, 3.6, 1.5), color: 0xffffff, intensity: 32 }],
    objects: [{ model: 'marble_bust_01', pos: F(0, 0, 0), rotY: -0.3, height: 1.8, anim: { spin: { axis: [0, 1, 0], speed: 0.1, pivot: F(0, 0, 0) } } }],
  },
  {
    id: 'whale', name: 'Whale', sound: 'ocean', sky: 0x5f94b8, ground: 0x08202c,
    lights: [{ pos: F(0, 4.3, 0), color: 0xcfe8ff, intensity: 30 }],
    objects: [{ model: 'bronze_whale_statue', pos: F(0, 1.2, 0), noFloor: true, height: 1.6, anim: { bob: { amp: [0, 0.15, 0], freq: 0.5 }, orbit: { center: F(0, 0, 0), radius: 1, speed: 0.25 } } }],
    particles: [{ type: 'bubbles', count: 200, size: 0.025, color: 0xd6f0ff }, { type: 'fish', count: 12, size: 0.14, color: 0x9cc4d8, boxRel: [0.8, 0.5, 0.8], centerRel: [0, 0.45, 0] }],
  },
  {
    id: 'rats', name: 'Rats', sound: 'cave', sky: 0x3a3832, ground: 0x0e0d0b,
    lights: [{ pos: F(0, 3.2, 0), color: 0xc8c0a8, intensity: 10 }],
    objects: [{ model: 'wine_barrel_01', pos: F(0.6, 0, -0.6), rotY: 0.4 }, { model: 'wooden_ladder', pos: F(-1.4, 0, 0.9), rotY: 1.2 }],
    scatter: [{ model: 'street_rat', count: 6, seed: 44, spread: 0.4, scaleRange: [0.9, 1.2], anim: { orbit: { center: [0, 0, 0], radius: 1, speed: 0.6 } } }],
  },
  {
    id: 'spinning', floor: { tex: 'old_wood_floor', tile: 2 }, name: 'Spinning wheel', sound: 'music_box', sky: 0xd8c8b0, ground: 0x3a2c22,
    lights: [{ pos: F(1.5, 3, 1), color: 0xffe2bd, intensity: 22 }],
    objects: [{ model: 'spinning_wheel_01', pos: F(0, 0, 0), rotY: 0.5 }],
  },
  {
    id: 'orbs', name: 'Floating orbs', sound: 'drone', sky: 0x101018, ground: 0x050508,
    lights: [{ pos: F(0, 2.5, 0), color: 0x9ab8ff, intensity: 5 }],
    particles: [{ type: 'orbs', count: 40, size: 0.12, color: 0x7fa6ff, intensity: 2.5 }],
    scatter: [{ prim: 'sphere', size: [0.3], count: 16, seed: 2, spread: 0.4, y: 2, scaleRange: [0.5, 1.5], color: 0x202030, material: { roughness: 0.1, metalness: 1 }, anim: { bob: { amp: [0, 0.2, 0], freq: 0.4 } } }],
  },
  {
    id: 'gnomes', floor: { tex: 'sparse_grass', tile: 3 }, name: 'Garden gnomes', sound: 'birds', sky: 0xbfe0a0, ground: 0x2e3a1a,
    lights: [{ pos: F(0, 4.2, 0), color: 0xfff8e0, intensity: 28 }],
    scatter: [{ model: 'garden_gnome', count: 18, seed: 77, spread: 0.42, scaleRange: [0.9, 1.3] }, { model: ['flower_gazania', 'dandelion_01'], count: 20, seed: 78, spread: 0.45, scaleRange: [1, 1.5] }],
  },
  {
    id: 'reading', ceiling: { tex: 'dark_wooden_planks', tile: 2, color: 0x9a8670 }, floor: { tex: 'dark_wooden_planks', tile: 2 }, name: 'Reading corner', sound: 'clock', sky: 0xc9b89a, ground: 0x2a2219,
    lights: [{ pos: F(-0.5, 1.4, 0.5), color: 0xffd9a6, intensity: 14 }],
    objects: [{ model: 'ArmChair_01', pos: F(0, 0, 0), rotY: -0.7 }, CAT('british-shorthair', 'Sit', F(1.0, 0, 1.2), -0.3), { model: 'vintage_oil_lamp', pos: F(1.0, 0, 0.6), scale: 1 }, { model: 'wicker_basket_01', pos: F(-1.2, 0, 0.9), rotY: 0.3 }],
  },
  {
    id: 'ladders', name: 'Ladders', sound: 'cave', sky: 0x9ea4ac, ground: 0x202326,
    lights: [{ pos: F(0, 4.3, 0), color: 0xffffff, intensity: 28 }],
    scatter: [{ model: 'wooden_ladder', count: 9, seed: 12, spread: 0.4, scaleRange: [0.8, 1.4] }],
  },
  {
    id: 'bananas', floor: { tex: 'square_tiles_03', tile: 1 }, name: 'Fruit', sound: 'bees', sky: 0xfff0c0, ground: 0x4a3a1a,
    lights: [{ pos: F(0, 3.5, 0), color: 0xfff2d2, intensity: 28 }],
    objects: [{ model: 'wooden_picnic_table', pos: F(0, 0, 0) }],
    scatter: [{ model: ['bananas', 'food_apple_01'], count: 14, seed: 55, spread: 0.12, y: 0.78, scaleRange: [1, 1.3] }],
  },
  {
    id: 'chalk', ceiling: { tex: 'white_plaster_02', tile: 3, color: 0xe4e0d6 }, floor: { tex: 'laminate_floor_02', tile: 2 }, name: 'Chalkboard', sound: 'hum', sky: 0x8a9480, ground: 0x1c1f1a,
    lights: [{ pos: F(0, 3.8, 1), color: 0xf4f8ff, intensity: 26 }],
    objects: [{ model: 'standing_chalkboard_01', pos: F(0, 0, 0), rotY: 0.2 }, { model: 'wheelchair_01', pos: F(1.6, 0, 0.8), rotY: -2 }],
  },
  {
    id: 'cinema', ceiling: { tex: 'painted_concrete', tile: 2.5, color: 0x5a5652 }, floor: { tex: 'dirty_carpet', tile: 2 }, name: 'Projector', sound: 'film', sky: 0x2a2a32, ground: 0x0a0a0d,
    lights: [{ pos: F(0, 1.2, 1), color: 0xfff2d2, intensity: 10, flicker: true }],
    objects: [{ model: 'filmstrip_projector_8mm', pos: F(0, 0.9, 1), noFloor: true, rotY: Math.PI }, { prim: 'box', size: [0.4, 0.9, 0.4], pos: F(0, 0, 1), color: 0x222222, roughness: 0.6 }, { prim: 'plane', size: [3.2, 2.4], pos: F(0, 1.0, -2.05), rot: [Math.PI / 2, 0, 0], color: 0xffffff, video: '/video/his_girl_friday.mp4', noFloor: true }, { prim: 'box', size: [3.5, 2.7, 0.04], pos: F(0, 0.85, -2.1), color: 0x111111, roughness: 0.9, noFloor: true }],
  },
  {
    id: 'lanterns', name: 'Lanterns', sound: 'chimes', sky: 0x3a2a30, ground: 0x120c10,
    lights: [{ pos: F(0, 2.2, 0), color: 0xff9a4a, intensity: 10, flicker: true }],
    scatter: [{ model: 'chinese_chandelier', count: 7, seed: 8, spread: 0.4, y: 2.6, noFloor: true, scaleRange: [0.5, 0.8], anim: { bob: { amp: [0.02, 0.02, 0.02], freq: 0.7 } } }],
    particles: [{ type: 'sparkle', count: 200, size: 0.02, color: 0xffb070, intensity: 3 }],
  },
  {
    id: 'darts', floor: { tex: 'wood_floor_deck', tile: 2 }, name: 'Dartboard', sound: 'hum', sky: 0x6a5a48, ground: 0x1e1812,
    lights: [{ pos: F(0, 3, 1.5), color: 0xffe9c8, intensity: 24 }],
    objects: [{ model: 'dartboard', pos: F(0, 1.6, -2.2), noFloor: true, scale: 1 }, { model: 'bar_chair_round_01', pos: F(1.2, 0, 0.5), rotY: 0.4 }],
  },
  {
    id: 'fluorescent', ceiling: { tex: 'grey_plaster', tile: 2.5, color: 0xdcdcd8 }, floor: { tex: 'garage_floor', tile: 3 }, name: 'Fluorescent', sound: 'hum', sky: 0xd0ffe8, ground: 0x203028,
    lights: [{ pos: F(0, 4, 0), color: 0xd8ffe8, intensity: 30 }],
    objects: [{ model: 'mounted_fluorescent_lights', pos: F(0, 4.2, 0), noFloor: true, emissive: 0xffffff, emissiveIntensity: 2 }],
    particles: [{ type: 'dust', count: 300, size: 0.01, color: 0xd0ffe8 }],
  },
  {
    id: 'suitcases', floor: { tex: 'grey_tiles', tile: 1.2 }, name: 'Suitcases', sound: 'clock', sky: 0xb49a7a, ground: 0x2a2018,
    lights: [{ pos: F(0, 3.6, 0), color: 0xffe7c4, intensity: 24 }],
    scatter: [{ model: 'vintage_suitcase', count: 14, seed: 19, spread: 0.4, scaleRange: [0.9, 1.3] }],
  },
  {
    id: 'ukulele', floor: { tex: 'diagonal_parquet', tile: 2 }, name: 'Ukulele', sound: 'music_box', sky: 0xffdfb0, ground: 0x4a3620,
    lights: [{ pos: F(1, 3.2, 1), color: 0xfff0d0, intensity: 24 }],
    objects: [{ model: 'Ukulele_01', pos: F(0, 1.2, 0), noFloor: true, anim: { spin: { axis: [0, 1, 0], speed: 0.4, pivot: F(0, 1.2, 0) }, bob: { amp: [0, 0.08, 0], freq: 0.6 } } }, { model: 'wooden_stool_01', pos: F(0, 0, 0) }],
  },
  {
    id: 'treasure', name: 'Treasure', sound: 'cave', sky: 0x3a2e1a, ground: 0x0e0a04,
    lights: [{ pos: F(0, 0.8, 0), color: 0xffc040, intensity: 10, flicker: true }],
    objects: [{ model: 'treasure_chest', pos: F(0, 0, 0), rotY: 0.5 }],
    particles: [{ type: 'sparkle', count: 150, size: 0.02, color: 0xffd060, intensity: 3, box: [1.5, 1.2, 1.5], center: [0, 0.5, 0] }],
  },
];

export const ROOMS = [...BASE, ...ROOMS2, ...ROOMS3, ...ROOMS4];

// No room may be inescapable: at least one face has to stay a mirror. (Walk mode cannot use the floor or ceiling,
// so in walk mode at least one wall must stay open too; the engine opens one if a spec seals all four walls.)
for (const r of ROOMS) {
  const faces = { ...(r.surfaces || {}) };
  if (r.floor) faces.ny = true; if (r.ceiling) faces.py = true;
  const sealed = ['nx', 'px', 'ny', 'py', 'nz', 'pz'].filter(f => faces[f]);
  if (sealed.length === 6) throw new Error(`room "${r.name}" seals all six faces`);
}
