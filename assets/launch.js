// Indices of the three beats are in simulation seconds so pause, manual
// playback and slower GPUs all follow the same path.
const { sin,cos,PI }=Math;
const transfer=3.04, splash=5.56, finish=8.96;
const coast=finish-splash, glide=46;
const clamp=t=>Math.min(1,Math.max(0,t));
const ease=(a,b,t)=>{
  const u=clamp((t-a)/(b-a));
  return u*u*(3-2*u);
};
const blend=(a,b,t)=>a+(b-a)*t;

// A bow wave, followed by drops with a distribution of ejection speeds.
// The stern sheds two rows as it loses speed. All particles share one draw.
function impact(T,scene){
  const plume=new T.Group();
  plume.name="Splashdown";
  scene.add(plume);
  const n=1580, data=new T.BufferGeometry();
  const cloud=[],weights=[];
  let seed=54522;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  for(let i=0;i<n;i++){
    const side=(i%2)*2-1, jet=rnd(), tail=+(i>n*.63);
    const delay=rnd()*(tail?1.8:.34);
    // Each following pulse starts on the ship's path.
    const offset=glide*((1-delay/coast)**2-1);
    cloud.push(side*(1+rnd()*2.2),.22,offset+8*(rnd()-.5));
    weights.push(side*(3+rnd()*9)*(tail?.56:1),2+jet*(tail?5:10),4*rnd()-2,delay);
  }
  data.setAttribute("position",new T.Float32BufferAttribute(cloud,3));
  data.setAttribute("impulse",new T.Float32BufferAttribute(weights,4));
  const time={value:0},size={value:1};
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time,size},
    vertexShader:`uniform float time,size;attribute vec4 impulse;varying float fade;
      void main(){
        float t=max(0.,time-impulse.w);
        vec3 p=position+impulse.xyz*t;
        p.y-=6.5*t*t;
        fade=smoothstep(.0,.095,t)*smoothstep(-.1,.55,p.y);
        vec4 view=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*view;
        float weight=.56+.88*fract(impulse.z*16.);
        gl_PointSize=clamp(size*weight*(.32+.045*impulse.y)/max(1.,-view.z),1.,18.);
      }`,
    fragmentShader:`varying float fade;
      void main(){
        float rim=1.-smoothstep(.06,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.62,1.4,1.75,fade*rim*.79);
      }`
  });
  const spray=new T.Points(data,mat);
  spray.frustumCulled=false;
  spray.renderOrder=6;
  plume.add(spray);
  const ring=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-PI*.5),
    new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time},
      vertexShader:`varying vec2 coord;
        void main(){
          coord=uv*2.-1.;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`varying vec2 coord;uniform float time;
        void main(){
          float r=length(coord);
          float noise=sin(coord.x*79.+time*7.)*sin(coord.y*63.)+.6*sin(coord.x*92.+coord.y*18.);
          float foam=1.-smoothstep(.016,.166,abs(r+.026*noise-.83));
          foam*=.69+.31*noise;
          float thin=1.-smoothstep(0.,.036,abs(r-.61+noise*.016));
          gl_FragColor=vec4(.44,1.25,1.87,(foam+.62*thin)*(1.-smoothstep(.25,1.9,time))*.82);
        }`
    }));
  ring.renderOrder=5;
  plume.add(ring);
  plume.visible=false;
  return (t,x,y,z)=>{
    plume.visible=t>=0 && t<3.1;
    if(!plume.visible)return;
    time.value=t; size.value=Math.min(innerHeight,1100)*.31;
    plume.position.set(x,y+.085,z);
    ring.visible=t<1.9;
    const radius=4.3+17*t-2.9*t*t;
    ring.scale.set(radius,1,radius*1.29);
  };
}

export function createLaunch({T,orbit,ship,actor,scene,camera,sail,audio,water,fitFov,seaFov,helm}) {
  const spray=impact(T,scene);
  const pos=ship.group.position;
  const focus=new T.Vector3(),chase=new T.Vector3();
  const dash=document.getElementById("flight");
  const bar=dash.querySelector("i");
  const phase=dash.querySelector(".flight-phase");
  const skip=document.getElementById("skip");
  let berth,arena,joined=false,piloted=false,wet=false,beat=-1;
  function begin(dock,title,reduced,id) {
    arena=id==="heavens";
    berth=dock.berth.pos;
    joined=piloted=wet=false;
    beat=-1;
    actor.group.visible=false;
    sail.showWake(false);
    if(!reduced) {
      dash.hidden=false;
      dash.querySelector(".flight-place").textContent=title;
      skip.textContent="Skip flight";
      orbit.begin();
    }
  }
  function cue(time){
    audio.motion(time,0,splash);
    const k=time<.72?0:time<2.63?1:time<splash?2:time<6.26?3:4;
    if(beat!==k) {
      beat=k;
      phase.textContent=["Ignition","Leaving orbit","Descent","Splashdown","Unfurling sails"][k];
      if(k===0)audio.charge(.68);
      if(k===1)audio.thud();
      if(k===3)audio.pop();
      if(k===4)audio.rise(1.25);
    }
    bar.style.transform="scaleX("+clamp(time/finish)+")";
    dash.style.opacity=String(ease(.18,.82,time)*(1-ease(finish-.67,finish,time)));
  }
  function update(t,dt,now,skipping=false) {
    if(!skipping)cue(t);
    if(t<transfer){
      orbit.launch(t);
      return;
    }
    if(!joined) {
      joined=true;
      orbit.detach();
    }
    const endZ=berth.z+22, contactZ=endZ+glide;
    const landing=t-splash, u=clamp(-landing/(splash-transfer));
    const ahead=clamp(1-landing/coast);
    // Drop from above the arena spire. Cubic offsets taper to zero
    // velocity at the sea, so every approach shares the same splash.
    const dive=arena ? u*u*u : 0;
    const height=195*u*u+7.6*u+915*dive;
    const x=berth.x+55*u*u;
    const z=endZ+glide*ahead*ahead+257*u*u+348*dive+2*glide/coast*(splash-transfer)*u;
    const level=water(x,z,now);
    const deploy=ease(.08,2.55,landing);
    const speed=2*glide/coast*ahead;
    const portrait=clamp((1.2-camera.aspect)/.74);
    if(t<splash) {
      pos.set(x,level+height,z);
      const pitch=Math.atan2(390*u+7.6+(arena?2745*u*u:0),514*u+(arena?1044*u*u:0)+2*glide/coast*(splash-transfer));
      ship.group.rotation.set(pitch*ease(0,.21,u)-.1*(1-ease(0,.13,u)),
         PI+.19*ease(0,.5,u),.41*sin(u*PI*1.33),"YXZ");
    } else {
      sail.showWake(true);
      sail.drive(dt,now,{snap:!wet || skipping,x,z,yaw:PI,speed,
        camPitch:.15,camDist:28+portrait*6});
      wet=true;
      pos.y-=.38*sin(landing*9.2)*Math.exp(-landing*3);
      ship.group.rotation.x-=.1*Math.cos(landing*6.3)*Math.exp(-landing*3);
      if(!piloted && deploy>.48){
        helm();piloted=true;
      }
      if(piloted)actor.update(dt,{speed:0,grounded:true,vy:0,height:0});
    }
    ship.configure(deploy);
    ship.propulsion(now,.87-.63*ease(-.5,.13,landing),ease(-.015,.18,landing));
    spray(landing,berth.x,water(berth.x,contactZ,now),contactZ);
    // The camera follows the dive, arcs alongside the hull, then matches
    // the real controller's smoothed pose at the moment input is enabled.
    const bank=ease(3.63,6.65,t)*(1-ease(6.84,8.8,t));
    const yaw=bank*1.24+(arena?.46-.17*portrait:-.44+.13*portrait)*ease(.045,.85,u);
    const follow=1-ease(.05,.86,u);
    const dist=blend(36,25,follow)+portrait*10;
    const pitch=.22+u*.66+.17*dive+.105*bank+.032*sin(PI*u);
    const blendIn=ease(7.25,finish,t);
    chase.set(dist*cos(pitch)*sin(yaw),dist*sin(pitch),dist*cos(pitch)*cos(yaw)).add(pos);
    focus.copy(pos);
    focus.y+=2.75+2.3*follow;
    if(blendIn>0) {
      const normal=sail.cameraPose();
      chase.lerp(normal.position,blendIn);
      focus.lerp(normal.target,blendIn);
    }
    camera.position.copy(chase);
    camera.lookAt(focus);
    camera.rotateZ(-.128*sin(PI*u)+.037*bank);
    camera.fov=fitFov(blend(58+u*6,seaFov,blendIn));
    camera.updateProjectionMatrix();
  }
  function end(){
    spray(-1);
    dash.hidden=true;
    skip.textContent="Skip";
  }
  return {
    begin,update,end,finish,transfer,splash,
    render(t,stage){
      if(t<transfer)orbit.show();
      else stage.render();
      orbit.drawPassage(t);
    }
  };
}
