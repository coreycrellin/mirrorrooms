// RoomRenderer: draws one room's contents in every visible lattice cell.
import * as THREE from 'three';
import { makeLatticeMaterial, MAX_LIGHTS } from './shader.js';
import { loadModel, loadAnimated, primitive, buildLods } from './assets.js';
import { getVideo } from './video.js';
import { asset } from './paths.js';
import { ParticleSystem } from './particles.js';
import { buildStructure } from './structure.js';

const texLoader = new THREE.TextureLoader();
const texCache = new Map();
function floorTex(id, name, srgb) {
  const k = id + '/' + name;
  if (!texCache.has(k)) {
    let done; const loaded = new Promise(r => { done = r; });
    const t = texLoader.load(asset(`textures/${id}/${name}.jpg`), done, undefined, done);
    t.userData.loaded = loaded;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    texCache.set(k, t);
  }
  return texCache.get(k);
}

export const MAX_CELLS = 24000;

// Seeded RNG for scatter layouts
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class RoomRenderer {
  static renderer = null; static camera = null; static warmTarget = null; static warmMat = null; static warmGeometry = true;
  constructor(spec, scene, sceneUniforms, settings) {
    this.spec = spec;
    this.scene = scene;
    this.settings = settings;
    this.group = new THREE.Group();
    this.group.frustumCulled = false;
    this.cellAttr = new THREE.InstancedBufferAttribute(new Float32Array(MAX_CELLS * 4), 4);
    this.cellAttr.setUsage(THREE.DynamicDrawUsage);
    // LOD tiers get their own cell lists: near (depth <= 1), mid (<= 3), far (<= 7), very far
    this.lodAttrs = [0, 1, 2, 3].map(() => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX_CELLS * 4), 4); a.setUsage(THREE.DynamicDrawUsage); return a; });
    this.lodCounts = [0, 0, 0];
    this.lodGeoms = [[], [], [], []];
    const lights = [];
    for (let i = 0; i < MAX_LIGHTS; i++) lights.push({ position: new THREE.Vector3(), color: new THREE.Color(0, 0, 0), range: 0 });
    this.roomUniforms = {
      uOrigin: { value: new THREE.Vector3() },
      uLights: { value: lights },
      uNumLights: { value: 0 },
      uHemiSky: { value: new THREE.Color(spec.sky ?? 0x8a93a3) },
      uHemiGround: { value: new THREE.Color(spec.ground ?? 0x2b2622) },
    };
    this.shared = { ...sceneUniforms, ...this.roomUniforms };
    this.meshes = [];
    this.geometries = [];
    this.materials = [];
    this.particles = [];
    this.animLights = [];
    this.triangles = 0;
    this.ready = false;
    this.visible = false;
    this.structure = null;
    this.L = sceneUniforms.uL.value;
  }

  floorY() { return -this.L / 2; }

  // y in specs is height above the floor; x,z are metres from centre (or fractions of L when rel)
  resolvePos(pos, rel) {
    const L = this.L;
    let [x, y, z] = pos;
    if (rel) { x *= L; z *= L; y *= L; }
    return new THREE.Vector3(x, y - L / 2, z);
  }

  async build() {
    const spec = this.spec;
    const L = this.L;
    const objects = [...(spec.objects || [])];
    // scatter: deterministic random placements
    for (const sc of spec.scatter || []) {
      const rnd = mulberry32(sc.seed ?? 1);
      const n = sc.count ?? 10;
      const spread = sc.spread ?? 0.42;
      for (let i = 0; i < n; i++) {
        const src = Array.isArray(sc.model) ? sc.model[Math.floor(rnd() * sc.model.length)] : sc.model;
        const glb = Array.isArray(sc.glb) ? sc.glb[Math.floor(rnd() * sc.glb.length)] : sc.glb;
        const sMin = sc.scale?.[0] ?? sc.scaleRange?.[0] ?? 1, sMax = sc.scale?.[1] ?? sc.scaleRange?.[1] ?? sMin;
        objects.push({
          ...sc, model: sc.prim ? undefined : src, glb, prim: sc.prim, scatter: undefined, count: undefined,
          rel: true,
          pos: [(rnd() * 2 - 1) * spread, sc.y ?? 0, (rnd() * 2 - 1) * spread],
          rotY: rnd() * Math.PI * 2,
          scale: sMin + rnd() * (sMax - sMin),
          phase: rnd() * 100,
        });
      }
    }
    const loads = objects.map(async (o) => {
      let parts, bbox;
      if (o.glb) {
        try {
          const m = await loadAnimated(o.glb, o.clip || 'Idle', o.fps || (o.clip === 'Walk' || o.clip === 'Trot' || o.clip === 'Run' ? 24 : 12));
          parts = m.parts; bbox = m.bbox;
        } catch (e) { console.error('animated model failed', o.glb, e); return; }
      } else if (o.model) {
        try {
          const m = await loadModel(o.model);
          parts = m.parts; bbox = m.bbox;
        } catch (e) { return; }
      } else {
        const size = o.sizeRel ? o.sizeRel.map(v => v * this.L) : o.size;
        const g = primitive(o.prim || 'box', size, o.detail);
        const tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
        const lods = tris > 3000 ? await buildLods(g, `prim|${o.prim}|${(size || []).join(',')}|${o.detail ?? ''}`) : undefined;
        parts = [{ geometry: g, lods, matrix: new THREE.Matrix4(), props: {} }];
        bbox = new THREE.Box3().setFromBufferAttribute(g.attributes.position);
      }
      this.addObject(o, parts, bbox);
    });
    await Promise.all(loads);

    this.solid = { nx: false, px: false, ny: false, py: false, nz: false, pz: false };
    this.pendingTex = [];
    const surfaces = { ...(spec.surfaces || {}) };
    if (spec.ceiling) surfaces.py = spec.ceiling;
    if (spec.floor) surfaces.ny = spec.floor;
    for (const face in surfaces) this.addSurface(face, surfaces[face]);
    for (const p of spec.particles || []) {
      const ps = new ParticleSystem(p, this.shared, this.cellAttr, L);
      this.particles.push(ps);
      this.group.add(ps.mesh);
    }
    this.setLights(spec.lights || []);
    this.rebuildStructure();
    await Promise.all(this.pendingTex);
    await this.warmGpu();
    this.scene.add(this.group);
    this.group.visible = false;
    this.ready = true;
  }

  // A real (non-mirror) face: a textured plane the size of the room. Cells beyond it are never drawn.
  // LOD tier for a copy at lattice distance d. Heavier rooms switch to coarser tiers sooner;
  // a very heavy room (over 2M triangles) never draws its full-detail copy at all.
  tierOf(d) {
    const T = this.triangles;
    if (T > 2000000) return d <= 1 ? 1 : d <= 4 ? 2 : 3;
    if (T > 250000) return d === 0 ? 0 : d <= 2 ? 1 : d <= 5 ? 2 : 3;
    return d <= 1 ? 0 : d <= 3 ? 1 : d <= 7 ? 2 : 3;
  }
  // Triangles per tier, summed over the room's parts (cached; geometries never change after build).
  tierTris() {
    if (!this._tierTris) this._tierTris = this.lodGeoms.map((arr) => arr.reduce((a, g) => a + (g.index ? g.index.count : g.attributes.position.count) / 3, 0));
    return this._tierTris;
  }
  estimateTris(n) { const T = this.tierTris(); return T[0] * n[0] + T[1] * n[1] + T[2] * n[2] + T[3] * n[3]; }

  // Upload textures a few per frame and compile shaders off the critical frame, so a room
  // never lands as one multi-second stall on its first draw.
  async warmGpu() {
    const renderer = RoomRenderer.renderer, camera = RoomRenderer.camera;
    if (!renderer || this.disposed || !RoomRenderer.warmGeometry) return;
    const seen = new Set();
    const texs = [];
    this.group.traverse((o) => {
      const u = o.material && o.material.uniforms; if (!u) return;
      for (const k in u) { const v = u[k].value; if (v && v.isTexture && !seen.has(v)) { seen.add(v); texs.push(v); } }
    });
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    let budget = 0;
    for (const t of texs) {
      if (this.disposed) return;
      renderer.initTexture(t);
      const img = t.image;
      budget += img && img.width ? img.width * img.height : 1e6;
      if (budget > 6e6) { budget = 0; await frame(); }
    }
    if (this.disposed) return;
    const tmp = new THREE.Scene(); tmp.add(this.group);
    try { await renderer.compileAsync(tmp, camera, this.scene); } catch (e) { console.warn('compileAsync', e); }
    // Upload vertex buffers a few million triangles per frame: draw each mesh once with zero instances
    // into a tiny target (three uploads attributes before it checks the instance count).
    tmp.remove(this.group);
    if (!RoomRenderer.warmGeometry) return;
    // Upload vertex and index buffers a couple of million triangles per frame by drawing plain
    // throwaway meshes that share this room's BufferAttributes (three caches GPU buffers per
    // attribute object, so the instanced meshes find them ready). Nothing of the room is touched.
    if (!RoomRenderer.warmTarget) RoomRenderer.warmTarget = new THREE.WebGLRenderTarget(4, 4);
    if (!RoomRenderer.warmMat) RoomRenderer.warmMat = new THREE.MeshBasicMaterial();
    const seenGeo = new Set(), stubs = [];
    this.group.traverse((o) => {
      if (!o.isMesh || !o.geometry.attributes.position) return;
      const key = o.geometry.attributes.position; if (seenGeo.has(key)) return; seenGeo.add(key);
      const g = new THREE.BufferGeometry();
      for (const k in o.geometry.attributes) { const a = o.geometry.attributes[k]; if (!a.isInstancedBufferAttribute) g.setAttribute(k, a); }
      if (o.geometry.index) g.setIndex(o.geometry.index);
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); // never culled, never computed
      const m = new THREE.Mesh(g, RoomRenderer.warmMat); m.frustumCulled = false;
      stubs.push([m, g.index ? g.index.count / 3 : key.count / 3]);
    });
    const warmScene = new THREE.Scene();
    const prevTarget = renderer.getRenderTarget();
    let tri = 0;
    for (let i = 0; i < stubs.length; i++) {
      if (this.disposed) break;
      warmScene.add(stubs[i][0]); tri += stubs[i][1];
      if (tri > 1.5e6 || i === stubs.length - 1) {
        renderer.setRenderTarget(RoomRenderer.warmTarget); renderer.render(warmScene, camera); renderer.setRenderTarget(prevTarget);
        warmScene.clear(); tri = 0; await frame();
      }
    }
    for (const [m] of stubs) { m.geometry.index = null; for (const k in m.geometry.attributes) delete m.geometry.attributes[k]; } // drop refs without disposing shared buffers
  }

  addSurface(face, f) {
    const L = this.L;
    const g = primitive('plane', [L, L], 1).clone();
    // plane faces +y; turn it to face into the room
    const rot = { ny: [0, 0, 0], py: [Math.PI, 0, 0], px: [0, 0, Math.PI / 2], nx: [0, 0, -Math.PI / 2], pz: [-Math.PI / 2, 0, 0], nz: [Math.PI / 2, 0, 0] }[face];
    g.rotateX(rot[0]); g.rotateZ(rot[2]);
    const off = { ny: [0, 0, 0], py: [0, L, 0], px: [L / 2, L / 2, 0], nx: [-L / 2, L / 2, 0], pz: [0, L / 2, L / 2], nz: [0, L / 2, -L / 2] }[face];
    const rep = L / (f.tile ?? 2);
    const props = { roughness: f.roughness ?? 1, metalness: f.metalness ?? 1, color: f.color ?? 0xffffff };
    if (f.tex) {
      props.map = floorTex(f.tex, 'diff', true); props.normalMap = floorTex(f.tex, 'nor_gl', false); props.roughnessMap = floorTex(f.tex, 'arm', false); props.aoMap = floorTex(f.tex, 'arm', false);
      props.uvRepeat = rep;
      if (f.relief !== 0) { props.dispMap = floorTex(f.tex, 'disp', false); props.relief = (f.relief ?? 0.03) / (f.tile ?? 2); }
      this.pendingTex.push(...[props.map, props.normalMap, props.roughnessMap, props.dispMap].filter(Boolean).map(t => t.userData.loaded));
    } else { props.metalness = f.metalness ?? 0; props.roughness = f.roughness ?? 0.8; }
    const parts = [{ geometry: g, matrix: new THREE.Matrix4(), props }];
    const eps = 0.0005, sgn = face[0] === 'p' ? -1 : 1, ax = 'xyz'.indexOf(face[1]);
    const pos = off.slice(); pos[ax] += sgn * eps;
    const before = this.group.children.length;
    this.addObject({ pos, noFloor: true }, parts, new THREE.Box3().setFromBufferAttribute(g.attributes.position));
    for (let i = before; i < this.group.children.length; i++) this.group.children[i].userData.face = face;
    this.solid[face] = true;
  }

  addObject(o, parts, bbox) {
    const L = this.L;
    // object matrix: scale (optionally to a height), rotate, translate; models sit on their base
    let s = o.scale ?? 1;
    if (o.height) s = o.height / Math.max(bbox.max.y - bbox.min.y, 1e-6);
    const pos = this.resolvePos(o.pos || [0, 0, 0], o.rel);
    if (!o.noFloor && !o.glb) pos.y -= bbox.min.y * s; // sit on its base (animated models already stand on y = 0)
    const rot = new THREE.Euler(o.rot?.[0] ?? 0, o.rotY ?? o.rot?.[1] ?? 0, o.rot?.[2] ?? 0);
    const obj = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(rot), new THREE.Vector3(s, s, s));
    const anim = o.anim || {};
    for (const part of parts) {
      const props = { ...part.props, ...(o.material || {}) };
      if (o.color != null) props.color = o.color;
      if (o.emissive != null) { props.emissive = o.emissive; props.emissiveIntensity = o.emissiveIntensity ?? 1; }
      if (o.roughness != null) props.roughness = o.roughness;
      if (o.metalness != null) props.metalness = o.metalness;
      if (o.unlit) props.unlit = true;
      if (o.opacity != null) props.opacity = o.opacity;
      if (o.video) { const v = getVideo(o.video); props.map = v.tex; props.unlit = true; props.emissive = 0; }
      const mat = makeLatticeMaterial(this.shared, props);
      if (o.transparent) { mat.transparent = true; mat.depthWrite = false; }
      const u = mat.uniforms;
      u.uModel.value.multiplyMatrices(obj, part.matrix);
      u.uNormalModel.value.getNormalMatrix(u.uModel.value);
      u.uPhase.value = o.phase ?? 0;
      if (anim.spin) {
        const ax = anim.spin.axis || [0, 1, 0];
        u.uSpin.value.set(ax[0], ax[1], ax[2], anim.spin.speed ?? 1);
        const pv = anim.spin.pivot ? this.resolvePos(anim.spin.pivot, anim.spin.rel) : pos.clone();
        if (anim.spin.pivotOffset) pv.add(new THREE.Vector3(...anim.spin.pivotOffset));
        u.uSpinPivot.value.copy(pv);
      }
      if (anim.bob) {
        const a = anim.bob.amp || [0, 0.1, 0];
        u.uBobAmp.value.set(a[0], a[1], a[2]);
        u.uBobFreq.value.set(anim.bob.freq ?? 1, anim.bob.phase ?? 0);
      }
      if (anim.orbit) {
        const c = this.resolvePos(anim.orbit.center || [0, 0, 0], anim.orbit.rel);
        u.uOrbit.value.set(c.x, c.y, c.z, anim.orbit.radius ?? 1);
        u.uOrbitSpeed.value = anim.orbit.speed ?? 0.5;
      }
      if (anim.sway) u.uSway.value.set(anim.sway.amp ?? 0.02, anim.sway.freq ?? 1, pos.y + (anim.sway.base ?? 0), 0);
      if (anim.wave) u.uWave.value.set(anim.wave.amp ?? 0.05, anim.wave.length ?? 1.5, anim.wave.speed ?? 1.5, 0);
      if (o.doubleSided === false) mat.side = THREE.FrontSide;
      const lods = part.lods || [part.geometry, part.geometry, part.geometry, part.geometry];
      for (let tier = 0; tier < 4; tier++) {
        const src = lods[tier] || lods[lods.length - 1];
        const g = new THREE.InstancedBufferGeometry();
        g.setIndex(src.index);
        for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
        g.setAttribute('aCell', this.lodAttrs[tier]);
        g.instanceCount = 0;
        const mesh = new THREE.Mesh(g, mat);
        mesh.frustumCulled = false;
        this.group.add(mesh);
        this.meshes.push(mesh);
        this.lodGeoms[tier].push(g);
        this.geometries.push(g);
      }
      this.materials.push(mat);
      this.triangles += part.triangles || (part.geometry.index ? part.geometry.index.count : part.geometry.attributes.position.count) / 3;
    }
  }

  setLights(list) {
    const lights = this.roomUniforms.uLights.value;
    this.animLights = [];
    let n = 0;
    for (const l of list) {
      if (n >= MAX_LIGHTS) break;
      const p = this.resolvePos(l.pos || [0, 0.5, 0], l.rel);
      lights[n].position.copy(p);
      lights[n].color.set(l.color ?? 0xffffff).multiplyScalar(l.intensity ?? 20);
      lights[n].range = l.range ?? 0;
      if (l.flicker || l.blink || l.pulse) this.animLights.push({ i: n, base: lights[n].color.clone(), spec: l });
      n++;
    }
    this.roomUniforms.uNumLights.value = n;
    this.baseLightCount = n;
  }

  rebuildStructure() {
    if (this.structure) { this.group.remove(this.structure.mesh); this.structure.dispose(); this.structure = null; }
    const st = this.settings.structure;
    if (!st || st.type === 'none') { this.applyStructureLight(null); return; }
    this.structure = buildStructure(st, this.shared, this.cellAttr, this.L);
    if (this.structure) { this.group.add(this.structure.mesh); }
    this.applyStructureLight(st);
  }

  // light strips also light the room: add soft hemi contribution
  applyStructureLight(st) {
    const sky = this.roomUniforms.uHemiSky.value, ground = this.roomUniforms.uHemiGround.value;
    const amb = this.ambientScale ?? 1;
    sky.set(this.spec.sky ?? 0x8a93a3).multiplyScalar(amb); ground.set(this.spec.ground ?? 0x2b2622).multiplyScalar(amb);
    if (st && st.type === 'light' && st.glow > 0) {
      const c = new THREE.Color(st.color).multiplyScalar(st.glow * 0.25);
      sky.add(c); ground.add(c);
    }
  }

  setOrigin(v) { this.roomUniforms.uOrigin.value.copy(v); }

  setCells(arr, count) {
    if (count > 0) this.cellAttr.array.set(arr.subarray(0, count * 4));
    this.cellAttr.clearUpdateRanges();
    this.cellAttr.addUpdateRange(0, Math.max(count, 1) * 4);
    this.cellAttr.needsUpdate = true;
    // split by depth into LOD tiers
    const n = [0, 0, 0, 0], A = this.lodAttrs;
    for (let c = 0; c < count; c++) {
      const o = c * 4;
      const d = Math.abs(arr[o]) + Math.abs(arr[o + 1]) + Math.abs(arr[o + 2]);
      const tier = this.tierOf(d);
      const dst = n[tier] * 4; const ar = A[tier].array;
      ar[dst] = arr[o]; ar[dst + 1] = arr[o + 1]; ar[dst + 2] = arr[o + 2]; ar[dst + 3] = arr[o + 3]; n[tier]++;
    }
    for (let t = 0; t < 4; t++) {
      A[t].clearUpdateRanges(); A[t].addUpdateRange(0, Math.max(n[t], 1) * 4); A[t].needsUpdate = true;
      for (const g of this.lodGeoms[t]) g.instanceCount = n[t];
    }
    this.lodCounts = n;
    for (const p of this.particles) p.setCount(count);
    this.drawnTris = this.estimateTris(n);
    if (this.structure) this.structure.geometry.instanceCount = count;
    const vis = count > 0;
    if (vis !== this.visible) { this.visible = vis; this.group.visible = vis; }
  }

  update(time) {
    const lights = this.roomUniforms.uLights.value;
    const ls = this.lightScale ?? 1;
    if (ls !== this.appliedLightScale) {
      this.appliedLightScale = ls;
      for (let i = 0; i < this.baseLightCount; i++) { if (!this.baseColors) this.baseColors = lights.map(l => l.color.clone()); lights[i].color.copy(this.baseColors[i]).multiplyScalar(ls); }
      for (const a of this.animLights) a.base.copy(this.baseColors[a.i]).multiplyScalar(ls);
    }
    for (const a of this.animLights) {
      const s = a.spec;
      let f = 1;
      if (s.flicker) f = 0.75 + 0.25 * (Math.sin(time * 23.1) * 0.5 + Math.sin(time * 7.7 + 1) * 0.3 + Math.sin(time * 41.3 + 2) * 0.2);
      if (s.pulse) f = 0.5 + 0.5 * Math.sin(time * (s.pulse.speed ?? 1));
      if (s.blink) f = (Math.sin(time * (s.blink.speed ?? 2)) > 0.6) ? 1 : 0.05;
      lights[a.i].color.copy(a.base).multiplyScalar(f);
    }
  }

  dispose() {
    this.disposed = true;
    this.scene.remove(this.group);
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const p of this.particles) p.dispose();
    if (this.structure) this.structure.dispose();
  }
}
