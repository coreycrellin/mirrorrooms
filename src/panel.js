import { VIEWER_NAMES } from './viewers.js';
import GUI from 'lil-gui';

export function buildPanel(settings, app, roomNames) {
  const gui = new GUI({ title: 'Mirror Rooms' });
  gui.close(); // collapsed on load; the title bar opens it
  gui.domElement.addEventListener('pointerdown', (e) => e.stopPropagation());

  const room = gui.addFolder('Room');
  room.add(settings, 'roomSize', 6, 80, 1).name('size (ft)').onFinishChange(() => app.setRoomSize());
  room.add(settings, 'jumpTo', roomNames).name('this room is').onChange((v) => app.jumpTo(v));
  room.add({ random: () => app.randomRoom() }, 'random').name('random room here');
  room.add({ index: () => window.open(import.meta.env.BASE_URL + 'rooms.html', '_blank') }, 'index').name('all rooms (index page)');
  room.add({ rnd: () => app.randomizeLook() }, 'rnd').name('random look (R)');
  room.add({ reset: () => app.resetLook() }, 'reset').name('default look (D)');
  room.add({ home: () => app.goHome() }, 'home').name('back to start');

  const mir = gui.addFolder('Mirrors');
  mir.add(settings, 'depth', 1, 24, 1).name('bounces visible');
  mir.add(settings, 'reflect', 0.5, 1, 0.005).name('reflectivity');
  mir.addColor(settings, 'tint').name('tint per bounce');
  mir.add(settings, 'latency', 0, 2, 0.01).name('latency (s / bounce)');
  mir.add(settings, 'haze', 0, 0.1, 0.001).name('haze');
  mir.addColor(settings, 'hazeColor').name('haze color');
  mir.add(settings, 'previewRange', 0, 6, 0.1).name('see-through range (m)');
  mir.add(settings, 'previewStrength', 0, 1, 0.01).name('see-through strength');

  const st = gui.addFolder('Structure');
  st.add(settings.structure, 'type', { 'none (pure mirror)': 'none', 'light strips': 'light', 'dark beams': 'dark' }).name('frame').onChange(() => app.rebuildStructure());
  st.add(settings.structure, 'shape', ['square', 'round', 'hex']).name('beam shape').onChange(() => app.rebuildStructure());
  st.add(settings.structure, 'thickness', 0.001, 0.3, 0.001).name('thickness (m)').onFinishChange(() => app.rebuildStructure());
  st.addColor(settings.structure, 'color').name('color').onChange(() => app.rebuildStructure());
  st.add(settings.structure, 'glow', 0, 12, 0.1).name('glow (light strips)').onFinishChange(() => app.rebuildStructure());
  st.add(settings.structure, 'metalness', 0, 1, 0.01).name('metalness (beams)').onFinishChange(() => app.rebuildStructure());
  st.add(settings.structure, 'roughness', 0, 1, 0.01).name('roughness (beams)').onFinishChange(() => app.rebuildStructure());
  st.add(settings.structure, 'joints', ['none', 'cube', 'sphere']).name('corner joints').onChange(() => app.rebuildStructure());
  st.add(settings.structure, 'jointSize', 0.01, 0.6, 0.005).name('joint size (m)').onFinishChange(() => app.rebuildStructure());

  const light = gui.addFolder('Light');
  light.add(settings, 'exposure', 0.1, 4, 0.01).name('exposure');
  light.add(settings, 'ambient', 0, 3, 0.01).name('ambient');
  light.add(settings, 'lampStrength', 0, 3, 0.01).name('lamps');

  const vw = gui.addFolder('You are');
  vw.add(settings, 'viewer', VIEWER_NAMES).name('viewer (V random, shift-V next)').onChange((v) => app.setViewer(v));
  vw.add({ rnd: () => app.randomViewer() }, 'rnd').name('random viewer');
  const mv = gui.addFolder('Movement');
  mv.add(settings, 'mode', ['fly', 'walk']).name('mode');
  mv.add(settings, 'speed', 0.5, 20, 0.1).name('speed (m/s)');
  mv.add(settings, 'sensitivity', 0.2, 3, 0.05).name('mouse sensitivity');
  mv.add(settings, 'fov', 40, 120, 1).name('field of view').onChange(() => app.setFov());
  mv.add(settings, 'eyeHeight', 0.3, 3, 0.05).name('eye height (walk, m)');

  const snd = gui.addFolder('Sound');
  snd.add(settings, 'sound').name('on').onChange(() => app.sound.setEnabled(settings.sound && !settings.paused));
  snd.add(settings, 'volume', 0, 1, 0.01).name('volume').onChange(() => app.sound.setVolume(settings.volume));

  const perf = gui.addFolder('Performance');
  perf.add(settings, 'paused').name('pause rendering (P)').onChange((v) => app.setPaused(v));
  perf.add({ fullscreen: () => app.toggleFullscreen() }, 'fullscreen').name('fullscreen (F)');
  perf.add(settings, 'pixelRatio', 0.5, 2, 0.25).name('render scale').onChange(() => { app.prCeiling = settings.pixelRatio; app.setPixelRatio(); });
  perf.add(settings, 'autoDepth').name('fit bounces to budget');
  perf.add(settings, 'triBudget', 2, 60, 1).name('budget (M triangles / frame)');
  perf.add(settings, 'showHud').name('show readout').onChange(() => app.hud.style.display = settings.showHud ? '' : 'none');

  perf.close(); light.close(); mv.close(); snd.close();
  gui.onChange(() => app.applySettings());
  return gui;
}
