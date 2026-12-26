// Building blocks of the 3D service world (shapes, printed labels, timeline, studio light).
// The same scenes are used for the package pictures and the promo videos.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE };
export const C = {
  teal: '#0b7285',
  dark: '#085262',
  deep: '#0a4f5d',
  gold: '#e2b233',
  goldD: '#c9a227',
  soft: '#d3edf2',
  cream: '#fbf0cd',
  white: '#f7fbfc',
  ink: '#10232a',
  sky: '#6fbfce',
  mid: '#2b93a6',
  mint: '#3fa796',
};
export const cl = (x) => Math.max(0, Math.min(1, x)),
  seg = (t, a, b) => cl((t - a) / (b - a)),
  mix = (a, b, k) => a + (b - a) * k;
export const out = (x) => 1 - Math.pow(1 - x, 3),
  io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const back = (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
export const FONT = '"IBM Plex Sans Arabic", sans-serif';
const cache = new Map();
export const M = (c, rough = 0.5, metal = 0, more) => {
  const k = c + rough + metal + (more ? JSON.stringify(more) : '');
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, ...more }));
  return cache.get(k);
};
export const GOLD = () => M('#f0b92f', 0.32, 0.3);
const mat = (c) => (typeof c === 'string' ? M(c) : c);
export const mesh = (geo, c, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat(c));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};
const gc = new Map(),
  G = (k, f) => {
    if (!gc.has(k)) gc.set(k, f());
    return gc.get(k);
  };
/** Rounded box standing on y. */
export const box = (w, h, d, c, x = 0, y = 0, z = 0, r = 0.08) =>
  mesh(
    G(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01))),
    c,
    x,
    y + h / 2,
    z,
  );
export const rrect = (w, h, r) => {
  const s = new THREE.Shape(),
    a = w / 2,
    b = h / 2;
  s.moveTo(-a + r, -b);
  s.lineTo(a - r, -b);
  s.absarc(a - r, -b + r, r, -Math.PI / 2, 0);
  s.lineTo(a, b - r);
  s.absarc(a - r, b - r, r, 0, Math.PI / 2);
  s.lineTo(-a + r, b);
  s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-a, -b + r);
  s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
export const extr = (shape, d, bev = 0.04, seg2 = 7) => {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, d - 2 * bev),
    bevelEnabled: bev > 0,
    bevelThickness: bev,
    bevelSize: bev,
    bevelOffset: -bev,
    bevelSegments: 2,
    curveSegments: seg2,
  });
  g.translate(0, 0, bev - d / 2);
  return g;
};
/** Upright rounded panel facing +z, standing on y. */
export const panel = (w, h, d, c, x = 0, y = 0, z = 0, r = 0.2) =>
  mesh(
    G(`p${w},${h},${d},${r}`, () => extr(rrect(w, h, r), d, Math.min(0.045, d / 2.5))),
    c,
    x,
    y + h / 2,
    z,
  );
export const slab = (w, d, h, c, y = 0, r = 1.3) => {
  const m = mesh(
    G(`s${w},${d},${h},${r}`, () => {
      const g = extr(rrect(w, d, r), h, Math.min(0.1, h / 2.5), 14);
      g.rotateX(-Math.PI / 2);
      return g;
    }),
    c,
    0,
    y + h / 2,
    0,
  );
  return m;
};
export const cyl = (rt, rb, h, c, x = 0, y = 0, z = 0, n = 26) =>
  mesh(
    G(`c${rt},${rb},${h},${n}`, () => new THREE.CylinderGeometry(rt, rb, h, n)),
    c,
    x,
    y + h / 2,
    z,
  );
/** Cylinder with soft edges. */
export const puck = (r, h, c, x = 0, y = 0, z = 0, b = 0.05) =>
  mesh(
    G(`k${r},${h},${b}`, () => {
      const p = [],
        n = 4;
      p.push(new THREE.Vector2(0, 0));
      for (let i = 0; i <= n; i++) {
        const a = ((i / n) * Math.PI) / 2;
        p.push(new THREE.Vector2(r - b + b * Math.sin(a), b - b * Math.cos(a)));
      }
      for (let i = 0; i <= n; i++) {
        const a = ((i / n) * Math.PI) / 2;
        p.push(new THREE.Vector2(r - b + b * Math.cos(a), h - b + b * Math.sin(a)));
      }
      p.push(new THREE.Vector2(0, h));
      return new THREE.LatheGeometry(p, 40);
    }),
    c,
    x,
    y,
    z,
  );
export const ball = (r, c, x = 0, y = 0, z = 0) =>
  mesh(
    G(`o${r}`, () => new THREE.SphereGeometry(r, 20, 14)),
    c,
    x,
    y,
    z,
  );
export const ring = (r, t, c, x = 0, y = 0, z = 0, arc = Math.PI * 2) =>
  mesh(
    G(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 10, 40, arc)),
    c,
    x,
    y,
    z,
  );
export const cone = (r, h, c, x = 0, y = 0, z = 0, n = 32) =>
  mesh(
    G(`n${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n)),
    c,
    x,
    y + h / 2,
    z,
  );
export const cap = (r, h, c, x = 0, y = 0, z = 0) =>
  mesh(
    G(`a${r},${h}`, () => new THREE.CapsuleGeometry(r, h, 5, 16)),
    c,
    x,
    y + r + h / 2,
    z,
  );
export const poly = (pts, d, c, x = 0, y = 0, z = 0, b = 0.03) => {
  const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
  return mesh(extr(s, d, b), c, x, y, z);
};
export const group = (...o) => {
  const g = new THREE.Group();
  g.add(...o);
  return g;
};
export const at = (o, x, y, z, ry = 0, s = 1) => {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  o.scale.setScalar(s);
  return o;
};
/** Text or any 2D drawing printed on a plane. */
export const decal = (w, h, draw, px = 150) => {
  const c = document.createElement('canvas');
  c.width = Math.round(w * px);
  c.height = Math.round(h * px);
  const g = c.getContext('2d');
  g.scale(px, px);
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  m.receiveShadow = true;
  return m;
};
export const text = (s, w, h, size, color = '#fff', weight = 700, align = 'center', px = 150) =>
  decal(
    w,
    h,
    (g) => {
      g.fillStyle = color;
      g.font = `${weight} ${size}px ${FONT}`;
      g.direction = /[\u0600-\u06ff]/.test(s) ? 'rtl' : 'ltr';
      g.textAlign = align;
      g.textBaseline = 'middle';
      g.fillText(s, align === 'center' ? w / 2 : align === 'right' ? w : 0, h / 2 + size * 0.04);
    },
    px,
  );
export const checkGeo = () =>
  G('chk', () =>
    extr(
      new THREE.Shape(
        [
          [-0.5, 0.02],
          [-0.34, 0.18],
          [-0.12, -0.04],
          [0.36, 0.44],
          [0.52, 0.28],
          [-0.12, -0.36],
        ].map((p) => new THREE.Vector2(...p)),
      ),
      0.16,
      0.04,
    ),
  );
export const check = (r, c = C.teal, m = C.white) => {
  const k = puck(r, r * 0.4, c, 0, 0, 0, r * 0.1);
  k.rotation.x = Math.PI / 2;
  k.position.z = -r * 0.2;
  const v = mesh(checkGeo(), m, 0, -r * 0.03, r * 0.24);
  v.scale.setScalar(r * 1.05);
  return group(k, v);
};
export const bubble = (w, h, c, tail = -1) => {
  const p = panel(w, h, 0.26, c, 0, 0, 0, Math.min(h / 2.2, 0.32)),
    t = mesh(
      G('tail', () =>
        extr(
          new THREE.Shape(
            [
              [-0.2, 0.1],
              [0.22, 0.1],
              [-0.16, -0.3],
            ].map((q) => new THREE.Vector2(...q)),
          ),
          0.26,
          0.04,
        ),
      ),
      c,
      tail * (w / 2 - 0.42),
      0,
      0,
    );
  if (tail > 0) t.rotation.y = Math.PI;
  return group(p, t);
};
/** Little person. */
export const pawn = (c, head = '#f0c9a4') => group(cap(0.24, 0.42, c), ball(0.235, head, 0, 1.16, 0));
export const tree = (h = 1, c = C.mint) =>
  group(cyl(0.06, 0.08, 0.5 * h, '#b98b4a'), ball(0.42 * h, c, 0, 0.8 * h, 0), ball(0.3 * h, c, 0.2 * h, 1.12 * h, 0.05));
export const mark = (s = 1) => {
  // </> cube
  const g = new THREE.Group();
  g.add(box(2, 2, 2, C.white, 0, -1, 0, 0.32));
  const st = (a, b, c2, w = 0.2) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      L = Math.hypot(dx, dy),
      m = panel(L + w, w, 0.2, c2, 0, 0, 0, w / 2.01);
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
    m.rotation.z = Math.atan2(dy, dx);
    return m;
  };
  const face = () =>
    group(
      st([-0.28, 0.4], [-0.68, 0], C.teal),
      st([-0.68, 0], [-0.28, -0.4], C.teal),
      st([0.28, 0.4], [0.68, 0], C.teal),
      st([0.68, 0], [0.28, -0.4], C.teal),
      st([0.12, 0.52], [-0.12, -0.52], GOLD()),
    );
  for (let i = 0; i < 4; i++) {
    const f = face(),
      a = (i * Math.PI) / 2;
    f.position.set(Math.sin(a) * 1.03, 0, Math.cos(a) * 1.03);
    f.rotation.y = a;
    g.add(f);
  }
  g.scale.setScalar(s);
  return g;
};
/** Timeline: every part arrives at its moment (0–1) and the loops run on time. */
export class Rig {
  constructor() {
    this.g = new THREE.Group();
    this.tl = [];
    this.loops = [];
  }
  add(o, a = 0, mode = 'grow', dur = 0.14, parent = this.g) {
    parent.add(o);
    this.tl.push({ o, a, mode, dur, p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() });
    return o;
  }
  loop(f) {
    this.loops.push(f);
  }
  update(p, t = 0) {
    for (const { o, a, mode, dur, p: P, r: R, s: S } of this.tl) {
      const k = cl((p - a) / dur),
        e = back(k);
      o.visible = k > 0;
      if (!o.visible) continue;
      o.position.copy(P);
      o.rotation.copy(R);
      o.scale.copy(S);
      const f = Math.max(0.001, e);
      if (mode === 'grow') o.scale.multiplyScalar(f);
      else if (mode === 'rise') o.scale.y *= f;
      else if (mode === 'drop') {
        o.position.y += 4.2 * (1 - out(k));
        o.scale.multiplyScalar(Math.min(1, 0.4 + k * 1.2));
      } else if (mode === 'pop') {
        o.position.z += 2.2 * (1 - out(k));
        o.scale.multiplyScalar(f);
        o.rotation.x += 1.2 * (1 - out(k));
      } else if (mode === 'flip') {
        o.rotation.y += Math.PI * (1 - out(k));
        o.scale.multiplyScalar(Math.min(1, k * 2.5));
      } else if (mode === 'spin') {
        o.rotation.y -= 3.4 * (1 - out(k));
        o.scale.multiplyScalar(f);
      } else if (mode === 'left') {
        o.position.x -= 4 * (1 - out(k));
        o.scale.multiplyScalar(Math.min(1, k * 2));
      } else if (mode === 'right') {
        o.position.x += 4 * (1 - out(k));
        o.scale.multiplyScalar(Math.min(1, k * 2));
      }
    }
    for (const f of this.loops) f(t, p);
  }
}
/** Soft studio: big light panels reflected on every surface, one sun for shadows. */
export const studio = (renderer, scene, { sky = '#dff3f7', env = 0.5, shadow = 1024, span = 9 } = {}) => {
  const s = new THREE.Scene(),
    add = (c, i, w, h, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
  s.background = new THREE.Color(sky).multiplyScalar(0.75);
  add('#fff', 7, 9, 9, 0, 12, 2);
  add('#fff', 4.5, 5, 12, -12, 5, 5);
  add('#fff3d6', 3, 5, 10, 12, 4, 3);
  add('#bfe6ee', 1.6, 24, 6, 0, 2, 14);
  add('#7ab8c4', 0.8, 30, 30, 0, -12, 0);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(s, 0.02).texture;
  scene.environmentIntensity = env;
  const sun = new THREE.DirectionalLight('#fff3df', 2.35);
  sun.position.set(-7, 13, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadow, shadow);
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 60 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  sun.shadow.blurSamples = 12;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#eaf8fb', '#5d98a3', 0.9));
  return sun;
};
