import * as THREE from 'three';
import { RoomRenderer, MAX_CELLS } from './lattice.js';
import { ROOMS } from './rooms.js';
import { WorldMap } from './world.js';
import { playVideos } from './video.js';
import { Ambience } from './sound.js';
import { Viewer } from './viewer.js';
import { VIEWERS, VIEWER_NAMES } from './viewers.js';
import { buildPanel } from './panel.js';

const FT = 0.3048;

const settings = {
  roomSize: 23,
  jumpTo: ROOMS[0].name,
  depth: 16,
  reflect: 0.92, tint: '#ffffff', latency: 0, haze: 0, hazeColor: '#000000',
  previewRange: 1.2, previewStrength: 1,
  structure: { type: 'light', shape: 'square', thickness: 0.003, color: '#ffd9a8', glow: 1.8, joints: 'none', jointSize: 0.07, metalness: 0.6, roughness: 0.45 },
  exposure: 1, ambient: 1, lampStrength: 1,
  viewer: 'none', paused: false, triBudget: 12,
  mode: 'fly', speed: 3, sensitivity: 1, fov: 80, eyeHeight: 1.65,
  sound: true, volume: 0.6,
  pixelRatio: Math.min(window.devicePixelRatio, 2), autoDepth: true, showHud: false,
};

const LOOK_KEYS = ['depth', 'reflect', 'tint', 'latency', 'haze', 'hazeColor', 'exposure', 'ambient', 'lampStrength'];
const DEFAULT_LOOK = JSON.parse(JSON.stringify({ ...Object.fromEntries(LOOK_KEYS.map(k => [k, settings[k]])), structure: settings.structure }));

class App {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    RoomRenderer.renderer = this.renderer;
    if (new URLSearchParams(location.search).has('nowarm')) RoomRenderer.warmGeometry = false;
    if (new URLSearchParams(location.search).has('mute')) settings.sound = false; // silent test runs
    this.renderer.setPixelRatio(settings.pixelRatio);
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.body.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);
    this.camera = new THREE.PerspectiveCamera(settings.fov, innerWidth / innerHeight, 0.03, 2000);
    RoomRenderer.camera = this.camera;
    this.L = settings.roomSize * FT;
    this.uniforms = {
      uL: { value: this.L }, uTime: { value: 0 }, uLatency: { value: 0 },
      uReflect: { value: settings.reflect }, uTint: { value: new THREE.Color(settings.tint) },
      uHaze: { value: 0 }, uHazeColor: { value: new THREE.Color(0) }, uExposure: { value: 1 },
    };
    this.map = new WorldMap(ROOMS.length);
    this.rooms = new Map();           // coord key -> RoomRenderer
    this.coord = [0, 0, 0];
    this.pos = new THREE.Vector3(0, 0, 0); // dead centre of the room
    this.yaw = 0; this.pitch = 0;
    this.keys = new Set();
    this.sound = new Ambience();
    this.viewer = new Viewer();
    this.hud = document.getElementById('hud');
    this.setHud(settings.showHud);
    this.cellBuf = new Float32Array(MAX_CELLS * 4);
    this.frustum = new THREE.Frustum();
    this.projView = new THREE.Matrix4();
    this.clock = new THREE.Clock();
    this.fpsAvg = 60;
    this.budgetScale = 1; this.drawDepth = settings.depth; this.prCeiling = settings.pixelRatio;
    this.lastAuto = 0;
    this.tmpBox = new THREE.Box3();
    this.setupComposite();
    this.gui = buildPanel(settings, this, ROOMS.map(r => r.name));
    this.bindInput();
    addEventListener('resize', () => this.onResize());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.setPaused(true); });
    this.applySettings();
    const q = new URLSearchParams(location.search).get('room'); if (q && ROOMS.some(r => r.name === q)) this.jumpTo(q);
    this.loop();
  }

  // ---------- see-through compositing ----------
  // The room is drawn to one target, the next rooms (seen through a wall) to another, and a
  // full-screen pass blends them per pixel by which wall the view ray leaves through.
  setupComposite() {
    const opts = { type: THREE.HalfFloatType, samples: 4, depthBuffer: true };
    const w = Math.floor(innerWidth * settings.pixelRatio), h = Math.floor(innerHeight * settings.pixelRatio);
    this.mainRT = new THREE.WebGLRenderTarget(w, h, opts);
    this.prevRT = new THREE.WebGLRenderTarget(w, h, opts);
    this.compMat = new THREE.ShaderMaterial({
      uniforms: { tMain: { value: this.mainRT.texture }, tPrev: { value: this.prevRT.texture }, uInvPV: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uHalf: { value: 1 }, uFace: { value: new Float32Array(6) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `
        uniform sampler2D tMain, tPrev; uniform mat4 uInvPV; uniform vec3 uCam; uniform float uHalf; uniform float uFace[6];
        varying vec2 vUv;
        void main() {
          vec4 pNear = uInvPV * vec4(vUv * 2.0 - 1.0, -1.0, 1.0); pNear /= pNear.w;
          vec4 pFar = uInvPV * vec4(vUv * 2.0 - 1.0, 1.0, 1.0); pFar /= pFar.w;
          vec3 d = normalize(pFar.xyz - pNear.xyz);
          vec3 o = uCam;
          float tBest = 1e9; int face = 0;
          for (int a = 0; a < 3; a++) {
            float da = a == 0 ? d.x : a == 1 ? d.y : d.z;
            float oa = a == 0 ? o.x : a == 1 ? o.y : o.z;
            if (abs(da) < 1e-6) continue;
            float s = da > 0.0 ? 1.0 : -1.0;
            float t = (s * uHalf - oa) / da;
            if (t > 0.0 && t < tBest) { tBest = t; face = a * 2 + (s > 0.0 ? 0 : 1); }
          }
          float a = uFace[face];
          vec3 col = mix(texture2D(tMain, vUv).rgb, texture2D(tPrev, vUv).rgb, a);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      depthTest: false, depthWrite: false,
    });
    this.compMat.toneMapped = true;
    this.compScene = new THREE.Scene();
    this.compScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.compMat));
    this.compCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  resizeTargets() {
    const w = Math.floor(innerWidth * settings.pixelRatio), h = Math.floor(innerHeight * settings.pixelRatio);
    this.mainRT.setSize(w, h); this.prevRT.setSize(w, h);
  }

  // ---------- rooms ----------
  key(c) { return `${c[0]},${c[1]},${c[2]}`; }
  roomAt(c) {
    const k = this.key(c);
    let r = this.rooms.get(k);
    if (!r) {
      const spec = ROOMS[this.map.roomIndex(c)];
      r = new RoomRenderer(spec, this.scene, this.uniforms, settings);
      r.coord = c.slice();
      r.build();
      this.rooms.set(k, r);
    }
    return r;
  }
  pruneRooms() {
    if (this.rooms.size <= 16) return;
    const [cx, cy, cz] = this.coord;
    for (const [k, r] of this.rooms) {
      const d = Math.abs(r.coord[0] - cx) + Math.abs(r.coord[1] - cy) + Math.abs(r.coord[2] - cz);
      if (d > 1) { if (this.viewer.room === r) { this.viewer.detach(); this.viewer.room = null; } r.dispose(); this.rooms.delete(k); }
    }
  }
  rebuildAllRooms() {
    for (const r of this.rooms.values()) r.dispose();
    this.rooms.clear();
  }
  setRoomSize() {
    const newL = settings.roomSize * FT;
    this.pos.multiplyScalar(newL / this.L);
    this.L = newL; this.uniforms.uL.value = newL;
    this.rebuildAllRooms();
  }
  jumpTo(name) {
    const idx = ROOMS.findIndex(r => r.name === name);
    if (idx < 0) return;
    this.map.setRoom(this.coord, idx);
    const r = this.rooms.get(this.key(this.coord)); if (r) { if (this.viewer.room === r) { this.viewer.detach(); this.viewer.room = null; } r.dispose(); this.rooms.delete(this.key(this.coord)); }
    this.prevLook = { haze: this.uniforms.uHaze.value, hazeColor: this.uniforms.uHazeColor.value.getHex(), tint: this.uniforms.uTint.value.getHex(), exposure: this.uniforms.uExposure.value };
    this.lookEase = 0;
  }
  // Highest depth (≤ wanted) whose estimated triangle load for the current room fits the budget.
  // Cells scale roughly with depth², so only a few steps are ever tried per frame.
  budgetDepth(wanted) {
    const cur = this.roomAt(this.coord);
    if (!cur.ready || !settings.autoDepth) return wanted;
    const budget = settings.triBudget * 1e6 * this.budgetScale;
    const origin = cur.roomUniforms.uOrigin.value;
    const n = [0, 0, 0, 0];
    let D = wanted;
    for (; D > 2; D--) {
      const count = this.collectCells(origin, D, -1, 0, () => 1, cur.solid);
      n[0] = n[1] = n[2] = n[3] = 0;
      const arr = this.cellBuf;
      for (let c = 0; c < count; c++) { const o = c * 4; n[cur.tierOf(Math.abs(arr[o]) + Math.abs(arr[o + 1]) + Math.abs(arr[o + 2]))]++; }
      if (cur.estimateTris(n) <= budget) break;
    }
    return D;
  }
  setPaused(p) {
    this.paused = p; settings.paused = p;
    this.hud.style.opacity = p ? 0.35 : '';
    document.title = p ? 'Mirror Rooms (paused)' : 'Mirror Rooms';
    if (this.sound) this.sound.setEnabled(settings.sound && !p);
    this.gui.controllersRecursive().forEach(c => { if (c.property === 'paused') c.updateDisplay(); });
  }
  setViewer(name) {
    settings.viewer = name;
    this.viewer.set(VIEWERS.find(v => v.name === name) || VIEWERS[0]);
    this.gui.controllersRecursive().forEach(c => { if (c.property === 'viewer') c.updateDisplay(); });
  }
  nextViewer(step = 1) { const i = VIEWER_NAMES.indexOf(settings.viewer); this.setViewer(VIEWER_NAMES[(i + step + VIEWER_NAMES.length) % VIEWER_NAMES.length]); }
  // Weighted: half the time a cat, a quarter a butterfly, the rest anything else; never the current one.
  randomViewer() {
    const cats = VIEWER_NAMES.filter(n => /\(cat\)|\bcat\b|tabby|siamese|persian|maine coon|calico|tuxedo|sphynx|tiger|leopard|cheetah|lynx/.test(n));
    const flutter = VIEWER_NAMES.filter(n => /butterfly|morpho|moth/.test(n));
    const rest = VIEWER_NAMES.filter(n => n !== 'none' && !cats.includes(n) && !flutter.includes(n));
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    let name; const r = Math.random();
    do { name = r < 0.5 ? pick(cats) : r < 0.75 ? pick(flutter) : pick(rest); } while (name === settings.viewer && VIEWER_NAMES.length > 2);
    this.setViewer(name);
  }
  // D: back to the default look, same room
  resetLook() {
    for (const k of LOOK_KEYS) settings[k] = DEFAULT_LOOK[k];
    Object.assign(settings.structure, DEFAULT_LOOK.structure);
    this.setViewer('none');
    this.wantedDepth = settings.depth;
    this.applySettings(); this.rebuildStructure();
    this.gui.controllersRecursive().forEach(c => c.updateDisplay());
  }
  // R: randomize the look (mirrors, structure, light) but stay in this room
  randomizeLook() {
    const r = Math.random, pick = (a) => a[Math.floor(r() * a.length)], range = (a, b) => a + r() * (b - a);
    const hue = () => { const c = new THREE.Color().setHSL(r(), range(0.3, 0.9), range(0.5, 0.75)); return '#' + c.getHexString(); };
    settings.depth = Math.round(range(4, 24));
    settings.reflect = range(0.6, 0.99);
    settings.tint = r() < 0.45 ? '#ffffff' : hue();
    settings.latency = r() < 0.6 ? 0 : range(0.05, 1.5);
    settings.haze = r() < 0.5 ? 0 : range(0.005, 0.06);
    settings.hazeColor = r() < 0.5 ? '#000000' : hue();
    settings.exposure = range(0.6, 1.6);
    settings.ambient = range(0.4, 1.6);
    settings.lampStrength = range(0.5, 1.8);
    const st = settings.structure;
    st.type = pick(['none', 'light', 'light', 'dark']);
    st.shape = pick(['square', 'round', 'hex']);
    st.thickness = st.type === 'light' ? range(0.001, 0.02) : range(0.02, 0.12);
    st.color = r() < 0.4 ? '#ffd9a8' : hue();
    st.glow = range(0.5, 6);
    st.metalness = range(0.2, 1); st.roughness = range(0.1, 0.8);
    st.joints = r() < 0.7 ? 'none' : pick(['cube', 'sphere']);
    st.jointSize = range(0.03, 0.25);
    this.randomViewer();
    this.wantedDepth = settings.depth;
    this.applySettings(); this.rebuildStructure();
    this.gui.controllersRecursive().forEach(c => c.updateDisplay());
  }
  randomRoom() { this.jumpTo(ROOMS[Math.floor(Math.random() * ROOMS.length)].name); this.gui.controllersRecursive().forEach(c => c.updateDisplay()); }
  setHud(on) { settings.showHud = on; this.hud.style.display = on ? '' : 'none'; this.gui?.controllersRecursive().find(c => c.property === 'showHud')?.updateDisplay(); }
  toggleFullscreen() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
  goHome() { this.coord = [0, 0, 0]; this.pos.set(0, 0, 0); this.yaw = 0; this.pitch = 0; }
  rebuildStructure() { for (const r of this.rooms.values()) if (r.ready) r.rebuildStructure(); }
  setFov() { this.camera.fov = settings.fov; this.camera.updateProjectionMatrix(); }
  setPixelRatio() { this.renderer.setPixelRatio(settings.pixelRatio); this.resizeTargets(); }
  applySettings() {
    if (this.lastSeenDepth !== settings.depth && !this.autoChanging) this.wantedDepth = settings.depth;
    this.lastSeenDepth = settings.depth;
    const u = this.uniforms;
    u.uReflect.value = settings.reflect; u.uLatency.value = settings.latency;
    this.lookEase = 1; this.applyLook(1);
    for (const r of this.rooms.values()) { r.lightScale = settings.lampStrength; r.ambientScale = settings.ambient; if (r.ready) r.applyStructureLight(settings.structure); }
  }
  // a room's own look (spec.look = { haze, hazeColor, tint, exposure }) blends over the panel values
  applyLook(k) {
    const u = this.uniforms, cur = this.rooms.get(this.key(this.coord));
    const look = (cur && cur.spec.look) || {};
    const prev = this.prevLook || {};
    const mixN = (a, b) => a + (b - a) * k, col = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k);
    u.uHaze.value = mixN(prev.haze ?? settings.haze, look.haze ?? settings.haze);
    u.uHazeColor.value.copy(col(prev.hazeColor ?? settings.hazeColor, look.hazeColor ?? settings.hazeColor));
    u.uTint.value.copy(col(prev.tint ?? settings.tint, look.tint ?? settings.tint));
    u.uExposure.value = mixN(prev.exposure ?? settings.exposure, look.exposure ?? settings.exposure);
  }
  onResize() {
    this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
    this.resizeTargets();
  }

  // ---------- input ----------
  bindInput() {
    const el = this.renderer.domElement;
    const start = document.getElementById('start');
    const lock = () => {
      this.sound.start(); playVideos();
      start.classList.add('hidden');
      try { const p = el.requestPointerLock(); if (p && p.catch) p.catch(() => { this.dragLook = true; }); } catch (e) { this.dragLook = true; }
    };
    start.addEventListener('click', lock);
    el.addEventListener('click', () => { if (document.pointerLockElement !== el && !this.dragLook) lock(); });
    document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement !== el) start.classList.remove('hidden'); });
    document.addEventListener('pointerlockerror', () => { this.dragLook = true; start.classList.add('hidden'); });
    let dragging = false;
    el.addEventListener('mousedown', () => { dragging = true; });
    addEventListener('mouseup', () => { dragging = false; });
    document.addEventListener('mousemove', (e) => {
      const locked = document.pointerLockElement === el;
      if (!locked && !(this.dragLook && dragging)) return;
      const s = 0.0022 * settings.sensitivity;
      this.yaw -= e.movementX * s; this.pitch -= e.movementY * s;
      this.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, this.pitch));
    });
    addEventListener('keydown', (e) => { if (e.code === 'Escape' && this.dragLook) start.classList.remove('hidden'); });
    addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (e.code === 'KeyR' && !e.repeat) this.randomizeLook(); if (e.code === 'KeyD' && !e.repeat) this.resetLook(); if (e.code === 'KeyV' && !e.repeat) { if (e.shiftKey) this.nextViewer(1); else this.randomViewer(); } if (e.code === 'KeyP' && !e.repeat) this.setPaused(!this.paused); if (e.code === 'KeyF' && !e.repeat) this.toggleFullscreen(); if (e.code === 'KeyH' && !e.repeat) this.setHud(!settings.showHud); this.keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
  }
  move(dt) {
    const k = this.keys;
    const fwd = (k.has('ArrowUp') || k.has('KeyW') ? 1 : 0) - (k.has('ArrowDown') || k.has('KeyS') ? 1 : 0);
    const side = (k.has('ArrowRight') || k.has('KeyD') ? 1 : 0) - (k.has('ArrowLeft') || k.has('KeyA') ? 1 : 0);
    const upDown = (k.has('Space') || k.has('KeyE') ? 1 : 0) - (k.has('KeyQ') || k.has('KeyC') ? 1 : 0);
    const fast = k.has('ShiftLeft') || k.has('ShiftRight');
    const speed = settings.speed * (fast ? 2.5 : 1) * dt;
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const look = new THREE.Vector3(-sy * cp, sp, -cy * cp);
    const right = new THREE.Vector3(cy, 0, -sy);
    const dir = new THREE.Vector3();
    if (settings.mode === 'fly') dir.addScaledVector(look, fwd); else dir.addScaledVector(new THREE.Vector3(-sy, 0, -cy), fwd);
    dir.addScaledVector(right, side);
    if (settings.mode === 'fly') dir.y += upDown;
    if (dir.lengthSq() > 0) this.pos.addScaledVector(dir.normalize(), speed);
    const h = this.L / 2;
    if (settings.mode === 'walk') this.pos.y = -h + settings.eyeHeight;
    // cross walls: persistent map
    const curRoom = this.rooms.get(this.key(this.coord));
    let solid = (curRoom && curRoom.solid) || {};
    if (settings.mode === 'walk' && solid.nx && solid.px && solid.nz && solid.pz) solid = { ...solid, pz: false }; // never sealed in walk mode
    for (let a = 0; a < 3; a++) {
      const v = a === 0 ? 'x' : a === 1 ? 'y' : 'z';
      // a real floor, wall or ceiling is solid from inside: you can arrive through it, not leave through it
      if (this.pos[v] > h - 0.12 && solid['p' + v]) this.pos[v] = h - 0.12;
      else if (this.pos[v] < -h + 0.12 && solid['n' + v]) this.pos[v] = -h + 0.12;
      if (this.pos[v] > h) { this.pos[v] -= this.L; this.coord[a] += 1; this.onCross(); }
      else if (this.pos[v] < -h) { this.pos[v] += this.L; this.coord[a] -= 1; this.onCross(); }
    }
    this.camera.position.copy(this.pos);
    this.camera.quaternion.setFromEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));
    const vr = this.rooms.get(this.key(this.coord));
    if (vr && vr.ready && this.viewer.room !== vr) this.viewer.attach(vr);
    if (vr && vr.ready) this.viewer.update(this.pos, this.yaw, this.pitch, vr.roomUniforms.uOrigin.value);
  }
  onCross() {
    this.pruneRooms();
    this.prevLook = { haze: this.uniforms.uHaze.value, hazeColor: this.uniforms.uHazeColor.value.getHex(), tint: this.uniforms.uTint.value.getHex(), exposure: this.uniforms.uExposure.value };
    this.lookEase = 0;
    const spec = ROOMS[this.map.roomIndex(this.coord)];
    settings.jumpTo = spec.name;
    this.gui.controllersRecursive().forEach(c => { if (c.property === 'jumpTo') c.updateDisplay(); });
  }

  // ---------- lattice cells ----------
  // Fill this.cellBuf with (i,j,k,fade) for cells of a lattice whose origin is at `origin`,
  // restricted to cells where cell[axis]*sign >= 0 when axis >= 0.
  collectCells(origin, D, axis, sign, fadeFn, solid) {
    const L = this.L, h = L / 2, buf = this.cellBuf, box = this.tmpBox, fr = this.frustum;
    const S = solid || {};
    let n = 0;
    for (let i = S.nx ? 0 : -D; i <= (S.px ? 0 : D); i++) {
      if (axis === 0 && i * sign < 0) continue;
      const ai = Math.abs(i);
      for (let j = S.ny ? 0 : -D + ai; j <= (S.py ? 0 : D - ai); j++) {
        if (axis === 1 && j * sign < 0) continue;
        const aj = Math.abs(j);
        for (let k = S.nz ? 0 : -(D - ai - aj); k <= (S.pz ? 0 : D - ai - aj); k++) {
          if (axis === 2 && k * sign < 0) continue;
          const cx = origin.x + i * L, cy = origin.y + j * L, cz = origin.z + k * L;
          box.min.set(cx - h, cy - h, cz - h); box.max.set(cx + h, cy + h, cz + h);
          if (!fr.intersectsBox(box)) continue;
          const f = fadeFn(i, j, k);
          if (f <= 0.002) continue;
          if (n >= MAX_CELLS) return n;
          const o = n * 4; buf[o] = i; buf[o + 1] = j; buf[o + 2] = k; buf[o + 3] = f; n++;
        }
      }
    }
    return n;
  }

  // ---------- frame ----------
  loop() {
    requestAnimationFrame(() => this.loop());
    if (this.paused) { this.clock.getDelta(); return; }
    const dt = Math.min(this.clock.getDelta(), 0.1);
    const t = this.clock.elapsedTime;
    this.uniforms.uTime.value = t;
    this.move(dt);
    this.camera.updateMatrixWorld();
    this.projView.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.projView);

    const L = this.L, h = L / 2;
    const D = this.budgetDepth(settings.depth);
    // how close to each wall (preview amount per face)
    const near = []; // {axis, sign, a}
    const R = settings.previewRange;
    const cur = this.roomAt(this.coord);
    for (let a = 0; a < 3; a++) {
      const v = a === 0 ? this.pos.x : a === 1 ? this.pos.y : this.pos.z;
      for (const sign of [1, -1]) {
        if (cur.solid && cur.solid[(sign > 0 ? 'p' : 'n') + 'xyz'[a]]) continue; // a real wall: nothing shows through
        const d = h - v * sign;
        if (R > 0 && d < R) { const x = 1 - d / R; near.push({ axis: a, sign, a: settings.previewStrength * x * x * (3 - 2 * x) }); }
      }
    }
    const levels = new Map();
    cur.setOrigin(new THREE.Vector3(0, 0, 0));
    const fadeCur = () => 1;
    let cells = 0;
    if (cur.ready) { const n = this.collectCells(cur.roomUniforms.uOrigin.value, D, -1, 0, fadeCur, cur.solid); cur.setCells(this.cellBuf, n); cells += n; cur.update(t); }
    this.drawDepth = D;
    let curLevel = 1;
    const active = new Set([this.key(this.coord)]);
    for (const nb of near) {
      const c = this.coord.slice(); c[nb.axis] += nb.sign;
      const r = this.roomAt(c);
      active.add(this.key(c));
      const origin = new THREE.Vector3(0, 0, 0); origin.setComponent(nb.axis, nb.sign * L);
      r.setOrigin(origin);
      if (r.ready) {
        const n = this.collectCells(origin, D, nb.axis, nb.sign, () => 1, r.solid);
        r.setCells(this.cellBuf, n); cells += n; r.update(t);
      }
      levels.set(this.key(c), { recipe: r.spec.sound || 'silence', level: nb.a * 0.9 });
      curLevel = Math.min(curLevel, 1 - nb.a * 0.9);
    }
    levels.set(this.key(this.coord), { recipe: cur.spec.sound || 'silence', level: curLevel });
    // preload the other neighbours quietly; hide rooms not in play
    for (let a = 0; a < 3; a++) for (const s of [1, -1]) { const c = this.coord.slice(); c[a] += s; this.roomAt(c); }
    for (const [k, r] of this.rooms) if (!active.has(k) && r.visible) r.setCells(this.cellBuf, 0);
    this.sound.update(levels);

    // pass 1: this room (and its lattice) → mainRT
    const neighbours = [];
    for (const nb of near) { const c = this.coord.slice(); c[nb.axis] += nb.sign; const r = this.rooms.get(this.key(c)); if (r && r.ready) neighbours.push(r); }
    for (const r of neighbours) r.group.visible = false;
    this.renderer.setRenderTarget(this.mainRT);
    this.renderer.render(this.scene, this.camera);
    // pass 2: the rooms seen through the walls → prevRT
    const face = this.compMat.uniforms.uFace.value; face.fill(0);
    if (neighbours.length) {
      cur.group.visible = false;
      for (const r of neighbours) r.group.visible = r.visible;
      for (const nb of near) face[nb.axis * 2 + (nb.sign > 0 ? 0 : 1)] = nb.a;
      this.renderer.setRenderTarget(this.prevRT);
      this.renderer.render(this.scene, this.camera);
      cur.group.visible = cur.visible;
    }
    // composite
    this.compMat.uniforms.uInvPV.value.copy(this.projView).invert();
    this.compMat.uniforms.uCam.value.copy(this.camera.position);
    this.compMat.uniforms.uHalf.value = h;
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.compScene, this.compCam);

    // adaptive budget: the triangle budget is the primary control (it acts before a slow frame is
    // drawn); fps nudges it down when the GPU is slower than the budget assumes, and back up when idle.
    const fps = 1 / Math.max(dt, 1e-3);
    this.fpsAvg += (fps - this.fpsAvg) * 0.05;
    if (this.lookEase < 1) { this.lookEase = Math.min(1, this.lookEase + dt * 0.8); this.applyLook(this.lookEase); }
    if (settings.autoDepth && t - this.lastAuto > 0.5) {
      const cur2 = this.roomAt(this.coord);
      const triBound = cur2.ready && cur2.drawnTris > 0.5 * settings.triBudget * 1e6 * this.budgetScale;
      if (this.fpsAvg < 45) {
        // not triangle-bound (big leafy rooms are fill-bound): drop the render scale first, down to 1×
        if (!triBound && settings.pixelRatio > 1) { settings.pixelRatio = Math.max(1, settings.pixelRatio - 0.25); this.setPixelRatio(); }
        else this.budgetScale = Math.max(0.15, this.budgetScale * (this.fpsAvg < 28 ? 0.6 : 0.8));
        this.lastAuto = t;
      } else if (this.fpsAvg > 57 && t - this.lastAuto > 2.5) {
        if (this.budgetScale < 1) this.budgetScale = Math.min(1, this.budgetScale * 1.25);
        else if (settings.pixelRatio < this.prCeiling) { settings.pixelRatio = Math.min(this.prCeiling, settings.pixelRatio + 0.25); this.setPixelRatio(); }
        this.lastAuto = t;
      }
      this.gui.controllersRecursive().forEach(c => { if (c.property === 'pixelRatio') c.updateDisplay(); });
    }
    if (settings.showHud && (this.frameCount = (this.frameCount || 0) + 1) % 10 === 0) {
      const spec = cur.spec;
      this.hud.innerHTML = `<b>${spec.name}</b> &nbsp; room ${this.coord.join(', ')}<br>${cells} rooms drawn · ${this.drawDepth} bounces · ${Math.round(this.fpsAvg)} fps · ${(cur.triangles / 1000).toFixed(0)}k tris / copy`;
    }
  }
}

window.app = new App();
