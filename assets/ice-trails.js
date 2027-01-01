// Two fading runner ribbons and a small reusable pool of ice crystals.
// All four edges share a single buffer, independent of the frame rate.
export function iceTrails(T,parent,calm) {
  const count=76, edgeCount=4, budget=72;
  const streams=new T.Group();
  streams.name="Runner trails";
  parent.add(streams);
  const geo=new T.BufferGeometry(), indices=[];
  const pos=new T.BufferAttribute(new Float32Array(count*edgeCount*3),3);
  const color=new T.BufferAttribute(new Float32Array(count*edgeCount*4),4);
  geo.setAttribute("position",pos);
  geo.setAttribute("color",color);
  for(let n=1;n<count;n++)for(let j=0;j<2;j++){
    const k=n*edgeCount+2*j;
    indices.push(k-4,k-3,k,k,k-3,k+1);
  }
  geo.setIndex(indices);
  const trail=new T.Mesh(geo,new T.MeshBasicMaterial({
    side:T.DoubleSide, vertexColors:true, transparent:true,
    blending:T.AdditiveBlending, toneMapped:false, depthWrite:false
  }));
  geo.boundingSphere=new T.Sphere(new T.Vector3(),350);
  streams.add(trail);
  const bits=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial({toneMapped:false}),budget);
  bits.boundingSphere=geo.boundingSphere;
  bits.name="Ice crystals";
  streams.add(bits);
  const node=new T.Object3D(),shade=new T.Color();
  const flakes=Array.from({length:budget},()=>({life:0}));
  const strips=Array.from({length:count},()=>({age:5}));
  let write=0,flake=0,skating=false,clock=0;
  let sequence=189;
  const random=()=>((sequence=(Math.imul(1664525,sequence)+1013904223)|0)>>>0)/4294967296;
  function spray(x,y,z,tint,sideX,sideZ,power){
    const item=flakes[flake++%budget];
    item.life=.29+random()*.34;
    item.x=x;item.y=y;item.z=z;
    item.vx=sideX*power+(random()-.5)*3.9;
    item.vz=sideZ*power+(random()-.5)*3.9;
    item.vy=1.58+power*random();
    item.tint=tint;
  }
  function start(ice){
    skating=ice;write=0;
    streams.visible=!calm;
    for(const r of strips)r.age=5;
    for(const b of flakes)b.life=0;
    geo.setDrawRange(0,0);
    bits.count=0;
  }
  function burst(x,y,z,tint){
    if(calm)return;
    for(let i=0;i<22;i++)spray(x,y,z,tint,Math.sin(i*2.4),Math.cos(i*2.4),2.2);
  }
  function update(dt,x,y,z,yaw,width,speed,scrub,air){
    if(calm)return;
    clock+=dt;
    const dx=Math.cos(yaw), dz=-Math.sin(yaw);
    for(const q of strips)q.age+=dt;
    if(clock>=.015&&speed>.36){
      const mark=strips[write++%count];
      Object.assign(mark,{x,y,z,dx,dz,width,age:0,alpha:air>.08?0:Math.min(1,speed*.19)});
      clock=0;
      if(air<.1 && speed>2 && random()<.16+scrub){
        for(const sign of [-1,1])spray(x+dx*sign*width,y,z+dz*sign*width,0xbbfcff,dx*sign,dz*sign,.46+scrub);
      }
    }
    let rows=0;
    for(let i=Math.min(count,write);i>0;i--){
      const q=strips[(write-i)%count];
      const energy=Math.max(0,1-q.age/(skating?1.35:.87))**2*q.alpha;
      if(energy>0||rows>0){
        for(let j=0;j<edgeCount;j++){
          const edge=j<2?-1:1;
          const bias=q.width*edge+(j%2?1:-1)*(skating?.028:.054);
          const k=rows*edgeCount+j;
          pos.setXYZ(k,q.x+bias*q.dx,q.y,q.z+bias*q.dz);
          if(j<2)color.setXYZW(k,.08,1.1,2,energy);
          else color.setXYZW(k,1.92,.088,.98,energy);
        }
        rows++;
      }
    }
    geo.setDrawRange(0,Math.max(0,rows-1)*12);
    pos.needsUpdate=color.needsUpdate=true;
    let n=0;
    for(const b of flakes){
      if((b.life-=dt)<=0)continue;
      b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;
      b.vy-=9.81*dt;
      node.position.set(b.x,b.y,b.z);
      node.rotation.set(b.life*5,b.x,b.z);
      node.scale.set(.038,.093,.031).multiplyScalar(Math.min(1,b.life*7));
      node.updateMatrix();
      bits.setMatrixAt(n,node.matrix);
      bits.setColorAt(n++,shade.setHex(b.tint).multiplyScalar(1.57));
    }
    bits.count=n;
    if(n){bits.instanceMatrix.needsUpdate=true;bits.instanceColor.needsUpdate=true;}
  }
  streams.visible=false;
  return {start,burst,update,stop(){streams.visible=false;}};
}
