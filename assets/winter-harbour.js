import { beacon, telescope, houses } from './winter-coast.js';
import { ink, sides, lantern, workshop } from './winter-workshop.js';
import { winterCity, pink, cyan } from './winter-city.js';
import { starAtlas } from './winter-atlas.js';
import { skyRail } from './sky-rail.js';
import { koiGate } from './koi.js';
import { createOrrery } from './orrery.js';

const { sin, cos, PI } = Math;
const { iron, enamel, pine, copper, cedar, oak, brick, red, gold, brass, ivory,
  snow, slate, amber, flame, frost } = ink;
const turn = 2 * PI;

function marketHouse(yard, area, { x,z,yaw,width,eaves,paint }, index) {
  const f=yard.frame(x,0,z,yaw);
  const { box,face,rod,gem }=f;
  const tint = index%2 ? pink : cyan;
  const edge = index%2 ? cyan : pink;
  const r=width/2, h=eaves+1.92;
  area.addCollider({ type:'box', x,z,rot:yaw,w:width+.34,d:7.72,tall:true });
  area.addCollider({ type:'box', x,z,rot:yaw,w:width+1.7,d:9.69,tall:true,cameraOnly:true,minY:2.31,maxY:h+2.8 });
  box(enamel,0,h/2,0,width,h,6.8);
  box(slate,0,-0.2,0,width+0.18,1.34,6.95);
  box(cedar,0,0.53,0,width+0.23,0.17,7);
  box(iron,0,3.47,0,width+0.28,0.57,7.11);
  box(tint,0,3.54,0,width+0.34,0.14,7.34,0,2.06);
  for(const s of sides) {
    const z=s*3.43;
    box(amber,0,1.93,z,width-0.68,2.41,0.11,0,1.28);
    box(index%3 ? 0x839bff : 0x7ac5ff,0,(h+3.8)/2,z,width-0.79,h-4.42,0.16,0,0.83);
    for(let i=0;i<10;i++) {
      const gap=(width-0.81)/9;
      const dx=(i-4.5)*gap;
      box(i%3===0 ? cedar : iron,dx,h/2,z+s*0.16,i%3===0 ? 0.17 : 0.089,h,0.14);
      if(i<9) {
        box(paint,dx+gap/2,2.96,z+s*0.63,gap-0.057,0.63,0.11);
        gem(i%3 ? ivory : edge,dx+gap/2,3.01,z+s*0.698,0.099,0.18,0.071,1.96);
      }
    }
    box(cedar,0,1.24,z+s*0.17,width-0.56,0.13,0.15);
    box(iron,0,h-0.85,z+s*0.18,width-0.41,0.14,0.17);
    box(iron,0,1.78,z+s*0.19,1.57,2.99,0.17);
    box(0x1b3853,0,1.68,z+s*0.29,1.27,2.87,0.06);
    box(edge,0,2.42,z+s*0.34,1.03,0.067,0.07,0,1.69);
    box(iron,0,4.04,z+s*0.42,width+0.62,0.19,1.24);
    box(brass,0,4.93,z+s*0.93,width+0.34,0.1,0.11);
    for(const q of sides) {
      box(oak,q*(r-0.09),h/2,z,0.22,h,0.22);
      box(ivory,q*(r-0.31),4.42,z+s*0.93,0.11,0.98,0.12);
      box(cedar,q*1.15,4.42,z+s*0.93,0.094,0.98,0.12);
    }
    box(iron,s*r,h/2,0,0.21,h,6.87);
    box(edge,s*(r+0.14),h-0.67,0,0.12,0.12,6.87,0,2.13);
    box(cedar,s*r,1.89,0,0.27,2.46,3.63);
    box(amber,s*(r+0.16),1.89,0,0.11,2.12,3.3,0,0.93);
    for(let i=0;i<6;i++) box(iron,s*(r+0.26),1.91,(i-2.5)*0.59,0.12,2.11,0.11);
    // Swept eaves with snow banks and illuminated soffits.
    const lip = u => [u*(r+0.74),h+Math.pow(Math.abs(u),3.5)*0.82,s*4.64];
    const ridge = u => [u*(r+0.37),h+2.42+Math.pow(Math.abs(u),3.5)*0.32,0];
    for(let i=0;i<8;i++) {
      const a=i/4-1,b=(i+1)/4-1;
      const p=lip(a),q=lip(b);
      face(iron,[p,q,ridge(b),ridge(a)]);
      rod(0x82a7bb,p,ridge(a),0.11);
      rod(tint,p,q,0.168,2.6);
      rod(snow,[p[0],p[1]+0.21,p[2]],[q[0],q[1]+0.21,q[2]],0.23);
      gem(amber,p[0],p[1]-0.2,p[2],0.073,0.123,0.079,2.21);
    }
    if(s===1) {
      for(const q of sides) {
        face(pine,[[q*r,h,3.42],[q*r,h,-3.42],[q*r,h+2.56,0]]);
        rod(brass,[q*r,h,3.42],[q*r,h+2.56,0],0.16);
        lantern(f,q*(r-0.7),2.31,4.1,0.38,q===1 ? 0xff6490 : amber);
        rod(iron,[q*(r-0.7),2.78,4.1],[q*(r-0.7),3.74,4.1],0.062);
      }
    }
  }
  box(enamel,0,h+2.46,0,width+0.98,0.32,0.53);
  box(snow,0,h+2.68,0,width+1.01,0.15,0.54);
  box(iron,width*0.24,h+2.03,-1.3,0.72,1.37,0.72);
  box(tint,width*0.24,h+2.67,-1.3,0.77,0.13,0.77,0,1.89);
}
function gallery(f, radius, level, posts, lit) {
  const { post, rod, ring, gem } = f;
  post(iron,0,level-0.21,0,radius-0.52,0.41,radius+0.1,posts);
  post(snow,0,level+0.05,0,radius+0.11,0.1,radius+0.08,posts);
  ring(brass,0,level+1.15,0,radius,0.092,posts,0,true);
  ring(iron,0,level+0.58,0,radius,0.062,posts,0,true);
  for (let i = 0; i < posts; i++) {
    const a = i/posts * turn, x = sin(a)*radius, z = cos(a)*radius;
    rod(iron,[x,level,z],[x,level+1.18,z],0.13);
    if (i % 2 === 0) {
      rod(brass,[x,level-0.18,z],[x*0.62,level-1.36,z*0.62],0.16);
      if (lit) gem(flame,x,level+1.26,z,0.1,0.19,0.1,2.1);
    }
  }
}

function lighthouse(yard, area) {
  const { x, z } = beacon;
  const f = yard.frame(x,0,z,0.49), { post, box, gem, face } = f;
  area.addCollider({ type: 'circle', x, z, r: 5.15, tall: true });
  post(slate,0,0.44,0,5.4,2.93,4.82,16);
  post(snow,0,1.98,0,4.86,0.17,4.77,16);
  // One continuous batter through the red daymarks.
  const radius = h => 4.24 - (h-2)*0.111;
  for (let i = 0; i < 5; i++) {
    const base = 2 + i*3.08, r = radius(base);
    post(i%2 ? 0x112042 : 0xb3c3dd,0,base+1.54,0,r,3.08,radius(base+3.08),16);
    post(i%2 ? pink : 0xff68b2,0,base+0.1,0,r+0.1,0.174,r+0.083,16,2.92);
    for(let k=0;k<16;k++) {
      const a=(k+0.5)*turn/16;
      if (k%4===0) {
        const r1=r-0.345;
        f.rod(iron,[sin(a)*r,base,cos(a)*r],[sin(a)*r1,base+3.08,cos(a)*r1],0.19);
      }
    }
    for (let j = 0; j < 4; j++) {
      const a = 0.49 + PI*j/2;
      if (i === 0 && j === 0) continue;
      const window = yard.frame(x + sin(a)*(r-0.18), base+1.52, z + cos(a)*(r-0.18), a);
      window.box(iron,0,0,0,0.87,1.62,0.48);
      window.box(i%2 ? pink : 0x84c4ff,0,0,0.27,0.52,1.29,0.11,0,1.95);
      window.box(iron,0,0,0.34,0.57,0.12,0.11);
      window.box(snow,0,-0.8,0.2,1.03,0.12,0.58);
    }
  }
  box(enamel,0,1.93,4.54,1.83,3.74,0.92);
  box(cedar,0,1.73,5.01,1.42,3.46,0.24);
  box(amber,0,2.69,5.14,1.11,0.99,0.07,0,2);
  for (const s of sides) lantern(f,1.17*s,2.65,4.73,0.29);
  post(slate,0,17.33,0,2.57,0.9,3.34,16);
  gallery(f,3.86,18.1,20,true);
  post(enamel,0,19.58,0,2.47,2.94,2.4,16);
  for (let i = 0; i < 12; i++) {
    const a = i*turn/12 + 0.49;
    const cabin = yard.frame(x+sin(a)*2.4,19.64,z+cos(a)*2.4,a);
    cabin.box(pink,0,0,0,0.94,1.62,0.21,0,1.89);
    cabin.box(brass,0,0.23,0.13,0.94,0.11,0.14);
  }
  gallery(f,3.62,21.27,20,false);
  post(iron,0,21.62,0,2.53,0.62,2.38,12);
  post(pink,0,22,0,2.43,0.24,2.43,12,2.87);
  // The nested Fresnel steps catch light without a separate refractive pass.
  for (let i = 0; i <= 8; i++) {
    const r = 1.47 + 0.42 * sin(i*PI/8);
    post(i % 2 ? pink : 0xffabcc,0,22.26+i*0.36,0,r,0.34,r-0.07,12,i%2 ? 1.75 : 2.66);
  }
  for (let i = 0; i < 10; i++) {
    const a = i*turn/10;
    box(iron,sin(a)*2.25,23.65,cos(a)*2.25,0.14,3.55,0.14);
  }
  post(pink,0,25.4,0,2.45,0.31,2.94,16,3.19);
  post(enamel,0,26.3,0,3.16,1.52,0.74,16);
  post(snow,0,26.55,0,2.92,1.29,0.77,16);
  post(gold,0,27.36,0,0.54,0.33,0.53,10);
  post(iron,0,28.77,0,0.13,2.91,0.082,8);
  gem(gold,0,30.37,0,0.23,0.41,0.23);
  // A split pennant picks up the scarlet of the traveller's scarf.
  face(red,[[0,30.03,0],[-2.67,29.55,0.49],[-2.61,28.26,0.4],[0,28.43,0]]);
  face(red,[[-2.67,29.55,0.49],[-5.61,29.89,-0.2],[-4.4,29.08,0],[-2.61,28.99,0.4]]);
  face(red,[[-2.61,28.99,0.4],[-4.4,29.08,0],[-5.47,28.26,-0.32],[-2.61,28.26,0.4]]);
}

function observatory(yard, area) {
  const { x, z } = telescope;
  const f = yard.frame(x,0,z,-0.88), { post, box, rod, gem, face } = f;
  area.addCollider({ type:'circle', x,z,r:6.08,tall:true });
  post(slate,0,0.26,0,6.36,2.28,5.94,16);
  post(creamStone,0,4.52,0,5.82,6.42,5.8,16);
  for (const h of [1.42,6.66,7.02]) post(cyan,0,h,0,6.12,0.2,6.12,16,1.89);
  for (let i = 0; i < 16; i++) {
    const a = i * turn/16 - 0.88, r = 5.72;
    const w = yard.frame(x+r*sin(a),3.9,z+r*cos(a),a);
    w.box(pine,0,0,0,1.71,4.32,0.46);
    w.box(i % 3 ? 0x53bcef : 0xba90ff,0,0,0.27,1.43,3.96,0.11,0,0.93);
    w.box(enamel,0,0,0.38,0.12,4.1,0.09);
    for (const y of [-0.95,0.67,1.31]) w.box(enamel,0,y,0.38,1.58,0.105,0.09);
    w.box(ivory,1.135,0.01,0.29,0.27,5.22,0.56);
    w.box(snow,0,-2.11,0.41,1.95,0.18,0.7);
  }
  box(enamel,0,1.88,6.05,2,3.71,0.38);
  box(cedar,0,1.7,6.29,1.63,3.4,0.21);
  box(flame,0,2.33,6.43,1.24,1.11,0.14,0,1.83);
  for (const s of sides) lantern(f,s*1.36,2.63,6.26,0.29);
  gallery(f,7.04,7.61,24,true);
  post(enamel,0,8.17,0,5.97,1.24,5.97,24);
  post(gold,0,8.84,0,6.05,0.23,6.05,24);
  const dome = (i,j) => {
    const a = i * turn/24, b = j * PI/16;
    return [sin(a)*5.92*cos(b),8.95+5.92*sin(b),cos(a)*5.92*cos(b)];
  };
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 8; j++) {
      const split = (i < 2 || i >= 22) && j >= 1 && j < 7;
      const a = dome(i,j), b = dome(i+1,j), c = dome(i+1,j+1), d = dome(i,j+1);
      face(split ? iron : j >= 6 ? snow : (i%2 ? copper : 0x23717a), j === 7 ? [a,b,d] : [a,b,c,d]);
      if (i%2 === 0 && !split) rod(cyan,a,d,0.13,1.73);
    }
  }
  post(gold,0,15.28,0,0.295,1.23,0.16,10);
  gem(flame,0,16.06,0,0.37,0.62,0.37,2.65);
  // A multi-stage brass telescope, its glass objective pointing out to sea.
  const axis = l => [0, 9.4+0.565*l, 0.825*l];
  const disk = (l,r,i) => {
    const a = i*turn/16, [,y,z] = axis(l);
    return [r*cos(a), y+r*0.825*sin(a), z-r*0.565*sin(a)];
  };
  function segment(tint, a, b, r, top, power = 0) {
    for (let i = 0; i < 16; i++)
      face(tint, [disk(a,r,i),disk(a,r,i+1),disk(b,top,i+1),disk(b,top,i)], power);
  }
  segment(brass,4.12,6.18,0.96,1.13);
  segment(enamel,6.18,10.41,1.1,1.39);
  for (const l of [6.18,7.04,9.62,10.2]) segment(cyan,l,l+0.23,1.46,1.51,1.68);
  segment(gold,10.42,10.67,1.5,1.13);
  face(frost,Array.from({ length:16 },(_,i)=>disk(10.6,1.16,i)),1.72);
}

const creamStone = 0x233657;

// Two soft-sided beams share a draw. The quad always faces the camera and
// fades at both the cone's edge and its far end, even from high on the map.
function lighthouseBeams(T, group) {
  const geometry = new T.BufferGeometry();
  const verts = [], indices = [];
  for (const s of sides) {
    const start = verts.length/3;
    for (const l of [0,1]) for (const edge of sides) verts.push(l,edge,s);
    indices.push(start,start+1,start+2,start+2,start+1,start+3);
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(verts,3));
  geometry.setIndex(indices);
  const angle = { value:0.85 };
  const material = new T.ShaderMaterial({
    transparent:true, side:T.DoubleSide, depthWrite:false, blending:T.AdditiveBlending,
    uniforms:{ angle },
    vertexShader:`
      uniform float angle;
      varying vec2 p;
      varying float k;
      void main(){
        p = position.xy;
        vec3 axis = vec3(sin(angle),-0.045,cos(angle))*position.z;
        vec3 direction = normalize((modelViewMatrix*vec4(axis,0.)).xyz);
        vec3 across = normalize(vec3(direction.y+0.0001,-direction.x,0.0));
        vec4 mv = modelViewMatrix*vec4(axis*(2.1 + p.x*87.),1.);
        mv.xyz += across*p.y*(1.43+7.9*p.x);
        k = 0.75+0.25*direction.z;
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec2 p;
      varying float k;
      void main(){
        float width = 1.-smoothstep(0.08,1.,abs(p.y));
        float end = pow(1.-p.x,2.);
        float bloom = exp(-p.x*16.);
        gl_FragColor = vec4(vec3(1.,0.21,0.48),width*k*(0.35*end+0.56*bloom));
      }`,
  });
  material.forceSinglePass = true;
  const beam = new T.Mesh(geometry, material);
  beam.position.set(beacon.x,23.7,beacon.z);
  beam.name = 'Light station';
  beam.frustumCulled = false;
  group.add(beam);
  return t => { angle.value = 0.88+t*0.29; };
}

function quay(yard, area) {
  for (const side of sides) {
    const yaw = side * 0.1974;
    // Iron lantern standards and a pair of suspended chains, following
    // the taper of the existing masonry without entering the boat lane.
    const f = yard.frame(side*32.64,0,104,yaw);
    const { box, rod, post, gem, point } = f;
    const bz = [1,17,31,48,64,80,96];
    for (let i = 0; i < bz.length; i++) {
      const z = bz[i], [x,,c] = point(0,0,z);
      area.addCollider({ type:'circle', x, z:c, r:0.27 });
      post(iron,0,0.39,z,0.37,0.85,0.29);
      post(pine,0,3.02,z,0.135,5.53,0.086);
      post(brass,0,5.58,z,0.22,0.14,0.21);
      gem(gold,0,5.99,z,0.16,0.31,0.16);
      box(iron,-0.67*side,5.27,z,1.82,0.135,0.13);
      rod(brass,[0,4.21,z],[-1.09*side,5.24,z],0.11);
      lantern(f,-1.4*side,4.37,z,0.41,i%2 ? pink : cyan);
      if (!i) continue;
      const knot = t => [0,5.52-1.57*sin(PI*t),bz[i-1]+t*(z-bz[i-1])];
      for (let j = 0; j < 12; j++) {
        rod(iron,knot(j/12),knot((j+1)/12),0.049);
        if (j) gem(j%3 ? 0xff91ab : cyan,...knot(j/12),0.107,0.16,0.107,2.66);
      }
    }
  }
}

export function winterHarbour({ T, scene, state, area, reduced, board, visit,
  slots, notify, currentRoom }) {
  const group = new T.Group();
  group.name = 'Winter Harbour';
  group.visible = false;
  scene.add(group);
  const yard = workshop(T,group);
  houses.forEach((house,i)=>marketHouse(yard,area,house,i));
  lighthouse(yard,area);
  observatory(yard,area);
  quay(yard,area);
  const city = winterCity(T,group,yard,area);
  const koi = koiGate(T,group,yard,area);
  const rail = skyRail({T,group,yard,area,reduced,board});
  const atlas = starAtlas({T,group,yard,area,slots,visit,board,notify,currentRoom,reduced,state});
  const orbit = createOrrery(T,group,yard,slots);
  area.addCollider({type:'circle',x:0,z:0,r:13.48,tall:true,cameraOnly:true,maxY:14.5});
  yard.finish();
  const sweep = lighthouseBeams(T,group);
  return {
    points: [...atlas.points,rail.point],
    tick(time,dt,on) {
      group.visible = on;
      atlas.tick(time,on);
      if (on) {
        orbit(reduced ? 0 : time,atlas.mask);
        rail.tick(dt);
        koi(reduced ? 0 : time);
        sweep(reduced ? 0 : time);
        city(reduced ? 0 : time);
      }
    }
  };
}
