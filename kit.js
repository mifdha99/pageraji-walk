import * as T from './assets/three.js';
import { height, solid } from './geo.js';
let seed = 71979;
export function rnd(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return a + ((b - a) * seed) / 4294967296;
}
export const sample = (a) => a[Math.floor(rnd(0, a.length))];
export const pi = Math.PI,
  tau = pi * 2,
  sin = Math.sin,
  cos = Math.cos;
export function canvasMap(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  paint(c, w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
const loader = new T.TextureLoader();
export function imageMap(name) {
  const m = loader.load(new URL('./assets/' + name + '.webp', import.meta.url).href);
  m.colorSpace = T.SRGBColorSpace;
  m.anisotropy = 4;
  m.wrapS = m.wrapT = T.RepeatWrapping;
  return m;
}
const mats = {};
export function material(key, options = {}, basic = false) {
  const P = basic ? T.MeshBasicMaterial : T.MeshLambertMaterial;
  return (mats[key] = new P({ side: T.DoubleSide, vertexColors: true, ...options }));
}
material('solid');
material('leaf');
material('grass', { map: imageMap('grass_ground') });
material('asphalt', { map: imageMap('aerial_asphalt_01') });
material('gravel', { map: imageMap('brown_mud_dry') });
material('roof', { map: imageMap('roof_tiles') });
material('palm', { map: imageMap('palm_tree_bark') });
material(
  'shadow',
  {
    map: canvasMap(128, 128, (c, w, h) => {
      const g = c.createRadialGradient(64, 64, 3, 64, 64, 64);
      g.addColorStop(0, '#1b1720b0');
      g.addColorStop(0.55, '#1b17204a');
      g.addColorStop(1, '#1b172000');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }),
    transparent: true,
    depthWrite: false,
  },
  true,
);
const colors = new Map();
export function shade(color, k = 1) {
  if (typeof color !== 'string') return k === 1 ? color : color.map((v) => v * k);
  if (!colors.has(color)) colors.set(color, new T.Color(color).toArray());
  const a = colors.get(color);
  return k === 1 ? a : [a[0] * k, a[1] * k, a[2] * k];
}
const boxGeo = new T.BoxGeometry(),
  icoGeo = new T.IcosahedronGeometry(1, 0);
export const meshes = [];
// Bake the static scenery once, per material and neighbourhood. Grouping by
// neighbourhood allows frustum culling even on mobile WebGL implementations.
const batches = new Map();
export function flush(scene) {
  for (const [key, b] of batches) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(b.v, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(b.col, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2));
    g.setIndex(b.i);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const m = new T.Mesh(g, mats[b.name]);
    m.castShadow = !['asphalt', 'gravel', 'shadow', 'grass', 'far', 'meadow'].includes(b.name);
    m.receiveShadow = true;
    scene.add(m);
    meshes.push([m, b.name]);
    batches.delete(key);
  }
}
function batch(name, x, z) {
  const sz = ['solid', 'leaf', 'foliage', 'meadow', 'fronds'].includes(name) ? 38 : 180;
  const key = name + Math.floor(x / sz + 0.5) + '_' + Math.floor(z / sz + 0.5);
  if (!batches.has(key)) batches.set(key, { name, v: [], col: [], uv: [], i: [] });
  return batches.get(key);
}
export class Plot {
  constructor(x = 0, z = 0, yaw = 0) {
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.c = cos(yaw);
    this.s = sin(yaw);
  }
  xz(x, z) {
    return [this.x + x * this.c + z * this.s, this.z + z * this.c - x * this.s];
  }
  at(x, z, yaw = 0) {
    return new Plot(...this.xz(x, z), this.yaw + yaw);
  }
  block(x, z, w, d, top = 4) {
    solid(...this.xz(x, z), w, d, this.yaw, top);
  }
  vertex(b, x, y, z, col, u, v) {
    const X = this.x + x * this.c + z * this.s,
      Z = this.z + z * this.c - x * this.s;
    b.v.push(X, y + height(X, Z), Z);
    b.col.push(col[0], col[1], col[2]);
    b.uv.push(u, v);
  }
  face(a, b, c, d, color, tex = 'solid', tiling = [1, 1], uvs) {
    const ba = batch(tex, ...this.xz(a[0], a[2])),
      i = ba.v.length / 3,
      [u, v] = tiling || [1, 1];
    const uv = uvs || [
        [0, 0],
        [u, 0],
        [u, v],
        [0, v],
      ],
      gradient = Array.isArray(color) && typeof color[0] !== 'number';
    const ps = d ? [a, b, c, d] : [a, b, c];
    for (let j = 0; j < ps.length; j++) {
      const p = ps[j];
      this.vertex(ba, p[0], p[1], p[2], shade(gradient ? color[j] : color), uv[j][0], uv[j][1]);
    }
    ba.i.push(i, i + 1, i + 2);
    if (d) ba.i.push(i, i + 2, i + 3);
  }
  plane(x, y, z, w, h, color, key = 'solid', tiles) {
    this.face(
      [x - w / 2, y - h / 2, z],
      [x + w / 2, y - h / 2, z],
      [x + w / 2, y + h / 2, z],
      [x - w / 2, y + h / 2, z],
      color,
      key,
      tiles,
    );
  }
  ground(x, z, w, d, color, key = 'solid', y = 0.012, tile = 1) {
    this.face(
      [x - w / 2, y, z + d / 2],
      [x + w / 2, y, z + d / 2],
      [x + w / 2, y, z - d / 2],
      [x - w / 2, y, z - d / 2],
      color,
      key,
      [w / tile, d / tile],
    );
  }
  ao(x, z, w, d, y = 0.038) {
    this.ground(x, z, w, d, '#ffffff', 'shadow', y, 1);
    const b = batch('shadow', ...this.xz(x - w / 2, z + d / 2));
    b.uv.splice(-8, 8, 0, 0, 1, 0, 1, 1, 0, 1);
  }
  box(x, y, z, w, h, d, color, key = 'solid', tile = 1) {
    const b = batch(key, ...this.xz(x, z)),
      i = b.v.length / 3,
      g = boxGeo.attributes;
    const base = shade(color),
      low = shade(base, y <= h * 0.52 ? 0.72 : 0.94);
    for (let k = 0; k < 24; k++) {
      const u = g.position.getX(k),
        v = g.position.getY(k),
        q = g.position.getZ(k);
      this.vertex(
        b,
        x + u * w,
        y + v * h,
        z + q * d,
        v < 0 ? low : base,
        (g.uv.getX(k) * (k < 8 ? d : w)) / tile,
        (g.uv.getY(k) * (k >= 8 && k < 16 ? d : h)) / tile,
      );
    }
    for (const k of boxGeo.index.array) b.i.push(i + k);
  }
  bulb(x, y, z, w, h, d, color, key = 'leaf', jitter = 0.08) {
    const b = batch(key, ...this.xz(x, z)),
      g = icoGeo.attributes.position,
      i = b.v.length / 3;
    const c = shade(color),
      j = rnd(-1, 1);
    for (let k = 0; k < g.count; k++) {
      const u = g.getX(k),
        v = g.getY(k),
        q = g.getZ(k),
        f = 1 + jitter * sin(21 * u - 56 * v + 93 * q + 5 * j);
      this.vertex(b, x + u * w * f, y + v * h * f, z + q * d * f, shade(c, 0.87 + 0.28 * v + 0.06 * f), u, v);
      b.i.push(i + k);
    }
  }
  rod(a, b, r, q, color, n = 6, key = 'solid', repeat = 1) {
    const dir = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const A = new T.Vector3(Math.abs(dir.x) < 0.8 ? 1 : 0, Math.abs(dir.x) < 0.8 ? 0 : 1, 0)
      .cross(dir)
      .normalize();
    const B = new T.Vector3().crossVectors(dir, A),
      ba = batch(key, ...this.xz(a[0], a[2])),
      i = ba.v.length / 3;
    const c = shade(color),
      lo = shade(c, 0.86);
    for (let k = 0; k <= n; k++) {
      const u = cos((tau * k) / n),
        v = sin((tau * k) / n),
        x = u * A.x + v * B.x,
        y = u * A.y + v * B.y,
        z = u * A.z + v * B.z;
      this.vertex(ba, a[0] + x * r, a[1] + y * r, a[2] + z * r, lo, k / n, 0);
      this.vertex(ba, b[0] + x * q, b[1] + y * q, b[2] + z * q, c, k / n, repeat);
      let j = i + k * 2;
      if (k < n) ba.i.push(j, j + 2, j + 1, j + 2, j + 3, j + 1);
    }
  }
  post(x, z, r, h, c, n = 7, key = 'solid') {
    this.rod([x, 0, z], [x, h, z], r, r * 0.88, c, n, key, Math.max(h / 3, 1));
  }
}
export const root = new Plot();
export function label(key, lines, bg, color, ratio = 3, extra = null) {
  const map = canvasMap(1024, Math.round(1024 / ratio), (c, w, h) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = color;
    c.lineWidth = 5;
    c.strokeRect(12, 12, w - 24, h - 24);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = color;
    for (const [line, pos, size, fg] of lines) {
      c.fillStyle = fg || color;
      c.font = 'bold ' + Math.round(h * size) + 'px sans-serif';
      c.fillText(line, w / 2, h * pos, w * 0.91);
    }
    if (extra) extra(c, w, h);
  });
  material(key, { map });
  return key;
}
