// Heavens Arena, a seaside interpretation of the fighting tower.
// Opposite ends of the local +Z axis are the entrance and the judges' table.
import { trainingShell, skyShell } from "./heavens-quarter.js";
const { PI, sin, cos, tan } = Math;
const step = PI / 8;
const ivory = 0xfaf0d8,
  pearl = 0xe1e9e8,
  steel = 0x92a9b9,
  silver = 0xbbcbd1;
const glass = 0x235067,
  ice = 0x89dce6,
  gold = 0xeaaa45,
  light = 0xffecb1;
const night = 0x121a2f,
  ink = 0x202d48,
  slate = 0x384e65,
  wine = 0x652239;
const red = 0xcf3b43,
  blue = 0x157da3;

// Local x is tangent to the facade, local z points away from the ring.
function bay(k, a) {
  const s = sin(a),
    c = cos(a);
  function point(x, y, z) {
    return [x * c + z * s, y, z * c - x * s];
  }
  return {
    point,
    box(x, y, z, w, h, d, color, pitch = 0, roll = 0) {
      k.box(...point(x, y, z), w, h, d, color, a, pitch, roll);
    },
    wall(x, z, w, d) {
      const [px, , pz] = point(x, 0, z);
      k.wall(px, pz, w, d, a);
    },
  };
}

// The slate reveal between the slabs keeps the square ring legible even
// without a shadow pass. All the inlays sit close to the walking plane.
function competitionFloor(k) {
  k.cyl(0, -0.105, 0, 17.48, 17.48, 0.24, night, 32);
  k.cyl(0, 0.021, 0, 10.4, 10.4, 0.016, ink, 64);
  k.cyl(0, 0.033, 0, 10.17, 10.17, 0.016, slate, 64);

  k.box(0, 0.05, 0, 12.42, 0.04, 12.42, gold);
  k.box(0, 0.065, 0, 12.28, 0.04, 12.28, night);
  const stone = [0xdee4de, 0xd3dcdc, 0xe4e8de, 0xd9e0dc, 0xe3e5df];
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const tint = stone[(i * 3 + j * 7 + i * j) % stone.length];
      k.box((i - 3.5) * 1.5, 0.092, (j - 3.5) * 1.5, 1.478, 0.048, 1.478, tint);
    }
  }
  for (const side of [-1, 1]) {
    const team = side < 0 ? red : blue;
    k.box(side * 3, 0.119, 0, 0.11, 0.01, 1.75, team);
    k.box(side * 5.91, 0.119, 0, 0.13, 0.01, 11.9, team);
  }
  for (let i = 0; i < 32; i++) {
    const b = bay(k, (step * i) / 2);
    b.box(
      0,
      0.042,
      10.28,
      i % 4 === 0 ? 1.77 : 0.54,
      0.012,
      0.095,
      i % 4 === 0 ? light : steel,
    );
  }
}

function gallery(k, i) {
  const b = bay(k, step * i);
  // Individual cantilevered seat backs, terraced in a fan around the mat.
  const bank =
    i > 8 ? [0xbd3941, 0xce4b4d, 0x9c2b43] : [0x2983a6, 0x369db7, 0x20597f];
  const aisle = i === 1 || i === 15;
  const front = aisle ? 13.08 : 10.98;
  const face = front * 2 * tan(step / 2);
  b.wall(0, (front + 16.6) / 2, aisle ? 5.1 : 4.64, 16.6 - front);
  b.box(0, 0.54, front, face, 1.08, 0.2, ink);
  b.box(0, 1.1, front, face, 0.08, 0.23, bank[1]);
  for (let row = 0; row < (aisle ? 3 : 5); row++) {
    const r = front + 0.68 + row * 1.05;
    const y = 1 + row * 0.75;
    const width = 2 * (r - 0.52) * tan(step / 2);
    b.box(0, y / 2, r, width, y, 1.06, slate);
    b.box(0, y + 0.12, r, width - 0.2, 0.22, 0.57, night);
    const count = row < 2 ? 5 : 6;
    const pitch = (width - 0.28) / count;
    for (let j = 0; j < count; j++) {
      const x = (j - (count - 1) / 2) * pitch;
      b.box(x, y + 0.29, r - 0.06, pitch - 0.07, 0.13, 0.56, bank[2]);
      b.box(
        x,
        y + 0.54,
        r + 0.22,
        pitch - 0.07,
        0.58,
        0.13,
        bank[row % 2],
        0.14,
      );
    }
  }
}

function arenaDirectory(k) {
  // Raised judges' box against the rear facet, clear of the main aisle.
  k.wall(0, -14.02, 4.95, 5.18);
  k.box(0, 0.52, -14.25, 5, 1.04, 4.78, ink);
  k.box(0, 1.1, -12.07, 5.04, 0.18, 0.86, gold);
  k.box(0, 0.62, -11.84, 4.55, 0.48, 0.08, slate);
  for (const x of [-1.39, 0, 1.39]) {
    k.box(x, 1.53, -13.17, 0.82, 1.12, 0.22, wine);
    k.box(x, 1.46, -12, 0.9, 0.56, 0.11, night, 0, 0.14);
    k.box(x, 1.47, -11.94, 0.73, 0.38, 0.06, slate, 0, 0.14);
    k.rod([x + 0.47, 1.17, -11.87], [x + 0.47, 1.68, -12.26], 0.033, night);
  }
  k.box(0, 5.32, -14.38, 7.4, 4.86, 0.48, steel);
  k.box(0, 5.32, -14.11, 7.22, 4.7, 0.16, night);
  k.box(0, 3.24, -14.02, 6.87, 0.1, 0.05, gold);
  k.sign("HEAVENS  ARENA", 0, 6.91, -13.99, 6.32, 0.72, light, night);
  crownMark(k, 4.94, -13.92, gold);
  for (const side of [-1, 1]) {
    const x = side * 2.39;
    const color = side < 0 ? red : blue;
    k.sign(side < 0 ? "EXIT" : "LIFT", x, 5.05, -13.98, 1.95, .72, ivory, color);
    for (let j = 0; j < 3; j++) {
      k.box(x + 0.35 * (j - 1), 3.78, -14.01, 0.24, 0.18, 0.08, color);
    }
    k.rod([x, 7.6, -14.36], [x, 10.2, -14.36], 0.085, slate);
  }
}

function crownMark(b, y, z, color) {
  // Three strokes of increasing height form a stylised stepped tower.
  for (const side of [-1, 1]) {
    b.box(side * 0.48, y - 0.15, z, 0.2, 1.3, 0.08, color, 0, 0.26 * side);
    b.box(side * 0.34, y + 0.47, z, 0.21, 1.13, 0.08, color, 0, 0.62 * side);
  }
  b.box(0, y + 0.1, z, 0.23, 2.2, 0.08, color);
}

function shell(k) {
  // Omit the entire seaward bay. The clear doorway is 5.7 m by 6.2 m.
  for (let i = 1; i < 16; i++) {
    const b = bay(k, step * i);
    b.wall(0, 16.85, 6.86, 1.14);
    b.box(0, 5.1, 16.72, 6.75, 10.2, 0.72, ink);
    b.box(0, 5.48, 17.09, 6.62, 9.08, 0.14, glass);
    b.box(0, 0.57, 17.07, 6.8, 1.14, 0.38, steel);
    b.box(0, 1.21, 17.08, 6.8, 0.14, 0.39, gold);
    b.box(3.34, 5.16, 16.96, 0.57, 10.32, 0.81, pearl);
    for (const x of [-2.45, 2.45]) {
      b.box(x, 5.59, 17.14, 0.16, 8.66, 0.2, silver);
    }
    for (let j = 1; j <= 5; j++) {
      b.box(0, 1.22 + 1.51 * j, 17.12, 6.47, 0.11, 0.17, steel);
    }
    if (i === 1 || i === 15) {
      // Two tall silk banners bracket the portico.
      b.box(0, 5.45, 17.29, 3.13, 8.12, 0.16, i === 1 ? blue : red);
      b.box(0, 9.58, 17.3, 3.63, 0.2, 0.2, gold);
      b.box(0, 1.65, 17.38, 3.12, 0.13, 0.08, gold);
      for (const x of [-1.31, 1.31]) {
        b.box(x, 5.55, 17.4, 0.045, 7.86, 0.08, light);
      }
      crownMark(b, 5.44, 17.41, light);
    } else {
      for (const x of [-1.36, 0, 1.36]) {
        b.box(x, 5.46, 17.19, 0.1, 8.67, 0.14, pearl);
      }
    }

    // The internal ring of clerestories sits above the seating.
    b.box(0, 7.15, 16.3, 5.95, 2.26, 0.25, glass);
    b.box(0, 5.93, 16.02, 6.4, 0.14, 0.78, steel);
    b.box(0, 5.81, 15.84, 6.28, 0.09, 0.33, light);
    for (const x of [-2.92, -1.43, 0, 1.43, 2.92]) {
      b.box(x, 7.14, 16.11, 0.12, 2.38, 0.16, slate);
    }
    if (i !== 8 && i !== 4) gallery(k, i);
  }
}

function gate(k) {
  k.box(0, 0.026, 14.14, 5.83, 0.033, 7.68, wine);
  for (const side of [-1, 1]) {
    const x = side * 3.38;
    k.box(side * 2.57, 0.049, 14.14, 0.08, 0.015, 7.65, gold);
    k.box(x, 3.23, 16.88, 0.92, 6.46, 1.48, ivory);
    k.wall(x, 16.88, 0.98, 1.52);
    k.box(x, 0.43, 16.94, 1.08, 0.86, 1.67, slate);
    k.box(x, 3.4, 17.62, 0.33, 5.07, 0.16, gold);
    k.box(x, 3.4, 17.72, 0.12, 5.07, 0.09, light);
    k.box(x, 5.99, 16.85, 1.22, 0.34, 1.84, gold);
    k.box(side * 4.22, 7.42, 16.74, 0.26, 2.29, 1.94, gold);
  }
  k.box(0, 8.25, 16.47, 6.74, 4.14, 1.18, ink);
  k.box(0, 7.42, 16.84, 8.34, 2.33, 1.84, night);
  k.box(0, 6.26, 16.82, 9.39, 0.15, 2.16, gold);
  k.box(0, 8.6, 16.82, 9.39, 0.16, 2.16, gold);
  k.box(0, 8.88, 16.66, 10.4, 0.43, 2.13, ivory);
  k.box(0, 9.34, 16.6, 8.1, 0.5, 1.36, silver);
  k.sign("HEAVENS ARENA", 0, 7.48, 17.82, 7.83, 1.47, light, night);
  k.sign("天空闘技場", 0, 7.38, 15.81, 4.8, 1.29, light, ink, PI);
}

function rafters(k) {
  k.cyl(0, 10.21, 0, 17.72, 17.72, 0.32, night, 32);
  k.cyl(0, 10.62, 0, 17.71, 17.71, 0.52, silver, 32);
  k.cyl(0, 11.05, 0, 17.93, 17.93, 0.37, gold, 32);
  k.cyl(0, 9.92, 0, 4.48, 4.17, 0.48, slate, 32);
  k.cyl(0, 9.65, 0, 3.67, 3.67, 0.1, ivory, 32);
  // Suspended octagonal truss with paired lamps aimed at the ring.
  for (let i = 0; i < 8; i++) {
    const b = bay(k, i * step * 2);
    b.box(0, 9.93, 10, 0.37, 0.34, 12.73, slate);
    b.box(0, 8.79, 7.3, 0.12, 2.25, 0.12, steel);
    b.box(0, 8.06, 7.3, 6.05, 0.16, 0.28, slate);
    b.box(0, 7.64, 7.3, 6.05, 0.12, 0.24, gold);
    for (const x of [-2.56, -1.54, -0.52, 0.52, 1.54, 2.56]) {
      b.box(x, 7.84, 7.3, 0.09, 0.56, 0.15, steel, 0, x < 0 ? -0.71 : 0.71);
    }
    for (const x of [-1.48, 1.48]) {
      b.box(x, 7.33, 7.3, 1.9, 0.6, 0.49, night, -0.66);
      b.box(x, 7.14, 7.09, 1.71, 0.44, 0.08, i % 2 ? ivory : light, -0.66);
    }
  }
}

function tower(k) {
  // Each setback ends in a cantilevered observation deck. Offset the
  // satellite drums by a quarter-turn on successive tiers, so the silhouette
  // changes as the player sails around the island.
  const tiers = [
    // base, roof, core radius, oversailing deck, glass
    [11.2, 32, 13.6, 16.1, 0x276080],
    // Leave the entire atrium at 32 m open to the city.
    [39.7, 54, 11.2, 13.7, 0x367797],
    [54, 75, 9.1, 11.5, 0x488aae],
    [75, 95, 7.25, 9.5, 0x5595b6],
    [95, 113, 5.65, 7.85, 0x5c9dbc],
    [113, 128, 3.95, 6.23, 0x71abc7],
  ];
  function drum(y0, y1, base, roof, color) {
    k.cyl(0, (y0 + y1) / 2, 0, roof, base, y1 - y0, color, 16, -step / 2);
  }
  tiers.forEach(([base, top, r, deck, glazing], t) => {
    const height = top - base;
    const h = height - 4.3;
    const shellR = r * cos(step / 2);
    drum(base, top - 4.1, r, r, glazing);
    drum(top - 4.28, top - 2.56, r, deck, steel);
    drum(top - 2.56, top - 2.12, deck, deck, ivory);
    drum(top - 2.12, top - 0.76, deck - 0.23, deck - 0.23, glass);
    drum(top - 0.76, top - 0.51, deck, deck, light);
    drum(top - 0.51, top, deck, deck - 0.34, pearl);
    for (let row = 1; row < 9; row++) {
      const y = base + (row * h) / 9;
      drum(y - 0.086, y + 0.086, r + 0.03, r + 0.03, row % 3 ? silver : pearl);
    }
    for (let i = 0; i < 16; i++) {
      const b = bay(k, step * i);
      const rib = i % 2 ? 0.11 * r : 0.2 * r;
      b.box(0, base + h / 2, shellR + 0.1, rib, h + 0.2, 0.55, pearl);
      if (i % 2 === 0) {
        b.box(0, base + h / 2, shellR + 0.38, 0.36 * rib, h, 0.24, ivory);
        b.box(
          0,
          top - 1.45,
          deck * cos(step / 2) - 0.23,
          0.25,
          1.37,
          0.36,
          ice,
        );
      }
    }
    for (const side of [-1, 1]) {
      const b = bay(k, (t % 2 ? 0 : PI / 2) + (side < 0 ? PI : 0));
      const [x, , z] = b.point(0, 0, r * 0.93);
      const wing = r * 0.29;
      k.cyl(x, base + h * 0.36, z, wing, wing, h * 0.72, pearl, 12);
      k.cyl(x, base + h * 0.72, z, wing * 1.16, wing, 1.05, silver, 12);
      k.cyl(
        x,
        base + h * 0.72 + 0.98,
        z,
        wing * 1.13,
        wing * 1.13,
        1,
        glass,
        12,
      );
      k.cyl(x, base + h * 0.72 + 1.75, z, wing, wing * 1.18, 0.64, ivory, 12);
      b.box(0, base + h * 0.36, r * 1.21, wing * 0.62, h * 0.69, 0.31, glazing);
    }
  });
  // Upper tournament hall and a slender mast in three setbacks.
  drum(128, 131, 3.73, 3.47, steel);
  drum(131, 133.4, 3.5, 5.11, ivory);
  drum(133.4, 135.3, 5.11, 5.11, glass);
  drum(135.3, 135.8, 5.31, 5.31, gold);
  drum(135.8, 139.3, 5.31, 1.76, pearl);
  drum(139.3, 143, 1.76, 0.72, silver);
  drum(143, 149.8, 0.48, 0.16, ivory);
  k.ball(0, 149.8, 0, 0.28, 0.28, 0.28, red);
}

export function build(k) {
  competitionFloor(k);
  shell(k);
  gate(k);
  arenaDirectory(k);
  rafters(k);
  tower(k);
  trainingShell(k);
  skyShell(k);
}

export { expand } from "./heavens-quarter.js";
