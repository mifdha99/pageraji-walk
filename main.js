import {
  clamp,
  dist,
  lerp,
  orient,
  landmarks,
  nearest,
  legal,
  radius,
  currentRoad,
  radians,
  constrain,
} from './geo.js';
import { views, showStreet } from './street.js';
import { drawMap } from './radar.js';
import { toggleAudio, hush, soundStep } from './audio.js';

const $ = (id) => document.getElementById(id),
  canvas = $('view'),
  body = document.body;
const p = { x: 0, z: 0, yaw: 0.237, pitch: 0.127, facing: 0.237, first: false, zoom: 1 };
const keys = new Set(),
  fingers = new Map(),
  joy = { id: null, x: 0, y: 0 };
let world,
  mode = 'walk',
  ready = false,
  goal = null,
  running = false,
  toastId,
  velocity = 0,
  total = 0,
  boundaryTime = 0,
  dragPinch = 0,
  raf = 0;
const loaded = async (ratio) => {
  document.querySelector('.progress i').style.width = Math.round(ratio * 100) + '%';
  $('progressLabel').textContent =
    ratio > 0.8
      ? 'Menyiapkan karakter…'
      : ratio > 0.55
        ? 'Menumbuhkan pepohonan…'
        : ratio > 0.25
          ? 'Membangun kampung…'
          : 'Menyiapkan jalan…';
  await new Promise((done) => requestAnimationFrame(done));
};
function toast(s, ms = 1850) {
  clearTimeout(toastId);
  $('toast').textContent = s;
  $('toast').hidden = false;
  toastId = setTimeout(() => ($('toast').hidden = true), ms);
}
function icon(id, name) {
  $(id)
    .querySelector('use')
    .setAttribute('href', '#i-' + name);
}
function cancelGoal() {
  goal = null;
  world?.mark(null);
}
function releaseStick() {
  joy.id = null;
  joy.x = 0;
  joy.y = 0;
  $('thumb').style.transform = '';
}
function stop() {
  keys.clear();
  fingers.clear();
  releaseStick();
  cancelGoal();
  velocity = 0;
}
function camera(first, announce = true) {
  p.first = first;
  icon('camera', first ? 'views' : 'eye');
  $('camera').setAttribute('aria-label', first ? 'Tampilkan karakter' : 'Lihat dari mata karakter');
  $('camera').setAttribute('aria-pressed', first);
  p.pitch = first ? 0.018 : 0.127;
  if (announce) toast(first ? 'Sudut pandang orang pertama' : 'Kamera mengikuti karakter');
}
function relocate(place) {
  stop();
  p.x = place.x;
  p.z = place.z;
  p.zoom = 1;
  p.yaw = p.facing = place === landmarks[0] ? 0.237 : radians(place.h);
  camera(false, false);
  hud();
  toast(place === landmarks[0] ? 'Kembali ke pertigaan' : place.name);
}
function controlRun(value) {
  running = value;
  $('run').setAttribute('aria-pressed', value);
  toast(value ? 'Mode lari aktif' : 'Mode jalan aktif', 1150);
}
$('camera').onclick = () => camera(!p.first);
$('run').onclick = () => controlRun(!running);
$('reset').onclick = () => relocate(landmarks[0]);
$('sound').onclick = async () => {
  try {
    const on = await toggleAudio();
    icon('sound', on ? 'sound' : 'mute');
    $('sound').setAttribute('aria-pressed', on);
    $('sound').setAttribute('aria-label', (on ? 'Matikan' : 'Aktifkan') + ' suara alam');
    toast(on ? 'Suara alam aktif' : 'Suara alam mati', 1200);
  } catch {
    toast('Audio belum tersedia di browser ini');
  }
};
if (!document.fullscreenEnabled) $('full').hidden = true;
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast('Layar penuh tidak tersedia');
  }
};
document.addEventListener('fullscreenchange', () => {
  icon('full', document.fullscreenElement ? 'small' : 'full');
  $('full').setAttribute('aria-label', document.fullscreenElement ? 'Keluar dari layar penuh' : 'Layar penuh');
});
function dialogOpen() {
  return $('guide').open || $('picker').open;
}
function showDialog(id) {
  stop();
  if (id === 'picker') drawMap($('big'), p, true);
  $(id).showModal();
}
$('map').onclick = () => showDialog('picker');
$('help').onclick = () => showDialog('guide');
document.querySelectorAll('.close').forEach((btn) => (btn.onclick = () => btn.closest('dialog').close()));
document.querySelectorAll('dialog').forEach((el) =>
  el.addEventListener('click', (e) => {
    if (e.target !== el) return;
    const r = el.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) el.close();
  }),
);
for (const [i, item] of landmarks.entries()) {
  const b = document.createElement('button'),
    n = document.createElement('span');
  n.textContent = i + 1;
  b.append(n, item.name);
  b.onclick = () => {
    $('picker').close();
    relocate(item);
  };
  $('places').append(b);
}
views.forEach((v) => $('stop').add(new Option(v.name, v.i)));
$('stop').onchange = () => showStreet(+$('stop').value);
function street(on) {
  if (!on && !world) {
    location.reload();
    return;
  }
  mode = on ? 'street' : 'walk';
  body.dataset.mode = mode;
  stop();
  hush(on);
  $('stop').disabled = false;
  $('couple').querySelector('span').textContent = 'Ikuti karakter';
  $('explore').setAttribute('aria-pressed', !on);
  $('real').setAttribute('aria-pressed', on);
  document.querySelector('.viewer').hidden = !on;
  if (on) showStreet(nearest(p.x, p.z, views).i);
  else {
    $('pano').removeAttribute('src');
    world.resize();
    last = performance.now();
    schedule();
  }
}
$('couple').onclick = () => {
  if (mode === 'dual') {
    street(true);
    return;
  }
  mode = 'dual';
  body.dataset.mode = mode;
  stop();
  hush(false);
  $('stop').disabled = true;
  $('couple').querySelector('span').textContent = 'Foto saja';
  const closest = nearest(p.x, p.z, views);
  if (closest.i !== Number($('stop').value)) showStreet(closest.i);
  last = performance.now();
  world.resize();
  schedule();
  canvas.focus({ preventScroll: true });
};
$('real').onclick = () => {
  if (mode !== 'street') street(true);
};
$('explore').onclick = () => {
  if (mode !== 'walk') street(false);
};
$('back').onclick = () => street(false);

const stick = $('stick');
function handleStick(e) {
  if (joy.id !== e.pointerId) return;
  const r = stick.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2;
  const len = Math.max(r.width * 0.326, dist(x, y));
  joy.x = x / len;
  joy.y = y / len;
  $('thumb').style.transform = 'translate(' + joy.x * 40 + 'px,' + joy.y * 40 + 'px)';
}
stick.onpointerdown = (e) => {
  if (joy.id !== null || mode === 'street') return;
  e.preventDefault();
  canvas.focus({ preventScroll: true });
  cancelGoal();
  joy.id = e.pointerId;
  stick.setPointerCapture(e.pointerId);
  handleStick(e);
};
stick.onpointermove = handleStick;
stick.onpointercancel =
  stick.onpointerup =
  stick.onlostpointercapture =
    (e) => {
      if (joy.id === e.pointerId) releaseStick();
    };
function pinchDistance() {
  const [a, b] = [...fingers.values()];
  return dist(a.x - b.x, a.y - b.y);
}
function aim(y, pitch) {
  p.yaw += y;
  p.pitch = clamp(p.pitch + pitch, p.first ? -1.14 : -0.26, p.first ? 1.18 : 0.99);
}
canvas.onpointerdown = (e) => {
  if (!ready || mode === 'street') return;
  canvas.focus({ preventScroll: true });
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, start: performance.now(), movement: 0 });
  if (fingers.size === 2) {
    dragPinch = pinchDistance();
    fingers.forEach((v) => (v.movement = 100));
  }
};
canvas.onpointermove = (e) => {
  const touch = fingers.get(e.pointerId);
  if (!touch) return;
  const dx = e.clientX - touch.x,
    dy = e.clientY - touch.y;
  touch.x = e.clientX;
  touch.y = e.clientY;
  touch.movement += dist(dx, dy);
  if (fingers.size === 2) {
    const sep = pinchDistance();
    p.zoom = clamp(p.zoom + (dragPinch - sep) * 0.004, 0.54, 1.9);
    dragPinch = sep;
    return;
  }
  if (fingers.size === 1) aim(-dx * (e.pointerType === 'touch' ? 0.006 : 0.0041), -dy * 0.0039);
};
canvas.onpointercancel = canvas.onlostpointercapture = (e) => fingers.delete(e.pointerId);
canvas.onpointerup = (e) => {
  const f = fingers.get(e.pointerId);
  fingers.delete(e.pointerId);
  if (!f || f.movement > 8 || performance.now() - f.start > 465 || e.button !== 0 || joy.id !== null) return;
  const pick = world.pick(e.clientX, e.clientY);
  if (!pick) {
    cancelGoal();
    return;
  }
  const [x, z] = constrain(pick.x, pick.z);
  goal = { x, z };
  world.mark(goal);
};
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    p.zoom = clamp(p.zoom + e.deltaY * 0.0012, 0.54, 1.9);
  },
  { passive: false },
);
canvas.oncontextmenu = (e) => e.preventDefault();
window.addEventListener('blur', stop);
document.addEventListener('visibilitychange', () => {
  stop();
  hush(document.hidden || mode === 'street');
  last = performance.now();
  if (!document.hidden) schedule();
});
const directions = [
  'KeyW',
  'KeyS',
  'KeyA',
  'KeyD',
  'KeyQ',
  'KeyE',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
];
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || !ready || dialogOpen()) return;
  if (e.code === 'Escape' && mode !== 'walk') {
    street(false);
    return;
  }
  if (mode === 'street') return;
  if (directions.includes(e.code)) {
    e.preventDefault();
    keys.add(e.code);
    cancelGoal();
    return;
  }
  if (e.repeat) return;
  const control = { KeyR: 'reset', KeyF: 'full', KeyC: 'camera', KeyM: 'sound', KeyH: 'help', KeyP: 'map' };
  if (e.code in control) $(control[e.code]).click();
  if (e.code === 'Escape') stop();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
const down = (...c) => +c.some((k) => keys.has(k));
let last = performance.now(),
  prevYaw = -10,
  prevX = -1000,
  prevZ = -1000;
function step(dt) {
  p.yaw += dt * (down('KeyE') - down('KeyQ')) * 2.25;
  const fb = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') - joy.y,
    lr = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + joy.x;
  let amount = clamp((dist(lr, fb) - 0.08) / 0.92, 0, 1),
    heading = p.yaw + Math.atan2(lr, fb),
    remain = 100;
  if (goal) {
    const dx = goal.x - p.x,
      dz = goal.z - p.z;
    remain = dist(dx, dz);
    heading = orient(dx, dz);
    amount = remain < 0.15 ? 0 : 1;
    if (!amount) cancelGoal();
  }
  const target = amount * (running || down('ShiftLeft', 'ShiftRight') ? 4.5 : 1.96);
  velocity = lerp(velocity, target, 1 - Math.exp(-dt * (amount ? 16 : 27)));
  if (!amount) heading = p.facing;
  if (velocity < 0.025) {
    velocity = 0;
    return 0;
  }
  let d = Math.min(velocity * dt, remain);
  if (!amount && remain < 0.15) d = 0;
  const dx = Math.sin(heading) * d,
    dz = -Math.cos(heading) * d;
  const [x, z] = legal(p.x, p.z, dx, dz);
  const moved = dist(x - p.x, z - p.z);
  if (dist(x, z) >= 99.98 && total > boundaryTime) {
    toast('Batas 100 m tercapai. Putar arah untuk kembali.', 2400);
    boundaryTime = total + 4;
  }
  if (goal && d > 0.0001 && moved < d * 0.22) {
    cancelGoal();
    toast('Jalur terhalang. Pilih titik lain.');
  }
  p.x = x;
  p.z = z;
  const diff = heading - p.facing;
  p.facing += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 15));
  return moved;
}
function hud() {
  if (dist(p.x - prevX, p.z - prevZ) < 0.01 && Math.abs(p.yaw - prevYaw) < 0.004) return;
  $('meters').textContent = Math.min(100, Math.round(dist(p.x, p.z))) + ' m';
  $('roadName').textContent = currentRoad(p.x, p.z);
  drawMap($('mini'), p);
  if (mode === 'dual') {
    const close = nearest(p.x, p.z, views),
      old = views[+$('stop').value];
    if (close.i !== old.i && dist(p.x - old.x, p.z - old.z) - dist(p.x - close.x, p.z - close.z) > 3)
      showStreet(close.i);
  }
  prevYaw = p.yaw;
  prevX = p.x;
  prevZ = p.z;
}
function schedule() {
  if (!raf && ready && mode !== 'street' && !document.hidden) raf = requestAnimationFrame(tick);
}
function tick(now) {
  raf = 0;
  if (mode === 'street' || document.hidden || !ready) return;
  const dt = clamp((now - last) / 1000, 0.0001, 0.15);
  last = now;
  total += dt;
  if (!dialogOpen()) {
    const n = Math.ceil(dt / 0.018);
    let travel = 0;
    for (let i = 0; i < n; i++) travel += step(dt / n);
    hud();
    soundStep(travel);
    world.render(p, dt, total, travel / dt);
  }
  schedule();
}
function fallback(error) {
  console.error('3D tidak tersedia', error);
  ready = false;
  world = null;
  $('couple').hidden = true;
  $('back').textContent = 'Coba lagi';
  $('explore').title = 'Coba lagi';
  $('svLabel').textContent = '3D gagal dimuat. Coba lagi atau lihat panorama.';
  street(true);
  document.querySelector('.loader').hidden = true;
}
async function start() {
  try {
    hud();
    const { createWorld } = await import('./world.js?v=3');
    world = await createWorld(canvas, loaded);
    await loaded(0.94);
    world.render(p, 0.01, 0);
    await loaded(1);
    last = performance.now();
    ready = true;
    document.querySelector('.loader').classList.add('done');
    schedule();
  } catch (e) {
    fallback(e);
  }
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fallback('Konteks WebGL terputus');
});
start();
