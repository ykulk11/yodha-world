// Articulated people at the traveller's metre scale. Parts are bound to
// joints in local space and batched by primitive across an entire district.
const { sin, cos, atan2, acos, hypot, PI, min, max, exp } = Math;
const sides = [-1, 1], ink = 0x132039, shell = 0xfff4db, brass = 0xffbd51;
const silver = 0xbcd1df, gum = 0x261f33;
const clamp = (x, a, b) => max(a, min(b, x));

function workbench(T, stage) {
  const shape = new T.Object3D();
  const color = new T.Color();
  const rig = new T.Group();
  const batch = {
    box: { geometry:new T.BoxGeometry(), pieces:[] },
    bead: { geometry:new T.SphereGeometry(.5, 9, 6), pieces:[] },
    band: { geometry:new T.CylinderGeometry(.5,.5,1,10), pieces:[] },
    taper: { geometry:new T.CylinderGeometry(.5,.345,1,10), pieces:[] },
  };
  function joint(parent, x=0, y=0, z=0) {
    const bone = new T.Object3D();
    bone.position.set(x,y,z);
    parent.add(bone);
    return bone;
  }
  function piece(type, parent, tint, x,y,z, w,h,d, rx=0,ry=0,rz=0, light=1) {
    shape.position.set(x,y,z);
    shape.scale.set(w,h,d);
    shape.rotation.set(rx,ry,rz,"YXZ");
    shape.updateMatrix();
    batch[type].pieces.push({parent, tint, light, rest:shape.matrix.clone()});
  }
  function bind() {
    const material = new T.MeshLambertMaterial({ flatShading: true });
    // Keep the cloth colours legible in the cold blue light over the harbour.
    material.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        "outgoingLight += diffuseColor.rgb * vec3(.48,.46,.48);\n#include <opaque_fragment>"
      );
    };
    const groups = Object.values(batch);
    for (const row of groups) {
      const mesh = row.mesh = new T.InstancedMesh(row.geometry,material,row.pieces.length);
      mesh.name = stage.name + " • costumes";
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      row.pieces.forEach(({tint,light},i)=>mesh.setColorAt(i,color.setHex(tint).multiplyScalar(light)));
      stage.add(mesh);
    }
    const pose = new T.Matrix4();
    return () => {
      rig.updateMatrixWorld(true);
      for (const {mesh,pieces} of groups) {
        for (let i=0;i<pieces.length;++i) {
          const {parent,rest} = pieces[i];
          mesh.setMatrixAt(i,pose.multiplyMatrices(parent.matrixWorld,rest));
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
    };
  }
  return {rig,joint,bind,box:piece.bind(null,"box"),oval:piece.bind(null,"bead"),
    band:piece.bind(null,"band"),taper:piece.bind(null,"taper")};
}

function face(tools, head, look) {
  const {oval,band,box,taper,joint} = tools;
  const {skin,hair,coat,trim,style} = look;
  // Rounded jaw, cheek planes and a dark upper lash with a pin of reflected light.
  taper(head,skin,0,.133,.017,.212,.122,.196);
  oval(head,skin,0,.201,.009,.235,.246,.226);
  oval(head,skin,0,.147,.115,.033,.043,.034);
  oval(head,0x763c39,0,.112,.107,.056,.01,.008);
  for (const s of sides) {
    oval(head,skin,s*.109,.153,.003,.046,.073,.049);
    oval(head,0xfff2df,s*.047,.172,.112,.047,.024,.012,0,s*.28);
    oval(head,ink,s*.047,.172,.117,.021,.025,.012);
    oval(head,shell,s*.044,.178,.125,.007,.007,.004);
    box(head,ink,s*.047,.187,.114,.047,.006,.009,0,s*.27,s*.024);
    box(head,hair,s*.049,.206,.113,.057,.008,.011,0,s*.35,s*.17);
    oval(head,brass,s*.121,.127,.014,.015,.022,.018);
  }
  oval(head,hair,0,.26,-.018,.269,.187,.251);
  oval(head,hair,0,.19,-.077,.243,.253,.139);
  for(let i=0;i<12;++i) {
    const t=i*PI/6;
    const front=cos(t)>.4;
    oval(head,hair,.102*sin(t),front?.269:.211,.103*cos(t)-.017,
      .092,front?.095:.195,.077,.02, t, .31);
  }
  if (style==="buns" || style==="braids") {
    for(const s of sides) {
      oval(head,hair,s*.112,.293,-.079,.153,.154,.149);
      band(head,trim,s*.118,.277,-.081,.161,.022,.16,0,0,-s*.21);
      if(style==="braids") {
        for(let j=0;j<6;++j) oval(head,j===5?trim:hair,
          s*(.102+.006*j),.208-.052*j,-.104-.008*j,.069,.085,.072);
      }
    }
  }
  if (style==="curls" || style==="crest") {
    for (let i=0;i<13;++i) {
      const t=i*PI*.77;
      oval(head,hair,sin(t)*.095,.28+.04*sin(i*4.5),cos(t)*.099,.116,.126,.121);
    }
    if(style==="crest") oval(head,hair,0,.346,0,.137,.126,.258,-.11);
  }
  if (style==="bun" || style==="knit"){
    oval(head,hair,0,.258,-.143,.205,.209,.159);
    for(const s of sides) oval(head,hair,s*.027,.137,.116,.06,.022,.02,0,0,-s*.2);
    taper(head,hair,0,.078,.06,.116,.046,.113);
  }
  if (look.job==="chef"){
    band(head,shell,0,.326,-.019,.286,.132,.29);
    band(head,coat,0,.282,-.019,.292,.024,.296);
    for(let i=0;i<7;++i)
      oval(head,0xfffae9,.103*cos(i*.898),.398,-.012+.106*sin(i*.898),.169,.174,.181);
    oval(head,shell,0,.432,-.008,.231,.165,.218);
  } else if (look.job==="host"){
    oval(head,ink,0,.258,.092,.298,.033,.192,-.049);
    taper(head,coat,0,.328,-.023,.366,.134,.355);
    band(head,brass,0,.28,-.023,.302,.033,.297);
    oval(head,shell,0,.313,.145,.061,.062,.014);
  } else if (look.job==="dive"){
    band(head,ink,0,.267,0,.286,.045,.286);
    for (const s of sides) {
      oval(head,trim,.06*s,.258,.129,.157,.102,.059,0,s*.24);
      oval(head,ink,.06*s,.26,.146,.142,.085,.05,0,s*.24);
      oval(head,0x64dcea,.06*s,.259,.154,.118,.064,.048,0,s*.24);
      box(head,shell,.06*s,.272,.178,.05,.008,.008,0,s*.24,.25);
    }
  } else if (style==="knit") {
    oval(head,trim,0,.306,-.016,.289,.194,.297);
    band(head,trim,0,.257,-.012,.303,.064,.31);
    box(head,ink,0,.257,.14,.069,.04,.018);
    box(head,shell,0,.257,.151,.035,.014,.013);
  } else if(look.job==="tech"){
    for(const s of sides) {
      oval(head,ink,.134*s,.174,.007,.071,.144,.14);
      oval(head,trim,.153*s,.174,.007,.056,.102,.104);
    }
  }
  if (look.job==="spar") {
    band(head,trim,0,.235,-.003,.281,.038,.282,0,0,.043);
    box(head,coat,0,.235,.137,.066,.038,.012,0,0,.04);
  }
  if(look.job==="host"||style==="knit")
    for (const s of sides) {
      oval(head,brass,s*.05,.174,.123,.1,.085,.014,0,.28*s);
      oval(head,0x354768,s*.05,.174,.13,.086,.072,.014,0,.28*s);
      box(head,shell,s*.051,.19,.141,.035,.006,.007,0,0,.45);
    }
}

function jacket(tools, spine, look) {
  const {box,band,oval,taper} = tools;
  const {skin,coat,trim,job,pants} = look;
  const cold = job==="tech", diner = job==="host"||job==="chef"||job==="serve";
  const body = job==="chef" ? 0xfff6e5:coat;
  const width=cold?.472:.42;
  taper(spine,body,0,.292,0,width,.43,.272);
  oval(spine,body,0,.482,0,width+.033,.105,.253);
  band(spine,skin,0,.568,0,.132,.17,.142);
  band(spine,trim,0,.511,0,.214,.056,.202);
  band(spine,pants,0,.068,0,width*.736,.13,.239);
  band(spine,trim,0,.109,0,width*.768,.046,.247);
  box(spine,brass,0,.106,.127,.064,.042,.014);
  if(diner) {
    for (const s of sides){
      box(spine,job==="chef"?coat:shell,s*.058,.43,.119,.052,.194,.036,.061,0,-s*.6);
      for(let n=0;n<3;n++)
        oval(spine,brass,s*.083,.184+.067*n,.114,.022,.023,.022);
    }
    oval(spine,trim,0,.437,.15,.131,.058,.059);
    if(job!=="host"){
      band(spine,job==="chef"?coat:ink,0,.117,0,.337,.078,.25);
      box(spine,job==="chef"?coat:0xf3ead8,0,.008,.142,.317,.2,.029,-.093);
      box(spine,trim,0,-.069,.164,.3,.017,.019);
    }
  } else {
    for(const s of sides) {
      box(spine,trim,s*.081,.379,.121,.048,.264,.019,0,0,-s*.649);
      box(spine,trim,s*.11,.326,-.114,.046,.287,.024,0,0,-s*.314);
    }
    box(spine,ink,0,.321,.126,.024,.352,.022);
  }
  if(job==="dive"){
    box(spine,ink,0,.288,-.136,.327,.4,.225);
    for(const s of sides){
      box(spine,ink,s*.128,.377,.099,.055,.312,.06,.081,0,s*.118);
      box(spine,silver,s*.132,.293,.135,.067,.051,.021);
      band(spine,look.tank,.081*s,.32,-.263,.148,.432,.146);
      for(const y of [.109,.516]) oval(spine,look.tank,.081*s,y,-.263,.149,.132,.149);
      for(const y of [.179,.433]) band(spine,ink,.081*s,y,-.263,.157,.037,.159);
      band(spine,silver,.081*s,.593,-.263,.055,.076,.056);
      box(spine,trim,.081*s,.62,-.263,.083,.02,.06);
    }
    oval(spine,brass,.131,.319,.179,.078,.078,.047);
  }
  if(cold) {
    band(spine,coat,0,.052,0,.393,.227,.275);
    band(spine,trim,0,-.042,0,.398,.032,.276);
    oval(spine,trim,0,.517,-.034,.359,.138,.311);
    box(spine,ink,0,.302,-.195,.359,.382,.165);
    for (let i=0;i<3;++i)box(spine,trim,0,.208+.07*i,-.284,.197,.033,.013,0,0,0,2.6);
  }
}

function limbs(tools, hips, spine, look, s) {
  const {joint,box,band,taper,oval}=tools;
  const {skin,trim,coat,pants,job}=look;
  const boxing=job==="spar", cold=job==="tech", wet=job==="dive";
  const sleeve=job==="chef" || job==="serve"?shell:coat;
  const thigh=joint(hips,.094*s);
  const shin=joint(thigh,0,-.416);
  const boot=joint(shin,0,-.416);
  taper(thigh,pants,0,-.195,0,.192,.444,.218);
  oval(shin,pants,0,0,0,.147,.168,.16);
  taper(shin,pants,0,-.211,0,.145,.423,.156);
  band(shin,trim,0,-.315,0,.13,.035,.144);
  if (boxing||wet) {
    box(thigh,trim,.084*s,-.18,.007,.021,.32,.051,0,0,-s*.043);
    oval(shin,ink,0,-.028,.055,.126,.17,.101);
  }
  band(boot,ink,0,.032,0,.143,.109,.147);
  oval(boot,boxing?trim:gum,0,-.024,.047,.156,.133,.277);
  box(boot,boxing?shell:ink,0,-.076,.054,.151,.035,.258);
  for(let n=0;n<2;n++) box(boot,cold?brass:shell,0,.037-n*.018,.079+n*.032,.097,.011,.017);
  const arm=joint(spine,(cold?.233:.205)*s,.47);
  const fore=joint(arm,0,-.304);
  const palm=joint(fore,0,-.292);
  oval(arm,sleeve,0,0,0,.143,.151,.156);
  taper(arm,sleeve,0,-.145,0,.155,.287,.171);
  band(arm,trim,0,-.148,0,.143,.046,.147);
  const elbow=boxing?skin:sleeve;
  oval(fore,elbow,0,.004,0,.116,.119,.129);
  taper(fore,boxing?skin:sleeve,0,-.139,0,.128,.28,.129);
  band(fore,trim,0,-.244,0,.114,.047,.122);
  const glove = cold||wet?ink:skin;
  if (boxing) {
    oval(palm,trim,0,-.052,.016,.174,.205,.185);
    oval(palm,trim,-s*.067,-.028,.079,.083,.145,.094);
    band(palm,ink,0,.018,0,.156,.054,.153);
    oval(palm,shell,s*.065,-.041,.023,.062,.081,.085);
  } else {
    oval(palm,glove,0,-.028,0,.093,.139,.11);
    oval(palm,glove,-s*.018,-.002,.041,.064,.071,.056);
  }
  return {s,arm,fore,palm,thigh,shin,boot};
}

function kitchen(tools, spine, job) {
  const {joint,box,oval,band,taper}=tools;
  if(job==="chef"){
    const pan=joint(spine,.222,.253,.24);
    box(pan,ink,0,0,.121,.041,.041,.34);
    band(pan,0x763b21,0,.017,.372,.42,.071,.412);
    band(pan,ink,0,.058,.372,.41,.013,.402);
    const cake=joint(pan,0,.1,.372);
    band(cake,0xe29634,0,0,0,.27,.043,.27);
    band(cake,0xfcbc60,0,.019,0,.241,.012,.241);
    return (anim,age)=>{
      const t = anim==="toss" ? age%1 : 0;
      const rise=4*t*(1-t);
      pan.rotation.x=-.11*sin(2*PI*t);
      cake.position.y=.091+.72*rise;
      cake.position.z=.38+.11*rise;
      cake.rotation.x=t*2*PI;
    };
  }
  if(job==="serve"){
    const tray=joint(spine,.213,.209,.405);
    band(tray,brass,0,.016,0,.456,.035,.456);
    band(tray,silver,0,.042,0,.439,.022,.439);
    const meal=joint(tray);
    taper(meal,shell,0,.082,0,.39,.053,.39);
    band(meal,0xc47937,0,.135,0,.266,.057,.266);
    band(meal,0xffbe63,0,.173,0,.258,.02,.258);
    for(let i=0;i<4;i++)oval(meal,0xab2442,.052*sin(i*2),.197,.042*cos(i*2),.064,.048,.056);
    return (anim,age,a)=>meal.scale.setScalar(a.loaded?1:.0001);
  }
}

// A pair of battery-powered messenger moths, each launched from a gloved
// palm. The dispatch and return times are controlled by their handlers.
function messenger(tools,root,trim){
  const {joint,oval,box,band}=tools;
  const moth=joint(root);
  oval(moth,ink,0,0,0,.127,.139,.358);
  oval(moth,trim,0,0,.129,.109,.125,.232,0,0,0,1.77);
  for (let i=0;i<4;i++)band(moth,trim,0,0,-.14+.047*i,.133,.021,.12,PI/2,0,0,2.5);
  const panels=sides.map(s=>{
    const wing=joint(moth,s*.042);
    for(const i of [0,1]){
      const w=i?.262:.381, z=i?-.101:.071;
      oval(wing,trim,s*w*.489,0,z,w,.036,i?.13:.19,0,-s*.25,0,1.35);
      oval(wing,shell,s*w*.451,.004,z,w*.8,.041,i?.069:.107,0,-s*.25,0,.89);
      box(wing,ink,s*w*.464,.024,z,w*.953,.021,.014,0,-s*.25);
    }
    return wing;
  });
  const motes=Array.from({length:18},(_,i)=>{
    const spark=joint(root);
    const diameter=.074-.003*i;
    oval(spark,i%3 ? trim : shell,0,0,0,diameter,diameter,diameter,0,0,0,2.4);
    return spark;
  });
  function flight(bone,t,side,course) {
    const lift=sin(PI*t)**1.21;
    const x=-side*1.86*lift*sin(4*PI*t);
    const z=lift*(3.37+.66*cos(t*PI*4));
    bone.position.set(.218+x*cos(course)+z*sin(course),
      1.12+lift*(2.64+.55*sin(6*t*PI)),.428+z*cos(course)-x*sin(course));
    return lift;
  }
  return (anim,age,a)=>{
    const t = anim==="release" ? clamp(age/5,0,1):0;
    const lift=flight(moth,t,a.side,a.course||0);
    moth.rotation.set(.38*lift,t*PI*2,.42*sin(4*PI*t));
    moth.scale.setScalar(1+.48*lift);
    const wingRate=t>0 ? (a.reduced?6:16) : (a.reduced?0:4);
    panels.forEach((wing,i)=>wing.rotation.z=sides[i]*(.61+sin(age*wingRate)*.50));
    for(let i=0;i<motes.length;i++){
      const s=t-.006*(i+1);
      motes[i].scale.setScalar(s>0&&t<1 ? min(1,lift*5) : .0001);
      if(s>0)flight(motes[i],s,a.side,a.course||0);
    }
  };
}

function createActor(tools,a) {
  const {joint,rig}=tools, {look}=a;
  const body=joint(rig), hips=joint(body), spine=joint(hips), head=joint(spine,0,.551);
  body.name=a.name;
  body.scale.setScalar(look.scale);
  face(tools,head,look);
  jacket(tools,spine,look);
  const legs=sides.map(s=>limbs(tools,hips,spine,look,s));
  const prop=look.job==="tech" ? messenger(tools,body,look.trim) : kitchen(tools,spine,look.job);
  const fighter=look.job==="spar", carrying=!!prop;
  return dt=>{
    const {anim,age,gait,speed}=a;
    const weight=min(1,speed/1.12), beat=sin(gait)*weight;
    const damp=1-exp(-dt*13), quick=1-exp(-dt*21);
    const dip=anim==="weave"?sin(PI*clamp(age/.69,0,1))**2:0;
    const punch=anim==="jab"?sin(PI*clamp(age/.55,0,1))**2:0;
    const stance=fighter&&anim!=="bow"&&anim!=="wave"&&anim!=="rest";
    const lean=anim==="bow"?.45:anim==="check"?.201:0;
    const wave=anim==="wave", signal=anim==="signal", point=anim==="point", stretch=anim==="reach";
    body.position.set(a.x,a.y,a.z);
    body.rotation.y=a.yaw;
    const y=.894-.024*beat*beat-.173*dip-(stance?.057:0)-.118*punch+.004*sin(3*age);
    hips.position.y+=(y-hips.position.y)*quick;
    const height=hips.position.y;
    const roll=stance?-.28*dip*a.side:.022*beat;
    spine.rotation.z+=(roll-spine.rotation.z)*damp;
    spine.rotation.y+=((stance?.192-.42*punch:.093*beat)-spine.rotation.y)*damp;
    spine.rotation.x+=(lean+.052*weight+.208*dip+.198*punch-spine.rotation.x)*damp;
    head.rotation.x+=((lean*.33+.041*sin(age*3)-.079*weight)-head.rotation.x)*damp;
    head.rotation.y+=(a.lookAt-head.rotation.y)*damp;
    for(const {s,thigh,shin,boot,arm,fore} of legs) {
      // Inverse kinematics. The planted foot sweeps back at walking speed,
      // the stepping foot lifts until the next heel strike.
      const run=clamp((speed-1.75)/1.6,0,1);
      const lift=max(0,cos(gait)*s)*weight*(.139+.088*run);
      const up=height-.09-lift, reach=(.226+.119*run)*beat*s+(stance?-.158*s:0)-.094*punch*s;
      const knee=acos(clamp(hypot(up,reach)/.832,0,1));
      const angle=-atan2(reach,up);
      thigh.rotation.x=angle-knee;
      thigh.rotation.z=stance?s*(.151+.081*dip):s*.021;
      shin.rotation.x=2*knee;
      boot.rotation.x=-angle-knee+lift*.88;
      let swing=.36*beat*s-.007, bend=-.194-.159*weight, side=s*.12;
      if(stance) {
        swing=-.299+.103*s;
        bend=-2.19;
        side=s*.166;
        if(s===1) {
          swing-=1.25*punch;
          bend+=2.09*punch;
        }
      }
      if(anim==="check") {
        swing=-.38+.119*s*sin(age*7);
        bend=-1.26-.311*s;
      }
      if(carrying&&s===1){swing=.018; bend=-1.68; side=.044}
      if(s===-1&&(wave||signal||point||stretch)){
        side=wave?-1.17:signal?-.59:point?-.227:-.19;
        swing=wave?-1.53:signal?-1.34:point?-1.47:-.65;
        bend=wave?-.913+.37*sin(age*10):signal?-1.27:point?-.138:-1.18;
      }
      const k=stance?quick:damp;
      arm.rotation.x+=(swing-arm.rotation.x)*k;
      arm.rotation.z+=(side-arm.rotation.z)*k;
      fore.rotation.x+=(bend-fore.rotation.x)*k;
    }
    prop?.(anim,age,a);
  };
}

function shadow(T,stage,actors){
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=64;
  const c=canvas.getContext("2d");
  const shade=c.createRadialGradient(32,32,2,32,32,32);
  shade.addColorStop(0,"#0a1023c9");
  shade.addColorStop(.57,"#08112577");
  shade.addColorStop(1,"#06112400");
  c.fillStyle=shade;
  c.fillRect(0,0,64,64);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(1.12,.83),material,actors.length);
  mesh.name=stage.name+" • shadows";
  mesh.frustumCulled=false;
  mesh.renderOrder=-3;
  stage.add(mesh);
  const pose=new T.Object3D();
  return ()=>{
    actors.forEach(({x,y,z,yaw},i)=>{
      pose.position.set(x,y+.012,z);
      pose.rotation.set(-PI/2,yaw,0,"YXZ");
      pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);
    });
    mesh.instanceMatrix.needsUpdate=true;
  };
}

// Short replies follow the speaker without covering the player's controls.
// Depth testing keeps words behind solid walls alongside their speaker.
function subtitle(T,stage,camera) {
  const canvas=document.createElement("canvas");
  canvas.width=768;
  canvas.height=134;
  const c=canvas.getContext("2d");
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  const sprite=new T.Sprite(new T.SpriteMaterial({
    map:texture,depthWrite:false,transparent:true,toneMapped:false,fog:false,
  }));
  sprite.name=stage.name+" • conversation";
  sprite.center.y=0;
  stage.add(sprite);
  let saved;
  const anchor=new T.Vector3();
  return (voice)=>{
    const actor=voice?.actor;
    sprite.visible=false;
    if(!actor)return;
    const range=actor.point.position.distanceTo(camera.position);
    if(range>23||range<1.08)return;
    if(saved!==voice){
      saved=voice;
      const color="#"+actor.look.trim.toString(16).padStart(6,"0");
      c.clearRect(0,0,canvas.width,canvas.height);
      c.textAlign="center";
      c.font="500 42px Outfit, sans-serif";
      const half=Math.min(377,Math.max(140,Math.ceil(c.measureText(voice.text).width*.5)+37));
      c.beginPath();
      c.roundRect(384-half,5,half*2,100,29);
      c.moveTo(363,104);c.lineTo(384,129);c.lineTo(405,104);
      c.fillStyle="#08152af2";
      c.fill();
      c.font="600 32px Outfit, sans-serif";
      c.fillStyle=color;
      c.fillText(actor.name.toUpperCase(),384,41);
      c.fillStyle="#fff6e6";
      c.font="500 42px Outfit, sans-serif";
      c.fillText(voice.text,384,88,2*half-48);
      texture.needsUpdate=true;
    }
    sprite.position.set(actor.x,actor.y+actor.look.scale*2.137,actor.z);
    anchor.copy(sprite.position).add(stage.position).project(camera);
    const height=range*2*Math.tan(camera.fov*PI/360);
    const width=height*min(camera.aspect*.78,300/innerHeight);
    const half=width/(height*camera.aspect);
    if(anchor.y+width*268/(768*height)>.88||anchor.z>1||anchor.z<0||Math.abs(anchor.x)>.83)return;
    sprite.center.x=.5+(anchor.x-clamp(anchor.x,-.97+half,.97-half))/(2*half);
    sprite.scale.set(width,width*134/768,1);
    sprite.visible=true;
    return true;
  };
}

export function makeCast(T,stage,camera,actors) {
  const tools=workbench(T,stage);
  const pose=actors.map(a=>createActor(tools,a));
  const sync=tools.bind(), shade=shadow(T,stage,actors), speak=subtitle(T,stage,camera);
  return (dt,voice)=>{
    for(const update of pose)update(dt);
    sync();
    shade();
    return speak(voice);
  };
}
