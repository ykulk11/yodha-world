// The reef has its own surface, light shafts and plankton in world space.
// Everything animates in three draw calls independent of the viewport size.
export function makeReef(T, root, plan) {
  const clock = { value: 0 };
  const surface = new T.Mesh(
    new T.PlaneGeometry(210, 210),
    new T.ShaderMaterial({
      uniforms: { uTime: clock },
      side: T.DoubleSide,
      vertexShader: `varying vec2 vP;
      void main(){vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vP;
      uniform float uTime;
      void main(){
        vec2 p=vP*.68;
        float t=uTime*.69;
        float wave=sin(p.x+sin(1.6*p.y+t)+t)+cos(p.y-1.7*t+sin(p.x*.87));
        float rim=smoothstep(.45,.96,abs(cos(1.89*wave)));
        float light=pow(max(0.,1.-length((vP+vec2(8.,-6.))/55.)),2.);
        vec3 col=mix(vec3(.005,.13,.25),vec3(.045,.62,.75),.52+.22*wave);
        col+=vec3(.27,.45,.5)*(rim*.27 + light*1.28);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  );
  surface.rotation.x = Math.PI / 2;
  surface.position.y = 12.7;
  surface.name = "Sunlit surface";
  root.add(surface);
  const points = [],
    uvs = [];
  let seed = 6067;
  const hash = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 48; i++) {
    const x = hash() * 92 - 46,
      z = hash() * 86 - 43,
      w = 0.2 + hash() * 2.15;
    for (const [u, v] of [
      [0, 0],
      [0, 1],
      [1, 0],
      [0, 1],
      [1, 1],
      [1, 0],
    ]) {
      points.push(
        x + (u - 0.5) * w * (2.8 - v * 1.8) + v * 5,
        v * 12.6,
        z + v * 1.5,
      );
      uvs.push(u, v);
    }
  }
  const field = new T.BufferGeometry();
  field.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  field.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
  const shafts = new T.Mesh(
    field,
    new T.ShaderMaterial({
      uniforms: { uTime: clock },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      forceSinglePass: true,
      vertexShader: `varying vec2 vUv; varying float fade;
      uniform float uTime;
      void main(){
        vUv=uv;vec3 pos=position;
        pos.x+=sin(uTime*.45+pos.z)*.45;
        vec4 eye=modelViewMatrix*vec4(pos,1.);
        fade=smoothstep(.1,3.,-eye.z)*(1.-smoothstep(12.,40.,-eye.z));
        gl_Position=projectionMatrix*eye;
      }`,
      fragmentShader: `varying vec2 vUv; varying float fade;
      void main(){
        float beam=pow(max(0.,sin(vUv.x*3.14159)),2.)*vUv.y;
        gl_FragColor=vec4(.24,.88,1.,beam*.145*fade);
      }`,
    }),
  );
  root.add(shafts);
  const plankton = new T.BufferGeometry();
  const p = new Float32Array(5000 * 3);
  for (let j = 0; j < p.length; j += 3) {
    p[j] = hash() * 100 - 50;
    p[j + 1] = hash() * 12;
    p[j + 2] = hash() * 90 - 45;
  }
  plankton.setAttribute("position", new T.BufferAttribute(p, 3));
  const specks = new T.Points(
    plankton,
    new T.PointsMaterial({
      size: 0.031,
      color: 0x92faff,
      opacity: 0.44,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  root.add(specks);
  plan.tick.push((time) => {
    clock.value = time;
    specks.position.set(
      Math.cos(time * 0.19) * 1.4,
      Math.sin(time * 0.36) * 0.42,
      Math.sin(time * 0.19) * 1.4,
    );
  });
}

// Capture and restore the outdoor lighting around each dive and surface.
export function waterView(T, scene, stage, actor) {
  const tint = new T.Color(0x08678b);
  const haze = new T.FogExp2(tint, 0.042);
  let hidden = [],
    saved;
  function surface() {
    if (!saved) return;
    for (const node of hidden) node.visible = true;
    hidden = [];
    scene.background = saved.background;
    scene.fog = saved.fog;
    stage.lights.hemi.color.copy(saved.hemi);
    stage.lights.hemi.intensity = saved.intensity;
    stage.lights.sun.color.copy(saved.sun);
    stage.lights.sun.intensity = saved.strength;
    stage.lights.rim.color.copy(saved.rim);
    stage.renderer.shadowMap.enabled = saved.shadow;
    saved = null;
  }
  return {
    surface,
    dive(spot) {
      const { hemi, sun, rim } = stage.lights;
      saved = {
        background: scene.background,
        fog: scene.fog,
        hemi: hemi.color.clone(),
        intensity: hemi.intensity,
        sun: sun.color.clone(),
        strength: sun.intensity,
        rim: rim.color.clone(),
        shadow: stage.renderer.shadowMap.enabled,
      };
      scene.fog = haze;
      scene.background = tint;
      const reef = spot.plans.reef.root;
      for (const node of [...scene.children, ...spot.group.children]) {
        if (
          !node.visible ||
          node.isLight ||
          node === actor.group ||
          node === spot.group ||
          node === reef
        )
          continue;
        node.visible = false;
        hidden.push(node);
      }
      hemi.color.setHex(0xa9f6ff);
      hemi.intensity = 1.55;
      sun.color.setHex(0xaafaff);
      sun.intensity = 2.1;
      rim.color.setHex(0x4cbdfc);
      stage.renderer.shadowMap.enabled = false;
    },
  };
}
