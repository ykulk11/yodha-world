// The existing ride controller supplies keyboard and joystick input to
// both sports. Their integrators run in game time, so opening the map or
// postcard camera also pauses momentum, jumps and the luminous trails.
import { buildSlope, buildRink } from './frost-circuit.js';
import { iceTrails } from './ice-trails.js';

const { sin, cos, hypot, PI, exp, min, max, abs } = Math;
const unit = x=>min(1,max(-1,x));
const smooth = (a,b,rate,dt)=>a+(b-a)*(1-exp(-rate*dt));
const shortest = angle=>Math.atan2(sin(angle),cos(angle));

function controls() {
  return {
    x:0,y:0,fast:false,
    steer(keys,stick){
      this.x=unit(Number(keys.has('d')||keys.has('arrowright'))-
        Number(keys.has('a')||keys.has('arrowleft'))+(stick.active?stick.x:0));
      this.y=unit(Number(keys.has('w')||keys.has('arrowup'))-
        Number(keys.has('s')||keys.has('arrowdown'))-(stick.active?stick.y:0));
      this.fast=keys.has('shift')||(stick.active&&-stick.y>.89);
    }
  };
}

function dashboard(){
  const bar=document.createElement("div");
  bar.id="sport-strip";
  bar.hidden=true;
  bar.innerHTML='<span><b></b> km/h</span><span class="sport-readout"></span><button type="button" id="sport-action"></button>';
  const speed=bar.querySelector("b"), info=bar.children[1], action=bar.lastElementChild;
  const hints=document.createElement("div");
  hints.id="sport-keys";
  document.body.append(bar,hints);
  let command,control,active=false;
  const visible=()=>!bar.hidden&&!document.querySelector("dialog[open]");
  action.onclick=()=>{
    if(visible())command?.();
    document.getElementById("c").focus({preventScroll:true});
  };
  window.addEventListener("keydown",e=>{
    if(e.defaultPrevented||e.repeat||e.ctrlKey||e.altKey||e.metaKey||!visible())return;
    if(e.key.toLowerCase()===control){
      e.preventDefault();
      command?.();
    }
  });
  return {
    begin(label,key,fn,help) {
      command=fn;control=key;
      action.textContent=label;
      action.setAttribute("aria-keyshortcuts",key===" "?"Space":"R");
      hints.textContent=help(matchMedia("(pointer:coarse)").matches);
      bar.hidden=false;
    },
    write(v,text) {
      active=true;
      const kph=String(Math.round(v*3.6));
      if(speed.textContent!==kph)speed.textContent=kph;
      if(text!==info.textContent)info.textContent=text;
    },
    sync(){
      if (bar.hidden===active) bar.hidden=!active;
      active=false;
    },
    hide(){
      command=control=null;bar.hidden=true;active=false;
    }
  };
}

function skating(lake,rink,bar,powder,reduced){
  const keys=controls(), player={x:0,z:0};
  const {x,z,a:angle,y}=lake;
  const radius=lake.R-2.19;
  let vx,vz,yaw,steering,spin,spinSign,dance,lit,air;
  const spinDuration=.79;
  const pose={skating:true};
  function step(dt){
    const v=hypot(vx,vz);
    const brake=max(0,-keys.y), push=max(0,keys.y);
    const friction = brake*12.5;
    steering = smooth(steering,keys.x,10,dt);
    yaw -= steering*dt*(2.68-1.17*min(1,v/12))*(air>0?.46:1);
    spin=min(spinDuration,spin+dt);
    const t=spin/spinDuration;
    // A clean single rotation, with only the character turning in the air.
    // Keeping the camera heading fixed makes the landing easy to steer.
    air=t<1 ? .82*4*t*(1-t) : 0;
    pose.spin=t<1&&!reduced ? spinSign*PI*2*t*t*(3-2*t) : 0;
    dance+=dt*min(1,v*.63)*(4.5+min(v,14)*.3);
    const fx=sin(yaw), fz=cos(yaw);
    const fwd=vx*fx+vz*fz;
    const sideways=-vx*fz+vz*fx;
    const edge=air>.05?.06:4.65+2.1*abs(steering);
    const lateral=sideways*exp(-dt*edge);
    // Alternating pushes, the small loss along the blade and the larger
    // cross-blade grip produce separate acceleration and coasting phases.
    const drive=air>.05 ? 0 : push*(keys.fast ? 10.6 : 8.55)*
      (.85+.15*cos(2*dance))*(1-min(1,v/(keys.fast?18.5:13.9))**2);
    const drag=.21+.009*v*v;
    const forward=Math.sign(fwd)*max(0,abs(fwd)-(drag+friction)*dt)+drive*dt;
    vx=fx*forward-fz*lateral;
    vz=fz*forward+fx*lateral;
    player.x+=vx*dt;player.z+=vz*dt;
    const rx=player.x-x,rz=player.z-z,r=hypot(rx,rz);
    if(r>radius){
      // Redirect a collision along the boards, with a soft rebound for
      // direct hits. The skater can still steer away or turn on the spot.
      const nx=rx/r,nz=rz/r,dot=max(0,vx*nx+vz*nz);
      vx-=1.36*nx*dot;vz-=1.36*nz*dot;
      player.x=x+radius*nx;player.z=z+radius*nz;
      if(dot>0){
        const side=abs(steering)>.08?Math.sign(steering):Math.sign(fx*nz-fz*nx)||1;
        const tangent=Math.atan2(nx,nz)-side*PI*.59;
        yaw+=shortest(tangent-yaw)*min(1,dt*7.45);
      }
    }
    for(const m of rink.marks) {
      if(!m.lit && hypot(m.x-player.x,m.z-player.z)<1.98){
        m.lit=true;lit++;
        powder.burst(player.x,y,player.z,0x7ffefa);
      }
    }
    pose.stroke=dance;pose.lean=steering*min(1,v/7);
    pose.speed=hypot(vx,vz);pose.push=push;pose.brake=brake;
    pose.height=air;
  }
  return {
    id:"skate",label:"Put on ice skates",off:"Take off skates",
    dist:5.74,maxDist:10,pitch:.226,minPitch:.096,head:1.15,
    at:lake,reach:lake.R+8.4,
    help:touch=>touch?"Push up to glide · Pull back to brake":
      "W push · A / D carve · S brake · Shift sprint · Space spin",
    begin(_,from){
      let dx=from.x-x,dz=from.z-z,r=hypot(dx,dz);
      if(r>radius-1) {dx*=(radius-1)/r;dz*=(radius-1)/r;}
      player.x=x+dx;player.z=z+dz;
      yaw=r>1?Math.atan2(-dx,-dz):angle;
      steering=dance=air=0;spin=spinDuration;spinSign=1;
      vx=sin(yaw)*1.61;vz=cos(yaw)*1.61;
      keys.x=keys.y=0;
      lit=rink.marks.filter(m=>m.lit).length;
      rink.follow(player);
      powder.start(true);
      bar.begin("Spin"," ",()=>{
        if(spin<spinDuration)return;
        spin=0;spinSign=steering>0?-1:1;
        powder.burst(player.x,y,player.z,0x57cffd);
      },this.help);
      step(0);
    },
    steer:keys.steer.bind(keys),
    get yaw(){return yaw;},
    get speed(){return pose.speed;},
    get lit(){return lit;},
    pose:()=>pose,
    seat(out){return out.set(player.x,y+.45+air,player.z);},
    update(dt){
      const steps=max(1,Math.ceil(90*dt));
      for(let i=0;i<steps;i++)step(dt/steps);
      powder.update(dt,player.x,y+.035,player.z,yaw,.146+.1*abs(sin(dance)),
        pose.speed,pose.brake+abs(steering)*.5,air);
      bar.write(pose.speed,lit===6?"Aurora lit":lit+" / 6 lights");
    },
    end(){
      powder.stop();rink.follow(null);bar.hide();
      return {x:player.x,z:player.z,yaw,camPitch:.21,camDist:6.7};
    }
  };
}

function sledRun(course,vehicle,bar,powder,reduced){
  const keys=controls(), pose={sit:1,sled:true};
  const {sample,base,length,height,span}=course;
  let distance,lateral,slide,speed,yaw,lean,air,launch,grind,altitude;
  let resetCamera,armed,flightSpeed;
  function place(dt){
    const p=sample(distance,lateral);
    const trackYaw=p.yaw;
    const pitch=Math.atan2(height(distance-.63)-height(distance+.63),1.26);
    const heading=trackYaw-Math.atan2(slide,max(5,speed))*.66;
    if(dt===0)yaw=heading;
    else yaw+=shortest(heading-yaw)*(1-exp(-dt*8.5));
    vehicle.position.set(p.x,p.y+.051+air,p.z);
    const roll=unit(lean*.61+lateral*.063)*.295;
    vehicle.rotation.set(pitch-.073*air,yaw,roll,"YXZ");
    pose.lean=lean;pose.slope=pitch;pose.speed=speed;
    pose.brake=max(0,-keys.y);
  }
  function restart(){
    distance=.01;speed=2.43;
    lateral=slide=air=launch=lean=grind=0;
    keys.x=keys.y=0;
    armed=true;
    resetCamera=true;
    altitude=0;
    place(0);
    powder.start(false);
  }
  function step(dt){
    const brake=max(0,-keys.y), push=max(0,keys.y);
    const slope=(height(distance-.36)-height(distance+.36))/.72;
    const tilt=Math.atan(slope);
    // Acceleration is gravity projected on the tangent, plus a push or
    // tuck. Slipping sideways loses speed and leaning into a wall scrubs it.
    const resistance=.103+.0048*speed*speed*(1-.41*push)+abs(slide)*.085;
    const tuck=push*(keys.fast?4.2:3.17);
    const accel=9.81*sin(tilt)+tuck-resistance-13.8*brake;
    if(!air)speed=min(28,max(0,speed+accel*dt));
    if(brake<.02)speed=max(speed,1.1);
    const last=distance;
    distance=min(length,distance+dt*(air>0 ? flightSpeed : speed*cos(tilt)));
    lean=smooth(lean,keys.x,9.7,dt);
    const contact=air>0?.18:1;
    const centering=lateral*(.47+1.73*(lateral/span)**4);
    const traction=(21.8*lean-centering)*min(1,speed/4.6);
    slide+=(traction-slide*(3.43+brake*6))*dt*contact;
    lateral+=slide*dt;
    const edge=span-.96;
    grind=max(0,grind-3.4*dt);
    if(abs(lateral)>edge){
      speed*=1-min(.19,abs(slide)*.044);
      slide*=-.4;lateral=Math.sign(lateral)*edge;
      grind=1;
    }
    // Treat the lip as a crossing event. On steep ramps the takeoff
    // velocity can point down in world space even as the track falls away
    // faster. Compare height against the terrain at the new position.
    let airborneTime=dt;
    if(!air)for(const [point,side] of course.ramps) {
      const mark=length*point+.08;
      if(last<mark && distance>=mark && speed>7.2 && abs(lateral-side)<1.53){
        flightSpeed=speed*cos(tilt);
        airborneTime=(distance-mark)/flightSpeed;
        altitude=sample(mark,lateral-slide*airborneTime).y+.012;
        launch=min(4.15,speed*.32)-speed*sin(tilt);
        air=.012;
        break;
      }
    }
    if(air>0){
      altitude+=launch*airborneTime-4.905*airborneTime*airborneTime;
      launch-=9.81*airborneTime;
      const ground=sample(distance,lateral);
      air=altitude-ground.y;
      if(air<=0) {
        air=launch=0;
        grind=.93;
        powder.burst(ground.x,ground.y,ground.z,0xf1fdff);
      }
    }
    // Ease to a stop after the final portal.
    if(distance>length-11)speed=min(speed,Math.sqrt(2*15.6*max(.18,length-distance)));
  }
  return {
    id:"sled",label:"Sled from the summit",off:"Return to the lift",
    dist:5.46,maxDist:8.75,pitch:.369,minPitch:.159,head:1.04,
    at:base,reach:5.55,
    help:touch=>touch?"Steer sideways · Push to tuck · Pull to brake":
      "A / D steer · W tuck · S brake · Orange ramps jump · R restart",
    begin(){
      vehicle.visible=true;
      restart();
      bar.begin("Restart","r",restart,this.help);
    },
    get speed(){return speed;},
    get yaw(){return yaw;},
    get distance(){return distance;},
    get lateral(){return lateral;},
    get airborne(){return air;},
    steer:keys.steer.bind(keys),
    pose:()=>pose,
    seat(out){return out.set(0,.432,-.17).applyEuler(vehicle.rotation).add(vehicle.position);},
    camera(eye,target){
      // Corrections are in world space and follow the actual banked surface.
      // Keep the rider in view even when looking back at the rising ridge.
      if(resetCamera){
        const p=sample(distance-5.1,lateral);
        eye.set(p.x,max(p.y+2.62,target.y+1.89),p.z);
        resetCamera=false;
      }
      const look=sample(distance+min(5.6,speed*.33),lateral);
      if(!reduced){
        target.x+=(look.x-vehicle.position.x)*.25;
        target.z+=(look.z-vehicle.position.z)*.25;
      }
      const dx=eye.x-target.x,dz=eye.z-target.z;
      const minY=course.floor(eye.x,eye.z)+.89;
      eye.y=max(minY,eye.y);
      for(let i=1;i<=5;i++){
        const t=i/6;
        const floor=course.floor(target.x+t*dx,target.z+t*dz);
        if(floor+.21>target.y+t*(eye.y-target.y)){
          eye.y=target.y+(floor+.21-target.y)/t;
        }
      }
    },
    update(dt){
      const steps=max(1,Math.ceil(90*dt));
      for(let i=0;i<steps;i++)step(dt/steps);
      place(dt);
      const p=vehicle.position;
      powder.update(dt,p.x,p.y+.049,p.z,yaw,.43,speed,grind+.74*pose.brake+abs(slide)*.1,air);
      bar.write(speed,Math.ceil(length-distance)+" m left");
      return armed&&distance>=length-.23;
    },
    end(){
      vehicle.visible=false;armed=false;
      powder.stop();bar.hide();
      return {...base,yaw:course.peak.a,camPitch:.108,camDist:8.5};
    }
  };
}

export function snowSports(T,parent,heights,lake,colliders,reduced,quality) {
  const bar=dashboard(),powder=iceTrails(T,parent,reduced);
  const slope=buildSlope(T,parent,heights,colliders,reduced);
  const rink=buildRink(T,parent,lake,colliders,reduced,quality);
  const course=heights.course;
  const sled=sledRun(course,slope.vehicle,bar,powder,reduced);
  const skate=skating(lake,rink,bar,powder,reduced);
  return {
    rides:{sled,skate},
    animate(t,dt,camera) {
      bar.sync();
      const eye=camera?.position;
      if(!eye||hypot(eye.x-course.peak.x,eye.z-course.peak.z)<330)slope.animate(t);
      if(!eye||hypot(eye.x-lake.x,eye.z-lake.z)<160)rink.animate(t,dt);
    }
  };
}
