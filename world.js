import * as T from './assets/three.js';
import { height, obstacle, lerp } from './geo.js';
import { buildings, utilities } from './buildings.js';
import { gardens } from './garden.js';
import { ground, lights, sky } from './terrain.js';
import { sin, cos, flush } from './kit.js';
import { walker } from './walker.js';

function flag(scene, x, z, w, h) {
  const mast = new T.Mesh(
    new T.CylinderGeometry(0.025, 0.042, h, 7),
    new T.MeshLambertMaterial({ color: '#f0ede5' }),
  );
  mast.position.set(x, height(x, z) + h / 2, z);
  scene.add(mast);

  const mesh = new T.Group();
  for (let i = 0; i < 2; i++) {
    const g = new T.PlaneGeometry(w, w * 0.317, 18, 2);
    const m = new T.Mesh(
      g,
      new T.MeshLambertMaterial({ color: i ? '#fffaf3' : '#ec2932', side: T.DoubleSide }),
    );
    m.position.y = -i * w * 0.317;
    mesh.add(m);
  }
  mesh.position.set(x, height(x, z) + h - w * 0.18, z);
  mesh.rotation.y = 0.36;
  scene.add(mesh);
  return (t) =>
    mesh.children.forEach((m) => {
      const g = m.geometry,
        a = g.attributes.position;
      for (let k = 0; k < a.count; k++) {
        const u = (k % 19) / 18;
        a.setXYZ(
          k,
          u * w,
          -(Math.floor(k / 19) - 1) * w * 0.1585 - u * 0.164 + 0.04 * u * sin(u * 6 - t * 3),
          0.157 * sin(u * 8.5 - t * 3.64) * Math.sqrt(u),
        );
      }
      a.needsUpdate = true;
      g.computeVertexNormals();
    });
}
export async function createWorld(canvas, loading) {
  const small = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
  const opts = { antialias: true, alpha: false, powerPreference: 'high-performance' };
  const context = canvas.getContext('webgl2', opts);
  const renderer = context
    ? new T.WebGLRenderer({ canvas, context, ...opts })
    : (await import('./cpu.js')).software(canvas);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(56, 1, 0.047, 610);
  let scale = Math.min(small ? 1.36 : 1.48, devicePixelRatio);
  function resize() {
    const w = canvas.clientWidth || innerWidth,
      h = canvas.clientHeight || innerHeight;
    camera.fov = w > h * 1.85 ? 55 : w > h ? 56 : 64;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(scale, Math.sqrt(2260000 / (w * h))));
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener('resize', resize);
  const clouds = sky(scene),
    light = lights(scene, renderer, small);
  ground();
  flush(scene);
  await loading(0.33);
  buildings();
  utilities();
  flush(scene);
  await loading(0.56);
  gardens();
  flush(scene);
  await loading(0.84);
  const walk = walker(scene);
  const flags = [
    flag(scene, 3.34, -9.7, 1.31, 4.23),
    flag(scene, -39, -15.42, 1.24, 6.75),
    flag(scene, 10.49, 32, 1.1, 4.7),
  ];
  let cameraDist = 4.5,
    ts = 0,
    frames = 0,
    cooldown = 0;
  // Reveal the nearest sky at the same azimuth when looking anywhere from
  // within the disc. Check the camera boom against walls before easing out.
  function render(p, dt, t, speed = 0) {
    const first = p.first,
      y = height(p.x, p.z);
    const fx = sin(p.yaw),
      fz = -cos(p.yaw),
      pitch = p.pitch;
    if (first) {
      camera.position.set(p.x, y + 1.646 + 0.019 * speed * sin(t * 9), p.z);
      camera.lookAt(p.x + fx, camera.position.y - Math.tan(pitch), p.z + fz);
    } else {
      const desired = (camera.aspect < 0.73 ? 4.7 : 4.55) * p.zoom;
      let max = desired;
      const target = 1.74;
      for (let d = 0.16; d < desired; d += 0.13) {
        if (obstacle(p.x - fx * d, p.z - fz * d, 0.18, target + d * Math.tan(pitch) - 0.27)) {
          max = Math.max(0.12, d - 0.18);
          break;
        }
      }
      cameraDist = Math.min(max, lerp(cameraDist, max, 1 - Math.exp(-dt * 8)));
      const px = p.x - fx * cameraDist,
        pz = p.z - fz * cameraDist;
      const cy = Math.max(y + target + Math.tan(pitch) * cameraDist, height(px, pz) + 0.44);
      camera.position.set(px, cy, pz);
      camera.lookAt(p.x, y + target, p.z);
    }
    walk(p, t, dt, speed, first || cameraDist < 0.89);
    for (const f of flags) f(t);
    light(p.x, p.z);
    clouds.position.copy(camera.position);
    renderer.render(scene, camera);
    frames++;
    ts += dt;
    if (ts >= 2) {
      if (cooldown > 1 && frames / ts < 29 && scale > 0.7) {
        scale = Math.max(0.7, scale * 0.81);
        resize();
      }
      ts = 0;
      frames = 0;
      cooldown++;
    }
  }
  const ray = new T.Raycaster(),
    marker = new T.Mesh(
      new T.CircleGeometry(0.26, 32),
      new T.MeshBasicMaterial({ color: '#ff8147', transparent: true, opacity: 0.85, side: T.DoubleSide }),
    );
  marker.rotation.x = -Math.PI / 2;
  marker.visible = false;
  scene.add(marker);
  function pick(x, y) {
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(((x - rect.left) / rect.width) * 2 - 1, 1 - ((y - rect.top) / rect.height) * 2),
      camera,
    );
    const d = ray.ray.direction,
      o = ray.ray.origin;
    const len = (height(o.x, o.z) + 0.035 - o.y) / (d.y - height(d.x, d.z));
    if (!Number.isFinite(len) || len <= 0.1 || len > 60) return null;
    const pt = ray.ray.at(len, new T.Vector3());
    return { x: pt.x, z: pt.z };
  }
  function mark(pt) {
    marker.visible = !!pt;
    if (pt) marker.position.set(pt.x, height(pt.x, pt.z) + 0.068, pt.z);
  }
  return { render, resize, pick, mark };
}
