// Geometry, floor plans and collision data share one metre-based local frame.
// Render repeated boxes and spheres in a single batch per island.
export function islandKit(T, site, group) {
  const colliders = [],
    walk = [];
  const material = new T.MeshLambertMaterial({ flatShading: true });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      "outgoingLight += diffuseColor.rgb * vec3(0.225,0.225,0.25);\n#include <opaque_fragment>",
    );
  };
  const batches = new Map();
  const temp = new T.Object3D();
  const axis = new T.Vector3(0, 1, 0),
    direction = new T.Vector3();
  const css = (color) => "#" + new T.Color(color).getHexString();
  function add(key, geometry, ink) {
    if (!batches.has(key))
      batches.set(key, { geometry: geometry(), matrices: [], colors: [] });
    const batch = batches.get(key);
    temp.updateMatrix();
    batch.matrices.push(temp.matrix.clone());
    batch.colors.push(new T.Color(ink));
  }
  function place(x, y, z, w, h, d, yaw = 0, pitch = 0, roll = 0) {
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.rotation.set(pitch, yaw, roll, "YXZ");
  }
  function column(top, bottom, sides, ink) {
    const size = Math.max(top, bottom);
    const a = +(top / size).toFixed(2),
      b = +(bottom / size).toFixed(2);
    temp.scale.x = temp.scale.z = size;
    add(
      "column" + [sides, a, b],
      () => new T.CylinderGeometry(a, b, 1, sides),
      ink,
    );
  }
  function plan(type, x, z, w, d, rot) {
    const item = { type, x: x + site.x, z: z + site.z, w, d, rot };
    if (type === "rect") walk.push(item);
    else colliders.push({ ...item, tall: true });
  }
  return {
    colliders,
    walk,
    wall: (x, z, w, d, rot = 0) => plan("box", x, z, w, d, rot),
    floor: (x, z, w, d, rot = 0) => plan("rect", x, z, w, d, rot),
    box(x, y, z, w, h, d, ink, yaw = 0, pitch = 0, roll = 0) {
      place(x, y, z, w, h, d, yaw, pitch, roll);
      add("box", () => new T.BoxGeometry(), ink);
    },
    ball(x, y, z, rx, ry, rz, ink) {
      place(x, y, z, rx, ry, rz);
      add("ball", () => new T.SphereGeometry(1, 12, 9), ink);
    },
    cyl(x, y, z, top, bottom, h, ink, sides = 24, yaw = 0) {
      place(x, y, z, 1, h, 1, yaw);
      column(top, bottom, sides, ink);
    },
    rod([x, y, z], [u, v, w], r, ink, top = r, sides = 8) {
      direction.set(u - x, v - y, w - z);
      const length = direction.length();
      if (!length) return;
      place((x + u) / 2, (y + v) / 2, (z + w) / 2, 1, length, 1);
      temp.quaternion.setFromUnitVectors(axis, direction.normalize());
      column(top, r, sides, ink);
    },
    ring(x, y, z, r, tube, ink, yaw = 0, pitch = 0) {
      const ratio = +(tube / r).toFixed(3);
      place(x, y, z, r, r, r, yaw, pitch);
      add("torus" + ratio, () => new T.TorusGeometry(1, ratio, 6, 36), ink);
    },
    sign(text, x, y, z, w, h, ink, bg, yaw = 0) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.min(1024, Math.max(128, Math.ceil((160 * w) / h)));
      canvas.height = Math.ceil((canvas.width * h) / w);
      const c = canvas.getContext("2d");
      if (bg != null) {
        c.fillStyle = css(bg);
        c.fillRect(0, 0, canvas.width, canvas.height);
      }
      c.fillStyle = css(ink);
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font =
        "bold " +
        Math.round(0.82 * canvas.height) +
        "px " +
        (site.id === "baratie" ? "Georgia,serif" : "Arial,sans-serif");
      c.fillText(
        text,
        canvas.width / 2,
        canvas.height * 0.54,
        canvas.width * 0.94,
      );
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      const sign = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({
          map,
          alphaTest: 0.35,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        }),
      );
      sign.name = text;
      sign.position.set(x, y, z);
      sign.rotation.y = yaw;
      group.add(sign);
    },
    finish() {
      // Merge rare tapered shapes into one mesh, keeping large batches instanced.
      const positions = [],
        normals = [],
        colors = [];
      for (const { geometry, matrices, colors: inks } of batches.values()) {
        if (matrices.length >= 12) {
          const mesh = new T.InstancedMesh(geometry, material, matrices.length);
          matrices.forEach((m, i) => {
            mesh.setMatrixAt(i, m);
            mesh.setColorAt(i, inks[i]);
          });
          group.add(mesh);
        } else {
          const base = geometry.index ? geometry.toNonIndexed() : geometry;
          for (let i = 0; i < matrices.length; i++) {
            const shape = base.clone().applyMatrix4(matrices[i]);
            positions.push(...shape.attributes.position.array);
            normals.push(...shape.attributes.normal.array);
            for (let j = 0; j < shape.attributes.position.count; j++)
              colors.push(inks[i].r, inks[i].g, inks[i].b);
            shape.dispose();
          }
          if (base !== geometry) base.dispose();
          geometry.dispose();
        }
      }
      if (positions.length) {
        const g = new T.BufferGeometry();
        for (const [key, values] of [
          ["position", positions],
          ["normal", normals],
          ["color", colors],
        ])
          g.setAttribute(key, new T.Float32BufferAttribute(values, 3));
        const vertexPaint = material.clone();
        vertexPaint.vertexColors = true;
        vertexPaint.onBeforeCompile = material.onBeforeCompile;
        group.add(new T.Mesh(g, vertexPaint));
      }
      group.traverse((child) => {
        if (child.isMesh && child.material.isMeshLambertMaterial) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      batches.clear();
    },
  };
}
