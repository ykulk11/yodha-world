import {
  A as e,
  At as t,
  Ct as n,
  Ft as r,
  It as i,
  Jt as a,
  Pt as o,
  Qt as s,
  Tt as c,
  Yt as l,
  ct as u,
  dt as d,
  et as f,
  gt as p,
  j as m,
  jt as h,
  k as g,
  lt as _,
  nn as v,
  nt as ee,
  on as y,
  sn as b,
  tt as x,
  ut as S,
  vn as C,
  vt as w,
  xt as T,
  yn as E,
  yt as D,
} from "./main-D9LP5rMj.js";
var O = Math.PI * 2,
  k = Math.PI / 180,
  te = 6e3,
  A = 5800,
  j = 80,
  ne = new E(-0.514, 0.062, -0.857).normalize(),
  re = `
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uLightDir;
uniform float uFogD;
uniform float uFogH;
uniform float uFogFar;
uniform float uWinter;     // v8: 1 = the blue hour round the Christmas island, 0 = the golden evening of the mainland
uniform float uAurora;
uniform vec3 uRegion; // sunset, open lagoon, the arena at midnight
uniform float uFrontR;     // the world is revealed out to this radius
uniform float uFrontK;

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3){ p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec3 horizonCol(float s){
  // Coral sunset above the strait, reflected in the water below.
  vec3 hor = mix(vec3(0.06, 0.17, 0.36), vec3(0.15, 0.29, 0.52), smoothstep(0.0, 0.55, s));
  hor = mix(hor, vec3(0.39, 0.20, 0.40), smoothstep(0.62, 0.9, s));
  hor = mix(hor, vec3(1.2, 0.34, 0.13), smoothstep(0.88, 1.0, s) * 0.75);
  hor = mix(hor, vec3(1.2,.355,.11)+vec3(.40,.24,.07)*s, uRegion.x);
  hor = mix(hor, vec3(.37,.78,.94)+vec3(.28,.12,.02)*s, uRegion.y);
  hor = mix(hor, vec3(.19,.033,.27)+vec3(.24,.034,.045)*s, uRegion.z);
  if (uWinter <= 0.0) return hor;
  // winter: deep blue all round, rose and then gold where the sun has just gone
  vec3 win = mix(vec3(0.018, 0.044, 0.094), vec3(0.032, 0.078, 0.148), smoothstep(0.0, 0.6, s));
  win = mix(win, vec3(0.074, 0.070, 0.128), smoothstep(0.62, 0.94, s));
  win = mix(win, vec3(.54, .13, .105), smoothstep(0.93, 1.0, s) * 0.72);
  return mix(hor, win, uWinter);
}
float sunSide(vec3 dir){ return dot(normalize(dir.xz + vec2(1e-5)), normalize(uSunDir.xz)) * 0.5 + 0.5; }
vec3 skyGrad(vec3 dir){
  float e = max(dir.y, 0.0);
  float s = sunSide(dir);
  vec3 c = horizonCol(s);
  vec3 mid = mix(vec3(0.018, 0.08, 0.29), vec3(0.074, 0.098, 0.37), pow(s, 3.0));
  mid = mix(mid,vec3(.33,.051,.19),uRegion.x);
  mid = mix(mid,vec3(.04,.34,.74),uRegion.y);
  mid = mix(mid,vec3(.029,.014,.103),uRegion.z);
  c = mix(c, mid, smoothstep(0.0, 0.2 + 0.14 * pow(s, 4.0), e));
  c = mix(c, vec3(0.006, 0.028, 0.122)+vec3(.016,.09,.25)*uRegion.y, smoothstep(0.2, 0.9, e));
  float cs = max(dot(dir, uSunDir), 0.0);
  c += vec3(1.0, 0.55, 0.26) * pow(cs, 6.0) * 0.075 * (1.0 - smoothstep(0.0, 0.45, e));
  c += vec3(1.0, 0.7, 0.42) * pow(cs, 48.0) * 0.38;
  if (uWinter > 0.0) {
    vec3 w = horizonCol(s);
    w = mix(w, mix(vec3(0.012, 0.031, 0.074), vec3(0.065, 0.053, 0.21), pow(s, 3.0)), smoothstep(0.0, 0.13 + 0.07 * pow(s, 4.0), e));
    w = mix(w, vec3(0.005, 0.016, 0.066), smoothstep(0.10, 0.62, e));
    w += vec3(1.0, 0.46, 0.30) * pow(cs, 18.0) * 0.040 * (1.0 - smoothstep(0.0, 0.32, e));
    c = mix(c, w, uWinter);
  }
  return c;
}
vec3 hazeCol(vec3 dir){
  float down = 1.0 - smoothstep(-0.35, 0.0, dir.y);
  float s = sunSide(dir) * (1.0 - 0.55 * down);
  vec3 c = horizonCol(s);
  vec3 hd = normalize(vec3(dir.x, 0.0, dir.z) + vec3(1e-4, 0.0, 0.0));
  float cs = max(dot(hd, uSunDir), 0.0);
  c += mix(vec3(1.0, 0.55, 0.26) * pow(cs, 6.0) * 0.075 + vec3(1.0, 0.7, 0.42) * pow(cs, 48.0) * 0.38, vec3(1.0, 0.46, 0.30) * pow(cs, 18.0) * 0.040, uWinter) * (1.0 - down);
  return c * mix(1.0, 0.5, 1.0 - smoothstep(-0.5, 0.0, dir.y));
}
// exponential height fog above the sea, integrated along the view ray, plus a far wall
float fogFactor(vec3 wp){
  vec3 d = wp - cameraPosition;
  float L = length(d);
  float fc = exp(-max(cameraPosition.y + 2.0, 0.0) / uFogH);
  float fp = exp(-max(wp.y + 2.0, 0.0) / uFogH);
  float od = abs(d.y) > 0.5 ? (fc - fp) * uFogH / d.y : fc;
  od = od * uFogD * L + pow(L / uFogFar, 4.0);
  return 1.0 - exp(-od);
}
vec3 applyFog(vec3 col, vec3 wp){
  col = mix(col, hazeCol(normalize(wp - cameraPosition)), fogFactor(wp));
  if (uFrontR < 9.0e5) {
    // the wave that paints the world outwards from the magnet: nothing is there yet beyond it
    float r = length(wp.xz), wob = vnoise(wp.xz * 0.035) * 26.0 + vnoise(wp.xz * 0.16) * 7.0;
    float d = uFrontR - r - wob;
    col *= smoothstep(0.0, 46.0, d);
    col += (vec3(1.0, 0.60, 0.22) * exp(-abs(d) * 0.22) * 1.5 + vec3(0.12, 0.34, 0.7) * exp(-abs(d - 10.0) * 0.05) * 0.35) * uFrontK;
  }
  return col;
}
vec3 lightIt(vec3 albedo, vec3 n){
  vec3 L = normalize(uLightDir);
  float ndl = max(dot(n, L), 0.0);
  vec3 amb = mix(vec3(0.02, 0.028, 0.04), vec3(0.11, 0.15, 0.21), n.y * 0.5 + 0.5);
  float rim = max(dot(n, normalize(vec3(150.0, 60.0, 120.0))), 0.0);
  return albedo * (vec3(1.0, 0.62, 0.4) * mix(0.9, 0.55, uWinter) * ndl + amb * mix(vec3(1.0), vec3(0.75, 0.88, 1.1), uWinter) + vec3(0.2, 0.55, 0.7) * 0.22 * rim);
}
`,
  M = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`,
  N = (e, t) => {
    let n = (Math.imul(e, 374761393) + Math.imul(t, 668265263)) | 0;
    return (
      (n = Math.imul(n ^ (n >>> 13), 0x4bf19f61)),
      ((n ^ (n >>> 16)) >>> 0) / 4294967296
    );
  };
function P(e, t) {
  let n = Math.floor(e),
    r = Math.floor(t),
    i = e - n,
    a = t - r;
  ((i = i * i * (3 - 2 * i)), (a = a * a * (3 - 2 * a)));
  let o = N(n, r),
    s = N(n + 1, r),
    c = N(n, r + 1),
    l = N(n + 1, r + 1);
  return o + (s - o) * i + (c - o) * a + (o - s - c + l) * i * a;
}
var F = (e, t, n = 4) => {
    let r = 0,
      i = 0.5,
      a = 0;
    for (let o = 0; o < n; o++)
      ((r += i * P(e, t)),
        (a += i),
        (e = e * 2.03 + 17.1),
        (t = t * 2.03 - 9.7),
        (i *= 0.5));
    return r / a;
  },
  ie = (e, t, n) => {
    let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
    return r * r * (3 - 2 * r);
  };
function ae(e = 256) {
  let n = new Float32Array(e * e),
    r = [],
    i = (e) => {
      let t = Math.sin(e * 127.1) * 43758.5453;
      return t - Math.floor(t);
    };
  for (let e = 0; e < 44; e++) {
    let t = Math.round((i(e + 1) - 0.5) * 34),
      n = Math.round((i(e + 7.3) - 0.5) * 34);
    if (!t && !n) continue;
    let a = Math.hypot(t, n);
    r.push([t, n, 1 / a ** 1.35, i(e + 3.1) * O]);
  }
  for (let t = 0; t < e; t++)
    for (let i = 0; i < e; i++) {
      let a = 0;
      for (let [n, o, s, c] of r)
        a += s * Math.sin((O * (n * i + o * t)) / e + c);
      n[t * e + i] = a;
    }
  let a = new Uint8Array(e * e * 4),
    o = (t, r) => n[((r + e) % e) * e + ((t + e) % e)];
  for (let t = 0; t < e; t++)
    for (let n = 0; n < e; n++) {
      let r = (o(n + 1, t) - o(n - 1, t)) * 2.2,
        i = (o(n, t + 1) - o(n, t - 1)) * 2.2,
        s = new E(-r, 1, -i).normalize(),
        c = (t * e + n) * 4;
      ((a[c] = (s.x * 0.5 + 0.5) * 255),
        (a[c + 1] = (s.z * 0.5 + 0.5) * 255),
        (a[c + 2] = s.y * 255),
        (a[c + 3] = 255));
    }
  let c = new d(a, e, e, l);
  return (
    (c.wrapS = c.wrapT = s),
    (c.magFilter = t),
    (c.minFilter = h),
    (c.generateMipmaps = !0),
    (c.anisotropy = 4),
    (c.needsUpdate = !0),
    c
  );
}
function oe(e, t) {
  let n = Math.log(6824.529411764706) / e,
    r = A / (Math.exp(n * e) - 1),
    i = [0, 0, 0];
  for (let a = 1; a <= e; a++) {
    let e = r * (Math.exp(n * a) - 1);
    for (let n = 0; n < t; n++) {
      let r = (n / t) * O;
      i.push(Math.cos(r) * e, 0, Math.sin(r) * e);
    }
  }
  let a = [];
  for (let e = 0; e < t; e++) a.push(0, 1 + ((e + 1) % t), 1 + e);
  for (let n = 1; n < e; n++) {
    let e = 1 + (n - 1) * t,
      r = 1 + n * t;
    for (let n = 0; n < t; n++) {
      let i = (n + 1) % t;
      a.push(e + n, e + i, r + n, e + i, r + i, r + n);
    }
  }
  let o = new ee();
  return (
    o.setAttribute(`position`, new w(i, 3)),
    o.setIndex(a),
    (o.boundingSphere = new y(new E(), A * 1.5)),
    o
  );
}
async function se(t) {
  let { kit: s, camera: l } = t,
    d = t.quality === `low`,
    h = t.lane ?? null,
    y = new D();
  y.name = `sea`;
  let A = {},
    N = {
      uTime: s.uniforms.uTime,
      uSunDir: { value: ne.clone() },
      uLightDir: { value: new E(-120, 90, -200).normalize() },
      uFogD: { value: 42e-5 },
      uFogH: { value: 160 },
      uFogFar: { value: 5600 },
      uWinter: { value: 0 },
      uAurora: { value: 0 },
      uRegion: { value: new E() },
      uFrontR: { value: 1e6 },
      uFrontK: { value: 0 },
    },
    P = (e, t, n = {}, r = {}) =>
      new v({
        uniforms: { ...N, ...n },
        vertexShader: e,
        fragmentShader: re + t,
        fog: !1,
        ...r,
      }),
    se = P(
      `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      `
    uniform vec3 uMoonDir;
    varying vec3 vW;
    float fbm4(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.1 + 13.7; a *= 0.5; } return s / 0.9375; }
    void main(){
      vec3 dir = normalize(vW - cameraPosition);
      float e = dir.y;
      vec3 c = skyGrad(dir);
      float cs = dot(dir, uSunDir);
      vec2 hz = normalize(dir.xz + vec2(1e-5));
      float s = dot(hz, normalize(uSunDir.xz)) * 0.5 + 0.5;
      if (e > 0.0 && uRegion.y < .999) {
        float starMask = smoothstep(0.04, 0.3, e) * (1.0 - pow(s, 2.0) * mix(0.9, 0.55, uWinter)) * (1.0 + 0.9 * uWinter);
        vec3 sp = dir * 380.0;
        vec3 ci = floor(sp);
        float h = hash13(ci);
        if (h > mix(0.962, 0.945, uWinter)) {
          vec3 jit = vec3(hash13(ci + 11.3), hash13(ci + 27.1), hash13(ci + 43.7)) * 0.6 + 0.2;
          float d = length(fract(sp) - jit);
          float tw = 0.6 + 0.4 * sin(uTime * (1.3 + h * 3.0) + h * 91.0);
          vec3 sc = mix(vec3(0.65, 0.78, 1.0), vec3(1.0, 0.84, 0.66), hash13(ci + 5.0));
          c += sc * (1.0 - smoothstep(0.0, 0.32, d)) * tw * max(h - 0.945, 0.006) * 30.0 * starMask * (1.-uRegion.y);
        }
        float cm = dot(dir, uMoonDir);
        if (cm > 0.99) {
          vec3 mx = normalize(cross(uMoonDir, vec3(0.0, 1.0, 0.0)));
          vec3 my = cross(mx, uMoonDir);
          vec2 q = vec2(dot(dir, mx), dot(dir, my)) / 0.017;
          float rr = length(q);
          vec2 sl = normalize(vec2(dot(uSunDir, mx), dot(uSunDir, my)));
          vec3 nrm = vec3(q, sqrt(max(1.0 - rr * rr, 0.0)));
          float lit = smoothstep(-0.05, 0.2, dot(nrm, normalize(vec3(sl, -0.35))));
          vec3 mc = vec3(0.86, 0.9, 1.0) * (0.03 + lit * 1.7) * (0.85 + 0.15 * vnoise(q * 5.0 + 3.0));
          c = mix(c, mc, 1.0 - smoothstep(0.94, 1.0, rr));
          c += vec3(0.45, 0.55, 0.9) * 0.06 * exp(-max(rr - 1.0, 0.0) * 1.6);
        }
      }
      c += vec3(1.0, 0.7, 0.45) * smoothstep(0.99955, 0.99985, cs) * 5.0 * (1.0 - uWinter);
      // The gas giant is part of the sky. Only shade the small patch
      // containing its disc and rings. No second scene or texture passes.
      if (uRegion.z > .001 && dir.z < -.48 && e>.025) {
        vec2 p=(dir.xy/-dir.z-vec2(-.56,.32))*5.6;
        p=mat2(.945,-.327,.327,.945)*p;
        if(abs(p.x)<2.6 && abs(p.y)<1.65){
          float radius=length(p);
          float ring=length(vec2(p.x,p.y*4.6));
          float light=sqrt(max(0.,1.-radius*radius));
          float band=.5+.24*sin(p.y*19.+.2*sin(p.x*4.))+.08*sin(p.y*63.);
          vec3 body=mix(vec3(.13,.032,.24),vec3(.92,.42,.47),band);
          body*=.19+max(0.,dot(vec3(p,light),vec3(.78,.56,-.15)));
          body+=vec3(.34,.18,.55)*pow(1.-light,2.);
          float mask=1.-smoothstep(.984,1.01,radius);
          float rr=smoothstep(1.22,1.28,ring)*(1.-smoothstep(2.1,2.17,ring));
          rr*=.49+.16*sin(44.*ring)+.16*sin(72.*ring);
          rr+=.56*(1.-smoothstep(.008,.027,abs(ring-2.29)));
          vec3 planet=mix(c,body,mask*.95);
          planet+=vec3(.21,.063,.31)*(1.-smoothstep(.95,1.5,radius))*(1.-mask);
          planet=mix(planet,vec3(1.22,.74,.47),rr*max(step(p.y,0.),1.-mask));
          c=mix(c,planet,uRegion.z*smoothstep(.02,.155,e));
        }
      }
      if (uAurora > 0.001 && e > 0.02) {
        // curtains of light over the far side of the island
        vec2 q = dir.xz / (e + 0.22);
        float fold = q.y + 0.55 * sin(q.x * 1.3 + uTime * 0.05) + 0.22 * sin(q.x * 3.1 - uTime * 0.09);
        float band = exp(-pow((fold + 2.15) * 1.55, 2.0)) + 0.6 * exp(-pow((fold + 3.35) * 2.0, 2.0));
        float ray = 0.45 + 0.55 * vnoise(vec2(q.x * 9.0 + sin(uTime * 0.11) * 0.7, uTime * 0.12)) * (0.5 + vnoise(vec2(q.x * 28.0, uTime * 0.2)));
        vec3 ac = mix(vec3(0.10, 0.85, 0.55), vec3(0.10, 0.45, 0.85), smoothstep(0.18, 0.55, e));
        c += ac * band * ray * uAurora * smoothstep(0.02, 0.16, e) * (1.0 - smoothstep(0.45, 0.8, e)) * 0.42;
      }
      if (e > 0.003) {
        vec2 cuv = dir.xz / (e + 0.05) * 0.9;
        cuv = mat2(0.8, -0.6, 0.6, 0.8) * cuv;
        float n = fbm4(cuv * vec2(0.32, 1.5) + vec2(uTime * 0.003, 0.0));
        float n2 = vnoise(cuv * vec2(1.1, 4.5) + 3.0);
        float cov = smoothstep(0.52, 0.8, n * 0.82 + n2 * 0.22);
        cov *= smoothstep(0.003, 0.05, e) * (1.0 - smoothstep(0.16, 0.45, e));
        vec3 cl = mix(vec3(0.08, 0.13, 0.32), vec3(0.85, 0.22, 0.24), pow(s, 2.5));
        cl += vec3(1.0, 0.45, 0.24) * pow(max(cs, 0.0), 12.0) * 1.1;
        cl = mix(cl, mix(vec3(0.018, 0.034, 0.068), vec3(0.19, 0.066, 0.15), pow(s, 6.0)) + vec3(1.0, 0.50, 0.34) * pow(max(cs, 0.0), 30.0) * 0.14, uWinter);
        cl=mix(cl,vec3(1.24,1.42,1.50),uRegion.y);
        cl=mix(cl,vec3(.085,.035,.20),uRegion.z);
        cl=mix(cl,vec3(1.21,.32,.14),uRegion.x);
        cl *= 0.6 + 0.45 * n2;
        c = mix(c, cl, cov * mix(0.8, 0.55, uWinter));
      }
      c = mix(c, hazeCol(dir), 1.0 - smoothstep(-0.004, 0.0, e));
      gl_FragColor = vec4(c, 1.0);
      ${M}
    }`,
      { uMoonDir: { value: new E(0.45, 0.2, 0.87).normalize() } },
      { side: 1, depthWrite: !1 },
    ),
    I = new r(new b(te, 64, 32), se);
  ((I.renderOrder = 50), (I.frustumCulled = !1), (I.name = `sky`), y.add(I));
  let ce = { value: [] };
  for (let e = 0; e < j; e++) ce.value.push(new E(1e6, 1e6, 0));
  let le = { value: 0 },
    L = {
      uChop: { value: ae(d ? 128 : 256) },
      uShores: ce,
      uShoreN: le,
      uCenter: { value: new C() },
      uDeep: { value: new u(0.006, 0.03, 0.05) },
      uShallow: { value: new u(0.025, 0.16, 0.17) },
      uShoreTex: { value: null },
      uShoreBox: { value: new E(0, 0, 1) },
    },
    ue = P(
      `
    uniform float uTime; uniform vec2 uCenter;
    varying vec3 vW; varying float vFade;
    ${e}
    void main(){
      vec3 p = position + vec3(uCenter.x, 0.0, uCenter.y);
      float d = length(p.xz - cameraPosition.xz);
      vFade = 1.0 - smoothstep(180.0, 700.0, d);
      p.y = mix(SEA_Y, seaH(p.xz, uTime), vFade);
      vW = p;
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    }`,
      `
    uniform sampler2D uChop;
    uniform vec3 uShores[${j}];
    uniform int uShoreN;
    uniform sampler2D uShoreTex; uniform vec3 uShoreBox;   // half size, offset, span
    uniform vec3 uDeep; uniform vec3 uShallow;
    varying vec3 vW; varying float vFade;
    ${e}
    float shoreDist(vec2 p){
      float d = 1e5;
      for (int i = 0; i < ${j}; i++){
        if (i >= uShoreN) break;
        d = min(d, length(p - uShores[i].xy) - uShores[i].z);
      }
      if (uShoreBox.x > 0.0 && max(abs(p.x), abs(p.y)) < uShoreBox.x) d = min(d, texture2D(uShoreTex, p / (2.0 * uShoreBox.x) + 0.5).r * uShoreBox.z + uShoreBox.y);
      return d;
    }
    void main(){
      vec3 toCam = cameraPosition - vW;
      float dist = length(toCam);
      vec3 V = toCam / dist;
      // seen from high above (the overview and the map) the crossing swells read as a lattice: soften them
      float hiK = smoothstep(70.0, 300.0, cameraPosition.y - SEA_Y);
      vec2 sl = seaSlope(vW.xz, uTime) * vFade * 0.65 * (1.0 - 0.8 * hiK);
      // small chop, two layers drifting with the swell; it fades out with distance
      float near = 1.0 - smoothstep(60.0, 900.0, dist);
      vec2 c1 = texture2D(uChop, vW.xz / 13.0 + uTime * vec2(0.011, 0.019)).xy * 2.0 - 1.0;
      vec2 c2 = texture2D(uChop, vW.xz / 37.0 + uTime * vec2(-0.014, 0.006)).xy * 2.0 - 1.0;
      vec2 q = mat2(0.81, -0.59, 0.59, 0.81) * vW.xz;
      vec2 c3 = texture2D(uChop, q / 97.0 + uTime * vec2(0.004, -0.009)).xy * 2.0 - 1.0;
      vec2 chop = ((c1 * 0.45 + c2 * 0.35) * (0.18 + 0.32 * near) + c3 * 0.16) * (1.0 - 0.35 * hiK);
      vec3 n = normalize(vec3(-sl.x + chop.x, 1.0, -sl.y + chop.y));
      float ndv = max(dot(n, V), 0.0);
      float fres = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
      vec3 R = reflect(-V, n);
      R.y = abs(R.y) + 0.002;
      vec3 refl = min(skyGrad(normalize(R)), vec3(1.1));   // the sun's halo would bloom the whole path white
      // the body of the water: deep blue-green, lighter where crests face the low sun
      float crest = max(vW.y - SEA_Y, 0.0) * (1.0 - 0.8 * hiK);
      float toSun = max(dot(normalize(vec3(V.x, 0.0, V.z)), -normalize(vec3(uSunDir.x, 0.0, uSunDir.z))), 0.0);
      vec3 body = uDeep + vec3(0.02, 0.09, 0.08) * crest * (0.4 + toSun) + vec3(0.01, 0.025, 0.04) * max(n.y - 0.96, 0.0) * 10.0;
      // shallows round the islands, and foam where the swell meets the shore
      float sd = shoreDist(vW.xz);
      float shallow = pow(1.0 - smoothstep(0.0, 15.0, sd), 1.6);
      body = mix(body, uShallow * (0.5 + 0.5 * max(dot(n, normalize(uLightDir)), 0.0)), shallow * 0.6);
      vec3 col = mix(body, refl * 0.8, fres * (1.0 - 0.45 * shallow));
      // the sun's glitter path on the water
      float rs = max(dot(normalize(R), uSunDir), 0.0);
      col += vec3(1.0, 0.6, 0.32) * (pow(rs, 1500.0) * 9.0 + pow(rs, 160.0) * 0.16) * (1.0 - 0.75 * uWinter);
      if (sd < 9.0) {
      float fn = vnoise(vW.xz * 0.55 + uTime * 0.4) * 0.6 + vnoise(vW.xz * 1.7 - uTime * 0.3) * 0.4;
      float surge = 0.5 + 0.5 * sin(uTime * 1.25 - sd * 0.9);
      float foam = (1.0 - smoothstep(0.2, 2.6 + 1.6 * surge, sd + fn * 1.4)) * (0.55 + 0.45 * surge);
      foam += (1.0 - smoothstep(0.0, 0.7, abs(sd - 4.5 - 3.0 * surge))) * smoothstep(0.55, 0.85, fn) * 0.35;
      col = mix(col, vec3(0.62, 0.7, 0.76) * (0.45 + 0.55 * max(dot(n, normalize(uLightDir)), 0.0)) + vec3(0.06, 0.08, 0.1), clamp(foam, 0.0, 1.0) * 0.85);
      }
      col = applyFog(col, vW);
      gl_FragColor = vec4(col, 1.0);
      ${M}
    }`,
      L,
    ),
    R = new r(oe(d ? 96 : 132, d ? 192 : 288), ue);
  ((R.frustumCulled = !1), (R.name = `ocean`), (R.renderOrder = 35), y.add(R));
  let z = (e = ``, t = {}) =>
      P(
        `
    attribute vec3 color; attribute float aGlow;
    varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vG;
    void main(){
      vec4 w = modelMatrix * vec4(position, 1.0);
      #ifdef USE_INSTANCING
      w = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
      #else
      vN = normalize(mat3(modelMatrix) * normal);
      #endif
      vW = w.xyz; vC = color; vG = aGlow;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
        `
    varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vG;
    void main(){
      vec3 n = normalize(vN);
      vec3 col = lightIt(vC, n);
      ${e}
      col += vC * vG;
      col = applyFog(col, vW);
      gl_FragColor = vec4(col, 1.0);
      ${M}
    }`,
        {},
        { defines: t },
      ),
    B = (e, t, n = 0) => {
      e = e.index ? e.toNonIndexed() : e;
      let r = e.attributes.position.count,
        i = new u(t),
        a = new Float32Array(r * 3),
        o = new Float32Array(r).fill(n);
      for (let e = 0; e < r; e++) i.toArray(a, e * 3);
      return (
        e.setAttribute(`color`, new x(a, 3)),
        e.setAttribute(`aGlow`, new x(o, 1)),
        e.deleteAttribute(`uv`),
        e
      );
    },
    V = (e) =>
      s.merge(
        e.map((e) => {
          let t = e.clone();
          return (
            t.attributes.uv ||
              t.setAttribute(
                `uv`,
                new w(new Float32Array(t.attributes.position.count * 2), 2),
              ),
            t
          );
        }),
      ),
    H = s.rng(4242),
    U = [],
    W = [],
    de = (e, t, n, r, i) => {
      let a = new T(1, d ? 1 : 2),
        o = a.attributes.position,
        s = new E();
      for (let e = 0; e < o.count; e++) {
        s.fromBufferAttribute(o, e);
        let t = 0.72 + 0.55 * F(s.x * 1.7 + i, s.z * 1.7 - i + s.y * 1.3, 3);
        (s.multiplyScalar(t),
          s.y > 0 && (s.y *= 1 + 0.25 * Math.sin(s.x * 3 + i)),
          o.setXYZ(e, s.x, s.y, s.z));
      }
      (a.scale(n, r, n * (0.8 + 0.4 * H())),
        a.rotateY(H() * O),
        a.translate(e, g - r * 0.25, t),
        a.computeVertexNormals());
      let c = 0.16 + H() * 0.08;
      (W.push(B(a, new u(c * 1.05, c, c * 1.1))),
        U.push({ type: `circle`, x: e, z: t, r: n * 1.05 + 1.5 }));
    },
    fe = [0, 120, 240];
  for (let e = 0; e < (d ? 40 : 62); e++) {
    let t = H() * 360;
    if (fe.some((e) => Math.abs(((t - e + 540) % 360) - 180) < 22)) continue;
    let n = 300 + H() * 112,
      r = 3 + H() * 9,
      i = H() < 0.18;
    de(
      Math.sin(t * k) * n,
      Math.cos(t * k) * n,
      r,
      i ? r * (2.2 + H() * 2.5) : r * (0.6 + H() * 0.5),
      e * 3.7,
    );
  }
  {
    let e = 205 * k,
      t = Math.sin(e) * 470,
      n = Math.cos(e) * 470,
      r = new E(Math.cos(e), 0, -Math.sin(e));
    for (let e of [-1, 1]) {
      let i = new S(6, 9, 34, 9, 4),
        a = i.attributes.position,
        o = new E();
      for (let t = 0; t < a.count; t++) {
        o.fromBufferAttribute(a, t);
        let n = F(o.x * 0.3 + e * 7, o.y * 0.2 + o.z * 0.3, 3);
        ((o.x *= 0.8 + 0.4 * n),
          (o.z *= 0.8 + 0.4 * n),
          a.setXYZ(t, o.x, o.y, o.z));
      }
      (i.computeVertexNormals(),
        i.translate(t + r.x * e * 17, g + 15, n + r.z * e * 17),
        W.push(B(i, 2762274)),
        U.push({
          type: `circle`,
          x: t + r.x * e * 17,
          z: n + r.z * e * 17,
          r: 10.5,
        }));
    }
    let i = new f(46, 9, 12, 6, 2, 2),
      a = i.attributes.position,
      o = new E();
    for (let e = 0; e < a.count; e++)
      (o.fromBufferAttribute(a, e),
        (o.y +=
          Math.cos((o.x / 23) * Math.PI * 0.5) * 3 +
          F(o.x * 0.2, o.z * 0.3, 2) * 3),
        a.setXYZ(e, o.x, o.y, o.z));
    (i.computeVertexNormals(),
      i.rotateY(e + Math.PI / 2),
      i.translate(t, g + 33, n),
      W.push(B(i, 2893603)));
  }
  let pe = new r(
    V(W),
    z(`
    float wet = 1.0 - smoothstep(-1.2, 1.6, vW.y);
    col *= 1.0 - 0.45 * wet;
    col += vec3(0.05, 0.09, 0.07) * smoothstep(0.6, 0.95, n.y) * (1.0 - wet) * (1.0 - uWinter);
    col = mix(col, lightIt(vec3(0.62, 0.70, 0.82), n), uWinter * (1.0 - wet) * smoothstep(0.42, 0.66, n.y + 0.22 * (vnoise(vW.xz * 0.7) - 0.5)));`),
  );
  ((pe.name = `reef`), y.add(pe));
  let G = { a: 8 * k, r: 380 },
    K = new E(Math.sin(G.a) * G.r, 0, Math.cos(G.a) * G.r),
    q = new D();
  (q.position.copy(K), (q.name = `lighthouse`));
  {
    let e = [],
      t = new S(11, 14, 6, 14);
    (t.translate(0, g + 2.2, 0), e.push(B(t, 3814706)));
    let n = new S(6.4, 7.2, 3, 16);
    (n.translate(0, g + 6.6, 0), e.push(B(n, 0xb9b3aa)));
    for (let t = 0; t < 6; t++) {
      let n = g + 8 + t * 4.4,
        r = new S(4.6 - (t + 1) * 0.28, 4.6 - t * 0.28, 4.4, 20);
      (r.translate(0, n + 2.2, 0), e.push(B(r, t % 2 ? 0xb8282e : 0xe9e4dc)));
    }
    let i = new S(4.4, 4.4, 0.6, 20);
    (i.translate(0, g + 35, 0), e.push(B(i, 2501168)));
    let a = new S(2.2, 2.2, 3.4, 12, 1, !0);
    (a.translate(0, g + 37.1, 0), e.push(B(a, 0xffe2a8, 2.4)));
    let o = new _(2.9, 2.6, 12);
    (o.translate(0, g + 40.1, 0), e.push(B(o, 2501168)));
    let s = [];
    for (let e = 0; e < 4; e++) {
      let t = new f(0.7, 1.1, 0.2);
      (t.translate(0, g + 13 + e * 6, 4.25 - e * 0.37),
        t.rotateY(e * 1.7),
        s.push(B(t, 0xffc070, 1.6)));
    }
    (e.push(...s),
      q.add(new r(V(e), z())),
      U.push({ type: `circle`, x: K.x, z: K.z, r: 15.5 }));
  }
  let me = new v({
      uniforms: { uTime: s.uniforms.uTime },
      vertexShader: `varying float vT; varying vec3 vN; varying vec3 vV;
      void main(){ vT = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vT; varying vec3 vN; varying vec3 vV; void main(){
      float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
      float a = pow(vT, 2.4) * edge * 0.16;
      gl_FragColor = vec4(vec3(1.0, 0.86, 0.6) * a, 1.0); }`,
      transparent: !0,
      blending: 2,
      depthWrite: !1,
      side: 2,
    }),
    J = new D();
  J.position.y = g + 37.1;
  for (let e of [0, Math.PI]) {
    let t = new _(8, 200, 18, 1, !0);
    (t.translate(0, -100, 0), t.rotateZ(Math.PI / 2 + 0.03), t.rotateY(e));
    let n = new r(t, me);
    ((n.frustumCulled = !1), J.add(n));
  }
  (q.add(J), y.add(q));
  let he = [],
    ge = [];
  {
    let e = V([
        B(new S(0.7, 1.1, 1.6, 10).translate(0, 0.3, 0), 0xd23a2c),
        B(new S(0.12, 0.12, 2.4, 6).translate(0, 2.1, 0), 2764083),
        B(new b(0.34, 10, 8).translate(0, 3.4, 0), 0xffb070, 3.2),
      ]),
      t = V([
        B(new S(0.7, 1.1, 1.6, 10).translate(0, 0.3, 0), 2071130),
        B(new S(0.12, 0.12, 2.4, 6).translate(0, 2.1, 0), 2764083),
        B(new b(0.34, 10, 8).translate(0, 3.4, 0), 0x9dffb0, 3.2),
      ]),
      n = new c(e, z(), 24),
      r = new c(t, z(), 24),
      i = 0,
      a = 0;
    for (let e of fe)
      for (let t of [-1, 1]) {
        let o = (e + t * 13) * k,
          s = {
            x: Math.sin(o) * 330,
            z: Math.cos(o) * 330,
            mesh: t < 0 ? n : r,
            i: t < 0 ? i++ : a++,
            ph: H() * O,
          };
        he.push(s);
      }
    if (h)
      for (let e = h.z0; e <= h.z1; e += h.step)
        for (let t of [-1, 1]) {
          let o = {
            x: h.x + t * h.half,
            z: e,
            mesh: t < 0 ? n : r,
            i: t < 0 ? i++ : a++,
            ph: H() * O,
          };
          he.push(o);
        }
    ((n.count = i),
      (r.count = a),
      (n.frustumCulled = r.frustumCulled = !1),
      ge.push(n, r),
      y.add(n, r));
  }
  let Y = new D();
  ((Y.name = `far-coast`), y.add(Y));
  {
    let e = 138 * k,
      t = 312 * k,
      i = [];
    for (let [n, r, a, o] of [
      [2350, 120, 1714730, 1.3],
      [3300, 260, 1515568, 7.7],
    ]) {
      let s = d ? 160 : 260,
        c = [],
        l = [];
      for (let i = 0; i <= s; i++) {
        let a = e + (t - e) * (i / s),
          u = ie(0, 0.08, i / s) * ie(0, 0.08, 1 - i / s),
          d = (0.25 + 0.75 * F(a * 7 + o, o, 4)) * r * u,
          f = n + (F(a * 5, o * 2, 3) - 0.5) * 240,
          p = Math.sin(a),
          m = Math.cos(a);
        if (
          (c.push(
            p * (f - 300),
            g - 4,
            m * (f - 300),
            p * f,
            g + d * 0.35,
            m * f,
            p * (f + 260),
            g + d,
            m * (f + 260),
            p * (f + 700),
            g + d * 0.6,
            m * (f + 700),
          ),
          i < s)
        )
          for (let e = 0; e < 3; e++) {
            let t = i * 4 + e,
              n = t + 4;
            l.push(t, t + 1, n, t + 1, n + 1, n);
          }
      }
      let u = new ee();
      (u.setAttribute(`position`, new w(c, 3)),
        u.setIndex(l),
        u.computeVertexNormals(),
        i.push(B(u, a)));
    }
    let s = new r(
      V(i),
      z(`
      col += vec3(0.02, 0.06, 0.04) * smoothstep(0.7, 1.0, n.y);`),
    );
    ((s.name = `coast`),
      (s.material.side = 2),
      (s.frustumCulled = !1),
      Y.add(s));
    let l = new f(1, 1, 1);
    l.translate(0, 0.5, 0);
    let u = P(
        `
      attribute vec4 aInfo; varying vec3 vW; varying vec3 vN; varying vec3 vLoc; varying vec4 vInfo; varying vec3 vS;
      void main(){
        vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vS = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * (normal / (vS * vS)));
        vW = w.xyz; vLoc = position; vInfo = aInfo;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
        `
      varying vec3 vW; varying vec3 vN; varying vec3 vLoc; varying vec4 vInfo; varying vec3 vS;
      void main(){
        vec3 n = normalize(vN);
        vec3 base = mix(vec3(0.05, 0.06, 0.08), vec3(0.09, 0.1, 0.12), vInfo.y);
        vec3 col = lightIt(base, n);
        // window grid on the walls (3.6 m floors), lit at random, warm or cool
        if (abs(n.y) < 0.5) {
          vec2 f = vec2((abs(n.x) > 0.5 ? vLoc.z * vS.z : vLoc.x * vS.x) / 2.6, vLoc.y * vS.y / 3.6);
          vec2 cell = floor(f); vec2 fr = fract(f);
          float win = step(0.2, fr.x) * step(fr.x, 0.8) * step(0.25, fr.y) * step(fr.y, 0.75);
          float on = step(0.52 - 0.25 * vInfo.z, hash12(cell + vInfo.x * 31.0));
          vec3 wc = mix(vec3(1.0, 0.6, 0.3), vec3(0.5, 0.85, 1.0), step(0.6, hash12(cell * 1.7 + 4.0 + vInfo.x)));
          col += wc * win * on * 1.6;
          // a neon band at the crown
          col += mix(vec3(0.3, 0.85, 0.9), vec3(1.0, 0.82, 0.55), vInfo.w) * smoothstep(0.985, 0.995, vLoc.y) * 2.2;
        }
        col = applyFog(col, vW);
        gl_FragColor = vec4(col, 1.0);
        ${M}
      }`,
      ),
      p = [],
      m = new o(),
      h = new a(),
      _ = new E(),
      v = new E();
    for (let [e, t] of [
      [160, 0.6],
      [178, 1],
      [196, 0.8],
      [221, 1.4],
      [246, 1],
      [268, 0.7],
      [292, 0.9],
    ]) {
      let n = Math.round((d ? 26 : 46) * t);
      for (let r = 0; r < n; r++) {
        let n = (e + (H() - 0.5) * 12 * t) * k,
          r = 2420 + H() * 380,
          i =
            30 +
            (1 - Math.abs((H() + H()) / 2 - 0.5) * 2) ** 2.2 *
              260 *
              t *
              (0.5 + H() * 0.6),
          a = 14 + H() * 24;
        (v.set(
          Math.sin(n) * r,
          g + 4 + F(n * 7 + 1.3, 1.3, 4) * 30,
          Math.cos(n) * r,
        ),
          h.setFromAxisAngle(new E(0, 1, 0), n + (H() - 0.5) * 0.5),
          _.set(a, i, a * (0.7 + H() * 0.6)),
          m.compose(v, h, _),
          p.push({ m: m.clone(), info: [H(), H(), H(), H() < 0.5 ? 0 : 1] }));
      }
    }
    let y = new c(l, u, p.length),
      x = new Float32Array(p.length * 4);
    (p.forEach((e, t) => {
      (y.setMatrixAt(t, e.m), x.set(e.info, t * 4));
    }),
      l.setAttribute(`aInfo`, new n(x, 4)),
      (y.frustumCulled = !1),
      (y.name = `skyline`),
      Y.add(y));
    let C = [];
    for (let [e, t] of [
      [184, 420],
      [214, 520],
      [238, 380],
      [262, 300],
    ]) {
      let n = e * k,
        r = 2560,
        i = new S(1.5, 9, t, 8);
      (i.translate(Math.sin(n) * r, g + t / 2, Math.cos(n) * r),
        C.push(B(i, 1053724)));
      let a = new b(5, 8, 6);
      (a.translate(Math.sin(n) * r, g + t + 2, Math.cos(n) * r),
        C.push(B(a, 0xffd9a0, 3)));
    }
    for (let e = 0; e < (d ? 14 : 26); e++) {
      let e = (150 + H() * 150) * k,
        t = 3200 + H() * 300,
        n = g + 60 + F(e * 7 + 7.7, 7.7, 4) * 180,
        r = Math.sin(e) * t,
        i = Math.cos(e) * t,
        a = new S(0.8, 1.6, 70, 6);
      (a.translate(r, n + 35, i), C.push(B(a, 9279398)));
      for (let t = 0; t < 3; t++) {
        let a = new f(1.4, 30, 0.4);
        (a.translate(0, 15, 0),
          a.rotateZ((t * O) / 3 + H()),
          a.rotateY(e),
          a.translate(r, n + 70, i),
          C.push(B(a, 0xc3ccd8)));
      }
      let o = new b(1.6, 6, 4);
      (o.translate(r, n + 71, i), C.push(B(o, 0xffd9a0, 2.4)));
    }
    let T = new r(V(C), z());
    ((T.frustumCulled = !1), (T.name = `spires`), Y.add(T));
  }
  let _e = d ? 10 : 22,
    ve = new ee();
  (ve.setAttribute(
    `position`,
    new w(
      [
        -0.9, 0.12, -0.1, 0, 0, 0.18, 0, 0, -0.2, 0.9, 0.12, -0.1, 0, 0, 0.18,
        0, 0, -0.2,
      ],
      3,
    ),
  ),
    ve.setAttribute(
      `normal`,
      new w(
        Array(18)
          .fill(0)
          .map((e, t) => +(t % 3 == 1)),
        3,
      ),
    ));
  let X = new c(ve, new i({ color: 0xe8e4dc, side: 2, fog: !0 }), _e),
    ye = Array.from({ length: _e }, () => ({
      cx: (H() - 0.5) * 260,
      cz: (H() - 0.5) * 260,
      r: 30 + H() * 70,
      h: 18 + H() * 40,
      w: (0.12 + H() * 0.12) * (H() < 0.5 ? -1 : 1),
      ph: H() * O,
      s: 1.1 + H() * 0.6,
    }));
  ((X.frustumCulled = !1),
    (X.name = `gulls`),
    y.add(X),
    y.traverse((e) => {
      if (!e.geometry) return;
      let t = e.geometry,
        n = (t.index ? t.index.count : t.attributes.position.count) / 3;
      A[e.name || e.type] = Math.round(e.isInstancedMesh ? n * e.count : n);
    }),
    (y.userData.stats = A));
  let Z = new o(),
    Q = new a(),
    $ = new E(1, 1, 1),
    be = new E(),
    xe = new p();
  function Se(e = s.uniforms.uTime.value) {
    let t = Math.round(l.position.x / 4) * 4,
      n = Math.round(l.position.z / 4) * 4;
    (L.uCenter.value.set(t, n), (J.rotation.y = e * 0.55));
    for (let t of he) {
      let n = m(t.x, t.z, e);
      (xe.set(
        Math.sin(e * 1.3 + t.ph) * 0.12,
        0,
        Math.cos(e * 1.1 + t.ph) * 0.12,
      ),
        Q.setFromEuler(xe),
        be.set(t.x, n, t.z),
        Z.compose(be, Q, $),
        t.mesh.setMatrixAt(t.i, Z));
    }
    for (let e of ge) e.instanceMatrix.needsUpdate = !0;
    for (let t = 0; t < _e; t++) {
      let n = ye[t],
        r = n.ph + e * n.w;
      (be.set(
        n.cx + Math.cos(r) * n.r,
        n.h + Math.sin(e * 0.7 + n.ph) * 3,
        n.cz + Math.sin(r) * n.r,
      ),
        xe.set(
          0,
          -r - (n.w > 0 ? 0 : Math.PI),
          Math.sin(e * 2.4 + n.ph) * 0.25,
        ),
        Q.setFromEuler(xe));
      let i = 0.55 + 0.45 * Math.sin(e * 7 * n.s + n.ph);
      ($.set(n.s, n.s * (0.4 + i), n.s),
        Z.compose(be, Q, $),
        X.setMatrixAt(t, Z));
    }
    ($.set(1, 1, 1), (X.instanceMatrix.needsUpdate = !0));
  }
  return (
    Se(0),
    {
      group: y,
      update(e, t, n) {
        (Se(e ?? s.uniforms.uTime.value), J && (J.visible = !n?.story));
      },
      fog: { color: 2770016, density: 22e-5 },
      farCoast: Y,
      sky: N,
      sunDir: ne,
      setShoreField(e) {
        ((L.uShoreTex.value = e.tex),
          L.uShoreBox.value.set(e.half, e.lo, e.span));
      },
      gulls: X,
      skyRadius: te,
      seaColliders: U,
      lighthouse: K,
      waveHeight: m,
      setShores(e) {
        let t = Math.min(j, e.length);
        for (let n = 0; n < t; n++) ce.value[n].set(e[n].x, e[n].z, e[n].r);
        le.value = t;
      },
      stats: A,
    }
  );
}
export { se as default };
