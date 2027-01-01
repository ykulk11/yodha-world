// Run against a local or published build. This uses the app's debug clock.
// node skydeck-regression.cjs http://127.0.0.1:8042/ chrome
// node skydeck-regression.cjs http://127.0.0.1:8042/ webkit phone
// Optional PREVIEW_DIR writes a few JPEGs of the raw rendered scene.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { chromium, webkit } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const [, , base = "http://127.0.0.1:8042/", engine = "chrome", layout] = process.argv;
const url = new URL(base);
url.searchParams.set("debug", "");
const phone = layout === "phone";
const preview = process.env.PREVIEW_DIR;
if (preview) fs.mkdirSync(preview, { recursive: true });

async function run() {
  const browser = engine === "webkit" ? await webkit.launch()
    : await chromium.launch(engine === "chrome" ? { channel: "chrome" } : {});
  const errors = [];
  try {
    const page = await browser.newPage({
      viewport: phone ? { width: 390, height: 844 } : { width: 1152, height: 720 },
      deviceScaleFactor: phone ? 2 : 1,
      isMobile: phone,
      hasTouch: phone,
      reducedMotion: phone ? "reduce" : "no-preference",
    });
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", line => {
      if (line.type() === "error" || /city failed|city.update threw/i.test(line.text()))
        errors.push(line.text().slice(0, 400));
    });
    await page.goto(url.href, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => !!window.__app, null, { timeout: 60000 });

    const frames = await page.evaluate(async save => {
      const app = window.__app, book = app.journal, camera = app.camera;
      const sea = app.sea.group, ocean = sea.getObjectByName("ocean");
      const sky = sea.getObjectByName("sky");
      const canvas = app.renderer.domElement, gl = app.renderer.getContext();
      const probe = document.createElement("canvas");
      probe.width = 128;
      probe.height = 80;
      const ctx = probe.getContext("2d", { willReadFrequently: true });
      const frames = [];

      // Inspect the actual WebGL frame. Visibility flags and draw counts
      // alone remained healthy when the camera was inside the lift wall.
      function sample(label, kind = "outside", saveImage = false) {
        camera.updateMatrixWorld();
        app.render();
        ctx.drawImage(canvas, 0, 0, probe.width, probe.height);
        const { data } = ctx.getImageData(0, 0, probe.width, probe.height);
        const n = data.length / 4;
        let dark = 0, black = 0, sum = 0, squares = 0;
        const rgb = [0, 0, 0];
        for (let i = 0; i < data.length; i += 4) {
          const value = Math.max(data[i], data[i+1], data[i+2]);
          if (value < 38) dark++;
          if (value < 8) black++;
          sum += value;
          squares += value * value;
          for (let j = 0; j < 3; j++) rgb[j] += data[i+j];
        }
        const faults = [];
        const spread = Math.sqrt(Math.max(0, squares / n - (sum / n) ** 2));
        const mean = rgb.map(c => Math.round(c / n));
        if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) faults.push("WebGL error");
        if (app.stage.held || app.state.busy) faults.push("transition still held");
        if (!camera.position.toArray().every(Number.isFinite)) faults.push("invalid camera");
        if (dark > n * .93 || black > n * .6 || spread < 1.4) faults.push("dark or flat frame");
        if (kind === "submerged" || kind === "inside") {
          if (sea.visible) faults.push("exterior leaked into enclosed scene");
        } else {
          if (!sea.visible || !ocean.visible || !sky.visible || app.scene.fog?.density > .01)
            faults.push("exterior not restored");
          if (kind === "water" && (mean[2] < 92 || mean[2] < mean[0] + 35))
            faults.push("near-black or colourless water");
          if (kind === "sky" && (mean[2] < 62 || mean[2] < mean[0]))
            faults.push("missing night sky");
        }
        const frame = { label, rgb: mean, dark: Math.round(dark * 100 / n), faults };
        if (save && (saveImage || faults.length)) {
          const image = document.createElement("canvas");
          image.width = canvas.width;
          image.height = canvas.height;
          image.getContext("2d").drawImage(canvas, 0, 0);
          frame.image = image.toDataURL("image/jpeg", .93).split(",")[1];
        }
        frames.push(frame);
      }
      function look(label, height, heading, kind) {
        // The empty channel north of the observation point has no hiding
        // walls. Measure both grazing and vertical rays against real water.
        const { x,z } = book.spot;
        const eye = camera.position.clone();
        const orientation = camera.quaternion.clone(), fov = camera.fov;
        camera.fov = 32;
        camera.updateProjectionMatrix();
        camera.position.set(x - 84, height, z - 148);
        camera.lookAt(x - 84 + heading[0], height + heading[1], z - 148 + heading[2]);
        app.sea.update();
        sample(label, kind, true);
        camera.position.copy(eye);
        camera.quaternion.copy(orientation);
        camera.fov = fov;
        camera.updateProjectionMatrix();
        app.sea.update();
      }
      async function lift(floor) {
        const marker = book.plan.places.find(p => p.to === floor);
        if (!marker) throw Error("Missing lift to " + floor);
        app.player.teleport(marker.position.clone(), Math.PI, { camPitch: .1, camDist: 4.5 });
        app.advance(.24);
        if (app.use() !== marker.id) throw Error("Unreachable lift to " + floor);
        for (let i=0; i<110 && (book.plan?.id !== floor || app.state.busy); i++) {
          app.advance(.08);
          await Promise.resolve();
        }
        app.advance(.3);
        if (book.plan?.id !== floor) throw Error("Lift did not reach " + floor);
      }
      async function travel(id) {
        await app.travel(id);
        app.advance(1);
        if (id === "heavens/roof" && book.plan?.id !== "roof")
          throw Error("Did not return to Sky Deck");
      }

      app.manual(true);
      app.start("heavens/roof");
      app.advance(6);
      sample("direct-roof", "outside", true);
      look("roof-sea", book.plan.base+2, [0,-1,0], "water");
      look("roof-sky", book.plan.base+2, [0,.74,-1], "sky");
      look("waterline", 6, [0,-.43,1], "water");
      for (let cycle = 1; cycle <= 3; cycle++) {
        await lift("dojo");
        sample("return-dojo-" + cycle, "outside", cycle === 1);
        await lift("ground");
        sample("return-arena-" + cycle);
        await lift("dojo");
        sample("arrive-dojo-" + cycle);
        await lift("roof");
        sample("arrive-roof-" + cycle, "outside", cycle === 1);
      }
      for (const dive of ["reef","garden"]) {
        await travel("blue/" + dive);
        sample("dive-" + dive, "submerged");
        await travel("heavens/roof");
        sample("after-" + dive);
        look(dive + "-sea", book.plan.base+2, [0,-1,0], "water");
      }
      await travel("archive");
      await app.enter("archive");
      app.advance(.6);
      sample("archive", "inside");
      await travel("heavens/roof");
      sample("after-archive");
      await travel("home");
      sample("home");
      await app.map();
      app.advance(1.9);
      sample("map");
      await travel("heavens/roof");
      sample("after-map");
      return frames;
    }, !!preview);

    for (const { label,rgb,dark,faults,image } of frames) {
      console.log(label, "mean RGB", rgb.join("/"), dark + "% dark", ...faults);
      if (image) fs.writeFileSync(path.join(preview, label + ".jpg"), Buffer.from(image, "base64"));
      if (faults.length) errors.push([label, faults]);
    }
    assert.deepEqual(errors, []);
    console.log(frames.length, "frames passed in", engine, phone ? "portrait" : "desktop");
  } finally {
    await browser.close();
  }
}
run().catch(e => { console.error(e); process.exitCode = 1; });
