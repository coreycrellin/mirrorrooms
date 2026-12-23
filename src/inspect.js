// Debug helper: describe a glTF (skins, animations, materials). Used from the console.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
export async function inspect(url) {
  const gltf = await new GLTFLoader().loadAsync(url);
  const out = { animations: gltf.animations.map(a => ({ name: a.name, duration: +a.duration.toFixed(2), tracks: a.tracks.length })), meshes: [] };
  const box = new THREE.Box3().setFromObject(gltf.scene);
  out.bbox = { min: box.min.toArray().map(v => +v.toFixed(3)), max: box.max.toArray().map(v => +v.toFixed(3)) };
  gltf.scene.traverse(o => {
    if (o.isMesh || o.isSkinnedMesh) {
      const g = o.geometry, m = o.material;
      out.meshes.push({ name: o.name, skinned: !!o.isSkinnedMesh, bones: o.skeleton ? o.skeleton.bones.length : 0, tris: (g.index ? g.index.count : g.attributes.position.count) / 3,
        attrs: Object.keys(g.attributes), mat: m.name, type: m.type, color: m.color?.getHexString(), map: !!m.map, vertexColors: m.vertexColors, normalMap: !!m.normalMap, rough: m.roughness, metal: m.metalness, side: m.side, transparent: m.transparent });
    }
  });
  return out;
}
