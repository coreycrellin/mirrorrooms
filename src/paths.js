// Asset URLs that survive a sub-path deploy (Vite base) and the web build's .glb models.
export const BASE = import.meta.env.BASE_URL;                 // '/' in dev, '/mirrorrooms/' on the site
export const asset = (p) => BASE + String(p).replace(/^\//, '');
export const MODEL_EXT = import.meta.env.PROD ? 'glb' : 'gltf';  // the web build ships shrunk single-file models
