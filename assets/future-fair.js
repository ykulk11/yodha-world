// The fair shares the island's geometry batches. One set of transforms drives
// both the flying bikes and their riders, even when motion is slowed.
const { PI, sin, cos } = Math;
const tau = PI * 2;
const sides = [-1, 1];
const ink = 0x111e38, glass = 0x132842, titanium = 0x516882, pearl = 0xddefff;
const azure = 0x30eaff, rose = 0xff437e, lilac = 0x967aff, lemon = 0xffcb6a;
const palette = [azure, rose, lilac, lemon];

export function fairModels({box, post, ring, ball, point, beam}) {
  const oval = (x,y,z,w,h,d,steps=16) =>
    ball(1,0,0,0,steps,9).scale(w,h,d).translate(x,y,z);
  const hoop = (radius,width,height,tilt=0) =>
    ring(radius,width,0,0,0,64,5).rotateX(PI/2).rotateZ(tilt).translate(0,height,0);
  function disc(e) {
    const {metal,paint,glow} = e;
    metal.add(post(6.62,6.96,0.38,0,0.19,0,64),ink);
    paint.add(post(6.61,6.62,0.055,0,0.393,0,64),glass);
    for (const [r,tint] of [[6.75,azure],[6.55,rose],[5.48,azure],[3.92,lilac],[2.46,rose]]) {
      glow.add(hoop(r, r>6.6 ? .07 : .028, r>6.6 ? .26 : .424),tint,1.65);
    }
    for (let i=0;i<40;i++) {
      e.at(0,0,0,i*tau/40,()=>{
        glow.add(box(i%5 ? .04:.12,.025,.27,0,.436,6.21),i%5?azure:lemon,1.25);
        if (i%2) return;
        metal.add(box(.35,.04,.7,0,.425,2.93),titanium);
        glow.add(box(.07,.02,.52,0,.452,2.93),rose,1.45);
      });
    }
    // A magnetic spindle and a suspended, open crown. From a bike there
    // is a clear line of sight out across the harbour in every direction.
    metal.add(post(1.32,2.4,.63,0,.735,0,24),pearl);
    paint.add(post(.54,1.31,1.3,0,1.68,0,24),ink);
    metal.add(post(1.17,.36,1.4,0,4.16,0,24),ink);
    glow.add(post(.21,.21,1.5,0,2.9,0,18),azure,3);
    for(const [height,r,tint] of [[1.05,1.29,azure],[2.32,.52,rose],[3.5,.45,rose],[4.83,1.2,azure]]){
      glow.add(hoop(r,.075,height),tint,2);
    }
    for(let i=0;i<10;i++) {
      e.at(0,0,0,i*tau/10,()=>{
        const tint=i%2 ? rose : azure;
        metal.add(beam(point(0,1.22,1.32),point(0,2.38,.79),.082,5),titanium);
        metal.add(beam(point(0,3.38,.79),point(0,4.73,1.46),.082,5),titanium);
        metal.add(beam(point(0,4.73,1.46),point(.6,5.22,3.45),.08,6),pearl);
        glow.add(beam(point(.6,5.22,3.45),point(1.25,4.96,5.98),.035,5),tint,2);
        metal.add(beam(point(1.25,4.96,5.98),point(1.7,5.46,6.35),.11,6),ink);
        glow.add(oval(1.7,5.46,6.35,.105,.105,.105,8),tint,2);
      });
    }
    metal.add(hoop(6.14,.13,4.99),glass);
    glow.add(hoop(6.17,.054,4.87),azure,2);
    glow.add(hoop(6.23,.038,5.08),rose,2);
    metal.add(hoop(3.48,.11,5.22),ink);
    glow.add(hoop(3.46,.043,5.33),lilac,2);
    metal.add(oval(0,6.5,0,1.16,1.12,1.16,24),glass);
    for (let i=-3;i<=3;i++) {
      const y=i*.27;
      glow.add(hoop(Math.sqrt(1.37-y*y),.025,6.5+y),i>0?azure:rose,1.8);
    }
    for(const s of sides) {
      glow.add(hoop(s>0?2.48:1.92,.055,6.5,s*.54),s>0 ? lemon : azure,1.85);
      glow.add(oval(s*1.72,7.49,0,.23,.23,.23),pearl,1.8);
    }
  }

  // The seat is 1.32 m above this local origin. The bow faces +Z.
  function bike({metal,paint,glow}) {
    metal.add(oval(0,1,0,.42,.4,1.36),pearl);
    paint.add(oval(0,.86,-.08,.432,.325,1.28),0xffffff);
    metal.add(oval(0,1.31,-.16,.35,.13,.61),ink);
    metal.add(oval(0,1.44,.72,.32,.285,.48),glass);
    glow.add(oval(0,1.21,1.04,.26,.07,.19),azure,3.1);
    metal.add(box(.74,.055,.065,0,1.48,.4),titanium);
    for(const s of sides) {
      metal.add(beam(point(.3*s,.89,.3),point(.77*s,.8,-.71),.13,5),glass);
      paint.add(oval(.66*s,.85,-.65,.195,.207,.76),0xffffff);
      metal.add(beam(point(.72*s,.81,-.65),point(.86*s,1.51,-1.29),.087,5),pearl);
      glow.add(beam(point(.74*s,.9,-.53),point(.88*s,1.51,-1.27),.027,4),rose,2);
      glow.add(ring(.154,.042,.66*s,.85,-1.18,14,5),azure,3);
      glow.add(oval(.66*s,.85,-1.33,.089,.089,.29,9),azure,1.82);
      glow.add(beam(point(.29*s,1.16,.93),point(.43*s,.94,-.51),.028,5),azure,2);
      metal.add(box(.22,.055,.36,.42*s,.68,.18),ink);
    }
  }

  function wheelSupport({paint,metal,glow},height){
    for (const z of [-2.14,2.14]) for (const s of sides) {
      const node = (x,y,dz=0) => point(s*x,y,z+dz);
      metal.add(beam(node(5.7,0),node(0,height),.39,8),ink);
      metal.add(beam(node(6.4,0),node(0,height+1.1),.14,6),pearl);
      glow.add(beam(node(5.7,.35,.39),node(.06,height,.39),.063,5),s>0?rose:azure,2.3);
      metal.add(post(.56,1.0,1.7,s*5.48,1.05,z,8),titanium);
      glow.add(post(.95,1,.13,s*5.48,.42,z,8),azure,2.1);
    }
    metal.add(post(.65,.65,5.3,0,0,0,18).rotateX(PI/2).translate(0,height,0),titanium);
    paint.add(box(14.4,.5,7.98,0,.25,.69),ink);
    for(let i=0;i<3;i++) {
      paint.add(box(4.4-i*.31,.15,.73,0,.075+i*.15,i*.64-4.8),titanium);
      glow.add(box(4.25-i*.31,.036,.05,0,.12+i*.15,i*.64-5.18),azure,1.9);
    }
    for (const s of sides) glow.add(box(4.94,.08,.07,s*4.74,.35,-3.31),rose,2);
  }

  function wheel({metal,glow},r){
    for (const side of sides) {
      const z=side*1.28;
      for (const radius of [r,r-.6,r*.56,2.42]) {
        metal.add(ring(radius,.115,0,0,z,80,6),ink);
        glow.add(ring(radius,.065,0,0,z+side*.095,80,5),radius===r||radius===2.42?azure:rose,1.88);
      }
      for(let i=0;i<12;i++) {
        const t=i*tau/12;
        const at=(radius,offset=0,dz=0)=>point(sin(t+offset)*radius,cos(t+offset)*radius,z+dz);
        const a=at(2.39,.86), b=at(r*.56,.39), c=at(r-.54);
        metal.add(beam(a,b,.115,5),pearl);
        metal.add(beam(b,c,.115,5),pearl);
        glow.add(beam(at(2.39,.86,side*.12),at(r*.56,.39,side*.12),.035,5),lilac,1.7);
        glow.add(beam(at(r*.56,.39,side*.12),at(r-.54,0,side*.12),.04,5),i%2?rose:azure,1.96);
        if(side===1) {
          // Cantilever the cars toward the bay, clear of both rings. The
          // camera follows each car from this side, outside the spokes.
          metal.add(beam(at(r,0,-2.6),at(r,0,2.34),.14,7),titanium);
          glow.add(beam(at(r+.11,0,.08),at(r+.11,0,2.31),.046,5),azure,1.8);
        }
      }
      const hub=side*2.71;
      metal.add(oval(0,0,hub,1.62,1.62,.27,24),glass);
      for(const radius of [.58,1,1.52])
        glow.add(ring(radius,.085,0,0,hub+side*.29,32,6),radius===1 ? rose : azure,2);
    }
  }

  function capsule({metal,paint,glow}){
    paint.add(oval(0,-1.62,0,1.04,.52,.97),0xffffff);
    metal.add(post(.97,1.01,.1,0,-1.28,0,18),ink);
    glow.add(hoop(1.02,.055,-1.37),azure,2.6);
    metal.add(oval(0,-.03,0,1.04,.21,.97),pearl);
    glow.add(hoop(.93,.044,-.14),rose,2.2);
    for (const z of [-.55,.55]) {
      metal.add(ring(1.03,.08,0,-.88,z,26,5).scale(1,.92,1),titanium);
      glow.add(ring(.98,.036,0,-.83,z,26,5).scale(1,.92,1),azure,1.75);
    }
    for(const s of sides) metal.add(box(.17,.42,1.14,.78*s,-1.1,0),ink);
  }

  // A streamlined electric tram uses the existing six stations and boarding
  // points. The open cars let the rider look out over the snow.
  function tram({metal,paint,glow},type,index=0) {
    const lead=type==='lead', cell=type==='battery', len=lead ? 4.48 : cell ? 3.13 : 4.32;
    const tint=palette[index%4];
    metal.add(box(1.61,.63,len-.23,0,.64,0),ink);
    metal.add(box(1.88,.19,len,0,.91,0),titanium);
    for(const s of sides) {
      metal.add(box(.32,.31,len-.06,s*.7,.37,0),glass);
      glow.add(box(.04,.085,len-.12,s*.87,.38,0),azure,2.4);
      glow.add(box(.05,.08,len-.12,s*.934,.89,0),tint,2.35);
    }
    if(lead) {
      paint.add(oval(0,1.45,.33,1.02,.65,2.16,24),pearl);
      metal.add(oval(0,1.91,-.52,.93,.84,1.82,24),glass);
      paint.add(box(1.86,1.15,1.65,0,1.49,-1.38),pearl);
      metal.add(box(1.81,.71,1.74,0,2.28,-1.3),glass);
      paint.add(oval(0,2.66,-.97,1,.18,1.51),pearl);
      for (const s of sides) {
        glow.add(beam(point(s*.88,1.61,-1.78),point(s*.9,1.44,1.06),.048,5),azure,2.5);
        glow.add(beam(point(s*.81,1.44,1.1),point(s*.27,1.42,2.4),.052,5),azure,2.5);
        glow.add(oval(s*.48,1.68,2.02,.2,.073,.135),pearl,3);
      }
    } else if (cell) {
      for(const z of [-.91,0,.91]){
        metal.add(post(.63,.69,1.46,0,1.68,z,10),glass);
        for(const h of [1.24,1.54,1.84,2.14])
          glow.add(ring(.7,.052,0,0,0,12,5).rotateX(PI/2).translate(0,h,z),azure,1.7);
      }
      paint.add(box(1.88,.18,3.1,0,2.44,0),pearl);
    } else {
      paint.add(box(1.83,.41,len,0,1.13,0),pearl);
      for(const s of sides) {
        for(const z of [-1.88,1.88]) metal.add(beam(point(.88*s,1.27,z),point(.74*s,2.98,z*.91),.09,6),ink);
        metal.add(box(.063,.09,len-.14,s*.89,1.58,0),glass);
        glow.add(box(.052,.066,len,s*.899,1.36,0),tint,2);
        glow.add(box(.06,.07,len,s*.927,2.907,0),tint,2.45);
      }
      paint.add(box(1.91,.16,len,0,3.04,0),pearl);
      metal.add(oval(0,3.1,0,.96,.14,len*.51),titanium);
      for (const z of [-1.22,.26,1.55]) {
        metal.add(box(1.5,.14,.5,0,1.36,z),glass);
        metal.add(box(1.5,.56,.1,0,1.65,z-.26),titanium);
      }
    }
  }
  return {disc,bike,wheelSupport,wheel,capsule,tram};
}
