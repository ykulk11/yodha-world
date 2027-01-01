// Neon towers and roof gardens frame the five routes into the observatory plaza.
import { skyline, houses, beacon, telescope } from './winter-coast.js';
import { ink, sides } from './winter-workshop.js';

const { sin, cos, PI, hypot, max } = Math;
const { iron, ivory, brass, snow, gold, flame, pine } = ink;
export const pink = 0xff409c, cyan = 0x4ae9ff;
const steel = 0x344365, night = 0x142142, pearl = 0xbfcced;

// One atlas for the enamel blades. Draw the local typography once at a
// large scale, mipmap it, then use the same lettering on both sides.
function signs(T, group) {
  const names = [
    ['星の港','STAR PORT'], ['夜空','NIGHT SKY'], ['光の街','CITY LIGHTS'],
    ['空の駅','SKY RAIL'], ['銀河','GALAXY'], ['未来','FUTURE'],
    ['天文台','OBSERVATORY'], ['灯台','LIGHTHOUSE'],
  ];
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d',{ willReadFrequently:true });
  const text = (s, x, y, font, color, w) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(s,x,y,w);
  };
  const jp = '700 99px "Hiragino Sans", "Yu Gothic", "Noto Sans CJK JP", sans-serif';
  ctx.font = jp;
  function glyph(c) {
    ctx.clearRect(0,0,120,126);
    ctx.fillText(c,2,92);
    return ctx.getImageData(0,0,120,126).data;
  }
  const star = glyph('星');
  const fallback = glyph('光').every((byte,i)=>star[i]===byte);
  ctx.clearRect(0,0,120,126);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  names.forEach(([kanji, latin], i) => {
    const x = 64 + 128*i;
    const lit = '#efffff';
    ctx.fillStyle = '#070e26';
    ctx.fillRect(x-64,0,128,512);
    ctx.strokeStyle = '#deffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(x-57,7,114,498);
    ctx.fillStyle = '#d6eeff';
    ctx.fillRect(x-43,63,86,4);
    ctx.fillRect(x-43,447,86,4);
    text('✦',x,39,'700 42px sans-serif',lit,76);
    text(String(i+1).padStart(2,'0'),x,477,'600 28px monospace',lit,60);
    if (fallback) {
      ctx.save();
      ctx.translate(x,257);
      ctx.rotate(PI/2);
      text(latin,0,0,'900 89px sans-serif',lit,338);
      ctx.restore();
    } else {
      [...kanji].forEach((c,j) => text(c,x,258+(j+0.5-kanji.length/2)*117,jp,lit,100));
    }
  });
  const pos = [], uv = [], colors = [], index = [];
  function add(frame, x, y, z, width, height, id, tint) {
    const { box, point } = frame;
    box(iron,x,y,z,width+0.34,height+0.42,0.32);
    const rgb = new T.Color(tint).multiplyScalar(2.35);
    for (const side of sides) {
      const i = pos.length/3;
      for (const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        pos.push(...point(x + s*width*side/2, y + t*height/2, z + side*0.172));
        uv.push((id + (s>0 ? 0.992 : 0.008))/8, t>0 ? 0.998 : 0.002);
        colors.push(rgb.r,rgb.g,rgb.b);
      }
      index.push(i,i+1,i+2,i,i+2,i+3);
      box(tint,x+side*(width/2+0.08),y,z,0.09,height+0.15,0.32,0,1.8);
    }
  }
  function finish() {
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(index);
    const material = new T.MeshBasicMaterial({ map, vertexColors:true, toneMapped:false });
    const mesh = new T.Mesh(geometry,material);
    mesh.name = 'Neon blades';
    group.add(mesh);
  }
  return { add,finish };
}

// Distance-filtered curtain wall. The mullions, occupied offices and
// reflected skyline are all drawn on the same chamfered glass surfaces.
function curtainWall(T, group) {
  const position = [], normal = [], uv = [], color = [], index = [];
  const clock = { value:0 };
  let seed = 0;
  function panel(frame, from, to, low, a, b, tint) {
    const [x,z] = from, [u,v] = to, len = hypot(x-u,z-v);
    const start = position.length/3;
    const p = frame.point(x,low,z), q = frame.point(u,low,v);
    position.push(...p,...q,...frame.point(u,b,v),...frame.point(x,a,z));
    const rgb = new T.Color(tint);
    const phase = ++seed * 0.731 % 1;
    for (const pair of [[0,0],[len,0],[len,b-low],[0,a-low]]) {
      uv.push(...pair);
      color.push(rgb.r,rgb.g,rgb.b,phase);
      normal.push((p[2]-q[2])/len,0,(q[0]-p[0])/len);
    }
    index.push(start,start+1,start+2,start,start+2,start+3);
  }

  function finish() {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
    geometry.setAttribute('aWall',new T.Float32BufferAttribute(normal,3));
    geometry.setAttribute('aUv',new T.Float32BufferAttribute(uv,2));
    geometry.setAttribute('aTint',new T.Float32BufferAttribute(color,4));
    geometry.setIndex(index);
    const mat = new T.ShaderMaterial({
      uniforms:{ clock },
      vertexShader:`
        attribute vec4 aTint;
        attribute vec3 aWall;
        attribute vec2 aUv;
        varying vec4 tint;
        varying vec2 wall;
        varying vec3 n;
        varying vec3 pos;
        void main(){
          tint=aTint; wall=aUv; n=aWall; pos=position;
          gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
        }`,
      fragmentShader:`
        uniform float clock;
        varying vec4 tint;
        varying vec2 wall;
        varying vec3 n;
        varying vec3 pos;
        float random(vec2 p){
          vec3 p3=fract(vec3(p.xyx)*.1031);
          p3+=dot(p3,p3.yzx+33.33);
          return fract((p3.x+p3.y)*p3.z);
        }
        void main(){
          vec3 ray=pos-cameraPosition;
          float dist=length(ray);
          vec3 reflection=reflect(ray/max(0.01,dist),n);
          float height=clamp(.28+.73*reflection.y+.0035*pos.y,0.,1.);
          vec3 glass=mix(vec3(.008,.013,.04),vec3(.027,.08,.176),height);
          float shine=pow(1.-abs(dot(n,normalize(ray))),3.);
          glass+=mix(tint.rgb,vec3(.24,.35,.66),.61)*(.08*height+.19*shine);
          // Intermittent bands of reflected city light and the moving lift.
          float line=sin(dot(reflection.xz,vec2(16.,31.))+pos.y*.12);
          glass+=smoothstep(.65,1.,line)*tint.rgb*.045;
          vec2 grid=wall/vec2(1.29,2.86);
          vec2 cell=floor(grid);
          vec2 f=abs(fract(grid)-.5);
          vec2 aa=min(fwidth(grid)*.6,vec2(.28));
          float lit=random(cell+23.*tint.w);
          float row=random(vec2(tint.w,cell.y));
          vec2 frame=1.-smoothstep(vec2(.39,.275)-aa,vec2(.45,.35)+aa,f);
          float pane=frame.x*frame.y;
          vec3 light=mix(vec3(1.,.49,.145),mix(vec3(.39,.68,.97),tint.rgb,.54),step(.26,row));
          light=mix(light,vec3(.87,.94,1.),step(.84,lit)*.46);
          float glow=(.012+.74*step(.64,lit)*(.18+.82*row)+.44*step(.95,lit))*(.72+.28*sin(lit*39.+tint.w+clock*.55));
          float activity=smoothstep(.28,.64,fract(cell.y*.381+tint.w));
          float farMask=smoothstep(185.,430.,dist);
          vec3 windows=light*glow*mix(pane,.32,farMask)*(.5+.5*activity);
          float lift=1.-smoothstep(.0,.04,abs(fract((wall.y+12.*tint.w)*.036-clock*.087)-.5));
          vec3 band=tint.rgb*lift*step(.85,tint.w)*.67;
          // Thin mullions, illuminated office ceilings and reflected fins.
          float seal=smoothstep(.22,.25,f.y)*(1.-smoothstep(.26,.285,f.y));
          float divider=smoothstep(.447,.48,f.x);
          float fin=1.-smoothstep(.018,.06,abs(fract(wall.x*.21)-.5));
          vec3 panels=glass*mix(.23,.93,pane)*(1.-.48*divider);
          panels+=tint.rgb*fin*.39+vec3(.15,.18,.25)*seal*.44;
          vec3 outColor=panels+windows*(.52+fract(grid.y))+band;
          gl_FragColor=vec4(mix(outColor,vec3(.055,.119,.19),smoothstep(260.,1020.,dist)*.63),1.);
        }`,
    });
    const mesh = new T.Mesh(geometry,mat);
    mesh.name = 'Curtain walls';
    group.add(mesh);
  }
  return { panel,finish,clock };
}

function gardens(T,group) {
  const crowns = [], leaves = new T.Color();
  function tree(f,x,y,z,size,tint) {
    const { rod,box,point } = f;
    box(iron,x,y+0.21,z,size*1.5,0.48,1.44);
    box(pine,x,y+0.53,z,size*1.45,0.28,1.31);
    rod(0x462b42,[x,y,z],[x+0.21,y+size*1.57,z],size*0.16);
    for (const sign of [-1,0,1]) {
      const dx = size*sign*0.47;
      const dy = (sign ? 0.99+sign*0.15 : 1.65)*size;
      rod(0x462b42,[x+0.12,y+size*0.77,z],[x+dx,y+dy,z],size*0.091);
      const p = point(x+dx,y+dy,z);
      crowns.push({ p,size,tint,sign });
    }
  }
  function finish() {
    const geometry = new T.IcosahedronGeometry(1,0);
    const mat = new T.MeshStandardMaterial({ roughness:0.78,flatShading:true });
    const trees = new T.InstancedMesh(geometry,mat,crowns.length*2);
    const o = new T.Object3D();
    let i = 0;
    for (const { p,size,tint,sign } of crowns) {
      for (let j = 0; j < 2; j++) {
        o.position.set(...p);
        o.rotation.set(0.07*sign,i*0.69,0.071*sign);
        o.scale.set(0.64*size,0.4*size,0.6*size);
        if (j) {
          o.scale.multiplyScalar(0.77);
          o.position.y += size*0.15;
        }
        o.updateMatrix();
        trees.setMatrixAt(i,o.matrix);
        trees.setColorAt(i++,leaves.setHex(j ? (tint===pink ? 0xffc5ed : 0xb3edf0) : tint));
      }
    }
    trees.name = 'Snow gardens';
    group.add(trees);
  }
  return { tree,finish };
}

// Each course is a chamfered octagon. Glazing, roof edges and the broad
// ceramic parapets follow the same profile including sloping blade roofs.
function course(f, walls, tint, x, bottom, width, depth, top, rise = 0, lit = true) {
  const a = width/2, b = depth/2, cut = Math.min(a,b)*0.32;
  const corners = [[-a+cut,b],[a-cut,b],[a,b-cut],[a,-b+cut],[a-cut,-b],[-a+cut,-b],[-a,-b+cut],[-a,b-cut]];
  const roof = [];
  for (let i = 0; i < corners.length; i++) {
    const [u,v] = corners[i], [s,t] = corners[(i+1)%8];
    const low = bottom, ha = top+rise*u/width, hb = top+rise*s/width;
    walls.panel(f,[x+u,v],[x+s,t],low,ha,hb,tint);
    const start = [x+u,ha,v], end = [x+s,hb,t];
    f.rod(steel,start,end,0.41);
    if (lit) f.rod(tint,[x+u,ha+0.24,v],[x+s,hb+0.24,t],0.22,3.08);
    if ((i % 2)===0) {
      f.rod(steel,[x+u,low,v],start,0.32);
      f.rod(tint,[x+u,low,v+Math.sign(v)*0.19],[x+u,ha,v+Math.sign(v)*0.19],0.205,2.98);
    }
    roof.push(start);
  }
  f.face(rise ? steel : pearl,roof);
}

function tower(yard, area, walls, lettering, green, data, id) {
  const { x,z,yaw,width:w,depth:d,height:h,tint,profile } = data;
  const r = w/2, b = d/2;
  const f = yard.frame(x,0,z,yaw), { box,rod,gem,post } = f;
  const edge = tint===cyan ? pink : cyan;
  const base = Math.max(1.1,area.floorAt(x,z)+0.23);
  const podium = base + 6.9;
  area.addCollider({ type:'box', x,z,rot:yaw,w:w+0.34,d:d+0.34,tall:true });
  box(steel,0,base/2-0.63,0,w+0.22,base+1.45,d+0.22);
  box(tint,0,base+0.16,0,w+0.26,0.16,d+0.26,0,1.68);
  box(iron,0,base+3.49,0,w,6.78,d);
  for (const s of sides) {
    // Warm louvred shopfronts under swept, illuminated canopies.
    const face = b*s;
    box(0xffaf7e,0,base+2.76,face,w-1.22,4.66,0.16,0,0.75);
    box(iron,0,base+3.64,face+s*0.16,w-0.8,0.23,0.19);
    for (let j=0;j<=8;j++)
      box(steel,(w-1)*(j/8-0.5),base+2.83,face+s*0.19,0.15,4.97,0.27);
    box(iron,0,base+2.29,face+s*0.19,2.41,4.27,0.24);
    box(tint,0,base+3.26,face+s*0.34,1.93,0.11,0.11,0,1.9);
    box(steel,0,base+5.42,face+s*0.65,w+0.49,0.43,1.9);
    box(edge,0,base+5.41,face+s*1.614,w+0.52,0.15,0.18,0,2.3);
    box(pearl,0,base+5.68,face+s*0.71,w+0.58,0.11,1.87);
    box(iron,s*(r-0.3),base+3.03,0,0.71,6.09,d+0.24);
    box(tint,s*(r+0.11),base+3.89,0,0.19,4.92,d*0.24,0,0.62);
    for (const q of sides)
      box(steel,s*r,base+3.02,q*(b-0.3),0.39,6.1,0.42);
  }
  box(tint,0,podium-0.43,0,w+0.35,0.19,d+0.41,0,1.83);
  box(iron,0,podium,0,w+0.59,0.57,d+0.52);
  const step = (h-podium);
  if (profile==='terrace' || profile==='garden') {
    const garden = profile==='garden';
    const n = garden ? 3 : 4;
    for (let i=0;i<n;i++) {
      const y = podium+i*step/n, top = podium+(i+1)*step/n;
      const width = w*(1-i*(garden ? 0.112 : 0.058));
      const depth = d*(1-i*(garden ? 0.124 : 0.072));
      const dx = (i%2 ? -1 : 1) * (garden ? 0.58 : 1.41);
      course(f,walls,tint,dx,y,width,depth,top,0,false);
      box(steel,dx,top,0,width+1.67,0.63,depth+1.52);
      box(snow,dx,top+0.37,0,width+1.73,0.17,depth+1.71);
      box(i%2 ? edge : tint,dx,top-0.19,0,width+1.75,0.26,depth+1.67,0,2.92);
      if (i===n-1 || (garden && i===0)) {
        for (const s of sides) green.tree(f,dx+s*(width/2-1.25),top+0.42,i===0 ? depth/2-0.12 : 1.8,garden ? 2.13 : 1.56,s>0 ? pink : 0x147572);
      }
    }
  } else if (profile==='blade') {
    const sign = id%2 ? -1 : 1;
    course(f,walls,tint,0,podium,w,d,h-6.3,sign*12.5);
    for (const s of sides) {
      const dx = sign*(r-1.2);
      box(steel,dx,podium+step*0.46,s*(b-0.68),2.7,step*0.92,1.89);
      box(tint,dx,podium+step*0.46,s*(b+0.34),0.36,step*0.93,0.2,0,2.36);
      for(let j=0;j<5;j++)
        box(edge,dx-sign*0.87,h-8-j*0.6,s*(b+0.31),0.68,0.17,0.27,0,1.7);
      rod(pearl,[-sign*r,h-14,s*b*0.7],[sign*r,h-1.44,s*b*0.7],0.38);
    }
    box(iron,sign*(r-1.26),h-0.52,0,0.43,6.21,0.58);
    gem(tint,sign*(r-1.26),h+2.76,0,0.24,0.53,0.24,2.55);
  } else {
    // A tiered communications spire.
    const y = podium + step*.63;
    course(f,walls,tint,0,podium,w,d,y);
    course(f,walls,edge,0,y,w*0.74,d*0.74,h-9.2);
    for (let i=0;i<4;i++) {
      const r = 4.86-i*0.97;
      post(steel,0,h-8.57+i*1.76,0,r,1.77,r-0.79,12);
      post(i%2 ? tint : edge,0,h-9.15+i*1.76,0,r+0.63,0.24,r+0.63,12,2.62);
    }
    box(tint,0,h+2.51,0,0.22,11.86,0.22,0,2.29);
    gem(flame,0,h+8.65,0,0.39,0.91,0.39,3.07);
    for (const s of sides)
      rod(pearl,[s*(r-0.9),y-0.66,0],[s*1.1,h-2.78,0],0.26);
  }
  const hh = Math.min(14,step*0.54);
  if (id % 3 !== 2) {
    const off = (id%2 ? 1 : -1)*(r-1.32);
    const c = id===0 ? 3 : id===11 ? 0 : (id+1)%6;
    lettering.add(f,off,podium+1.61+hh/2,b+1.155,hh/4,hh,c,tint);
    lettering.add(f,-off,podium+1.61+hh/2,-b-1.155,hh/4,hh,(c+2)%6,edge);
    for (const s of sides)
      for (const j of [0.16,0.86])
        box(iron,off*s,podium+1.61+hh*j,b*s,0.31,0.31,2.26);
  }
}

export function winterCity(T, group, yard, area) {
  const walls=curtainWall(T,group), lettering=signs(T,group), green=gardens(T,group);
  skyline.forEach((towerData,i)=>tower(yard,area,walls,lettering,green,towerData,i));
  const lamp=yard.frame(beacon.x,0,beacon.z,0.92);
  lettering.add(lamp,0,10.25,3.94,1.82,7.28,7,pink);
  lettering.add(yard.frame(telescope.x,0,telescope.z,-0.85),-4.4,4.04,4.82,1.43,5.72,6,cyan);
  houses.forEach(({x,z,yaw,width,eaves},i)=>{
    const f=yard.frame(x,0,z,yaw);
    const off=(i%2 ? 1 : -1)*(width/2-0.73);
    const h=eaves+1.56;
    lettering.add(f,off,h-1.73,4.99,1.12,4.48,i%6,i%2 ? cyan : pink);
    for (const j of [-1,1]) f.box(iron,off,h-1.73+j*1.52,4.21,0.16,0.16,1.58);
  });
  walls.finish();
  lettering.finish();
  green.finish();
  return time=>{
    walls.clock.value = time;
  };
}
