// Each workplace shares just the information its members need. E / Use
// sends an immediate request to the person you're actually standing near.
const {PI,sin,cos,max,min,hypot,atan2} = Math;
const night=0x222641, indigo=0x283963, cream=0xfff2cc;

export function dispatchers(g) {
  const left=g.actor("Tala","Launch the moths",{
    job:"tech",style:"buns",skin:0xab6043,hair:0x421b4b,coat:0x234d9a,
    trim:0x3ef9f6,pants:night,scale:.97,
  },-1.91,93,.26,{targetZ:84.7,shift:0});
  const right=g.actor("Ivo","Launch the moths",{
    job:"tech",style:"knit",skin:0xf7be88,hair:0x864735,coat:0x7d2765,
    trim:0xffba48,pants:indigo,scale:1.03,
  },2.04,67,-.08,{targetZ:73.1,shift:3});
  function send(a) {
    const partner=a===left?right:left;
    a.say("Watch the wings!",1.1,true);
    for(const handler of [a,partner]){
      handler.bearing=atan2(handler.x-g.x,handler.z-g.z);
    }
    a.flyAt=g.clock;
    partner.flyAt=g.clock+.46;
  }
  for(const a of [left,right]){
    a.goal="rounds";
    a.respond=()=>send(a);
    a.wait=0;
    a.flyAt=Infinity;
    a.waved=-12;
  }
  return ()=>{
    for(const a of [left,right]){
      if(g.clock>=a.flyAt){
        a.goal="airmail";
        a.play("release",true);
        a.target=a.yaw;
        a.course=a.bearing==null?0:a.bearing-a.yaw;
        a.bearing=null;
        a.flyAt=Infinity;
        a.wait=g.clock+5;
      }
      if(a.goal==="airmail" && g.clock<a.wait){
        // Hold a steady heading while the moth makes its banked return.
        continue;
      }
      if(a.goal==="airmail"){
        a.goal="rounds";
        a.play("idle");
      }
      if(g.clock<a.wait)continue;
      if(a.range<5.6 && g.clock>a.waved+17){
        a.greet();
        a.waved=g.clock;
        a.play("wave");
        a.say(a.side<0?"Want to see them fly?":"Try a moth launch.");
        a.wait=g.clock+1.95;
        continue;
      }
      if(a.goal==="checking"){
        ++a.shift;
        if (!g.reduced && a.shift%2===0) a.flyAt=g.clock+.21;
        // Inspect opposite sides of the live ground rail without
        // walking through the passing train.
        a.targetZ=a.side<0 ? (a.targetZ<90 ? 93.1+(a.shift%3):84.7)
          : (a.targetZ<70?73.1:61+(a.shift%5));
        a.goal="rounds";
      }
      a.play("walk");
      if(a.move(a.side*1.99,a.targetZ,1.64)){
        a.goal="checking";
        a.turn(0,73);
        a.play("check");
        a.wait=g.clock+2.06;
      }
    }
  };
}

export function partners(g) {
  const zia=g.actor("Zia","Lead the next round",{
    job:"spar",style:"buns",skin:0xc76d49,hair:0x4d132d,coat:0xd83a2b,
    trim:0xffc041,pants:0x592238,scale:.97,
  },-1.12,.13,PI/2,{energy:1});
  const omar=g.actor("Omar","Lead the next round",{
    job:"spar",style:"crest",skin:0x854530,hair:0x221826,coat:0x08726e,
    trim:0x4affeb,pants:indigo,scale:1.025,
  },1.13,-.23,-PI/2,{energy:.83});
  const fighters=[zia,omar];
  let lead=zia, requested=null, circle=.13, direction=1,
    phase="footwork",start=0,round=0;
  function begin(action) {phase=action;start=g.clock}
  for(const a of fighters) {
    a.respond=()=>{
      a.say(a===zia?"Watch my lead hand.":"Step off the line.",2.85,true);
      requested=a;
      begin("bow");
    };
  }
  return ()=>{
    const t=g.clock-start;
    const span=hypot(zia.x-omar.x,zia.z-omar.z);
    const guard=lead===zia?omar:zia;
    let spacing=1.15;
    for (const a of fighters) {
      a.goal=phase;
      a.energy=min(1,a.energy+g.dt*(phase==="rest"?.3:.043));
      a.play(phase==="bow"?"bow":phase==="rest"?"rest":
        phase==="punch"&&a===lead?"jab":phase==="punch"?"weave":"guard");
    }
    if(phase==="bow"){
      if(t>1.01)begin("close");
    }else if(phase==="rest"){
      spacing=1.63;
      if(t>2.78)begin("bow");
    }else if(phase==="footwork"){
      circle+=direction*g.dt*.73;
      spacing=1.04+sin(g.clock*4)*.13;
      if(t>1.22+.29*(round%4))begin("close");
    }else if(phase==="close"){
      spacing=.658;
      if(span<1.39 || t>.69){
        lead=requested??(zia.energy>omar.energy?zia:omar);
        requested=null;
        lead.energy-=.41;
        begin("punch");
      }
    }else if(phase==="punch"){
      spacing=.664;
      if(t>.62) {
        guard.energy-=.19;
        begin("break");
        round++;
        direction=round%3===0?-1:1;
      }
    }else if(phase==="break"){
      if(t>.42){
        if(min(zia.energy,omar.energy)<.255) {
          lead.say("Good slip. Again?");
          begin("rest");
        }else begin("footwork");
      }
    }
    for(const a of fighters){
      const b=a===zia?omar:zia;
      const sidestep=phase==="punch"&&a!==lead?.22*sin(t*PI/.64):0;
      const x=a.side*spacing*cos(circle)-sidestep*sin(circle);
      const z=a.side*spacing*sin(circle)+sidestep*cos(circle);
      a.move(x,z,phase==="footwork"?1.45:2.08,true);
      a.turn(b.x,b.z);
    }
  };
}

export function kitchen(g) {
  const chef=g.actor("Sol","Flip a crêpe",{
    job:"chef",style:"curls",skin:0x9f5435,hair:0x372334,coat:0xc03721,
    trim:0xffc051,pants:night,scale:1.018,
  },4.92,-5.74,0);
  const server=g.actor("Bram","Call for dessert",{
    job:"serve",style:"bun",skin:0xf2bb88,hair:0x734322,coat:0x7f1635,
    trim:0xffae46,pants:night,scale:1.05,
  },-2.48,3.3,-PI/2);
  const host=g.actor("Mina","Book a table",{
    job:"host",style:"braids",skin:0xce7142,hair:0x401d4d,coat:0x154776,
    trim:0xffbf75,pants:night,scale:.971,
  },1.21,14.2,0);
  let orders=1, table=0, ready=false, seated=false;
  chef.goal="mix";
  chef.station=4.92;
  server.goal="pickup";
  host.goal="welcome";
  host.wait=1.8;
  host.turnAt=0;
  const stops=[[1.21,14.2],[-1.6,8.38],[-2.6,4.22],[-1.4,9.1]];
  // Paths follow clear aisles between real dining chairs. The waiter must
  // collect a finished plate before setting off for the next table.
  const route=[[2.32,-3.2],[2.72,.047],[2.72,4.57]];
  let next=0, delivered=0;
  function order(actor){
    orders=min(3,orders+1);
    chef.goal="finish";
    chef.play("toss",true);
    if(actor===host) {
      seated=true;
      host.turnAt=1;
      host.wait=g.clock+1.2;
      host.play("point");host.turn(-1.6,8.38);
      host.say("Window seat. Follow me!",2.65,true);
    }else if(actor===server)server.say("One berry crêpe!",2.45,true);
    else chef.say("Catch it on the turn!",2.6,true);
  }
  for(const actor of [chef,server,host])actor.respond=()=>order(actor);
  return ()=>{
    if(chef.goal==="mix"){
      chef.target=0;
      chef.play("check");
      // On a quiet pass the next ticket arrives after a short prep break.
      // A user asking for dessert skips this wait.
      if(!ready && orders===0 && chef.age>2.2)orders=1;
      if(chef.age>1.45 && orders>0 && !ready) {
        chef.goal="finish";
        chef.play("toss");
      }
    }else if(chef.goal==="finish"){
      chef.target=0;
      if(chef.age>=3) {
        if(!ready){
          ready=true;
          orders=max(0,orders-1);
          chef.say("Service, please!");
        }
        chef.play("wave");
        chef.goal="pass";
      }
    }else if(chef.goal==="pass"){
      if(!ready||chef.age>1.12) {
        chef.station=chef.station<5.5?7.48:4.92;
        chef.goal="pace";
      }
    }else if(chef.goal==="pace"){
      chef.play("walk");
      if(chef.move(chef.station,-5.754,1.25)){
        chef.target=0;
        chef.goal="mix";
        chef.play("check");
        if(!ready && orders===0)orders=1;
      }
    }
    if(server.goal==="pickup"){
      server.play("walk");
      if(server.move(2.32,-3.2,1.87))server.goal="collect";
    }else if(server.goal==="collect"){
      if(server.move(5.42,-3.78,1.82)){
        server.target=PI;
        server.play("reach");
        if(ready && server.age>.65){
          server.loaded=true;
          ready=false;next=0;
          server.goal="deliver";
          server.play("carry");
        }
      }
    }else if(server.goal==="deliver"){
      const dest=route[next];
      if(server.move(...dest,1.74)){
        if(next===table+1){
          server.goal="serve";
          server.target=PI/2;
          server.play("reach");
          delivered++;
          server.say(delivered%2?"Berry crêpe, still warm.":"Careful, hot plate.");
        }else ++next;
      }
    }else if(server.age>1.36){
      table=1-table;server.loaded=false;
      server.goal="pickup";
    }
    if(g.clock>=host.wait){
      const dest=stops[host.turnAt];
      host.play("walk");
      if(host.move(...dest,1.46)){
        host.goal=host.turnAt===2?"seat":"welcome";
        host.wait=g.clock+(host.turnAt===0?3.57:1.28);
        if(host.turnAt===2){
          host.target=-PI/2;host.play("point");
          if(seated)host.say("This one's yours.");
          seated=false;
        }else{
          host.target=0;
          host.play("wave");
          if(host.turnAt===0)host.say("Table by the window?");
        }
        host.turnAt=(host.turnAt+1)%stops.length;
      }
    }
  };
}

export function divers(g) {
  const naya=g.actor("Naya","Guide me to the wreck",{
    job:"dive",style:"braids",skin:0x9d4f35,hair:0x341624,coat:0x203671,
    trim:0xffb642,pants:0x0a2344,tank:0xd5e7ed,scale:1.005,
  },-1.24,2.41,0);
  const eli=g.actor("Eli","Find the coral garden",{
    job:"dive",style:"curls",skin:0xffaf85,hair:0x7c3921,coat:0x663484,
    trim:0x43efeb,pants:night,tank:0xff8929,scale:.945,
  },1.34,9.73,0);
  const teams=[
    {a:naya, buddy:eli, patrol:[[-2.3,-1.11],[-1.3,-5.84],[-1.21,2.41],[-1.18,9.82]],
      route:[[-1.14,1.65],[-.85,-9.1],[-.69,-59.2]], place:"wreck"},
    {a:eli, buddy:naya, patrol:[[2.4,.71],[4.72,-1.32],[1.37,2.26],[1.37,11.64]],
      route:[[1.45,10.7],[1.43,13],[41.92,13]], place:"garden"},
  ];
  for (const t of teams){
    const {a,place}=t;
    a.goal="patrol";
    a.wait=0;
    a.index=0;
    a.lastCheck=-12;
    a.respond=()=>{
      a.say(place==="wreck"?"Wreck run. Stay close!":"East pier. Follow me!",2.55,true);
      if(a.goal!=="guide"&&a.goal!=="station"){
        a.index=0;
        a.goal="guide";
        a.greet();
        a.play("signal");
        a.wait=g.clock+.86;
      }
      a.lastSeen=g.clock;
    };
  }
  return ()=>{
    for(const {a,buddy,patrol,route,place} of teams){
      if(g.clock<a.wait)continue;
      if(a.goal==="patrol"){
        const [x,z]=patrol[a.index];
        if(g.clock-a.lastCheck>12 && buddy.goal==="patrol" &&
           hypot(a.x-buddy.x,a.z-buddy.z)<3.26){
          for (const [self,other] of [[a,buddy],[buddy,a]]){
            self.turn(other.x,other.z);
            self.play("signal");
            self.wait=g.clock+1.62;
            self.lastCheck=g.clock;
          }
          a.say("Buddy check?");
          continue;
        }
        a.play("walk");
        if(a.move(x,z,1.54)){
          a.play(a.index===3?"wave":"check");
          a.target=a.index===3?0:a.index===1?PI:-a.side*PI/2;
          a.index=(a.index+1)%patrol.length;
          a.wait=g.clock+2.46;
        }
      }else if(a.goal==="guide"){
        if(a.range>7.25){
          a.greet();a.play("wave");
          if(g.clock-a.lastSeen>12){
            a.goal="return";
            a.index=max(0,a.index-1);
          }
          continue;
        }
        a.lastSeen=g.clock;
        a.play("walk");
        if(a.move(...route[a.index],3.78)){
          if(a.index===route.length-1){
            a.target=place==="wreck"?PI:PI/2;
            a.play("point");
            a.goal="station";
            a.say(place==="wreck"?"Dive at the blue arrow.":"Coral garden below.");
            a.wait=g.clock+5.9;
          }else a.index++;
        }
      }else if(a.goal==="station"){
        a.goal="return";
        a.index=route.length-2;
      }else{
        a.play("walk");
        if(a.move(...route[a.index],2.31)&&--a.index<0){
          a.index=0;a.goal="patrol";
        }
      }
    }
  };
}
