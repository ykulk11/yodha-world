// The observatory is a working model of the sky on the opening page.
// The surface and weather use different angular velocities. The five
// moons come to life when their corresponding portfolio rooms are visited.
import { ink } from "./winter-workshop.js";
const {sin, cos, PI} = Math;
const tau = 2*PI;
const cyan = 0x52eaff, white = 0xebf9ff, gold = 0xffad47;
const dark = 0x0c1835, panel = 0x253a64;
const height = 34, radius = 13.1;

function sphere(T, hub, time, completion) {
  // A tiny repeatable texture lets the fragment shader sample a smooth 3D
  // field, including at the poles and on the far side of the globe.
  const bytes = new Uint8Array(128*128*4);
  let state = 43;
  for (let i=0;i<bytes.length;i++) {
    state = Math.imul(state,1664525)+1013904223 | 0;
    bytes[i] = state>>>24;
  }
  const map = new T.DataTexture(bytes,128,128,T.RGBAFormat);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  const material = new T.ShaderMaterial({
    uniforms:{noiseMap:{value:map},time,completion},
    vertexShader:`
      varying vec3 local,viewNormal,direction;
      void main(){
        local=position;
        vec4 p=modelViewMatrix*vec4(position,1.);
        viewNormal=normalMatrix*normal;
        direction=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D noiseMap;
      uniform float time,completion;
      varying vec3 local,viewNormal,direction;
      float field(vec3 p){
        vec3 n=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        vec2 uv=n.xy+f.xy+n.z*vec2(17.,43.)+.5;
        float a=texture2D(noiseMap,uv/128.).x;
        float b=texture2D(noiseMap,(uv+vec2(17.,43.))/128.).x;
        return mix(a,b,f.z);
      }
      float fractal(vec3 p) {
        return .51*field(p)+.26*field(p*2.05+1.2)+
          .14*field(p*4.2+11.)+.073*field(p*8.7+7.1)+.033*field(p*17.7);
      }
      void main(){
        vec3 n=normalize(local);
        vec3 V=normalize(direction);
        float grazing=1.-clamp(dot(normalize(viewNormal),V),0.,1.);
        vec3 p=n*3.86+vec3(2.5,1.7,3.4);
        float d=fractal(p);
        float sun=clamp(.48+.65*dot(n,normalize(vec3(.7,.6,.42))),.08,1.);
        float land=smoothstep(.525,.55,d);
        float coast=exp(-abs(d-.521)*76.);
        vec3 sea=mix(vec3(.006,.043,.35),vec3(.006,.47,1.04),smoothstep(.3,.53,d));
        vec3 earth=mix(vec3(.03,.88,.71),vec3(.29,1.,.76),smoothstep(.55,.66,d));
        vec3 surface=mix(sea,earth,land)*(.22+.83*sun)+coast*vec3(.27,.78,.67);
        float cities=smoothstep(.79,.97,field(n*142.));
        surface+=vec3(2.3,1.1,.35)*cities*land*(1.1-sun);
        float angle=.046*time+.6*sin(4.*n.y+field(p*1.4)*1.6);
        n.xz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*n.xz;
        float clouds=smoothstep(.51,.674,fractal(n*vec3(5.,9.,5.)+7.3));
        surface=mix(surface,vec3(.29,.75,1.)*(.62+sun),.77*clouds);
        vec2 polar=vec2(atan(n.z,n.x),asin(clamp(n.y,-1.,1.)));
        vec2 grid=1.-smoothstep(vec2(.01),max(vec2(.012),fwidth(polar)*7.2),abs(sin(polar*12.)));
        surface+=max(grid.x,grid.y)*vec3(.048,.12,.125);
        float rim=pow(grazing,2.55);
        surface+=rim*vec3(.26,1.58,2.54)+pow(grazing,7.)*vec3(1.2);
        surface+=vec3(.49,.23,.31)*completion*pow(grazing,1.6);
        gl_FragColor=vec4(surface,1.);
      }`,
  });
  const geo=new T.SphereGeometry(1,72,48);
  const world=new T.Mesh(geo,material);
  world.name="Atlas planet";
  world.scale.setScalar(radius);
  hub.add(world);
  const air=new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true, side:T.BackSide,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      varying vec3 eye,norm;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        norm=normalMatrix*normal;eye=p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 eye,norm;
      void main(){
        float d=dot(normalize(eye),normalize(norm));
        float f=smoothstep(0.,.47,d);
        gl_FragColor=vec4(.06,.74,1.,f*f*f*.81);
      }`,
  }));
  air.scale.setScalar(radius*1.128);
  hub.add(air);
  return world;
}

// Curved outriggers, with mirrored ceramic fins either side of the dome.
// Their two faces taper separately so the tips read from the harbour too.
function cradle(yard) {
  const {post,ring,box} = yard.frame();
  post(dark,0,.49,0,13.76,1.05,13.44,64);
  post(cyan,0,1.05,0,13.52,.17,13.47,64,2.1);
  post(white,0,1.47,0,13.6,.72,12.9,64);
  post(panel,0,2,0,12.41,.46,12,64);
  post(dark,0,4.33,0,11.53,4.24,11.52,64);
  post(white,0,6.35,0,12.48,.47,11.88,64);
  ring(gold,0,6.04,0,12.35,.13,72,2.15,true);
  const level = (f,r,y,offset,a) => [r*sin(a),y+offset,r*cos(a)];
  for(let j=0;j<48;j++){
    const a=tau*j/48, f=yard.frame(0,0,0,a);
    const lit=j%3!==0;
    const tint=lit ? (j%2 ? 0xff9c55:0xffbf75) : cyan;
    f.box(tint,0,4.26,11.54,1.38,3.52,.08,0,lit?.83:.9);
    f.box(dark,-.746,4.31,11.62,.115,4.14,.29);
    f.box(panel,0,5.67,11.67,1.58,.14,.3);
    f.box(dark,0,3.05,11.71,1.43,.1,.31);
    if(!lit) f.box(white,0,4.18,11.77,.29,4.17,.49);
    const p=(i,theta=0)=>level(f,11.9*cos(i*PI/18),6.55+6.7*sin(i*PI/18),0,theta);
    for(let i=0;i<8;i++) {
      const edge=PI/48;
      f.face(i%2?0x184e96:0x2063a1,[p(i,-edge),p(i,edge),p(i+1,edge),p(i+1,-edge)],.73);
      f.rod(j%3 ? dark : white,p(i,edge),p(i+1,edge),j%3?.081:.23);
      if(i%2===1) f.rod(i===5 ? cyan : dark,p(i,-edge),p(i,edge),.084,i===5?1.68:0);
    }
  }
  for(const [y,r] of [[12.96,3.05],[13.54,2.21],[14.32,1.36]]) {
    post(white,0,y,0,r,.78,r*.8,32);
    ring(cyan,0,y+.44,0,r,.12,48,2.4,true);
  }
  for(let a of [-PI/2,PI/2,PI,0]) {
    const f=yard.frame(0,0,0,a);
    const flank=(n,side,sideDepth)=>{
      const r=n/(a===0||a===PI ? 27:36);
      const wide=(a===0||a===PI)?.58:1;
      const width=2.13*(1-r**2.27)+.11;
      const depth=1.29*(1-r**2.4)+.1;
      return [side*width,1.7+r*32.62*wide,
        12.13-3.7*sin(r*PI*1.76)+2.96*r**4+sideDepth*depth];
    };
    const steps=(a===0||a===PI)?27:36;
    for(let i=0;i<steps;i++) {
      const pt=(s,d)=>[flank(i,s,d),flank(i+1,s,d)];
      for(const side of [-1,1]){
        const [u,v]=pt(side,-1),[w,x]=pt(side,1);
        f.face(white,[u,v,x,w]);f.rod(dark,w,x,.11);
        const [c,d]=pt(side*.62,1.025);
        f.rod(side===1?gold:cyan,c,d,.155,2.13);
      }
      for(const edge of [-1,1]){
        const [u,v]=pt(-1,edge),[w,x]=pt(1,edge);
        f.face(edge<0 ? white:panel,[u,v,x,w]);
      }
      f.rod(ink.ivory,...pt(0,1.09),.22,1.36);
    }
  }
  // Magnet at the apex of the lantern.
  for(let j=0;j<5;j++){
    ring(j%2 ? cyan:gold,0,15.47+.62*j,0,1.5+j*.57,.076,48,1.97,true);
  }
}

export function createOrrery(T,group,yard,slots) {
  cradle(yard);
  const hub=new T.Group();
  hub.name="Orbital observatory";
  hub.position.y=height;
  group.add(hub);
  const time={value:0},completion={value:0};
  const planet=sphere(T,hub,time,completion);
  const planes=[new T.Group(),new T.Group()];
  const orbitR=[20.8,23.35];
  for(let j=0;j<planes.length;j++) {
    const plane=planes[j];
    const color=new T.Color(j?gold:cyan);
    const material=new T.MeshBasicMaterial({color:color.clone().multiplyScalar(2.3),toneMapped:false});
    plane.add(new T.Mesh(new T.TorusGeometry(orbitR[j],.118,8,156),material));
    plane.add(new T.Mesh(new T.TorusGeometry(orbitR[j]+.51,.039,6,156),material));
    plane.rotation.order="ZXY";
    hub.add(plane);
  }
  const moons=slots.map(({accent,nav})=>{
    const geo=new T.IcosahedronGeometry(1,2);
    const satellite=new T.Mesh(geo,new T.MeshStandardMaterial({color:accent,emissive:accent,emissiveIntensity:.75,roughness:.31}));
    satellite.name="Orbit "+(nav+1);
    const arc=new T.Mesh(new T.TorusGeometry(1.57,.077,6,32),
      new T.MeshBasicMaterial({color:white,toneMapped:false}));
    arc.rotation.x=.62;
    satellite.add(arc);
    planes[nav%2].add(satellite);
    return {satellite,nav,arc};
  });
  return (clock,mask)=>{
    time.value=clock;
    hub.position.y=height+.48*sin(.69*clock);
    planet.rotation.set(.21,clock*.086+.42,.25,"ZXY");
    planes[0].rotation.x=1.37+.09*sin(clock*.23);
    planes[0].rotation.z=.38+.05*cos(clock*.16);
    planes[1].rotation.x=1.55-.1*cos(clock*.27);
    planes[1].rotation.z=-.39+.08*sin(clock*.21);
    let lit=0;
    for(const {satellite,nav,arc} of moons){
      const on=Boolean(mask&(1<<nav)),r=orbitR[nav%2];
      const angle=(nav%2?-.21:.26)*clock+nav*1.13+.51;
      satellite.position.set(r*cos(angle),r*sin(angle),0);
      satellite.scale.setScalar(on?1.22:.81);
      satellite.material.emissiveIntensity=on?2.36:.65;
      arc.visible=on;
      arc.rotation.y=clock*.67;
      if(on)lit++;
    }
    completion.value=lit/moons.length;
  };
}
