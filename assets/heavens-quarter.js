// Two open storeys and the lantern district share the tower's local axes.
// Facing the arena from the dock, the market is west and the lift is east.
import { dojoFloor, skyDeck } from "./arena-scale.js";
const { PI, cos, sin } = Math;
const tau = PI * 2,
  sides = [-1, 1];
const lacquer = 0x961f34,
  saffron = 0xffbb49,
  brass = 0xd89342,
  pale = 0xffefc6,
  black = 0x162034,
  cobalt = 0x12386c,
  shade = 0x29364a,
  stone = 0x7086a1,
  ash = 0xc7d6d7,
  cyan = 0x60f9ea,
  ruby = 0xf44856,
  wine = 0x561431,
  timber = 0x754031,
  walnut = 0x402630,
  straw = 0xd0ac72,
  paper = 0xffe5b8;

// Rotated frame for arcades, landings and stacked storefronts.
function frame(k, x, z, yaw = 0) {
  const c = cos(yaw),
    s = sin(yaw);
  const X = (u, w) => x + c * u + s * w,
    Z = (u, w) => z - s * u + c * w;
  return {
    point: (u, y, w) => [X(u, w), y, Z(u, w)],
    box: (u, y, w, a, b, d, color, pitch = 0, roll = 0) =>
      k.box(X(u, w), y, Z(u, w), a, b, d, color, yaw, pitch, roll),
    cyl: (u, y, w, r1, r2, h, color, n = 10) =>
      k.cyl(X(u, w), y, Z(u, w), r1, r2, h, color, n, yaw),
    wall: (u, w, a, d) => k.wall(X(u, w), Z(u, w), a, d, yaw),
    sign: (text, u, y, w, a, b, color, back) =>
      k.sign(text, X(u, w), y, Z(u, w), a, b, color, back, yaw),
  };
}

function lift(k, x, z, yaw, title, color) {
  const f = frame(k, x, z, yaw);
  const arrow = title.startsWith("▲") ? -0.52 : 0.52;
  // Include the sliding panels, which stand proud of the lift housing.
  f.wall(0, 0.14, 4.36, 1.4);
  f.box(0, 2.12, 0, 4.36, 4.26, 1.12, black);
  f.box(0, 2.05, 0.58, 3.92, 4.1, 0.12, brass);
  f.box(0, 1.59, 0.68, 3.21, 3.18, 0.12, black);
  for (const side of sides) {
    f.box(side * 0.78, 1.49, 0.75, 1.51, 2.98, 0.07, stone);
    f.box(side * 0.12, 1.49, 0.8, 0.078, 2.98, 0.06, ash);
    f.box(side * 1.82, 1.5, 0.69, 0.15, 3, 0.1, color);
    f.box(side * 2, 2.15, 0.62, 0.065, 4.29, 0.1, pale);
    f.box(side * 0.42, 1.78, 0.798, 0.94, 0.13, 0.04, shade, 0, arrow * side);
    f.box(side * 0.42, 1.48, 0.798, 0.94, 0.13, 0.04, shade, 0, arrow * side);
    f.box(side * 0.27, 0.04, 1.45, 0.68, 0.022, 0.14, color, 0, 0);
  }
  f.sign(title, 0, 3.63, 0.72, 3.73, 0.69, color, black);
  f.box(0, 0.014, 1.39, 3.6, 0.042, 1.5, black);
  f.box(0, 0.038, 2.1, 3.6, 0.025, 0.074, color);
}

function lamp(f, x, y, z, tint, size = 1) {
  f.cyl(x, y, z, 0.28 * size, 0.28 * size, 0.58 * size, tint);
  for (const side of sides) {
    f.cyl(
      x,
      y + side * 0.34 * size,
      z,
      (side > 0 ? 0.17 : 0.28) * size,
      (side > 0 ? 0.28 : 0.17) * size,
      0.11 * size,
      tint,
    );
    f.cyl(
      x,
      y + side * 0.43 * size,
      z,
      0.18 * size,
      0.18 * size,
      0.08 * size,
      black,
    );
  }
}

function blossom(k, x, z, scale, seed) {
  const p = (dx, y, dz) => [x + dx * scale, y * scale, z + dz * scale];
  const bark = 0x422336;
  k.cyl(x, 0.28, z, 1.74 * scale, 1.94 * scale, 0.56, shade, 12);
  k.cyl(x, 0.61, z, 1.8 * scale, 1.8 * scale, 0.14, brass, 12);
  k.cyl(x, 0.7, z, 1.62 * scale, 1.62 * scale, 0.08, 0x51644e, 12);
  k.wall(x, z, 3.32 * scale, 3.32 * scale);
  k.rod(p(0, 0, 0), p(-0.42, 2, 0.3), 0.55 * scale, bark, 0.34 * scale);
  k.rod(p(-0.42, 2, 0.3), p(0.3, 4, 0.5), 0.35 * scale, bark, 0.22 * scale);
  const colors = [0xf07c94, 0xffb3b9, 0xd6517b, 0xffcad1, 0xe873a0];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + seed,
      r = 1.6 + sin(i * 2.7 + seed) * 0.85,
      y = 4.8 + sin(i * 3.8) * 1.26;
    const ax = cos(a) * r,
      az = sin(a) * r;
    const bend = p(0.61 * ax, y - 1.2, 0.5 * az);
    k.rod(p(-0.3, 2.45, 0.3), bend, 0.22 * scale, bark, 0.13 * scale, 6);
    k.rod(bend, p(ax, y, az), 0.14 * scale, bark, 0.08 * scale, 6);
    for (let j = 0; j < 5; j++) {
      const t = j * 2.4 + i,
        u = ax + cos(t) * 1.02,
        v = az + sin(t) * 1.08;
      const d = scale * (0.99 + 0.3 * cos(i * 5 + j * 2));
      k.cyl(
        ...p(u, y + 0.48 * sin(j * 8), v),
        0.63 * d,
        d,
        1.06 * d,
        colors[(i + j) % 5],
        7,
        t,
      );
      k.cyl(
        ...p(u, y - 0.36 + 0.48 * sin(j * 8), v),
        d,
        0.54 * d,
        0.65 * d,
        colors[(i + j + 2) % 5],
        7,
        t,
      );
    }
  }
}

// A single instanced pass for the windborne petals above the drum court.
function petals(k) {
  const T = k.T,
    dummy = new T.Object3D();
  const count = 76;
  const mesh = new T.InstancedMesh(
    new T.PlaneGeometry(0.155, 0.085),
    new T.MeshBasicMaterial({ color: 0xffbacf, side: T.DoubleSide }),
    count,
  );
  mesh.name = "Plum blossoms";
  mesh.frustumCulled = false;
  k.group.add(mesh);
  k.animate((t) => {
    for (let i = 0; i < count; i++) {
      const phase = (t * (0.085 + 0.02 * cos(i * 4)) + i * 0.618) % 1;
      dummy.position.set(
        -66 + 8 * sin(i * 2.48) + phase * 2,
        7.4 * (1 - phase),
        23.8 + 8 * cos(i * 4.2) + sin(t * 1.1 + i),
      );
      dummy.rotation.set(t * 3 + i, phase * PI * 7, i * 4 + t);
      dummy.scale.setScalar(0.67 + sin(phase * PI) * 0.5);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
}

function arcade(k, x, z) {
  const f = frame(k, x, z, PI / 2);
  for (const side of sides) {
    const x = side * 4.26;
    f.cyl(x, 3.5, 0, 0.29, 0.35, 7, lacquer);
    f.cyl(x, 0.65, 0, 0.41, 0.48, 1.3, black);
    f.cyl(x, 1.4, 0, 0.38, 0.38, 0.18, saffron);
    f.wall(x, 0, 0.85, 0.85);
    f.box(x, 6.81, 0, 1.35, 0.38, 1.4, timber);
    f.box(x * 1.12, 7.53, 0, 3.4, 0.39, 1.32, black, 0, 0.18 * side);
    f.box(x * 1.12, 7.23, 0, 3.4, 0.12, 1.26, brass, 0, 0.18 * side);
    f.box(side * 3.4, 4.98, 0, 0.04, 1.25, 0.045, black);
    lamp(f, side * 3.4, 4.02, 0, ruby, 1.56);
  }
  f.box(0, 5.62, 0, 10.97, 0.39, 0.58, lacquer);
  f.box(0, 6.86, 0, 12.74, 0.53, 1.18, lacquer);
  f.box(0, 7.32, 0, 6.53, 0.44, 1.36, black);
  f.box(0, 7.07, 0, 6.53, 0.13, 1.41, brass);
  f.box(0, 5.79, 0.47, 6.26, 1.52, 0.28, saffron);
  f.sign("LANTERN  ROW", 0, 5.79, 0.64, 6.06, 1.33, pale, wine);
  k.sign("ARENA   ↑", x - 0.65, 5.79, z, 5.99, 1.34, pale, wine, -PI / 2);
}

function storefront(k, x, z, side, index) {
  const f = frame(k, x, z, side === 1 ? 0 : PI);
  const color = [lacquer, 0x12666c, cobalt, 0x9e4823, wine, 0x335144][index];
  const names = ["RAMEN", "MATCHA", "YAKITORI", "TAIYAKI", "DANGO", "SUSHI"];
  const glyphs = ["麺", "茶", "串", "鯛", "団子", "寿司"];
  const flavors = [ruby, cyan, saffron, 0xff753b, 0xfda1c5, 0x78ffb0];
  const glow = flavors[index];
  const roof = 7.85 + 1.4 * sin(index * 4);
  f.wall(0, -0.6, 8.7, 5.95);
  f.box(0, roof * 0.5, -1.48, 8.55, roof, 4.21, walnut);
  f.box(0, roof, -1.4, 9.04, 0.39, 4.9, black);
  f.box(0, roof - 0.29, -1.4, 8.87, 0.14, 4.7, glow);
  for (let j = -3; j <= 3; j++) {
    const x = j * 1.12;
    f.box(x, 5.25, 0.7, 0.95, 1.7, 0.12, (j + index) % 3 ? 0xed9151 : 0x45536b);
    f.box(x, 5.26, 0.78, 0.055, 1.76, 0.09, timber);
    f.box(x, 5.38, 0.8, 1.06, 0.07, 0.09, walnut);
  }
  f.box(0, 4.27, 1.63, 8.45, 0.26, 2.14, timber);
  f.box(0, 4.72, 2.61, 8.53, 0.12, 0.13, black);
  for (let i = -11; i <= 11; i++)
    f.box(i * 0.36, 4.5, 2.62, 0.065, 0.63, 0.08, black);
  f.box(0, 3.86, 1.74, 9.18, 0.35, 3.03, black, 0.22);
  f.box(0, 3.48, 3.2, 9.3, 0.17, 0.16, glow);
  f.box(0, 1.57, 0.72, 7.6, 2.61, 0.17, color);
  for (let j = -4; j <= 4; j++) {
    f.box(j * 0.846, 2.99, 2.92, 0.82, 0.94, 0.08, color);
    f.box(j * 0.846, 2.61, 2.97, 0.78, 0.06, 0.04, pale);
  }
  for (const s of sides) {
    f.box(s * 4.05, 1.79, 2.42, 0.21, 3.58, 0.21, timber);
    f.box(s * 4.05, 0.48, 2.42, 0.26, 0.94, 0.26, brass);
    lamp(f, s * 3.45, 2.83, 3.39, glow, 1.44);
  }
  f.sign(names[index], 0, 3.02, 2.992, 4.5, 0.64, pale, color);
  f.box(-3.78, 5.92, 1.35, 1.48, 2.36, 0.34, glow);
  f.sign(glyphs[index], -3.78, 5.94, 1.539, 1.32, 2.19, pale, black);
  f.box(0, 0.48, 2.04, 7.89, 0.95, 1.27, timber);
  f.box(0, 1, 2.09, 8.09, 0.15, 1.45, straw);
  f.wall(0, 2.46, 8.2, 0.68);
  for (let j = -3; j <= 3; j++) {
    f.box(j * 1.07, 1.8, 0.96, 0.78, 1.07, 0.08, paper);
    f.box(j * 1.07, 1.69, 1.027, 0.57, 0.057, 0.026, walnut);
    f.box(j * 1.07, 1.89, 1.027, 0.44, 0.057, 0.026, walnut);
  }
  for (let j = -2; j <= 2; j++) {
    const x = j * 1.43;
    f.cyl(x, 0.35, 3.28, 0.075, 0.16, 0.7, black);
    f.cyl(x, 0.71, 3.28, 0.38, 0.38, 0.17, color);
    f.wall(x, 3.28, 0.7, 0.7);
    f.cyl(x, 1.18, 2.29, 0.27, 0.134, 0.22, index % 2 ? black : pale);
    f.cyl(x, 1.294, 2.29, 0.226, 0.225, 0.015, index % 2 ? 0x87b779 : 0xd77844);
    f.box(x - 0.33, 1.1, 2.34, 0.033, 0.034, 0.52, timber);
    f.box(x - 0.39, 1.1, 2.35, 0.033, 0.034, 0.52, timber);
  }
}

function drumCourt(k) {
  // A festival drum, carried on a gold-bound timber cradle.
  const f = frame(k, -69.5, 23.8, PI / 2);
  f.wall(0, 0, 5.1, 3.45);
  for (const s of sides) {
    f.box(0, 0.24, s * 0.91, 5.1, 0.44, 0.34, timber);
    for (const m of sides)
      f.box(s * 1.36, 1.18, m * 0.83, 0.31, 2.38, 0.29, walnut, 0, -s * 0.25);
    k.rod(
      f.point(0, 2.69, s * 1.18),
      f.point(0, 2.69, 0),
      1.62,
      lacquer,
      1.84,
      26,
    );
    k.rod(
      f.point(0, 2.69, s * 1.17),
      f.point(0, 2.69, s * 1.28),
      1.65,
      brass,
      1.65,
      26,
    );
    k.rod(
      f.point(0, 2.69, s * 1.28),
      f.point(0, 2.69, s * 1.31),
      1.56,
      pale,
      1.56,
      26,
    );
    for (let j = 0; j < 24; j++)
      f.cyl(
        cos((j * tau) / 24) * 1.45,
        2.69 + sin((j * tau) / 24) * 1.45,
        s * 1.32,
        0.062,
        0.062,
        0.115,
        black,
        6,
      );
  }
  k.ring(-68.16, 2.69, 23.8, 0.83, 0.09, wine, PI / 2);
  for (let i = 0; i < 3; i++) {
    const u = (i * tau) / 3;
    f.box(
      sin(u) * 0.41,
      2.69 + cos(u) * 0.41,
      1.369,
      0.13,
      0.52,
      0.05,
      wine,
      0,
      -u,
    );
  }
  k.cyl(-65, 0.037, 23.8, 6.42, 6.42, 0.046, brass, 32);
  k.cyl(-65, 0.065, 23.8, 6.28, 6.28, 0.024, shade, 32);
  for (const s of sides) blossom(k, -66, 23.8 + s * 7.2, 1.25, 3 * s);
  petals(k);
  k.find(
    "drum",
    -66.9,
    23.8,
    "The opening beat",
    "Walk left from the pier, through Lantern Row, to the festival drum.",
    "The brass studs are smooth along the lower rim. Fighters brush them for luck on the walk back to the ring.",
    2.6,
  );
}

// Soft pools of colour sit along the food counters. A single draw call
// shades the whole street without adding point lights to the scene.
function lanternLight(k, points) {
  const T = k.T;
  const bytes = new Uint8Array(32 * 32 * 4);
  for (let i = 0; i < 32 * 32; i++) {
    const d = Math.hypot((i % 32) - 15.5, Math.floor(i / 32) - 15.5) / 15.5;
    bytes.set(
      [255, 255, 255, Math.round(255 * Math.max(0, 1 - d * d) ** 3)],
      i * 4,
    );
  }
  const map = new T.DataTexture(bytes, 32, 32);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  const mat = new T.MeshBasicMaterial({
    map,
    transparent: true,
    opacity: 0.35,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const pools = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    mat,
    points.length,
  );
  pools.name = "Lantern glow";
  const dummy = new T.Object3D();
  dummy.rotation.x = -PI / 2;
  points.forEach(([x, z, w, d, color], i) => {
    dummy.position.set(x, 0.064, z);
    dummy.scale.set(w, d, 1);
    dummy.updateMatrix();
    pools.setMatrixAt(i, dummy.matrix);
    pools.setColorAt(i, new T.Color(color));
  });
  k.group.add(pools);
}

function market(k) {
  // The raised stretch overlaps the original plaza for a seamless walk.
  k.floor(-45.5, 23.8, 61, 8.7);
  k.floor(-52.7, 23.8, 46.2, 26.9);
  k.reef(-52.6, 23.8, 47.8, 27.8);
  k.reef(-26, 23.8, 10.4, 9.12);
  for (const [x, w, d] of [
    [-23.9, 11.7, 9.19],
    [-52.75, 46.5, 27.4],
  ]) {
    k.box(x, -1.1, 23.8, w, 2.15, d, shade);
    k.box(x, -0.54, 23.8, w + 0.11, 0.14, d + 0.11, saffron);
    k.box(x, -0.202, 23.8, w + 0.22, 0.42, d + 0.22, stone);
    k.box(x, 0.007, 23.8, w, 0.016, d, shade);
  }
  k.box(-24, 0.016, 23.8, 10.99, 0.017, 7.13, shade);
  for (let i = 0; i < 36; i++) {
    k.box(
      -19.48 - i * 1.49,
      0.023,
      23.8,
      1.45,
      0.02,
      6.06,
      i % 4 === 1 ? 0x776065 : 0x685761,
    );
  }
  for (const side of sides) {
    k.box(-46.5, 0.04, 23.8 + side * 3.1, 54.94, 0.029, 0.091, saffron);
    k.box(-52.75, 0.39, 23.8 + side * 13.47, 46.5, 0.75, 0.28, black);
    k.box(-52.75, 0.8, 23.8 + side * 13.47, 46.5, 0.08, 0.32, brass);
    for (let i = 0; i < 3; i++)
      storefront(
        k,
        -34.2 - i * 10.1,
        23.8 - side * 7.7,
        side,
        i * 2 + (side === 1 ? 0 : 1),
      );
  }
  k.box(-75.7, 0.38, 23.8, 0.36, 0.79, 27.2, black);
  k.box(-75.7, 0.84, 23.8, 0.39, 0.12, 27.2, brass);
  arcade(k, -23.65, 23.8);
  for (let row = 0; row < 5; row++) {
    const x = -29.66 - row * 7.42;
    for (const s of sides) {
      k.cyl(x, 2.86, 23.8 + s * 4.04, 0.078, 0.128, 5.72, black);
      k.wall(x, 23.8 + s * 4.04, 0.24, 0.24);
    }
    let last;
    for (let j = -4; j <= 4; j++) {
      const z = 23.8 + j * 1.01;
      const y = 4.71 + 0.06 * j * j;
      if (last) k.rod(last, [x, y, z], 0.03, black);
      last = [x, y, z];
      if (Math.abs(j) < 4)
        lamp(
          frame(k, x, z),
          0,
          y - 0.45,
          0,
          [row % 2 ? cyan : ruby, pale][Math.abs(j) % 2],
          0.87,
        );
    }
  }
  const pools = [];
  for (const side of sides)
    for (let i = 0; i < 3; i++)
      pools.push([
        -34.2 - i * 10.1,
        23.8 + side * 3.7,
        11,
        7,
        [saffron, ruby, cyan][(i + (side > 0 ? 1 : 0)) % 3],
      ]);
  for (const side of sides)
    pools.push([-23.65, 23.8 + 3.4 * side, 5.9, 5.4, ruby]);
  lanternLight(k, pools);
  drumCourt(k);
}

// The wraparound windows at the first setback overlook the city. Structural
// pieces stay on the skyline even when the hall's furniture is culled.
export function trainingShell(k) {
  k.cyl(0, 32.01, 0, 16, 16, 0.15, walnut, 48);
  k.cyl(0, 39.55, 0, 15.3, 14.92, 0.44, black, 48);
  k.cyl(0, 39.34, 0, 14.97, 14.96, 0.13, brass, 48);
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16,
      f = frame(k, 0, 0, a);
    f.box(2.91, 35.7, 14.67, 0.36, 7.55, 0.42, lacquer);
    for (const y of [32.45, 33.09, 38.52, 39])
      f.box(0, y, 14.67, 5.91, 0.165, 0.18, brass);
    f.box(0, 32.25, 14.67, 5.89, 0.41, 0.21, black);
    f.box(0, 38.89, 14.67, 5.91, 0.73, 0.21, lacquer);
    for (let j = -2; j <= 2; j++)
      f.box(j * 1.05, 38.1, 14.67, 0.076, 0.77, 0.072, brass);
    f.box(0, 37.74, 14.67, 5.9, 0.098, 0.13, brass);
  }
}

function trainingHall(k) {
  k.disc(0, 0, 14.48);
  // Alternating rows of cedar boards around the sea-green training mat.
  for (let i = -22; i <= 22; i++) {
    const z = i * 0.66,
      w = 2 * Math.sqrt(15.5 ** 2 - z * z);
    k.box(
      0,
      -0.013,
      z,
      w,
      0.033,
      0.644,
      [0xac7242, 0xa6653a, 0xb27949][Math.abs(i) % 3],
    );
  }
  k.box(0, 0.008, 0, 11.96, 0.015, 11.96, black);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      k.box(
        (i - 2.5) * 1.96,
        0.022,
        (j - 2.5) * 1.96,
        1.927,
        0.013,
        1.925,
        (i + j) % 2 ? 0x7fac9f : 0x88b9a9,
      );
    }
  for (const side of sides) {
    k.box(0, 0.03, side * 5.88, 11.8, 0.018, 0.067, pale);
    k.box(side * 5.88, 0.03, 0, 0.067, 0.018, 11.8, pale);
    // Open shoji screens leave a wide doorway into each side room.
    for (const s of sides) {
      const x = side * 7,
        z = s * 5.13;
      k.wall(x, z, 0.32, 5.76);
      k.box(x, 1.95, z, 0.16, 3.9, 5.76, paper);
      for (let i = 0; i < 9; i++)
        k.box(x, 1.93, z + (i - 4) * 0.692, 0.25, 3.88, 0.061, walnut);
      for (let i = 0; i < 6; i++)
        k.box(x, 0.82 + i * 0.616, z, 0.24, 0.065, 5.78, walnut);
      k.box(x, 0.41, z, 0.26, 0.83, 5.78, timber);
      for (const j of sides) {
        k.box(x, 3.55, z + j * 2.83, 0.39, 7.1, 0.35, lacquer);
        k.box(x, 0.39, z + j * 2.83, 0.45, 0.78, 0.38, walnut);
      }
    }
    k.box(side * 7, 4.1, 0, 0.47, 0.42, 16.69, walnut);
    k.box(side * 7, 6.63, 0, 0.62, 0.7, 19.33, timber);
    for (let i = -2; i <= 2; i++) {
      if (side < 0) k.box(0, 6.96, i * 4.1, 19.91, 0.24, 0.31, walnut);
      k.box(side * 5.66, 6.21, i * 4.1, 0.04, 1.67, 0.04, walnut);
      lamp(frame(k, side * 5.66, i * 4.1), 0, 5.11, 0, pale, 1.34);
    }
    k.sign(
      side < 0 ? "TROPHIES" : "TRAINING",
      side * 6.73,
      4.1,
      0,
      3.94,
      0.64,
      brass,
      black,
      (-side * PI) / 2,
    );
    k.box(
      side * 5.19,
      3.62,
      -9.42,
      1.58,
      6.74,
      0.14,
      side < 0 ? lacquer : cobalt,
    );
    k.wall(side * 5.19, -9.42, 1.55, 0.19);
    k.sign("心", side * 5.19, 4.86, -9.31, 1.22, 1.31, pale);
    k.box(side * 5.19, 0.49, -9.31, 1.62, 0.084, 0.13, brass);
  }
  // Practice room, with three leather bags, chains and taped bases.
  for (let i = -1; i <= 1; i++) {
    const z = i * 3.8;
    for (const s of sides)
      k.rod([11, 7, z], [11 + s * 0.5, 2.69, z], 0.035, stone);
    k.wall(11, z, 1.18, 1.18);
    k.cyl(11, 1.62, z, 0.59, 0.59, 2.21, i === 0 ? cobalt : lacquer, 12);
    for (const y of [0.61, 0.87, 2.45, 2.67])
      k.cyl(11, y, z, 0.601, 0.601, 0.092, black, 12);
    k.ring(11, 0.03, z, 1.16, 0.033, brass, 0, PI / 2);
  }
  // Three generations of prize cups in the west gallery.
  for (let i = -1; i <= 1; i++) {
    const z = i * 3.62,
      x = -11.75,
      color = [ash, saffron, brass][i + 1];
    k.wall(x, z, 1.84, 1.74);
    k.box(x, 0.51, z, 1.83, 1.02, 1.68, walnut);
    k.box(x, 1.04, z, 1.93, 0.094, 1.77, color);
    k.cyl(x, 1.24, z, 0.38, 0.56, 0.33, black);
    k.cyl(x, 1.57, z, 0.2, 0.28, 0.38, color);
    k.cyl(x, 2.02, z, 0.59, 0.19, 0.59, color, 16);
    k.cyl(x, 2.42, z, 0.64, 0.59, 0.22, color, 16);
    k.cyl(x, 2.54, z, 0.54, 0.53, 0.016, walnut, 16);
    for (const s of sides)
      k.ring(x, 2.14, z + 0.56 * s, 0.24, 0.061, color, PI / 2);
  }
  k.find(
    "cup",
    -10.07,
    0,
    "The runner-up",
    "Take the lift by the blue seats. Turn left off the training mat for the trophy gallery.",
    "One cup has a second name scratched beneath the winner’s. Its owner carried it around the world looking for a rematch.",
  );
  k.sign("SKY  DECK   ↑", 0, 5.53, -9.85, 7.54, 1.14, pale, lacquer);
  for (const s of sides)
    k.rod([s * 3.47, 7, -9.85], [s * 3.47, 6.02, -9.85], 0.039, black);
  lift(k, 0, -13.19, 0, "▲  SKY DECK  251", cyan);
  lift(k, 0, 13.19, PI, "▼    ARENA", pale);
  // Open beside the mast, looking out across the bay and the telescope.
  // The painted map uses this same landing, including its camera heading.
  k.link(0, -11.26, "Ride to the Sky Deck · 251F", "roof", -5.68, -8.21, PI + 0.33);
  k.link(0, 11.26, "Return to the arena", "ground", 9.65, 0, -PI / 2);
}

export function skyShell(k) {
  k.cyl(0, 127.42, 0, 11.45, 6.23, 0.99, stone, 48);
  k.cyl(0, 128, 0, 11.52, 11.52, 0.18, black, 48);
  k.cyl(0, 127.87, 0, 11.54, 11.54, 0.09, saffron, 48);
  // Suspended catwalk links the top capsule with a telescope above the bay.
  k.box(0, 127.84, -14, 5.26, 0.48, 8.7, shade);
  k.cyl(0, 127.77, -20, 5.47, 4.66, 0.63, black, 32);
  k.cyl(0, 127.64, -20, 5.27, 5.21, 0.144, cyan, 32);
  for (const side of sides) {
    k.rod(
      [side * 2.1, 112, 0],
      [side * 2.1, 127.71, -20],
      0.34,
      stone,
      0.27,
      8,
    );
    k.rod([side * 2.1, 119, 0], [side * 2.1, 127.71, -14], 0.22, ash, 0.22, 8);
    k.box(side * 2.54, 127.94, -13.95, 0.19, 0.12, 7.82, cyan);
  }
  for (const [z, r, skip] of [
    [0, 11.25, PI],
    [-20, 5.16, 0],
  ]) {
    const count = 32;
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count;
      if (cos(a - skip) > cos(z === 0 ? 0.22 : 0.5)) continue;
      const f = frame(k, 0, z, a);
      f.box(0, 128.57, r, 0.089, 1.16, 0.089, stone);
      for (const y of [128.32, 128.66, 129.07])
        f.box(0, y, r, r * 0.202, 0.065, 0.08, y > 129 ? brass : stone);
      if (i % 4 === 0) f.cyl(0, 129.21, r, 0.138, 0.138, 0.32, cyan);
    }
  }
  for (const s of sides) {
    for (const y of [128.32, 128.66, 129.07])
      k.box(s * 2.56, y, -13.09, 0.079, 0.069, 5.1, brass);
    for (let i = 0; i <= 4; i++)
      k.box(s * 2.56, 128.58, -10.6 - i * 1.23, 0.11, 1.17, 0.11, ash);
  }
}

function observation(k) {
  k.disc(0, 0, 11.06);
  k.disc(0, -20, 5.05);
  k.floor(0, -13.8, 4.95, 9.31);
  k.wall(0, 0, 7.58, 7.58);
  k.cyl(0, -0.026, 0, 11.17, 11.17, 0.063, stone, 48);
  k.cyl(0, -0.026, -20, 5.16, 5.16, 0.063, stone, 32);
  for (let i = 0; i < 28; i++)
    k.box(
      0,
      -0.019,
      -10.67 - i * 0.178,
      5.01,
      0.04,
      0.151,
      i % 2 ? ash : stone,
    );
  for (const s of sides) {
    k.box(2.18 * s, 0.019, -13, 0.12, 0.02, 5.48, cyan);
    for (let j = 0; j < 6; j++) {
      const a = s * (0.71 + j * 0.341);
      const f = frame(k, 0, 0, a);
      f.box(0, 0.013, 7.29, 0.056, 0.02, 7.58, shade);
      f.box(0, 0.032, 10, 0.12, 0.022, 0.96, pale);
    }
    for (const z of [-4.93, 4.93]) {
      k.wall(7.62 * s, z, 1.15, 1.15);
      k.box(7.62 * s, 0.49, z, 1.15, 0.98, 1.15, shade);
      k.box(7.62 * s, 0.85, z, 1.18, 0.12, 1.18, brass);
      k.cyl(7.62 * s, 2.89, z, 0.055, 0.11, 4.81, ash);
      k.box(7.62 * s, 5.16, z, 0.11, 0.14, 1.93, brass);
      k.box(
        7.62 * s - 0.12,
        3.62,
        z,
        0.075,
        2.85,
        1.52,
        s < 0 ? lacquer : cobalt,
      );
      k.box(7.62 * s - 0.12, 2.39, z, 0.09, 0.12, 1.53, pale);
    }
    k.sign(
      "OBSERVATORY   ↑",
      s * 3.78,
      2.1,
      0,
      4.3,
      0.86,
      pale,
      black,
      (s * PI) / 2,
    );
  }
  for (const r of [4.48, 9.37, 10.63])
    k.ring(0, 0.016, 0, r, 0.034, brass, 0, PI / 2);
  k.ring(0, 0.022, -20, 4.5, 0.037, brass, 0, PI / 2);
  for (let i = 0; i < 24; i++) {
    const f = frame(k, 0, -20, (i * PI) / 12);
    f.box(0, 0.024, 4.03, 0.16, 0.022, i % 3 === 0 ? 0.78 : 0.37, pale);
  }
  // Oversized brass scope on a three-legged cradle.
  for (let j = 0; j < 3; j++) {
    const a = (j * tau) / 3;
    k.rod(
      [sin(a) * 1.04, 0, -21.66 + cos(a) * 1.04],
      [0, 1.59, -21.66],
      0.11,
      walnut,
      0.16,
    );
  }
  k.wall(0, -21.66, 1.86, 2.14);
  k.cyl(0, 1.71, -21.66, 0.48, 0.37, 0.46, brass);
  for (const [near, far, radius, color] of [
    [-1.42, -1, 0.15, black],
    [-1, 0.4, 0.31, brass],
    [0.4, 1.73, 0.46, cobalt],
    [1.73, 2, 0.56, brass],
    [2, 2.04, 0.46, cyan],
  ]) {
    k.rod(
      [0, 2.1 + near * 0.25, -21.66 - near],
      [0, 2.1 + far * 0.25, -21.66 - far],
      radius,
      color,
      radius,
      16,
    );
  }
  k.find(
    "scope",
    0,
    -19,
    "After the last bout",
    "Cross the dojo to the sky lift. Follow the catwalk around the mast to the telescope.",
    "After the crowd goes home, the watch crew waits for the whale to cross the rings. Turn east to find the lights of Winter Harbour.",
  );
  lift(k, 0, 4.18, 0, "▼  DOJO  200", cyan);
  k.link(0, 6.17, "Return to the dojo", "dojo", 0, -hallLanding, 0);
}

// Leave room behind the player for the 4.5 m follow camera at either
// end of the training hall. The door faces are at z = ±12.35 m.
const hallLanding = 7.1;

// Paired plum gardens frame the entrance. The two broad axes across the
// podium remain clear for the street market, the ring and the east lift.
function terrace(k) {
  const cream=0xffe7a4;
  for (const side of sides) {
    for (const [x,z,scale] of [[14,57,1.31],[17,43,1.56],[31,43,1.2],[46,-25,1.19],[25,-50,1.41]]){
      blossom(k,x*side,z,scale,side*1.36+x);
    }
    const x=24*side,z=53;
    k.wall(x,z,9.04,9.04);
    k.cyl(x,.27,z,5,5.12,.56,shade,24);
    k.cyl(x,.61,z,5.21,5.19,.16,brass,24);
    k.cyl(x,.735,z,4.91,5.04,.13,stone,24);
    k.cyl(x,.809,z,4.62,4.62,.044,0x347585,24);
    for(const r of [1.1,2.3,3.48])k.ring(x,.833,z,r,.036,0x95c7c1,0,PI/2);
    for(const r of [2.7,3.93]){
      for(let j=0;j<9;j++){
        const a=j*tau/9+r, px=x+r*sin(a),pz=z+r*cos(a);
        k.cyl(px,.849,pz,.42,.42,.039,0x347163,8);
        if(j%2===0)k.ball(px,.925,pz,.18,.13,.18,saffron);
      }
    }
    k.cyl(x,1.42,z,.84,1.49,1.23,shade,12);
    k.cyl(x,2.09,z,1.22,1.27,.19,brass,12);
    k.cyl(x,2.86,z,.88,.88,1.36,cream,12);
    k.cyl(x,3.99,z,.1,1.56,1.01,shade,8);
    k.ball(x,4.51,z,.21,.21,.21,brass);
    for(let j=0;j<8;j++){
      const a=j*PI/4;k.cyl(x+.89*sin(a),2.88,z+.89*cos(a),.063,.063,1.49,shade,6);
    }
  }
  // The court paving and brass bands follow the curved waterfront.
  for(const r of [40.5,42.1,68.1,69.45,72.27]) {
    for(let i=0;i<120;i++){
      const a=(i+.5)*tau/120;
      if(Math.abs(sin(a))<.19&&cos(a)>0)continue;
      if(sin(a)<-.36&&r*cos(a)>10&&r*cos(a)<38)continue;
      k.box(r*sin(a),.008,r*cos(a),r*tau/120+.01,.014,r===68.1?1.44:.15,r===68.1?0x827576:brass,a);
    }
  }
  for(let i=0;i<48;i++){
    const a=(i+.5)*tau/48;
    if((cos(a)>.96)||(sin(a)<-.78&&cos(a)>.114))continue;
    const x=71.2*sin(a), z=71.2*cos(a);
    k.wall(x,z,.71,.71);
    k.cyl(x,.71,z,.32,.46,1.42,shade,8);
    k.cyl(x,1.64,z,.26,.26,.54,cream,8);
    k.cyl(x,2.04,z,.02,.53,.39,brass,8);
  }
}
export function expand(k) {
  terrace(k);
  market(k);
  lift(k, 15.64, 0, -PI / 2, "▲  DOJO  200", cyan);
  k.link(14.1, 0, "Ride to the dojo · 200F", "dojo", 0, hallLanding, PI);
  k.sign("DOJO LIFT   →", 0, 2.57, -11.71, 4.46, 0.65, cyan, black);
  for (let i = 0; i < 4; i++) {
    for (const s of sides)
      k.box(8.8 + 1.25 * i, 0.066, s * 0.31, 0.92, 0.016, 0.14, cyan, 0.72 * s);
  }
  // Two-colour wayfinding at the bottom of the arena approach.
  for (const side of sides) {
    const x = side * 5.7;
    k.wall(x, 21.12, 0.53, 0.45);
    k.cyl(x, 1.59, 21.12, 0.08, 0.13, 3.18, black);
    k.box(x, 2.75, 21.12, 4.01, 0.97, 0.27, side < 0 ? saffron : cyan);
    k.sign(
      side < 0 ? "←  NIGHT MARKET" : "DOJO LIFT  ↑",
      x,
      2.75,
      21.27,
      3.92,
      0.86,
      pale,
      black,
    );
  }
  k.link(43.2, 0, "Express to the Sky Deck · 251F", "roof", -5.68, -8.21, PI + .33, 3.12);
  k.layer("dojo", "Training hall · 200F", dojoFloor, 6.46, trainingHall);
  k.layer("roof", "Sky deck · 251F", skyDeck, 18, observation);
}
