// Small software renderer for browsers without WebGL 2. The same indexed
// geometry, camera, textures and rig are drawn using a depth buffer in Canvas.
import * as T from './assets/three.js';

const frame = new T.Matrix4(),
  mv = new T.Matrix4();
const temp = new T.Vector3(),
  NEAR = 0.072;
const rgb = new Float32Array(4096);
for (let i = 0; i < 4096; i++) rgb[i] = 1.055 * Math.pow(i / 1024, 1 / 2.4) - 0.055;
const gamma = (x) => (x < 0.00313 ? 12.92 * x : rgb[Math.min(4095, (x * 1024) | 0)]);
const imageData = new WeakMap(),
  blocks = new WeakMap();
let generation = 0;
function pixels(map) {
  if (!map?.image?.width) return null;
  const img = map.image;
  if (!imageData.has(img)) {
    const canvas = document.createElement('canvas');
    const w = (canvas.width = img.width),
      h = (canvas.height = img.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    imageData.set(img, { w, h, p: ctx.getImageData(0, 0, w, h).data });
    generation++;
  }
  return imageData.get(img);
}
function block(mesh) {
  const g = mesh.geometry,
    m = mesh.material,
    attr = g.attributes;
  if (!blocks.has(g)) {
    if (!g.boundingSphere) g.computeBoundingSphere();
    const pos = attr.position.array,
      uv = attr.uv?.array;
    const idx = g.index?.array || Uint32Array.from({ length: pos.length / 3 }, (_, i) => i);
    blocks.set(g, {
      pos,
      uv,
      idx,
      c: attr.color?.array,
      normal: attr.normal.array,
      buf: new Float32Array(pos.length),
      sphere: g.boundingSphere,
    });
  }
  const b = blocks.get(g);
  b.tex = pixels(m.map);
  return b;
}

export function software(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let w,
    h,
    rendered,
    buf,
    Z,
    cached,
    cachedZ,
    fl,
    dirty = true,
    scale = 1,
    prev = '',
    r,
    g,
    b,
    alpha,
    tex,
    cut,
    shadeFog,
    shadowed,
    worldMat;
  const staticParts = [],
    moving = [];
  const sunSize = 2048,
    sun = new Float32Array(sunSize * sunSize);
  const at = (x, y, z) => [1024 + 8 * (x - 0.8444 * y), 1024 + 8 * (z - 0.4 * y), y];
  function bake(m) {
    if (!m.castShadow) return;
    const blockData = block(m),
      { pos, idx } = blockData;
    const v = new Float32Array(pos.length);
    for (let i = 0; i < pos.length; i += 3) {
      const p = at(pos[i], pos[i + 1], pos[i + 2]);
      v[i] = p[0];
      v[i + 1] = p[1];
      v[i + 2] = p[2];
    }
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 3,
        d = idx[i + 1] * 3,
        e = idx[i + 2] * 3;
      const x = v[a],
        y = v[a + 1],
        ux = v[d] - x,
        uy = v[d + 1] - y,
        vx = v[e] - x,
        vy = v[e + 1] - y;
      const det = ux * vy - uy * vx;
      if (Math.abs(det) < 0.1) continue;
      const y0 = Math.max(0, Math.ceil(Math.min(y, y + uy, y + vy))),
        y1 = Math.min(sunSize - 1, Math.max(y, y + uy, y + vy));
      const x0 = Math.max(0, Math.ceil(Math.min(x, x + ux, x + vx))),
        x1 = Math.min(sunSize - 1, Math.max(x, x + ux, x + vx));
      for (let j = y0; j <= y1; j++)
        for (let k = x0; k <= x1; k++) {
          const u = ((k - x) * vy - (j - y) * vx) / det,
            l = ((j - y) * ux - (k - x) * uy) / det;
          if (u < 0 || l < 0 || u + l > 1) continue;
          if (blockData.tex && m.material.alphaTest) {
            const uv = blockData.uv,
              tx = blockData.tex;
            const tu = uv[(a / 3) * 2] * (1 - u - l) + uv[(d / 3) * 2] * u + uv[(e / 3) * 2] * l,
              tv = uv[(a / 3) * 2 + 1] * (1 - u - l) + uv[(d / 3) * 2 + 1] * u + uv[(e / 3) * 2 + 1] * l;
            if (tx.p[4 * (((tx.w * tu) | 0) + ((tx.h * (1 - tv)) | 0) * tx.w) + 3] < 125) continue;
          }
          const n = j * sunSize + k;
          sun[n] = Math.max(sun[n], v[a + 2] * (1 - u - l) + v[d + 2] * u + v[e + 2] * l);
        }
    }
  }
  // Project, depth-test and interpolate UVs using reciprocal camera space Z.
  function triangle(ax, ay, az, au, av, bx, by, bz, bu, bv, cx, cy, cz, cu, cv) {
    const qa = 1 / az,
      qb = 1 / bz,
      qc = 1 / cz;
    ax = w * 0.5 + ax * fl * qa;
    ay = h * 0.5 - ay * fl * qa;
    bx = w * 0.5 + bx * fl * qb;
    by = h * 0.5 - by * fl * qb;
    cx = w * 0.5 + cx * fl * qc;
    cy = h * 0.5 - cy * fl * qc;
    const minX = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
      maxX = Math.min(w - 1, Math.max(ax, bx, cx));
    const minY = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
      maxY = Math.min(h - 1, Math.max(ay, by, cy));
    if (minX > maxX || minY > maxY) return;
    const e1x = bx - ax,
      e1y = by - ay,
      e2x = cx - ax,
      e2y = cy - ay;
    const det = e1x * e2y - e1y * e2x;
    if (Math.abs(det) < 0.18) return;
    const du = e2y / det,
      dv = -e1y / det,
      dx = minX - ax;
    au *= qa;
    av *= qa;
    bu = bu * qb - au;
    bv = bv * qb - av;
    cu = cu * qc - au;
    cv = cv * qc - av;
    const rt = tex ? r : r * 255,
      gt = tex ? g : g * 255,
      bt = tex ? b : b * 255;
    const tx = tex?.p,
      tw = tex?.w,
      th = tex?.h,
      world = worldMat;
    for (let y = minY; y <= maxY; y++) {
      const dy = y - ay;
      let u = du * dx - (e2x * dy) / det,
        v = dv * dx + (e1x * dy) / det;
      let o = y * w + minX;
      for (let x = minX; x <= maxX; x++, o++, u += du, v += dv) {
        if (u < -0.000003 || v < -0.000003 || u + v > 1.000003) continue;
        const q = qa + u * (qb - qa) + v * (qc - qa);
        if (q <= Z[o]) continue;
        const depth = 1 / q;
        let R = rt,
          G = gt,
          B = bt,
          A = alpha;
        if (tx) {
          const U = (au + u * bu + v * cu) * depth,
            V = (av + u * bv + v * cv) * depth;
          const k =
            (((tw * (U - Math.floor(U))) | 0) + tw * ((th * (1 - (V - Math.floor(V)) - 0.00000001)) | 0)) * 4;
          if (tx[k + 3] < cut) continue;
          R *= tx[k];
          G *= tx[k + 1];
          B *= tx[k + 2];
          if (cut === 0) A *= tx[k + 3] / 255;
        }
        if (shadowed && depth < 60) {
          const vx = ((x - w * 0.5) * depth) / fl,
            vy = ((h * 0.5 - y) * depth) / fl;
          const X = world[0] * vx + world[4] * vy - world[8] * depth + world[12];
          const Y = world[1] * vx + world[5] * vy - world[9] * depth + world[13];
          const Z0 = world[2] * vx + world[6] * vy - world[10] * depth + world[14];
          const k =
            ((1024 + 8 * (X - 0.8444 * Y) + 0.5) | 0) + sunSize * ((1024 + 8 * (Z0 - 0.4 * Y) + 0.5) | 0);
          if (sun[k] > Y + 0.27) {
            R *= 0.704;
            G *= 0.738;
            B *= 0.81;
          }
        }
        if (shadeFog && depth > 22) {
          let t = Math.min(1, (depth - 22) / 91);
          t = t * t * (3 - 2 * t);
          R += (203 - R) * t;
          G += (223 - G) * t;
          B += (220 - B) * t;
        }
        const k = o * 4;
        if (A < 1) {
          buf[k] += (R - buf[k]) * A;
          buf[k + 1] += (G - buf[k + 1]) * A;
          buf[k + 2] += (B - buf[k + 2]) * A;
        } else {
          buf[k] = R;
          buf[k + 1] = G;
          buf[k + 2] = B;
          Z[o] = q;
        }
      }
    }
  }
  function clipped(a, d, e) {
    const input = [a, d, e],
      out = [];
    let last = e;
    for (const point of input) {
      if (last[2] < NEAR !== point[2] < NEAR) {
        const t = (NEAR - last[2]) / (point[2] - last[2]);
        out.push(last.map((v, i) => v + (point[i] - v) * t));
      }
      if (point[2] >= NEAR) out.push(point);
      last = point;
    }
    if (out.length >= 3) triangle(...out[0], ...out[1], ...out[2]);
    if (out.length === 4) triangle(...out[0], ...out[2], ...out[3]);
  }
  function paint(mesh) {
    const data = block(mesh),
      m = mesh.material;
    const { pos, idx, uv, normal, buf: vs, sphere } = data;
    const M = mv.multiplyMatrices(frame, mesh.matrixWorld).elements;
    temp.copy(sphere.center).applyMatrix4(mv);
    const rad = sphere.radius * mesh.matrixWorld.getMaxScaleOnAxis();
    if (
      temp.z > rad ||
      (m.fog && temp.z < -116 - rad) ||
      Math.abs(temp.x) > (Math.max(0, -temp.z) * w) / (2 * fl) + rad * 2 ||
      Math.abs(temp.y) > (Math.max(0, -temp.z) * h) / (2 * fl) + rad * 2
    )
      return;
    tex = data.tex;
    cut = m.alphaTest * 255;
    alpha = m.opacity;
    shadeFog = m.fog;
    shadowed = !!data.c && m.receiveShadow && !m.isMeshBasicMaterial;
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i],
        y = pos[i + 1],
        z = pos[i + 2];
      vs[i] = M[0] * x + M[4] * y + M[8] * z + M[12];
      vs[i + 1] = M[1] * x + M[5] * y + M[9] * z + M[13];
      vs[i + 2] = -(M[2] * x + M[6] * y + M[10] * z + M[14]);
    }
    const c = data.c,
      mat = m.color,
      elem = mesh.matrixWorld.elements;
    for (let k = 0; k < idx.length; k += 3) {
      const a = 3 * idx[k],
        d = 3 * idx[k + 1],
        e = 3 * idx[k + 2];
      const az = vs[a + 2],
        dz = vs[d + 2],
        ez = vs[e + 2];
      if (az < NEAR && dz < NEAR && ez < NEAR) continue;
      if (m.fog && az > 116 && dz > 116 && ez > 116) continue;
      const ax = vs[a],
        ay = vs[a + 1],
        dx = vs[d],
        dy = vs[d + 1],
        ex = vs[e],
        ey = vs[e + 1];
      const maxZ = Math.max(az, dz, ez),
        rx = (maxZ * w * 0.5) / fl,
        ry = (maxZ * h * 0.5) / fl;
      if (
        Math.min(ax, dx, ex) > rx ||
        Math.max(ax, dx, ex) < -rx ||
        Math.min(ay, dy, ey) > ry ||
        Math.max(ay, dy, ey) < -ry
      )
        continue;
      let light = 1;
      if (!m.isMeshBasicMaterial) {
        const nx = normal[a],
          ny = normal[a + 1],
          nz = normal[a + 2];
        const X = nx * elem[0] + ny * elem[4] + nz * elem[8],
          Y = nx * elem[1] + ny * elem[5] + nz * elem[9],
          V = nx * elem[2] + ny * elem[6] + nz * elem[10];
        const len = Math.sqrt(X * X + Y * Y + V * V) || 1;
        const dir = (0.618 * X + 0.731 * Y + 0.292 * V) / len;
        light = 0.385 + 0.79 * Math.max(0, dir);
      }
      r = gamma(light * (c ? (c[a] + c[d] + c[e]) / 3 : mat.r));
      g = gamma(light * (c ? (c[a + 1] + c[d + 1] + c[e + 1]) / 3 : mat.g));
      b = gamma(light * (c ? (c[a + 2] + c[d + 2] + c[e + 2]) / 3 : mat.b));
      const A = idx[k] * 2,
        D = idx[k + 1] * 2,
        E = idx[k + 2] * 2;
      if (az < NEAR || dz < NEAR || ez < NEAR)
        clipped([ax, ay, az, uv[A], uv[A + 1]], [dx, dy, dz, uv[D], uv[D + 1]], [ex, ey, ez, uv[E], uv[E + 1]]);
      else triangle(ax, ay, az, uv[A], uv[A + 1], dx, dy, dz, uv[D], uv[D + 1], ex, ey, ez, uv[E], uv[E + 1]);
    }
  }
  function resize(x, y) {
    const sc = Math.min(1.3, Math.sqrt(815000 / (x * y)), scale);
    w = canvas.width = Math.round(x * sc);
    h = canvas.height = Math.round(y * sc);
    dirty = true;
    rendered = ctx.createImageData(w, h);
    buf = rendered.data;
    Z = new Float32Array(w * h);
    cached = new Uint8ClampedArray(w * h * 4);
    cachedZ = new Float32Array(w * h);
  }
  function render(scene, camera) {
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    frame.copy(camera.matrixWorldInverse);
    worldMat = camera.matrixWorld.elements;
    fl = (h * camera.projectionMatrix.elements[5]) / 2;
    if (!staticParts.length) {
      sun.fill(-999);
      scene.traverse((obj) => {
        if (!obj.isMesh || obj.parent !== scene) return;
        if (obj.geometry.attributes.color || obj.material.side === T.BackSide) {
          staticParts.push(obj);
          bake(obj);
          obj.userData.fixed = true;
        }
      });
      staticParts.sort(
        (a, b) =>
          (a.material.transparent ? 2 : a.material.fog ? 0 : 1) -
          (b.material.transparent ? 2 : b.material.fog ? 0 : 1),
      );
    }
    for (const obj of staticParts) pixels(obj.material.map);
    const current = frame.elements.join(',') + '|' + fl + '|' + generation;
    if (dirty || current !== prev) {
      buf.fill(255);
      Z.fill(0);
      staticParts.forEach(paint);
      cached.set(buf);
      cachedZ.set(Z);
      prev = current;
      dirty = false;
    } else {
      buf.set(cached);
      Z.set(cachedZ);
    }
    scene.traverseVisible((obj) => {
      if (obj.isMesh && !obj.userData.fixed) paint(obj);
    });
    ctx.putImageData(rendered, 0, 0);
  }
  return {
    shadowMap: {},
    render,
    setPixelRatio(n) {
      scale = n;
    },
    setSize: resize,
  };
}
