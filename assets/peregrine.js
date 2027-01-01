// Peregrine, an orbital cutter. One articulated model serves the hangar,
// the descent and the sailing controller. Metres, bow +Z, waterline Y=0.
const { PI, sin, cos } = Math;
const clamp = t => Math.max(0, Math.min(t, 1));
const smooth = (a,b,x) => {
  const t = clamp((x-a)/(b-a));
  return t*t*(3-2*t);
};
const ice = 0xf7f4e9, porcelain = 0xe3e8ee, alloy = 0x93a6b8, steel = 0x45556e;
const gold = 0xf1b459, copper = 0xc36a33, coal = 0x111c2d, ink = 0x162a48;
const red = 0xf34a21, scarlet = 0xbc2d16, teal = 0x69f4ff;

// Bake the static details of each rigid assembly once. Its hinge can move
// independently without a draw call for every panel, pipe or fastener.
function workshop(T) {
  const paint = new T.MeshStandardMaterial({
    vertexColors:true, roughness:.34, metalness:.28, side:T.DoubleSide,
  });
  const metal = new T.MeshStandardMaterial({
    vertexColors:true, roughness:.28, metalness:.76, side:T.DoubleSide,
  });
  const light = new T.MeshBasicMaterial({
    vertexColors:true, side:T.DoubleSide, toneMapped:false,
  });
  const glaze = new T.MeshPhysicalMaterial({
    vertexColors:true, roughness:.14, metalness:.48,
    clearcoat:1, clearcoatRoughness:.09, side:T.DoubleSide,
  });
  const parts = new Map(), tint = new T.Color();
  const tmp = new T.Vector3(), up = new T.Vector3(0,1,0);
  const V = (...args)=>new T.Vector3(...args);
  function mount(parent,name,x=0,y=0,z=0) {
    const pivot = new T.Group();
    pivot.name=name;
    pivot.position.set(x,y,z);
    parent.add(pivot);
    return pivot;
  }
  function add(parent,g,c,material=paint,k=1) {
    if(!parts.has(parent)) parts.set(parent,new Map());
    const map=parts.get(parent);
    if(!map.has(material)) map.set(material,{xyz:[],normals:[],colors:[],indices:[]});
    const {xyz,normals,colors,indices}=map.get(material);
    const {position,normal}=g.attributes, before=xyz.length/3;
    tint.setHex(c).multiplyScalar(k);
    for(let i=0;i<position.count;i++) {
      xyz.push(position.getX(i),position.getY(i),position.getZ(i));
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      colors.push(tint.r,tint.g,tint.b);
    }
    if(g.index) for(const i of g.index.array) indices.push(before+i);
    else for(let i=0;i<position.count;i++) indices.push(before+i);
    g.dispose();
  }
  function bake(){
    for(const [parent,batch] of parts) for(const [mat,b] of batch){
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(b.xyz,3));
      g.setAttribute("normal",new T.Float32BufferAttribute(b.normals,3));
      g.setAttribute("color",new T.Float32BufferAttribute(b.colors,3));
      g.setIndex(b.indices);
      const part=new T.Mesh(g,mat);
      part.name=parent.name+(mat===light?" · running lights":mat===metal?" · fittings":mat===glaze?" · canopy":" · fairings");
      parent.add(part);
    }
    parts.clear();
  }
  function box(parent,c,x,y,z,w,h,d,roll=0,mat=paint,angle=0) {
    add(parent,new T.BoxGeometry(w,h,d).rotateZ(roll).rotateY(angle).translate(x,y,z),c,mat);
  }
  function rod(parent,c,a,b,r,mat=metal,r2=r,seg=8){
    const dir=V(...b).sub(tmp.set(...a));
    const length=dir.length();
    if(length<.00001)return;
    const g=new T.CylinderGeometry(r2,r,length,seg);
    const mid=tmp.addScaledVector(dir,.5);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,dir.normalize())).translate(mid.x,mid.y,mid.z);
    add(parent,g,c,mat);
  }
  function tube(parent,c,z1,z2,r1,r2=r1,x=0,y=0,mat=metal) {
    rod(parent,c,[x,y,z1],[x,y,z2],r1,mat,r2,36);
  }
  function torus(parent,c,x,y,z,r,wire,mat=metal){
    add(parent,new T.TorusGeometry(r,wire,6,40).translate(x,y,z),c,mat,mat===light?2.8:1);
  }
  // Each row gives the station, beam, vertical radius, and centreline height.
  function skin(parent,rows,c,from=-PI,to=PI,mat=paint,x=0,y=0,segments=32){
    const xyz=[],idx=[];
    for(let i=0;i<rows.length;i++){
      const [z,rx,ry,cy]=rows[i];
      for(let j=0;j<=segments;j++){
        const a=from+(to-from)*j/segments;
        xyz.push(x+rx*sin(a),cy+y+ry*cos(a),z);
        if(i && j) {
          const b=i*(segments+1)+j-1, a=b-segments-1;
          idx.push(a,b,b+1,a,b+1,a+1);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(xyz,3));
    g.setIndex(idx);g.computeVertexNormals();
    add(parent,g,c,mat);
  }
  // Pattern cutters for flush, watertight trim on curved fairings.
  function offset(rows,z,pad=0){
    let i=1;
    while(i<rows.length-1 && rows[i][0]<z)i++;
    const a=rows[i-1],b=rows[i],u=clamp((z-a[0])/(b[0]-a[0]));
    return [z, ...a.slice(1).map((v,j)=>v+(b[j+1]-v)*u+(j<2?pad:0))];
  }
  function panel(parent,rows,c,z0,z1,from=-PI,to=PI,mat=paint,pad=.012,x=0,y=0){
    const strip=[z0,...rows.map(r=>r[0]).filter(z=>z>z0 && z<z1),z1].map(z=>offset(rows,z,pad));
    skin(parent,strip,c,from,to,mat,x,y,Math.max(3,Math.ceil(9*(to-from))));
  }
  function point(rows,z,a,pad=0){
    const [,rx,ry,cy]=offset(rows,z,pad);
    return [sin(a)*rx,cy+cos(a)*ry,z];
  }
  function fin(parent,c,points,thickness,y,mat=paint) {
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const g=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelSegments:2,
      bevelThickness:thickness*.27,bevelSize:thickness*.26,curveSegments:1});
    add(parent,g.rotateX(-PI/2).translate(0,y-thickness*.5,0),c,mat);
  }
  return {mount,box,rod,tube,torus,skin,panel,fin,point,add,V,bake,paint,metal,light,glaze};
}

function mark(T,parent,x,y,z,size,flip=1){
  const canvas=document.createElement("canvas");
  canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext("2d");
  ctx.scale(2,2);
  ctx.fillStyle="#122b4c";
  ctx.translate(46,4);
  ctx.scale(1.88,1.88);
  ctx.fill(new Path2D("M2 15Q6 6 14 10L25 30Q36 15 50 3Q54 2 51 7Q25 37 18 54Q14 55 14 51Q15 45 21 35L10 15Q9 12 2 15ZM39 52Q35 52 36 48L52 11Q57 3 57 11L49 30Q64 14 78 9Q85 7 79 12Q65 19 52 31Q65 42 84 51Q86 54 80 53ZM22 58Q33 47 61 45L59 46Q36 51 22 58Z"));
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const tag=new T.Mesh(new T.PlaneGeometry(size,size/2),new T.MeshBasicMaterial({
    map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,
  }));
  tag.name="YK · maker’s mark";
  tag.rotation.y=flip*PI/2;
  tag.position.set(flip*x,y,z);
  parent.add(tag);
}

// The colour gradient follows the nozzle, including during the bank into
// the atmosphere. A second, broader shell makes the ion tail visible edge on.
function ionDrive(T,parent,x,y,z,r,clock,thrust) {
  const mount=new T.Group();
  mount.name="Ion exhaust";parent.add(mount);
  mount.position.set(x,y,z);
  const geo=new T.CylinderGeometry(1,.01,1,28,12,true).rotateX(PI/2).translate(0,0,-.5);
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    blending:T.AdditiveBlending,
    uniforms:{time:clock,power:thrust},
    vertexShader:`varying vec2 vUv;
      uniform float time, power;
      void main(){
        vUv=uv;
        vec3 p=position;
        p.xy*=.90+.07*sin(uv.y*24.+time*14.)+.04*sin(uv.x*31.4+time*7.);
        p.z*=.975+.025*sin(time*16.+uv.x*6.28);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec2 vUv;
      uniform float time, power;
      void main(){
        float h=vUv.y;
        float edge=.6+.4*sin(vUv.x*75.4+sin(h*9.+time*3.));
        float rings=.6+.4*cos(h*31.+time*14.);
        vec3 c=mix(vec3(.045,.28,1.),vec3(.08,.89,1.),h);
        c=mix(c,vec3(.94,1.,1.),smoothstep(.52,.98,h));
        // Preserve the blue filament even when looking straight into the
        // engine. In that view the two shells overlap the nozzle and bloom.
        float intensity=mix(1.,.4,smoothstep(.32,.86,power));
        gl_FragColor=vec4(c*1.58,(.12+.4*edge+.1*rings)*pow(h,1.35)*.76*intensity);
      }`,
  });
  const cone=new T.Mesh(geo,mat);
  const aura=cone.clone();
  aura.scale.set(1.54,1.54,1.32);
  mount.add(cone,aura);
  const glow=document.createElement("canvas");
  glow.width=glow.height=128;
  const ctx=glow.getContext("2d"), gradient=ctx.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,"#f2ffff");gradient.addColorStop(.19,"#70ebffbb");
  gradient.addColorStop(.44,"#238bff66");gradient.addColorStop(1,"#0569ff00");
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glow),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
  halo.name="Engine glow";
  parent.add(halo);
  return (drive,wet)=>{
    const k=drive*(1-wet);
    mount.visible=k>.003;
    mount.scale.set(r,r,r*(2.7+k*8));
    halo.position.set(x,y,z-r*.42);
    halo.scale.setScalar(r*(wet>.99?2:4.2+k*.6));
    halo.material.opacity=wet>.99?.42:.76-.4*k;
  };
}

export function createPeregrine(T) {
  const {mount,box,rod,tube,torus,skin,panel,fin,point,add,V,bake,paint,metal,light,glaze}=workshop(T);
  const group=new T.Group();
  group.name="Peregrine";
  const clock={value:0},thrust={value:0};
  const body=mount(group,"Keel and pressure cabin");
  const engines=[],doors=[],floats=[],wings=[],sails=[],braces=[];
  const sides=[-1,1];
  const mid=.63;
  const stations=[
    [-8.1,1.05,1.08,mid],[-7.5,1.4,1.32,mid],[-6.6,1.58,1.49,mid],
    [-5.15,1.72,1.6,mid],[-2.4,1.83,1.74,mid],[.55,1.85,1.78,mid],
    [2.4,1.79,1.77,mid],[4.7,1.62,1.58,mid],[6.4,1.39,1.32,mid],
    [7.9,1.07,.97,mid],[9.2,.65,.57,mid],[10.22,.23,.235,mid],[10.56,.03,.04,mid],
  ];
  const bow=stations.slice(5);
  const fairings=stations.slice(0,6);
  skin(body,stations,ink,PI/2,PI*1.5);
  for(const s of sides){
    const arc=(a,b)=> s===1?[a,b]:[-b,-a];
    panel(body,stations,ice,-7.81,9.32,...arc(PI/2,2.1));
    panel(body,stations,red,-7.7,9.42,...arc(1.91,2.07),paint,.04);
    panel(body,stations,gold,-7.45,9.22,...arc(2.11,2.16),metal,.024);
    panel(body,stations,teal,-6.7,7.83,...arc(2.24,2.275),light,.033);
    // Hinge axes run along both gunwales. The roof opens into two side decks.
    const door=mount(group,s===1?"Port shell":"Starboard shell",s*1.7,mid,0);
    doors.push({s,door});
    const shell=mount(door,"Clamshell",s*-1.7,-mid,0);
    skin(shell,fairings,ice,...arc(0,PI/2),paint,0,0,16);
    panel(shell,stations,steel,-7.98,.51,...arc(.004,.042),metal,.012);
    panel(shell,stations,red,-7.99,.52,...arc(.062,.245),paint,.02);
    panel(shell,stations,scarlet,-7.91,-5.2,...arc(.25,1.55),paint,.027);
    panel(shell,stations,red,-7.91,-5.52,...arc(.25,1.55),paint,.043);
    panel(shell,stations,gold,-5.32,-5.16,...arc(.244,1.54),metal,.05);
    panel(shell,stations,ink,-3.48,-.98,...arc(.64,1.24),paint,.026);
    for(let i=0;i<5;i++){
      const z=-3.32+i*.446;
      panel(shell,stations,0x81d5f4,z,z+.28,...arc(.7,1.18),glaze,.057);
    }
    for(const z of [-6.53,-5.01,-4.12,-.85,.42]) panel(shell,stations,steel,z,z+.038,...arc(.02,1.55),metal,.038);
    for(const z of [-4.9,-4.71,-4.52]) panel(shell,stations,coal,z,z+.083,...arc(.52,1.23),metal,.04);
    for(const z of [-6.3,-1.1])tube(body,gold,z-.68,z+.68,.105,.105,1.68*s,mid);
  }
  // The forward cabin and its glazed observation hood remain after splashdown.
  skin(body,bow,ice,-PI/2,PI/2);
  // A pressure bulkhead closes the cabin when the aft shells open.
  add(body,new T.CircleGeometry(1,32,0,PI).scale(1.85,1.78,1).translate(0,mid,.55),ink);
  box(body,steel,0,1.13,.51,1.25,1.03,.08);
  add(body,new T.CircleGeometry(.625,24,0,PI).translate(0,1.645,.47),steel);
  tube(body,0x247cb4,.419,.456,.39,.39,0,1.61,glaze);
  torus(body,gold,0,1.61,.424,.4,.048);
  torus(body,teal,0,1.61,.423,.33,.012,light);
  for (const side of sides) {
    box(body,alloy,side*.98,1.17,.51,.35,.59,.072,0,metal);
    for(let i=0;i<4;i++) box(body,i?ink:teal,side*.98,1.36-.125*i,.466,.265,.042,.026,0,i?metal:light);
  }
  panel(body,bow,red,8.03,10.56,-PI,PI,paint,.02);
  panel(body,bow,scarlet,9.63,10.55,-PI,PI,paint,.03);
  panel(body,bow,gold,7.82,8.01,-PI,PI,metal,.025);
  panel(body,bow,ink,7.69,7.821,-PI,PI,paint,.022);
  panel(body,bow,ink,.58,.74,-PI/2,PI/2,paint,.021);
  panel(body,bow,gold,.74,.86,-PI/2,PI/2,metal,.018);
  for(const z of [1.06,5.84,6.37,7.15])panel(body,bow,alloy,z,z+.026,-PI/2,PI/2,metal,.02);
  const canopy=[[1.06,.05,.06,2.28],[1.42,.88,.6,2.22],[2.08,1.26,1.14,2.02],
    [2.86,1.39,1.30,1.93],[3.66,1.34,1.22,1.89],[4.67,1.16,.95,1.83],
    [5.72,.89,.61,1.74],[6.9,.28,.16,1.77],[7.1,.02,.035,1.76]];
  skin(body,canopy,0x174570,-1.96,1.96,glaze);
  for(const z of [1.51,2.22,4.49,5.1])panel(body,canopy,z===4.49?gold:ink,z,z+.09,-1.91,1.91,metal,.024);
  for(const s of sides){
    for(const a of [.085,1.53,1.69,1.84]) {
      const radius=a===1.53?.052:.029;
      for(let i=1;i<canopy.length;i++){
        const p=point(canopy,canopy[i-1][0],a*s,.015),q=point(canopy,canopy[i][0],a*s,.015);
        rod(body,a===1.53?gold:a===1.69?teal:ink,p,q,radius,a===1.69?light:metal);
      }
    }
    for(let i=0;i<3;i++)panel(body,bow,steel,5.95+.19*i,6.045+.19*i,...(s>0?[.98,1.37]:[-1.37,-.98]),metal,.025);
    mark(T,body,1.84,1.01,2.44,2.6,s);
    // Aft teak cockpit and hand rails, visible once the roof has opened.
    for(let i=0;i<6;i++) box(body,i%2?0x914727:0xb66d3e,s*(i+.5)*.24,.62,-3.58,.227,.058,7.67);
    for(const z of [-6.7,-5.11,-2.4,.05]){
      rod(body,steel,[s*1.44,.52,z],[s*1.52,1.19,z],.049);
    }
    rod(body,gold,[s*1.52,1.19,-6.7],[s*1.52,1.19,.05],.05);
  }
  // An actual helm rises out of the keel, carrying the player rig with it.
  const helm=mount(group,"Helm",0,.68,-4.73);
  const console=mount(group,"Flight controls",0,.68,-3.78);
  box(console,ink,0,.44,0,1.15,.93,.45);
  box(console,alloy,0,.99,0,1.48,.15,.55,0,metal);
  box(console,0x62cfff,0,1.081,0,1.18,.042,.35,0,light);
  const wheel=mount(console,"Wheel",0,.95,-.34);
  torus(wheel,gold,0,0,0,.33,.034);
  tube(wheel,steel,-.08,.13,.09);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    rod(wheel,gold,[0,0,0],[.4*sin(a),.4*cos(a),0],.019);
  }
  function engine(parent,x,y,z,r){
    tube(parent,coal,z,z+.78*r,r,.89*r,x,y);
    tube(parent,alloy,z-.08*r,z,r*1.02,r*1.02,x,y);
    tube(parent,steel,z-.14*r,z-.06*r,r*.91,r*.95,x,y);
    tube(parent,coal,z-.22*r,z-.14*r,.78*r,.89*r,x,y);
    torus(parent,teal,x,y,z-.227*r,.71*r,.056*r,light);
    torus(parent,0x4787ff,x,y,z-.236*r,.52*r,.037*r,light);
    tube(parent,0xc2faff,z-.24*r,z-.22*r,.31*r,.32*r,x,y,light);
    for(let i=0;i<20;i++){
      const a=i*PI/10;
      box(parent,i%2?alloy:steel,x+.94*r*sin(a),y+.94*r*cos(a),z+.41*r,.19*r,.14*r,.67*r,-a,metal);
    }
    engines.push(ionDrive(T,parent,x,y,z-.24*r,r*.79,clock,thrust));
  }
  engine(body,0,mid,-8.79,1.17);
  for(const s of sides){
    const pod=mount(group,s>0?"Port pontoon":"Starboard pontoon");
    floats.push({pod,s});
    const profile=[[-7.91,.68,.68,0],[-7.13,.79,.8,0],[-5.88,.825,.82,0],[-1.64,.78,.76,.01],
      [1.42,.64,.63,.04],[3.34,.43,.49,.13],[4.73,.21,.28,.24],[5.64,.03,.055,.33]];
    skin(pod,profile,porcelain);
    panel(pod,profile,ink,-7.9,5.45,1.66,4.62);
    panel(pod,profile,red,-6.25,-5.47,-PI,PI,paint,.021);
    panel(pod,profile,red,2.52,5.64,-PI,PI,paint,.028);
    panel(pod,profile,gold,2.31,2.44,-PI,PI,metal,.022);
    panel(pod,profile,coal,-7.88,-7,-PI,PI,metal,.028);
    for(const z of [-6.87,-6.77,-6.67,-6.57,-6.47,-5.24,-3.18,1.58])panel(pod,profile,steel,z,z+.05,-PI,PI,metal,.033);
    panel(pod,profile,ink,-4.84,1.3,...(s>0?[.97,1.57]:[-1.57,-.97]),paint,.04);
    panel(pod,profile,teal,-4.61,1.07,...(s>0?[1.18,1.29]:[-1.29,-1.18]),light,.048);
    engine(pod,0,0,-8.35,.74);
    const wing=mount(pod,"Folding stabilizer",0,.27,-3.3);
    wings.push({wing,s});
    const blade=points=>points.map(([x,z])=>[x*s,z]);
    fin(wing,ice,blade([[.15,4.2],[.79,3.05],[3.5,-3.66],[3.48,-5.23],[.22,-3.73]]),.216,0);
    fin(wing,red,blade([[1.17,1.94],[3.48,-3.65],[3.47,-5.21],[2.18,-4.57]]),.243,0);
    fin(wing,ink,blade([[.79,-3.6],[3.48,-5.21],[3.47,-4.76],[.71,-2.92]]),.263,0);
    rod(wing,gold,[.21*s,.12,4],[3.5*s,.12,-3.65],.047);
    rod(wing,teal,[3.49*s,.08,-3.62],[3.49*s,.08,-5.06],.056,light);
    // The rear flight fins rotate apart to become the sail gaffs.
    const sail=mount(pod,"Solar rig",0,.59,-.42);
    sails.push({sail,s});
    const mast=mount(sail,"Telescoping spar");
    const vane=points=>points.map(([z,h])=>[h*s,z]);
    fin(mast,red,vane([[1.6,0],[-.5,.59],[-5.4,1.76],[-6.61,1.8],[-5.97,.08]]),.16,0);
    fin(mast,ice,vane([[-1.8,.49],[-5.38,1.48],[-6.25,1.51],[-5.78,.88]]),.185,0);
    rod(mast,gold,[0,0,1.55],[1.79*s,0,-5.56],.062);
    rod(mast,teal,[1.79*s,0,-5.56],[1.79*s,0,-6.59],.056,light);
    // Blade fins stand up in flight, then hinge forward and lift the mast.
    mast.rotation.z=s*1.38;
    for(const z of [-5.69,-1.48,.97]){
      const strut=mount(group,"Sliding crossbeam",1.36*s,.55,z);
      box(strut,steel,.5*s,0,0,1,.19,.39,0,metal);
      box(strut,ice,.53*s,.12,0,.93,.085,.39);
      box(strut,gold,.61*s,.16,0,.19,.045,.36,0,metal);
      braces.push(strut);
    }
    for(const z of [-4.38,-1.06]){
      box(pod,steel,0,.77,z,.39,.16,.32);
      box(pod,s<0?0xff4317:0x41ffbd,0,.89,z,.18,.08,.18,0,light);
    }
  }
  bake();

  const rig=solarSails(T,group);
  let open=-1;
  function configure(u) {
    u=clamp(u);
    if(u===open)return;
    open=u;
    const spread=smooth(0,.51,u), latch=smooth(.18,.69,u);
    for(const {s,pod} of floats)pod.position.set(s*(2.47+1.48*spread),.61-.52*spread,-.37+.41*spread);
    for(const bar of braces)bar.scale.x=1.1+spread*1.43;
    for(const {s,door} of doors)door.rotation.z=-s*latch*2.96;
    for(const {s,wing} of wings)wing.rotation.z=s*(.62-1.82*smooth(.12,.67,u));
    for(const {s,sail} of sails){
      // The fins pitch up, then fold out of the way of the deploying sheets.
      sail.rotation.set(.98*smooth(.31,.87,u),0,s*.11*spread,"ZXY");
    }
    helm.position.y=.67-2.4*(1-smooth(.54,.86,u));
    console.position.y=.67-1.67*(1-smooth(.49,.79,u));
    rig.deploy(smooth(.47,1,u));
  }
  function propulsion(now,drive,wet=0){
    clock.value=now;
    thrust.value=drive;
    for(const jet of engines)jet(drive,wet);
  }
  configure(1);
  propulsion(0,0,1);
  return {
    group,helm,length:20,beam:9.5,deckY:.67,
    hull:[{x:0,z:-7.8,r:2.65},{x:0,z:-5.1,r:4.87},{x:0,z:-1.5,r:4.87},{x:0,z:2.1,r:4.81},
      {x:0,z:5.6,r:3.96},{x:0,z:8.6,r:1.63}],
    wake:{stern:V(0,0,-8.9),bowL:V(-.54,0,8.2),bowR:V(.54,0,8.2)},
    camTarget:V(0,4.12,0),
    configure,propulsion,
    get unfolded(){return open;},
    update(now,dt,state){
      const rudder=state.docked?0:state.rudder;
      wheel.rotation.z=rudder*1.41;
      propulsion(now,0,1);
      rig.trim(now,dt,rudder,state.speed,state.boost);
    },
  };
}

function solarSails(T,group){
  const sails=[];
  const shader=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{clock:{value:0},wind:{value:0}},
    vertexShader:`varying vec2 st;
      uniform float clock,wind;
      void main(){
        st=uv;
        vec3 p=position;
        p.x+=sin(st.x*3.14159)*sin(st.y*3.14159)*(.26+wind*.55+sin(clock*1.7+st.y*3.)*.09);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec2 st;
      void main(){
        float d=min(st.x,1.-st.x);
        float seam=min(d,min(st.y,1.-st.y));
        float cell=abs(fract(st.y*10.)-.5);
        float line=1.-smoothstep(.016,.029,seam);
        vec3 c=mix(vec3(.016,.10,.26),vec3(.04,.62,.71),st.y);
        c+=vec3(.13,.75,.97)*smoothstep(.47,.49,cell)*.47;
        c+=vec3(.08,.32,.47)*sin(st.x*75.+st.y*.49)*.12;
        c=mix(c,vec3(1.8,.96,.37),line*.9);
        gl_FragColor=vec4(c,.68+.30*line);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  for(const side of [-1,1]){
    const pivot=new T.Group();
    pivot.name="Unfurling solar sail";group.add(pivot);
    pivot.position.set(3.89*side,.87,-.48);
    const surf=new T.PlaneGeometry(1,1,8,22);
    const {position:p,uv}=surf.attributes;
    for(let j=0;j<p.count;j++){
      const u=uv.getX(j),v=uv.getY(j);
      p.setXYZ(j,(.16+.44*sin(v*PI)+v*1.09)*side,v*(8.2+2.16*u),u*(5.7-4.92*v)-2.62*v);
    }
    surf.computeVertexNormals();
    const sail=new T.Mesh(surf,shader);
    pivot.add(sail);
    const corners=[0,8,22*9,22*9+8].map(i=>new T.Vector3().fromBufferAttribute(p,i));
    for(const [i,j] of [[0,2],[0,1],[2,3]]){
      const a=corners[i],b=corners[j],delta=b.clone().sub(a);
      const spar=new T.Mesh(new T.CylinderGeometry(.046,.076,delta.length(),6),new T.MeshStandardMaterial({color:i===0?gold:coal,metalness:.47,roughness:.37}));
      spar.position.copy(a).lerp(b,.5);
      spar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
      pivot.add(spar);
    }
    sails.push({pivot,side});
  }
  return {
    deploy(k){
      for(const {pivot} of sails) {
        pivot.visible=k>.01;
        pivot.scale.set(1,k,.03+.97*smooth(.1,1,k));
      }
    },
    trim(now,dt,rudder,speed,boost){
      shader.uniforms.clock.value=now;
      shader.uniforms.wind.value=clamp(Math.abs(speed)/34);
      for(const {pivot,side} of sails) {
        const yaw=side*(.63+.064*(boost||0))+rudder*.21;
        pivot.rotation.y+=(yaw-pivot.rotation.y)*(1-Math.exp(-dt*4.7));
      }
    },
  };
}
