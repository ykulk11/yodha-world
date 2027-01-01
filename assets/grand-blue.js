// An open, two-storey Izu dive shop. The pier, sea and beach belong to the island.
// +Z faces the shore. A clear aisle runs from the boardwalk to the rear courtyard.
import { buildCampus, visitCampus } from "./grand-blue-campus.js";
const white = 0xfffae8,
  cream = 0xf0e5c9,
  pale = 0xbadedd,
  shadow = 0x789aa1;
const blue = 0x1769ba,
  indigo = 0x153e72,
  ink = 0x123144,
  sea = 0x0d998e;
const cyan = 0x5de4db,
  glass = 0x356f83,
  sky = 0x75c1d1,
  black = 0x17232c;
const oak = 0xba7641,
  cedar = 0x965438,
  dark = 0x5b3c33,
  maple = 0xe7af72;
const coral = 0xf04e37,
  mango = 0xffbb37,
  metal = 0xc2d3d4;
const sides = [-1, 1];

export function build(k) {
  shell(k);
  apartment(k);
  terrace(k);
  skiff(k);
  club(k);
  rentals(k);
  buildCampus(k, lifeRing);
}

function pot(k, x, z, y = 0.06, size = 1) {
  const { cyl, rod } = k;
  cyl(x, y + 0.32 * size, z, 0.38 * size, 0.26 * size, 0.64 * size, cedar, 10);
  cyl(
    x,
    y + 0.59 * size,
    z,
    0.416 * size,
    0.416 * size,
    0.13 * size,
    0xe08554,
    10,
  );
  cyl(x, y + 0.66 * size, z, 0.35 * size, 0.35 * size, 0.022, dark, 10);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      r = (0.34 + (i % 3) * 0.22) * size;
    const dx = Math.cos(a) * r,
      dz = Math.sin(a) * r;
    const h = (1.81 - (i % 3) * 0.34) * size;
    const end = [x + dx * 0.53, y + h, z + dz * 0.53];
    rod([x, y + 0.6 * size, z], end, 0.046 * size, 0x3f8b5c, 0.12 * size, 5);
    rod(
      end,
      [x + dx, y + h + 0.22 * size - dz * 0.5, z + dz],
      0.12 * size,
      i % 2 ? 0x549f4a : 0x86bb54,
      0.008,
      5,
    );
  }
}

function lifeRing(k, x, y, z, r) {
  k.ring(x, y, z, r, 0.208 * r, coral);
  for (const s of sides) {
    k.cyl(x + s * r, y, z, 0.22 * r, 0.22 * r, 0.42 * r, white, 10);
    k.rod(
      [x - 0.21 * r, y + s * r, z],
      [x + 0.21 * r, y + s * r, z],
      0.22 * r,
      white,
      0.22 * r,
      10,
    );
  }
}

// The little white dive boat on its trailer has a narrowing bow, outboard,
// bridge, windscreens, anchor light, stainless rail, diver flag and rescue tube.
function skiff(k) {
  const { box, ball, rod, ring, wall, sign } = k;
  const x = -12.35,
    z = 12.75;
  wall(x, z, 9.74, 3.06);
  box(x, 0.44, z, 8.8, 0.19, 0.32, shadow);
  box(x, 0.62, z, 6.3, 0.18, 2, metal);
  for (const s of sides) {
    box(x - 1, 0.45, z + s * 1.23, 1.4, 0.17, 0.61, metal);
    ring(x - 1, 0.42, z + s * 1.48, 0.31, 0.125, black);
    rod([x - 1, 0.42, z + s * 1.32], [x - 1, 0.42, z + s * 1.61], 0.19, metal);
    box(x - 0.9, 1.17, z + s * 1.15, 5.9, 1.02, 0.22, white, 0, s * 0.29);
    box(x - 0.9, 1.54, z + s * 1.379, 5.9, 0.13, 0.045, blue, 0, s * 0.29);
    box(x - 0.9, 1.74, z + s * 1.31, 5.97, 0.12, 0.18, ink);
    for (const [y, width, color, radius] of [
      [1.74, 1.31, ink, 0.077],
      [1.54, 1.38, blue, 0.066],
    ]) {
      rod([x + 2.04, y, z + s * width], [x + 4.65, y + 0.25, z], radius, color);
    }
    for (const dx of [1, 2.1, 3.25]) {
      const dz = Math.min(1.25, (4.65 - dx) * 0.493) * s;
      rod([x + dx, 1.67, z + dz], [x + dx, 2.35, z + dz], 0.038, metal);
    }
    rod(
      [x + 1, 2.35, z + s * 1.25],
      [x + 2.1, 2.35, z + s * 1.25],
      0.036,
      metal,
    );
    rod([x + 2.1, 2.35, z + s * 1.25], [x + 4.65, 2.35, z], 0.036, metal);
    for (const dx of [-1.62, 0.28]) {
      box(x + dx, 2.5, z + s * 0.84, 0.092, 1.72, 0.092, white);
    }
    box(x - 0.69, 2.42, z + s * 0.84, 1.71, 0.93, 0.05, glass);
  }
  box(x - 3.74, 1.21, z, 0.3, 1.04, 2.38, white);
  box(x - 4.17, 1.04, z, 0.41, 1.36, 0.51, black, 0, 0, -0.19);
  box(x - 4.07, 1.86, z, 0.78, 0.56, 0.81, ink);
  box(x - 4.07, 1.91, z, 0.8, 0.09, 0.83, coral);
  box(x - 0.95, 0.96, z, 5.86, 0.52, 2.24, white);
  // Successive strakes turn inward from the chine towards the nose.
  for (let i = 0; i < 14; i++) {
    const t = i / 14;
    box(
      x + 2 + i * 0.189,
      1.23 + t * 0.25,
      z,
      0.205,
      1 - 0.15 * t,
      2.54 * (1 - t),
      white,
    );
  }
  box(x - 0.67, 1.69, z, 2.05, 0.9, 1.76, cream);
  box(x + 0.25, 2.55, z, 0.08, 0.96, 1.6, sky, 0, 0, 0.15);
  box(x - 0.7, 3.33, z, 2.68, 0.15, 2.17, blue);
  box(x - 0.7, 3.42, z, 2.61, 0.06, 2.1, white);
  rod([x - 0.93, 3.42, z], [x - 0.93, 5.31, z], 0.045, metal);
  ball(x - 0.93, 5.33, z, 0.085, 0.1, 0.085, mango);
  box(x - 1.5, 4.78, z, 1.15, 0.74, 0.046, coral);
  box(x - 1.5, 4.78, z, 1.225, 0.133, 0.06, white, 0, 0, -0.492);
  lifeRing(k, x - 2.31, 1.82, z + 1.49, 0.43);
  sign("IZU  07", x + 0.9, 1.26, z + 1.309, 1.67, 0.324, indigo, null);
}

function shell(k) {
  const { box, wall, rod, cyl, sign } = k;
  // Small differences in plank colour make the deck legible even in flat light.
  box(0, -0.063, 0.96, 25, 0.18, 21.12, dark);
  const planks = [0xd1945f, 0xdca16a, 0xd49a65, 0xe0a96d, 0xd29b63];
  for (let i = 0; i < 48; i++) {
    box(
      0,
      0.038,
      -9.38 + 0.44 * i,
      24.98,
      0.03,
      0.429,
      planks[(i * 7) % planks.length],
    );
  }
  for (const x of [-11.7, -3, 3, 11.7])
    box(x, 0.059, 0.96, 0.089, 0.017, 21.12, cedar);
  box(0, 0.066, 6.8, 5.31, 0.023, 2.13, indigo);
  for (const z of [5.9, 7.7]) box(0, 0.08, z, 5.31, 0.012, 0.078, cyan);

  for (const s of sides) {
    // Seaward folding doors are slid to each side. The tall windows
    // along both side walls are open, so the sea is visible from inside.
    // Two side aisles lead through the old sliding windows to the wings.
    const sidePanels = [
      [-4.066, 8.09],
      [5.4, 3.776],
    ];
    for (const [z, span] of sidePanels) {
      wall(s * 11.75, z, 0.46, span);
      box(s * 11.75, 0.56, z, 0.36, 1.12, span, blue);
      box(s * 11.75, 1.16, z, 0.55, 0.156, span, oak);
    }
    sign(
      s < 0 ? "AQUARIUM" : "LOOKOUT",
      s * 11.526,
      4.032,
      1.63,
      3.51,
      0.561,
      white,
      s < 0 ? sea : blue,
      (-s * Math.PI) / 2,
    );
    wall(s * 8.14, 7.25, 7.52, 0.4);
    wall(s * 7.43, -8, 9.02, 0.4);
    box(s * 7.43, 2.44, -8, 9.02, 4.88, 0.32, cream);
    box(s * 8.14, 0.51, 7.25, 7.52, 1, 0.34, blue);
    box(s * 8.14, 1.05, 7.25, 7.72, 0.14, 0.53, maple);
    box(s * 8.14, 3.98, 7.25, 7.52, 0.135, 0.42, indigo);
    for (let i = 0; i < 5; i++) {
      box(s * (4.42 + i * 1.825), 2.53, 7.25, 0.096, 2.9, 0.14, white);
    }
    box(s * 11.75, 4.28, -0.34, 0.4, 1.14, 15.53, cream);
    for (let z of [-8, -4.15, -0.3, 3.55, 7.25]) {
      box(s * 11.75, 2.45, z, 0.41, 4.9, 0.371, indigo);
      box(s * 11.75, 0.55, z, 0.47, 1.06, 0.43, white);
    }
    for (let z of [-6.08, -2.22, 5.4])
      box(s * 11.75, 2.44, z, 0.1, 2.44, 0.106, white);
    for (const [x, z] of [
      [4.4, 7.25],
      [2.94, -8],
    ])
      box(s * x, 2.39, z, 0.3, 4.78, 0.49, indigo);
    // Wide wooden beams carry the balcony. The nearest pair of posts also
    // frames the shop entrance when looking back from the landing stage.
    for (const x of [5.75, 11.75]) {
      box(s * x, 2.38, 9.35, 0.3, 4.72, 0.31, cedar);
      box(s * x, 0.39, 9.35, 0.4, 0.75, 0.41, indigo);
      box(s * x, 4.33, 9.35, 0.52, 0.26, 0.51, maple);
      wall(s * x, 9.35, 0.39, 0.42);
    }
    // Slats below the two service windows and matching patio rail.
    for (let i = 0; i < 12; i++) {
      box(s * (4.726 + i * 0.594), 0.545, 7.43, 0.076, 0.866, 0.086, indigo);
    }
    box(s * 8.78, 0.99, 9.35, 5.92, 0.145, 0.25, maple);
    box(s * 8.78, 0.25, 9.35, 5.92, 0.126, 0.21, cedar);
    for (let i = 0; i < 7; i++)
      box(s * (6.44 + i * 0.78), 0.62, 9.35, 0.1, 0.77, 0.12, oak);
    wall(s * 8.78, 9.35, 6, 0.21);
  }
  for (const z of [7.25, 9.35, -8]) {
    box(0, 4.4, z, 24.08, 0.51, 0.4, cedar);
    box(0, 4.24, z + 0.202, 24.09, 0.12, 0.041, maple);
  }
  // Rear timber panels, louvred vents and service access.
  for (const s of sides) {
    box(7.425 * s, 0.621, -8.193, 8.93, 1.141, 0.108, blue);
    box(7.425 * s, 1.23, -8.222, 9, 0.111, 0.173, oak);
    for (const x of [5.372, 9.342]) {
      box(s * x, 2.713, -8.193, 3.027, 2.159, 0.142, indigo);
      box(s * x, 2.729, -8.293, 2.842, 1.904, 0.078, ink);
      for (let i = 0; i < 8; i++)
        box(
          s * x,
          1.976 + i * 0.221,
          -8.391,
          2.87,
          0.147,
          0.22,
          sky,
          0,
          -0.298,
        );
      box(s * x, 3.963, -8.647, 3.38, 0.148, 1.127, blue, 0, -0.245);
    }
  }
  box(0, 4.81, 0.5, 24.8, 0.34, 18.65, cream);
  for (let x = -10; x <= 10; x += 4) box(x, 4.58, 0.61, 0.24, 0.28, 17.9, oak);
  for (const z of [-4, 0, 4]) {
    box(0, 4.376, z, 23.8, 0.288, 0.26, cedar);
    for (const x of [-7, 7]) {
      rod([x, 4.29, z], [x, 4.01, z], 0.039, ink);
      cyl(x, 3.963, z, 0.125, 0.471, 0.267, indigo, 14);
      cyl(x, 3.823, z, 0.405, 0.385, 0.054, 0xffdc87, 14);
    }
  }
  // Split header leaves an unobstructed view of the water through the shop.
  sign("KAWANA   /   IZU", 0, 4.417, -7.773, 4.9, 0.334, white, null);
  for (const s of sides) {
    for (const x of [3.42, 4.31]) {
      box(s * x, 0.407, -7.41, 0.715, 0.71, 0.715, oak);
      for (const y of [0.14, 0.68])
        box(s * x, y, -7.41, 0.752, 0.091, 0.76, dark);
    }
    wall(s * 3.86, -7.41, 1.68, 0.76);
    pot(k, s * 3.46, -7.41, 0.78, 0.825);
  }
}

function apartment(k) {
  const { box, rod, sign } = k;
  box(0, 7.08, -1.38, 21.95, 4.25, 13.09, cream);
  // Staggered paint bands and a wraparound balcony for the upstairs residence.
  for (let i = 0; i < 12; i++)
    box(0, 5.18 + i * 0.34, -1.38, 22, 0.053, 13.15, 0xd3c6ad);
  for (const s of sides) {
    box(10.99 * s, 7.09, -1.37, 0.31, 4.24, 13.23, indigo);
    for (let i = 0; i < 4; i++) {
      const z = -6.36 + i * 3.28;
      box(11.174 * s, 7.09, z, 0.11, 2.26, 2.55, white);
      box(11.241 * s, 7.09, z, 0.057, 2, 2.28, glass);
      box(11.28 * s, 7.09, z, 0.068, 2.09, 0.092, white);
      box(11.282 * s, 8.02, z, 0.11, 0.21, 2.36, blue);
    }
    box(11.97 * s, 5.5, 0.42, 0.15, 1.05, 18, white);
    box(11.97 * s, 6.11, 0.42, 0.206, 0.176, 18, blue);
    for (const x of [3.95, 9.16]) {
      box(s * x, 6.95, -7.977, 3.25, 2.26, 0.21, indigo);
      box(s * x, 6.95, -8.099, 2.97, 2, 0.075, glass);
      box(s * x, 6.95, -8.15, 0.1, 2, 0.091, white);
    }
  }
  for (const x of [-8.16, -2.72, 2.72, 8.16]) {
    box(x, 6.84, 5.22, 4.46, 3.47, 0.195, indigo);
    for (const s of sides) {
      box(x + s * 1.044, 6.84, 5.34, 1.963, 3.16, 0.068, glass);
      box(x + s * 1.044, 7.96, 5.385, 1.967, 0.775, 0.041, sky);
      box(x + s * 1.903, 6.84, 5.408, 0.246, 3.08, 0.047, pale);
      box(x + s * 1.74, 6.87, 5.409, 0.06, 3.071, 0.041, white);
    }
    box(x, 7.52, 5.442, 4.389, 0.089, 0.104, white);
    box(x, 8.701, 5.567, 4.79, 0.185, 0.966, blue, 0, 0.155);
  }
  for (let i = 0; i <= 40; i++)
    box(-12 + i * 0.6, 5.512, 9.41, 0.068, 1.12, 0.095, white);
  for (const y of [5.15, 6.11]) box(0, y, 9.41, 24.17, 0.15, 0.21, blue);
  for (const x of [-9.73, -8.37, 8.67]) {
    box(
      x,
      5.61,
      9.556,
      1.126,
      1.17,
      0.11,
      x < -9 ? mango : x < 0 ? sea : coral,
    );
    box(
      x,
      6.187,
      9.394,
      1.124,
      0.085,
      0.38,
      x < -9 ? mango : x < 0 ? sea : coral,
    );
    box(x, 5.219, 9.612, 1.128, 0.11, 0.03, white);
  }
  // Shallow, ribbed gable, with its ridge running across the sea-facing wall.
  for (const s of sides) {
    const a = 0.285 * s,
      z = -1.22 + s * 3.998;
    box(0, 10.076, z, 24.1, 0.345, 8.44, indigo, 0, a);
    box(0, 10.22, z, 24.37, 0.149, 8.52, blue, 0, a);
    for (let i = -11; i <= 11; i++)
      box(i * 1.03, 10.324, z, 0.069, 0.12, 8.52, 0x4188bf, 0, a);
    box(0, 8.957, -1.22 + s * 8.103, 24.44, 0.222, 0.207, white);
    for (const edge of sides)
      box(12.17 * edge, 10.124, z, 0.114, 0.47, 8.55, indigo, 0, a);
  }
  rod([-12.26, 11.448, -1.22], [12.26, 11.448, -1.22], 0.168, indigo);
  for (let i = 0; i < 10; i++)
    box(0, 9.235 + i * 0.207, -1.22, 21.895, 0.214, 13.58 - i * 1.39, cream);
  // Wind direction marker on the roof, visible from the end of the pier.
  rod([7.92, 10.93, -0.217], [7.92, 15.34, -0.217], 0.066, metal);
  for (const s of sides)
    rod([7.92, 12.843, -0.217], [7.92 + 1.163 * s, 11.167, -0.217], 0.052, ink);
  for (let i = 0; i < 6; i++) {
    const point = (t) => [
      7.92 + 0.55 * t,
      14.622 - 0.052 * t - 0.011 * t * t,
      -0.217 - 0.069 * t,
    ];
    rod(
      point(i),
      point(i + 1),
      0.539 - i * 0.056,
      i % 2 ? white : coral,
      0.539 - (i + 1) * 0.056,
      12,
    );
  }
  // Blue and white sign, set forward of the balcony rail.
  box(0, 5.369, 9.93, 13.685, 2.123, 0.266, indigo);
  box(0, 5.369, 10.078, 13.476, 1.961, 0.064, white);
  box(0, 5.369, 10.12, 13.265, 1.767, 0.081, blue);
  sign("Grand Blue", 0, 5.596, 10.185, 9.56, 1.154, white, null);
  sign(
    "D I V I N G    S E R V I C E",
    0,
    4.84,
    10.19,
    6.886,
    0.346,
    white,
    null,
  );
  for (const s of sides) {
    lifeRing(k, 5.69 * s, 5.37, 10.254, 0.557);
    for (const y of [4.67, 6.045])
      box(s * 3.931, y, 9.676, 0.112, 0.122, 0.48, ink);
  }
}

function terrace(k) {
  const { box, cyl, rod, ball, sign, wall } = k;
  for (const s of sides) {
    pot(k, s * 5.7, 10.59, 0.06, 1.36);
    wall(s * 5.7, 10.59, 1.04, 1.04);
  }
  // Framed sandwich board on the sun deck.
  for (const x of [-4.68, -3.16]) {
    for (const s of sides)
      box(
        x,
        1.063,
        10.69 + s * 0.262,
        0.095,
        2.043,
        0.13,
        cedar,
        0,
        -s * 0.247,
      );
  }
  box(-3.92, 1.319, 11.006, 1.635, 1.548, 0.118, maple);
  box(-3.92, 1.319, 11.089, 1.457, 1.366, 0.072, 0x0e454b);
  sign("OPEN", -3.92, 1.512, 11.133, 1.183, 0.453, white, null);
  sign("09 — 17", -3.92, 0.999, 11.133, 1.195, 0.262, mango, null);
  wall(-3.92, 10.78, 1.68, 1.024);
  // Beach-side storage rack with three striped paddle boards.
  box(10, 0.217, 11.13, 4.81, 0.34, 1.182, cedar);
  for (const s of sides) {
    box(10 + 2.28 * s, 1.079, 11.09, 0.189, 2.081, 0.825, dark);
    box(10, 1.871, 11.09 + 0.434 * s, 4.829, 0.169, 0.126, maple);
  }
  for (let i = 0; i < 3; i++) {
    const x = 8.553 + i * 1.43,
      z = 11.13;
    const color = [mango, white, coral][i],
      trim = [coral, blue, white][i];
    const y = 2.395 - (i % 2) * 0.315;
    ball(x, y, z, 0.606, y - 0.276, 0.191, color);
    ball(x, y, z + 0.045, 0.156, y - 0.316, 0.163, trim);
    for (const dy of [0, 0.219])
      box(x, y + 0.639 + dy, z + 0.179, 1, 0.119, 0.038, trim, 0, 0, 0.183);
  }
  wall(10, 11.13, 4.964, 1.232);
  // The open-air shower stalls and wet towels face the sunrise.
  for (let i = 0; i < 2; i++) {
    const z = -5.76 + i * 3.5;
    box(13.872, 0.041, z, 3.63, 0.079, 3.36, pale);
    for (let j = 0; j < 6; j++)
      box(14.249, 0.086, z - 0.835 + j * 0.336, 2.557, 0.075, 0.31, oak);
    rod([12.113, 0.134, z], [12.113, 4.015, z], 0.066, metal);
    rod([12.113, 3.986, z], [13.088, 3.986, z], 0.066, metal);
    cyl(13.088, 3.945, z, 0.073, 0.259, 0.149, metal, 12);
    cyl(13.088, 3.864, z, 0.211, 0.211, 0.023, ink, 12);
    for (const s of sides)
      rod(
        [12.069, 1.46, z + s * 0.219],
        [12.356, 1.46, z + s * 0.219],
        0.087,
        s < 0 ? coral : blue,
      );
    wall(12.115, z, 0.41, 0.688);
  }
  for (let i = 0; i < 3; i++) {
    const z = -7.51 + i * 3.5;
    box(13.82, 1.384, z, 3.925, 2.768, 0.124, sea);
    for (let j = 0; j < 5; j++)
      box(12.329 + 0.753 * j, 1.383, z, 0.093, 2.776, 0.15, 0x0c766c);
    box(13.82, 2.813, z, 4.002, 0.131, 0.22, maple);
    wall(13.82, z, 3.93, 0.16);
    if (i === 2) {
      for (const s of sides) {
        box(
          13.906 + 0.572 * s,
          2.083,
          z + 0.158,
          0.906,
          1.588,
          0.11,
          s < 0 ? white : mango,
        );
        box(
          13.906 + 0.572 * s,
          2.886,
          z,
          0.906,
          0.102,
          0.423,
          s < 0 ? white : mango,
        );
        box(13.906 + 0.572 * s, 1.527, z + 0.219, 0.91, 0.11, 0.042, sea);
      }
    }
  }
  // A classic Japanese vending machine, just outside the club.
  const x = 13.626,
    z = 5.946;
  box(x, 1.419, z, 2.337, 2.84, 1.235, coral);
  box(x, 1.867, z + 0.624, 2.074, 1.644, 0.071, indigo);
  box(x, 1.867, z + 0.671, 1.934, 1.516, 0.047, white);
  for (let i = 0; i < 3; i++) {
    const y = 1.401 + i * 0.49;
    box(x, y - 0.189, z + 0.769, 1.947, 0.098, 0.194, indigo);
    for (let j = 0; j < 6; j++) {
      const dx = x - 0.813 + j * 0.326;
      cyl(
        dx,
        y,
        z + 0.796,
        0.091,
        0.091,
        0.284,
        [sea, mango, blue, coral][(i + j) % 4],
        7,
      );
      cyl(dx, y + 0.135, z + 0.796, 0.084, 0.096, 0.036, metal, 7);
      box(dx, y - 0.185, z + 0.88, 0.098, 0.047, 0.041, cyan);
    }
  }
  box(x, 0.382, z + 0.626, 1.668, 0.338, 0.053, ink);
  box(x + 0.746, 0.841, z + 0.661, 0.388, 0.371, 0.08, black);
  box(x + 0.746, 0.909, z + 0.708, 0.221, 0.09, 0.048, cyan);
  sign("ラムネ", x - 0.42, 0.817, z + 0.641, 1.218, 0.34, white, null);
  wall(x, z + 0.087, 2.352, 1.422);
}

function club(k) {
  const { box, cyl, wall, sign } = k;
  // Padded bench and stool legs frame the long club table.
  const x = -7.487,
    z = -2.461;
  box(x, 0.073, z, 7.414, 0.027, 5.486, 0xe5bd84);
  for (const s of sides) {
    for (const side of sides) {
      box(x + side * 2.44, 0.554, z + s * 0.661, 0.221, 0.948, 0.225, dark);
      box(x + side * 2.44, 0.312, z + s * 1.592, 0.225, 0.498, 0.38, cedar);
    }
    box(x, 0.632, z + s * 1.592, 5.687, 0.203, 0.642, oak);
    box(x, 0.784, z + s * 1.592, 5.481, 0.122, 0.611, s < 0 ? sea : blue);
    box(x, 1.076, z + 0.98 * s, 5.86, 0.156, 0.084, cedar);
  }
  box(x, 1.039, z, 5.834, 0.205, 1.962, maple);
  wall(x, z, 5.924, 3.843);
  for (let i = 0; i < 5; i++) {
    const dx = x + (-2.194 + i * 1.135),
      dz = z + (i % 2 ? 0.613 : -0.553);
    cyl(dx, 1.317, dz, 0.141, 0.106, 0.35, cream, 12);
    cyl(dx, 1.498, dz, 0.119, 0.119, 0.016, 0x895429, 12);
    box(dx + 0.283, 1.152, dz, 0.232, 0.021, 0.36, white, i * 0.7);
  }
  for (const s of sides) {
    cyl(x + s * 0.722, 1.183, z, 0.31, 0.249, 0.081, white, 10);
    for (let i = 0; i < 5; i++)
      cyl(
        x + s * 0.722 + Math.sin(i * 1.256) * 0.145,
        1.275,
        z + Math.cos(i * 1.256) * 0.145,
        0.069,
        0.087,
        0.12,
        mango,
        6,
      );
  }
  // A bulletin board, briefings and a few instant photographs left by the club.
  box(x, 2.456, -7.763, 7.396, 3.026, 0.144, dark);
  box(x, 2.456, -7.677, 7.14, 2.773, 0.052, 0x14474b);
  sign("Peek a Boo", x, 3.266, -7.637, 4.484, 0.695, white, null);
  sign("DIVE  CLUB", x, 2.521, -7.637, 2.394, 0.4, cyan, null);
  sign("Next dive   /   8 AM", x, 1.839, -7.637, 3.973, 0.398, mango, null);
  for (const s of sides) {
    for (let i = 0; i < 2; i++) {
      const dx = x + s * (2.809 - i * 0.12),
        dy = 1.889 + i * 0.961;
      const a = (i === 0 ? 0.109 : -0.14) * s;
      box(dx, dy, -7.615, 0.823, 0.852, 0.059, white, 0, 0, a);
      box(
        dx,
        dy + 0.049,
        -7.573,
        0.718,
        0.631,
        0.04,
        i === 0 ? sky : blue,
        0,
        0,
        a,
      );
      box(
        dx,
        dy - 0.113,
        -7.541,
        0.693,
        0.28,
        0.036,
        i === 0 ? blue : sea,
        0,
        0,
        a,
      );
      cyl(dx, dy + 0.376, -7.511, 0.059, 0.059, 0.074, coral, 8);
    }
  }
  pot(k, -10.882, -7.012);
  wall(-10.882, -7.012, 0.841, 0.868);
}

function rentals(k) {
  const { box, rod, cyl, wall, sign, ball, ring } = k;
  // Rental counter with a brass bell, terminal and an open dive log.
  const x = 7.457,
    z = -3.296;
  box(x, 0.698, z, 6.68, 1.241, 1.427, sea);
  for (let i = 0; i < 17; i++)
    box(x - 3.12 + i * 0.39, 0.703, z + 0.734, 0.043, 1.252, 0.056, 0x127276);
  box(x, 1.41, z, 6.86, 0.225, 1.665, maple);
  box(x, 0.185, z, 6.779, 0.187, 1.528, cedar);
  wall(x, z, 6.86, 1.67);
  sign("DIVE RENTAL", x, 0.852, z + 0.778, 4.013, 0.595, white, indigo);
  cyl(5.073, 1.57, z + 0.241, 0.213, 0.223, 0.099, ink, 14);
  ball(5.073, 1.633, z + 0.241, 0.184, 0.135, 0.184, mango);
  cyl(5.073, 1.802, z + 0.241, 0.054, 0.037, 0.119, ink, 8);
  for (const s of sides)
    box(x + s * 0.258, 1.55, z, 0.493, 0.057, 0.694, white, 0, 0, s * 0.052);
  box(9.565, 1.6, z, 0.95, 0.152, 0.77, ink);
  box(9.565, 1.926, z + 0.073, 1.035, 0.767, 0.096, black, 0, -0.09);
  box(9.565, 1.926, z + 0.126, 0.951, 0.696, 0.027, glass, 0, -0.09);
  // Back wall equipment shelf. The left cubbies hold rolled towels,
  // the right houses masks with paired lenses and curved snorkels.
  box(x, 1.781, -7.78, 6.22, 3.401, 0.164, cedar);
  for (const dx of [-3.15, -1.575, 0, 1.575, 3.15])
    box(x + dx, 1.764, -7.399, 0.138, 3.371, 0.726, oak);
  for (const y of [0.188, 1.303, 2.354, 3.393])
    box(x, y, -7.356, 6.492, 0.141, 0.941, maple);
  wall(x, -7.391, 6.488, 0.99);
  for (let i = 0; i < 3; i++) {
    const y = [0.188, 1.303, 2.354][i] + 0.383;
    for (let j = 0; j < 2; j++) {
      const dx = x - 2.358 + 1.575 * j,
        tint = [mango, sea, coral, blue][i + j];
      for (let n = 0; n < 3; n++) {
        const loc = [dx + (n - 1) * 0.443, y - 0.074, -7.16];
        rod(
          [loc[0], loc[1], -7.656],
          loc,
          0.214,
          n === 1 ? white : tint,
          0.214,
          10,
        );
        ring(
          loc[0],
          loc[1],
          loc[2] + 0.014,
          0.123,
          0.023,
          n === 1 ? tint : white,
        );
      }
      const mx = x + 0.742 + 1.575 * j;
      for (const s of sides) {
        ball(mx + s * 0.191, y - 0.061, -7.245, 0.23, 0.221, 0.188, black);
        ball(mx + s * 0.191, y - 0.046, -7.158, 0.191, 0.171, 0.143, sky);
      }
      box(mx, y + 0.053, -7.034, 0.769, 0.073, 0.07, tint);
      rod(
        [mx + 0.484, y - 0.082, -7.217],
        [mx + 0.503, y + 0.512, -7.217],
        0.049,
        tint,
      );
      rod(
        [mx + 0.503, y + 0.512, -7.217],
        [mx + 0.507, y + 0.618, -7.217],
        0.051,
        ink,
      );
      rod(
        [mx + 0.484, y - 0.082, -7.217],
        [mx + 0.371, y - 0.243, -7.154],
        0.051,
        ink,
      );
    }
  }

  // Wetsuit rail. Hangers span the shoulders, and contrast panels and
  // cuffs distinguish the neoprene from the metal rack.
  for (const s of sides) {
    cyl(-7.525 + 3.033 * s, 1.475, 3.732, 0.057, 0.057, 2.816, metal, 8);
    box(-7.525 + 3.033 * s, 0.133, 3.732, 0.157, 0.127, 1.18, ink);
  }
  rod([-10.7, 2.86, 3.732], [-4.344, 2.86, 3.732], 0.07, metal);
  wall(-7.525, 3.732, 6.338, 0.982);
  for (let i = 0; i < 4; i++) {
    const dx = -9.735 + i * 1.477,
      dz = 3.732,
      tint = [coral, blue, mango, cyan][i];
    ring(dx, 2.798, dz, 0.122, 0.023, metal, Math.PI * 0.5);
    cyl(dx, 2.421, dz, 0.355, 0.276, 0.532, black, 8);
    cyl(dx, 1.929, dz, 0.269, 0.303, 0.481, ink, 8);
    cyl(dx, 2.636, dz, 0.22, 0.21, 0.096, tint, 8);
    for (const s of sides) {
      rod([dx, 2.712, dz], [dx + 0.427 * s, 2.496, dz], 0.041, maple);
      rod(
        [dx + 0.252 * s, 2.461, dz],
        [dx + 0.435 * s, 2.166, dz],
        0.15,
        tint,
        0.132,
      );
      rod(
        [dx + 0.435 * s, 2.166, dz],
        [dx + 0.542 * s, 1.659, dz],
        0.133,
        black,
        0.097,
      );
      rod(
        [dx + 0.132 * s, 1.756, dz],
        [dx + 0.191 * s, 0.554, dz],
        0.164,
        black,
        0.098,
      );
      rod(
        [dx + 0.184 * s, 0.748, dz],
        [dx + 0.191 * s, 0.578, dz],
        0.113,
        tint,
        0.105,
      );
      rod(
        [dx + 0.219 * s, 2.546, dz + 0.224],
        [dx, 2.343, dz + 0.305],
        0.038,
        tint,
      );
    }
  }

  // Two-tone scuba tanks with boots, bands, valve handwheels and regulators.
  box(7.51, 0.143, 3.719, 6.258, 0.186, 1.074, cedar);
  for (const s of sides) {
    box(7.51 + s * 3.022, 0.76, 3.719, 0.169, 1.316, 1.055, oak);
    box(7.51, 1.092, 3.719 + s * 0.51, 6.268, 0.144, 0.11, maple);
  }
  wall(7.51, 3.719, 6.279, 1.139);
  for (let i = 0; i < 6; i++) {
    const dx = 5.076 + i * 0.977,
      dz = 3.719,
      tint = i < 3 ? mango : metal;
    cyl(dx, 1.137, dz, 0.321, 0.321, 1.667, tint, 14);
    cyl(dx, 0.329, dz, 0.349, 0.349, 0.192, black, 14);
    ball(dx, 1.966, dz, 0.321, 0.189, 0.321, tint);
    for (const y of [0.736, 1.692])
      cyl(dx, y, dz, 0.339, 0.339, 0.135, ink, 14);
    cyl(dx, 2.208, dz, 0.096, 0.096, 0.197, metal, 8);
    rod([dx - 0.191, 2.288, dz], [dx + 0.178, 2.288, dz], 0.065, ink);
    rod([dx + 0.127, 2.288, dz], [dx + 0.233, 2.288, dz], 0.087, coral);
    ring(dx - 0.047, 1.914, dz + 0.267, 0.324, 0.036, black);
  }
}

import { kawanaReef } from "./grand-blue-reef.js";

// A shore dive makes a loop. Enter from the back of the shop, swim round
// the wreck and surface beside the east beach, or take the route in reverse.
export function expand(k) {
  k.find(
    "logbook",
    7.46,
    -1.76,
    "The missing dive",
    "Inside Grand Blue, check the open log at the rental desk on the right.",
    "One page has washed almost clean. The sketch in the margin shows a ship split in two, and a pearl tucked into the cliffs to its left.",
  );
  k.sign("REEF   ↑", 0, 3.43, -7.73, 3.3, 0.79, white, blue);
  k.sign("DIVE SHOP", 0, 3.43, -7.75, 3.3, 0.79, white, indigo, Math.PI);
  k.box(0, 3.45, -7.74, 3.44, 0.9, 0.015, maple);
  // Ground marks visible from the shop entrance point out the second return.
  k.box(5, 1.32, 15.45, 3.52, 0.84, 0.16, indigo);
  k.sign("East pier   →", 5, 1.32, 15.542, 3.21, 0.58, white, indigo);
  k.box(5, 1.78, 15.45, 3.62, 0.12, 0.21, mango);
  for (const x of [3.71, 6.29])
    k.box(x, 0.49, 15.45, 0.135, 1.12, 0.135, cedar);
  k.wall(5, 15.45, 3.55, 0.21);
  for (const s of sides) {
    const x = s * 5;
    k.box(x, 2.134, 15.45, 3.524, 0.724, 0.168, white);
    k.sign(
      s < 0 ? "←  Aquarium" : "Lookout   →",
      x,
      2.134,
      15.542,
      3.35,
      0.602,
      white,
      s < 0 ? sea : blue,
    );
    for (const t of sides)
      k.box(x + t * 1.29, 1.18, 15.45, 0.132, 2.36, 0.138, cedar);
  }
  k.wall(-5, 15.45, 3.55, 0.21);

  boardwalk(k, 0, -10, -59, false);
  boardwalk(k, 13, 17, 42, true);
  for (const z of [-19, -36, -52]) tideGate(k, z, z === -19);
  descentDeck(k, 0, -64, 0, "WRECK   01");
  descentDeck(k, 47, 13, -Math.PI / 2, "GARDEN   02");
  // Each descent starts six metres beyond the ascent marker, keeping its
  // lettering and the blue interact prompt behind the camera.
  k.link(0, -64, "Dive to the wreck", "reef", 0, 25, Math.PI, 3.2);
  k.link(47, 13, "Dive to the coral garden", "reef", 27.3, 14.27, -2.24, 3.2);
  k.layer("reef", "Kawana Reef", -55, 11, kawanaReef);
  visitCampus(k);
}

function boardwalk(k, across, from, to, horizontal) {
  const { floor, box, rod, cyl, reef } = k;
  const dirs = (a, b) => (horizontal ? [a, b] : [b, a]);
  const location = (u, v) => dirs(u, across + v);
  const span = Math.abs(to - from),
    center = (from + to) / 2;
  const [x, z] = location(center, 0);
  const [w, d] = dirs(span + 1.6, 4.52);
  floor(x, z, w, d);
  reef(x, z, w, d);
  for (let i = 0; i < span * 2; i++) {
    const [x, z] = location(Math.min(from, to) + 0.25 + i * 0.5, 0);
    const [w, d] = dirs(0.483, 4.65);
    box(
      x,
      -0.1,
      z,
      w,
      0.233,
      d,
      [0xe7a670, 0xc68854, 0xcf925a, 0xdb965a, 0xf1b36b][i % 5],
    );
  }
  for (const s of sides) {
    const [x, z] = location(center, s * 2.1),
      [w, d] = dirs(span, 0.22);
    box(x, -0.24, z, w, 0.46, d, cedar);
    box(x, 0.036, z, w, 0.042, d, white);
    const n = Math.ceil(span / 4);
    for (let i = 0; i <= n; i++) {
      const u = from + ((to - from) * i) / n;
      const [x, z] = location(u, s * 2.28);
      cyl(x, -0.62, z, 0.126, 0.15, 3.52, cedar, 7);
      cyl(x, 1.152, z, 0.152, 0.152, 0.18, indigo, 7);
      if (i % 2 === 1) {
        cyl(x, 1.39, z, 0.088, 0.12, 0.295, 0xffdb7b, 8);
        cyl(x, 1.585, z, 0.057, 0.168, 0.11, ink, 8);
      }
      if (i < n) {
        const [a, b] = location(u + (to - from) / n, s * 2.28);
        const middle = [(x + a) / 2, 0.642, (z + b) / 2];
        rod([x, 0.97, z], middle, 0.045, cream);
        rod(middle, [a, 0.97, b], 0.045, cream);
      }
    }
  }
}

function tideGate(k, z, first) {
  for (const s of sides) {
    const x = s * 2.57;
    k.cyl(x, 1.44, z, 0.193, 0.268, 7.5, coral, 10);
    for (const y of [0.56, 3.94, 4.81])
      k.cyl(x, y, z, 0.27, 0.27, 0.346, ink, 10);
    for (const y of [0.754, 3.711, 4.64])
      k.cyl(x, y, z, 0.27, 0.27, 0.082, mango, 10);
    k.rod([x, 3.527, z], [x, 4.611, z], 0.04, ink);
    k.rod([x, 3.527, z], [x * 0.602, 4.138, z], 0.1, coral);
    k.cyl(x * 0.764, 3.195, z, 0.203, 0.203, 0.725, 0xffe2a3, 8);
    for (const y of [2.805, 3.568])
      k.cyl(x * 0.764, y, z, 0.221, 0.221, 0.098, ink, 8);
    k.rod([x * 0.764, 3.58, z], [x * 0.764, 4.21, z], 0.027, dark);
    k.box(s * 3.22, 5.5, z, 2.34, 0.24, 0.56, ink, 0, 0, s * 0.184);
  }
  k.box(0, 4.2, z, 6.72, 0.218, 0.302, coral);
  k.box(0, 4.93, z, 7.047, 0.291, 0.429, coral);
  k.box(0, 5.31, z, 4.51, 0.244, 0.56, ink);
  k.box(0, 4.61, z, 0.42, 0.636, 0.286, coral);
  if (first) {
    k.box(0, 4.43, z + 0.199, 3.88, 1.116, 0.081, maple);
    k.sign("Kawana Reef", 0, 4.426, z + 0.257, 3.72, 0.952, white, indigo);
  }
}

function descentDeck(k, x, z, yaw, text) {
  // Two floating timber pontoons with matching numbered buoys and a
  // cherry-red hoist. Everything is aligned to the approach direction.
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  const at = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  const box = (u, y, v, w, h, d, color, roll = 0) => {
    const [a, b] = at(u, v);
    k.box(a, y, b, w, h, d, color, yaw, 0, roll);
  };
  const wall = (u, v, w, d) => k.wall(...at(u, v), w, d, yaw);
  const cyl = (u, y, v, r, h, color) => {
    const [a, b] = at(u, v);
    k.cyl(a, y, b, r, r, h, color, 10);
  };
  k.floor(x, z, 14.22, 11.89, yaw);
  k.reef(x, z, 14.55, 12, yaw);
  for (let i = 0; i < 24; i++)
    box(
      0,
      -0.143,
      -5.75 + i * 0.5,
      14.39,
      0.31,
      0.484,
      [maple, 0xd29256, 0xde9462][i % 3],
    );
  for (const side of sides) {
    box(0, -0.504, side * 5.41, 14, 0.731, 0.86, indigo);
    box(0, -0.504, side * 5.41, 14, 0.185, 0.882, white);
    box(side * 6.742, -0.504, 0, 0.75, 0.731, 11, indigo);
    for (const u of [-6.81, 6.81])
      cyl(u, -0.2, side * 5.651, 0.204, 2.61, dark);
    // Ladder extends past the edge of the deck and down to the surface.
    box(0.683 * side, 0.523, -5.782, 0.112, 1.01, 0.85, metal);
    cyl(0.683 * side, -0.65, -6.139, 0.062, 3.29, metal);
    box(2.764 * side, 2.39, -3.11, 0.286, 5.04, 0.313, coral);
    wall(2.764 * side, -3.11, 0.4, 0.4);
    box(side * 2.265, 4.03, -3.11, 0.151, 1.413, 0.201, coral, -side * 0.78);
    box(side * 2.764, 1.2, -3.11, 0.303, 0.771, 0.331, white);
    box(side * 1.92, 0.039, 0, 0.127, 0.041, 4.88, white);
  }
  for (let j = 0; j < 5; j++)
    box(0, -0.169 - j * 0.37, -6.139, 1.406, 0.077, 0.15, metal);
  box(0, 4.832, -3.11, 6.338, 0.372, 0.493, coral);
  box(0, 4.218, -3.11, 4.541, 0.905, 0.106, indigo);
  const [a, b] = at(0, -3.048);
  k.sign(text, a, 4.22, b, 4.28, 0.683, white, indigo, yaw);
  k.ring(x, 0.063, z, 1.63, 0.052, mango, 0, Math.PI / 2);
  // Fins, twin tanks and a striped sun shelter on the left.
  for (const u of [-6.41, -3.32])
    for (const v of [-2.19, 3.1]) {
      cyl(u, 1.729, v, 0.096, 3.54, indigo);
      wall(u, v, 0.192, 0.192);
    }
  for (let i = 0; i < 9; i++)
    for (const side of sides)
      box(
        -4.851 + side * 0.92,
        3.537,
        -2.421 + i * 0.73,
        1.971,
        0.163,
        0.724,
        i % 2 ? white : blue,
        -side * 0.217,
      );
  box(-5.9, 0.416, 0.401, 1.122, 0.827, 4.312, cedar);
  box(-5.9, 0.863, 0.401, 1.211, 0.118, 4.412, maple);
  wall(-5.9, 0.401, 1.19, 4.48);
  for (let i = 0; i < 5; i++) {
    const v = i * 0.758 - 1.115;
    cyl(-5.9, 1.48, v, 0.254, 1.133, i % 2 ? mango : metal);
    for (const y of [1.2, 1.83]) cyl(-5.9, y, v, 0.261, 0.102, ink);
    cyl(-5.9, 2.136, v, 0.063, 0.239, metal);
    box(-5.9, 2.263, v, 0.315, 0.081, 0.095, coral);
  }
  // Red and white diver-down flag.
  cyl(5.71, 2.682, -3.692, 0.073, 5.531, metal);
  wall(5.71, -3.692, 0.27, 0.27);
  box(6.918, 4.756, -3.692, 2.469, 1.339, 0.06, coral);
  box(6.918, 4.756, -3.692, 2.55, 0.281, 0.079, white, -0.451);
  for (const v of [1, 3.22]) {
    box(5.2, 0.436, v, 2.81, 0.74, 1.763, 0x3094bf);
    box(5.2, 0.912, v, 2.898, 0.229, 1.834, white);
    wall(5.2, v, 2.896, 1.847);
    for (const u of [4.2, 6.2])
      box(u, 0.877, v + 0.95, 0.18, 0.262, 0.102, ink);
  }
}
