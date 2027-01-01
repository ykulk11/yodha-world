// A continuous line above the streets. The train and its passenger use the
// same distance along the track, even when the map pauses the simulation.
import { skyline } from "./winter-coast.js";
import { ink, sides, workshop } from "./winter-workshop.js";

const { PI, sin, cos } = Math;
const { iron, ivory, gold, brass, slate, frost } = ink;
const pink = 0xff399b, aqua = 0x56efff, grape = 0x524183, pearl = 0xaecce6;
const turn = 2 * PI, stationAngle = -.104;

function path(a) {
  const radius = 47 + 2.7*cos(3*a) + 1.1*sin(5*a);
  const climb = (1-cos(a))*(3.65 + .98*sin(3*a));
  return [sin(a)*radius, 14.8+climb, cos(a)*radius];
}

const [x,y,z] = path(stationAngle);
export const skyStation = { x, z:z+3.65, yaw:PI, camDist:6.2 };

function line(T, yard) {
  const track = new T.CatmullRomCurve3(Array.from({length:80},(_,i)=>
    new T.Vector3(...path(stationAngle+turn*i/80))),true);
  track.arcLengthDivisions = 480;
  const length=track.getLength();
  function sample(s) {
    const u=(s/length%1+1)%1;
    const p=track.getPointAt(u);
    const tangent=track.getTangentAt(u);
    return { p, yaw:Math.atan2(tangent.x,tangent.z), pitch:-Math.asin(tangent.y) };
  }
  const { rod,face }=yard.frame();
  // Extrude just the visible faces of a slim monorail. A continuous mesh
  // keeps the two light strips unbroken, including across banked corners.
  const profile=[
    [-.68,-.96],[-1.63,-.48],[-1.63,-.23],[-1.44,-.23],[-1.44,0],
    [1.44,0],[1.44,-.23],[1.63,-.23],[1.63,-.48],[.68,-.96],
    [.38,-.96],[.38,-1.02],[-.38,-1.02],[-.38,-.96],[-.68,-.96]
  ];
  function section(i) {
    const {p,yaw}=sample(length*i/172);
    return profile.map(([dx,dy])=>[p.x+cos(yaw)*dx,p.y+dy,p.z-sin(yaw)*dx]);
  }
  let last=section(0);
  for(let i=1;i<=172;i++){
    const next=section(i);
    for(let j=1;j<profile.length;j++){
      const edge=j===2||j===8, glow=edge||j===12;
      face(glow ? edge?aqua:pink : j===5?slate:iron,
        [last[j-1],last[j],next[j],next[j-1]],glow?2.13:0);
    }
    if (i%2===0) {
      const {p,yaw,pitch}=sample(length*i/172);
      const {box}=yard.frame(p.x,p.y,p.z,yaw);
      box(iron,0,.047,0,2.76,.1,.21,0,0,pitch);
      for(const side of sides) box(pink,side*1.24,.103,0,.19,.028,.66,0,2.02,pitch);
    }
    last=next;
  }
  // The buildings carry the tracks on cantilevers below the passenger deck.
  for(const {x,z} of skyline.filter(b=>Math.hypot(b.x,b.z)<80)){
    const a=Math.atan2(x,z), [u,h,v]=path(a);
    rod(slate,[x,h-1.35,z],[u,h-1.35,v],1.1,0,1.45);
    rod(iron,[x,h-8,z],[u,h-1.53,v],.77);
    rod(pink,[x,h-2.02,z],[u,h-2.02,v],.15,2.14);
  }
  return {sample,length};
}

function platform(T,group,yard,area) {
  const lift=yard.frame(x,0,z);
  const {box,post,rod,gem}=lift;
  area.addCollider({type:"box",x,z,w:3.35,d:2.89,rot:0,tall:true});
  box(iron,0,(y-1)/2,0,3.3,y-1,2.77);
  box(grape,0,1.83,1.396,2.75,3.65,.087);
  box(iron,0,1.64,1.46,2.2,3.15,.1);
  box(iron,0,3.65,1.44,3.7,.95,.37);
  box(slate,0,4.26,1.03,4.2,.29,2.47);
  box(pink,0,4.15,2.26,4.15,.09,.13,0,2.6);
  box(iron,0,y-1.32,0,5.8,.73,3.46);
  for(const s of sides){
    box(slate,s*.48,1.48,1.55,.93,2.94,.07);
    box(iron,s*.48,2.01,1.59,.68,1.49,.08);
    box(aqua,s*1.24,1.47,1.52,.09,2.94,.09,0,2.13);
    for(let j=0;j<3;j++)
      box(frost,s*.49,1.82+j*.21,1.65,.51,.045,.04,.23*s,1.79);
    for(const t of sides){
      box(pearl,1.67*s,7,t*1.36,.24,y-1,.26);
      box(pink,1.68*s,7,t*1.52,.093,y-1,.13,0,2.36);
    }
    rod(pearl,[s*1.67,y-5,0],[s*2.72,y-1.44,0],.26);
    box(grape,1.71*s,6.8,0,.13,6,1.94);
    for(let j=0;j<10;j++) box(aqua,1.81*s,4.68+j*.51,0,.12,.18,1.55,0,1.91);
  }
  for(let j=0;j<4;j++) for(const s of sides)
    box(j===3?pink:aqua,s*.39,6.38+j*1.14,1.48,.96,.19,.14,-s*.51,2.1);
  // A luminous ticket reader at hand height.
  post(iron,1.58,.58,1.54,.22,1.16,.18);
  gem(gold,1.58,1.43,1.54,.15,.25,.15,2.8);
  const canvas=document.createElement("canvas");
  canvas.width=768;canvas.height=160;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#09162f";ctx.fillRect(0,0,768,160);
  ctx.fillStyle="#79fcff";ctx.font="bold 88px sans-serif";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText("S K Y   R A I L",384,87,717);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const header=new T.Mesh(new T.PlaneGeometry(3.62,.76),new T.MeshBasicMaterial({map}));
  header.position.set(x,3.61,z+1.64);
  header.name="Platform sign";
  group.add(header);
}

function train(T,group) {
  const cabin=new T.Group();
  const coach=workshop(T,cabin), {box,rod,face}=coach.frame();
  box(iron,0,.32,0,2.69,.44,5.62);
  box(pearl,0,.64,0,3.04,.45,5.74);
  box(iron,0,.87,0,2.77,.06,5.37);
  // A low, open observation carriage with a brass windscreen rail.
  for(const side of sides){
    box(aqua,side*1.53,.68,0,.049,.17,5.72,0,2.32);
    box(pearl,side*1.41,1.13,0,.19,.62,5.6);
    box(grape,side*1.47,1.33,0,.133,.39,5.54);
    box(pink,side*1.47,1.54,0,.14,.067,5.54,0,2.49);
    rod(brass,[side*1.4,1.86,-2.77],[side*1.4,1.86,2.77],.068);
    for(let i=0;i<=4;i++)
      box(iron,side*1.41,1.57,(i-2)*1.37,.102,.63,.11);
    for(const end of sides) {
      face(pearl,[[0,.81,3.43*end],[1.52*side,.81,2.84*end],
        [1.52*side,1.46,2.77*end],[0,1.49,2.95*end]]);
      rod(end>0?ivory:pink,[0,.89,3.41*end],[1.51*side,.89,2.85*end],.12,2.47);
      rod(brass,[0,1.87,3.01*end],[1.4*side,1.86,2.77*end],.064);
    }
  }
  for (let i=0;i<=1;i++) {
    box(slate,0,1.12,i*1.51,1.94,.4,.57);
    box(0xa03851,0,1.36,i*1.51,2.1,.157,.66);
    box(iron,0,1.5,i*1.51-.31,2.14,.68,.115);
    box(grape,0,1.54,i*1.51-.22,2.06,.51,.1);
    box(gold,0,1.84,i*1.51-.29,2.1,.047,.14,0,1.28);
  }
  for (const side of sides) {
    // Floor runners, rear light units and the carriage's induction coils.
    box(aqua,side*.94,.906,-1.68,.04,.018,1.91,0,1.56);
    box(iron,side*1.21,.63,-2.91,.53,.31,.18);
    box(pink,side*1.21,.63,-3.02,.42,.161,.07,0,2.43);
    for(let j=0;j<5;j++)
      box(slate,side*(.13+j*.141),.648,-2.94,.086,.36,.14,0,0,-.28);
  }
  coach.finish();
  const cars=[cabin,cabin.clone(),cabin.clone()];
  for(const [i,car] of cars.entries()){
    car.name="Aurora Line "+(i+1);
    group.add(car);
  }
  // A pair of little station couriers sit in the forward carriages.
  for (let i=1;i<3;i++) {
    const robot=workshop(T,cars[i]);
    const {box,post,rod,gem}=robot.frame(i===1?.47:-.4,1.46,i===1?1.51:0,i===2?.42:-.37);
    const shell=i===1?0xff763d:0x3385dd;
    post(shell,0,.24,0,.19,.51,.236,12);
    post(iron,0,.52,0,.14,.14,.14);
    post(ivory,0,.79,0,.32,.42,.34,12);
    post(pearl,0,1.065,0,.34,.16,.19,12);
    post(iron,0,.83,0,.36,.22,.36,12);
    for(const s of sides) {
      box(aqua,s*.111,.83,.35,.079,.098,.043,0,2.6);
      rod(iron,[s*.237,.39,0],[s*.3,.125,.17],.095);
      rod(pearl,[s*.12,.07,.06],[s*.12,.07,.42],.114);
      rod(iron,[s*.12,.08,.38],[s*.12,-.23,.38],.098);
      box(shell,s*.12,-.24,.44,.149,.112,.228);
      post(shell,s*.338,.85,0,.082,.26,.082);
    }
    rod(iron,[0,1.12,0],[0,1.38,0],.03);
    gem(i===1?pink:aqua,0,1.4,0,.056,.08,.056,2.26);
    robot.finish();
  }
  return cars;
}

export function skyRail({T,group,yard,area,reduced,board}) {
  const track=line(T,yard);
  platform(T,group,yard,area);
  const cars=train(T,group);
  let position=20, elapsed=0, riding=false;
  // Put the visitor in the rearmost car, where the rest of the train
  // leads the eye round bends. The rail climbs towards the northern towers.
  function place(){
    for(let i=0;i<cars.length;i++) {
      const {p,yaw,pitch}=track.sample(position+i*6.94);
      cars[i].position.copy(p);
      cars[i].rotation.set(pitch,yaw,0,"YXZ");
    }
  }
  place();
  const duration=20, ramp=2.4, speed=track.length/(duration-ramp);
  const ride={
    id:"sky-rail",off:"Leave the sky rail",dist:7.5,side:.52,pitch:.31,head:1.32,
    maxDist:8,minPitch:.058,
    get yaw(){return cars[0].rotation.y},
    begin(){
      riding=true;
      elapsed=position=0;
      place();
    },
    seat(out) {
      const car=cars[0];
      out.set(0,1.43,0).applyQuaternion(car.quaternion).add(car.position);
    },
    update(dt) {
      elapsed=Math.min(duration,elapsed+dt);
      const tail=duration-elapsed;
      position=elapsed<ramp ? speed*elapsed**2/(2*ramp)
        : tail<ramp ? track.length-speed*tail**2/(2*ramp) : speed*(elapsed-ramp/2);
      place();
      return elapsed===duration;
    },
    end(){
      riding=false;
      return {...skyStation};
    }
  };
  const point={
    id:"winter/rail",label:"Ride the sky rail",accentCss:"#7ef5ff",
    position:new T.Vector3(x,0,z+1.75),radius:3.84,
    onUse:()=>board(ride),
  };
  return {
    point,
    tick(dt){
      if(riding||reduced||!dt)return;
      position=(position+dt*11.7)%track.length;
      place();
    }
  };
}
