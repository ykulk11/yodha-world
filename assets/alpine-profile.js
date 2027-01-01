// The snow mesh, the steerable sled, and footsteps all use one surface.
// Distances on the run are metres along the horizontal centre line. A
// positive cross-track coordinate is the rider's right, facing downhill.
const { sin, cos, PI, hypot, abs, min, max } = Math;
const clamp = (x, lo = 0, hi = 1) => min(hi, max(lo, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const span = 5.6;
const segments = 320;
const masks = [[.29, 2.3],[.65, -2.5]];

function makeCourse(peak) {
  const angle = peak.a + PI;
  const path = [];
  let length = 0;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const phi = angle + (t-1)*PI*2.59 - .143;
    const r = 16 + 36*t + sin(PI*t)*(3.9*sin(t*PI*6-.64) + 1.38*sin(t*PI*12));
    const x = peak.x + r*sin(phi), z = peak.z + r*cos(phi);
    const previous = path[i-1];
    if (previous) length += hypot(x - previous.x, z - previous.z);
    path.push({x, z, d: length});
  }
  for (let i = 0; i <= segments; i++) {
    const p = path[i], a = path[max(i-1,0)], b = path[min(i+1,segments)];
    const scale = 1 / hypot(b.x-a.x,b.z-a.z);
    p.dx = (b.x-a.x)*scale;
    p.dz = (b.z-a.z)*scale;
    p.yaw = Math.atan2(p.dx,p.dz);
  }
  // A sloped start, a long fast centre and a flat runout. The small
  // variations in pitch produce real changes in momentum under gravity.
  function height(d) {
    const t = clamp(d / length);
    const roll = 1.85*sin(PI*5*t)*sin(PI*t) + .88*sin(PI*10*t)*sin(PI*t);
    return .145 + (74*(1-t) + roll)*(1-ease(.79,.997,t));
  }
  function bank(d, x) {
    const t = d / length;
    let snow = (.7*(x/span)**2 + .64*(x/span)**6 - x*.095)*(1-ease(.85,.997,t));
    for (const [mark, center] of masks) {
      const at = d - mark*length;
      if (at > -6 && at < 1.5) {
        snow += 1.08 * ease(-6, .08, at) * (1-ease(.08,1.5,at))
          * (1-ease(1.14,2.03,abs(x-center)));
      }
    }
    return snow;
  }
  for (const p of path) p.y = height(p.d);
  function sample(s, side=0) {
    const d = clamp(s, 0, length);
    let i=0, j=segments;
    while (i+1<j) {
      const k = (i+j) >> 1;
      if (path[k].d<d) i=k;
      else j=k;
    }
    const a=path[i], b=path[j], t=(d-a.d)/(b.d-a.d);
    const dx=mix(a.dx,b.dx,t), dz=mix(a.dz,b.dz,t);
    const ext = s - d;
    return {x:mix(a.x,b.x,t)-side*dz+dx*ext, z:mix(a.z,b.z,t)+side*dx+dz*ext,
      y:height(d)+bank(d,side), yaw:Math.atan2(dx,dz), dx,dz};
  }

  // Bucket nearby segments once. This keeps collision queries local even
  // when the sea, camera and props sample the terrain on the same frame.
  const cells = new Map();
  const bin = x=>Math.floor(x/10);
  for (let i=0;i<segments;i++) {
    const a=path[i], b=path[i+1];
    for(let x=bin(min(a.x,b.x)-12);x<=bin(max(a.x,b.x)+12);x++)
      for(let z=bin(min(a.z,b.z)-12);z<=bin(max(a.z,b.z)+12);z++){
        const k=x*64+z;
        if(!cells.has(k)) cells.set(k,[]);
        cells.get(k).push(i);
      }
  }
  function nearest(x,z) {
    let dist2=144, distance=0, side=0;
    const list=cells.get(bin(x)*64+bin(z));
    if (!list) return null;
    for (const i of list) {
      const a=path[i], b=path[i+1];
      const dx=b.x-a.x, dz=b.z-a.z;
      const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz));
      const ox=x-a.x-dx*t, oz=z-a.z-dz*t;
      const sq=ox*ox+oz*oz;
      if (sq>=dist2) continue;
      dist2=sq; distance=mix(a.d,b.d,t);
      side=oz*a.dx-ox*a.dz;
    }
    if (dist2>=144) return null;
    const dist=Math.sqrt(dist2);
    return {dist,d:distance,side,deck:height(distance)+bank(distance,clamp(side,-span,span))};
  }
  const base = { x: peak.x+54*sin(angle), z: peak.z+54*cos(angle) };
  return {peak,path,base,angle,sample,nearest,height,bank,length,span,ramps:masks};
}

export function sculptPeak(terrain, peak) {
  const track = makeCourse(peak);
  const {half,step,n,H}=terrain;
  const {nearest,base}=track;
  for(let i=0;i<n;i++) {
    const z = i*step-half, oz=z-peak.z;
    if(abs(oz)>63) continue;
    for(let j=0;j<n;j++){
      const x=j*step-half, ox=x-peak.x;
      const r=hypot(ox,oz);
      if (r>=63) continue;
      const p=Math.atan2(ox,oz);
      const ridge=sin(5*p+1.31) + .76*sin(9*p-r*.25) + .44*cos(16*p);
      const rough=sin((x+z)*.78)+.8*sin(z*2.6)*cos(x*.93);
      const noise=(4.4*ridge+1.5*rough)*ease(0,12,r);
      let surface=max(0,96 - 1.19*r - .013*r*r+noise);
      const near=nearest(x,z);
      if(near) {
        // Lower the rock below the engineered ice. Light escapes from
        // beneath the two cantilevered stretches where it crosses gullies.
        const t=near.d/track.length;
        const gap=9*(ease(.144,.177,t)-ease(.202,.24,t)) +
          12*(ease(.494,.54,t)-ease(.601,.636,t));
        const channel=near.deck - .79 - gap;
        surface=mix(channel,surface,ease(6.28,11,near.dist));
      }
      surface=mix(surface,H[i*n+j],ease(55,63,r));
      surface*=ease(4.5,9,hypot(x-base.x,z-base.z));
      H[i*n+j]=max(-.04,surface);
    }
  }
  const at=terrain.at;
  // Match the rider and the walking camera to the same banked ribbon.
  track.floor=(x,z)=>{
    const floor=at(x,z);
    if(abs(x-peak.x)>63||abs(z-peak.z)>63) return floor;
    const q=nearest(x,z);
    return q && q.dist < span+.5 ? max(floor,q.deck) : floor;
  };
  terrain.course=track;
  return terrain;
}
