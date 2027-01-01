import { lanternBoat } from "./lantern-boats.js";
import { starShoal } from "./star-shoals.js";

// One batch per moving part, shared across the entire coastline.
export function oceanLife({
  T,
  scene,
  spots,
  reduced,
  seaHeight = () => -1.4,
  waves,
  state,
  ship,
  sail,
  seaArea,
  channel,
  notify,
}) {
  const { sin, cos, PI, atan2, hypot } = Math;
  const root = new T.Group();
  root.name = "Coastal wildlife";
  root.visible = false;
  scene.add(root);

  const coves = [
    // The inner harbour, and the channels to Baratie, the dive club and arena.
    [-3, 146, 13, 5],
    [11, 214, 25, 14],
    [10, 420, 23, 14],
    [-253, 295, 28, 19],
    [245, 282, 31, 15],
    [-835, 563, 29, 14],
  ];
  for (const site of Object.values(spots)) {
    const pier = site.dock.berth.pos.z;
    coves.push([site.x + 10, pier + 66, 32, 12]);
    if (site.id === "blue") {
      coves.push(
        [site.x + 8, site.z - 88, 32, 10],
        [site.x + 77, site.z + 14, 10, 26],
      );
    } else if (site.id === "baratie") {
      coves.push(
        [site.x + 69, site.z + 25, 11, 22],
        [site.x - 49, site.z + 13, 13, 21],
      );
    }
  }

  const ink = 0x163054,
    ocean = 0x34638d,
    jade = 0x6dcbda,
    pearl = 0xd6fcf5;
  const white = 0xfff7e1,
    amber = 0xffb455,
    storm = 0xa0bfdb;
  const paint = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  const pivot = new T.Object3D(),
    joint = new T.Object3D();
  let positions = [],
    colors = [],
    indices = [];
  function vertex(x, y, z, color) {
    positions.push(x, y, z);
    const c = new T.Color(color);
    colors.push(c.r, c.g, c.b);
    return positions.length / 3 - 1;
  }
  function triangle(a, b, c, color) {
    indices.push(vertex(...a, color), vertex(...b, color), vertex(...c, color));
  }
  // Axial cross sections looking toward local +Z. Every row gives
  // distance along spine, rise, half-width and half-height.
  function loft(rows, sides, tones, x = 0) {
    let base = positions.length / 3;
    for (let i = 0; i < rows.length; i++) {
      const [z, y, w, h] = rows[i];
      for (let j = 0; j < sides; j++) {
        const a = (j * 2 * PI) / sides;
        vertex(
          x + w * sin(a),
          y + h * cos(a),
          z,
          tones[Math.min(j, sides - j)],
        );
        if (!i) continue;
        const k = base + i * sides + j,
          l = base + i * sides + ((j + 1) % sides);
        indices.push(k - sides, l - sides, k, k, l - sides, l);
      }
    }
  }
  function batch(name, count, geometry, material = paint) {
    if (!geometry) {
      geometry = new T.BufferGeometry();
      geometry.setAttribute(
        "position",
        new T.Float32BufferAttribute(positions, 3),
      );
      geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
      geometry.setIndex(indices);
      positions = [];
      colors = [];
      indices = [];
    }
    const mesh = new T.InstancedMesh(geometry, material, coves.length * count);
    mesh.name = name;
    mesh.frustumCulled = false; // Camera distance is checked per cove below.
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.count = 0;
    root.add(mesh);
    return mesh;
  }
  function place(mesh) {
    pivot.updateMatrix();
    mesh.setMatrixAt(mesh.count++, pivot.matrix);
  }
  function attach(mesh, x, y, z, up, roll = 0) {
    joint.position.set(x, y, z);
    joint.rotation.set(up, 0, roll);
    joint.updateMatrix();
    joint.matrix.premultiply(pivot.matrix);
    mesh.setMatrixAt(mesh.count++, joint.matrix);
  }

  const waterTime = { value: 0 }, motion = { value: 0 };
  function surface(width, depth, shader) {
    return [
      new T.PlaneGeometry(width, depth, Math.ceil(width), Math.ceil(depth)).rotateX(-PI / 2),
      new T.ShaderMaterial({
        uniforms: { time: waterTime },
        transparent: true,
        depthWrite: false,
        vertexShader: waves + `
          uniform float time;
          varying vec2 p, eye, patchCenter;
          varying float home, age;
          void main() {
            p = position.xz;
            age = instanceMatrix[3].y;
            patchCenter = instanceMatrix[3].xz;
            home = 1. - step(200., length(instanceMatrix[3].xz));
            vec2 dir = cameraPosition.xz - instanceMatrix[3].xz;
            vec2 local = vec2(dot(dir, instanceMatrix[0].xz), dot(dir, instanceMatrix[2].xz));
            eye = local / max(0.001, length(local));
            vec3 world = (instanceMatrix * vec4(position, 1.)).xyz;
            world.y = seaH(world.xz, time) + 0.047;
            gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
          }
        `,
        fragmentShader: `
          uniform float time;
          varying vec2 p, eye, patchCenter;
          varying float home, age;
          void main() {
            ${shader}
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    ];
  }
  const moorings = [
    // Keep each hull clear of the docking spline, the approach and the pier.
    [-18, 123, 1.16, 1.18], [39, 193, -1.16, 0.93],
    [-62, 473, 2.25, 1.04],
    [spots.baratie.x - 48, spots.baratie.z + 46, 0.73, 1.06],
    [spots.blue.x - 44, spots.blue.z + 39, 1.7, 0.94],
    [spots.heavens.x - 51, spots.heavens.z + 48, 1.07, 1.27],
  ];
  for (const [x, z, yaw, scale] of moorings) {
    seaArea.addCollider({ type: "box", x, z, w: 3.7 * scale, d: 11.8 * scale, rot: yaw });
  }
  const ferries = batch("Star ferries", 1, ...lanternBoat(T));
  // Broken streaks follow the viewer, with a soft shadow under the keel.
  const gleams = batch("Lantern reflections", 1, ...surface(24, 26, `
    float soft = 1. - smoothstep(8., 11.8, length(p));
    float shade = 1. - smoothstep(.68, 1.45, length(p / vec2(2.1, 6.3)));
    float x = dot(p, vec2(eye.y, -eye.x));
    float y = dot(p, eye);
    float chop = sin(y * 7. + sin(2.2 * x + time) + time * 1.7)
        + sin(y * 11.4 - x - time * 1.4);
    float bands = x + .35 * chop;
    float axis = min(abs(bands), abs(abs(bands) - 4.58 * abs(eye.x)));
    float gold = (1. - smoothstep(.05, 1.27, axis))
      * smoothstep(0., 2.1, y) * (.18 + .69 * smoothstep(.7, 1.78, chop));
    float light = soft * exp(-.15 * abs(y)) * (gold + .09 * exp(-abs(x) * .37));
    vec3 glow = mix(vec3(1.8, .48, .065), vec3(.19, 1.21, 2.75),
      home * (1. - smoothstep(1., 5., abs(x))));
    gl_FragColor = vec4(mix(vec3(.007, .018, .053), glow,
      smoothstep(.0, .24, light)), min(.94, light + .65 * shade));
  `));
  function harbour(t, camera) {
    for (const [x, z, yaw, scale] of moorings) {
      const range = (camera.x - x) ** 2 + (camera.z - z) ** 2 + camera.y ** 2;
      if (range > 435 * 435) continue;
      const dx = sin(yaw), dz = cos(yaw), r = 4.5 * scale;
      const bow = seaHeight(x + r * dx, z + r * dz, t);
      const aft = seaHeight(x - r * dx, z - r * dz, t);
      const heel = seaHeight(x + dz, z - dx, t) - seaHeight(x - dz, z + dx, t);
      pivot.position.set(x, (bow + aft + 2 * seaHeight(x, z, t)) / 4, z);
      pivot.scale.setScalar(scale);
      pivot.rotation.set(-atan2(bow - aft, 2 * r), yaw, atan2(heel, 2), "YXZ");
      place(ferries);
      if (range < 180 * 180) place(gleams);
    }
  }

  // Soft occlusion under each of the three keels and a broken reflection
  // from the ion rings. Pontoon spacing matches Peregrine's deployment.
  const hullShadow = batch("Peregrine waterline", 1, ...surface(18, 32, `
    float spread = smoothstep(0., .51, age);
    float beam = 2.47 + 1.48 * spread;
    float offset = -.37 + .41 * spread;
    float keel = length((p - vec2(0., .2)) / vec2(2.08, 10.31));
    float pod = length(vec2(abs(p.x) - beam, p.y + 2.1 - offset) / vec2(1.07, 7.48));
    float dist = min(keel, pod);
    float shadow = 1. - smoothstep(.71, 1.49, dist);
    vec2 side = vec2(eye.y, -eye.x);
    float across = dot(p, side), along = dot(p, eye);
    float water = sin(along * 7.8 - 1.7 * time + sin(across * 1.93 + time))
      + .75 * cos(along * 15.3 + across * 1.5 + 2.7 * time);
    float sparkle = smoothstep(.39, 1.63, water);
    float rim = (1. - smoothstep(0., .19, abs(dist - 1.))) * (.12 + sparkle * .28);
    float glint = 0.;
    for (int i = -1; i <= 1; ++i) {
      vec2 ray = p - vec2(float(i) * beam, i == 0 ? -9.07 : -8.53 + offset);
      float d = dot(ray, eye);
      float w = abs(dot(ray, side) + water * .27);
      float line = 1. - smoothstep(.02, i == 0 ? 1.65 : 1.08, w);
      glint += line * smoothstep(-.62, .32, d) * (1. - smoothstep(0., 5.75, d));
    }
    float lit = clamp(glint * (.32 + .62 * sparkle) + rim, 0., 1.);
    vec3 shade = mix(vec3(.002, .012, .038), vec3(.044, .94, 1.65), lit);
    gl_FragColor = vec4(shade, min(.84, .61 * shadow + .8 * lit));
  `));
  const bowAxis = new T.Vector3();
  function waterline(camera) {
    const hull = ship.group;
    if (!hull.visible || hull.parent !== scene || hull.position.y >= 0 ||
        camera.distanceToSquared(hull.position) > 165 ** 2) return;
    bowAxis.set(0, 0, 1).applyQuaternion(hull.quaternion);
    pivot.position.set(hull.position.x, ship.unfolded ?? 1, hull.position.z);
    pivot.rotation.set(0, atan2(bowAxis.x, bowAxis.z), 0);
    pivot.scale.setScalar(1);
    place(hullShadow);
  }

  const vessel = new T.Vector3();
  const fish = batch("Lanternfish", 1, ...starShoal(T, waves, waterTime, motion, vessel));
  let encounter = -Infinity, greeted = false;
  function shoals(time, p) {
    const pos = sail.position;
    vessel.set(pos.x, ship.group.visible ? 1 : 0, pos.z);
    const underway = state.mode === "sail" && sail.enabled && !sail.docked && !sail.docking;
    if (!underway || sail.speed < 1) encounter = -Infinity;
    for (let i = 0; i < coves.length; ++i) {
      // A quiet nursery off the pier. The larger blooms in open water mark
      // the places where passing ships can pick up a dolphin escort.
      const x = i ? coves[i][0] : 23, z = i ? coves[i][1] : 131;
      if ((p.x - x) ** 2 + (p.z - z) ** 2 + p.y ** 2 > 170 ** 2) continue;
      const w = i ? Math.min(18, coves[i][2] * .7) : 7.5;
      const d = i ? Math.min(13, coves[i][3] * .82) : 9;
      pivot.position.set(x, 0, z);
      pivot.rotation.set(0, 0, 0);
      pivot.scale.set(w, 1, d);
      place(fish);
      if (!i || !underway || sail.speed < 4 || time - encounter < 14) continue;
      if (((pos.x - x) / (w + 3)) ** 2 + ((pos.z - z) / (d + 4)) ** 2 > 1) continue;
      encounter = time;
      if (!greeted) {
        notify(reduced ? "Lanternfish scatter in your wake." : "Dolphins are riding your bow wave.");
        greeted = true;
      }
    }
  }

  // A pale belly meets a dark cape behind the eyes and beneath the dorsal fin.
  loft(
    [
      [-1.46, 0.03, 0.085, 0.084],
      [-1.1, 0.01, 0.136, 0.17],
      [-0.74, 0, 0.21, 0.25],
      [-0.24, 0, 0.3, 0.336],
      [0.36, 0, 0.353, 0.39],
      [0.79, 0.01, 0.319, 0.343],
      [1.04, 0.023, 0.245, 0.284],
      [1.18, -0.012, 0.174, 0.18],
      [1.26, -0.08, 0.12, 0.085],
      [1.59, -0.04, 0.06, 0.049],
      [1.63, -0.036, 0, 0],
    ],
    12,
    [ocean, ocean, ink, jade, pearl, pearl, 0x98cbd5],
  );
  for (const s of [-1, 1]) {
    const rear = [s * .055, .22, -.64], front = [s * .057, .27, .15];
    const tip = [0, .79, -.54], trailing = [s * .01, .47, -.48];
    triangle(rear, trailing, front, ink);
    triangle(trailing, tip, front, ocean);
    triangle(tip, [0, .62, -.25], front, ocean);
    loft(
      [
        [0.88, 0.018, 0, 0],
        [0.93, 0.02, 0.031, 0.038],
        [0.97, 0.018, 0, 0],
      ],
      6,
      [ink, ink, ink, ink],
      s * 0.279,
    );
    triangle(
      [0.26 * s, -0.06, 0.57],
      [0.31 * s, -0.13, 0.14],
      [0.72 * s, -0.35, -0.19],
      ocean,
    );
    triangle(
      [0.26 * s, -0.06, 0.57],
      [0.72 * s, -0.35, -0.19],
      [0.62 * s, -0.23, 0.19],
      ink,
    );
  }
  const dolphins = batch("Spinner dolphins", 4);
  for (const s of [-1, 1]) {
    triangle([0, 0, 0.12], [0, 0, -0.22], [s * 0.42, 0.02, -0.22], ocean);
    triangle([0, 0, 0.12], [s * 0.42, 0.02, -0.22], [s * 0.36, 0, 0.02], ocean);
    triangle(
      [s * 0.36, 0, 0.02],
      [s * 0.42, 0.02, -0.22],
      [s * 0.68, 0.13, -0.46],
      jade,
    );
  }
  const tails = batch("Flukes", 4);
  // A negative age marks a soft shadow under an airborne dolphin. Ripples
  // use a positive age and drift with the same swells as the sea.
  const wakes = batch("Breaching wake", 6, ...surface(6, 6, `
    if (age < 0.) {
      gl_FragColor = vec4(.006, .023, .064, -age * (1. - smoothstep(.43, 2.65, length(p))));
    } else {
      float t = min(1., age / 1.32);
      float noise = sin(12. * p.x - 4. * p.y + time) * sin(9. * p.y + time * 2.);
      float r = length(p);
      float d = r - .24 - 2.14 * t + .085 * noise;
      float ring = 1. - smoothstep(.016, .19, abs(d));
      float flash = exp(-r * r * 1.5) * (1. - t);
      float foam = ring * (.68 + .32 * noise) + .61 * flash;
      gl_FragColor = vec4(.25 + .74 * ring, 1.42, 1.64, (1. - t) * foam);
    }
  `));
  const spray = batch("Sea spray", 14, new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ color: new T.Color(0xa8fff8).multiplyScalar(1.6) }));
  const trails = batch("Bioluminescent wake", 6, ...surface(2.8, 3.4, `
    vec2 q = (p + patchCenter) * 4.8;
    vec3 h = fract(floor(q.xyx) * .1031);
    h += dot(h, h.yzx + 33.33);
    vec3 seed = fract((h.xyy + h.yzz) * h.zyx);
    float r = length(fract(q) - .5 + .53 * (seed.xy - .5));
    float stars = (1. - smoothstep(.06, .27, r)) * smoothstep(.54, .94, seed.z);
    float spread = sin(q.x + 1.35 * sin(q.y + age)) * sin(q.y + .62 * cos(q.x));
    float mist = 1. - smoothstep(.04, 1.03, length(p * vec2(1., .64)));
    vec3 tint = mix(vec3(.012, .73, 1.36), vec3(.57, 1.88, 2.5), stars);
    gl_FragColor = vec4(tint, (.32 + .18 * spread + .59 * stars) * mist * (1. - age));
  `));
  // Fixed-size world-space samples let the trail bend round turns without
  // sweeping sideways, and keep its density stable on slow devices.
  const wakesByDolphin = Array.from({ length: 3 }, () => ({
    points: Array.from({ length: 24 }, () => ({ x: 0, z: 0, at: -Infinity, strength: 0 })),
    head: 0,
  }));
  function trail(i, t, x, z, strength) {
    const path = wakesByDolphin[i], points = path.points;
    const last = points[path.head];
    const dx = x - last.x, dz = z - last.z;
    const distance = hypot(dx, dz);
    if (t - last.at > .38 || last.at < encounter || distance > 12) {
      last.x = x;
      last.z = z;
      last.at = t;
      last.strength = 0;
    } else if (distance >= .93) {
      const count = Math.min(8, Math.round(distance));
      for (let j = 1; j <= count; ++j) {
        path.head = (path.head + 1) % points.length;
        const point = points[path.head];
        point.x = last.x + dx * j / count;
        point.z = last.z + dz * j / count;
        point.at = last.at + (t - last.at) * j / count;
        point.strength = strength;
        point.yaw = atan2(dx, dz);
      }
    }
    for (let j = 0; j < points.length; ++j) {
      const point = points[(path.head + points.length - j) % points.length];
      if (point.at < encounter || t - point.at > 1.55) break;
      const age = Math.max(j / points.length, (t - point.at) / 1.55);
      const intensity = (1 - age) * point.strength;
      if (intensity < .01) continue;
      pivot.position.set(point.x, 1 - intensity, point.z);
      pivot.rotation.set(0, point.yaw, 0);
      pivot.scale.set(.8 + .6 * age, 1, 1.17);
      place(trails);
    }
  }

  loft(
    [
      [-0.52, 0.05, 0, 0],
      [-0.23, 0.02, 0.08, 0.07],
      [0.08, 0, 0.136, 0.11],
      [0.28, 0.02, 0.087, 0.075],
      [0.36, 0.08, 0.081, 0.09],
      [0.44, 0.09, 0, 0],
    ],
    8,
    [storm, storm, white, white, pearl],
  );
  triangle([0, 0.12, 0.4], [0, 0.07, 0.55], [0, 0.06, 0.39], amber);
  triangle([-0.22, 0.05, -0.55], [0.22, 0.05, -0.55], [0, 0, -0.08], white);
  const birds = batch("Kittiwakes", 6);
  function wing(s) {
    const a = [0, 0.02, 0.21],
      b = [0, 0, -0.14],
      c = [s * 0.55, 0.115, 0.21],
      d = [s * 0.54, 0.08, -0.1];
    const e = [s * 0.93, 0.01, -0.1],
      f = [s * 0.84, 0.01, -0.22],
      g = [s * 1.18, -0.12, -0.46];
    triangle(a, b, c, white);
    triangle(c, b, d, white);
    triangle(c, d, e, storm);
    triangle(d, e, f, storm);
    triangle(e, f, g, ink);
    return batch("Wing", 6);
  }
  const left = wing(-1),
    right = wing(1);
  const gravity = 9.81;
  const drops = Array.from({ length: 12 }, (_, i) => ({
    dx: sin(i * 2.4) * (1.6 + .5 * cos(i * 3.5)),
    dz: cos(i * 2.4) * (1.6 + .5 * cos(i * 3.5)),
    speed: 3.4 + 1.18 * sin(i * 1.5),
  }));
  function splash(t, x, z, age, scale) {
    if (age < 0 || age > 1.32) return;
    pivot.position.set(x, age, z);
    pivot.rotation.set(0, 0, 0);
    pivot.scale.setScalar(scale);
    place(wakes);
    if (age > .9) return;
    const y = seaHeight(x, z, t);
    for (const { dx, dz, speed } of drops) {
      const height = (speed - 0.5 * gravity * age) * age;
      if (height < .03 || spray.count >= spray.instanceMatrix.count) continue;
      pivot.position.set(x + dx * age, y + height, z + dz * age);
      pivot.rotation.set(.29 * dz, 0, -.29 * dx);
      pivot.scale.set(.048, .122, .048).multiplyScalar(scale * (1 - age * .72));
      place(spray);
    }
  }
  const check = { x: 0, z: 0 };
  function diveAt(x, z, escort) {
    // The pod ducks below the waves as it nears quay walls and other hulls.
    check.x = x;
    check.z = z;
    seaArea.resolve(check, 4.8);
    let depth = 1.95 * hypot(x - check.x, z - check.z);
    if (!escort && vessel.y) {
      const dx = x - vessel.x, dz = z - vessel.z;
      const across = dx * cos(sail.yaw) - dz * sin(sail.yaw);
      const along = dx * sin(sail.yaw) + dz * cos(sail.yaw);
      depth = Math.max(depth, 1.5 * Math.min(9 - Math.abs(across), 15 - Math.abs(along)));
    }
    return depth;
  }
  function leap(t, x, z, age, v, yaw, speed, roll, scale, depth) {
    const y = (v - 0.5 * gravity * age) * age - depth;
    if (y < -1.9) return;
    pivot.position.set(x, seaHeight(x, z, t) + y, z);
    pivot.rotation.set(-atan2(v - gravity * age, speed), yaw, roll, "YXZ");
    pivot.scale.setScalar(scale);
    place(dolphins);
    attach(tails, 0, 0.03, -1.4, 0.38 * sin(7 * age + .46));
    if (y > -.55) {
      pivot.position.set(x, -Math.min(1, y + .55) * (.42 - .074 * y), z);
      pivot.rotation.set(0, yaw, 0);
      pivot.scale.set(.34 * scale, 1, .89 * scale);
      place(wakes);
    }
  }
  function school(t, x, z, rx, rz, offset) {
    const omega = 9.4 / Math.max(rx, rz);
    for (let i = 0; i < 3; i++) {
      const scale = i === 2 ? 0.76 : 1.06 - i * 0.08;
      const a = omega * t + offset - i * 0.32,
        b = rx + i * 1.35,
        d = rz + i * 0.97;
      const px = x + b * sin(a),
        pz = z + d * cos(a);
      const vx = omega * b * cos(a),
        vz = -omega * d * sin(a);
      const period = 4.73 + 0.28 * i;
      const age = (t + offset * 2 + period - i * 0.31) % period;
      const v = 6.9 - i * 0.34;
      if (age < 2 || age > period - .3) {
        leap(t, px, pz, age > period - .3 ? age - period : age, v,
          atan2(vx, vz), hypot(vx, vz), -.16 * sin(a), scale, diveAt(px, pz, false));
      }
      for (let k = 0; k < 2; k++) {
        const dt = age - (k * 2 * v) / gravity;
        if (dt < 0 || dt > 1.32) continue;
        const at = a - omega * dt;
        const u = x + b * sin(at),
          w = z + d * cos(at);
        if (diveAt(u, w, false) < 1) splash(t, u, w, dt, scale);
      }
    }
  }

  // On arrival, a short broadside pass leaves the centre of the fairway
  // open. Once the pod is submerged it can reverse for the return pass.
  let arrival = 0, welcomed = false;
  function harbourPod(t) {
    if (state.mode === "transition") return;
    if (!welcomed && state.mode === "sail" && Math.abs(vessel.x - 11) < 3 &&
        vessel.z > 136 && vessel.z < 155 && cos(sail.yaw) < -.8) {
      welcomed = true;
      arrival = t - .14;
    }
    for (let i = 0; i < 3; ++i) {
      const phase = t - arrival - i * .38;
      const pass = Math.floor((phase + .27) / 7.7);
      const age = phase - pass * 7.7;
      if (age > 2.85) continue;
      const dir = (pass % 2 ? -1 : 1) * (i === 1 ? -1 : 1);
      const v = 6.4 - i * .37, speed = 7.7 - i * .57;
      const mid = i === 1 ? 23.7 : -2.8 - i * .4;
      const z = (i === 1 ? 139.7 : 145 + i) + .47 * sin(pass * 2.67);
      const scale = i === 2 ? .76 : 1.02;
      const x = mid + dir * speed * (age - v / gravity);
      leap(t, x, z, age, v, dir * PI / 2, speed, dir * .17, scale, diveAt(x, z, false));
      for (let k = 0; k < 2; ++k) {
        const u = mid + dir * speed * ((k * 2 - 1) * v / gravity);
        const dt = age - k * 2 * v / gravity;
        if (dt >= 0 && dt <= 1.32 && diveAt(u, z, false) < 1) splash(t, u, z, dt, scale);
      }
    }
  }

  // Three staggered leaps per dolphin, staying outside the outriggers.
  // Contact points stay in world space even if the player turns the ship.
  const hits = Array.from({ length: 6 }, () => ({ x: 0, z: 0, at: -Infinity }));
  function escort(t) {
    const elapsed = t - encounter;
    if (elapsed > 11.5 || elapsed < 0) return;
    const dx = sin(sail.yaw), dz = cos(sail.yaw);
    for (let i = 0; i < 3; i++) {
      const cycle = elapsed - .26 - i * .52;
      const jump = Math.min(2, Math.floor((cycle + .26) / 3.55));
      if (jump < 0) continue;
      const age = cycle - 3.55 * jump;
      const dir = i === 1 ? 1 : -1;
      const scale = i === 2 ? .87 : 1.22 - i * .1;
      const v = 7.56 - i * .35;
      const turn = cycle * 1.76 + i * .9;
      const across = dir * ((i === 2 ? 12.7 : 8.6) + 1.75 * cos(turn));
      const along = 3.1 + 4.5 * sin(cycle * 2 * PI / 3.55 - .64) - i * 1.55;
      let x = vessel.x + across * dz + along * dx;
      const z = vessel.z - across * dx + along * dz;
      let depth = Math.max(0, 5 - sail.speed);
      if (channel && z > channel.z0 - 16 && z < channel.z1 + 16) {
        // Navigation buoys are soft markers, so they have no physics hull.
        // Guide the calf away from the light, or dive if a turn closes the gap.
        const buoyZ = channel.z0 + Math.round((z - channel.z0) / channel.step) * channel.step;
        const buoyX = channel.x + Math.sign(x - channel.x) * channel.half;
        const offset = Math.abs(x - buoyX);
        const avoid = Math.max(0, 1 - ((z - buoyZ) / 16) ** 2);
        if (i === 2) x += Math.sign(vessel.x - buoyX) * Math.max(0, 4.1 - offset) * avoid ** 2;
        depth += Math.max(0, 5 - hypot(x - buoyX, z - buoyZ)) * 1.9;
      }
      depth += diveAt(x, z, true);
      const yaw = sail.yaw - dir * .49 * sin(turn);
      leap(t, x, z, age, v, yaw, 8.5 + sail.speed * .2, dir * .28 * cos(turn), scale, depth);
      const fade = Math.max(0, Math.min(1, (10.4 - elapsed) * 1.8, 1 - depth * .4));
      const air = Math.max(0, Math.min(1, age * (2 * v / gravity - age) * 1.6));
      trail(i, t, x, z, fade * (.86 - .79 * air));
      for (let k = 0; k < 2; k++) {
        const dt = age - k * 2 * v / gravity;
        const hit = hits[i * 2 + k];
        if (dt >= 0 && dt < .16 && t - hit.at > .5) {
          hit.at = depth < 1 ? t - dt : -Infinity;
          hit.x = x - dt * dx * (sail.speed + 6.5);
          hit.z = z - dt * dz * (sail.speed + 6.5);
        }
        if (hit.at >= encounter) splash(t, hit.x, hit.z, t - hit.at, scale);
      }
    }
  }
  function flock(t, x, z, rx, rz, offset) {
    for (let j = 0; j < 6; j++) {
      const a = t * 0.235 + offset + j * 0.19 + 0.045 * cos(j * 3 + t * 0.42);
      const b = rx + 7 + sin(j * 3.71) * 5,
        d = rz + 6 + cos(j) * 4;
      const px = x + b * sin(a), pz = z + d * cos(a);
      const lift = vessel.y * 5.8 * Math.max(0, 1 - ((px - vessel.x) ** 2 + (pz - vessel.z) ** 2) / 625);
      pivot.position.set(px, 11.8 + 2.4 * sin(a * 2 + j) + j * .64 + lift, pz);
      pivot.rotation.set(
        -0.1 * cos(a * 2 + j),
        atan2(b * cos(a), -d * sin(a)),
        0.24 + 0.21 * sin(a * 3 + j),
        "YXZ",
      );
      pivot.scale.setScalar(0.92 + 0.13 * (j % 3));
      place(birds);
      const flap =
        0.05 + 0.51 * sin(t * 11 + j * 2) * Math.max(0, sin(t * 1.55 + j));
      attach(left, -0.06, 0.02, 0, 0, -flap);
      attach(right, 0.06, 0.02, 0, 0, flap);
    }
  }
  return function update(time, camera, active) {
    root.visible = !!active;
    if (!active) return;
    const t = reduced ? 2.31 : time;
    const p = camera.position;
    for (const mesh of root.children) mesh.count = 0;
    waterTime.value = time;
    motion.value = t;
    harbour(time, p);
    waterline(p);
    shoals(time, p);
    if (!reduced) escort(t);
    for (let i = 0; i < coves.length; i++) {
      const [x, z, rx, rz] = coves[i];
      const range = (p.x - x) ** 2 + (p.z - z) ** 2 + p.y * p.y;
      if (range > 245 * 245) continue;
      flock(t, x, z, rx, rz, i * 2.73);
      if (!reduced && range < 165 * 165) {
        if (i) school(t, x, z, rx, rz, i * 1.37);
        else harbourPod(t);
      }
    }
    for (const mesh of root.children) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true;
    }
  };
}
