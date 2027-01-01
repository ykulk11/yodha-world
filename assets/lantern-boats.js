// A festival junk, bow towards +Z. The sheer, battens, cabins, rigging and
// lanterns share one geometry and use baked colour instead of point lights.
export function lanternBoat(T) {
  const { sin, cos, PI } = Math;
  const positions = [], colors = [], city = [], indices = [];
  const ink = 0x162339, blue = 0x24506a, cedar = 0x7a3e32, deck = 0xaf663f;
  const gold = 0xffb658, rope = 0x6d4435, spar = 0x352436;
  const flame = new T.Color(0xffba59).multiplyScalar(4.8);
  const silk = new T.Color(0xffda80).multiplyScalar(1.55);
  const panels = [0xc43e37, 0xfe6c3b, 0xff8a43, 0xff924a, 0xfc7538, 0xea4330, 0xab243c];
  // The capital's ferries carry photovoltaic sails. The small coastal ports
  // keep their red silk. Both palettes use the same trim, crests and rigging.
  const cells = [0x974df9, 0x5859f6, 0x3f80ef, 0x2379d5, 0x195fa8, 0x15487f, 0x26335f];
  const neon = new T.Color(0x4fdcff).multiplyScalar(2.15);
  const night = new Map([
    [ink, 0x0a1233], [blue, 0x163458], [cedar, 0x192741], [deck, 0x445b74],
    [gold, neon], [spar, 0x99b9cf], [rope, 0x5796c4], [0xffc37d, 0x6b6aef],
    [flame, new T.Color(0xffac63).multiplyScalar(3.4)],
    [silk, new T.Color(0x93faff).multiplyScalar(3.3)],
    ...panels.map((tint, i) => [tint, cells[i]]),
  ]);
  const color = new T.Color(), alt = new T.Color();
  function face(tint, a, b, c, d) {
    const start = positions.length / 3;
    color.set(tint);
    alt.set(night.get(tint) ?? tint);
    for (const p of d ? [a, b, c, d] : [a, b, c]) {
      const light = p[3] ?? 1;
      positions.push(p[0], p[1], p[2]);
      colors.push(color.r * light, color.g * light, color.b * light);
      city.push(alt.r * light, alt.g * light, alt.b * light,
        panels.includes(tint) || tint === 0xffc37d ? 1 : 0);
    }
    indices.push(start, start + 1, start + 2);
    if (d) indices.push(start + 2, start + 3, start);
  }
  function rod(a, b, r, tint, end = r, sides = 4) {
    const dir = new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
    const u = new T.Vector3(1, 0, 0);
    if (Math.abs(dir.x) > 0.9) u.set(0, 0, 1);
    u.cross(dir).normalize();
    const v = new T.Vector3().crossVectors(dir, u);
    function point(p, radius, step) {
      const angle = (2 * PI * (step + 0.5)) / sides;
      const x = cos(angle), y = sin(angle);
      return [
        p[0] + radius * (x * u.x + y * v.x),
        p[1] + radius * (x * u.y + y * v.y),
        p[2] + radius * (x * u.z + y * v.z),
        0.86 + 0.29 * (x * u.y + y * v.y - 0.5 * x),
      ];
    }
    for (let i = 0; i < sides; ++i) {
      face(tint, point(a, r, i), point(b, end, i), point(b, end, i + 1), point(a, r, i + 1));
    }
  }
  function lantern([x, y, z], r) {
    const at = (h) => [x, y + h * r, z];
    rod(at(-1.28), at(0), r * 0.58, flame, r, 6);
    rod(at(0), at(1.28), r, flame, r * 0.58, 6);
    rod(at(1.25), at(1.78), r, ink, r * 0.15, 6);
    rod(at(-1.5), at(-1.2), r * 0.52, gold, r * 0.7);
  }

  // Planking follows the upsweep of the gunwales at prow and stern.
  const hull = [
    [-5.8, 1.25, 1.83], [-4.6, 1.6, 1.52], [-2.7, 1.84, 1.17],
    [0, 1.91, 1], [2.3, 1.65, 1.1], [4.2, 1, 1.43], [6.15, 0.045, 2.19],
  ];
  const stripes = [ink, blue, gold, cedar, ink, gold];
  function profile(s, [z, w, h]) {
    return [
      [0, -1.27, z * 0.74], [s * w * 0.85, -0.25, z * 0.86],
      [s * w * 0.96, h * 0.36, z * 0.95], [s * w * 0.97, h * 0.43, z * 0.96],
      [s * w, h - 0.37, z * 0.988], [s * w, h - 0.11, z], [s * w, h, z],
    ];
  }
  for (const s of [-1, 1]) {
    let prev;
    for (const row of hull) {
      const cur = profile(s, row);
      if (prev) {
        stripes.forEach((c, i) => face(c, prev[i], cur[i], cur[i + 1], prev[i + 1]));
        const a = prev[6], b = cur[6];
        face(deck, a, b, [0, b[1], b[2]], [0, a[1], a[2]]);
        rod([a[0], a[1] + 0.44, a[2]], [b[0], b[1] + 0.44, b[2]], 0.053, cedar);
        for (const t of [0, 0.5]) {
          const x = a[0] * (1 - t) + b[0] * t, y = a[1] * (1 - t) + b[1] * t;
          const z = a[2] * (1 - t) + b[2] * t;
          rod([x, y, z], [x, y + 0.48, z], 0.054, gold);
        }
      }
      prev = cur;
    }
    // Glazed cabin amidships, with a curved, overhanging teal roof.
    const panel = (z, y) => [s * 1.23, y, z];
    face(cedar, panel(-4.6, 1.52), panel(-2, 1.13), panel(-2, 1.85), panel(-4.6, 1.85));
    face(flame, panel(-4.6, 1.85), panel(-2, 1.85), panel(-2, 2.48), panel(-4.6, 2.48));
    for (let i = 0; i <= 5; ++i) {
      const z = -4.6 + 0.52 * i;
      rod(panel(z, 1.83), panel(z, 2.53), i % 5 ? 0.04 : 0.12, spar);
    }
    rod(panel(-4.6, 2.28), panel(-2, 2.28), 0.036, spar);
    for (const z of [-4.6, -2]) {
      face(cedar, panel(z, 1.1), [0, 1.1, z], [0, 2.84, z], panel(z, 2.5));
    }
    for (let i = 0; i < 3; ++i) {
      const from = (x) => [s * x, 2.82 - 0.35 * sin(x), -4.95];
      const to = (x) => [s * x, 2.82 - 0.35 * sin(x), -1.77];
      const l = i * 0.53, r = l + 0.53;
      face(i ? blue : 0x357579, from(l), to(l), to(r), from(r));
      rod(from(r), to(r), 0.048, i === 2 ? gold : ink);
    }
    for (const [z, h, w] of [[-5.63, 2.76, 1.25], [0, 2.01, 1.92], [4.2, 2.47, 1]]) {
      rod([s * w, h - 1.04, z], [s * w, h, z], 0.055, spar);
      lantern([s * w, h + 0.28, z], 0.235);
    }
  }
  for (const row of [hull[0], hull[hull.length - 1]]) {
    const a = profile(-1, row), b = profile(1, row);
    stripes.forEach((tint, i) => face(tint, a[i], b[i], b[i + 1], a[i + 1]));
  }

  rod([0, 1, 0.75], [0, 11.5, 0.75], 0.18, spar, 0.078, 7);
  rod([0, 1.7, 5.16], [0, 3.1, 7], 0.13, gold, 0.08);
  rod([0, 1.64, -5.38], [0, 5.35, -5.67], 0.117, spar, 0.059);
  for (const p of [[0, 3.1, 7], [0, 5.35, -5.67]]) {
    rod(p, [0, 11.14, 0.75], 0.031, rope);
    lantern(p, 0.26);
  }
  lantern([0, 11.57, 0.75], 0.19);
  // The batten ends trace a fan. The silk is slightly bellied between them.
  function fabric(u, v, offset = 0) {
    const width = 4.4 + 0.75 * sin(PI * v) - 2.35 * v ** 4;
    return [
      0.23 + 0.41 * sin(u * PI) + 0.095 * sin(v * PI * 7) ** 2 + offset,
      3.02 + 7.64 * v + (0.34 - 0.82 * v) * u,
      0.78 - width * u,
      0.64 + 0.49 * sin(PI * u) + 0.15 * cos(PI * v * 14),
    ];
  }
  for (let i = 0; i <= 14; ++i) {
    for (let j = 0; j < 8; ++j) {
      const a = j / 8, b = a + 0.125, v = i / 14, w = (i + 1) / 14;
      if (i < 14) face(panels[i >> 1], fabric(a, v), fabric(b, v), fabric(b, w), fabric(a, w));
      if (!(i % 2)) rod(fabric(a, v), fabric(b, v), 0.04, i % 14 ? cedar : gold);
    }
  }
  // Four long and four short rays, repeated on both faces of the mainsail.
  for (const s of [-1, 1]) {
    const point = (r, a) => fabric(0.51 + r * 0.32 * cos(a), 0.48 + r * 0.257 * sin(a), 0.17 * s);
    for (let i = 0; i < 16; ++i) {
      const ray = (k) => point(k % 2 ? 0.23 : k % 4 ? 0.58 : 1, k * PI / 8);
      face(silk, point(0, 0), ray(i), ray(i + 1));
    }
  }
  const jib = (u, v) => [
    -0.07 - 0.32 * sin(PI * u) * (1 - v), 2.35 + 6.9 * v + 0.29 * u * (1 - v),
    1.08 + 4.4 * u * (1 - v), 0.56 + 0.36 * sin(PI * u),
  ];
  for (let i = 0; i < 6; ++i) {
    const u = i / 6, v = (i + 1) / 6;
    face(i === 5 ? gold : 0xffc37d, jib(u, 0), jib(v, 0), jib(1, 1));
  }
  face(0xcf3944, [0, 11.17, 0.75], [0, 10.73, 0.75], [0.26, 10.97, -1.7]);
  face(0xffc780, [0.26, 10.97, -1.7], [0, 11.17, 0.75], [0.46, 11.25, -2.28]);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setAttribute("city", new T.Float32BufferAttribute(city, 4));
  g.setIndex(indices);
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    vertexShader: `
      attribute vec4 city;
      varying vec3 tint, grid;
      void main(){
        bool home = length(instanceMatrix[3].xz) < 200.;
        tint = home ? city.rgb : color;
        grid = vec3(position.z * 2., position.y * 1.84, home ? city.a : 0.);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec3 tint, grid;
      void main(){
        vec2 aa = max(fwidth(grid.xy), vec2(.001));
        vec2 dist = abs(fract(grid.xy) - .5);
        vec2 cells = 1. - smoothstep(vec2(0.), aa + .012, dist);
        float detail = 1. - smoothstep(.05, .24, max(aa.x, aa.y));
        vec3 lines = vec3(.13, .55, .7) * max(cells.x, cells.y);
        gl_FragColor = vec4(tint + lines * grid.z * detail, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  return [g, material];
}
