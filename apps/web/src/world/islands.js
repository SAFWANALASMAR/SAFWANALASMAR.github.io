// One small living world per service. Each returns a Rig: update(progress 0–1, seconds).
import {
  THREE,
  C,
  M,
  GOLD,
  Rig,
  box,
  panel,
  slab,
  cyl,
  puck,
  ball,
  ring,
  cone,
  cap,
  poly,
  group,
  at,
  text,
  check,
  bubble,
  pawn,
  tree,
  mesh,
  extr,
  cl,
  seg,
  mix,
  out,
  io,
} from './kit.js';
export const AR = {
  order: 'اطلب الآن',
  got: 'وصلك طلب',
  home: 'الرئيسية',
  about: 'من نحن',
  serv: 'خدماتنا',
  work: 'أعمالنا',
  contact: 'تواصل',
  shop: 'متجرك',
  report: 'تقرير الشهر',
  plan: 'خطة الشهر',
  min: 'دقيقة',
  data: 'بيانات',
  site: 'موقعك',
};
export const EN = {
  order: 'Order now',
  got: 'New order',
  home: 'Home',
  about: 'About',
  serv: 'Services',
  work: 'Work',
  contact: 'Contact',
  shop: 'Your store',
  report: 'Monthly report',
  plan: 'Month plan',
  min: 'minutes',
  data: 'Data',
  site: 'Your site',
};
const base = (R, top = C.white, rim = C.gold) => {
  R.add(slab(7, 7, 0.34, rim === C.gold ? GOLD() : rim, -0.72, 1.5), 0, 'grow', 0.1);
  R.add(slab(7, 7, 0.4, top, -0.4, 1.5), 0.02, 'grow', 0.12);
};
const landscape = (w, h) => {
  // picture tile with relief
  const g = group(panel(w, h, 0.14, C.mid, 0, 0, 0, 0.12)),
    k = h / 1.3;
  const s = ball(0.17 * k, GOLD(), w * 0.27, h * 0.72, 0.1);
  g.add(s);
  g.add(
    poly(
      [
        [-w * 0.42, 0],
        [-w * 0.13, h * 0.55],
        [w * 0.14, 0],
      ],
      0.12,
      C.dark,
      0,
      h * 0.07,
      0.11,
    ),
    poly(
      [
        [-w * 0.08, 0],
        [w * 0.16, h * 0.38],
        [w * 0.41, 0],
      ],
      0.12,
      C.sky,
      0,
      h * 0.07,
      0.17,
    ),
  );
  return g;
};
const bar = (w, c, x, y, z = 0, h = 0.13, d = 0.1) => panel(w, h, d, c, x, y, z, h / 2.01);

function landing(T) {
  const R = new Rig();
  base(R);
  // the page
  const pg = group(panel(3.3, 5.4, 0.3, C.dark, 0, 0, 0, 0.34), panel(3.02, 5.12, 0.14, C.white, 0, 0.14, 0.13, 0.24));
  const page = R.add(at(pg, 0.95, 0.02, -0.7, -0.22), 0.06, 'drop', 0.13);
  const z = 0.24;
  R.add(bar(0.7, C.teal, 0.98, 4.8, z), 0.17, 'pop', 0.1, page);
  R.add(group(bar(0.4, C.ink, 0, 0, 0, 0.055), bar(0.4, C.ink, 0, 0.12, 0, 0.055)), 0.18, 'pop', 0.1, page).position.set(-1.1, 4.8, z);
  R.add(at(landscape(2.6, 1.36), 0, 3.22, z + 0.03), 0.22, 'pop', 0.12, page);
  R.add(bar(2.1, C.ink, 0.22, 2.86, z, 0.17), 0.29, 'pop', 0.1, page);
  R.add(bar(2.55, C.sky, 0, 2.6, z, 0.1), 0.31, 'pop', 0.1, page);
  R.add(bar(1.7, C.sky, 0.42, 2.42, z, 0.1), 0.33, 'pop', 0.1, page);
  [C.soft, C.cream, C.soft].forEach((c, i) => {
    const ic = [
      box(0.3, 0.3, 0.2, C.teal, 0, 0.32, 0.12, 0.05),
      ball(0.17, GOLD(), 0, 0.47, 0.14),
      at(cone(0.19, 0.32, C.teal, 0, 0, 0, 4), 0, 0.46, 0.14, 0.78),
    ][i];
    const g = group(panel(0.78, 0.9, 0.14, c, 0, 0, 0, 0.12), ic, bar(0.46, C.teal, 0, 0.14, 0.08, 0.07, 0.06));
    R.add(at(g, 0.91 - i * 0.91, 1.32, z), 0.36 + i * 0.03, 'pop', 0.11, page);
  });
  const btn = group(panel(2.5, 0.62, 0.3, GOLD(), 0, 0, 0, 0.29), at(text(T.order, 2.2, 0.6, 0.36, C.ink), 0, 0.31, 0.162));
  R.add(at(btn, 0, 0.46, z + 0.08), 0.48, 'pop', 0.13, page);
  R.loop((t, p) => {
    btn.position.z = z + 0.08 + (p > 0.62 ? 0.05 * Math.sin(t * 4) : 0) + (p < 0.61 ? 2.2 * (1 - out(cl((p - 0.48) / 0.13))) : 0);
  });
  // landing pad + rocket
  R.add(
    at(
      group(
        puck(1.32, 0.16, C.dark),
        at(mesh(new THREE.TorusGeometry(0.98, 0.05, 10, 48).rotateX(Math.PI / 2), GOLD()), 0, 0.16, 0),
        at(mesh(new THREE.TorusGeometry(0.5, 0.035, 10, 40).rotateX(Math.PI / 2), C.white), 0, 0.16, 0),
      ),
      -1.95,
      0,
      1.55,
    ),
    0.1,
    'grow',
    0.12,
  );
  const prof = [
    [0, 0],
    [0.3, 0],
    [0.42, 0.35],
    [0.46, 0.8],
    [0.4, 1.3],
    [0.24, 1.72],
    [0.08, 1.95],
    [0, 1.98],
  ].map((q) => new THREE.Vector2(...q));
  const body = mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(30), 40), M(C.white, 0.35)),
    nose = mesh(
      new THREE.LatheGeometry(
        new THREE.SplineCurve(
          [
            [0.405, 1.3],
            [0.24, 1.73],
            [0.08, 1.97],
            [0, 2.0],
          ].map((q) => new THREE.Vector2(q[0] * 1.03, q[1])),
        ).getPoints(20),
        40,
      ),
      GOLD(),
    );
  const win = group(
    at(mesh(new THREE.TorusGeometry(0.17, 0.05, 12, 32), GOLD()), 0, 0.95, 0.44),
    at(ball(0.15, M('#0a4f5d', 0.1, 0.2)), 0, 0.95, 0.39),
  );
  win.rotation.x = -0.05;
  const fins = [0, 1, 2].map((i) => {
    const f = poly(
      [
        [0.3, 0.62],
        [0.78, 0.02],
        [0.78, -0.28],
        [0.34, 0.08],
      ],
      0.12,
      C.teal,
    );
    f.rotation.y = (i * Math.PI * 2) / 3 + Math.PI / 6 + 0.5;
    return f;
  });
  const flame = group(at(cone(0.22, 0.8, M('#ffcf57', 0.6, 0, { emissive: '#ffb020', emissiveIntensity: 1.4 })), 0, 0, 0));
  flame.children[0].rotation.x = Math.PI;
  flame.children[0].position.y = -0.4;
  const rocket = group(body, nose, win, ...fins, flame);
  rocket.rotation.y = 0.25;
  R.g.add(rocket);
  const smoke = Array.from({ length: 9 }, (_, i) => {
    const s = ball(0.3 + (i % 3) * 0.09, M('#ffffff', 0.9));
    s.castShadow = false;
    R.g.add(s);
    return s;
  });
  R.loop((t, p) => {
    const k = seg(p, 0.5, 0.8);
    rocket.visible = k > 0;
    rocket.position.set(-1.95 + Math.sin(k * 7) * 0.12 * (1 - k), 0.46 + 9 * Math.pow(1 - k, 2.4), 1.55);
    rocket.rotation.z = Math.sin(k * 9) * 0.05 * (1 - k);
    const f = 1 - seg(p, 0.78, 0.82);
    flame.visible = f > 0;
    flame.scale.set(1, (0.8 + 0.25 * Math.sin(t * 40)) * Math.max(0.01, f), 1);
    smoke.forEach((s, i) => {
      const u = seg(p, 0.69 + (i % 3) * 0.02, 0.97),
        a = (i / 9) * Math.PI * 2;
      s.visible = u > 0 && u < 1;
      s.position.set(-1.95 + Math.cos(a) * (0.5 + 1.1 * out(u)), 0.25 + u * 0.35, 1.55 + Math.sin(a) * (0.4 + 0.9 * out(u)));
      s.scale.setScalar(Math.max(0.01, Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.85));
    });
  });
  // new order
  const n = group(
    panel(2.5, 0.9, 0.24, C.white, 0, 0, 0, 0.24),
    at(check(0.25), 0.86, 0.45, 0.2),
    at(text(T.got, 1.6, 0.5, 0.29, C.ink), -0.26, 0.45, 0.13),
  );
  R.add(at(n, -0.95, 2.95, 1.0, -0.1), 0.84, 'pop', 0.12);
  R.loop((t) => (n.position.y += 0.06 * Math.sin(t * 2.2)));
  R.add(at(tree(1.1), 2.75, 0, 2.3), 0.13, 'grow');
  R.add(at(tree(0.8, C.goldD), 2.2, 0, 2.75), 0.16, 'grow');
  R.add(at(tree(0.9), -2.7, 0, -2.2), 0.15, 'grow');
  return R;
}

function website(T) {
  const R = new Rig();
  base(R, C.white);
  const w = group(panel(5.3, 4.5, 0.4, C.white, 0, 0, 0, 0.28), panel(5.3, 0.62, 0.5, C.teal, 0, 3.88, 0, 0.22));
  [C.gold, C.white, C.sky].forEach((c, i) => w.add(ball(0.1, c, -2.3 + i * 0.3, 4.2, 0.26)));
  w.add(at(text(T.site, 1.8, 0.5, 0.3, C.white), 1.75, 4.19, 0.262));
  const win = R.add(at(w, 0.45, 0, -1.2, -0.1), 0.06, 'rise', 0.14);
  const z = 0.26;
  R.add(at(landscape(4.8, 1.5), 0, 2.2, z), 0.22, 'pop', 0.12, win);
  const names = [T.about, T.serv, T.work, T.contact],
    cs = [C.soft, C.cream, C.soft, GOLD()];
  const tile = (i) =>
    group(
      panel(1.1, 1.62, 0.26, cs[i], 0, 0, 0, 0.14),
      at(text(names[i], 1.06, 0.36, 0.24, C.ink), 0, 1.36, 0.14),
      ...[
        () => [ball(0.17, C.teal, 0, 0.92, 0.18), at(cap(0.17, 0.12, C.teal), 0, 0.34, 0.16)],
        () => [0, 1, 2, 3].map((j) => box(0.26, 0.26, 0.16, j % 3 ? C.goldD : C.teal, j % 2 ? 0.18 : -0.18, j > 1 ? 0.62 : 0.26, 0.18, 0.05)),
        () => [at(landscape(0.82, 0.62), 0, 0.32, 0.15)],
        () => [
          panel(0.72, 0.5, 0.16, C.white, 0, 0.4, 0.18, 0.1),
          at(
            poly(
              [
                [-0.34, 0.2],
                [0.34, 0.2],
                [0, -0.08],
              ],
              0.1,
              C.teal,
              0,
              0,
              0,
              0.02,
            ),
            0,
            0.66,
            0.26,
          ),
        ],
      ][i](),
    );
  for (let i = 0; i < 3; i++) R.add(at(tile(i), 1.82 - i * 1.22, 0.36, z), 0.34 + i * 0.05, 'pop', 0.13, win);
  // crane sets the last page
  const cr = new THREE.Group(),
    g = GOLD();
  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    cr.add(box(0.09, 5.8, 0.09, g, x * 0.24, 0, y * 0.24, 0.02));
  for (let i = 0; i < 8; i++)
    for (const s of [0, 1]) {
      const b = box(0.06, 0.92, 0.06, g, 0, 0, 0, 0.02),
        h = group(b);
      b.position.y = 0;
      b.rotation.z = (i % 2 ? 1 : -1) * 0.72;
      h.position.set(s ? 0 : 0, 0.42 + i * 0.68, s ? 0.24 : -0.24);
      cr.add(h);
      const b2 = box(0.06, 0.92, 0.06, g, 0, 0, 0, 0.02),
        h2 = group(b2);
      b2.position.y = 0;
      b2.rotation.x = (i % 2 ? 1 : -1) * 0.72;
      h2.position.set(s ? 0.24 : -0.24, 0.42 + i * 0.68, 0);
      cr.add(h2);
    }
  const jib = new THREE.Group();
  jib.add(
    box(0.7, 0.55, 0.7, C.teal, 0, 0, 0, 0.12),
    box(7.0, 0.16, 0.16, g, 2.6, 0.6, 0, 0.04),
    box(6.8, 0.09, 0.09, g, 2.5, 0.98, 0, 0.03),
    box(0.8, 0.7, 0.6, C.dark, -1.15, 0.2, 0, 0.1),
  );
  for (let i = 0; i < 11; i++) {
    const b = box(0.05, 0.5, 0.05, g, 0, 0, 0, 0.01);
    b.position.set(-0.4 + i * 0.6, 0.83, 0);
    b.rotation.z = i % 2 ? 0.75 : -0.75;
    jib.add(b);
  }
  jib.position.y = 5.7;
  cr.add(jib, box(1.1, 0.2, 1.1, C.dark, 0, 0, 0, 0.06));
  R.add(at(cr, -2.35, 0, -2.6), 0.12, 'rise', 0.16);
  const last = tile(3),
    hookG = new THREE.Group(),
    cable = cyl(0.022, 0.022, 1, C.ink, 0, 0, 0, 8);
  R.g.add(hookG);
  const sl = box(0.7, 0.07, 0.07, C.ink, 0, 1.68, 0, 0.02);
  hookG.add(last, cable, sl);
  R.loop((t, p) => {
    const k = io(seg(p, 0.56, 0.84)),
      drop = io(seg(p, 0.74, 0.9)),
      on = p > 0.3;
    hookG.visible = on;
    const target = new THREE.Vector3(1.82 - 3 * 1.22, 0.36, z).applyEuler(new THREE.Euler(0, -0.1, 0)).add(new THREE.Vector3(0.45, 0, -1.2));
    const start = new THREE.Vector3(-0.4, 0.05, 2.35);
    const lift = Math.sin(k * Math.PI) * 1.5 * (1 - drop);
    hookG.position.lerpVectors(start, target, k);
    hookG.position.y += lift + (p < 0.56 ? 0 : 0);
    hookG.rotation.y = mix(0.35, -0.1, k);
    hookG.rotation.z = Math.sin(t * 3) * 0.035 * (1 - seg(p, 0.8, 0.9));
    const s = out(seg(p, 0.3, 0.42));
    hookG.scale.setScalar(Math.max(0.01, s));
    const rel = seg(p, 0.9, 0.96),
      top = 6.25 - hookG.position.y - 1.7;
    cable.visible = sl.visible = p > 0.48 && rel < 1;
    cable.scale.y = Math.max(0.01, top);
    cable.position.y = 1.7 + top / 2;
    const dx = hookG.position.x + 2.35,
      dz = hookG.position.z + 2.6;
    jib.rotation.y = p > 0.48 ? -Math.atan2(dz, dx) : 0.5;
  });
  R.add(
    at(group(cone(0.24, 0.55, M('#ef8b3a', 0.5)), cyl(0.15, 0.18, 0.1, C.white, 0, 0.2, 0), box(0.55, 0.07, 0.55, M('#ef8b3a', 0.5))), 2.6, 0, 2.3),
    0.2,
    'drop',
  );
  R.add(
    at(group(cone(0.24, 0.55, M('#ef8b3a', 0.5)), cyl(0.15, 0.18, 0.1, C.white, 0, 0.2, 0), box(0.55, 0.07, 0.55, M('#ef8b3a', 0.5))), 1.7, 0, 2.75),
    0.23,
    'drop',
  );
  R.add(at(pawn(C.teal), 1.0, 0, 2.2), 0.3, 'drop');
  R.add(at(group(puck(0.3, 0.12, GOLD()), ball(0.27, GOLD(), 0, 0.1, 0)), 1.0, 1.2, 2.2), 0.31, 'drop');
  return R;
}

const product = [
  () =>
    group(
      cyl(0.2, 0.22, 0.52, C.teal),
      cyl(0.09, 0.13, 0.14, C.teal, 0, 0.52, 0),
      cyl(0.11, 0.11, 0.12, GOLD(), 0, 0.64, 0),
      at(box(0.3, 0.2, 0.05, C.white, 0, 0, 0, 0.02), 0, 0.16, 0.2),
    ),
  () => group(box(0.5, 0.56, 0.32, GOLD(), 0, 0, 0, 0.05), box(0.12, 0.57, 0.33, C.white, 0, 0, 0, 0.01)),
  () => group(box(0.52, 0.5, 0.26, C.sky, 0, 0, 0, 0.06), at(mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 24, Math.PI), C.dark), 0, 0.5, 0)),
  () =>
    group(
      cyl(0.2, 0.18, 0.4, C.white),
      at(mesh(new THREE.TorusGeometry(0.13, 0.04, 8, 24), C.white), 0.22, 0.2, 0),
      cyl(0.17, 0.17, 0.02, '#7a4b2a', 0, 0.39, 0),
    ),
  () => group(cyl(0.21, 0.21, 0.4, C.sky), cyl(0.23, 0.23, 0.12, GOLD(), 0, 0.4, 0)),
  () => group(box(0.42, 0.58, 0.14, C.dark, 0, 0, 0, 0.03), at(box(0.2, 0.05, 0.02, GOLD(), 0, 0, 0, 0.005), 0, 0.38, 0.075)),
];
function store(T, plus) {
  const R = new Rig();
  base(R, C.white);
  const S = new THREE.Group(),
    W = 5.0,
    D = 2.6,
    H = 2.7;
  R.g.add(at(S, 0.1, 0, -0.9, -0.08));
  R.add(box(W, 0.12, D, C.cream, 0, 0, 0, 0.04), 0.07, 'grow', 0.1, S);
  R.add(box(W, H, 0.18, C.soft, 0, 0, -D / 2 + 0.09, 0.05), 0.09, 'rise', 0.12, S);
  R.add(box(0.18, H, D, C.white, W / 2 - 0.09, 0, 0, 0.05), 0.12, 'rise', 0.12, S);
  R.add(box(0.18, H, D, C.white, -W / 2 + 0.09, 0, 0, 0.05), 0.14, 'rise', 0.12, S);
  R.add(box(W + 0.24, 0.24, D + 0.24, C.teal, 0, H, 0, 0.08), 0.22, 'drop', 0.12, S);
  for (const [j, y] of [
    [0, 0.9],
    [1, 1.75],
  ])
    R.add(box(W - 0.5, 0.1, 0.72, '#c99b5b', 0, y, -0.72, 0.03), 0.2 + j * 0.02, 'left', 0.1, S);
  for (let i = 0; i < 10; i++) {
    const pr = product[(i * 5 + (i > 4 ? 2 : 0)) % 6]();
    R.add(at(pr, 1.75 - (i % 5) * 0.875, i > 4 ? 1.85 : 1.0, -0.66, 0, 1.12), 0.44 + i * 0.022, 'drop', 0.1, S);
  }
  // awning
  const n = 9,
    aw = W / n;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? C.white : C.teal,
      q = group(
        box(aw, 0.1, 1.15, c, 0, 0, 0, 0.02),
        at(mesh(new THREE.CylinderGeometry(aw / 2, aw / 2, 0.1, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), c), 0, 0.02, 0.56),
      );
    q.children[1].rotation.x = 0.42;
    const h = group(q);
    q.position.z = 0.5;
    h.rotation.x = 0.42;
    R.add(at(h, -W / 2 + aw * (i + 0.5), H + 0.02, D / 2 - 0.1), 0.27 + i * 0.012, 'grow', 0.09, S);
    h.rotation.x = 0.42;
    R.tl[R.tl.length - 1].r.x = 0.42;
  }
  const sign = group(panel(2.9, 0.92, 0.26, GOLD(), 0, 0, 0, 0.24), at(text(T.shop, 2.7, 0.9, 0.56, C.ink), 0, 0.46, 0.14));
  R.add(at(sign, 0, H + 0.24, D / 2 - 0.35), 0.38, plus ? 'pop' : 'drop', 0.13, S);
  const st = group(box(2.5, 0.5, 0.75, C.white, 0, 0, 0.35, 0.08), box(2.5, 0.95, 0.6, C.soft, 0, 0, -0.3, 0.08));
  R.add(at(st, 1.05, 0.05, 1.45), 0.36, 'grow', 0.12, S);
  for (let i = 0; i < 6; i++)
    R.add(
      at(product[(i * 2 + 1 + (i > 2 ? 1 : 0)) % 6](), 1.05 + 0.8 - (i % 3) * 0.8, i > 2 ? 1.0 : 0.55, i > 2 ? 1.15 : 1.82, 0.15, 1.2),
      0.5 + i * 0.025,
      'drop',
      0.11,
      S,
    );
  // counter and seller
  R.add(
    at(
      group(
        box(1.7, 0.95, 0.6, C.white, 0, 0, 0, 0.1),
        box(1.84, 0.12, 0.74, GOLD(), 0, 0.95, 0, 0.05),
        box(0.5, 0.34, 0.06, C.dark, 0.35, 1.07, 0, 0.03),
      ),
      -1.35,
      0.05,
      1.25,
    ),
    0.33,
    'grow',
    0.12,
    S,
  );
  R.add(at(pawn(C.teal), -1.45, 0.1, 0.55, 0, 1.12), 0.4, 'drop', 0.1, S);
  // customers
  const walk = (c, x0, z0, a, s = 1) => {
    const q = pawn(c);
    R.g.add(q);
    R.loop((t, p) => {
      const k = io(seg(p, a, a + 0.22));
      q.visible = p > a;
      q.scale.setScalar(s);
      q.position.set(mix(x0 + 1.4, x0, k), Math.abs(Math.sin(k * 15)) * 0.12 * (1 - seg(k, 0.9, 1)), mix(z0 + 1.2, z0, k));
    });
    return q;
  };
  if (!plus) {
    walk(C.goldD, 0.75, 2.75, 0.62);
    walk('#ef8b3a', -0.45, 2.5, 0.68, 0.94);
  }
  if (!plus) {
    const bag = group(
      box(1.0, 1.1, 0.5, C.teal, 0, 0, 0, 0.09),
      at(mesh(new THREE.TorusGeometry(0.25, 0.05, 10, 28, Math.PI), GOLD()), 0, 1.08, 0),
      at(check(0.27, C.white, C.teal), 0, 0.52, 0.3),
    );
    R.add(at(bag, -2.3, 0, 2.2, 0.3), 0.78, 'drop', 0.13);
    R.add(at(tree(1.0), 2.95, 0, 0.5), 0.16);
    R.add(at(tree(0.8), -2.85, 0, 0.75), 0.18);
  } else {
    [0.7, 1.15, 0.95, 1.6, 2.1].forEach((h, i) =>
      R.add(box(0.44, h, 0.44, i === 4 ? GOLD() : i % 2 ? C.sky : C.teal, 1.95 - i * 0.62, H + 0.24, -0.55, 0.08), 0.6 + i * 0.03, 'rise', 0.13, S),
    );
    const mg = group(
      at(mesh(new THREE.TorusGeometry(0.52, 0.11, 14, 40), GOLD()), 0, 0, 0),
      at(
        mesh(
          new THREE.CylinderGeometry(0.5, 0.5, 0.05, 40).rotateX(Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: '#bfeaf3', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.45 }),
        ),
        0,
        0,
        0,
      ),
    );
    const hd = cap(0.1, 0.6, C.dark);
    hd.position.set(-0.62, -0.62, 0);
    hd.rotation.z = -Math.PI / 4;
    mg.add(hd);
    R.add(at(mg, 2.55, 3.9, 0.85, -0.25), 0.72, 'pop', 0.13);
    R.loop((t) => {
      mg.position.y += 0.07 * Math.sin(t * 2);
      mg.position.x += 0.08 * Math.cos(t * 1.4);
    });
    const ch = group(bubble(1.35, 0.9, C.mint), ...[0, 1, 2].map((i) => ball(0.1, C.white, -0.32 + i * 0.32, 0.45, 0.17)));
    R.add(at(ch, -2.75, 2.75, 1.15, 0.15), 0.78, 'pop', 0.13);
    R.loop((t) => (ch.position.y += 0.06 * Math.sin(t * 2.4 + 1)));
    const wh = (x, z) => at(mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 28).rotateX(Math.PI / 2), C.ink), x, 0.27, z),
      van = group(
        box(1.75, 1.15, 1.05, C.white, 0.3, 0.24, 0, 0.14),
        box(0.95, 0.8, 1.0, C.teal, -0.92, 0.24, 0, 0.18),
        box(0.3, 0.38, 0.86, M('#bfeaf3', 0.1), -1.28, 0.6, 0, 0.06),
        wh(-0.85, 0.5),
        wh(0.75, 0.5),
        wh(-0.85, -0.5),
        wh(0.75, -0.5),
        at(check(0.27, C.teal), 0.35, 0.85, 0.56),
      );
    R.g.add(van);
    R.loop((t, p) => {
      const k = out(seg(p, 0.66, 0.95));
      van.visible = p > 0.66;
      van.position.set(mix(6.5, -1.55, k), 0.02 + 0.015 * Math.sin(t * 30) * (1 - k), 2.6);
      van.scale.setScalar(Math.min(1, seg(p, 0.66, 0.72) + 0.01));
    });
  }
  return R;
}

function docs(T) {
  const R = new Rig();
  base(R, C.white);
  R.add(
    at(
      group(box(7.2, 0.3, 1.5, C.ink, 0, 0.62, 0, 0.14), ...[-2.9, -1.1, 1.1, 2.9].map((x) => box(0.18, 0.66, 1.1, C.dark, x, 0, 0, 0.05))),
      0,
      0,
      0.55,
    ),
    0.06,
    'grow',
    0.13,
  );
  const rolls = Array.from({ length: 13 }, (_, i) => {
    const m = mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.3, 16).rotateX(Math.PI / 2), M('#4d6b75', 0.4, 0.3), -3.3 + i * 0.55, 0.9, 0.55);
    R.add(m, 0.1, 'grow', 0.1);
    return m;
  });
  // machine
  const mc = new THREE.Group();
  mc.add(box(2.9, 2.9, 2.3, C.teal, 0, 0, 0, 0.32), box(2.6, 0.28, 2.0, GOLD(), 0, 2.88, 0, 0.1));
  [-1, 1].forEach((s) => mc.add(at(box(0.12, 1.15, 1.55, C.deep, 0, 0, 0, 0.05), s * 1.42, 0.78, 0.0)));
  const face = group(panel(1.5, 0.92, 0.12, C.deep, 0, 0, 0, 0.14));
  const barG = [0, 1, 2, 3, 4].map((i) => {
    const b = box(0.16, 0.5, 0.08, i === 4 ? GOLD() : C.sky, -0.5 + i * 0.25, 0.18, 0.08, 0.03);
    face.add(b);
    return b;
  });
  mc.add(at(face, 0.45, 1.75, 1.18));
  const gear = (r, n, c) => {
    const g = group(
      at(mesh(new THREE.CylinderGeometry(r, r, 0.22, 40).rotateX(Math.PI / 2), c), 0, 0, 0),
      at(mesh(new THREE.CylinderGeometry(r * 0.32, r * 0.32, 0.26, 24).rotateX(Math.PI / 2), C.white), 0, 0, 0),
    );
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        b = box(r * 0.34, r * 0.4, 0.22, c, 0, 0, 0, 0.03);
      b.position.set(Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, 0);
      b.rotation.z = a - Math.PI / 2;
      g.add(b);
    }
    return g;
  };
  const g1 = at(gear(0.4, 10, GOLD()), -0.72, 2.25, 1.24),
    g2 = at(gear(0.27, 8, C.white), -0.86, 1.5, 1.24);
  mc.add(g1, g2, cyl(0.26, 0.3, 0.75, C.dark, -0.7, 3.1, -0.4), cyl(0.33, 0.33, 0.14, GOLD(), -0.7, 3.8, -0.4));
  R.add(at(mc, 0, 0, 0.45), 0.14, 'drop', 0.14);
  R.loop((t, p) => {
    g1.rotation.z = -t * 1.6;
    g2.rotation.z = t * 2.4;
    rolls.forEach((r) => (r.rotation.z = t * 3));
    barG.forEach((b, i) => (b.scale.y = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.7 + i * 0.9))));
    mc.scale.y *= 1 + 0.012 * Math.sin(t * 9) * (p > 0.4 ? 1 : 0);
  });
  const puffs = [0, 1, 2].map(() => {
    const b = ball(0.26, M('#ffffff', 0.9));
    b.castShadow = false;
    R.g.add(b);
    return b;
  });
  R.loop((t, p) =>
    puffs.forEach((b, i) => {
      const u = (t * 0.45 + i / 3) % 1;
      b.visible = p > 0.4;
      b.position.set(-0.7 + Math.sin(u * 5 + i) * 0.14, 4.1 + u * 1.5, 0.05);
      b.scale.setScalar(Math.max(0.01, Math.sin(u * Math.PI)) * (0.6 + u * 0.7));
    }),
  );
  // sheets in from the right, reports out to the left
  const sheet = () => {
    const g = group(box(1.25, 0.09, 1.1, C.white, 0, 0, 0, 0.04), box(1.25, 0.05, 0.24, C.mint, 0, 0.08, -0.42, 0.02));
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++) g.add(box(0.33, 0.04, 0.17, c === 1 ? C.cream : C.soft, -0.4 + c * 0.4, 0.085, -0.13 + r * 0.24, 0.015));
    return g;
  };
  const rep = () =>
    group(
      box(1.0, 0.1, 1.3, C.white, 0, 0, 0, 0.04),
      box(0.8, 0.04, 0.24, C.teal, 0, 0.09, -0.44, 0.015),
      box(0.62, 0.03, 0.07, C.ink, 0.08, 0.09, -0.2, 0.01),
      box(0.74, 0.03, 0.06, C.sky, 0, 0.09, -0.05, 0.01),
      box(0.74, 0.03, 0.06, C.sky, 0, 0.09, 0.08, 0.01),
      box(0.5, 0.03, 0.06, C.sky, 0.12, 0.09, 0.21, 0.01),
      at(puck(0.13, 0.05, GOLD(), 0, 0, 0, 0.02), -0.28, 0.09, 0.45),
    );
  const ins = [0, 1, 2].map(() => sheet()),
    outs = [0, 1, 2].map(() => rep());
  R.g.add(...ins, ...outs);
  R.loop((t, p) => {
    ins.forEach((s, i) => {
      const u = seg(p, 0.26 + i * 0.16, 0.5 + i * 0.16);
      s.visible = u > 0 && u < 1;
      s.position.set(mix(4.1, 0.4, u), 1.02, 0.55);
      s.scale.setScalar(Math.min(1, u * 6 + 0.01));
    });
    outs.forEach((s, i) => {
      const u = seg(p, 0.44 + i * 0.16, 0.68 + i * 0.16),
        f = seg(u, 0.72, 1);
      s.visible = u > 0;
      s.position.set(mix(-0.4, -2.95, Math.min(1, u / 0.72)), 1.02 + (f ? 0.12 * i * f + Math.sin(f * Math.PI) * 0.3 : 0), 0.55);
    });
  });
  // the finished report stands tall
  const big = group(
    panel(2.0, 2.7, 0.2, C.white, 0, 0, 0, 0.16),
    panel(1.7, 0.52, 0.12, C.teal, 0, 2.02, 0.12, 0.1),
    at(text(T.report, 1.66, 0.5, T.report.length > 12 ? 0.2 : 0.29, C.white), 0, 2.28, 0.195),
    bar(1.5, C.ink, 0.05, 1.72, 0.1, 0.1, 0.06),
    ...[1.5, 1.33].map((y, i) => bar(i ? 1.2 : 1.6, C.sky, i ? 0.2 : 0, y, 0.1, 0.07, 0.05)),
    ...[0, 1, 2, 3].map((i) => box(0.22, 0.24 + i * 0.16, 0.1, i === 3 ? GOLD() : C.mid, -0.52 + i * 0.34, 0.42, 0.13, 0.03)),
    at(check(0.36), -0.82, 0.22, 0.24),
  );
  R.add(at(big, -2.15, 0.0, 2.5, 0.22), 0.84, 'drop', 0.14);
  R.add(at(pawn(C.goldD), 2.5, 0, 2.4), 0.2, 'drop');
  R.add(at(tree(1.0), 2.8, 0, -2.4), 0.18);
  R.add(at(tree(0.8, C.goldD), -2.7, 0, -2.3), 0.2);
  return R;
}

function content(T) {
  const R = new Rig();
  base(R, C.white);
  const b = group(
    panel(5.5, 4.9, 0.36, C.white, 0, 0, 0, 0.32),
    panel(5.5, 0.95, 0.48, C.teal, 0, 3.95, 0, 0.26),
    at(text(T.plan, 3.4, 0.8, 0.5, C.white), 0.7, 4.42, 0.25),
  );
  [-1.9, 1.9].forEach((x) => b.add(at(cap(0.09, 0.42, GOLD()), x, 4.58, 0)));
  const cal = R.add(at(b, 0.35, 0.05, -1.35, -0.1), 0.06, 'drop', 0.14);
  cal.rotation.x = -0.07;
  R.tl[R.tl.length - 1].r.x = -0.07;
  const icon = [
    () => at(landscape(0.72, 0.56), 0, 0.16, 0.1),
    () => {
      const m = poly(
        [
          [-0.17, -0.2],
          [-0.17, 0.2],
          [0.21, 0],
        ],
        0.16,
        C.white,
        0.0,
        0.44,
        0.17,
      );
      return m;
    },
    () =>
      group(bar(0.6, C.ink, 0, 0.56, 0.12, 0.08, 0.06), bar(0.6, C.teal, 0, 0.4, 0.12, 0.07, 0.06), bar(0.4, C.teal, 0.1, 0.25, 0.12, 0.07, 0.06)),
  ];
  for (let i = 0; i < 12; i++) {
    const c = i % 4,
      r = Math.floor(i / 4),
      k = (c + r) % 3;
    R.add(
      at(group(panel(1.12, 0.92, 0.2, k === 1 ? GOLD() : k ? C.soft : C.cream, 0, 0, 0, 0.14), icon[k]()), 1.88 - c * 1.25, 2.74 - r * 1.14, 0.25),
      0.22 + i * 0.032,
      'flip',
      0.12,
      cal,
    );
  }
  // megaphone
  const hr = mesh(
      new THREE.LatheGeometry(
        [
          [0.2, 0],
          [0.26, 0.5],
          [0.45, 0.95],
          [0.82, 1.3],
          [0.88, 1.32],
          [0.8, 1.28],
          [0.4, 0.9],
          [0.14, 0.4],
        ].map((q) => new THREE.Vector2(...q)),
        40,
      ),
      GOLD(),
    ),
    mg = group(hr, cyl(0.24, 0.24, 0.5, C.teal, 0, -0.45, 0), at(mesh(new THREE.TorusGeometry(0.24, 0.06, 10, 24, Math.PI), C.dark), 0.24, 0.1, 0));
  mg.children[2].rotation.z = -Math.PI / 2;
  mg.rotation.set(0, 0, 1.05);
  const mh = group(mg);
  R.add(at(mh, -1.65, 1.0, 1.95, -0.5, 1.05), 0.55, 'pop', 0.13);
  R.loop((t, p) => {
    mh.rotation.z = Math.sin(t * 10) * 0.05 * (p > 0.66 ? 1 : 0);
  });
  R.add(at(group(cyl(0.08, 0.1, 0.8, C.dark), puck(0.42, 0.12, C.dark)), -1.5, 0, 1.95), 0.53, 'rise');
  const hs = new THREE.Shape();
  hs.moveTo(0, -0.42);
  hs.bezierCurveTo(-0.7, 0.02, -0.5, 0.56, -0.22, 0.52);
  hs.bezierCurveTo(-0.08, 0.5, 0, 0.38, 0, 0.3);
  hs.bezierCurveTo(0, 0.38, 0.08, 0.5, 0.22, 0.52);
  hs.bezierCurveTo(0.5, 0.56, 0.7, 0.02, 0, -0.42);
  const hg = extr(hs, 0.3, 0.09),
    hc = M('#e8604c', 0.35);
  for (let i = 0; i < 4; i++) {
    const h = mesh(hg, hc);
    h.scale.setScalar(0.7);
    R.g.add(h);
    R.loop((t, p) => {
      const u = (t * 0.32 + i * 0.25) % 1,
        on = seg(p, 0.68, 0.74);
      h.visible = on > 0;
      h.position.set(-2.6 - Math.sin(u * 4 + i) * 0.35, 2.1 + u * 3.1, 2.1 + 0.3 * Math.cos(i * 2));
      h.scale.setScalar(Math.max(0.01, Math.sin(u * Math.PI) * 0.75 * on));
      h.rotation.y = Math.sin(t * 2 + i) * 0.5;
    });
  }
  const ph = group(
    panel(1.35, 2.5, 0.22, C.dark, 0, 0, 0, 0.22),
    panel(1.18, 2.3, 0.08, C.soft, 0, 0.1, 0.1, 0.14),
    at(landscape(1.0, 0.85), 0, 1.3, 0.16),
    bar(0.9, C.ink, 0, 1.05, 0.14, 0.09, 0.05),
    bar(0.6, C.sky, 0.15, 0.86, 0.14, 0.07, 0.05),
    at(mesh(hg, hc), 0.32, 0.5, 0.2),
    at(bubble(0.4, 0.28, C.teal), -0.2, 0.38, 0.16),
  );
  ph.children[5].scale.setScalar(0.34);
  R.add(at(ph, 1.95, 0, 1.85, -0.3), 0.7, 'drop', 0.13);
  R.add(at(tree(0.9), -2.85, 0, -0.4), 0.2);
  return R;
}

function consult(T) {
  const R = new Rig();
  base(R, C.white);
  R.add(puck(2.9, 0.08, C.soft, 0, 0, 0.7, 0.03), 0.06);
  // clock
  const ck = new THREE.Group();
  const pk = (r, h, c, dz) => {
    const m = puck(r, h, c, 0, 0, dz, 0.06);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  ck.add(pk(2.15, 0.42, GOLD(), -0.2), pk(1.92, 0.12, C.white, 0.16));
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      m = box(i % 3 ? 0.07 : 0.13, i % 3 ? 0.18 : 0.3, 0.08, i % 3 ? C.sky : C.teal, 0, 0, 0, 0.02);
    m.position.set(Math.sin(a) * 1.62, Math.cos(a) * 1.62, 0.31);
    m.rotation.z = -a;
    ck.add(m);
  }
  ck.add(at(text('60', 2.4, 1.4, 1.25, C.ink), 0, 0.2, 0.285), at(text(T.min, 1.8, 0.6, 0.4, C.dark, 600), 0, -0.72, 0.285));
  const hand = new THREE.Group(),
    hb = ball(0.17, M('#e8604c', 0.3));
  hand.add(hb);
  hb.position.y = 1.62;
  hand.position.z = 0.4;
  ck.add(hand);
  R.add(at(group(ck), 0.1, 2.95, -2.0), 0.08, 'spin', 0.18);
  R.add(at(group(box(2.6, 0.95, 0.7, C.dark, 0, 0, 0, 0.16)), 0.1, 0, -2.0), 0.08, 'rise');
  R.loop((t, p) => (hand.rotation.z = -Math.PI * 2 * io(seg(p, 0.25, 1)) - 0.0));
  const chair = (c) =>
    group(
      box(1.25, 0.42, 1.15, c, 0, 0.22, 0, 0.16),
      box(1.25, 1.25, 0.34, c, 0, 0.45, -0.5, 0.16),
      box(0.28, 0.75, 1.1, c, 0.58, 0.2, 0, 0.13),
      box(0.28, 0.75, 1.1, c, -0.58, 0.2, 0, 0.13),
      ...[
        [-0.45, 0.4],
        [0.45, 0.4],
        [-0.45, -0.4],
        [0.45, -0.4],
      ].map(([x, y]) => cyl(0.06, 0.05, 0.26, GOLD(), x, 0, y)),
    );
  R.add(at(chair(C.teal), 1.95, 0.05, 0.85, -0.95), 0.18, 'drop');
  R.add(at(chair(M('#e6b02e', 0.6)), -1.95, 0.05, 0.85, 0.95), 0.22, 'drop');
  const a = pawn(C.white),
    b = pawn(C.dark);
  R.add(at(a, 1.9, 0.62, 0.9), 0.32, 'drop');
  R.add(at(b, -1.9, 0.62, 0.9), 0.36, 'drop');
  R.loop((t, p) => {
    a.rotation.x = p > 0.5 ? 0.06 * Math.sin(t * 5) * (Math.sin(t * 1.4) > 0 ? 1 : 0) : 0;
    b.rotation.x = p > 0.5 ? 0.06 * Math.sin(t * 5) * (Math.sin(t * 1.4) > 0 ? 0 : 1) : 0;
  });
  const mug = product[3]();
  R.add(
    at(
      group(
        cyl(0.1, 0.1, 0.7, C.ink),
        puck(0.5, 0.08, C.ink),
        puck(0.92, 0.13, C.white, 0, 0.7, 0),
        at(mug, 0.35, 0.82, 0.1, 0, 0.8),
        at(box(0.5, 0.05, 0.62, GOLD(), 0, 0, 0, 0.02), -0.25, 0.83, 0.1, 0.3),
      ),
      0,
      0.05,
      1.35,
    ),
    0.27,
    'grow',
  );
  const q1 = group(bubble(1.35, 1.0, C.white, 1), at(text('؟', 1, 1, 0.8, C.teal), 0, 0.5, 0.14));
  R.add(at(q1, 2.35, 2.2, 1.2), 0.48, 'pop');
  const bulb = group(
      ball(0.34, M('#ffd45e', 0.25, 0.1, { emissive: '#ffb521', emissiveIntensity: 0.55 }), 0, 0.62, 0),
      cyl(0.17, 0.14, 0.26, C.ink, 0, 0.14, 0),
    ),
    q2 = group(bubble(1.35, 1.15, C.dark, -1), at(bulb, 0, 0.1, 0.28, 0, 0.95));
  R.add(at(q2, -2.35, 2.2, 1.2), 0.6, 'pop');
  R.loop((t) => {
    q1.position.y += 0.06 * Math.sin(t * 2.1);
    q2.position.y += 0.06 * Math.sin(t * 2.1 + 1.6);
  });
  const ls = group(panel(1.5, 1.95, 0.18, C.white, 0, 0, 0, 0.14), panel(0.6, 0.22, 0.2, GOLD(), 0, 1.82, 0.06, 0.08));
  [1.35, 0.85, 0.35].forEach((y, i) => {
    ls.add(bar(0.75, C.sky, -0.2, y + 0.05, 0.1, 0.1, 0.06));
    R.add(at(check(0.17, i === 1 ? GOLD() : C.teal), 0.5, y + 0.1, 0.16), 0.8 + i * 0.05, 'pop', 0.08, ls);
  });
  R.add(at(ls, 0, 0.02, 2.75, 0), 0.7, 'drop');
  return R;
}

function care(T) {
  const R = new Rig();
  base(R, C.white);
  R.add(
    group(puck(2.75, 0.5, C.dark, 0, 0, 0, 0.12), puck(2.6, 0.16, GOLD(), 0, 0.48, 0, 0.06), puck(2.35, 0.1, C.white, 0, 0.62, 0, 0.04)),
    0.06,
    'grow',
    0.14,
  );
  const w = group(
    panel(2.9, 2.3, 0.3, C.white, 0, 0, 0, 0.2),
    panel(2.9, 0.44, 0.38, C.teal, 0, 1.86, 0, 0.16),
    at(text(T.site, 1.3, 0.4, 0.26, C.white), 0.7, 2.08, 0.2),
    ...[C.gold, C.white, C.sky].map((c, i) => ball(0.06, c, -1.2 + i * 0.18, 2.08, 0.18)),
    at(landscape(1.25, 0.95), 0.62, 0.72, 0.2),
    bar(1.0, C.ink, -0.75, 1.45, 0.18, 0.11, 0.07),
    bar(1.0, C.sky, -0.75, 1.24, 0.18, 0.08, 0.06),
    bar(0.75, C.sky, -0.62, 1.06, 0.18, 0.08, 0.06),
    panel(0.9, 0.3, 0.16, GOLD(), -0.75, 0.66, 0.2, 0.14),
    bar(2.5, C.soft, 0, 0.3, 0.17, 0.2, 0.06),
  );
  R.add(at(w, 0, 0.72, -0.35), 0.16, 'drop', 0.14);
  const sh = new THREE.Shape();
  sh.moveTo(0, 0.95);
  sh.bezierCurveTo(0.35, 0.78, 0.6, 0.72, 0.86, 0.7);
  sh.bezierCurveTo(0.9, 0.0, 0.62, -0.6, 0, -0.95);
  sh.bezierCurveTo(-0.62, -0.6, -0.9, 0.0, -0.86, 0.7);
  sh.bezierCurveTo(-0.6, 0.72, -0.35, 0.78, 0, 0.95);
  const sg = extr(sh, 0.3, 0.07, 16),
    s1 = mesh(sg, GOLD()),
    s2 = mesh(sg, C.teal, 0, 0, 0.09);
  s2.scale.set(0.82, 0.82, 0.9);
  const cv = check(0.5, C.teal);
  cv.children[0].visible = false;
  cv.position.z = 0.18;
  cv.scale.setScalar(1.15);
  const shd = group(s1, s2, cv);
  R.add(at(shd, 0.95, 1.42, 1.15, -0.05, 0.72), 0.4, 'spin', 0.16);
  R.add(at(tree(0.75), -1.55, 0.7, 0.75), 0.24);
  R.add(at(tree(0.55, C.goldD), -1.15, 0.7, 1.25), 0.26);
  const gl = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec3 n;varying vec3 v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader:
        'varying vec3 n;varying vec3 v;void main(){vec3 N=normalize(n);float f=pow(1.-abs(dot(N,normalize(v))),2.4);vec3 h=normalize(normalize(vec3(-.55,.75,.5))+normalize(v));float s=smoothstep(.985,.995,dot(N,h));float w=smoothstep(.93,.96,dot(N,normalize(vec3(-.62,.42,.66))))*.22;gl_FragColor=vec4(vec3(.93,.99,1.),.07+f*.75+s*.8+w);}',
    }),
    dome = new THREE.Mesh(new THREE.SphereGeometry(2.42, 64, 40, 0, Math.PI * 2, 0, Math.PI * 0.62), gl);
  dome.renderOrder = 5;
  R.add(at(dome, 0, 1.62, 0), 0.3, 'drop', 0.16);
  dome.name = 'glass';
  const sn = Array.from({ length: 26 }, (_, i) => {
    const b = ball(0.035 + (i % 3) * 0.012, GOLD());
    b.castShadow = false;
    R.g.add(b);
    return b;
  });
  R.loop((t, p) =>
    sn.forEach((b, i) => {
      const a = i * 2.4 + t * 0.35,
        r = 0.5 + ((i * 0.37) % 1) * 1.45,
        u = (i * 0.618 + t * 0.09) % 1;
      b.visible = p > 0.46;
      b.position.set(Math.cos(a) * r, 3.65 - u * 2.8, Math.sin(a) * r);
    }),
  );
  // orbit
  const orb = new THREE.Group(),
    tr = mesh(new THREE.TorusGeometry(3.15, 0.055, 12, 96).rotateX(Math.PI / 2), GOLD());
  orb.add(tr);
  const it = [
    group(
      ball(0.26, C.white, -0.2, 0, 0),
      ball(0.34, C.white, 0.08, 0.1, 0),
      ball(0.23, C.white, 0.36, -0.02, 0),
      at(
        poly(
          [
            [-0.09, -0.02],
            [-0.2, -0.02],
            [0, 0.2],
            [0.2, -0.02],
            [0.09, -0.02],
            [0.09, -0.2],
            [-0.09, -0.2],
          ],
          0.12,
          C.teal,
          0.07,
          0,
          0.36,
          0.02,
        ),
        0.07,
        0.04,
        0.38,
      ),
    ),
    (() => {
      const g = new THREE.Group();
      for (const s of [0, 1]) {
        const a = mesh(new THREE.TorusGeometry(0.34, 0.085, 12, 30, Math.PI * 0.72), s ? GOLD() : C.teal),
          c = mesh(new THREE.ConeGeometry(0.19, 0.28, 20), s ? GOLD() : C.teal);
        const e = Math.PI * 0.72;
        c.position.set(Math.cos(e) * 0.34, Math.sin(e) * 0.34, 0);
        c.rotation.z = e;
        const h = group(a, c);
        h.rotation.z = s * Math.PI;
        g.add(h);
      }
      return g;
    })(),
    group(
      panel(0.7, 0.9, 0.14, C.white, 0, -0.45, 0, 0.09),
      bar(0.46, C.ink, 0, 0.2, 0.08, 0.07, 0.05),
      bar(0.46, C.sky, 0, 0.02, 0.08, 0.06, 0.05),
      bar(0.3, C.sky, 0.08, -0.14, 0.08, 0.06, 0.05),
      at(check(0.17), -0.2, -0.3, 0.12),
    ),
    (() => {
      const g = group(
        at(cap(0.09, 0.62, C.mid), 0, -0.52, 0),
        at(mesh(new THREE.TorusGeometry(0.21, 0.1, 12, 28, Math.PI * 1.5), C.mid), 0, 0.42, 0),
      );
      g.children[1].rotation.z = Math.PI * 0.75;
      g.rotation.z = -0.6;
      return group(g);
    })(),
  ];
  it.forEach((o, i) => R.add(o, 0.58 + i * 0.06, 'grow', 0.12, orb));
  R.add(at(orb, 0, 2.0, 0), 0.52, 'grow', 0.16);
  orb.rotation.x = 0.16;
  R.tl[R.tl.length - 1].r.x = 0.16;
  R.loop((t) => {
    it.forEach((o, i) => {
      const a = t * 0.55 + (i * Math.PI) / 2 + 0.5;
      o.position.set(Math.cos(a) * 3.15, 0.08 * Math.sin(t * 2 + i), Math.sin(a) * 3.15);
      o.rotation.y = 0;
    });
  });
  return R;
}
export const BUILD = { landing, website, storebasic: (T) => store(T, false), storeplus: (T) => store(T, true), docs, content, consult, care };
