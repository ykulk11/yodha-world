// Sky, orbital debris, cloud decks and the brief passage through cloud.
// The last layer is drawn over both cameras, after their tone mapping.
function randomField(T){
  let seed=3112;
  const bytes=new Uint8Array(256*256);
  for(let i=0;i<bytes.length;i++){
    seed=Math.imul(seed,1664525)+1013904223|0;
    bytes[i]=seed>>>24;
  }
  const tex=new T.DataTexture(bytes,256,256,T.RedFormat);
  tex.magFilter=tex.minFilter=T.LinearFilter;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.needsUpdate=true;
  return tex;
}
const sheet=`
  varying vec2 vUv;
  void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}
`;
const noise=`
  uniform sampler2D grain;
  float cloud(vec2 p) {
    vec2 cell=floor(p), f=fract(p);
    return texture2D(grain,(cell+f*f*(3.-2.*f)+.5)/256.).r;
  }
  float fbm(vec2 p){
    mat2 curl=mat2(1.616,-1.212,1.212,1.616);
    float v=.53*cloud(p); p=curl*p;
    v+=.265*cloud(p); p=curl*p;
    v+=.127*cloud(p); p=curl*p;
    v+=.06*cloud(p); p=curl*p;
    return v+.027*cloud(p);
  }
`;
const orbitalSky=`
  varying vec2 vUv;
  uniform float phase,aspect,photo;
  uniform sampler2D planet;
  uniform vec2 extent,origin;
  ${noise}
  void main() {
    vec2 st=vUv*extent+origin;
    vec3 ink=vec3(.0015,.003,.015);
    vec3 space=mix(ink,texture2D(planet,st).rgb,photo);
    if(phase>.8) {
      float descent=smoothstep(.8,2.96,phase);
      // Intersect a descending view ray with successive layers at altitude.
      vec2 p=(vUv-.5)*vec2(aspect,1.);
      float bank=sin(descent*3.14)*.26;
      p=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*p;
      float altitude=mix(9.,1.2,descent*descent);
      float h=.08+.64*descent-p.y-.19*p.x+.067*p.x*p.x;
      float haze=exp(-abs(h)*8.);
      vec3 sky=mix(ink,vec3(.03,.195,.47),exp(-2.*max(-h,0.)));
      sky+=vec3(.23,.48,.76)*haze;
      vec2 sun=vec2(.40,.014+.64*descent);
      float glow=length((p-sun)*vec2(.74,1.));
      sky+=vec3(.92,.45,.12)*(.009/(.004+glow*glow));
      if(h>0.) {
        vec2 ground=vec2(p.x,-1.)/max(.02,h);
        vec2 offset=vec2(1.,(phase-.8)*(phase-.8)*5.);
        vec2 map=ground*altitude+offset;
        float crest=fbm(map*.42);
        float vapour=fbm(map*1.36+crest);
        vec3 ocean=mix(vec3(.004,.03,.13),vec3(.016,.21,.35),crest);
        ocean+=vec3(.12,.075,.03)*pow(max(.0,1.-abs(p.x-.4)),13.);
        vec3 billow=mix(vec3(.078,.138,.31),vec3(.98,.73,.6),
          smoothstep(.31,.85,vapour*.64+crest*.61));
        vec3 earth=mix(ocean,billow,smoothstep(.43,.63,crest*.83+vapour*.27));
        sky=mix(sky,earth,smoothstep(0.,.33,h));
      }
      space=mix(space,sky,smoothstep(.8,1.66,phase));
    }
    gl_FragColor=vec4(space,1.);
    #include <colorspace_fragment>
  }
`;
const veil=`
  varying vec2 vUv;
  uniform float phase,aspect;
  ${noise}
  void main(){
    vec2 ray=(vUv-.5)*vec2(aspect,1.);
    float depth=phase-3.04;
    float d=length(ray);
    vec2 wind=vec2(1.,.72)*depth;
    float p=fbm(ray*(3.6+5.*abs(depth))+wind);
    float w=fbm(ray*(6.-4.*depth)-1.3*wind+vec2(p,1.));
    float f=p*.55+w*.45+.11*d;
    vec3 c=mix(vec3(.36,.55,.81),vec3(1.,.88,.80),smoothstep(.13,.82,f));
    c=mix(c,vec3(.86,.93,1.),.33);
    float cover=1.-smoothstep(.08,.89,abs(depth));
    float mist=smoothstep(.0,.65,cover*1.39+f-.81);
    float core=1.-smoothstep(.07,.29,abs(depth));
    gl_FragColor=vec4(c,max(mist,core));
  }`;

// Segments in a three-dimensional stream, with a soft falloff as the
// camera overtakes them. No full-screen image distortion or CSS zoom.
function trails(T,phase,clock,aspect){
  const points=[];
  let seed=30978;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  for(let i=0;i<405;i++){
    const angle=random()*Math.PI*2, radius=1.5+Math.pow(random(),1.2)*52;
    const x=Math.sin(angle)*radius, y=Math.cos(angle)*radius, z=random()*120;
    points.push(x,y,z,x,y,z);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(points,3));
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,
    blending:T.AdditiveBlending,uniforms:{phase,clock,aspect},
    vertexShader:`varying vec4 shade;uniform float phase,clock,aspect;
      void main(){
        float speed=smoothstep(.45,1.5,phase)*(1.-smoothstep(3.45,5.01,phase));
        float z=mod(position.z-56.*phase*phase-1.4*clock,120.);
        float k=step(.5,mod(float(gl_VertexID),2.));
        float len=speed*(5.+fract(position.z)*25.);
        vec2 uv=position.xy*1.98/(1.+z+len*k);
        float distance=length(uv);
        float fade=smoothstep(.12,.62,distance)*(1.-k)*min(1.,z*.11);
        shade=vec4(mix(vec3(.28,.74,1.),vec3(1.,.82,.48),fract(position.z*.27)),fade*speed*.84);
        gl_Position=vec4(uv.x/aspect,uv.y-.11,0.,1.);
      }`,
    fragmentShader:`varying vec4 shade;void main(){gl_FragColor=shade;}`
  });
  const lines=new T.LineSegments(g,mat);
  lines.frustumCulled=false;
  lines.renderOrder=5;
  return lines;
}

function dust(T,clock,phase){
  const stars=[];
  for(let i=0;i<365;i++){
    stars.push((i*.618033%1)*2-1,(i*.791151%1)*2-1,i*.46453%1);
  }
  const shape=new T.BufferGeometry();
  shape.setAttribute("position",new T.Float32BufferAttribute(stars,3));
  const specks=new T.Points(shape,new T.ShaderMaterial({
    uniforms:{clock,phase},depthWrite:false,depthTest:false,transparent:true,
    blending:T.AdditiveBlending,
    vertexShader:`varying vec4 color;uniform float clock,phase;
      void main(){
        float n=position.z;
        vec2 p=position.xy;
        p+=.011*n*vec2(sin(n*8.+clock*.28),cos(n*4.+clock*.22));
        p*=(1.+n*phase*phase*.4);
        gl_Position=vec4(p,.9,1.);
        gl_PointSize=1.1+pow(n,7.)*5.;
        float fade=.5+.42*sin(n*167.+clock*(.72+n*1.3));
        color=vec4(mix(vec3(.54,.83,1.),vec3(1.,.79,.54),fract(n*72.)),
          fade*(1.-smoothstep(.6,1.6,phase)));
      }`,
    fragmentShader:`varying vec4 color;
      void main(){
        float k=1.-smoothstep(.01,.49,length(gl_PointCoord-.5));
        gl_FragColor=vec4(color.rgb,color.a*k);
      }`
  }));
  specks.frustumCulled=false;
  specks.renderOrder=-8;
  return specks;
}

export function atmosphere(T,renderer,scene,art){
  const aspect={value:1},clock={value:0},phase={value:0},grain={value:randomField(T)};
  const photo={value:0},planet={value:null};
  const extent={value:new T.Vector2(1,1)},origin={value:new T.Vector2()};
  const screen=new T.PlaneGeometry(2,2);
  function quad(fragmentShader,uniforms,transparent=false) {
    const m=new T.Mesh(screen,new T.ShaderMaterial({
      vertexShader:sheet,fragmentShader,uniforms,depthTest:false,depthWrite:false,
      toneMapped:false,transparent,
    }));
    m.frustumCulled=false;
    m.renderOrder=-10;
    return m;
  }
  const background=quad(orbitalSky,{aspect,phase,grain,planet,photo,extent,origin});
  scene.add(background,dust(T,clock,phase));
  const front=new T.Scene(),camera=new T.Camera();
  const fog=quad(veil,{aspect,phase,grain},true);
  const streaks=trails(T,phase,clock,aspect);
  front.add(fog,streaks);
  let imageX=.56;
  return {
    reset(){phase.value=0;},
    load(){
      const t=planet.value=new T.Texture(art);
      t.colorSpace=T.SRGBColorSpace;
      t.needsUpdate=true;
      photo.value=1;
    },
    fallback(){photo.value=0;},
    resize(w,h,x=imageX){
      aspect.value=w/h;
      imageX=x;
      const fraction=(w/h)/(1672/941);
      extent.value.set(Math.min(1,fraction),Math.min(1,1/fraction));
      origin.value.set((1-extent.value.x)*x,(1-extent.value.y)*.5);
    },
    sky(now,t){clock.value=now;phase.value=t;},
    overlay(t){
      if(t<.46 || t>5.02)return;
      aspect.value=innerWidth/innerHeight;
      phase.value=t;
      fog.visible=t>2.15 && t<3.94;
      const keep=renderer.autoClear;
      renderer.autoClear=false;
      renderer.render(front,camera);
      renderer.autoClear=keep;
    },
  };
}
