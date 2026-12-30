// Kawana's two numbered descent lines connect across a shelf of volcanic
// rock. All reef geometry and moving schools are local to the dive layer.
const { sin, cos, PI, abs } = Math,
  TAU = PI * 2;
const basalt = 0x23455a,
  slate = 0x335971,
  ledge = 0x507b87,
  sand = 0xc2c399;
const gold = 0xffc145,
  porcelain = 0xf9e9c0,
  red = 0xff7357,
  blue = 0x2a80b6;
const oak = 0x9c6141,
  tar = 0x4e3838,
  timber = 0x704940,
  brass = 0xe6aa4f;
const pair = [-1, 1];

function seed(value) {
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function kawanaReef(k) {
  const rand = seed(209);
  k.floor(0, 0, 84, 76);
  seabed(k);
  mooring(k, 0, 31, "01", red);
  mooring(k, 32, 18, "02", gold);
  // Leave the dive marker behind the camera on both return walks.
  k.link(0, 31, "Surface at the tide gate", "ground", 0, -57.5, 0, 2.9);
  k.link(32, 18, "Surface at the east pier", "ground", 40.5, 13, -PI / 2, 3);

  brokenHull(k, rand);
  grotto(k, rand);
  terraces(k, rand);
  garden(k, rand);
  wildlife(k, rand);
  eagleRay(k);
  bubbles(k, rand);

  k.find(
    "wreck",
    0,
    -11,
    "The overturned bell",
    "Dive behind the shop. Swim straight through the split in the old wooden hull.",
    "The bell is full of white sand. One word is still legible on its lip, Kawana, the name painted on the beams above the shop door.",
    3,
  );
  k.find(
    "pearl",
    -25,
    -11,
    "Moon in a shell",
    "Take the left opening halfway along the wreck. Follow the glowing fans into the stone arch.",
    "The shell sits beneath a crack in the rock. When the waves pass overhead, a little moon moves across the pearl.",
    3,
  );
}

// Light nets and ripples stay in the sand's local coordinates. The moving
// lines are a single lit surface, independent of the camera and reflections.
function seabed(k) {
  const T = k.T,
    seconds = { value: 0 };
  const bed = new T.MeshLambertMaterial({ color: 0x80bab0 });
  bed.onBeforeCompile = (shader) => {
    shader.uniforms.reefSeconds = seconds;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float reefSeconds;`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec2 q=vReefSand;
        float r=sin(q.x*4.1+2.*sin(q.y*0.9+q.x*.45)+sin(q.y*3.)*.24);
        float grain=fract(sin(dot(floor(q*55.),vec2(13.31,87.3)))*14724.);
        float beach=.5+.25*cos(q.x*.33+q.y*.2)+.25*cos(q.y*.4-q.x*.28);
        diffuseColor.rgb=mix(vec3(.034,.205,.209),vec3(.59,.61,.39),beach)*(.91+.05*r+.06*grain);
        float tm=reefSeconds*.54;
        vec2 a=q*.88 + vec2(sin(q.y*.88+tm), cos(q.x*.65-tm))*.76;
        a+=vec2(cos(q.x*.72-.4*tm),sin(q.y*.8+tm))*.43;
        float net=abs(sin(a.x*1.92+tm)+sin(a.y*2.13-tm*.75)+.63*cos(dot(a,vec2(1.9,-2.1))+tm*.7));
        diffuseColor.rgb+=vec3(.10,.25,.19)*(1.-smoothstep(.0,.198,net))*(.28+.72*beach);
        diffuseColor.rgb += vec3(.075,.165,.19) * (1.-smoothstep(0.,.45,net));
        float cave=1.-smoothstep(6.,12.,distance(q,vec2(-25.,-11.)));
        float hull=1.-smoothstep(.76,1.1,length((q-vec2(0.,-10.))/vec2(6.1,12.5)));
        diffuseColor.rgb*=1.-max(cave*.72,hull*.54);
      `,
      )
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec2 vReefSand;",
      );
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec2 vReefSand;",
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvReefSand=position.xz;",
      );
  };
  bed.customProgramCacheKey = () => "kawana-sand";
  const mesh = new T.Mesh(new T.PlaneGeometry(210, 210).rotateX(-PI / 2), bed);
  mesh.position.y = -0.037;
  mesh.name = "Tide ripples";
  k.group.add(mesh);
  k.animate((time) => (seconds.value = time));
}

function mooring(k, x, z, text, paint) {
  k.cyl(x, 0.062, z, 1.23, 1.41, 0.239, slate, 10);
  k.cyl(x, 0.211, z, 1.22, 1.22, 0.065, paint, 10);
  // Offset ropes keep the landing centre open in both directions.
  for (const side of pair) {
    const u = x + side * 1.84;
    k.cyl(u, 0.365, z, 0.34, 0.51, 0.839, basalt, 8);
    k.rod([u, 0.625, z], [u, 12, z], 0.059, porcelain);
    for (const y of [2.3, 5.4, 8.5]) {
      k.cyl(u, y, z, 0.18, 0.18, 0.82, paint, 8);
      k.cyl(u, y, z, 0.184, 0.184, 0.129, porcelain, 8);
    }
  }
  // Hang the numbers high on the lines so the camera can cross the
  // mooring at normal swimming height without passing through a board.
  const top = 10.72;
  k.box(x, top, z, 3.712, 1.144, 0.141, paint);
  for (const side of pair)
    k.sign(
      "↑   " + text,
      x,
      top,
      z + side * 0.081,
      2.946,
      0.834,
      0xffffff,
      basalt,
      side > 0 ? 0 : PI,
    );
}

function brokenHull(k, rand) {
  // The wreck lies open at both ends and has a broad midships break on
  // both flanks. The split forms a crossroad between cave and garden.
  for (const s of pair) {
    for (const z of [-19.5, -3]) {
      const length = z < -11 ? 10 : 9;
      k.wall(s * 5.47, z, 1.09, length);
      for (let j = 0; j < 10; j++) {
        const plank = length - rand() * 1.35;
        const x = s * (5.29 + 0.287 * sin(0.47 * j));
        const y = 0.411 + 0.645 * j;
        if (j === 6 || j === 7) continue;
        k.box(
          x,
          y,
          z + (length - plank) * 0.44,
          0.286,
          0.61,
          plank,
          [oak, timber, 0x7d5643, 0x6b4036][j % 4],
          0,
          0,
          s * 0.064 * cos(j * 0.9),
        );
      }
      for (let i = 0; i < 4; i++) {
        const v = z + (i - 1.5) * 2.21;
        k.box(s * 5.05, 3.37, v, 0.311, 6.89, 0.374, tar, 0, 0, s * 0.028);
        k.box(s * 5.871, 3.76, v, 0.212, 7.66, 0.343, tar, 0, 0, -s * 0.028);
        k.box(s * 5.38, 4.63, v + 0.893, 0.217, 1.267, 2.11, 0x394850);
        k.ring(s * 5.179, 4.611, v + 0.893, 0.462, 0.082, brass, PI * 0.5);
        k.ring(s * 5.594, 4.611, v + 0.893, 0.462, 0.078, brass, PI * 0.5);
        k.rod([s * 5.163, 5.331, v], [s * 3.683, 7.68, v], 0.22, tar, 0.176, 7);
        k.rod(
          [s * 5.163, 0.1, v],
          [s * 4.161, 1.21, v],
          0.152,
          timber,
          0.172,
          6,
        );
        for (let j = 0; j < 3; j++)
          k.cyl(
            s * 5.132,
            1.293 + j * 0.617,
            v + 0.0161,
            0.071,
            0.124,
            0.23,
            0x85ab77,
            6,
          );
      }
      k.box(s * 5.483, 6.5, z, 0.79, 0.271, length, tar);
      k.box(s * 5.502, 6.73, z, 0.637, 0.099, length, brass);
      // A jagged line of snapped deck planks overhangs the rib cage.
      for (let i = 0; i < 13; i++) {
        const w = 1.16 + rand() * 2.48;
        k.box(
          s * (5.77 - w * 0.5),
          7.71 + rand() * 0.257,
          z - length / 2 + ((i + 0.5) * length) / 13,
          w,
          0.221,
          length / 13 - 0.031,
          i % 2 ? timber : oak,
          0,
          0,
          s * rand() * 0.066,
        );
      }
    }
    for (let j = 0; j < 8; j++) {
      const end = s * (5.31 + rand() * 1.734);
      const base = [s * 5.312, 0.4 + j * 0.812, -14.7];
      k.rod(
        base,
        [end, base[1] + 0.33 - rand() * 0.64, -13.77 + rand() * 0.9],
        0.217,
        timber,
        0.01,
        5,
      );
    }
    // The outer prow framing is visible straight ahead on descent.
    k.rod(
      [s * 4.974, 0.36, 1.12],
      [s * 4.522, 8.74, 1.83],
      0.328,
      tar,
      0.237,
      7,
    );
    k.rod(
      [s * 4.522, 8.74, 1.83],
      [s * 1.43, 8.26, 1.5],
      0.237,
      timber,
      0.193,
      6,
    );
    k.cyl(s * 4.491, 8.74, 1.85, 0.237, 0.452, 0.59, brass, 9);
    k.box(
      s * 4.721,
      3.142,
      1.382,
      1.072,
      5.931,
      0.319,
      0x296d6d,
      0,
      0,
      s * 0.036,
    );
    for (let j = 0; j < 3; j++) {
      k.ring(s * 4.721, 1.5 + j * 1.37, 1.584, 0.311, 0.065, brass);
    }
    k.wall(s * 4.8, 1.37, 1.46, 0.605);
    // Chests and cargo inside the ribs.
    for (const z of [-21, -17.4, -4.374, -2]) {
      const h = 1.02 + rand() * 0.915;
      k.box(s * 3.731, h / 2, z, 1.72, h, 1.511, oak);
      for (const u of [-0.617, 0.617])
        k.box(s * 3.731 + u, h / 2, z, 0.197, h + 0.171, 1.592, 0x38555b);
      k.wall(s * 3.731, z, 1.831, 1.633);
    }
  }
  for (const z of [-23.5, -15, -7.1, 0.422])
    k.box(0, 7.71, z, 11.88, 0.364, 0.461, tar);
  k.box(0, 7.814, 1.411, 9.467, 0.612, 0.476, timber, 0, 0, 0.043);
  k.box(0, 6.935, 1.511, 5.202, 1.384, 0.276, basalt);
  k.sign("K A W A N A", 0, 6.957, 1.673, 4.741, 0.97, 0xfdd783, basalt);
  // Salvage chain, fallen bell, clapper and irregular oxidised brass lip.
  k.cyl(1.215, 0.408, -11, 0.65, 0.374, 0.822, brass, 12);
  k.cyl(1.215, 0.894, -11, 0.893, 0.627, 0.213, 0x5ea59a, 12);
  k.cyl(1.215, 0.997, -11, 0.913, 0.906, 0.071, brass, 12);
  k.cyl(1.215, 1.039, -11, 0.784, 0.786, 0.026, 0xcbc58e, 12);
  k.ball(1.511, 1.04, -11.235, 0.236, 0.179, 0.239, 0x824d25);
  for (let j = 0; j < 10; j++)
    k.ring(
      1.748 + j * 0.29,
      0.103,
      -11 + sin(0.95 * j) * 0.166,
      0.197,
      0.05,
      0x39545b,
      (j % 2) * 0.24,
      ((j % 2) * PI) / 2,
    );
  k.rod([-4.63, 7.781, -20], [-11, 0.55, -24], 0.266, timber, 0.172, 8);
  k.rod(
    [-7.344, 4.583, -21.832],
    [-10.613, 2.104, -14.106],
    0.154,
    tar,
    0.112,
    6,
  );
}

function grotto(k, rand) {
  // Four volcanic pillars with a broken roof. A shaft above the shell
  // admits light, and passages open to all four compass directions.
  for (const side of pair)
    for (const end of pair) {
      const x = -25 + side * 6.124,
        z = -11 + end * 7.438;
      k.wall(x, z, 6.06, 7.61);
      for (let i = 0; i < 8; i++) {
        const u = x + cos(i * 2.4) * 1.721,
          v = z + sin(i * 2.4) * 2.684;
        const h = 8.11 + rand() * 2.112;
        k.cyl(
          u,
          h / 2 - 0.3,
          v,
          1.914,
          2.514,
          h,
          i % 3 === 0 ? basalt : slate,
          7,
          i,
        );
        k.cyl(u, h * 0.62, v, 2.299, 1.953, 0.721, ledge, 7, i);
        k.cyl(u, h - 0.36, v, 1.71, 2.069, 0.858, ledge, 7, i);
        k.cyl(u, h + 0.078, v, 1.443, 1.685, 0.205, 0x41867d, 7, i);
      }
      const roofX = -25 + side * 4.724;
      k.cyl(roofX, 8.869, -11 + end * 4.9, 5.514, 5.183, 2.531, slate, 8, 0.41);
      k.cyl(
        roofX,
        10.574,
        -11 + end * 4.9,
        4.714,
        5.513,
        1.31,
        basalt,
        8,
        0.32,
      );
      for (let j = 0; j < 8; j++) {
        const u = x - side * (1 + rand() * 2),
          v = z - end * (1 + rand() * 3);
        const h = 1 + rand() * 1.4;
        k.cyl(u, 7.916 - h / 2, v, 0.502, 0.031, h, 0x446778, 6);
        k.cyl(u, 7.956 - h, v, 0.092, 0.005, 0.273, 0x9efaf5, 6);
      }
    }
  // A nacre shell with two fluted valves, cupped around a central pearl.
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.183;
    for (const lid of [false, true]) {
      const u = sin(a) * 1.721,
        v = cos(a) * 1.721;
      k.rod(
        [-25, 0.108, -12.42],
        [
          -25 + u,
          lid ? 0.45 + v * 1.266 : 0.241 + v * 0.244,
          -12.42 + v * (lid ? 0.267 : 1.48),
        ],
        0.126,
        i % 2 ? 0xe99cb5 : 0xffddb8,
        0.288,
        7,
      );
    }
  }
  k.ball(-25, 1.159, -11.35, 0.633, 0.633, 0.633, 0xfff7f2);
  k.ball(-24.877, 1.401, -10.829, 0.127, 0.124, 0.122, 0xe7ffff);
}

function terraces(k, rand) {
  // An uneven shelf beyond the swimmable area obscures the seabed edge.
  for (let i = 0; i < 80; i++) {
    const along = i % 20,
      side = Math.floor(i / 20),
      u = along * 4.85 - 46;
    const x = side < 2 ? u : (side === 2 ? 1 : -1) * (47 + rand() * 4);
    const z = side >= 2 ? u : (side === 0 ? 1 : -1) * (43 + rand() * 4);
    const h = 3 + rand() ** 2 * 11;
    k.cyl(x, h / 2 - 1, z, 3.72, 5.311, h, i % 3 ? slate : basalt, 7, i);
    k.cyl(x, h - 1, z, 3.4, 3.912, 0.322, i % 2 ? ledge : 0x42877c, 7, i);
  }
  // Paired stacks frame a series of clear routes. The east side is a
  // garden of stepped plate corals with a natural arch in the middle.
  for (const [x, z, r, h] of [
    [-9, 20, 3, 4.2],
    [9, 20, 3, 3.8],
    [-12, 9, 3.3, 5.11],
    [12, 9, 3.3, 4.68],
    [-31, 11, 3.2, 6.5],
    [19, -6, 3.23, 8.5],
    [31, -6, 3.24, 8.5],
    [32, -22, 3, 6],
    [18, -22, 3, 5.7],
    [-11, -30, 3, 4],
    [10, -30, 3.7, 6.1],
    [17, 29, 2.76, 4.8],
    [-26, 27, 3, 5],
    [-33, -29, 3, 5.2],
    [38, 5, 2.91, 4.26],
  ]) {
    k.wall(x, z, r * 1.58, r * 1.58);
    for (let j = 0; j < 4; j++) {
      const y = h * (0.125 + j * 0.25);
      k.cyl(
        x,
        y,
        z,
        r * (1 - j * 0.118),
        r * (1.14 - j * 0.118),
        h * 0.292,
        j % 2 ? slate : basalt,
        7,
        j,
      );
      k.cyl(
        x,
        y + h * 0.121,
        z,
        r * (1.04 - j * 0.118),
        r * (1.122 - j * 0.118),
        0.28,
        j % 2 ? ledge : 0x45877c,
        7,
        j,
      );
    }
    for (let j = 0; j < 9; j++) {
      const a = j * 2.4,
        y = h * (0.23 + 0.72 * rand()),
        d = r * (1.06 - (y / h) * 0.44);
      const u = x + d * cos(a),
        v = z + d * sin(a),
        size = 0.6 + rand() * 0.69;
      k.cyl(
        u,
        y,
        v,
        size,
        size * 0.45,
        0.227,
        [0xd86e82, 0xe19c56, 0x9267a5][j % 3],
        8,
        j,
      );
      k.cyl(
        u,
        y + 0.133,
        v,
        size * 0.827,
        size,
        0.102,
        [0xffaaad, 0xffd889, 0xd398de][j % 3],
        8,
        j,
      );
    }
  }
  k.rod([19, 7.7, -6], [25, 9.22, -6], 1.642, slate, 1.164, 8);
  k.rod([31, 7.7, -6], [25, 9.22, -6], 1.643, slate, 1.164, 8);
}

function garden(k, rand) {
  function coralFan(x, y, z, h, color, a) {
    const dx = cos(a),
      dz = sin(a);
    const p = (u, v) => [x + u * h * dx, y + v * h, z + u * h * dz];
    k.rod(p(0, 0), p(0, 0.447), 0.072 * h, color, 0.051 * h, 5);
    for (const side of pair)
      for (let j = 0; j < 3; j++) {
        const u = side * (0.49 - 0.156 * j),
          v = 0.566 + 0.161 * j;
        k.rod(p(0, 0.179 + j * 0.13), p(u, v), 0.05 * h, color, 0.027 * h, 5);
        k.rod(p(u, v), p(u * 1.065, v + 0.177), 0.027 * h, color, 0.011 * h, 5);
        k.rod(
          p(u * 0.668, v - 0.124),
          p(u * 0.74, v + 0.085),
          0.021 * h,
          color,
          0.008 * h,
          5,
        );
      }
  }
  for (let i = 0; i < 58; i++) {
    const x = pair[i % 2] * (5 + rand() * 35),
      z = rand() * 68 - 34;
    if (
      (x < 0 && z < 1 && z > -26) ||
      (x > 0 && x < 8 && z < 4 && z > -26) ||
      abs(z + 11) < 2.75 ||
      Math.hypot(x - 32, z - 17) < 4
    )
      continue;
    const h = 0.71 + rand() * 1.561;
    k.cyl(x, 0, z, h * 0.724, h, 0.54, 0x608982, 8, i);
    if (i % 3 === 0) {
      for (let j = 0; j < 6; j++) {
        const u = x + 0.63 * sin(j * 2.3),
          v = z + 0.63 * cos(j * 2.3),
          tip = 0.56 + h * 0.693 * rand();
        k.cyl(u, tip * 0.5, v, 0.237, 0.132, tip, 0x9956a1, 7);
        k.cyl(u, tip, v, 0.241, 0.239, 0.132, 0xffa7ca, 7);
        k.cyl(u, tip + 0.071, v, 0.173, 0.173, 0.025, 0x5d377d, 7);
      }
    } else
      coralFan(
        x,
        0.2,
        z,
        h,
        [0xec576f, 0xff9a57, 0xd980fa, 0xda4058, 0x4bbabd][i % 5],
        i * 0.9,
      );
    for (let j = 0; j < 9; j++) {
      const u = x + sin(j * 5.37) * h,
        v = z + cos(j * 5.37) * h,
        b = 0.25 + rand() * 0.876;
      k.rod(
        [u, -0.07, v],
        [u + 0.34 * b, b, v + 0.06],
        0.093,
        j % 2 ? 0x31a68a : 0x37826d,
        0.008,
        4,
      );
    }
  }
  for (const s of pair) {
    for (const j of [-21, -17, -5, -1]) {
      coralFan(
        -25 + s * 3.122,
        0.06,
        j,
        2.431,
        j === -5 ? 0x65ffd8 : 0xb68df5,
        0.137 * j,
      );
    }
    for (let j = 0; j < 6; j++)
      coralFan(
        s * (4.34 + rand() * 1.84),
        0,
        4 + j * 4,
        1.33 + rand() * 1.237,
        j % 2 ? red : gold,
        j * 0.37,
      );
    coralFan(-25 + s * 7.8, 0, -11 + s * 2.16, 1.66, 0x54fffa, PI / 2);
  }
}

function wildlife(k, rand) {
  // One instanced mesh per school. The disc-shaped fish have forked tails,
  // alternating flank bands, a dark pupil and a long swept dorsal fin.
  const T = k.T,
    dummy = new T.Object3D();
  const vertices = [],
    colors = [];
  const tri = (a, b, c, color) => {
    vertices.push(...a, ...b, ...c);
    const tint = new T.Color(color);
    for (let j = 0; j < 3; j++) colors.push(tint.r, tint.g, tint.b);
  };
  for (const s of pair) {
    const profile = [
      [-0.54, 0.053, 0.021],
      [-0.33, 0.182, 0.071],
      [-0.17, 0.263, 0.129],
      [0.08, 0.292, 0.138],
      [0.197, 0.227, 0.131],
      [0.33, 0.179, 0.114],
      [0.408, 0.126, 0.077],
      [0.551, 0.036, 0.012],
    ];
    for (let i = 0; i + 1 < profile.length; i++) {
      const [u, h, w] = profile[i],
        [v, a, b] = profile[i + 1];
      const color = i === 1 || i === 4 ? 0x1a3447 : 0xffefc1;
      for (const d of pair) {
        const p = [u, d * h, 0],
          q = [v, d * a, 0],
          l = [u, 0, s * w],
          r = [v, 0, s * b];
        tri(p, q, r, color);
        tri(r, l, p, color);
      }
    }
    tri(
      [0.367, 0.015, 0.137 * s],
      [0.434, 0.032, 0.137 * s],
      [0.386, 0.095, 0.137 * s],
      0x14203a,
    );
    tri([-0.29, 0.147, 0], [-0.37, 0.403, 0], [0.212, 0.169, 0], 0xffb343);
    tri([-0.18, -0.183, 0], [-0.34, -0.329, 0], [0.153, -0.217, 0], 0xff9241);
    tri(
      [0.062, 0.051, 0.146 * s],
      [-0.15, -0.11, 0.275 * s],
      [0.209, -0.027, 0.113 * s],
      0xffbe57,
    );
  }
  for (const s of pair)
    tri(
      [-0.486, 0.055 * s, 0],
      [-0.82, 0.219 * s, 0],
      [-0.657, -0.045 * s, 0],
      0xff842d,
    );
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const paint = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    vertexColors: true,
  });
  for (const [x, y, z, r, count, tint] of [
    [0, 3.21, 12, 5.2, 21, 0xffcc62],
    [25, 4.12, -14, 7, 29, 0x76edff],
    [-24, 4.531, 11, 5.9, 14, 0xffcb6e],
    [4, 6.256, -29, 7.13, 24, 0x89ceff],
  ]) {
    const shoal = new T.InstancedMesh(geo, paint, count);
    shoal.name = "Butterflyfish";
    shoal.frustumCulled = false;
    k.group.add(shoal);
    const offsets = Array.from({ length: count }, (_, i) => {
      shoal.setColorAt(i, new T.Color(i % 4 === 0 ? 0xffffff : tint));
      return [
        rand() * 1.72,
        r - 1.81 + rand() * 3.43,
        y - 1.72 + rand() * 3.44,
        0.464 + rand() * 0.614,
      ];
    });
    k.animate((t) => {
      for (let i = 0; i < count; i++) {
        const [phase, d, h, sz] = offsets[i],
          a = t * 0.334 + phase;
        dummy.position.set(
          x + d * sin(a),
          h + 0.39 * sin(t * 0.92 + i),
          z + d * cos(a),
        );
        dummy.rotation.set(
          0.095 * sin(t * 4 + i),
          a + 0.08 * sin(t * 8 + i),
          0.068 * cos(t * 1.23 + i),
          "YXZ",
        );
        dummy.scale.setScalar(sz);
        dummy.updateMatrix();
        shoal.setMatrixAt(i, dummy.matrix);
      }
      shoal.instanceMatrix.needsUpdate = true;
    });
  }
}

// A spotted eagle ray circles the clearing. Each section of the fin lags
// the previous one, so the stroke travels outward from the shoulders.
function eagleRay(k) {
  const T = k.T,
    verts = [],
    RGB = [],
    profiles = [];
  for (let j = -12; j <= 12; j++) {
    const t = abs(j / 12),
      w = j * 0.21;
    const nose = 1.041 - 1.345 * t + 0.184 * cos(t * PI);
    const back = -1.16 + 0.268 * sin(t * PI) + 0.499 * t;
    profiles.push([
      [nose, 0, w],
      [nose * 0.61 + back * 0.39, 0.282 * (1 - t) ** 3, w],
      [back, 0, w],
      [nose * 0.63 + back * 0.37, -0.17 * (1 - t) ** 3, w],
    ]);
  }
  function tri(a, b, c, ink) {
    verts.push(...a, ...b, ...c);
    const col = new T.Color(ink);
    for (let i = 0; i < 3; i++) RGB.push(col.r, col.g, col.b);
  }
  for (let n = 1; n < profiles.length; n++) {
    const left = profiles[n - 1],
      right = profiles[n];
    for (let j = 0; j < 4; j++) {
      const next = (j + 1) % 4;
      const color = j < 2 ? (j ? 0x183553 : 0x204964) : 0x9acdd3;
      tri(left[j], left[next], right[next], color);
      tri(left[j], right[next], right[j], color);
    }
    if (n > 3 && n < 21) {
      const [x, y, z] = left[1];
      tri(
        [x, y + 0.015, z],
        [x + 0.063, y + 0.012, z + 0.044],
        [x - 0.021, y + 0.012, z + 0.082],
        0xc4f0ef,
      );
    }
  }
  tri([-1, 0.026, -0.091], [-1, 0.026, 0.091], [-3.67, 0.121, 0], basalt);
  tri([-1, 0.13, 0], [-0.83, -0.102, 0], [-3.67, 0.122, 0], basalt);
  const geometry = new T.BufferGeometry();
  const attr = new T.Float32BufferAttribute(verts, 3);
  geometry.setAttribute("position", attr);
  geometry.setAttribute("color", new T.Float32BufferAttribute(RGB, 3));
  const wing = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  wing.name = "Eagle ray";
  wing.frustumCulled = false;
  k.group.add(wing);
  k.animate((t) => {
    const a = t * 0.225;
    wing.position.set(
      14 * sin(a),
      6.94 + 0.376 * sin(1.1 * t),
      13 + 7 * cos(a),
    );
    wing.rotation.y = Math.atan2(7 * sin(a), 14 * cos(a));
    for (let i = 0; i < attr.count; i++) {
      const u = abs(verts[i * 3 + 2]) * 0.401;
      attr.setY(
        i,
        verts[i * 3 + 1] +
          0.911 * u * u * sin(t * 2.13 - u * 1.89 + verts[i * 3] * 0.4),
      );
    }
    attr.needsUpdate = true;
  });
}

// Bubble ribbons give the diver a vertical bearing at each ascent line.
function bubbles(k, rand) {
  const T = k.T,
    dummy = new T.Object3D();
  const mesh = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({
      color: 0xc7feff,
      transparent: true,
      opacity: 0.39,
      depthWrite: false,
    }),
    84,
  );
  mesh.frustumCulled = false;
  mesh.name = "Ascent bubbles";
  k.group.add(mesh);
  const locations = [
    [2, 31],
    [30, 18],
    [-27, -12],
    [4.23, -15.8],
  ];
  const offsets = Array.from({ length: mesh.count }, (_, j) => [
    ...locations[j % 4],
    rand() * 10,
    0.023 + rand() * 0.066,
  ]);
  k.animate((t) => {
    for (let i = 0; i < mesh.count; i++) {
      const [x, z, y, r] = offsets[i],
        h = (y + t * (0.76 + 6 * r)) % 10.7;
      dummy.position.set(
        x + 0.27 * cos(i + h * 1.6) + h * 0.029,
        h,
        z + 0.28 * sin(i + h * 0.766),
      );
      dummy.scale.setScalar(r * (0.65 + 0.065 * h));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
}
