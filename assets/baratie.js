// A floating dining hall between a fish prow and a gilded fan stern.
// All decks use metres. The open guest entrances face the quay at +Z.
import { salon, promenade, music, rig, canvasSails } from "./baratie-salon.js";
const { PI, sin, cos, sqrt } = Math;
const sides = [-1, 1],
  tau = PI * 2;
const pine = 0xd1945c,
  oak = 0x934d2c,
  walnut = 0x53291e,
  ebony = 0x321e1d;
const cream = 0xffebbc,
  linen = 0xfff2d9,
  brass = 0xd79037,
  gold = 0xffce67;
const enamel = 0x184b4c,
  jade = 0x2e8072,
  oxidized = 0x56ad95,
  ink = 0x102933;
const wine = 0x882038,
  scarlet = 0xc83d35,
  lamp = 0xffdd8b,
  steel = 0xbcd4d4;

// A line with just enough sag to catch the sun between the posts.
function rope(k, start, end, drop, r = 0.04, n = 4, color = cream) {
  let p = start;
  for (let i = 1; i <= n; i++) {
    const f = i / n,
      q = start.map((v, j) => v + (end[j] - v) * f);
    q[1] -= 4 * drop * f * (1 - f);
    k.rod(p, q, r, color);
    p = q;
  }
}

function lantern(k, x, y, z, r) {
  k.cyl(x, y, z, r, 0.82 * r, r * 1.72, lamp, 6);
  k.cyl(x, y + r * 1.16, z, 0.3 * r, 1.35 * r, r * 0.68, enamel, 6);
  k.cyl(x, y - r, z, 1.05 * r, 0.6 * r, r * 0.38, brass, 6);
  for (let a = 0; a < 6; a += 2) {
    k.cyl(
      x + 0.9 * r * sin((a * PI) / 3),
      y,
      z + 0.9 * r * cos((a * PI) / 3),
      0.075 * r,
      0.075 * r,
      1.9 * r,
      brass,
      5,
    );
  }
}

function planking(k) {
  const planks = [
    pine,
    0xc1854f,
    0xca8c55,
    0xbd804b,
    0xc7874e,
    0xba7946,
    0xc5874e,
  ];
  // A broad fourth-order hull lets the flowered tables, doors, ladder and
  // bar keep their original human scale. The bow carries an entire salon.
  const cx = -7,
    cz = -3,
    rx = 30.6,
    rz = 16;
  const span = (t) => rx * Math.max(0, 1 - t ** 4) ** 0.25;
  const rows = 76,
    plank = (2 * rz) / rows;
  for (let i = 0; i < rows; i++) {
    const t = (2 * (i + 0.5)) / rows - 1;
    const z = cz + rz * t,
      w = 2 * span(t);
    k.box(cx, -0.09, z, w, 0.18, plank - 0.008, planks[i % planks.length]);
    k.box(cx, -0.54, z, w - 0.12, 0.77, plank + 0.001, enamel);
    k.box(cx, -0.43, z, w + 0.02, 0.104, plank, brass);
    k.box(cx, -1.47, z, w - 0.39, 1.15, plank, wine);
  }
  // Nested rectangles stay inside the coaming, with one clear passage
  // across the entire atrium and back out to the ladder on the afterdeck.
  for (let i = 1; i <= 14; i++) {
    const t = Math.sin(((Math.PI / 2) * i) / 14) * 0.97;
    k.floor(cx, cz, 2 * (span(t) - 0.49), (rz - 0.17) * 2 * t);
  }
  const rim = (a, h, pad = 0) => {
    const u = sin(a),
      v = cos(a),
      r = (u ** 4 + v ** 4) ** -0.25;
    return [cx + (rx - pad) * u * r, h, cz + (rz - pad) * v * r];
  };
  for (let i = 0; i < 80; i++) {
    const a = (tau * i) / 80,
      b = (tau * (i + 1)) / 80;
    k.rod(rim(a, -0.16), rim(b, -0.16), 0.168, oak, 0.168, 6);
    const [x, , z] = rim(a, 1, 0.28);
    if (x < -31 || (x > 19 && Math.abs(z) < 3.8)) continue;
    if (Math.abs(x) > 2.45 || z < 0) {
      k.cyl(x, 0.51, z, 0.095, 0.12, 1.04, enamel, 8);
      k.cyl(x, 1.055, z, 0.13, 0.13, 0.1, gold, 8);
    }
    const [mx, , mz] = rim((a + b) / 2, 1, 0.28);
    if (
      (Math.abs(mx) < 2.74 && mz > 0) ||
      mx < -31 ||
      (mx > 19 && Math.abs(mz) < 3.8)
    )
      continue;
    k.rod(rim(a, 1, 0.28), rim(b, 1, 0.28), 0.069, brass);
    k.rod(rim(a, 0.43, 0.28), rim(b, 0.43, 0.28), 0.032, enamel);
  }

  // Approach pier, separated from the ship by a short brass sill.
  k.floor(0, 21.5, 5.1, 21);
  k.box(0, -0.28, 22.5, 5.54, 0.28, 19.2, walnut);
  for (let i = 0; i < 40; i++) {
    k.box(0, -0.09, 13.14 + i * 0.48, 5.62, 0.18, 0.465, planks[(i * 3) % 7]);
  }
  k.box(0, 0.001, 12.94, 5.58, 0.046, 0.34, brass);
  for (const side of sides) {
    const x = side * 2.62;
    k.box(x, -0.13, 22.47, 0.24, 0.275, 19.34, oak);
    for (let i = 0; i <= 6; i++) {
      const z = 13.05 + i * 3.1,
        post = i === 0 || i === 3;
      k.cyl(x, -0.8, z, 0.16, 0.21, 3.8, walnut, 10);
      k.cyl(x, 1.1, z, 0.21, 0.21, 0.12, brass, 10);
      k.cyl(x, 0.81, z, 0.174, 0.174, 0.22, pine, 10);
      // A break in the starboard rail leads out to the market.
      if (i && !(side === 1 && i === 2))
        rope(k, [x, 0.9, z - 3.1], [x, 0.9, z], 0.29, 0.05);
      if (post) {
        k.cyl(x, 1.49, z, 0.066, 0.09, 0.81, enamel, 8);
        lantern(k, x, 2.15, z, 0.266);
      }
    }
  }
}

// Hammered green fish prow. Mouth, brass lips and eye bezels all face
// different directions so the profile remains legible from the water.
function figurehead(k) {
  k.wall(-35.0, 0, 7.1, 9.5);
  k.ball(-36.25, 2.33, 0, 5.28, 4.04, 4.55, cream);
  k.ball(-36.03, 3.68, 0, 5.22, 4.24, 4.65, jade);
  k.ball(-36.08, 4.43, 0, 4.85, 3.57, 4.45, oxidized);
  const n = [-0.85, 0, 0.527];
  const mouth = (d) => [-36.28 + n[0] * d, 2.21, n[2] * d];
  k.rod(mouth(3.17), mouth(5.46), 2.55, brass, 2.12, 32);
  k.rod(mouth(5.45), mouth(5.51), 2.1, ebony, 2.1, 32);
  k.ring(...mouth(5.48), 2.07, 0.29, gold, -1.016);
  k.ring(...mouth(5.53), 1.68, 0.08, oak, -1.016);
  for (const s of sides) {
    k.ball(-36.96, 5.25, 4.12 * s, 1.04, 1.04, 0.33, enamel);
    k.ball(-36.96, 5.25, 4.29 * s, 0.91, 0.91, 0.36, cream);
    k.ring(-36.96, 5.25, 4.36 * s, 0.95, 0.112, brass);
    k.ball(-37.07, 5.26, 4.58 * s, 0.48, 0.48, 0.17, ink);
    k.ball(-37.17, 5.42, 4.73 * s, 0.112, 0.112, 0.047, linen);
    // Curved gill bars and the flared fan behind them.
    for (let j = 0; j < 3; j++) {
      const x = -35.12 + j * 0.47,
        z = 4.59 - j * 0.17;
      k.rod(
        [x, 1.89, (z - 0.52) * s],
        [x + 0.45, 3.58, z * s],
        0.07,
        enamel,
        0.13,
      );
      k.rod(
        [x + 0.45, 3.58, z * s],
        [x, 5.42, (z - 0.25) * s],
        0.13,
        enamel,
        0.07,
      );
    }
    for (let j = 0; j < 6; j++) {
      const a = j * 0.26 - 0.65;
      k.rod(
        [-33.72, 3.9, 3.9 * s],
        [-33.72 + 2.32 * cos(a), 3.93 + 2.66 * sin(a), 6.18 * s],
        0.24,
        j % 2 ? brass : gold,
        0.37,
      );
    }
  }
  for (let j = 0; j < 6; j++) {
    k.rod(
      [-38.6 + j * 1.02, 6.47, 0],
      [-37.28 + j * 1.11, 8.15 + sin(j * 0.63) * 1.45, 0],
      0.71,
      enamel,
      0.14,
    );
  }
  // The stern is a forked gilded fan, with a structural spar through it.
  k.wall(21.55, 0, 3, 3.24);
  k.ball(21.86, 1.48, 0, 3.41, 2.55, 1.8, jade);
  for (const s of sides) {
    for (let j = 0; j < 8; j++) {
      const y = 2.38 + s * (0.18 + j * 0.53);
      const end = [26.27 + 0.25 * j, y, 0];
      k.rod([22.5, 1.86, 0], end, 0.65, j % 2 ? jade : oxidized, 0.47);
      if (j % 2)
        k.rod([22.5, 1.86, 0.68], [end[0], y, 0.47], 0.09, brass, 0.063);
    }
  }
}

function mast(k, x, z, y, span) {
  const foot = x === 0 ? 13.88 : 6.64;
  k.cyl(x, (y + foot) / 2, z, 0.11, 0.23, y - foot, oak, 12);
  k.cyl(x, y - 3.15, z, 0.87, 0.49, 0.76, walnut, 12);
  k.cyl(x, y - 2.78, z, 0.91, 0.91, 0.13, gold, 12);
  k.cyl(x, y - 4.56, z, 0.24, 0.24, 0.32, enamel, 10);
  k.rod([x - span, y - 4.35, z], [x + span, y - 4.35, z], 0.105, oak);
  for (const s of sides) {
    const tip = [x + span * s, y - 4.35, z];
    rope(k, [x, y - 2.67, z], tip, 0.15, 0.04, 4, walnut);
    const cleat = Math.max(-29.6, Math.min(18.4, x + span * s));
    rope(k, tip, [cleat, 6.6, z + 4.3], 0.48, 0.039, 5, walnut);
    k.ball(...tip, 0.18, 0.18, 0.18, brass);
    // Cloth furled on the yard.
    for (let n = 0; n < 3; n++) {
      const x1 = x + (s * (n + 0.08) * span) / 3,
        x2 = x + (s * (n + 0.96) * span) / 3;
      k.rod([x1, y - 4.5, z], [x2, y - 4.5, z], 0.212, cream, 0.185, 10);
    }
  }
  k.ball(x, y, z, 0.2, 0.25, 0.2, gold);
  // Narrow, tapered wind pennant.
  for (let i = 0; i < 10; i++) {
    k.box(
      x + 0.18 + i * 0.34,
      y - 0.87 + 0.16 * sin(i * 0.64),
      z + 0.21 * sin(i * 0.6),
      0.37,
      1.27 - i * 0.111,
      0.069,
      i === 2 ? gold : scarlet,
      -0.36 * cos(i * 0.6),
    );
  }
}

function upperDecks(k) {
  k.box(0, 6.24, 0, 24.48, 0.54, 17.66, walnut);
  k.box(0, 6.46, 0, 24.78, 0.09, 17.9, brass);
  k.box(0, 6.56, 0, 24.52, 0.13, 17.72, jade);
  // Capstan-like lantern towers flank a smaller clerestory.
  for (const s of sides) {
    const x = s * 8.81,
      z = 4.18;
    k.cyl(x, 8.32, z, 3.03, 3.12, 3.5, cream, 16);
    k.cyl(x, 7.58, z, 3.14, 3.21, 0.29, scarlet, 16);
    k.cyl(x, 9.12, z, 3.07, 3.07, 1.33, enamel, 16);
    for (let j = 0; j < 16; j++) {
      const a = (tau * (j + 0.5)) / 16;
      k.box(
        x + 3.02 * sin(a),
        9.12,
        z + 3.02 * cos(a),
        0.76,
        0.96,
        0.07,
        j % 3 ? lamp : pine,
        a,
      );
    }
    k.cyl(x, 10, z, 3.36, 3.12, 0.26, brass, 16);
    k.cyl(x, 10.33, z, 2.78, 3.58, 0.54, enamel, 16);
    k.cyl(x, 11.04, z, 1.74, 2.87, 1, jade, 16);
    k.cyl(x, 12.13, z, 0.87, 1.87, 1.45, oxidized, 16);
    k.cyl(x, 13.44, z, 0.05, 0.95, 1.58, jade, 16);
    k.ball(x, 14.26, z, 0.23, 0.27, 0.23, gold);
    mast(k, s * 9.75, -3.54, 17.3, 3.55);
    rope(
      k,
      [s * 9.75, 14.6, -3.54],
      [0, 18.28, -1.42],
      1.43,
      0.046,
      10,
      walnut,
    );
    rope(
      k,
      [s * 9.75, 14.4, -3.54],
      [s * 12.16, 6.62, -7.8],
      0.64,
      0.04,
      8,
      walnut,
    );
  }
  // The lower clerestory is a real, open navigation room.
  cabinShell(k);
  {
    const w = 10.4,
      d = 8.81,
      y = 12.29;
    k.box(0, y, -0.44, w, 2.81, d, cream);
    k.box(0, y + 0.14, -0.44, w + 0.05, 1.6, d + 0.06, enamel);
    for (const s of sides) {
      const z = -0.44 + s * (d * 0.5 + 0.04);
      for (let j = -3; j <= 3; j++) {
        k.box(
          (j * w) / 7,
          y + 0.19,
          z,
          w / 10,
          1.27,
          0.052,
          (j + 1) % 3 ? lamp : pine,
        );
        k.box((j * w) / 7, y + 0.19, z, w / 10 + 0.02, 0.082, 0.081, brass);
      }
      for (let j = -2; j <= 2; j++) {
        k.box(
          s * (w * 0.5 + 0.047),
          y + 0.19,
          -0.44 + (j * d) / 5,
          0.046,
          1.27,
          d / 7,
          lamp,
        );
      }
    }
    k.box(0, y + 1.24, -0.44, w + 0.41, 0.27, d + 0.44, brass);
    k.box(0, y + 1.53, -0.44, w + 0.84, 0.38, d + 0.95, enamel);
    k.box(0, y + 1.77, -0.44, w + 0.48, 0.12, d + 0.55, jade);
  }
  rig(k, mast, rope);
  // Striped smoke stacks behind the guest quarters.
  for (const s of sides) {
    const x = s * 4.12;
    k.cyl(x, 10, -6.48, 0.69, 0.91, 6.82, wine, 14);
    k.cyl(x, 12.13, -6.48, 0.77, 0.83, 0.82, cream, 14);
    k.cyl(x, 13.42, -6.48, 0.9, 0.76, 0.27, ink, 14);
  }
}

function facade(k) {
  // Leave both doors open. The rear doorway frames the sea from the pier.
  for (const s of sides) {
    const x = s * 6.94;
    k.wall(x, 8.5, 9.12, 0.51);
    k.wall(x, -8.5, 9.12, 0.51);
    for (const end of sides) k.wall(11.5 * s, 6.18 * end, 0.61, 5.14);
    k.box(x, 3, -8.5, 9.18, 6, 0.43, walnut);
    // Aft promenade: shaded portholes and painted wainscoting.
    k.box(x, 2.92, -8.72, 8.85, 5.68, 0.06, enamel);
    k.box(x, 2.95, -8.765, 8.56, 3.46, 0.065, cream);
    for (const y of [1.16, 4.71]) k.box(x, y, -8.8, 8.98, 0.14, 0.09, brass);
    for (let j = -1; j <= 1; j++) {
      const u = x + j * 2.75;
      k.box(u, 0.62, -8.76, 2.52, 0.76, 0.05, jade);
      k.rod([u, 3, -8.8], [u, 3, -8.884], 1.028, enamel, 1.028, 20);
      k.rod([u, 3, -8.88], [u, 3, -8.917], 0.87, ink, 0.87, 20);
      k.ring(u, 3, -8.928, 0.96, 0.091, brass);
      k.box(u, 3, -8.933, 1.84, 0.085, 0.088, brass);
      k.box(u, 3, -8.933, 0.085, 1.84, 0.088, brass);
    }
    k.box(x, 0.74, 8.5, 9.14, 1.48, 0.41, enamel);
    k.box(x, 1.41, 8.5, 9.26, 0.13, 0.55, brass);
    k.box(x, 5.07, 8.5, 9.19, 1.9, 0.43, cream);
    k.box(x, 4.25, 8.5, 9.23, 0.23, 0.59, walnut);
    for (let j = 0; j < 4; j++) {
      const x1 = s * (2.62 + j * 2.92);
      k.box(x1, 3, 8.5, 0.32, 6, 0.56, walnut);
      k.box(x1, 2.75, 8.78, 0.12, 2.76, 0.08, brass);
      k.box(x1, 0.69, 8.78, 0.22, 1.28, 0.07, jade);
      if (j !== 3) {
        k.box(x1 + s * 1.46, 2.76, 8.5, 0.069, 2.69, 0.18, brass);
        k.box(x1 + s * 1.46, 3.64, 8.5, 2.67, 0.072, 0.18, brass);
        k.box(x1 + s * 1.46, 0.72, 8.713, 2.33, 0.86, 0.04, jade);
      }
    }
    // The side windows now lead into the music room and breakfast terrace.
    for (const end of sides) {
      k.box(s * 11.5, 0.57, end * 6.29, 0.52, 1.14, 4.82, enamel);
      k.box(s * 11.5, 1.16, end * 6.29, 0.64, 0.17, 4.84, pine);
      k.box(s * 11.5, 2.84, end * 6.23, 0.21, 3.37, 0.13, brass);
    }
    k.sign(
      s < 0 ? "GRAND SALON" : "BREAKFAST DECK",
      s * 11.25,
      4.97,
      0,
      5.02,
      0.64,
      cream,
      enamel,
      (-s * PI) / 2,
    );
    k.box(s * 11.5, 5.23, 0, 0.44, 1.58, 17.4, cream);
    k.box(s * 11.5, 4.47, 0, 0.61, 0.18, 17.41, brass);
    for (let j = -2; j <= 2; j++) {
      if (j) k.box(s * 11.5, 2.97, j * 4.25, 0.61, 5.94, 0.38, walnut);
    }
    k.box(s * 11.5, 3.93, 0, 0.21, 0.1, 17, brass);
    for (let j = -2; j <= 2; j++) {
      const x1 = x + j * 0.84;
      k.box(
        x1,
        4.68,
        9.19,
        0.835,
        0.17,
        1.57,
        j % 2 ? cream : scarlet,
        0,
        0.34,
      );
      k.box(x1, 4.25, 9.89, 0.835, 0.36, 0.13, j % 2 ? cream : scarlet);
      k.box(x1, 4.05, 9.89, 0.815, 0.071, 0.14, gold);
    }
    for (const end of sides) {
      const z = end * 8.54;
      k.cyl(s * 2.57, 2.95, z, 0.25, 0.34, 5.9, enamel, 12);
      for (const y of [0.31, 1.16, 3.82, 4.33])
        k.cyl(s * 2.57, y, z, 0.38, 0.38, 0.15, brass, 12);
      k.box(s * 2.6, 3.27, z + end * 0.31, 0.16, 0.14, 1, walnut);
      lantern(k, s * 2.6, 2.83, z + end * 0.76, 0.29);
      k.rod([s * 2.46, 3.82, z], [s * 1.44, 4.67, z], 0.104, brass);
    }
  }
  k.box(0, 5.22, 8.51, 5.72, 1.55, 0.66, oak);
  k.box(0, 5.22, -8.51, 5.72, 1.55, 0.66, oak);
  // Stepped marquee. Letters and framing are separated to avoid depth flicker.
  k.box(0, 5.57, 9.1, 8.71, 2.38, 0.92, enamel);
  k.box(0, 5.57, 9.6, 8.53, 2.25, 0.21, gold);
  k.box(0, 5.57, 9.76, 8.31, 2.04, 0.19, wine);
  k.sign("BARATIE", 0, 5.76, 9.89, 7.58, 1.46, linen, null);
  k.sign("EAST BLUE", 0, 4.89, 9.89, 3.01, 0.42, gold, null);
  k.sign("BON VOYAGE", 0, 5.13, -8.14, 4.37, 0.75, cream, null);
  k.sign("BARATIE", 0, 5.13, -8.89, 4.54, 0.94, gold, null, PI);
  for (const s of sides) {
    k.box(s * 2.82, 4.89, 9.87, 1.88, 0.034, 0.041, gold);
    k.ball(s * 3.82, 4.89, 9.88, 0.072, 0.072, 0.07, gold);
    for (const t of sides)
      k.ball(s * 4.12, 5.58 + t * 0.98, 9.86, 0.09, 0.09, 0.09, brass);
  }
}

function diningTable(k, x, z) {
  k.wall(x, z, 2.88, 2.81);
  k.cyl(x, 0.11, z, 0.32, 0.56, 0.2, walnut, 10);
  k.cyl(x, 0.47, z, 0.12, 0.18, 0.71, brass, 10);
  k.cyl(x, 0.88, z, 1, 0.99, 0.17, oak);
  k.cyl(x, 0.845, z, 1.015, 1.068, 0.29, linen);
  k.cyl(x, 0.732, z, 1.064, 1.066, 0.043, gold);
  k.cyl(x, 1.07, z, 0.056, 0.16, 0.16, enamel, 10);
  k.cyl(x, 1.24, z, 0.078, 0.06, 0.23, jade, 10);
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2,
      dx = sin(a),
      dz = cos(a);
    const u = x + 1.22 * dx,
      v = z + 1.22 * dz;
    k.box(u, 0.49, v, 0.61, 0.14, 0.55, wine, a);
    k.box(u + 0.226 * dx, 0.805, v + 0.226 * dz, 0.6, 0.61, 0.11, walnut, a);
    k.box(u + 0.3 * dx, 0.855, v + 0.3 * dz, 0.47, 0.37, 0.04, scarlet, a);
    for (const s of sides)
      k.box(
        u + s * 0.221 * dz,
        0.226,
        v - s * 0.221 * dx,
        0.08,
        0.452,
        0.41,
        walnut,
        a,
      );
    // Small plate and rolled napkin at each seat.
    k.cyl(x + 0.707 * dx, 1.014, z + 0.707 * dz, 0.197, 0.16, 0.046, steel, 14);
    k.cyl(x + 0.707 * dx, 1.039, z + 0.707 * dz, 0.16, 0.17, 0.015, linen, 14);
    k.box(
      x + 0.707 * dx,
      1.067,
      z + 0.707 * dz,
      0.083,
      0.045,
      0.214,
      scarlet,
      a + 0.27,
    );
    k.ball(
      x + dx * 0.09,
      1.436 + i * 0.022,
      z + dz * 0.09,
      0.105,
      0.113,
      0.105,
      i % 2 ? scarlet : gold,
    );
  }
}

function diningRoom(k) {
  for (let j = -2; j <= 2; ++j) {
    const z = j * 3.64;
    k.box(0, 5.84, z, 23.3, 0.41, 0.39, oak);
    k.box(0, 5.629, z, 23.34, 0.043, 0.19, brass);
    for (const s of sides)
      k.rod([s * 11.32, 4.6, z], [s * 9.88, 5.89, z], 0.143, walnut, 0.143, 6);
  }
  k.box(0, 0.014, 0, 3.75, 0.025, 17.73, wine);
  for (const s of sides) {
    k.box(1.72 * s, 0.031, 0, 0.075, 0.01, 17.66, brass);
    k.box(1.55 * s, 0.032, 0, 0.029, 0.01, 17.66, cream);
    diningTable(k, 5.18 * s, 4.58);
    diningTable(k, 5.18 * s, -0.18);
    for (const z of [4.58, -0.18]) {
      k.cyl(5.18 * s, 5.36, z, 0.036, 0.036, 1.14, walnut, 6);
      lantern(k, 5.18 * s, 4.51, z, 0.32);
    }
  }
  // A compass rose inlaid under a brass ship's-wheel chandelier.
  k.cyl(0, 0.046, 2, 2.04, 2.04, 0.022, brass, 48);
  k.cyl(0, 0.062, 2, 1.93, 1.93, 0.017, enamel, 48);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    k.box(
      0.84 * sin(a),
      0.075,
      2 + 0.84 * cos(a),
      0.071,
      0.02,
      i % 2 ? 0.83 : 1.47,
      i % 2 ? gold : cream,
      a,
    );
    k.box(
      1.56 * sin(a),
      0.083,
      2 + 1.56 * cos(a),
      0.17,
      0.016,
      0.17,
      gold,
      a + PI / 4,
    );
    const x = 1.56 * sin(a),
      z = 2 + 1.56 * cos(a);
    k.rod([0, 4.24, 2], [x, 4.24, z], 0.042, brass);
    k.cyl(x, 4.43, z, 0.089, 0.105, 0.45, linen, 8);
    k.ball(x, 4.74, z, 0.077, 0.147, 0.077, lamp);
    if (i % 2 === 0) k.rod([x, 4.21, z], [0, 5.93, 2], 0.028, brass);
  }
  k.cyl(0, 0.079, 2, 0.32, 0.32, 0.025, gold, 24);
  k.cyl(0, 5.01, 2, 0.061, 0.074, 1.9, brass, 8);
  k.ball(0, 4.14, 2, 0.38, 0.28, 0.38, gold);
  k.ring(0, 4.23, 2, 1.56, 0.067, brass, 0, PI / 2);
  k.ring(0, 4.29, 2, 1.15, 0.04, gold, 0, PI / 2);
}

function bottle(k, x, y, z, color) {
  k.cyl(x, y + 0.153, z, 0.084, 0.088, 0.29, color, 8);
  k.cyl(x, y + 0.36, z, 0.036, 0.041, 0.14, color, 8);
  k.cyl(x, y + 0.199, z, 0.089, 0.09, 0.12, cream, 8);
  k.cyl(x, y + 0.429, z, 0.045, 0.047, 0.039, brass, 8);
}

function galley(k) {
  for (const s of sides) {
    const x = 6.2 * s;
    // Both counters can be walked behind via either end.
    k.wall(x, -4.76, 5.82, 1.06);
    k.box(x, 0.51, -4.76, 5.59, 1.02, 0.88, enamel);
    for (let j = -2; j <= 2; j++) {
      k.box(x + j * 1.09, 0.54, -4.3, 0.96, 0.68, 0.05, brass);
      k.box(x + j * 1.09, 0.54, -4.265, 0.89, 0.61, 0.035, jade);
    }
    k.box(x, 1.043, -4.76, 5.84, 0.14, 1.07, pine);
    k.box(x, 0.965, -4.213, 5.82, 0.078, 0.074, gold);
    k.wall(x, -7.8, 6.3, 0.91);
    k.box(x, 0.56, -7.87, 6.2, 1.12, 0.81, oak);
    k.box(x, 1.138, -7.85, 6.27, 0.107, 0.91, cream);
    k.box(x, 3.39, -8.141, 6.74, 4.41, 0.2, enamel);
    k.box(x, 4.78, -8.018, 6.23, 0.96, 0.134, gold);
    k.box(x, 4.78, -7.922, 6.09, 0.82, 0.09, ink);
    k.sign(
      s < 0 ? "ALL BLUE" : "GALLEY",
      x,
      4.78,
      -7.848,
      4.07,
      0.72,
      cream,
      null,
    );
    for (const t of sides) {
      k.box(x + t * 3.26, 3.38, -7.94, 0.14, 4.31, 0.41, pine);
      k.cyl(x + t * 2.45, 5.11, -4.72, 0.025, 0.025, 1.59, brass, 6);
      lantern(k, x + t * 2.45, 4.16, -4.72, 0.24);
    }
  }
  // Red stools, brass footrest, cabinets, green and amber glass bottles.
  k.rod([-8.95, 0.21, -3.97], [-3.45, 0.21, -3.97], 0.041, brass);
  for (let i = -1; i <= 1; i++) {
    const x = -6.2 + i * 1.68;
    k.wall(x, -3.47, 0.72, 0.72);
    k.cyl(x, 0.11, -3.47, 0.14, 0.338, 0.18, walnut, 10);
    k.cyl(x, 0.4, -3.47, 0.081, 0.104, 0.52, brass, 10);
    k.cyl(x, 0.69, -3.47, 0.348, 0.327, 0.16, wine, 16);
    k.cyl(x, 0.62, -3.47, 0.35, 0.31, 0.062, gold, 16);
    k.box(x, 1.135, -4.51, 0.48, 0.035, 0.34, linen);
    k.box(x, 1.159, -4.51, 0.44, 0.023, 0.295, wine);
  }
  const drinks = [0x379176, 0xa04729, 0x226880, 0x9d293a, 0xe1a034];
  for (let i = 0; i < 3; i++) {
    const y = 1.61 + i * 0.88;
    k.box(-6.2, y, -7.766, 6.54, 0.095, 0.49, pine);
    for (let j = 0; j < 11; j++) {
      const x = -8.97 + j * 0.539 + 0.096 * sin(j * 5.2 + i * 0.5);
      bottle(k, x, y + 0.046, -7.78, drinks[(i * 3 + j) % 5]);
    }
  }
  // Cook line. Hung copper pans, stockpots and platters ready for service.
  k.rod([3.25, 3.77, -7.77], [9.15, 3.77, -7.77], 0.048, brass);
  for (let j = 0; j < 5; j++) {
    const x = 4 + j * 1.11,
      y = j % 2 ? 2.73 : 2.95;
    k.box(x, (3.8 + y) / 2, -7.74, 0.084, 3.8 - y, 0.09, walnut);
    k.rod([x, y, -7.79], [x, y, -7.64], 0.365, brass, 0.39, 18);
    k.rod([x, y, -7.639], [x, y, -7.596], 0.31, j % 2 ? oak : ink, 0.32, 18);
  }
  for (let j = -1; j <= 1; j++) {
    const x = 6.2 + j * 1.85;
    k.cyl(x, 1.243, -7.78, 0.44, 0.47, 0.12, ebony, 16);
    k.cyl(x, 1.537, -7.78, 0.396, 0.35, 0.49, j % 2 ? steel : brass, 16);
    k.box(x, 1.65, -7.78, 1.1, 0.084, 0.113, ink);
    k.cyl(x, 1.803, -7.78, 0.185, 0.45, 0.13, steel, 16);
    k.ball(x, 1.91, -7.78, 0.089, 0.08, 0.089, ebony);
    k.cyl(x, 1.159, -4.76, 0.408, 0.36, 0.08, linen, 20);
    k.ball(x, 1.197, -4.76, 0.342, 0.246, 0.342, steel);
    k.ball(x, 1.476, -4.76, 0.061, 0.061, 0.061, brass);
  }
}

function moorings(k) {
  for (const s of sides) {
    const x = 5.48 * s;
    k.wall(x, 9.27, 1.54, 1.05);
    for (const t of sides) {
      const u = x + 0.382 * t,
        h = t === 1 ? 1.16 : 0.88;
      k.cyl(u, h * 0.25, 9.24, 0.41, 0.335, h * 0.5, oak, 12);
      k.cyl(u, h * 0.75, 9.24, 0.335, 0.41, h * 0.5, oak, 12);
      for (const v of [0.18, 0.82])
        k.cyl(u, h * v, 9.24, 0.387, 0.387, 0.081, ink, 12);
      k.cyl(u, h, 9.24, 0.354, 0.354, 0.041, pine, 12);
    }
    k.ring(s * 10.48, 2.47, 8.95, 0.59, 0.134, scarlet);
    for (let j = 0; j < 4; j++) {
      const a = (j * PI) / 2;
      k.box(
        s * 10.48 + 0.59 * sin(a),
        2.47 + 0.59 * cos(a),
        8.96,
        0.206,
        0.28,
        0.283,
        linen,
        0,
        0,
        -a,
      );
    }
  }
}

export function build(k) {
  planking(k);
  figurehead(k);
  upperDecks(k);
  facade(k);
  diningRoom(k);
  galley(k);
  moorings(k);
  salon(k, diningTable, lantern);
}

// Two open thresholds let the player walk from the aft hatch through the
// chart room to the outside helm. Keep the porthole towers clear of the walls.
function cabinShell(k) {
  k.box(0, 10.77, -0.44, 12.04, 0.24, 11.93, brass);
  k.box(0, 10.97, -0.44, 12.41, 0.22, 12.3, enamel);
  k.box(0, 11.14, -0.44, 12.06, 0.13, 11.97, jade);
  for (const s of sides) {
    const z = -0.44 + s * 5.62;
    for (const t of sides) {
      const x = t * 3.61;
      k.box(x, 7.16, z, 4.18, 1.06, 0.23, jade);
      k.box(x, 7.74, z, 4.23, 0.14, 0.38, brass);
      k.box(x, 9.98, z, 4.18, 1.48, 0.25, cream);
      k.box(x, 9.28, z, 4.23, 0.16, 0.41, oak);
      for (let j = -1; j <= 1; j++) {
        k.box(x + j * 1.3, 8.5, z, 0.074, 1.66, 0.22, brass);
      }
      k.box(x, 8.8, z, 4.19, 0.062, 0.19, brass);
      k.box(1.52 * t, 8.65, z, 0.26, 4, 0.36, walnut);
      k.box(5.7 * t, 8.65, z, 0.32, 4, 0.39, walnut);
      for (const u of [-1, 1]) {
        k.box(x, 7.15, z + 0.12 * u, 3.74, 0.62, 0.05, enamel);
      }
    }
    k.box(0, 10.13, z, 3.11, 1.14, 0.32, walnut);
    k.sign("CHART ROOM", 0, 10.06, z - 0.18, 2.78, 0.49, gold, null, PI);
    k.box(s * 5.7, 8.66, -0.44, 0.27, 4.05, 11.1, enamel);
    for (let j = -2; j <= 2; j++) {
      const v = j * 2.02 - 0.44;
      k.rod([s * 5.84, 8.74, v], [s * 5.9, 8.74, v], 0.63, lamp, 0.63, 12);
      k.ring(s * 5.91, 8.74, v, 0.64, 0.067, brass, PI / 2);
    }
    // A slim safety rail following the edge of the upper deck.
    for (let i = 0; i <= 8; i++)
      k.cyl(i * 3 - 12, 7.14, s * 8.6, 0.056, 0.072, 1, oak, 6);
    for (let i = -2; i <= 2; i++)
      if (s > 0 || Math.abs(i) > 1)
        k.cyl(s * 12, 7.14, i * 2.85, 0.056, 0.072, 1, oak, 6);
    for (const y of [7.06, 7.65]) {
      if (s > 0) k.box(s * 12, y, 0, 0.09, 0.08, 17.27, brass);
      else
        for (const t of sides) k.box(-12, y, t * 6.22, 0.09, 0.08, 4.68, brass);
      if (s === 1) k.box(0, y, 8.6, 24, 0.08, 0.09, brass);
      else {
        k.box(-4.5, y, -8.6, 15, 0.08, 0.09, brass);
        k.box(8.5, y, -8.6, 7, 0.08, 0.09, brass);
      }
    }
  }
}

// Oversized chart of four converging currents. The constellation of brass
// pins on the desk corresponds to the signal flags at the pier.
function cartography(k) {
  const x = -3.38,
    z = -0.73;
  k.wall(x, z, 3.24, 2.16);
  k.box(x, 0.92, z, 3.24, 0.19, 2.16, oak);
  k.box(x, 1.026, z, 3.08, 0.028, 2.01, brass);
  k.box(x, 1.05, z, 2.95, 0.024, 1.91, cream);
  k.box(x, 1.066, z, 2.63, 0.018, 1.74, 0x358586);
  for (let i = -3; i <= 3; i++)
    k.box(x + i * 0.35, 1.077, z, 0.012, 0.008, 1.76, oxidized);
  for (let i = -2; i <= 2; i++)
    k.box(x, 1.078, z + i * 0.35, 2.65, 0.008, 0.012, oxidized);
  for (const a of sides) {
    k.rod(
      [x + a * 1.44, 1.11, z - 0.95],
      [x + a * 1.44, 1.11, z + 0.95],
      0.074,
      linen,
    );
    for (const b of sides) {
      k.cyl(x + a * 1.4, 0.45, z + b * 0.84, 0.13, 0.09, 0.9, walnut, 8);
      k.cyl(x + a * 1.4, 0.12, z + b * 0.84, 0.14, 0.14, 0.17, brass, 8);
      const v = x + a * 0.83,
        w = z + b * (a === b ? 0.59 : 0.36);
      k.cyl(v, 1.09, w, 0.18, 0.23, 0.024, 0xc7bd77, 6);
      k.rod([v, 1.11, w], [x, 1.11, z], 0.019, gold, 0.019, 4);
      k.cyl(v, 1.205, w, 0.026, 0.026, 0.22, brass, 5);
      k.ball(v, 1.341, w, 0.056, 0.056, 0.056, scarlet);
    }
  }
  k.ring(x, 1.114, z, 0.19, 0.021, linen, 0, PI / 2);
  k.cyl(x, 1.131, z, 0.091, 0.091, 0.014, scarlet, 8);
  k.box(x - 0.108, 1.13, z, 0.087, 0.013, 0.087, scarlet, PI / 4);
  // The brass armillary by the window.
  k.cyl(3.6, 0.17, 2.8, 0.74, 0.86, 0.34, walnut, 12);
  k.cyl(3.6, 0.74, 2.8, 0.22, 0.37, 0.98, brass, 10);
  k.ball(3.6, 1.93, 2.8, 0.54, 0.54, 0.54, oxidized);
  k.wall(3.6, 2.8, 1.91, 1.91);
  for (const a of [0, PI * 0.38, PI * 0.65])
    k.ring(3.6, 1.93, 2.8, 0.94, 0.041, gold, a, a / 3);
  k.ring(3.6, 1.93, 2.8, 0.97, 0.066, brass, 0, PI / 2);
  k.rod([3.6, 1.01, 2.8], [3.6, 2.94, 2.8], 0.05, brass);

  // A chart library, charts in tubes and an open sea chest.
  k.wall(4.96, -2.17, 1.04, 5.24);
  for (let i = 0; i < 4; i++) {
    const y = 0.48 + i * 0.77;
    k.box(4.98, y, -2.17, 1.04, 0.102, 5.18, oak);
    k.box(4.41, y, -2.17, 0.08, 0.07, 5.22, brass);
    for (let j = 0; j < 18; j++) {
      const v = -4.5 + 0.266 * j;
      const h = 0.49 + 0.12 * sin(j * 1.7 + i * 2.3);
      k.box(
        4.95,
        y + 0.06 + h * 0.5,
        v,
        0.65,
        h,
        0.228,
        [wine, walnut, ink, 0x465e3d, oxidized][(i * 7 + j * 3) % 5],
      );
      k.box(4.62, y + 0.17, v, 0.026, 0.046, 0.216, gold);
    }
  }
  k.wall(-3.35, 4.35, 2.92, 1.04);
  k.box(-3.35, 0.48, 4.35, 2.92, 0.95, 1.05, oak);
  k.box(-3.35, 0.98, 4.35, 2.67, 0.07, 0.84, ebony);
  k.box(-3.35, 1.44, 4.87, 2.92, 1.08, 0.12, walnut);
  for (const s of sides) {
    k.box(-3.35 + s * 1.09, 0.48, 4.35, 0.13, 0.99, 1.1, brass);
    k.box(-3.35 + s * 1.09, 1.44, 4.87, 0.13, 1.1, 0.17, brass);
  }
  for (let j = 0; j < 9; j++)
    k.rod(
      [-4.44 + j * 0.26, 1.03, 4],
      [-4.44 + j * 0.26, 1.09, 4.67],
      0.114,
      j % 3 ? cream : gold,
      0.114,
      8,
    );
  for (const v of [-3.75, 2.72]) {
    k.cyl(0, 3.73, v, 0.037, 0.037, 0.52, brass, 6);
    lantern(k, 0, 3.07, v, 0.33);
  }

  k.find(
    "chart",
    -1.28,
    -0.73,
    "Four currents",
    "Walk through the dining room, climb the aft ladder and inspect the chart table.",
    "Four routes leave four different seas. Where their lines cross, someone drew a tiny fish in red ink.",
  );
}

function bridgeDeck(k) {
  k.floor(0, 0, 23.83, 16.94);
  for (const s of sides) {
    k.wall(s * 5.68, -0.44, 0.29, 11.3);
    k.wall(s * 9.75, -3.54, 0.47, 0.47);
    k.wall(s * 4.12, -6.48, 1.7, 1.7);
    k.wall(s * 8.81, 4.18, 6.16, 6.16);
    for (const t of sides) k.wall(s * 3.61, -0.44 + t * 5.62, 4.26, 0.38);
  }
  for (let i = -18; i <= 18; i++)
    k.box(
      0,
      -0.008,
      i * 0.46,
      24,
      0.025,
      0.45,
      [pine, 0xc4834e, 0xbe804e][(i + 18) % 3],
    );
  k.box(0, 0.013, -0.33, 2.5, 0.023, 11.9, wine);
  for (const s of sides)
    k.box(s * 1.13, 0.031, -0.33, 0.05, 0.012, 11.88, gold);
  cartography(k);
  promenade(k);

  // Wheel and binnacle at the open helm.
  k.wall(0, 7.88, 2.68, 0.57);
  k.box(0, 0.74, 8.14, 0.4, 1.51, 0.32, walnut);
  k.ring(0, 1.41, 7.9, 0.94, 0.084, oak);
  k.ring(0, 1.41, 7.86, 0.82, 0.033, brass);
  k.rod([0, 1.41, 7.71], [0, 1.41, 8.18], 0.23, gold, 0.185, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      u = 1.25 * sin(a),
      v = 1.41 + 1.25 * cos(a);
    k.rod([0, 1.41, 7.9], [u, v, 7.9], 0.047, pine, 0.072, 7);
    k.ball(u, v, 7.9, 0.08, 0.08, 0.08, brass);
  }
  k.wall(2.43, 7.84, 0.87, 0.87);
  k.cyl(2.43, 0.63, 7.84, 0.18, 0.36, 1.26, oak, 10);
  k.cyl(2.43, 1.26, 7.84, 0.39, 0.36, 0.19, brass, 12);
  k.cyl(2.43, 1.36, 7.84, 0.29, 0.29, 0.046, ink, 12);
  k.box(2.43, 1.394, 7.84, 0.054, 0.019, 0.52, scarlet, -0.37);
  k.sign("↓  DINING ROOM", 3.48, 1.38, -8.55, 2.94, 0.52, cream, enamel);
  k.link(
    3.36,
    -7.89,
    "Descend to the dining room",
    "ground",
    0,
    -7.15,
    0,
    2.09,
  );
}

function aftLadder(k) {
  for (const x of [-1.28, 1.28])
    k.cyl(x, 4.33, -8.48, 0.032, 0.032, 0.59, brass, 6);
  k.box(0, 3.92, -8.49, 3.54, 0.59, 0.085, brass);
  k.sign("CHART ROOM   ↗", 0, 3.92, -8.438, 3.4, 0.48, cream, enamel);
  for (const x of [3.25, 4.65]) {
    k.cyl(x, 3.87, -9.25, 0.083, 0.083, 7.72, brass, 8);
    k.rod([x, 7.65, -9.25], [x, 7.65, -8.61], 0.08, brass);
    k.cyl(x, 7.12, -8.61, 0.08, 0.08, 1.06, brass, 8);
  }
  for (let i = 1; i <= 16; i++)
    k.box(3.95, i * 0.411, -9.25, 1.41, 0.093, 0.215, oak);
  k.wall(3.95, -9.25, 1.5, 0.33);
  k.sign("CHART ROOM", 3.95, 5.2, -9.39, 2.89, 0.49, linen, enamel, PI);
  k.link(2.37, -10, "Climb to the chart room", "bridge", 0, -7.39, 0, 2.54);
  k.layer("bridge", "Captain’s bridge", 6.65, 3.45, bridgeDeck);
}

// The fish market returns to the shore via a second bridge. Walking surfaces
// overlap a metre into the adjoining platform to keep the edge solver smooth.
function crossing(k, x1, x2, z) {
  const mid = (x1 + x2) / 2,
    w = x2 - x1;
  k.floor(mid, z, w + 2.55, 3.15);
  k.reef(mid, z, w, 3.28);
  k.box(mid, -0.33, z, w, 0.34, 3.18, walnut);
  const n = Math.ceil(w / 0.54),
    step = w / n;
  for (let i = 0; i < n; i++)
    k.box(
      x1 + step * (i + 0.5),
      -0.088,
      z,
      step - 0.013,
      0.18,
      3.22,
      [pine, 0xcf8a56, 0xbd774b, 0xc88656][i % 4],
    );
  for (const s of sides) {
    const u = z + s * 1.52,
      posts = Math.ceil(w / 3.1);
    k.box(mid, -0.24, u, w, 0.17, 0.24, brass);
    k.box(mid, 0.88, u, w, 0.113, 0.089, enamel);
    for (let j = 0; j < posts; j++) {
      const x = x1 + ((j + 0.5) * w) / posts;
      k.cyl(x, -0.78, u, 0.11, 0.17, 3.81, walnut, 8);
      k.cyl(x, 1.1, u, 0.17, 0.17, 0.13, brass, 8);
      if (j % 3 === 1) {
        k.cyl(x, 1.54, u, 0.063, 0.083, 0.86, enamel, 7);
        lantern(k, x, 2.18, u, 0.23);
      }
    }
  }
}

function marketGoods(k, x, z, kind) {
  // Each booth has different stock. Timber trays and the ice well sit
  // below the hinged worktop, visible between the awning and the sill.
  if (kind === 0) {
    k.box(x, 1.1, z, 4.18, 0.17, 0.97, 0xb7e2ea);
    for (let i = 0; i < 7; i++) {
      const u = x - 1.7 + i * 0.57;
      k.ball(u, 1.26, z, 0.158, 0.14, 0.395, i % 3 ? 0x547b92 : 0xad6646);
      k.ball(u, 1.223, z + 0.07, 0.155, 0.083, 0.347, steel);
      for (const s of sides)
        k.rod(
          [u, 1.26, z - 0.31],
          [u + s * 0.12, 1.33, z - 0.53],
          0.032,
          ink,
          0.074,
          4,
        );
      k.box(u, 1.334, z + 0.244, 0.188, 0.036, 0.034, ink);
    }
    for (let i = 0; i < 4; i++) {
      const u = x + 1.6 - i * 0.33;
      k.rod([u, 2.9, z - 1.5], [u, 2.54, z - 1.5], 0.019, cream);
      k.ball(u, 2.13, z - 1.5, 0.14, 0.43, 0.1, 0xb97347);
      for (const s of sides)
        k.rod(
          [u, 1.8, z - 1.5],
          [u + s * 0.122, 1.58, z - 1.5],
          0.026,
          oak,
          0.079,
          3,
        );
    }
  } else if (kind === 1) {
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 0.83;
      k.box(u, 1.12, z, 0.78, 0.21, 0.87, oak);
      for (let j = 0; j < 5; j++) {
        const a = (j * PI) / 2;
        k.cyl(
          u + 0.223 * sin(a) * (j !== 4),
          j === 4 ? 1.53 : 1.287,
          z + 0.227 * cos(a) * (j !== 4),
          0.206,
          0.17,
          0.294,
          i % 2 ? 0xf48727 : i === 0 ? 0x87b84b : 0xffbd1f,
          8,
        );
      }
      k.box(u + 0.051, 1.707, z, 0.24, 0.045, 0.11, 0x38673d, 0, 0, 0.4);
    }
  } else if (kind === 2) {
    for (let i = 0; i < 6; i++) {
      const u = x - 1.92 + i * 0.774;
      k.cyl(u, 1.23, z, 0.362, 0.243, 0.38, cream, 9);
      k.cyl(u, 1.38, z, 0.37, 0.37, 0.069, brass, 9);
      k.cyl(
        u,
        1.56,
        z,
        0.034,
        0.337,
        0.36,
        [0xc9441a, 0xf9aa24, 0x28100c, 0x764033, 0xb73208, 0x7b8644][i],
        9,
      );
    }
    for (let i = -2; i <= 2; i++) {
      const u = x + 0.78 * i;
      k.rod([u, 3.16, z - 1.56], [u, 2.06, z - 1.56], 0.022, oak);
      for (let j = 0; j < 4; j++)
        k.rod(
          [u, 2.27 + j * 0.15, z - 1.56],
          [u + 0.21 * (j % 2 ? 1 : -1), 1.93 + j * 0.15, z - 1.47],
          0.081,
          scarlet,
          0.018,
          5,
        );
    }
  } else {
    for (let j = -2; j <= 0; j++) {
      const u = x + j * 0.87;
      k.cyl(u, 1.21, z, 0.244, 0.17, 0.34, linen, 10);
      k.cyl(u, 1.38, z, 0.212, 0.21, 0.02, 0x6c8732, 10);
      k.cyl(u, 1.284, z, 0.24, 0.234, 0.047, jade, 10);
    }
    // A stack of wrapped tea bricks weighs down the shipping ledger.
    k.box(x + 1.31, 1.231, z + 0.136, 0.67, 0.35, 0.53, jade);
    k.box(x + 1.31, 1.231, z + 0.136, 0.065, 0.357, 0.54, brass);
    k.box(x + 1.31, 1.44, z + 0.136, 0.68, 0.047, 0.55, pine);
    k.box(x + 1.31, 1.481, z + 0.136, 0.64, 0.035, 0.51, linen);
    k.cyl(x + 1.47, 1.516, z + 0.256, 0.089, 0.089, 0.044, scarlet, 8);
  }
}

function stall(k, x, z, kind) {
  const color = [0x1f526d, scarlet, 0xa94a22, jade][kind];
  k.wall(x, z, 5.15, 3.66);
  k.box(x, 1.51, z - 1.44, 4.82, 3, 0.14, enamel);
  k.box(x, 1.96, z - 1.32, 4.58, 1.81, 0.136, walnut);
  for (const s of sides) {
    for (const t of sides) {
      k.box(x + s * 2.44, 1.71, z + t * 1.46, 0.17, 3.42, 0.17, walnut);
      k.box(x + s * 2.44, 1.02, z + t * 1.46, 0.24, 0.218, 0.24, brass);
    }
    k.box(x + s * 2.4, 0.54, z, 0.21, 1.04, 2.89, color);
    k.box(x + s * 2.5, 2.94, z + 0.93, 0.083, 0.148, 1.81, oak);
    lantern(k, x + s * 2.48, 2.41, z + 1.77, 0.245);
  }
  k.box(x, 0.49, z + 1.15, 4.92, 0.97, 1.21, oak);
  k.box(x, 0.51, z + 1.772, 4.71, 0.73, 0.031, color);
  k.box(x, 1, z + 1.15, 5.24, 0.114, 1.24, pine);
  for (let i = -4; i <= 4; i++) {
    const u = x + i * 0.652,
      c = i % 2 ? cream : color;
    for (const s of sides)
      k.box(u, 3.61, z + s * 1.18, 0.658, 0.145, 2.53, c, 0, 0.32 * s);
    k.box(u, 3.026, z + 2.36, 0.65, 0.41, 0.099, c);
    k.box(u, 2.814, z + 2.374, 0.64, 0.058, 0.124, brass);
  }
  k.box(x, 4.053, z, 6.02, 0.214, 0.184, brass);
  k.box(x, 3.19, z + 2.455, 4.11, 0.94, 0.108, brass);
  k.sign(
    ["FISH AUCTION", "CITRUS", "SPICES", "TEA HOUSE"][kind],
    x,
    3.19,
    z + 2.523,
    3.94,
    0.781,
    cream,
    ink,
  );
  marketGoods(k, x, z + 1.14, kind);
}

function bunt(k, x, z, w) {
  const left = x - w / 2,
    right = x + w / 2;
  for (const u of [left, right]) {
    k.box(u, 2.99, z, 0.18, 6, 0.18, oak);
    k.cyl(u, 5.81, z, 0.164, 0.164, 0.32, brass, 8);
    k.wall(u, z, 0.28, 0.28);
  }
  const a = (i) => [left + w * i, 5.8 - 1.66 * sin(i * PI), z];
  let prev = a(0);
  for (let i = 1; i <= 24; i++) {
    const u = i / 24,
      next = a(u);
    k.rod(prev, next, 0.031, walnut, 0.031, 5);
    if (i < 24) {
      const [p, h] = next;
      if (i % 3 === 0) {
        k.cyl(p, h - 0.46, z, 0.291, 0.251, 0.79, i % 2 ? scarlet : lamp, 10);
        for (const t of [-0.84, -0.091])
          k.cyl(p, h + t, z, 0.212, 0.212, 0.11, ink, 8);
        k.box(p, h - 1.06, z, 0.115, 0.41, 0.115, brass);
      } else {
        k.cyl(
          p,
          h - 0.34,
          z,
          0.334,
          0,
          0.73,
          [gold, scarlet, linen, jade][i % 4],
          3,
        );
      }
    }
    prev = next;
  }
}

function quay(k) {
  crossing(k, 2.74, 22, 17.7);
  crossing(k, 8, 22, 40);
  // The signpost is off the gangway, aligned to the view from spawn.
  k.cyl(4.21, 1.63, 19.32, 0.081, 0.091, 3.27, oak, 8);
  k.sign("MARKET   →", 4.21, 2.84, 19.43, 3.23, 0.663, linen, enamel);
  k.sign("DINING   ↑", 4.21, 2.09, 19.43, 2.86, 0.588, linen, wine);

  // Tide wall with a toothed edge, brownstone coping and a tiled avenue.
  k.floor(34, 27.5, 23.82, 34.84);
  k.reef(34, 27.5, 24, 35);
  k.box(34, -1.25, 27.5, 24, 2.36, 35, 0x674d44);
  k.box(34, -0.21, 27.5, 24.34, 0.31, 35.36, 0xa27859);
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 18; j++) {
      const z = 10 + ((j + 0.5) * 35) / 18;
      k.box(
        23 + i * 2,
        -0.058,
        z,
        1.986,
        0.12,
        35 / 18 - 0.014,
        [0xe1aa75, 0xd19f70, 0xd59e67, 0xdeac75][
          Math.floor(2.01 + 1.95 * cos(i * j + 2 * j))
        ],
      );
    }
  for (const s of sides) {
    k.box(33 + s * 1.91, 0.012, 27.5, 0.158, 0.015, 35, enamel);
    for (let j = 0; j < 21; j++) {
      k.box(
        33 + s * 2.22,
        0.013,
        10.94 + j * 1.65,
        0.29,
        0.024,
        0.29,
        0xb7612f,
        PI / 4,
      );
    }
  }
  for (let i = 0; i < 4; i++) stall(k, i % 2 ? 40 : 27, i < 2 ? 13 : 31, i);
  for (const v of [20.4, 28, 37.4]) bunt(k, 34, v, 22.4);
  // Slatted benches, a line of mooring bollards and casks at the sea wall.
  for (const x of [27, 40]) {
    k.wall(x, 24.5, 3.5, 1.03);
    for (let i = -2; i <= 2; i++)
      k.box(x, 0.61, 24.5 + i * 0.193, 3.52, 0.136, 0.168, oak);
    for (let i = 0; i < 3; i++)
      k.box(x, 0.85 + i * 0.224, 24, 3.52, 0.161, 0.105, pine);
    for (const s of sides) {
      k.box(x + s * 1.42, 0.314, 24.5, 0.201, 0.63, 0.81, ink);
      k.box(x + s * 1.42, 0.99, 23.97, 0.138, 0.99, 0.138, ink);
    }
  }
  for (let i = 0; i <= 10; i++) {
    const z = 10.9 + i * 3.28;
    for (const x of [22.36, 45.67]) {
      if (x < 23 && (Math.abs(z - 17.7) < 2.3 || Math.abs(z - 40) < 2.3))
        continue;
      k.cyl(x, -0.87, z, 0.145, 0.18, 3.35, walnut, 8);
      k.cyl(x, 0.821, z, 0.245, 0.245, 0.167, brass, 8);
      if (i % 3 === 2) {
        k.cyl(x, 1.74, z, 0.073, 0.073, 1.85, enamel, 7);
        lantern(k, x, 2.943, z, 0.31);
      }
    }
  }
  for (const x of [26, 41]) {
    for (let i = 0; i < 6; i++) {
      const u = x + (i % 3) * 1.12,
        z = 42.72 + Math.floor(i / 3) * 1.12;
      k.cyl(u, 0.64, z, 0.514, 0.514, 1.28, oak, 10);
      k.cyl(u, 1.296, z, 0.484, 0.484, 0.04, pine, 10);
      for (const v of [0.17, 1.12]) k.cyl(u, v, z, 0.523, 0.523, 0.11, ink, 10);
    }
    k.wall(x + 1.12, 43.28, 3.38, 2.34);
  }
  k.find(
    "manifest",
    40,
    33.3,
    "A salt-stained receipt",
    "Find the green awning at the tea house on Market Quay.",
    "The tea merchant used a lighthouse receipt as a bookmark. A wet thumbprint smudges the entry for a second supper, paid for by the crew.",
  );
}

// Lighthouse walk. The brick path down the centre of the market continues
// onto a trussed footbridge, with a chain of independent wave breakers below.
const beaconX = 33,
  beaconZ = -15;
function walkToLight(k) {
  const x = beaconX;
  k.floor(x, 2, 5.93, 19.2);
  k.reef(x, 2, 6.14, 16.25);
  k.box(x, -0.29, 2, 5.99, 0.44, 16.14, enamel);
  for (let i = 0; i < 32; i++)
    k.box(x, -0.064, -5.75 + i * 0.5, 6, 0.133, 0.479, i % 3 ? pine : 0xc1814c);
  for (const s of sides) {
    const u = x + s * 2.95;
    k.box(u, 1.07, 2, 0.104, 0.108, 16, oak);
    k.box(u, 0.44, 2, 0.074, 0.063, 16, brass);
    for (let j = 0; j <= 4; j++) {
      const z = -6 + j * 4;
      k.cyl(u, -0.62, z, 0.137, 0.171, 3.69, enamel, 8);
      k.cyl(u, 1.24, z, 0.19, 0.19, 0.089, brass, 8);
      if (j < 4) k.rod([u, -1.22, z], [u, -0.32, z + 4], 0.142, oak);
      if (j % 2) {
        k.cyl(u, 1.98, z, 0.059, 0.092, 1.45, enamel, 8);
        lantern(k, u, 3.03, z, 0.339);
      }
    }
  }
  k.sign("THE BEACON", x, 4.49, 10.21, 5.34, 0.88, cream, enamel);
  k.box(x, 4.5, 10, 6.76, 1.06, 0.34, brass);
  for (const s of sides) {
    k.box(x + 2.93 * s, 2.56, 10, 0.25, 5.1, 0.24, enamel);
    k.rod([x + 2.93 * s, 2.84, 10], [x + 1.6 * s, 4.02, 10], 0.108, oak);
    k.cyl(x + 2.93 * s, 5.26, 10, 0.01, 0.22, 0.51, brass, 8);
  }
}

function beacon(k) {
  const x = beaconX,
    z = beaconZ;
  k.disc(x, z, 9.24);
  k.reef(x, z, 17.42, 17.42);
  k.cyl(x, -1.52, z, 9.53, 11.5, 2.9, 0x485161, 20);
  k.cyl(x, -0.211, z, 9.63, 9.63, 0.14, brass, 24);
  k.cyl(x, -0.073, z, 9.51, 9.57, 0.142, 0xbba47f, 32);
  k.cyl(x, 0.47, z, 4.62, 4.85, 0.94, ink, 24);
  k.wall(x, z, 8.49, 8.49);
  for (let i = 0; i < 5; i++) {
    const bot = 4.47 - 0.273 * i;
    k.cyl(
      x,
      0.937 + 3.61 * (i + 0.5),
      z,
      bot - 0.273,
      bot,
      3.618,
      i % 2 ? scarlet : cream,
      24,
    );
    k.cyl(
      x,
      0.945 + 3.61 * i,
      z,
      bot + 0.064,
      bot + 0.064,
      0.162,
      i % 2 ? wine : enamel,
      24,
    );
    for (let j = 0; j < 4; j++) {
      const a = (j * PI) / 2 + ((i % 2) * PI) / 4;
      if (j === 0 && i === 0) continue;
      const u = x + (bot - 0.083) * sin(a),
        v = z + (bot - 0.083) * cos(a);
      k.box(u, 2.65 + i * 3.61, v, 0.81, 1.51, 0.13, enamel, a);
      k.box(u, 2.65 + i * 3.61, v, 0.6, 1.26, 0.167, lamp, a);
      k.box(u, 2.65 + i * 3.61, v, 0.626, 0.072, 0.205, brass, a);
    }
  }
  // Arched, brass-studded keeper's door.
  k.box(x, 1.69, z + 4.54, 2.51, 3.45, 0.63, walnut);
  k.box(x, 1.64, z + 4.91, 2.06, 3.28, 0.18, enamel);
  for (const s of sides) {
    k.cyl(x + 1.19 * s, 1.78, z + 4.96, 0.109, 0.121, 3.56, brass, 8);
    lantern(k, x + s * 1.83, 2.72, z + 4.4, 0.31);
    for (let i = 0; i < 3; i++)
      k.box(
        x + s * (0.235 + 0.3 * i),
        1.51,
        z + 5.013,
        0.057,
        2.93,
        0.067,
        jade,
      );
  }
  k.rod([x, 3.364, z + 4.51], [x, 3.364, z + 4.957], 1.256, brass, 1.256, 20);
  k.rod([x, 3.364, z + 4.97], [x, 3.364, z + 5], 1.066, enamel, 1.066, 20);
  k.ring(x, 2.34, z + 5.08, 0.411, 0.062, brass);
  k.ball(x + 0.64, 1.26, z + 5.16, 0.107, 0.107, 0.105, gold);
  k.sign("LANTERN", x, 3.6, z + 5.094, 1.85, 0.388, linen, null);
  k.link(33, -9.5, "Climb the lighthouse", "lantern", 33, -10.25, 0, 2.65);

  k.cyl(x, 18.91, z, 4.61, 3.27, 0.76, enamel, 24);
  k.cyl(x, 19.46, z, 6.26, 4.81, 0.49, brass, 32);
  k.cyl(x, 19.79, z, 6.44, 6.44, 0.221, enamel, 32);
  k.cyl(x, 19.95, z, 6.44, 6.44, 0.104, pine, 32);
  k.cyl(x, 20.65, z, 2.61, 2.61, 1.3, enamel, 20);
  k.cyl(x, 21.27, z, 2.75, 2.75, 0.21, brass, 20);
  k.cyl(x, 23.2, z, 1.037, 1.037, 3.78, lamp, 16);
  for (let j = 0; j < 8; j++)
    k.cyl(
      x,
      21.62 + j * 0.48,
      z,
      1.37,
      1.37,
      0.31,
      j % 2 ? 0xffeb9a : cream,
      16,
    );
  for (let i = 0; i < 32; i++) {
    const point = (j, y, r) => [
      x + r * sin((j * PI) / 16),
      y,
      z + r * cos((j * PI) / 16),
    ];
    const [u, , v] = point(i, 0, 6.16);
    k.cyl(u, 20.585, v, 0.056, 0.071, 1.17, enamel, 6);
    for (const h of [20.51, 21.16])
      k.rod(
        point(i, h, 6.16),
        point(i + 1, h, 6.16),
        0.058,
        h > 21 ? brass : walnut,
        0.058,
        6,
      );
    if (i % 4 === 0) {
      k.rod(point(i, 21.35, 2.45), point(i, 25.04, 2.45), 0.085, ink, 0.085, 6);
      k.rod(
        point(i, 19.5, 5.77),
        point(i, 17.12, 3.11),
        0.168,
        walnut,
        0.168,
        8,
      );
    }
  }
  k.cyl(x, 25.07, z, 3.18, 3.18, 0.31, brass, 20);
  k.cyl(x, 25.48, z, 2.76, 3.38, 0.64, wine, 20);
  k.cyl(x, 26.98, z, 0.498, 2.899, 2.37, scarlet, 20);
  k.cyl(x, 28.66, z, 0.056, 0.331, 1.13, brass, 8);
  k.cyl(x, 30.46, z, 0.071, 0.082, 4.15, ink, 7);
  k.ball(x, 32.62, z, 0.18, 0.18, 0.18, brass);
  k.box(x + 1.54, 31.24, z, 3.07, 1.32, 0.085, scarlet);
  k.box(x + 1.54, 31.24, z, 1.17, 1.32, 0.14, cream);

  // The faint cone rotates independently of the cached masonry shadows.
  const T = k.T;
  const rotor = new T.Group();
  rotor.position.set(x, 23.31, z);
  const beam = new T.Mesh(
    new T.CylinderGeometry(7.1, 0.87, 55, 18, 1, true),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.BackSide,
      vertexShader: `varying float depth;
        void main(){depth=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying float depth;
        void main(){float c=1.0-depth;gl_FragColor=vec4(1.,.76,.38,c*c*.25);}`,
    }),
  );
  beam.rotation.z = -PI / 2;
  beam.position.x = 28.8;
  const lens = new T.Mesh(
    new T.SphereGeometry(1, 12, 8),
    new T.MeshBasicMaterial({ color: 0xfff5b3 }),
  );
  lens.scale.set(0.44, 1.21, 1.21);
  lens.position.x = 1.34;
  rotor.add(beam, lens);
  k.group.add(rotor);
  k.animate((time) => {
    rotor.rotation.y = -time * 0.42;
  });
  k.layer("lantern", "Lantern gallery", 20, Infinity, lanternWalk);
}

function lanternWalk(k) {
  const x = beaconX,
    z = beaconZ;
  k.disc(x, z, 6.08);
  // Tangential blockers leave the curved walkway open all around.
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    k.wall(x + 2.43 * sin(a), z + 2.43 * cos(a), 1.47, 0.39, a);
    k.box(
      x + 3.65 * sin(a),
      0.016,
      z + 3.65 * cos(a),
      0.093,
      0.024,
      1.24,
      brass,
      a,
    );
    k.box(
      x + 4.45 * sin(a),
      0.016,
      z + 4.45 * cos(a),
      0.219,
      0.024,
      0.219,
      cream,
      a + 0.7854,
    );
  }
  k.box(33, 0.66, -12.37, 1.97, 1.27, 0.127, walnut);
  k.sign("↓  MARKET QUAY", 33, 0.79, -12.292, 1.81, 0.318, cream, null);
  k.link(33, -11.76, "Descend to Market Quay", "ground", 33, -7.61, 0, 2.08);
  // Tripod-mounted brass glass faces the dining ship across the water.
  const u = 28.46,
    v = -13.13;
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * PI) / 3;
    k.rod(
      [u + 0.51 * sin(a), 0.04, v + 0.51 * cos(a)],
      [u, 1.38, v],
      0.044,
      walnut,
      0.078,
      7,
    );
  }
  k.wall(u, v, 0.84, 0.84);
  k.cyl(u, 1.46, v, 0.13, 0.174, 0.26, brass, 9);
  const at = (d) => [u - 0.847 * d, 1.64 - 0.136 * d, v + 0.497 * d];
  k.rod(at(-0.71), at(0.32), 0.094, brass, 0.192, 12);
  k.rod(at(0.32), at(1.06), 0.211, oak, 0.255, 12);
  k.rod(at(1.06), at(1.24), 0.294, gold, 0.294, 12);
  k.rod(at(1.25), at(1.27), 0.233, 0x65d7cf, 0.233, 12);
  k.rod(at(-0.83), at(-0.64), 0.109, ink, 0.109, 12);
  // A second supper, paid for on the old receipt from the tea house.
  k.box(27.08, 1.21, -15, 0.96, 0.145, 1.57, oak);
  k.cyl(27.08, 1.34, -15, 0.317, 0.317, 0.062, linen, 16);
  k.cyl(27.08, 1.51, -15, 0.291, 0.161, 0.28, enamel, 16);
  k.cyl(27.08, 1.641, -15, 0.295, 0.295, 0.039, brass, 16);
  k.cyl(27.08, 1.663, -15, 0.271, 0.271, 0.018, 0xd96227, 16);
  for (let i = 0; i < 6; i++)
    k.box(
      27.08 + 0.14 * sin(i),
      1.675,
      -15 + 0.14 * cos(i),
      0.056,
      0.013,
      0.05,
      i % 2 ? jade : cream,
      i,
    );
  for (const s of sides)
    k.box(27.08 + 0.034 * s, 1.31, -14.49, 0.036, 0.039, 0.512, ebony, 1.31);
  k.find(
    "signal",
    29.38,
    -13.06,
    "A table for one",
    "Cross the market to the lighthouse. Climb to the brass telescope overlooking the ship.",
    "A bowl of soup sits on the rail beside the telescope. The crew has been sending a second supper up here every night since the keeper guided them home in a storm.",
  );
}

export function expand(k) {
  aftLadder(k);
  quay(k);
  walkToLight(k);
  beacon(k);
  // Sailing clearance at the carved bow and the extended restaurant deck.
  k.reef(-7, -3, 57.8, 30.84);
  k.reef(-35.3, -0.78, 11.84, 11.4);
  k.reef(23, 0.1, 8, 4.36);
  music(k);
  canvasSails(k);
}
