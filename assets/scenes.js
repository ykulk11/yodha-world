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
    label();
  }
  const chart = get("star-map");
  // Positions are in the coordinates of the orbital painting.
  const lights = [[1128,737],[714,754],[831,633],[1438,605]];
  const nodes = places.map(([,name], index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "Set course for " + name);
    button.setAttribute("aria-pressed", String(!index));
    button.append(document.createElement("span"));
    button.firstChild.textContent = name;
    button.style.left = lights[index][0]/16.72 + "%";
    button.style.top = lights[index][1]/9.41 + "%";
    button.onclick = () => choose(index);
    chart.append(button);
    return button;
  });
  function label() {
    const name = places[selected][1];
    const inOrbit = coast.dataset.view === "orbit";
    primary.firstElementChild.textContent = inOrbit ? "Launch" : selected ? "Visit " + name : "Enter my world";
    get("scene-name").textContent = name;
    primary.setAttribute("aria-label", inOrbit ? "Launch to " + name : primary.firstElementChild.textContent);
    get("view-switch").lastElementChild.textContent = inOrbit ? "Shore view" : "Orbit view";
  }
  function choose(index) {
    if (coast.inert) return;
    onChange();
    if (index === selected) return;
    const showingShore = coast.dataset.view === "painting" || art.hasAttribute("aria-busy");
    cancel();
    requested = index;
    for (const set of [buttons,nodes]) {
      set[selected].setAttribute("aria-pressed", "false");
      set[index].setAttribute("aria-pressed", "true");
    }
    selected = index;
    coast.dataset.place = places[selected][0];
    label();
    if (showingShore) paint();
  }
  // Keep the current view live until the new art has decoded. The shore
  // paintings are only fetched on demand, including on the first visit.
  function showShore() {
    art.removeAttribute("aria-busy");
    coast.dataset.view = "painting";
    label();
    layoutLights();
  }
  async function paint(){
    const request = generation;
    const [id,,file] = places[selected];
    const previous = art.lastElementChild;
    if (previous?.dataset.id === id) {
      showShore();
      return;
    }
    const frame = new Image();
    frame.alt = "";
    frame.dataset.id = id;
    frame.decoding = "async";
    frame.src = "./assets/img/" + file + ".png";
    art.setAttribute("aria-busy", "true");
    get("view-switch").lastElementChild.textContent = "Cancel preview";
    try {
      await frame.decode();
    } catch {
      if (request === generation) {
        setView("orbit");
      }
      return;
    }
    if (request !== generation) return;
    art.replaceChildren(...(previous ? [previous, frame] : [frame]));
    frame.className = previous ? "current incoming" : "current";
    showShore();
    if (!previous) return;
    function discard() {
      if (art.lastElementChild === frame) previous.remove();
    }
    frame.addEventListener("animationend", discard, { once: true });
    setTimeout(discard, 820);
  }
  function setView(view){
    cancel();
    onChange();
    if (view === "painting") return paint();
    coast.dataset.view = view;
    label();
  }
  get("view-switch").onclick = () =>
    setView(coast.dataset.view === "orbit" && !art.hasAttribute("aria-busy") ? "painting" : "orbit");
  label();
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
    restore() {
      if (coast.dataset.view === "painting") paint();
    },
    get id() {
      return places[selected][0];
    },
  };
}
