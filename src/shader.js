// Lattice material: every object is drawn once per visible lattice cell.
// Lighting is computed in ROOM space (the un-mirrored room), so each mirrored
// copy shades exactly like the real room, which is what a true reflection does.
import * as THREE from 'three';

export const MAX_LIGHTS = 8;

const common = /* glsl */`
  uniform float uL;          // room size (m)
  uniform vec3  uOrigin;     // world position of this room's lattice origin
  uniform float uTime;
  uniform float uLatency;    // seconds of lag per bounce
  varying vec3 vRoomPos;
  varying vec3 vRoomNormal;
  varying vec3 vCamRoom;
  varying vec2 vUv;
  varying float vDepth;
  varying float vFade;
  varying float vWorldDist;
`;

export const latticeVertex = /* glsl */`
  ${common}
  attribute vec4 aCell;      // i, j, k, fade
  uniform mat4 uModel;       // object local -> room
  uniform mat3 uNormalModel;
  // animation (room space)
  uniform vec4 uSpin;        // axis xyz, rad/s
  uniform vec3 uSpinPivot;
  uniform vec3 uBobAmp;      // m
  uniform vec2 uBobFreq;     // rad/s, phase
  uniform vec4 uOrbit;       // center xyz, radius (0 = off)
  uniform float uOrbitSpeed; // rad/s
  uniform vec4 uSway;        // amp, freq, baseY, 0
  uniform float uPhase;
  uniform vec4 uWave;        // amp, wavelength, speed, choppiness (0 = off)
  uniform vec2 uFlap;        // oscillating rotation about uSpin.xyz: amplitude (rad), frequency
  uniform float uHideHome;   // 1 = draw only in mirror copies (the viewer's own body)
  uniform sampler2D uVat;    // baked vertex animation: rows of positions then normals per frame
  uniform vec4 uVatInfo;     // frames, rowsPerFrame, width, fps
  attribute float aVid;
  #ifdef HAS_VCOLOR
  attribute vec3 color;
  varying vec3 vColor;
  #endif

  mat3 rotAxis(vec3 axis, float a) {
    axis = normalize(axis);
    float s = sin(a), c = cos(a), oc = 1.0 - c;
    return mat3(
      oc*axis.x*axis.x + c,        oc*axis.x*axis.y + axis.z*s, oc*axis.z*axis.x - axis.y*s,
      oc*axis.x*axis.y - axis.z*s, oc*axis.y*axis.y + c,        oc*axis.y*axis.z + axis.x*s,
      oc*axis.z*axis.x + axis.y*s, oc*axis.y*axis.z - axis.x*s, oc*axis.z*axis.z + c);
  }

  void main() {
    vec3 cell = aCell.xyz;
    float depth = abs(cell.x) + abs(cell.y) + abs(cell.z);
    if (uHideHome > 0.5 && depth < 0.5) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); vFade = 1.0; vUv = uv; vRoomPos = vec3(0.0); vRoomNormal = vec3(0.0, 1.0, 0.0); vCamRoom = vec3(0.0); vWorldDist = 0.0; vDepth = 0.0; return; }
    float t = uTime - depth * uLatency + uPhase;
    vec3 sgn = 1.0 - 2.0 * mod(abs(cell), 2.0);

    vec3 lp = position, ln = normal;
    if (uVatInfo.x > 0.0) {
      float frames = uVatInfo.x, rows = uVatInfo.y, W = uVatInfo.z;
      float fr = mod(max(t, 0.0) * uVatInfo.w, frames);
      float f0 = floor(fr), f1 = mod(f0 + 1.0, frames), k = fr - f0;
      int vid = int(aVid);
      int x = vid - (vid / int(W)) * int(W);
      int y = vid / int(W);
      int rowsI = int(rows);
      ivec2 p0 = ivec2(x, int(f0) * rowsI * 2 + y), p1 = ivec2(x, int(f1) * rowsI * 2 + y);
      lp = mix(texelFetch(uVat, p0, 0).xyz, texelFetch(uVat, p1, 0).xyz, k);
      ln = normalize(mix(texelFetch(uVat, p0 + ivec2(0, rowsI), 0).xyz, texelFetch(uVat, p1 + ivec2(0, rowsI), 0).xyz, k));
    }
    vec3 rp = (uModel * vec4(lp, 1.0)).xyz;
    vec3 rn = normalize(uNormalModel * ln);
    #ifdef HAS_VCOLOR
    vColor = color;
    #endif

    if (uSway.x > 0.0) {
      float h = max(rp.y - uSway.z, 0.0);
      float w = sin(t * uSway.y + rp.x * 0.7 + rp.z * 0.5) * uSway.x * h * h;
      rp.x += w; rp.z += w * 0.6;
    }
    if (uSpin.w != 0.0 || uFlap.x != 0.0) {
      mat3 R = rotAxis(uSpin.xyz, uSpin.w * t + uFlap.x * sin(t * uFlap.y));
      rp = R * (rp - uSpinPivot) + uSpinPivot;
      rn = R * rn;
    }
    if (length(uBobAmp) > 0.0) rp += uBobAmp * sin(t * uBobFreq.x + uBobFreq.y);
    if (uWave.x > 0.0) {
      float k = 6.2831853 / max(uWave.y, 0.01);
      vec2 d1 = normalize(vec2(1.0, 0.6)), d2 = normalize(vec2(-0.7, 1.0)), d3 = normalize(vec2(0.3, -1.0));
      float p1 = dot(d1, rp.xz) * k + t * uWave.z, p2 = dot(d2, rp.xz) * k * 1.7 + t * uWave.z * 1.3, p3 = dot(d3, rp.xz) * k * 3.1 + t * uWave.z * 1.9;
      float h = sin(p1) + 0.5 * sin(p2) + 0.25 * sin(p3);
      rp.y += uWave.x * h;
      float dx = cos(p1) * k * d1.x + 0.5 * cos(p2) * k * 1.7 * d2.x + 0.25 * cos(p3) * k * 3.1 * d3.x;
      float dz = cos(p1) * k * d1.y + 0.5 * cos(p2) * k * 1.7 * d2.y + 0.25 * cos(p3) * k * 3.1 * d3.y;
      rn = normalize(vec3(-uWave.x * dx, 1.0, -uWave.x * dz));
    }
    if (uOrbit.w > 0.0) {
      mat3 R = rotAxis(vec3(0.0, 1.0, 0.0), uOrbitSpeed * t);
      rp = R * (rp - uOrbit.xyz) + uOrbit.xyz;
      rn = R * rn;
    }

    vRoomPos = rp;
    vRoomNormal = rn;
    vUv = uv;
    vDepth = depth;
    vFade = aCell.w;
    vec3 wp = uOrigin + cell * uL + sgn * rp;
    vCamRoom = sgn * (cameraPosition - uOrigin - cell * uL);
    vWorldDist = distance(cameraPosition, wp);
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  }
`;

export const latticeFragment = /* glsl */`
  ${common}
  struct PLight { vec3 position; vec3 color; float range; };
  uniform PLight uLights[${MAX_LIGHTS}];
  uniform int   uNumLights;
  uniform vec3  uHemiSky, uHemiGround;
  uniform float uReflect;    // mirror reflectivity per bounce
  uniform vec3  uTint;       // per-bounce color multiplier
  uniform float uHaze;       // per metre extinction
  uniform vec3  uHazeColor;
  uniform float uExposure;

  uniform vec3  uColor;
  uniform float uOpacity;
  uniform sampler2D uMap;       uniform bool uHasMap;
  uniform sampler2D uNormalMap; uniform bool uHasNormalMap; uniform vec2 uNormalScale;
  uniform sampler2D uRoughMap;  uniform bool uHasRoughMap;  // glTF: g = rough, b = metal
  uniform sampler2D uAoMap;     uniform bool uHasAoMap;
  uniform sampler2D uDispMap;   uniform bool uHasDispMap; uniform float uRelief; // relief in uv units
  uniform vec2 uUvRepeat;
  uniform sampler2D uEmissiveMap; uniform bool uHasEmissiveMap;
  uniform sampler2D uAlphaMap;  uniform bool uHasAlphaMap;
  uniform float uRoughness, uMetalness, uAlphaTest;
  uniform vec3  uEmissive;
  uniform bool  uUnlit;
  uniform float uDepthFade;    // 1 = fade emissive with depth like everything else
  #ifdef HAS_VCOLOR
  varying vec3 vColor;
  #endif

  #define PI 3.14159265359

  float ign(vec2 p) { return fract(52.9829189 * fract(0.06711056 * p.x + 0.00583715 * p.y)); }

  vec3 perturbNormal(vec3 N, vec3 V, vec2 uv, vec3 mapN) {
    vec3 q0 = dFdx(vRoomPos), q1 = dFdy(vRoomPos);
    vec2 st0 = dFdx(uv), st1 = dFdy(uv);
    vec3 T = q0 * st1.t - q1 * st0.t;
    vec3 B = -q0 * st1.s + q1 * st0.s;
    float det = max(dot(T, T), dot(B, B));
    if (det == 0.0) return N;
    float scale = inversesqrt(det);
    mat3 tsn = mat3(T * scale, B * scale, N);
    return normalize(tsn * mapN);
  }

  // parallax occlusion mapping: offsets the uv along the view direction by the height field
  vec2 parallax(vec2 uv, vec3 N, vec3 V) {
    vec3 q0 = dFdx(vRoomPos), q1 = dFdy(vRoomPos);
    vec2 st0 = dFdx(uv), st1 = dFdy(uv);
    vec3 T = q0 * st1.t - q1 * st0.t;
    vec3 B = -q0 * st1.s + q1 * st0.s;
    float det = max(dot(T, T), dot(B, B));
    if (det == 0.0) return uv;
    float sc = inversesqrt(det);
    T *= sc; B *= sc;
    vec3 Vt = vec3(dot(V, T), dot(V, B), dot(V, N));
    float vz = max(Vt.z, 0.08);
    float layers = mix(40.0, 10.0, clamp(Vt.z, 0.0, 1.0));
    vec2 P = (Vt.xy / vz) * uRelief;
    vec2 delta = P / layers;
    float layerDepth = 1.0 / layers;
    float cur = 0.0; vec2 cuv = uv;
    float h = 1.0 - texture2D(uDispMap, cuv).r;
    for (int i = 0; i < 48; i++) {
      if (cur >= h) break;
      cuv -= delta; cur += layerDepth;
      h = 1.0 - texture2D(uDispMap, cuv).r;
    }
    vec2 prev = cuv + delta;
    float after = h - cur;
    float before = (1.0 - texture2D(uDispMap, prev).r) - cur + layerDepth;
    float w = clamp(after / (after - before), 0.0, 1.0);
    return mix(cuv, prev, w);
  }

  float D_GGX(float NoH, float a) { float a2 = a*a; float d = NoH*NoH*(a2-1.0)+1.0; return a2/(PI*d*d); }
  float G_Smith(float NoV, float NoL, float a) { float k = a*0.5; return (NoV/(NoV*(1.0-k)+k))*(NoL/(NoL*(1.0-k)+k)); }
  vec3 F_Schlick(float VoH, vec3 F0) { return F0 + (1.0-F0)*pow(1.0-VoH, 5.0); }

  void main() {
    // dithered fade (next-room preview) — no sorting problems
    if (vFade < 0.999 && ign(gl_FragCoord.xy) > vFade) discard;

    vec2 tuv = vUv * uUvRepeat;
    vec3 V = normalize(vCamRoom - vRoomPos);
    vec3 N = normalize(vRoomNormal);
    if (dot(N, V) < 0.0) N = -N;                      // double-sided
    if (uHasDispMap) tuv = parallax(tuv, N, V);
    vec4 base = vec4(uColor, uOpacity);
    if (uHasMap) base *= texture2D(uMap, tuv);
    #ifdef HAS_VCOLOR
    base.rgb *= vColor;
    #endif
    if (uHasAlphaMap) base.a *= texture2D(uAlphaMap, tuv).r;
    if (base.a < uAlphaTest) discard;

    if (uHasNormalMap) {
      vec3 mapN = texture2D(uNormalMap, tuv).xyz * 2.0 - 1.0;
      mapN.xy *= uNormalScale;
      N = perturbNormal(N, V, vUv * uUvRepeat, mapN);
    }

    float rough = uRoughness, metal = uMetalness;
    if (uHasRoughMap) { vec3 rm = texture2D(uRoughMap, tuv).rgb; rough *= rm.g; metal *= rm.b; }
    rough = clamp(rough, 0.04, 1.0);
    float ao = uHasAoMap ? texture2D(uAoMap, tuv).r : 1.0;

    vec3 albedo = base.rgb;
    vec3 color;
    if (uUnlit) {
      color = albedo;
    } else {
      vec3 F0 = mix(vec3(0.04), albedo, metal);
      vec3 diffuseColor = albedo * (1.0 - metal);
      float NoV = max(dot(N, V), 1e-4);
      // hemisphere ambient (room space; +y is up)
      float up = N.y * 0.5 + 0.5;
      vec3 ambient = mix(uHemiGround, uHemiSky, up) * diffuseColor;
      vec3 R = reflect(-V, N);
      vec3 env = mix(uHemiGround, uHemiSky, R.y * 0.5 + 0.5);
      vec3 Fa = F_Schlick(NoV, F0);
      vec3 ambSpec = env * Fa * (1.0 - rough * 0.85);
      color = (ambient + ambSpec) * ao;
      float a = rough * rough;
      for (int i = 0; i < ${MAX_LIGHTS}; i++) {
        if (i >= uNumLights) break;
        vec3 Ld = uLights[i].position - vRoomPos;
        float d2 = dot(Ld, Ld);
        float d = sqrt(d2);
        vec3 L = Ld / d;
        float NoL = max(dot(N, L), 0.0);
        if (NoL <= 0.0) continue;
        float att = 1.0 / max(d2, 0.01);
        float rng = uLights[i].range;
        if (rng > 0.0) { float x = clamp(1.0 - pow(d / rng, 4.0), 0.0, 1.0); att *= x * x; }
        vec3 H = normalize(L + V);
        float NoH = max(dot(N, H), 0.0), VoH = max(dot(V, H), 0.0);
        vec3 F = F_Schlick(VoH, F0);
        vec3 spec = D_GGX(NoH, a) * G_Smith(NoV, NoL, a) * F / max(4.0 * NoV * NoL, 1e-3);
        vec3 kd = (1.0 - F) * diffuseColor / PI;
        color += (kd + spec) * uLights[i].color * att * NoL;
      }
    }
    vec3 emis = uEmissive;
    if (uHasEmissiveMap) emis *= texture2D(uEmissiveMap, tuv).rgb;
    color += emis;

    // mirror losses per bounce
    float bounceGain = pow(uReflect, vDepth);
    vec3 tint = pow(uTint, vec3(vDepth));
    color *= bounceGain * tint;
    // haze with distance
    float fog = 1.0 - exp(-uHaze * vWorldDist);
    color = mix(color, uHazeColor * bounceGain, fog);

    color *= uExposure;
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function sceneUniforms() {
  const lights = [];
  for (let i = 0; i < MAX_LIGHTS; i++) lights.push({ position: new THREE.Vector3(), color: new THREE.Color(0, 0, 0), range: 0 });
  return {
    uL: { value: 4.572 },
    uOrigin: { value: new THREE.Vector3() },
    uTime: { value: 0 },
    uLatency: { value: 0 },
    uLights: { value: lights },
    uNumLights: { value: 0 },
    uHemiSky: { value: new THREE.Color(0.55, 0.58, 0.65) },
    uHemiGround: { value: new THREE.Color(0.18, 0.16, 0.14) },
    uReflect: { value: 0.92 },
    uTint: { value: new THREE.Color(1, 1, 1) },
    uHaze: { value: 0 },
    uHazeColor: { value: new THREE.Color(0, 0, 0) },
    uExposure: { value: 1 },
  };
}

export function makeLatticeMaterial(shared, props = {}) {
  const u = {
    // shared (same object references => updated once)
    ...shared,
    uModel: { value: new THREE.Matrix4() },
    uNormalModel: { value: new THREE.Matrix3() },
    uSpin: { value: new THREE.Vector4(0, 1, 0, 0) },
    uSpinPivot: { value: new THREE.Vector3() },
    uBobAmp: { value: new THREE.Vector3() },
    uBobFreq: { value: new THREE.Vector2(1, 0) },
    uOrbit: { value: new THREE.Vector4(0, 0, 0, 0) },
    uOrbitSpeed: { value: 0 },
    uSway: { value: new THREE.Vector4(0, 1, 0, 0) },
    uPhase: { value: 0 },
    uWave: { value: new THREE.Vector4(0, 1, 1, 0) },
    uFlap: { value: new THREE.Vector2(0, 0) },
    uHideHome: { value: 0 },
    uVat: { value: props.vat ? props.vat.tex : null },
    uVatInfo: { value: props.vat ? new THREE.Vector4(props.vat.frames, props.vat.rows, props.vat.width, props.vat.fps) : new THREE.Vector4(0, 0, 0, 0) },
    uColor: { value: new THREE.Color(props.color ?? 0xffffff) },
    uOpacity: { value: props.opacity ?? 1 },
    uMap: { value: props.map ?? null }, uHasMap: { value: !!props.map },
    uNormalMap: { value: props.normalMap ?? null }, uHasNormalMap: { value: !!props.normalMap },
    uNormalScale: { value: props.normalScale ?? new THREE.Vector2(1, 1) },
    uRoughMap: { value: props.roughnessMap ?? null }, uHasRoughMap: { value: !!props.roughnessMap },
    uAoMap: { value: props.aoMap ?? null }, uHasAoMap: { value: !!props.aoMap },
    uDispMap: { value: props.dispMap ?? null }, uHasDispMap: { value: !!props.dispMap }, uRelief: { value: props.relief ?? 0 },
    uUvRepeat: { value: new THREE.Vector2(props.uvRepeat ?? 1, props.uvRepeat ?? 1) },
    uEmissiveMap: { value: props.emissiveMap ?? null }, uHasEmissiveMap: { value: !!props.emissiveMap },
    uAlphaMap: { value: props.alphaMap ?? null }, uHasAlphaMap: { value: !!props.alphaMap },
    uRoughness: { value: props.roughness ?? 0.8 },
    uMetalness: { value: props.metalness ?? 0 },
    uAlphaTest: { value: props.alphaTest ?? 0 },
    uEmissive: { value: new THREE.Color(props.emissive ?? 0x000000).multiplyScalar(props.emissiveIntensity ?? 1) },
    uUnlit: { value: !!props.unlit },
    uDepthFade: { value: 1 },
  };
  const m = new THREE.ShaderMaterial({
    defines: props.vertexColors ? { HAS_VCOLOR: '' } : {},
    uniforms: u,
    vertexShader: latticeVertex,
    fragmentShader: latticeFragment,
    side: THREE.DoubleSide,
    transparent: false,
  });
  m.toneMapped = true;
  return m;
}
