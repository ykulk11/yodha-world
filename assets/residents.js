import {makeCast} from "./resident-figures.js";
import {dispatchers, kitchen, divers, partners} from "./resident-jobs.js";

const { PI, atan2, sin, cos, min, max, exp, hypot } = Math;
const wrap = x => atan2(sin(x),cos(x));
const scenes = [
  ["home","ground","Harbour dispatch",dispatchers],
  ["heavens","dojo","Training partners",partners],
  ["baratie","ground","Dinner service",kitchen],
  ["blue","ground","Dive guides",divers],
];

// Simulate one person at a time. Goals are chosen in the individual job
// controllers and shared events (orders, sparring requests) are local to
// their venue. Coordinates used for steering are relative to that floor.
function resident(g, name, request, look, x, z, yaw, other={}) {
  const { T, origin, actors } = g;
  const point={
    id:"resident/"+name.toLowerCase(), label:name+" · "+request,
    position:new T.Vector3(x,0,z).add(origin),
    radius:g.site==="home" ? 2.89 : 2.63,
    accentCss:"#"+look.trim.toString(16).padStart(6,"0"),
    onUse(){
      if(!g.active || g.state.busy || g.state.riding || g.state.driving ||
         a.lock>0 || !a.respond) return;
      a.lock=.83;
      a.requests++;
      a.respond();
    },
  };
  const a={
    name, look, point, x, z, yaw, y:0, target:yaw, speed:0, gait:0, lock:0,
    side:x<0?-1:1, age:0, anim:"idle", lookAt:0, requests:0, range:Infinity, reduced:g.reduced,
    goal:"idle", ...other,
    turn(x,z) {a.target=atan2(x-a.x,z-a.z);},
    greet() {a.turn(g.x,g.z);},
    play(anim,restart=false) {
      if (a.anim!==anim||restart) {a.anim=anim;a.age=0}
    },
    say(text,seconds=2.55,request=false) {
      if(!g.active || (!request && (g.voice || a.range>11)))return;
      g.voice={actor:a,text,seconds,request};
    },
    // Life on the quays follows walkable aisles. A passing resident yields
    // to the visitor on approach and takes small detours round other staff.
    move(x,z,pace=1.65,strafe=false) {
      let dx=x-a.x,dz=z-a.z;
      const d=hypot(dx,dz);
      if (d<.065 || (d<.8 && a.range<.74))return true;
      dx/=d; dz/=d;
      function yieldTo(x,z,margin) {
        const u=x-a.x,v=z-a.z, along=dx*u+dz*v,side=dz*u-dx*v;
        if (along<0||along>1.18||Math.abs(side)>margin)return;
        const away=(side>0?-1:1)*(1-Math.abs(side)/margin)*min(1,d)*1.65;
        const old=dx;
        dx+=dz*away; dz-=old*away;
      }
      if(!strafe) {
        if(g.active && a.range<1.4)yieldTo(g.x,g.z,.78);
        for(const b of actors)if(a!==b)yieldTo(b.x,b.z,.68);
        a.target=atan2(dx,dz);
      }
      const step=min(pace*g.dt,d)/hypot(dx,dz);
      a.x+=step*dx;
      a.z+=step*dz;
      return false;
    }
  };
  actors.push(a);
  return a;
}

function venue(ctx,site,floor,name,run) {
  const {T,scene,spots,state,book,player,camera,reduced}=ctx;
  const spot=spots[site];
  const level=spot?.plans[floor];
  const group=new T.Group();
  group.name=name;
  const origin=group.position.set(spot?.x??0,level?.base??0,spot?.z??0);
  group.visible=false;
  scene.add(group);
  const g={
    T, site, floor, origin, actors:[], state, notify:ctx.notify, active:false,
    clock:0, voice:null, dt:0, x:0,z:0, reduced,
    actor(...args) { return resident(g,...args) },
  };
  const think=run(g);
  const points=g.actors.map(a=>a.point);
  let pose, elapsed=0;
  function tick(dt) {
    const inWorld=state.mode==="walk"&&!state.driving;
    const onFloor=inWorld && state.dockedAt===site && (book.plan?.id??"ground")===floor;
    const watch=onFloor&&!state.riding;
    if (!watch)g.voice=null;
    g.active=watch;
    g.x=player.position.x-origin.x;
    g.z=player.position.z-origin.z;
    let distance=Infinity;
    for(const a of g.actors)distance=min(distance,a.point.position.distanceTo(camera.position));
    // Keep the small local simulation running at a slower decision rate
    // offscreen. Never build or upload an invisible district's figures.
    elapsed+=dt;
    const visible=(onFloor || (floor==="ground" && !book.plan?.area.swim &&
       (state.mode==="sail" || state.mode==="transition"))) && distance<153;
    if(!visible)group.visible=false;
    const interval=visible ? distance>60 ? .083 : 0 : .18;
    if(elapsed<interval && (!visible||group.visible))return;
    const step=min(elapsed,.24);
    elapsed=0;
    g.clock+=step;
    g.dt=step;
    if(g.voice && (g.voice.seconds-=step)<=0)g.voice=null;
    for(const a of g.actors) {
      a.age+=step;
      a.lock-=step;
      a.oldX=a.x; a.oldZ=a.z;
      a.range=watch?hypot(g.x-a.x,g.z-a.z):Infinity;
    }
    think();
    for(const a of g.actors) {
      const p=a.point.position;
      p.set(a.x+origin.x,origin.y,a.z+origin.z);
      if(level){
        level.area.resolve(p,.34);
        a.x=p.x-origin.x;
        a.z=p.z-origin.z;
        p.y=level.area.floorAt(p.x,p.z);
      } else {
        p.y=.047;
      }
      a.y=p.y-origin.y;
      const d=hypot(a.oldX-a.x,a.oldZ-a.z);
      a.speed+=(d/max(.001,step)-a.speed)*(1-exp(-step*13));
      const stride=.617+.415*max(0,min(1,(a.speed-1.75)/1.6));
      a.gait+=min(.54,d)*PI/stride;
      a.yaw+=wrap(a.target-a.yaw)*(1-exp(-step*10));
      const glance=a.range<3.8?wrap(atan2(g.x-a.x,g.z-a.z)-a.yaw):0;
      a.lookAt=Math.abs(glance)<1.46?glance*.5:0;
    }
    if(visible){
      pose??=makeCast(T,group,camera,g.actors);
      const shown=pose(group.visible?step:1, g.voice?.fallback ? null : g.voice);
      if(g.voice?.request && !g.voice.announced){
        const text=g.voice.actor.name+" · "+g.voice.text;
        if(shown)ctx.announce(text);
        else {
          g.voice.fallback=true;
          g.notify(text);
        }
        g.voice.announced=true;
      }
      group.visible=true;
    }
  }
  return {site,floor,points,actors:g.actors,group,tick};
}

export function createResidents(ctx) {
  const live=document.createElement("span");
  live.setAttribute("role","status");
  live.style.cssText="position:fixed;overflow:hidden;width:1px;height:1px;clip-path:inset(50%);pointer-events:none";
  document.body.append(live);
  const options={...ctx,announce:text=>{live.textContent=text}};
  const groups=scenes.map(row=>venue(options,...row));
  return {
    groups,
    points(site, floor="ground") {
      return groups.find(g=>g.site===site && g.floor===floor)?.points??[];
    },
    tick(dt) {for(const group of groups)group.tick(dt)},
  };
}
