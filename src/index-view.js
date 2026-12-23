// Room index: every room rendered alone (no lattice) from a corner above, ceiling and near walls hidden.
import * as THREE from 'three';
import { RoomRenderer } from './lattice.js';
import { ROOMS } from './rooms.js';

const FT = 0.3048;
const settings = { structure: { type: 'light', shape: 'square', thickness: 0.004, color: '#ffd9a8', glow: 1.2, joints: 'none', jointSize: 0.07, metalness: 0.6, roughness: 0.45 } };
const W = 960, H = 720;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.domElement.id = 'work'; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xffffff);
const L = 23 * FT;
const uniforms = {
  uL: { value: L }, uTime: { value: 0 }, uLatency: { value: 0 },
  uReflect: { value: 1 }, uTint: { value: new THREE.Color(0xffffff) },
  uHaze: { value: 0 }, uHazeColor: { value: new THREE.Color(0) }, uExposure: { value: 1 },
};
const camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 100);
// 45° down, from the +x +z corner, framing the whole cube
const dist = L * 1.95;
camera.position.set(dist * 0.5, dist * 0.7071, dist * 0.5);
camera.lookAt(0, -L * 0.08, 0);

const grid = document.getElementById('grid'), count = document.getElementById('count');
const tiles = ROOMS.map((spec, i) => {
  const d = document.createElement('div'); d.className = 'tile';
  const img = document.createElement('img'); img.alt = spec.name;
  const b = document.createElement('b'); b.textContent = spec.name;
  const sm = document.createElement('small'); sm.textContent = [spec.sound ? 'sound: ' + spec.sound : '', spec.floor || spec.surfaces?.ny ? 'floor' : '', spec.ceiling || spec.surfaces?.py ? 'ceiling' : '', (spec.objects || []).some(o => o.glb) ? 'cat' : ''].filter(Boolean).join(' · ');
  d.append(img, b, sm); grid.appendChild(d);
  d.onclick = () => { location.href = import.meta.env.BASE_URL + '?room=' + encodeURIComponent(spec.name); };
  return { spec, img, i };
});

const cells = new Float32Array([0, 0, 0, 1]);
let done = 0;
for (const t of tiles) {
  const r = new RoomRenderer(t.spec, scene, uniforms, settings);
  try {
    await r.build();
    r.setCells(cells, 1);
    r.lightScale = 1;
    // see-through: hide the ceiling and the two walls between the camera and the room
    r.group.traverse(o => { const f = o.userData.face; if (f === 'py' || f === 'px' || f === 'pz') o.visible = false; });
    for (let k = 0; k < 2; k++) { uniforms.uTime.value = 3.7; r.update(3.7); renderer.render(scene, camera); }
    t.img.src = renderer.domElement.toDataURL('image/jpeg', 0.85);
  } catch (e) { console.error('index render failed', t.spec.name, e); }
  r.dispose();
  count.textContent = `${++done} / ${ROOMS.length} rooms`;
  await new Promise(res => setTimeout(res, 0));
}
