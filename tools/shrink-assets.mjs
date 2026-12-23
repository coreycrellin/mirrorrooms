// Offline asset shrink for the web build: public/ -> public-web/
//   models: dedup + simplify to the tier-0 cap (350k tris) + webp textures (2k colour, 1k the rest) -> one .glb per model
//   cats:   webp textures only (skins and clips kept)
//   floor textures: jpg resized to 2k (diff, nor) / 1k (arm, disp)
// Usage: node tools/shrink-assets.mjs [modelId ...]   (no ids = everything)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, simplify, textureCompress, flatten, join, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'public', DST = 'public-web';
const CAP = 350000; // triangles per model at full detail (same as LOD_CAPS[0])
const only = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
await MeshoptSimplifier.ready;

const tris = (doc) => doc.getRoot().listMeshes().reduce((a, m) => a + m.listPrimitives().reduce((b, p) => b + (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3, 0), 0);
const mb = (f) => (fs.statSync(f).size / 1e6).toFixed(1) + ' MB';

async function shrinkModel(src, dst, { simplifyTo = CAP } = {}) {
  const doc = await io.read(src);
  const t0 = tris(doc);
  await doc.transform(dedup(), prune());
  if (simplifyTo && t0 > simplifyTo) {
    // two passes: a gentle one first, then a looser one if leaf-card islands refused to collapse
    await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: simplifyTo / t0, error: 0.01, lockBorder: false }));
    if (tris(doc) > simplifyTo * 1.5) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: simplifyTo / tris(doc), error: 0.05, lockBorder: false }));
    await doc.transform(prune());
  }
  await doc.transform(
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [2048, 2048], quality: 82, slots: /baseColor/ }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 78, slots: /^(?!.*baseColor).*/ }),
  );
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  await io.write(dst, doc);
  console.log(path.basename(dst).padEnd(28), String(t0).padStart(9), '->', String(Math.round(tris(doc))).padStart(7), 'tris', mb(dst));
}

// 1. static models: public/models/<id>/<id>.gltf -> public-web/models/<id>/<id>.glb
for (const id of fs.readdirSync(`${SRC}/models`)) {
  const gltf = `${SRC}/models/${id}/${id}.gltf`;
  if (!fs.existsSync(gltf)) continue;
  if (only.length && !only.includes(id)) continue;
  const out = `${DST}/models/${id}/${id}.glb`;
  if (fs.existsSync(out) && !only.length) continue;
  try { await shrinkModel(gltf, out); } catch (e) { console.error('FAILED', id, e.message); }
}
// 2. animated cats: keep geometry (VAT bakes from it), webp textures
for (const dir of ['cats', 'big-cats']) {
  if (only.length && !only.includes(dir)) continue;
  for (const f of fs.readdirSync(`${SRC}/models/${dir}`)) {
    if (!f.endsWith('.glb')) continue;
    const out = `${DST}/models/${dir}/${f}`;
    if (fs.existsSync(out) && !only.length) continue;
    try { await shrinkModel(`${SRC}/models/${dir}/${f}`, out, { simplifyTo: 0 }); } catch (e) { console.error('FAILED', dir, f, e.message); }
  }
}
// 3. floor textures: jpg -> jpg, resized
if (!only.length || only.includes('textures')) for (const id of fs.readdirSync(`${SRC}/textures`)) {
  const d = `${SRC}/textures/${id}`; if (!fs.statSync(d).isDirectory()) continue;
  fs.mkdirSync(`${DST}/textures/${id}`, { recursive: true });
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.jpg')) continue;
    const big = /^(diff|nor_gl|nor)\./.test(f);
    const out = `${DST}/textures/${id}/${f}`;
    if (fs.existsSync(out)) continue;
    await sharp(`${d}/${f}`).resize(big ? 2048 : 1024, big ? 2048 : 1024, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
  }
  console.log('textures/' + id);
}
console.log('done');
