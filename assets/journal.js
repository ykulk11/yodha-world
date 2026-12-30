import { waterView } from "./underwater.js";
import { drawChart } from "./nautical-chart.js";

const byId = (id) => document.getElementById(id);
const key = "yodha:logbook:1";
const pink = "#ffb99b",
  ice = "#6ee9f7",
  gold = "#ffda8b";
const icon = { find: "✦", door: "↕", run: "⚑" };
const trials = {
  baratie: {
    floor: "ground",
    title: "Market run",
    x: 5,
    z: -3,
    seconds: 55,
    route: [
      [27, 16.4, "Fish auction"],
      [40, 16.4, "Citrus stall"],
      [27, 34.4, "Spice stall"],
      [5, -3, "Return to the galley"],
    ],
  },
  heavens: {
    floor: "dojo",
    title: "Flash Step",
    x: 0,
    z: 0,
    seconds: 19,
    route: [
      [-3, -3],
      [3, -3],
      [3, 3],
      [-3, -3],
      [-3, 3],
      [3, -3],
      [0, 0],
    ],
  },
  blue: {
    floor: "reef",
    title: "Current rider",
    x: 1,
    z: 21,
    seconds: 42,
    route: [
      [0, 11, "Follow the descent line", 3],
      [0, 1, "Enter the wreck", 2],
      [0, -11, "Find the bell", 3],
      [-12, -11, "Break in the hull", 4],
      [-25, -11, "Pearl grotto", 2],
    ],
  },
};
const arrivals = {
  baratie:
    "Through the restaurant to the bridge. Right at the gangway for the market.",
  blue: "Walk through the dive shop to the tide gate, or go right for the east pier.",
  heavens:
    "The lift is inside the arena on the right. Lantern Row is left of the plaza.",
};
const colors = { find: gold, door: ice, run: pink };
function load() {
  try {
    const a = JSON.parse(localStorage.getItem(key));
    if (a?.found && a?.best) return a;
  } catch {}
  return { found: {}, best: {} };
}
function save(s) {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {}
}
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
function createRun(T, scene) {
  const marks = new T.Group();
  marks.name = "Trial • checkpoint";
  scene.add(marks);
  const rim = new T.MeshBasicMaterial({
    color: 0xffda75,
    side: T.DoubleSide,
    toneMapped: false,
    transparent: true,
    opacity: 0.94,
  });
  const circle = new T.Mesh(new T.RingGeometry(1.22, 1.33, 56), rim);
  circle.rotation.x = -Math.PI / 2;
  marks.add(circle);
  const diamond = new T.Mesh(new T.OctahedronGeometry(0.325), rim);
  diamond.position.y = 1.12;
  marks.add(diamond);
  const column = new T.Mesh(
    new T.CylinderGeometry(1.33, 1.33, 1.6, 40, 1, true),
    new T.MeshBasicMaterial({
      color: 0xffb73a,
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  column.position.y = 0.8;
  marks.add(column);
  marks.visible = false;
  return { marks, circle, column, diamond };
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
  const data = load(),
    water = waterView(T, scene, stage, actor);
  const { marks, circle, column, diamond } = createRun(T, scene);
  const book = byId("chart"),
    chip = byId("local-map"),
    timeline = byId("trail"),
    note = byId("field-note"),
    beam = byId("direction"),
    buoy = byId("depth-keys");
  const images = Object.fromEntries(
    Object.keys(icon).map((type) => [type, pin(T, icon[type], colors[type])]),
  );
  const checked = pin(T, "✓", "#a1edcb");
  const marker = new T.Vector3();
  let here = null,
    plan = null,
    goal = null,
    challenge = null,
    expires = 0,
    active = false;
  function complete() {
    return !!here && logItems(here).every((p) => data.found[p.id]);
  }
  const isVisible = () =>
    state.mode === "walk" && !state.busy && !state.riding && here;
  function notice(label, text, seconds = 6) {
    note.firstElementChild.textContent = label;
    note.lastElementChild.textContent = text;
    note.hidden = false;
    expires = state.now + seconds;
  }
  function logItems(spot) {
    return Object.values(spot.plans)
      .flatMap((p) => p.places)
      .filter((a) => a.type === "find");
  }
  function stamp() {
    if (!here) return;
    const total = logItems(here).filter((a) => data.found[a.id]).length;
    chip.querySelector("span").textContent = plan.label;
    chip.querySelector("b").textContent = total + " / 3";
    chip.title = here.title + " · Open island map (M)";
    return total;
  }
  function find(point) {
    const fresh = !data.found[point.id];
    data.found[point.id] = true;
    save(data);
    point.sprite.material = checked;
    if (goal === point) goal = null;
    const total = stamp();
    notice(
      point.title + (fresh ? "  ·  " + total + " / 3" : ""),
      point.body +
        (fresh && total === 3
          ? " Open the map and ride the whale. Two calves will join you over " +
            here.title +
            "."
          : ""),
      9,
    );
  }
  function stop() {
    if (challenge && plan) for (const p of plan.places) p.enabled = true;
    goal = null;
    challenge = null;
    marks.visible = false;
    beam.hidden = true;
    timeline.hidden = true;
  }
  function trial() {
    if (challenge) return;
    const spec = trials[here.id];
    challenge = { spec, index: 0, start: state.now };
    for (const p of plan.places) p.enabled = false;
    goal = null;
    note.hidden = true;
    timeline.hidden = false;
    marks.visible = true;
    const wet = plan.id === "reef";
    circle.rotation.x = wet ? 0 : -Math.PI / 2;
    column.visible = !wet;
    diamond.visible = !wet;
  }
  function use(p) {
    if (!isVisible() || book.open) return;
    click();
    if (p.type === "door") return move(p.to, p.tx, p.tz, p.yaw);
    if (p.type === "find") find(p);
    if (p.type === "run") trial();
  }
  for (const spot of Object.values(spots)) {
    const spec = trials[spot.id],
      floor = spot.plans[spec.floor];
    if (floor)
      floor.places.push({
        type: "run",
        floor: spec.floor,
        id: spot.id + "/trial",
        x: spec.x,
        z: spec.z,
        radius: 2.15,
        position: new T.Vector3(spot.x + spec.x, floor.base, spot.z + spec.z),
        label: "Start " + spec.title,
        accentCss: pink,
      });
    for (const pl of Object.values(spot.plans)) {
      for (const point of pl.places) {
        point.onUse = () => use(point);
        const sprite = (point.sprite = new T.Sprite(
          data.found[point.id] ? checked : images[point.type],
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
    stamp();
    if (id !== "ground")
      notice(
        plan.label,
        plan.area.swim
          ? "Swim with the movement keys. Hold Space to rise or C to dive. Follow the ropes back to the surface."
          : id === "dojo"
            ? "Step onto the mat for Flash Step. A second lift leads to the roof."
            : "Look for the gold star and use the blue marker to return.",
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
    byId("chart-status").textContent = stamp() + " of 3 discoveries";
    byId("chart-ride").textContent = complete()
      ? "Fly with the pod ↗"
      : "Ride the sky whale ↗";
    byId("chart-clue").textContent =
      plan.id === "ground"
        ? arrivals[here.id]
        : plan.area.swim
          ? "Rise with Space and dive with C. Swim to a blue marker to surface."
          : "Blue arrows connect floors. Use E at a marker.";
    const target = routeTo(goal);
    const rows = byId("chart-list");
    rows.replaceChildren();
    const local = plan.places.filter((p) => p.type === "door");
    const race = Object.values(here.plans)
      .flatMap((p) => p.places)
      .filter((p) => p.type === "run");
    const entries = [...local, ...logItems(here), ...race];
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
      label.textContent = (data.found[p.id] ? "✓ " : "") + p.label;
      desc.textContent =
        p.type === "find"
          ? data.found[p.id]
            ? p.body
            : p.hint
          : p.type === "run"
            ? here.plans[p.floor].label +
              " · " +
              trials[here.id].seconds +
              " s" +
              (data.best[here.id] ? " · Best " + data.best[here.id] + " s" : "")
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
        (goal || challenge) &&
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
  function race(now) {
    const { spec, start, index } = challenge;
    const remaining = spec.seconds - (now - start);
    if (remaining < 0) {
      stop();
      notice("Time’s up", "Return to the starting flag to try again.", 4);
      return;
    }
    const [x, z, desc, altitude] = spec.route[index];
    const dx = player.position.x - here.x - x,
      dz = player.position.z - here.z - z;
    const dy = altitude ? player.position.y + 1 - plan.base - altitude : 0;
    if (Math.hypot(dx, dz, dy) < (altitude ? 1.9 : 1.5)) {
      click();
      if (++challenge.index === spec.route.length) {
        const time = (now - start).toFixed(1);
        if (!data.best[here.id] || Number(time) < Number(data.best[here.id])) {
          data.best[here.id] = time;
          save(data);
        }
        notice(
          spec.title + " · " + time + " s",
          "Route complete. Personal best " + data.best[here.id] + " s.",
          7,
        );
        stop();
        return;
      }
    }
    const wet = plan.id === "reef";
    marks.position.set(here.x + x, plan.base + (altitude || 0.13), here.z + z);
    marks.rotation.y = wet && index >= 3 ? Math.PI / 2 : 0;
    diamond.rotation.y = 2 * now;
    const status =
      spec.title +
      "   " +
      (index + 1) +
      "/" +
      spec.route.length +
      "   ·   " +
      remaining.toFixed(1) +
      " s";
    if (timeline.textContent !== status) timeline.textContent = status;
    bearing(
      x,
      z,
      (desc || "Step into the light") +
        (dy > 1.3 ? " ↓" : dy < -1.3 ? " ↑" : ""),
    );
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
      p.sprite.visible = dist < 62 && dist > 1.55 && range > 2.1 && !challenge;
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
    if (challenge) race(time);
    else if (goal) {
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
    complete,
    get spot() {
      return here;
    },
    get plan() {
      return plan;
    },
    get open() {
      return book.open;
    },
    get data() {
      return data;
    },
  };
}
