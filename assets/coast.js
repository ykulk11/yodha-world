import { nearbyLinks } from "./landmarks.js";
import { islandScenes } from "./scenes.js";
import { readingView } from "./reader.js";
const el = (id) => document.getElementById(id);
const coast = el("coast");
const guide = el("guide");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
const tick = () => {
  el("ohio").textContent = clock.format(new Date());
};
tick();
let timer = setInterval(tick, 10000);

el("directory").append(
  ...Array.from(el("shortcuts").children, (item) => item.cloneNode(true)),
);
let currentIsland = "home", canFly = true;
export function openGuide(section = "islands") {
  const portfolio = failed || section === "portfolio";
  const place = coast.inert ? currentIsland : scene.id;
  const name = place === "home" ? "Winter Harbour" :
    guide.querySelector(`.routes button[data-route="${place}"] span`).firstChild.textContent;
  el("guide-title").textContent =
    portfolio ? "Portfolio" : section === "winter" ? "Harbour office" : "Island guide";
  guide.classList.toggle("portfolio", portfolio);
  if (portfolio) guide.querySelector(".nearby").before(el("directory"));
  else guide.querySelector(".credits").before(el("directory"));
  el("nearby-name").textContent = name;
  const links = nearbyLinks(place);
  if (place === "home") links.push(["lake","Frozen lake"], ["fair","Fairground"]);
  el("nearby-routes").replaceChildren(...links.map(([id, name])=>{
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.route = id;
    button.textContent = name;
    return button;
  }));
  const flight = el("guide-flight");
  flight.hidden = coast.inert && !canFly;
  flight.onclick = () => go(place, true);
  cancelPending();
  guide.showModal();
  guide.scrollTop = 0;
}
document.querySelectorAll(".guide-link,#contents").forEach((button) => {
  button.addEventListener("click", () => openGuide(button.id === "contents" ? "portfolio" : "islands"));
});
guide.querySelector(".dismiss").onclick = () => guide.close();
guide.addEventListener("click", (e) => {
  if (e.target === guide && e.clientX < guide.getBoundingClientRect().left)
    guide.close();
});

// An input may arrive before the scene finishes compiling. Keep the most
// recent route and leave the guide usable throughout the first load.
let world,
  pending,
  failed,
  last = 0;
const message = document.querySelector(".waiting");
function cancelPending(){
  pending = null;
  if(!failed) message.textContent="";
}
const scene = islandScenes(cancelPending);
const reader = readingView({
  onOpen(){
    cancelPending();
    guide.close();
  },
  visit: go,
});
el("whale").onclick = () => go(scene.id, true);
function go(to, ride = false) {
  guide.close();
  if (failed) return reader.open(to);
  scene.cancel();
  if (!world) {
    pending = { to, ride };
    message.textContent = "Preparing the world… " + (last ? last + "%" : "");
    return;
  }
  if (!coast.inert) {
    coverAnimation?.cancel();
    clearInterval(timer);
    coast.inert = true;
    pending = null;
    message.textContent = ride ? "Preparing your flight…" : "Opening the view…";
    world.start(to, ride);
  } else world.travel(to, ride);
}
for (const parent of [coast,guide]) {
  parent.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-route]");
    if (button) go(button.matches(".depart") ? scene.id : button.dataset.route);
  });
}
const listen = el("listen");
const sound = el("sound");
let audio;
function reflectSound(on) {
  listen.setAttribute("aria-pressed", String(on));
  listen.lastElementChild.textContent = on ? "Sound on" : "Sound off";
  sound.setAttribute("aria-pressed", String(on));
  sound.textContent = listen.lastElementChild.textContent;
}
listen.onclick = () => {
  if (audio) reflectSound(audio.toggle());
};

window.addEventListener(
  "keydown",
  (event) => {
    if (el("postcard").open) {
      if (event.key.toLowerCase()==="p" && !event.repeat && !event.metaKey && !event.ctrlKey &&
          event.target!==el("card-caption"))
        el("postcard").close();
      event.stopImmediatePropagation();
      return;
    }
    if (el("reader").open) {
      event.stopImmediatePropagation();
      return;
    }
    if (guide.open) {
      if (event.key === "Escape") guide.close();
      else if (!event.metaKey && !event.ctrlKey && /^[789]$/.test(event.key))
        go(["baratie", "blue", "heavens"][Number(event.key) - 7]);
      event.stopImmediatePropagation();
      return;
    }
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (!coast.inert && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) scene.move(event.key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (event.repeat) return;
    if (
      event.target.closest?.("button") &&
      ["Enter", " "].includes(event.key)
    ) {
      event.stopImmediatePropagation();
      return;
    }
    if (!coast.inert && ["Enter", " "].includes(event.key)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      go(scene.id);
    }
  },
  true,
);

// Keep the painting in place through room loading and shader compilation.
// The engine calls this only after a complete destination frame.
let presentation = 0;
export function present() {
  if (!coast.inert) return;
  const transition = ++presentation;
  requestAnimationFrame(() => {
    if (presentation !== transition) return;
    let fallback;
    function hide() {
      clearTimeout(fallback);
      if (coast.inert && presentation === transition) coast.hidden = true;
      coast.removeEventListener("transitionend", end);
    }
    function end(e) {
      if (e.target === coast && e.propertyName === "opacity") hide();
    }
    coast.addEventListener("transitionend", end);
    message.textContent = "";
    document.body.classList.remove("harbour");
    el("c").focus({ preventScroll: true });
    if (reduced.matches) hide();
    else fallback = setTimeout(hide, 1100);
  });
}
let coverAnimation;
export function title() {
  presentation++;
  coast.hidden = false;
  coast.inert = false;
  document.body.classList.remove("travelling");
  document.body.classList.add("harbour");
  reflectSound(sound.getAttribute("aria-pressed") === "true");
  pending = null;
  tick();
  timer = setInterval(tick, 10000);
  if (!reduced.matches)
    coverAnimation = coast.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 430,
      easing: "ease-out",
    });
  coast.querySelector(".depart").focus({ preventScroll: true });
}
export function connectAudio(engine) {
  audio = engine;
}
export function requested() {
  return !!pending;
}
export function ready(engine) {
  world = engine;
  if (pending) go(pending.to, pending.ride);
}
export function loading(fraction) {
  last = Math.max(last, Math.round(fraction * 98));
  if (pending) message.textContent = "Preparing the world… " + last + "%";
}
export function showError(text) {
  failed = true;
  pending = null;
  if (coast.inert) title();
  coast.querySelector(".guide-link").textContent = "Portfolio";
  message.textContent =
    text || "The 3D world needs WebGL 2. You can still read all five sections here.";
}
export function hud(state, hasGuide) {
  currentIsland = ["baratie","blue","heavens"].includes(state.dockedAt) ? state.dockedAt : "home";
  canFly = state.mode === "walk" && !state.riding && !state.driving && state.dockedAt !== "copley";
  document.body.classList.toggle(
    "travelling",
    hasGuide &&
      !state.busy &&
      !state.focused &&
      ["walk", "sail", "map"].includes(state.mode),
  );
}

// Only label islands within the camera frustum while sailing. A closer
// destination takes priority when two labels would land on top of each other.
const marks = new Map();
let isSailing = false;
export function bearings(boat, camera, spots) {
  if (!boat) {
    if (isSailing) el("bearings").hidden = true;
    isSailing = false;
    return;
  }
  isSailing = true;
  const host = el("bearings");
  host.hidden = false;
  const placed = [];
  for (const point of Object.values(spots)) {
    if (!marks.has(point.id)) {
      const node = document.createElement("span");
      node.style.setProperty("--beacon", "#" + point.accent.toString(16));
      host.append(node);
      marks.set(point.id, { node, at: point.pos.clone() });
    }
    const { node, at } = marks.get(point.id);
    const pos = point.dock.berth.pos;
    const range = Math.round(Math.hypot(boat.x - pos.x, boat.z - pos.z));
    at.copy(pos).setY(6).project(camera);
    const x = (0.5 + at.x / 2) * innerWidth;
    if (
      at.z >= 1 ||
      at.z <= -1 ||
      x < 80 ||
      x > innerWidth - 80 ||
      range < 42
    ) {
      node.hidden = true;
      continue;
    }
    placed.push({ x, node, range, title: point.title });
  }
  placed.sort((a, b) => a.range - b.range);
  const shown = [];
  for (const { x, node, range, title } of placed) {
    node.hidden = shown.some((other) => Math.abs(other - x) < 167);
    if (node.hidden) continue;
    shown.push(x);
    node.style.left = x + "px";
    const text = title + " · " + range + " m";
    if (node.textContent !== text) node.textContent = text;
  }
}
