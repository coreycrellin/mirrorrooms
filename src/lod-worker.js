// Builds LOD tiers off the main thread: simplify, then compact each tier to only the vertices it uses.
// Results are cached in IndexedDB so a reload never simplifies the same model twice.
import { MeshoptSimplifier } from 'meshoptimizer';

const DB = 'mirror-rooms-lods', STORE = 'tiers', VERSION = 'v9';
let dbp = null;
function db() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function dbGet(k) { try { const d = await db(); return await new Promise((res, rej) => { const t = d.transaction(STORE).objectStore(STORE).get(k); t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error); }); } catch { return null; } }
async function dbPut(k, v) { try { const d = await db(); await new Promise((res, rej) => { const t = d.transaction(STORE, 'readwrite').objectStore(STORE).put(v, k); t.onsuccess = res; t.onerror = () => rej(t.error); }); } catch {} }

function compact(index, attributes) {
  // compactMesh rewrites `index` in place to the new vertex order and returns the old→new remap
  const idx = index.slice();
  const [remap, unique] = MeshoptSimplifier.compactMesh(idx);
  const newIndex = unique > 65535 ? idx : Uint16Array.from(idx);
  const out = {};
  for (const k in attributes) {
    const a = attributes[k], n = a.itemSize, src = a.array;
    const dst = new src.constructor(unique * n);
    for (let v = 0; v < remap.length; v++) { const r = remap[v]; if (r >= unique) continue; for (let c = 0; c < n; c++) dst[r * n + c] = src[v * n + c]; }
    out[k] = { array: dst, itemSize: n, normalized: a.normalized };
  }
  return { index: newIndex, attributes: out };
}

import { bakeVat } from './vat-bake.js';

onmessage = async (e) => {
  if (e.data.vat) { const { id } = e.data; try { const data = bakeVat(e.data.vat); postMessage({ id, data }, [data.buffer]); } catch (err) { postMessage({ id, error: String(err && err.stack || err) }); } return; }
  const { id, key, attributes, index, ratios, caps } = e.data;
  try {
    await MeshoptSimplifier.ready;
    const ck = key ? `${VERSION}|${key}|v${attributes.position.array.length / 3}|i${index.length}|${ratios.join(',')}|${caps.join(',')}` : null; // vertex and index counts guard against key collisions
    const cached = ck && await dbGet(ck);
    if (cached) {
      const transfer = [];
      for (const t of cached) { transfer.push(t.index.buffer); for (const k in t.attributes) transfer.push(t.attributes[k].array.buffer); }
      postMessage({ id, tiers: cached }, transfer); return;
    }
    const pos = attributes.position.array;
    const idx = index instanceof Uint32Array ? index : new Uint32Array(index);
    const tiers = [];
    let last = null;
    for (let tier = 0; tier < ratios.length; tier++) {
      const target = Math.max(Math.min(Math.floor(idx.length * ratios[tier] / 3), caps[tier]) * 3, 3);
      let res = idx;
      if (target < idx.length && idx.length > 3000) {
        try {
          // Pass 1 keeps borders and a tight error. Meshes made of islands (leaves, needles, tiles)
          // cannot shrink that way, so pass 2 frees the borders, prunes small islands and
          // loosens the error until the target is reached; far tiers accept any error.
          const errL = [0.004, 0.012, 0.04, 0.12][tier]; // relative to mesh extent; loose errors make spikes
          [res] = MeshoptSimplifier.simplify(idx, pos, 3, target, errL, ['LockBorder']);
          if (res.length > target * 1.5) {
            // thin the foliage: drop whole islands smaller than a fraction of the mesh extent,
            // then collapse what is left with borders still locked (keeps leaf and bark shapes)
            const prune = [0.004, 0.012, 0.035, 0.09][tier];
            const pruned = MeshoptSimplifier.simplifyPrune(idx, pos, 3, prune);
            let [r2] = MeshoptSimplifier.simplify(pruned, pos, 3, target, errL, ['LockBorder']);
            if (tier >= 2 && r2.length > target * 1.5) { const [r3] = MeshoptSimplifier.simplify(pruned, pos, 3, target, errL, ['Sparse']); if (r3.length < r2.length) r2 = r3; }
            if (r2.length < res.length) res = r2;
          }
        } catch (err) { console.warn('simplify failed', key, tier, idx.length, pos.constructor.name, String(err)); res = last || idx; }
      }
      last = res;
      tiers.push(compact(res, attributes));
    }
    if (ck) await dbPut(ck, tiers);
    const transfer = [];
    for (const t of tiers) { transfer.push(t.index.buffer); for (const k in t.attributes) transfer.push(t.attributes[k].array.buffer); }
    postMessage({ id, tiers }, transfer);
  } catch (err) { postMessage({ id, error: String(err && err.stack || err) }); }
};
