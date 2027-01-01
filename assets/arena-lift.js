import { workshop } from "./winter-workshop.js";
import { shaftAt, floorNumber, skyDeck } from "./arena-scale.js";

// The observation car stays in world space so the sky, city and ocean all
// use the same camera for the ascent as they do after disembarking.
function liftCar(T, parent) {
  const pod = new T.Group();
  pod.name = "East observation lift";
  pod.visible = false;
  parent.add(pod);
  const frame = workshop(T,pod);
  const f=frame.frame();
  const iron=0x112137, copper=0xcc8445, ivory=0xf6e1b4, ink=0x263456;
  const gold=0xffc55d, ice=0x6beaff, claret=0x821f34;
  for(const [h,r1,r2,thickness,tint,power] of [
    [-.64,1.27,2.14,.62,iron],[-.42,2.05,2.16,.1,ice,2],
    [-.27,2.15,2.17,.17,copper],[-.1,2.11,2.07,.23,iron],
    [.008,1.81,1.81,.04,ink],[2.98,2.14,2.24,.17,iron],
    [3.1,2.24,2.2,.08,gold,2],[3.25,2.19,1.87,.25,claret],
    [3.57,1.89,1.02,.42,copper],[3.83,1.02,.7,.13,iron],
  ]) f.post(tint,0,h,0,r1,thickness,r2,24,power);
  f.ring(gold,0,.038,0,1.55,.032,24,1.5,true);
  f.ring(copper,0,.9,0,1.92,.073,24,0,true);
  f.ring(ice,0,.82,0,1.92,.03,24,1.6,true);
  f.ring(ice,0,2.87,0,1.98,.052,24,1.45,true);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4, c=Math.cos(a),s=Math.sin(a);
    f.post(copper,1.91*c,1.45,1.91*s,.073,2.95,.055,6);
    f.post(ice,1.96*c,1.45,1.96*s,.017,2.46,.017,5,1.7);
    f.rod(ivory,[1.91*c,2.48,1.91*s],[1.28*c,2.93,1.28*s],.1);
    f.rod(iron,[1.92*c,-.32,1.92*s],[1.02*c,-.93,1.02*s],.135);
  }
  for(const side of [-1,1]){
    f.box(iron,-2.02,1.41,side*1.57,.46,4.54,.39);
    f.box(gold,-1.72,1.41,side*1.59,.15,4.14,.17,0,2);
    f.box(claret,-1.73,1.5,.57*side,.16,2.91,1.12);
    f.box(copper,-1.62,1.5,.97*side,.16,2.96,.09);
  }
  frame.finish();
  const glazing=new T.Mesh(
    new T.CylinderGeometry(1.9,1.9,2.78,24,1,true),
    new T.MeshBasicMaterial({color:0x66cbf7,transparent:true,opacity:.14,depthWrite:false})
  );
  glazing.position.y=1.48;
  pod.add(glazing);
  return pod;
}

const ease=t=>t*t*(3-2*t);
export function arenaLift(T, spot, camera, actor){
  const hud=document.getElementById("arena-transit");
  const to=hud.querySelector("span"), current=hud.querySelector("strong"), progress=hud.querySelector("i");
  const skipButton=hud.querySelector("button");
  let pod, trip, last;
  function start(from,dest,level) {
    pod ??= liftCar(T,spot.group);
    pod.visible=true;
    document.body.classList.add("in-lift");
    hud.hidden=false;
    const up=dest>from;
    const label={ground:"Arena",dojo:"Training hall",roof:"Sky Deck"}[level];
    to.textContent=(up?"↑  ":"↓  ")+label+" · "+floorNumber(dest)+"F";
    last=-1;
    const duration=2.22+2.74*Math.abs(dest-from)/skyDeck;
    return new Promise(done=>{
      trip={from,dest,duration,elapsed:0,done};
      update(0);
    });
  }
  function update(dt){
    if(!trip)return;
    const t=Math.min(1,(trip.elapsed+=dt)/trip.duration);
    const u=ease(t),sweep=Math.sin(t*Math.PI),spread=sweep*sweep;
    const altitude=trip.from+(trip.dest-trip.from)*u, y=4.85+altitude*(1-4.85/skyDeck);
    const dx=shaftAt(y),x=spot.x+dx,z=spot.z;
    pod.position.set(dx,y,0);
    actor.group.position.set(x+.16,y+.039,z);
    actor.group.rotation.y=Math.PI*.58;
    // Pull away from the curved track to reveal the receding city, then
    // settle beside the passenger. The tower is always on the left.
    const wide=camera.aspect < .85 ? 1.32 : 1;
    const distance=wide*(6.3+spread*57);
    const angle=.52+.33*Math.cos(Math.PI*t);
    camera.position.set(x+distance*Math.sin(angle),y+2.15+spread*33,z+distance*Math.cos(angle));
    camera.lookAt(x+spread*12,y+1.4-spread*5,z);
    const metres=Math.round(altitude);
    if(metres!==last){
      current.textContent=floorNumber(altitude)+"F  ·  "+metres+" m";
      last=metres;
    }
    progress.style.transform="scaleX("+u+")";
    if(t===1 && trip.done){
      trip.done();
      trip.done=null;
    }
  }
  function skip(){
    if(!trip)return;
    trip.elapsed=trip.duration;
    update(0);
  }
  function end(){
    if(!trip)return;
    trip.done?.();
    trip=null;
    pod.visible=false;
    document.body.classList.remove("in-lift");
    hud.hidden=true;
    if(document.activeElement===skipButton)document.getElementById("c").focus({preventScroll:true});
  }
  skipButton.addEventListener("click",skip);
  return {start,update,skip,end,get active(){return !!trip;}};
}
