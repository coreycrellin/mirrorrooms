// GPU particle systems replicated across lattice cells. All motion is a pure
// function of (seed, time), so each cell can run at its own lagged time.
import * as THREE from 'three';

const TYPES = { snow: 0, rain: 1, fireflies: 2, dust: 3, embers: 4, bubbles: 5, leaves: 6, sparkle: 7, fog: 8, petals: 9, feathers: 10, birds: 11, fish: 12, orbs: 13 };

const vert = /* glsl */`
  uniform float uL; uniform vec3 uOrigin; uniform float uTime; uniform float uLatency;
  attribute vec4 aCell;
  attribute vec4 aSeed;      // per-particle random 0..1
  attribute vec2 aCorner;    // quad corner -0.5..0.5
  uniform int uType; uniform vec3 uBox; uniform vec3 uCenter; uniform float uSize; uniform float uSpeed; uniform float uPhase;
  varying vec2 vCorner; varying float vDepth; varying float vFade; varying float vAlpha; varying float vLife; varying float vDist; varying float vDir;

  float hash(float n) { return fract(sin(n) * 43758.5453); }

  void main() {
    vec3 cell = aCell.xyz;
    float depth = abs(cell.x) + abs(cell.y) + abs(cell.z);
    float t = (uTime - depth * uLatency) * uSpeed + uPhase;
    vec3 sgn = 1.0 - 2.0 * mod(abs(cell), 2.0);
    vec3 s = aSeed.xyz; float s4 = aSeed.w;
    vec3 box = uBox;
    vec3 p = vec3(0.0);
    float alpha = 1.0, size = uSize, life = 1.0, rot = 0.0;
    if (uType == 0) {            // snow
      float y = fract(s.y - t * 0.08 * (0.6 + s4 * 0.8));
      p = vec3(s.x - 0.5 + sin(t * 0.7 + s4 * 20.0) * 0.03, y - 0.5, s.z - 0.5 + cos(t * 0.5 + s4 * 13.0) * 0.03) * box;
      size *= 0.6 + s4 * 0.8;
    } else if (uType == 1) {     // rain
      float y = fract(s.y - t * 1.4 * (0.8 + s4 * 0.4));
      p = vec3(s.x - 0.5, y - 0.5, s.z - 0.5) * box;
      alpha = 0.35;
    } else if (uType == 2) {     // fireflies
      vec3 c = vec3(s.x - 0.5, s.y - 0.5, s.z - 0.5) * box;
      float f1 = 0.15 + s4 * 0.2;
      p = c + vec3(sin(t * f1 + s.x * 40.0), sin(t * f1 * 1.3 + s.y * 40.0) * 0.6, cos(t * f1 * 0.8 + s.z * 40.0)) * 0.6
            + vec3(sin(t * 1.3 + s4 * 9.0), cos(t * 1.1 + s4 * 7.0), sin(t * 0.9 + s4 * 5.0)) * 0.12;
      float blink = pow(max(sin(t * (0.6 + s4 * 0.9) + s.x * 50.0), 0.0), 6.0);
      alpha = blink; life = blink; size *= 0.8 + blink * 0.6;
    } else if (uType == 3) {     // dust
      p = (s - 0.5) * box + vec3(sin(t * 0.11 + s4 * 30.0), sin(t * 0.07 + s.x * 30.0), cos(t * 0.09 + s.z * 30.0)) * 0.3;
      alpha = 0.25 + 0.25 * sin(t * 0.8 + s4 * 40.0);
      size *= 0.5 + s4;
    } else if (uType == 4) {     // embers
      float u = fract(s.y + t * 0.12 * (0.7 + s4 * 0.6));
      float r = 0.08 + u * 0.25;
      float ang = s.x * 6.2831 + t * 0.5 + s4 * 3.0;
      p = vec3(cos(ang) * r * box.x + sin(t * 2.0 + s4 * 10.0) * 0.05, u * box.y - box.y * 0.5, sin(ang) * r * box.z);
      alpha = (1.0 - u) * (1.0 - u); life = 1.0 - u; size *= 0.5 + (1.0 - u) * 0.8;
    } else if (uType == 5) {     // bubbles
      float u = fract(s.y + t * 0.05 * (0.6 + s4 * 0.8));
      p = vec3(s.x - 0.5 + sin(t * 1.5 + s4 * 20.0) * 0.03, u - 0.5, s.z - 0.5 + cos(t * 1.2 + s4 * 20.0) * 0.03) * box;
      size *= 0.4 + s4 * 1.2; alpha = 0.6;
    } else if (uType == 6 || uType == 9 || uType == 10) { // leaves / petals / feathers
      float u = fract(s.y - t * 0.05 * (0.6 + s4 * 0.8));
      float sw = sin(t * 0.9 + s4 * 30.0);
      p = vec3(s.x - 0.5 + sw * 0.08, u - 0.5, s.z - 0.5 + cos(t * 0.7 + s.x * 30.0) * 0.08) * box;
      rot = t * (1.0 + s4 * 2.0) + s.x * 6.0; size *= 0.7 + s4 * 0.6;
    } else if (uType == 7) {     // sparkle: fixed points that twinkle
      p = (s - 0.5) * box;
      float tw = pow(max(sin(t * (1.5 + s4 * 3.0) + s.x * 80.0), 0.0), 12.0);
      alpha = tw; life = tw; size *= 0.5 + tw;
    } else if (uType == 8) {     // fog puffs
      p = (s - 0.5) * box + vec3(sin(t * 0.05 + s4 * 10.0), 0.0, cos(t * 0.04 + s.x * 10.0)) * 0.6;
      alpha = 0.08 + 0.05 * sin(t * 0.3 + s4 * 20.0); size *= 1.0 + s4 * 2.0;
    } else if (uType == 11) {    // birds: each on its own circling path
      float r = (0.2 + s4 * 0.25) * min(box.x, box.z);
      float w = 0.25 + s.x * 0.2;
      float a = t * w + s.y * 6.2831;
      p = vec3(cos(a) * r, (s.z - 0.5) * box.y * 0.5 + sin(t * 0.7 + s4 * 9.0) * 0.3, sin(a) * r * 0.8);
      p += uCenter * 0.0;
      rot = -a; vDir = w; size *= 0.8 + s4 * 0.5;
      life = fract(t * 2.5 + s4);          // wing beat phase
    } else if (uType == 12) {    // fish: slow gliding loops
      float r = (0.15 + s4 * 0.3) * min(box.x, box.z);
      float a = t * (0.15 + s.x * 0.15) + s.y * 6.2831;
      p = vec3(cos(a) * r, (s.z - 0.5) * box.y + sin(t * 0.4 + s4 * 9.0) * 0.1, sin(a) * r);
      rot = -a; size *= 0.7 + s4 * 0.8; life = fract(t * 1.5 + s4);
    } else if (uType == 13) {    // orbs: slow floating lights
      p = (s - 0.5) * box + vec3(sin(t * 0.2 + s4 * 30.0), sin(t * 0.15 + s.x * 30.0), cos(t * 0.17 + s.z * 30.0)) * 0.5;
      alpha = 0.7 + 0.3 * sin(t * 0.5 + s4 * 40.0); life = alpha; size *= 0.7 + s4 * 0.8;
    }
    p += uCenter;
    vec3 wp = uOrigin + cell * uL + sgn * p;
    // billboard
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vec2 c = aCorner;
    if (rot != 0.0) { float cs = cos(rot), sn = sin(rot); c = vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs); }
    vec2 ext = vec2(size);
    if (uType == 1) ext = vec2(size * 0.25, size * 6.0);
    if (uType == 11) ext = vec2(size * 1.6, size * 0.9);
    if (uType == 12) ext = vec2(size * 1.8, size * 0.8);
    wp += camRight * c.x * ext.x + camUp * c.y * ext.y;
    vCorner = aCorner; vDepth = depth; vFade = aCell.w; vAlpha = alpha; vLife = life;
    vDist = distance(cameraPosition, wp);
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  }
`;

const frag = /* glsl */`
  uniform float uReflect; uniform vec3 uTint; uniform float uHaze; uniform vec3 uHazeColor; uniform float uExposure;
  uniform vec3 uColor; uniform int uType; uniform bool uAdditive;
  varying vec2 vCorner; varying float vDepth; varying float vFade; varying float vAlpha; varying float vLife; varying float vDist; varying float vDir;
  float ign(vec2 p) { return fract(52.9829189 * fract(0.06711056 * p.x + 0.00583715 * p.y)); }
  void main() {
    if (vFade < 0.999 && ign(gl_FragCoord.xy) > vFade) discard;
    float r = length(vCorner) * 2.0;
    float a = vAlpha;
    vec3 col = uColor;
    if (uType == 1) { a *= smoothstep(1.0, 0.2, abs(vCorner.x) * 2.0) * smoothstep(0.5, 0.3, abs(vCorner.y)); }
    else if (uType == 6 || uType == 9 || uType == 10) {
      // leaf-ish shape
      vec2 q = vCorner * 2.0;
      float d = abs(q.x) + abs(q.y) * 0.6 + q.x * q.x * 0.5;
      if (d > 1.0) discard;
      col *= 0.7 + 0.3 * q.y;
    } else if (uType == 11) {
      // bird silhouette: two wing arcs; wing beat from vLife
      vec2 q = vCorner * 2.0;
      float beat = sin(vLife * 6.2831) * 0.45;
      float wing = abs(q.x) * (0.35 + beat * abs(q.x));
      float body = smoothstep(0.22, 0.0, abs(q.y - wing)) * step(abs(q.x), 1.0);
      float head = smoothstep(0.25, 0.1, length(q - vec2(0.0, 0.05)));
      if (body + head < 0.5) discard;
    } else if (uType == 12) {
      vec2 q = vCorner * 2.0;
      float tail = sin(vLife * 6.2831) * 0.3 * max(q.x, 0.0);
      float body = 1.0 - (q.x * q.x * 0.9 + (q.y - tail) * (q.y - tail) * 4.0);
      if (body < 0.0) discard;
      col *= 0.6 + 0.4 * body;
    } else if (uType == 8) { a *= smoothstep(1.0, 0.0, r); }
    else if (uType == 0 || uType == 5 || uType == 3) { if (r > 1.0) discard; a *= smoothstep(1.0, 0.6, r); if (uType == 5) { a *= 0.4 + 0.6 * smoothstep(0.6, 1.0, r); } }
    else { a *= smoothstep(1.0, 0.0, r) * smoothstep(1.0, 0.0, r); }
    float bounce = pow(uReflect, vDepth);
    col *= bounce * pow(uTint, vec3(vDepth));
    float fog = 1.0 - exp(-uHaze * vDist);
    col = mix(col, uHazeColor * bounce, fog);
    col *= uExposure;
    if (uAdditive) { gl_FragColor = vec4(col * a, 1.0); }
    else { if (ign(gl_FragCoord.xy + 17.0) > a) discard; gl_FragColor = vec4(col, 1.0); }
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export class ParticleSystem {
  constructor(spec, shared, cellAttr, L) {
    const n = spec.count ?? 500;
    const type = TYPES[spec.type] ?? 0;
    const pos = new Float32Array(n * 4 * 3);
    const corner = new Float32Array(n * 4 * 2);
    const seed = new Float32Array(n * 4 * 4);
    const idx = new Uint32Array(n * 6);
    let rs = (spec.seed ?? 7) * 1337 + 1;
    const rnd = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
    for (let i = 0; i < n; i++) {
      const s = [rnd(), rnd(), rnd(), rnd()];
      for (let c = 0; c < 4; c++) {
        const v = i * 4 + c;
        corner[v * 2] = (c & 1) ? 0.5 : -0.5;
        corner[v * 2 + 1] = (c & 2) ? 0.5 : -0.5;
        seed.set(s, v * 4);
      }
      idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aCorner', new THREE.BufferAttribute(corner, 2));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.setAttribute('aCell', cellAttr);
    g.instanceCount = 0;
    const box = spec.box ? new THREE.Vector3(...spec.box) : new THREE.Vector3(L, L, L);
    if (spec.boxRel) box.set(spec.boxRel[0] * L, spec.boxRel[1] * L, spec.boxRel[2] * L);
    const center = new THREE.Vector3(...(spec.center || [0, 0, 0]));
    if (spec.centerRel) center.set(spec.centerRel[0] * L, spec.centerRel[1] * L, spec.centerRel[2] * L);
    center.y += (spec.center || spec.centerRel) ? -L / 2 : 0;
    const additive = spec.additive ?? [2, 4, 7, 13, 8].includes(type);
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uL: shared.uL, uOrigin: shared.uOrigin, uTime: shared.uTime, uLatency: shared.uLatency,
        uReflect: shared.uReflect, uTint: shared.uTint, uHaze: shared.uHaze, uHazeColor: shared.uHazeColor, uExposure: shared.uExposure,
        uType: { value: type }, uBox: { value: box }, uCenter: { value: center },
        uSize: { value: spec.size ?? 0.03 }, uSpeed: { value: spec.speed ?? 1 }, uPhase: { value: spec.phase ?? 0 },
        uColor: { value: new THREE.Color(spec.color ?? 0xffffff).multiplyScalar(spec.intensity ?? 1) },
        uAdditive: { value: additive },
      },
      vertexShader: vert, fragmentShader: frag,
      transparent: additive, depthWrite: !additive, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      side: THREE.DoubleSide,
    });
    m.toneMapped = true;
    this.geometry = g; this.material = m;
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = additive ? 10 : 0;
  }
  setCount(c) { this.geometry.instanceCount = c; }
  dispose() { this.geometry.dispose(); this.material.dispose(); }
}
