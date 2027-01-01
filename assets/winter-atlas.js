import { atlas } from './winter-coast.js';
import { ink, sides } from './winter-workshop.js';
import { cyan, pink } from './winter-city.js';

const { sin, cos, PI, hypot } = Math;
const turn = PI*2;
const { iron, gold, ivory, flame, frost, snow, copper } = ink;
const gateRadius = 33.7;
const starKey = 'yodha:winter:stars-1';

// Drawn as tiny constellations on both sides of the gates. The heart is
// mended in gold, the doors have a court, a score, a book and a tower.
const symbols = {
  statue: [
    [[0,-0.78],[-0.79,0.06],[-0.79,0.48],[-0.44,0.77],[0,0.44],[0.44,0.77],[0.79,0.48],[0.79,0.06],[0,-0.78]],
    [[0,0.44],[-0.12,0.05],[0.13,-0.09],[-0.03,-0.54]],
  ],
  arena: [
    Array.from({length:17},(_,i)=>[0.81*sin(i*PI/8),0.81*cos(i*PI/8)]),
    [[-0.81,0.02],[-0.18,0.14],[0.17,0.43],[0.21,0.78]],
    [[0.81,-0.02],[0.18,-0.14],[-0.17,-0.43],[-0.21,-0.78]],
    [[-0.57,0.57],[0.57,-0.57]],
  ],
  music: [
    [[-0.42,-0.47],[-0.42,0.57],[0.58,0.78],[0.58,-0.26]],
    [[-0.42,0.33],[0.58,0.55]],
    [[-0.42,-0.47],[-0.67,-0.46],[-0.84,-0.69],[-0.73,-0.82],[-0.42,-0.73],[-0.42,-0.47]],
    [[0.58,-0.26],[0.33,-0.26],[0.17,-0.48],[0.26,-0.64],[0.58,-0.52],[0.58,-0.26]],
  ],
  archive: [
    [[0,-0.65],[-0.43,-0.46],[-0.86,-0.42],[-0.86,0.61],[-0.43,0.56],[0,0.36],[0.43,0.56],[0.86,0.61],[0.86,-0.42],[0.43,-0.46],[0,-0.65],[0,0.36]],
    [[-0.61,0.28],[-0.28,0.18]], [[0.61,0.28],[0.28,0.18]],
  ],
  tower: [
    [[-0.84,-0.64],[-0.84,-0.03],[-0.31,-0.03],[-0.31,0.39],[0.14,0.39],[0.14,0.84],[0.71,0.84],[0.71,-0.64],[-0.84,-0.64]],
    [[0.14,0.39],[0.14,-0.64]], [[-0.31,-0.03],[-0.31,-0.64]],
  ],
};

function gate(yard,area,slot) {
  const { rad,accent,id } = slot;
  const x=sin(rad)*gateRadius,z=cos(rad)*gateRadius;
  const f=yard.frame(x,0,z,rad),{ point,box,rod,post,face,gem }=f;
  // Swept double headers with a suspended, double-sided enamel crest.
  const height = 5.24;
  area.addCollider({ type:'box',x,z,w:10.95,d:1.43,rot:rad,tall:true,cameraOnly:true,minY:3.78,maxY:7.5 });
  for (const s of sides) {
    const [a,,b]=point(s*3.84,0,0);
    area.addCollider({ type:'circle',x:a,z:b,r:0.53,tall:true });
    post(iron,s*3.84,0.51,0,0.63,1.08,0.47,8);
    post(accent,s*3.84,1.05,0,0.49,0.14,0.51,8,2.35);
    box(iron,s*3.84,3.17,0,0.52,4.4,0.58);
    box(accent,s*3.84,3.22,0,0.21,3.73,0.62,0,2.05);
    box(gold,s*3.84,4.78,0,0.79,0.21,0.85);
    rod(iron,[s*3.83,3.26,0],[s*2.43,height-0.37,0],0.23);
    rod(accent,[s*3.77,3.31,0],[s*2.46,height-0.37,0],0.064,2.2);
    const peak = (u,dy) => [s*u*5.43,height+dy+0.91*u**3,0];
    for (let i=0;i<5;i++) {
      const a=i/5,b=(i+1)/5;
      rod(iron,peak(a,0),peak(b,0),0.55,0,0.88);
      rod(snow,peak(a,0.31),peak(b,0.31),0.11,0,0.85);
      rod(accent,peak(a,-0.16),peak(b,-0.16),0.112,2.38,0.94);
    }
    for (const dx of [4.53,4.88,5.23]) {
      const dy = height+0.9*(dx/5.43)**3;
      const len = 0.88+Math.abs(4.88-dx)*1.28;
      box(gold,s*dx,dy-len/2,0,0.058,len,0.057);
      gem(accent,s*dx,dy-len-0.16,0,0.138,0.32,0.14,2.2);
    }
  }
  const y=5.59;
  const crest = (i,r,d)=>[r*sin(i*PI/4),y+r*cos(i*PI/4),d];
  face(iron, Array.from({length:8},(_,i)=>crest(i,1.65,0.49)));
  face(iron, Array.from({length:8},(_,i)=>crest(i,1.65,-0.49)));
  for(let i=0;i<8;i++) {
    face(copper,[crest(i,1.64,0.49),crest(i,1.64,-0.49),crest(i+1,1.64,-0.49),crest(i+1,1.64,0.49)]);
    for(const s of sides) {
      rod(gold,crest(i,1.64,s*0.504),crest(i+1,1.64,s*0.504),0.105);
      rod(accent,crest(i,1.46,s*0.511),crest(i+1,1.46,s*0.511),0.052,1.58);
    }
  }
  for (const s of sides) {
    const mark=([a,b])=>[a*1.14*s,y+b*1.14,s*0.535];
    for (const line of symbols[id]) {
      for (let i=1;i<line.length;i++) {
        rod(accent,mark(line[i-1]),mark(line[i]),0.074,2.14);
        if (i % 3 === 1) gem(ivory,...mark(line[i]),0.087,0.084,0.07,2.86);
      }
    }
  }
  return {
    position:point(0,0,0), torch:point(0,7.58,0),
  };
}

function avenue(yard,rad,accent,portal) {
  const { box,face,point }=yard.frame(0,0,0,rad);
  const marks = portal ? [[37,76],[84,104]] : [[38,76],[84,101]];
  for (const s of sides) {
    const offset = portal ? 0.87 : 2.89;
    for (const [a,b] of marks) {
      const m = (a+b)/2;
      box(iron,s*offset,0.013,m,0.28,0.021,b-a);
      box(accent,s*offset,0.032,m,0.079,0.022,b-a,0,1.96);
      for (let u=a+2;u<b;u+=3.25)
        box(accent,s*(offset+0.23),0.044,u,0.105,0.018,0.39,0,1.44);
    }
  }
  // A sequence of inlaid arrowheads guides people on foot. Leave the
  // railway completely open where it crosses the six roads.
  for (const u of [40.6,48.5,57,65,73,85.5,93.5,99.5]) {
    const dir=portal ? 1 : -1;
    for (const s of sides)
      face(accent,[[0,0.066,u+dir*0.82],[s*0.62,0.066,u-dir*0.44],[0,0.066,u-dir*0.12]],1.53);
    if (portal)
      box(iron,0,0.05,u,1.26,0.016,1.5);
  }
  return point;
}

function chart(yard,area,slots) {
  const { x,z } = atlas;
  const f=yard.frame(x,0,z), { point,post,rod,box,face,ring,gem }=f;
  area.addCollider({ type:'box',x,z,w:3.68,d:1.87,rot:0 });
  ring(cyan,0,0.048,0,2.79,0.077,24,1.58,true);
  for (let j=0;j<24;j++) {
    const a = j*turn/24;
    const p=(r,y)=>[sin(a)*r,y,cos(a)*r];
    rod(j%3 ? copper : pink,p(j%3 ? 2.51 : 2.31,0.053),p(2.72,0.053),0.055,j%3 ? 0 : 2.24);
  }
  post(iron,0,0.16,0,1.41,0.34,1.33,10);
  post(cyan,0,0.36,0,1.31,0.071,1.31,10,2.3);
  post(copper,0,0.72,0,0.82,0.74,0.47,10);
  post(iron,0,1.18,0,0.48,0.43,0.69,10);
  post(cyan,0,1.45,0,0.62,0.12,0.62,10,2.54);
  // Folded plates rise from the console like the leaves of an open book.
  for (const s of sides) {
    box(iron,s*0.979,1.48,0,2.05,0.34,1.75,s*0.24);
    box(copper,s*0.979,1.619,0,2.05,0.14,1.82,s*0.24);
    box(iron,s*0.953,1.714,0,2.05,0.121,1.84,s*0.24);
    for (const q of sides)
      box(s===1 ? pink : cyan,s*0.973,1.544,0.934*q,2.09,0.083,0.062,s*0.24,2.43);
    face(cyan,[[0,1.61,0],[s*0.35,1.72,0],[s*1.14,3.41,-0.62]],0.58);
  }
  const keys = slots.map((slot,i)=>{
    const a=(i-2)*0.745, y=1.78+Math.abs(a)*0.26;
    post(iron,a,y,0.44,0.27,0.23,0.31,8);
    post(slot.accent,a,y+0.14,0.44,0.27,0.081,0.24,8,1.62);
    return point(a,y+0.47,0.44);
  });
  for (const s of sides) gem(whiteBlue,s*0.37,1.88,-0.7,0.18,0.55,0.18,2.35);
  return keys;
}
const whiteBlue=0xdfffff;

// Fold geometry, rather than a rotating flat illustration. The creases
// remain visible through the moving light bands on both faces of each wing.
function paperCrane(T,group) {
  const pos=[], bary=[], flap=[], tone=[];
  function fold(a,b,c,phase,hinge=false) {
    pos.push(...a,...b,...c);
    bary.push(1,0,0,0,1,0,0,0,1);
    for (const p of [a,b,c]) {
      flap.push(hinge ? Math.max(0,Math.abs(p[0])-0.56) : 0);
      tone.push(phase);
    }
  }
  const breast=[0,-0.76,0.55],back=[0,0.21,-2.31], keel=[0,0.7,-0.31];
  for(const s of sides) {
    const joint=[s*0.56,0.17,0.7], root=[s*0.56,0.28,-1.68];
    fold(breast,joint,root,0.84);
    fold(breast,root,back,0.71);
    fold(keel,joint,root,0.19);
    const tip=[s*5.69,1.91,-1.68], edge=[s*2.62,0.13,-2.47], crease=[s*2.03,0.39,-0.42];
    fold(joint,tip,crease,0.1,true);
    fold(tip,crease,edge,0.64,true);
    fold(root,joint,crease,0.27,true);
    fold(crease,edge,root,0.48,true);
    fold([0,2.16,-4.42],back,root,0.82);
    fold([0,2.16,-4.42],keel,root,0.68);
    const shoulder=[s*0.29,0.2,0.95], head=[s*0.135,2.62,2.12];
    fold(breast,joint,shoulder,0.2);
    fold(shoulder,keel,joint,0.38);
    fold(shoulder,head,[0,1.86,2.15],0.32);
    fold(shoulder,[0,1.86,2.15],breast,0.17);
    fold(keel,shoulder,head,0.06);
    fold(head,[0,1.86,2.15],[0,1.61,3.34],0.92);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('aFold',new T.Float32BufferAttribute(bary,3));
  geo.setAttribute('aWing',new T.Float32BufferAttribute(flap,1));
  geo.setAttribute('aTone',new T.Float32BufferAttribute(tone,1));
  const clock={ value:0 }, energy={ value:0 };
  const mat = new T.ShaderMaterial({
    uniforms:{ clock,energy },
    transparent:true, side:T.DoubleSide, depthWrite:true,
    vertexShader:`
      uniform float clock,energy;
      attribute vec3 aFold;
      attribute float aTone,aWing;
      varying vec3 tri;
      varying float light,height;
      void main(){
        vec3 p=position;
        float a=sin(clock*1.43)*(.22+.38*energy);
        p.y+=aWing*sin(a);
        p.x+=aWing*(cos(a)-1.)*sign(p.x);
        height=p.y; light=aTone; tri=aFold;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float clock,energy;
      varying vec3 tri;
      varying float light,height;
      void main(){
        vec3 feather=smoothstep(vec3(0.),max(vec3(.0001),fwidth(tri)*1.35),tri);
        float edge=1.-min(feather.x,min(feather.y,feather.z));
        float line=smoothstep(.37,.91,sin(height*41.-clock*6.))*.28;
        float beam=pow(.5+.5*sin(clock*2.-height*1.9),12.);
        vec3 color=mix(vec3(.019,.91,1.),vec3(1.,.023,.46),light);
        color=mix(color,vec3(1.,.67,.17),energy*.53);
        gl_FragColor=vec4(color*(.97+line+beam)+edge*vec3(.91,1.,1.),.77+edge*.23);
      }`,
  });
  mat.forceSinglePass=true;
  const crane=new T.Mesh(geo,mat);
  crane.name='Atlas crane';
  group.add(crane);
  // A reward that stays in view. The same sculpture carries the traveller
  // above the planet and drops back to the atlas at the end of the flight.
  const duration=16;
  let elapsed=0, airborne=false;
  function idle(time,lit){
    if (airborne) return;
    clock.value=time;
    energy.value=lit ? .86 : 0;
    crane.position.set(atlas.x,5.18+.25*sin(time*1.43),atlas.z);
    crane.rotation.set(.04*sin(time*1.43),.67+.23*sin(time*.66),0);
    crane.scale.setScalar(1);
  }
  function fly(t,now) {
    const rise=sin(PI*t)**2;
    // Climb on the inside of the rail. Cross over the canopy and clear the
    // city skyline before banking out towards the coast.
    const radius=atlas.z + 43*rise**2;
    const a=turn*t-sin(turn*t)*.84;
    clock.value=now;
    energy.value=.64+.36*rise;
    crane.position.set(atlas.x+sin(a)*radius,5.18+104*rise,cos(a)*radius);
    crane.rotation.set(-.19*sin(turn*t),a+PI/2,.17*rise,"YXZ");
    crane.scale.setScalar(1+.18*rise);
  }
  const ride={
    id:"atlas-crane",off:"Return to the atlas",head:1.24,pitch:.43,
    get dist(){return innerWidth/innerHeight < .83 ? 20 : 14.5;},
    minPitch:.09,maxDist:22,side:.21,
    get yaw(){return crane.rotation.y;},
    begin(){
      airborne=true;
      elapsed=0;
      fly(0,clock.value);
    },
    seat(out){
      out.set(0,.75,-.31).multiplyScalar(crane.scale.x)
        .applyQuaternion(crane.quaternion).add(crane.position);
    },
    update(dt,now){
      elapsed=Math.min(duration,elapsed+dt);
      fly(elapsed/duration,now);
      return elapsed===duration;
    },
    end(){
      airborne=false;
      return {x:atlas.x,z:atlas.z+3.85,yaw:PI,camPitch:.08};
    }
  };
  return {idle,ride};
}

// Each star on the atlas corresponds to a live portfolio room. Receipt is
// based on an actual entry so the map, keyboard and gates agree, including
// returning from the reading view or restoring a tab.
export function starAtlas({ T,group,yard,area,slots,visit,board,notify,currentRoom,reduced,state }) {
  const rooms = [...slots].sort((a,b)=>a.nav-b.nav);
  const keys=chart(yard,area,rooms);
  const routes=rooms.map(room=>{
    const gateData=gate(yard,area,room);
    const path=avenue(yard,room.rad,room.accent,true);
    return { room,path,...gateData };
  });
  avenue(yard,0,cyan,false);
  const crane=paperCrane(T,group);
  const stars=new T.InstancedMesh(
    new T.OctahedronGeometry(1),new T.MeshBasicMaterial({toneMapped:false}),rooms.length*15,
  );
  stars.frustumCulled=false;
  stars.name='Five star paths';
  group.add(stars);
  const part=new T.Object3D(),paint=new T.Color();
  let count=0;
  function star(x,y,z,size,tint,power,stretch=1) {
    part.position.set(x,y,z);
    part.scale.set(size,size*stretch,size);
    part.updateMatrix();
    stars.setMatrixAt(count,part.matrix);
    stars.setColorAt(count++,paint.setHex(tint).multiplyScalar(power));
  }
  const all = (1<<rooms.length)-1;
  let mask=0,receipt=false,litCrane=false;
  try { mask=Number(sessionStorage.getItem(starKey)) & all; } catch {}
  const seen=room=>Boolean(mask & (1<<room.nav));
  const remaining=()=>rooms.find(room=>!seen(room));
  const lit=()=>rooms.filter(seen).length;
  const points = routes.map(({room,position})=>({
    position:new T.Vector3(...position), id:'winter/gate/'+room.id,
    radius:3.92, accentCss:room.accentCss,
    get label(){ return 'Enter '+room.title+(seen(room) ? ' · Star lit' : ''); },
    onUse(){ if (!state.busy) visit(room.id); },
  }));
  points.push({
    id:'winter/atlas',position:new T.Vector3(atlas.x,0,atlas.z),
    radius:5.17, accentCss:'#77e9ff',
    get label(){
      const room=remaining();
      return room ? 'Star atlas · '+lit()+'/5 · Visit '+room.title :
        reduced ? 'Five stars lit · Light the crane' : 'Five stars lit · Fly the crane';
    },
    onUse(){
      if (state.busy) return;
      const next=remaining();
      if (next) visit(next.id);
      else if (reduced) {
        litCrane=true;
        notify('All five stars are yours.');
      } else board(crane.ride);
    },
  });
  return {
    points,
    get mask(){return mask;},
    tick(time,on) {
      if (!on) {
        if (state.mode==='interior') {
          const id=currentRoom(), room=rooms.find(r=>r.id===id);
          if (room && !seen(room)) {
            mask|=1<<room.nav;
            receipt=true;
            try { sessionStorage.setItem(starKey,String(mask)); } catch {}
          }
        }
        return;
      }
      if (receipt && state.mode==='walk' && !state.busy) {
        receipt=false;
        notify(mask===all ? 'Five stars lit. Return to the crane beneath the planet.' : lit()+' of 5 stars lit at the observatory');
      }
      const t=reduced ? 0 : time;
      crane.idle(t,litCrane);
      count=0;
      for (let i=0;i<routes.length;i++) {
        const { room,torch }=routes[i],active=seen(room);
        const [x,y,z]=keys[i];
        const k=sin(t*1.8+i)*0.063;
        star(x,y+k,z,active?0.255:0.152,active ? flame : room.accent,active ? 3.37 : 0.74,1.57);
        star(torch[0],torch[1]+k,torch[2],active ? 0.41 : 0.215,active ? flame : room.accent,2.72,1.79);
        const u=sin(room.rad),v=cos(room.rad);
        for (let j=0;j<12;j++) {
          const p=(t*0.16 + (j%4)*0.24 - Math.floor(j/4)*0.019+1)%1;
          const r=36.6+p*66;
          if (r>76 && r<84) continue;
          const size=(active ? 0.137 : 0.094)*(1-Math.floor(j/4)*0.28);
          star(u*r,0.24+0.088*sin(p*10*PI),v*r,size,active ? flame : room.accent,2.1,1.5);
        }
      }
      stars.count=count;
      stars.instanceMatrix.needsUpdate=true;
      stars.instanceColor.needsUpdate=true;
    },
  };
}
