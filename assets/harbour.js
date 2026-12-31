// The jetty runs north from the arrival point (1, 133) towards the tree.
// Keep both the model and its interaction in the same coordinate frame.
export const instrument = { x: -1.15, y: 2.12, z: 127.8, radius: 3.15 };
export const office = { x: 3.1, z: 107.05, radius: 3.5 };

const { PI, sin, cos } = Math;
const sides = [-1, 1];
const snow = 0xf1f8ff,
  pine = 0x165255,
  spruce = 0x0c3643;
const timber = 0x77412c,
  cedar = 0xa05a39,
  rope = 0xeac391;
const brass = 0xf6b853,
  bronze = 0xae6430,
  cream = 0xffedc4;
const amber = 0xffad48,
  aqua = 0x8affef,
  iron = 0x162631;

// Add static parts to the pier's three existing material batches. Even the
// lanterns and the scale on the instrument need no individual draw calls.
export function buildHarbour(pier, { box, post, rod, point, Ring, Sphere }) {
  const { paint, metal, glow, collide } = pier;
  function beam(a, b, r, ink, material = paint) {
    material.add(rod(point(...a), point(...b), r, 6), ink);
  }
  function ball(x, y, z, rx, ry, rz) {
    return new Sphere(1, 8, 5).scale(rx, ry, rz).translate(x, y, z);
  }
  function hoop(x, y, z, radius, gauge, tilt = 0, twist = 0) {
    return new Ring(radius, gauge, 6, 36)
      .rotateX(tilt)
      .rotateZ(twist)
      .translate(x, y, z);
  }

  function lantern(x, y, z, size) {
    const r = size;
    metal.add(post(r, r * 1.02, 0.4 * r, x, y - r, z, 6), iron);
    glow.add(post(r * 0.83, r * 0.69, r * 1.84, x, y, z, 6), amber, 3, [
      0.18,
      z,
      1.4,
    ]);
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3;
      metal.add(
        post(
          0.015,
          0.015,
          r * 2,
          x + r * 0.8 * sin(a),
          y,
          z + r * 0.8 * cos(a),
          5,
        ),
        iron,
      );
    }
    metal.add(post(0.24 * r, 1.2 * r, r * 0.9, x, y + r * 1.36, z, 6), pine);
    paint.add(post(0.16 * r, r * 1.03, r * 0.77, x, y + r * 1.54, z, 6), snow);
    metal.add(ball(x, y + r * 1.96, z, r * 0.18, r * 0.24, r * 0.18), brass);
  }

  function harbourOffice() {
    const { x, z } = office;
    collide({ type: "box", x, z, w: 3.28, d: 4.18, rot: 0, tall: true });
    paint.add(box(3.24, 2.91, 4.12, x, 1.455, z), spruce);
    for (let n = 0; n < 14; n++) {
      const h = 0.14 + 0.203 * n;
      paint.add(
        box(3.27, 0.182, 4.15, x, h, z),
        n % 3 === 0 ? 0x8e4427 : timber,
      );
    }
    for (const s of sides) {
      const face = z + s * 2.1;
      for (const end of sides) {
        paint.add(box(0.18, 3, 0.18, x + 1.55 * end, 1.52, z + s * 2.01), pine);
      }
      // Broad divided windows and a round attic light beneath the gable.
      paint.add(box(2.61, 1.46, 0.115, x, 1.74, face), spruce);
      glow.add(box(2.46, 1.26, 0.05, x, 1.74, face + s * 0.068), 0xff9e36, 2.1);
      for (let n = -2; n <= 2; n++) {
        paint.add(
          box(0.055, 1.36, 0.09, x + 0.613 * n, 1.74, face + s * 0.12),
          cream,
        );
      }
      for (const y of [1.08, 1.9, 2.4])
        paint.add(box(2.57, 0.065, 0.1, x, y, face + s * 0.12), pine);
      paint.add(box(2.87, 0.14, 0.26, x, 1, face + s * 0.11), cedar);
      paint.add(box(2.89, 0.08, 0.24, x, 1.09, face + s * 0.166), snow);
      for (let j = 0; j < 9; j++)
        paint.add(
          box(
            3.25 - j * 0.34,
            0.142,
            0.15,
            x,
            2.94 + j * 0.14,
            face - s * 0.094,
          ),
          pine,
        );
      const port = face + s * 0.055;
      metal.add(hoop(x, 3.36, port, 0.36, 0.05), brass);
      glow.add(ball(x, 3.36, port, 0.33, 0.33, 0.04), amber, 2.7);
      for (const spin of [0, PI / 2])
        metal.add(
          box(0.04, 0.66, 0.058, x, 3.36, port + s * 0.045, 0, 0, spin),
          spruce,
        );
      // Two banks of packed snow, copper fascia and exposed timber rafters.
      const slope = -s * 0.673;
      paint.add(
        box(2.65, 0.23, 4.94, x + s * 0.99, 3.51, z, 0, 0, slope),
        pine,
      );
      paint.add(
        box(2.72, 0.245, 5.02, x + s * 1.08, 3.711, z, 0, 0, slope),
        snow,
      );
      for (const dz of [-2.46, 2.46])
        metal.add(
          box(2.64, 0.1, 0.08, x + s * 0.99, 3.46, z + dz, 0, 0, slope),
          brass,
        );
      for (let j = 0; j < 10; j++) {
        const zz = z - 2.18 + j * 0.48;
        const length = 0.12 + 0.23 * (0.5 + 0.5 * sin(73 * j + s));
        paint.add(
          post(0.047, 0.004, length, x + 2.018 * s, 2.782 - length / 2, zz, 5),
          0xb2e6f7,
        );
        glow.add(ball(x + 2 * s, 2.73, zz, 0.054, 0.065, 0.054), amber, 2.2);
      }
    }
    paint.add(box(0.49, 1.58, 0.56, x + 0.84, 4.04, z - 0.84), 0x74372a);
    metal.add(box(0.66, 0.15, 0.74, x + 0.84, 4.82, z - 0.84), iron);
    paint.add(box(0.66, 0.08, 0.74, x + 0.84, 4.935, z - 0.84), snow);
    // Left side faces the clear walking lane.
    const door = x - 1.694;
    paint.add(box(0.135, 2.47, 1.19, door, 1.235, z + 0.62), pine);
    glow.add(box(0.066, 0.8, 0.87, door - 0.078, 1.78, z + 0.62), amber, 1.92);
    metal.add(ball(door - 0.098, 1.11, z + 1, 0.085, 0.085, 0.085), brass);
    for (const dz of [-1.55, -0.83])
      glow.add(box(0.06, 1.12, 0.63, door, 1.7, z + dz), amber, 1.82);
    metal.add(box(0.64, 0.078, 0.09, door - 0.22, 2.61, z + 1.62), iron);
    lantern(door - 0.48, 2.12, z + 1.62, 0.21);
    // Life ring, lashed to the lower front wall.
    for (let i = 0; i < 8; i++)
      paint.add(
        new Ring(0.348, 0.097, 6, 6, PI / 4)
          .rotateZ((i * PI) / 4 - PI / 8)
          .translate(x, 0.52, z + 2.24),
        i % 2 ? 0xf04a27 : cream,
      );
  }

  function armillary() {
    const { x, y, z } = instrument;
    collide({ type: "circle", x, z, r: 0.63 });
    paint.add(post(0.69, 0.8, 0.18, x, 0.09, z, 12), spruce);
    metal.add(post(0.6, 0.7, 0.1, x, 0.22, z, 12), brass);
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * PI) / 3;
      beam(
        [x + 0.52 * sin(a), 0.23, z + 0.52 * cos(a)],
        [x, 1.18, z],
        0.07,
        bronze,
        metal,
      );
    }
    paint.add(post(0.13, 0.26, 0.99, x, 0.74, z, 12), pine);
    for (const h of [0.43, 0.78, 1.05, 1.16])
      metal.add(post(0.253, 0.257, 0.052, x, h, z, 12), brass);
    metal.add(hoop(x, y, z, 0.956, 0.055), brass, 1.42);
    metal.add(hoop(x, y, z, 0.82, 0.024, 1.04, -0.44), brass, 1.6);
    metal.add(hoop(x, y, z, 0.813, 0.027, -1.05, 0.38), bronze, 1.65);
    glow.add(hoop(x, y, z, 0.889, 0.012), aqua, 1.9, [0.72, 0, 1.6]);
    for (let i = 0; i < 32; i++) {
      const a = (i * PI) / 16;
      const major = i % 4 === 0;
      const xx = x + sin(a) * 0.962,
        yy = y + cos(a) * 0.962;
      metal.add(
        box(0.035, major ? 0.181 : 0.08, 0.13, xx, yy, z, 0, 0, -a),
        brass,
        1.42,
      );
      if (major)
        glow.add(ball(xx, yy, z + 0.078, 0.035, 0.035, 0.035), cream, 2.2);
    }
    metal.add(post(0.045, 0.086, 0.32, x, y + 1.056, z, 8), brass);
    glow.add(ball(x, y + 1.27, z, 0.085, 0.12, 0.085), aqua, 2.4);
    glow.add(hoop(x, 0.286, z, 0.53, 0.016, PI / 2), aqua, 1.6);
  }

  function moorings() {
    const x = -4.57;
    for (let i = 0; i <= 8; i++) {
      const z = 102.5 + i * 4.375;
      paint.add(post(0.165, 0.205, 1.1, x, 0.52, z, 9), timber);
      metal.add(post(0.19, 0.19, 0.11, x, 0.79, z, 9), bronze);
      if (i % 2 === 1) lantern(x, 1.34, z, 0.235);
      else paint.add(ball(x, 1.066, z, 0.2, 0.071, 0.2), snow);
      if (i === 8) continue;
      // Sag each length of rope, leaving the starboard side open for boarding.
      const knot = (t) => [x, 0.86 - 1.52 * t * (1 - t), z + 4.375 * t];
      for (let j = 0; j < 8; j++)
        beam(knot(j / 8), knot((j + 1) / 8), 0.044, rope);
      for (const side of sides) {
        const xx = side * 4.68;
        paint.add(ball(xx, 0.022, z + 2.08, 0.28, 0.072, 2.29), snow);
        paint.add(box(0.085, 0.021, 4.36, side * 4.24, 0.012, z + 2.19), brass);
        for (let j = 0; j < 3; j++)
          paint.add(
            ball(
              xx - side * (0.11 + 0.09 * j),
              0.035,
              z + 0.62 + j * 1.03,
              0.18,
              0.058,
              0.27 + 0.44 * sin(j + 1),
            ),
            snow,
          );
      }
    }
    // Coil near the harbour office.
    for (let i = 0; i < 5; i++)
      paint.add(
        hoop(3.46, 0.065 + i * 0.052, 110, 0.45 - 0.026 * i, 0.039, PI / 2),
        rope,
      );
  }

  harbourOffice();
  armillary();
  moorings();
}

// Aim just above the traveller when facing the tall tree or the lift.
// Fade to the regular walking camera when looking away or leaving the path.
export function winterView(position, yaw) {
  const { x, z } = position;
  const ramp = (d) => {
    const t = Math.max(0, Math.min(1, d));
    return t * t * (3 - 2 * t);
  };
  if (z > 22 && Math.abs(x) < 25)
    return (
      ramp((25 - Math.abs(x)) / 17) *
      ramp((z - 22) / 24) *
      ramp((cos(yaw) - 0.38) / 0.5)
    );
  const lift = Math.hypot(x - 72, z + 99);
  return ramp((30 - lift) / 23) * ramp((cos(yaw + 0.63) - 0.35) / 0.55);
}
