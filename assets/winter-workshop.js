// The harbour and the observatory plaza use the same timber, metal and glowing
// inlay batches. A frame is a local building coordinate system, with +Z out.
const { sin, cos, PI } = Math;
export const sides = [-1, 1];
export const ink = {
  iron: 0x122135, enamel: 0x0c3544, pine: 0x175052, copper: 0x35868a,
  cedar: 0x9a5737, oak: 0x50281e, brick: 0xa33d29, red: 0xd0262b,
  gold: 0xffc45b, brass: 0xd18b3d, ivory: 0xffebc6, snow: 0xf4faff,
  slate: 0x44576a, amber: 0xffb053, flame: 0xffdd83, frost: 0x94faff,
};

export function workshop(T, parent) {
  const metal = new T.MeshStandardMaterial({ roughness: 0.52, metalness: 0.17 });
  const lamp = new T.MeshBasicMaterial({ toneMapped: false });
  const block = new T.BoxGeometry();
  const crystal = new T.OctahedronGeometry(1);
  const unit = new T.Vector3(0, 1, 0), direction = new T.Vector3();
  const part = new T.Object3D(), paint = new T.Color();
  const batches = new Map();
  const surfaces = [
    { positions: [], colors: [], indices: [] },
    { positions: [], colors: [], indices: [] },
  ];
  function instance(geometry, tint, power) {
    const key = (geometry === block ? 0 : 2) + (power ? 1 : 0);
    if (!batches.has(key))
      batches.set(key, { geometry, material: power ? lamp : metal, transforms: [], colors: [] });
    const { transforms, colors } = batches.get(key);
    part.updateMatrix();
    part.matrix.toArray(transforms, transforms.length);
    paint.setHex(tint).multiplyScalar(power || 1).toArray(colors, colors.length);
  }

  function frame(x = 0, y = 0, z = 0, yaw = 0) {
    const u = sin(yaw), v = cos(yaw);
    const point = (a, b, c) => [x + v*a + u*c, y + b, z + v*c - u*a];
    function place(a, b, c) {
      part.position.set(x + v*a + u*c, y + b, z + v*c - u*a);
    }
    function box(tint, a, b, c, w, h, d, turn = 0, power = 0, pitch = 0, angle = 0) {
      place(a, b, c);
      part.rotation.set(pitch, yaw + angle, turn, 'YXZ');
      part.scale.set(w, h, d);
      instance(block, tint, power);
    }
    function gem(tint, a, b, c, w, h, d, power = 0) {
      place(a, b, c);
      part.rotation.set(0, yaw, 0);
      part.scale.set(w, h, d);
      instance(crystal, tint, power);
    }
    function rod(tint, a, b, gauge, power = 0, depth = gauge) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const length = Math.hypot(dx, dy, dz);
      if (length < 0.0001) return;
      place(a[0] + dx/2, a[1] + dy/2, a[2] + dz/2);
      direction.set(v*dx + u*dz, dy, v*dz - u*dx).normalize();
      part.quaternion.setFromUnitVectors(unit, direction);
      part.scale.set(gauge, length + 0.2 * gauge, depth);
      instance(block, tint, power);
    }
    function face(tint, corners, power = 0) {
      const { positions, colors, indices } = surfaces[power ? 1 : 0];
      const first = positions.length / 3;
      paint.setHex(tint).multiplyScalar(power || 1);
      for (const [a, b, c] of corners) {
        positions.push(x + v*a + u*c, y + b, z + v*c - u*a);
        colors.push(paint.r, paint.g, paint.b);
      }
      for (let i = 2; i < corners.length; i++)
        indices.push(first, first + i - 1, first + i);
    }
    // A lathed profile can be used for a glass Fresnel lens, coping stones,
    // a spherical dome or a gothic finial. Each panel keeps its flat normals.
    function post(tint, a, b, c, bottom, h, top = bottom, count = 8, power = 0) {
      const low = [], high = [];
      for (let i = 0; i < count; i++) {
        const angle = (i + 0.5) * 2 * PI / count;
        low.push([a + sin(angle)*bottom, b - h/2, c + cos(angle)*bottom]);
        high.push([a + sin(angle)*top, b + h/2, c + cos(angle)*top]);
      }
      for (let i = 0; i < count; i++) {
        const j = (i + 1) % count;
        face(tint, top ? [low[i], low[j], high[j], high[i]] : [low[i], low[j], high[i]], power);
      }
      face(tint, low, power);
      if (top) face(tint, high.reverse(), power);
    }
    function ring(tint, a, b, c, radius, gauge, count = 16, power = 0, flat = false) {
      const node = i => {
        const t = i * 2 * PI / count;
        return flat ? [a + radius * sin(t), b, c + radius * cos(t)]
          : [a + radius * sin(t), b + radius * cos(t), c];
      };
      for (let i = 0; i < count; i++) rod(tint, node(i), node(i+1), gauge, power);
    }
    return { box, gem, rod, face, post, ring, point };
  }

  function finish() {
    for (const [key, { geometry, material, transforms, colors }] of batches) {
      const mesh = new T.InstancedMesh(geometry, material, transforms.length / 16);
      mesh.instanceMatrix.array.set(transforms);
      mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(colors), 3);
      mesh.name = ['Woodwork', 'Inlay', 'Facets', 'Stars'][key];
      parent.add(mesh);
    }
    for (const [i, { positions, indices, colors }] of surfaces.entries()) {
      if (!positions.length) continue;
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      geometry.setIndex(indices);
      if (!i) geometry.computeVertexNormals();
      const material = (i ? lamp : metal).clone();
      material.vertexColors = true;
      material.side = T.DoubleSide;
      const mesh = new T.Mesh(geometry, material);
      mesh.name = i ? 'Glass' : 'Architecture';
      parent.add(mesh);
    }
    // Keep only the typed arrays held by Three after uploading.
    batches.clear();
    surfaces.length = 0;
  }
  return { frame, finish };
}

export function lantern({ post, gem, box }, x, y, z, r, tint = ink.amber) {
  post(tint, x, y, z, r, 1.92*r, 0.86*r, 6, 2.35);
  for (const s of sides) {
    post(ink.brass, x, y + s*r, z, 1.08*r, 0.24*r, 1.08*r, 6);
    box(ink.iron, x + s*r*0.69, y, z, r*0.12, r*2.1, r*0.12);
  }
  post(ink.pine, x, y + 1.54*r, z, 1.25*r, 0.92*r, 0.18*r, 6);
  gem(ink.gold, x, y + 2.13*r, z, r*0.25, r*0.42, r*0.25);
}
