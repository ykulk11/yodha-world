import { paintingLights } from "./landmarks.js";
import { starlight } from "./starlight.js";
// Only the current and outgoing artwork are composited. A late decode from
// an earlier arrow press cannot change the selected destination.
const places = [
  ["home", "Winter Harbour", "winter"],
  ["baratie", "Baratie", "baratie"],
  ["blue", "Grand Blue", "blue"],
  ["heavens", "Heavens Arena", "heavens"],
];

export function islandScenes(onChange) {
  const get = (id) => document.getElementById(id);
  const coast = get("coast"),
    art = get("seascape"),
    waypoints = get("waypoints");
  starlight(coast);
  const layoutLights = paintingLights(coast, art);
  const primary = coast.querySelector(".depart");
  let selected = 0,
    requested = 0,
    generation = 0;
  const buttons = places.map(([, name], index) => {
    const button = document.createElement("button");
    button.setAttribute("aria-label", "Preview " + name);
    button.setAttribute("aria-pressed", String(index === 0));
    button.title = name;
    button.addEventListener("click", () => choose(index));
    waypoints.append(button);
    return button;
  });
  function cancel() {
    generation++;
    requested = selected;
    art.removeAttribute("aria-busy");
  }
  async function choose(index) {
    if (coast.inert) return;
    onChange();
    cancel();
    if (index === selected) return;
    requested = index;
    const request = generation;
    const [id, name, file] = places[index];
    const frame = new Image();
    frame.alt = "";
    frame.decoding = "async";
    frame.src = "./assets/img/" + file + ".png";
    art.setAttribute("aria-busy", "true");
    try {
      await frame.decode();
    } catch {
      if (request === generation) cancel();
      return;
    }
    if (request !== generation || coast.inert) return;
    art.removeAttribute("aria-busy");
    const previous = art.lastElementChild;
    art.replaceChildren(previous, frame);
    buttons[selected].setAttribute("aria-pressed", "false");
    buttons[index].setAttribute("aria-pressed", "true");
    selected = index;
    coast.dataset.place = id;
    get("scene-name").textContent = name;
    primary.firstElementChild.textContent = selected
      ? "Visit " + name
      : "Enter my world";
    layoutLights();
    frame.className = "current incoming";
    function discard() {
      if (art.lastElementChild === frame) previous.remove();
    }
    frame.addEventListener("animationend", discard, { once: true });
    setTimeout(discard, 820);
  }
  function move(step) {
    choose((requested + step + places.length) % places.length);
  }
  get("previous-scene").onclick = () => move(-1);
  get("next-scene").onclick = () => move(1);
  let touch;
  coast.addEventListener("pointerdown", (e) => {
    touch =
      e.pointerType === "touch" && e.isPrimary && !e.target.closest("button")
        ? { x: e.clientX, y: e.clientY }
        : null;
  });
  coast.addEventListener("pointercancel", () => {
    touch = null;
  });
  coast.addEventListener("pointerup", (e) => {
    if (!touch) return;
    const dx = e.clientX - touch.x,
      dy = e.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.4)) move(dx > 0 ? -1 : 1);
  });

  // Independent tiny layers drift in the wind. No full-window canvas,
  // animation loop or drawing-buffer uploads while browsing the covers.
  const weather = get("weather");
  for (let i = 0; i < 30; i++) {
    const flake = document.createElement("i");
    const size = 1 + ((i * 71) % 30) / 11;
    flake.style.cssText =
      "left:" +
      (((i * 37 + 3) % 107) - 5) +
      "%;width:" +
      size +
      "px;" +
      "animation-duration:" +
      (27 - size * 4.6) +
      "s;animation-delay:-" +
      ((i * 3.817) % 23) +
      "s";
    weather.append(flake);
  }
  return {
    move,
    cancel,
    get id() {
      return places[selected][0];
    },
  };
}
