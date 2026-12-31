import { buildPlans } from "./exploration.js";
import { yieldToPage } from "./performance.js";
import { islandKit } from "./island-kit.js";
import * as restaurant from "./baratie.js";
import * as diveShop from "./grand-blue.js";
import * as arena from "./heavens.js";

const { sin, cos, PI } = Math;
const sites = [
  {
    id: "baratie",
    title: "Baratie",
    series: "One Piece",
    x: -502,
    z: 400,
    spawn: 29,
    edge: 42,
    pier: 61,
    build: restaurant,
    accent: 0xffb878,
  },
  {
    id: "blue",
    title: "Grand Blue",
    series: "Grand Blue Dreaming",
    x: 540,
    z: 375,
    spawn: 29,
    edge: 0,
    pier: 47,
    build: diveShop,
    accent: 0x80e4ff,
  },
  {
    id: "heavens",
    title: "Heavens Arena",
    series: "Hunter × Hunter",
    x: -1210,
    z: 510,
    spawn: 35,
    edge: 0,
    pier: 52,
    build: arena,
    accent: 0xf4c472,
  },
];

function palm(k, x, z, h, seed) {
  const lean = 0.16 * h * sin(seed);
  k.rod([x, -0.19, z], [x + lean, h, z], 0.3, 0x88583e, 0.15);
  k.wall(x, z, 0.56, 0.56);
  for (let j = 0; j < 9; j++) {
    const a = 2.4 * j + seed,
      d = 0.45 * h * (0.85 + 0.15 * sin(a * 2));
    const mid = [
      x + lean + cos(a) * d * 0.45,
      h + d * 0.19,
      z + sin(a) * d * 0.45,
    ];
    const color = [0x487c45, 0x82ad58, 0x307256][j % 3];
    k.rod([x + lean, h, z], mid, 0.09, color, 0.37, 4);
    k.rod(
      mid,
      [x + lean + d * cos(a), h - d * (0.22 + 0.2 * cos(j)), z + d * sin(a)],
      0.37,
      color,
      0.015,
      4,
    );
  }
}
function jetty(k, site, radius) {
  const { pier, edge } = site;
  const start = edge + radius - 2;
  k.floor(0, (start + pier) / 2, 5.7, pier - start);
  for (let z = start; z < pier; z += 0.5) {
    k.box(0, -0.1, z + 0.25, 5.8, 0.2, 0.485, z % 1 ? 0xb87d50 : 0xca9060);
  }
  for (const side of [-1, 1]) {
    k.box(
      side * 2.36,
      -0.32,
      (start + pier) / 2,
      0.28,
      0.43,
      pier - start,
      0x6d4231,
    );
    for (let z = pier - 0.4; z >= start; z -= 4) {
      k.cyl(side * 2.78, -0.93, z, 0.18, 0.18, 3.25, 0x563423, 9);
      k.cyl(side * 2.78, 0.57, z, 0.203, 0.203, 0.2, 0xfde6b3, 9);
    }
    k.rod(
      [side * 2.73, 0, pier - 1],
      [side * 2.73, 3.65, pier - 1],
      0.075,
      0x263a45,
    );
    k.cyl(side * 2.73, 3.72, pier - 1, 0.25, 0.25, 0.75, 0xffdd8d, 6);
    k.cyl(side * 2.73, 4.22, pier - 1, 0.04, 0.45, 0.34, 0x21515d, 6);
  }
}

function shore(k, site) {
  const city = site.id === "heavens",
    sea = site.id === "baratie";
  const radius = city ? 34 : sea ? 12 : 29;
  const { x, z, edge } = site;
  k.cyl(0, -1.59, edge, radius, radius + 4, 3, city ? 0x776b65 : 0xf9cd87, 48);
  k.cyl(
    0,
    -0.15,
    edge,
    radius,
    radius + 0.25,
    0.26,
    city ? 0xbaaa93 : 0xffdb9e,
    48,
  );
  k.walk.push({ type: "disc", x, z: z + edge, r: radius - 0.22 });
  if (city) {
    for (let i = -5; i <= 5; ++i) {
      k.box(i * 2.4, 0.002, 24, 0.034, 0.007, 12, 0x7d7572);
      k.box(0, 0.002, 24 + i * 1.19, 24, 0.007, 0.034, 0x7d7572);
    }
    for (const side of [-1, 1])
      for (let i = 0; i < 4; ++i) {
        const x = side * 8.5,
          z = 19 + i * 3.2;
        k.cyl(x, 0.45, z, 0.51, 0.61, 0.9, 0x2c425a, 8);
        k.cyl(x, 2.65, z, 0.15, 0.26, 4.2, 0x294161, 8);
        k.cyl(x, 4.8, z, 0.43, 0.43, 0.34, 0xe4ab51, 8);
        k.ball(x, 5.35, z, 0.39, 0.61, 0.39, 0xffedaf);
        k.wall(x, z, 1, 1);
      }
    // Staggered city buildings on the far side of the bay.
    for (let i = 0; i < 23; ++i) {
      const a = (i - 11) * 0.129;
      const d = 65 + 9 * cos(3.4 * i),
        x = d * sin(a),
        z = -d * cos(a),
        h = 13 + 23 * (1 + sin(9.6 * i));
      // Keep the skyline seated on a breakwater, with buildings above
      // the tide and an illuminated edge facing the arena.
      k.cyl(x, -0.82, z, 9.6, 10.7, 3.4, 0x34465e, 10, i);
      k.cyl(x, 0.94, z, 9.6, 9.8, 0.34, 0xa5a9a9, 10, i);
      k.cyl(x, 0.49, z, 9.77, 9.77, 0.105, 0xffb55a, 10, i);
      k.box(x, h / 2 - 2, z, 9, h, 9, i % 2 ? 0x4e6382 : 0x828ba5);
      for (const side of [-1, 1]) {
        k.box(x + side * 4.3, h / 2 - 1, z + 4.58, 0.26, h - 1, 0.23, 0xc2b2a6);
        k.box(x + side * 4.51, h / 2 - 1, z, 0.1, h - 1, 6.5, 0x324569);
        k.box(x + side * 4.6, h / 2 - 1, z, 0.12, h - 1, 0.13, 0xe9ac62);
      }
      k.box(x, h - 2, z, 10, 0.85, 10, 0xb2becf);
      k.box(x, h - 1, z, 5, 3, 5, 0x435872);
      for (let y = 2; y < h - 3; y += 2.4)
        k.box(
          x,
          y,
          z + 4.5,
          7.6,
          0.74,
          0.1,
          (i + Math.floor(y)) % 4 ? 0x28436a : 0xffba6b,
        );
    }
  } else {
    // Low dune grasses and sea lavender, well outside the path from the jetty.
    for (let j = 0; j < 42; j++) {
      const a = 0.42 + (5.44 * j) / 41,
        d = radius - 1.3 - 1.1 * Math.sin(3 * j);
      const x = d * sin(a),
        z = edge + d * cos(a);
      if (
        Math.abs(x) < 4 ||
        (sea && x > 7 && Math.abs(z - 40) < 3.3) ||
        (!sea && x > 17 && Math.abs(z - 13) < 3.4)
      )
        continue;
      for (let i = 0; i < 4; i++) {
        const t = i * 2.4 + j,
          h = 0.38 + 0.21 * sin(t);
        k.rod(
          [x, 0, z],
          [x + cos(t) * 0.48, h, z + sin(t) * 0.43],
          0.12,
          i % 2 ? 0x5b8049 : 0x98a558,
          0.012,
          4,
        );
      }
      if (j % 3 === 1)
        k.ball(x, 0.46, z, 0.14, 0.13, 0.14, j % 2 ? 0x916ca7 : 0xffc377);
    }
    const trees = sea
      ? [
          [7, 4, 6],
          [-8, 1, 8],
          [-6, -4, 5],
        ]
      : [
          [-19, 11, 9],
          [19, 9, 10],
          [23, 6, 6],
          [15, 17, 7],
          [-22, -8, 8],
          [-12, -19, 6],
          [18, -14, 9],
          [-17, 18, 6],
        ];
    trees.forEach(([x, z, h], i) => palm(k, x, z + edge, h, i + 3));
  }
  for (let i = 0; i < 32; i++) {
    const a = PI * 0.24 + (i / 31) * PI * 1.52;
    const d = radius + 0.75 + 0.6 * sin(i * 7);
    const px = d * sin(a),
      pz = edge + d * cos(a);
    if (sea && (Math.abs(px) < 5 || (px > 7 && Math.abs(pz - 40) < 3.3)))
      continue;
    if (
      !city &&
      !sea &&
      (Math.abs(px) < 3.5 || (px > 17 && Math.abs(pz - 13) < 3.4))
    )
      continue;
    if (city && px < -15 && Math.abs(pz - 22) < 5) continue;
    k.cyl(
      d * sin(a),
      -0.9,
      edge + d * cos(a),
      0.67 + Math.abs(sin(i)),
      2.15,
      1.85 + 0.4 * sin(i * 9),
      i % 2 ? 0x696673 : 0x877565,
      6,
      i,
    );
  }
  // A crescent of volcanic rock with layered ledges and warm foliage.
  if (!city)
    for (let i = 0; i < 14; ++i) {
      const a = (i - 6.5) * 0.18,
        d = sea ? 55 : 49;
      const x = d * sin(a),
        z = -d * cos(a);
      if (Math.abs(x) < 12) continue;
      const h = (1 + sin(i * 1.25)) * (sea ? 11 : 5) + 6;
      k.cyl(x, h * 0.45 - 2, z, 5.8, 11, h + 2, 0x625b65, 7, i);
      k.cyl(x, h * 0.95 - 1.8, z, 6.2, 6.7, 1.8, 0x57855c, 7, i);
      for (let j = 0; j < 4; j++) {
        const u = x + cos(i + j * 2) * 7.8,
          v = z + sin(i + j * 2) * 7.8;
        const ledge = h * (0.32 + 0.18 * cos(i + 3 * j));
        k.cyl(
          u,
          ledge * 0.5 - 1,
          v,
          1.8,
          3.7,
          ledge + 2,
          j % 2 ? 0x635867 : 0x746977,
          5,
          j,
        );
        k.cyl(u, ledge, v, 2.02, 2.1, 0.56, 0x588351, 6, j);
        k.cyl(
          x + 3 * cos(j * 2 + i),
          h * 0.95 - 0.2,
          z + 3 * sin(j * 2 + i),
          0.38,
          2.6,
          3.35,
          j === 1 ? 0x397454 : 0x629550,
          7,
          j,
        );
      }
    }
  jetty(k, site, radius);
  return radius;
}

export async function createArchipelago(T, scene, makeArea) {
  const spots = {},
    seaColliders = [],
    shores = [];
  for (const site of sites) {
    const group = new T.Group();
    const { id, title, series, x, z, pier, spawn, edge, accent } = site;
    group.position.set(x, 0, z);
    group.name = title;
    const k = islandKit(T, site, group);
    const radius = shore(k, site);
    site.build.build(k);
    k.finish();
    await yieldToPage();
    const plans = buildPlans(
      T,
      site,
      group,
      k,
      makeArea,
      seaColliders,
      site.build.expand,
    );
    await yieldToPage();
    scene.add(group);
    const berth = new T.Vector3(x + 10, 0, z + pier - 1);
    const dock = {
      berth: { pos: berth, yaw: 0 },
      land: { pos: new T.Vector3(x, 0, z + pier - 3), yaw: PI },
      zone: { x: berth.x, z: berth.z + 6, r: 33 },
    };
    shores.push({ x, z: z + edge, r: radius + 2 });
    seaColliders.push(
      { type: "circle", x, z: z + edge, r: radius + 1.4 },
      {
        type: "box",
        x,
        z: z + (edge + radius + pier) / 2,
        w: 5.8,
        d: pier - edge - radius,
      },
    );
    if (id === "baratie")
      seaColliders.push({ type: "box", x, z: z + 7, w: 46, d: 46 });
    const city = id === "heavens";
    for (let i = 0; i <= (city ? 22 : 13); i++) {
      const a = city ? (i - 11) * 0.129 : (i - 6.5) * 0.18;
      const d = city ? 65 + 9 * cos(3.4 * i) : id === "baratie" ? 55 : 49;
      if (!city && Math.abs(d * sin(a)) < 12) continue;
      seaColliders.push({
        type: "circle",
        x: x + d * sin(a),
        z: z - d * cos(a),
        r: city ? 10 : 11,
      });
    }
    const area = makeArea({
      walk: k.walk,
      colliders: k.colliders,
      heightAt: (u, v) => {
        const dx = Math.abs(u - x),
          dz = Math.abs(v - z);
        if (city && dx < 6 && dz < 6) return 0.12;
        if (id === "blue" && dx < 12.5 && dz < 9.6) return 0.076;
        if (id === "baratie" && dx < 2.2 && dz < 8) return 0.08;
        return 0.012;
      },
    });
    area.ceiling = (u, v) =>
      Math.abs(u - x) < (city ? 18 : 14) && Math.abs(v - z) < (city ? 18 : 12)
        ? city
          ? 6
          : 3.38
        : Infinity;
    plans.ground.area = area;
    spots[id] = {
      plans,
      id,
      title,
      series,
      accent,
      dock,
      area,
      group,
      x,
      z,
      pos: new T.Vector3(x, 0, z + spawn),
      yaw: PI,
    };
  }
  // Painting lights use the same landing pads as the lifts and dive lines.
  // A few viewpoints are already on the ground floor.
  const landings = {};
  function viewpoint(id, name, x, z, yaw, floor = "ground") {
    landings[id + "/" + name] = { spot: spots[id], floor, x, z, yaw };
  }
  function fromDoor(id, floor, name = floor, index = 0) {
    const gate = Object.values(spots[id].plans)
      .flatMap((plan) => plan.places)
      .filter((place) => place.to === floor)[index];
    viewpoint(id, name, gate.tx, gate.tz, gate.yaw, floor);
  }
  fromDoor("baratie", "bridge");
  fromDoor("baratie", "lantern");
  viewpoint("baratie", "market", 33.5, 38.3, PI);
  fromDoor("blue", "reef");
  fromDoor("blue", "reef", "garden", 1);
  viewpoint("blue", "club", 0, 6.9, PI);
  fromDoor("heavens", "dojo");
  fromDoor("heavens", "roof");
  viewpoint("heavens", "market", -17, 23.8, -PI / 2);

  // The existing renderer caches a single sun shadow map. Reframe it only
  // when changing islands, avoiding three extra shadow passes per frame.
  let current = null;
  const direction = new T.Vector3(-120, 90, -200)
    .normalize()
    .multiplyScalar(400);
  function update(camera, sun, renderer) {
    let nearby = null;
    for (const spot of Object.values(spots)) {
      const d = Math.hypot(
        camera.position.x - spot.x,
        camera.position.z - spot.z,
      );
      spot.group.visible = d < 1650;
      spot.plans.ground.root.visible = d < 340;
      if (d < 212) nearby = spot;
    }
    if (nearby === current) return;
    current = nearby;
    const target = sun.target.position;
    target.set(nearby?.x ?? 0, 0, nearby ? nearby.z + 10 : 0);
    sun.target.updateMatrixWorld();
    sun.position.copy(target).add(direction);
    const half = nearby ? (nearby.id === "baratie" ? 76 : 90) : 250;
    Object.assign(sun.shadow.camera, {
      left: -half,
      right: half,
      top: half,
      bottom: -half,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = nearby ? 0.055 : 0.35;
    sun.shadow.bias = nearby ? -0.00009 : -0.0006;
    renderer.shadowMap.needsUpdate = true;
  }
  return { spots, landings, seaColliders, shores, update };
}
