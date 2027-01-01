import { waterView } from "./underwater.js";
import { drawChart } from "./nautical-chart.js";

const byId = (id) => document.getElementById(id);
const colors = { find: "#ffda8b", door: "#6ee9f7" };
const icon = { find: "✦", door: "↕" };
const logKey = "yodha:logbook:1";
const touch = matchMedia("(pointer: coarse)").matches;
const swimTip = touch
  ? "Hold ↑ or ↓ to change depth. Swim to a blue marker to surface."
  : "Rise with Space and dive with C. Swim to a blue marker to surface.";
const arrivals = {
  baratie:
    "Through the restaurant to the bridge. Right at the gangway for the market.",
  blue: "Walk through the dive shop to the tide gate, or go right for the east pier.",
  heavens:
    "The lift is inside the arena on the right. Lantern Row is left of the plaza.",
};
function pin(T, symbol, color) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  g.translate(64, 62);
  g.fillStyle = "#071d3fea";
  g.strokeStyle = color;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(0, 0, 40, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "bold 53px Georgia, serif";
  g.fillStyle = color;
  g.fillText(symbol, 0, 4);
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  return new T.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
}
export function journal({
  T,
  spots,
  scene,
  stage,
  actor,
  state,
  player,
  camera,
  move,
  fly,
  click,
  reduced,
}) {
  const water = waterView(T, scene, stage, actor);
  const book = byId("chart"),
    chip = byId("local-map"),
    note = byId("field-note"),
    beam = byId("direction"),
    buoy = byId("depth-keys");
  const images = Object.fromEntries(
    Object.keys(icon).map((type) => [type, pin(T, icon[type], colors[type])]),
  );
  const checked = pin(T, "✓", "#a1edcb");
  let found = {};
  try {
    const saved = JSON.parse(localStorage.getItem(logKey))?.found;
    if (saved && typeof saved === "object" && !Array.isArray(saved)) found = saved;
  } catch {}
  const read = p => p.type === "find" && found[p.id] === true;
  const marker = new T.Vector3();
  let here = null,
    plan = null,
    goal = null,
    expires = 0,
    active = false;
  const isVisible = () =>
    state.mode === "walk" && !state.busy && !state.riding && here;
  function notice(label, text, seconds = 6) {
    note.firstElementChild.textContent = label;
    note.querySelector("p").textContent = text;
    byId("look-through").hidden = true;
    note.hidden = false;
    expires = state.now + seconds;
  }
  function logItems(spot) {
    return Object.values(spot.plans)
      .flatMap((p) => p.places)
      .filter((a) => a.type === "find");
  }
  function stop() {
    goal = null;
    beam.hidden = true;
  }
  function use(p) {
    if (!isVisible() || book.open) return;
    click();
    if (goal === p) stop();
    if (p.type === "door") return move(p.to, p.tx, p.tz, p.yaw);
    if (!read(p)) {
      found[p.id] = true;
      p.sprite.material = checked;
      try { localStorage.setItem(logKey, JSON.stringify({ found })); } catch {}
    }
    notice(p.title, p.body, 10);
    if (p.id === "heavens/roof/scope") byId("look-through").hidden = false;
  }
  for (const spot of Object.values(spots)) {
    for (const pl of Object.values(spot.plans)) {
      for (const point of pl.places) {
        point.onUse = () => use(point);
        const sprite = (point.sprite = new T.Sprite(
          read(point) ? checked : images[point.type],
        ));
        sprite.name = "Marker • " + point.label;
        sprite.visible = false;
        sprite.position.set(point.x, 1.8, point.z);
        pl.root.add(sprite);
      }
    }
  }
  function leave() {
    water.surface();
    if (plan) {
      if (plan.id !== "ground") plan.root.visible = false;
      for (const p of plan.places) p.sprite.visible = false;
      if (plan.area.swim) plan.area.swim.up = plan.area.swim.down = false;
      stage.renderer.shadowMap.needsUpdate = true;
    }
    if (book.open) book.close();
    stop();
    active = false;
    chip.hidden = note.hidden = buoy.hidden = true;
    document.body.classList.remove("in-district");
    here = plan = null;
    state.layer = null;
  }
  function enter(spot, id = "ground") {
    const prior = here,
      previous = plan,
      tracked = goal;
    leave();
    if (!spot) return;
    here = spot;
    plan = here.plans[id];
    state.layer = id;
    here.group.visible = plan.root.visible = true;
    if (plan.area.swim) water.dive(here);
    if (prior === here && tracked && tracked.floor !== previous?.id)
      goal = tracked;
    chip.querySelector("span").textContent = plan.label;
    chip.setAttribute("aria-label", "Open map · " + plan.label);
    chip.title = here.title + " · Open island map (M)";
    // Leave the panorama unobstructed on the Sky Deck. Its map chip
    // already shows the level, and the telescope has its own marker.
    if (id !== "ground" && id !== "roof")
      notice(
        plan.label,
        plan.area.swim
          ? swimTip
          : id === "dojo"
            ? "The trophy gallery is on the left. Take the lift across the hall for a view from the roof."
            : "Gold stars mark local stories. Blue arrows lead back.",
        6,
      );
  }
  function routeTo(point) {
    if (!point || !plan) return null;
    if (point.floor === plan.id) return point;
    let queue = [{ id: plan.id }],
      seen = new Set([plan.id]);
    while (queue.length) {
      const step = queue.shift();
      const links = here.plans[step.id].places.filter((p) => p.to);
      links.sort(
        (a, b) =>
          Math.hypot(a.tx - point.x, a.tz - point.z) -
          Math.hypot(b.tx - point.x, b.tz - point.z),
      );
      for (const p of links) {
        if (p.to === point.floor) return step.first || p;
        if (!seen.has(p.to)) {
          seen.add(p.to);
          queue.push({ id: p.to, first: step.first || p });
        }
      }
    }
    return null;
  }
  function display() {
    byId("chart-island").textContent = here.title;
    byId("chart-level").textContent = plan.label;
    const stories = logItems(here);
    byId("chart-status").textContent =
      here.series + " · " + stories.filter(read).length + "/" + stories.length + " stories read";
    byId("chart-clue").textContent =
      plan.id === "ground"
        ? arrivals[here.id]
        : plan.area.swim
          ? swimTip
          : "Blue arrows connect floors. " + (touch ? "Tap Use near a marker." : "Press E near a marker.");
    const target = routeTo(goal);
    const rows = byId("chart-list");
    rows.replaceChildren();
    const local = plan.places.filter((p) => p.type === "door");
    const entries = [...local, ...stories];
    const numbers = new Map();
    entries.forEach((p, i) => {
      const current = p === goal;
      const row = document.createElement("button");
      const tag = document.createElement("b"),
        label = document.createElement("span"),
        desc = document.createElement("small");
      row.style.setProperty("--key", colors[p.type]);
      tag.textContent = String(i + 1).padStart(2, "0");
      numbers.set(p, String(i + 1));
      label.textContent = (read(p) ? "✓ " : "") + p.label;
      desc.textContent = p.type === "find"
        ? read(p) ? p.body : p.hint
        : "To " + here.plans[p.to].label;
      label.append(desc);
      const use = document.createElement("strong");
      use.textContent = current ? "Clear" : "Track";
      row.append(tag, label, use);
      row.setAttribute("aria-pressed", String(current));
      row.onclick = () => {
        stop();
        if (!current) goal = p;
        book.close();
        note.hidden = true;
      };
      rows.append(row);
    });
    drawChart(byId("chart-drawing"), here, plan, player, numbers, target);
  }
  function toggle() {
    if (book.open) return book.close();
    if (!isVisible()) return;
    display();
    click();
    book.showModal();
    book.scrollTop = 0;
    byId("chart-list").scrollTop = 0;
  }
  book.addEventListener("close", () =>
    byId("c").focus({ preventScroll: true }),
  );
  byId("chart-close").onclick = toggle;
  byId("chart-return").onclick = () => {
    book.close();
    const pos = here.dock.land.pos;
    move("ground", pos.x - here.x, pos.z - here.z, Math.PI);
  };
  byId("chart-ride").onclick = () => {
    book.close();
    fly();
  };
  chip.onclick = toggle;
  window.addEventListener(
    "keydown",
    (e) => {
      if (book.open) {
        if (e.key === "Escape" || e.key.toLowerCase() === "m") {
          e.preventDefault();
          if (!e.repeat) book.close();
        }
        e.stopImmediatePropagation();
      } else if (
        goal &&
        e.key === "Escape" &&
        !byId("guide").open
      ) {
        stop();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  for (const b of buoy.querySelectorAll("button")) {
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      if (plan?.area.swim) plan.area.swim[b.dataset.diving] = true;
    };
    b.onlostpointercapture = () => {
      if (plan?.area.swim) plan.area.swim[b.dataset.diving] = false;
    };
  }
  beam.onclick = stop;
  function bearing(x, z, label) {
    const dx = x + here.x - player.position.x,
      dz = z + here.z - player.position.z;
    const heading = player.cameraHeading;
    const angle = Math.atan2(dx, -dz) - heading;
    beam.hidden = false;
    beam.firstElementChild.style.transform = "rotate(" + angle + "rad)";
    const text = label + " · " + Math.round(Math.hypot(dx, dz)) + " m";
    if (beam.lastElementChild.textContent !== text)
      beam.lastElementChild.textContent = text;
  }
  function tick(time, dt) {
    const show = !!isVisible();
    if (show !== active) {
      active = show;
      chip.hidden = !show;
      buoy.hidden = !show || !plan.area.swim;
      document.body.classList.toggle("in-district", show);
      if (!show) note.hidden = beam.hidden = true;
    }
    if (!here) return;
    if (plan.id !== "ground" && !plan.area.swim)
      for (const fn of here.plans.ground.tick) fn(time, dt);
    for (const fn of plan.tick) fn(time, dt);
    if (!show) return;
    if (time >= expires) note.hidden = true;
    for (const p of plan.places) {
      const dist = player.position.distanceTo(p.position);
      marker.copy(p.position);
      marker.y += p.sprite.position.y;
      const range = marker.distanceTo(camera.position);
      p.sprite.visible = dist < 62 && dist > 1.55 && range > 2.1;
      if (!p.sprite.visible) continue;
      p.sprite.position.y =
        (plan.area.swim ? 2.35 : 1.85) +
        (reduced ? 0 : Math.sin(2 * time + p.z) * 0.09);
      const size = Math.min(
        range * 0.088,
        Math.max(0.46, Math.min(1.75, dist * 0.058)),
      );
      p.sprite.scale.setScalar(size);
    }
    if (goal) {
      const d = routeTo(goal);
      if (d) bearing(d.x, d.z, d.label);
    }
  }
  return {
    enter,
    leave,
    toggle,
    tick,
    stop,
    get spot() {
      return here;
    },
    get plan() {
      return plan;
    },
    get open() {
      return book.open;
    },
  };
}
