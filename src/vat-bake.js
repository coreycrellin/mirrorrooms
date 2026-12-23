// Pure vertex-animation bake: world * bindInv * (sum w_k bone_k) * bind applied per vertex per frame.
export function bakeVat(d) {
  const { V, W, rows, frames, pos, nrm, si, sw, bones, boneMats, pre } = d; // pre = meshWorld * bindInverse? no: pre/post handled below
  const data = new Float32Array(W * rows * 2 * frames * 4);
  const m = new Float64Array(16), e = new Float64Array(16);
  const [a, b] = [d.bindInv, d.bind]; const world = d.world;
  const mul = (o, x, y) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += x[k * 4 + i] * y[j * 4 + k]; o[j * 4 + i] = s; } };
  const t1 = new Float64Array(16), t2 = new Float64Array(16);
  for (let f = 0; f < frames; f++) {
    const fb = f * W * rows * 2 * 4, fo = f * bones * 16;
    for (let v = 0; v < V; v++) {
      for (let i = 0; i < 16; i++) e[i] = 0;
      for (let k = 0; k < 4; k++) { const w = sw[v * 4 + k]; if (w === 0) continue; const bi = fo + si[v * 4 + k] * 16; for (let i = 0; i < 16; i++) e[i] += boneMats[bi + i] * w; }
      // m = world * bindInv * skin * bind
      mul(t1, e, b); mul(t2, a, t1); mul(m, world, t2);
      const px = pos[v * 3], py = pos[v * 3 + 1], pz = pos[v * 3 + 2];
      const o = fb + v * 4;
      data[o] = m[0] * px + m[4] * py + m[8] * pz + m[12]; data[o + 1] = m[1] * px + m[5] * py + m[9] * pz + m[13]; data[o + 2] = m[2] * px + m[6] * py + m[10] * pz + m[14]; data[o + 3] = 1;
      // normal: use the upper 3x3 (bones are rigid; a rare non-uniform scale is ignored)
      const nx = nrm[v * 3], ny = nrm[v * 3 + 1], nz = nrm[v * 3 + 2];
      let rx = m[0] * nx + m[4] * ny + m[8] * nz, ry = m[1] * nx + m[5] * ny + m[9] * nz, rz = m[2] * nx + m[6] * ny + m[10] * nz;
      const l = Math.hypot(rx, ry, rz) || 1; rx /= l; ry /= l; rz /= l;
      const on = fb + W * rows * 4 + v * 4;
      data[on] = rx; data[on + 1] = ry; data[on + 2] = rz; data[on + 3] = 0;
    }
  }
  return data;
}
