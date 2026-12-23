// glTF loading → flat list of "parts" (geometry + material props + matrix within the model).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { asset, MODEL_EXT } from './paths.js';

export const LOD_RATIOS = [1, 0.2, 0.04, 0.008];      // near, mid, far, very far share of triangles
export const LOD_CAPS = [350000, 50000, 8000, 1500]; // max triangles per tier
const simplifierReady = Promise.resolve();

// Returns [full, mid, far] geometries sharing vertex buffers, differing only in index.
// LOD tiers are built in a worker (simplify + compact + IndexedDB cache) so room loads never stall the frame.
const lodWorker = new Worker(new URL('./lod-worker.js', import.meta.url), { type: 'module' });
let lodReq = 0; const lodPending = new Map();
lodWorker.onmessage = (e) => { const { id, tiers, data, error } = e.data; const p = lodPending.get(id); lodPending.delete(id); if (!p) return; error ? p.reject(new Error(error)) : p.resolve(tiers || data); };
export async function buildLods(geometry, key) {
  let g = geometry;
  if (!g.index) { const n = g.attributes.position.count; const idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i; g = g.clone(); g.setIndex(new THREE.BufferAttribute(idx, 1)); }
  const attributes = {};
  for (const k in g.attributes) {
    const a = g.attributes[k];
    let array;
    if (a.isInterleavedBufferAttribute) { const src = a.data.array, st = a.data.stride, off = a.offset; array = new src.constructor(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) array[i * a.itemSize + c] = src[i * st + off + c]; } // raw values: keeps normalized ints intact
    else array = a.array.slice();
    attributes[k] = { array, itemSize: a.itemSize, normalized: a.normalized };
  }
  const index = g.index.array.slice();
  const transfer = [index.buffer, ...Object.values(attributes).map(a => a.array.buffer)];
  const tiers = await new Promise((resolve, reject) => {
    const id = ++lodReq; lodPending.set(id, { resolve, reject });
    lodWorker.postMessage({ id, key, attributes, index, ratios: LOD_RATIOS, caps: LOD_CAPS }, transfer);
  });
  return tiers.map((t) => {
    const lg = new THREE.BufferGeometry();
    for (const k in t.attributes) { const a = t.attributes[k]; lg.setAttribute(k, new THREE.BufferAttribute(a.array, a.itemSize, a.normalized)); }
    lg.setIndex(new THREE.BufferAttribute(t.index, 1));
    return lg;
  });
}

const loader = new GLTFLoader();
const cache = new Map();

export function loadModel(id) {
  if (cache.has(id)) return cache.get(id);
  const p = new Promise((resolve, reject) => {
    loader.load(asset(`models/${id}/${id}.${MODEL_EXT}`), (gltf) => {
      const scene = gltf.scene;
      scene.updateMatrixWorld(true);
      const parts = [];
      const bbox = new THREE.Box3();
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const g = o.geometry;
        if (!g.attributes.normal) g.computeVertexNormals();
        if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
        const m = o.material;
        const tex = (t) => (t ? t : null);
        parts.push({
          geometry: g, lods: null,
          matrix: o.matrixWorld.clone(),
          props: {
            color: m.color ? m.color.getHex() : 0xffffff,
            map: tex(m.map), normalMap: tex(m.normalMap), normalScale: m.normalScale,
            roughnessMap: tex(m.roughnessMap || m.metalnessMap), aoMap: tex(m.aoMap),
            emissiveMap: tex(m.emissiveMap), alphaMap: tex(m.alphaMap),
            roughness: m.roughness ?? 0.8, metalness: m.metalness ?? 0,
            emissive: m.emissive ? m.emissive.getHex() : 0, emissiveIntensity: m.emissiveIntensity ?? 1,
            alphaTest: (m.transparent || m.alphaTest > 0 || m.alphaMap) ? Math.max(m.alphaTest, 0.4) : 0,
            opacity: m.opacity ?? 1,
          },
          triangles: (g.index ? g.index.count : g.attributes.position.count) / 3,
        });
        const b = new THREE.Box3().setFromBufferAttribute(g.attributes.position).applyMatrix4(o.matrixWorld);
        bbox.union(b);
      });
      for (const p of parts) for (const k of ['map', 'normalMap', 'roughnessMap', 'aoMap', 'emissiveMap', 'alphaMap']) {
        const t = p.props[k];
        if (t) { t.anisotropy = 8; t.needsUpdate = true; }
      }
      Promise.all(parts.map(async (p, i) => { const src = p.geometry; p.lods = await buildLods(src, `${id}/${i}`); p.geometry = p.lods[0]; src.dispose(); })).then(() => {
      const size = new THREE.Vector3(); bbox.getSize(size);
      resolve({ id, parts, bbox, size, triangles: parts.reduce((a, p) => a + p.triangles, 0) });
      });
    }, undefined, (e) => { console.error('model failed', id, e); reject(e); });
  });
  cache.set(id, p);
  return p;
}

// Primitive geometries for coded objects.
const primCache = new Map();
export function primitive(kind, size = [1, 1, 1], detail) {
  const key = kind + JSON.stringify(size) + (detail ?? '');
  if (primCache.has(key)) return primCache.get(key);
  let g;
  const [a = 1, b = a, c = a] = size;
  switch (kind) {
    case 'box': g = new THREE.BoxGeometry(a, b, c); break;
    case 'sphere': g = new THREE.SphereGeometry(a / 2, detail ?? 48, detail ?? 32); break;
    case 'cylinder': g = new THREE.CylinderGeometry(a / 2, a / 2, b, detail ?? 48); break;
    case 'cone': g = new THREE.ConeGeometry(a / 2, b, detail ?? 48); break;
    case 'torus': g = new THREE.TorusGeometry(a / 2, b / 2, 24, 96); break;
    case 'plane': g = new THREE.PlaneGeometry(a, b, detail ?? 1, detail ?? 1); g.rotateX(-Math.PI / 2); break;
    case 'water': g = new THREE.PlaneGeometry(a, b, 220, 220); g.rotateX(-Math.PI / 2); break;
    case 'disc': g = new THREE.CircleGeometry(a / 2, 64); g.rotateX(-Math.PI / 2); break;
    case 'capsule': g = new THREE.CapsuleGeometry(a / 2, b, 8, 24); break;
    case 'icosa': g = new THREE.IcosahedronGeometry(a / 2, detail ?? 0); break;
    case 'knot': g = new THREE.TorusKnotGeometry(a / 2, b / 2, 200, 32); break;
    default: g = new THREE.BoxGeometry(a, b, c);
  }
  primCache.set(key, g);
  return g;
}

// ---------- Skinned, animated models (cats): bake one clip into a vertex-animation texture ----------
// Each lattice copy can then play the clip at its own (lagged) time with no skinning cost.
const animCache = new Map();
function flat(attr, n) { const out = new Float32Array(attr.count * n); for (let i = 0; i < attr.count; i++) for (let c = 0; c < n; c++) out[i * n + c] = attr.getComponent(i, c); return out; }
export function loadAnimated(url, clipName = 'Idle', fps = 20) {
  const key = `${url}|${clipName}|${fps}`;
  if (animCache.has(key)) return animCache.get(key);
  const p = (async () => {
    await simplifierReady;
    const gltf = await loader.loadAsync(asset(url));
    const scene = gltf.scene;
    scene.updateMatrixWorld(true);
    const clip = gltf.animations.find(a => a.name === clipName) || gltf.animations[0];
    const mixer = new THREE.AnimationMixer(scene);
    const action = mixer.clipAction(clip); action.play();
    const frames = Math.max(2, Math.round(clip.duration * fps));
    const skinned = [];
    scene.traverse(o => { if (o.isSkinnedMesh) skinned.push(o); });
    const W = 4096;
    // per mesh: rows per frame, bake buffers
    const bake = skinned.map(sm => {
      const V = sm.geometry.attributes.position.count;
      const rows = Math.ceil(V / W);
      return { sm, V, rows, data: null }; // filled by the worker: frames × [pos rows | nrm rows] × RGBA
    });
    // bone matrices per frame on the main thread (cheap), vertex skinning in the worker
    const tmp = new THREE.Vector3();
    const jobs = bake.map(async (b) => {
      const { sm, V, rows } = b;
      const bones = sm.skeleton.bones.length;
      const boneMats = new Float32Array(frames * bones * 16);
      for (let f = 0; f < frames; f++) {
        mixer.setTime((f / frames) * clip.duration);
        scene.updateMatrixWorld(true);
        sm.skeleton.update();
        boneMats.set(sm.skeleton.boneMatrices.subarray(0, bones * 16), f * bones * 16);
      }
      const g = sm.geometry;
      const vat = {
        V, W, rows, frames, bones, boneMats,
        // read through the attribute API: glb attributes may be interleaved views
        pos: flat(g.attributes.position, 3), nrm: flat(g.attributes.normal, 3),
        si: flat(g.attributes.skinIndex, 4), sw: flat(g.attributes.skinWeight, 4),
        bindInv: Float64Array.from(sm.bindMatrixInverse.elements), bind: Float64Array.from(sm.bindMatrix.elements), world: Float64Array.from(sm.matrixWorld.elements),
      };
      b.data = await new Promise((resolve, reject) => {
        const id = ++lodReq; lodPending.set(id, { resolve: (d) => resolve(d), reject });
        lodWorker.postMessage({ id, vat }, [vat.boneMats.buffer, vat.pos.buffer, vat.nrm.buffer, vat.si.buffer, vat.sw.buffer]);
      });
    });
    await Promise.all(jobs);
    const parts = [];
    const bbox = new THREE.Box3();
    for (const [bi, b] of bake.entries()) {
      const { sm, V, rows, data } = b;
      const H = rows * 2 * frames;
      const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType);
      tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
      // static geometry = frame 0 pose (model space), plus a vertex id attribute
      const g = new THREE.BufferGeometry();
      const p0 = new Float32Array(V * 3), n0 = new Float32Array(V * 3), vid = new Float32Array(V);
      for (let v = 0; v < V; v++) { p0.set(data.subarray(v * 4, v * 4 + 3), v * 3); n0.set(data.subarray(W * rows * 4 + v * 4, W * rows * 4 + v * 4 + 3), v * 3); vid[v] = v; }
      g.setAttribute('position', new THREE.BufferAttribute(p0, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(n0, 3));
      g.setAttribute('aVid', new THREE.BufferAttribute(vid, 1));
      if (sm.geometry.attributes.uv) g.setAttribute('uv', sm.geometry.attributes.uv); else g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(V * 2), 2));
      if (sm.geometry.attributes.color) g.setAttribute('color', sm.geometry.attributes.color);
      g.setIndex(sm.geometry.index);
      const mat = sm.material;
      const props = {
        color: mat.color ? mat.color.getHex() : 0xffffff, map: mat.map || null, normalMap: mat.normalMap || null, normalScale: mat.normalScale,
        roughnessMap: mat.roughnessMap || mat.metalnessMap || null, roughness: mat.roughness ?? 0.8, metalness: mat.metalness ?? 0,
        emissive: mat.emissive ? mat.emissive.getHex() : 0, vertexColors: !!mat.vertexColors && !!sm.geometry.attributes.color,
        vat: { tex, frames, rows, width: W, fps, duration: clip.duration },
      };
      for (const k of ['map', 'normalMap', 'roughnessMap']) if (props[k]) { props[k].anisotropy = 8; props[k].needsUpdate = true; }
      const lods = await buildLods(g, `${url}|${clipName}|${fps}|part${bi}`); // one entry per skinned part
      parts.push({ geometry: lods[0], lods, matrix: new THREE.Matrix4(), props, triangles: (g.index ? g.index.count : V) / 3 });
      // bbox over all frames
      for (let f = 0; f < frames; f++) for (let v = 0; v < V; v++) { const o = f * W * rows * 8 + v * 4; tmp.set(data[o], data[o + 1], data[o + 2]); bbox.expandByPoint(tmp); }
    }
    const size = new THREE.Vector3(); bbox.getSize(size);
    return { url, parts, bbox, size, triangles: parts.reduce((a, p) => a + p.triangles, 0) };
  })();
  animCache.set(key, p);
  return p;
}
