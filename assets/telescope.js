// The telescope uses the normal scene camera and the live sea. Its three
// bearings are expressed in the same world space as the islands and sky.
import {skyDeck} from "./arena-scale.js";

const {cos,sin,PI,hypot,atan2}=Math;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const deg=180/PI;
export function observationScope({camera,site,state,walker,reduced}) {
  const dialog=document.getElementById("scope-view");
  const start=document.getElementById("look-through");
  const scale=dialog.querySelector("input"), value=dialog.querySelector("output");
  const az=dialog.querySelector("small");
  const glass=dialog.querySelector(".eyepiece");
  const presets=Array.from(dialog.querySelectorAll("[data-aim]"));
  const x=site.x,y=skyDeck+2.76,z=site.z-25.85;
  const bearings=[
    [-.56,.32,-1,1.3],      // The ring system in the sky shader
    [-777,743-y,-1064,2],   // Stepped spire in the western ward
    [-x,34-y,-z,4.05],       // The planet above the central observatory
  ];
  let yaw,pitch,zoom,toYaw,toPitch,toZoom,drag;
  let storedFov;
  function aim(index,instant=false) {
    const [east,up,north,power]=bearings[index];
    toYaw=atan2(east,-north);
    toPitch=atan2(up,hypot(east,north));
    toZoom=power;
    if(instant||reduced){yaw=toYaw;pitch=toPitch;zoom=toZoom;}
    scale.value=power;
    for(const [i,b] of presets.entries())b.setAttribute("aria-pressed",String(index===i));
  }
  const frame=(dt)=>{
    if(!dialog.open)return;
    const t=reduced ? 1 : 1-Math.exp(-dt*6.2);
    yaw+=(toYaw-yaw)*t;
    pitch+=(toPitch-pitch)*t;
    zoom+=(toZoom-zoom)*t;
    camera.position.set(x,y,z);
    camera.lookAt(x+sin(yaw)*cos(pitch),y+sin(pitch),z-cos(yaw)*cos(pitch));
    camera.fov=2*deg*Math.atan(.447/(zoom*Math.min(1,camera.aspect)));
    camera.updateProjectionMatrix();
    const heading=(Math.round(yaw*deg)+360)%360;
    const altitude=Math.round(pitch*deg);
    az.textContent=String(heading).padStart(3,"0")+"° AZ   /   "+(altitude>0?"+":"")+altitude+"° EL";
    value.textContent=zoom.toFixed(1)+"×";
  };
  function open(){
    if(dialog.open||state.busy||state.riding||state.mode!=="walk"||state.dockedAt!=="heavens"||
        state.layer!=="roof"||(!walker.nearby?.id.endsWith("/scope") && start.hidden)||document.querySelector("dialog[open]"))return;
    storedFov=camera.fov;
    document.getElementById("field-note").hidden=true;
    state.busy=true;
    walker.enabled=false;
    walker.setTouchVisible(false);
    document.body.classList.add("at-scope");
    dialog.showModal();
    aim(0,true);
    frame(0);
  }
  function close(){
    if(!dialog.open)return;
    dialog.close();
    drag=null;
    camera.fov=storedFov;
    camera.updateProjectionMatrix();
    state.busy=false;
    walker.enabled=true;
    walker.setTouchVisible(true);
    walker.update(0);
    document.body.classList.remove("at-scope");
    document.getElementById("c").focus({preventScroll:true});
  }
  function pan(dx,dy){
    toYaw=clamp(toYaw+dx,-1.51,1.51);
    toPitch=clamp(toPitch+dy,-1.5,1.3);
    for (const b of presets)b.setAttribute("aria-pressed","false");
  }
  start.onclick=open;
  presets.forEach((b,i)=>b.onclick=()=>aim(i));
  dialog.querySelector(".leave").onclick=close;
  dialog.addEventListener("cancel",e=>{e.preventDefault();close();});
  scale.oninput=()=>{toZoom=scale.valueAsNumber;};
  function magnify(delta){
    scale.value=clamp(toZoom+delta,1,9);
    toZoom=scale.valueAsNumber;
  }
  glass.onwheel=e=>{e.preventDefault();magnify(-Math.sign(e.deltaY)*.4);};
  glass.onpointerdown=e=>{
    if(!e.isPrimary)return;
    glass.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,id:e.pointerId};
    toYaw=yaw;toPitch=pitch;
  };
  glass.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const ratio=.894/(zoom*Math.min(innerWidth,innerHeight));
    pan((drag.x-e.clientX)*ratio/Math.max(.22,cos(pitch)),(e.clientY-drag.y)*ratio);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  glass.onlostpointercapture=()=>{drag=null;};
  window.addEventListener("keydown",e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key.toLowerCase();
    if(!dialog.open) {
      if(k!=="t"||e.repeat||walker.nearby?.id!=="heavens/roof/scope")return;
      open();
      if(!dialog.open)return;
    } else {
      if(k==="tab"||k==="enter"||k===" ")return;
      if(e.target===scale&&k.startsWith("arrow")){e.stopImmediatePropagation();return;}
      const d=.1/toZoom;
      if(k==="escape"||k==="t"||k==="e"){if(!e.repeat)close();}
      else if(k==="arrowleft")pan(-d,0);
      else if(k==="arrowright")pan(d,0);
      else if(k==="arrowup")pan(0,d);
      else if(k==="arrowdown")pan(0,-d);
      else if(k==="-"||k==="+"||k==="=")magnify(k==="-"?-.4:.4);
      else if(/^[1-3]$/.test(k))aim(Number(k)-1);
    }
    e.preventDefault();e.stopImmediatePropagation();
  },true);
  return {
    frame,
    get active(){return dialog.open;},
    get viewingHarbour(){
      if(!dialog.open)return false;
      // Check the angular separation of the lens and the island, including
      // the corner of a landscape frame and the island's angular radius.
      const dot=(cos(pitch)*(sin(yaw)*-x+cos(yaw)*z)-sin(pitch)*y)/hypot(x,y,z);
      const diagonal=Math.atan(Math.tan(camera.fov/(2*deg))*hypot(camera.aspect,1));
      return dot>cos(diagonal+.18);
    },
  };
}
