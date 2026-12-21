import { homes, landmarks, dist, legal, radius } from '../geo.js';
import { views } from '../street.js';
import assert from 'node:assert/strict';
for (let i = 0; i < 360; i++) {
  const a = (i * Math.PI) / 180;
  let [x, z] = [0, 0];
  for (let j = 0; j < 900; j++) {
    [x, z] = legal(x, z, Math.sin(a) * 0.18, Math.cos(a) * 0.18);
    assert(dist(x, z) <= radius + 1e-6);
  }
  assert(Math.abs(dist(x, z) - 100) < 0.0001);
}
assert.equal(views.length, 7);
assert.equal(new Set(views.map((v) => v.url)).size, 7);
assert(views.every((v) => dist(v.x, v.z) <= radius));
assert(landmarks.every((v) => dist(v.x, v.z) < radius));
assert.equal(homes.length, 31);
console.log('radius 360 directions * 900 steps, 31 buildings, 7 stops, 4 landmarks OK');
