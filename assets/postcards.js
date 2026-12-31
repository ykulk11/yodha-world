// Capture only the rendered scene. Neither the controls nor the visitor's
// note leave the device. An object URL also lets touch users save the image.
const get = (id) => document.getElementById(id);

function postmark(ctx, x, y, radius) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  ctx.rotate(-0.14);
  ctx.fillStyle = ctx.strokeStyle = "#166674";
  ctx.lineWidth = 0.034;
  for (const r of [1, 0.89]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8;
    const r = i % 2 ? 0.18 : i % 4 ? 0.38 : 0.73;
    ctx.lineTo(r * Math.cos(angle), r * Math.sin(angle));
  }
  ctx.fill();
  ctx.beginPath();
  for (let i = -1; i <= 1; i++) {
    ctx.moveTo(-2.5, i * 0.2);
    ctx.bezierCurveTo(-2, i * 0.2 - 0.3, -1.5, i * 0.2 + 0.3, -0.98, i * 0.2);
  }
  ctx.stroke();
  ctx.restore();
}

function captionFor({ state, rooms, player, book, places }) {
  if (rooms.current) return rooms.current.room.title;
  if (state.mode === "map") return "The archipelago";
  if (state.mode === "sail") return "At sea";
  if (state.dockedAt === "copley") return "Copley, Ohio";
  const island = places[state.dockedAt]?.title || "Winter Harbour";
  if (state.riding?.id === "sky")
    return "Above " + (state.dockedAt === "home" ? "Winter Harbour" : island);
  if (book.spot) return book.plan.id === "ground" ? island : book.plan.label;
  const { x, z } = player.position;
  let nearest = "Winter Harbour",
    distance = 48;
  for (const [id, place] of Object.entries(places)) {
    if (!place.pos || id === "home") continue;
    const range = Math.hypot(x - place.pos.x, z - place.pos.z);
    if (range < distance) {
      distance = range;
      nearest = place.title;
    }
  }
  return nearest;
}

export function installPostcards(world) {
  const { stage, state, rooms } = world;
  const dialog = get("postcard"),
    preview = get("card-preview"),
    note = get("card-caption"),
    frame = get("card-frame"),
    save = get("card-save"),
    status = get("card-status");
  const photo = document.createElement("canvas"),
    paper = document.createElement("canvas");
  let title,
    url,
    revision = 0,
    change;
  function invalidate() {
    clearTimeout(change);
    save.removeAttribute("href");
    save.setAttribute("aria-disabled", "true");
    revision++;
  }
  function release() {
    if (url) URL.revokeObjectURL(url);
    url = null;
  }
  function paint() {
    invalidate();
    change = undefined;
    const current = revision;
    let source = photo;
    if (frame.checked) {
      const w = photo.width,
        h = photo.height;
      const pad = Math.round(w * 0.026),
        foot = Math.round(w * 0.144);
      paper.width = w + 2 * pad;
      paper.height = h + pad + foot;
      const ctx = paper.getContext("2d");
      ctx.fillStyle = "#fff8e8";
      ctx.fillRect(0, 0, paper.width, paper.height);
      ctx.drawImage(photo, pad, pad);
      const y = h + pad;
      ctx.fillStyle = "#102341";
      ctx.font = "italic " + w * 0.065 + "px Instrument, Georgia, serif";
      ctx.fillText(title, pad, y + w * 0.072, w * 0.78);
      ctx.fillStyle = "#34536a";
      ctx.font = "400 " + w * 0.022 + "px Outfit, sans-serif";
      ctx.fillText(
        note.value.trim() || "Yodha Kulkarni  ·  Island post",
        pad,
        y + w * 0.112,
        w * 0.77,
      );
      postmark(ctx, w * 0.94 + pad, y + foot * 0.5, w * 0.048);
      source = paper;
    }
    source.toBlob((blob) => {
      if (!dialog.open || revision !== current) return;
      if (!blob) {
        status.textContent =
          "The image could not be saved. Try taking the photo again.";
        return;
      }
      release();
      url = URL.createObjectURL(blob);
      preview.src = url;
      preview.alt = title + " from Yodha’s world";
      save.href = url;
      save.download =
        "Yodha-" +
        title.replace(/[^a-z0-9]+/gi, "-").replace(/-$/, "") +
        ".png";
      save.removeAttribute("aria-disabled");
      status.textContent = "";
    }, "image/png");
  }
  function take() {
    if (
      !state.started ||
      state.busy ||
      rooms.busy ||
      stage.held ||
      document.querySelector("dialog[open]") ||
      document.body.classList.contains("harbour") ||
      !["walk", "interior", "map", "sail"].includes(state.mode)
    )
      return;
    title = captionFor(world);
    get("card-title").textContent = title;
    note.value = "";
    status.textContent = "Preparing the image…";
    dialog.showModal();
    try {
      // Read during the render task so normal frames can keep WebGL's
      // preserveDrawingBuffer off and avoid an extra GPU copy every frame.
      const canvas = stage.renderer.domElement;
      photo.width = canvas.width;
      photo.height = canvas.height;
      stage.render();
      photo.getContext("2d").drawImage(canvas, 0, 0);
      paint();
    } catch {
      status.textContent =
        "The browser couldn’t capture this view. Close the camera and try again.";
    }
  }
  frame.onchange = () => {
    get("inscription").hidden = !frame.checked;
    paint();
  };
  note.oninput = () => {
    invalidate();
    change = setTimeout(paint, 110);
  };
  get("camera").onclick = take;
  get("card-close").onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    invalidate();
    preview.removeAttribute("src");
    release();
    photo.width = paper.width = 0;
    note.value = "";
    world.resetTime();
    get("c").focus({ preventScroll: true });
  });
  window.addEventListener("keydown", (event) => {
    if (
      event.repeat ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.key.toLowerCase() !== "p"
    )
      return;
    take();
  });
  return dialog;
}
