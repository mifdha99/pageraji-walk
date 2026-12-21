import * as T from './assets/three.js';
import { height, clamp, lerp } from './geo.js';
import { canvasMap, sin, cos, pi } from './kit.js';

export function walker(scene) {
  const clothes = new Map(),
    library = new Map();
  function joint(parent, x = 0, y = 0, z = 0) {
    const obj = new T.Group();
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  const actor = joint(scene),
    hips = joint(actor, 0, 0.897, 0),
    chest = joint(hips, 0, 0.063, 0);
  function mesh(g, b, c, x, y, z) {
    if (!clothes.has(c)) clothes.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.82 }));
    const m = new T.Mesh(g, clothes.get(c));
    m.position.set(x, y, z);
    b.add(m);
    return m;
  }
  function box(b, c, x, y, z, w, h, d, r = 0.02) {
    const k = [w, h, d, r].join();
    if (!library.has(k)) library.set(k, new T.RoundedBoxGeometry(w, h, d, 2, r));
    return mesh(library.get(k), b, c, x, y, z);
  }
  const sphere = new T.SphereGeometry(1, 15, 11);
  function oval(b, c, x, y, z, w, h, d) {
    const m = mesh(sphere, b, c, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  function cone(b, c, x, y, z, r1, r2, h) {
    return mesh(new T.CylinderGeometry(r1, r2, h, 14), b, c, x, y, z);
  }
  const skin = '#b66c46',
    black = '#161c26',
    denim = '#243751',
    blue = '#374e68',
    sole = '#ece3d0',
    hair = '#271f21';
  const saffron = '#ffab1b',
    amber = '#e98812',
    pack = '#12535c',
    canvas = '#207077',
    leather = '#ae582f';
  oval(hips, denim, 0, 0.018, 0, 0.188, 0.114, 0.137);
  // Jacket, seams, hood and collar.
  cone(chest, saffron, 0, 0.233, 0, 0.235, 0.19, 0.454).scale.z = 0.684;
  oval(chest, saffron, 0, 0.43, 0, 0.244, 0.103, 0.146);
  cone(chest, amber, 0, 0.024, 0, 0.192, 0.195, 0.048).scale.z = 0.72;
  box(chest, black, 0, 0.237, -0.146, 0.013, 0.461, 0.014);
  box(chest, sole, 0, 0.424, -0.163, 0.023, 0.049, 0.014);
  oval(chest, amber, 0, 0.485, 0.111, 0.235, 0.088, 0.151);
  oval(chest, saffron, 0, 0.511, 0.113, 0.229, 0.076, 0.144);
  cone(chest, skin, 0, 0.544, 0, 0.076, 0.088, 0.146);
  const head = joint(chest, 0, 0.546, 0);
  oval(head, skin, 0, 0.149, -0.016, 0.144, 0.173, 0.149);
  box(head, skin, 0, 0.099, -0.078, 0.209, 0.163, 0.156, 0.069);
  oval(head, skin, 0, 0.115, -0.16, 0.026, 0.024, 0.027);
  oval(head, hair, 0, 0.204, 0.019, 0.155, 0.149, 0.149);
  for (let i = 0; i < 11; i++) {
    const a = (i / 10 - 0.5) * pi * 1.06;
    oval(head, hair, sin(a) * 0.118, 0.106 + 0.013 * cos(5 * i), cos(a) * 0.115 + 0.021, 0.041, 0.062, 0.036);
  }
  for (const s of [-1, 1]) {
    oval(head, skin, 0.139 * s, 0.122, -0.014, 0.027, 0.042, 0.024);
    oval(head, black, 0.062 * s, 0.151, -0.153, 0.012, 0.016, 0.011);
    box(head, hair, 0.061 * s, 0.181, -0.144, 0.047, 0.009, 0.014).rotation.z = 0.1 * s;
    box(head, hair, 0.14 * s, 0.174, -0.055, 0.018, 0.087, 0.032);
  }
  box(head, '#744135', 0, 0.069, -0.161, 0.054, 0.006, 0.008);
  // Soft baseball cap with curved brim and adjustable band.
  oval(head, '#163e46', 0, 0.265, 0.002, 0.169, 0.111, 0.172);
  oval(head, pack, 0, 0.247, -0.144, 0.178, 0.021, 0.129).rotation.x = -0.14;
  cone(head, '#20545a', 0, 0.241, 0.004, 0.168, 0.17, 0.054);
  box(head, leather, 0, 0.226, 0.174, 0.089, 0.024, 0.013);
  oval(head, canvas, 0, 0.373, 0.001, 0.017, 0.01, 0.017);
  const bag = joint(chest, 0, 0.251, 0.158);
  box(bag, '#172e38', 0, 0, 0.022, 0.37, 0.427, 0.163, 0.074);
  box(bag, pack, 0, 0.006, 0.049, 0.35, 0.436, 0.181, 0.069);
  box(bag, canvas, 0, 0.136, 0.079, 0.365, 0.156, 0.176, 0.055);
  box(bag, '#16343b', 0, 0.062, 0.171, 0.292, 0.011, 0.014);
  box(bag, leather, 0, 0.15, 0.171, 0.082, 0.059, 0.009, 0.008);
  box(bag, '#f8d693', 0, 0.149, 0.178, 0.042, 0.011, 0.006);
  box(bag, canvas, 0, -0.081, 0.142, 0.293, 0.185, 0.084, 0.031);
  box(bag, '#0b404a', 0, -0.019, 0.185, 0.217, 0.009, 0.011);
  box(bag, '#e6b462', 0.092, -0.038, 0.191, 0.012, 0.039, 0.01);
  box(bag, leather, 0, -0.178, 0.048, 0.36, 0.085, 0.187, 0.029);
  const limbs = [];
  for (const s of [-1, 1]) {
    box(chest, black, s * 0.157, 0.395, -0.008, 0.075, 0.224, 0.3, 0.053).rotation.z = -s * 0.123;
    box(chest, saffron, s * 0.14, 0.362, -0.018, 0.066, 0.201, 0.263, 0.04);
    box(bag, black, s * 0.112, 0.044, 0.18, 0.031, 0.076, 0.019);
    box(bag, '#bcb9a7', s * 0.112, 0.042, 0.193, 0.041, 0.032, 0.013);
    box(bag, pack, s * 0.183, -0.068, 0.055, 0.065, 0.18, 0.134);
    if (s === 1) {
      cone(bag, '#669aa0', 0.181, 0.056, 0.069, 0.039, 0.039, 0.134);
      cone(bag, '#f3cc73', 0.181, 0.133, 0.069, 0.028, 0.028, 0.03);
    }
    const arm = joint(chest, s * 0.236, 0.406, 0);
    arm.rotation.z = s * 0.135;
    oval(arm, saffron, 0, -0.03, 0, 0.098, 0.108, 0.103);
    cone(arm, saffron, 0, -0.151, 0, 0.095, 0.077, 0.259);
    oval(arm, saffron, 0, -0.267, 0, 0.079, 0.083, 0.088);
    const elbow = joint(arm, 0, -0.277, 0);
    cone(elbow, saffron, 0, -0.117, 0, 0.079, 0.061, 0.22);
    cone(elbow, amber, 0, -0.218, 0, 0.066, 0.059, 0.052);
    if (s === -1) cone(elbow, black, 0, -0.251, 0, 0.061, 0.061, 0.039);
    oval(elbow, skin, 0, -0.309, -0.009, 0.049, 0.088, 0.054);
    oval(elbow, skin, -0.026 * s, -0.29, -0.05, 0.025, 0.043, 0.024);
    const thigh = joint(hips, 0.105 * s, -0.008, 0);
    thigh.rotation.z = s * 0.025;
    cone(thigh, denim, 0, -0.188, 0, 0.106, 0.078, 0.375);
    oval(thigh, denim, 0, -0.008, 0, 0.104, 0.117, 0.113);
    box(thigh, blue, s * 0.083, -0.218, 0.007, 0.022, 0.162, 0.14, 0.009);
    box(thigh, denim, s * 0.094, -0.163, 0.009, 0.021, 0.047, 0.15, 0.01);
    const shin = joint(thigh, 0, -0.39, 0);
    oval(shin, denim, 0, 0, 0, 0.079, 0.092, 0.091);
    cone(shin, denim, 0, -0.192, 0, 0.08, 0.057, 0.372);
    cone(shin, blue, 0, -0.335, 0, 0.066, 0.064, 0.061);
    const foot = joint(shin, 0, -0.377, 0);
    box(foot, sole, 0, -0.08, -0.054, 0.15, 0.064, 0.293, 0.028);
    box(foot, '#303b43', 0, -0.036, -0.054, 0.146, 0.091, 0.289, 0.039);
    box(foot, '#404e55', 0, -0.004, -0.019, 0.148, 0.108, 0.209, 0.036);
    box(foot, amber, 0, -0.018, 0.088, 0.067, 0.06, 0.015);
    for (let i = 0; i < 3; i++) box(foot, sole, 0, 0.021 - i * 0.01, -0.077 - i * 0.026, 0.094, 0.011, 0.013);
    limbs.push({ s, arm, elbow, thigh, shin, foot });
  }
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1.26, 0.96),
    new T.MeshBasicMaterial({
      map: canvasMap(128, 128, (c, w, h) => {
        const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, '#201321cf');
        g.addColorStop(0.54, '#24182172');
        g.addColorStop(1, '#160e2100');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      }),
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -pi / 2;
  actor.add(shadow);
  // Project a separate moving shadow. The scenery's shadow atlas is static.
  const silhouette = joint(actor);
  const shadeMat = new T.MeshBasicMaterial({
    color: 0x2b2131,
    transparent: true,
    opacity: 0.245,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const shadeMesh = new T.Mesh(new T.PlaneGeometry(1.34, 2.15), shadeMat);
  shadeMesh.material.map = canvasMap(256, 384, (c, w, h) => {
    c.fillStyle = '#fff';
    const e = (x, y, a, b) => {
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, 2 * pi);
      c.fill();
    };
    e(128, 62, 24, 24);
    e(128, 142, 50, 73);
    for (const s of [-1, 1]) {
      e(128 + 48 * s, 141, 13, 65);
      e(128 + 22 * s, 261, 18, 89);
    }
  });
  silhouette.add(shadeMesh);
  shadeMesh.rotation.x = -pi / 2;
  shadeMesh.position.z = -0.685;
  let phase = 0,
    active = 0,
    running = 0;
  return function animate(p, t, dt, speed, first) {
    actor.visible = !first;
    if (first) return;
    actor.position.set(p.x, height(p.x, p.z) + 0.042, p.z);
    actor.rotation.y = -p.facing;
    shadow.position.y = 0.028;
    silhouette.rotation.y = p.facing + 0.976;
    silhouette.rotation.x = 0.024;
    silhouette.position.y = 0.022;
    active = lerp(active, clamp(speed / 0.95, 0, 1), 1 - Math.exp(-dt * 17));
    running = lerp(running, clamp((speed - 2) / 2, 0, 1), 1 - Math.exp(-dt * 9));
    phase += dt * speed * (4.37 - 1.84 * running);
    const swing = sin(phase) * active;
    hips.position.y = 0.897 + 0.006 * sin(t * 2.8) + active * (0.05 + running * 0.053) * Math.abs(cos(phase));
    hips.rotation.y = 0.11 * swing;
    hips.rotation.z = 0.025 * swing;
    chest.rotation.y = -0.24 * swing + 0.042 * sin(t * 1.03) * (1 - active);
    chest.rotation.x = -0.039 - active * (0.048 + running * 0.17);
    head.rotation.x = 0.06 + 0.013 * sin(t * 1.9) + active * 0.052;
    head.rotation.y = 0.16 * sin(0.85 * t) * (1 - active) + 0.09 * swing;
    bag.position.y = 0.25 + 0.008 * sin(2 * phase) * active;
    for (const { s, arm, elbow, thigh, shin, foot } of limbs) {
      const forward = s * swing,
        air = Math.max(0, s * cos(phase)) * active;
      const bend = air * (0.79 + running * 0.91) + active * 0.104;
      thigh.rotation.x = forward * (0.456 + 0.228 * running) + 0.34 * bend;
      shin.rotation.x = -bend;
      foot.rotation.x = -0.64 * thigh.rotation.x + 0.51 * bend;
      arm.rotation.x = -forward * (0.505 + 0.239 * running) - 0.12 - running * 0.32;
      elbow.rotation.x = 0.24 + 0.24 * active + running * 0.78;
    }
  };
}
