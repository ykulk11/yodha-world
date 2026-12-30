import{A as e,At as t,Bt as n,Ft as r,G as i,H as a,J as o,Jt as s,K as c,Kt as l,Mt as u,Qt as d,U as f,Vt as p,W as m,Wt as h,at as g,ct as _,dt as v,en as y,et as b,fn as x,hn as S,jt as C,nn as w,nt as ee,on as T,tt as E,ut as D,yn as te,yt as O,z as ne}from"./main-D9LP5rMj.js";var k=Math.PI,A=2*k,{sin:j,cos:M,abs:N,min:P,max:F}=Math,I=(e,t,n)=>new te(e,t,n),L=1.32,R=-9.86,z=0xfff6df,B=1253683,V=0xe9ac52,H=[m.gold,m.crimson,m.magenta,m.amber,m.lime];function U(e){let t=e.clone();t.vertexColors=!0,t.side=2,t.forceSinglePass=!0;let n=[];function i(e,t,r=1){let i=new _(t).multiplyScalar(r),a=e.attributes.position.count,o=new Float32Array(a*3);for(let e=0;e<a;e++)i.toArray(o,e*3);e.setAttribute(`color`,new E(o,3)),e.deleteAttribute(`uv`),e.index||e.setIndex(Array.from({length:a},(e,t)=>t)),n.push(e)}function a(e,i,a){let o=f(n);n.length=0;let s=a?ne(o,t,a):new r(o,t);return s.name=i,e.add(s),s}return{add:i,finish:a,material:t}}function W(e,t,n){let r=new h(1,1,e,t),{position:i,uv:a}=r.attributes;for(let e=0;e<i.count;e++){let t=n(a.getX(e),a.getY(e));i.setXYZ(e,t.x,t.y,t.z)}return r.computeVertexNormals(),r}function G(e,t,n,r=n,i=8){let a=t.clone().sub(e),o=new D(r,n,a.length(),i);return o.applyQuaternion(new s().setFromUnitVectors(I(0,1,0),a.normalize())),o.translate((e.x+t.x)/2,(e.y+t.y)/2,(e.z+t.z)/2)}function K(e,t,n,r=6){return new S(new g(e),n,t,r)}var q=(e,t)=>Array.from({length:e+1},(n,r)=>t(r/e)),J=(e,t,n,r,a,o,s=0)=>i(new b(e,t,n),[r,a,o],[s,0,0]),Y=(e,t,n,r,i,a=16,o=e)=>new D(e,o,t,a).translate(n,r,i),X=(e,t,n,r,i,a=32)=>new x(e,t,6,a).rotateX(k/2).translate(n,r,i);function re(e){let n=e?512:256,r=2*n,i=new Uint8Array(n*r*4),a=c(74);for(let e=0;e<n;e++){let t=e*8/n,o=Math.floor(t),s=a()*.09+.9+.08*j(4*o);for(let c=0;c<r;c++){let l=A*c/r,u=j(91*t+2*j(l+o)+.7*j(l*3+5*t)),d=t-o<.045||(c+o*r*3/8)%r<r*.003?.25:s+u*.049+a()*.04,f=(c*n+e)*4;i[f]=201*d,i[f+1]=132*d,i[f+2]=79*d,i[f+3]=255}}let o=new v(i,n,r);return o.wrapS=o.wrapT=d,o.colorSpace=y,o.generateMipmaps=!0,o.minFilter=C,o.magFilter=t,o.anisotropy=4,o.needsUpdate=!0,o}var Z=e=>1.94*(1-.44*(P(0,e)/10)**2-(F(0,e)/9)**2.12),Q=e=>.33*(F(0,e)/9)**3+.09*(P(0,e)/10)**4,ie=(e,t)=>I(e*Z(t)*.91,L+Q(t),t);function ae(e){let{group:t,high:n,paint:i,dark:o,gold:s,lights:l}=e,d=n?64:32,f=c(716);for(let e of[-1,1]){for(let t of[!1,!0]){let n=t?e*3.48:0,r=t?-7.25:R,a=t?6.65:9,s=e=>r+(a-r)*e,c=e=>t?.52*(1-.64*(P(0,e)/r)**2-(F(0,e)/a)**2):Z(e),f=t?.66:1,p=[[0,-1.04],[.55,-.82],[.84,-.29],[.94,.13],[.95,.19],[1,.77],[.99,1.16],[.95,1.3],[.91,1.32],t?[0,1.46]:[.865,1.32]],h=(e,r,i,o)=>I(n+e*c(r)*i,f*o+(t?0:Q(r)*F(0,(o-.77)/.55)),r+.52*(F(0,r)/a)**4*F(0,1-N(o)/1.15)),g=t?[-1,1]:[e];for(let e of g){for(let n=0;n<p.length-1;n++){let r=W(d,1,(t,r)=>h(e,s(t),...p[n+r]));n===3?l.add(r,m.cyan,2.15):n<3||t&&n>=7?o.add(r,n<3?795442:B):i.add(r,z)}let n=(n,r)=>{let i=.81+.235*r,a=h(e,n,1.003-(i-.77)/39,i);return a.x+=e*.005,t&&(a.x=u.clamp(a.x,-4,4)),a};for(let e=0;e<7;e++){let r=(t?-6.25:-8.6)+e*(t?1.54:1.94),i=t?1.485:1.87;o.add(W(6,1,(e,t)=>n(r+e*i+.24*t,t)),1520199)}}if(t||e===1){let e=W(1,p.length-1,(e,t)=>h(2*e-1,r,...p[Math.round(t*(p.length-1))]));o.add(e,B)}}let t=(t,n)=>I(e*(Z(t)*.992+.009),1.155+.7*Q(t)+n,t),n=q(d,e=>t(R+18.799999999999997*e,.055*(f()-.5)));s.add(K(n,.032,d*2),m.gold);for(let e of[.1,.34,.61,.81,.93]){let r=n[Math.round(e*d)],i=r.z;s.add(K([r,t(i+.14,-.06),t(i+.25,-.045),t(i+.38,-.16)],.014,8,4),m.gold)}i.add(W(d,1,(t,n)=>{let r=R+18.86*t;return I(e*Z(r)*(.865-.055*n),L+(1-n)*Q(r),r)}),z);for(let t of[-2.8,3.32]){let n=(n,r,i=1)=>I(e*(1.37+2.16*n),1.09-.32*n+.29*j(k*n)+.135*i*M(r),t-1.86*n+(.68-.32*n)*i*j(r));o.add(W(12,12,(e,t)=>n(e,t*A)),B),i.add(W(10,6,(e,t)=>n(e,.16+1.35*t,1.04)),z),l.add(K(q(10,e=>n(e,-.88,1.02)),.019,12),m.cyan,1.7),o.add(G(I(e*1.52,.73,t-2.9),n(.98,k,.4),.145,.077),B),i.add(Y(.245,.13,e*3.48,.965,t-1.86,12,.3),z)}let r=e*3.48;o.add(Y(.15,.11,r,1,4.13,12,.22),B),l.add(Y(.128,.105,r,1.1,4.13),e>0?0xff1529:655209,3.4),o.add(Y(.134,.035,r,1.17,4.13),B)}let p=W(1,d,(e,t)=>{let n=9-18.86*t;return I((e*2-1)*Z(n)*.81,L,n)}),{position:h,uv:g}=p.attributes;for(let e=0;e<h.count;e++)g.setXY(e,h.getX(e)/1.34,h.getZ(e)/4.7);let _=a.matte(m.white,.56).clone();_.map=re(n);let v=new r(p,_);v.name=`Teak`,t.add(v);for(let e=0;e<3;e++){let t=.45+.265*e;i.add(J(1.42-.18*e,.09,.17,0,t,-9.915),z)}o.add(J(.69,.135,.1,0,1.19,-9.9),m.slate),l.add(J(.54,.075,.06,0,1.19,-9.96),m.white,2.6)}function oe(e){let{group:t,high:n,dark:r,metal:i,lights:o}=e,s=U(a.metal(m.white,.26));s.add(J(.115,.045,.32,0,.022,0),m.steel);for(let e of[-1,1])s.add(G(I(0,0,e*.07),I(0,.12,e*.086),.035),m.pearl),s.add(G(I(0,.12,0),I(0,.15,e*.24),.043,.023),m.pearl);let c=U(a.matte(m.white,.31,.54));c.add(Y(.104,.31,0,.155,0,10,.147),B),c.add(Y(.151,.057,0,.3,0,12,.11),V),c.add(Y(.08,.092,0,.615,0,12,.166),B),c.add(Y(.048,.04,0,.67,0),V);for(let e=0;e<4;e++){let t=A*e/4;c.add(Y(.014,.26,.124*j(t),.45,.124*M(t),5),V)}let l=[],u=[];for(let e of[-1,1]){for(let t of[-8.7,-4.4,5.55]){let n=e*(Z(t)*.81-.18);l.push({position:[n,L,t]}),o.add(Y(.117,.25,n,1.77,t,12),0xffbb60,2.65)}for(let t of[-9.36,-3.6,4.38,6.35])u.push({position:[e*(Z(t)*.81-.14),L,t]});for(let t of[[-9.6,-8.15,-7.24],[-4.65,-2.55,-.35,1.9,4.1,6.1,7.28]]){let n=[];for(let a of t){let t=ie(e,a),o=t.clone().add(I(-e*.05,.46,.1));i.add(G(t,o,.027,.018),m.steel),r.add(Y(.046,.085,t.x,t.y,a,8,.065),B),n.push(o)}i.add(K(n,.024,t.length*3),m.pearl)}}c.finish(t,`Lantern cages`,l),s.finish(t,`Mooring cleats`,u);let d=q(120,e=>{let t=5*A*e,n=.074+.235*e;return I(.77+n*M(t),1.345,-7.53+n*j(t))});d.push(I(1.15,1.347,-7.34),I(1.13,1.346,-7.73),I(.75,1.346,-8.01),I(.6,1.346,-8.68),I(.7,1.356,-9.12),I(.83,1.4000000000000001,-9.34)),e.paint.add(K(d,.023,n?256:136,n?7:4),0xe4b97c)}function se(e){let{group:t,high:r,paint:o,dark:s,metal:c,lights:l}=e,u=new n;u.name=`Helm`,u.position.set(0,L,-6.54),t.add(u);let d=-5.59,f=(e,t,n,r,i,a)=>new D(e,t,n,12).scale(i,1,a).translate(0,r,d);s.add(f(.82,1,.14,1.3900000000000001,.63,.42),B),o.add(f(.79,.55,.93,1.84,.65,.4),z),s.add(f(1,.63,.22,2.25,.78,.38),B),l.add(f(1,1,.028,2.373,.78,.38),m.cyan,1.6),s.add(f(.93,1,.08,2.427,.78,.38),2310742);let p=.485;c.add(Y(.195,.14,p,2.535,d,24,.15),V),s.add(Y(.173,.02,p,2.6,d),m.ink),l.add(X(.16,.009,p,2.616,d),m.cyan,2.05);for(let e=0;e<24;e++){let t=A*e/24,n=new b(.008,.012,e%3?.017:.04);l.add(i(n,[p+.13*j(t),2.616,d+.13*M(t)],[0,t,0]),m.pearl,1.7)}for(let e of[-1,1])l.add(G(I(p,2.637,d),I(p+e*.032,2.637,d+e*.12),.028,.002,4),e>0?m.crimson:m.cyan,2.4);c.add(G(I(-.49,2.46,d),I(-.49,2.65,-5.5249999999999995),.025),m.steel),s.add(G(I(-.57,2.65,-5.5249999999999995),I(-.41,2.65,-5.5249999999999995),.048),B);for(let e=0;e<5;e++)l.add(J(.04,.013,.072,-.32+.061*e,2.47,d),e<4?m.cyan:m.gold,1.55);let h=2.451,g=u.position.z+.445;c.add(G(I(0,h,d),I(0,h,g),.105,.066,16),m.steel);let _=U(a.matte(m.white,.32,.41));_.add(new x(.339,.036,8,r?48:28),B),_.add(new x(.304,.008,5,32),V);for(let e=0;e<3;e++){let t=A*e/3;_.add(G(I(0,0,-.035),I(.328*j(t),-.328*M(t),0),.048,.021,6),m.pearl)}_.add(G(I(0,0,-.09),I(0,0,.05),.084,.1,16),V),_.add(J(.052,.081,.081,0,.339,0),m.gold);let v=_.finish(t,`Wheel`);return v.position.set(0,h,g),v.rotation.x=.34,{helm:u,wheel:v}}function ce(e){let{group:t,dark:n,metal:r,high:i}=e,o=U(a.neon(m.white,1)),s=U(a.metal(0xd5dce5,.18)),c=3.1,l=4.6,u=k*c,d=2*l+u,f=[0,l,l+u/3,l+2*u/3,l+u,d],h=I(0,2.85,9.59),g=-.2,v=(e,t,n)=>{let r=P(k,F(0,(e-l)/c)),i=c+t,a=j(r)*i+P(0,e-l,d-l-e);return I(-M(r)*i,a*M(g)-n*j(g),a*j(g)+n*M(g)).multiplyScalar(.18).add(h)};for(let e of[-1,1]){let t=v(e<0?0:d,0,0),i=I(e*.24,1.48,7.94),a=I(e*.17,1.73,t.z);n.add(Y(.14,.21,i.x,1.417,i.z,12,.175),B),n.add(G(i,a,.133,.081),B),r.add(G(i.clone().add(I(0,.1,0)),a,.042),V),n.add(G(a,t,.088,.147),B),n.add(Y(.245,.122,t.x,t.y-.084,t.z,16,.158),m.slate),r.add(X(.222,.022,t.x,t.y-.02,t.z),V)}let y=[],b=i?3:1;for(let e=0;e<4;e++){let t=e===0||e===3?.57:-.57,n=e<2?.72:-.72;for(let r=0;r<=b;r++){let i=k/2*(e+r/b);y.push([t+.38*M(i),n+.38*j(i)])}}let x=y.length;function S(e,t,n,r,i,a){let o=(e,t)=>{let n=y[Math.round(t*x)%x];return v(e,n[0]*i,n[1]*i)};e.add(W(a,x,(e,t)=>o(n+(r-n)*e,t)),t);for(let i of[n,r]){let n=v(i,0,0);e.add(W(1,x,(e,t)=>e?o(i,t):n),t)}}for(let e=0;e<5;e++){let t=f[e]+(e?.1:.95),r=f[e+1]-(e===4?.95:.1),a=e===0||e===4?1:i?10:5;S(s,m.white,t,r,1,a);for(let e=Math.ceil((t+.38)/1.15)*1.15;e<r-.4;e+=1.15)S(n,2435893,e,e+.16,1.065,1);e<4&&S(o,0xd6f3ff,r,r+.2,.81,2);for(let n of[-1,1])o.add(W(a,1,(e,i)=>v(t+.16+e*(r-t-.32),-.36+.37*i,n*1.11)),H[e]),o.add(W(a,1,(e,i)=>v(t+.16+e*(r-t-.32),n*.97,(i-.5)*.42)),H[e])}S(o,new _(1,.16,.24),0,.9,1,1),S(o,new _(.18,.88,1),d-.9,d,1,1);let C=I(0,2.27,9.7);o.add(new p(.087).scale(1,1.55,1).translate(...C.toArray()),m.white,1.6);for(let e of[-1,0,1])o.add(K([v(.45,-.78,0),C.clone().add(I(0,.125*e,.07*e)),v(d-.45,-.78,0)],.008,12,4),m.cyan,.76);return s.finish(t,`Lodestone · chrome`),o.finish(t,`Lodestone · fragments`),o.material}function le(e){return new w({transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,uniforms:{cyan:{value:new _(m.cyan)},boost:e.boost,fade:e.fade},vertexShader:`
      varying vec2 cell;
      varying vec3 N, eye;
      void main(){
        cell = uv;
        vec4 p = modelViewMatrix * vec4(position, 1.);
        N = normalMatrix * normal;
        eye = -p.xyz;
        gl_Position = projectionMatrix * p;
      }`,fragmentShader:`
      uniform vec3 cyan;
      uniform float boost, fade;
      varying vec2 cell;
      varying vec3 N, eye;
      float grid(vec2 st, float width) {
        vec2 px = max(fwidth(st), vec2(.0001));
        vec2 d = abs(fract(st + .5) - .5);
        vec2 line = (1. - smoothstep(vec2(0.), px + width, d))
                  * min(vec2(1.), (width * 2. + .012) / px);
        return max(line.x, line.y);
      }
      void main(){
        float edge = 1. - abs(dot(normalize(N), normalize(eye)));
        float glaze = .5 + .5 * sin(.48 * cell.y - .79 * cell.x + edge * 4.);
        float seams = grid(cell, .019);
        float fine = grid(cell * vec2(4., 3.), .032);
        float bus = grid(cell / vec2(3., 4.), .010);
        vec3 film = mix(vec3(.026,.068,.26), vec3(.012,.38,.47), glaze);
        film += vec3(.18,.16,.35) * edge * edge + cyan * fine * .18;
        film += cyan * (max(seams * 1.38, bus * 2.1) + boost * .18);
        gl_FragColor = vec4(film, fade * (.62 + .15 * edge + .22 * max(seams, bus)));
      }`})}function $(e,t,n,i,o,s){let{high:c,group:l,dark:u,metal:d,lights:p,glass:h}=e,g=new O,_=t*.53;g.position.set(_,L,n),g.name=t<0?`Main wing`:`Fore wing`,l.add(g),u.add(Y(.444,.16,_,1.4000000000000001,n,24,.52),B),d.add(X(.435,.028,_,1.48,n),V),p.add(X(.367,.029,_,1.522,n),m.cyan,1.9);let v=U(a.matte(m.white,.29,.39));v.add(Y(.26,.27,0,.32,0,24,.37),m.slate),v.add(Y(.155,.57,0,.69,0,16,.23),z),v.add(J(.065,.105,.117,0,.317,-.313),m.gold);let y=[],b=c?32:16;function x(e,n){let r=o*(1+.38*n-1.1*n*n),a=o*(.59*n*n-.04*n),s=r*e,c=.155*n;return I(t*(.61*n+s*j(c)+r*.055*j(k*e)),.97+i*n+(.56-1.08*n**4)*e,-a-s*M(c))}function S(e,t,n){v.add(K(q(b,t=>x(e,t)),t,b,c?8:5),n)}S(0,.133,z),S(.034,.061,B),S(.684,.058,m.slate),S(.73,.042,z),S(1,.045,B);for(let[e,n,r]of[[.025,.684,6],[.73,1,2]]){let i=W(c?10:5,b,(t,r)=>x(e+(n-e)*t,r)),a=i.attributes.uv;for(let e=0;e<a.count;e++)a.setXY(e,a.getX(e)*r,a.getY(e)*(t<0?20:16));y.push(i);for(let t of[0,1])v.add(K(q(10,r=>x(e+(n-e)*r,t)),t?.073:.093,10),z)}for(let e of[0,.25,.5,.75,1])v.add(G(x(.68,e),x(.74,e),.049),V);for(let e of[0,.018,.962,.98])v.add(G(x(0,e),x(0,e+.012),.145),e===0||e===.98?V:B);let C=x(0,1);v.add(G(C,C.clone().add(I(0,t<0?1.18:.26,0)),.043,.028),m.slate),v.finish(g,`Rotating mast and spars`);let w=new r(f(y),h);return w.name=`Solar wing and slotted flap`,g.add(w),g.rotation.y=s,{pivot:g,head:C,rest:s}}function ue(e,t,n){let i=W(n?28:14,6,(e,t)=>{let n=.35*(1-N(t*2-1))*e**4;return I(0,1.1-(1-t)*(.93-.37*e)-.19*e,-2.17*e+n)}),a=new w({side:2,forceSinglePass:!0,uniforms:{phase:t.phase,wind:t.wind,motion:t.motion,fade:t.fade},vertexShader:`
      uniform float phase, wind, motion;
      varying vec2 st;
      void main() {
        st = uv;
        vec3 p = position;
        float wave = motion * sin(10. * uv.x - phase + uv.y * .85);
        p.x += uv.x * (.32 + .22 * wave);
        p.y += uv.x * (.075 * wave - .28 * (1. - wind));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,fragmentShader:`
      uniform float fade;
      varying vec2 st;
      float stroke(vec2 p, vec2 a, vec2 b){
        vec2 d = b - a;
        return length(p - a - d * clamp(dot(p-a,d)/dot(d,d),0.,1.));
      }
      void main(){
        vec2 p = (st - vec2(.236, .5)) * vec2(2.17, .84);
        float y = min(stroke(vec2(abs(p.x),p.y),vec2(0.),vec2(.146,.151)),
                      stroke(p,vec2(0.),vec2(0.,-.18)));
        float aa = max(.004, fwidth(p.x) * .55);
        float mark = min(y - .028, abs(length(p) - .282) - .012);
        float edge = min(st.y,1. - st.y);
        vec3 col = mix(vec3(.012,.025,.071),vec3(.035,1.,1.45),1.-smoothstep(.031,.057,edge));
        col = mix(col,vec3(1.45,1.32,1.),1. - smoothstep(-aa,aa,mark));
        gl_FragColor = vec4(col, fade);
      }`}),o=new r(i,a);return o.position.copy(e.head),o.name=`Masthead pennant`,e.pivot.add(o),a}function de({group:t,high:n},i){let a=[];for(let e of[-1,0,1]){let t=e?1.6:3.4,r=e?16.8:22.8;a.push(W(n?8:4,n?28:14,(n,i)=>I(e*3.48+t*(2*n-1),0,r*(i-.5)-.39)))}let o=new r(f(a),new w({transparent:!0,depthWrite:!1,blending:2,side:2,forceSinglePass:!0,uniforms:{clock:i.clock,boost:i.boost,fade:i.fade,cyan:{value:new _(m.cyan)}},vertexShader:`
      ${e}
      uniform float clock;
      varying vec2 across;
      void main() {
        across = uv * 2. - 1.;
        vec4 p = modelMatrix * vec4(position, 1.);
        p.y = seaH(p.xz, clock) + .055;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,fragmentShader:`
      uniform vec3 cyan;
      uniform float fade, boost;
      varying vec2 across;
      void main() {
        float pool = max(0., 1. - across.x * across.x - pow(abs(across.y), 4.));
        gl_FragColor = vec4(cyan, pool * pool * (.48 + .45 * boost) * fade);
      }`}));o.name=`Submerged lights`,t.add(o)}function fe({group:e,high:t},n){let r=c(501),i=t?224:80,a=new Float32Array(3*i),s=new Float32Array(3*i);for(let e=0;e<i;e++)a.set([r(),r(),r()*2-1],e*3),new _(e%3?m.cyan:H[e%5]).toArray(s,e*3);let u=new ee;u.setAttribute(`position`,new E(a,3)),u.setAttribute(`tint`,new E(s,3)),u.boundingSphere=new T(I(0,2,0),14);let d=new w({transparent:!0,depthWrite:!1,blending:2,uniforms:{phase:n.phase,boost:n.boost,fade:n.fade,dpr:o.uPixelRatio},vertexShader:`
      attribute vec3 tint;
      uniform float phase, boost, dpr;
      varying vec3 col;
      varying float power;
      void main(){
        float age = fract(position.x + phase * (.086 + .032 * position.y));
        float drift = abs(position.z);
        float sweep = 1. - exp(-age * 9.);
        float x = sign(position.z) * (.52 + sweep * (1.58 + 1.68 * drift));
        float y = 2.16 + sin(age * 6. + drift) * age * .66 + sweep * (position.y * 1.95 - 1.33);
        vec3 p = vec3(x, y, 9.68 - age * (14. + 8. * drift));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(dpr * (52. + 90. * position.y) / max(1., -mv.z), 1., 18.);
        col = tint * 4.;
        power = (1. - age) * boost;
      }`,fragmentShader:`
      uniform float fade;
      varying vec3 col;
      varying float power;
      void main(){
        vec2 q = gl_PointCoord * 2. - 1.;
        float k = max(0., 1. - dot(q,q));
        gl_FragColor = vec4(col, k*k*k * power * fade);
      }`}),f=new l(u,d);return f.name=`Lodestone sparks`,f.visible=!1,e.add(f),f}async function pe(e){let t=e.quality!==`low`,n=typeof matchMedia==`function`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches,r=new O;r.name=`Trimaran`;let i={clock:{value:0},phase:{value:0},boost:{value:0},fade:{value:1},wind:{value:0},motion:{value:+!n}},o=U(a.matte(m.white,.31,.17)),s=t?U(a.matte(m.white,.22,.48)):o,c=U(a.metal(m.white,.27)),l=U(a.matte(m.white,.26,.65));l.material.emissive.set(m.gold).multiplyScalar(.59);let u=U(a.neon(m.white,1)),d={group:r,high:t,paint:o,dark:s,metal:c,gold:l,lights:u,glass:le(i)};ae(d),oe(d);let{helm:f,wheel:p}=se(d),h=ce(d),g=$(d,-1,-1.16,12.78,4.64,.13),_=$(d,1,4.8,9.49,3.72,-.31),v=ue(g,i,t);de(d,i);let y=fe(d,i);o.finish(r,`Ivory shells`),t&&s.finish(r,`Carbon and glazing`),c.finish(r,`Brightwork`),l.finish(r,`Kintsugi`),u.finish(r,`Running lights`);let b=[v];r.traverse(e=>{let t=e.material;t&&!t.isShaderMaterial&&b.push(t)});function x(e){r.visible=e>0,i.fade.value=e;for(let t=0;t<b.length;t++){let n=b[t];n.opacity=e,n.transparent!==e<1&&(n.transparent=e<1,n.needsUpdate=!0)}}function S(e,t,r){let a=r.docked?0:P(1,N(r.speed)/24),o=r.docked?0:N(r.throttle),s=r.docked?0:r.boost,c=r.docked?0:r.rudder,l=.14*a+.035*o-.09*s,d=.093*c+.12*r.heel,f=1-Math.exp(-t*4.2),m=r.docked?.09:g.rest+l+d,v=r.docked?-.17:_.rest-l*.54+d;g.pivot.rotation.y+=(m-g.pivot.rotation.y)*f,_.pivot.rotation.y+=(v-_.pivot.rotation.y)*f,p.rotation.z=c*1.32,i.clock.value=e,i.wind.value=a,i.phase.value+=t*(5+7*a+s*4),i.boost.value=s;let b=n?0:j(e*2.35);h.color.setScalar((1.72+.26*b)*(r.charge??1)+3.7*s),u.material.color.setScalar(1+.052*b+.23*s),y.visible=s>.001&&!n}return{group:r,helm:f,length:20,beam:8,deckY:L,hull:[{x:0,z:-8.35,r:2.1},{x:0,z:-5.3,r:4.28},{x:0,z:-1.83,r:4.39},{x:0,z:1.67,r:4.39},{x:0,z:5.06,r:4.22},{x:0,z:8.05,r:1.95}],wake:{stern:I(0,0,-10),bowL:I(-.37,0,8.39),bowR:I(.37,0,8.39)},camTarget:I(0,4,g.pivot.position.z),update:S,setVisible:x}}export{pe as default};