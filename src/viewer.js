// The viewer's body: an object carried at the camera, drawn only in the mirror copies (never in the home cell),
// so you see yourself reflected with exact parallax but never block your own view.
import * as THREE from 'three';
import { loadModel, loadAnimated, primitive } from './assets.js';
import { makeLatticeMaterial } from './shader.js';

export class Viewer {
  constructor() { this.entries = []; this.meshes = []; this.room = null; this.def = null; this.gen = 0; }

  async set(def) {
    const gen = ++this.gen;
    this.def = def;
    const entries = [];
    if (def && def.parts) {
      const S = def.scale ?? 1;
      for (const p of def.parts) {
        let parts, bbox;
        try {
          if (p.glb) { const m = await loadAnimated(p.glb, p.clip || 'Idle', p.fps || 12); parts = m.parts; bbox = m.bbox; }
          else if (p.model) { const m = await loadModel(p.model); parts = m.parts; bbox = m.bbox; }
          else { const g = primitive(p.prim || 'box', p.size || [0.2, 0.2, 0.2], p.detail); parts = [{ geometry: g, matrix: new THREE.Matrix4(), props: {} }]; bbox = new THREE.Box3().setFromBufferAttribute(g.attributes.position); }
        } catch (e) { console.error('viewer part failed', def.name, p, e); continue; }
        let s = (p.scale ?? 1) * S;
        if (p.height) s = (p.height / Math.max(bbox.max.y - bbox.min.y, 1e-6)) * S;
        if (p.width) s = (p.width / Math.max(bbox.max.x - bbox.min.x, bbox.max.z - bbox.min.z, 1e-6)) * S;
        const c = bbox.getCenter(new THREE.Vector3());
        const centre = (p.model || p.glb) ? new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z) : new THREE.Matrix4();
        const rot = new THREE.Euler(p.rot?.[0] ?? 0, p.rotY ?? p.rot?.[1] ?? 0, p.rot?.[2] ?? 0);
        const pos = new THREE.Vector3(...(p.pos || [0, 0, 0])).multiplyScalar(S);
        const local = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(rot), new THREE.Vector3(s, s, s)).multiply(centre);
        for (const part of parts) {
          const props = { ...part.props, ...(p.material || {}) };
          if (p.color != null) props.color = p.color;
          if (p.emissive != null) { props.emissive = p.emissive; props.emissiveIntensity = p.emissiveIntensity ?? 1; }
          if (p.unlit) props.unlit = true;
          if (p.opacity != null) props.opacity = p.opacity;
          entries.push({ geometry: part.geometry, lods: part.lods, props, local: local.clone().multiply(part.matrix), pivot: pos.clone(), anim: p.anim || {}, transparent: !!p.transparent, phase: p.phase ?? 0 });
        }
      }
    }
    if (gen !== this.gen) return; // a newer choice won
    this.entries = entries;
    if (this.room) this.attach(this.room);
  }

  detach() {
    if (this.room) for (const m of this.meshes) { this.room.group.remove(m); m.geometry.dispose(); }
    for (const m of this.meshes) m.material.dispose();
    this.meshes = [];
  }

  attach(room) {
    this.detach();
    this.room = room;
    if (!room || !room.ready) return;
    for (const e of this.entries) {
      const mat = makeLatticeMaterial(room.shared, e.props);
      mat.uniforms.uHideHome.value = 1;
      mat.uniforms.uPhase.value = e.phase;
      if (e.transparent) { mat.transparent = true; mat.depthWrite = false; }
      const lods = e.lods || [e.geometry, e.geometry, e.geometry, e.geometry];
      const made = [];
      for (let tier = 0; tier < 4; tier++) {
        const src = lods[tier] || lods[lods.length - 1];
        const g = new THREE.InstancedBufferGeometry();
        g.setIndex(src.index);
        for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
        g.setAttribute('aCell', room.lodAttrs[tier]);
        g.instanceCount = 0;
        const mesh = new THREE.Mesh(g, mat);
        mesh.frustumCulled = false;
        mesh.userData.tier = tier; mesh.userData.entry = e;
        room.group.add(mesh); this.meshes.push(mesh); made.push(mesh);
      }
    }
  }

  // called every frame with the camera's room-space position and look angles
  update(pos, yaw, pitch, roomOrigin) {
    if (!this.room || !this.meshes.length) return;
    const counts = this.room.lodCounts || [0, 0, 0, 0];
    const M = new THREE.Matrix4().compose(new THREE.Vector3().copy(pos).sub(roomOrigin), new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')), new THREE.Vector3(1, 1, 1));
    const R = new THREE.Matrix3().setFromMatrix4(M);
    for (const m of this.meshes) {
      m.geometry.instanceCount = counts[m.userData.tier];
      const e = m.userData.entry, u = m.material.uniforms;
      u.uModel.value.multiplyMatrices(M, e.local);
      u.uNormalModel.value.getNormalMatrix(u.uModel.value);
      const a = e.anim;
      if (a.spin || a.flap) {
        const ax = new THREE.Vector3(...((a.spin && a.spin.axis) || (a.flap && a.flap.axis) || [0, 1, 0])).applyMatrix3(R).normalize();
        u.uSpin.value.set(ax.x, ax.y, ax.z, a.spin ? (a.spin.speed ?? 1) : 0);
        u.uSpinPivot.value.copy(e.pivot).applyMatrix4(M);
        if (a.flap) u.uFlap.value.set(a.flap.amp ?? 0.6, a.flap.freq ?? 8);
      }
      if (a.bob) { const amp = a.bob.amp || [0, 0.05, 0]; u.uBobAmp.value.set(amp[0], amp[1], amp[2]); u.uBobFreq.value.set(a.bob.freq ?? 1, a.bob.phase ?? 0); }
    }
  }
}
