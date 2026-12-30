import {
  Ft as e,
  It as t,
  Jt as n,
  Pt as r,
  Rt as i,
  Tt as a,
  Vt as o,
  Wt as s,
  an as c,
  ct as l,
  dn as u,
  en as d,
  et as f,
  fn as p,
  k as m,
  lt as h,
  mt as g,
  nt as _,
  pt as v,
  sn as y,
  tt as b,
  ut as x,
  vn as S,
  vt as C,
  xt as w,
  yn as T,
  yt as E,
} from "./main-D9LP5rMj.js";
// Break construction into short tasks so the landing page can still paint
// and accept input. A MessageChannel avoids nested timeout delays on Safari.
function buildCheckpoint() {
  let start = performance.now();
  return async () => {
    if (performance.now() - start < 10) return;
    if (globalThis.scheduler?.yield) await globalThis.scheduler.yield();
    else
      await new Promise((resolve) => {
        const { port1, port2 } = new MessageChannel();
        port1.onmessage = () => {
          port1.close();
          port2.close();
          resolve();
        };
        port2.postMessage(0);
      });
    start = performance.now();
  };
}
async function D(e) {
  let t = await fetch(e);
  if (!t.ok) throw Error(`${e} ${t.status}`);
  if (!/\.json$/i.test(e)) return t.arrayBuffer();
  let n = await t.json();
  if (n.encoding !== `base64` || typeof n.data != `string`)
    throw Error(`${e}: not a base64 wrapper`);
  let r = atob(n.data),
    i = new Uint8Array(r.length);
  for (let e = 0; e < r.length; e++) i[e] = r.charCodeAt(e);
  if (n.bytes != null && i.length !== n.bytes)
    throw Error(`${e}: ${i.length} bytes, expected ${n.bytes}`);
  return i.buffer;
}
async function O(e, t = `./data/`) {
  let n = e.terrain,
    r = new Uint16Array(await D(t + n.file)),
    i = n.n,
    a = n.cell,
    o = n.half,
    s = new Float32Array(i * i);
  for (let e = 0; e < s.length; e++) s[e] = n.offset + r[e] * n.scale;
  let c = (e, t) =>
    s[Math.min(i - 1, Math.max(0, t)) * i + Math.min(i - 1, Math.max(0, e))];
  function l(e, t) {
    let n = (e + o) / a - 0.5,
      r = (t + o) / a - 0.5,
      i = Math.floor(n),
      s = Math.floor(r),
      l = n - i,
      u = r - s,
      d = c(i, s),
      f = c(i + 1, s),
      p = c(i, s + 1),
      m = c(i + 1, s + 1);
    return (d * (1 - l) + f * l) * (1 - u) + (p * (1 - l) + m * l) * u;
  }
  let u = new T(),
    d = { n: i, cell: a, half: o, h: s, sample: l, heightAt: l, normalAt: f };
  function f(e, t, n = u) {
    let r = a * 0.6,
      i = d.heightAt;
    return n
      .set(i(e - r, t) - i(e + r, t), 2 * r, i(e, t - r) - i(e, t + r))
      .normalize();
  }
  return d;
}
function k(e, t, n, r, i, a) {
  let o = Math.round((r - t) / a),
    s = Math.round((i - n) / a),
    c = new Float32Array((o + 1) * (s + 1));
  for (let r = 0; r <= s; r++)
    for (let i = 0; i <= o; i++) c[r * (o + 1) + i] = e(t + i * a, n + r * a);
  return {
    at: (e, r) => {
      let i = Math.min(o - 1e-6, Math.max(0, (e - t) / a)),
        l = Math.min(s - 1e-6, Math.max(0, (r - n) / a)),
        u = Math.floor(i),
        d = Math.floor(l),
        f = i - u,
        p = l - d,
        m = d * (o + 1) + u,
        h = c[m],
        g = c[m + 1],
        _ = c[m + o + 1],
        v = c[m + o + 2];
      return f + p <= 1
        ? h + (g - h) * f + (_ - h) * p
        : v + (_ - v) * (1 - f) + (g - v) * (1 - p);
    },
    V: c,
    nx: o,
    nz: s,
    x0: t,
    z0: n,
    step: a,
    inside: (e, a) => e >= t && e <= r && a >= n && a <= i,
  };
}
function A(e, t) {
  let n = new i({ map: e, roughness: 1, metalness: 0 });
  return (
    (n.onBeforeCompile = (e) => {
      ((e.uniforms.uHalf = { value: t }),
        (e.vertexShader = e.vertexShader
          .replace(
            `#include <common>`,
            `#include <common>
varying vec3 vLocal; varying float vSlope;`,
          )
          .replace(
            `#include <begin_vertex>`,
            `#include <begin_vertex>
vLocal = position; vSlope = 1.0 - normal.y;`,
          )),
        (e.fragmentShader = e.fragmentShader
          .replace(
            `#include <common>`,
            `#include <common>
varying vec3 vLocal; varying float vSlope;
float gh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gh(i), gh(i + vec2(1, 0)), f.x), mix(gh(i + vec2(0, 1)), gh(i + vec2(1, 1)), f.x), f.y); }`,
          )
          .replace(
            `#include <map_fragment>`,
            `#include <map_fragment>
{
  vec2 p = vLocal.xz;
  float camD = length(vViewPosition);
  float near = 1.0 - smoothstep(60.0, 260.0, camD);
  // mown stripes and clumps (lawns), broader patches (meadow), slope soil
  float speck = gn(p * 1.7) * 0.55 + gn(p * 6.1) * 0.45;
  float blot = gn(p * 0.045) * 0.6 + gn(p * 0.17) * 0.4;
  diffuseColor.rgb *= mix(1.0, 0.86 + 0.28 * speck, near) * (0.92 + 0.16 * blot);
  float soil = smoothstep(0.18, 0.42, vSlope);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.30, 0.22) * (0.85 + 0.3 * speck), soil * 0.7);
  // wet sand and the sea floor below the water line
  float wet = 1.0 - smoothstep(${(m - 0.2).toFixed(2)}, ${(m + 0.9).toFixed(2)}, vLocal.y);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.39, 0.31), wet * 0.8);
}`,
          )));
    }),
    (n.customProgramCacheKey = () => `copley-ground-v1`),
    n
  );
}
async function j(
  t,
  { checkpoint, map: n, land: r, quality: i = `high`, inner: a = 900 } = {},
) {
  let { half: o } = t,
    s = t.sample,
    c = i === `low` ? 10 : 5,
    l = i === `low` ? 20 : 10,
    u = P(r, 70),
    d = new E();
  d.name = `Copley ground`;
  const material = A(n, o);
  async function m(x0, z0, x1, z1, step, skip, skirt) {
    const cols = Math.round((x1 - x0) / step);
    const rows = Math.round((z1 - z0) / step);
    const stride = cols + 1;
    const cells = stride * (rows + 1);
    const perimeter = skirt ? (cols + rows + 2) * 2 : 0;
    // Keep double precision through the skirt extrusion, then convert to
    // the same 32-bit attributes as the rest of the terrain.
    const positions = new Float64Array((cells + perimeter * 2) * 3);
    const uvs = new Float32Array((cells + perimeter * 2) * 2);
    const indices = new Uint32Array((cols * rows + perimeter) * 6);
    const grid = new Int32Array(cells).fill(-1);
    let count = 0,
      used = 0;
    function vertex(col, row) {
      const key = row * stride + col;
      if (grid[key] >= 0) return grid[key];
      const x = x0 + col * step,
        z = z0 + row * step;
      positions[count * 3] = x;
      positions[count * 3 + 1] = s(x, z);
      positions[count * 3 + 2] = z;
      uvs[count * 2] = (x + o) / (2 * o);
      uvs[count * 2 + 1] = 1 - (z + o) / (2 * o);
      return (grid[key] = count++);
    }
    function quad(a, b, c, d) {
      indices[used++] = a;
      indices[used++] = b;
      indices[used++] = c;
      indices[used++] = c;
      indices[used++] = b;
      indices[used++] = d;
    }
    for (let row = 0; row < rows; row++) {
      if (!(row % 32)) await checkpoint();
      for (let col = 0; col < cols; col++) {
        const x = x0 + (col + 0.5) * step,
          z = z0 + (row + 0.5) * step;
        if ((skip && skip(x, z)) || !u(x, z, step)) continue;
        const a = vertex(col, row),
          b = vertex(col + 1, row);
        const c = vertex(col, row + 1),
          d = vertex(col + 1, row + 1);
        quad(a, c, b, d);
      }
    }
    if (skirt) {
      const boundary = [];
      for (let col = 0; col <= cols; col++) boundary.push(grid[col]);
      for (let row = 0; row <= rows; row++)
        boundary.push(grid[row * stride + cols]);
      for (let col = cols; col >= 0; col--)
        boundary.push(grid[rows * stride + col]);
      for (let row = rows; row >= 0; row--) boundary.push(grid[row * stride]);
      for (let i = 1; i < boundary.length; i++) {
        const a = boundary[i - 1],
          b = boundary[i];
        if (a < 0 || b < 0) continue;
        quad(a, count, b, count + 1);
        for (const index of [a, b]) {
          positions[count * 3] = positions[index * 3];
          positions[count * 3 + 1] = positions[index * 3 + 1] - 1.5;
          positions[count * 3 + 2] = positions[index * 3 + 2];
          uvs[count * 2] = uvs[index * 2];
          uvs[count * 2 + 1] = uvs[index * 2 + 1];
          count++;
        }
      }
    }
    const geometry = new _();
    geometry.setAttribute(
      "position",
      new C(positions.subarray(0, count * 3), 3),
    );
    geometry.setAttribute("uv", new C(uvs.subarray(0, count * 2), 2));
    geometry.setIndex(
      new b(
        count > 65535
          ? indices.slice(0, used)
          : new Uint16Array(indices.subarray(0, used)),
        1,
      ),
    );
    await checkpoint();
    geometry.computeVertexNormals();
    const mesh = new e(geometry, material);
    mesh.name = "ground";
    d.add(mesh);
  }
  let h = ee(r, 80),
    g = Array.isArray(a)
      ? [N(a[0], l), N(a[1], l), N(a[2], l, 1), N(a[3], l, 1)]
      : [-a, -a, a, a],
    v = [N(h[0], l), N(h[1], l), N(h[2], l, 1), N(h[3], l, 1)];
  await checkpoint();
  await m(g[0], g[1], g[2], g[3], c, null, !0);
  await checkpoint();
  await m(
    v[0],
    v[1],
    v[2],
    v[3],
    l,
    (e, t) =>
      e > g[0] + 0.01 && e < g[2] - 0.01 && t > g[1] + 0.01 && t < g[3] - 0.01,
    !1,
  );
  let y = k(s, g[0], g[1], g[2], g[3], c),
    outer = k(s, v[0], v[1], v[2], v[3], l);
  return (
    (t.heightAt = (e, t) =>
      y.inside(e, t)
        ? y.at(e, t)
        : outer.inside(e, t)
          ? outer.at(e, t)
          : s(e, t)),
    { group: d, material, inner: g }
  );
}
var M = [-700, -780, 760, 600],
  N = (e, t, n = 0) => (n ? Math.ceil(e / t) : Math.floor(e / t)) * t;
function ee(e, t = 0) {
  let n = 1 / 0,
    r = 1 / 0,
    i = -1 / 0,
    a = -1 / 0;
  for (let [t, o] of e)
    ((n = Math.min(n, t)),
      (r = Math.min(r, o)),
      (i = Math.max(i, t)),
      (a = Math.max(a, o)));
  return [n - t, r - t, i + t, a + t];
}
function P(e, t) {
  // All probes in a row use the same coastline crossings. Cache intersections
  // by latitude so each cell still sees the exact outline of the land.
  const rows = new Map();
  function contains(x, row) {
    let crossings = rows.get(row);
    if (!crossings) {
      crossings = [];
      for (let i = 0, j = e.length - 1; i < e.length; j = i++) {
        const [a, b] = e[i],
          [c, d] = e[j];
        if (b > row !== d > row)
          crossings.push(((c - a) * (row - b)) / (d - b) + a);
      }
      rows.set(row, crossings);
    }
    let inside = false;
    for (const crossing of crossings) if (x < crossing) inside = !inside;
    return inside;
  }
  let r = contains,
    [i, a, o, s] = ee(e, t + 20),
    c = Math.ceil((o - i) / 20),
    l = Math.ceil((s - a) / 20),
    u = new Uint8Array(c * l);
  for (let e = 0; e < l; e++)
    for (let n = 0; n < c; n++) {
      let o = i + (n + 0.5) * 20,
        s = a + (e + 0.5) * 20,
        l = r(o, s);
      if (!l) {
        for (let [e, n] of [
          [t, 0],
          [-t, 0],
          [0, t],
          [0, -t],
          [t * 0.7, t * 0.7],
          [-t * 0.7, t * 0.7],
          [t * 0.7, -t * 0.7],
          [-t * 0.7, -t * 0.7],
        ])
          if (r(o + e, s + n)) {
            l = !0;
            break;
          }
      }
      u[e * c + n] = +!!l;
    }
  return (e, t) => {
    let n = Math.floor((e - i) / 20),
      r = Math.floor((t - a) / 20);
    return n >= 0 && r >= 0 && n < c && r < l && u[r * c + n] === 1;
  };
}
async function te(e, t = `./data/`) {
  let n = e.trees,
    r = new Int16Array(await D(t + n.file)),
    i = Math.floor(r.length / 6),
    a = new Float32Array(i),
    o = new Float32Array(i),
    s = new Float32Array(i),
    c = new Float32Array(i),
    l = new Float32Array(i),
    u = new Float32Array(i * 3);
  for (let e = 0; e < i; e++) {
    ((a[e] = r[e * 6] / 10),
      (o[e] = r[e * 6 + 1] / 10),
      (s[e] = r[e * 6 + 2] / 10),
      (c[e] = r[e * 6 + 3] / 10),
      (l[e] = r[e * 6 + 4] / 10));
    let t = r[e * 6 + 5] + 32768;
    ((u[e * 3] = ((t >> 11) & 31) / 31),
      (u[e * 3 + 1] = ((t >> 5) & 63) / 63),
      (u[e * 3 + 2] = (t & 31) / 31));
  }
  return { n: i, x: a, z: o, y: s, h: c, r: l, color: u };
}
var F = [3497270, 3892020, 3102517, 4483130, 3562046];
function I(e) {
  let t = Math.sin(e * 12.9898) * 43758.5453;
  return t - Math.floor(t);
}
function ne(e, t) {
  let n = e === `near` ? new v(1, 0) : new w(1, 0),
    r = n.attributes.position,
    i = new T();
  for (let e = 0; e < r.count; e++) {
    i.fromBufferAttribute(r, e);
    let n =
      1 +
      0.16 * Math.sin(i.x * 3.1 + t) * Math.sin(i.y * 2.7 + t * 2) +
      0.1 * Math.sin(i.z * 4.3 + t * 3);
    (i.multiplyScalar(n),
      i.y < -0.35 && (i.y = -0.35 + (i.y + 0.35) * 0.45),
      r.setXYZ(e, i.x, i.y, i.z));
  }
  return (n.computeVertexNormals(), n);
}
function L() {
  let e = new h(1, 2, 7, 1, !0),
    t = e.attributes.position,
    n = new T();
  for (let e = 0; e < t.count; e++)
    (n.fromBufferAttribute(t, e),
      n.y > -0.99 &&
        n.y < 0.99 &&
        n.multiplyScalar(1 + 0.08 * Math.sin(n.x * 9 + n.z * 7)),
      t.setXYZ(e, n.x, n.y, n.z));
  return (e.computeVertexNormals(), e);
}
async function R(
  e,
  { checkpoint, quality: t = `high`, keep: s = () => !0 } = {},
) {
  let c = new E();
  c.name = `Copley trees`;
  let u = t !== `low`,
    f = new i({ roughness: 0.95, metalness: 0, flatShading: !0 });
  ((f.onBeforeCompile = (e) => {
    ((e.vertexShader = e.vertexShader
      .replace(
        `#include <common>`,
        `#include <common>
varying float vUp;`,
      )
      .replace(
        `#include <begin_vertex>`,
        `#include <begin_vertex>
vUp = position.y;`,
      )),
      (e.fragmentShader = e.fragmentShader
        .replace(
          `#include <common>`,
          `#include <common>
varying float vUp;`,
        )
        .replace(
          `#include <color_fragment>`,
          `#include <color_fragment>
diffuseColor.rgb *= 0.72 + 0.42 * smoothstep(-0.6, 0.9, vUp);`,
        )));
  }),
    (f.customProgramCacheKey = () => `copley-leaf-v1`));
  let p = new i({ color: 4865329, roughness: 1 }),
    m = -1500,
    h = -1e3,
    g = new Map(),
    _ = [];
  for (let t = 0; t < e.n; t++) {
    if (!(t % 1024)) await checkpoint();
    if (!s(e.x[t], e.z[t])) continue;
    let n = e.h[t],
      r = e.r[t];
    if (n > 8 && n / r > 4.6 && I(t + 5) < 0.5) {
      _.push(t);
      continue;
    }
    let i =
        Math.floor((e.x[t] - m) / 500) * 100 + Math.floor((e.z[t] - h) / 500),
      a = g.get(i);
    (a ||
      g.set(
        i,
        (a = {
          list: [],
          cx: m + (Math.floor((e.x[t] - m) / 500) + 0.5) * 500,
          cz: h + (Math.floor((e.z[t] - h) / 500) + 0.5) * 500,
        }),
      ),
      a.list.push(t));
  }
  let v = new r(),
    y = new n(),
    b = new T(),
    S = new T(),
    C = new l(),
    w = new T(0, 1, 0),
    D = (t) => (
      C.setRGB(e.color[t * 3], e.color[t * 3 + 1], e.color[t * 3 + 2], d),
      C.multiplyScalar(0.95 + 0.25 * I(t + 11))
    );
  function O(t, n, r) {
    let i = new a(n, f, t.length);
    return (
      t.forEach((t, n) => {
        let r = e.h[t],
          a = e.r[t],
          o = Math.min(r * 0.62, a * 1.5);
        (y.setFromAxisAngle(w, I(t) * 6.283),
          b.set(
            a * (0.92 + 0.16 * I(t + 7)),
            o / 2,
            a * (0.92 + 0.16 * I(t + 3)),
          ),
          S.set(e.x[t], e.y[t] + r - o / 2, e.z[t]),
          i.setMatrixAt(n, v.compose(S, y, b)),
          i.setColorAt(n, D(t)));
      }),
      (i.instanceMatrix.needsUpdate = !0),
      (i.instanceColor.needsUpdate = !0),
      i.computeBoundingSphere(),
      (i.name = r),
      c.add(i),
      i
    );
  }
  let k = new x(0.6, 1, 1, 6, 1, !0).translate(0, 0.5, 0);
  function A(t, n) {
    let r = new a(k, p, t.length);
    return (
      t.forEach((t, n) => {
        let i = e.h[t],
          a = e.r[t],
          o = Math.min(i * 0.62, a * 1.5),
          s = 0.12 + i * 0.018;
        (S.set(e.x[t], e.y[t] - 0.3, e.z[t]),
          b.set(s, i - o * 0.75 + 0.3, s),
          r.setMatrixAt(n, v.compose(S, y.identity(), b)));
      }),
      (r.instanceMatrix.needsUpdate = !0),
      r.computeBoundingSphere(),
      (r.name = n),
      c.add(r),
      r
    );
  }
  let j = ne(`near`, 1.7),
    M = ne(`far`, 2.3),
    N = new o(1, 0),
    ee = [];
  for (let e of g.values()) {
    await checkpoint();
    ee.push({
      cx: e.cx,
      cz: e.cz,
      near: O(e.list, u ? j : M, `crowns near`),
      far: O(e.list, u ? M : N, `crowns far`),
      trunk: A(e.list, `trunks`),
    });
  }
  if (_.length) {
    let t = new a(L(), f, _.length);
    (_.forEach((n, r) => {
      let i = e.h[n],
        a = Math.max(i * 0.27, e.r[n] * 1.1),
        o = i * 0.78;
      (y.setFromAxisAngle(w, I(n) * 6.283),
        S.set(e.x[n], e.y[n] + i - o / 2, e.z[n]),
        t.setMatrixAt(r, v.compose(S, y, b.set(a, o / 2, a))),
        t.setColorAt(
          r,
          C.set(F[r % F.length]).multiplyScalar(0.85 + 0.3 * I(n + 13)),
        ));
    }),
      (t.instanceMatrix.needsUpdate = !0),
      (t.instanceColor.needsUpdate = !0),
      t.computeBoundingSphere(),
      (t.name = `conifers`),
      c.add(t));
  }
  let P = [];
  for (let t of g.values())
    for (let n of t.list)
      P.push({
        type: `circle`,
        x: e.x[n],
        z: e.z[n],
        r: 0.25 + e.h[n] * 0.012,
      });
  for (let t of _)
    P.push({ type: `circle`, x: e.x[t], z: e.z[t], r: 0.3 + e.h[t] * 0.015 });
  function te(e) {
    let t = Math.max(0, e.y - 120) * 0.5;
    for (let n of ee) {
      let r = Math.hypot(e.x - n.cx, e.z - n.cz) - 250 + t,
        i = r < 300;
      (n.near && ((n.near.visible = i), (n.far.visible = !i)),
        n.trunk && (n.trunk.visible = r < 200));
    }
  }
  return (
    te({ x: 0, y: 0, z: 0 }),
    { group: c, count: e.n, colliders: P, update: te }
  );
}
var re = Math.PI * 2,
  {
    abs: ie,
    min: z,
    max: B,
    sin: ae,
    cos: oe,
    hypot: V,
    floor: H,
    ceil: se,
    sqrt: ce,
    atan2: le,
  } = Math,
  U = (e, t = 0, n = 1) => B(t, z(n, e)),
  W = (e, t, n) => e + (t - e) * n,
  G = (e) => ((e = U(e)), e * e * (3 - 2 * e)),
  K = {
    PLAIN: 0,
    SIDING: 1,
    STONE: 2,
    ROOF: 3,
    GLASS: 4,
    GARAGE: 5,
    BRICK: 6,
    LIT: 7,
    LAMP: 8,
    WOOD: 9,
    METAL: 10,
    GOLD: 11,
    CURTAIN: 12,
    RENDER: 13,
  },
  q = { ASPHALT: 0, CONCRETE: 1, PAINT: 2, PAVER: 3, SETTS: 4 },
  J = { value: 1 },
  ue = `
float c6h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float c6n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(c6h(i), c6h(i + vec2(1, 0)), f.x), mix(c6h(i + vec2(0, 1)), c6h(i + vec2(1, 1)), f.x), f.y); }
`;
function de() {
  let e = new i({ vertexColors: !0, roughness: 0.84, metalness: 0 });
  return (
    (e.onBeforeCompile = (e) => {
      ((e.uniforms.uGlow = J),
        (e.vertexShader = e.vertexShader
          .replace(
            `#include <common>`,
            `#include <common>
attribute float aKind; varying float vKind; varying vec3 vW; varying vec3 vWN;`,
          )
          .replace(
            `#include <begin_vertex>`,
            `#include <begin_vertex>
vKind = aKind; vW = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);`,
          )),
        (e.fragmentShader = e.fragmentShader
          .replace(
            `#include <common>`,
            `#include <common>
uniform float uGlow; varying float vKind; varying vec3 vW; varying vec3 vWN;
${ue}`,
          )
          .replace(
            `#include <color_fragment>`,
            `#include <color_fragment>
int kind = int(vKind + 0.5);
vec2 hn = normalize(vWN.xz + vec2(1e-4));
float hx = dot(vW.xz, vec2(-hn.y, hn.x));            // horizontal position along the wall
float near = 1.0 - smoothstep(40.0, 140.0, length(vViewPosition));
float litMask = 0.0;
if (kind == 12) {                                      // curtain wall: mullion grid, some floors lit
  vec2 q = vec2(hx / 1.55, vW.y / 3.3);
  vec2 id = floor(q), f = fract(q);
  float mull = smoothstep(0.0, 0.05, f.x) * smoothstep(1.0, 0.95, f.x) * smoothstep(0.0, 0.08, f.y) * smoothstep(1.0, 0.88, f.y);
  float aa = clamp(1.0 - fwidth(q.x) * 2.0, 0.0, 1.0);
  float r = c6h(id * vec2(1.0, 1.7) + floor(hn * 9.0) * 13.0 + floor(vW.xz / 40.0) * 7.0);
  litMask = mix(0.34, step(r, 0.34), aa) * mix(0.8, mull, aa);
  diffuseColor.rgb = mix(vec3(0.09, 0.095, 0.1), vColor.rgb * 0.16, mix(0.8, mull, aa));
} else if (kind == 13) {                               // smooth render with a faint trowel texture
  diffuseColor.rgb *= 0.95 + 0.07 * c6n(vec2(hx, vW.y) * 2.3) + 0.03 * c6n(vec2(hx, vW.y) * 0.3);
} else if (kind == 1) {                                       // lap siding: a shadow line under each board
  float s = vW.y / 0.19, f = fract(s);
  float aa = clamp(1.0 - fwidth(s) * 1.6, 0.0, 1.0);
  diffuseColor.rgb *= mix(1.0, 0.8 + 0.2 * smoothstep(0.0, 0.16, f), aa) * (0.97 + 0.06 * c6n(vec2(hx * 0.3, vW.y * 0.2)));
} else if (kind == 2) {                                // stone veneer: ledgestone courses
  vec2 q = vec2(hx / 0.46, vW.y / 0.17); q.x += c6h(vec2(floor(q.y), 7.0)) * 3.0;
  vec2 id = floor(q), f = fract(q);
  float r = c6h(id);
  float mortar = smoothstep(0.0, 0.07, f.x) * smoothstep(1.0, 0.93, f.x) * smoothstep(0.0, 0.16, f.y) * smoothstep(1.0, 0.84, f.y);
  float aa = clamp(1.0 - fwidth(q.y) * 1.2, 0.0, 1.0);
  diffuseColor.rgb *= mix(0.96, (0.74 + 0.5 * r) * mix(0.72, 1.0, mortar), aa * 0.9 + 0.1);
} else if (kind == 6) {                                // brick
  vec2 q = vec2(hx / 0.215, vW.y / 0.077); q.x += mod(floor(q.y), 2.0) * 0.5;
  vec2 id = floor(q), f = fract(q);
  float mortar = smoothstep(0.0, 0.05, f.x) * smoothstep(1.0, 0.95, f.x) * smoothstep(0.0, 0.14, f.y) * smoothstep(1.0, 0.86, f.y);
  float aa = clamp(1.0 - fwidth(q.y) * 1.2, 0.0, 1.0);
  diffuseColor.rgb *= mix(0.95, (0.82 + 0.3 * c6h(id)) * mix(1.25, 1.0, mortar), aa);
} else if (kind == 3) {                                // asphalt shingles: courses up the slope, tabs along it
  float s = vW.y / 0.072, f = fract(s);
  float t = hx / 0.33 + mod(floor(s), 2.0) * 0.5;
  float aa = clamp(1.0 - fwidth(s) * 1.4, 0.0, 1.0);
  float tab = c6h(vec2(floor(t), floor(s)));
  diffuseColor.rgb *= mix(0.96 + 0.08 * c6n(vW.xz * 0.35), (0.84 + 0.26 * tab) * (0.78 + 0.22 * smoothstep(0.0, 0.22, f)), aa)
    * (0.92 + 0.16 * c6n(vW.xz * 0.11));
} else if (kind == 5) {                                // garage door: raised panels
  vec2 q = vec2(hx / 0.62, (vW.y + 0.05) / 0.54);
  vec2 f = fract(q);
  float groove = smoothstep(0.0, 0.05, f.y) * smoothstep(1.0, 0.9, f.y) * mix(1.0, smoothstep(0.0, 0.06, f.x) * smoothstep(1.0, 0.94, f.x), 0.6);
  float aa = clamp(1.0 - fwidth(q.y) * 1.5, 0.0, 1.0);
  diffuseColor.rgb *= mix(1.0, 0.78 + 0.22 * groove, aa);
} else if (kind == 9) {                                // timber decking and rails
  float s = hx / 0.14 + vW.y * 0.0;
  float aa = clamp(1.0 - fwidth(s) * 1.4, 0.0, 1.0);
  diffuseColor.rgb *= mix(1.0, 0.86 + 0.2 * smoothstep(0.0, 0.1, fract(s)) * (0.85 + 0.3 * c6h(vec2(floor(s), 1.0))), aa);
}
`,
          )
          .replace(
            `#include <roughnessmap_fragment>`,
            `#include <roughnessmap_fragment>
if (kind == 4 || kind == 7 || kind == 12) roughnessFactor = 0.14;
if (kind == 3) roughnessFactor = 0.93;
if (kind == 10) roughnessFactor = 0.38;
if (kind == 11) roughnessFactor = 0.25;`,
          )
          .replace(
            `#include <metalnessmap_fragment>`,
            `#include <metalnessmap_fragment>
if (kind == 10) metalnessFactor = 0.55;
if (kind == 11) metalnessFactor = 0.85;`,
          )
          .replace(
            `#include <emissivemap_fragment>`,
            `#include <emissivemap_fragment>
if (kind == 7) { totalEmissiveRadiance += vColor.rgb * 1.6 * uGlow; diffuseColor.rgb *= 0.25; }
if (kind == 8) { totalEmissiveRadiance += vColor.rgb * 2.4 * uGlow; }
if (kind == 11) { totalEmissiveRadiance += vColor.rgb * 0.55 * uGlow; }
if (kind == 12) { totalEmissiveRadiance += vec3(1.0, 0.78, 0.52) * litMask * 0.85 * uGlow; }`,
          )));
    }),
    (e.customProgramCacheKey = () => `copley6-house`),
    e
  );
}
function fe() {
  let e = new i({
    vertexColors: !0,
    roughness: 0.92,
    metalness: 0,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
  });
  return (
    (e.onBeforeCompile = (e) => {
      ((e.vertexShader = e.vertexShader
        .replace(
          `#include <common>`,
          `#include <common>
attribute float aKind; attribute vec2 aUv; varying float vKind; varying vec2 vUv2; varying vec3 vW;`,
        )
        .replace(
          `#include <begin_vertex>`,
          `#include <begin_vertex>
vKind = aKind; vUv2 = aUv; vW = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
        )),
        (e.fragmentShader = e.fragmentShader
          .replace(
            `#include <common>`,
            `#include <common>
varying float vKind; varying vec2 vUv2; varying vec3 vW;
${ue}`,
          )
          .replace(
            `#include <color_fragment>`,
            `#include <color_fragment>
int kind = int(vKind + 0.5);
float camD = length(vViewPosition);
if (kind == 0) {
  float n = c6n(vW.xz * 0.9) * 0.4 + c6n(vW.xz * 3.7) * 0.25 + c6n(vW.xz * 0.12) * 0.35;
  diffuseColor.rgb *= 0.86 + 0.26 * n;
  // sealed cracks: thin dark meanders, close up only
  float cr = abs(c6n(vW.xz * 0.21 + 3.0) - 0.5);
  float aa = clamp(1.0 - fwidth(cr) * 60.0, 0.0, 1.0);
  diffuseColor.rgb *= mix(1.0, 0.8 + 0.2 * smoothstep(0.0, 0.004, cr), aa * (1.0 - smoothstep(12.0, 40.0, camD)));
} else if (kind == 1 || kind == 3) {
  float j = kind == 1 ? vUv2.x / 1.55 : vUv2.x / 3.1;
  float aa = clamp(1.0 - fwidth(j) * 2.0, 0.0, 1.0);
  float line = smoothstep(0.0, 0.035, fract(j)) * smoothstep(1.0, 0.965, fract(j));
  diffuseColor.rgb *= mix(1.0, 0.8 + 0.2 * line, aa) * (0.93 + 0.1 * c6n(vW.xz * 1.9)) * (0.95 + 0.08 * c6n(vW.xz * 0.2));
} else if (kind == 4) {                              // setts and slabs on the port's plazas
  vec2 q = vW.xz / vec2(0.9, 0.6); q.x += mod(floor(q.y), 2.0) * 0.5;
  vec2 id = floor(q), f = fract(q);
  float aa = clamp(1.0 - fwidth(q.y) * 2.0, 0.0, 1.0);
  float j = smoothstep(0.0, 0.06, f.x) * smoothstep(1.0, 0.94, f.x) * smoothstep(0.0, 0.08, f.y) * smoothstep(1.0, 0.92, f.y);
  diffuseColor.rgb *= mix(0.97, (0.88 + 0.2 * c6h(id)) * mix(0.75, 1.0, j), aa) * (0.94 + 0.1 * c6n(vW.xz * 0.15));
} else {
  diffuseColor.rgb *= 0.9 + 0.12 * c6n(vW.xz * 2.3);
}`,
          )));
    }),
    (e.customProgramCacheKey = () => `copley6-flat`),
    e
  );
}
var pe = class {
    constructor(e = !1) {
      ((this.uvOn = e),
        (this.n = 0),
        (this.cap = 4096),
        (this.ic = 0),
        (this.P = new Float32Array(this.cap * 3)),
        (this.N = new Int8Array(this.cap * 3)),
        (this.C = new Uint8Array(this.cap * 3)),
        (this.Kd = new Uint8Array(this.cap)),
        (this.U = e ? new Float32Array(this.cap * 2) : null),
        (this.I = new Uint32Array(this.cap * 2)));
    }
    grow(e, t) {
      for (; this.n + e > this.cap;) {
        let e = this.cap * 2,
          t = new Float32Array(e * 3);
        (t.set(this.P), (this.P = t));
        let n = new Int8Array(e * 3);
        (n.set(this.N), (this.N = n));
        let r = new Uint8Array(e * 3);
        (r.set(this.C), (this.C = r));
        let i = new Uint8Array(e);
        if ((i.set(this.Kd), (this.Kd = i), this.U)) {
          let t = new Float32Array(e * 2);
          (t.set(this.U), (this.U = t));
        }
        this.cap = e;
      }
      for (; this.ic + t > this.I.length;) {
        let e = new Uint32Array(this.I.length * 2);
        (e.set(this.I), (this.I = e));
      }
    }
    vert(e, t, n, r, i, a, o, s, c = 0, l = 0) {
      let u = this.n++;
      return (
        (this.P[u * 3] = e),
        (this.P[u * 3 + 1] = t),
        (this.P[u * 3 + 2] = n),
        (this.N[u * 3] = r * 127),
        (this.N[u * 3 + 1] = i * 127),
        (this.N[u * 3 + 2] = a * 127),
        (this.C[u * 3] = o[0]),
        (this.C[u * 3 + 1] = o[1]),
        (this.C[u * 3 + 2] = o[2]),
        (this.Kd[u] = s),
        this.U && ((this.U[u * 2] = c), (this.U[u * 2 + 1] = l)),
        u
      );
    }
    poly(e, t, n, r = null) {
      let i = e.length;
      if (i < 3) return;
      this.grow(i, (i - 2) * 3);
      let [a, o, s] = e,
        c = (o[1] - a[1]) * (s[2] - a[2]) - (o[2] - a[2]) * (s[1] - a[1]),
        l = (o[2] - a[2]) * (s[0] - a[0]) - (o[0] - a[0]) * (s[2] - a[2]),
        u = (o[0] - a[0]) * (s[1] - a[1]) - (o[1] - a[1]) * (s[0] - a[0]),
        d = V(c, l, u) || 1;
      ((c /= d), (l /= d), (u /= d));
      let f = this.n;
      for (let a = 0; a < i; a++)
        this.vert(
          e[a][0],
          e[a][1],
          e[a][2],
          c,
          l,
          u,
          t,
          n,
          r ? r[a][0] : 0,
          r ? r[a][1] : 0,
        );
      for (let e = 2; e < i; e++)
        ((this.I[this.ic++] = f),
          (this.I[this.ic++] = f + e - 1),
          (this.I[this.ic++] = f + e));
    }
    quad(e, t, n, r, i, a, o) {
      this.poly([e, t, n, r], i, a, o);
    }
    face(e, t, n, r) {
      let [i, a, o] = e,
        s = (a[1] - i[1]) * (o[2] - i[2]) - (a[2] - i[2]) * (o[1] - i[1]),
        c = (a[2] - i[2]) * (o[0] - i[0]) - (a[0] - i[0]) * (o[2] - i[2]),
        l = (a[0] - i[0]) * (o[1] - i[1]) - (a[1] - i[1]) * (o[0] - i[0]);
      this.poly(
        s * r[0] + c * r[1] + l * r[2] >= 0 ? e : e.slice().reverse(),
        t,
        n,
      );
    }
    wall(e, t, n, r, i, a, o, s, c, l) {
      this.poly(
        [
          [e, i, t],
          [n, a, r],
          [n, s, r],
          [e, o, t],
        ],
        c,
        l,
      );
    }
    box(e, t, n, r, i, a, o, s, c, l = !1) {
      let u = oe(o),
        d = ae(o),
        f = r / 2,
        p = a / 2,
        m = (t, r) => [e + t * u + r * d, n - t * d + r * u],
        h = [m(-f, -p), m(f, -p), m(f, p), m(-f, p)],
        g = t + i;
      for (let e = 0; e < 4; e++) {
        let n = h[e],
          r = h[(e + 1) % 4];
        this.poly(
          [
            [r[0], t, r[1]],
            [n[0], t, n[1]],
            [n[0], g, n[1]],
            [r[0], g, r[1]],
          ],
          s,
          c,
        );
      }
      (this.poly(
        [
          [h[0][0], g, h[0][1]],
          [h[3][0], g, h[3][1]],
          [h[2][0], g, h[2][1]],
          [h[1][0], g, h[1][1]],
        ],
        s,
        c,
      ),
        l &&
          this.poly(
            [
              [h[0][0], t, h[0][1]],
              [h[1][0], t, h[1][1]],
              [h[2][0], t, h[2][1]],
              [h[3][0], t, h[3][1]],
            ],
            s,
            c,
          ));
    }
    mesh(t, n) {
      if (!this.ic) return null;
      let r = new _();
      (r.setAttribute(`position`, new b(this.P.slice(0, this.n * 3), 3)),
        r.setAttribute(`normal`, new b(this.N.slice(0, this.n * 3), 3, !0)),
        r.setAttribute(`color`, new b(this.C.slice(0, this.n * 3), 3, !0)),
        r.setAttribute(`aKind`, new b(this.Kd.slice(0, this.n), 1, !1)),
        this.U && r.setAttribute(`aUv`, new b(this.U.slice(0, this.n * 2), 2)),
        r.setIndex(
          new b(
            this.n > 65535
              ? this.I.slice(0, this.ic)
              : Uint16Array.from(this.I.subarray(0, this.ic)),
            1,
          ),
        ),
        r.computeBoundingSphere(),
        r.computeBoundingBox());
      let i = new e(r, t);
      return (
        (i.name = n),
        (i.matrixAutoUpdate = !1),
        i.updateMatrix(),
        (this.P = this.N = this.C = this.Kd = this.U = this.I = null),
        i
      );
    }
  },
  me = new l(),
  Y = (e, t = 1) => (
    me.set(e).multiplyScalar(t),
    [(U(me.r) * 255) | 0, (U(me.g) * 255) | 0, (U(me.b) * 255) | 0]
  ),
  he = [
    0xf0ede6, 0xe9e4d8, 0xd9d3c4, 0xcfc7b4, 0xc8c3b8, 0xbfbab0, 0xd8cdb5,
    0xc9b99c, 0xb7a68c, 0xa9ab98, 0x9aa39a, 9345699, 8359062, 0xe4dccb,
    0xc4beb2, 0xa79b8a,
  ],
  ge = [3816511, 4408648, 3619131, 4867907, 4209978, 5263442, 4014146, 4604478],
  _e = [0xb2a693, 0xa69a88, 0x9c958b, 0xbdb3a1, 9406333],
  ve = [9329224, 0x9c6a52, 8212033, 0xa37b62],
  ye = [2040614, 2765890, 7023142, 2311230, 5913640, 3092275, 9056042, 3426654],
  be = [2237994, 2765890, 2311230, 4860456, 3817284],
  X = Y(0xf4f2ec),
  xe = Y(0xe8e5dc),
  Z = Y(0x9a968e),
  Se = Y(0xd9d6cc),
  Ce = [9071180, 0x9b7a58, 8019010, 9407104],
  we = [Y(0xffc98a), Y(0xffd9a6), Y(0xffbe78), Y(0xffe3bd), Y(0xcfe0ff)],
  Te = Y(2831424),
  Ee = Y(0xffd49a);
function De(e, t, n) {
  let r = !1;
  for (let i = 0, a = n.length - 1; i < n.length; a = i++) {
    let o = n[i],
      s = n[a];
    o[1] > t != s[1] > t &&
      e < o[0] + ((s[0] - o[0]) * (t - o[1])) / (s[1] - o[1]) &&
      (r = !r);
  }
  return r;
}
function Oe(e) {
  let [t, n, r] = e;
  return [
    (n[1] - t[1]) * (r[2] - t[2]) - (n[2] - t[2]) * (r[1] - t[1]),
    (n[2] - t[2]) * (r[0] - t[0]) - (n[0] - t[0]) * (r[2] - t[2]),
    (n[0] - t[0]) * (r[1] - t[1]) - (n[1] - t[1]) * (r[0] - t[0]),
  ];
}
var ke = (e) => Oe(e)[1];
function Ae(e) {
  let t = (e * 0x9e3779b1) >>> 0;
  return (
    (t ^= t >>> 15),
    (t = Math.imul(t, 0x85ebca77) >>> 0),
    (t ^= t >>> 13),
    (t >>> 0) / 4294967296
  );
}
function je(e) {
  let t = (e * 9301 + 49297) >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return (
      (e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  };
}
var Q = (e, t) => t[H(e() * t.length)];
function Me(e, t = 40) {
  let n = new Map(),
    r = (e, t) => e * 100003 + t;
  return (
    e.forEach((e, i) => {
      for (let a = 0; a < e.pts.length - 1; a++) {
        let o = e.pts[a],
          s = e.pts[a + 1],
          c = H(z(o[0], s[0]) / t),
          l = H(B(o[0], s[0]) / t),
          u = H(z(o[1], s[1]) / t),
          d = H(B(o[1], s[1]) / t);
        for (let e = c; e <= l; e++)
          for (let t = u; t <= d; t++) {
            let o = r(e, t),
              s = n.get(o);
            (s || n.set(o, (s = [])), s.push([i, a]));
          }
      }
    }),
    {
      near(i, a, o) {
        let s = H(i / t),
          c = H(a / t);
        for (let t = -1; t <= 1; t++)
          for (let i = -1; i <= 1; i++) {
            let a = n.get(r(s + t, c + i));
            if (a) for (let [t, n] of a) o(t, n, e[t].pts[n], e[t].pts[n + 1]);
          }
      },
    }
  );
}
function Ne(e, t, n, r) {
  let i = r[0] - n[0],
    a = r[1] - n[1],
    o = i * i + a * a || 1,
    s = U(((e - n[0]) * i + (t - n[1]) * a) / o);
  return V(n[0] + i * s - e, n[1] + a * s - t);
}
// Each placement query needs only a small clearance around an edge. Index
// every cell touched by its full width plus the query margin. Circular
// cul-de-sacs are handled as zero-length edges.
function clearanceGrid(lines, margin, circles = []) {
  const cells = new Map();
  const cell = (n) => Math.floor(n / 12);
  function insert(a, b, radius, id) {
    const pad = radius + margin;
    const x0 = cell(Math.min(a[0], b[0]) - pad);
    const x1 = cell(Math.max(a[0], b[0]) + pad);
    const z0 = cell(Math.min(a[1], b[1]) - pad);
    const z1 = cell(Math.max(a[1], b[1]) + pad);
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const edge = {
      x: a[0],
      z: a[1],
      dx,
      dz,
      len2: dx * dx + dz * dz || 1,
      radius,
      id,
    };
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const key = x * 100003 + z;
        let list = cells.get(key);
        if (!list) cells.set(key, (list = []));
        list.push(edge);
      }
    }
  }
  lines.forEach(({ pts, hw, w }, id) => {
    for (let i = 1; i < pts.length; i++)
      insert(pts[i - 1], pts[i], hw ?? w / 2, id);
  });
  for (const circle of circles) insert(circle, circle, circle[3], -1);
  return function clearance(x, z, skipRoad = null) {
    const list = cells.get(cell(x) * 100003 + cell(z));
    let best = margin;
    if (!list) return best;
    for (const edge of list) {
      if (skipRoad !== null && (edge.id === skipRoad || edge.id < 0)) continue;
      const p = U(
        ((x - edge.x) * edge.dx + (z - edge.z) * edge.dz) / edge.len2,
      );
      const dx = edge.x + edge.dx * p - x;
      const dz = edge.z + edge.dz * p - z;
      if (
        Math.abs(dx) >= best + edge.radius ||
        Math.abs(dz) >= best + edge.radius
      )
        continue;
      best = Math.min(best, Math.hypot(dx, dz) - edge.radius);
    }
    return best;
  };
}
var Pe = 360,
  Fe = -1440,
  Ie = -900;
function Le(e, t) {
  return H((e - Fe) / Pe) * 64 + H((t - Ie) / Pe);
}
async function Re({
  checkpoint,
  data: o,
  at: l,
  terrain: u,
  kit: d,
  quality: m = `high`,
}) {
  let g = new E();
  ((g.name = `Copley`), g.position.copy(l));
  let _ = m !== `low`,
    v = u.heightAt,
    C = de(),
    D = fe(),
    O = new Map(),
    k = (e, t) => {
      let n = Le(e, t),
        r = O.get(n);
      if (!r) {
        let i = H((e - Fe) / Pe),
          a = H((t - Ie) / Pe);
        ((r = {
          cx: Fe + (i + 0.5) * Pe,
          cz: Ie + (a + 0.5) * Pe,
          body: new pe(),
          detail: new pe(),
          road: new pe(!0),
          pave: new pe(!0),
        }),
          O.set(n, r));
      }
      return r;
    },
    A = [],
    j = (e, t) => [e + l.x, t + l.z],
    M = (e, t, n) => A.push({ type: `circle`, x: e + l.x, z: t + l.z, r: n }),
    N = (e) => A.push({ type: `poly`, pts: e.map(([e, t]) => j(e, t)) }),
    ee = Object.values(o.areas),
    P = (e, t) => ee.some((n) => De(e, t, n)),
    te = (e, t) =>
      P(e, t) || ee.some((n) => n.some((n) => V(n[0] - e, n[1] - t) < 160)),
    F = {
      mail: [],
      light: [],
      hydrant: [],
      shrub: [],
      car: [],
      hoop: [],
      bin: [],
      reed: [],
      rock: [],
      ac: [],
      post: [],
    },
    I = {
      garageMiss: [],
      doorMiss: [],
      deckSkip: 0,
      lod2: { houses: 0, edges: 0, windows: 0, doors: 0, garages: 0 },
    },
    ne = [],
    L = new Map(),
    R = (e, t) => H(e / 20) * 100003 + H(t / 20),
    ce = (e, t) => {
      for (let n = 1; n < e.length; n++) {
        let r = [
          e[n - 1][0],
          e[n - 1][1],
          e[n][0],
          e[n][1],
          B(t[n - 1][2], t[n][2]) / 2,
        ];
        for (let e of new Set([R(r[0], r[1]), R(r[2], r[3])]))
          (L.has(e) || L.set(e, []), L.get(e).push(r));
      }
    },
    J = (e, t, n) => {
      let r = H(e / 20),
        i = H(t / 20);
      for (let a = -1; a <= 1; a++)
        for (let o = -1; o <= 1; o++) {
          let s = L.get((r + a) * 100003 + i + o);
          if (s) {
            for (let r of s)
              if (Ne(e, t, [r[0], r[1]], [r[2], r[3]]) < r[4] + n) return !0;
          }
        }
      return !1;
    },
    ue = o.home.building,
    Oe = o.roads.filter((e) => e.paved && e.pts.length > 1),
    Re = Me(Oe.map((e) => ({ pts: e.pts }))),
    Be = clearanceGrid(Oe, 8, o.bulbs);
  I.driveTrim = { cut: 0, dropped: 0 };
  for (const [index, e] of o.lots.entries()) {
    if (!(index % 64)) await checkpoint();
    let t = e.drive;
    if (!t || t.length < 2) continue;
    if (((e.drive0 = t), Be(t[0][0], t[0][1]) < -0.6)) {
      (delete e.drive, I.driveTrim.dropped++);
      continue;
    }
    let n = null;
    for (let e = 1; e < t.length && !n; e++) {
      let r = B(1, se(V(t[e][0] - t[e - 1][0], t[e][1] - t[e - 1][1]) / 0.25));
      for (let i = 1; i <= r; i++) {
        let a = i / r,
          o = W(t[e - 1][0], t[e][0], a),
          s = W(t[e - 1][1], t[e][1], a);
        if (Be(o, s) < -0.6) {
          n = { i: e, x: o, z: s };
          break;
        }
      }
    }
    if (
      !n ||
      (n.i === t.length - 1 &&
        V(n.x - t[t.length - 1][0], n.z - t[t.length - 1][1]) < 1.5)
    )
      continue;
    let r = [...t.slice(0, n.i), [n.x, n.z]],
      i = 0;
    for (let e = 1; e < r.length; e++)
      i += V(r[e][0] - r[e - 1][0], r[e][1] - r[e - 1][1]);
    i < 1.5
      ? (delete e.drive, I.driveTrim.dropped++)
      : ((e.drive = r), I.driveTrim.cut++);
  }
  await checkpoint();
  let Ve = (e) => clearanceGrid(e, 4),
    He = Ve(
      o.lots
        .filter((e) => e.drive)
        .map((e) => ({
          pts: e.drive,
          hw: B(...(e.dw || [3.6, 3.6])) / 2 + 0.75,
        })),
    ),
    Ue = Ve(
      o.lots
        .filter((e) => e.drive)
        .flatMap((e) => {
          let t = e.drive,
            [n, r] = e.dw || [3.6, 3.6],
            i = 0;
          for (let e = 1; e < t.length; e++)
            i += V(t[e][0] - t[e - 1][0], t[e][1] - t[e - 1][1]);
          let a = (e) =>
              W(n, r, e / (i || 1)) + (e > i - 2.2 ? (e - (i - 2.2)) * 0.6 : 0),
            o = [],
            s = 0;
          for (let e = 1; e < t.length; e++) {
            let n = V(t[e][0] - t[e - 1][0], t[e][1] - t[e - 1][1]);
            (o.push({
              pts: [t[e - 1], t[e]],
              hw: B(a(s), a(s + n)) / 2 + 0.05,
            }),
              (s += n));
          }
          return o;
        }),
    ),
    We = Ve(
      o.lots.filter((e) => e.walk).map((e) => ({ pts: e.walk, hw: 0.6 })),
    ),
    Ge = Ve(o.sidewalks.map((e) => ({ pts: e, hw: 0.75 }))),
    outlines = o.buildings.map((e) => ({
      pts: [...e.pts, e.pts[0]],
      hw: 0,
      b: e,
    })),
    Ke = { L: outlines, idx: Me(outlines, 30) },
    qe = (e, t, n, r) => e(t, n) < r,
    Je = (e, t, n) => {
      let r = !1,
        i = new Set();
      return (
        Ke.idx.near(e, t, (a, o, s, c) => {
          r ||
            (Ne(e, t, s, c) < n
              ? (r = !0)
              : i.has(a) || (i.add(a), De(e, t, Ke.L[a].b.pts) && (r = !0)));
        }),
        r
      );
    },
    Ye = (e, t, n, r = {}) =>
      (r.road || Be(e, t) > n + 0.25) &&
      (r.drive || !qe(He, e, t, n)) &&
      !qe(We, e, t, n) &&
      !qe(Ge, e, t, n) &&
      (r.house || !Je(e, t, n + 0.2)),
    Xe = {
      trunk: 8816522,
      primary: 9079435,
      secondary: 9408140,
      tertiary: 9671312,
      residential: 0x9d9b96,
      service: 0x989691,
      unclassified: 0x9a9893,
      unknown: 0x9a9893,
    };
  function Ze(e, t, n) {
    return Be(e, t, n) < 6;
  }
  let Qe = (e, t, n, r = 2.2, i = 0) => {
      let a = B(1, se(B(...t.map((e) => e[2])) / r)),
        o = (n, r) => {
          let a = e[n],
            o = t[n],
            s = i + (r - 0.5) * o[2];
          return [a[0] + o[0] * s, a[1] + o[1] * s];
        },
        s = new Float32Array(e.length * (a + 1));
      for (let t = 0; t < e.length; t++)
        for (let r = 0; r <= a; r++) {
          let i = r / a,
            [c, l] = o(t, i),
            u = v(c, l);
          for (let [n, r] of [
            [t - 1, i],
            [t + 1, i],
            [t, i - 1 / a],
            [t, i + 1 / a],
          ]) {
            if (n < 0 || n >= e.length || r < -1e-6 || r > 1 + 1e-6) continue;
            let [t, i] = o(n, r);
            u = B(u, v((c + t) / 2, (l + i) / 2));
          }
          s[t * (a + 1) + r] = u + n;
        }
      return {
        nw: a,
        Y: s,
        XZ: o,
        at: (e, t) => {
          let n = U(t, 0, 1) * a,
            r = z(a - 1, H(n)),
            i = n - r;
          return W(s[e * (a + 1) + r], s[e * (a + 1) + r + 1], i);
        },
      };
    },
    $e = (
      e,
      t,
      n,
      r,
      i,
      a,
      o = 2.2,
      s = 0,
      c = 0,
      l = t.length - 1,
      u = null,
    ) => {
      if (t.length < 2) return;
      let d = u || Qe(t, n, r, o, s),
        f = (e, t) => {
          let [n, r] = d.XZ(e, t / d.nw);
          return [n, d.Y[e * (d.nw + 1) + t], r];
        };
      for (let r = c; r < l; r++) {
        let o = t[r],
          s = t[r + 1];
        for (let t = 0; t < d.nw; t++) {
          let c = t / d.nw,
            l = (t + 1) / d.nw;
          e.quad(f(r, t), f(r, t + 1), f(r + 1, t + 1), f(r + 1, t), i, a, [
            [o[2], n[r][2] * c],
            [o[2], n[r][2] * l],
            [s[2], n[r + 1][2] * l],
            [s[2], n[r + 1][2] * c],
          ]);
        }
      }
    },
    et = (e, t, n, r, i, a, o, s, c, l) => {
      let u = (e, i) => {
        let a = t[e],
          s = n[e],
          c = a[0] + s[0] * i,
          l = a[1] + s[1] * i;
        return [c, r.at(e, i / s[2] + 0.5) + o, l];
      };
      for (let t = c; t < l; t++)
        e.quad(
          u(t, i - a / 2),
          u(t, i + a / 2),
          u(t + 1, i + a / 2),
          u(t + 1, i - a / 2),
          s,
          q.PAINT,
        );
    },
    tt = (e, t) => {
      let n = [],
        r = 0;
      for (let i = 1; i < e.length; i++) {
        let a = e[i - 1],
          o = e[i],
          s = V(o[0] - a[0], o[1] - a[1]),
          c = B(1, se(s / t));
        for (let e = i === 1 ? 0 : 1; e <= c; e++) {
          let t = e / c;
          n.push([W(a[0], o[0], t), W(a[1], o[1], t), r + s * t]);
        }
        r += s;
      }
      return n;
    },
    nt = (e, t, n = !1) =>
      e.map((r, i) => {
        let a = e.length,
          o = e[i > 0 ? i - 1 : n ? a - 2 : 0],
          s = e[i < a - 1 ? i + 1 : n ? 1 : a - 1],
          c = s[0] - o[0],
          l = s[1] - o[1],
          u = V(c, l) || 1,
          d = -l / u,
          f = c / u,
          p = 1,
          m = e[i > 0 ? i - 1 : n ? a - 2 : -1];
        if (m && (i < a - 1 || n)) {
          let e = r[0] - m[0],
            t = r[1] - m[1],
            n = V(e, t) || 1;
          p = 1 / B(0.5, ie(d * (-t / n) + (e / n) * f));
        }
        return [d * p, f * p, t(r, i)];
      }),
    rt = {
      trunk: 0.085,
      primary: 0.082,
      secondary: 0.08,
      tertiary: 0.077,
      residential: 0.072,
      unclassified: 0.072,
      unknown: 0.072,
      service: 0.066,
      footway: 0.062,
      path: 0.062,
    };
  for (const [t, e] of Oe.entries()) {
    if (!(t % 8)) await checkpoint();
    let n = rt[e.cls] ?? 0.07,
      r = Y(Xe[e.cls] ?? 0x9c9d9a),
      i = tt(e.pts, 2.5),
      a = nt(i, () => e.w),
      o = Qe(i, a, n);
    for (let e = 0; e < i.length - 1; e += 16) {
      let t = z(i.length - 1, e + 16),
        s = i[(e + t) >> 1];
      $e(k(s[0], s[1]).road, i, a, n, r, q.ASPHALT, 2.2, 0, e, t, o);
    }
    if (
      e.cls === `trunk` ||
      e.cls === `primary` ||
      e.cls === `tertiary` ||
      e.cls === `secondary`
    ) {
      let n = Y(0xd9b23c),
        r = Y(0xe8e6de),
        s = e.w / 2,
        c =
          e.cls === `trunk`
            ? [
                [-0.95, 0.12, n],
                [-0.75, 0.12, n],
                [0.75, 0.12, n],
                [0.95, 0.12, n],
                [-4.4, 0.12, r, 1],
                [4.4, 0.12, r, 1],
                [-s + 0.35, 0.14, r],
                [s - 0.35, 0.14, r],
              ]
            : [
                [-0.11, 0.11, n],
                [0.11, 0.11, n],
                [-s + 0.35, 0.14, r],
                [s - 0.35, 0.14, r],
              ];
      for (let [e, n, r, s] of c) {
        let c = [],
          l = () => {
            for (let t = 0; t < c.length - 1; t += 16) {
              let s = c[t],
                l = c[z(c.length - 1, t + 16)],
                u = i[(s + l) >> 1];
              et(k(u[0], u[1]).road, i, a, o, e, n, 0.014, r, s, l);
            }
            c = [];
          };
        for (let e = 0; e < i.length; e++) {
          let n = i[e];
          !Ze(n[0], n[1], t) && !(s && H(n[2] / 6) % 2)
            ? c.push(e)
            : (c.length && c.push(e), l());
        }
        l();
      }
    }
  }
  await checkpoint();
  for (let [e, t, , n] of o.bulbs) {
    let r = k(e, t),
      i = Y(Xe.residential),
      a = B(2, se(n / 2.2)),
      o = (r, i) => {
        let o = (n * r) / a,
          s = (i / 32) * re;
        return [e + oe(s) * o, t + ae(s) * o];
      },
      s = (e, t) => {
        let [n, r] = o(e, t),
          i = v(n, r);
        for (let [s, c] of [
          [e - 1, t],
          [e + 1, t],
          [e, t - 1],
          [e, t + 1],
        ]) {
          if (s < 0 || s > a) continue;
          let [e, t] = o(s, c);
          i = B(i, v((n + e) / 2, (r + t) / 2));
        }
        return [n, i + 0.069, r];
      };
    for (let e = 0; e < a; e++)
      for (let t = 0; t < 32; t++)
        e === 0
          ? r.road.poly([s(0, 0), s(1, t + 1), s(1, t)], i, q.ASPHALT)
          : r.road.quad(
              s(e, t),
              s(e, t + 1),
              s(e + 1, t + 1),
              s(e + 1, t),
              i,
              q.ASPHALT,
            );
  }
  let it = (e, t, n, r, i, a, o = 0.5) => {
      if (e.length < 2) return;
      let s = V(e[0][0] - e[e.length - 1][0], e[0][1] - e[e.length - 1][1]) < o,
        c = tt(e, 2),
        l = nt(c, () => t, s),
        u = Qe(c, l, n);
      for (let e = 0; e < c.length - 1; e += 20) {
        let t = z(c.length - 1, e + 20),
          o = c[(e + t) >> 1];
        $e(a(o[0], o[1]), c, l, n, r, i, 2.2, 0, e, t, u);
      }
    },
    at = Y(0xdedbd2),
    ot = Y(0xcfccc3);
  await checkpoint();
  for (let e of o.sidewalks)
    it(e, 1.5, 0.13, at, q.CONCRETE, (e, t) => k(e, t).pave);
  for (let e of o.kerbs) it(e, 0.3, 0.17, ot, q.PAINT, (e, t) => k(e, t).pave);
  for (let e of o.sidewalks) {
    let t = 20,
      n = 70;
    for (let r = 1; r < e.length; r++) {
      let i = e[r - 1],
        a = e[r],
        o = V(a[0] - i[0], a[1] - i[1]);
      ((t += o), (n += o));
      let s = (a[0] - i[0]) / (o || 1),
        c = (a[1] - i[1]) / (o || 1);
      if (t > 56) {
        t = 0;
        let e = [-c, s],
          n = null;
        for (let t of [1, -1]) {
          let r = a[0] + e[0] * t * 1.4,
            i = a[1] + e[1] * t * 1.4,
            o = 1e9;
          (Re.near(r, i, (e, t, n, a) => {
            o = z(o, Ne(r, i, n, a) - Oe[e].w / 2);
          }),
            (!n || o < n.d) && (n = { x: r, z: i, d: o, sgn: t }));
        }
        if (n && !Ye(n.x, n.z, 0.3, { drive: !1 })) {
          let e = null;
          for (let t of [2.5, -2.5, 5, -5, 7.5, -7.5]) {
            let r = n.x + s * t,
              i = n.z + c * t;
            if (Ye(r, i, 0.3)) {
              e = { ...n, x: r, z: i };
              break;
            }
          }
          n = e;
        }
        if (n && n.d > 0.3 && n.d < 2.4) {
          let t = le(-e[0] * n.sgn, -e[1] * n.sgn);
          (F.light.push([n.x, v(n.x, n.z), n.z, t]), M(n.x, n.z, 0.25));
        }
      }
      if (n > 150) {
        n = 0;
        let e = !1;
        for (let t of [1, -1])
          for (let n of [0, 3, -3, 6, -6]) {
            if (e) break;
            let r = a[0] - c * 1.4 * t + s * n,
              i = a[1] + s * 1.4 * t + c * n,
              o = Be(r, i);
            o > 0.45 &&
              o < 2.4 &&
              Ye(r, i, 0.3) &&
              (F.hydrant.push([r, v(r, i), i, 0]), M(r, i, 0.3), (e = !0));
          }
      }
    }
  }
  let st = o.lots,
    ct = { x: 0, y: 0, z: 0 },
    $ = (e, t) => v(e, t);
  for (const [t, e] of o.buildings.entries()) {
    if (!(t % 16)) await checkpoint();
    let n = st[t];
    if (!n) continue;
    let r = je(t + 17),
      i = e.pts.reduce(
        (t, n) => [t[0] + n[0] / e.pts.length, t[1] + n[1] / e.pts.length],
        [0, 0],
      ),
      a = k(i[0], i[1]),
      o = _ && (e.area || te(i[0], i[1]));
    n.k === `big`
      ? bt(a, e, r, n)
      : n.k === `shed`
        ? yt(a, e, n, r)
        : n.lp && n.lp.p && n.lp.p.length
          ? pt(a, e, n, r, o, t === ue)
          : ft(a, e, n, r, o, t === ue);
  }
  await checkpoint();
  function lt(e, t, n, r, i, a, o, s) {
    for (let c = 0; c < 4; c++) {
      let l = n[c],
        u = n[(c + 1) % 4],
        d = V(u[0] - l[0], u[1] - l[1]),
        f = B(1, se(d / 4));
      for (let n = 0; n < f; n++) {
        let p = n / f,
          m = (n + 1) / f,
          h = W(l[0], u[0], p),
          g = W(l[1], u[1], p),
          _ = W(l[0], u[0], m),
          v = W(l[1], u[1], m),
          y = $(h, g) - 0.3,
          b = $(_, v) - 0.3,
          x = z(r, y + 0.75),
          S = z(r, b + 0.75);
        if (
          (e.wall(h, g, _, v, y, b, B(y, x - 0.2), B(b, S - 0.2), Z, K.PLAIN),
          e.wall(h, g, _, v, B(y, x - 0.2), B(b, S - 0.2), i, i, a, o),
          s && s.stone && s.stone(c))
        ) {
          let e = [-(u[1] - l[1]) / d, (u[0] - l[0]) / d],
            n = 0.04,
            i = r + s.stoneH;
          t.wall(
            h + e[0] * n,
            g + e[1] * n,
            _ + e[0] * n,
            v + e[1] * n,
            y + 0.25,
            b + 0.25,
            i,
            i,
            s.stoneCol,
            K.STONE,
          );
        }
      }
    }
  }
  function ut(e, t, n, r, i, a, o, s, c, l, u, d, f = 0.42, p = 0.3) {
    let m = s / a,
      h = (e, i, a) => [
        t[0] + n[0] * e + r[0] * i,
        a,
        t[1] + n[1] * e + r[1] * i,
      ],
      g = (e) => [e[0] - t[0], 0, e[2] - t[1]],
      _ = (e) => [e[0], e[1] - 0.16, e[2]],
      v = o - f * m,
      y = o + s,
      b = [0, 1, 0],
      x = [0, -1, 0],
      S = (t, n) => {
        (e.face(t, l, K.ROOF, b), e.face(t.map(_), xe, K.PLAIN, x));
        for (let [r, i] of n) {
          let n = t[r],
            a = t[i],
            o = [(n[0] + a[0]) / 2, 0, (n[2] + a[2]) / 2];
          e.face([n, a, _(a), _(n)], X, K.PLAIN, g(o));
        }
      };
    if (c) {
      let e = B(0, i - a),
        t = [
          h(-(i + f), -(a + f), v),
          h(i + f, -(a + f), v),
          h(i + f, a + f, v),
          h(-(i + f), a + f, v),
        ],
        n = h(-e, 0, y),
        r = h(e, 0, y);
      (S(e > 0.01 ? [t[0], t[1], r, n] : [t[0], t[1], r], [[0, 1]]),
        S([t[1], t[2], r], [[0, 1]]),
        S(e > 0.01 ? [t[2], t[3], n, r] : [t[2], t[3], n], [[0, 1]]),
        S([t[3], t[0], n], [[0, 1]]));
    } else {
      let t = i + p;
      for (let e of [1, -1])
        S(
          [
            h(-t, e * (a + f), v),
            h(t, e * (a + f), v),
            h(t, 0, y),
            h(-t, 0, y),
          ],
          [
            [0, 1],
            [1, 2],
            [3, 0],
          ],
        );
      for (let t of [1, -1])
        e.face([h(t * i, -a, o), h(t * i, a, o), h(t * i, 0, y)], u, d, [
          n[0] * t,
          0,
          n[1] * t,
        ]);
    }
  }
  function dt(e, t, n, r, i, a, o, s) {
    let c = 0.085,
      l = (e, i, a) => [
        t[0] + r[0] * e + n[0] * a,
        i,
        t[1] + r[1] * e + n[1] * a,
      ],
      u = s.lit(),
      d = u ? K.LIT : K.GLASS,
      f = u ? Q(s.R, we) : Te,
      p = (t, n, r, i, a, o, s) =>
        e.poly([l(t, n, a), l(r, n, a), l(r, i, a), l(t, i, a)], o, s);
    (p(-a / 2, i, a / 2, i + o, 0.025, f, d),
      s.full &&
        (p(-a / 2 - c, i - c, a / 2 + c, i, 0.045, X, K.PLAIN),
        p(-a / 2 - c, i + o, a / 2 + c, i + o + c * 1.4, 0.045, X, K.PLAIN),
        p(-a / 2 - c, i, -a / 2, i + o, 0.045, X, K.PLAIN),
        p(a / 2, i, a / 2 + c, i + o, 0.045, X, K.PLAIN),
        e.face(
          [
            l(-a / 2 - 0.12, i - c, 0.125),
            l(a / 2 + 0.12, i - c, 0.125),
            l(a / 2 + 0.12, i - c, 0),
            l(-a / 2 - 0.12, i - c, 0),
          ],
          X,
          K.PLAIN,
          [0, 1, 0],
        ),
        s.muntins &&
          (p(-0.02, i, 0.02, i + o, 0.037000000000000005, X, K.PLAIN),
          p(
            -a / 2,
            i + o * 0.52 - 0.02,
            a / 2,
            i + o * 0.52 + 0.02,
            0.037000000000000005,
            X,
            K.PLAIN,
          )),
        s.shutters &&
          (p(
            -a / 2 - c - 0.42,
            i - 0.02,
            -a / 2 - c - 0.02,
            i + o + 0.02,
            0.035,
            s.shutter,
            K.PLAIN,
          ),
          p(
            a / 2 + c + 0.02,
            i - 0.02,
            a / 2 + c + 0.42,
            i + o + 0.02,
            0.035,
            s.shutter,
            K.PLAIN,
          ))));
  }
  function ft(e, t, n, r, i, a) {
    let o = e.body,
      s = i ? e.detail : e.body,
      c = n.u,
      l = [-c[1], c[0]],
      u = n.parts,
      d = Y(Q(r, he)),
      f = r() < 0.07,
      p = f ? Y(Q(r, ve)) : d,
      m = f ? K.BRICK : K.SIDING,
      h = n.rc == null ? Y(Q(r, ge)) : Y(n.rc),
      g = r() < 0.45,
      _ = !f && r() < 0.55,
      v = Y(Q(r, _e)),
      y = {
        R: r,
        full: i,
        muntins: i && r() < 0.6,
        shutters: i && r() < 0.4,
        shutter: Y(Q(r, be)),
        lit: () => r() < 0.42,
      },
      b = 1e9,
      x = -1e9;
    for (let e of t.pts) {
      let t = $(e[0], e[1]);
      ((b = z(b, t)), (x = B(x, t)));
    }
    let S = x + 0.35,
      C = n.front ? [n.front[1], n.front[2]] : null,
      w = n.garage
        ? { part: n.garage[0], c: [n.garage[1], n.garage[2]], w: n.garage[3] }
        : null,
      T = n.door || null,
      E = u.map((e, t) => {
        let n = e.a >= e.b,
          r = n ? c : l,
          i = n ? l : c,
          a = n ? e.a : e.b,
          o = n ? e.b : e.a;
        return { c: e.c, e: r, w: i, A: a, B: o, pi: t };
      }),
      D = E[0],
      O = U(D.B * 0.62, 1.5, 3.7),
      k = t.h - O - (x - b) * 0.3,
      A = k > 4.1;
    k = A ? U(k, 5.5, 6.2) : U(k, 2.75, 3.1);
    let j = (e) => w && e.pi === w.part && e.pi !== 0;
    for (let e of E) {
      let t = e.pi > 0,
        n = j(e),
        i = n ? z(k, 3) : t ? (A && e.B > 3.4 && r() < 0.5 ? k : z(k, 3)) : k;
      ((e.E = S + i),
        (e.storeys = i > 4 ? 2 : 1),
        (e.rise = U(e.B * 0.62, 1.2, 3.7) * (t ? 0.92 : 1)));
      let a = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([t, n]) => [
        e.c[0] + e.e[0] * t * e.A + e.w[0] * n * e.B,
        e.c[1] + e.e[1] * t * e.A + e.w[1] * n * e.B,
      ]);
      (a.reduce((e, t, n) => {
        let r = a[(n + 1) % 4];
        return e + t[0] * r[1] - r[0] * t[1];
      }, 0) > 0 && a.reverse(),
        (e.cs = a),
        lt(
          o,
          s,
          a,
          S,
          e.E,
          p,
          m,
          _ && C
            ? {
                stone: (e) => {
                  let t = a[e],
                    n = a[(e + 1) % 4],
                    r = V(n[0] - t[0], n[1] - t[1]),
                    i = [-(n[1] - t[1]) / r, (n[0] - t[0]) / r];
                  return i[0] * C[0] + i[1] * C[1] > 0.9;
                },
                stoneH: 0.85,
                stoneCol: v,
              }
            : null,
        ),
        ut(
          o,
          e.c,
          e.e,
          e.w,
          e.A,
          e.B,
          e.E,
          e.rise,
          g && !(n && r() < 0.5),
          h,
          p,
          m,
        ),
        N(a));
    }
    if (r() < 0.28) {
      let e = D,
        t = r() < 0.5 ? 1 : -1,
        n = e.c[0] + e.e[0] * t * (e.A + 0.35),
        i = e.c[1] + e.e[1] * t * (e.A + 0.35),
        a = e.E + e.rise + 0.9,
        s = r() < 0.5 ? K.BRICK : K.STONE,
        c = s === K.BRICK ? Y(Q(r, ve)) : v;
      (o.box(
        n,
        $(n, i) - 0.3,
        i,
        1.5,
        a - $(n, i) + 0.3,
        0.75,
        le(e.w[0], e.w[1]),
        c,
        s,
      ),
        o.box(n, a, i, 1.65, 0.12, 0.9, le(e.w[0], e.w[1]), Z, K.PLAIN));
    }
    let M = (e, t, n, r = 0.25) =>
      E.some(
        (i) =>
          i !== n &&
          ie((e - i.c[0]) * i.e[0] + (t - i.c[1]) * i.e[1]) < i.A + r &&
          ie((e - i.c[0]) * i.w[0] + (t - i.c[1]) * i.w[1]) < i.B + r,
      );
    for (let e of E)
      for (let t = 0; t < 4; t++) {
        let n = e.cs[t],
          a = e.cs[(t + 1) % 4],
          o = V(a[0] - n[0], a[1] - n[1]),
          c = [(a[0] - n[0]) / o, (a[1] - n[1]) / o],
          l = [-c[1], c[0]],
          u = C && l[0] * C[0] + l[1] * C[1] > 0.9,
          d = [];
        if (w && u) {
          let e = (w.c[0] - n[0]) * c[0] + (w.c[1] - n[1]) * c[1];
          if (
            ie((w.c[0] - n[0]) * l[0] + (w.c[1] - n[1]) * l[1]) < 0.6 &&
            e > 0 &&
            e < o
          ) {
            let t = z(w.w > 6 ? 4.9 : w.w, o - 0.4),
              r = n[0] + c[0] * e,
              a = n[1] + c[1] * e,
              u = $(r + l[0] * 1.5, a + l[1] * 1.5) + 0.06,
              f = (e, t, n) => [
                r + c[0] * e + l[0] * n,
                t,
                a + c[1] * e + l[1] * n,
              ];
            (s.poly(
              [
                f(-t / 2, u, 0.03),
                f(t / 2, u, 0.03),
                f(t / 2, u + 2.15, 0.03),
                f(-t / 2, u + 2.15, 0.03),
              ],
              X,
              K.GARAGE,
            ),
              s.poly(
                [
                  f(-t / 2 - 0.12, u + 2.15, 0.05),
                  f(t / 2 + 0.12, u + 2.15, 0.05),
                  f(t / 2 + 0.12, u + 2.32, 0.05),
                  f(-t / 2 - 0.12, u + 2.32, 0.05),
                ],
                X,
                K.PLAIN,
              ));
            for (let e of [-1, 1])
              s.poly(
                [
                  f(e > 0 ? t / 2 : -t / 2 - 0.12, u, 0.05),
                  f(e > 0 ? t / 2 + 0.12 : -t / 2, u, 0.05),
                  f(e > 0 ? t / 2 + 0.12 : -t / 2, u + 2.15, 0.05),
                  f(e > 0 ? t / 2 : -t / 2 - 0.12, u + 2.15, 0.05),
                ],
                X,
                K.PLAIN,
              );
            let p = u - 0.02;
            if (
              (s.face(
                [
                  f(-t / 2, p, 0.02),
                  f(t / 2, p, 0.02),
                  f(t / 2, p, 0.6),
                  f(-t / 2, p, 0.6),
                ],
                Se,
                K.PLAIN,
                [0, 1, 0],
              ),
              i)
            )
              for (let e of [-1, 1])
                s.box(
                  r + c[0] * e * (t / 2 + 0.45) + l[0] * 0.08,
                  u + 1.75,
                  a + c[1] * e * (t / 2 + 0.45) + l[1] * 0.08,
                  0.16,
                  0.3,
                  0.12,
                  le(l[0], l[1]),
                  Ee,
                  K.LAMP,
                );
            d.push([e - t / 2 - 0.5, e + t / 2 + 0.5, 0]);
          }
        }
        if (T && u) {
          let t = (T[0] - n[0]) * c[0] + (T[1] - n[1]) * c[1];
          ie((T[0] - n[0]) * l[0] + (T[1] - n[1]) * l[1]) < 0.8 &&
            t > 0.8 &&
            t < o - 0.8 &&
            (ht(s, n, c, l, t, S, e, r, i, y), d.push([t - 1.1, t + 1.1, 0]));
        }
        if (e === E.find((e) => j(e)) && !u) {
          o > 4 &&
            r() < 0.6 &&
            dt(
              s,
              [n[0] + (c[0] * o) / 2, n[1] + (c[1] * o) / 2],
              l,
              c,
              S + 1.2,
              0.9,
              0.9,
              y,
            );
          continue;
        }
        if (j(e)) continue;
        let f = o > 2.4 ? B(1, H((o - 0.8) / 2.7)) : 0;
        for (let t = 0; t < e.storeys; t++)
          for (let a = 0; a < f; a++) {
            let p = ((a + 0.5) * o) / f,
              m = S + t * 2.95 + 0.9,
              h = u && t === 0 && r() < 0.25 ? 1.6 : 0.95,
              g = 1.4;
            if (
              d.some(([e, n, r]) => t === r && p + h / 2 > e && p - h / 2 < n)
            )
              continue;
            let _ = n[0] + c[0] * p,
              v = n[1] + c[1] * p;
            M(_ + l[0] * 0.3, v + l[1] * 0.3, e) ||
              m + g > e.E - 0.2 ||
              (!u && !i && a % 2) ||
              dt(s, [_, v], l, c, m, h, g, y);
          }
      }
    if (i && C && r() < 0.5) {
      let e = D;
      for (let t = 0; t < 4; t++) {
        let n = e.cs[t],
          i = e.cs[(t + 1) % 4],
          a = V(i[0] - n[0], i[1] - n[1]),
          o = [(i[0] - n[0]) / a, (i[1] - n[1]) / a],
          c = [-o[1], o[0]];
        if (c[0] * C[0] + c[1] * C[1] > -0.9) continue;
        let l = z(a * 0.6, 6.5),
          u = 3.6,
          d = a * (0.3 + r() * 0.4),
          f = n[0] + o[0] * d + c[0] * 1.85,
          p = n[1] + o[1] * d + c[1] * 1.85;
        if (M(f, p, e, 0.5)) break;
        let m = S - 0.18,
          h = Y(Q(r, Ce)),
          g = le(c[0], c[1]);
        s.box(f, m - 0.2, p, l, 0.2, u, g, h, K.WOOD);
        let _ = $(f, p);
        for (let e of [-1, 1])
          for (let t of [-1, 1]) {
            let n = f + o[0] * e * (l / 2 - 0.15) + c[0] * t * (u / 2 - 0.15),
              r = p + o[1] * e * (l / 2 - 0.15) + c[1] * t * (u / 2 - 0.15),
              i = $(n, r) - 0.2;
            (m - i > 0.3 && s.box(n, i, r, 0.15, m - i, 0.15, g, h, K.PLAIN),
              t > 0 && s.box(n, m, r, 0.1, 0.95, 0.1, g, h, K.PLAIN));
          }
        let v = (e, t, n, r) => {
            let i = V(n - e, r - t);
            (s.box(
              (e + n) / 2,
              m + 0.9,
              (t + r) / 2,
              0.08,
              0.06,
              i,
              le(n - e, r - t),
              h,
              K.PLAIN,
            ),
              s.box(
                (e + n) / 2,
                m + 0.12,
                (t + r) / 2,
                0.05,
                0.05,
                i,
                le(n - e, r - t),
                h,
                K.PLAIN,
              ));
            let a = H(i / 0.5);
            for (let i = 1; i < a; i++) {
              let o = i / a;
              s.box(
                W(e, n, o),
                m + 0.12,
                W(t, r, o),
                0.035,
                0.78,
                0.035,
                le(n - e, r - t),
                h,
                K.PLAIN,
              );
            }
          },
          y = [
            f - (o[0] * l) / 2 + (c[0] * u) / 2,
            p - (o[1] * l) / 2 + (c[1] * u) / 2,
          ],
          b = [
            f + (o[0] * l) / 2 + (c[0] * u) / 2,
            p + (o[1] * l) / 2 + (c[1] * u) / 2,
          ];
        if (
          (v(y[0], y[1], b[0], b[1]),
          v(y[0], y[1], y[0] - c[0] * 3.5, y[1] - c[1] * 3.5),
          v(b[0], b[1], b[0] - c[0] * 3.5, b[1] - c[1] * 3.5),
          _ < m - 0.4)
        ) {
          let e = se((m - _) / 0.19),
            t = b[0] - c[0] * 0.6 + o[0] * 0.7,
            n = b[1] - c[1] * 0.6 + o[1] * 0.7;
          for (let r = 0; r < e; r++)
            s.box(
              t + o[0] * r * 0.27,
              m - ((r + 1) * (m - _)) / e,
              n + o[1] * r * 0.27,
              0.28,
              0.06,
              1,
              g,
              h,
              K.WOOD,
            );
        }
        F.ac.push([
          n[0] + o[0] * 0.6 + c[0] * 0.7,
          $(n[0], n[1]),
          n[1] + o[1] * 0.6 + c[1] * 0.7,
          g,
        ]);
        break;
      }
    }
    if (C) {
      let e = E[n.front[0]] || D;
      for (let t = 0; t < 4; t++) {
        let n = e.cs[t],
          a = e.cs[(t + 1) % 4],
          o = V(a[0] - n[0], a[1] - n[1]),
          s = [(a[0] - n[0]) / o, (a[1] - n[1]) / o],
          c = [-s[1], s[0]];
        if (c[0] * C[0] + c[1] * C[1] < 0.9) continue;
        let l = H(i ? o / 1.6 : o / 3.2);
        for (let e = 0; e < l; e++) {
          let t = ((e + 0.5) * o) / l,
            i = n[0] + s[0] * t + c[0] * 0.95,
            a = n[1] + s[1] * t + c[1] * 0.95;
          if (
            (w && V(i - w.c[0], a - w.c[1]) < w.w / 2 + 1.1) ||
            (T && V(i - T[0], a - T[1]) < 1.3) ||
            r() < 0.2
          )
            continue;
          let u = 0.55 + r() * 0.45;
          Ye(i, a, u * 0.6, { house: !0 }) &&
            !Je(i, a, 0.35) &&
            F.shrub.push([i, $(i, a) + u * 0.55, a, u, +(r() < 0.3)]);
        }
      }
    }
    (n.drive && _t(n, w, r, a),
      n.walk && vt(n.walk, S),
      a && ((ct.x = D.c[0]), (ct.z = D.c[1]), (ct.y = S)));
  }
  function pt(e, t, n, r, i, a) {
    let s = e.body,
      c = i ? e.detail : e.body,
      l = Y(Q(r, he)),
      u = r() < 0.07,
      d = u ? Y(Q(r, ve)) : l,
      f = u ? K.BRICK : K.SIDING,
      p = n.rc == null ? Y(Q(r, ge)) : Y(n.rc),
      m = !u && r() < 0.55,
      h = Y(Q(r, _e)),
      g = {
        R: r,
        full: i,
        muntins: i && r() < 0.6,
        shutters: i && r() < 0.4,
        shutter: Y(Q(r, be)),
        lit: () => r() < 0.42,
        roof: p,
      },
      _ = n.u,
      v = [-_[1], _[0]],
      y = (e, t) => [e * _[0] + t * v[0], e * _[1] + t * v[1]],
      b = [],
      x = t.pts.length;
    for (let e = 0; e < x; e++) {
      let n = t.pts[e],
        r = t.pts[(e + 1) % x],
        i = V(r[0] - n[0], r[1] - n[1]);
      if (i < 0.05) continue;
      let a = (r[1] - n[1]) / i,
        o = -(r[0] - n[0]) / i,
        s = (n[0] + r[0]) / 2,
        c = (n[1] + r[1]) / 2;
      De(s + a * 0.3, c + o * 0.3, t.pts) && ((a = -a), (o = -o));
      for (let e = 0.25; e < 1; e += 0.5)
        b.push($(W(n[0], r[0], e) + a * 3, W(n[1], r[1], e) + o * 3));
    }
    b.sort((e, t) => e - t);
    let S = b.length ? b[b.length >> 1] : $(t.pts[0][0], t.pts[0][1]),
      C = 1e9,
      w = -1e9;
    for (let e of t.pts) {
      let t = $(e[0], e[1]);
      ((C = z(C, t)), (w = B(w, t)));
    }
    let T = n.lp.p.map(([e, t, n, r, i, a, o, s, c, l], u) => {
        let d = (e + n) / 2,
          f = (t + r) / 2,
          p = (n - e) / 2,
          m = (r - t) / 2,
          h = y(d, f),
          g = [y(e, t), y(n, t), y(n, r), y(e, r)];
        g.reduce((e, t, n) => {
          let r = g[(n + 1) % 4];
          return e + t[0] * r[1] - r[0] * t[1];
        }, 0) > 0 && (g = g.reverse());
        let b = [`gable`, `hip`, `flat`, `shed`][i] || `gable`,
          x = a === 0;
        b === `hip` && (x ? p < m : m < p) && (x = !x);
        let C = x ? _ : v,
          w = x ? v : _,
          T = x ? p : m,
          E = x ? m : p,
          D = S + o,
          O = b === `flat` ? 0 : B(0.3, s);
        if (b === `gable` || b === `hip`) {
          let e = z((0.42 * O) / E, O - 0.3);
          ((D += B(0, e)), (O -= B(0, e)));
        } else if (b === `shed` && c !== 1) {
          let e = a === 0 ? p : m;
          D += (0.38 * O) / (2 * e);
        }
        return {
          pi: u,
          c: h,
          cs: g,
          s0: e,
          t0: t,
          s1: n,
          t1: r,
          t: b,
          e: C,
          w,
          A: T,
          B: E,
          E: D,
          rise: O,
          dir: l || 1,
          sa: a === 0,
          ridge: b === `shed` && c === 1,
        };
      }),
      E = z(...T.map((e) => e.E)),
      D = B(C + 0.15, z(w + 0.3, E - 2.55)),
      O = [0, 1, 0],
      k = [0, -1, 0];
    for (let e of T)
      if (
        (lt(s, c, e.cs, D, e.E, d, f, null), e.t === `gable` || e.t === `hip`)
      )
        ut(s, e.c, e.e, e.w, e.A, e.B, e.E, e.rise, e.t === `hip`, p, d, f);
      else if (e.t === `flat`) {
        let t = 0.18,
          n = e.E - 0.12,
          r = e.E + 0.22,
          i = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([n, r]) => [
            e.c[0] + e.e[0] * n * (e.A + t) + e.w[0] * r * (e.B + t),
            e.c[1] + e.e[1] * n * (e.A + t) + e.w[1] * r * (e.B + t),
          ]);
        (s.face(
          i.map((e) => [e[0], r, e[1]]),
          p,
          K.ROOF,
          O,
        ),
          s.face(
            i.map((e) => [e[0], n, e[1]]),
            xe,
            K.PLAIN,
            k,
          ));
        for (let t = 0; t < 4; t++) {
          let a = i[t],
            o = i[(t + 1) % 4],
            c = (a[0] + o[0]) / 2 - e.c[0],
            l = (a[1] + o[1]) / 2 - e.c[1];
          s.face(
            [
              [a[0], n, a[1]],
              [o[0], n, o[1]],
              [o[0], r, o[1]],
              [a[0], r, a[1]],
            ],
            X,
            K.PLAIN,
            [c, 0, l],
          );
        }
      } else {
        let t = 0.38,
          n = 0.25,
          r = 0.16,
          i = e.dir > 0 ? 1 : -1,
          a = e.sa ? _ : v,
          o = e.sa ? v : _,
          c = e.sa ? (e.s1 - e.s0) / 2 : (e.t1 - e.t0) / 2,
          l = e.sa ? (e.t1 - e.t0) / 2 : (e.s1 - e.s0) / 2,
          u = e.rise / (2 * c),
          m = (t, n, r) => [
            e.c[0] + o[0] * t + a[0] * n * i,
            r,
            e.c[1] + o[1] * t + a[1] * n * i,
          ],
          h = (t) => e.E + (t + c) * u,
          g = e.ridge ? 0 : t,
          y = [
            m(-l - n, -c - t, h(-c - t)),
            m(l + n, -c - t, h(-c - t)),
            m(l + n, c + g, h(c + g)),
            m(-l - n, c + g, h(c + g)),
          ];
        (s.face(y, p, K.ROOF, O),
          s.face(
            y.map((e) => [e[0], e[1] - r, e[2]]),
            xe,
            K.PLAIN,
            k,
          ));
        for (let t = 0; t < 4; t++) {
          if (e.ridge && t === 2) continue;
          let n = y[t],
            i = y[(t + 1) % 4],
            a = [(n[0] + i[0]) / 2 - e.c[0], 0, (n[2] + i[2]) / 2 - e.c[1]];
          s.face(
            [n, i, [i[0], i[1] - r, i[2]], [n[0], n[1] - r, n[2]]],
            X,
            K.PLAIN,
            a,
          );
        }
        let b = m(-l, c, e.E),
          x = m(l, c, e.E);
        s.face([b, x, [x[0], h(c), x[2]], [b[0], h(c), b[2]]], d, f, [
          a[0] * i,
          0,
          a[1] * i,
        ]);
        for (let t of [-1, 1])
          s.face(
            [m(t * l, -c, e.E), m(t * l, c, e.E), m(t * l, c, h(c))],
            d,
            f,
            [o[0] * t, 0, o[1] * t],
          );
      }
    let A = (e, t, n) => T.some((r) => r !== n && De(e, t, r.cs)),
      j = [];
    for (let e of T)
      for (let t = 0; t < 4; t++) {
        let n = e.cs[t],
          r = e.cs[(t + 1) % 4],
          i = V(r[0] - n[0], r[1] - n[1]);
        if (i < 0.3) continue;
        let a = [(r[0] - n[0]) / i, (r[1] - n[1]) / i],
          o = [-a[1], a[0]],
          s = B(1, se(i / 0.25)),
          c = null,
          l = (t) => {
            if (c != null && t - c > 0.6) {
              let r = [n[0] + a[0] * c, n[1] + a[1] * c],
                i = [n[0] + a[0] * t, n[1] + a[1] * t];
              j.push({
                a: r,
                b: i,
                L: t - c,
                t: a,
                n: o,
                top: () => e.E,
                part: e,
              });
            }
            c = null;
          };
        for (let t = 0; t < s; t++) {
          let r = ((t + 0.5) * i) / s;
          A(n[0] + a[0] * r + o[0] * 0.3, n[1] + a[1] * r + o[1] * 0.3, e)
            ? l((t * i) / s)
            : (c ??= (t * i) / s);
        }
        l(i);
      }
    let M = n.front ? [n.front[1], n.front[2]] : null,
      ee = (e) => M && e.n[0] * M[0] + e.n[1] * M[1] > 0.9;
    (I.lod2.houses++, (I.lod2.edges += j.length));
    let P = le(-n.u[1], n.u[0]);
    for (let [e, t, i, a, o] of n.lp.c || []) {
      let n = S + i,
        c = 1e9;
      for (let n of T)
        for (let r = 0; r < 4; r++)
          c = z(c, Ne(e, t, n.cs[r], n.cs[(r + 1) % 4]));
      let l = !T.some((n) => De(e, t, n.cs)) || c < 0.9,
        u = r() < 0.55 ? K.BRICK : K.STONE,
        d = u === K.BRICK ? Y(Q(r, ve)) : h,
        f = l ? $(e, t) - 0.3 : n - 2.6;
      n - f < 1 ||
        (s.box(e, f, t, a, n - 0.1 - f, o, P, d, u),
        s.box(e, n - 0.12, t, a + 0.14, 0.12, o + 0.14, P, Z, K.PLAIN));
    }
    let te = (e, t, n, r = null) => {
        let i = null;
        for (let a of j) {
          if (r) {
            if (a.n[0] * r[0] + a.n[1] * r[1] < 0.7) continue;
          } else if (t && M && a.n[0] * M[0] + a.n[1] * M[1] < 0.3) continue;
          let o = (e[0] - a.a[0]) * a.t[0] + (e[1] - a.a[1]) * a.t[1],
            s = V(
              ie((e[0] - a.a[0]) * a.n[0] + (e[1] - a.a[1]) * a.n[1]),
              B(0, -o, o - a.L),
            );
          s < n && (!i || s < i.dd) && (i = { e: a, k: o, dd: s });
        }
        return i;
      },
      ne = new Map(),
      L = (e, t, n, r) => {
        (ne.has(e) || ne.set(e, []), ne.get(e).push([t, n, r]));
      },
      R = n.garage ? { c: [n.garage[1], n.garage[2]], w: n.garage[3] } : null;
    if (R) {
      let e = n.drive0 || n.drive,
        r = e ? [e[1][0] - e[0][0], e[1][1] - e[0][1]] : null,
        a = (r && V(r[0], r[1])) || 1,
        o = (r && te(R.c, !0, 3, [r[0] / a, r[1] / a])) || te(R.c, !0, 1.8);
      if (o) {
        let { e } = o,
          n = z(R.w, e.L - 0.4);
        n < 7.6 && (n = z(n, 5.5));
        let r = U(o.k, n / 2 + 0.2, e.L - n / 2 - 0.2),
          a = e.a[0] + e.t[0] * r,
          s = e.a[1] + e.t[1] * r,
          l = e.n,
          u = e.t,
          d = $(a + l[0] * 1.5, s + l[1] * 1.5) + 0.06,
          f = z(e.top(r - n / 2), e.top(r + n / 2), e.top(r)) - 0.28 - d;
        if (n >= 2.2 && f >= 1.8) {
          let t = z(2.15, f),
            o = (e, t, n) => [
              a + u[0] * e + l[0] * n,
              t,
              s + u[1] * e + l[1] * n,
            ],
            p =
              n >= 7.6
                ? [
                    [-n / 2, -n / 2 + 4.9],
                    [-n / 2 + 5.4, n / 2],
                  ]
                : [[-n / 2, n / 2]];
          for (let [e, n] of p) {
            (c.poly(
              [
                o(e, d, 0.03),
                o(n, d, 0.03),
                o(n, d + t, 0.03),
                o(e, d + t, 0.03),
              ],
              X,
              K.GARAGE,
            ),
              c.poly(
                [
                  o(e - 0.12, d + t, 0.05),
                  o(n + 0.12, d + t, 0.05),
                  o(n + 0.12, d + t + 0.17, 0.05),
                  o(e - 0.12, d + t + 0.17, 0.05),
                ],
                X,
                K.PLAIN,
              ));
            for (let r of [-1, 1])
              c.poly(
                [
                  o(r > 0 ? n : e - 0.12, d, 0.05),
                  o(r > 0 ? n + 0.12 : e, d, 0.05),
                  o(r > 0 ? n + 0.12 : e, d + t, 0.05),
                  o(r > 0 ? n : e - 0.12, d + t, 0.05),
                ],
                X,
                K.PLAIN,
              );
          }
          let m = d - 0.02;
          if (
            (c.face(
              [
                o(-n / 2, m, 0.02),
                o(n / 2, m, 0.02),
                o(n / 2, m, 0.6),
                o(-n / 2, m, 0.6),
              ],
              Se,
              K.PLAIN,
              [0, 1, 0],
            ),
            i)
          )
            for (let e of [-1, 1])
              c.box(
                a + u[0] * e * (n / 2 + 0.45) + l[0] * 0.08,
                d + z(1.75, t - 0.3),
                s + u[1] * e * (n / 2 + 0.45) + l[1] * 0.08,
                0.16,
                0.3,
                0.12,
                le(l[0], l[1]),
                Ee,
                K.LAMP,
              );
          (L(e, r - n / 2 - 0.5, r + n / 2 + 0.5, 0),
            L(e, r - n / 2 - 0.2, r + n / 2 + 0.2, -1),
            (R = { c: [a, s], w: n }));
        } else I.garageMiss.push([t.pts[0][0], t.pts[0][1], `room`]);
      } else I.garageMiss.push([t.pts[0][0], t.pts[0][1], `wall`]);
    }
    if (n.door) {
      let e = te(n.door, !0, 2.4) || te(n.door, !0, 6);
      if (e && e.e.L > 2.4) {
        let { e: t } = e,
          a = U(e.k, 0.9, t.L - 0.9),
          o = !1;
        for (let n of [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.2, -3.2]) {
          let r = U(e.k + n, 0.9, t.L - 0.9);
          if (
            !(ne.get(t) || []).some(
              ([e, t, n]) => n === 0 && r + 0.7 > e && r - 0.7 < t,
            ) &&
            t.top(r) >= D + 2.42
          ) {
            ((a = r), (o = !0));
            break;
          }
        }
        o
          ? (ht(c, t.a, t.t, t.n, a, D, { A: t.L / 2 }, r, i, g),
            L(t, a - 1.1, a + 1.1, 0))
          : I.doorMiss.push([n.door[0], n.door[1], `blocked or low`]);
      } else I.doorMiss.push([n.door[0], n.door[1], `wall`]);
    }
    for (let e of j) {
      let t = ee(e),
        n = ne.get(e) || [];
      if (m && t) {
        let t = n.filter(([, , e]) => e === -1).sort((e, t) => e[0] - t[0]),
          r = 0,
          i = (t, n) => {
            if (n - t < 0.2) return;
            let r = 0.04,
              i = D + 0.85,
              a = e.a[0] + e.t[0] * t + e.n[0] * r,
              o = e.a[1] + e.t[1] * t + e.n[1] * r,
              s = e.a[0] + e.t[0] * n + e.n[0] * r,
              l = e.a[1] + e.t[1] * n + e.n[1] * r;
            c.wall(
              a,
              o,
              s,
              l,
              $(a, o) - 0.05,
              $(s, l) - 0.05,
              i,
              i,
              h,
              K.STONE,
            );
          };
        for (let [e, n] of t) (i(r, B(r, e)), (r = B(r, n)));
        i(r, e.L);
      }
      let a = e.L > 2.4 ? B(1, H((e.L - 0.8) / 2.7)) : 0;
      for (let o = 0; o < 3; o++)
        for (let s = 0; s < a; s++) {
          let l = ((s + 0.5) * e.L) / a,
            u = D + o * 2.95 + 0.9,
            d = t && o === 0 && r() < 0.25 ? 1.6 : 0.95;
          if (n.some(([e, t, n]) => n === o && l + d / 2 > e && l - d / 2 < t))
            continue;
          let f = z(
            1.4,
            z(e.top(l - d / 2 - 0.1), e.top(l + d / 2 + 0.1)) - u - 0.3,
          );
          f < 0.85 ||
            (I.lod2.windows++,
            (!t && !i && s % 2) ||
              dt(
                c,
                [e.a[0] + e.t[0] * l, e.a[1] + e.t[1] * l],
                e.n,
                e.t,
                u,
                d,
                f,
                g,
              ));
        }
    }
    if (a && o.home.deck) {
      let [e, n, i, a] = o.home.deck,
        s = null;
      for (let t of j) {
        let r = (e - t.a[0]) * t.t[0] + (n - t.a[1]) * t.t[1],
          i = (e - t.a[0]) * t.n[0] + (n - t.a[1]) * t.n[1];
        r < 0 ||
          r > t.L ||
          i < 0.5 ||
          ((!s || ie(i - a / 2) < s.err) &&
            (s = { e: t, k: r, err: ie(i - a / 2) }));
      }
      s && mt(c, s.e, D, r, t, { k: s.k, dw: i, dd: a });
    } else if (i && M && r() < 0.5) {
      let e = j
        .filter((e) => e.n[0] * M[0] + e.n[1] * M[1] < -0.9 && e.L > 4)
        .sort((e, t) => t.L - e.L)[0];
      e && mt(c, e, D, r, t);
    }
    if (M)
      for (let e of j) {
        if (!ee(e)) continue;
        let a = H(i ? e.L / 1.6 : e.L / 3.2);
        for (let i = 0; i < a; i++) {
          let o = ((i + 0.5) * e.L) / a,
            s = e.a[0] + e.t[0] * o + e.n[0] * 0.95,
            c = e.a[1] + e.t[1] * o + e.n[1] * 0.95;
          if (
            (R && V(s - R.c[0], c - R.c[1]) < R.w / 2 + 1.1) ||
            (n.door && V(s - n.door[0], c - n.door[1]) < 1.3) ||
            De(s, c, t.pts) ||
            r() < 0.2
          )
            continue;
          let l = 0.55 + r() * 0.45;
          Ye(s, c, l * 0.6, { house: !0 }) &&
            !Je(s, c, 0.35) &&
            F.shrub.push([s, $(s, c) + l * 0.55, c, l, +(r() < 0.3)]);
        }
      }
    (N(t.pts),
      n.drive && _t(n, R, r, a),
      n.walk && vt(n.walk, D),
      a && ((ct.x = T[0].c[0]), (ct.z = T[0].c[1]), (ct.y = D)));
  }
  function mt(e, t, n, r, i, a = null) {
    let o = a ? a.dw : z(t.L * 0.6, 6.5),
      s = a ? a.dd : 3.6,
      c = a ? a.k : t.L * (0.3 + r() * 0.4),
      l = t.t,
      u = t.n,
      d = t.a[0] + l[0] * c + u[0] * (s / 2 + 0.35),
      f = t.a[1] + l[1] * c + u[1] * (s / 2 + 0.35);
    for (let [e, t] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
      [0, 0],
      [-1, 0],
      [1, 0],
      [0, 1],
    ]) {
      let n = d + (l[0] * e * o) / 2 + (u[0] * t * s) / 2,
        r = f + (l[1] * e * o) / 2 + (u[1] * t * s) / 2;
      if (De(n, r, i.pts)) return;
      if (t >= 0 && !Ye(n, r, 0.2)) {
        I.deckSkip++;
        return;
      }
    }
    let p = n - 0.18,
      m = Y(Q(r, Ce)),
      h = le(u[0], u[1]);
    e.box(d, p - 0.2, f, o, 0.2, s, h, m, K.WOOD);
    let g = $(d, f);
    for (let t of [-1, 1])
      for (let n of [-1, 1]) {
        let r = d + l[0] * t * (o / 2 - 0.15) + u[0] * n * (s / 2 - 0.15),
          i = f + l[1] * t * (o / 2 - 0.15) + u[1] * n * (s / 2 - 0.15),
          a = $(r, i) - 0.2;
        (p - a > 0.3 && e.box(r, a, i, 0.15, p - a, 0.15, h, m, K.PLAIN),
          n > 0 && e.box(r, p, i, 0.1, 0.95, 0.1, h, m, K.PLAIN));
      }
    let _ = (t, n, r, i) => {
        let a = V(r - t, i - n);
        (e.box(
          (t + r) / 2,
          p + 0.9,
          (n + i) / 2,
          0.08,
          0.06,
          a,
          le(r - t, i - n),
          m,
          K.PLAIN,
        ),
          e.box(
            (t + r) / 2,
            p + 0.12,
            (n + i) / 2,
            0.05,
            0.05,
            a,
            le(r - t, i - n),
            m,
            K.PLAIN,
          ));
        let o = H(a / 0.5);
        for (let a = 1; a < o; a++) {
          let s = a / o;
          e.box(
            W(t, r, s),
            p + 0.12,
            W(n, i, s),
            0.035,
            0.78,
            0.035,
            le(r - t, i - n),
            m,
            K.PLAIN,
          );
        }
      },
      v = [
        d - (l[0] * o) / 2 + (u[0] * s) / 2,
        f - (l[1] * o) / 2 + (u[1] * s) / 2,
      ],
      y = [
        d + (l[0] * o) / 2 + (u[0] * s) / 2,
        f + (l[1] * o) / 2 + (u[1] * s) / 2,
      ];
    if (
      (_(v[0], v[1], y[0], y[1]),
      _(v[0], v[1], v[0] - u[0] * (s - 0.1), v[1] - u[1] * (s - 0.1)),
      _(y[0], y[1], y[0] - u[0] * (s - 0.1), y[1] - u[1] * (s - 0.1)),
      g < p - 0.4)
    ) {
      let t = se((p - g) / 0.19),
        n = y[0] - u[0] * 0.6 + l[0] * 0.7,
        r = y[1] - u[1] * 0.6 + l[1] * 0.7;
      for (let i = 0; i < t; i++)
        e.box(
          n + l[0] * i * 0.27,
          p - ((i + 1) * (p - g)) / t,
          r + l[1] * i * 0.27,
          0.28,
          0.06,
          1,
          h,
          m,
          K.WOOD,
        );
    }
    let b = t.a[0] + l[0] * 0.6 + u[0] * 0.7,
      x = t.a[1] + l[1] * 0.6 + u[1] * 0.7;
    Ye(b, x, 0.45, { house: !0 }) &&
      !Je(b, x, 0.1) &&
      F.ac.push([b, $(b, x), x, h]);
  }
  function ht(e, t, n, r, i, a, o, s, c, l) {
    let u = t[0] + n[0] * i,
      d = t[1] + n[1] * i,
      f = (e, t, i) => [u + n[0] * e + r[0] * i, t, d + n[1] * e + r[1] * i],
      p = Y(Q(s, ye));
    if (
      (e.poly(
        [
          f(-0.5, a, 0.03),
          f(0.5, a, 0.03),
          f(0.5, a + 2.1, 0.03),
          f(-0.5, a + 2.1, 0.03),
        ],
        p,
        K.PLAIN,
      ),
      e.poly(
        [
          f(-0.64, a, 0.05),
          f(-0.5, a, 0.05),
          f(-0.5, a + 2.24, 0.05),
          f(-0.64, a + 2.24, 0.05),
        ],
        X,
        K.PLAIN,
      ),
      e.poly(
        [
          f(0.5, a, 0.05),
          f(0.64, a, 0.05),
          f(0.64, a + 2.24, 0.05),
          f(0.5, a + 2.24, 0.05),
        ],
        X,
        K.PLAIN,
      ),
      e.poly(
        [
          f(-0.64, a + 2.1, 0.05),
          f(0.64, a + 2.1, 0.05),
          f(0.64, a + 2.3, 0.05),
          f(-0.64, a + 2.3, 0.05),
        ],
        X,
        K.PLAIN,
      ),
      c)
    ) {
      e.poly(
        [
          f(-0.45, a + 1.55, 0.04),
          f(0.45, a + 1.55, 0.04),
          f(0.45, a + 2, 0.04),
          f(-0.45, a + 2, 0.04),
        ],
        Q(s, we),
        K.LIT,
      );
      let t = f(0.95, a + 1.75, 0.1);
      e.box(t[0], t[1], t[2], 0.17, 0.3, 0.14, le(r[0], r[1]), Ee, K.LAMP);
    }
    let m = $(u + r[0] * 1.6, d + r[1] * 1.6),
      h = 1.5,
      g = le(r[0], r[1]);
    e.box(
      u + (r[0] * h) / 2,
      m - 0.2,
      d + (r[1] * h) / 2,
      2.2,
      a - m + 0.2,
      h,
      g,
      Se,
      K.PLAIN,
    );
    let _ = B(0, se((a - m - 0.05) / 0.18));
    for (let t = 0; t < _; t++) {
      let n = a - ((t + 1) * (a - m)) / (_ + 1);
      e.box(
        u + r[0] * (1.65 + t * 0.3),
        m - 0.2,
        d + r[1] * (1.65 + t * 0.3),
        1.4,
        n - m + 0.2,
        0.3,
        g,
        Se,
        K.PLAIN,
      );
    }
    let v = s();
    if (!c || v < 0.25) return;
    let y = l.roof || Y(Q(s, ge));
    if (v < 0.62) {
      let t = a + 2.75;
      for (let n of [-1, 1]) {
        let r = f(n * 1.25, 0, 1.4000000000000001);
        e.box(r[0], a, r[2], 0.2, t - a, 0.2, g, X, K.PLAIN);
      }
      let i = f(-1.5, t, 1.6500000000000001),
        o = f(1.5, t, 1.6500000000000001),
        s = f(1.5, t, 0.02),
        c = f(-1.5, t, 0.02),
        l = f(0, t + 0.85, 1.6500000000000001),
        u = f(0, t + 0.85, 0.02),
        d = [r[0], 0, r[1]];
      (e.face([o, l, u, s], y, K.ROOF, [n[0], 1, n[1]]),
        e.face([l, i, c, u], y, K.ROOF, [-n[0], 1, -n[1]]),
        e.face([i, l, o], X, K.PLAIN, d),
        e.face([c, s, o, i], xe, K.PLAIN, [0, -1, 0]));
    } else {
      let t = z(o.A * 1.1, 4.2),
        i = a + 2.7,
        s = 1.9;
      e.box(
        u + (r[0] * s) / 2 + n[0] * 0,
        a - 0.15,
        d + (r[1] * s) / 2,
        t * 2,
        0.15,
        s,
        g,
        Y(0xbdb6a8),
        K.PLAIN,
      );
      for (let n = 0; n <= 3; n++) {
        let r = f(-t + 0.15 + (n * (2 * t - 0.3)) / 3, 0, 1.75);
        e.box(r[0], a, r[2], 0.2, i - a, 0.2, g, X, K.PLAIN);
      }
      let c = f(-t - 0.1, i, 2.05),
        l = f(t + 0.1, i, 2.05),
        p = f(t + 0.1, i + 0.6, 0.02),
        m = f(-t - 0.1, i + 0.6, 0.02);
      (e.face([c, l, p, m], y, K.ROOF, [0, 1, 0]),
        e.face([c, l, p, m], xe, K.PLAIN, [0, -1, 0]),
        e.face(
          [c, l, [l[0], l[1] - 0.18, l[2]], [c[0], c[1] - 0.18, c[2]]],
          X,
          K.PLAIN,
          [r[0], 0, r[1]],
        ));
    }
  }
  function gt(e, t, n) {
    let r = e.length;
    if (r < 2) return;
    let i = r - 1;
    for (; i > 0 && Be(e[i][0], e[i][1]) < 0.2;) i--;
    {
      let t = 0;
      for (let n = i + 1; n < r; n++)
        t += V(e[n][0] - e[n - 1][0], e[n][1] - e[n - 1][1]);
      ((I.mailAlong = I.mailAlong || []),
        t > 4 && I.mailAlong.push([e[i][0], e[i][1], +t.toFixed(1)]));
    }
    let a = e[i],
      o = e[B(0, i - 1)],
      s = V(a[0] - o[0], a[1] - o[1]) || 1,
      c = [(a[0] - o[0]) / s, (a[1] - o[1]) / s],
      l = [-c[1], c[0]],
      u = t[i][2] / 2,
      d = n() < 0.5 ? 1 : -1,
      f = H(n() * 4),
      p = [...F.light, ...F.hydrant],
      m = (e, t, n, r) => {
        let i = Be(e, t);
        return i < n ||
          i > r ||
          qe(Ue, e, t, 0.3) ||
          J(e, t, 0.3) ||
          qe(We, e, t, 0.25) ||
          qe(Ge, e, t, 0.2) ||
          Je(e, t, 0.6)
          ? !1
          : !p.some((n) => V(n[0] - e, n[2] - t) < 0.9) &&
              !F.mail.some((n) => V(n[0] - e, n[2] - t) < 0.7);
      };
    for (let [e, t] of [
      [0.35, 1.7],
      [1.7, 3.2],
    ])
      for (let n of [0, 0.3, 0.6, 1, 1.5, 2.1, 2.8])
        for (let r of [0.35, 0.6, 0.9, 1.3, 1.8])
          for (let i of [d, -d]) {
            let o = a[0] - c[0] * n + l[0] * i * (u + r),
              s = a[1] - c[1] * n + l[1] * i * (u + r);
            if (m(o, s, e, t)) {
              (F.mail.push([o, $(o, s), s, le(c[0], c[1]), f]), M(o, s, 0.25));
              return;
            }
          }
    let h = Be(a[0], a[1]) > 3 ? `no road at the mouth` : `no clear spot`;
    (I.mailMiss ||= {})[h] = (I.mailMiss[h] || 0) + 1;
  }
  function _t(e, t, n, r) {
    let i = e.drive;
    if (t && t.c && i.length > 1) {
      let e = i[0],
        n = i[1],
        r = V(n[0] - e[0], n[1] - e[1]) || 1,
        a = [-(n[1] - e[1]) / r, (n[0] - e[0]) / r],
        o = (t.c[0] - e[0]) * a[0] + (t.c[1] - e[1]) * a[1];
      ie(o) > 0.2 &&
        ie(o) < 3 &&
        (i = tt(i, 1).map(([e, t, n]) => {
          let r = B(0, 1 - n / 6) * o;
          return [e + a[0] * r, t + a[1] * r];
        }));
    }
    let a = e.dw ? e.dw[0] : t ? t.w + 0.7 : 3.6,
      o = e.dw ? e.dw[1] : r ? a : B(3.6, a - 1.6),
      s = 0;
    for (let e = 1; e < i.length; e++)
      s += V(i[e][0] - i[e - 1][0], i[e][1] - i[e - 1][1]);
    let c = 0,
      l = [];
    for (let e = 1; e < i.length; e++) {
      let t = i[e - 1],
        n = i[e],
        r = V(n[0] - t[0], n[1] - t[1]),
        a = B(1, se(r / 1.8));
      for (let i = e === 1 ? 0 : 1; i <= a; i++) {
        let e = i / a;
        l.push([W(t[0], n[0], e), W(t[1], n[1], e), c + r * e]);
      }
      c += r;
    }
    let u = k(i[0][0], i[0][1]).pave,
      d = l.map((e, t) => {
        let n = l[B(0, t - 1)],
          r = l[z(l.length - 1, t + 1)],
          i = r[0] - n[0],
          c = r[1] - n[1],
          u = V(i, c) || 1,
          d = -c / u,
          f = i / u,
          p = 1;
        if (t > 0 && t < l.length - 1) {
          let t = e[0] - n[0],
            r = e[1] - n[1],
            i = V(t, r) || 1;
          p = 1 / B(0.5, ie(d * (-r / i) + (t / i) * f));
        }
        let m =
          W(a, o, e[2] / s) + (e[2] > s - 2.2 ? (e[2] - (s - 2.2)) * 0.6 : 0);
        return [d * p, f * p, m];
      });
    ($e(u, l, d, 0.1, Se, q.PAVER, 2.2),
      ne.push({ line: l.map((e) => [e[0], e[1]]), w: d.map((e) => e[2]) }),
      ce(l, d));
    let f = (e) => {
      let t = e * s;
      for (let e = 1; e < l.length; e++)
        if (l[e][2] >= t || e === l.length - 1) {
          let n = l[e - 1],
            r = l[e],
            i = U((t - n[2]) / (r[2] - n[2] || 1), 0, 1);
          return {
            x: W(n[0], r[0], i),
            z: W(n[1], r[1], i),
            dir: le(r[0] - n[0], r[1] - n[1]),
            w: W(a, o, t / s),
          };
        }
      return { x: i[0][0], z: i[0][1], dir: 0, w: a };
    };
    if (!r && s > 7 && n() < 0.38) {
      let e = f(0.12 + n() * 0.22),
        t = e.w > 5.2 ? (n() < 0.5 ? -1 : 1) * z(1.3, e.w / 2 - 1.2) : 0,
        r = oe(e.dir) * t,
        i = -ae(e.dir) * t,
        a = ae(e.dir) * 2.5,
        o = oe(e.dir) * 2.5,
        s = n() < 0.5,
        c = H(n() * 8);
      !Je(e.x + r + a, e.z + i + o, 0.4) &&
        !Je(e.x + r - a, e.z + i - o, 0.4) &&
        !Je(e.x + r, e.z + i, 1) &&
        Be(e.x + r, e.z + i) > 1.2 &&
        (F.car.push([
          e.x + r,
          v(e.x + r, e.z + i) + 0.1,
          e.z + i,
          e.dir + (s ? Math.PI : 0),
          c,
        ]),
        M(e.x + r, e.z + i, 1.4));
    }
    if (!r && s > 8 && n() < 0.06)
      for (let e of [0.85, 0.75, 0.65]) {
        let t = f(e),
          r = n() < 0.5 ? 1 : -1,
          i = t.x + oe(t.dir) * r * (t.w / 2 + 0.6),
          a = t.z - ae(t.dir) * r * (t.w / 2 + 0.6);
        if (!(Be(i, a) < 1 || !Ye(i, a, 0.3, { drive: !0 }))) {
          (F.hoop.push([i, v(i, a), a, t.dir + Math.PI]), M(i, a, 0.2));
          break;
        }
      }
    if ((gt(l, d, n), n() < 0.5)) {
      let e = n() < 0.5 ? 1 : -1;
      e: for (let t of [1.6, 2.6, 3.6, 5])
        for (let n of [e, -e]) {
          let e = f(z(0.5, t / B(s, 1))),
            r = e.x + oe(e.dir) * n * (e.w / 2 + 0.5),
            i = e.z - ae(e.dir) * n * (e.w / 2 + 0.5);
          if (Ye(r, i, 0.35, { drive: !0 })) {
            F.bin.push([r, v(r, i), i, e.dir]);
            break e;
          }
        }
    }
  }
  function vt(e, t) {
    let n = k(e[0][0], e[0][1]).pave,
      r = [],
      i = 0;
    for (let t = 1; t < e.length; t++) {
      let n = e[t - 1],
        a = e[t],
        o = V(a[0] - n[0], a[1] - n[1]),
        s = B(1, se(o / 1.6));
      for (let e = t === 1 ? 0 : 1; e <= s; e++) {
        let t = e / s;
        r.push([W(n[0], a[0], t), W(n[1], a[1], t), i + o * t]);
      }
      i += o;
    }
    $e(
      n,
      r,
      nt(r, () => 1.15),
      0.12,
      Se,
      q.CONCRETE,
    );
  }
  function yt(e, t, n, r) {
    let i = n.parts[0],
      a = n.u,
      o = [-a[1], a[0]],
      s = i.a >= i.b,
      c = s ? a : o,
      l = s ? o : a,
      u = s ? i.a : i.b,
      d = s ? i.b : i.a,
      f = 1e9,
      p = -1e9;
    for (let e of t.pts) {
      let t = $(e[0], e[1]);
      ((f = z(f, t)), (p = B(p, t)));
    }
    let m = p + 0.12,
      h = m + U(t.h - d * 0.7, 2.2, 3.4),
      g = Y(r() < 0.5 ? Q(r, he) : Q(r, [9059120, 8022616, 7035466, 0x9a8f7e])),
      _ = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([e, t]) => [
        i.c[0] + c[0] * e * u + l[0] * t * d,
        i.c[1] + c[1] * e * u + l[1] * t * d,
      ]);
    (_.reduce((e, t, n) => {
      let r = _[(n + 1) % 4];
      return e + t[0] * r[1] - r[0] * t[1];
    }, 0) > 0 && _.reverse(),
      lt(e.body, e.body, _, m, h, g, K.SIDING, null),
      ut(
        e.body,
        i.c,
        c,
        l,
        u,
        d,
        h,
        U(d * 0.55, 0.8, 2.6),
        !1,
        n.rc == null ? Y(Q(r, ge)) : Y(n.rc),
        g,
        K.SIDING,
        0.25,
        0.2,
      ),
      N(_));
  }
  function bt(e, t, n, r) {
    let i = t.pts.slice();
    i.reduce((e, t, n) => {
      let r = i[(n + 1) % i.length];
      return e + t[0] * r[1] - r[0] * t[1];
    }, 0) > 0 && i.reverse();
    let a = -1e9;
    for (let e of i) a = B(a, $(e[0], e[1]));
    let o = a + 0.2,
      s = o + B(4.5, t.h * 0.9),
      l = Y(Q(n, [0xd8d2c4, 0xcfc6b2, 0xb8ad98, 0x9c8f80, 0xc9c5bd])),
      u = e.body;
    for (let e = 0; e < i.length; e++) {
      let t = i[e],
        r = i[(e + 1) % i.length],
        a = $(t[0], t[1]) - 0.3,
        c = $(r[0], r[1]) - 0.3;
      u.wall(t[0], t[1], r[0], r[1], a, c, s + 0.9, s + 0.9, l, K.PLAIN);
      let d = V(r[0] - t[0], r[1] - t[1]);
      if (d > 4) {
        let e = [(r[0] - t[0]) / d, (r[1] - t[1]) / d],
          i = [-e[1], e[0]];
        for (let r = o + 1; r + 1.6 < s; r += 3.6) {
          let a = (n, r) => [
            t[0] + e[0] * n + i[0] * 0.03,
            r,
            t[1] + e[1] * n + i[1] * 0.03,
          ];
          u.poly(
            [a(1, r), a(d - 1, r), a(d - 1, r + 1.5), a(1, r + 1.5)],
            n() < 0.5 ? Q(n, we) : Te,
            n() < 0.5 ? K.LIT : K.GLASS,
          );
        }
      }
    }
    let d = i.map((e) => new S(e[0], e[1])),
      f = c.triangulateShape(d, []),
      p = Y(r && r.rc != null ? r.rc : 7171692);
    for (let e of f) {
      let t = e.map((e) => [i[e][0], s, i[e][1]]);
      u.poly(ke(t) > 0 ? t : t.reverse(), p, K.PLAIN);
    }
    N(i);
  }
  let xt = new pe(),
    St = o.port?.zone || [];
  for (let e of o.water) {
    let t = { ...e, pts: e.pts.filter((e) => !De(e[0], e[1], St)) };
    if (!(t.pts.length < (t.kind === `stream` ? 2 : 3))) {
      if (t.kind === `stream`) {
        let e = t.pts;
        for (let t = 0; t < e.length - 1; t++) {
          let n = e[t],
            r = e[t + 1],
            i = r[0] - n[0],
            a = r[1] - n[1],
            o = V(i, a) || 1,
            s = [(-a / o) * 1.3, (i / o) * 1.3],
            c = z(n[2], v(n[0], n[1])) + 0.04,
            l = z(r[2], v(r[0], r[1])) + 0.04;
          if (
            (xt.quad(
              [n[0] - s[0], c, n[1] - s[1]],
              [n[0] + s[0], c, n[1] + s[1]],
              [r[0] + s[0], l, r[1] + s[1]],
              [r[0] - s[0], l, r[1] - s[1]],
              Y(3888720),
              0,
            ),
            Ae(t * 7 + 3) < 0.7)
          ) {
            let e = Ae(t * 13) < 0.5 ? 1 : -1,
              i = Ae(t * 5 + 1),
              a = W(n[0], r[0], i) + s[0] * e * 1.05,
              o = W(n[1], r[1], i) + s[1] * e * 1.05;
            F.rock.push([a, v(a, o), o, 0.25 + Ae(t) * 0.45, Ae(t * 3) * re]);
          }
        }
        for (let t = 0; t < e.length - 1; t += 1) {
          let n = e[t],
            r = null;
          if (
            (Re.near(n[0], n[1], (e, t, i, a) => {
              !r &&
                Ne(n[0], n[1], i, a) < Oe[e].w / 2 - 0.5 &&
                (r = { li: e, p: i, q: a });
            }),
            r && (t === 0 || !e[t - 1].culvert))
          ) {
            n.culvert = !0;
            let e = Oe[r.li],
              t = r.q[0] - r.p[0],
              i = r.q[1] - r.p[1],
              a = V(t, i) || 1,
              o = v(n[0], n[1]);
            for (let r of [-1, 1]) {
              let s = n[0] - (i / a) * r * (e.w / 2 + 0.6),
                c = n[1] + (t / a) * r * (e.w / 2 + 0.6);
              k(s, c).body.box(
                s,
                o - 1.4,
                c,
                4.2,
                1.5,
                0.35,
                le(-i, t),
                Y(0xa9a59c),
                K.PLAIN,
              );
            }
          }
        }
      } else {
        let e = t.pts,
          n = e.map((e) => new S(e[0], e[1])),
          r = c.triangulateShape(n, []),
          i = t.level + 0.06;
        for (let t of r) {
          let n = t.map((t) => [e[t][0], i, e[t][1]]);
          xt.poly(ke(n) > 0 ? n : n.reverse(), Y(3428687), 0);
        }
        for (let t = 0; t < e.length; t++) {
          let n = e[t],
            r = e[(t + 1) % e.length],
            a = V(r[0] - n[0], r[1] - n[1]);
          for (let e = 0; e < a; e += 2.2) {
            let t = e / a,
              o = W(n[0], r[0], t),
              s = W(n[1], r[1], t),
              c = Ae(H(o * 7 + s * 13));
            c < 0.55
              ? F.reed.push([o, i - 0.05, s, 0.7 + Ae(H(o * 3)) * 0.9, c * 40])
              : c < 0.7 && F.rock.push([o, i, s, 0.3 + c * 0.5, c * 30]);
          }
        }
      }
    }
  }
  let Ct = new i({
      vertexColors: !0,
      roughness: 0.08,
      metalness: 0.15,
      envMapIntensity: 1.1,
    }),
    wt = xt.mesh(Ct, `Ponds and the creek`);
  wt && g.add(wt);
  let Tt = Zt(),
    Et = [];
  for (let e of O.values()) {
    await checkpoint();
    let t = {
      cx: e.cx,
      cz: e.cz,
      body: e.body.mesh(C, `Houses`),
      detail: e.detail.mesh(C, `House details`),
      road: e.road.mesh(D, `Streets`),
      pave: e.pave.mesh(D, `Drives and walks`),
    };
    for (let e of [t.body, t.detail, t.road, t.pave]) e && g.add(e);
    Et.push(t);
  }
  await checkpoint();
  let Dt = new E();
  ((Dt.name = `Street furniture`), g.add(Dt));
  let Ot = new i({ vertexColors: !0, roughness: 0.7, metalness: 0.1 }),
    kt = new i({ color: 1118481, emissive: 0xffd49a, emissiveIntensity: 2.2 });
  function At(e, t, i, o, s) {
    if (!i.length) return null;
    let c = new a(e, t, i.length),
      l = new r(),
      u = new n(),
      d = new T(),
      f = new T(),
      p = new T(0, 1, 0);
    return (
      i.forEach((e, t) => {
        (o(e, f, u, d, p), l.compose(f, u, d), c.setMatrixAt(t, l));
      }),
      (c.name = s),
      (c.frustumCulled = !0),
      c.computeBoundingSphere(),
      Dt.add(c),
      c
    );
  }
  function jt(e, t) {
    let n = e.toNonIndexed(),
      r = n.attributes.position.count,
      i = new Float32Array(r * 3);
    me.set(t);
    for (let e = 0; e < r; e++)
      ((i[e * 3] = me.r), (i[e * 3 + 1] = me.g), (i[e * 3 + 2] = me.b));
    return (n.setAttribute(`color`, new b(i, 3)), n);
  }
  let Mt = (e) =>
    d.merge(
      e.map((e) => {
        e.index && (e = e.toNonIndexed());
        for (let t of Object.keys(e.attributes))
          [`position`, `normal`, `color`].includes(t) || e.deleteAttribute(t);
        return e;
      }),
    );
  (At(
    Mt([
      jt(new x(0.07, 0.11, 6.2, 8).translate(0, 3.1, 0), 3027508),
      jt(new f(0.08, 0.08, 1.4).translate(0, 6.05, 0.62), 3027508),
      jt(new x(0.22, 0.26, 0.5, 8).translate(0, 0.25, 0), 3027508),
    ]),
    Ot,
    F.light,
    ([e, t, n, r], i, a, o, s) => {
      (i.set(e, t, n), a.setFromAxisAngle(s, r), o.set(1, 1, 1));
    },
    `Street lights`,
  ),
    At(
      new x(0.28, 0.16, 0.22, 10).translate(0, 5.92, 1.32),
      kt,
      F.light,
      ([e, t, n, r], i, a, o, s) => {
        (i.set(e, t, n), a.setFromAxisAngle(s, r), o.set(1, 1, 1));
      },
      `Street lamps`,
    ));
  let Nt = Mt([
      jt(new f(0.1, 1.05, 0.1).translate(0, 0.52, 0), 3815992),
      jt(new f(0.24, 0.24, 0.5).translate(0, 1.15, 0), 0xffffff),
      jt(
        new x(0.12, 0.12, 0.5, 4, 1, !0, 0, Math.PI)
          .rotateX(Math.PI / 2)
          .rotateZ(-Math.PI / 2)
          .translate(0, 1.27, 0),
        0xffffff,
      ),
    ]),
    Pt = [2040356, 2764080, 0xe8e6e0, 2899514],
    Ft = At(
      Nt,
      Ot,
      F.mail,
      ([e, t, n, r], i, a, o, s) => {
        (i.set(e, t, n), a.setFromAxisAngle(s, r), o.set(1, 1, 1));
      },
      `Mailboxes`,
    );
  (Ft &&
    F.mail.forEach((e, t) => Ft.setColorAt(t, me.set(Pt[e[4] % Pt.length]))),
    At(
      Mt([
        jt(new x(0.13, 0.15, 0.7, 8).translate(0, 0.35, 0), 0xb8322a),
        jt(
          new y(0.15, 8, 4, 0, re, 0, Math.PI / 2).translate(0, 0.7, 0),
          0xd8d2c0,
        ),
        jt(
          new x(0.05, 0.05, 0.42, 6).rotateZ(Math.PI / 2).translate(0, 0.5, 0),
          0xb8322a,
        ),
      ]),
      Ot,
      F.hydrant,
      ([e, t, n, r], i, a, o, s) => {
        (i.set(e, t, n), a.setFromAxisAngle(s, r), o.set(1, 1, 1));
      },
      `Hydrants`,
    ));
  let It = new i({
      vertexColors: !1,
      color: 0xffffff,
      roughness: 0.95,
      flatShading: !0,
    }),
    Lt = At(
      new w(1, 0),
      It,
      F.shrub,
      ([e, t, n, r, i], a, o, s, c) => {
        (a.set(e, t, n),
          o.setFromAxisAngle(c, e * 3.1),
          s.set(r, r * (i ? 1.6 : 0.8), r));
      },
      `Shrubs`,
    );
  Lt &&
    F.shrub.forEach((e, t) =>
      Lt.setColorAt(
        t,
        me.set(e[4] ? 3099180 : [4942387, 5600824, 4152622, 6452026][t % 4]),
      ),
    );
  let Rt = Mt([
      jt(new f(1.8, 0.62, 4.5).translate(0, 0.55, 0), 0xffffff),
      jt(new f(1.58, 0.5, 2.3).translate(0, 1.1, -0.2), 0xffffff),
      jt(new f(1.6, 0.42, 2).translate(0, 1.1, -0.2), 1382942),
      jt(new f(1.4, 0.4, 2.36).translate(0, 1.08, -0.2), 1382942),
      ...[
        [-0.82, 1.4],
        [0.82, 1.4],
        [-0.82, -1.4],
        [0.82, -1.4],
      ].map(([e, t]) =>
        jt(
          new x(0.34, 0.34, 0.24, 7).rotateZ(Math.PI / 2).translate(e, 0.34, t),
          855310,
        ),
      ),
      jt(new f(1.5, 0.12, 0.05).translate(0, 0.75, 2.26), 0xfff2c8),
      jt(new f(1.5, 0.1, 0.05).translate(0, 0.78, -2.26), 9050644),
    ]),
    zt = [
      0xe8e8e6, 1842464, 9343894, 5988710, 7151134, 2307149, 0xbfc3c4, 3885630,
    ],
    Bt = At(
      Rt,
      Ot,
      F.car,
      ([e, t, n, r], i, a, o, s) => {
        (i.set(e, t, n), a.setFromAxisAngle(s, r), o.set(1, 1, 1));
      },
      `Parked cars`,
    );
  (Bt &&
    F.car.forEach((e, t) => Bt.setColorAt(t, me.set(zt[e[4] % zt.length]))),
    At(
      Mt([
        jt(new x(0.06, 0.07, 3.15, 8).translate(0, 1.57, 0), 2829873),
        jt(new f(1.5, 1, 0.05).translate(0, 3.1, 0.25), 0xf0f0ec),
        jt(
          new p(0.23, 0.02, 5, 14)
            .rotateX(Math.PI / 2)
            .translate(0, 3.05, 0.55),
          0xd2581e,
        ),
      ]),
      Ot,
      F.hoop,
      ([e, t, n, r], i, a, o, s) => {
        (i.set(e, t, n), a.setFromAxisAngle(s, r), o.set(1, 1, 1));
      },
      `Driveway hoops`,
    ),
    At(
      Mt([
        jt(new f(0.6, 1, 0.7).translate(0, 0.5, 0), 2968122),
        jt(new f(0.64, 0.06, 0.74).translate(0, 1.03, 0), 2240554),
      ]),
      Ot,
      F.bin,
      ([e, t, n, r], i, a, o, s) => {
        (i.set(e, t, n), a.setFromAxisAngle(s, r), o.set(1, 1, 1));
      },
      `Bins`,
    ),
    At(
      Mt([
        jt(new f(0.8, 0.75, 0.8).translate(0, 0.38, 0), 0xb8b8b2),
        jt(new x(0.3, 0.3, 0.03, 12).translate(0, 0.77, 0), 2763306),
      ]),
      Ot,
      F.ac,
      ([e, t, n, r], i, a, o, s) => {
        (i.set(e, t, n), a.setFromAxisAngle(s, r), o.set(1, 1, 1));
      },
      `A/C units`,
    ));
  let Vt = new i({ color: 7305790, roughness: 0.9, flatShading: !0 });
  At(
    new h(0.35, 1, 5).translate(0, 0.5, 0),
    Vt,
    F.reed,
    ([e, t, n, r, i], a, o, s, c) => {
      (a.set(e, t, n), o.setFromAxisAngle(c, i), s.set(1, r, 1));
    },
    `Reeds`,
  );
  let Ht = new i({ color: 9406331, roughness: 0.95, flatShading: !0 });
  At(
    new w(1, 0),
    Ht,
    F.rock,
    ([e, t, n, r, i], a, o, s, c) => {
      (a.set(e, t, n), o.setFromAxisAngle(c, i), s.set(r, r * 0.55, r * 0.8));
    },
    `Stones`,
  );
  let Ut = [{ type: `poly`, pts: o.land.map(([e, t]) => j(e, t)) }],
    Wt = Oe.map((e) => ({
      pts: e.pts.map(([e, t]) => j(e, t)),
      w: e.w,
    })).concat(
      st
        .filter((e) => e.drive)
        .map((e) => ({ pts: e.drive.map(([e, t]) => j(e, t)), w: 4.6 })),
    ),
    Gt = o.bulbs.map(([e, t, , n]) => ({ x: e + l.x, z: t + l.z, r: n })),
    Kt = (e, t) => v(e - l.x, t - l.z) + l.y,
    qt = (e, t) => {
      let n = e - l.x,
        r = t - l.z,
        i = Be(n, r) < 0 ? 0.072 : qe(He, n, r, -0.75) ? 0.1 : 0;
      return v(n, r) + l.y + i;
    },
    Jt =
      typeof matchMedia == `function`
        ? matchMedia(`(prefers-reduced-motion: reduce)`)
        : null,
    Yt = new T();
  Tt.play(0);
  function Xt(e, t, n) {
    if (n) {
      Yt.copy(n.position).sub(l);
      for (let e of Et) {
        let t = V(Yt.x - e.cx, Yt.z - e.cz) + B(0, Yt.y - 150) * 0.6;
        (e.detail && (e.detail.visible = t < 560),
          e.pave && (e.pave.visible = t < 820));
      }
      let e = 1e9;
      for (let t of Et) e = z(e, V(Yt.x - t.cx, Yt.z - t.cz));
      ((Dt.visible = e < 520 && Yt.y < 260),
        (Tt.group.visible = V(Yt.x - ct.x, Yt.z - ct.z) < 420));
    }
    (Jt && Jt.matches) || (Tt.group.visible && Tt.play(e));
  }
  return {
    group: g,
    walk: Ut,
    colliders: A,
    roads: Wt,
    paved: Gt,
    heightAt: qt,
    groundAt: Kt,
    update: Xt,
    home: { pos: new T(ct.x + l.x, ct.y + l.y, ct.z + l.z) },
    stats: {
      houses: st.filter((e) => e.k === `house`).length,
      tiles: Et.length,
    },
    props: F,
    audit: I,
    drawn: { drives: ne },
    pavedAt: (e, t, n = 0) =>
      Be(e, t) < n ||
      qe(Ue, e, t, n) ||
      J(e, t, n) ||
      qe(We, e, t, n) ||
      qe(Ge, e, t, n),
  };
  function Zt() {
    let r = o.home,
      i = r.toStreet,
      a = r.centre,
      c = new E();
    c.name = `Home games`;
    let l = r.yDrive ?? v(a[0] + i[0] * 16, a[1] + i[1] * 16),
      u = r.yBack ?? v(a[0] - i[0] * 24, a[1] - i[1] * 24);
    (c.position.set(a[0], l + 0.1, a[1]),
      (c.rotation.y = le(i[0], i[1])),
      g.add(c));
    let m = r.kbz ?? 0,
      h = new E();
    (h.position.set(0, u - l + 0.02, m), c.add(h));
    let b = u - l + 0.02,
      S = ze(c, _, b, m),
      C = 0xf4ecd6,
      w = 3161153,
      D = 2316122,
      O = 0xffc65c,
      k = (t, n, r, i, a, o = c) => {
        let s = new e(t, n);
        return (s.position.set(r, i, a), o.add(s), s);
      },
      A = (e, t, n, r, i, a, o, s = c) =>
        k(new f(i, a, o), d.mat.matte(e), t, r + a / 2, n, s),
      j = 17.74,
      N = 2.58,
      ee = 18.16;
    (k(new x(0.085, 0.085, 3.21, 10), d.mat.matte(w), 0, 1.6, 18.96),
      A(D, 0, 18.96, 0.01, 0.24, 1.3, 0.24),
      A(w, 0, 18.58, 2.9, 0.115, 0.16, 0.81));
    let P = d.mat.glass(0x9bced1, 0.32).clone();
    ((P.side = 0), k(new f(1.84, 1.17, 0.064), P, 0, 2.93, ee));
    for (let e of [-1, 1])
      (A(D, e * 0.93, ee, 2.31, 0.061, 1.24, 0.103),
        A(C, 0, ee, 2.9 + e * 0.59, 1.89, 0.063, 0.111));
    (A(O, 0, 18.04, 2.5500000000000003, 0.145, 0.066, 0.25),
      (k(new p(0.261, 0.023, 7, 32), d.mat.matte(O), 0, N, j).rotation.x =
        Math.PI / 2));
    let te = [];
    for (let e = 0; e < 12; e++)
      for (let t of [-1, 1]) {
        let r = (e * re) / 12,
          i = r + (t * re) / 12,
          a = new T(ae(r) * 0.256, 0, oe(r) * 0.256),
          o = new T(ae(i) * 0.167, -0.41, oe(i) * 0.167),
          s = o.clone().sub(a),
          c = new x(0.007, 0.007, s.length(), 4, 1, !0);
        (c.applyQuaternion(
          new n().setFromUnitVectors(new T(0, 1, 0), s.normalize()),
        ),
          te.push(c.translate(...a.lerp(o, 0.5).toArray())));
      }
    k(d.merge(te), d.mat.matte(C), 0, N, j);
    let F = k(new y(0.128, 18, 12), d.mat.matte(0xdb8637), 0, 0, 0),
      I = new p(0.127, 0.0048, 4, 24);
    k(
      d.merge([
        I,
        I.clone().rotateX(Math.PI / 2),
        I.clone().rotateY(Math.PI / 2),
      ]),
      d.mat.matte(w),
      0,
      0,
      0,
      F,
    );
    let ne = k(new y(0.169, 18, 12), d.mat.matte(0xd63520), 0, 0, 0, h),
      L = new t({ color: 0xe6dcb0 }),
      R = [
        [0, -12],
        [-8, -20],
        [0, -28],
        [8, -20],
      ],
      se = [];
    for (let e = 0; e < 4; e++) {
      let t = R[e],
        n = R[(e + 1) % 4],
        r = V(n[0] - t[0], n[1] - t[1]);
      (se.push(
        new s(0.1, r)
          .rotateX(-Math.PI / 2)
          .rotateY(le(n[0] - t[0], n[1] - t[1]))
          .translate((t[0] + n[0]) / 2, 0.02, (t[1] + n[1]) / 2),
      ),
        se.push(
          new f(0.57, 0.07, 0.57)
            .rotateY(Math.PI / 4)
            .translate(t[0], 0.035, t[1]),
        ));
    }
    (se.push(new f(0.66, 0.038, 0.25).translate(0, 0.019, -20)),
      k(
        d.merge(
          se
            .map((e) => (e.index ? e.toNonIndexed() : e))
            .map((e) => (e.deleteAttribute(`uv`), e)),
        ),
        L,
        0,
        0,
        0,
        h,
      ));
    let ce = [];
    for (let e of [-1, 1])
      ce.push(
        new s(0.066, 4.05)
          .rotateX(-Math.PI / 2)
          .translate(e * 1.49, 0.02, 16.12),
      );
    ce.push(new s(3.04, 0.07).rotateX(-Math.PI / 2).translate(0, 0.02, 14.1));
    for (let e = 0; e < 24; e++) {
      let t = (Math.PI * e) / 24,
        n = (Math.PI * (e + 1)) / 24,
        r = (t + n) / 2;
      ce.push(
        new s(1.5 * (n - t) + 0.01, 0.07)
          .rotateX(-Math.PI / 2)
          .rotateY(r - Math.PI / 2)
          .translate(1.495 * oe(r), 0.02, 14.1 - 1.495 * ae(r)),
      );
    }
    k(
      d.merge(ce.map((e) => (e.deleteAttribute(`uv`), e))),
      new t({ color: 0xf2efe6 }),
      0,
      0,
      0,
    );
    let K = [a[0] + i[0] * 18.96, a[1] + i[1] * 18.96];
    M(K[0], K[1], 0.2);
    let q = (e, t) => G(1 - ie(e) / t);
    function J(e, t, n, r, i, a, o, s, c) {
      e.position.set(W(n, a, t), W(r, o, t) + c * 4 * t * (1 - t), W(i, s, t));
    }
    function ue(e) {
      let t = F,
        n = (e + 3.75) % 7;
      (n < 1.8
        ? t.position.set(
            -2.05,
            0.152 + 0.86 * (1 - ((2 * ((n + 0.45) % 0.9)) / 0.9 - 1) ** 2),
            12.66,
          )
        : n < 2.44
          ? J(t, (n - 1.8) / 0.64, -2.05, 1.012, 12.66, 0.46, 1.02, 11.21, 0.27)
          : n < 3.2
            ? J(
                t,
                G((n - 2.44) / 0.76),
                0.46,
                1.02,
                11.21,
                0.46,
                1.63,
                11.21,
                -0.16,
              )
            : n < 4.55
              ? J(t, (n - 3.2) / 1.35, 0.46, 1.63, 11.21, 0, N, j, 2.23)
              : n < 4.91
                ? J(t, (n - 4.55) / 0.36, 0, N, j, 0.24, 0.152, 17.54, 0.17)
                : n < 5.61
                  ? J(
                      t,
                      (n - 4.91) / 0.7,
                      0.24,
                      0.152,
                      17.54,
                      1.22,
                      1.03,
                      16.57,
                      0.54,
                    )
                  : n < 6.18
                    ? J(
                        t,
                        (n - 5.61) / 0.57,
                        1.22,
                        1.03,
                        16.57,
                        1.29,
                        0.99,
                        16.05,
                        -0.09,
                      )
                    : J(
                        t,
                        (n - 6.18) / 0.82,
                        1.29,
                        0.99,
                        16.05,
                        -2.05,
                        1.012,
                        12.66,
                        0.46,
                      ),
        (t.rotation.x = -e * re * 0.86));
      let r = G((n - 1.4) / 0.45) - G((n - 2) / 1.45);
      (S(
        0,
        e,
        -2.36,
        12.52,
        0.78 + r * 1.36,
        0,
        n < 1.8 ? (1.012 - t.position.y) * 0.28 : 0,
        0,
        0,
        B(G((2.6 - n) / 0.48), G((n - 6.2) / 0.5)),
        t.position,
      ),
        S(
          1,
          e,
          0.49,
          10.88,
          -0.069 - 1.04 * q(n - 2.23, 0.88),
          0,
          0.45 * q(n - 2.87, 0.31),
          0.24 * q(n - 3.28, 0.34),
          0,
          G((n - 1.6) / 0.52) * G((4.1 - n) / 0.52),
          t.position,
        ));
      let i = G((n - 4.2) / 1.22) - G((n - 5.7) / 0.5);
      S(
        2,
        e,
        1.69 - i * 0.16,
        16.15 + i * 0.13,
        -2.32 + 1.52 * i,
        0,
        q(n - 5.29, 0.48) * 0.43,
        0,
        0,
        G((n - 4.82) / 0.44) * G((6.95 - n) / 0.57),
        t.position,
      );
    }
    let de = new T();
    function fe(e) {
      let t = ne,
        n = (e + 2.61) % 14;
      (n < 1
        ? J(t, G(n), 0.46, 1.01, -19.74, 0.34, 0.177, -19.47, 0.06)
        : n < 2.44
          ? J(t, (n - 1) / 1.44, 0.34, 0.177, -19.47, -0.07, 0.19, -12, 0)
          : n < 4.29
            ? J(
                t,
                (n - 2.44) / 1.85,
                -0.07,
                0.19,
                -12,
                -4.36,
                0.177,
                -29.1,
                4.19,
              )
            : n < 5.12
              ? J(
                  t,
                  (n - 4.29) / 0.83,
                  -4.36,
                  0.177,
                  -29.1,
                  -5.7,
                  0.177,
                  -33.44,
                  0.85,
                )
              : n < 5.88
                ? J(
                    t,
                    G((n - 5.12) / 0.76),
                    -5.7,
                    0.177,
                    -33.44,
                    -5.58,
                    1.08,
                    -33.47,
                    0,
                  )
                : n < 7.31
                  ? J(
                      t,
                      (n - 5.88) / 1.43,
                      -5.58,
                      1.08,
                      -33.47,
                      1.43,
                      1.14,
                      -29.06,
                      2.52,
                    )
                  : n < 8.09
                    ? J(
                        t,
                        G((n - 7.31) / 0.78),
                        1.43,
                        1.14,
                        -29.06,
                        1.59,
                        1.13,
                        -28.5,
                        -0.08,
                      )
                    : n < 9.64
                      ? J(
                          t,
                          (n - 8.09) / 1.55,
                          1.59,
                          1.13,
                          -28.5,
                          0.55,
                          1.05,
                          -20.36,
                          2.88,
                        )
                      : J(
                          t,
                          G((n - 9.64) / 1.3),
                          0.55,
                          1.05,
                          -20.36,
                          0.46,
                          1.01,
                          -19.74,
                          0,
                        ),
        de.copy(t.position),
        (de.y += b),
        (de.z += m));
      let r = G((n - 3.3) / 2) - G((n - 9.6) / 1.4);
      S(
        3,
        e,
        0.57,
        -20,
        -0.08 - r * 3.15,
        0,
        0.98 * q(n - 1.02, 0.68),
        0,
        0,
        B(G((1.82 - n) / 0.52), G((n - 8.6) / 0.61)),
        de,
      );
      let i = U((n - 2.67) / 10.48) * 4,
        a = z(3, H(i)),
        o = i - a,
        s = R[a],
        c = R[(a + 1) % 4],
        l = z(1, i * 10, (4 - i) * 10),
        u = G((o - 0.87) / 0.26) + G((o + 0.13) / 0.26) - 1,
        d =
          -Math.PI +
          (Math.PI / 4 - ((a + u) * Math.PI) / 2 + (a === 3 ? re : 0)) * l,
        f = G((2.82 - n) / 0.3) + G((n - 13.24) / 0.63);
      S(
        4,
        e,
        W(s[0], c[0], o),
        W(s[1], c[1], o) + f * 0.49,
        d,
        l,
        q(n - 2.18, 0.32) * 0.23,
        0,
        0.99 * q(n - 2.48, 0.28) - 0.64 * q(n - 2.13, 0.23),
        0,
        de,
      );
      let p = G((n - 2.54) / 2.55) - G((n - 6.23) / 3.52),
        h = G((n - 3.36) / 2.64) - G((n - 8.73) / 3.17),
        g = G((n - 2.48) / 2.88) - G((n - 6.4) / 4.25);
      (S(
        5,
        e,
        W(-10.2, -5.94, p),
        W(-27.4, -33.71, p),
        0.43 + 2.1 * q(n - 3.83, 1.34),
        4 * p * (1 - p),
        0.99 * q(n - 5.12, 0.6),
        0,
        0,
        q(n - 5.53, 1.37),
        de,
      ),
        S(
          6,
          e,
          W(6.3, 1.69, h),
          W(-26.7, -28.84, h),
          -0.27 - 2.06 * q(n - 6.6, 1.54),
          4 * h * (1 - h),
          0.18 * q(n - 7.5, 0.59),
          0,
          0,
          q(n - 7.64, 1.52),
          de,
        ),
        S(
          7,
          e,
          4.4 - 6.93 * g,
          -35.8 + 1.16 * g,
          -1.5 * g,
          4 * g * (1 - g),
          0.26 * g,
          0,
          0,
          0,
          de,
        ),
        S(
          8,
          e,
          -9.83 + g,
          -18.05 - g * 3.38,
          1.07 + 1.31 * g,
          3 * g * (1 - g),
          0.35 * g,
          0,
          0,
          0,
          de,
        ),
        S(
          9,
          e,
          9.53 - h * 0.76,
          -17.6 - 3.35 * h,
          -1.79 - 0.58 * h,
          3 * h * (1 - h),
          0.28 * h,
          0,
          0,
          0,
          de,
        ));
    }
    return {
      group: c,
      play(e) {
        (ue(e), fe(e));
      },
    };
  }
}
function ze(e, t, o, s = 0) {
  let c = new i({ roughness: 0.57, emissive: 1256491 }),
    u = new a(new x(1, 1, 1, t ? 8 : 5), c, 110),
    d = new a(new y(1, t ? 12 : 7, t ? 8 : 5), c, 80);
  ((u.name = `Players · limbs`), (d.name = `Players · heads, hands and shoes`));
  for (let t of [u, d])
    (t.instanceMatrix.setUsage(g), (t.frustumCulled = !1), e.add(t));
  let f = 2316122,
    p = [
      2072214, 0xe0a224, 4157352, 0xd8643f, 1477248, 0xc98a1c, 3104665,
      0xc9573a, 0xf7d74, 0xd99a2b,
    ],
    m = [
      0xe8c4a0, 0xc68e64, 9263675, 0xf1d2b6, 0xa8714d, 7292464, 0xdcb08a,
      0xb98262, 0xf0caa8, 0x9a6444,
    ],
    h = new r(),
    _ = new n(),
    v = new T(),
    b = new T(),
    S = new T(),
    C = new T(0, 1, 0),
    w = new l(),
    E,
    D,
    O,
    k,
    A,
    j,
    M,
    N,
    ee = !0;
  function P(e, t, n, r, i, a, o, s) {
    b.set((r - e) * N + (a - n) * M, i - t, (a - n) * N - (r - e) * M);
    let c = b.length();
    (S.set(O + e * N + n * M, t + A, k + n * N - e * M).addScaledVector(b, 0.5),
      _.setFromUnitVectors(C, b.normalize()),
      h.compose(S, _, v.set(o, c + 0.031, o)),
      u.setMatrixAt(E, h),
      ee && u.setColorAt(E, w.set(s)),
      E++);
  }
  function te(e, t, n, r, i, a, o) {
    (_.setFromAxisAngle(C, j),
      h.compose(
        S.set(O + e * N + n * M, t + A, k + n * N - e * M),
        _,
        v.set(r, i, a),
      ),
      d.setMatrixAt(D, h),
      ee && d.setColorAt(D, w.set(o)),
      D++);
  }
  return function (e, t, n, r, i, a, c, l, h, g, _) {
    (e || ((E = 0), (D = 0)),
      (O = n),
      (k = r + (e >= 3 ? s : 0)),
      (A = e >= 3 ? o : 0),
      (j = i),
      (M = ae(i)),
      (N = oe(i)));
    let v = e < 3 ? 0.018 : 0.008,
      y = t * 15 + e * 1.8,
      b = ae(y) * a,
      x = v + l,
      S = x + 0.689 - 0.268 * c + 0.012 * ae(3.6 * t + e) - ie(b) * 0.06,
      C = S + 0.371 - c * 0.062,
      w = a * 0.108 + c * 0.18,
      T = p[e],
      F = m[e];
    (P(0, S, 0, 0, C + 0.045, w, 0.075, T),
      P(-0.137, C, w, 0.137, C, w, 0.052, T),
      P(-0.076, S, 0, 0.076, S, 0, 0.046, f),
      te(0, C + 0.189, w + 0.02, 0.126, 0.132, 0.126, F),
      te(0, C + 0.215, w - 0.01, 0.13, 0.11, 0.13, 2760728));
    for (let e = -1; e <= 1; e += 2) {
      let t = e * 0.076,
        i = e > 0 ? h : 0,
        o = e * b * 0.283 + i * 0.46 - l * 0.42,
        s = x + 0.057 + B(0, -e * oe(y)) * a * 0.19 + i * i * 0.205,
        c = S - s,
        u = V(c, o),
        d = ce(B(0, 0.33 ** 2 - (u * u) / 4)) / B(0.01, u),
        p = o * 0.5 + d * c,
        m = (S + s) / 2 + d * o;
      (P(t, S, 0, t, m, p, 0.037, f),
        P(t, m, p, t, s, o, 0.034, F),
        te(t, s, o + 0.047, 0.056, 0.052, 0.107, 0xf4ecd6));
      let v = e * 0.139,
        E = e * 0.18,
        D = C - 0.36 + ie(b) * 0.14,
        O = w + 0.107 - e * b * 0.32;
      if (g > 0) {
        let t = _.x - n,
          i = _.z - r,
          a = t * N - i * M - v + e * 0.091,
          o = _.y - A - C - 0.044,
          s = t * M + i * N - w,
          c = z(1, 0.452 / (V(a, o, s) || 1));
        ((E = W(E, v + a * c, g)),
          (D = W(D, C + o * c, g)),
          (O = W(O, w + s * c, g)));
      }
      let k = (v + E) / 2 + e * 0.042,
        j = (C + D) / 2 - 0.066,
        ee = (w + O) / 2 - 0.081;
      (P(v, C, w, k, j, ee, 0.042, T),
        P(k, j, ee, E, D, O, 0.032, F),
        te(E, D, O, 0.046, 0.049, 0.046, F),
        te(t, m, p, 0.038, 0.04, 0.038, f));
    }
    e === 9 &&
      ((ee = !1),
      (u.instanceMatrix.needsUpdate = !0),
      (d.instanceMatrix.needsUpdate = !0),
      u.instanceColor && (u.instanceColor.needsUpdate = !0),
      d.instanceColor && (d.instanceColor.needsUpdate = !0));
  };
}
var Be = Math.PI * 2,
  {
    abs: Ve,
    min: He,
    max: Ue,
    sin: We,
    cos: Ge,
    hypot: Ke,
    floor: qe,
    ceil: Je,
    atan2: Ye,
  } = Math,
  Xe = (e, t, n) => e + (t - e) * n;
function Ze(e) {
  let t = (e * 9301 + 49297) >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return (
      (e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  };
}
var Qe = Y(0xf1eadb),
  $e = Y(0xd8c9ad),
  et = Y(0xc9b591),
  tt = Y(0xe6d6bb),
  nt = Y(2962230),
  rt = Y(2055002),
  it = Y(0xffc65c),
  at = Y(0x9fe8ec),
  ot = Y(0x9a7552),
  st = Y(7295544),
  ct = Y(5074484),
  $ = Y(0x9fb8c0),
  lt = Y(0xffd49a),
  ut = Y(8683642),
  dt = Y(0xa39886),
  ft = Y(0xaea595),
  pt = Y(9079175),
  mt = Y(0xe9e6dc);
async function ht({ data: o, at: s, terrain: c, kit: u, quality: d = `high` }) {
  let p = new E();
  ((p.name = `Port city`), p.position.copy(s));
  let g = Ze(42),
    _ = c.heightAt,
    [v, y, S] = o.port.link,
    C = o.port.quayY,
    D = o.port.zone,
    O = o.port.coastZ,
    k = new pe(),
    A = new pe(),
    j = new pe(!0),
    M = [],
    N = [],
    ee = [],
    P = (e) => v + e,
    te = (e, t) => [e + s.x, t + s.z],
    F = (e, t, n) => M.push({ type: `circle`, x: e + s.x, z: t + s.z, r: n }),
    I = (e, t, n, r) => [
      [e, t],
      [n, t],
      [n, r],
      [e, r],
    ],
    ne = (e) => M.push({ type: `poly`, pts: e.map(([e, t]) => te(e, t)) }),
    L = {
      tree: [],
      bollard: [],
      lamp: [],
      bench: [],
      boat: [],
      rock: [],
      pile: [],
      planter: [],
    },
    R = [0, 1, 0],
    re = (e, t, n, r, i, a, o, s, c, l = 0) => {
      l
        ? e.box((t + r) / 2, a, (n + i) / 2, r - t, o - a, i - n, l, s, c)
        : e.box((t + r) / 2, a, (n + i) / 2, r - t, o - a, i - n, 0, s, c);
    };
  function ie(e, t, n, r, i, a, o, s = 5, c = null) {
    let l = Ue(1, Je((n - e) / s)),
      u = Ue(1, Je((r - t) / s));
    for (let s = 0; s < u; s++)
      for (let d = 0; d < l; d++) {
        let f = e + ((n - e) * d) / l,
          p = e + ((n - e) * (d + 1)) / l,
          m = t + ((r - t) * s) / u,
          h = t + ((r - t) * (s + 1)) / u;
        if (
          (c && c((f + p) / 2, (m + h) / 2)) ||
          (!De((f + p) / 2, (m + h) / 2, D) && !De(f, m, D))
        )
          continue;
        let g = (e, t) => [e, _(e, t) + i, t];
        j.face([g(f, m), g(p, m), g(p, h), g(f, h)], a, o, R);
      }
  }
  function z(e, t, n, r, i, a = 0.09, o = pt, s = q.ASPHALT) {
    let c = Ke(n - e, r - t),
      l = Ue(1, Je(c / 5)),
      u = [((-(r - t) / c) * i) / 2, (((n - e) / c) * i) / 2];
    for (let i = 0; i < l; i++) {
      let c = i / l,
        d = (i + 1) / l,
        f = (i, o) => {
          let s = Xe(e, n, i) + u[0] * o,
            c = Xe(t, r, i) + u[1] * o;
          return [s, _(s, c) + a, c];
        };
      j.face([f(c, -1), f(c, 1), f(d, 1), f(d, -1)], o, s, R);
    }
  }
  function B(e, t, n, r, i, a, o = 0, s = mt) {
    let c = Ke(n - e, r - t),
      l = [(n - e) / c, (r - t) / c],
      u = [-l[1], l[0]],
      d = o || 5;
    for (let n = 0; n < c; n += d) {
      if (o && qe(n / d) % 2) continue;
      let r = He(c, n + d),
        f = (n, r) => {
          let o = e + l[0] * n + u[0] * (i + (r * a) / 2),
            s = t + l[1] * n + u[1] * (i + (r * a) / 2);
          return [o, _(o, s) + 0.11, s];
        };
      j.face([f(n, -1), f(n, 1), f(r, 1), f(r, -1)], s, q.PAINT, R);
    }
  }
  let ae = (e, t) => _(e, t),
    oe = (e, t, n, r) =>
      Ue(ae(e, t), ae(n, t), ae(e, r), ae(n, r), ae((e + n) / 2, (t + r) / 2)),
    V = (e, t, n, r) => He(ae(e, t), ae(n, t), ae(e, r), ae(n, r)),
    H = He(...D.map((e) => e[0])),
    se = Ue(...D.map((e) => e[0])),
    ce = Ue(...D.map((e) => e[1])),
    le = [
      I(P(-300), -606, P(-262), -536),
      I(P(196), -600, P(232), -540),
      I(P(-16), -524, P(16), -470),
    ];
  ie(H, -664, se, ce - 2, 0.05, ft, q.PAVER, 6, (e, t) =>
    le.some((n) => De(e, t, n)),
  );
  for (let e of le)
    ie(e[0][0], e[0][1], e[2][0], e[2][1], 0.06, ct, q.PAINT, 6);
  ie(P(-40), -646, P(40), -609, 0.1, dt, q.SETTS, 5);
  let U = o.land
      .filter((e) => e[0] >= H - 1 && e[0] <= se + 1 && e[1] < -655)
      .sort((e, t) => e[0] - t[0]),
    W = (e) => {
      for (let t = 0; t < U.length - 1; t++)
        if (e >= U[t][0] && e <= U[t + 1][0])
          return Xe(
            U[t][1],
            U[t + 1][1],
            (e - U[t][0]) / (U[t + 1][0] - U[t][0] || 1),
          );
      return O;
    };
  for (let e = H; e < se; e += 6) {
    let t = He(se, e + 6),
      n = W(e) + 0.6,
      r = W(t) + 0.6,
      i = (e, t) => [e, C + 0.12, t];
    (j.face([i(e, n), i(t, r), i(t, -664), i(e, -664)], dt, q.SETTS, R),
      k.face(
        [
          [e, C + 0.3, n - 0.6],
          [t, C + 0.3, r - 0.6],
          [t, -8, r - 0.6],
          [e, -8, n - 0.6],
        ],
        ut,
        K.STONE,
        [0, 0, -1],
      ),
      k.face(
        [
          [e, C + 0.3, n - 0.6],
          [e, C + 0.3, n + 0.3],
          [t, C + 0.3, r + 0.3],
          [t, C + 0.3, r - 0.6],
        ],
        Qe,
        K.RENDER,
        R,
      ));
    let a = (e + t) / 2;
    Ve(a - v) > 8 &&
      Ve(a - P(-62)) > 3 &&
      (A.box(e + 0.1, C + 0.3, W(e) + 0.05, 0.08, 1, 0.08, 0, nt, K.METAL),
      A.face(
        [
          [e, C + 1.25, W(e) + 0.05],
          [t, C + 1.25, W(t) + 0.05],
          [t, C + 1.33, W(t) + 0.05],
          [e, C + 1.33, W(e) + 0.05],
        ],
        nt,
        K.METAL,
        [0, 0, -1],
      ),
      A.face(
        [
          [e, C + 1.33, W(e) + 0],
          [t, C + 1.33, W(t) + 0],
          [t, C + 1.33, W(t) + 0.12],
          [e, C + 1.33, W(e) + 0.12],
        ],
        ot,
        K.WOOD,
        R,
      ));
  }
  for (let e = H + 9; e < se - 4; e += 18)
    Ve(e - v) < 40 ||
      (L.lamp.push([e, C + 0.12, W(e) + 2.2, 0]),
      F(e, W(e) + 2.2, 0.25),
      qe((e - H) / 18) % 2
        ? L.bench.push([e + 6, C + 0.12, W(e) + 3.4, Math.PI])
        : (L.planter.push([e + 6, C + 0.12, W(e) + 5.5, 1.5]),
          L.tree.push([e + 6, C + 0.7, W(e) + 5.5, 5.5 + g() * 2]),
          F(e + 6, W(e) + 5.5, 1.6)));
  let G = W(v) + 0.4,
    J = -752,
    ue = I(P(-5), J, P(5), G + 2);
  k.box(v, C - 0.55, (G + J) / 2, 10, 0.55, G - J, 0, Y(0xb9b2a5), K.PLAIN, !0);
  for (let e = -4.8; e < 5; e += 0.9)
    A.face(
      [
        [P(e), C + 0.02, J],
        [P(e + 0.82), C + 0.02, J],
        [P(e + 0.82), C + 0.02, G],
        [P(e), C + 0.02, G],
      ],
      e % 1.8 < 0.9 ? ot : st,
      K.WOOD,
      R,
    );
  for (let e = -750; e < G; e += 6)
    for (let t of [-1, 1]) L.pile.push([P(t * 4.6), -9, e, 0]);
  for (let e = -748; e < G - 6; e += 8)
    (L.bollard.push([P(4.5), C, e, 0]), L.bollard.push([P(-4.5), C, e, 0]));
  for (let e = -742; e < G - 4; e += 20)
    (L.lamp.push([P(-4.4), C, e, Math.PI / 2]), F(P(-4.4), e, 0.25));
  {
    let e = -756;
    for (let t = 0; t < 24; t++) {
      let n = (t / 24) * Be,
        r = ((t + 1) / 24) * Be;
      (k.face(
        [
          [v, C + 0.02, e],
          [v + Ge(n) * 7, C + 0.02, e + We(n) * 7],
          [v + Ge(r) * 7, C + 0.02, e + We(r) * 7],
        ],
        dt,
        K.STONE,
        R,
      ),
        k.face(
          [
            [v + Ge(n) * 7, C + 0.02, e + We(n) * 7],
            [v + Ge(r) * 7, C + 0.02, e + We(r) * 7],
            [v + Ge(r) * 7, -8, e + We(r) * 7],
            [v + Ge(n) * 7, -8, e + We(n) * 7],
          ],
          ut,
          K.STONE,
          [Ge(n + 0.13), 0, We(n + 0.13)],
        ),
        k.face(
          [
            [v + Ge(n) * 6.7, C + 0.05, e + We(n) * 6.7],
            [v + Ge(r) * 6.7, C + 0.05, e + We(r) * 6.7],
            [v + Ge(r) * 6.95, C + 0.05, e + We(r) * 6.95],
            [v + Ge(n) * 6.95, C + 0.05, e + We(n) * 6.95],
          ],
          it,
          K.GOLD,
          R,
        ));
    }
    (N.push(
      Array.from({ length: 16 }, (t, n) => [
        v + Ge((n / 16) * Be) * 7,
        e + We((n / 16) * Be) * 7,
      ]),
    ),
      ee.push(
        Array.from({ length: 16 }, (t, n) => [
          v + Ge((n / 16) * Be) * 7.6,
          e + We((n / 16) * Be) * 7.6,
        ]),
      ));
  }
  (N.push(ue), ee.push(I(P(-5.6), J, P(5.6), G + 2)));
  {
    let e = P(-62),
      t = W(e),
      n = t - 46;
    (k.box(
      e,
      m + 0.05,
      (t + n) / 2,
      3.2,
      0.5,
      t - n,
      0,
      Y(0xa79c8c),
      K.WOOD,
      !0,
    ),
      A.box(e, m + 0.5, t - 1.5, 1.6, 0.06, 3.5, 0, ot, K.WOOD));
    for (let t = 0; t < 6; t++)
      L.boat.push([
        e + (t % 2 ? 4.2 : -4.2),
        m,
        n + 6 + qe(t / 2) * 13,
        (t % 2 ? 0 : Math.PI) + (g() - 0.5) * 0.1,
        t,
      ]);
    ee.push(I(e - 9, n - 1, e + 9, t + 2));
  }
  let me = [
      [
        [P(-172), O + 4],
        [P(-180), -760],
        [P(-152), -800],
        [P(-96), -812],
      ],
      [
        [P(152), O + 4],
        [P(162), -765],
        [P(132), -805],
        [P(80), -815],
      ],
    ],
    he = [];
  me.forEach((e, t) => {
    let n = C + 0.6;
    for (let t = 0; t < e.length - 1; t++) {
      let [r, i] = e[t],
        [a, o] = e[t + 1],
        s = Ke(a - r, o - i),
        c = [(a - r) / s, (o - i) / s],
        l = [-c[1], c[0]],
        u = Je(s / 6);
      for (let e = 0; e < u; e++) {
        let t = e / u,
          s = (e + 1) / u,
          c = (e, t, n) => [Xe(r, a, e) + l[0] * t, n, Xe(i, o, e) + l[1] * t];
        k.face(
          [c(t, -3.5, n), c(t, 3.5, n), c(s, 3.5, n), c(s, -3.5, n)],
          Y(0xb5ab9b),
          K.STONE,
          R,
        );
        for (let e of [-1, 1])
          k.face(
            [
              c(t, e * 3.5, n),
              c(s, e * 3.5, n),
              c(s, e * 9.5, -7),
              c(t, e * 9.5, -7),
            ],
            ut,
            K.STONE,
            [l[0] * e, 0.6, l[1] * e],
          );
        for (let e of [-1, 1])
          if (g() < 0.8) {
            let n = (t + s) / 2,
              c = 1.2 + g() * 1.4;
            L.rock.push([
              Xe(r, a, n) + l[0] * e * (5.7 + g()),
              m + 0.2,
              Xe(i, o, n) + l[1] * e * (5.7 + g()),
              c,
              g() * Be,
            ]);
          }
      }
      let d = [
        [r - l[0] * 6.5, i - l[1] * 6.5],
        [a - l[0] * 6.5, o - l[1] * 6.5],
        [a + l[0] * 6.5, o + l[1] * 6.5],
        [r + l[0] * 6.5, i + l[1] * 6.5],
      ];
      (ee.push(d),
        N.push([
          [r - l[0] * 3.5, i - l[1] * 3.5],
          [a - l[0] * 3.5, o - l[1] * 3.5],
          [a + l[0] * 3.5, o + l[1] * 3.5],
          [r + l[0] * 3.5, i + l[1] * 3.5],
        ]));
    }
    let [r, i] = e[e.length - 1];
    (ee.push(
      Array.from({ length: 12 }, (e, t) => [
        r + Ge((t / 12) * Be) * 8,
        i + We((t / 12) * Be) * 8,
      ]),
    ),
      k.box(r, C + 0.6, i, 2.6, 7.5, 2.6, 0.3, Qe, K.RENDER),
      k.box(
        r,
        C + 4.6,
        i,
        2.7,
        1.1,
        2.7,
        0.3,
        Y(t === 0 ? 0xc4473a : 4165482),
        K.PLAIN,
      ),
      k.box(
        r,
        C + 8.1,
        i,
        1.6,
        1.4,
        1.6,
        0.3,
        Y(t === 0 ? 0xff6a55 : 8257456),
        K.LAMP,
      ),
      k.box(r, C + 9.5, i, 2, 0.25, 2, 0.3, nt, K.METAL),
      he.push([r, i]));
  });
  {
    let e = P(-34),
      t = P(34),
      n = -665,
      r = -645,
      i = C + 0.15,
      a = i + 7.2,
      o = a + 6.5;
    for (let [o, s] of [
      [e, P(-6)],
      [P(6), t],
    ]) {
      for (let [e, t, c] of [
        [n, n, -1],
        [r, r, 1],
      ])
        k.face(
          [
            [o, i - 0.3, e],
            [s, i - 0.3, t],
            [s, a, t],
            [o, a, e],
          ],
          $,
          K.CURTAIN,
          [0, 0, c],
        );
      (k.face(
        [
          [o, i - 0.3, n],
          [o, i - 0.3, r],
          [o, a, r],
          [o, a, n],
        ],
        Qe,
        K.RENDER,
        [-1, 0, 0],
      ),
        k.face(
          [
            [s, i - 0.3, n],
            [s, i - 0.3, r],
            [s, a, r],
            [s, a, n],
          ],
          Qe,
          K.RENDER,
          [1, 0, 0],
        ),
        ne(I(o, n, s, r)));
      for (let e = o + 2; e < s - 1; e += 4)
        for (let t of [-665.35, -644.65])
          A.box(e, i, t, 0.25, a - i, 0.7, 0, rt, K.METAL);
    }
    let s = (e) => {
      let t = (Math.PI * e) / 14;
      return [-667 + (24 * (1 - Ge(t))) / 2, a - 0.4 + (o - a) * We(t)];
    };
    for (let n = 0; n < 14; n++) {
      let [r, i] = s(n),
        [o, c] = s(n + 1);
      (k.face(
        [
          [e - 2, i, r],
          [t + 2, i, r],
          [t + 2, c, o],
          [e - 2, c, o],
        ],
        nt,
        K.METAL,
        [0, 1, (r + o) / 2 - -655 < 0 ? -1 : 1],
      ),
        k.face(
          [
            [e - 2, i - 0.3, r],
            [t + 2, i - 0.3, r],
            [t + 2, c - 0.3, o],
            [e - 2, c - 0.3, o],
          ],
          ot,
          K.WOOD,
          [0, -1, 0],
        ));
      for (let [n, s] of [
        [e - 2, -1],
        [t + 2, 1],
      ])
        k.face(
          [
            [n, a - 0.4, -655],
            [n, i, r],
            [n, c, o],
          ],
          $,
          K.CURTAIN,
          [s, 0, 0],
        );
    }
    let [c, l] = s(7);
    A.box((e + t) / 2, l + 0.02, c, t - e + 4, 0.12, 0.35, 0, it, K.GOLD);
    for (let e of [P(-6), P(6)])
      for (let t = n; t <= r; t += 5)
        A.box(e, i, t, 0.5, a - i - 0.4, 0.5, 0, Qe, K.RENDER);
  }
  {
    let e = v,
      t = -627,
      n = C + 0.12,
      r = (n, r, i, a, o, s, c = 36) => {
        for (let l = 0; l < c; l++) {
          let u = (l / c) * Be,
            d = ((l + 1) / c) * Be,
            f = (n, r, i) => [e + Ge(n) * r, i, t + We(n) * r];
          (k.face([f(u, r, i), f(d, r, i), f(d, r, a), f(u, r, a)], o, s, [
            Ge(u + 0.08),
            0,
            We(u + 0.08),
          ]),
            k.face([f(u, n, a), f(u, r, a), f(d, r, a), f(d, n, a)], o, s, R));
        }
      };
    r(7.2, 8, n, n + 0.55, Qe, K.RENDER);
    for (let r = 0; r < 36; r++) {
      let i = (r / 36) * Be,
        a = ((r + 1) / 36) * Be;
      A.face(
        [
          [e, n + 0.4, t],
          [e + Ge(i) * 7.2, n + 0.4, t + We(i) * 7.2],
          [e + Ge(a) * 7.2, n + 0.4, t + We(a) * 7.2],
        ],
        Y(3037788),
        K.GLASS,
        R,
      );
    }
    let i = [
      [-7, 0.6],
      [-3.6, -0.8],
      [-1.2, 0.9],
      [1.8, -0.4],
      [4.2, 1.1],
      [7, 0.2],
    ];
    for (let r = 0; r < i.length - 1; r++) {
      let [a, o] = i[r],
        [s, c] = i[r + 1],
        l = Ke(s - a, c - o),
        u = [(-(c - o) / l) * 0.09, ((s - a) / l) * 0.09];
      A.face(
        [
          [e + a - u[0], n + 0.43, t + o - u[1]],
          [e + a + u[0], n + 0.43, t + o + u[1]],
          [e + s + u[0], n + 0.43, t + c + u[1]],
          [e + s - u[0], n + 0.43, t + c - u[1]],
        ],
        it,
        K.GOLD,
        R,
      );
    }
    (r(0, 1.4, n + 0.4, n + 1.3, Qe, K.RENDER, 18),
      A.box(e, n + 1.3, t, 0.7, 0.12, 0.7, 0.4, at, K.LAMP),
      F(e, t, 8.2));
    for (let [e, t] of [
      [-30, -637],
      [30, -637],
      [-30, -616],
      [30, -616],
    ])
      (L.planter.push([P(e), n, t, 2.2]),
        L.tree.push([P(e), n + 0.75, t, 7 + g() * 2]),
        F(P(e), t, 2.3));
    for (let e of [-16, 16])
      for (let t of [-640, -614])
        L.bench.push([P(e), n, t, t < -627 ? 0 : Math.PI]);
    for (let [e, t] of [
      [-36, -626],
      [36, -626],
    ]) {
      let r = P(e);
      (k.box(r, n, t, 3.2, 2.6, 3.2, 0, ot, K.WOOD),
        k.box(r, n + 2.6, t, 3.8, 0.18, 3.8, 0, rt, K.METAL),
        A.box(
          r + (e < 0 ? 1.62 : -1.62),
          n + 1,
          t,
          0.04,
          1.2,
          2.4,
          0,
          lt,
          K.LIT,
        ),
        ne(I(r - 1.7, t - 1.7, r + 1.7, t + 1.7)));
    }
  }
  let ge = [],
    _e = (e, t) => ge.push({ pts: e.map(([e, t]) => te(e, t)), w: t }),
    ve = -604,
    ye = -530,
    be = y - 7;
  (z(P(-262), ve, P(118), ve, 10),
    B(P(-262), ve, P(-24), ve, 0, 0.12, 3),
    B(P(24), ve, P(118), ve, 0, 0.12, 3),
    _e(
      [
        [P(-262), ve],
        [P(118), ve],
      ],
      10,
    ),
    z(P(-252), ye, P(200), ye, 10),
    B(P(-252), ye, P(-14), ye, 0, 0.12, 3),
    B(P(14), ye, P(200), ye, 0, 0.12, 3),
    _e(
      [
        [P(-252), ye],
        [P(200), ye],
      ],
      10,
    ));
  let X = ve,
    xe = be;
  for (let e of [-1, 1])
    (z(P(e * 6.2), -609, P(e * 6.2), xe, 8.4),
      B(P(e * 6.2), X, P(e * 6.2), xe, e * 3.9, 0.12, 0),
      B(P(e * 6.2), X, P(e * 6.2), xe, -e * 3.9, 0.12, 0));
  for (let e = -602; e < xe - 2; e += 5) {
    let t = (e, t) => [e, _(e, t) + 0.25, t];
    j.face(
      [
        t(P(-2), e),
        t(P(2), e),
        t(P(2), He(xe - 2, e + 5)),
        t(P(-2), He(xe - 2, e + 5)),
      ],
      ct,
      q.PAINT,
      R,
    );
    for (let t of [-1, 1])
      k.face(
        [
          [P(t * 2), _(P(t * 2), e) + 0.25, e],
          [P(t * 2), _(P(t * 2), e + 5) + 0.25, He(xe - 2, e + 5)],
          [P(t * 2), _(P(t * 2), e + 5) - 0.1, He(xe - 2, e + 5)],
          [P(t * 2), _(P(t * 2), e) - 0.1, e],
        ],
        Qe,
        K.RENDER,
        [t, 0, 0],
      );
  }
  for (let e = -596; e < xe - 6; e += 14)
    (L.tree.push([v, _(v, e) + 0.25, e, 7.5 + g() * 2]),
      qe((e - X) / 14) % 2 &&
        (L.lamp.push([v + 0.9, _(v, e) + 0.25, e + 7, Math.PI / 2]),
        L.lamp.push([v - 0.9, _(v, e) + 0.25, e + 7, -Math.PI / 2])),
      F(v, e, 1));
  (M.push({
    type: `poly`,
    pts: I(P(-2), -602, P(2), xe - 2).map(([e, t]) => te(e, t)),
  }),
    _e(
      [
        [P(-6.2), X],
        [P(-6.2), y],
      ],
      8.4,
    ),
    _e(
      [
        [P(6.2), X],
        [P(6.2), y],
      ],
      8.4,
    ));
  for (let e = -590; e < xe - 8; e += 22)
    for (let t of [-1, 1])
      (L.lamp.push([
        P(t * 13),
        _(P(t * 13), e),
        e,
        t > 0 ? -Math.PI / 2 : Math.PI / 2,
      ]),
        F(P(t * 13), e, 0.25),
        L.planter.push([P(t * 15), _(P(t * 15), e + 11), e + 11, 1.3]),
        L.tree.push([
          P(t * 15),
          _(P(t * 15), e + 11) + 0.6,
          e + 11,
          6 + g() * 2,
        ]),
        F(P(t * 15), e + 11, 1.4));
  let Z = [P(48), -662, P(116), -612];
  z((Z[0] + Z[2]) / 2, Z[1] + 2, (Z[0] + Z[2]) / 2, Z[3] + 8, Z[2] - Z[0], 0.1);
  for (let e = Z[0] + 3; e <= Z[2] - 3; e += 2.8)
    for (let [t, n] of [
      [Z[1] + 2, Z[1] + 7.5],
      [Z[1] + 22, Z[1] + 27.5],
      [Z[1] + 33, Z[1] + 38.5],
    ]) {
      let r = (e, t) => [e, _(e, t) + 0.13, t];
      j.face(
        [r(e - 0.06, t), r(e + 0.06, t), r(e + 0.06, n), r(e - 0.06, n)],
        mt,
        q.PAINT,
        R,
      );
    }
  _e(
    [
      [(Z[0] + Z[2]) / 2, Z[1] + 2],
      [(Z[0] + Z[2]) / 2, ve],
    ],
    Z[2] - Z[0],
  );
  let Se = [P(60), -638],
    Ce = [P(44), -668],
    we;
  {
    let [e, t] = Ce,
      n = C + 0.12;
    for (let r = 0; r < 11; r++) {
      let i = n + (44 * r) / 11,
        a = n + (44 * (r + 1)) / 11,
        o = Xe(7, 3.6, r / 11),
        s = Xe(7, 3.6, (r + 1) / 11),
        c = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ];
      for (let n = 0; n < 4; n++) {
        let l = c[n],
          u = c[(n + 1) % 4],
          d = [
            [e + (l[0] * o) / 2, i, t + (l[1] * o) / 2],
            [e + (u[0] * o) / 2, i, t + (u[1] * o) / 2],
            [e + (u[0] * s) / 2, a, t + (u[1] * s) / 2],
            [e + (l[0] * s) / 2, a, t + (l[1] * s) / 2],
          ],
          f = [(l[0] + u[0]) / 2, 0, (l[1] + u[1]) / 2];
        k.face(d, r % 3 == 2 ? ot : Qe, r % 3 == 2 ? K.WOOD : K.RENDER, f);
      }
      let l = o * 0.14,
        u = s * 0.14;
      A.face(
        [
          [e - l, i + 0.3, t - o / 2 - 0.03],
          [e + l, i + 0.3, t - o / 2 - 0.03],
          [e + u, a - 0.3, t - s / 2 - 0.03],
          [e - u, a - 0.3, t - s / 2 - 0.03],
        ],
        Y(6273216),
        K.LIT,
        [0, 0, -1],
      );
    }
    let r = n + 44;
    (k.box(e, r, t, 5, 0.4, 5, 0, nt, K.METAL),
      k.box(e, r + 0.4, t, 3, 3.2, 3, Math.PI / 4, Y(7325903), K.LAMP),
      k.box(e, r + 3.6, t, 4.4, 0.35, 4.4, Math.PI / 4, it, K.GOLD));
    for (let n = 0; n < 8; n++) {
      let i = (n / 8) * Be;
      A.box(
        e + Ge(i) * 1.9,
        r + 3.95,
        t + We(i) * 1.9,
        0.12,
        2.2 - (n % 2) * 0.8,
        0.12,
        i,
        it,
        K.GOLD,
      );
    }
    ((we = new T(e + s.x, r + 3 + s.y, t + s.z)),
      ne(I(e - 3.6, t - 3.6, e + 3.6, t + 3.6)));
  }
  let Te = [
      [-286, -660, -214, -612, 6, `curtain`],
      [-204, -660, -128, -612, 7, `band`],
      [-120, -660, -46, -612, 5, `louvre`],
      [124, -660, 214, -612, 6, `band`],
      [-252, -596, -184, -540, 5, `louvre`],
      [-174, -596, -100, -540, 6, `curtain`],
      [-90, -596, -20, -540, 5, `band`],
      [20, -596, 96, -540, 6, `band`],
      [106, -596, 188, -540, 4, `curtain`],
      [-246, -522, -150, -462, 4, `band`],
      [-140, -522, -24, -462, 3, `louvre`],
      [24, -522, 104, -462, 3, `curtain`],
      [114, -522, 196, -462, 4, `band`],
    ],
    Ee = [Qe, tt, $e, et, Y(0xe9e2d2)];
  Te.forEach(([e, t, n, r, i, a], o) => {
    let s = P(e),
      c = P(n),
      l = Ze(o * 7 + 3),
      u = oe(s, t, c, r) + 0.12,
      d = V(s, t, c, r) - 0.4,
      f = Ee[qe(l() * Ee.length)],
      p = 4.4,
      m = 3.3,
      h = (e, t, n, r, i, a, o, s, c = k) => {
        (c.face(
          [
            [e, i, t],
            [n, i, t],
            [n, a, t],
            [e, a, t],
          ],
          o,
          s,
          [0, 0, -1],
        ),
          c.face(
            [
              [n, i, r],
              [e, i, r],
              [e, a, r],
              [n, a, r],
            ],
            o,
            s,
            [0, 0, 1],
          ),
          c.face(
            [
              [e, i, r],
              [e, i, t],
              [e, a, t],
              [e, a, r],
            ],
            o,
            s,
            [-1, 0, 0],
          ),
          c.face(
            [
              [n, i, t],
              [n, i, r],
              [n, a, r],
              [n, a, t],
            ],
            o,
            s,
            [1, 0, 0],
          ));
      };
    (h(s, t, c, r, d, u, ut, K.STONE),
      h(s + 0.8, t + 0.8, c - 0.8, r - 0.8, u, u + p, $, K.CURTAIN));
    for (let e = s; e <= c + 0.01; e += (c - s) / Ue(2, qe((c - s) / 7)))
      for (let n of [t, r])
        A.box(e, u, n + (n === t ? 0.4 : -0.4), 0.8, p, 0.8, 0, f, K.RENDER);
    for (let [e, n] of [
      [t, -1],
      [r, 1],
    ])
      (A.face(
        [
          [s + 1, u + 3.4, e + n * 2.2],
          [c - 1, u + 3.4, e + n * 2.2],
          [c - 1, u + 3.9, e + n * 0.8],
          [s + 1, u + 3.9, e + n * 0.8],
        ],
        rt,
        K.METAL,
        [0, 1, 0],
      ),
        A.face(
          [
            [s + 1, u + 3.4, e + n * 2.2],
            [c - 1, u + 3.4, e + n * 2.2],
            [c - 1, u + 3.9, e + n * 0.8],
            [s + 1, u + 3.9, e + n * 0.8],
          ],
          rt,
          K.METAL,
          [0, -1, 0],
        ));
    re(k, s - 0.2, t - 0.2, c + 0.2, r + 0.2, u + p, u + p + 0.35, nt, K.METAL);
    let g = u + p + 0.35,
      _ = 4 + qe(l() * 3),
      v = l() < 0.5 ? 3 : 0,
      y = v ? 0 : 3;
    for (let e = 0; e < i - 1; e++) {
      let n = +(e >= i - 3 && i > 3),
        o = s + 0.5 + n * y,
        u = c - 0.5 - n * v,
        d = t + 0.5 + n * _,
        p = r - 0.5,
        b = g,
        x = g + m;
      if (a === `band`) {
        if (
          (h(o, d, u, p, b, b + 0.9, f, K.RENDER),
          h(
            o + 0.05,
            d + 0.05,
            u - 0.05,
            p - 0.05,
            b + 0.9,
            b + 2.7,
            $,
            K.CURTAIN,
          ),
          h(o, d, u, p, b + 2.7, x, f, K.RENDER),
          e % 2 == 0)
        )
          for (let e = o + 3; e < u - 5; e += 9)
            (A.box(e + 2, b, d - 1.6, 4.2, 0.2, 1.6, 0, f, K.RENDER),
              A.face(
                [
                  [e, b + 0.2, d - 1.6],
                  [e + 4.2, b + 0.2, d - 1.6],
                  [e + 4.2, b + 1.25, d - 1.6],
                  [e, b + 1.25, d - 1.6],
                ],
                $,
                K.GLASS,
                [0, 0, -1],
              ));
      } else if (a === `curtain`) {
        h(o + 1.2, d, u - 1.2, p, b, x, $, K.CURTAIN);
        for (let e of [o, u - 1.2])
          h(e, d - 0.15, e + 1.2, p + 0.15, b, x, f, K.RENDER);
        h(o, d - 0.2, u, p + 0.2, x - 0.35, x, f, K.RENDER, A);
      } else {
        h(o, d, u, p, b, x, $, K.CURTAIN);
        for (let e = o + 0.6; e < u - 0.3; e += 1.25)
          for (let [t, n] of [
            [d, -1],
            [p, 1],
          ])
            A.box(e, b, t + n * 0.35, 0.16, m, 0.55, 0, ot, K.WOOD);
      }
      if (((g = x), n && e === i - 3))
        for (let e = o + 1; e < u - 1; e += 2.5)
          (A.box(e + 1, b, t + 0.9, 2.2, 0.7, 0.9, 0, nt, K.METAL),
            L.tree.push([e + 1, b + 0.7, t + 0.9, 1.6 + l() * 1.2]));
    }
    let b = s + 0.5 + (i > 3 ? y : 0),
      x = c - 0.5 - (i > 3 ? v : 0),
      S = t + 0.5 + (i > 3 ? _ : 0),
      C = r - 0.5;
    (k.face(
      [
        [b, g, S],
        [b, g, C],
        [x, g, C],
        [x, g, S],
      ],
      Y(8092276),
      K.PLAIN,
      R,
    ),
      h(b - 0.15, S - 0.15, x + 0.15, C + 0.15, g, g + 1, nt, K.METAL));
    let w = Xe(b, x, 0.55);
    k.face(
      [
        [b + 1, g + 0.25, S + 1],
        [b + 1, g + 0.25, C - 1],
        [w, g + 0.25, C - 1],
        [w, g + 0.25, S + 1],
      ],
      ct,
      K.PLAIN,
      R,
    );
    for (let e = 0; e < 4; e++)
      L.tree.push([
        Xe(b + 3, w - 3, l()),
        g + 0.25,
        Xe(S + 3, C - 3, l()),
        2.5 + l() * 2.5,
      ]);
    for (let e = w + 2; e < x - 2; e += 2.6)
      A.face(
        [
          [e, g + 0.6, S + 2],
          [e, g + 0.6, C - 2],
          [e + 1.9, g + 1.4, C - 2],
          [e + 1.9, g + 1.4, S + 2],
        ].reverse(),
        Y(1911354),
        K.METAL,
        [0.4, 1, 0],
      );
    for (let e = S + 2; e < C - 2; e += 1.6)
      A.box((b + w) / 2, g + 2.9, e, w - b - 3, 0.12, 0.16, 0, ot, K.WOOD);
    for (let e of [b + 1.6, w - 1.6])
      for (let t of [S + 1.6, C - 1.6])
        A.box(e, g + 0.25, t, 0.18, 2.7, 0.18, 0, ot, K.WOOD);
    if (o % 4 == 1) {
      let e = c - 0.5,
        n = u + p + 0.4;
      for (; n < g - 0.6;) {
        let r = He(g - 0.4, n + 2 + l() * 2.5),
          i = e - 0.4 - l() * 1.6;
        (A.face(
          [
            [e - 0.06, n, t + 0.45],
            [e + 0.06, n, t + 0.45],
            [i + 0.06, r, t + 0.45],
            [i - 0.06, r, t + 0.45],
          ],
          it,
          K.GOLD,
          [0, 0, -1],
        ),
          (e = i),
          (n = r));
      }
    }
    ne(I(s, t, c, r));
  });
  let Oe = new i({ vertexColors: !0, roughness: 0.6, metalness: 0.2 }),
    ke = (e, t) => {
      let n = e.index ? e.toNonIndexed() : e,
        r = n.attributes.position.count,
        i = new Float32Array(r * 3),
        a = new l(t);
      for (let e = 0; e < r; e++)
        ((i[e * 3] = a.r), (i[e * 3 + 1] = a.g), (i[e * 3 + 2] = a.b));
      return (
        n.setAttribute(`color`, new b(i, 3)),
        n.attributes.uv && n.deleteAttribute(`uv`),
        n
      );
    },
    Ae = (e, t, i, o, s) => {
      if (!i.length) return null;
      let c = new a(e, t, i.length),
        l = new r(),
        u = new n(),
        d = new T(),
        f = new T(),
        m = new T(0, 1, 0);
      return (
        i.forEach((e, t) => {
          (o(e, d, u, f, m), c.setMatrixAt(t, l.compose(d, u, f)));
        }),
        (c.name = s),
        c.computeBoundingSphere(),
        p.add(c),
        c
      );
    },
    je = ([e, t, n, r], i, a, o, s) => {
      (i.set(e, t, n), a.setFromAxisAngle(s, r || 0), o.set(1, 1, 1));
    };
  (Ae(
    u.merge([
      ke(new x(0.06, 0.09, 4.6, 8).translate(0, 2.3, 0), 2962230),
      ke(new f(0.1, 0.1, 0.9).translate(0, 4.55, 0.4), 2962230),
    ]),
    Oe,
    L.lamp,
    je,
    `Port lamps`,
  ),
    Ae(
      new x(0.22, 0.14, 0.18, 10).translate(0, 4.45, 0.82),
      new i({ color: 1118481, emissive: 0xffd49a, emissiveIntensity: 2.2 }),
      L.lamp,
      je,
      `Port lamp heads`,
    ),
    Ae(
      u.merge([
        ke(new x(0.18, 0.22, 0.6, 10).translate(0, 0.3, 0), 2962230),
        ke(new x(0.26, 0.26, 0.08, 10).translate(0, 0.62, 0), 2962230),
      ]),
      Oe,
      L.bollard,
      je,
      `Bollards`,
    ),
    Ae(
      u.merge([
        ke(new f(1.8, 0.08, 0.5).translate(0, 0.45, 0), 0x9a7552),
        ke(new f(1.8, 0.45, 0.06).translate(0, 0.75, -0.24), 0x9a7552),
        ke(new f(0.08, 0.45, 0.45).translate(-0.8, 0.22, 0), 2962230),
        ke(new f(0.08, 0.45, 0.45).translate(0.8, 0.22, 0), 2962230),
      ]),
      Oe,
      L.bench,
      je,
      `Benches`,
    ),
    Ae(
      u.merge([
        ke(new x(1, 1, 0.75, 16).translate(0, 0.375, 0), 0xd8c9ad),
        ke(new x(0.92, 0.92, 0.04, 16).translate(0, 0.74, 0), 4010534),
      ]),
      Oe,
      L.planter,
      ([e, t, n, r], i, a, o) => {
        (i.set(e, t, n), a.identity(), o.set(r, 1, r));
      },
      `Planters`,
    ),
    Ae(
      new x(0.5, 0.6, 1, 8).translate(0, 0.5, 0),
      new i({ color: 5917242, roughness: 0.9 }),
      L.pile,
      ([e, t, n], r, i, a) => {
        (r.set(e, t, n), i.identity(), a.set(1, C - 0.5 - t, 1));
      },
      `Piles`,
    ));
  let Q = Ae(
    new w(1, 1),
    new i({ color: 0xffffff, roughness: 0.95, flatShading: !0 }),
    L.tree,
    ([e, t, n, r], i, a, o, s) => {
      (i.set(e, t + r * 0.68, n),
        a.setFromAxisAngle(s, e),
        o.set(r * 0.34, r * 0.32, r * 0.34));
    },
    `Port trees`,
  );
  if (Q) {
    let e = new l();
    L.tree.forEach((t, n) =>
      Q.setColorAt(n, e.set([5208634, 6128960, 4616250, 7047749][n % 4])),
    );
  }
  (Ae(
    new x(0.1, 0.16, 1, 6).translate(0, 0.5, 0),
    new i({ color: 4865329, roughness: 1 }),
    L.tree,
    ([e, t, n, r], i, a, o) => {
      (i.set(e, t, n),
        a.identity(),
        o.set(1 + r * 0.05, r * 0.55, 1 + r * 0.05));
    },
    `Port trunks`,
  ),
    Ae(
      new w(1, 0),
      new i({ color: 9406331, roughness: 0.95, flatShading: !0 }),
      L.rock,
      ([e, t, n, r, i], a, o, s, c) => {
        (a.set(e, t, n), o.setFromAxisAngle(c, i), s.set(r * 1.3, r * 0.8, r));
      },
      `Armour rocks`,
    ),
    Ae(
      u.merge([
        ke(new f(2.4, 0.9, 7).translate(0, 0.25, 0), 0xf1eadb),
        ke(
          new h(1.2, 2.4, 4)
            .rotateX(Math.PI / 2)
            .rotateZ(Math.PI / 4)
            .scale(1, 0.62, 1)
            .translate(0, 0.32, 4.6),
          0xf1eadb,
        ),
        ke(new f(2.2, 0.06, 6.6).translate(0, 0.72, 0), 0x9a7552),
        ke(new f(1.6, 0.9, 2).translate(0, 1.15, -0.8), 2055002),
      ]),
      Oe,
      L.boat,
      ([e, t, n, r], i, a, o, s) => {
        (i.set(e, t, n), a.setFromAxisAngle(s, r), o.set(1, 1, 1));
      },
      `Moored boats`,
    ));
  let Me = new t({
      vertexColors: !0,
      transparent: !0,
      opacity: 0.22,
      blending: 2,
      depthWrite: !1,
      side: 2,
      fog: !0,
    }),
    Ne = new h(7, 110, 16, 6, !0).rotateZ(Math.PI / 2).translate(55, 0, 0);
  {
    let e = Ne.attributes.position,
      t = new Float32Array(e.count * 3);
    for (let n = 0; n < e.count; n++) {
      let r = Math.max(0, 1 - e.getX(n) / 110) ** 2 * 0.5;
      ((t[n * 3] = 0.62 * r),
        (t[n * 3 + 1] = 0.9 * r),
        (t[n * 3 + 2] = 0.92 * r));
    }
    Ne.setAttribute(`color`, new b(t, 3));
  }
  let Pe = new e(Ne, Me);
  (Pe.position.set(Ce[0], C + 0.12 + 44 + 2, Ce[1]),
    (Pe.name = `Beacon beam`),
    p.add(Pe));
  let Fe = de(),
    Ie = fe();
  for (let [e, t, n] of [
    [k, Fe, `Port buildings`],
    [A, Fe, `Port details`],
    [j, Ie, `Port paving`],
  ]) {
    let r = e.mesh(t, n);
    r && p.add(r);
  }
  let Le = { pos: new T(P(10.4) + s.x, m, -722 + s.z), yaw: Math.PI },
    Re = {
      berth: Le,
      land: { pos: new T(P(1.4) + s.x, C + s.y, -716 + s.z), yaw: 0 },
      zone: { x: Le.pos.x, z: Le.pos.z - 30, r: 48 },
    },
    ze = {
      pos: new T(Se[0] + s.x, _(...Se) + s.y, Se[1] + s.z),
      yaw: -Math.PI / 2,
    },
    Ye = (e, t) => e >= P(-5) && e <= P(5) && t >= -752.5 && t <= G + 2,
    ht = (e, t) =>
      Ye(e, t) || Ke(e - v, t - -756) < 7 || N.some((n) => De(e, t, n));
  function gt(e, t) {
    let n = e - s.x,
      r = t - s.z;
    if (Ye(n, r) || Ke(n - v, r - -756) < 7) return C + 0.02 + s.y;
    for (let e of N.slice(2)) if (De(n, r, e)) return C + 0.6 + s.y;
    return _(n, r) + s.y + (De(n, r, D) ? 0.12 : 0);
  }
  let _t =
    typeof matchMedia == `function`
      ? matchMedia(`(prefers-reduced-motion: reduce)`)
      : null;
  function vt(e) {
    Pe.rotation.y = _t && _t.matches ? 0.8 : e * 0.35;
  }
  return {
    group: p,
    colliders: M,
    roads: ge,
    heightAt: gt,
    dock: Re,
    car: ze,
    update: vt,
    walk: N.map((e) => ({ type: `poly`, pts: e.map(([e, t]) => te(e, t)) })),
    seaColliders: ee.map((e) => ({
      type: `poly`,
      pts: e.map(([e, t]) => te(e, t)),
    })),
    beacon: we,
    onDecks: (e, t) => ht(e - s.x, t - s.z),
  };
}
var gt = `Map © OpenStreetMap contributors (ODbL), Overture Maps · terrain USGS 3DEP · canopy Meta & WRI (CC BY 4.0) · contains modified Copernicus Sentinel data 2025`;
async function _t({
  data: e,
  at: t,
  kit: n,
  quality: r = `high`,
  base: i = `./data/`,
}) {
  let a = new u()
      .loadAsync(i + `copley-ground.jpg`)
      .catch((e) => (console.warn(`[mainland] no ground colour`, e), null)),
    [o, s, c] = await Promise.all([O(e, i), te(e, i), a]);
  c && ((c.colorSpace = d), (c.anisotropy = 8));
  let l = new E();
  l.name = `mainland`;
  const checkpoint = buildCheckpoint();
  let f = await j(o, {
    checkpoint,
    map: c,
    land: e.land,
    quality: r,
    inner: M,
  });
  (f.group.position.copy(t), l.add(f.group));
  for (let e = 0; e < s.n; e++) s.y[e] = o.heightAt(s.x[e], s.z[e]);
  await checkpoint();
  let p = e.port.zone,
    m = await Re({
      checkpoint,
      data: e,
      at: t,
      terrain: o,
      kit: n,
      quality: r,
    }),
    h = await R(s, {
      checkpoint,
      quality: r,
      keep: (e, t) => !De(e, t, p) && !m.pavedAt(e, t, 0.45),
    });
  (h.group.position.copy(t), l.add(h.group));
  await checkpoint();
  let g = await ht({ data: e, at: t, terrain: o, kit: n, quality: r });
  l.add(m.group, g.group);
  let _ = ([e, n]) => [e + t.x, n + t.z],
    v = p.map(_),
    y = [...m.walk, ...g.walk],
    b = [
      ...m.colliders,
      ...g.colliders,
      ...h.colliders.map((e) => ({ ...e, x: e.x + t.x, z: e.z + t.z })),
    ],
    x = (e, t) =>
      De(e, t, v) || g.onDecks(e, t) ? g.heightAt(e, t) : m.heightAt(e, t),
    S = [{ type: `poly`, pts: e.land.map(_) }, ...g.seaColliders],
    C = [];
  {
    let [n] = e.port.link,
      r = 0;
    for (let i = 0, a = e.land.length - 1; i < e.land.length; a = i++) {
      let [o, s] = e.land[a],
        [c, l] = e.land[i],
        u = Math.hypot(c - o, l - s);
      if (u < 1e-6) continue;
      let d = (c - o) / u,
        f = (l - s) / u;
      for (let i = r; i < u; i += 40) {
        let r = o + d * i,
          a = s + f * i;
        if (a > -520 || Math.abs(r - n) > 860) continue;
        let c = -f,
          l = d;
        (De(r + c * 6, a + l * 6, e.land) || ((c = -c), (l = -l)),
          C.push({ x: r + c * 60 + t.x, z: a + l * 60 + t.z, r: 60 }));
      }
      ((r = (r - u) % 40), r < 0 && (r += 40));
    }
  }
  let w = new T();
  function D(e, n, r) {
    (m.update(e, n, r),
      g.update(e, n, r),
      r && h.update(w.copy(r.position).sub(t)));
  }
  return (
    typeof window < `u` && h.update(w.set(0, 4e3, -3e3)),
    {
      group: l,
      walk: y,
      colliders: b,
      heightAt: x,
      update: D,
      shores: C,
      seaColliders: S,
      roads: [...m.roads, ...g.roads],
      paved: m.paved,
      dock: g.dock,
      car: g.car,
      home: m.home,
      beacon: g.beacon,
      credit: gt,
      props: m.props,
      audit: m.audit,
      at: t,
      groundAt: m.groundAt,
      drawn: m.drawn,
      stats: {
        ...m.stats,
        trees: h.count,
        colliders: b.length,
        shores: C.length,
      },
    }
  );
}
export { gt as MAINLAND_CREDIT, _t as createMainland };
