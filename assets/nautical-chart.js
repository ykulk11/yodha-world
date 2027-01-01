// North is world -Z, east is +X. Derive the shoreline and obstacles from
// exactly the same floor plan used by the character controller.
const ink = "#061d34",
  ivory = "#fff0cd",
  pi = Math.PI;
const colors = { door: "#72e9fa", find: "#ffda85" };
const names = {
  "blue/ground": [
    [0, 0, "Dive club"],
    [-24,0,"Aquarium"],
    [25,-3,"Rescue"],
    [0, -40, "Tide gate"],
    [36, 13, "East pier"],
    [0, 40, "Landing"],
  ],
  "blue/reef": [
    [-25, -17, "Grotto"],
    [0, -19, "Wreck"],
    [25, -5, "Coral garden"],
    [0, 12, "Descent"],
  ],
  "heavens/ground": [
    [-53, 24, "Lantern Row"],
    [0, 0, "Arena"],
    [42, 0, "Express"],
    [0, 82, "Landing"],
  ],
  "heavens/dojo": [
    [0, -5, "Training mat"],
    [-10, 0, "Gallery"],
  ],
  "heavens/roof": [
    [0, -14, "Catwalk"],
    [0, -19, "Lookout"],
    [0, 0, "Sky deck"],
  ],
  "baratie/ground": [
    [0, 2, "Dining ship"],
    [-21,0,"Salon"],
    [34, 24, "Market Quay"],
    [0, 42, "Harbour"],
    [33, -18, "Lighthouse"],
  ],
  "baratie/lantern": [[33, -15, "Lantern"]],
  "baratie/bridge": [
    [0, 5, "Helm"],
    [-21,0,"Gallery"],
    [0, -3, "Chart room"],
  ],
};

export function drawChart(canvas, spot, plan, player, numbers, target) {
  canvas.width = canvas.height = 1080;
  const g = canvas.getContext("2d"),
    { walk, colliders } = plan.area,
    wet = plan.id === "reef";
  const px = player.position.x - spot.x,
    pz = player.position.z - spot.z;
  let l = px,
    r = px,
    t = pz,
    b = pz;
  for (const q of walk) {
    const x = q.x - spot.x,
      z = q.z - spot.z;
    const c = Math.abs(Math.cos(q.rot || 0)),
      s = Math.abs(Math.sin(q.rot || 0));
    const w = q.r ?? (c * q.w + s * q.d) / 2,
      d = q.r ?? (s * q.w + c * q.d) / 2;
    l = Math.min(l, x - w);
    r = Math.max(r, x + w);
    t = Math.min(t, z - d);
    b = Math.max(b, z + d);
  }
  const scale = 852 / Math.max(1, r - l, b - t);
  const X = (x) => 540 + (x - (l + r) / 2) * scale,
    Y = (z) => 534 + (z - (t + b) / 2) * scale;
  const a = X(px),
    d = Y(pz);
  const interval =
    [1, 2, 5, 10, 20, 50, 100].find((n) => n * scale >= 96) || 100;
  const cell = interval * scale;
  function circle(x, y, r, color, rim, w = 3) {
    g.beginPath();
    g.arc(x, y, r, 0, pi * 2);
    g.fillStyle = color;
    g.fill();
    if (rim) {
      g.strokeStyle = rim;
      g.lineWidth = w;
      g.stroke();
    }
  }
  function line(x, y, u, v, col, w) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.strokeStyle = col;
    g.lineWidth = w;
    g.stroke();
  }
  function text(label, x, y, font, color = ivory, border = 7) {
    g.font = font;
    g.textAlign = "center";
    g.textBaseline = "middle";
    if (border) {
      g.lineWidth = border;
      g.strokeStyle = ink;
      g.strokeText(label, x, y);
    }
    g.fillStyle = color;
    g.fillText(label, x, y);
  }
  function trace(items) {
    const p = new Path2D();
    for (const q of items) {
      const x = X(q.x - spot.x),
        y = Y(q.z - spot.z);
      if (q.r) {
        p.moveTo(x + q.r * scale, y);
        p.arc(x, y, q.r * scale, 0, pi * 2);
      } else {
        const c = Math.cos(q.rot || 0),
          s = Math.sin(q.rot || 0);
        const w = Math.max(scale * q.w, 3) / 2,
          h = Math.max(scale * q.d, 3) / 2;
        p.moveTo(x - w * c - h * s, y + w * s - h * c);
        for (const [u, v] of [
          [w, -h],
          [w, h],
          [-w, h],
        ])
          p.lineTo(x + u * c + v * s, y - u * s + v * c);
      }
      p.closePath();
    }
    return p;
  }
  const shore = trace(walk),
    walls = trace(colliders);
  g.lineCap = g.lineJoin = "round";
  const deep = g.createRadialGradient(440, 420, 105, 540, 540, 780);
  deep.addColorStop(0, "#104360");
  deep.addColorStop(1, "#04142c");
  g.fillStyle = deep;
  g.fillRect(0, 0, 1080, 1080);
  // Repeated strokes around the compound coast form the sounding contours.
  for (const [width, color] of [
    [314, "#1b4860"],
    [310, "#0d324e"],
    [217, "#28607a"],
    [214, "#0f3b58"],
    [139, "#2a6a80"],
    [136, "#124762"],
    [83, "#347e8c"],
    [80, "#165467"],
    [43, "#4c9c9c"],
    [39, "#1e6976"],
    [13, "#77b8aa"],
    [8, wet ? "#93d6cc" : "#ffe6af"],
  ]) {
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke(shore);
  }
  const fill = g.createLinearGradient(75, 62, 875, 980);
  fill.addColorStop(0, wet ? "#116076" : "#7f957b");
  fill.addColorStop(0.56, wet ? "#0c455d" : "#a5ae88");
  fill.addColorStop(1, wet ? "#145970" : "#8f9272");
  g.fillStyle = fill;
  g.fill(shore);
  g.beginPath();
  for (let j = -3; j < 65; j++)
    for (let i = 0; i <= 90; i++) {
      const x = i * 12,
        y =
          j * 18 +
          7 * Math.sin(0.012 * x + j * 0.35) +
          4 * Math.cos(0.021 * x - j * 0.52);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
  g.lineWidth = 1.5;
  g.strokeStyle = "#bbfaff15";
  g.stroke();
  g.save();
  g.clip(shore);
  g.fillStyle = wet ? "#092d47" : "#334957";
  g.fill(walls);
  g.strokeStyle = wet ? "#5ba9af" : "#f3dbaa";
  g.lineWidth = 2;
  g.stroke(walls);
  g.restore();
  for (const axis of [0, 1]) {
    const origin = axis ? Y(0) : X(0);
    for (
      let i = origin - Math.floor(origin / cell) * cell;
      i < 1055;
      i += cell
    ) {
      if (i < 25) continue;
      const at = (n) => (axis ? [n, i] : [i, n]);
      line(...at(24), ...at(1056), "#cbf2f029", 1.8);
      for (const p of [24, 1045]) line(...at(p), ...at(p + 11), "#f7deaa9c", 2);
    }
  }
  g.strokeStyle = "#d4ce9d8c";
  g.lineWidth = 2;
  g.strokeRect(24, 24, 1032, 1032);

  // If two marks coincide, offset the number and draw a short leader to
  // its true position. Never cover the player or compass with a label.
  const occupied = [
    [a, d, 42, 42],
    [966, 114, 95, 110],
    [75 + cell / 2, 985, cell / 2 + 35, 65],
  ];
  if (target) occupied.push([945, 1004, 85, 33]);
  const fits = (x, y, w, h) =>
    x - w > 29 &&
    y - h > 29 &&
    x + w < 1051 &&
    y + h < 1051 &&
    occupied.every(
      ([u, v, f, j]) => Math.abs(x - u) >= f + w || Math.abs(y - v) >= j + h,
    );
  const pins = plan.places
    .filter((p) => numbers.has(p))
    .map((p) => {
      const u = X(p.x),
        v = Y(p.z);
      let x = u,
        y = v;
      search: for (let r = 0; r <= 220; r += 22)
        for (let i = 0; i < 16; i++) {
          const ix = u + r * Math.cos((i * pi) / 8),
            iy = v + r * Math.sin((i * pi) / 8);
          if (fits(ix, iy, 39, 39)) {
            x = ix;
            y = iy;
            break search;
          }
        }
      occupied.push([x, y, 39, 39]);
      return { p, u, v, x, y };
    });
  if (target) {
    line(a, d, X(target.x), Y(target.z), "#082637bb", 10);
    g.setLineDash([13, 15]);
    line(a, d, X(target.x), Y(target.z), ivory, 4);
    g.setLineDash([]);
  }
  const italic = "italic 38px Georgia, serif";
  for (const [u, v, name] of names[spot.id + "/" + plan.id] || []) {
    g.font = italic;
    const w = g.measureText(name).width / 2 + 9;
    for (const [dx, dy] of [
      [0, 0],
      [0, -60],
      [0, 60],
      [w + 32, 0],
      [-w - 32, 0],
      [0, -102],
      [0, 102],
    ]) {
      const x = X(u) + dx,
        y = Y(v) + dy;
      if (!fits(x, y, w, 24)) continue;
      text(name, x, y, italic);
      occupied.push([x, y, w, 24]);
      break;
    }
  }
  for (const { p, x, y, u, v } of pins) {
    const color = colors[p.type] || ivory;
    if (x !== u || y !== v) {
      line(u, v, x, y, ink, 8);
      line(u, v, x, y, color, 3);
      circle(u, v, 5, color, ink);
    }
    if (target === p) circle(x, y, 42, ink, ivory, 4);
    circle(x, y, 33, color, ink, 6);
    text(numbers.get(p), x, y + 2, "bold 38px Arial,sans-serif", ink, 0);
  }
  g.save();
  g.translate(a, d);
  g.rotate(player.cameraHeading || 0);
  circle(0, 0, 40, "#094363", "#7fe4e3");
  g.beginPath();
  g.moveTo(0, -32);
  g.lineTo(22, 22);
  g.lineTo(0, 12);
  g.lineTo(-22, 22);
  g.closePath();
  g.fillStyle = "#fffcf4";
  g.fill();
  g.restore();
  // Compass rose with a split north needle and quarter winds.
  g.save();
  g.translate(966, 139);
  circle(0, 0, 52, "#08233dda", ivory, 2);
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? 34 : i ? 53 : 60;
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -r);
      g.lineTo(side * 11, 0);
      g.fillStyle =
        side > 0 ? "#3c677b" : i === 0 ? "#ffba86" : i % 2 ? "#80bdc0" : ivory;
      g.fill();
    }
    g.rotate(pi / 4);
  }
  g.restore();
  text("N", 966, 57, "bold 36px Georgia,serif");
  line(64, 1011, 64 + cell, 1011, ink, 14);
  line(64, 1011, 64 + cell, 1011, ivory, 8);
  for (const x of [64, 64 + cell * 0.5, 64 + cell])
    line(x, 1000, x, 1020, ivory, 4);
  text(interval + " m", 64 + cell * 0.5, 973, "bold 32px Arial,sans-serif");
  if (target)
    text(
      Math.round(Math.hypot(target.x - px, target.z - pz)) + " m",
      943,
      1007,
      "bold 36px Arial,sans-serif",
      colors[target.type],
    );
}
