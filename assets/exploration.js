import { islandKit } from "./island-kit.js";
import { makeReef } from "./underwater.js";

// All plans use local coordinates. Collision resolution uses the original
// world's metre coordinates, including a distinct surface on each floor.
export function buildPlans(T, site, group, kit, makeArea, sea, expand) {
  const plans = {};
  const extras = new T.Group();
  extras.name = site.title + " • neighbourhood";
  group.add(extras);
  const ground = islandKit(T, site, extras);
  // The kit's floor() and wall() functions retain their original arrays.
  // Ground extensions are appended below, prior to building the area.
  const groundLabel = {
    baratie: "Dining ship & market",
    blue: "Dive club & coast",
    heavens: "Arena & night market",
  };
  function create(id, label, base, ceiling, k, root) {
    const places = [],
      tick = [];
    const plan = (plans[id] = { id, label, base, ceiling, root, places, tick });
    function add(type, key, x, z, label, radius, more) {
      places.push({
        id: site.id + "/" + id + "/" + key,
        type,
        x,
        z,
        label,
        radius,
        position: new T.Vector3(x + site.x, base, z + site.z),
        floor: id,
        accentCss: "#" + site.accent.toString(16),
        ...more,
      });
    }
    Object.assign(k, {
      T,
      group: root,
      animate(action) {
        tick.push(action);
      },
      disc(x, z, r) {
        k.walk.push({ type: "disc", x: x + site.x, z: z + site.z, r });
      },
      link(x, z, label, to, tx, tz, yaw = Math.PI, radius = 2.4) {
        add("door", "gate-" + places.length, x, z, label, radius, {
          to,
          tx,
          tz,
          yaw,
        });
      },
      find(key, x, z, title, hint, body, radius = 2.4) {
        add("find", key, x, z, title, radius, { title, hint, body });
      },
      reef(x, z, w, d, rot = 0) {
        sea.push({ type: "box", x: x + site.x, z: z + site.z, w, d, rot });
      },
      layer(key, title, base, ceiling, build) {
        const layer = new T.Group();
        layer.name = site.title + " • " + title;
        layer.position.y = base;
        layer.visible = false;
        group.add(layer);
        const next = islandKit(T, site, layer);
        const level = create(key, title, base, ceiling, next, layer);
        build(next);
        if (key === "reef") makeReef(T, layer, level);
        next.finish();
        level.area = makeArea({
          walk: next.walk,
          colliders: next.colliders,
          heightAt: () => base + 0.018,
        });
        if (Number.isFinite(ceiling)) level.area.ceiling = () => base + ceiling;
        if (key === "reef") {
          level.area.swim = { up: false, down: false };
          level.area.ceiling = (u, v) => {
            const x = u - site.x,
              z = v - site.z;
            const cave = x >= -35 && x <= -15 && z >= -26 && z <= 2;
            const wreck = Math.abs(x) <= 8 && z >= -27 && z <= 5;
            return base + (cave || wreck ? 6.9 : 10.7);
          };
        }
      },
    });
    return plan;
  }
  create("ground", groundLabel[site.id], 0, Infinity, ground, extras);
  expand?.(ground);
  kit.walk.push(...ground.walk);
  kit.colliders.push(...ground.colliders);
  ground.finish();
  return plans;
}
