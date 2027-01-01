// The two holograms swim above the market entrance. Body, barbels and
// pleated fins use one deforming surface per fish, with the strongest
// lateral bend at the fork of the tail.
import { ink, sides } from "./winter-workshop.js";
const {sin,cos,PI} = Math;
const {iron,brass} = ink;
const coral=0xff3982, aqua=0x51e5ff, gold=0xffb34d;

function entry(T, group, yard, area) {
  const z=95.6;
  area.addCollider({type:"box",x:0,z,w:27.4,d:1.77,tall:true,cameraOnly:true,minY:5.42,maxY:9.31});
  const {box,rod,post,ring,gem}=yard.frame(0,0,z);
  for(const s of sides) {
    const c=s<0 ? aqua : coral, dx=10.48*s;
    area.addCollider({type:"circle",x:dx,z,r:.91,tall:true});
    post(iron,dx,.63,0,.91,1.26,.8,10);
    post(c,dx,1.22,0,.84,.097,.84,10,2.6);
    post(iron,dx,4.73,0,.52,7.17,.39,10);
    for(const q of sides) rod(c,[dx,1.34,.55*q],[dx,7.26,.42*q],.103,2.1);
    box(brass,dx,6.42,0,1.35,.22,1.31);
    box(iron,dx,7.43,0,1.62,.96,1.6);
    rod(iron,[dx,4.63,0],[s*7.8,6.8,0],.46);
    rod(c,[dx,4.13,0],[s*7.36,6.75,0],.085,2.23);
    ring(c,dx,8.78,0,1.18,.09,26,2.4,true);
    ring(brass,dx,8.48,0,1.06,.17,22,0,true);
    gem(c,dx,9.16,0,.34,.71,.34,3.55);
    const eave=u=>[s*u,7.48+.99*(u/13.52)**4,0];
    for(let i=0;i<12;i++){
      const p=eave(i*1.126),q=eave((i+1)*1.126);
      rod(iron,p,q,1.28);
      for(const b of sides) {
        rod(c,[p[0],p[1]+.29,.66*b],[q[0],q[1]+.29,.66*b],.123,2.27);
        rod(gold,[p[0],p[1]-.48,.65*b],[q[0],q[1]-.48,.65*b],.056,1.53);
      }
    }
  }
  box(iron,0,6.32,0,14.8,1.43,.81);
  const sheet=document.createElement("canvas");
  sheet.width=1536;sheet.height=144;
  const ctx=sheet.getContext("2d");
  ctx.fillStyle="#03172e";ctx.fillRect(0,0,1536,144);
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="500 75px Outfit, sans-serif";
  ctx.fillStyle="#92fff9";ctx.fillText("↖   Sky rail",362,76);
  ctx.fillStyle="#ffe2a2";ctx.fillText("↑   Star atlas",1144,76);
  ctx.fillRect(767,29,3,86);
  const map=new T.CanvasTexture(sheet);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const sign=new T.Mesh(new T.PlaneGeometry(14.6,1.34),new T.MeshBasicMaterial({map}));
  sign.position.set(0,6.33,z+.42);
  sign.name="Harbour directions";group.add(sign);
}

function carp(T){
  const pos=[],kind=[],indices=[],uv=[];
  // Joint grid for the body, each ray of the tail and paired fins.
  function grid(part,steps,bands,fn) {
    const first=pos.length/3;
    for(let i=0;i<=steps;i++) for(let j=0;j<=bands;j++) {
      const u=i/steps,v=j/bands;
      pos.push(...fn(u,v));
      kind.push(part);
      uv.push(u,v);
      if(!i||!j)continue;
      const d=first+i*(bands+1)+j,b=d-bands-1;
      indices.push(b-1,b,d,d,d-1,b-1);
    }
  }
  // Stations run from lip to peduncle, along local -Z.
  const stations=[
    [2.23,.02,.02,-.097],[2.15,.27,.21,-.04],[1.9,.43,.41,.033],
    [1.53,.57,.62,.069],[1.14,.68,.71,.093],[.65,.73,.755,.093],
    [.1,.72,.71,.08],[-.4,.62,.61,.067],[-.9,.46,.49,.039],
    [-1.35,.29,.29,.007],[-1.75,.15,.17,.024],[-1.94,.104,.158,.024]
  ];
  grid(0,stations.length-1,24,(u,v)=>{
    const [z,w,h,y]=stations[Math.round(u*(stations.length-1))];
    return [sin(v*PI*2)*w, y+cos(v*PI*2)*h,z];
  });
  grid(1,15,22,(u,v)=>{
    const k=2*v-1;
    const r=Math.abs(k);
    return [.075*sin(v*13)*u, .029+k*(.179+u*(1.02+.62*r)+.26*sin(PI*u)), -1.82-u*(1.14+1.64*r**1.38)];
  });
  grid(1,15,4,(u,v)=>[.028*sin(u*16),.76-.46*u*u+sin(PI*u)*.52*v,.93-2.17*u-.42*v*u]);
  for(const s of sides){
    for(const [a,b,c] of [[.73,.58,1],[-.54,.42,.58]]){
      grid(1,12,7,(u,v)=>{
        const spread=sin(PI*v)**.7;
        return [s*(b+c*u*(.47+.64*spread)),-.15-c*u*(.53+.48*sin(v*2))+.1*sin(u*PI),
          a-.67*v-c*u*(1.25*spread+v*.57)];
      });
    }
    // A fine pair of whiskers and a bright brass rim around each eye.
    grid(2,18,2,(u,v)=>[s*(.2+.73*u+.044*v),-.09-.67*u+.14*sin(7*u),2.13+.29*sin(u*PI)-u*.6]);
    for(const [part,x,r] of [[2,.545,.157],[3,.59,.123],[4,.656,.042]]) {
      grid(part,10,12,(u,v)=>[s*(x+.54*r*cos(u*PI)),
        .126+r*sin(u*PI)*cos(v*2*PI),1.593+r*sin(u*PI)*sin(v*2*PI)]);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.setAttribute("part",new T.Float32BufferAttribute(kind,1));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

function projection(T,g,index) {
  const clock={value:0}, warm=index===0;
  const material=new T.ShaderMaterial({
    transparent:true, depthWrite:true, side:T.DoubleSide, forceSinglePass:true,
    uniforms:{clock,mainColor:{value:new T.Color(warm?0xff316c:0x00c5ff)},
      edgeColor:{value:new T.Color(warm?0xffb532:0x8266ff)}},
    vertexShader:`
      attribute float part;
      uniform float clock;
      varying vec2 st;
      varying vec3 local;
      varying float id,rim;
      void main(){
        local=position;st=uv;id=part;
        vec3 p=position;
        float a=clock*3.85+position.z*1.19;
        float tail=clamp((1.94-p.z)*.19,0.,1.);
        p.x+=sin(a)*(.062+tail*tail*.94);
        p.y+=.081*cos(a*.73)*tail;
        p.z+=.31*tail*tail*(sin(a)*sin(a));
        vec4 view=modelViewMatrix*vec4(p,1.);
        vec3 n=normalMatrix*normal;
        rim=1.-clamp(abs(dot(n*inversesqrt(max(dot(n,n),.00001)),normalize(view.xyz))),0.,1.);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      uniform vec3 mainColor,edgeColor;
      uniform float clock;
      varying vec2 st;
      varying vec3 local;
      varying float id,rim;
      void main(){
        float scan=.081*sin(local.y*57.+clock*7.);
        vec3 c;
        float alpha=.9;
        if(id<.5) {
          float patches=sin(local.z*5.31+sin(local.y*4.37)*1.77)+cos(local.y*5.1+sin(local.z*3.75));
          patches+=.65*sin(local.x*11.+.84*local.z);
          vec3 base=mix(mainColor,edgeColor,.29+.34*local.y);
          c=mix(vec3(.54,.71,.86),base,smoothstep(-.63,-.42,patches));
          vec2 scale=st*vec2(23.,24.);
          scale.x+=.5*mod(floor(scale.y),2.);
          float cell=length(fract(scale)-.5);
          c*=(.87+.22*cos(cell*10.))*(.91+.34*local.y);
          c+=edgeColor*.26*smoothstep(.42,.49,cell);
          c+=rim*rim*vec3(.65,.53,.67);
        } else if(id<1.5){
          float fiber=.5+.5*cos(st.y*119.);
          c=mix(mainColor,edgeColor,st.x)+fiber*.35;
          c=mix(c,vec3(1.62,1.8,1.9),smoothstep(.92,1.,st.x));
          alpha=.63+.3*fiber;
        } else if(id<2.5) c=vec3(1.81,.91,.24);
        else if(id<3.5)c=vec3(.004,.01,.06);
        else c=vec3(1.66,1.57,1.18);
        if(id<1.5)c+=scan;
        gl_FragColor=vec4(max(c,vec3(0.)),alpha);
      }`
  });
  const fish=new T.Mesh(g,material);
  fish.name=warm?"Market koi · dawn":"Market koi · dusk";
  const k=warm?2.11:1.43;
  fish.scale.setScalar(k);
  return {
    fish,
    update(t){
      const a=t*.375+PI*index-.5;
      clock.value=t+index*3;
      fish.position.set(10.3*sin(a),12.6+1.44*sin(a+.71)+.28*sin(t*1.15),95.6+4.4*cos(a));
      fish.rotation.set(-.128*cos(a+.71),Math.atan2(10.3*cos(a),-4.4*sin(a)),
        .12*sin(a), "YXZ");
    }
  };
}

export function koiGate(T,group,yard,area) {
  entry(T,group,yard,area);
  const body=carp(T);
  const pair=[projection(T,body,0),projection(T,body,1)];
  group.add(...pair.map(p=>p.fish));
  return time=>pair.forEach(p=>p.update(time));
}
