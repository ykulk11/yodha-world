// Local +Z is forward. Keep the game's sole, hip, shoulder and seat pivots
// fixed so all the existing camera, floor, vehicle and ride offsets still work.
const { sin, cos, PI, min, max } = Math;
const TAU = PI * 2;
const wool = 0x27334c,
  ink = 0x141c30,
  slate = 0x384865,
  piping = 0x566782;
const boot = 0x24212b,
  leather = 0x40333a,
  brass = 0xe2ab68;
const skin = 0xc78258,
  shadowSkin = 0xa16045,
  hair = 0x101321;
const red = 0xef342a,
  ruby = 0xbb1421,
  wine = 0x820f22;

// Build each joint as one vertex-coloured mesh. Elliptical sections are
// specified from the bottom up as [height, half-width, half-depth, z, x].
function workshop(T) {
  const xyz = [],
    rgb = [],
    color = new T.Color();
  function tri(tint, a, b, c) {
    xyz.push(...a, ...b, ...c);
    color.setHex(tint);
    for (let i = 0; i < 3; i++) rgb.push(color.r, color.g, color.b);
  }
  function quad(tint, a, b, c, d) {
    tri(tint, a, b, c);
    tri(tint, a, c, d);
  }
  function loft(tint, rows, n = 10) {
    const point = ([y, w, d, z = 0, x = 0], j) => [
      x + w * sin((TAU * j) / n),
      y,
      z + d * cos((TAU * j) / n),
    ];
    for (let i = 1; i < rows.length; i++) {
      const p = rows[i - 1],
        q = rows[i],
        c = Array.isArray(tint) ? tint[i - 1] : tint;
      for (let j = 0; j < n; j++) {
        const a = point(p, j),
          b = point(p, j + 1),
          d = point(q, j),
          e = point(q, j + 1);
        quad(c, a, b, e, d);
        if (i === 1) tri(c, b, a, [p[4] || 0, p[0], p[3] || 0]);
        if (i === rows.length - 1) tri(c, d, e, [q[4] || 0, q[0], q[3] || 0]);
      }
    }
  }
  function finish(parent, material, name) {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, material);
    mesh.name = name;
    parent.add(mesh);
    xyz.length = rgb.length = 0;
    return mesh;
  }
  return { tri, quad, loft, finish };
}

function makeHead(b, joint, material) {
  b.loft(
    [shadowSkin, skin, skin, skin, skin],
    [
      [0.067, 0.038, 0.039, 0.046],
      [0.094, 0.072, 0.072, 0.026],
      [0.145, 0.096, 0.094, 0.009],
      [0.204, 0.098, 0.099, 0.005],
      [0.252, 0.091, 0.088, 0.001],
      [0.292, 0.058, 0.067, 0],
    ],
    12,
  );
  for (const s of [-1, 1]) {
    b.loft(
      skin,
      [
        [0.121, 0.011, 0.011, 0, s * 0.093],
        [0.153, 0.015, 0.021, 0, s * 0.098],
        [0.175, 0.009, 0.015, 0, s * 0.094],
      ],
      6,
    );
    // Eyes follow the plane of the cheekbones, with a narrow upper lid.
    b.quad(
      0x2c1920,
      [0.022 * s, 0.161, 0.105],
      [0.061 * s, 0.163, 0.094],
      [0.061 * s, 0.171, 0.094],
      [0.022 * s, 0.171, 0.105],
    );
    b.quad(
      hair,
      [0.017 * s, 0.186, 0.106],
      [0.064 * s, 0.188, 0.092],
      [0.056 * s, 0.194, 0.096],
      [0.02 * s, 0.193, 0.106],
    );
  }
  b.tri(
    shadowSkin,
    [0, 0.168, 0.103],
    [-0.012, 0.134, 0.102],
    [0, 0.135, 0.118],
  );
  b.tri(0xe9a477, [0, 0.168, 0.103], [0.012, 0.134, 0.102], [0, 0.135, 0.118]);
  b.tri(
    0x804339,
    [-0.022, 0.113, 0.099],
    [0.024, 0.115, 0.098],
    [0, 0.109, 0.103],
  );
  b.loft(
    [hair, 0x161828, 0x191e33, 0x21263a],
    [
      [0.086, 0.063, 0.052, -0.05],
      [0.142, 0.097, 0.074, -0.041],
      [0.215, 0.113, 0.119, -0.008],
      [0.286, 0.099, 0.1, -0.006],
      [0.325, 0.042, 0.053, -0.008, -0.01],
    ],
    12,
  );
  // Each lock has a broad root and a bent, tapered point. Overlapping the
  // crown with shorter locks keeps the silhouette readable in rear view.
  function lock(x, y, z, dx, dy, dz, w, c) {
    const len = Math.hypot(dx, dy, dz);
    const ux = (-dz / len) * w,
      uz = (dx / len) * w;
    const left = [x - ux, y, z - uz],
      right = [x + ux, y, z + uz];
    const edge = [x + dx * 0.53, y + dy * 0.56 + w * 0.6, z + dz * 0.53];
    const tip = [x + dx, y + dy, z + dz];
    b.tri(c, left, right, edge);
    b.tri(c, left, edge, tip);
    b.tri(hair, right, edge, tip);
    b.tri(hair, right, left, tip);
  }
  for (let i = 0; i < 15; i++) {
    const a = (i * TAU) / 15,
      x = sin(a),
      z = cos(a),
      bangs = z > 0.45;
    lock(
      x * 0.083,
      0.269 + 0.016 * cos(i * 7),
      z * 0.08 - 0.006,
      x * 0.057 - 0.029,
      -0.065 - 0.029 * sin(i * 4) - (bangs ? 0 : 0.025),
      z * 0.058,
      0.056,
      i % 3 ? 0x131622 : 0x1c2133,
    );
  }
  for (let i = 0; i < 9; i++) {
    const a = (i * TAU) / 9;
    lock(
      0.047 * sin(a),
      0.286,
      0.054 * cos(a),
      0.074 * sin(a) - 0.047,
      0.018 + 0.025 * sin(i * 3.8),
      0.084 * cos(a),
      0.054,
      i % 2 ? 0x212639 : 0x161a2a,
    );
  }
  lock(-0.025, 0.293, -0.01, -0.081, 0.063, -0.04, 0.033, 0x20263a);
  lock(0.023, 0.301, 0.02, -0.061, 0.065, 0.036, 0.021, 0x272c40);
  for (let i = 0; i < 11; i++) {
    const angle = 1.18 + i * 0.395;
    const x = sin(angle),
      z = cos(angle);
    lock(
      0.092 * x,
      0.208,
      0.084 * z - 0.012,
      0.031 * x - 0.019,
      -0.082 - 0.031 * sin(i * 4.2),
      0.038 * z - 0.011,
      0.037,
      i % 2 ? 0x1c2033 : 0x151824,
    );
  }
  // Loose fringe across the brow, with two shorter tufts on the windward side.
  b.tri(
    0x151926,
    [-0.027, 0.269, 0.104],
    [0.041, 0.266, 0.099],
    [-0.019, 0.18, 0.113],
  );
  b.tri(
    0x1e2235,
    [0.021, 0.255, 0.109],
    [0.053, 0.27, 0.084],
    [0.048, 0.199, 0.111],
  );
  b.tri(
    hair,
    [-0.067, 0.259, 0.081],
    [-0.012, 0.232, 0.117],
    [-0.082, 0.156, 0.086],
  );
  lock(0.073, 0.244, 0.012, 0.07, 0.015, -0.024, 0.049, 0x161a2b);
  lock(0.069, 0.211, 0.018, 0.071, -0.05, -0.034, 0.044, 0x171a29);
  b.finish(joint, material, "Traveller • face and wind-swept hair");
}

function makeCoat(b, torso, material, silk) {
  b.loft(
    [ink, wool, wool, slate, wool],
    [
      [-0.041, 0.181, 0.127],
      [0.073, 0.16, 0.105],
      [0.171, 0.148, 0.103],
      [0.39, 0.192, 0.131, 0.007],
      [0.484, 0.221, 0.115],
      [0.528, 0.112, 0.082],
    ],
    12,
  );
  b.loft(
    skin,
    [
      [0.496, 0.067, 0.072],
      [0.657, 0.061, 0.063],
    ],
    10,
  );
  b.loft(
    ink,
    [
      [0.074, 0.162, 0.109],
      [0.117, 0.158, 0.108],
    ],
    12,
  );
  b.quad(
    brass,
    [-0.032, 0.081, 0.111],
    [0.032, 0.081, 0.111],
    [0.032, 0.112, 0.111],
    [-0.032, 0.112, 0.111],
  );
  for (const s of [-1, 1]) {
    b.quad(
      0x445677,
      [s * 0.133, 0.507, 0.073],
      [s * 0.102, 0.445, 0.121],
      [s * 0.009, 0.27, 0.13],
      [s * 0.033, 0.416, 0.142],
    );
    b.tri(
      ink,
      [s * 0.113, 0.459, 0.112],
      [s * 0.014, 0.257, 0.128],
      [s * 0.158, 0.387, 0.092],
    );
    // Shoulder yoke, inverted back pleat and accents above the belt.
    b.quad(
      piping,
      [s * 0.009, 0.464, -0.126],
      [s * 0.151, 0.475, -0.095],
      [s * 0.145, 0.461, -0.098],
      [s * 0.009, 0.447, -0.13],
    );
    b.tri(
      0x1b243d,
      [0, 0.135, -0.11],
      [s * 0.007, 0.45, -0.126],
      [s * 0.014, 0.169, -0.106],
    );
    b.quad(
      0x414e69,
      [s * 0.142, 0.198, -0.042],
      [s * 0.103, 0.134, -0.091],
      [s * 0.017, 0.117, -0.112],
      [s * 0.1, 0.152, -0.094],
    );
    for (const h of [0.178, 0.256]) {
      b.loft(
        brass,
        [
          [h - 0.009, 0.009, 0.009, h * 0.143 + 0.083, s * 0.047],
          [h + 0.009, 0.009, 0.009, h * 0.143 + 0.083, s * 0.047],
        ],
        6,
      );
    }
  }
  b.finish(torso, material, "Traveller • tailored coat");
  b.loft(
    [wine, ruby, red, ruby],
    [
      [0.465, 0.105, 0.111, 0.011],
      [0.49, 0.145, 0.132, 0.008],
      [0.531, 0.137, 0.124],
      [0.567, 0.128, 0.109, -0.002],
      [0.607, 0.1, 0.091, -0.009],
    ],
    14,
  );
  b.loft(
    [ruby, red],
    [
      [0.49, 0.055, 0.037, -0.11, -0.054],
      [0.53, 0.065, 0.057, -0.119, -0.058],
      [0.578, 0.041, 0.026, -0.115, -0.059],
    ],
    8,
  );
  b.tri(
    0xff6045,
    [-0.115, 0.568, 0.054],
    [0.123, 0.519, 0.068],
    [-0.019, 0.541, 0.135],
  );
  b.finish(torso, silk, "Traveller • scarf knot");
}

function makeLimbs(b, bones, material) {
  for (const limb of bones) {
    const { thigh, shin, arm, fore } = limb;
    b.loft(
      [ink, 0x263046, 0x30364a, ink],
      [
        [-0.492, 0.057, 0.062],
        [-0.437, 0.072, 0.079],
        [-0.344, 0.069, 0.078],
        [-0.112, 0.084, 0.098],
        [0.038, 0.078, 0.084],
      ],
    );
    b.finish(thigh, material, "Trouser leg");
    b.loft(
      [boot, leather, boot, ink, 0x30364a, ink],
      [
        [-0.433, 0.062, 0.071],
        [-0.345, 0.059, 0.064],
        [-0.327, 0.064, 0.069],
        [-0.223, 0.069, 0.073],
        [-0.198, 0.065, 0.069],
        [-0.109, 0.071, 0.076],
        [0.016, 0.061, 0.065],
      ],
    );
    b.loft(
      [0x111321, boot, leather],
      [
        [-0.486, 0.07, 0.132, 0.056],
        [-0.461, 0.071, 0.133, 0.056],
        [-0.423, 0.065, 0.129, 0.056],
        [-0.387, 0.059, 0.074, 0.005],
      ],
    );
    b.finish(shin, material, "Boot and shin");
    b.loft(
      [ink, wool, slate, wool, slate],
      [
        [-0.33, 0.047, 0.055],
        [-0.27, 0.056, 0.061],
        [-0.225, 0.052, 0.06],
        [-0.099, 0.066, 0.069],
        [-0.004, 0.068, 0.079],
        [0.037, 0.043, 0.056],
      ],
    );
    b.finish(arm, material, "Overcoat sleeve");
    b.loft(
      [ink, wool, piping, wool, ink, wool],
      [
        [-0.29, 0.048, 0.05],
        [-0.268, 0.054, 0.056],
        [-0.25, 0.053, 0.053],
        [-0.24, 0.054, 0.054],
        [-0.109, 0.053, 0.056],
        [-0.031, 0.059, 0.061],
        [0.018, 0.047, 0.05],
      ],
    );
    b.loft(
      [boot, leather, boot],
      [
        [-0.382, 0.027, 0.027, 0.02],
        [-0.358, 0.04, 0.043, 0.018],
        [-0.304, 0.042, 0.047, 0.009],
        [-0.27, 0.037, 0.041],
      ],
      8,
    );
    b.finish(fore, material, "Glove and cuff");
  }
}

// Indexed, two-sided fabric. Topology and colours are fixed; only positions
// and normals change. Both scarf tails share a single draw call.
function cloth(T, parent, material, name, parts, rows, cols, tint) {
  const geo = new T.BufferGeometry(),
    colors = [],
    indices = [];
  const pos = new T.BufferAttribute(
    new Float32Array(parts * rows * cols * 3),
    3,
  );
  const c = new T.Color();
  for (let p = 0; p < parts; p++) {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        c.setHex(tint(p, i, j));
        colors.push(c.r, c.g, c.b);
        const a = (p * rows + i) * cols + j;
        if (j && i)
          indices.push(a - cols - 1, a - 1, a, a, a - cols, a - cols - 1);
      }
    }
  }
  geo.setAttribute("position", pos);
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  const mesh = new T.Mesh(geo, material);
  mesh.name = name;
  mesh.frustumCulled = false;
  parent.add(mesh);
  return {
    pos,
    refresh() {
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}

function makeFabric(T, torso, hips, material, silk) {
  const scarf = cloth(
    T,
    torso,
    silk,
    "Traveller • ribbons",
    2,
    21,
    4,
    (p, i, j) => [wine, p ? ruby : red, p ? red : 0xff4d32, ruby][j],
  );
  const hem = cloth(
    T,
    hips,
    material,
    "Traveller • coat tails",
    1,
    7,
    25,
    (_, i, j) => (i === 6 ? ink : [slate, wool, 0x1b263e, 0x35405b][j % 4]),
  );
  const quiet = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  return function flutter(time, pace, run, jump, seat, step) {
    // A crosswind pushes to the viewer's right at rest. Forward motion
    // rotates both lengths of cloth downwind, behind the shoulders.
    const t = quiet?.matches ? 0 : time;
    const pull = pace * (0.46 + 0.34 * run);
    let idx = 0;
    for (let p = 0; p < 2; p++) {
      const length = (p ? 0.82 : 1.27) * (1 - 0.88 * seat);
      const bearing = 0.39 + p * 0.12 + 0.74 * pull + 0.094 * sin(t * 0.93);
      const dx = -cos(bearing),
        dz = -sin(bearing);
      for (let i = 0; i <= 20; i++) {
        const f = i / 20,
          u = f * length;
        const phase = 7.4 * f - t * 3.8 + p * 0.95;
        const swing = u * (0.106 * sin(phase) + 0.042 * sin(phase * 1.63));
        const lift =
          u *
          (0.102 * sin(phase - 0.55) + 0.048 * sin(phase * 1.7) + 0.09 * jump);
        const twist = 0.38 * sin(phase * 0.8) + 0.45 * f * cos(phase + 1.1);
        const w =
          (p ? 0.034 : 0.057) * (1 - 0.24 * f) * (1 + 0.12 * sin(phase));
        for (let j = 0; j < 4; j++) {
          const side = j / 1.5 - 1;
          const edge = swing + side * w * sin(twist);
          const notch =
            i === 20 && (j === 1 || j === 2) ? 0.061 * (1 - seat) : 0;
          scarf.pos.setXYZ(
            idx++,
            -0.06 + dx * (u - notch) - dz * edge,
            0.54 + lift - u * (p ? 0.28 : 0.059) + side * w * cos(twist),
            -0.142 + dz * (u - notch) + dx * edge,
          );
        }
      }
    }
    scarf.refresh();
    // Open-front coat. The rear pleat expands with the stride and folds up
    // out of the seat on vehicles and rides.
    idx = 0;
    const gust = 0.17 + 0.042 * sin(t * 2.41);
    for (let i = 0; i <= 6; i++) {
      const f = i / 6,
        fall = f * (1 - 0.89 * seat);
      for (let j = 0; j <= 24; j++) {
        const a = 0.59 + ((TAU - 1.18) * j) / 24;
        const x = sin(a),
          z = cos(a),
          rear = max(0, -z);
        const fold = 0.036 * cos(8 * a + f * 0.51) * fall;
        const flaring = 0.075 + 0.085 * pace + 0.1 * jump;
        const bend =
          fall * fall * (gust * (1 - pull) + 0.041 * sin(a * 3 - t * 2.5 + f));
        const stride = max(0, x * step) * 0.18 * pace;
        hem.pos.setXYZ(
          idx++,
          x * (0.17 + fall * 0.116 + fold) - bend,
          0.042 -
            fall *
              (0.443 +
                0.046 * x +
                0.024 * cos(a * 4 + f * 2) +
                0.021 * sin(t * 3 + a) -
                0.063 * pace -
                0.08 * jump -
                (j === 12 ? 0.071 : 0)),
          z * (0.118 + fall * (flaring + stride + fold)) -
            fall * fall * (0.08 + 0.28 * pull + 0.11 * rear * jump),
        );
      }
    }
    hem.refresh();
  };
}

export function createTraveller(T, shadowMap) {
  const { clamp, lerp } = T.MathUtils;
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    side: T.DoubleSide,
    roughness: 0.91,
    emissive: 0x121a31,
    emissiveIntensity: 0.54,
  });
  const silk = material.clone();
  silk.emissive.setHex(0xc80c0c);
  silk.emissiveIntensity = 0.27;
  const group = new T.Group();
  group.name = "stickman"; // Retain the public scene lookup name.
  function joint(parent, name, x = 0, y = 0) {
    const bone = new T.Group();
    bone.name = name;
    bone.position.set(x, y, 0);
    parent.add(bone);
    return bone;
  }
  const body = joint(group, "Body"),
    hips = joint(body, "Hips", 0, 0.95);
  const torso = joint(hips, "Spine"),
    head = joint(torso, "Head", 0, 0.55);
  const bones = [-1, 1].map((side) => {
    const thigh = joint(hips, "Hip", side * 0.1);
    const shin = joint(thigh, "Knee", 0, -0.46);
    const arm = joint(torso, "Shoulder", side * 0.19, 0.49);
    const fore = joint(arm, "Elbow", 0, -0.3);
    return { side, thigh, shin, arm, fore };
  });
  const b = workshop(T);
  makeHead(b, head, material);
  makeCoat(b, torso, material, silk);
  makeLimbs(b, bones, material);
  const flutter = makeFabric(T, torso, hips, material, silk);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1.1, 1.1),
    new T.MeshBasicMaterial({
      map: shadowMap,
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.name = "Contact shadow";
  shadow.rotation.x = -PI / 2;
  shadow.renderOrder = -1;
  group.add(shadow);
  const kit = new T.Group();
  torso.add(kit);
  const steel = new T.MeshStandardMaterial({
    color: 0xbedae5,
    metalness: 0.62,
    roughness: 0.27,
  });
  const rubber = new T.MeshStandardMaterial({
    color: 0x103552,
    roughness: 0.6,
  });
  const signal = new T.MeshStandardMaterial({
    color: 0xffbd37,
    emissive: 0x752903,
  });
  function addPart(to, geo, mat, x, y, z) {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    to.add(mesh);
    return mesh;
  }
  const fins = [];
  for (const { side, shin } of bones) {
    addPart(
      kit,
      new T.CapsuleGeometry(0.087, 0.395, 4, 10),
      steel,
      side * 0.096,
      0.285,
      -0.207,
    );
    for (const y of [0.12, 0.43])
      addPart(
        kit,
        new T.CylinderGeometry(0.09, 0.09, 0.047, 10),
        rubber,
        side * 0.096,
        y,
        -0.207,
      );
    const fin = new T.Group();
    shin.add(fin);
    fins.push(fin);
    addPart(
      fin,
      new T.BoxGeometry(0.182, 0.033, 0.43),
      signal,
      0,
      -0.46,
      0.216,
    );
    for (const s of [-1, 1])
      addPart(
        fin,
        new T.BoxGeometry(0.014, 0.046, 0.44),
        rubber,
        s * 0.087,
        -0.45,
        0.216,
      );
  }
  const mask = addPart(
    head,
    new T.BoxGeometry(0.31, 0.11, 0.076),
    rubber,
    0,
    0.183,
    0.131,
  );
  const visor = addPart(
    head,
    new T.BoxGeometry(0.267, 0.075, 0.04),
    steel,
    0,
    0.186,
    0.163,
  );

  const blades = [];
  const edge = new T.MeshBasicMaterial({ color: 0x64f5ff, toneMapped: false });
  edge.color.multiplyScalar(2.4);
  for (const { shin } of bones) {
    const blade = joint(shin, "Skate blade", 0, -.484);
    addPart(blade, new T.BoxGeometry(.048,.071,.179), steel, 0, -.028, .031);
    addPart(blade, new T.BoxGeometry(.026,.026,.365), edge, 0, -.057, .043);
    addPart(blade, new T.BoxGeometry(.11,.047,.023), edge, 0, .041, -.072);
    blades.push(blade);
  }

  // Use the same gait phase, joint angles and interpolation constants as
  // the original controller, including the airborne and seated poses.
  let phase = 0,
    pace = 0,
    lean = 0,
    jump = 0,
    seat = 0,
    time = 0;
  function update(
    dt,
    {
      speed = 0,
      grounded = true,
      vy = 0,
      height = 0,
      sit = 0,
      swim = false,
      skating = false,
      sled = false,
      stroke = 0,
      lean: turn = 0,
      spin = 0,
      push = 0,
      slope = 0,
      brake = 0,
    } = {},
  ) {
    time += dt;
    const run = clamp((speed - 4) / 4, 0, 1);
    pace += (clamp(speed / 3, 0, 1) - pace) * min(1, dt * 8);
    jump += (Number(!grounded) - jump) * min(1, dt * 10);
    seat += (sit - seat) * min(1, dt * 6);
    const seated = seat > 0.001 ? seat : 0;
    if (speed > 0.05) phase += dt * (1.7 + run * 1.1) * TAU * min(1, speed / 2);
    const wave = sin(phase),
      cross = cos(phase),
      stride = (0.55 + run * 0.35) * pace;
    lean += (0.08 * pace + run * 0.18 - lean) * min(1, dt * 6);
    for (const { side, thigh, shin, arm, fore } of bones) {
      const rotation = -side * wave * stride;
      const heel = max(0, cross * side) * (0.9 + run * 0.6) * pace + 0.05;
      thigh.rotation.x = lerp(
        lerp(-rotation, side < 0 ? -0.7 : 0.25, jump),
        -1.5,
        seated,
      );
      shin.rotation.x = lerp(
        lerp(heel, side < 0 ? 1.1 : 0.4, jump),
        1.45,
        seated,
      );
      arm.rotation.x = lerp(
        lerp(rotation * 0.9, -1.9 - (vy > 0 ? 0.3 : 0), jump),
        -0.9,
        seated,
      );
      arm.rotation.z = side * (0.12 + jump * 0.35);
      fore.rotation.x = lerp(
        lerp(-0.25 - 0.6 * pace * (0.5 + run * 0.5), -0.4, jump),
        -0.5,
        seated,
      );
    }
    const breath = sin(time * 1.6) * 0.012 * (1 - pace);
    body.position.y = lerp(
      Math.abs(cross) * 0.05 * pace * (1 + run) + breath - 0.04 * pace * run,
      -0.5,
      seated,
    );
    torso.rotation.x = lerp(lean, -0.08, seated);
    torso.rotation.y = wave * 0.12 * pace;
    hips.rotation.y = -wave * 0.08 * pace;
    head.rotation.x = -lean * 0.6;
    kit.visible = mask.visible = visor.visible = swim;
    for (const fin of fins) fin.visible = swim;
    hips.rotation.x = 0;
    head.rotation.y = 0;
    body.rotation.set(0, spin, 0);
    body.position.x = body.position.z = 0;
    hips.rotation.z = 0;
    for (const b of blades) b.visible = skating;
    for (const { thigh } of bones) {
      thigh.rotation.z = 0;
      thigh.rotation.y = 0;
    }
    if (skating) {
      // One edge bears weight while the opposite leg pushes out and
      // recovers. Keep the glide stable after releasing the controls.
      const swing = sin(stroke) * push;
      const crouch = .21 * pace + .23 * brake;
      const jump = min(1, height * 4);
      body.position.y = .062 - .077 * pace - .062 * brake;
      body.position.x = .084 * swing;
      body.rotation.z = .23 * turn - .074 * swing;
      hips.rotation.y = .18 * swing;
      torso.rotation.x = .113 + crouch;
      torso.rotation.y = -.28 * swing;
      head.rotation.x = -.7 * torso.rotation.x;
      head.rotation.y = -.45 * turn;
      for (const { side, thigh, shin, arm, fore } of bones) {
        const reach = max(0, side * swing);
        thigh.rotation.x = -.035 - crouch - .15 * pace + .54 * reach - .37 * jump;
        thigh.rotation.z = side * (.046 + .52 * reach + .13 * brake);
        thigh.rotation.y = side * (.49 * reach + .34 * brake);
        shin.rotation.x = .073 + crouch * .98 + .33 * reach + .23 * jump;
        arm.rotation.z = side * (.35 + pace * .52 + .32 * Math.abs(turn) + .25 * jump);
        arm.rotation.x = -.22 - .53 * swing * side;
        fore.rotation.x = -.26 - .36 * max(0, side * swing);
      }
    } else if (sled) {
      // Pivot around the seat rather than the player's boot soles.
      body.position.set(0,-.5,0);
      hips.rotation.x = slope;
      hips.rotation.z = .34 * turn;
      hips.rotation.y = 0;
      torso.rotation.x = .092 - .65 * slope - .21 * brake;
      torso.rotation.y = -.14 * turn;
      head.rotation.x = .055;
      head.rotation.y = -.318 * turn;
      for (const { side, thigh, shin, arm, fore } of bones) {
        thigh.rotation.x = -1.69;
        shin.rotation.x = .87 + .15 * brake;
        arm.rotation.x = .17 - .25 * turn * side;
        arm.rotation.z = side * .12;
        fore.rotation.x = -1.96;
      }
    }
    if (swim) {
      const kick = time * (speed > 1 ? 5.5 : 2.8);
      body.position.y = 0.07 + 0.058 * sin(time * 2.05);
      hips.rotation.x = 1.14 + 0.18 * pace - 0.12 * vy;
      hips.rotation.y = 0.045 * sin(kick);
      torso.rotation.x = -0.12;
      torso.rotation.y = 0.18 * sin(kick * 0.5);
      head.rotation.x = -0.72;
      for (const { side, thigh, shin, arm, fore } of bones) {
        thigh.rotation.x = side * 0.28 * sin(kick);
        shin.rotation.x = 0.33 + 0.29 * side * sin(kick - 0.87);
        arm.rotation.x = -2.25 + 0.34 * cos(kick * 0.5);
        arm.rotation.z = side * (0.35 + 0.2 * sin(kick * 0.5));
        fore.rotation.x = -0.67;
      }
    }
    const size = 1 / (1 + height * 0.35);
    shadow.visible = !swim && !sled && seat < 0.5;
    shadow.scale.setScalar(size);
    shadow.material.opacity = size;
    shadow.position.y = 0.02 - height;
    flutter(time, pace, run, jump, seat, wave);
  }
  update(0);
  return { group, material, shadow, update };
}
