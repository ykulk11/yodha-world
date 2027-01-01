// Metres in the same coordinate frame as the player and the harbour.
// Floor 1 is the ground plane. The mast and its half-buried beacon take
// the remaining 21.98 m above the walkable deck on the 251st storey.
export const arenaHeight = 991;
export const skyDeck = arenaHeight - 21.98;
export const floorPitch = skyDeck / 250;
export const dojoFloor = floorPitch * 199;
export const bayRadius = 74;
export const breakwater = 103;
export const liftAxis = 47.5;
export const floorNumber = (y) => Math.max(1, Math.min(251, Math.round(y/floorPitch)+1));

// Elevate a whole detailed outer shell as one unit. The interior layer
// already uses local coordinates and is moved by the floor plan itself.
export function aboveGround(k, offset) {
  const shifted = ([x,y,z]) => [x,y+offset,z];
  return {
    box: (x,y,z,...args) => k.box(x,y+offset,z,...args),
    cyl: (x,y,z,...args) => k.cyl(x,y+offset,z,...args),
    rod: (a,b,...args) => k.rod(shifted(a),shifted(b),...args),
  };
}

const {sin,cos,PI}=Math;
const turn=2*PI;
const ivory=[.9,.79,.61], copper=[.74,.32,.11], brass=[1.86,.94,.23],
  iron=[.082,.123,.147], etch=[.021,.059,.11], ice=[.58,1.72,2.25],
  darkRed=[.37,.021,.034], glass=[.027,.115,.185], stone=[.44,.55,.61];
const tiers = [
  // Storey at each change in section, lower and upper shaft radius, balcony radius.
  [4, 37.2, 34.5, 42],
  [32, 33, 31.7, 39],
  [55, 30.9, 29.2, 38.5],
  [87, 27.8, 27.8, 34.5],
  [101, 26.8, 25.1, 32.5],
  [133, 24.5, 22.7, 30],
  [151, 22.6, 21.5, 26],
  [178, 20.7, 18.1, 22.3],
  [200, 17.6, 16, 23.1],
  [222, 14.72, 13.21, 18.8],
  [239, 12.92, 9.9, 11.1],
];
const h=floor=>(floor-1)*floorPitch;

// East lift follows two uninterrupted steel rails. The outer track tapers
// towards the crown, staying clear of each cantilevered spectator gallery.
export const shaftAt = y => liftAxis - 33 * (y/skyDeck)**1.53;
export function arenaFacade({drum,beam}) {
  const radial = (a,r,y) => [r*sin(a),y,r*cos(a)];
  for(let i=0;i<tiers.length;i++){
    const [floor,bottom,top,lip]=tiers[i];
    const stop=tiers[i+1]?.[0]??251;
    const lo=h(floor)+(floor===200 ? 7.68:0);
    const hi=h(stop),rim=hi-floorPitch;
    const band=(y1,y2,r1,r2,c)=>drum(0,0,y1,y2-y1,r1,r2,c,24,0,PI/24);
    drum(0,0,lo,rim-lo,bottom,top,i%3 ? glass:etch,24,71+i*3.9,PI/24,floorPitch);
    for(let j=0;j<24;j++){
      const a=(j+.5)*turn/24;
      const w=j%3===1 ? .97 : .36;
      beam(radial(a,bottom,lo),radial(a,top,rim),w, j%3===1?ivory:stone);
      if(j%3===1){
        beam(radial(a,bottom+w,lo),radial(a,top+w,rim),.17,copper);
        // Eight buttresses splay out to support a loft above the glazing.
        beam(radial(a,top+.4,rim-9.6),radial(a,lip-.16,rim+2),.64,stone);
        beam(radial(a,top+.61,rim-9.5),radial(a,lip+.03,rim+2.1),.17,brass);
      }
    }
    for(let f=floor+(floor===200?3:1);f<stop-1;f++){
      const y=h(f), r=bottom+(top-bottom)*(y-lo)/(rim-lo)+.052;
      // Separated slender horizontal slabs let individual floors read at
      // close range on the way up. Window rows share the same datum.
      const heavy=f%5===0;
      band(y-(heavy?.31:.115),y+.1,r+(heavy?.3:0),r+(heavy?.3:0),heavy?stone:iron);
    }
    band(rim, rim+.96,top,lip-.73,stone);
    band(rim+.96,rim+1.34,lip-.71,lip,ivory);
    band(rim+1.34,rim+1.56,lip,lip,brass);
    band(rim+1.56,hi-.65,lip-.28,lip-.28,darkRed);
    band(hi-.65,hi-.38,lip,lip,brass);
    band(hi-.38,hi,lip,lip-.12,ivory);
    for(let j=0;j<24;j++){
      const a=(j+.5)*turn/24;
      beam(radial(a,lip-.14,rim+1.5),radial(a,lip-.14,hi-.26),.23,copper);
    }
  }
  // The columns of the main entrance also carry the first cantilever.
  drum(0,0,10.91,h(4)-10.91,41,37.2,ivory,32);
  drum(0,0,10.5,.49,41,41,iron,32);
  drum(0,0,10.29,.27,41.07,41.07,brass,32);
  for (let i=0;i<32;i++) {
    const a=turn*(i+.5)/32;
    beam(radial(a,17,9.91),radial(a,41,10.26),.18,iron);
    if(i%2===0)beam(radial(a,18,9.72),radial(a,40,10.01),.054,brass);
  }
  // Two cars can pass on the east face. Cables hug a gentle curve, with
  // cross ties to the tower at each service floor.
  for(let n=0;n<80;n++) {
    const y=n*skyDeck/80,y2=(n+1)*skyDeck/80;
    for(let side of [-1,1]){
      const z=side*1.62;
      beam([shaftAt(y)-2.46,y,z],[shaftAt(y2)-2.46,y2,z],.22,iron);
      beam([shaftAt(y)-2.22,y,z],[shaftAt(y2)-2.22,y2,z],.069,ice);
    }
    if(n%2===1)beam([.42*shaftAt(y),y,0],[shaftAt(y)-2.56,y,0],.41,stone);
  }
  // Bronze lantern at the top. Its tip reaches exactly 991 metres.
  for (const [y1,y2,r1,r2,tint] of [
    [0,3.1,3.72,3.46,stone],[3.1,5.41,3.46,5.12,ivory],
    [5.41,7.2,5.12,5.12,glass],[7.2,7.7,5.34,5.34,brass],
    [7.7,11.2,5.34,1.77,ivory],[11.2,15,1.77,.68,copper],
    [15,21.45,.51,.17,ivory],[21.45,21.98,.29,.21,[3.2,.15,.084]],
  ])drum(0,0,skyDeck+y1,y2-y1,r1,r2,tint,24);
}

// Keep the fighting ring and the size of a seat human. The podium grows
// outwards around those fixed dimensions and stays open to Lantern Row.
export function arenaPodium(k){
  const navy=0x142744,clay=0x942335,bronze=0xc38643,cream=0xffe9b5,stone=0x949995;
  k.cyl(0,10.48,0,41,41,.15,navy,32);
  const column=(x,z,r=2.04)=>{
    k.wall(x,z,2*r,2*r);
    k.cyl(x,5.1,z,r*.78,r*.98,10.2,clay,16);
    for (const y of [.4,1.14,8.78,9.83]) {
      k.cyl(x,y,z,r*1.14,r*1.14,.5,navy,16);
      k.cyl(x,y+.26,z,r*1.17,r*1.17,.085,bronze,16);
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      k.rod([x+.95*r*sin(a),1,z+.95*r*cos(a)],[x+.79*r*sin(a),8.7,z+.79*r*cos(a)],.065,bronze);
    }
  };
  for(let i=0;i<16;i++){
    const a=(i+.5)*turn/16, x=34.2*sin(a),z=34.2*cos(a);
    if(z>12 && x< -14)continue;
    column(x,z);
  }
  for(const side of [-1,1]) {
    column(7.6*side,43,1.01);
    k.box(7.6*side,9.9,43,2.64,1.2,2.64,navy);
    k.box(7.6*side,9.45,43,2.86,.24,2.86,bronze);
    k.box(7.6*side,11.36,43,1.36,2.57,1.36,clay);
    k.cyl(7.6*side,13.45,43,.065,1.52,1.9,bronze,8);
    for(let j=0;j<5;j++){
      const x=7.65*side,z=47+j*5.1;
      k.wall(x,z,1,1);
      k.cyl(x,1.92,z,.1,.17,3.87,navy,8);
      k.cyl(x,.59,z,.47,.62,1.24,stone,8);
      k.cyl(x,3.94,z,.42,.42,1.02,cream,12);
      k.cyl(x,4.69,z,.04,.79,.55,bronze,8);
      k.cyl(x,3.36,z,.51,.51,.19,bronze,8);
      if(j%2===1)k.box(x+side*.9,2.58,z,1.52,2.28,.12,j%4===3 ? clay:navy);
    }
    k.box(side*5.75,.04,45,.13,.012,57,bronze);
    for(let i=0;i<2;i++) k.box(side*(4.86+.23*i),.04,45,.078,.015,57,cream);
    // Exterior lift landing, visible from the eastern court.
    k.wall(46,side*3.5,5.2,1.05);
    k.box(46,4,side*3.5,5.25,8,1.01,navy);
    k.box(43.32,4,side*3.5,.12,7.86,.32,bronze);
  }
  for(let j=0;j<26;j++)k.box(0,.012,19+j*2.14,11.65,.026,2.115,j%2?0x71424d:0x773843);
  k.box(0,9.91,43,20.9,1,2.6,navy);
  k.box(0,9.38,43,21.35,.21,2.76,bronze);
  k.box(0,10.65,43,21.53,.49,2.93,stone);
  k.box(0,11.78,43,14.5,3.12,1.2,navy);
  k.sign("HEAVENS  ARENA",0,11.85,43.68,13.98,2.1,cream,navy);
  k.sign("251 FLOORS   /   991 m",0,9.87,44.33,9,.86,cream,navy);
  k.box(46,7.97,0,5.32,.74,7.65,navy);
  k.wall(47.15,0,3,6.3);
  k.box(46,3.24,0,1.2,6.42,6.18,navy);
  k.sign("EXPRESS LIFT",43.22,7.91,0,6.2,.85,cream,navy,-PI/2);
  k.sign("200   /   251",43.22,6.69,0,5.9,.88,cream,navy,-PI/2);
}
