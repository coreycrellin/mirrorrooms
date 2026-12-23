import * as THREE from 'three';
import { asset } from './paths.js';
// One muted-by-default <video> per url; the texture samples it, the Ambience feeds its audio into the room mix.
const videos = new Map();
let unlocked = false;
export function getVideo(url) {
  if (videos.has(url)) return videos.get(url);
  const el = document.createElement('video');
  el.src = asset(url); el.loop = true; el.muted = true; el.playsInline = true; el.crossOrigin = 'anonymous'; el.preload = 'auto';
  el.style.display = 'none'; document.body.appendChild(el);
  const tex = new THREE.VideoTexture(el);
  tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const v = { el, tex, playing: false };
  videos.set(url, v);
  if (unlocked) { v.playing = true; el.play().catch(() => { v.playing = false; }); }
  return v;
}
export function playVideos() { unlocked = true; for (const v of videos.values()) if (!v.playing) { v.playing = true; v.el.play().catch(() => { v.playing = false; }); } }
