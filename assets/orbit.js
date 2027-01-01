// The launch pad shares the world's renderer and the actual sailing vessel.
// The ship is only reparented once during a flight, inside the cloud layer.
import { atmosphere } from "./passage.js";
const {sin,cos,PI} = Math;
const mix = (a,b,t) => a+(b-a)*t;
const ease = (a,b,t) => {
  let u = Math.max(0, Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
};
export function createOrbit(T,stage,ship,mutedMotion) {
  const {renderer,scene:world} = stage;
  const cover = document.getElementById("coast");
  const handle = document.getElementById("vehicle");
  const art = document.getElementById("orbital-art");
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(34,1,.1,1500);
  scene.name = "Low orbit";
  scene.environment = world.environment;
  const key = (x,y,z,tint,intensity) => {
    const light = new T.DirectionalLight(tint,intensity);
    light.position.set(x,y,z);
    scene.add(light);
    return light;
  };
  scene.add(new T.HemisphereLight(0xe5edff,0x77a2ff,1.07));
  key(7,10,4,0xffebd0,2.25);
  const edge = key(6,7,-8,0xffbb78,4.7);
  key(-6,-2,-5,0x65b6ff,2.12);
  const pose=new T.Group();
  scene.add(pose);
  pose.add(ship.group);
  const air=atmosphere(T,renderer,scene,art);
  let active=true,ready=false,updated=true;
  let last=0,clock=0,rig=0,opening=false,drag,spun=false,twist=0,lift=0;
  let px=0,py=0,dx=0,dy=0;
  let width=0,height=0,cx,cy,distance;
  function fit(){
    width=Math.max(1,innerWidth);
    height=Math.max(1,innerHeight);
    const {left,top,width:w,height:h}=handle.getBoundingClientRect();
    cx=w ? left+w/2 : width*.71;
    cy=h ? top+h/2 : height*.44;
    distance=19/(2*Math.tan(17*PI/180)*(w||width*.43)/height);
    const x=parseFloat(getComputedStyle(cover).getPropertyValue("--backdrop-x"))/100||.56;
    air.resize(width,height,x);
    updated=true;
  }
  function setLens(x,y,z,fov) {
    camera.fov=fov;
    camera.setViewOffset(width,height, width*.5-x,height*.5-y,width,height);
    camera.position.z=z;
  }
  function cleanPose(){
    ship.group.visible=true;
    ship.group.position.set(0,0,0);
    ship.group.rotation.set(0,0,0);
  }
  function model(dt) {
    const calm=mutedMotion();
    if(!calm) clock+=dt;
    const lerp=calm?1:1-Math.exp(-dt*4.4);
    px+=((calm?0:dx)-px)*lerp;
    py+=((calm?0:dy)-py)*lerp;
    if(calm) rig=+opening;
    else rig=Math.max(0,Math.min(1,rig+(opening?dt:-dt)*.76));
    const unfold=ease(0,1,rig);
    cleanPose();
    ship.configure(unfold);
    ship.update(clock,dt,{rudder:0,speed:4});
    ship.propulsion(clock,.24+.04*sin(clock*3),unfold);
    const angle=.47+.024*sin(clock*.78)+py*.06;
    pose.rotation.set(.03+lift+px*.06,2.07+twist+px*.135+.048*cos(clock*.54),
      angle*(1-unfold),"ZXY");
    pose.rotateZ(.54+.067*sin(clock*.81)+py*.12-.16*unfold);
    pose.position.set(.24*px,-.24+.26*sin(clock*1.1)+py*.24-unfold*3.05,0);
    setLens(cx,cy,distance*(1.02+unfold*(width>height?.28:.83)),34);
    air.sky(clock,0);
  }
  function show(){
    const keep=renderer.shadowMap.needsUpdate;
    renderer.info.reset();
    renderer.setRenderTarget(null);
    renderer.render(scene,camera);
    renderer.shadowMap.needsUpdate=keep;
  }
  function idle(now) {
    if(!active)return;
    requestAnimationFrame(idle);
    if(!ready||document.hidden||cover.dataset.view!=="orbit"||cover.inert||
       document.querySelector("dialog[open]")||document.body.classList.contains("no-webgl")){
      last=0;
      return;
    }
    if (renderer.getRenderTarget()) return;
    if (!updated && last && (mutedMotion()||now-last<1000/36))return;
    if(updated || width!==innerWidth || height!==innerHeight)fit();
    model(last?Math.min(.08,(now-last)/1000):0);
    last=now;updated=false;
    show();
    handle.disabled=false;
    cover.classList.add("in-orbit");
  }
  art.decode().then(()=>{
    air.load();
    ready=updated=true;
  }).catch(()=>{
    air.fallback();
    ready=updated=true;
  });
  function label(){
    handle.setAttribute("aria-pressed",String(opening));
    handle.setAttribute("aria-label",opening?"Fold Peregrine into a rocket":"Unfold Peregrine into a sailing ship");
    document.getElementById("toggle-rig").textContent=opening?"Fold rocket":"Unfold ship";
  }
  cover.addEventListener("pointermove",(event)=>{
    if(!active||event.pointerType==="touch")return;
    dx=event.clientX/innerWidth*2-1;
    dy=1-event.clientY/innerHeight*2;
  });
  handle.onpointerdown = e=>{
    if(!e.isPrimary||e.button!==0)return;
    handle.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,twist,lift,id:e.pointerId};
    spun=false;
  };
  handle.onpointermove = e=>{
    if(e.pointerId!==drag?.id)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(Math.hypot(x,y)>5)spun=true;
    if(!spun)return;
    twist=drag.twist+x/Math.max(handle.offsetWidth,220)*PI*1.6;
    lift=Math.max(-1,Math.min(1,drag.lift+y*.008));
    updated=true;
  };
  handle.onlostpointercapture=()=>{drag=null;};
  handle.onclick = e=>{
    if(e.detail && spun) { spun=false;return; }
    opening=!opening;
    label();updated=true;
  };
  window.addEventListener("resize",fit);
  window.addEventListener("yodha-display",fit);
  new ResizeObserver(fit).observe(handle);
  new ResizeObserver(()=>{updated=true;}).observe(renderer.domElement);
  new MutationObserver(()=>{updated=true;}).observe(cover,{attributes:true,attributeFilter:["class","data-view","data-place"]});
  requestAnimationFrame(idle);
  const origin=new T.Quaternion(),balance=new T.Quaternion(),angle=new T.Euler();
  const start=new T.Vector3();
  let close=0,range=0;
  function begin(){
    active=false;
    fit();
    if(!ready)air.fallback();
    model(0);
    origin.copy(pose.quaternion);start.copy(pose.position);
    close=ship.unfolded;
    range=camera.position.z;
  }
  function launch(t){
    const steer=ease(.1,1.56,t), push=ease(.38,2.7,t), burn=ease(.05,.74,t);
    const yaw=PI-.66+.39*push+.08*sin(2.8*t);
    const pitch=-.4+ease(1.12,2.66,t)*.18;
    const bank=-.46*sin(push*PI)+.18*push;
    balance.setFromEuler(angle.set(pitch,yaw,bank,"YXZ"));
    pose.quaternion.copy(origin).slerp(balance,steer);
    pose.position.set(mix(start.x,0,steer),mix(start.y,-1.8,steer),-push*9);
    ship.configure(close*(1-ease(0,.91,t)));
    ship.propulsion(clock+t,.24+burn*.76,ship.unfolded);
    edge.intensity=4.7+burn*3.5;
    setLens(mix(cx,width*.5,steer),mix(cy,height*.57,steer),
      mix(range,29+Math.max(0,height/width-1)*4,steer),34+22*push+3*sin(PI*burn));
    air.sky(clock+t,t);
  }
  function detach(){
    active=false;
    if(ship.group.parent!==world)world.add(ship.group);
    cleanPose();
    ship.configure(1);
    ship.propulsion(0,0,1);
    air.reset();
  }
  function resume(){
    if (active) return;
    pose.add(ship.group);
    active=updated=true;
    last=twist=lift=dx=dy=px=py=rig=0;
    edge.intensity=4.7;
    opening=false;
    label();air.reset();
    requestAnimationFrame(idle);
  }
  return {resume,begin,launch,show,detach,drawPassage:air.overlay};
}
