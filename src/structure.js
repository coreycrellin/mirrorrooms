// The frame of the box: 12 edges + 8 corner joints per cell. None / light strips / dark beams.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeLatticeMaterial } from './shader.js';

export function buildStructure(st, shared, cellAttr, L) {
  const h = L / 2;
  const t = st.thickness ?? 0.03;
  const geos = [];
  const shape = st.shape || 'square';
  const edge = (len, axis) => {
    let g;
    if (shape === 'round') g = new THREE.CylinderGeometry(t / 2, t / 2, len, 12);
    else if (shape === 'hex') g = new THREE.CylinderGeometry(t / 2, t / 2, len, 6);
    else g = new THREE.BoxGeometry(t, len, t);
    if (axis === 'x') g.rotateZ(Math.PI / 2);
    if (axis === 'z') g.rotateX(Math.PI / 2);
    return g;
  };
  const inset = st.inset ?? t / 2; // keep the beam just inside the mirror plane
  const e = h - inset;
  for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const g = edge(L, 'x'); g.translate(0, sy * e, sz * e); geos.push(g); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const g = edge(L, 'y'); g.translate(sx * e, 0, sz * e); geos.push(g); }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const g = edge(L, 'z'); g.translate(sx * e, sy * e, 0); geos.push(g); }
  if (st.joints && st.joints !== 'none') {
    const js = st.jointSize ?? t * 2.2;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const g = st.joints === 'sphere' ? new THREE.SphereGeometry(js / 2, 20, 14) : new THREE.BoxGeometry(js, js, js);
      g.translate(sx * e, sy * e, sz * e);
      geos.push(g);
    }
  }
  for (const g of geos) { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); }
  const merged = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  const isLight = st.type === 'light';
  const props = isLight
    ? { color: st.color ?? 0xffe9c4, emissive: st.color ?? 0xffe9c4, emissiveIntensity: st.glow ?? 4, roughness: 0.6, unlit: true }
    : { color: st.color ?? 0x15151a, roughness: st.roughness ?? 0.45, metalness: st.metalness ?? 0.6 };
  const mat = makeLatticeMaterial(shared, props);
  if (isLight) mat.uniforms.uColor.value.set(0, 0, 0);
  const g = new THREE.InstancedBufferGeometry();
  g.setIndex(merged.index);
  for (const k in merged.attributes) g.setAttribute(k, merged.attributes[k]);
  g.setAttribute('aCell', cellAttr);
  g.instanceCount = 0;
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  return { mesh, geometry: g, material: mat, dispose() { g.dispose(); mat.dispose(); } };
}
