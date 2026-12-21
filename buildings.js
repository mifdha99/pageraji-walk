import { mainX, westZ, homes, schools, shop, dist } from './geo.js';
import { root, Plot, sample, rnd, pi, cos, sin, shade, label } from './kit.js';

const ivory = '#f3e7c7',
  wood = '#78412b',
  glass = '#294752',
  trim = '#fff2d5',
  tire = '#23262b';
const colors = ['#f0daaf', '#eedebf', '#c7d8bf', '#f8e4b4', '#eceacb', '#a0cdbd', '#ffd692', '#c5e2e3'];
function roof(p, y, w, d, rise, paint) {
  const W = w / 2 + 0.55,
    D = d / 2 + 0.56;
  const A = [-W, y, D],
    B = [W, y, D],
    C = [W, y, -D],
    E = [-W, y, -D];
  const u = Math.max(0.24, W - Math.min(D * 0.84, W * 0.74)),
    L = [-u, y + rise, 0],
    R = [u, y + rise, 0];
  const du = (2 * W) / 3.7,
    v = (2 * D) / 3.7,
    lr = (W - u) / 3.7,
    deep = Math.hypot(D, rise) / 3.7;
  const side = Math.hypot(W - u, rise) / 3.7;
  const tint = shade(paint, 1.35);
  p.face(A, B, R, L, tint, 'roof', null, [
    [0, 0],
    [du, 0],
    [du - lr, deep],
    [lr, deep],
  ]);
  p.face(C, E, L, R, tint, 'roof', null, [
    [0, 0],
    [du, 0],
    [du - lr, deep],
    [lr, deep],
  ]);
  p.face(B, C, R, null, tint, 'roof', null, [
    [0, 0],
    [v, 0],
    [v / 2, side],
  ]);
  p.face(E, A, L, null, tint, 'roof', null, [
    [0, 0],
    [v, 0],
    [v / 2, side],
  ]);
  for (const [a, b] of [
    [A, L],
    [B, R],
    [C, R],
    [E, L],
    [L, R],
  ])
    p.rod(a, b, 0.099, 0.098, '#ad5231');
  p.box(0, y - 0.102, 0, W * 2, 0.205, D * 2, '#714630');
  p.box(0, y - 0.09, 0, W * 2 + 0.04, 0.085, D * 2 + 0.04, ivory);
}
function windowFrame(p, x, y, z, w, h, c) {
  p.box(x, y, z, w + 0.15, h + 0.13, 0.124, c);
  p.box(x, y, z + 0.074, w, h, 0.041, glass);
  const n = Math.max(2, Math.round(w / 0.58));
  for (let j = 0; j <= n; j++) p.box(x + (j / n - 0.5) * w, y, z + 0.115, 0.052, h + 0.07, 0.064, c);
  p.box(x, y + h * 0.27, z + 0.113, w, 0.065, 0.076, c);
  p.box(x, y - h * 0.5, z + 0.11, w + 0.2, 0.093, 0.25, ivory);
}
function house(b) {
  const { x, z, yaw, w, d, id } = b,
    p = new Plot(x, z, yaw);
  const tk = schools.includes(id),
    h = tk ? 3.8 : rnd(3.28, 4.24),
    f = d / 2,
    veranda = 1.5;
  const body = tk ? '#fbd465' : sample(colors),
    frame = tk ? '#267763' : sample([wood, '#5b473c', '#8f3928', '#417674', '#3b5366']);
  p.block(0, -veranda / 2, w, d - veranda, h);
  p.box(0, h / 2 - 0.04, -veranda / 2, w, h - 0.09, d - veranda, body);
  p.box(0, 0.32, -veranda / 2, w + 0.06, 0.63, d - veranda + 0.05, tk ? '#2f9383' : '#967963');
  p.box(0, 0.135, 0, w + 0.3, 0.27, d + 0.2, '#aca292');
  p.box(0, 0.285, 0, w + 0.34, 0.058, d + 0.25, '#e3dbc4');
  p.ao(0, 0, w * 1.48, d * 1.48);
  roof(
    p,
    h,
    w,
    d,
    Math.min(3.32, Math.min(w, d) * 0.26),
    sample(['#f6986c', '#fdc992', '#d39e7b', '#dea07a', '#d79167']),
  );
  if (dist(x, z) > 112) return;
  const count = Math.max(2, Math.round(w / 3.6));
  for (let i = 0; i <= count; i++) {
    const X = (w - 0.45) * (i / count - 0.5);
    p.box(X, h / 2, f - 0.235, 0.226, h - 0.1, 0.235, tk ? '#218874' : ivory);
    p.box(X, 0.59, f - 0.235, 0.36, 0.78, 0.37, frame);
    p.box(X, 0.99, f - 0.235, 0.4, 0.12, 0.39, ivory);
    p.box(X, h - 0.36, f - 0.235, 0.4, 0.22, 0.42, frame);
    p.block(X, f - 0.235, 0.2, 0.22, h);
    if (i === count) continue;
    const mid = (w - 0.45) * ((i + 0.5) / count - 0.5);
    if (i === Math.floor(count / 2) || (tk && i % 2 === 1)) {
      p.box(mid, 1.51, f - veranda, 1.47, 2.46, 0.25, frame);
      for (const side of [-1, 1]) {
        p.box(mid + 0.301 * side, 1.43, f - veranda + 0.137, 0.57, 2.22, 0.055, tk ? '#97492b' : '#ab6842');
        p.box(mid + 0.301 * side, 1.81, f - veranda + 0.177, 0.431, 1.22, 0.038, '#583c32');
        p.box(mid + 0.301 * side, 0.831, f - veranda + 0.177, 0.431, 0.5, 0.045, '#7f492c');
        p.box(mid + 0.086 * side, 1.399, f - veranda + 0.23, 0.047, 0.28, 0.071, ivory);
      }
      p.box(mid, 0.09, f + 0.36, 2.02, 0.18, 0.66, '#aba291');
    } else windowFrame(p, mid, 1.76, f - veranda + 0.012, Math.min(w / count - 0.6, 2.05), 1.55, frame);
    p.box(mid, h - 0.73, f - veranda + 0.026, 1.39, 0.15, 0.045, '#695547');
  }
  for (const side of [-1, 1]) {
    const end = p.at((side * w) / 2, 0, (side * pi) / 2);
    for (let j = -1; j <= 1; j += 2) windowFrame(end, d * j * 0.21, 1.75, 0.018, 1.31, 1.36, frame);
  }
  if (!tk) {
    p.ground(0.4, f + 0.96, w + 0.48, 1.92, [1.65, 1.6, 1.51], 'gravel', 0.013, 4.5);
    if (id % 3 === 0) {
      const pole = p.at(-w * 0.37, -f + 0.7);
      pole.post(0, 0, 0.027, h + 3, '#6e7071');
      for (let i = -3; i <= 3; i++)
        pole.rod(
          [i * 0.13, h + 2.92, -0.43 + Math.abs(i) * 0.12],
          [i * 0.13, h + 2.92, 0.43 - Math.abs(i) * 0.12],
          0.014,
          0.014,
          '#6f6d67',
          4,
        );
    }
  }
}
function kiosk(b) {
  const p = new Plot(b.x, b.z, b.yaw),
    f = b.d / 2,
    W = b.w;
  p.block(0, -0.76, W, b.d - 1.53, 4.8);
  p.box(0, 1.88, -2, W, 3.76, b.d - 4, '#c7ab82');
  p.box(0, 0.12, 0.2, W + 0.42, 0.24, b.d + 0.4, '#a29078');
  p.box(0, 0.249, 0.29, W + 0.28, 0.074, b.d + 0.37, '#e8d7b5');
  for (let i = 0; i < 2; i++)
    p.box(1, 0.09 - i * 0.038, f + 0.62 + i * 0.42, 8.73, 0.18 - i * 0.072, 0.45, '#af9b88');
  p.ao(0, f - 0.4, W * 1.5, 8);
  roof(p, 4.05, W, b.d, 2.12, '#e0926b');
  for (const sign of [-1, 1]) {
    p.box(sign * (W / 2 - 0.11), 1.9, 0.27, 0.25, 3.8, b.d - 0.57, '#ecd29b');
    p.box(sign * (W / 2 - 0.11), 0.31, 0.3, 0.27, 0.57, b.d - 0.57, '#5e8e80');
  }
  for (let i = 0; i < 4; i++) {
    const x = -W * 0.5 + 0.2 + (i * (W - 0.4)) / 3;
    p.box(x, 2, f - 0.19, 0.22, 4, 0.24, '#e8d6a3');
    p.box(x, 0.56, f - 0.19, 0.31, 0.99, 0.35, '#2f7064');
    p.block(x, f - 0.19, 0.24, 0.26, 4);
    for (let k = 0; k < 4; k++) p.box(x - 0.24 - k * 0.091, 1.67, f - 1.2, 0.075, 2.88, 0.165, '#afaf9c');
  }
  p.box(0, 1.79, f - 3.84, W - 0.42, 3.15, 0.26, '#4b3929');
  const packs = ['#eaaa38', '#c74b2e', '#2e8792', '#90b847', '#f6e6bf', '#913229', '#f4bd62', '#4182a9'];
  for (let i = 0; i < 5; i++) {
    const X = -W / 2 + 1.79 + i * 2.74,
      Z = f - 2.76 + (i % 2) * 0.88;
    p.box(X, 1.38, Z, 2.32, 2.27, 0.39, '#493321');
    for (let j = 0; j < 5; j++) {
      p.box(X, 0.36 + j * 0.466, Z + 0.14, 2.37, 0.08, 0.835, '#bd8857');
      let paint = sample(packs);
      for (let k = 0; k < 10; k++) {
        const x = X + (k - 4.5) * 0.214,
          h = rnd(0.26, 0.411),
          y = 0.4 + j * 0.466 + h / 2;
        if (k % 3 === 0) paint = sample(packs);
        p.box(x, y, Z + 0.366, 0.174, h, 0.267, paint);
        if (j % 2 === 0) p.plane(x, y + 0.019, Z + 0.502, 0.113, h * 0.36, trim);
      }
    }
  }
  for (let i = 0; i < 16; i++) {
    const x = -2.18 + i * 0.25;
    p.rod([x, 2.98, f - 0.6], [x, 2.36, f - 0.6], 0.011, 0.01, '#424938', 3);
    for (let j = 0; j < 3; j++) p.box(x, 2.41 + j * 0.17, f - 0.6, 0.179, 0.156, 0.045, sample(packs));
  }
  p.box(-4.14, 0.8, f - 0.93, 4.2, 1.17, 0.78, '#985533');
  p.box(-4.14, 1.4, f - 0.9, 4.35, 0.084, 0.95, '#e1cb94');
  for (let j = 0; j < 12; j++) p.box(-6 + j * 0.337, 0.821, f - 0.522, 0.082, 1.081, 0.05, '#c58446');
  p.block(-4.14, f - 0.93, 4.2, 0.78, 1.4);
  label(
    'toko',
    [
      ['TOKO GO', 0.45, 0.63],
      ['•   C I L O N G O K   •', 0.83, 0.15, '#ffebaa'],
    ],
    '#1b5962',
    '#fff4d7',
    4.6,
  );
  label(
    'warung',
    [
      ['WARUNG', 0.4, 0.5],
      ['KEBUTUHAN HARIAN', 0.77, 0.163],
    ],
    '#b14529',
    '#fff2c7',
    3.8,
  );
  p.box(0, 3.57, f + 0.08, W + 0.28, 1.1, 0.34, '#f8ddad');
  p.plane(2.12, 3.48, f + 0.263, 7.24, 0.835, '#ffffff', 'toko');
  p.plane(-4.19, 3.6, f + 0.267, 4.98, 1.02, '#fff3e3', 'warung');
  for (let k = 0; k < 34; k++) {
    const w = (W + 0.34) / 34,
      x0 = -W / 2 - 0.17 + k * w,
      x1 = x0 + w,
      c = k % 2 ? '#dc6339' : '#ffe3ae';
    p.face([x0, 2.72, f + 1.3], [x1, 2.72, f + 1.3], [x1, 3.08, f + 0.21], [x0, 3.08, f + 0.21], c);
    p.box(x0 + w / 2, 2.62, f + 1.3, w, 0.2, 0.044, c);
  }
  for (let i = 0; i < 3; i++) {
    p.box(
      6.21,
      1.54,
      f - 0.02 + i * 0.055,
      0.19 + 2.29 / (i + 1),
      2.27,
      0.095,
      i === 0 ? '#cf573b' : i === 1 ? '#edb044' : '#f6efbb',
    );
  }
  // Corner signpost, lamp and a small seat.
  const post = p.at(7.75, f + 1.65, 0.06);
  post.post(0, 0, 0.075, 4.96, '#44433b');
  post.block(0, 0, 0.18, 0.18, 5.6);
  post.rod([0, 4.91, 0], [1.35, 5.22, 0], 0.046, 0.046, tire);
  post.bulb(1.38, 5.22, 0, 0.32, 0.08, 0.152, ivory);
  label(
    'way',
    [
      ['MASJID JAMI’', 0.21, 0.149],
      ['BAITURROKHIM', 0.47, 0.214],
      ['←    Jl. Gedong Papak', 0.775, 0.145, '#ffea93'],
    ],
    '#24677d',
    '#fff7ce',
    2.04,
  );
  post.box(0.39, 4.18, 0, 2.65, 1.29, 0.125, '#ece5c5');
  post.plane(0.39, 4.18, 0.07, 2.61, 1.25, '#ffffff', 'way');
  label('way2', [['←   TK DIPONEGORO 30', 0.5, 0.53]], '#f1e8cd', '#305e50', 4.4);
  post.plane(0.27, 3.255, 0, 1.87, 0.41, '#ffffff', 'way2');
  post.ao(0, 0, 0.75, 0.61);
  for (let i = 0; i < 3; i++) p.box(-3.42, 0.47, f + 1.8 + i * 0.139, 2.2, 0.063, 0.123, wood);
  for (const dx of [-0.92, 0.92]) p.box(-3.42 + dx, 0.23, f + 1.94, 0.113, 0.46, 0.4, wood);
  p.block(-3.42, f + 1.94, 2.2, 0.45, 0.52);
}
function fence() {
  const p = new Plot(-36, westZ(-36) - 2.51, -0.19);
  const list = ['#ebab47', '#e07453', '#6ac7b2', '#ecb449', '#e06743'];
  for (let i = 0; i < 12; i++) {
    if (i === 5) continue;
    const x = (i - 5.5) * 3.18;
    p.box(x, 0.31, 0, 3.18, 0.62, 0.19, '#4b93c9');
    p.box(x, 0.807, 0, 3.18, 0.38, 0.169, list[i % 5]);
    p.box(x, 1.03, 0, 3.22, 0.07, 0.213, '#43936a');
    p.box(x - 1.54, 0.556, 0, 0.175, 1.11, 0.257, '#4d9a63');
    p.block(x, 0, 3.18, 0.18, 1.08);
  }
  const sp = p.at(2.3, 0.2);
  for (const x of [-1.23, 1.23]) sp.post(x, 0, 0.05, 3.12, '#52504c');
  label(
    'tk',
    [
      ['TK MUSLIMAT NU', 0.22, 0.13],
      ['DIPONEGORO 30', 0.47, 0.207],
      ['P A G E R A J I', 0.68, 0.136],
      ['Cilongok   •   Banyumas', 0.852, 0.108, '#ffd479'],
    ],
    '#245e4f',
    '#f9f2cd',
    2.06,
  );
  sp.plane(0, 2.42, 0, 2.76, 1.34, '#fff8e8', 'tk');
}
export function buildings() {
  homes.forEach((b) => (b === shop ? kiosk(b) : house(b)));
  fence();
}
export function scooter(x, z, yaw, c) {
  const p = new Plot(x, z, yaw);
  p.block(0, 0, 1.84, 0.61, 1.12);
  p.ao(0, 0, 2.95, 1.38, 0.046);
  for (const u of [-0.638, 0.638]) {
    p.rod([u, 0.29, -0.09], [u, 0.29, 0.09], 0.292, 0.292, tire, 18);
    for (const side of [-1, 1]) {
      p.rod([u, 0.29, 0.09 * side], [u, 0.29, 0.1 * side], 0.177, 0.177, '#adb3af', 14);
      for (let i = 0; i < 9; i++)
        p.rod(
          [u, 0.29, 0.09 * side],
          [u + 0.184 * cos((pi * 2 * i) / 9), 0.29 + 0.184 * sin((pi * 2 * i) / 9), 0.09 * side],
          0.018,
          0.016,
          '#8b9699',
          4,
        );
      p.bulb(u, 0.29, 0.095 * side, 0.069, 0.069, 0.024, tire);
    }
  }
  p.box(0, 0.33, 0, 1.33, 0.104, 0.35, tire);
  p.bulb(-0.38, 0.61, 0, 0.61, 0.229, 0.265, c);
  p.bulb(-0.398, 0.811, 0, 0.492, 0.098, 0.253, tire);
  p.rod([0.64, 0.28, 0], [0.41, 1.069, 0], 0.05, 0.047, '#797675');
  p.rod([0.33, 0.366, 0], [0.552, 0.938, 0], 0.09, 0.169, c, 10);
  p.bulb(0.54, 0.944, 0, 0.239, 0.15, 0.233, c);
  p.bulb(0.73, 0.947, 0, 0.067, 0.115, 0.137, '#ffe9b5');
  p.bulb(-0.911, 0.681, 0, 0.07, 0.06, 0.1, '#e12e28');
  p.rod([0.465, 1, -0.419], [0.465, 1, 0.419], 0.045, 0.045, tire);
  p.box(-0.51, 0.343, 0.231, 0.645, 0.136, 0.159, '#68696f');
  for (const u of [-1, 1]) {
    p.rod([0.46, 1, 0.221 * u], [0.46, 1.276, 0.38 * u], 0.014, 0.014, tire);
    p.bulb(0.46, 1.28, 0.38 * u, 0.042, 0.068, 0.09, tire);
  }
}
export function utilities() {
  const sequences = [
    [-145, -111, -84, -51, -22, 7, 38, 65, 94, 120, 143].map((z) => [mainX(z) - 2.87, z]),
    [-117, -93, -63, -39, -15].map((x) => [x, westZ(x) + 2.37]),
  ];
  for (const list of sequences)
    list.forEach(([x, z], i) => {
      const p = new Plot(x, z);
      p.post(0, 0, 0.152, 7.42, '#958d77', 9);
      p.block(0, 0, 0.23, 0.23, 7.42);
      p.box(0, 6.92, 0, 1.03, 0.073, 0.12, '#4a5051');
      p.box(0, 5.41, 0, 0.38, 0.42, 0.33, '#5a5851');
      for (let n = 0; n < 4; n++) {
        const c = n === 3 ? '#eae2ca' : n % 2 ? '#41454a' : '#d4513e';
        p.rod([0, 0.31 * n, 0], [0, 0.31 * n + 0.305, 0], 0.153, 0.154, c, 8);
      }
      if (i % 2 === 1) {
        p.rod([0, 5.8, 0], [1.67, 6.3, 0], 0.037, 0.037, '#504d44');
        p.bulb(1.8, 6.276, 0, 0.38, 0.11, 0.19, '#464645');
        p.bulb(1.852, 6.201, 0, 0.259, 0.069, 0.148, '#fff6e1');
      }
      if (!i) return;
      for (let k = 0; k < 4; k++) {
        const dx = (k - 1.5) * 0.264,
          H = k < 3 ? 7.03 : 5.43;
        p.box(dx, H, 0, 0.085, 0.196, 0.093, '#362f2e');
        const [x0, z0] = list[i - 1];
        let prev;
        for (let j = 0; j <= 7; j++) {
          const t = j / 7,
            a = [x0 + (x - x0) * t + dx, H - (k === 3 ? 3.8 : 2.17) * t * (1 - t), z0 + (z - z0) * t];
          if (prev) root.rod(prev, a, k === 3 ? 0.022 : 0.012, k === 3 ? 0.022 : 0.012, '#322d2c', 3);
          prev = a;
        }
      }
    });
  scooter(-0.91, -6.71, 0.36, '#c44434');
  scooter(-5.84, -6.86, -0.94, '#35666f');
  scooter(15.6, -33, 0.5, '#3c5261');
  scooter(-11.62, 54.5, -0.36, '#9f422d');
}
