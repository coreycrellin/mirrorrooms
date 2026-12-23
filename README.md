# Mirror Rooms

First-person browser game: you are inside a cube whose six faces are all mirrors. Each wall you pass through is a different room. Built for Corey Crellin with input from Brian Harms, Dec 2026.

## Run

    cd ~/Desktop/Everything/mirror-rooms
    npm run dev        # http://localhost:8920  (launch config "mirror-rooms")

Click to enter. Mouse looks (pointer lock; falls back to click-drag if the browser refuses the lock). Arrow keys or WASD move, Space/E up, Q/C down, Shift = fast, Esc frees the mouse.

## How the mirrors work

A box of six mirrors is mathematically identical to an infinite grid of flipped copies of the room. The engine draws that grid directly (`src/lattice.js`): every object is an instanced mesh whose per-instance attribute is the lattice cell `(i, j, k, fade)`. The vertex shader mirrors room-space positions by `(-1)^i, (-1)^j, (-1)^k` and offsets by `cell * L`. Lighting is computed in room space (`src/shader.js`), so each copy shades exactly like the real room, which is what a true reflection does. Depth = |i|+|j|+|k| = number of bounces; reflectivity and tint are raised to that power. The latency slider shows cell at depth d at time `t - d * latency`, so every ring of copies lags the last (Brian Harms' idea). Particles (`src/particles.js`) are pure functions of (seed, time), so they get the same treatment.

Models beyond 1 bounce use meshoptimizer-simplified copies (20 % and 4 % of triangles).

## World

Persistent 3D map (`src/world.js`): room coordinate -> room index, adjacent rooms always differ, `(0,0,0)` is the plant room. The wall you came through takes you back. As you approach a wall the next room fades in through it (dithered, no sorting).

One fixed "down". Going up through the ceiling means rising into the next room through its floor.

## Rooms

`src/rooms.js` + `src/rooms2.js`: 60 rooms, about half with real (non-mirror) floors (`floor: { tex, tile }`, Poly Haven PBR textures in `public/textures/<id>/`, fetched with `tools/fetch-textures.py`), some with real walls carrying art and shelves (`surfaces: { nz: {...}, px: {...} }`). A real face culls every lattice cell beyond it, so the stacking happens only through the mirror faces. Cultural rooms: Egypt, Rome, China, Japan, Tibet, India, Morocco, Castle, Greece, Norse hall, Namaqualand, Seoul, Aztec, Persia, Zen garden; plus Library, Gallery, Workshop, Kitchen shelves. Positions are `[x, heightAboveFloor, z]` in metres from the room centre, or fractions of the room size with `rel: true`. Models (CC0, Poly Haven) live in `public/models/<id>/`; fetch more with `python3 -I tools/fetch-models.py <id>` (list in `tools/models.txt`). Animation per object: `spin`, `bob`, `orbit`, `sway`, `wave`. Particles: snow, rain, fireflies, dust, embers, bubbles, leaves, petals, feathers, sparkle, fog, birds, fish, orbs. Sound per room: a procedural Web Audio recipe name from `src/sound.js`.

## Cats

Twelve cat breeds and six big cats from vinish.dev (CC BY 4.0, credit: vinish.dev) in `public/models/cats/` and `public/models/big-cats/`, rigged with Idle / Walk / Trot / Run / Sit / Meow (big cats: Roar). `loadAnimated()` in `src/assets.js` bakes one clip into a vertex-animation texture (positions + normals per frame), so every lattice copy plays it at its own lagged time with no skinning. Room spec: `{ glb: '/models/cats/calico.glb', clip: 'Sit', pos, rotY }`; a walking cat is the Walk clip plus an `orbit` animation (model forward is +z, so `rotY: Math.PI` at the orbit's +x start).

## Next-room see-through

The current room is rendered to one target, the rooms beyond nearby walls to another, and a full-screen pass blends them per pixel by which wall the view ray leaves through (no dither, no sorting).

## You are something

`src/viewers.js` holds 118 viewer bodies (eye, camera, binoculars, butterfly, hummingbird, bee, jellyfish, octopus, cats, big cats, chinese lantern, drone, UFO, rocket, soap bubble, disco ball, and so on), built from primitives and models, centred on the camera facing the look direction. `src/viewer.js` draws the chosen body in the current room's lattice with the home cell hidden (`uHideHome`), so you see yourself only in the mirrors, with exact parallax, and never block your own view. Pick in the panel ("You are"), cycle with V (shift-V back), R randomizes it with the look, D returns to none. A `flap` animation (oscillating rotation about an axis) was added to the shader for wings, tails and tentacles.

## Underwater rooms and per-room look

`src/rooms4.js`: 25 underwater rooms. A room spec may carry `look: { haze, hazeColor, tint, exposure }`, which eases in over about a second when you enter and overrides the panel's values while you are there (`applyLook` in main.js). The water treatment is blue-green haze, flickering caustic light, bubbles and fish particles.

## More rooms

`src/rooms3.js`: 30 rooms that push scale, motion and light (pendulum chandelier, lantern spiral, night sea, inverted grove, giant chess, whale overhead, cellar, rat wheel, goblet orrery, tiger glass, and so on). 117 rooms in all. No room seals all six faces (checked at load); in walk mode a room with four real walls keeps +z open.

## Floors with relief

Real faces use parallax occlusion mapping from each texture's displacement map (`disp.jpg`, fetched by `tools/fetch-textures.py`), with `relief` in metres per face (default 0.03; `relief: 0` turns it off). Textures tile by `tile` metres per repeat via `uUvRepeat` in the shader. Real faces are solid from inside: you can enter through one from the mirror side but not leave through it.

## Performance

LOD tiers are built in a Web Worker (`src/lod-worker.js`, meshoptimizer simplify + prune) and cached in IndexedDB (`mirror-rooms-lods`), so a room costs only its first visit. Four tiers by reflection depth; rooms over 2M triangles never draw full detail, rooms over 250k shift one tier nearer. Each frame has a triangle budget (panel: budget, default 12M): bounces step down from the depth you chose (default 16, the ceiling) until the room's instanced triangles fit, and the HUD shows how many are drawn. Below 45 fps the render scale drops first, then the budget shrinks; both climb back when the frame rate recovers. Geometry and textures are warmed on the GPU before a room is added, so entering a heavy room doesn't stall. P pauses rendering (also automatic when the tab is hidden), so a second copy in another browser costs nothing.

## Keys and the map

F toggles fullscreen, H shows the stats readout (hidden by default), P pauses rendering. V picks a random viewer body (half the time a cat, a quarter a butterfly or moth), shift-V steps to the next one, D returns to no body. `R` randomizes the look (mirrors, structure, light) in place. The world map is re-seeded on every reload: the start room is always the plant, every other room's neighbours are a fresh shuffle, and the map stays persistent for the session. The Projector room plays *His Girl Friday* (1940, public domain, from the Internet Archive) from `public/video/` as a video texture, with its soundtrack in the room mix.

## Control panel

Room size, which room this is, random room, home. Mirrors: bounces visible, reflectivity, tint per bounce, latency, haze, see-through range and strength. Structure: none / light strips / dark beams, beam shape, thickness, color, glow, metalness, roughness, corner joints. Light: exposure, ambient, lamps. Movement: fly/walk, speed, sensitivity, FOV, eye height. Sound. Performance: render scale, auto bounce reduction.

## Build and publish

Dev serves the full-size originals in `public/` (3.7 GB, mostly trees). The site ships a shrunk copy, `public-web/`, made by `node --max-old-space-size=20000 tools/shrink-assets.mjs`: each model simplified to the 350k-triangle tier-0 cap and saved as one .glb with WebP textures, floor textures resized, the movie re-encoded to 24 fps (~99 MB). `npm run build` writes `docs/` with base path `/mirrorrooms/`. The repo is github.com/coreycrellin/mirrorrooms, served by GitHub Pages from `docs/`, and naturalpattern.design/mirrorrooms is a Vercel rewrite (in `waterdesign/vercel.json`) onto it. Publish = build, commit `docs/`, push.

## Not done yet

- Non-cube rooms (triangle rooms tile and could reuse this engine; pentagon/hexagon/dome/icosahedron need a bounce-limited recursive renderer).
- Gravity-flip option (floor becomes the wall you crossed).
- Room editor.
