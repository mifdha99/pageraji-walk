import { mainX, westZ, obstacle, roadDistance, dist } from './geo.js';
import { root, Plot, rnd, sample, cos, sin, pi, tau, shade, canvasMap, material } from './kit.js';
const greens = ['#679843', '#86a83f', '#427846', '#538747', '#799639', '#3e7654', '#679e46'];
const vines = ['#82ae40', '#8ab447', '#6c963b', '#4e914c', '#609741', '#8aa937'];
const whites = ['#f9ecbe', '#ffe8ef', '#f56564', '#ffb342', '#f5925e', '#fe598d'];
function leaves() {
  const map = canvasMap(512, 512, (c, w, h) => {
    function twig(x, y, dir, l, n) {
      const X = x + cos(dir) * l,
        Y = y + sin(dir) * l;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      c.strokeStyle = '#7e743b';
      c.lineWidth = n * 1.65;
      c.stroke();
      if (n === 1) {
        for (let i = 0; i < 11; i++) {
          const f = i / 10;
          c.save();
          c.translate(x + (X - x) * f, y + (Y - y) * f);
          c.rotate(dir + (i % 2 === 0 ? -1 : 1) * rnd(0.36, 1.46));
          const a = rnd(18, 42);
          c.beginPath();
          c.moveTo(0, 0);
          c.quadraticCurveTo(a * 0.25, a * 0.6, a, 0);
          c.quadraticCurveTo(a * 0.48, -a * 0.57, 0, 0);
          c.fillStyle = sample(['#effbd2', '#efff9e', '#bacd8d', '#bbc989', '#ffffff', '#9cba9c']);
          c.fill();
          c.restore();
        }
      } else
        for (let j = 0; j < 4; j++) {
          const t = 0.29 + 0.23 * j;
          twig(
            x + t * (X - x),
            y + t * (Y - y),
            dir + rnd(0.22, 1.07) * (j % 2 ? -1 : 1),
            l * rnd(0.64, 0.82),
            n - 1,
          );
        }
    }
    for (let i = 0; i < 9; i++) twig(256, 350, (i / 9) * 4.92 + 2.29, 120, 3);
  });
  material('foliage', { map, alphaTest: 0.46 });
  const palm = canvasMap(256, 1024, (c) => {
    for (let i = 0; i < 64; i++)
      for (let s of [-1, 1]) {
        const y = i * 15.4 + 19,
          x = (0.4 + 0.6 * sin((i * pi) / 64)) * rnd(94, 127) * s;
        c.fillStyle = sample(['#f3ffd6', '#dfefaf', '#acd193', '#f6fbb7', '#ccdf9a']);
        c.beginPath();
        c.moveTo(128, y);
        c.quadraticCurveTo(128 + x * 0.64, y - 23, 128 + x, y - 99);
        c.quadraticCurveTo(128 + x * 0.77, y - 14, 128, y + 25);
        c.fill();
      }
    c.fillStyle = '#e7db80';
    c.fillRect(125, 0, 6, 1024);
  });
  material('fronds', { map: palm, alphaTest: 0.46 });
  const grass = canvasMap(128, 128, (c) => {
    for (let j = 0; j < 80; j++) {
      const x = rnd(22, 106),
        h = rnd(22, 114);
      c.fillStyle = sample(['#d2d897', '#fafdb4', '#e4f3a3', '#b3c389', '#abb975']);
      c.beginPath();
      c.moveTo(x, 128);
      c.quadraticCurveTo(x + rnd(-7, 7), 90, x + rnd(-31, 31), 127 - h);
      c.lineTo(x + rnd(2, 5), 128);
      c.fill();
    }
  });
  material('meadow', { map: grass, alphaTest: 0.5 });
}
function leafCard(x, y, z, w, h, yaw, tilt, c, key = 'foliage') {
  const dx = cos(yaw) * w * 0.5,
    dz = -sin(yaw) * w * 0.5,
    rx = sin(yaw) * sin(tilt) * h,
    rz = cos(yaw) * sin(tilt) * h;
  const Y = y + cos(tilt) * h,
    low = shade(c, 0.71),
    top = shade(c, 1.28);
  root.face(
    [x - dx, y, z - dz],
    [x + dx, y, z + dz],
    [x + dx + rx, Y, z + dz + rz],
    [x - dx + rx, Y, z - dz + rz],
    [low, low, top, top],
    key,
  );
}
function cluster(x, y, z, r, c, num = 9) {
  root.bulb(x, y, z, r * 0.49, r * 0.4, r * 0.49, shade(c, 0.58), 'leaf', 0.23);
  for (let i = 0; i < num; i++) {
    const a = (tau * i) / num + rnd(-0.1, 0.1),
      s = rnd(1.05, 1.48) * r;
    leafCard(
      x + sin(a) * r * 0.27,
      y - 0.56 * r + rnd(-0.18, 0.3) * r,
      z + cos(a) * r * 0.27,
      s,
      s,
      a,
      rnd(-0.56, 0.94),
      shade(c, rnd(0.93, 1.38)),
    );
  }
}
function tree(x, z, h, detail = true) {
  const trunk = sample(['#806146', '#645341', '#5a4c3d', '#8c7255']),
    bark = [0.75, 0.68, 0.54];
  const X = x + rnd(-0.9, 0.9),
    Z = z + rnd(-0.9, 0.9),
    Y = h * 0.46,
    R = h * 0.021;
  root.rod([x, -0.1, z], [X, Y, Z], R, R * 0.65, bark, 7, 'palm', Y / 2.8);
  if (detail) {
    root.ao(x, z, h * 0.76, h * 0.77);
    root.block(x, z, R * 1.8, R * 1.8, Y);
  }
  const color = sample(greens),
    count = detail ? 6 : 3;
  for (let i = 0; i < count; i++) {
    const a = i * 2.4,
      rr = h * (i ? rnd(0.15, 0.299) : 0.02),
      th = i ? rnd(0.59, 0.86) * h : h * 0.91;
    const ex = X + rr * sin(a),
      ez = Z + rr * cos(a),
      r = h * rnd(0.201, 0.274);
    root.rod([X, Y - 0.12, Z], [ex, th, ez], R * 0.6, R * 0.11, trunk, 5);
    if (detail) cluster(ex, th, ez, r, shade(color, rnd(0.8, 1.13)), i === 0 ? 11 : 7);
    else root.bulb(ex, th, ez, r * 1.5, r, r * 1.5, color, 'leaf', 0.23);
  }
}
function palm(x, z, h, banana = false) {
  const dx = rnd(-0.13, 0.13) * h,
    dz = rnd(-0.11, 0.11) * h,
    X = x + dx,
    Z = z + dz;
  const level = banana ? 0.11 : 0.165;
  if (!banana) root.block(x, z, 0.33, 0.33, h);
  root.rod(
    [x, -0.03, z],
    [x + dx * 0.67, h * 0.56, z + dz * 0.67],
    level * 1.3,
    level,
    banana ? '#847833' : '#c5af91',
    9,
    'palm',
    h * 0.28,
  );
  root.rod(
    [x + dx * 0.67, h * 0.56, z + dz * 0.67],
    [X, h, Z],
    level,
    level * 0.68,
    banana ? '#a6a448' : '#c4c0ac',
    9,
    'palm',
    h * 0.22,
  );
  const len = banana ? 2.32 : Math.max(2.69, 0.355 * h);
  for (let i = 0; i < (banana ? 10 : 16); i++) {
    const a = i * 2.39 + rnd(-0.22, 0.22),
      l = len * rnd(0.69, 1.17),
      spread = rnd(0.72, 1.11);
    const start = rnd(0.46, 1.32),
      drop = i < 3 ? 0.48 : rnd(0.77, 1.82);
    const p = new Plot(X, Z, a),
      c = shade(
        sample(
          banana
            ? ['#93ba42', '#739d34', '#b6c633', '#4f902d']
            : ['#75973d', '#589342', '#9fb342', '#5d8844', '#4f7940'],
        ),
        i < 3 ? 1.25 : 0.97,
      );
    const n = banana ? 6 : 5;
    let A, B;
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        W = l * (banana ? 0.173 : 0.174) * (0.043 + 0.92 * Math.pow(sin(pi * t), 0.61));
      const y = h + l * (start * t - drop * t * t),
        z = t * l * spread;
      const a = [-W, y - W * 0.23, z],
        b = [W, y + W * 0.1, z];
      if (j > 0) {
        const bot = shade(c, 0.66 + 0.5 * t);
        p.face(A, B, b, a, [bot, bot, c, c], banana ? 'leaf' : 'fronds', null, [
          [0, (j - 1) / n],
          [1, (j - 1) / n],
          [1, t],
          [0, t],
        ]);
        if (i < 8 || banana)
          p.rod(
            [0, (A[1] + B[1]) / 2, A[2]],
            [0, y, z],
            0.024 * (1 - t) + 0.009,
            0.018 * (1 - t) + 0.006,
            banana ? '#b3c957' : '#abb354',
            3,
          );
      }
      A = a;
      B = b;
    }
  }
  if (!banana)
    for (let i = 0; i < 5; i++)
      root.bulb(
        X + 0.17 * sin(i * 2),
        h - rnd(0.08, 0.41),
        Z + 0.17 * cos(i * 2),
        0.135,
        0.163,
        0.13,
        '#87932f',
      );
}
function bush(x, z, r, flower = false) {
  const c = sample(vines);
  cluster(x, r * 0.54, z, r * 0.97, c, 5);
  if (flower) {
    const color = sample(whites);
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4;
      root.bulb(x + cos(a) * r * 0.77, r * rnd(0.87, 1.39), z + sin(a) * r * 0.8, 0.079, 0.066, 0.068, color);
    }
  }
}
function planter(x, z, r) {
  root.rod([x, 0.015, z], [x, r * 1.35, z], r * 0.67, r, '#a35432', 9);
  root.rod([x, r * 1.18, z], [x, r * 1.4, z], r * 1.13, r * 1.14, '#c77b48', 9);
  root.ao(x, z, r * 4, r * 4);
  for (let i = 0; i < 15; i++) {
    const p = new Plot(x, z, i * 2.398),
      w = r * rnd(0.1, 0.37),
      H = (rnd(1.8, 3.42) + 1.4) * r,
      D = rnd(0.3, 1.72) * r;
    const c = sample(['#4f823d', '#74963b', '#9db849']);
    p.face(
      [0, 1.26 * r, 0],
      [w, H * 0.76, D * 0.5],
      [0, H, D],
      [-w, H * 0.74, D * 0.5],
      ['#2b4929', c, '#c1cc53', c],
      'leaf',
    );
  }
}
export function gardens() {
  leaves();
  const ok = (x, z, r = 1) =>
    roadDistance(x, z) > r &&
    !obstacle(x, z, Math.min(0.97, r)) &&
    !(x < 4 && x > -13 && z < 4 && z > -16) &&
    !(x < -17 && x > -51 && z < westZ(x) && z > -22);
  // Focal vegetation is placed separately to keep sight lines open.
  for (const [x, z, h] of [
    [-12, -8, 12],
    [-18, -22, 14],
    [-9, -23, 13],
    [1, -24, 13],
    [14, -18, 11],
    [19, -2, 12],
    [-27, -19, 13],
    [-32, 3, 12],
    [-1.6, 12, 9],
    [11, 8, 14],
    [28, -58, 15],
    [-46, -18, 12],
  ])
    palm(x, z, h);
  for (const [x, z, h] of [
    [-9.8, 4, 10],
    [13, -6, 10],
    [16, -23, 11],
    [-16, -4.9, 8],
    [3.4, -30, 13],
    [10.8, 11, 10],
    [-24, -18, 8],
    [-26, 20, 11],
    [17, -43, 9],
    [-47, -16, 9],
  ])
    tree(x, z, h);
  for (let i = 0; i < 140; i++) {
    const x = rnd(-125, 62),
      z = rnd(-125, 125);
    if (!ok(x, z, 4) || dist(x, z) < 24) continue;
    if (i % 3 === 0) palm(x, z, rnd(8, 16));
    else tree(x, z, rnd(6, 14), dist(x, z) < 102);
  }
  for (let i = 0; i < 78; i++) {
    const a = i * 2.4,
      r = rnd(109, 144);
    tree(sin(a) * r, cos(a) * r, rnd(10, 19), false);
  }
  for (let i = -109; i <= 109; i += 2) {
    for (const side of [-1, 1]) {
      const x = mainX(i) + side * rnd(3.51, 6.74);
      if (!ok(x, i, 1.18) || dist(x, i) < 12) continue;
      const u = rnd();
      if (u < 0.088) tree(x, i, rnd(5.8, 11.5));
      else if (u < 0.168) palm(x, i, rnd(7, 13));
      else if (u < 0.345) palm(x, i, rnd(2.43, 4.14), true);
      else if (u < 0.86) bush(x, i, rnd(0.51, 1.4), rnd() < 0.29);
    }
  }
  for (let i = -104; i < -10; i += 2.6) {
    const z = westZ(i) + sample([1, -1]) * rnd(2.55, 5.7);
    if (!ok(i, z)) continue;
    if (rnd() < 0.28) tree(i, z, rnd(6, 10));
    else if (rnd() < 0.47) palm(i, z, rnd(2, 3.75), true);
    else bush(i, z, rnd(0.6, 1.1));
  }
  for (let i = -27; i < 9; i += 1.29) {
    if (i > 3 && i < 7) continue;
    const x = mainX(i) + rnd(3.35, 4.18);
    bush(x, i, rnd(0.79, 1.74), rnd() < 0.32);
  }
  for (const [x, z, h] of [
    [12, -12, 3.3],
    [11.5, -13.6, 3.8],
    [10, -0.3, 3.45],
    [-2, -26, 4],
    [14, 12.3, 3.1],
    [-16, 0.65, 4],
  ])
    palm(x, z, h, true);
  for (const [x, z, r] of [
    [-12.87, -8.71, 0.43],
    [0.41, -7.96, 0.297],
    [1.11, -7.64, 0.326],
    [-8.14, -8, 0.49],
    [-8.8, -8, 0.31],
  ])
    planter(x, z, r);
  for (let i = 0; i < 1850; i++) {
    const m = rnd() < 0.68,
      t = m ? rnd(-108, 108) : rnd(-110, 3),
      off = sample([-1, 1]) * (rnd(0.32, 1.96) + (m ? 2.125 : 1.36));
    const x = m ? mainX(t) + off : t,
      z = m ? t : westZ(t) + off;
    if (!ok(x, z, 0.26)) continue;
    const h = rnd(0.08, 0.41),
      c = sample(vines),
      a = rnd(0, pi);
    leafCard(x, 0, z, 0.72, h, a, 0, c, 'meadow');
    leafCard(x, 0, z, 0.74, h, a + pi * 0.5, 0, c, 'meadow');
  }
}
