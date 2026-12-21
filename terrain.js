import * as T from './assets/three.js';
import { height, mainX, westZ, dist } from './geo.js';
import { imageMap, Plot, root, rnd, sin, cos, tau, sample, shade, material } from './kit.js';

export function sky(scene) {
  const mesh = new T.Mesh(
    new T.SphereGeometry(490, 64, 42),
    new T.MeshBasicMaterial({
      map: imageMap('kloofendal_48d_partly_cloudy_puresky'),
      side: T.BackSide,
      fog: false,
      depthWrite: false,
      color: new T.Color(1.12, 1.28, 1.38),
    }),
  );
  mesh.rotation.y = -1.15;
  mesh.renderOrder = -5;
  scene.add(mesh);
  scene.background = new T.Color(0xa6ddfa);
  scene.fog = new T.Fog(0xcbdfdc, 19, 124);
  // Several distant layers of the central Java skyline.
  material('far', { fog: false }, true);
  for (let layer = 0; layer < 3; layer++) {
    const steps = 168,
      r = 300 - layer * 46,
      points = [];
    for (let i = 0; i <= steps; i++) {
      const a = (tau * i) / steps;
      const peak = Math.pow(Math.max(0, cos(a - 0.38)), 16);
      const elev =
        0.028 +
        (2 - layer) * 0.024 +
        (0.156 - 0.044 * layer) * peak +
        0.011 * sin(14 * a + layer) +
        rnd(-0.012, 0.012);
      const x = sin(a) * r,
        z = -cos(a) * r;
      points.push([
        [x, -70, z],
        [x, r * elev - height(x, z), z],
      ]);
      if (i) {
        const b = points[i - 1],
          d = points[i],
          c = ['#aec9d6', '#95b6c3', '#85aba8'][layer];
        root.face(b[0], d[0], d[1], b[1], ['#d6e7e1', '#d6e7e1', c, c], 'far');
      }
    }
  }
  return mesh;
}
function strip(main) {
  const width = main ? 4.25 : 2.72,
    length = main ? 302 : 152;
  const point = (u, t, y) => (main ? [mainX(t) - u, y, t] : [t, y, westZ(t) + u]);
  const side = width / 2,
    breaks = [-side - 0.73, -side, -side + 0.21, -0.81, 0.71, side - 0.21, side, side + 0.74];
  const shades = ['#c6ac84', '#d1c5ae', '#e5dfd7', '#e1d9d0', '#d2c9bc', '#e4d6bb', '#b29769', '#917c5c'];
  const asphaltTint = main ? [1.79, 1.58, 1.28] : [1.59, 1.42, 1.2];
  let prev;
  for (let k = 0; k <= length; k++) {
    const t = k - 147,
      bumps = breaks.map((u, i) => u + (i === 1 || i === 6 ? rnd(-0.085, 0.085) : rnd(-0.07, 0.07)));
    for (let j = 0; j < 7 && k > 0; j++) {
      const isDirt = j === 0 || j === 6;
      const y = isDirt ? (main ? 0.016 : 0.018) : main ? 0.035 : 0.034;
      const pt = (i, step) => point((step === 1 ? bumps : prev)[i], t + step - 1, y);
      const f = isDirt ? 3.8 : 6.5;
      const color = (i) =>
        isDirt ? shade(shades[i], 2.61) : shade(asphaltTint, [0.5, 0.6, 0.93, 1, 1, 0.91, 0.67, 0.5][i]);
      const L = color(j),
        R = color(j + 1);
      root.face(
        pt(j, 0),
        pt(j + 1, 0),
        pt(j + 1, 1),
        pt(j, 1),
        [L, R, R, L],
        isDirt ? 'gravel' : 'asphalt',
        null,
        [
          [breaks[j] / f, (t - 1) / f],
          [breaks[j + 1] / f, (t - 1) / f],
          [breaks[j + 1] / f, t / f],
          [breaks[j] / f, t / f],
        ],
      );
    }
    if (k % 2 === 0)
      for (let i = 0; i < 5; i++) {
        const u = (rnd() > 0.5 ? -1 : 1) * (side + rnd(-0.34, 0.82));
        const [x, y, z] = point(u, t + rnd(-1, 1), 0.045),
          w = rnd(0.02, 0.115);
        if (!main && x > 2) continue;
        root.face(
          [x - w, y, z],
          [x, y + 0.01, z + w * 0.6],
          [x + w, y, z - w * 0.55],
          null,
          sample(['#867055', '#796449', '#a79a77', '#615644', '#ab7c37']),
          'leaf',
        );
      }
    prev = bumps;
  }
}
export function ground() {
  for (let x = -160; x < 160; x += 8)
    for (let z = -160; z < 160; z += 8) {
      const val = (x, z) => [
        1.23 + 0.22 * sin(x * 0.27 + z * 0.21),
        1.64 + 0.26 * sin(0.21 * x) * cos(0.06 * z),
        0.79,
      ];
      root.face(
        [x, 0, z + 8],
        [x + 8, 0, z + 8],
        [x + 8, 0, z],
        [x, 0, z],
        [val(x, z + 8), val(x + 8, z + 8), val(x + 8, z), val(x, z)],
        'grass',
        [1.3, 1.3],
      );
    }
  const base = new Plot(-1.5, -5, -0.15);
  base.ground(0, 0, 13, 10, [2.1, 2.02, 1.84], 'gravel', 0.009, 6);
  strip(false);
  strip(true);
  // A thin broken line at the edge of the playable disc.
  for (let i = 0; i < 240; i++) {
    const a = (i * tau) / 240;
    new Plot(99.65 * sin(a), 99.65 * cos(a), a).ground(0, 0, 1.45, 0.16, '#ffcd75', 'solid', 0.063);
  }
  // Rice fields beyond the built-up strip.
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 14; j++) {
      const p = new Plot(55 + i * 12, -120 + j * 18, -0.016);
      if (j === 5 && i < 2) continue;
      p.ground(0, 0, 11.7, 17.6, sample(['#87a947', '#98ae41', '#b3bd4d', '#7d9a37']), 'solid', 0.022);
      p.ground(5.75, 0, 0.34, 18, '#856f44', 'solid', 0.03);
      for (let k = 0; k < 12; k++) p.ground(-5 + k * 0.92, 0, 0.11, 17.5, '#738f36', 'solid', 0.04);
    }
}
export function lights(scene, renderer, small) {
  const hemisphere = new T.HemisphereLight(0xd9efff, 0xffdcbf, 1.46);
  const sun = new T.DirectionalLight(0xffefd6, 2.5);
  scene.add(hemisphere, sun, sun.target);
  sun.castShadow = true;
  const width = small ? 19 : 25;
  Object.assign(sun.shadow.camera, {
    left: -width,
    right: width,
    top: width,
    bottom: -width,
    near: 1,
    far: 113,
  });
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 2;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  let prevX = 1000,
    prevZ = 1000;
  return (x, z) => {
    if (dist(x - prevX, z - prevZ) < 5) return;
    prevX = x;
    prevZ = z;
    sun.position.set(x + 38, 45 + height(x, z), z + 18);
    sun.target.position.set(x, height(x, z), z);
    renderer.shadowMap.needsUpdate = true;
  };
}
