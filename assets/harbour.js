// The jetty runs north from the arrival point (1, 133) towards the observatory.
// Keep both the model and its interaction in the same coordinate frame.
export const instrument = { x: -1.15, y: 2.12, z: 127.8, radius: 3.15 };
export const office = { x: 3.1, z: 107.05, radius: 3.5 };

const { PI, sin, cos } = Math;
const sides = [-1, 1];
const steel=0x435b75, pine=0x165364, spruce=0x0d233f;
const brass=0xf2b158, bronze=0x577998, cream=0xffedc4;
const pink=0xff4285, aqua=0x5cecff, iron=0x122137;

// Add static parts to the pier's three existing material batches. Even the
// guide lights and the scale on the instrument need no individual draw calls.
export function buildHarbour(pier, { box, post, rod, point, Ring, Sphere }) {
  const { paint, metal, glow, collide } = pier;
  function beam(a, b, r, ink, material = paint) {
    material.add(rod(point(...a), point(...b), r, 6), ink);
  }
  function ball(x, y, z, rx, ry, rz) {
    return new Sphere(1, 8, 5).scale(rx, ry, rz).translate(x, y, z);
  }
  function hoop(x, y, z, radius, gauge, tilt = 0, twist = 0) {
    return new Ring(radius, gauge, 6, 36)
      .rotateX(tilt)
      .rotateZ(twist)
      .translate(x, y, z);
  }

  function harbourOffice() {
    const {x,z}=office;
    collide({ type: "box", x, z, w: 3.28, d: 4.18, rot: 0, tall: true });
    // Passenger information kiosk. A relief of the surrounding islands
    // faces the ship, and the door opens onto the clear pedestrian lane.
    paint.add(box(3.23,2.78,4.12,x,1.39,z),spruce);
    metal.add(box(3.49,.34,4.36,x,.18,z),steel);
    for(const s of sides) {
      const back=z+s*2.1, y=1.59;
      paint.add(box(2.78,1.96,.14,x,y,back),iron);
      glow.add(box(2.59,1.72,.045,x,y,back+s*.078),0x152b4a,1.32);
      for(let i=0;i<9;i++)glow.add(box(.014,1.64,.026,x+(i-4)*.309,y,back+s*.118),0x26566f,1.17);
      for(let i=0;i<6;i++)glow.add(box(2.49,.014,.026,x,y+(i-2.5)*.297,back+s*.118),0x26566f,1.17);
      for(const [dx,dy,r,colour] of [[-.72,.26,.18,pink],[0,-.13,.31,aqua],[.92,.26,.133,aqua],[.7,-.52,.128,brass]]){
        glow.add(hoop(x+dx,y+dy,back+s*.151,r,.026),colour,1.9);
        glow.add(ball(x+dx,y+dy,back+s*.152,.06,.06,.04),colour,2.2);
        glow.add(box(.26,.028,.029,x+dx,y+dy-r-.066,back+s*.153),colour,1.6);
      }
      for(const edge of sides) {
        metal.add(box(.18,2.6,.28,x+edge*1.54,1.59,back),steel);
        glow.add(box(.052,2.02,.046,x+edge*1.54,1.69,back+s*.149),edge<0?aqua:pink,1.8);
      }
      metal.add(box(2.6,.13,.39,x,.66,back+s*.159),steel);
      for(let j=-1;j<=1;j++) {
        glow.add(box(.062,1.51,.83,x+s*1.621,1.64,z+j*1.11),s<0?0x356884:0xffc167,1.12);
      }
      glow.add(box(.058,2.03,.052,x-1.659,1.27,z+.59*s),aqua,1.93);
    }
    paint.add(box(3.86,.38,4.74,x,2.96,z),iron);
    glow.add(box(3.89,.068,4.77,x,3.08,z),aqua,1.86);
    metal.add(box(4.02,.113,4.84,x,3.24,z),steel);
    for(let i=0;i<4;i++) {
      metal.add(box(2.56,.12,.61,x,3.37,z-1.6+i*.93,0,-.13),spruce);
      glow.add(box(2.51,.029,.041,x,3.473,z-1.29+i*.93),i%2?pink:aqua,1.6);
    }
    // A floating navigation pin mirrors the map's position marker.
    const front=z+2.12;
    glow.add(hoop(x,4,front,.464,.053),aqua,2.2);
    glow.add(ball(x,4,front,.141,.141,.14),aqua,2);
    for(const s of sides)beam([x,3.25,front],[x+s*.401,3.77,front],.049,aqua,glow);
  }

  function armillary() {
    const { x, y, z } = instrument;
    collide({ type: "circle", x, z, r: 0.63 });
    paint.add(post(0.69, 0.8, 0.18, x, 0.09, z, 12), spruce);
    metal.add(post(0.6, 0.7, 0.1, x, 0.22, z, 12), brass);
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * PI) / 3;
      beam(
        [x + 0.52 * sin(a), 0.23, z + 0.52 * cos(a)],
        [x, 1.18, z],
        0.07,
        bronze,
        metal,
      );
    }
    paint.add(post(0.13, 0.26, 0.99, x, 0.74, z, 12), pine);
    for (const h of [0.43, 0.78, 1.05, 1.16])
      metal.add(post(0.253, 0.257, 0.052, x, h, z, 12), brass);
    metal.add(hoop(x, y, z, 0.956, 0.055), brass, 1.42);
    metal.add(hoop(x, y, z, 0.82, 0.024, 1.04, -0.44), brass, 1.6);
    metal.add(hoop(x, y, z, 0.813, 0.027, -1.05, 0.38), bronze, 1.65);
    glow.add(hoop(x, y, z, 0.889, 0.012), aqua, 1.9, [0.72, 0, 1.6]);
    for (let i = 0; i < 32; i++) {
      const a = (i * PI) / 16;
      const major = i % 4 === 0;
      const xx = x + sin(a) * 0.962,
        yy = y + cos(a) * 0.962;
      metal.add(
        box(0.035, major ? 0.181 : 0.08, 0.13, xx, yy, z, 0, 0, -a),
        brass,
        1.42,
      );
      if (major)
        glow.add(ball(xx, yy, z + 0.078, 0.035, 0.035, 0.035), cream, 2.2);
    }
    metal.add(post(0.045, 0.086, 0.32, x, y + 1.056, z, 8), brass);
    glow.add(ball(x, y + 1.27, z, 0.085, 0.12, 0.085), aqua, 2.4);
    glow.add(hoop(x, 0.286, z, 0.53, 0.016, PI / 2), aqua, 1.6);
  }

  function moorings() {
    for (const s of sides) {
      const x=s*4.63, tint=s>0?pink:aqua;
      for (let i=0;i<=8;i++) {
        const z=102.5+i*4.375;
        // Keep the water side open by the boarding marker and the compass.
        if(s<0 || (i!==4 && i!==5)){
          const height=i%2===0 ? 1.07 : 1.63;
          metal.add(post(.114,.192,height,x,height/2,z,8),iron);
          glow.add(post(.12,.151,.25,x,height-.21,z,8),tint,2.15);
          metal.add(post(.147,.134,.083,x,height,z,8),steel);
        }
        if(i===8)continue;
        if(s<0){
          metal.add(box(.11,.11,4.38,x,.889,z+2.19),steel);
          glow.add(box(.056,.049,4.38,x,.95,z+2.19),aqua,1.84);
          glow.add(box(.038,.035,4.38,x,.52,z+2.19),aqua,1.24);
        }
        paint.add(box(.41,.041,4.36,s*4.32,.014,z+2.19),spruce);
        glow.add(box(.067,.046,4.31,s*4.21,.043,z+2.19),tint,1.78);
        for(let j=0;j<4;j++) {
          metal.add(box(.12,.044,.3,s*4.39,.04,z+.44+j*.47,.4*s),steel);
          glow.add(box(.068,.04,.19,s*4.39,.067,z+.44+j*.47,.4*s),tint,1.4);
        }
        metal.add(box(.21,.024,4.35,s*1.8,.012,z+2.19),iron);
        glow.add(box(.035,.042,4.22,s*1.8,.026,z+2.19),aqua,1.5);
      }
      for(const z of [104,108,113,127,133,137]) {
        for(let j=0;j<2;j++)beam([0,.049,z+j*.39],[.46*s,.049,z+.29+j*.39],.034,aqua,glow);
      }
    }
  }

  harbourOffice();
  armillary();
  moorings();
}

// Aim just above the traveller when facing the planet or the lift.
// Fade to the regular walking camera when looking away or leaving the path.
export function winterView(position, yaw) {
  const { x, z } = position;
  const ramp = (d) => {
    const t = Math.max(0, Math.min(1, d));
    return t * t * (3 - 2 * t);
  };
  if (z > 22 && Math.abs(x) < 25)
    return (
      ramp((25 - Math.abs(x)) / 17) *
      ramp((z - 22) / 24) *
      ramp((cos(yaw) - 0.38) / 0.5)
    );
  const lift = Math.hypot(x - 72, z + 99);
  return ramp((30 - lift) / 23) * ramp((cos(yaw + 0.63) - 0.35) / 0.55);
}
