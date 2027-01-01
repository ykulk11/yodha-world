// A short trail of stars, and a different constellation in each painting.
// No animation loop. Each piece fades on its own, with a fixed node budget.
const patterns = {
  home: [
    [-74, -8],
    [-54, -24],
    [-14, -23],
    [25, -4],
    [50, -7],
    [65, -25],
    [66, -2],
    [78, 12],
    [50, 1],
    [12, 11],
    [-3, 27],
    [-9, 15],
    [-43, 15],
    [-74, -8],
  ],
  baratie: [
    [-61, 9],
    [53, 9],
    [33, 28],
    [-45, 28],
    [-61, 9],
    [0, 9],
    [0, -52],
    [-41, -3],
    [0, -3],
    [10, -3],
    [10, -38],
    [43, -3],
    [10, -3],
  ],
  blue: [
    [-78, -18],
    [-35, -14],
    [-12, -25],
    [0, -18],
    [13, -25],
    [35, -14],
    [78, -18],
    [22, 12],
    [0, 21],
    [-22, 12],
    [-78, -18],
    [-22, 12],
    [0, 21],
    [1, 34],
    [17, 53],
  ],
  heavens: [
    [-28, 54],
    [-7, -9],
    [-27, -15],
    [-27, -24],
    [-6, -31],
    [0, -60],
    [6, -31],
    [27, -24],
    [27, -15],
    [7, -9],
    [28, 54],
    [0, 36],
    [-28, 54],
  ],
};
export function starlight(coast) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const field = document.createElement("div");
  field.id = "starlight";
  field.setAttribute("aria-hidden", "true");
  coast.prepend(field);
  let prev, down;
  function addStar(x, y, from, bold) {
    const star = document.createElement("i");
    star.style.left = x + "px";
    star.style.top = y + "px";
    if (bold) star.className = "bright";
    if (from) {
      const dx = from[0] - x,
        dy = from[1] - y;
      star.style.width = Math.hypot(dx, dy) + "px";
      star.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
    }
    if (field.childElementCount >= 36) field.firstChild.remove();
    field.append(star);
  }
  field.addEventListener("animationend", (e) => e.target.remove());
  coast.addEventListener("pointerdown", (e) => {
    if (
      !e.isPrimary ||
      e.target.closest("button,nav,footer,.mast") ||
      e.button !== 0
    )
      return;
    down = [e.clientX, e.clientY];
    prev = null;
  });
  coast.addEventListener("pointermove", (e) => {
    if (
      coast.matches(".no-stars,.paused") ||
      reduced.matches ||
      !e.isPrimary ||
      e.target.closest("button,nav,footer,.mast") ||
      e.pointerType === "touch"
    )
      return;
    const x = e.clientX,
      y = e.clientY,
      t = e.timeStamp;
    const drag = down && e.buttons;
    const distance = prev ? Math.hypot(prev[0] - x, prev[1] - y) : Infinity;
    if (prev && (t - prev[2] < 45 || distance < (drag ? 28 : 72))) return;
    addStar(
      x,
      y,
      prev && t - prev[2] < 420 && distance < 190 ? prev : null,
      drag,
    );
    prev = [x, y, t];
  });
  coast.addEventListener("pointerup", (e) => {
    if (coast.matches(".no-stars,.paused") || !down || !e.isPrimary) return;
    const distance = Math.hypot(down[0] - e.clientX, down[1] - e.clientY);
    down = null;
    if (distance > 10 || e.target.closest("button")) return;
    let last = null;
    const scale = Math.min(innerWidth / 540, 1.13);
    for (const [dx, dy] of patterns[coast.dataset.place]) {
      const x = e.clientX + dx * scale,
        y = e.clientY + dy * scale;
      addStar(x, y, last, true);
      last = [x, y];
    }
    prev = null;
  });
  function clear() {
    down = prev = null;
    field.replaceChildren();
  }
  coast.addEventListener("pointercancel", () => {
    down = prev = null;
  });
  coast.addEventListener("pointerleave", () => {
    down = prev = null;
  });
  new MutationObserver(clear).observe(coast, {
    attributes: true,
    attributeFilter: ["inert", "data-place", "class", "data-view"],
  });
}
