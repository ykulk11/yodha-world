// The rig is part of the distant silhouette. The stitched sailcloth is
// cut on a curved grid, with a copper compass worked into the main course.
const { PI, sin, cos } = Math;
const sides = [-1, 1],
  tau = PI * 2;
const cream = 0xffebbc,
  linen = 0xfff2d9,
  pine = 0xd1945c,
  oak = 0x934d2c,
  walnut = 0x53291e,
  ebony = 0x321e1d,
  enamel = 0x184b4c,
  jade = 0x2e8072,
  verdigris = 0x56ad95,
  brass = 0xd79037,
  gold = 0xffce67,
  wine = 0x882038,
  scarlet = 0xc83d35,
  lamp = 0xffe69f;

const rigging = [
  [0, -1.42, 36.2, 9.74, 11.4],
  [-23.4, -8.38, 29.9, 7.72, 8.97],
  [16.05, -5.25, 26.3, 5.51, 8.5],
];
export function rig(k, mast, rope) {
  for (const [x, z, y, r, h] of rigging) {
    mast(k, x, z, y, r);
    const bottom = y - 4.4 - h;
    k.rod([x - r - 0.64, bottom, z], [x + r + 0.64, bottom, z], 0.14, oak);
    for (const s of sides) {
      k.rod([x + s * r, y - 4.35, z], [x + s * (r + 0.36), bottom, z], 0.053, walnut);
      k.ball(x + s * (r + 0.64), bottom, z, 0.22, 0.22, 0.22, gold);
      rope(
        k,
        [x + s * (r + 0.36), bottom, z],
        [x + 0.73 * s, bottom - 2.12, z],
        0.48,
        0.052,
        6,
        walnut,
      );
    }
  }
}

// Both decks frame one tall, open atrium. The gallery has a balustrade
// around the void and crosses directly to the old bridge at its east end.
const cx = -21.5;
const dome = [
  [9.8, 10.12, 10.66, enamel],
  [9.52, 9.84, 10.91, brass],
  [8.95, 9.52, 11.23, verdigris],
  [8.43, 8.95, 12.04, jade],
  [7.35, 8.43, 13.54, verdigris],
  [5.6, 7.35, 14.92, jade],
  [3.37, 5.6, 15.95, verdigris],
  [1.69, 3.37, 16.38, jade],
];
function cupola(k) {
  let y = 10.35;
  for (const [top, bottom, next, tint] of dome) {
    k.cyl(cx, (y + next) / 2, 0, top, bottom, next - y + 0.02, tint, 32, PI / 32);
    y = next;
  }
  for (let j = 0; j < 16; j++) {
    const a = (tau * j) / 16;
    const at = (r, h) => [cx + r * sin(a), h, r * cos(a)];
    const [x, , z] = at(8.48, 0);
    k.cyl(x, 8.6, z, 0.128, 0.19, 3.76, enamel, 8);
    k.cyl(x, 9.91, z, 0.369, 0.151, 0.89, brass, 8);
    k.cyl(x, 7.15, z, 0.197, 0.32, 1.01, brass, 8);
    let last = at(9.99, 10.64);
    for (const [r, , h] of dome.slice(2)) {
      const end = at(r + 0.06, h + 0.04);
      k.rod(last, end, 0.083, gold);
      last = end;
    }
  }
  for (const [h, r, tint] of [
    [10.3, 9.6, oak],
    [10.42, 10.14, brass],
    [16.48, 1.72, brass],
    [17.39, 1.52, cream],
    [18.37, 1.8, brass],
  ]) {
    k.cyl(cx, h, 0, r, r, h === 17.39 ? 1.73 : 0.17, tint, 24);
  }
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    k.box(cx + 1.51 * sin(a), 17.41, 1.51 * cos(a), 0.73, 1.35, 0.09, enamel, a);
    k.box(cx + 1.56 * sin(a), 17.42, 1.56 * cos(a), 0.59, 1.22, 0.07, lamp, a);
  }
  k.cyl(cx, 19.31, 0, 0.16, 1.86, 1.86, jade, 16);
  k.ball(cx, 20.25, 0, 0.32, 0.58, 0.32, gold);
  k.cyl(cx, 21.02, 0, 0.066, 0.16, 1.43, brass, 8);
  k.ring(cx, 21.68, 0, 0.58, 0.096, gold);
  k.box(cx, 21.68, 0, 0.084, 1.86, 0.07, gold, 0, 0, -0.73);
  k.box(cx, 21.68, 0, 1.86, 0.084, 0.07, brass, 0, 0, -0.73);
}

function portico(k) {
  // Three round-headed bays, one of them open into the centre aisle.
  for (let i = -1; i <= 1; i++) {
    const x = cx + i * 6;
    if (i !== 0) {
      k.wall(x, 8.39, 6.12, 0.5);
      k.box(x, 0.53, 8.39, 6.03, 1.06, 0.38, enamel);
      k.box(x, 1.11, 8.39, 6.03, 0.12, 0.51, brass);
      for (const side of sides) {
        k.box(x + side * 1.1, 2.79, 8.39, 0.106, 3.38, 0.157, brass);
        k.box(x + side * 1.1, 0.52, 8.6, 1.61, 0.69, 0.056, jade);
      }
      k.box(x, 3.41, 8.39, 5.51, 0.102, 0.14, brass);
    }
    for (let j = 0; j < 14; j++) {
      const arc = (n) => [x + 2.91 * cos((n * PI) / 14), 3.12 + 2.51 * sin((n * PI) / 14), 8.39];
      k.rod(arc(j), arc(j + 1), 0.19, enamel);
      const a = arc(j + 0.5),
        h = 6.02 - a[1];
      k.box(a[0], a[1] + h / 2, 8.39, Math.abs(arc(j)[0] - arc(j + 1)[0]) + 0.02, h, 0.26, cream);
      k.rod(
        arc(j).map((n, q) => n + [0, 0.051, 0.2][q]),
        arc(j + 1).map((n, q) => n + [0, 0.051, 0.2][q]),
        0.06,
        gold,
      );
    }
    if (i === 0) continue;
    // Striped scalloped awnings.
    for (let t = -3; t <= 3; t++) {
      const w = x + t * 0.741,
        colour = t % 2 ? scarlet : linen;
      k.box(w, 4.88, 9.03, 0.74, 0.123, 1.64, colour, 0, 0.43);
      k.box(w, 4.38, 9.751, 0.74, 0.36, 0.087, colour);
      k.rod([w, 4.207, 9.694], [w, 4.207, 9.803], 0.368, colour, 0.368, 14);
    }
  }
  for (const s of sides) {
    for (const x of [cx + 3 * s, cx + 9 * s]) {
      k.wall(x, 8.39, 0.54, 0.61);
      k.cyl(x, 3.04, 8.39, 0.22, 0.31, 6.08, enamel, 12);
      for (const y of [0.25, 1.07, 3.08, 4.63, 5.85])
        k.cyl(x, y, 8.39, 0.32, 0.33, 0.144, brass, 12);
    }
  }
  k.box(cx, 5.25, 8.95, 5.76, 0.95, 0.21, brass);
  k.sign("GRAND SALON", cx, 5.25, 9.06, 5.63, 0.826, linen, wine);
  // Fixed west and north walls leave the east passage wide open.
  k.wall(cx - 9, 0, 0.4, 17.03);
  k.box(cx - 9, 0.59, 0, 0.33, 1.18, 17.05, enamel);
  k.box(cx - 9, 1.2, 0, 0.47, 0.13, 17.05, brass);
  k.box(cx - 9, 5.06, 0, 0.36, 1.94, 17, cream);
  k.wall(cx, -8.45, 18.17, 0.45);
  k.box(cx, 3, -8.45, 18.17, 6, 0.43, walnut);
  k.box(cx, 2.71, -8.204, 17.88, 5.32, 0.109, enamel);
  for (let i = -3; i <= 3; i++) {
    k.box(cx - 9.01, 2.94, i * 2.8, 0.39, 5.92, 0.21, walnut);
    k.box(cx + i * 2.84, 2.87, -8.12, 0.123, 5.74, 0.13, brass);
  }
}

function organ(k) {
  const z = -7.55;
  k.wall(cx, z, 6.12, 1.55);
  k.box(cx, 0.92, z, 6.21, 1.84, 1.17, walnut);
  k.box(cx, 0.94, z + 0.58, 6.06, 1.62, 0.094, wine);
  for (const y of [0.19, 1.72, 1.87]) k.box(cx, y, z, 6.34, 0.091, 1.44, gold);
  for (let i = -12; i <= 12; i++) {
    const h = 1.45 + 0.71 * Math.cos((i * PI) / 6) + 0.91 * Math.abs(i / 12);
    const x = cx + i * 0.227;
    k.cyl(x, 1.94 + h / 2, z, 0.099, 0.084, h, i % 2 ? brass : gold, 8);
    k.cyl(x, 1.87 + h, z, 0.115, 0.115, 0.093, linen, 8);
    k.box(x, 2.13, z + 0.083, 0.098, 0.077, 0.036, ebony);
    k.box(x, 1.157, z + 0.792, 0.211, 0.084, 0.331, linen);
    if (![2, 6].includes((i + 14) % 7)) k.box(x + 0.11, 1.21, z + 0.72, 0.127, 0.065, 0.21, ebony);
  }
  k.box(cx, 1.044, z + 0.748, 5.87, 0.28, 0.484, oak);
  // Open folio on a sloped music stand.
  k.box(cx, 1.49, z + 0.61, 1.74, 0.862, 0.08, ebony, 0, -0.32);
  for (const s of sides) {
    const x = cx + s * 0.391;
    k.box(x, 1.52, z + 0.696, 0.769, 0.81, 0.052, cream, 0, -0.32);
    for (let j = 0; j < 6; j++)
      k.box(x, 1.372 + j * 0.071, z + 0.778 - j * 0.023, 0.614, 0.011, 0.014, ebony);
  }
  for (const s of sides) {
    k.box(cx + s * 3.54, 2.75, z - 0.231, 0.5, 5.5, 0.34, oak);
    k.box(cx + s * 3.54, 2.77, z - 0.041, 0.213, 5.54, 0.13, brass);
    k.box(cx + s * 5.92, 3.23, z - 0.41, 3.14, 4.6, 0.12, wine);
    k.box(cx + s * 5.92, 1.103, z - 0.342, 3.18, 0.18, 0.105, brass);
    // Brass quavers on velvet banners.
    const note = cx + s * 5.92;
    k.box(note, 4.36, z - 0.21, 1.37, 0.253, 0.102, gold, 0, 0, 0.19);
    k.box(note, 3.95, z - 0.21, 1.37, 0.141, 0.102, gold, 0, 0, 0.19);
    for (const t of sides) {
      k.box(note + t * 0.63, 3.461 + t * 0.121, z - 0.21, 0.114, 1.91, 0.102, gold);
      k.ball(note + t * 0.63 - 0.25, 2.54 + t * 0.121, z - 0.21, 0.347, 0.218, 0.117, linen);
    }
  }
}

function salonLights(k) {
  k.cyl(cx, 8.13, 0, 0.043, 0.075, 4.56, brass, 8);
  const radial = (a, r, h) => [cx + r * sin(a), h, r * cos(a)];
  for (const [height, r, count] of [
    [5.03, 2.42, 16],
    [4.39, 1.26, 8],
  ]) {
    k.ring(cx, height, 0, r, 0.094, brass, 0, PI / 2);
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count;
      const [x, , z] = radial(a, r, height);
      if (i % 2 === 0) k.rod([cx, 6.37, 0], [x, height, z], 0.029, gold, 0.029, 5);
      k.cyl(x, height + 0.16, z, 0.071, 0.134, 0.29, gold, 7);
      k.ball(x, height + 0.372, z, 0.112, 0.198, 0.112, lamp);
      k.cyl(x, height - 0.25, z, 0.097, 0.002, 0.43, cream, 5);
    }
  }
  k.ball(cx, 5.78, 0, 0.412, 0.736, 0.412, brass);
  k.cyl(cx, 4.99, 0, 0.046, 0.046, 2.48, gold, 7);
  k.ball(cx, 3.93, 0, 0.224, 0.38, 0.224, lamp);
  k.box(cx, 0.005, 1.07, 4.3, 0.008, 15.11, wine);
  for (const s of sides) {
    for (const [u, w] of [
      [1.88, 0.037],
      [2.03, 0.072],
    ])
      k.box(cx + s * u, 0.011, 1.07, w, 0.004, 15.11, gold);
  }
  k.cyl(cx, 0.022, 0, 3.46, 3.46, 0.014, brass, 44);
  k.cyl(cx, 0.034, 0, 3.21, 3.21, 0.011, enamel, 44);
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32;
    const [x, , z] = radial(a, 2.58, 0);
    k.box(x, 0.044, z, i % 4 ? 0.089 : 0.23, 0.01, i % 4 ? 0.6 : 1.23, gold, a);
  }
}

function breakfastDeck(k, lantern) {
  const x = 15.85;
  // Timber canopy, high bar and swivel stools above the starboard rail.
  k.box(x, 6.17, 0, 7.3, 0.424, 17.26, enamel);
  k.box(x, 6.44, 0, 7.5, 0.184, 17.48, brass);
  k.box(x, 6.568, 0, 7.44, 0.108, 17.4, jade);
  k.sign("BREAKFAST DECK", x, 5.14, 9.795, 6.456, 0.619, cream, enamel);
  for (const z of [-8.39, -4.2, 0, 4.2, 8.39]) {
    k.wall(19.28, z, 0.396, 0.419);
    k.cyl(19.28, 3, z, 0.153, 0.207, 6.09, walnut, 8);
    k.rod([19.28, 4.55, z], [17.67, 6.03, z], 0.154, brass, 0.154, 6);
    k.rod([18.51, 4.95, z], [18.51, 6.04, z], 0.048, brass);
    lantern(k, 18.51, 4.61, z, 0.317);
  }
  k.wall(17.42, -0.25, 1.06, 10.12);
  k.box(17.42, 0.62, -0.25, 1, 0.98, 10.09, enamel);
  k.box(17.42, 1.154, -0.25, 1.24, 0.11, 10.21, pine);
  k.box(16.87, 0.39, -0.25, 0.066, 0.084, 10.08, brass);
  for (let j = -2; j <= 2; j++) {
    const z = j * 2 - 0.23;
    k.wall(16.19, z, 0.682, 0.682);
    k.cyl(16.19, 0.455, z, 0.079, 0.101, 0.806, brass, 8);
    k.cyl(16.19, 0.131, z, 0.223, 0.299, 0.16, ebony, 10);
    k.cyl(16.19, 0.846, z, 0.337, 0.337, 0.143, wine, 12);
    k.cyl(17.19, 1.248, z, 0.252, 0.185, 0.073, linen, 12);
    k.ball(17.18, 1.312, z, 0.169, 0.089, 0.154, j % 2 ? gold : scarlet);
    k.cyl(17.26, 1.374, z + 0.389, 0.089, 0.109, 0.319, cream, 8);
    k.cyl(17.26, 1.538, z + 0.389, 0.081, 0.081, 0.016, walnut, 8);
  }
  for (const s of sides) {
    for (let j = 0; j < 9; j++) {
      const u = 12.636 + j * 0.761;
      k.box(u, 5.62, s * 8.963, 0.757, 0.132, 1.67, j % 2 ? scarlet : cream, 0, s * 0.426);
      k.box(u, 5.049, s * 9.692, 0.758, 0.454, 0.093, j % 2 ? scarlet : cream);
    }
    for (const y of [7.09, 7.67]) k.box(15.66, y, s * 8.482, 7.55, 0.084, 0.09, brass);
    for (let i = 0; i < 5; i++)
      k.cyl(12.02 + i * 1.849, 7.14, 8.482 * s, 0.066, 0.079, 1.12, oak, 6);
  }
  for (const y of [7.09, 7.67]) k.box(19.43, y, 0, 0.093, 0.084, 17.05, brass);
  for (let i = -3; i <= 3; i++) k.cyl(19.43, 7.14, i * 2.11, 0.073, 0.073, 1.079, oak, 6);
  for (const s of sides) {
    k.box(x, 7.21, s * 5.12, 4.12, 0.14, 0.61, oak);
    k.box(x, 7.62, s * 5.12 + s * 0.35, 4.12, 0.67, 0.148, jade);
    for (const side of sides) k.box(x + side * 1.47, 6.84, s * 5.12, 0.143, 0.53, 0.591, walnut);
  }
}

export function salon(k, diningTable, lantern) {
  cupola(k);
  portico(k);
  organ(k);
  breakfastDeck(k, lantern);
  for (const s of sides) {
    const x = cx + 5.64 * s;
    for (const z of [-4.62, 4.45]) {
      diningTable(k, x, z);
      k.rod([x, 4.81, z], [x, 6.02, z], 0.036, brass);
      lantern(k, x, 4.48, z, 0.312);
    }
    // The open centre reveals the full height of the chandelier.
    for (const [x, z, w, d] of [
      [cx + 6.696 * s, 0, 5.074, 17.72],
      [cx, s * 6.54, 8.326, 4.64],
    ]) {
      k.box(x, 6.199, z, w, 0.472, d, walnut);
      k.box(x, 6.489, z, w, 0.121, d, brass);
      k.box(x, 6.591, z, w, 0.086, d, jade);
      k.box(x, 6.647, z, w, 0.024, d, pine);
    }
    for (const axis of [0, 1]) {
      const point = (a, n, h) => (axis ? [cx + a, h, s * n] : [cx + s * n, h, a]);
      for (const reach of [4.29, 8.55]) {
        if (!axis && s === 1 && reach > 8) continue;
        const count = reach > 8 ? 10 : 6;
        for (let i = 0; i <= count; i++) {
          const a = reach * ((i * 2) / count - 1);
          k.cyl(...point(a, reach, 7.124), 0.067, 0.084, 1.052, enamel, 7);
          if (i === count) continue;
          for (const y of [7.082, 7.651])
            k.rod(point(a, reach, y), point(a + (reach * 2) / count, reach, y), 0.052, brass);
        }
      }
    }
    for (const z of [-8.41, 8.41]) k.box(cx + s * 4.54, 5.927, z, 9.1, 0.102, 0.38, gold);
  }
  salonLights(k);
}

export function promenade(k) {
  // The floor sections overlap the existing bridge by a metre. The
  // central void is impassable, with enough landing space for the camera.
  for (const s of sides) {
    k.floor(cx + s * 6.868, 0, 5.016, 17.272);
    k.floor(cx, s * 6.417, 9.71, 4.61);
    if (s === 1) k.floor(-12.83, -0.68, 4.17, 5.94);
  }
  k.wall(cx, 0, 8.64, 8.64);
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16;
    k.wall(cx + 8.48 * sin(a), 8.48 * cos(a), 0.38, 0.38);
  }
  k.wall(-23.4, -8.38, 0.491, 0.491);
  k.sign("←  SALON", -11.81, 1.726, 3.558, 2.663, 0.544, cream, enamel, PI / 2);
  k.link(-28.68, -5.98, "Return to the salon", "ground", -28.82, -1.61, 0, 2.19);
  k.find(
    "glass",
    -28.1,
    1.5,
    "The keeper’s tune",
    "Climb to the gallery beside the organ. Look across the bow from the brass music stand.",
    "Three bars have been circled on the page. Read as dots and dashes, they spell the same call the lighthouse sends across the bay.",
  );
  // A folding music stand with handwritten notation, facing the musicians.
  k.cyl(-29.31, 0.705, 1.5, 0.032, 0.054, 1.41, brass, 7);
  k.cyl(-29.31, 0.12, 1.5, 0.151, 0.31, 0.178, ebony, 8);
  k.box(-29.31, 1.42, 1.5, 0.091, 0.69, 1.51, walnut, 0, 0, -0.31);
  for (const s of sides) {
    k.box(-29.23, 1.41, 1.5 + s * 0.343, 0.066, 0.592, 0.659, cream, 0, 0, -0.31);
    for (let i = 0; i < 5; i++)
      k.box(-29.253 + 0.029 * i, 1.234 + 0.09 * i, 1.5 + 0.331 * s, 0.015, 0.011, 0.518, ebony);
  }
  k.wall(-29.31, 1.51, 0.251, 1.62);
}

export function music(k) {
  k.find(
    "score",
    cx,
    -5.62,
    "A song for the soup",
    "Turn left inside the dining room and find the brass pipes at the end of the salon.",
    "The organ’s sheet music has a recipe pencilled between the bars. One verse to brown the onions, two more to simmer the stock. Nobody in the galley owns a clock.",
  );
  // A narrow ship's ladder ends at a break in the upper deck.
  for (const s of sides) k.cyl(-29.87, 3.85, -5.98 + 0.691 * s, 0.059, 0.081, 7.75, brass, 7);
  for (let j = 1; j <= 16; j++) k.box(-29.87, j * 0.404, -5.98, 0.372, 0.093, 1.37, oak);
  k.wall(-29.87, -5.98, 0.54, 1.51);
  k.sign("GALLERY  ↑", -29.6, 3.52, -5.98, 2.55, 0.536, cream, wine, PI / 2);
  // Leave the 3.35 m camera boom clear of the cupola columns.
  k.link(-28.63, -5.98, "Climb to the gallery", "bridge", -26.82, -1.94, 0, 2.41);
}

// One draw for three square sails. Their top and bottom seams are tied
// to the yards. The narrow moving pleats travel between those seams.
export function canvasSails(k) {
  const T = k.T;
  const cloth = document.createElement("canvas");
  cloth.width = 1024;
  cloth.height = 512;
  const ctx = cloth.getContext("2d");
  const wash = ctx.createLinearGradient(0, 0, 0, 512);
  for (const [offset, tint] of [
    [0, "#d48647"],
    [0.12, "#ffdf9b"],
    [0.48, "#fff8da"],
    [0.87, "#f3d190"],
    [1, "#c87646"],
  ])
    wash.addColorStop(offset, tint);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 1024, 512);
  for (let x = 0; x < 1024; x += 64) {
    ctx.fillStyle = "#8e4a2855";
    ctx.fillRect(x, 0, 2, 512);
    ctx.fillStyle = "#fffceea8";
    ctx.fillRect(x + 2, 0, 3, 512);
  }
  for (const s of sides) {
    ctx.save();
    if (s < 0) {
      ctx.translate(1024, 512);
      ctx.rotate(PI);
    }
    ctx.fillStyle = "#a22635";
    ctx.fillRect(0, 0, 1024, 25);
    ctx.fillRect(0, 0, 21, 512);
    ctx.fillStyle = "#ba6d24";
    ctx.fillRect(0, 34, 1024, 7);
    ctx.fillRect(32, 32, 6, 480);
    ctx.beginPath();
    ctx.moveTo(38, 41);
    ctx.lineTo(195, 41);
    ctx.bezierCurveTo(104, 53, 62, 97, 38, 179);
    ctx.fillStyle = "#17645f";
    ctx.fill();
    ctx.restore();
  }
  ctx.translate(512, 251);
  for (const [r, w, c] of [
    [150, 6, "#823023"],
    [141, 2, "#823023"],
    [123, 5, "#be812d"],
  ]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, tau);
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? 123 : 193;
    ctx.fillStyle = i % 2 ? "#17645f" : "#a22635";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-33, 59);
    ctx.lineTo(0, r);
    ctx.fill();
    ctx.fillStyle = i % 2 ? "#d5a351" : "#f3bb4b";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(33, 59);
    ctx.lineTo(0, r);
    ctx.fill();
    ctx.rotate(PI / 4);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 33, 0, tau);
  ctx.fillStyle = "#17645f";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, tau);
  ctx.fillStyle = "#ffdf91";
  ctx.fill();
  const map = new T.CanvasTexture(cloth);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const positions = [],
    uv = [],
    indices = [];
  const nx = 30,
    ny = 15;
  for (const [x, z, y, r, h] of rigging) {
    for (let j = 0; j <= ny; j++) {
      const t = j / ny,
        loose = sin(PI * t);
      for (let i = 0; i <= nx; i++) {
        const u = i / nx,
          f = u * 2 - 1;
        const bow = h * 0.21 * loose * (1 - 0.55 * f * f) + 0.13 * sin(u * 14 * PI) * loose;
        const id = positions.length / 3;
        positions.push(
          x + f * (r + 0.36 * t - 0.28 * loose),
          y - 4.4 - h * t + 0.6 * loose * (f * f - 0.48),
          z + bow + 0.122,
        );
        uv.push(u, 1 - t);
        if (i < nx && j < ny)
          indices.push(id, id + nx + 1, id + 1, id + nx + 1, id + nx + 2, id + 1);
      }
    }
  }
  const geo = new T.BufferGeometry();
  const xyz = new T.Float32BufferAttribute(positions, 3);
  geo.setAttribute("position", xyz);
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
  mesh.name = "Three courses";
  k.group.parent.add(mesh);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  k.animate((time) => {
    for (let i = 0; i < xyz.count; i++) {
      const x = positions[i * 3],
        y = positions[i * 3 + 1];
      const fold = sin(PI * uv[i * 2 + 1]);
      xyz.setZ(
        i,
        positions[i * 3 + 2] +
          fold * (0.28 * sin(time * 1.41 - y * 0.69) + 0.12 * sin(time * 2.6 - 0.91 * x)),
      );
    }
    xyz.needsUpdate = true;
  });
}
