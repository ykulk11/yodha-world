// Enter through the public guide and operate the same ride controls used in
// the world. Keep the clock deterministic so braking and inertia are testable.
const { chromium, webkit } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const [, , base="http://127.0.0.1:8042/", engine="chrome", layout] = process.argv;
const phone=layout==="phone";
const out=process.env.PREVIEW_DIR;
if(out) fs.mkdirSync(out,{recursive:true});
const url=new URL(base);
url.searchParams.set("debug","");

async function test(){
  const browser=engine==="webkit" ? await webkit.launch()
    : await chromium.launch(engine==="chrome"?{channel:"chrome"}:{});
  const page=await browser.newPage({
    viewport:phone ? {width:390,height:844} : {width:1280,height:800},
    isMobile:phone,hasTouch:phone,reducedMotion:"no-preference",
  });
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",e=>{if(e.type()==="error")errors.push(e.text().slice(0,200));});
  page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
  const click=selector=>phone?page.tap(selector):page.click(selector);
  const use=()=>phone?click(".use-btn.on"):page.keyboard.press("e");
  async function frame(seconds,tag){
    const state=await page.evaluate(async seconds=>{
      const a=window.__app;
      let peak=0;
      for(let i=0;i<Math.round(seconds*60);i++){
        a.step(1/60);
        await Promise.resolve();
        peak=Math.max(peak,a.state.riding?.airborne||0);
      }
      a.render();
      const r=a.state.riding, gl=a.renderer.getContext();
      return {...a.info(),error:gl.getError(),lost:gl.isContextLost(),
        velocity:r?.speed,angle:r?.yaw,offset:r?.lateral,progress:r?.distance,peak,
        overlay:!document.querySelector("#sport-strip").hidden};
    },seconds);
    assert.equal(state.error,0,tag);
    assert.equal(state.lost,false,tag);
    assert.ok([...state.player,...state.cam].every(Number.isFinite));
    if(out&&tag){
      await page.waitForTimeout(200);
      await page.screenshot({path:path.join(out,tag+".jpg"),quality:93});
    }
    return state;
  }

  let first=true;
  async function ride(route,name){
    await click(first?"#coast .guide-link":"#world-guide");
    await click('#nearby-routes [data-route="'+route+'"]');
    if(first){
      await page.waitForFunction(()=>document.querySelector("#coast").hidden);
      await page.evaluate(()=>window.__app.manual(true));
      first=false;
    }
    const state=await frame(1.6,route);
    assert.ok(state.nearby?.startsWith("ride:"+name),route+" was near "+state.nearby);
    await use();
    const on=await frame(.74);
    assert.equal(on.riding,name);
    return on;
  }
  const keys=new Set();
  let stick,cdp;
  // Use native touch events in Chromium. WebKit uses the same joystick's
  // pointer-capture path for drags and touch taps for every button.
  async function move(x=0,y=0){
    if(!phone){
      const next=[x===1?"d":x===-1?"a":"",y===1?"w":y===-1?"s":""].filter(Boolean);
      for(const key of keys)if(!next.includes(key)){await page.keyboard.up(key);keys.delete(key);}
      for(const key of next)if(!keys.has(key)){await page.keyboard.down(key);keys.add(key);}
      return;
    }
    if(!x&&!y){
      if(!stick)return;
      if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      else await page.mouse.up();
      stick=null;
      return;
    }
    if(!stick){
      const box=await page.locator(".joystick.on").first().boundingBox();
      assert.ok(box,"No joystick while mounted");
      stick={x:box.x+box.width/2,y:box.y+box.height/2};
      if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[stick]});
      else {await page.mouse.move(stick.x,stick.y);await page.mouse.down();}
    }
    const point={x:stick.x+48*x,y:stick.y-48*y};
    if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[point]});
    else await page.mouse.move(point.x,point.y,{steps:4});
    // Allow coalesced touch moves to reach the joystick before simulating
    // the next stretch of game time on this single JS task.
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  }
  try{
    if(phone&&engine!=="webkit")cdp=await page.context().newCDPSession(page);
    await page.goto(url.href,{waitUntil:"domcontentloaded",timeout:60000});
    await page.waitForFunction(()=>!!window.__app&&!!document.querySelector("#coast.in-orbit"));
    for(const id of ["carousel","wheel","train"]){
      const a=await ride(id,id);
      const b=await frame(id==="wheel"?9:2.35,id+"-on");
      assert.ok(Math.hypot(...b.player.map((v,i)=>v-a.player[i]))>2);
      await use();
      const off=await frame(1.2);
      assert.equal(off.riding,null);
      assert.ok(off.nearby?.startsWith("ride:"+id));
    }
    console.log("Hover carousel, sky wheel and tram boarded, moved and exited");
    const initial=await ride("lake","skate");
    assert.ok(initial.overlay);
    await move(0,1);
    const push=await frame(1.15,"glide");
    assert.ok(push.velocity>6,"Push speed "+push.velocity);
    await move(1,1);
    const carve=await frame(.67,"turn");
    assert.ok(Math.abs(carve.angle-push.angle)>.55,"No turn "+push.angle+" → "+carve.angle);
    await move();
    const glide=await frame(.37);
    assert.ok(glide.velocity>3&&glide.velocity<carve.velocity);
    if(phone)await click("#sport-action");else await page.keyboard.press("Space");
    assert.ok((await frame(.39,"spin")).player[1]>glide.player[1]+.66);
    await frame(.52);
    await move(0,-1);
    const brake=await frame(1.7);
    assert.ok(brake.velocity<.17,"Brake speed "+brake.velocity);
    await move();
    await use();
    const exit=await frame(1);
    assert.equal(exit.riding,null);
    assert.equal(exit.overlay,false);
    console.log("Skating passed push, carve, coast, jump spin, brake and exit");
    const launch=await ride("mountain","sled");
    assert.ok(launch.overlay);
    await move(1,1);
    const right=await frame(1.04,"sled-right");
    assert.ok(right.offset>1);
    await move(-1,1);
    const left=await frame(1.57,"sled-left");
    assert.ok(left.offset<right.offset-1);
    await move(0,-1);
    assert.ok((await frame(1.7)).velocity<left.velocity);
    await move();
    if(phone)await click("#sport-action");else await page.keyboard.press("r");
    const restart=await frame(.17,"summit");
    assert.ok(restart.progress<3 && Math.abs(restart.offset)<.1,"Restart");
    await move(0,1);
    // The first ramp is on the right at 29% of the run. Approach using
    // the distance readout, then steer onto it and let the sled take off.
    const length=await page.locator(".sport-readout").evaluate(el=>parseInt(el.textContent));
    let approach=restart;
    while(approach.riding && approach.progress<length*.29-28) {
      const next=await frame(.16);
      assert.ok(next.progress>approach.progress);
      approach=next;
    }
    await move(1,1);
    await frame(.62);
    await move(0,1);
    let peak=0,current=approach;
    for(let n=0;n<9;n++){
      current=await frame(.17,n===4?"jump":null);
      peak=Math.max(peak,current.peak);
    }
    assert.ok(peak>.25,"Sled did not catch air on the first ramp, approach "+approach.progress+" / "+length+" at "+approach.velocity+" m/s");
    while(current.riding && current.progress<length*.65-35){
      const next=await frame(.08);
      assert.ok(next.progress>current.progress);
      current=next;
    }
    await move(-1,1);
    await frame(.92);
    await move(0,1);
    let second=0;
    for(let n=0;n<9;n++){
      current=await frame(.17,n===4?"jump-left":null);
      second=Math.max(second,current.peak);
    }
    assert.ok(second>.25,"Second ramp missed at offset "+current.offset);
    for(let t=0;t<36&&current.riding;t++){
      current=await frame(1,[2,6,10,14].includes(t)?"run-"+t:null);
      peak=Math.max(peak,current.peak);
    }
    await move();
    assert.equal(current.riding,null,"Sled not at the bottom");
    const base=await frame(.6,"finish");
    assert.equal(base.overlay,false);
    assert.equal(base.nearby,"ride:sled");
    assert.ok(restart.player[1]>base.player[1]+30);
    console.log("Sled turned, braked, restarted and finished. Ramp clearances",peak.toFixed(2),second.toFixed(2));
    assert.deepEqual(errors,[]);
    console.log("Rides passed",engine,layout||"desktop");
  }finally{if(errors.length)console.log(errors);await browser.close();}
}
test().catch(e=>{console.error(e);process.exitCode=1;});
