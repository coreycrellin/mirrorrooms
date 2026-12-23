// Persistent map: room coordinate (rx, ry, rz) → room index. Adjacent rooms always differ.
export class WorldMap {
  constructor(roomCount, seed = (Math.random() * 2 ** 31) | 0) {
    this.n = roomCount;
    this.seed = seed;
    this.overrides = new Map();
    // a seeded shuffle of the room list, so each reload wires different rooms together
    this.perm = Array.from({ length: roomCount }, (_, i) => i);
    let h = seed >>> 0;
    const rnd = () => { h = (Math.imul(h ^ (h >>> 15), 2246822519) ^ Math.imul(h ^ (h >>> 13), 3266489917)) >>> 0; return (h >>> 8) / 16777216; };
    for (let i = roomCount - 1; i > 1; i--) { const j = 1 + Math.floor(rnd() * i); [this.perm[i], this.perm[j]] = [this.perm[j], this.perm[i]]; } // index 0 (the start room) stays
  }
  key(c) { return `${c[0]},${c[1]},${c[2]}`; }
  hash(a, b, c) {
    let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  roomIndex(c) {
    const k = this.key(c);
    if (this.overrides.has(k)) return this.overrides.get(k);
    const [x, y, z] = c;
    if (x === 0 && y === 0 && z === 0) return 0;
    const n = this.n;
    const region = this.hash(Math.floor(x / 4) + this.seed, Math.floor(y / 4), Math.floor(z / 4)) % n;
    // 7, 11, 13 are non-zero mod n for any n >= 14 that is not a multiple of them: neighbours differ
    const base = (((x * 7 + y * 11 + z * 13 + region) % n) + n) % n;
    return this.perm[base];
  }
  setRoom(c, idx) { this.overrides.set(this.key(c), idx); }
}
