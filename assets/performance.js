// Keep CSS text and paintings at native resolution. Only scale the 3D buffers.
const query = new URLSearchParams(location.search);
export const ultra = query.get("q") === "high";
export function readPref(name) {
  try {
    return localStorage.getItem("yodha:display:" + name);
  } catch {
    return null;
  }
}
export function writePref(name, value) {
  try {
    localStorage.setItem("yodha:display:" + name, value);
  } catch {}
}
const valid = ["light", "auto", "sharp"];
const saved = readPref("quality");
let choice = query.has("q") || !valid.includes(saved) ? "auto" : saved;
export function displayQuality() {
  return choice;
}
export function setDisplayQuality(value) {
  if (!valid.includes(value) || choice === value) return;
  choice = value;
  writePref("quality", choice);
  window.dispatchEvent(new Event("yodha-display"));
}
export function resolution(quality) {
  const light = choice === "light" || (choice === "auto" && quality === "low");
  const budget = light
    ? 1050000
    : ultra
      ? 4200000
      : choice === "sharp"
        ? 3350000
        : 2350000;
  const ceiling = Math.min(devicePixelRatio || 1, light ? 1.2 : 1.5);
  return Math.min(
    ceiling,
    Math.sqrt(budget / Math.max(1, innerWidth * innerHeight)),
  );
}

export function wheelZoom(event) {
  const unit =
    event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
  const pixels = Math.max(-120, Math.min(120, event.deltaY * unit));
  return Math.exp(pixels * 0.00115);
}

export function yieldToPage() {
  return (
    globalThis.scheduler?.yield?.() ??
    new Promise((done) => setTimeout(done, 0))
  );
}

// Float32 edge pairs from the five fixed exterior models. Only the edges
// eligible for the strings of lamps are stored. Fall back to live extraction
// when rebuilding a model or if an asset isn't available.
export async function loadLights(quality) {
  if (query.has("rebuildLights")) return null;
  try {
    const result = await fetch("./data/lights-" + quality + ".bin");
    if (!result.ok) return null;
    const bytes = await result.arrayBuffer(),
      view = new DataView(bytes);
    let pos = 0;
    const resultById = {};
    for (const id of ["archive", "statue", "tower", "music", "arena"]) {
      const count = view.getUint32(pos, true);
      pos += 4;
      if (!count || count % 6) return null;
      resultById[id] = { positions: new Float32Array(bytes, pos, count) };
      pos += 4 * count;
    }
    return pos === bytes.byteLength ? resultById : null;
  } catch {
    return null;
  }
}

export function frameMeter(stage) {
  const readout = document.createElement("output");
  readout.className = "frame-meter";
  readout.hidden = !query.has("fps") && readPref("meter") !== "yes";
  readout.setAttribute("aria-live", "off");
  document.body.append(readout);
  let elapsed = 0,
    frames = 0,
    cooldown = 0,
    squared = 0,
    worst = 0;
  function reset() {
    frames = elapsed = squared = worst = 0;
  }
  window.addEventListener("yodha-display", () => {
    stage.setDpr(Infinity);
    stage.bloom.enabled = true;
    reset();
    cooldown = 1;
  });
  window.addEventListener("keydown", (event) => {
    if (
      event.code !== "Backquote" ||
      event.repeat ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey
    )
      return;
    readout.hidden = !readout.hidden;
    writePref("meter", readout.hidden ? "no" : "yes");
    reset();
  });
  return {
    reset,
    frame(seconds, allowScale) {
      if (!(seconds > 0)) return;
      elapsed += seconds;
      squared += seconds * seconds;
      worst = Math.max(worst, seconds);
      frames++;
      cooldown -= seconds;
      if (elapsed < 0.95) return;
      const fps = frames / elapsed;
      const { renderer, dpr } = stage;
      const { width, height } = renderer.domElement;
      if (!readout.hidden) {
        readout.textContent =
          Math.round(fps) +
          " fps  ·  " +
          Math.round(worst * 1000) +
          " ms peak  ·  " +
          width +
          " × " +
          height +
          "  ·  " +
          Math.round(renderer.info.render.triangles / 1000) +
          "k triangles";
      }
      // One exceptional frame (e.g. a texture upload) shouldn't drop detail.
      const sustained = frames < 3 ? fps : (frames - 1) / (elapsed - worst);
      // Safari in low power mode and 30 Hz displays can pace frames very
      // consistently below 46 fps. Scaling down cannot lift that cap.
      const variance = (squared - worst * worst) / Math.max(1,frames - 1)
        - 1 / (sustained * sustained);
      const paced = sustained >= 28.5 && variance < .002 ** 2;
      reset();
      if (ultra || choice === "sharp" || !allowScale || sustained >= 46 || paced || cooldown > 0) return;
      const floor = Math.min(
        0.76,
        Math.sqrt(950000 / Math.max(1, innerWidth * innerHeight)),
      );
      const target = Math.max(
        floor,
        dpr * Math.max(0.68, Math.sqrt(sustained / 58)),
      );
      if (target < dpr - 0.03) stage.setDpr(target);
      else if (sustained < 37) stage.bloom.enabled = false;
      cooldown = 2;
    },
  };
}
