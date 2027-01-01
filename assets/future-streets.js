// Local +Z faces the customer. The tram, market and village share ceramic
// panels and bands of coloured light, with warm windows at street height.
const sides = [-1,1];
const hull=0x15233f, trim=0x445978, glass=0x16314a, white=0xb2d2e4;
const pink=0xff428c, cyan=0x49eeff, amber=0xffbc75, violet=0xac7afe;
const half=Math.PI/2;
export function streetModels({box,post,ring,ball,point,beam}){
  function booth({metal,paint,glow}) {
    paint.add(post(1.69,1.77,.23,0,.115,0,12),hull);
    paint.add(post(1.47,1.25,.92,0,.64,0,12),trim);
    metal.add(post(1.76,1.76,.12,0,1.1,0,12),glass);
    for (const [h,r,c] of [[.21,1.69,cyan],[1.03,1.68,pink],[2.9,1.96,cyan],[3.27,1.66,pink]]){
      glow.add(ring(r,.05,0,0,0,24,5).rotateX(half).translate(0,h,0),c,1.88);
    }
    paint.add(post(1.74,1.96,.28,0,3.04,0,12),hull);
    metal.add(post(1.4,1.66,.22,0,3.22,0,12),trim);
    metal.add(box(2.17,1.88,.24,0,2,-1),glass);
    for(const s of sides) {
      metal.add(post(.13,.09,1.94,1.4*s,2,.17,8),trim);
      glow.add(box(.044,1.58,.048,1.4*s,2,.29),cyan,1.9);
      for(let i=0;i<4;i++) glow.add(box(.36,.064,.025,s*.66,1.69+i*.2,-.866),i===3?amber:cyan,1.5);
    }
    glow.add(ring(.69,.075,0,4,0,24,6),pink,1.85);
    glow.add(ring(.41,.036,0,4,0,16,5),cyan,1.59);
    for(let i=-2;i<=2;i++) {
      metal.add(post(.112,.13,.24,i*.38,1.28,1.03,8),glass);
      glow.add(post(.08,.08,.18,i*.38,1.48,1.03,8),i%2?cyan:amber,1.38);
    }
  }

  function shop({paint,metal,glow},k) {
    const accent=[pink,cyan,violet,amber][k];
    paint.add(box(4.5,.19,3,0,.095,0),hull);
    paint.add(box(4.3,2.57,.23,0,1.4,-1.32),glass);
    paint.add(box(4.24,.98,.75,0,.54,1.04),hull);
    metal.add(box(4.49,.108,.98,0,1.03,1.1),trim);
    glow.add(box(4.46,.046,.048,0,.97,1.54),accent,1.75);
    for(const s of sides) {
      paint.add(box(.16,2.65,2.86,s*2.09,1.39,0),hull);
      glow.add(box(.055,2.3,.055,s*2.1,1.43,1.45),accent,1.9);
      glow.add(box(.055,1.82,.16,s*2.18,1.71,-.96),accent,1.8);
      for(let i=0;i<3;i++) glow.add(box(.04,.08,.73,s*2.18,.82+.31*i,.63),cyan,1.55);
      metal.add(box(.16,2.63,.14,s*2.14,1.41,-1.49),trim);
    }
    // A second display faces the outside of the market circle.
    for(let i=0;i<7;i++){
      const size=.3+.28*(1+Math.sin(k*6+i*1.14));
      glow.add(box(.126,size,.043,(i-3)*.33,1.59,-1.456),i%3?accent:cyan,1.5);
    }
    for (const s of sides) glow.add(box(3.87,.042,.04,0,1.56+s*.79,-1.456),accent,1.45);
    paint.add(box(4.74,.32,3.48,0,2.81,0),hull);
    metal.add(box(4.94,.135,3.64,0,3.02,0),trim);
    glow.add(box(4.78,.075,3.55,0,2.92,0),accent,1.7);
    glow.add(box(3.8,.06,.14,0,2.61,.35),amber,1.49);
    for(let i=-2;i<=2;i++){
      glow.add(box(.31,.08,.05,i*.73,2.23,-1.18),accent,1.5);
    }
    for(const s of sides) {
      metal.add(beam(point(s*1.8,3.1,0),point(s*2.68,3.42,0),.073,6),trim);
      glow.add(beam(point(s*1.8,3.18,0),point(s*2.68,3.5,0),.03,5),accent,1.75);
    }
  }

  function lodge({paint,metal,glow},central=false) {
    const accent=central ? pink : cyan;
    paint.add(box(6.9,.35,6.31,0,.12,0),trim);
    paint.add(box(6.36,3.36,5.98,0,1.83,0),hull);
    for(const s of sides){
      // Narrow warm slats break up the large panes on all four elevations.
      for (const edge of [1,-1]) {
        const x=s*1.96, z=edge*3;
        glow.add(box(1.9,1.72,.04,x,1.91,z),central?0xf3a767:0xf7bd88,1.06);
        for(let i=-2;i<=2;i++)metal.add(box(.057,1.84,.08,x+i*.45,1.91,z+.042*edge),glass);
        metal.add(box(2,.074,.105,x,1.72,z+.042*edge),trim);
        metal.add(box(.25,3.35,.2,s*3.14,1.85,z),trim);
        glow.add(box(.054,2.84,.04,s*3.14,1.8,z+.114*edge),accent,1.85);
      }
      glow.add(box(.055,1.51,4.9,s*3.18,1.78,0),0xffbd8b,1.02);
      for (let j=-4;j<=4;j++) metal.add(box(.105,1.63,.072,s*3.22,1.8,j*.58),glass);
      paint.add(box(.27,.86,5.18,3.31*s,1,0),glass);
      glow.add(box(.056,.11,5.18,3.46*s,1.12,0),accent,1.38);
    }
    metal.add(box(1.43,2.6,.27,0,1.46,3.11),glass);
    for(const s of sides) {
      glow.add(box(.045,2.46,.048,.63*s,1.57,3.26),cyan,1.85);
      paint.add(box(.44,3.52,.62,3.47*s,1.91,.16,0,0,s*.11),trim);
    }
    paint.add(box(7.28,.4,6.76,0,3.48,0),hull);
    glow.add(box(7.34,.061,6.82,0,3.6,0),accent,1.9);
    paint.add(box(7.64,.18,7.18,0,3.79,0),trim);
    metal.add(box(5.32,1.08,4.54,0,4.26,-.17),glass);
    for(let i=-5;i<=5;i++)glow.add(box(.29,.55,.064,i*.448,4.34,2.13),i%3 ? 0x79deff : amber,1.2);
    paint.add(box(5.98,.26,5.29,0,4.97,-.17),hull);
    glow.add(box(6.02,.058,5.33,0,4.95,-.17),pink,1.63);
    metal.add(box(6.09,.085,5.44,0,5.15,-.17),white);
    for(let i=-1;i<=1;i++) {
      const height=1.48+i*.53;
      metal.add(post(.039,.082,height,-1.87+i*.34,5.12+height*.5,-1,6),glass);
      glow.add(ball(.072,-1.87+i*.34,5.12+height,-1,8,5),pink,2.6);
    }
    if(central) {
      metal.add(post(.7,1.54,.62,0,5.48,0,16),glass);
      glow.add(ring(1.3,.062,0,6.69,0,32,5),pink,2.3);
      glow.add(ring(.79,.054,0,6.69,0,24,5),cyan,2.05);
      glow.add(ball(.27,0,6.69,0,12,7),amber,2.25);
    }
  }
  function hearth({paint,metal,glow}) {
    paint.add(post(1.4,1.55,.54,0,.27,0,12),hull);
    metal.add(post(1.53,1.36,.16,0,.61,0,12),trim);
    for(const y of [.3,.62])glow.add(ring(1.43,.047,0,0,0,24,5).rotateX(half).translate(0,y,0),y<.5?pink:amber,2);
    for(let j=0;j<12;j++){
      const a=Math.PI*j/6;
      metal.add(beam(point(1.34*Math.sin(a),.57,1.34*Math.cos(a)),point(.91*Math.sin(a),1.19,.91*Math.cos(a)),.064,6),trim);
    }
    glow.add(ring(.91,.04,0,0,0,24,5).rotateX(half).translate(0,1.16,0),amber,1.74);
  }
  function bench({paint,metal,glow}) {
    paint.add(box(2.26,.14,.53,0,.44,0),trim);
    glow.add(box(2.18,.042,.54,0,.354,0),cyan,1.6);
    for(const s of sides)metal.add(box(.19,.36,.52,.82*s,.18,0),hull);
  }
  function lamp({metal,glow}) {
    metal.add(post(.116,.19,5.26,0,2.63,0,8),hull);
    glow.add(post(.127,.127,.97,0,4.85,0,8),cyan,1.75);
    glow.add(ring(.34,.045,0,0,0,16,6).rotateX(half).translate(0,4.19,0),pink,1.98);
  }
  return {shop,booth,lodge,bench,lamp,hearth};
}
