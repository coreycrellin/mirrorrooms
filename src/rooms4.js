// Twenty-five underwater rooms: the whole volume reads as water (blue-green haze, caustic light, bubbles), fish everywhere.
const F = (x, y, z) => [x, y, z];
const ring = (n, r, y = 0, phase = 0) => Array.from({ length: n }, (_, i) => { const a = phase + (i / n) * Math.PI * 2; return F(Math.cos(a) * r, y, Math.sin(a) * r); });
const PI = Math.PI;
const column = (pos, h = 4.3, c = 0xb9c0b4) => ([
  { prim: 'cylinder', size: [0.42, h - 0.31], pos: F(pos[0], 0.15, pos[2]), color: c, roughness: 0.8, detail: 40 },
  { prim: 'cylinder', size: [0.6, 0.15], pos: F(pos[0], 0, pos[2]), color: c, roughness: 0.8, detail: 40 },
  { prim: 'box', size: [0.7, 0.16, 0.7], pos: F(pos[0], h - 0.16, pos[2]), color: c, roughness: 0.8 },
]);
// shared water treatment
const SEA = (depthTone = 'mid') => ({
  shallow: { haze: 0.025, hazeColor: '#3fa8bc', tint: '#c8ecf0', exposure: 1.35 },
  mid: { haze: 0.04, hazeColor: '#1c6e86', tint: '#b0dde4', exposure: 1.25 },
  deep: { haze: 0.07, hazeColor: '#0a3a52', tint: '#98c4d2', exposure: 1.15 },
  abyss: { haze: 0.11, hazeColor: '#041424', tint: '#88aabc', exposure: 1.05 },
  green: { haze: 0.045, hazeColor: '#24665a', tint: '#b8e0cc', exposure: 1.25 },
})[depthTone];
const caustic = (pos, color = 0xbfffff, intensity = 26) => ({ pos, color, intensity, flicker: true });
const bubbles = (n = 160, box) => ({ type: 'bubbles', count: n, size: 0.025, color: 0xdff6ff, ...(box ? { boxRel: box } : {}) });
const fish = (n, color, size = 0.09, speed = 1, extra = {}) => ({ type: 'fish', count: n, size, color, speed, ...extra });
const sand = (relief = 0.012, color) => ({ tex: 'sand_02', tile: 2.5, relief, ...(color ? { color } : {}) });
const kelp = (count, seed, spread = 0.42) => ({ model: ['quiver_tree_01', 'fern_02', 'calathea_orbifolia_01'], count: Math.min(count, 8), seed, spread, scaleRange: [1.4, 3.2], color: 0x4f7a3c, anim: { sway: { amp: 0.012, freq: 0.35 } } });

export const ROOMS4 = [
  {
    id: 'reef', name: 'Reef', sound: 'ocean', sky: 0x7fd0d8, ground: 0x1a4a40, look: SEA('shallow'),
    floor: sand(0.015, 0xe8dcbe),
    lights: [caustic(F(0, 4.2, 0), 0xdfffff, 34)],
    scatter: [{ model: ['rock_moss_set_01', 'boulder_01', 'moss_01', 'flower_gazania', 'anthurium_botany_01'], count: 9, seed: 101, spread: 0.42, scaleRange: [0.6, 1.8] }],
    particles: [fish(140, 0xffb040, 0.08, 1.2), fish(90, 0x4090ff, 0.06, 1.6), bubbles(120), { type: 'sparkle', count: 120, size: 0.02, color: 0xffffff, intensity: 1.5 }],
  },
  {
    id: 'kelpforest', name: 'Kelp forest', sound: 'ocean', sky: 0x4fa08a, ground: 0x0a2a20, look: SEA('green'),
    floor: sand(0.01, 0x9aa088),
    lights: [caustic(F(0, 4.3, 0), 0xbfffd8, 30)],
    scatter: [kelp(14, 102)],
    particles: [fish(200, 0xd0e8e0, 0.05, 1.3), bubbles(100), { type: 'dust', count: 300, size: 0.01, color: 0xc0f0d0, intensity: 1 }],
  },
  {
    id: 'wreck', name: 'The wreck', sound: 'cave', sky: 0x2a5a70, ground: 0x061418, look: SEA('deep'),
    floor: sand(0.012, 0x8a8a7a),
    lights: [caustic(F(1.2, 4.0, -0.8), 0xa0e0ff, 26)],
    objects: [
      { model: 'dutch_ship_medium', pos: F(0, 0, 0), rot: [0, 0.4, 0.55], noFloor: false, scale: 1.0 },
      { model: 'treasure_chest', pos: F(-1.4, 0, 1.2), rotY: 0.7, scale: 1.2 }, { model: 'cannon_01', pos: F(1.3, 0, 1.0), rot: [0.3, -1.2, 0.2], scale: 0.7 },
      { model: 'wine_barrel_01', pos: F(1.0, 0, -1.5), rot: [1.4, 0, 0.3] },
    ],
    particles: [fish(160, 0xcfd8e0, 0.06, 1.0), bubbles(140), { type: 'fog', count: 8, size: 2, color: 0x0a2a3a, intensity: 0.5 }],
  },
  {
    id: 'sunkentemple', name: 'Sunken temple', sound: 'drone', sky: 0x3a7a8a, ground: 0x0a2a30, look: SEA('mid'),
    floor: { tex: 'marble_tiles', tile: 1.6, relief: 0.006, color: 0x9fb4b0 },
    lights: [caustic(F(0, 4.3, 0), 0xcfffff, 30)],
    objects: [...ring(8, 1.75, 0, 0.2).flatMap(p => column(p, 4.3, 0xaab8b0)), { model: 'marble_bust_01', pos: F(0, 0, 0), scale: 2.2, rotY: 0.6 }],
    scatter: [{ model: 'moss_01', count: 12, seed: 104, spread: 0.4, scaleRange: [1, 2.2] }],
    particles: [fish(120, 0xffd080, 0.07, 1.1), bubbles(120)],
  },
  {
    id: 'whalesong', name: 'Whale song', sound: 'cave', sky: 0x103a50, ground: 0x030a10, look: SEA('deep'),
    lights: [caustic(F(0, 4.3, 0), 0x80c8ff, 22)],
    objects: [
      { model: 'bronze_whale_statue', pos: F(2.0, 2.4, 0), noFloor: true, scale: 5, rotY: PI, color: 0x6a8a9a, anim: { orbit: { center: F(0, 2.4, 0), radius: 2.0, speed: 0.12 }, bob: { amp: [0, 0.25, 0], freq: 0.2 } } },
    ],
    particles: [fish(300, 0xd8e8f0, 0.04, 1.4), bubbles(200)],
  },
  {
    id: 'jellyfield', name: 'Jelly field', sound: 'drone', sky: 0x0a1a30, ground: 0x02060c, look: SEA('abyss'),
    lights: [{ pos: F(0, 2.4, 0), color: 0xff9fd0, intensity: 10, pulse: { speed: 0.4 } }],
    scatter: [{ prim: 'sphere', size: [0.28], count: 26, seed: 105, spread: 0.42, y: 2.2, noFloor: true, scaleRange: [0.4, 1.4], color: 0xff9fd0, material: { roughness: 0.3, metalness: 0, emissive: 0xff70c0, emissiveIntensity: 1.2, opacity: 0.55 }, transparent: true, anim: { bob: { amp: [0, 0.6, 0], freq: 0.25 }, spin: { axis: [0, 1, 0], speed: 0.3 } } }],
    particles: [{ type: 'orbs', count: 80, size: 0.05, color: 0xff9fd0, intensity: 2 }, bubbles(60)],
  },
  {
    id: 'shallows', name: 'Sunlit shallows', sound: 'water', sky: 0xbfeaf0, ground: 0x3a6a60, look: SEA('shallow'),
    floor: sand(0.02, 0xf0e4c8),
    lights: [caustic(F(0, 4.4, 0), 0xffffff, 40)],
    objects: [{ prim: 'water', sizeRel: [1, 1], pos: F(0, 4.52, 0), color: 0xa8e4f0, roughness: 0.02, metalness: 0.6, opacity: 0.55, transparent: true, noFloor: true, anim: { wave: { amp: 0.05, length: 1.2, speed: 1.4 } } }],
    scatter: [{ model: ['rock_moss_set_01', 'boulder_01'], count: 6, seed: 106, spread: 0.4, scaleRange: [0.5, 1.2] }],
    particles: [fish(220, 0xc0d0d8, 0.05, 1.8), { type: 'sparkle', count: 200, size: 0.02, color: 0xffffff, intensity: 2 }, bubbles(80)],
  },
  {
    id: 'rayshoal', name: 'Rays', sound: 'ocean', sky: 0x5fb0c8, ground: 0x12404a, look: SEA('mid'),
    floor: sand(0.012, 0xd8ccb0),
    lights: [caustic(F(0, 4.3, 0), 0xdfffff, 30)],
    objects: ring(5, 1.5, 1.3).map((p, i) => ({ model: 'bronze_ray_statue', pos: F(p[0], 1.3 + i * 0.35, p[2]), noFloor: true, scale: 1.6, rotY: PI, color: 0x8a98a0, phase: i * 1.3, anim: { orbit: { center: F(0, 1.3 + i * 0.35, 0), radius: 1.5, speed: 0.25 }, bob: { amp: [0, 0.12, 0], freq: 0.35 } } })),
    particles: [fish(100, 0xffffff, 0.05, 1.2), bubbles(100)],
  },
  {
    id: 'abyss', name: 'Abyss', sound: 'heartbeat', sky: 0x020810, ground: 0x000204, look: SEA('abyss'),
    lights: [{ pos: F(0.4, 1.8, 0.2), color: 0x80ffd0, intensity: 6, pulse: { speed: 0.7 } }],
    objects: [{ model: 'lightbulb_01', pos: F(0.4, 1.8, 0.2), noFloor: true, scale: 2, anim: { bob: { amp: [0.2, 0.3, 0.1], freq: 0.3 } } }],
    particles: [fish(40, 0x80ffd0, 0.03, 0.6), { type: 'orbs', count: 30, size: 0.03, color: 0x80ffd0, intensity: 3 }, bubbles(30)],
  },
  {
    id: 'coralcity', name: 'Coral city', sound: 'ocean', sky: 0xffb0c0, ground: 0x4a2a40, look: { haze: 0.03, hazeColor: '#a06a90', tint: '#ffd8e4', exposure: 1.3 },
    floor: sand(0.015, 0xf0d0c8),
    lights: [caustic(F(0, 4.2, 0), 0xfff0ff, 34)],
    scatter: [
      { prim: 'cone', size: [0.3, 1.4], count: 18, seed: 107, spread: 0.42, scaleRange: [0.5, 2], color: 0xff6a8a, material: { roughness: 0.9 }, anim: { sway: { amp: 0.004, freq: 0.6 } } },
      { prim: 'torus', size: [0.3, 0.08], count: 10, seed: 108, spread: 0.4, y: 0.3, scaleRange: [0.6, 1.8], color: 0xffa040, material: { roughness: 0.9 } },
      { prim: 'icosa', size: [0.35], count: 8, seed: 109, spread: 0.4, scaleRange: [0.5, 1.5], color: 0xa060ff, material: { roughness: 0.85 } },
    ],
    particles: [fish(180, 0xffe040, 0.05, 1.5), fish(80, 0x40e0ff, 0.08, 1.0), bubbles(120)],
  },
  {
    id: 'drownedcastle', name: 'Drowned castle', sound: 'cave', sky: 0x2a5a66, ground: 0x08181a, look: SEA('deep'),
    floor: { tex: 'medieval_blocks_05', tile: 2, relief: 0.02, color: 0x7a9a90 },
    surfaces: { nz: { tex: 'medieval_blocks_05', tile: 2, relief: 0.03, color: 0x7a9a90 } },
    lights: [caustic(F(0, 4.2, 0.5), 0xa0e8ff, 26)],
    objects: [{ model: 'large_castle_door', pos: F(0, 0, -2.2), height: 3.6 }, { model: 'kite_shield', pos: F(-1.6, 1.5, -2.2), noFloor: true }, { model: 'gothic_statue', pos: F(1.4, 0, -1.6), rotY: -0.5, color: 0x8a9a94 }, { model: 'wooden_axe', pos: F(0.6, 0, 0.8), rot: [0, 1.2, 1.3] }],
    scatter: [{ model: 'moss_01', count: 10, seed: 110, spread: 0.4, scaleRange: [1, 2] }],
    particles: [fish(120, 0xb0c8d0, 0.06, 1.0), bubbles(120)],
  },
  {
    id: 'bubblecolumn', name: 'Bubble column', sound: 'water', sky: 0x60b8d0, ground: 0x0e3a4a, look: SEA('mid'),
    floor: sand(0.012, 0xc8c0a8),
    lights: [caustic(F(0, 4.3, 0), 0xdfffff, 30)],
    objects: [{ model: 'boulder_01', pos: F(0, 0, 0), scale: 1.4 }],
    particles: [{ type: 'bubbles', count: 900, size: 0.03, color: 0xeaffff, boxRel: [0.16, 1, 0.16], centerRel: [0, 0.5, 0], speed: 1.6 }, fish(120, 0xd0e0e8, 0.05, 1.3)],
  },
  {
    id: 'shipgraveyard', name: 'Ship graveyard', sound: 'cave', sky: 0x1a4050, ground: 0x040c10, look: SEA('deep'),
    floor: sand(0.012, 0x7a7a6a),
    lights: [caustic(F(0, 4.2, 0), 0x90d0ff, 24)],
    objects: [
      { model: 'dutch_ship_medium', pos: F(-1.2, 0, -0.8), rot: [0, 1.1, 1.2], scale: 0.7 }, { model: 'dutch_ship_medium', pos: F(1.3, 0, 1.0), rot: [0.2, -0.6, -0.9], scale: 0.6 },
      { model: 'dutch_ship_medium', pos: F(0.4, 2.6, -1.4), rot: [PI, 0.3, 0], noFloor: true, scale: 0.5 },
    ],
    particles: [fish(140, 0xc0ccd8, 0.05, 1.0), bubbles(120), { type: 'fog', count: 8, size: 2.2, color: 0x082030, intensity: 0.5 }],
  },
  {
    id: 'glassbottom', name: 'Glass bottom', sound: 'ocean', sky: 0x9fd8e8, ground: 0x0a2a3a, look: SEA('shallow'),
    lights: [caustic(F(0, 4.3, 0), 0xffffff, 32)],
    objects: [
      { prim: 'plane', sizeRel: [1, 1], pos: F(0, 2.2, 0), noFloor: true, color: 0xcfeaf0, roughness: 0.02, metalness: 0.8, opacity: 0.3, transparent: true },
      { model: 'wooden_picnic_table', pos: F(0, 2.2, 0), noFloor: true, scale: 1.1 }, { model: 'wooden_stool_01', pos: F(0.9, 2.2, 0.5), noFloor: true },
    ],
    particles: [fish(200, 0xffc040, 0.07, 1.4, { boxRel: [1, 0.45, 1], centerRel: [0, 0.23, 0] }), fish(80, 0x4080ff, 0.1, 0.8, { boxRel: [1, 0.45, 1], centerRel: [0, 0.23, 0] }), bubbles(100, [1, 0.45, 1])],
  },
  {
    id: 'anglerfish', name: 'Lure', sound: 'heartbeat', sky: 0x000408, ground: 0x000000, look: SEA('abyss'),
    lights: [{ pos: F(0, 2.0, 0), color: 0xc0ffe0, intensity: 5, pulse: { speed: 1.2 } }],
    objects: [{ prim: 'sphere', size: [0.1], pos: F(0, 2.0, 0), noFloor: true, color: 0xc0ffe0, emissive: 0xc0ffe0, emissiveIntensity: 6, unlit: true, anim: { bob: { amp: [0.3, 0.2, 0.3], freq: 0.5 } } }],
    particles: [fish(60, 0x203040, 0.12, 0.5), bubbles(20)],
  },
  {
    id: 'seagarden', name: 'Sea garden', sound: 'ocean', sky: 0x60c0b0, ground: 0x103830, look: SEA('green'),
    floor: sand(0.012, 0xc0c8a0),
    lights: [caustic(F(0, 4.3, 0), 0xdfffe8, 32)],
    scatter: [
      { model: ['flower_gazania', 'dandelion_01', 'grass_medium_01', 'shrub_02'], count: 10, seed: 111, spread: 0.42, scaleRange: [1.4, 3], anim: { sway: { amp: 0.01, freq: 0.4 } } },
      { model: 'garden_gnome', count: 3, seed: 112, spread: 0.3, scaleRange: [1, 1.2] },
    ],
    particles: [fish(160, 0xffd0a0, 0.05, 1.3), bubbles(120)],
  },
  {
    id: 'icewater', name: 'Under the ice', sound: 'snow', sky: 0xd8eaf8, ground: 0x1a3a50, look: { haze: 0.035, hazeColor: '#5a8ab0', tint: '#dcefff', exposure: 1.3 },
    ceiling: { tex: 'snow_floor', tile: 3, relief: 0.02, color: 0xcfe4f8 },
    lights: [caustic(F(0, 4.2, 0), 0xe0f4ff, 30)],
    scatter: [{ model: ['boulder_01', 'moon_rock_01'], count: 8, seed: 113, spread: 0.4, scaleRange: [0.5, 1.4], color: 0xa8c0d0 }],
    particles: [fish(120, 0xffffff, 0.05, 1.0), { type: 'snow', count: 150, size: 0.02, color: 0xffffff }, bubbles(80)],
  },
  {
    id: 'pearls', name: 'Pearls', sound: 'chimes', sky: 0x7fb8c8, ground: 0x1a3a44, look: SEA('mid'),
    floor: sand(0.012, 0xe0d8c0),
    lights: [caustic(F(0, 4.2, 0), 0xffffff, 30)],
    scatter: [{ prim: 'sphere', size: [0.22], count: 30, seed: 114, spread: 0.42, y: 1.6, noFloor: true, scaleRange: [0.3, 1.2], color: 0xfff4f0, material: { roughness: 0.15, metalness: 0.2 }, anim: { bob: { amp: [0, 0.8, 0], freq: 0.18 } } }],
    particles: [fish(100, 0xc0e0ff, 0.05, 1.2), bubbles(140), { type: 'sparkle', count: 100, size: 0.02, color: 0xffffff, intensity: 2 }],
  },
  {
    id: 'sunkenlibrary', name: 'Sunken library', sound: 'cave', sky: 0x2a5868, ground: 0x061418, look: SEA('deep'),
    floor: { tex: 'dark_wooden_planks', tile: 2, relief: 0.008, color: 0x6a8a90 },
    surfaces: { nz: { tex: 'white_plaster_02', tile: 3, color: 0x6a8a90 }, px: { tex: 'white_plaster_02', tile: 3, color: 0x6a8a90 } },
    lights: [caustic(F(0, 4.0, 0.3), 0xa0e0ff, 24)],
    objects: [
      { model: 'wooden_bookshelf_worn', pos: F(-1.2, 0, -2.0) }, { model: 'wooden_bookshelf_worn', pos: F(1.2, 0, -2.0) }, { model: 'Shelf_01', pos: F(2.0, 0, 0), rotY: -PI / 2 },
      { model: 'book_encyclopedia_set_01', pos: F(0, 1.4, 0.4), noFloor: true, rot: [0.6, 0.3, 0.9], anim: { bob: { amp: [0, 0.3, 0], freq: 0.2 }, spin: { axis: [0, 1, 0], speed: 0.15 } } },
      { model: 'vintage_grandfather_clock_01', pos: F(0.4, 0, 0.9), rot: [0, 2.6, 0.5] },
    ],
    particles: [fish(100, 0xd0d8d0, 0.05, 1.0), bubbles(100)],
  },
  {
    id: 'moonpool', name: 'Moon pool', sound: 'water', sky: 0x1a3a60, ground: 0x040a14, look: SEA('deep'),
    floor: { tex: 'metal_plate', tile: 1, relief: 0.004, color: 0x6a7a88 },
    lights: [{ pos: F(0, 4.2, 0), color: 0xffffff, intensity: 30 }, { pos: F(0, 0.3, 0), color: 0x40c0ff, intensity: 10, pulse: { speed: 0.5 } }],
    objects: [{ prim: 'water', sizeRel: [1, 1], pos: F(0, 4.5, 0), color: 0x1a4a70, roughness: 0.03, metalness: 0.7, opacity: 0.6, transparent: true, noFloor: true, anim: { wave: { amp: 0.06, length: 1.4, speed: 1.2 } } }, { model: 'steel_frame_shelves_01', pos: F(1.6, 0, -1.4), rotY: 0.3 }, { model: 'metal_toolbox', pos: F(-1.0, 0, 0.8), rotY: 1.1 }],
    particles: [fish(80, 0xc0e0ff, 0.06, 1.0), bubbles(200)],
  },
  {
    id: 'horsesea', name: 'Sea horses', sound: 'ocean', sky: 0x6fb8c8, ground: 0x143a44, look: SEA('mid'),
    floor: sand(0.012, 0xd8d0b8),
    lights: [caustic(F(0, 4.3, 0), 0xdfffff, 30)],
    objects: ring(4, 1.4, 0.9).map((p, i) => ({ model: 'horse_statue_01', pos: F(p[0], 0.9 + i * 0.3, p[2]), noFloor: true, scale: 0.9, color: 0x8aa0a0, rotY: PI, phase: i * 2, anim: { orbit: { center: F(0, 0.9 + i * 0.3, 0), radius: 1.4, speed: 0.3 }, bob: { amp: [0, 0.15, 0], freq: 0.5 } } })),
    particles: [fish(140, 0xffe0a0, 0.05, 1.3), bubbles(100)],
  },
  {
    id: 'tidepool', name: 'Tide pool', sound: 'water', sky: 0xd0f0e8, ground: 0x2a5a50, look: SEA('shallow'),
    floor: { tex: 'cobblestone_floor_03', tile: 1.5, relief: 0.04, color: 0xb8c8b8 },
    lights: [caustic(F(0, 4.4, 0), 0xffffff, 40)],
    scatter: [
      { model: ['rock_moss_set_01', 'boulder_01', 'namaqualand_boulder_02'], count: 5, seed: 115, spread: 0.42, scaleRange: [0.4, 1.2] },
      { prim: 'disc', size: [0.12], count: 20, seed: 116, spread: 0.42, y: 0.01, scaleRange: [0.5, 1.5], color: 0xff7040, material: { roughness: 0.9 } },
    ],
    particles: [fish(80, 0xa0a0a0, 0.03, 2.0, { boxRel: [1, 0.25, 1], centerRel: [0, 0.12, 0] }), { type: 'sparkle', count: 200, size: 0.02, color: 0xffffff, intensity: 2 }, bubbles(60, [1, 0.3, 1])],
  },
  {
    id: 'cathedral', name: 'Sea cathedral', sound: 'drone', sky: 0x3a7a9a, ground: 0x082030, look: SEA('mid'),
    floor: { tex: 'monastery_stone_floor', tile: 2.5, relief: 0.015, color: 0x8aa0a0 },
    lights: [caustic(F(0, 4.3, 0), 0xcfffff, 30)],
    objects: [...ring(6, 1.6, 0).flatMap(p => column(p, 4.4, 0x9ab0aa)), { model: 'lantern_chandelier_01', pos: F(0, 3.0, 0), noFloor: true, scale: 1.4, anim: { bob: { amp: [0.15, 0, 0.1], freq: 0.3 } } }, { model: 'gothic_statue', pos: F(0, 0, 0), scale: 1.6, color: 0x8a9a94 }],
    particles: [fish(160, 0xffd0a0, 0.05, 1.2), bubbles(120), { type: 'dust', count: 200, size: 0.012, color: 0xa0e0ff, intensity: 1.5 }],
  },
  {
    id: 'current', name: 'The current', sound: 'wind', sky: 0x3a8aa0, ground: 0x0a2a34, look: SEA('mid'),
    lights: [caustic(F(0, 4.3, 0), 0xdfffff, 28)],
    scatter: [kelp(10, 117, 0.3)],
    particles: [{ type: 'leaves', count: 300, size: 0.05, color: 0x6a9a70, speed: 2.5 }, fish(400, 0xd8e8f0, 0.04, 2.2), bubbles(120)],
  },
  {
    id: 'catfish', name: 'Catfish', sound: 'purr', sky: 0x7fc0d0, ground: 0x1a3a44, look: SEA('shallow'),
    floor: sand(0.015, 0xe0d4b8),
    lights: [caustic(F(0, 4.3, 0), 0xdfffff, 30)],
    objects: [
      { glb: '/models/cats/maine-coon.glb', clip: 'Idle', pos: F(0.3, 1.4, 0.2), rotY: 0.5, anim: { bob: { amp: [0.1, 0.3, 0.1], freq: 0.3 }, spin: { axis: [0, 1, 0], speed: 0.1 } } },
      { glb: '/models/cats/orange-tabby.glb', clip: 'Run', pos: F(1.5, 2.2, 0), rotY: PI, fps: 24, anim: { orbit: { center: F(0, 2.2, 0), radius: 1.5, speed: 0.8 } } },
    ],
    particles: [fish(240, 0xffb040, 0.07, 1.5), bubbles(160)],
  },
];
