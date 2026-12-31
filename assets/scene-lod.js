// Static instance batches can span an entire island. Keep a full copy so
// returning to a street restores the exact transforms and colours, without
// creating extra meshes, draw calls or shader variants.
function limitInstances(mesh, range, trees = false) {
  const matrix = mesh.instanceMatrix;
  const color = mesh.instanceColor;
  const transforms = matrix.array.slice();
  const colors = color?.array.slice();
  const total = mesh.count;
  const selected = new Int32Array(total);
  const ranges = new Float32Array(total);
  // Keep conservative bounds even if the first view contains no instances.
  if (!mesh.boundingSphere) mesh.computeBoundingSphere();
  mesh.updateWorldMatrix(true, false);
  const inverse = mesh.matrixWorld.clone().invert();
  const local = mesh.position.clone();
  for (let i = 0; i < total; i++) {
    selected[i] = i;
    let radius = range;
    if (trees) {
      // Prefer tall, broad crowns on the skyline. Stable location-based
      // sampling keeps the same trees when the near and far tiles swap.
      const offset = i * 16;
      const x = Math.round(transforms[offset + 12] * 10);
      const z = Math.round(transforms[offset + 14] * 10);
      const hash = Math.imul(x, 73856093) ^ Math.imul(z, 19349663);
      const rank =
        (Math.imul(hash ^ (hash >>> 16), 0x9e3779b1) >>> 0) / 4294967296;
      const size = Math.min(1.8, Math.max(1, transforms[offset + 5] / 3));
      radius *= size / Math.sqrt(Math.max(0.008, rank));
    }
    ranges[i] = radius * radius;
  }
  return (position) => {
    local.copy(position).applyMatrix4(inverse);
    let count = 0;
    let changed = false;
    for (let i = 0; i < total; i++) {
      const offset = i * 16;
      const dx = transforms[offset + 12] - local.x;
      const dy = transforms[offset + 13] - local.y;
      const dz = transforms[offset + 14] - local.z;
      if (dx * dx + dy * dy + dz * dz > ranges[i]) continue;
      if (selected[count] !== i) {
        selected[count] = i;
        changed = true;
        for (let j = 0; j < 16; j++)
          matrix.array[count * 16 + j] = transforms[offset + j];
        if (colors) {
          for (let j = 0; j < 3; j++)
            color.array[count * 3 + j] = colors[i * 3 + j];
        }
      }
      count++;
    }
    mesh.count = count;
    if (changed) {
      matrix.needsUpdate = true;
      if (color) color.needsUpdate = true;
    }
  };
}

function addDistanceLimit(list, mesh, range) {
  mesh.updateWorldMatrix(true, false);
  const source = mesh.isInstancedMesh ? mesh : mesh.geometry;
  if (!source.boundingSphere) source.computeBoundingSphere();
  const sphere = source.boundingSphere.clone().applyMatrix4(mesh.matrixWorld);
  list.push({
    mesh,
    center: sphere.center,
    limit: (range + sphere.radius) ** 2,
  });
}

const portRanges = {
  "Port details": 440,
  "Port lamps": 390,
  "Port lamp heads": 390,
  "Port trunks": 400,
  Bollards: 200,
  Benches: 235,
  Planters: 240,
  "Armour rocks": 440,
  "House details": 230,
  "Drives and walks": 420,
};

function winterRange(name) {
  if (name === "lamps") return 138;
  if (name === "tent poles") return 200;
  if (/^(market huts|cabins|workshop)/.test(name)) return 245;
  if (/^(people |by the fire |log seats|benches|ties|parked sleds)/.test(name))
    return 105;
  if (
    /^(snowmen|reindeer|candy canes|nutcrackers|run flags|bells)| pots$/.test(
      name,
    )
  )
    return 155;
  if (
    /^(parked sleigh|parcel tower|brazier|lake lanterns|village posts)/.test(
      name,
    )
  )
    return 210;
  return 0;
}

// Invoke after the island simulations have updated visibility and before draw.
export function createSceneLOD({ mainland, winter, car, slots = [], quality }) {
  const limits = [];
  const trees = [];
  const details = [];
  const pines = [];
  const treeDetails = [];
  const town = mainland?.group;
  const island = winter?.group;
  const vehicle = car?.group;
  const light = quality === "low";
  const ornaments = [];

  // Model bounds include large towers and tiny decorations. Limit the
  // latter by their own size, keeping the silhouettes and all the building
  // lights. Layer 0 is the camera layer. Leave model visibility, collision
  // proxies, picking and animated groups entirely under their owners.
  for (const { building } of slots) {
    building.group.updateWorldMatrix(true, true);
    building.group.traverse((mesh) => {
      if (!mesh.isMesh || mesh.layers.mask !== 1 || !mesh.visible) return;
      const source = mesh.isInstancedMesh ? mesh : mesh.geometry;
      if (!source.boundingSphere) source.computeBoundingSphere();
      const { center, radius } = source.boundingSphere.clone().applyMatrix4(mesh.matrixWorld);
      if (radius > 12 || !Number.isFinite(radius)) return;
      const range = (light ? 56 : 82) + radius * (light ? 23 : 32);
      ornaments.push({mesh, center, range});
    });
  }

  town?.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const name = mesh.name;
    if (mesh.isInstancedMesh && mesh.parent.name === "Copley trees") {
      const trunk = name === "trunks";
      trees.push(limitInstances(mesh, trunk ? 165 : 235, !trunk));
    } else if (
      mesh.isInstancedMesh &&
      mesh.parent.name === "Street furniture"
    ) {
      const range = /^(Street |Parked cars)/.test(name) ? 220 : 110;
      trees.push(limitInstances(mesh, range));
    } else if (portRanges[name]) {
      addDistanceLimit(limits, mesh, portRanges[name]);
    }
  });

  island?.traverse((mesh) => {
    if (!mesh.isMesh) return;
    // A few merged batches cover an entire market square. These
    // are only useful on this island or from nearby water.
    if (/^(props )/.test(mesh.name))
      addDistanceLimit(limits, mesh, 255);
    if (/ grounds$/.test(mesh.parent.name))
      addDistanceLimit(limits, mesh, 230);
    // These rides rewrite their instance matrices each tick. Their initial
    // bounds are placeholders. Smoke and fire are positioned in the shader.
    if (/^(gondolas|carousel deer|skaters |chairs|smoke|fires)/.test(mesh.name))
      return;
    mesh.frustumCulled = true;
    if (!mesh.isInstancedMesh) return;
    if (mesh.userData.distant)
      treeDetails.push({
        mesh,
        near: mesh.geometry,
        far: mesh.userData.distant,
      });
    const range = winterRange(mesh.parent.name);
    if (range) details.push(limitInstances(mesh, range));
    else if (mesh.name === "baubles") addDistanceLimit(limits, mesh, 195);
    else if (mesh.parent.name === "great tree" && !mesh.name)
      addDistanceLimit(limits, mesh, 175);
    else if (mesh.name.startsWith("pines near ")) {
      const far = mesh.parent.getObjectByName(mesh.name.replace("near", "far"));
      if (far) pines.push({ mesh, near: mesh.geometry, far: far.geometry });
    }
  });

  let lastTown, lastIsland;
  let distantPines = false,
    distantTree = false;
  return function update(camera) {
    const pos = camera.position;
    if (vehicle)
      vehicle.visible =
        !!town?.visible && vehicle.position.distanceToSquared(pos) < 320 ** 2;
    for (const item of limits)
      item.mesh.visible = item.center.distanceToSquared(pos) < item.limit;
    // Heavy batches only change when the camera has moved appreciably.
    if (
      town?.visible &&
      (!lastTown || lastTown.distanceToSquared(pos) > 10 ** 2)
    ) {
      lastTown ??= pos.clone();
      lastTown.copy(pos);
      for (const refresh of trees) refresh(pos);
    }
    if (!island?.visible || island.parent?.visible === false) return;
    if (!lastIsland || lastIsland.distanceToSquared(pos) > 3 ** 2) {
      lastIsland ??= pos.clone();
      lastIsland.copy(pos);
      for (const {mesh, center, range} of ornaments) {
        // Hysteresis prevents toggling back and forth on a swaying boat.
        const limit = range + (mesh.layers.mask ? 8 : 0);
        mesh.layers.mask = +(center.distanceToSquared(pos) < limit * limit);
      }
      for (const refresh of details) refresh(pos);
      const outsideSquare = pos.lengthSq() > (distantTree ? 82 : 94) ** 2;
      if (outsideSquare !== distantTree) {
        distantTree = outsideSquare;
        for (const part of treeDetails)
          part.mesh.geometry = outsideSquare ? part.far : part.near;
      }
      // Beyond the treeline, reuse the existing tiered pine geometry.
      const far = pos.lengthSq() > (distantPines ? 340 : 365) ** 2;
      if (far !== distantPines) {
        distantPines = far;
        for (const p of pines) p.mesh.geometry = far ? p.far : p.near;
      }
    }
  };
}
