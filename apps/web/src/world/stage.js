// Interactive 3D stage: one service at a time, built in front of the visitor. Drag or tilt to look around.
import { THREE, cl, out, studio } from './kit.js';
import { AR, BUILD, EN } from './islands.js';

const GROUND = '#0b7285';
const FAR = '#075a69';
const WIDE = { website: 1.16, storeplus: 1.08, content: 1.04, landing: 1.06 };
const LIFT = { website: 2.9, landing: 2.5, storeplus: 2.4, content: 2.3, consult: 2.3 };

/** Draws into `canvas` until `destroy()`. `still` shows the finished scene without any looping
 * motion. `words` is the text block laid over the canvas: the scene keeps clear of it. */
export async function mount(canvas, { lang, id, still, words, onSlow }) {
  await Promise.all([600, 700].map((w) => document.fonts.load(`${w} 40px "IBM Plex Sans Arabic"`, lang === 'ar' ? 'عربي 60' : 'abc 60')));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(FAR);
  scene.fog = new THREE.Fog(FAR, 34, 90);
  studio(renderer, scene, { span: 8.5 });
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: GROUND, roughness: 0.9 }),
  );
  floor.position.y = -0.76;
  floor.receiveShadow = true;
  scene.add(floor);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 300);

  const rigs = new Map();
  const rig = (key) => {
    if (!rigs.has(key)) {
      const r = BUILD[key](lang === 'ar' ? AR : EN);
      r.g.visible = false;
      scene.add(r.g);
      rigs.set(key, r);
    }
    return rigs.get(key);
  };

  let current = id;
  let leaving = null;
  let started = still ? -99 : performance.now() / 1000 + 0.1;
  let turn = 0;
  let speed = 0;
  let tiltX = 0;
  let tiltY = 0;
  let dragX = null;
  let raf = 0;
  let last = 0;
  let running = false;
  let pace = [];
  let ratio = Math.min(devicePixelRatio, 2);
  let motion = !still;
  let free = 1; // share of the height left for the scene

  const draw = (now) => {
    const t = now / 1000;
    const age = t - started;
    if (leaving) {
      const k = cl((t - leaving.at) / 0.45);
      leaving.rig.g.position.y = -9 * k * k;
      leaving.rig.g.visible = k < 1;
      if (k >= 1) leaving = null;
    }
    const r = rig(current);
    r.g.visible = age > 0;
    r.g.position.y = 0;
    r.update(motion ? cl(age / 2.8) : 1, motion ? t : 2);
    const a = camera.aspect;
    const dist = (WIDE[current] ?? 1) * Math.max(9.6 / (0.536 * a), 12.4 / (0.536 * free)) + (motion ? 5 * (1 - out(cl(age / 1.6))) : 0);
    const az = -0.36 + turn + tiltX + (motion ? 0.16 * Math.sin(t * 0.35) : 0);
    const el = 0.27 + tiltY;
    const y = LIFT[current] ?? 1.9;
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, y + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(0, y, 0);
    renderer.render(scene, camera);
  };

  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const busy = dragX !== null || Math.abs(speed) > 0.0004 || now / 1000 - started < 3.2;
    if (!busy && now - last < 32) return; // settled scenes need half the frames
    // A device that cannot keep up gets fewer pixels first, then a still scene.
    if (last) pace.push(now - last);
    last = now;
    const spent = pace.reduce((sum, ms) => sum + ms, 0);
    if (pace.length >= 4 && spent / pace.length > 250) {
      onSlow();
      return;
    }
    if (pace.length === 20) {
      if (spent > 1400 && ratio === 1) {
        onSlow();
        return;
      }
      if (spent > 900 && ratio > 1) {
        ratio = 1;
        size();
      }
      pace = [];
    }
    if (dragX === null) {
      turn += speed;
      speed *= 0.94;
    }
    draw(now);
  };
  const run = (on) => {
    if (on === running) return;
    running = on;
    cancelAnimationFrame(raf);
    last = 0;
    pace = [];
    if (on) raf = requestAnimationFrame(loop);
  };
  const paint = () => {
    if (!running) draw(performance.now());
  };

  const size = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Leave room for the words: beside the scene on wide screens, under it on phones.
    if (w / h > 1.2) {
      free = 1;
      camera.setViewOffset(w, h, w * (lang === 'ar' ? 0.2 : -0.2), 0, w, h);
    } else {
      free = Math.max(0.35, 1 - (words.offsetHeight - 64) / h);
      camera.setViewOffset(w, h, 0, (h * (1 - free)) / 2, w, h);
    }
    paint();
  };
  const watch = new ResizeObserver(size);
  watch.observe(canvas);

  canvas.addEventListener('pointerdown', (e) => {
    dragX = e.clientX;
    speed = 0;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (dragX === null) return;
    speed = -(e.clientX - dragX) * 0.0075;
    turn += speed;
    dragX = e.clientX;
    paint();
  });
  const release = () => (dragX = null);
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    turn += d * 0.25;
    paint();
  });
  // Android phones: the scene leans with the hand. (iOS asks a permission question, so it is left out.)
  const lean = (e) => {
    if (!motion || e.gamma === null) return;
    tiltX += (Math.max(-30, Math.min(30, e.gamma)) * -0.006 - tiltX) * 0.1;
    tiltY += (Math.max(-20, Math.min(20, e.beta - 45)) * 0.004 - tiltY) * 0.1;
  };
  if (typeof DeviceOrientationEvent !== 'undefined' && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', lean);

  size();
  draw(performance.now());
  return {
    run,
    show(next) {
      if (next === current) return;
      const t = performance.now() / 1000;
      if (motion) {
        if (leaving) leaving.rig.g.visible = false;
        leaving = { rig: rig(current), at: t };
        started = t + 0.28;
      } else rig(current).g.visible = false;
      current = next;
      turn = 0;
      speed = 0;
      paint();
    },
    setMotion(on) {
      motion = on;
      run(on);
      if (!on) {
        started = -99;
        if (leaving) leaving.rig.g.visible = false;
        leaving = null;
        draw(performance.now());
      }
    },
  };
}
