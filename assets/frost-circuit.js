import { workshop, sides } from './winter-workshop.js';

const {sin, cos, PI, abs, max, min, hypot} = Math;
const turn=2*PI, shell=0x15223b, blue=0x225375, silver=0xadd1e6,
  orange=0xff782c, pink=0xff3686, aqua=0x38dfff, ice=0xb4ffff, white=0xeaf4ff;

// Build signage once. The signs face the arriving player, not the lens.
function sign(T,parent,frame,words,alt,tint,w,h,y) {
  const c=document.createElement("canvas");
  c.width=768;c.height=192;
  const g=c.getContext("2d");
  g.fillStyle="#081732";g.fillRect(0,0,768,192);
  g.fillStyle=tint;
  g.fillRect(0,0,9,192);g.fillRect(759,0,9,192);
  g.textAlign="center";g.textBaseline="middle";
  g.font="600 36px Outfit, sans-serif";
  g.fillText(alt,384,50);
  g.font="600 76px Outfit, sans-serif";
  g.fillStyle="#f3fbff";g.fillText(words,384,125);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));
  mesh.position.fromArray(frame.point(0,y,.19));
  const [x,yy,z]=frame.point(0,y,2);
  mesh.lookAt(x,yy,z);
  mesh.name=words;
  parent.add(mesh);
}

function trailhead(T,parent,yard,base,approach,skate,colliders) {
  const dy=skate ? 4.72 : 5.17, span=skate ? 4.3 : 5;
  const f=yard.frame(base.x,0,base.z,approach+PI);
  const {box,face,gem,rod,point}=f;
  for(const s of sides){
    // Twin cantilever pylons, floating navigation beacons and foot lights.
    const x=s*span;
    const [px,,pz]=point(x,0,0);
    colliders.push({type:"circle",x:px,z:pz,r:.41});
    box(shell,x,1.7,0,.62,4.1,1.07);
    box(silver,x,.35,0,.95,1.28,1.25);
    box(aqua,x,2.25,.55,.16,2.42,.07,0,2.24);
    box(blue,x-s*.42,3.8,0,.42,2.94,.68,-s*.52);
    rod(shell,[x,3.42,0],[s*2.92,dy+.05,0],.72,0,.54);
    rod(pink,[x,3.4,.47],[s*2.92,dy+.04,.47],.115,1.94);
    box(shell,x-s*.43,1,0,.2,2.2,1.16);
    box(pink,x-s*.43,1.21,.59,.14,1.45,.06,0,2.24);
    box(silver,x,5.41,0,.21,3.52,.39);
    gem(aqua,x,7.23,0,.27,.47,.27,2.68);
    for(let i=0;i<4;i++) box(i%2?aqua:white,x,.4+i*.11,.64,.68,.048,.021,0,1.37);
    for(let i=-1;i<3;i++){
      const z=2.3+i*1.64;
      face(aqua,[[s*1.4,.065,z],[s*1.85,.065,z-.48],[s*1.85,.065,z-.68],[s*1.4,.065,z-.2]],1.69);
      face(aqua,[[s*1.4,.065,z],[s*.95,.065,z-.48],[s*.95,.065,z-.68],[s*1.4,.065,z-.2]],1.69);
    }
  }
  box(shell,0,dy,0,6.58,1.64,.34);
  box(blue,0,dy+.9,0,7.2,.21,.48);
  box(aqua,0,dy+.81,.23,6.58,.072,.046,0,2.15);
  box(pink,0,dy-.84,.12,6.13,.054,.09,0,1.75);
  sign(T,parent,f,skate?"Glacier rink":"Summit lift",
    skate?"LIGHT THE SIX BEACONS":"74 M   /   SLED RUN",skate?"#54f1fc":"#ff7aae",6.42,1.55,dy);
}

function raceway(T,yard,group,course) {
  const {sample,length}=course;
  const fixed=yard.frame();
  const edges=[-5.6,-5.12,-4.9,-4.35,-3.54,-2.73,-2.1,-1.3,-.86,-.28,.28,.86,1.3,2.1,2.73,3.54,4.35,4.9,5.12,5.6];
  const n=384, count=edges.length;
  const positions=[], colors=[], index=[];
  const color=new T.Color();
  let last;
  function point(p,dy=0) {
    return [p.x,p.y+dy,p.z];
  }
  for(let i=0; i<=n;i++) {
    const d=length*i/n;
    const row=edges.map(x=>sample(d,x));
    row.forEach((p,j)=>{
      positions.push(p.x,p.y,p.z);
      const v=abs(edges[j]);
      const frost=.87+.055*sin(d*3.4+v*1.3)+.053*sin(d*.8-v*1.6);
      color.setHex(v>5 ? 0x6191ba : v>4.65 ? 0x96fcff : v>3.4 ? 0xabd1ee :
        0xc3dcf2).multiplyScalar(frost);
      colors.push(color.r,color.g,color.b);
      if (i && j) {
        const k=i*count+j;
        index.push(k-count-1,k-count,k-1,k-1,k-count,k);
      }
    });
    if(last) {
      for(const side of sides){
        const j=side<0 ? 0 : count-1;
        const edge=side<0 ? aqua : pink;
        const a=last[j], b=row[j];
        const strip=(low,high,tint,power=0)=>fixed.face(tint,
          [point(a,low),point(b,low),point(b,high),point(a,high)],power);
        strip(-1.34,.04,shell);strip(-1.28,-1.13,edge,1.8);strip(.02,.28,silver);
        strip(.27,.36,edge,2.14);
        if(i%4===0) {
          const f=yard.frame(b.x,b.y,b.z,b.yaw);
          f.box(shell,0,.34,0,.23,1.28,.28);
          f.box(edge,.09*side,.62,0,.081,.46,.29,0,1.9);
          f.box(white,0,.97,0,.23,.12,.31,0,1.32);
        }
        if(i%8===0) {
          const p=sample(d,side*3.85), q=sample(d+.66,side*3.31), r=sample(d,side*2.79);
          fixed.rod(edge,point(p,.047),point(q,.047),.082,1.73);
          fixed.rod(edge,point(q,.047),point(r,.047),.082,1.73);
        }
      }
    }
    last=row;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const bed=new T.Mesh(geo,new T.MeshStandardMaterial({
    vertexColors:true,metalness:.13,roughness:.41,side:T.DoubleSide,
    emissive:0x203550,emissiveIntensity:.38,
  }));
  bed.name="Banked ice";
  group.add(bed);
  for (const [mark,side] of course.ramps) {
    for(let n=0;n<5;n++){
      const d=mark*length-5.3+n*1.14;
      const tip=sample(d+.53,side);
      for(const w of sides) {
        const p=sample(d,side+w*1.08);
        fixed.rod(orange,point(p,.12),point(tip,.12),.146,2.2);
      }
    }
  }
  // Portal fins at the start and finish and two illuminated ice galleries.
  function portal(d,wide,span,paint) {
    const p=sample(d);
    const {rod,box}=yard.frame(p.x,p.y,p.z,p.yaw);
    for(const s of sides) {
      const pts=[[s*5.76,.01,0],[s*6.45,3.5,0],[s*3.6,6.72,0],[s*.35,7.26,0]];
      for(let j=0;j<3;j++){
        const a=pts[j], b=pts[j+1];
        rod(shell,a,b,wide,0,span);
        for (const f of sides) {
          rod(paint,[a[0],a[1],f*(span/2+.04)],[b[0],b[1],f*(span/2+.04)],.109,2.19);
        }
      }
      if(span>1)box(silver,5.79*s,1.34,0,.53,2.84,span+1);
    }
  }
  portal(7,.73,1.16,aqua);
  portal(length-9,.73,1.16,pink);
  for(const start of [length*.15,length*.523]){
    for(let j=0;j<7;j++) portal(start+j*3.37,.343,.36,j%3===0?pink:aqua);
  }
  // Visual and physical ramps agree. A gliding sled can follow either
  // bank; steering onto a luminous arrow instead gives a short jump.
}

function summit(T,yard,root,course,heights,reduced) {
  const {peak,base,angle}=course;
  const axis=yard.frame(peak.x,0,peak.z,peak.a);
  // Basalt outcrops and tall prismatic ice lit from their interiors.
  for(let i=0;i<40;i++) {
    const a=i*2.39996, dist=1.5+Math.sqrt(i/39)*7.8;
    const x=sin(a)*dist, z=cos(a)*dist, size=1.6+.94*sin(i*.63);
    const h=89+sin(i*3.37)*5+(10-dist)*1.72;
    axis.gem(i%2?0x4079a0:0x68a7cf,x,h-14,z,size,16,size*1.15);
    axis.gem(white,x,h-.5,z,size*.87,4.2,size*.91);
    axis.rod(i%3?ice:pink,[x*.91,h-11,z*.91],[x,h+.87,z],.12,1.77);
  }
  axis.post(blue,0,100,0,1.94,23,.6);
  axis.post(silver,0,112.32,0,2.4,2.6,1.14);
  axis.post(pink,0,112.62,0,2.16,.56,1.98,12,2);
  axis.gem(aqua,0,118,0,1.26,5.17,1.26,2.25);
  for (const [d,y] of [[6,109],[9,106]]) axis.ring(aqua,0,y,0,d,.13,36,1.64,true);
  for(let i=0;i<57;i++) {
    const a=i*2.4, r=12+(i*.77%38);
    const x=peak.x+sin(a)*r, z=peak.z+cos(a)*r;
    const near=course.nearest(x,z);
    if((near&&near.dist<8.3)||hypot(x-base.x,z-base.z)<12) continue;
    const y=heights.at(x,z);
    const f=yard.frame(x,y,z,a);
    for(let j=-1;j<2;j++){
      const k=1.24+.64*cos(i+j*5);
      const h=5+2*cos(j*1.9);
      f.gem(j===0?0x6096b8:0x98c3e6,j*1.38,1.4,0,k,h,k*.68);
      f.gem(j===0?ice:white,j*1.38,h-.43,0,k*.43,1.89,k*.37);
      f.rod(j===0?aqua:ice,[j*1.38-k*.78,.53,-k*.19],[j*1.38,h+.31,0],.086,1.44);
    }
  }
  // Twin maglev cabins climb the cliff face. The entry concourse and
  // external guide rails are offset from the descent and the finish lane.
  const station=yard.frame(base.x,0,base.z,angle);
  const start=station.point(1.02,3.1,-7.04);
  const finish=station.point(1.02,78.2,-19.41);
  const rail = (u,side) => [
    start[0]+(finish[0]-start[0])*u+side*1.79*cos(peak.a),
    start[1]+(finish[1]-start[1])*u,
    start[2]+(finish[2]-start[2])*u-side*1.79*sin(peak.a)
  ];
  const {box,face,rod,gem}=station;
  // Faceted entrance recessed into the ice and two illuminated doors.
  box(blue,1.02,2.73,-8.12,9.01,8.54,2.3);
  box(shell,1.02,2.63,-6.64,7.32,6.59,1.11);
  for(const s of sides) {
    const x=1.02+s*1.74, outer=1.02+s*3.65;
    box(blue,x,1.74,-5.98,3.32,4.6,.39);
    box(silver,x,4.28,-5.91,3.51,.37,.5);
    box(ice,x,4.41,-5.64,3.14,.087,.075,0,2.1);
    box(aqua,x,1.74,-5.7,.079,4,.079,0,1.28);
    for (const q of sides) {
      box(shell,x+q*.87,2.41,-5.77,1.01,1.8,.08);
      box(aqua,x+q*.87,2.41,-5.685,.73,1.5,.11,0,.67);
    }
    for(let j=0;j<3;j++){
      const y=4.87+j*.39;
      rod(orange,[x-.58,y,-5.91],[x,y+.3,-5.91],.097,1.8);
      rod(orange,[x,y+.3,-5.91],[x+.58,y,-5.91],.097,1.8);
    }
    box(blue,outer,4.83,-7.32,.92,11.6,1.83);
    box(aqua,outer,4.52,-6.31,.128,10.22,.074,0,2);
    for(let j=0;j<7;j++){
      const h=3.18+3.91*(.5+.5*sin(j*6.79+s*1.93));
      const q=outer+s*(.65+.57*j);
      const z=-8.08-.8*min(3,j);
      gem(j%2?0x75a9c5:0x46799f,q,h*.61,z,.68,h*.94,.91);
      gem(ice,q,h*1.38,z,.39,h*.26,.52,1.03);
    }
  }
  for(let j=0;j<4;j++){
    box(j%2?shell:blue,1.02,6.23+.18*j,-6.86,9.65-j*.36,.194,2.06);
  }
  box(ice,1.02,6.22,-5.78,9.6,.08,.09,0,1.38);
  const f=yard.frame();
  for (const s of sides) {
    for(let j=0;j<24;j++) {
      const a=rail(j/24,s), b=rail((j+1)/24,s);
      f.rod(shell,a,b,.56,0,.74);
      for(const p of [a,b]){
        p[0]+=.36*sin(angle);p[2]+=.36*cos(angle);
      }
      f.rod(s===1?aqua:pink,a,b,.133,1.58);
      if(j%3===0) {
        const h=3.1+j*75.1/24,z=-7.04-j*12.37/24;
        rod(blue,[1.02+s*2.84,h,z-.4],[1.02+s*2.84,h-4.31,z-6.2],.69);
        box(shell,1.02,h,z-.91,7.26,.72,1.01);
      }
    }
  }
  const cars=[];
  for (let j=0;j<4;j++) {
    const car=new T.Group();
    car.name='Glacier gondola';
    const shellWork=workshop(T,car);
    const {box}=shellWork.frame();
    box(blue,0,-1.34,0,1.81,1.38,1.86);
    box(shell,0,-.62,0,2.1,.31,2.11);
    box(shell,0,-2.12,0,2.12,.42,2.11);
    box(j%2?aqua:pink,0,-1.89,0,2.05,.147,2.03,0,2.15);
    box(silver,0,-.31,0,.17,.56,.33);
    for(const s of sides)for(const u of sides)box(silver,s*.94,-1.24,u*.94,.19,1.18,.18);
    shellWork.finish();root.add(car);
    car.rotation.y=peak.a;
    cars.push(car);
  }
  return t=>{
    cars.forEach((car,i)=>{
      const time=((i%2===0?0:.22)+(i>=2?.5:0)+(reduced?0:t*.036))%1;
      const u=.08+.91*(i%2 ? 1-time:time);
      car.position.fromArray(rail(u,i%2?1:-1));
      car.position.x+=1.34*sin(angle);
      car.position.z+=1.34*cos(angle);
    });
  };
}

function racer(T,root) {
  const vehicle=new T.Group(); vehicle.name="Vector sled";root.add(vehicle);
  const work=workshop(T,vehicle),{face,box,rod,gem}=work.frame();
  box(shell,0,.215,0,.82,.22,1.92);
  box(blue,0,.32,-.12,.64,.075,1.44);
  for (const side of sides) {
    const x=side*.43;
    const blade=[[x,.15,-1.2],[x,.057,-.79],[x,.057,.84],[x*.76,.38,1.27],[x*.61,.57,1.31]];
    for(let i=1;i<blade.length;i++){
      rod(silver,blade[i-1],blade[i],.095);
      const a=blade[i-1],b=blade[i];
      rod(aqua,[a[0]+side*.05,a[1],a[2]],[b[0]+side*.05,b[1],b[2]],.034,2.42);
    }
    const skin=[[.33,.23,-1.03],[.56,.15,-1.18],[.5,.6,-.97],[.26,.6,-.56]];
    const mid=[[.33,.23,.72],[.48,.15,.93],[.44,.45,.62],[.26,.43,.46]];
    const tip=[[.18,.28,1.19],[.33,.31,1.27],[.29,.54,1.32],[.13,.58,1.24]];
    const hand=p=>[side*p[0],p[1],p[2]];
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      for(const [a,b] of [[skin,mid],[mid,tip]]) {
        face([blue,white,orange,shell][j],[hand(a[j]),hand(a[k]),hand(b[k]),hand(b[j])]);
      }
    }
    face(shell,skin.map(hand));
    face(aqua,tip.map(hand),1.31);
    box(aqua,x*.94,.34,-1.094,.21,.071,.077,0,2.7);
    rod(orange,[x,.23,-1.12],[x*1.58,.75,-1.27],.09);
    gem(pink,x*1.54,.72,-1.25,.052,.133,.069,1.9);
    rod(silver,[x*.79,.41,.74],[x*.5,.66,.1],.045);
    rod(shell,[x*.5,.66,.11],[x*.24,.66,.11],.067);
  }
  work.finish();
  vehicle.visible=false;
  return vehicle;
}

export function buildSlope(T,parent,heights,colliders,reduced) {
  const root=new T.Group();
  const course=heights.course;
  root.name='Glacier summit';
  parent.add(root);
  const yard=workshop(T,root);
  raceway(T,yard,root,course);
  const animate=summit(T,yard,root,course,heights,reduced);
  const station=yard.frame(course.base.x,0,course.base.z,course.angle);
  const [x,,z]=station.point(1.02,0,-6.48);
  colliders.push({type:"box",x,z,w:8.22,d:1.5,rot:course.angle,tall:true});
  const entrance={x:course.base.x+3.7*sin(course.peak.a),z:course.base.z+3.7*cos(course.peak.a)};
  trailhead(T,root,yard,entrance,course.peak.a,false,colliders);
  yard.finish();
  return {vehicle:racer(T,root),animate};
}

// A skater follows an ellipse along its own heading. When another skater
// enters that lane it takes a wider arc, then eases back onto its line.
function iceDancers(T,group,lake,calm,quality) {
  const n=quality==="high" ? 7 : 5;
  const dancers=Array.from({length:n},(_,i)=>({
    radius:9+17*(i+.5)/n, start:i*turn*.41, w:(.32+.06*sin(i*23))*(i%3===1?-1:1),
    offset:0, x:lake.x+60, z:lake.z+60
  }));
  const part=new T.Object3D(), colors=new T.Color();
  const suit=new T.MeshStandardMaterial({roughness:.47,metalness:.19});
  const diode=new T.MeshBasicMaterial({toneMapped:false});
  const make=(name,k,geometry,material)=>{
    const mesh=new T.InstancedMesh(geometry,material,k*n);
    mesh.name=name;
    mesh.boundingSphere=new T.Sphere(new T.Vector3(lake.x,0,lake.z),36);
    group.add(mesh);
    return mesh;
  };
  const crowd=make('Glacier club',11,new T.SphereGeometry(1,8,6),suit);
  const bars=make('Club skates',3,new T.BoxGeometry(),diode);
  let actor;
  const whiteBadge=[0xff6c47,0xff4a9c,0x28d7ff,0x9b71ff,0x31e6d2,0xffbd50,0x72d6fc];
  const axis=new T.Quaternion(), base=new T.Quaternion();
  const euler=new T.Euler();
  const stem=new T.Vector3();
  const local=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(base).add(stem);
  function place(mesh,id,point,rot,w,h,d,tint){
    part.position.copy(point);
    part.quaternion.copy(rot);
    part.scale.set(w,h,d);
    part.updateMatrix();
    mesh.setMatrixAt(id,part.matrix);
    if(tint!==null)mesh.setColorAt(id,colors.setHex(tint).multiplyScalar(mesh===bars?1.92:1));
  }
  const up=new T.Vector3(0,1,0), direction=new T.Vector3(), mid=new T.Vector3();
  function limb(id,a,b,r,tint){
    direction.subVectors(b,a);
    const len=direction.length();
    axis.setFromUnitVectors(up,direction.normalize());
    place(crowd,id,mid.lerpVectors(a,b,.5),axis,r,.5*len+.037,r,tint);
  }
  let painted=false;
  return {
    follow(p) {actor=p;},
    animate(time,dt){
      if(calm&&painted)return;
      dancers.forEach((a,i)=>{
        const phase=a.start+(calm?0:time)*a.w;
        const cog=cos(phase), sig=sin(phase);
        const px=lake.x+sig*a.radius,pz=lake.z+cog*a.radius*.88;
        let avoid=0;
        for(let j=0;j<=n;j++){
          const other=j===n?actor:dancers[j];
          if(!other||other===a)continue;
          const dx=px-other.x,dz=pz-other.z;
          if(abs(dx)>4||abs(dz)>4) continue;
          const sep=dx*sig+dz*cog;
          const desired=max(0,1-hypot(dx,dz)/4);
          avoid+=desired*(sep>0?1.86:-1.86);
        }
        a.offset+=(max(-2.32,min(2.32,avoid))-a.offset)*min(1,dt*4.96);
        const step=sin(phase*13+i);
        const radius=a.radius+a.offset+.18*step;
        a.x=lake.x+sig*radius;a.z=lake.z+cog*radius*.88;
        const yaw=Math.atan2(cog*a.w,-sig*a.w*.88)+.07*step;
        stem.set(a.x,lake.y,a.z);
        base.setFromEuler(euler.set(.02,yaw,-.08*step+.12*Math.sign(a.w),'YXZ'));
        const tint=whiteBadge[i];
        const set=(id,point,w,h,d,color)=>place(crowd,i*11+id,point,base,w,h,d,painted?null:color);
        set(0,local(0,1,.1),.226,.38,.173,tint);
        set(1,local(0,1.46,.17),.17,.169,.182,0xe5f2ff);
        set(2,local(0,1.45,.285),.165,.085,.112,shell);
        place(bars,3*i,local(0,1.464,.383),base,.176,.033,.032,painted?null:aqua);
        let j=i*11+3;
        for(const s of sides) {
          const wave=s*step, push=max(0,wave);
          const h=local(s*.105,.75,.048);
          const k=local(s*(.105+.25*push),.427,.123-.19*wave);
          const foot=local(s*(.115+.35*push),.1+.19*push,-.078-.32*wave);
          const elbow=local(s*(.307+.057*wave),.98,.05+.17*wave);
          limb(j++,h,k,.105,painted?null:shell);
          limb(j++,k,foot,.076,painted?null:blue);
          limb(j++,local(.177*s,1.21,.107),elbow,.084,painted?null:tint);
          limb(j++,elbow,local(.326*s,.945-.12*wave,.214+.35*wave),.063,painted?null:shell);
          place(bars,i*3+(s===1?1:2),foot,base,.079,.052,.41,painted?null:i%2?pink:aqua);
        }
      });
      crowd.instanceMatrix.needsUpdate=bars.instanceMatrix.needsUpdate=true;
      painted=true;
    },
  };
}

function pulseMarkers(T,group,points) {
  const bits=new T.InstancedMesh(new T.OctahedronGeometry(.5),new T.MeshBasicMaterial({
    toneMapped:false
  }),points.length*2);
  bits.name="Ice beacons";
  group.add(bits);
  const gem=new T.Object3D(),tint=new T.Color();
  function animate(t) {
    points.forEach((p,i)=>{
      const lit=p.lit;
      gem.position.set(p.x,p.y+(lit?.34:1.13)+.105*sin(t*1.76+i),p.z);
      gem.rotation.set(0,t*1.41+i,0);
      gem.scale.set(.52,.98,.52).multiplyScalar(lit?.39:1);
      gem.updateMatrix();
      bits.setMatrixAt(2*i,gem.matrix);
      bits.setColorAt(2*i,tint.setHex(lit?ice:0xff973d).multiplyScalar(2.7));
      gem.scale.set(1.7,.08,1.7);
      gem.position.y=p.y+.06;gem.updateMatrix();
      bits.setMatrixAt(2*i+1,gem.matrix);
      bits.setColorAt(2*i+1,tint.setHex(lit ? 0x33ffe4:0xff8061).multiplyScalar(1.92));
    });
    bits.instanceMatrix.needsUpdate=bits.instanceColor.needsUpdate=true;
    if(!bits.boundingSphere)bits.computeBoundingSphere();
  }
  animate(0);
  return animate;
}

export function buildRink(T,parent,lake,colliders,reduced,quality) {
  const root=new T.Group();
  root.name="Glacier rink";
  parent.add(root);
  const yard=workshop(T,root);
  const basis=yard.frame(lake.x,lake.y,lake.z,lake.a);
  const [x,,z]=basis.point(0,0,-34);
  trailhead(T,root,yard,{x,z},lake.a,true,colliders);
  // The skater can pass through any of the six ground projections.
  // Activating all of them raises the moving aurora above the rim.
  const marks=[];
  for(let i=0;i<6;i++){
    const a=i*turn/6+lake.a+PI;
    const x=lake.x+sin(a)*18.6,z=lake.z+cos(a)*18.6;
    const f=yard.frame(x,lake.y,z,a);
    marks.push({x,y:lake.y,z,lit:false});
    f.ring(orange,0,.033,0,1.92,.053,24,1.98,true);
    for(let j=0;j<6;j++){
      const dir=j*turn/6;
      f.box(white,1.91*sin(dir),.044,1.91*cos(dir),.38,.028,.113,0,1.84,0,dir);
    }
  }
  for(let i=0;i<72;i++){
    const a=i*turn/72+lake.a;
    const f=yard.frame(lake.x,0,lake.z,a);
    const flare=i%6===0;
    const color=i%6<3?pink:aqua;
    // Preserve a wide entrance so the walking camera can follow through.
    if(abs(i-36)<3)continue;
    f.box(shell,0,.04,32.55,2.88,.49,.52);
    f.box(color,0,.306,32.55,2.71,.062,.5,0,2.04);
    f.box(ice,0,-.042,32.28,2.46,.048,.055,0,1.9);
    if(!flare)continue;
    f.post(shell,0,1.14,33.47,.37,2.64,.247);
    f.gem(color,0,3.73,33.47,.354,1.16,.354,2.34);
    f.rod(blue,[-.78,4.47,33.47],[0,2.18,33.47],.167);
    f.rod(blue,[.78,4.47,33.47],[0,2.18,33.47],.167);
    f.ring(ice,0,4.44,33.47,.8,.08,12,1.46);
  }
  yard.finish();
  const stars=pulseMarkers(T,root,marks);
  const dancers=iceDancers(T,root,lake,reduced,quality);
  const curtain=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({
    transparent:true,opacity:.31,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false
  }),144);
  curtain.name="Rink aurora";
  curtain.boundingSphere=new T.Sphere(new T.Vector3(lake.x,6,lake.z),38);
  root.add(curtain);
  const node=new T.Object3D(),color=new T.Color();
  let progress=0,last=-1;
  function animate(t,dt){
    if(reduced)t=0;
    dancers.animate(t,dt);
    const lit=marks.reduce((n,b)=>n+Number(b.lit),0);
    if(reduced&&last===lit)return;
    last=lit;
    const target=lit===marks.length?1:lit*.065;
    progress+=(target-progress)*(reduced?1:min(1,dt*2.31));
    stars(t);
    for(let i=0;i<144;i++){
      const a=i*turn/144+lake.a;
      const k=.5+.5*sin(6*a+t*1.31+sin(a*3+t));
      const h=(abs(i-72)<6?.04:1)*(.21+.82*k+progress*(3.6+4.99*k));
      node.position.set(lake.x+sin(a)*32.76,.38+.5*h,lake.z+cos(a)*32.76);
      node.rotation.set(0,a,0);
      node.scale.set(1.06,h,.084);
      node.updateMatrix();
      curtain.setMatrixAt(i,node.matrix);
      curtain.setColorAt(i,color.setHSL(.47+.34*k,.88,.59).multiplyScalar(1.65));
    }
    curtain.instanceMatrix.needsUpdate=curtain.instanceColor.needsUpdate=true;
  }
  animate(0,0);
  return {animate,marks,follow:dancers.follow};
}
