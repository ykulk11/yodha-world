// The old diving shop remains at the centre of this working waterfront.
// The west doors open into the reef hall. The east doors face the
// lifeguard station and the ladder to the weather lookout.
const { sin, cos, PI } = Math;
const tau = PI * 2,
  sides = [-1, 1];
const enamel = 0x1769ba,
  navy = 0x153e72,
  ink = 0x123144,
  teal = 0x0d998e,
  pool = 0x65d7de,
  white = 0xfffae8,
  pale = 0xbadedd,
  cream = 0xf0e5c9,
  steel = 0xa7c6cc,
  cedar = 0x965438,
  oak = 0xba7641,
  maple = 0xe7af72,
  pine = 0x71412e,
  poppy = 0xf04e37,
  mango = 0xffbb37;
const hall = -24,
  tower = 25,
  watch = 16.14;

// The galleries stand on piles beyond the sand at either end. Their
// boardwalks meet the beach and the existing ground-floor aisle.
function boardwalk(k, x, w) {
  k.box(x, -0.48, 0, w, 0.81, 19.96, cedar);
  for (let j = 0; j < 44; j++) {
    const z = (j - 21.5) * 0.45;
    k.box(x, -0.026, z, w, 0.087, 0.441, [0xd49a65, 0xe9b57a, 0xd1945f, 0xda9e64][j % 4]);
  }
  for (const s of sides) {
    k.box(x, -0.43, 10 * s, w, 0.79, 0.25, navy);
    k.box(x, -0.187, 10.14 * s, w, 0.139, 0.07, white);
    for (let i = 0; i <= 6; i++) {
      const u = x + (w - 0.38) * (i / 6 - 0.5);
      k.cyl(u, -1.43, 9.74 * s, 0.367, 0.439, 2.91, ink, 8);
      k.cyl(u, -0.59, 9.74 * s, 0.396, 0.412, 0.244, steel, 8);
    }
  }
}

// Both buildings have a seamed pitched roof like the original dive shop.
// An open timber truss supports the ridge under the two pitched sheets.
function roof(k, x, y, z, w, d, angle) {
  const rise = (Math.tan(angle) * d) / 2;
  for (const s of sides) {
    const half = (d * 0.5) / Math.cos(angle);
    k.box(x, y + rise * 0.5, z + s * d * 0.25, w, 0.22, half, navy, 0, s * angle);
    k.box(x, y + rise * 0.5 + 0.117, z + s * d * 0.25, w, 0.083, half, enamel, 0, s * angle);
    k.box(x, y, z + s * d * 0.5, w + 0.15, 0.253, 0.235, white);
    const number = Math.round(w);
    for (let j = 0; j <= number; j++) {
      k.box(
        x + (w - 0.05) * (j / number - 0.5),
        y + rise * 0.5 + 0.164,
        z + s * d * 0.25,
        0.067,
        0.096,
        half,
        0x4f96cb,
        0,
        s * angle,
      );
    }
    for (const end of sides) {
      const u = x + end * (w * 0.5 - 0.53);
      k.rod([u, y, z + s * d * 0.5], [u, y + rise, z], 0.177, navy);
      k.rod([u, y, z + s * (d * 0.182)], [u, y + rise, z], 0.092, white);
      k.rod([u, y, z + s * d * 0.5], [u, y, z], 0.119, cream);
    }
  }
  k.rod([x - w / 2, y + rise + 0.128, z], [x + w / 2, y + rise + 0.128, z], 0.178, navy);
}
function flags(k, start, end, y, z, count) {
  const point = (t) => [start + (end - start) * t, y - 1.42 * sin(PI * t), z];
  for (let j = 0; j < count; j++) {
    const p = point(j / count),
      q = point((j + 1) / count);
    const [u, h] = point((j + 0.5) / count);
    k.rod(p, q, 0.021, cedar, 0.021, 5);
    const color = [poppy, white, enamel, mango, teal][j % 5];
    k.box(u, h - 0.396, z, 0.526, 0.836, 0.056, color, 0, 0, Math.atan2(q[1] - p[1], q[0] - p[0]));
    if (j % 5 === 0) k.box(u, h - 0.39, z + 0.013, 0.52, 0.155, 0.067, white, 0, 0, -0.61);
  }
}
function reefHall(k, lifeRing) {
  boardwalk(k, hall, 23.48);
  for (const s of sides) {
    const z = 8.67 * s;
    // The handrails stop short of the open central entrance.
    for (const end of sides) {
      const x = hall + end * 7.32;
      k.wall(x, z, 7.66, 0.262);
      k.box(x, 0.528, z, 7.67, 1.057, 0.252, white);
      k.box(x, 1.067, z, 7.8, 0.119, 0.397, enamel);
      k.box(x, 0.167, z, 7.74, 0.182, 0.291, navy);
      for (let i = -4; i <= 4; i++) k.box(x + i * 0.741, 0.617, z, 0.067, 0.693, 0.298, pale);
      if (end < 0) lifeRing(k, x, 1.54, z + s * 0.24, 0.61);
    }
    k.box(hall, 5.46, z, 22.8, 0.281, 0.361, navy);
    k.box(hall, 5.25, z, 22.79, 0.168, 0.451, maple);
    k.box(hall, 6.83, z, 22.76, 2.562, 0.257, cream);
    k.box(hall, 8.131, z, 22.82, 0.241, 0.36, enamel);
    for (let i = -5; i <= 5; i++) {
      const x = hall + i * 1.981;
      k.box(x, 6.87, z + s * 0.121, 1.851, 1.841, 0.124, navy);
      k.box(x, 6.87, z + s * 0.181, 1.704, 1.65, 0.068, 0x5096b4);
      k.box(x, 7.39, z + s * 0.196, 1.716, 0.306, 0.063, pale);
      k.box(x, 6.84, z + s * 0.224, 0.08, 1.76, 0.061, white);
    }
    for (const dx of [-11.17, -3.51, 3.51, 11.17]) {
      const x = hall + dx;
      k.wall(x, z, 0.451, 0.453);
      k.box(x, 4.18, z, 0.391, 8.36, 0.437, white);
      k.box(x, 0.664, z, 0.502, 1.331, 0.501, enamel);
      k.box(x, 1.421, z, 0.48, 0.114, 0.52, mango);
      k.box(x, 4.99, z, 0.526, 0.294, 0.564, navy);
      k.rod([x, 4.11, z], [x - 1.235 * Math.sign(dx), 5.38, z], 0.118, cedar);
    }
    k.box(hall + 11.197 * s, 8.39, 0, 0.353, 0.244, 18.9, white);
    k.box(hall + 10.994 * s, 5.467, 0, 0.244, 0.263, 17.21, navy);
    for (let i = -1; i <= 1; i++) {
      const x = hall + 11.17 * s;
      k.wall(x, i * 4.37, 0.394, 0.396);
      k.box(x, 4.25, i * 4.37, 0.366, 8.5, 0.357, white);
      k.box(x, 0.666, i * 4.37, 0.428, 1.329, 0.437, enamel);
    }
  }
  k.wall(hall - 11.17, 0, 0.374, 17.35);
  k.box(hall - 11.17, 0.524, 0, 0.303, 1.048, 17.34, white);
  k.box(hall - 11.17, 1.082, 0, 0.42, 0.143, 17.45, navy);
  roof(k, hall, 8.61, 0, 24.36, 19.35, 0.335);
  for (const u of [hall - 7.54, hall + 7.54]) {
    k.box(u, 8.225, 0, 0.238, 0.349, 18.15, pine);
    for (const z of [-5.57, -1.86, 1.86, 5.57]) {
      k.rod([u, 8.12, z], [u, 6.67, z], 0.032, navy);
      k.cyl(u, 6.534, z, 0.131, 0.51, 0.312, enamel, 12);
      k.cyl(u, 6.357, z, 0.481, 0.454, 0.071, 0xffd98a, 12);
    }
  }
  flags(k, -35.15, -12.84, 6.426, 8.974, 22);
  k.box(hall, 4.845, 9.156, 8.22, 1.512, 0.203, navy);
  k.box(hall, 4.845, 9.27, 8.083, 1.393, 0.07, white);
  k.sign("KAWANA AQUARIUM", hall, 4.846, 9.321, 7.867, 1.184, white, teal);
  for (const s of sides) {
    // Canvas sunshades over the galleries facing the beach.
    const x = hall + 7.41 * s;
    for (let j = -4; j <= 4; j++) {
      const u = x + j * 0.797;
      k.box(u, 4.457, 9.565, 0.792, 0.112, 2.086, j % 2 ? white : teal, 0, 0.354);
      k.box(u, 3.989, 10.517, 0.793, 0.297, 0.101, j % 2 ? white : teal);
    }
  }
  // One broad reef tank extends to the rafters. The segmented blockers
  // follow the glass rather than closing off the corners of the room.
  for (const [height, r, h, tint] of [
    [0.324, 4.92, 0.65, navy],
    [0.69, 4.97, 0.123, white],
    [0.799, 4.87, 0.099, teal],
    [7.722, 4.893, 0.097, white],
    [7.974, 4.969, 0.451, navy],
    [8.264, 4.901, 0.128, pool],
  ]) {
    k.cyl(hall, height, -0.68, r, r, h, tint, 48);
  }
  k.cyl(hall, 0.849, -0.68, 4.712, 4.74, 0.093, 0xffd69b, 48);
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20;
    k.wall(hall + 4.81 * sin(a), -0.68 + 4.81 * cos(a), 1.61, 0.281, a);
  }
  // Colourful rock shelves, algae and branching corals.
  for (let i = 0; i < 19; i++) {
    const a = i * 2.398,
      r = 4.12 * Math.sqrt((i + 0.4) / 19);
    const x = hall + r * sin(a),
      z = -0.68 + r * cos(a);
    const h = 0.43 + (1 - r / 5) * (0.61 + 0.53 * cos(i));
    k.ball(x, 0.877, z, 0.68, h, 0.571, i % 3 ? 0x67748f : 0x647453);
    const tint = [poppy, 0xff8872, 0xe85d82, 0xffad32, 0x388575][i % 5];
    for (let n = -1; n <= 1; n++) {
      const top = [x + 0.37 * n, 1.07 + h + 0.219 * cos(i + n), z + 0.187 * sin(n)];
      k.rod([x, 0.878 + h * 0.44, z], top, 0.116, tint, 0.056, 6);
      k.rod(
        top,
        [top[0] + 0.164 * sin(i), top[1] + 0.363, top[2] + n * 0.118],
        0.061,
        tint,
        0.024,
        6,
      );
      if (n)
        k.rod(top, [top[0] + n * 0.243, top[1] + 0.164, top[2] - 0.094], 0.063, tint, 0.024, 6);
    }
  }
  for (const s of sides) {
    const x = hall + 8.41 * s;
    k.wall(x, 5.358, 1.11, 4.11);
    k.box(x, 0.613, 5.358, 1.02, 0.17, 4.05, maple);
    k.box(x + s * 0.44, 1.003, 5.358, 0.153, 0.74, 4.09, teal);
    for (const t of sides) k.box(x, 0.28, 5.358 + t * 1.336, 0.784, 0.559, 0.163, navy);
  }
}

function station(k, lifeRing) {
  boardwalk(k, 25.66, 18.546);
  // Open-air rescue boathouse.
  for (const side of sides) {
    const u = tower + side * 6.385;
    for (const f of sides) {
      const z = f * 6.581;
      k.wall(u, z, 0.741, 0.741);
      k.box(u, 7.88, z, 0.617, 15.78, 0.617, white);
      k.box(u, 0.569, z, 0.814, 1.12, 0.814, navy);
      for (const y of [1.35, 5.34, 11.32, 15.061]) k.box(u, y, z, 0.754, 0.363, 0.754, poppy);
    }
    for (const y of [5.673, 11.68]) {
      k.box(u, y, 0, 0.396, 0.474, 13.5, cedar);
      k.box(tower, y, 6.584 * side, 13.09, 0.483, 0.367, cedar);
      k.rod([u, y, -6.582], [u, y + 3.96, 6.582], 0.129, white);
      k.rod([u, y, 6.582], [u, y + 3.96, -6.582], 0.129, white);
      k.rod([tower - 6.39, y, side * 6.58], [tower + 6.39, y + 3.96, side * 6.58], 0.119, white);
      k.rod([tower + 6.39, y, side * 6.58], [tower - 6.39, y + 3.96, side * 6.58], 0.119, white);
    }
    k.box(u, 2.031, -1.85, 0.304, 4.07, 9.71, cream);
    k.wall(u, -1.85, 0.32, 9.71);
    k.box(u, 0.67, -1.85, 0.331, 1.34, 9.71, navy);
    k.box(u, 1.39, -1.85, 0.346, 0.132, 9.71, poppy);
    for (let i = -1; i <= 1; i++) {
      const z = -1.93 + i * 2.986;
      k.box(u, 2.88, z, 0.362, 1.719, 2.45, navy);
      k.box(u, 2.88, z, 0.386, 1.52, 2.236, 0x5199bd);
      k.box(u, 3.007, z, 0.427, 0.089, 2.248, white);
    }
    for (let j = 0; j < 9; j++) {
      const u = tower + side * (1.981 + j * 0.653);
      k.box(u, 5.031, 7.401, 0.652, 0.094, 2.159, j % 2 ? poppy : white, 0, 0.231);
      k.box(u, 4.677, 8.452, 0.652, 0.332, 0.08, j % 2 ? poppy : white);
    }
  }
  k.box(tower, 5.44, 0, 15.279, 0.264, 14.605, enamel);
  k.box(tower, 5.595, 0, 15.442, 0.11, 14.795, pale);
  k.box(tower, 2.451, -6.566, 12.602, 4.93, 0.298, cream);
  k.box(tower, 1.1, -6.566, 12.623, 2.21, 0.336, enamel);
  k.wall(tower, -6.566, 12.602, 0.317);
  k.sign("RESCUE  STATION", tower, 4.881, 8.541, 7.751, 1.073, white, poppy);
  for (const u of [tower - 2.681, tower + 2.681]) k.box(u, 5.11, 8.182, 0.102, 0.952, 0.704, navy);
  for (const s of sides) lifeRing(k, tower + s * 6.39, 2.441, 7.011, 0.783);
  // Upright rescue boards held in a rack between the posts.
  k.wall(20.163, -1.718, 1.737, 5.52);
  for (let i = 0; i < 4; i++) {
    const x = 20.221,
      z = -3.848 + i * 1.429;
    k.ball(x, 2.206, z, 0.165, 2.083, 0.604, i % 2 ? mango : poppy);
    k.ball(x + 0.056, 2.169, z, 0.162, 1.941, 0.137, white);
    k.box(x + 0.139, 2.809, z, 0.087, 0.203, 1.081, white, 0.021, 0, 0.203);
    k.box(x, 0.329, z, 1.412, 0.239, 1.33, cedar);
  }
  for (let j = 0; j < 2; j++) {
    const z = -3 + j * 2.711;
    k.wall(29.83, z, 1.61, 2.143);
    k.box(29.83, 0.491, z, 1.486, 0.982, 2.05, navy);
    k.box(29.83, 1.029, z, 1.521, 0.12, 2.095, maple);
    k.box(29.09, 0.559, z, 0.084, 0.131, 1.877, white);
    k.sign("07", 29.012, 0.78, z, 0.597, 0.291, white, null, -PI / 2);
  }
  // The red stairwell is braced to the full height of the observatory.
  k.box(tower, 7.89, -2.561, 3.647, 15.761, 3.408, poppy);
  k.wall(tower, -2.562, 3.68, 3.454);
  for (let i = 0; i < 3; i++) {
    const y = i * 5.21;
    k.box(tower, y + 2.72, -0.802, 2.99, 4.04, 0.12, white);
    k.box(tower, y + 2.71, -0.716, 2.635, 3.724, 0.096, navy);
    for (const s of sides) {
      k.box(tower + s * 0.671, y + 2.71, -0.653, 1.305, 3.652, 0.072, 0x63899e);
      k.box(tower + s * 0.671, y + 3.352, -0.598, 0.823, 1.079, 0.076, pool);
      k.box(tower + s * 1.83, y + 3.325, -2.56, 0.177, 1.224, 1.865, navy);
      k.box(tower + s * 1.902, y + 3.328, -2.56, 0.074, 1.08, 1.668, pale);
    }
  }
  k.sign("LOOKOUT   ↑", tower, 4.371, -0.517, 2.65, 0.664, white, navy);
  // An actual, walkable observation deck. A waist-high balustrade keeps
  // the view of the sand, east pier and club roof open in all directions.
  k.box(tower, 15.894, 0, 15.54, 0.367, 15.797, navy);
  k.box(tower, 16.083, 0, 15.474, 0.089, 15.716, maple);
  for (const s of sides) {
    for (const f of sides) {
      const x = tower + s * 4.674,
        z = f * 4.647;
      k.box(x, 18.289, z, 0.338, 4.439, 0.341, white);
      k.box(x, 16.741, z, 0.515, 1.14, 0.517, enamel);
      k.rod([x, 19.03, z], [x - s * 1.457, 20.456, z], 0.107, white);
    }
    k.box(tower, 20.466, 4.654 * s, 10.673, 0.236, 0.317, white);
    k.box(tower + 4.679 * s, 20.466, 0, 0.327, 0.236, 10.682, navy);
    for (let i = -7; i <= 7; i += 2) {
      k.cyl(tower + i, 16.689, s * 7.624, 0.036, 0.046, 1.119, white, 6);
      k.cyl(tower + s * 7.51, 16.689, i, 0.036, 0.046, 1.119, white, 6);
    }
    for (const y of [16.623, 17.241]) {
      k.box(tower, y, s * 7.624, 15.049, 0.094, 0.096, y > 17 ? white : navy);
      k.box(tower + s * 7.51, y, 0, 0.099, 0.091, 15.348, y > 17 ? white : navy);
    }
  }
  roof(k, tower, 20.53, 0, 12.12, 11.04, 0.342);
  k.box(tower, 20.055, 5.411, 9.676, 0.841, 0.261, poppy);
  k.sign("K A W A N A   •   0 7", tower, 20.063, 5.569, 9.19, 0.673, white, null);
  // Weather mast and cross-bars.
  k.rod([tower, 22.036, 0], [tower, 27.65, 0], 0.085, steel);
  k.ball(tower, 27.687, 0, 0.146, 0.201, 0.149, poppy);
  k.box(tower, 24.329, 0, 5.063, 0.137, 0.149, steel);
  k.box(tower + 1.953, 26.36, 0, 3.967, 1.966, 0.069, poppy);
  k.box(tower + 1.953, 26.36, 0.043, 4.148, 0.263, 0.077, white, 0, 0, -0.417);
  for (const s of sides) k.box(tower + s * 2.487, 25.042, 0, 0.086, 1.423, 0.113, steel);
}

export function buildCampus(k, lifeRing) {
  reefHall(k, lifeRing);
  station(k, lifeRing);
}

// One instanced mesh for all the fish. Their tapered profile, eyes,
// forked tails and dorsal fins stay legible at the scale of the tank.
function shoal(T) {
  const vertex = [],
    rgb = [],
    color = new T.Color();
  function triangle(tint, u, v, w) {
    color.setHex(tint);
    vertex.push(...u, ...v, ...w);
    for (let i = 0; i < 3; i++) rgb.push(color.r, color.g, color.b);
  }
  const sections = [
    [0.59, 0.009, 0.009],
    [0.41, 0.143, 0.164],
    [0.293, 0.193, 0.238],
    [0.164, 0.22, 0.273],
    [-0.101, 0.203, 0.231],
    [-0.236, 0.151, 0.16],
    [-0.481, 0.033, 0.046],
  ];
  const point = ([x, w, h], j) => [x, h * cos((j * PI) / 4), w * sin((j * PI) / 4)];
  for (let a = 1; a < sections.length; a++) {
    for (let i = 0; i < 8; i++) {
      const p = point(sections[a - 1], i),
        q = point(sections[a], i),
        r = point(sections[a], i + 1),
        s = point(sections[a - 1], i + 1);
      const tint = a === 3 || a === 5 ? 0x464653 : i === 0 || i === 7 ? 0xe8eef8 : 0xffffff;
      triangle(tint, p, q, r);
      triangle(tint, p, r, s);
    }
  }
  for (const f of sides) {
    triangle(0xffe199, [-0.43, 0.09 * f, 0], [-0.61, 0, 0], [-0.819, 0.248 * f, 0]);
    triangle(white, [-0.47, 0.079 * f, 0], [-0.601, 0, 0], [-0.47, -0.079 * f, 0]);
    triangle(
      0x111a35,
      [0.427, 0.057, 0.163 * f],
      [0.318, 0.089, 0.194 * f],
      [0.348, -0.037, 0.192 * f],
    );
    triangle(
      0xffcf6f,
      [0.043, -0.032, 0.15 * f],
      [-0.24, 0.042, 0.262 * f],
      [-0.068, -0.107, 0.166 * f],
    );
  }
  triangle(white, [0.22, 0.18, 0], [-0.253, 0.406, 0], [-0.224, 0.134, 0]);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertex, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  g.computeVertexNormals();
  const fish = new T.InstancedMesh(
    g,
    new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true }),
    50,
  );
  fish.name = "Kawana reef shoals";
  fish.instanceMatrix.setUsage(T.DynamicDrawUsage);
  fish.frustumCulled = false;
  fish.position.set(hall, 0, -0.68);
  const dummy = new T.Object3D();
  for (let i = 0; i < fish.count; i++) {
    fish.setColorAt(
      i,
      color.setHex([0xfec044, 0xff8137, 0x9ef3ed, 0x70e5fd, 0xffea83][Math.floor(i / 10)]),
    );
  }
  function update(time) {
    for (let i = 0; i < fish.count; i++) {
      const school = Math.floor(i / 10),
        direction = school % 2 ? -1 : 1;
      const t = i % 10;
      const a =
        school * 2 +
        direction * (time * (0.32 + school * 0.062) + t * 0.186 + 0.061 * sin(time * 2.34 + i));
      const r = 3.38 + 0.501 * sin(i * 2.33 + time * 0.76);
      const y = 2.31 + school * 0.99 + 0.551 * sin(time * 0.942 + 3.723 * i);
      dummy.position.set(r * sin(a), y, r * cos(a));
      dummy.rotation.set(
        0,
        a + (direction < 0 ? PI : 0) + 0.086 * cos(7 * time + i),
        0.136 * cos(time * 1.76 + 2.91 * i),
        "YXZ",
      );
      dummy.scale.setScalar(0.646 + 0.164 * sin(i * 1.046) + (school === 0 ? 0.217 : 0));
      dummy.updateMatrix();
      fish.setMatrixAt(i, dummy.matrix);
    }
    fish.instanceMatrix.needsUpdate = true;
  }
  return { fish, update };
}

function tank(k) {
  const T = k.T;
  const glass = new T.Mesh(
    new T.CylinderGeometry(4.74, 4.74, 6.948, 64, 1, true),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { clock: { value: 0 } },
      vertexShader: `varying vec3 n; varying vec3 eye;varying vec2 st;
      void main(){
        st=uv;
        vec4 p=modelViewMatrix*vec4(position,1.);
        eye=-p.xyz; n=normalMatrix*normal;
        gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `varying vec3 n; varying vec3 eye;varying vec2 st;uniform float clock;
      void main(){
        float edge=pow(1.-max(0.,dot(normalize(n),normalize(eye))),3.);
        float ripple=sin(st.x*94.248+st.y*4.44+sin(st.y*14.7+clock)*.36);
        vec3 c=mix(vec3(.007,.14,.35),vec3(.05,.81,.89),st.y);
        c+=vec3(.34,.83,.99)*(edge+.172*pow(max(0.,ripple),64.));
        gl_FragColor=vec4(c,.196+.49*edge);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  );
  glass.name = "Reef tank glass";
  glass.position.set(hall, 4.238, -0.68);
  glass.renderOrder = 2;
  // The light path through the tank darkens towards the far side, so the
  // shoals remain readable even when a sunlit wall stands beyond them.
  const depth = new T.Mesh(
    glass.geometry,
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: glass.material.uniforms,
      vertexShader: `varying vec2 st; void main(){
      st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `varying vec2 st;uniform float clock;void main(){
      vec3 base=mix(vec3(.003,.032,.09),vec3(.018,.45,.58),st.y);
      float shimmer=st.x*87.965+st.y*2.1+sin(st.y*3.+clock*.32)*.73;
      float sun=pow(abs(sin(shimmer+sin(shimmer*2.+clock)*.34)),19.);
      gl_FragColor=vec4(base+vec3(.07,.22,.17)*sun*st.y,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
  );
  depth.position.copy(glass.position);
  const { fish, update } = shoal(T);
  const pearls = new T.BufferGeometry(),
    drops = [];
  for (let i = 0; i < 97; i++) {
    const r = 2.69 + 0.996 * cos(i * 2.38),
      a = i * 5.848;
    drops.push(r * sin(a), 1 + 0.061 * i, r * cos(a));
  }
  pearls.setAttribute("position", new T.Float32BufferAttribute(drops, 3));
  const air = new T.Points(
    pearls,
    new T.PointsMaterial({
      color: 0xe9ffff,
      transparent: true,
      opacity: 0.66,
      size: 0.041,
      depthWrite: false,
    }),
  );
  air.renderOrder = 1;
  air.position.set(hall, 0, -0.68);
  k.group.add(depth, glass, fish, air);
  update(0);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  k.animate((time) => {
    glass.material.uniforms.clock.value = time;
    update(time);
    const attr = pearls.attributes.position;
    for (let i = 0; i < attr.count; i++)
      attr.setY(i, 1.12 + ((drops[i * 3 + 1] + time * (0.46 + 0.084 * sin(i))) % 6.55));
    attr.needsUpdate = true;
  });
}

function lookout(k) {
  k.floor(tower, 0, 14.788, 15.019);
  for (const s of sides) {
    for (const t of sides) k.wall(tower + s * 4.674, t * 4.647, 0.542, 0.542);
  }
  // The hatch and signal case are visible from the landing point.
  k.box(28.83, 0.054, -2.757, 2.495, 0.107, 2.464, navy);
  k.box(28.83, 0.114, -2.757, 2.302, 0.076, 2.241, poppy);
  for (const s of sides) {
    k.box(28.83 + s * 0.42, 0.159, -2.757, 0.511, 0.032, 1.256, white);
    k.cyl(28.83 + s * 1.144, 0.827, -4.044, 0.062, 0.069, 1.638, steel, 7);
  }
  k.box(28.83, 1.416, -4.042, 3.061, 0.762, 0.188, white);
  k.sign("↓   BEACH", 28.83, 1.419, -3.941, 2.898, 0.594, white, enamel);
  k.link(28.88, -2.54, "Return to the beach", "ground", tower, 3.29, 0, 2.37);
  const x = 21.75,
    z = 5.863;
  k.box(x, 0.632, z, 2.67, 1.273, 0.963, white);
  k.box(x, 1.296, z, 2.794, 0.084, 1.078, cedar);
  k.box(x, 1.345, z, 2.267, 0.027, 0.92, cream);
  k.wall(x, z, 2.632, 0.956);
  for (let j = 0; j < 7; j++) {
    k.box(x + 0.606, 1.366, z - 0.321 + 0.104 * j, 0.822, 0.013, 0.021, navy);
    k.box(x - 0.351, 1.366, z - 0.321 + 0.104 * j, 0.647, 0.013, 0.021, teal);
  }
  for (const s of sides) {
    const u = x + s * 0.182 - 0.64;
    k.rod([u, 1.466, z - 0.223], [u, 1.466, z + 0.224], 0.121, navy, 0.077, 10);
    k.rod([u, 1.466, z - 0.26], [u, 1.466, z - 0.22], 0.132, ink, 0.132, 10);
    k.rod([u, 1.466, z + 0.2], [u, 1.466, z + 0.258], 0.096, ink, 0.096, 10);
    k.rod([u, 1.466, z - 0.27], [u, 1.466, z - 0.267], 0.105, pool, 0.105, 10);
  }
  k.box(x - 0.64, 1.468, z, 0.39, 0.097, 0.236, navy);
  k.find(
    "weather",
    x,
    4.31,
    "First light",
    "Head up the rescue tower. The morning watch keeps a pair of binoculars by the south rail.",
    "The log has two columns. In one, the wind speed and the height of the swell. In the other, a tally of flying fish that made it past the breakwater.",
  );
}
export function visitCampus(k) {
  k.floor(hall, 0, 23.15, 19.33);
  k.reef(hall, 0, 23.5, 20);
  k.floor(25.66, 0, 18.33, 19.36);
  k.reef(25.66, 0, 18.49, 20);
  k.link(tower, 1.077, "Climb the rescue tower", "lookout", 22.13, -1.32, -1.04, 2.462);
  k.layer("lookout", "Rescue lookout", watch, 4.291, lookout);
  k.find(
    "school",
    -28.71,
    2.71,
    "The little school",
    "Turn left in the dive shop, then follow the glass around to the west face of the tank.",
    "A storm left a handful of tiny fish in the club’s saltwater intake. The divers raised them here, then carried them out to the reef in the smallest of the dive boats.",
  );
  tank(k);
}
