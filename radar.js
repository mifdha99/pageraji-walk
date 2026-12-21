import { roads, homes, landmarks, radius, dist } from './geo.js';
const ink = '#152c30';
const bg = document.createElement('canvas');
bg.width = bg.height = 960;
function dot(c, x, y, r, fill, stroke, line = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = line;
    c.stroke();
  }
}
function position(c, n) {
  c.setTransform(n / 232, 0, 0, n / 232, n / 2, n / 2);
}
function paint() {
  const c = bg.getContext('2d');
  position(c, bg.width);
  c.fillStyle = '#c2d9aa';
  c.fillRect(-120, -120, 240, 240);
  let seed = 27499;
  const r = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  c.save();
  c.rotate(0.124);
  for (let i = -4; i < 5; i++)
    for (let j = -6; j < 6; j++) {
      c.fillStyle = ['#accd95', '#c2d9aa', '#c8d8a3', '#a7cb94', '#b2cc94'][Math.floor(r() * 5)];
      c.fillRect(i * 38, j * 27, 37.5, 26.6);
    }
  c.restore();
  for (let i = 0; i < 135; i++) {
    const x = r() * 232 - 116,
      z = r() * 232 - 116;
    if (x > 49) continue;
    dot(c, x, z, r() * 7 + 1, '#478b623d');
  }
  for (const h of homes) {
    c.save();
    c.translate(h.x, h.z);
    c.rotate(-h.yaw);
    c.fillStyle = '#e4e0ca';
    c.fillRect(-h.w / 2 - 2, -h.d / 2 - 2, h.w + 4, h.d + 4);
    c.fillStyle = '#c3b9a8';
    c.fillRect(-h.w / 2, -h.d / 2, h.w, h.d);
    c.restore();
  }
  c.lineJoin = c.lineCap = 'round';
  for (const [paint, width] of [
    ['#c0bfa9', 3.8],
    ['#fffdef', 1.56],
  ]) {
    c.strokeStyle = paint;
    for (const { path, width: w } of roads) {
      c.lineWidth = w + width;
      c.beginPath();
      path.forEach(([x, z], i) => (i ? c.lineTo(x, z) : c.moveTo(x, z)));
      c.stroke();
    }
  }
  c.fillStyle = '#173a3633';
  c.beginPath();
  c.rect(-118, -118, 236, 236);
  c.arc(0, 0, radius, 0, Math.PI * 2, true);
  c.fill('evenodd');
  c.setLineDash([4, 4]);
  dot(c, 0, 0, 100, null, '#38594099', 1.54);
  c.setLineDash([]);
}
paint();
export function drawMap(canvas, p, big = false) {
  const n = canvas.width,
    c = canvas.getContext('2d');
  c.resetTransform();
  c.drawImage(bg, 0, 0, n, n);
  position(c, n);
  const r = big ? 5 : 10;
  if (dist(p.x, p.z) > r) dot(c, 0, 0, big ? 2.2 : 4.5, '#fa6e31', '#fffef5', 1.55);
  if (big) {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 8px sans-serif';
    for (const [idx, item] of landmarks.entries()) {
      const x = item.x + (idx === 1 ? -11 : 13),
        z = item.z;
      dot(c, x, z, 7.8, ink, '#fff', 1.2);
      c.fillStyle = '#fff';
      c.fillText(idx + 1, x, z + 0.52);
    }
    c.fillStyle = ink;
    c.fillText('U', 0, -108);
    c.font = 'bold 7px sans-serif';
    c.fillText('100 m', 0, 108);
  }
  c.save();
  c.translate(p.x, p.z);
  c.rotate(p.yaw);
  const grad = c.createLinearGradient(0, 0, 0, -4 * r);
  grad.addColorStop(0, '#1569dbaf');
  grad.addColorStop(1, '#0c6aff00');
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(2 * r, -3.6 * r);
  c.lineTo(-2 * r, -3.6 * r);
  c.fill();
  c.shadowColor = '#102a5666';
  c.shadowBlur = 8;
  c.lineWidth = big ? 1.6 : 2.7;
  c.lineJoin = 'round';
  c.fillStyle = '#176ff0';
  c.strokeStyle = 'white';
  c.beginPath();
  c.moveTo(0, -r * 1.4);
  c.lineTo(0.95 * r, r);
  c.lineTo(0, r * 0.56);
  c.lineTo(-r * 0.95, r);
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
}
