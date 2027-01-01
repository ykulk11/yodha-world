// Integration checks for a running static copy or GitHub Pages.
// Use PLAYWRIGHT_PATH for a Playwright installation outside this directory.
const { chromium, webkit } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const [, , base="http://127.0.0.1:8042/", engine="chrome", layout] = process.argv;
const phone=layout==="phone";
const dir=process.env.PREVIEW_DIR;
if(dir)fs.mkdirSync(dir,{recursive:true});
const url = new URL(base);
url.searchParams.set("debug", "");

async function run(){
  const browser=engine==="webkit" ? await webkit.launch()
    : await chromium.launch(engine==="chrome" ? {channel:"chrome"} : {});
  const errors=[];
  const page=await browser.newPage({
    viewport:phone ? {width:390,height:844} : {width:1280,height:800},
    isMobile:phone,hasTouch:phone,
  });
  const logError=e=>errors.push(e.message||e);
  page.on("pageerror",logError);
  page.on("console",e=>{
    if(e.type()==="error"|| /WebGL: INVALID|stand-in|failed its render test|disabling/.test(e.text()))
      logError(e.text().slice(0,512));
  });
  page.on("response",r=>{if(r.status()>=400)logError(r.status()+" "+r.url())});
  const snap=async(id)=>{
    if(dir)await page.screenshot({path:path.join(dir,id+".jpg"),quality:94});
  };
  const click=selector=>phone?page.tap(selector):page.click(selector);
  const advance=async(seconds,tag)=>{
    const info=await page.evaluate(seconds=>{
      const a=window.__app;
      a.advance(seconds,1/60);
      a.render();
      const gl=a.renderer.getContext();
      const m=a.ship;
      const scene=a.renderer.domElement;
      const probe=document.createElement("canvas");
      probe.width=96;
      probe.height=60;
      const g=probe.getContext("2d");
      g.drawImage(scene,0,0,96,60);
      const rgba=g.getImageData(0,0,96,60).data;
      let luminance=0,squared=0;
      for(let i=0;i<rgba.length;i+=4){
        const value=(rgba[i]+rgba[i+1]*2+rgba[i+2])/4;
        luminance+=value;
        squared+=value**2;
      }
      const n=rgba.length/4;
      return {
        mode:a.state.mode, open:m.unfolded, pose:m.group.position.toArray(),
        yaw:a.sail.yaw, speed:a.sail.speed,near:a.sail.nearby?.id,
        dock:a.state.dockedAt,ship:m.group.parent===a.scene,
        pilot:a.stickman.group.parent===m.helm&&a.stickman.group.visible,
        gl:gl.getError(),lost:gl.isContextLost(),stuck:a.stage.held,
        sigma:Math.sqrt(squared/n-(luminance/n)**2),
      };
    },seconds);
    if(tag)await snap(tag);
    assert.equal(info.lost,false,tag);
    assert.equal(info.gl,0,tag);
    assert.equal(info.stuck,0,tag);
    assert.ok(info.sigma>2,tag+" has a flat frame");
    assert.ok(info.pose.every(Number.isFinite),tag+" invalid camera or hull");
    return info;
  };
  async function restart(){
    await click("#restart");
    await page.waitForFunction(()=>!window.__app.state.started && !document.querySelector("#coast").inert);
    await page.waitForFunction(()=>window.__app.ship.unfolded===0);
    await page.waitForTimeout(450);
    assert.equal(await page.isVisible("#at-pier"),false);
    assert.equal(await page.isVisible("#flight"),false);
  }
  async function dock(id){
    if(phone) await page.tap("#go-ashore");
    else await page.keyboard.press("e");
    await page.evaluate(async()=>{
      const a=window.__app;
      for(let i=0;i<80;i++){
        a.advance(.06,1/60);
        await Promise.resolve();
        if(a.state.mode==="walk"&&!a.state.busy)break;
      }
    });
    const at=await advance(.7,id+"-ashore");
    assert.equal(at.mode,"walk");
    assert.equal(at.dock,id);
    assert.equal(at.pilot,false);
  }
  function arrived(id,at){
    assert.equal(at.mode,"sail",id);
    assert.equal(at.near,id);
    assert.equal(at.open,1);
    assert.ok(at.ship && at.pilot,"Ship or pilot missing after flight");
  }
  try {
    await page.goto(url.href,{waitUntil:"domcontentloaded",timeout:60000});
    await page.waitForFunction(()=>window.__app && document.querySelector("#coast.in-orbit"),null,{timeout:60000});
    await page.evaluate(()=>window.__app.manual(true));
    await snap("orbit");
    await click("#vehicle");
    await page.waitForFunction(()=>window.__app.ship.unfolded===1);
    await snap("wings-open");
    for(const [i,id] of ["home","baratie","blue","heavens"].entries()){
      if(i)await click("#next-scene");
      assert.equal(await page.getAttribute("#coast","data-place"),id);
      await click(".depart");
      let at=await advance(.86);
      assert.equal(at.mode,"transition");
      assert.ok(at.open<.03);
      await page.waitForTimeout(800);
      at=await advance(.65,id+"-orbit");
      assert.equal(at.ship,false);
      at=await advance(1.48);
      at=await advance(1.29,id+"-approach");
      assert.equal(at.ship,true);
      assert.ok(at.pose[1]>12);
      at=await advance(1.62,id+"-splash");
      assert.ok(at.pose[1]<0);
      at=await advance(1.1,id+"-deploy");
      assert.ok(at.open>.25 && at.open<.8);
      at=await advance(3.7);
      await page.waitForTimeout(400);
      await snap(id+"-helm");
      arrived(id,at);
      assert.ok(await page.isVisible("#at-pier"));
      await dock(id);
      await restart();
      await click(".depart");
      await advance([.8,3.7,5.6,7.3][i]);
      await page.waitForTimeout(500);
      if(phone)await page.tap("#skip");
      else await page.keyboard.press(i%2?"Space":"Escape");
      at=await advance(1.6);
      arrived(id,at);
      const z=at.pose[2];
      if(phone)await page.tap("#cast-off");
      else await page.keyboard.press("Space");
      at=await advance(1.2,id+"-turn");
      assert.ok(Math.abs(at.yaw)<Math.PI*.7);
      at=await advance(5.6,id+"-out");
      assert.ok(at.pose[2]-z>46,id+" departure obstructed "+JSON.stringify(at));
      assert.ok(at.speed>16);
      assert.ok(Math.abs(at.yaw)<.02);
      assert.equal(at.mode,"sail");
      await page.keyboard.down("d");
      at=await advance(.48);
      await page.keyboard.up("d");
      assert.ok(at.yaw<-.01,"No manual steering");
      await restart();
      console.log(id,"passed flight, skip, sail, dock, restart and manual steering");
    }
    await click("#pause-orbit");
    await click(".depart");
    arrived("heavens",await advance(.4));
    assert.equal(await page.isVisible("#flight"),false);
    assert.deepEqual(errors,[]);
    console.log("Paused launch passed on",engine,layout||"desktop");
  } finally {
    if(errors.length)console.error(errors);
    await browser.close();
  }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
