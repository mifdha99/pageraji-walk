import area from './area.js';

export const radius = 100,
  center = area.center,
  angle = Math.PI / 180;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  dist = Math.hypot;
export const lerp = (a, b, t) => a + (b - a) * t;
export const radians = (d) => d * angle;
export const height = (x, z) => -0.027 * z - 0.009 * x;
export const orient = (x, z) => Math.atan2(x, -z);
export const WORLD_NORTH = 0;
// The dropped pin lies in the junction. Adjust the centreline within the
// junction so the western footway and main asphalt road meet continuously.
const street = area.main.map(([x, z]) => [x - 3.58, z + 3.28]);
const west = [[-160, -31.2], area.west[0], street[2]];
export const roads = [
  { path: street, width: 4.25, name: 'Jl. Gedong Papak' },
  { path: west, width: 2.72, name: 'Gang barat' },
];
export const mainX = (z) => {
  const i =
    z >= street.at(-1)[1]
      ? street.length - 1
      : Math.max(
          1,
          street.findIndex((p) => p[1] > z),
        );
  const a = street[i - 1],
    b = street[i];
  return lerp(a[0], b[0], (z - a[1]) / (b[1] - a[1]));
};
export const westZ = (x) => lerp(west[1][1], west[2][1], (x - west[1][0]) / (west[2][0] - west[1][0]));
export function roadDistance(x, z) {
  const dn = Math.abs(x - mainX(z)),
    dw = dist(Math.max(x - street[2][0], 0), z - westZ(x));
  return Math.min(dn - 2.125, dw - 1.36);
}
export function currentRoad(x, z) {
  return x < -2 && Math.abs(z - westZ(x)) < Math.abs(x - mainX(z)) ? 'Gang barat' : 'Jl. Gedong Papak';
}
export function constrain(x, z) {
  const d = dist(x, z);
  return d > radius ? [(x * radius) / d, (z * radius) / d] : [x, z];
}
// Rectangles face the nearest lane. A low porch is part of each footprint.
export const homes = area.houses.map((points, id) => {
  const n = points.length,
    x = points.reduce((s, p) => s + p[0], 0) / n,
    z = points.reduce((s, p) => s + p[1], 0) / n;
  const onWest = x < 0 && Math.abs(z - westZ(x)) < Math.abs(x - mainX(z));
  const yaw = onWest
    ? z < westZ(x)
      ? -0.19
      : Math.PI - 0.19
    : ((x > mainX(z) ? -1 : 1) * Math.PI) / 2 - 0.128;
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  const span = (arr) => Math.max(...arr) - Math.min(...arr);
  return {
    x,
    z,
    yaw,
    w: span(points.map(([x, z]) => x * c - z * s)) * 0.92,
    d: span(points.map(([x, z]) => z * c + x * s)) * 0.9,
    id,
  };
});
Object.assign(homes[28], { x: -5.9, z: -15.9, yaw: -0.14, w: 14.9, d: 11.6 });
export const shop = homes[28];
export const schools = [8, 11, 12];
export const landmarks = [
  { x: 0, z: 0, name: 'Simpang', h: 24 },
  { x: -38, z: westZ(-38), name: 'Depan TK', h: 280 },
  { x: mainX(-70), z: -70, name: 'Jalan utara', h: 7 },
  { x: mainX(70), z: 70, name: 'Jalan selatan', h: 187 },
];
export function nearest(x, z, locations) {
  return locations.reduce((a, b) => (dist(b.x - x, b.z - z) < dist(a.x - x, a.z - z) ? b : a));
}
const objects = [];
export function solid(x, z, w, d, yaw = 0, top = 4) {
  objects.push({ x, z, w: w / 2, d: d / 2, c: Math.cos(yaw), s: Math.sin(yaw), top, r: dist(w, d) / 2 + 1 });
}
export function obstacle(x, z, pad = 0.3, h = 0.1) {
  for (const o of objects) {
    const dx = x - o.x,
      dz = z - o.z;
    if (Math.abs(dx) > o.r || Math.abs(dz) > o.r || o.top < h) continue;
    if (Math.abs(dx * o.c - dz * o.s) < o.w + pad && Math.abs(dx * o.s + dz * o.c) < o.d + pad) return true;
  }
  return false;
}
export function legal(x, z, dx, dz) {
  let [a, b] = constrain(x + dx, z + dz);
  if (!obstacle(a, b)) return [a, b];
  if (!obstacle(a, z)) return constrain(a, z);
  if (!obstacle(x, b)) return constrain(x, b);
  return [x, z];
}
export function fromMeters(x, z) {
  return [center[0] - z / 110593, center[1] + x / 110398];
}
