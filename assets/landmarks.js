// Pixel coordinates in the uncropped 1672 × 941 paintings. On tall screens
// we can use another part of the same landmark (e.g. a lower mountain peak).
const lights = {
  home: [
    ["tree", "Orbital observatory", 970, 476, 1009, 493],
    ["fair", "Fairground", 1136, 567],
    ["mountain", "Sled mountain", 1603, 304, 1474, 435],
    ["statue", "About me", 1361, 459, 1352, 455],
  ],
  baratie: [
    ["baratie/bridge", "Chart room", 1053, 397, 1134, 468],
    ["baratie/market", "Market Quay", 1261, 616],
    ["baratie/lantern", "Lighthouse", 1509, 383, 1228, 442],
    ["statue", "About me", 1415, 429, 1372, 436],
  ],
  blue: [
    ["blue/reef", "Shipwreck", 824, 599, 1033, 608],
    ["blue/garden", "Coral garden", 983, 713, 1093, 694],
    ["blue/club", "Dive club", 1178, 569],
    ["statue", "About me", 1414, 420, 1360, 410],
  ],
  heavens: [
    ["heavens/market", "Lantern Row", 909, 578, 1031, 607],
    ["heavens/dojo", "Training hall", 1085, 476, 1157, 485],
    ["heavens/roof", "Sky deck", 1095, 332, 1281, 358],
    ["statue", "About me", 1420, 463, 1340, 449],
  ],
};

export function nearbyLinks(id) {
  return lights[id]
    .filter(([route]) => route !== "statue")
    .map(([route, label]) => [route, label]);
}

export function paintingLights(coast, art) {
  const layer = document.createElement("nav");
  layer.id = "landmarks";
  layer.setAttribute("aria-label", "Places in the painting");
  coast.querySelector(".identity").after(layer);
  const whale = coast.querySelector("#whale");
  const buttons = lights.home.map((_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.style.setProperty("--delay", -0.92 * index + "s");
    button.append(document.createElement("span"));
    layer.append(button);
    return button;
  });
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
  function layout() {
    const { clientWidth: w, clientHeight: h } = coast;
    if (!w || !h) return;
    const portrait = w / h <= 1;
    const scale = Math.max(w / 1672, h / 941);
    const [fx, fy] = getComputedStyle(art)
      .objectPosition.split(" ")
      .map((p) => parseFloat(p) / 100);
    const left = (w - 1672 * scale) * fx,
      top = (h - 941 * scale) * fy;
    // Consider neighbouring edges in both directions, so a light can sit
    // beside the Read button instead of being pushed under the footer.
    const avoid = Array.from(
      coast.querySelectorAll(
        ".identity h1,.invitation button,.mast,.shore,.voyage",
      ),
    )
      .filter((node) => node.offsetWidth)
      .map((node) => node.getBoundingClientRect());
    // The whale swims in the middle of its transparent canvas. Keep that
    // part tappable even when the air above the tower gets very narrow.
    if (!whale.hidden) {
      const r = whale.getBoundingClientRect();
      avoid.push({
        left: r.left + r.width * 0.29,
        right: r.right - r.width * 0.32,
        top: r.top + r.height * 0.34,
        bottom: r.bottom - r.height * 0.34,
      });
    }
    function nearest(px, py) {
      const gap = 24;
      const xs = [clamp(px, 25, w - 25)],
        ys = [clamp(py, 58, h - 60)];
      for (const r of avoid) {
        xs.push(r.left - gap, r.right + gap);
        ys.push(r.top - gap, r.bottom + gap);
      }
      let best = Infinity,
        point = [xs[0], ys[0]];
      for (const x of xs)
        for (const y of ys) {
          if (x < 24 || x > w - 24 || y < 50 || y > h - 48) continue;
          const distance = (x - px) ** 2 + (y - py) ** 2;
          if (
            distance >= best ||
            avoid.some(
              (r) =>
                x > r.left - gap + 0.1 &&
                x < r.right + gap - 0.1 &&
                y > r.top - gap + 0.1 &&
                y < r.bottom + gap - 0.1,
            )
          )
            continue;
          best = distance;
          point = [x, y];
        }
      return point;
    }
    lights[coast.dataset.place].forEach(([route, name, px, py, tx, ty], i) => {
      const button = buttons[i];
      button.dataset.route = route;
      button.setAttribute("aria-label", name);
      button.firstChild.textContent = name;
      const tall = portrait && tx !== undefined;
      const [x, y] = nearest(
        left + (tall ? tx : px) * scale,
        top + (tall ? ty : py) * scale,
      );
      avoid.push({ left: x - 22, right: x + 22, top: y - 22, bottom: y + 22 });
      button.style.left = x + "px";
      button.style.top = y + "px";
      button.style.setProperty("--shift", clamp(0, 85 - x, w - x - 85) + "px");
    });
  }
  const size = new ResizeObserver(layout);
  size.observe(coast);
  size.observe(coast.querySelector(".identity"));
  size.observe(whale);
  layout();
  return layout;
}
