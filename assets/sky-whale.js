import { instrument } from "./harbour.js";

// One articulated model in two scales. The spine is local +Z. Pectoral
// fins and the paired horizontal flukes are lofted along local X.
const { sin, cos, PI } = Math;
function buildWhale(T) {
  const model = new T.Group(),
    clock = { value: 0 },
    tint = { value: new T.Color(0x8fffe9) };
  model.name = "Stargazer";
  const positions = [],
    indices = [],
    uv = [],
    parts = [];
  function loft(rows, side, part, segments = 36) {
    const offset = positions.length / 3;
    rows.forEach(([u, v, w, r], i) => {
      for (let n = 0; n <= segments; n++) {
        const t = (n / segments) * PI * 2;
        if (!side) positions.push(w * sin(t), v + r * cos(t), u);
        else positions.push(u * side, v + r * cos(t), w[0] + w[1] * sin(t));
        uv.push(n / segments, i / (rows.length - 1));
        parts.push(part);
        if (i > 0 && n > 0) {
          const a = offset + i * (segments + 1) + n,
            b = a - segments - 1;
          indices.push(b - 1, b, a, a, a - 1, b - 1);
        }
      }
    });
  }
  // Broad rounded rostrum, deep throat, narrow peduncle and a forked tail.
  loft(
    [
      [5.2, 0.11, 0.01, 0.01],
      [5.1, 0.12, 0.49, 0.22],
      [4.87, 0.1, 0.86, 0.43],
      [4.4, 0.04, 1.18, 0.68],
      [3.7, 0.03, 1.41, 0.94],
      [2.8, 0.04, 1.55, 1.15],
      [2, 0.025, 1.57, 1.24],
      [1, 0, 1.5, 1.28],
      [0, -0.025, 1.38, 1.22],
      [-1, 0, 1.2, 1.05],
      [-2, 0.03, 0.96, 0.86],
      [-3, 0.07, 0.68, 0.66],
      [-4, 0.13, 0.44, 0.47],
      [-5, 0.18, 0.29, 0.34],
      [-5.65, 0.17, 0.28, 0.26],
      [-6.36, 0.17, 0.02, 0.01],
    ],
    0,
    0,
  );
  for (const side of [-1, 1]) {
    loft(
      [
        [0, 0.16, [-5.73, 0.56], 0.21],
        [0.55, 0.15, [-5.79, 0.8], 0.16],
        [1.27, 0.19, [-6, 0.78], 0.14],
        [1.95, 0.28, [-6.39, 0.6], 0.11],
        [2.65, 0.49, [-7, 0.31], 0.075],
        [3, 0.76, [-7.5, 0.06], 0.015],
      ],
      side,
      1,
    );
    loft(
      [
        [0.93, -0.34, [1.64, 0.68], 0.29],
        [1.52, -0.43, [1.41, 0.71], 0.24],
        [2, -0.59, [0.98, 0.63], 0.18],
        [2.45, -0.79, [0.48, 0.63], 0.14],
        [2.95, -1.02, [-0.11, 0.54], 0.11],
        [3.45, -1.27, [-0.75, 0.47], 0.09],
        [3.85, -1.45, [-1.34, 0.34], 0.073],
        [4.17, -1.57, [-1.94, 0.2], 0.059],
        [4.32, -1.58, [-2.38, 0.03], 0.01],
      ],
      side,
      2,
    );
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute("part", new T.Float32BufferAttribute(parts, 1));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const skin = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { time: clock, tint },
    vertexShader: `
      attribute float part;
      uniform float time;
      varying vec3 obj; varying vec3 norm;varying vec3 eye;varying vec2 st; varying float region;
      void main() {
        obj=position; st=uv;region=part;
        vec3 p=position;
        float tail=smoothstep(0.,6.5,-p.z);
        float t=time*1.75;
        p.y+=tail*(1.23*sin(t+p.z*.36)+.46);
        p.x+=tail*.32*cos(t*.51+p.z*.28);
        if(part>1.5) p.y+=.63*sin(t*.52+sign(p.x)*.6)*smoothstep(1.,4.,abs(p.x));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        eye=-mv.xyz;norm=normalMatrix*normal;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying vec3 obj; varying vec3 norm;varying vec3 eye;varying vec2 st; varying float region;
      uniform vec3 tint; uniform float time;
      float hash(vec2 p){return fract(sin(dot(p,vec2(48.25,182.7)))*35735.9);}
      float stars(vec2 p) {
        vec2 cell=floor(p); float n=hash(cell);
        vec2 d=fract(p)-.18-.64*vec2(n,hash(cell+90.));
        return step(.74,n)*(1.-smoothstep(0.,.095,length(d)))*(.7+.3*sin(time*2.+n*280.));
      }
      void main(){
        vec3 n=normalize(norm);float edge=1.-abs(dot(n,normalize(eye)));
        vec2 p=vec2(obj.z, atan(obj.y,abs(obj.x))*2.);
        float jaw=.07-.39*smoothstep(0.,4.9,5.14-obj.z)+.095*sin(obj.z*.94);
        float mouth=smoothstep(.8,2.85,obj.z);
        float y=obj.y-jaw;
        float chin=(1.-smoothstep(-.13,.03,y))*(.18+.82*mouth);
        vec3 ink=vec3(.012,.035,.095);
        float ribbons=sin(p.x*1.71+p.y*3.+2.9*sin(p.x*.7-p.y+time*.26));
        vec3 col=mix(ink,tint*.34,.16+.39*pow(.5+.5*ribbons,2.)+.28*max(0.,obj.y));
        col+=vec3(.08,.04,.24)*(.5+.5*cos(p.x*1.46+p.y*4.));
        float pleats=.75+.25*cos(60.*atan(y,abs(obj.x))+.7*obj.z);
        if(region<.5){
          col=mix(col,mix(tint,vec3(.62,.82,1.),.55)*pleats,chin);
          col+=tint*1.3*mouth*(1.-smoothstep(.008,.04,abs(y)));
          col+=tint*2.*(1.-smoothstep(.06,.106,distance(obj.zy,vec2(2.43,-.035))));
        }else{
          col+=tint*pow(st.y,2.)*.76;
        }
        col+=vec3(1.,.92,.76)*2.*(stars(p*4.2)+.53*stars(p*9.8));
        col+=tint*(.19*edge+1.9*pow(edge,3.3));
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  model.add(new T.Mesh(geo, skin));
  // A wake of stars separates into two fine currents behind the tail.
  const wake = new T.BufferGeometry(),
    values = [];
  for (let i = 0; i < 780; i++)
    values.push(i / 780, Math.sin(i * 1.618) * 7.4, Math.cos(i * 51.69));
  wake.setAttribute("position", new T.Float32BufferAttribute(values, 3));
  const dust = new T.Points(
    wake,
    new T.ShaderMaterial({
      uniforms: { time: clock, tint },
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float time; varying float alpha;
      void main(){
        float a=fract(position.x+time*.081);
        float w=position.y;
        float z=1.3-a*11.;
        float y=sin(a*6.4-time*.98)*.59+.34+position.z*(.48+a*1.2);
        y+=.3*sin(w+time*.51)+.38*step(.93,abs(position.z))*sin(w*3.);
        vec4 v=modelViewMatrix*vec4(sin(w*3.)*(1.25+a),y,z,1.);
        alpha=sin(3.141592*a)*(.62+.38*cos(w*4.+time));
        gl_Position=projectionMatrix*v;
        gl_PointSize=1.8+2.1*pow(abs(position.z),5.);
      }`,
      fragmentShader: `varying float alpha;uniform vec3 tint;
      void main(){gl_FragColor=vec4(mix(tint,vec3(1.),.42),alpha*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));}`,
    }),
  );
  dust.frustumCulled = false;
  model.add(dust);
  return { model, clock, tint };
}

export function paintSky(T) {
  const button = document.getElementById("whale"),
    coast = document.getElementById("coast");
  const canvas = button.querySelector("canvas");
  let renderer;
  try {
    renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    return;
  }
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-10, 10, 5, -5, 0.01, 100);
  cam.position.z = 24;
  const { model, clock, tint } = buildWhale(T);
  scene.add(model);
  const palette = {
    home: 0x84fede,
    baratie: 0xffbe69,
    blue: 0x6cfaff,
    heavens: 0xff9ed9,
  };
  let dx = 0,
    dy = 0,
    px = 0,
    py = 0,
    hover = false,
    last = 0,
    enabled = true,
    handle;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function resize() {
    if (!enabled) return;
    const w = button.clientWidth,
      h = button.clientHeight;
    if (w < 1 || h < 1) return;
    const ratio = Math.min(
      devicePixelRatio || 1,
      1.6,
      Math.sqrt(590000 / (w * h)),
    );
    renderer.setSize(w * ratio, h * ratio, false);
    cam.top = Math.max(4.95, (9 * h) / w);
    cam.bottom = -cam.top;
    cam.right = (cam.top * w) / h;
    cam.left = -cam.right;
    cam.updateProjectionMatrix();
    last = 0;
  }
  function frame(now) {
    if (!enabled) return;
    if (!reduced.matches && !coast.classList.contains("paused")) handle = requestAnimationFrame(frame);
    if (document.hidden || (!reduced.matches && now - last < 30)) return;
    const dt = Math.min(0.08, (now - last) / 1000);
    last = now;
    clock.value += reduced.matches ? 0 : dt;
    const t = clock.value;
    px += (dx - px) * (1 - Math.exp(-dt * 3.2));
    py += (dy - py) * (1 - Math.exp(-dt * 3.2));
    model.rotation.set(
      -0.06 + 0.1 * sin(t * 0.84) + py * 0.11,
      -1.16 + px * 0.22 + 0.13 * sin(t * 0.52),
      -0.24 + 0.08 * cos(t * 0.89) + 0.12 * px,
      "ZYX",
    );
    model.rotateZ(-0.52 + 0.14 * sin(t * 0.87) + 0.2 * py);
    model.position.set(
      -1.53 + 0.79 * px + 0.45 * sin(t * 0.62),
      -0.12 + 0.62 * py + 0.28 * cos(t * 1.2),
      0,
    );
    const s = hover ? 1.09 : 1;
    model.scale.setScalar(model.scale.x + (s - model.scale.x) * dt * 4);
    tint.value.setHex(palette[coast.dataset.place]);
    renderer.render(scene, cam);
  }
  button.hidden = false;
  function sync() {
    enabled = !coast.inert && !coast.hidden && coast.dataset.view === "painting";
    cancelAnimationFrame(handle);
    if (enabled) {
      resize();
      handle = requestAnimationFrame(frame);
    }
  }
  new MutationObserver(sync).observe(coast, {
    attributes: true,
    attributeFilter: ["inert", "hidden", "data-place", "data-view", "class"],
  });
  addEventListener("resize", sync);
  reduced.addEventListener("change", sync);
  coast.addEventListener("pointermove", (e) => {
    if (!reduced.matches) {
      dx = (2 * e.clientX) / innerWidth - 1;
      dy = 1 - (2 * e.clientY) / innerHeight;
    }
  });
  button.onpointerenter = () => (hover = true);
  button.onpointerleave = () => (hover = false);
  sync();
}

export function skyRide(T, scene, reduced, harbour) {
  const { model, clock, tint } = buildWhale(T);
  scene.add(model);
  model.visible = false;
  model.scale.setScalar(1.68);
  // The calves share the parent's geometry, textures, shader and time.
  const calves = [model.clone(), model.clone()];
  // A moving model inside the brass instrument shows where to board.
  // Share the main skin and geometry, omitting the full-size particle wake.
  const dial = model.children[0].clone();
  dial.name = "Whale in the brass armillary";
  dial.position.set(instrument.x, instrument.y, instrument.z);
  dial.scale.setScalar(0.106);
  harbour.add(dial);
  for (const calf of calves) scene.add(calf);
  function pod(visible, now) {
    for (let i = 0; i < 2; i++) {
      const calf = calves[i];
      calf.visible = visible;
      if (!visible) continue;
      calf.position.set(
        7 + i * 4,
        -1 + sin(now * 0.77 + i) * 0.82,
        2 - i * 8 + sin(now * 0.66 + i) * 1.9,
      );
      calf.position.applyQuaternion(model.quaternion).add(model.position);
      calf.quaternion.copy(model.quaternion);
      calf.rotateY(0.16 * sin(now * 0.51 + i));
      calf.rotateX(0.15 * cos(now * 0.77 + i));
      calf.scale.setScalar(0.85 - i * 0.24);
    }
  }
  function paint(id) {
    tint.value.setHex(
      id === "heavens" ? 0xffadf5 : id === "baratie" ? 0xffbf80 : 0x8effec,
    );
  }
  let base,
    phase = 0,
    radius = 0,
    height = 0,
    altitude = 0,
    climb = 0,
    throttle = 0,
    speed = 1,
    lift = 0;
  const seat = new T.Vector3();
  return {
    id: "sky",
    yaw: 0,
    head: 4.6,
    pitch: 0.56,
    dist: 25,
    side: 1.39,
    off: "Land on the island",
    dial(camera, now) {
      dial.visible = camera.distanceToSquared(dial.position) < 72 * 72;
      if (!dial.visible) return;
      const t = reduced ? 0 : now;
      clock.value = t;
      paint("home");
      dial.rotation.set(0.1, -PI/2 + 0.4 * sin(t * 0.6), -0.18, "ZYX");
      dial.position.y = instrument.y + 0.085 * sin(t * 1.2);
    },
    migrate(site, plan, now) {
      pod(false, now);
      model.visible = !!site && !plan?.area.swim && !reduced;
      if (!model.visible) return;
      const home = site.id === "home";
      const radius = home ? 211 : 124;
      const angle = home ? now * 0.053 - 1.16 : now * 0.073 - 0.65;
      const height = site.id === "heavens" ? (plan?.base ?? 0)+20 : home ? 68 : 36;
      paint(site.id);
      model.position.set(
        site.x + sin(angle) * radius,
        height + sin(angle * 3) * 9,
        site.z - cos(angle) * radius,
      );
      model.rotation.set(-0.2 * cos(angle * 3), PI * 0.5 - angle, -0.23, "YXZ");
      model.scale.setScalar(site.id === "heavens" ? 3.8 : home ? 5 : 3);
      clock.value = now;
    },
    begin(id, pos) {
      phase = altitude = climb = throttle = lift = 0;
      speed = 1;
      base = pos.clone();
      radius = id === "home" ? 182 : id === "heavens" ? 171 : 81;
      height = id === "home" ? 84 : id === "heavens" ? 314 : 43;
      this.pitch = id === "heavens" ? 0.51 : 0.59;
      base.z -= id === "home" ? 133 : id === "heavens" ? 57 : 32;
      model.visible = true;
      model.scale.setScalar(1.68);
      paint(id);
      this.update(0, 0);
    },
    steer(keys, stick) {
      climb = stick.active
        ? -stick.y
        : Number(keys.has("w") || keys.has("arrowup")) -
          Number(keys.has("s") || keys.has("arrowdown"));
      throttle = stick.active
        ? stick.x
        : Number(keys.has("d") || keys.has("arrowright") || keys.has("shift")) -
          Number(keys.has("a") || keys.has("arrowleft"));
    },
    update(dt, now) {
      const ease = 1 - Math.exp(-dt * 3.6);
      speed += (1 + 0.82 * throttle - speed) * ease;
      lift += (climb - lift) * ease;
      altitude = Math.max(-0.38, Math.min(0.49, altitude + lift * dt * 0.25));
      phase += dt * (reduced ? 0.084 : 0.17) * speed;
      clock.value = now;
      const a = phase;
      model.position.set(
        base.x + radius * sin(a),
        height * (1 + altitude + 0.15 * sin(a * 2)),
        base.z + radius * cos(a),
      );
      this.yaw = a + PI / 2;
      model.rotation.set(
        -0.1 * cos(2 * a) - lift * 0.18,
        this.yaw,
        0.11 * speed + 0.035 * sin(a * 4),
        "YXZ",
      );
      pod(true, now);
      model.updateMatrixWorld();
      return false;
    },
    seat(target) {
      target.copy(model.localToWorld(seat.set(0, 1.28, 1.1)));
    },
    end() {
      model.visible = false;
      pod(false, 0);
      return base;
    },
  };
}
