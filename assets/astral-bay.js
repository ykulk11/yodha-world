import { arenaFacade, arenaHeight, breakwater } from "./arena-scale.js";
import { winterRadius, beacon, telescope, houses, skyline } from "./winter-coast.js";

// From the observation deck, the shipping lane looks out between the outer
// breakwaters. The surfaces, windows and navigation lights share one mesh.
const { sin, cos, PI } = Math;
const tau = PI * 2;
const ink = [0.014, 0.019, 0.068],
  glass = [0.036, 0.067, 0.16],
  steel = [0.093, 0.141, 0.245],
  gold = [2.9, 1.19, 0.26],
  ice = [0.22, 1.58, 2.3],
  coral = [3.6, 0.22, 0.23];

export const bay = { x: -1210, z: 510 };

// Radii include the stone footings. The left and right groups frame the
// sun, with a clear channel through the middle for ships.
const wards = [
  [-259, -148, 37, 112, ice],
  [-239, -236, 41, 148, gold],
  [-53, -303, 40, 120, coral],
  [44, -247, 46, 164, ice],
  [134, -209, 37, 115, gold],
  [203, -131, 40, 127, coral],
];

// A second, distant skyline seen from the express lift and the summit.
// Wide gaps between the islets keep the open route under the sunset clear.
const outerBay = [
  [-984,-479,122,472,gold],[-1012,-828,136,676,coral],
  [-777,-1088,146,743,gold],[-490,-1165,98,582,ice],
  [-133,-1210,111,695,coral],[151,-1130,136,612,ice],
  [338,-884,116,521,gold],[512,-623,92,372,coral],
  [-653,-584,73,370,ice],[296,-469,68,258,ice],
];

// Mirror the actual waterfront landmarks without a second scene render.
// Each light has a world position, half-width, height and linear RGB tint.
export const harbourLights = [
  [beacon.x,beacon.z,3,24,[1.7,.055,.42]],
  [telescope.x,telescope.z,4,18,[.03,.93,1.4]],
  [0,0,12,51,[.23,1.35,2.38]],
  ...skyline.filter(t=>t.z>0 && Math.abs(t.x)<.4*t.z).map(
    ({x,z,width,height,tint}) => [x,z,width*.54,height,tint],
  ),
];
export const arenaLights = [
  [bay.x,bay.z,28,arenaHeight,gold],
  ...wards.map(([x,z,r,h,accent]) => [bay.x+x,bay.z+z,r*.58,h,accent]),
];

function cityMesh(T) {
  const positions = [], colors = [], panes = [], indices = [];
  const vertex = (p, color, u = 0, v = 0, key = 0) => {
    positions.push(...p);
    colors.push(...color);
    panes.push(u, v, key);
  };

  // The facade coordinate runs in windows rather than metres so that
  // columns still line up on the narrowing upper floors of a tower.
  function drum(x, z, y, height, base, top, color, sides = 8, key = 0, yaw = 0, pitch = 2.47) {
    const width = Math.max(2, Math.floor(1.17 * base * sin(PI / sides)));
    const topCenter = positions.length / 3;
    vertex([x, y + height, z], color);
    for (let i = 0; i < sides; i++) {
      const a = yaw + i * tau / sides, b = a + tau / sides;
      const shade = 0.73 + 0.27 * cos(a + 0.85);
      const tint = color.map(c => c * shade);
      const n = positions.length / 3;
      const id = key && key + i * 1.743;
      const A = [x + top * sin(a), y + height, z + top * cos(a)];
      const B = [x + top * sin(b), y + height, z + top * cos(b)];
      vertex([x + base * sin(a), y, z + base * cos(a)], tint, 0, 0, id);
      vertex([x + base * sin(b), y, z + base * cos(b)], tint, width, 0, id);
      vertex(B, tint, width, height / pitch, id);
      vertex(A, tint, 0, height / pitch, id);
      vertex(A, color);
      vertex(B, color);
      indices.push(n, n+1, n+2, n+2, n+3, n, topCenter, n+4, n+5);
    }
  }

  // Four-sided girders double as lit paths across the two high bridges.
  function beam(start, end, w, color) {
    const a = new T.Vector3(...start), b = new T.Vector3(...end);
    const axis = b.clone().sub(a).normalize();
    const dx = new T.Vector3(-axis.z, 0, axis.x).normalize();
    if (!dx.lengthSq()) dx.set(1, 0, 0);
    const dy = dx.clone().cross(axis);
    const n = positions.length / 3;
    for (let i = 0; i < 4; i++) {
      const p = dx.clone().multiplyScalar(w * (i < 2 ? 1 : -1))
        .addScaledVector(dy, w * (i === 0 || i === 3 ? 1 : -1));
      vertex(a.clone().add(p).toArray(), color);
      vertex(b.clone().add(p).toArray(), color);
      const u = n + 2 * i, v = n + 2 * ((i + 1) % 4);
      indices.push(u, v, u+1, u+1, v, v+1);
    }
  }
  function coast(outline, color) {
    const base = positions.length / 3;
    const edges = outline.map(([x,z]) => new T.Vector2(x,z));
    for (const [x,z] of outline) {
      vertex([x,0,z],color);
      vertex([x,-2.5,z],steel);
    }
    for (let i = 0; i < outline.length; i++) {
      const a = base + 2*i, b = base + 2*((i+1)%outline.length);
      indices.push(a+1,b+1,b, b,a,a+1);
    }
    for (const [a,b,c] of T.ShapeUtils.triangulateShape(edges, []))
      indices.push(base+2*a,base+2*c,base+2*b);
  }
  function finish(name) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute("tint", new T.Float32BufferAttribute(colors,3));
    geometry.setAttribute("pane", new T.Float32BufferAttribute(panes,3));
    geometry.setIndex(indices);
    geometry.computeBoundingSphere();
    const mesh = new T.Mesh(geometry, new T.ShaderMaterial({
      vertexShader: `
        attribute vec3 tint;
        attribute vec3 pane;
        varying vec3 vTint, vPane;
        varying float vHaze;
        void main(){
          vec4 eye=modelViewMatrix*vec4(position,1.);
          vPane=pane;
          vTint=tint;
          vHaze=smoothstep(125.,2180.,length(eye.xyz));
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader: `
        varying vec3 vTint, vPane;
        varying float vHaze;
        float hash(vec2 p){
          vec3 q=fract(p.xyx*.1031);
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        void main(){
          vec3 c=vTint;
          vec2 footprint=fwidth(vPane.xy);
          if(vPane.z>.1){
            vec2 coord=vPane.xy;
            vec2 edge=abs(fract(coord)-.5);
            vec2 glass=1.-smoothstep(vec2(.29,.16)-.5*footprint, vec2(.37,.24)+.5*footprint, edge);
            float key=vPane.z;
            float light=hash(floor(coord)+key);
            float row=hash(vec2(key,floor(coord.y)));
            vec3 lamp=mix(vec3(.22,.68,1.19),vec3(1.21,.59,.14),smoothstep(.2,.8,row));
            float lamps=glass.x*glass.y*smoothstep(.43,.67,light)*(.52+.8*row);
            // Gradually integrate subpixel panes into the facade at distance.
            float far=smoothstep(.42,1.24,max(footprint.x,footprint.y));
            c+=lamp*mix(lamps,.074,far);
          }
          c=mix(c,vec3(.061,.088,.193),vHaze*.62);
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    mesh.name = name;
    return mesh;
  }
  return { drum, beam, coast, finish };
}

export function buildBay(T, site, group, colliders, shores) {
  const { drum, beam, finish } = cityMesh(T);
  let id = 0;
  function tower(x, z, h, r, accent, signature = false) {
    const n = ++id;
    const sides = signature ? 8 : [4, 6, 8][n % 3];
    const yaw = n % 2 ? PI / sides : 0;
    const floor = (y, height, base, top, color, windows = false) =>
      drum(x, z, y, height, base*r, top*r, color, sides, windows ? n * 2.49 : 0, yaw);
    floor(1, 4, 1.22, 1.14, steel);
    floor(5, h-5, 1, .83, [ink,glass,glass,steel][n%4], true);
    floor(h-.75, .84, .92, .92, accent);
    floor(h, 2.3, .88, .73, ink);
    floor(h+2.3, 3.9, .59, .45, glass);
    if (signature) {
      // Stepped lantern crown and slender diagonal fins.
      for (let i = 0; i < 3; i++) {
        const y = h+2+i*5.7, w = .93-i*.21;
        floor(y, 4.8, w, w*.76, ink, true);
        floor(y+4.8, .9, w, w*.83, accent);
      }
      floor(h+19, 11, .13, .036, steel);
      floor(h+30, 1.2, .048, .048, coral);
      for (let i = 0; i < 4; i++) {
        const a = PI*.5*i + yaw;
        const at = (d,y) => [x+r*d*sin(a),y,z+r*d*cos(a)];
        beam(at(1.14,5),at(.87,h+5),.63,steel);
        beam(at(1.2,5),at(.93,h+5),.24,accent);
      }
    } else if (n%3 === 0) {
      floor(h+6, 6.6, .079, .052, steel);
      floor(h+12.6, .96, .064, .064, coral);
    }
  }

  // The inner ring sits beneath the scope. Retain the old breakwater
  // footprints and collisions when replacing its unlit towers.
  for (let i = 0; i < 23; i++) {
    const a = (i-11)*.129, d = breakwater+9*cos(3.4*i);
    tower(d*sin(a), -d*cos(a), 15+21*(1+sin(9.6*i)), 5.6, i%2 ? ice : gold);
  }
  for (const [i, [x,z,r,h,accent]] of wards.entries()) {
    colliders.push({type:"circle", x:site.x+x, z:site.z+z, r:r+1});
    shores.push({x:site.x+x, z:site.z+z, r});
    drum(x,z,-3,4.4,r+1,r,ink,20);
    drum(x,z,.4,.44,r+.4,r+.4,accent,20);
    drum(x,z,1.2,.8,r,r,steel,20);
    tower(x,z,h,13.3,accent,true);
    for (let j = 0; j < 9; j++) {
      const a = j*tau/9+i*.49, d = r-10;
      const height = h*(.28+.54*(.5+.5*sin(7*i+9.2*j)));
      tower(x+d*sin(a),z+d*cos(a),height,6.5+1.4*cos(j),j%3 ? accent : gold);
    }
  }

  for(const [i,[x,z,r,h,tint]] of outerBay.entries()){
    colliders.push({type:"circle", x:site.x+x, z:site.z+z, r:r+1});
    shores.push({x:site.x+x, z:site.z+z, r});
    drum(x,z,-3,6,r+1,r,ink,24);
    drum(x,z,1,.92,r+.37,r+.37,tint,24);
    drum(x,z,3,2,r,r*.94,steel,24);
    tower(x,z,h,r*.245,tint,true);
    for(let j=0;j<12;j++){
      const a=j*tau/12+i*.39, d=(j%2?.77:.57)*r;
      const height=h*(.33+.5*(.5+.5*sin(19.1*i+12.92*j)));
      tower(x+d*sin(a),z+d*cos(a),height,r*(.12+.023*cos(j)),j%3?tint:gold,j===i);
    }
  }
  for(const [a,b] of [[0,1],[1,2],[2,3],[4,5],[5,6],[6,7],[1,8],[7,9]]){
    const [x,z,,,tint]=outerBay[a],[u,v]=outerBay[b];
    const at=(t,y)=>[x+(u-x)*t,y,z+(v-z)*t];
    beam(at(0,71),at(1,71),6.3,ink);
    beam(at(0,75),at(1,75),1.36,tint);
    const wire=t=>at(t,81+76*(2*t-1)**2);
    for(let j=0;j<20;j++){
      beam(wire(j/20),wire((j+1)/20),1.25,gold);
      if(j%2)beam(wire(j/20),at(j/20,75),.88,steel);
    }
  }
  // Suspension spans leave the central waterway and the space below
  // their decks open. Hulls can pass beneath without invisible barriers.
  for (const [a,b] of [[0,1],[2,3],[4,5]]) {
    const [x,z,,,accent] = wards[a], [u,v] = wards[b];
    const point = (t,y) => [x+(u-x)*t,y,z+(v-z)*t];
    beam(point(0,43),point(1,43),1.78,ink);
    beam(point(0,45),point(1,45),.6,accent);
    const wire = t => point(t,51+38*(2*t-1)**2);
    for (let i=0; i<18; i++) {
      const t=i/18;
      beam(wire(t),wire(t+1/18),.37,gold);
      if (i % 2 === 1) beam(wire(t),point(t,45),.24,steel);
    }
  }
  group.add(finish("Breakwater city"));
  const skyline=cityMesh(T);
  arenaFacade(skyline);
  group.add(skyline.finish("Heavens Arena • 251 storeys"));

}

// The main island's detailed mesh is culled outside the strait. Keep its
// real shore, skyline and beacon lights on the horizon in one draw call.
export function distantHarbour(T, scene) {
  const world = scene.getObjectByName("world-root");
  if (!world) return () => {};
  const { drum, beam, coast, finish } = cityMesh(T);
  const snow = [.38,.51,.71], pine = [.012,.072,.095], pink = [2.9,.095,.94];
  const mouth = Math.atan2(54,226), edge = [];
  for (let i=0; i<=144; i++) {
    const angle = mouth + i*(tau-2*mouth)/144;
    const radius = winterRadius(angle);
    edge.push([radius*sin(angle),radius*cos(angle)]);
    if (i%2 && radius>150) {
      const r=radius-9-6*sin(i);
      drum(r*sin(angle),r*cos(angle),0,8+4*cos(4*i),3.7,.1,pine,5);
    }
  }
  edge.push([-30,104],[30,104]);
  coast(edge,snow);
  drum(103.45,-142.4,0,45,47,7,snow,9);
  drum(0,0,0,15,14,4,glass,18);
  for(let i=0;i<9;i++) {
    const r=j=>13.1*Math.sqrt(Math.max(0,1-(j/4.5-1)**2));
    drum(0,0,20.9+i*2.91,2.91,r(i),r(i+1),[.04,.64,1.27],18);
  }
  for(const side of [-1,1]){
    const p=t=>[21*cos(t),34+side*8*cos(t)+2*sin(t),21*sin(t)];
    for(let i=0;i<36;i++)beam(p(tau*i/36),p(tau*(i+1)/36),.28,side>0?gold:ice);
  }
  for (const holder of world.children) {
    const proxy = holder.children.find(m=>m.userData.slot);
    if (!proxy) continue;
    const {height, radiusTop:r} = proxy.geometry.parameters;
    const {x,z} = holder.position;
    drum(x,z,0,height,r,r*.66,steel,8,1);
    drum(x,z,height,1.2,r*.73,r*.73,gold,8);
  }
  for (const [i, {x,z,height,width,depth,yaw,tint,profile}] of skyline.entries()) {
    const neon = new T.Color(tint).multiplyScalar(2.4).toArray();
    const r = Math.hypot(width,depth)*.5;
    const a = yaw+PI/4;
    drum(x,z,0,height,r,r,ink,4,1+i,a);
    drum(x,z,height,1.5,r,r,neon,4,0,a);
    if (profile === "needle") drum(x,z,height+1,11,1.4,.32,neon,5);
    if (profile === "blade") {
      const u=x+r*sin(a), v=z+r*cos(a);
      beam([u,2,v],[u,height+4,v],.63,neon);
    }
  }
  for (const [i, {x,z,eaves,width,yaw}] of houses.entries()) {
    drum(x,z,0,eaves,width*.65,width*.65,glass,4,0,yaw+PI/4);
    drum(x,z,eaves,1.75,width*.67,2,i%2 ? pink : ice,4,0,yaw+PI/4);
  }
  for (const [i, {x,z,r}] of [beacon, telescope].entries()) {
    const h=i ? 15 : 24;
    drum(x,z,0,h,r,r*.57,steel,8);
    drum(x,z,h,2.5,r*.73,r*.68,i ? ice : pink,8);
  }
  for (let i=0; i<8; i++) {
    const z = 110+16*i, x = 32+.2*(z-104);
    for (const s of [-1,1]) drum(s*x,z,0,2,.97,.97,i%2 ? pink : ice,4);
  }
  const harbour = finish("Distant Winter Harbour");
  harbour.visible = false;
  scene.add(harbour);
  return () => { harbour.visible = !world.visible; };
}
