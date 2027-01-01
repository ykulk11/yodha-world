// Cover the physical gates, the atlas, the moving observation cars and
// return to the station through the same Use control a visitor sees.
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
  page.setDefaultTimeout(30000);
  const fail=e=>errors.push(e.message||e);
  page.on("pageerror",fail);
  page.on("console",e=>{
    if(e.type()==="error" || /WebGL: INVALID|stand-in|failed its render test|disabling/.test(e.text()))
      fail(e.text().slice(0,512));
  });
  page.on("response",r=>{if(r.status()>=400)fail(r.status()+" "+r.url())});
  const click=selector=>phone?page.tap(selector):page.click(selector);
  const use=()=>phone ? page.tap(".use-btn.on") : page.keyboard.press("e");
  const step=async(total,tag)=>{
    const info=await page.evaluate(async(total)=>{
      const a=window.__app;
      for(let i=0;i<Math.round(total*30);i++) {
        a.step(1/30);
        await Promise.resolve();
      }
      a.render();
      const gl=a.renderer.getContext(),crane=a.scene.getObjectByName("Atlas crane");
      return {...a.info(),label:a.player.nearby?.label,gl:gl.getError(),lost:gl.isContextLost(),
        height:crane.position.y,busy:a.state.busy,stars:+sessionStorage.getItem("yodha:winter:stars-1")};
    },total);
    if(tag && dir){
      await page.waitForTimeout(250);
      await page.screenshot({path:path.join(dir,tag+".jpg"),quality:94});
    }
    assert.equal(info.lost,false);
    assert.equal(info.gl,0,tag);
    assert.ok(info.cam.every(Number.isFinite));
    return info;
  };
  async function route(id) {
    await click("#world-guide");
    await click('#nearby-routes [data-route="'+id+'"]');
    const info=await step(1.65,id);
    assert.equal(info.mode,"walk");
    assert.equal(info.nearby,"winter/"+id);
    return info;
  }
  try{
    await page.goto(url.href,{waitUntil:"domcontentloaded",timeout:60000});
    await page.waitForFunction(()=>!!window.__app && !!document.querySelector("#coast.in-orbit"));
    await click("#coast .guide-link");
    await click('#nearby-routes [data-route="rail"]');
    await page.waitForFunction(()=>document.querySelector("#coast").hidden);
    await page.evaluate(()=>window.__app.manual(true));
    const stationary=await step(1,"station");
    assert.equal(stationary.nearby,"winter/rail");
    await use();
    let current=await step(1);
    assert.equal(current.riding,"sky-rail");
    for(let i=0;i<9;i++){
      const prev=current;
      current=await step(2,[0,3,6].includes(i) ? "sky-rail-"+i : null);
      assert.equal(current.riding,"sky-rail");
      assert.ok(current.player[1]>12 && current.cam[1]>13);
      assert.ok(Math.hypot(current.player[0]-prev.player[0],current.player[2]-prev.player[2])>8);
    }
    current=await step(3);
    assert.equal(current.riding,null);
    assert.equal(current.nearby,"winter/rail");
    await use();
    assert.equal((await step(1.5)).riding,"sky-rail");
    await use();
    current=await step(1.5);
    assert.equal(current.riding,null);
    assert.deepEqual(current.player,stationary.player);
    console.log("Sky rail passed automatic and early exits");
    assert.equal((await route("atlas")).stars,0);
    const ids=["statue","arena","music","archive","tower"];
    for(const [index,id] of ids.entries()){
      // Approach each gateway from the square, at a normal usable distance.
      await page.evaluate(id=>{
        const a=window.__app, r=a.SLOTS.find(s=>s.id===id).rad;
        a.walkTo(Math.sin(r)*30.3,Math.cos(r)*30.3,r);
      },id);
      current=await step(.6,"gate-"+id);
      assert.equal(current.nearby,"winter/gate/"+id);
      await use();
      for(let attempt=0;attempt<120;attempt++){
        const ready=await page.evaluate(()=>{
          const a=window.__app;
          a.advance(.33);
          return a.state.mode==="interior"&&!a.state.busy&&!a.interiors.busy;
        });
        if(ready)break;
        await page.waitForTimeout(35);
      }
      current=await step(.47,"room-"+id);
      assert.equal(current.inside,id);
      assert.equal(current.stars,(1<<(index+1))-1);
      console.log(id,"entered, star",index+1,"lit");
      await page.evaluate(()=>window.__app.exitInterior());
      assert.equal((await step(1)).mode,"walk");
    }
    current=await route("atlas");
    assert.match(current.label,/Fly the crane/);
    await use();
    current=await step(2,"crane");
    assert.equal(current.riding,"atlas-crane");
    assert.ok(current.height>10);
    for(let i=0;i<6;i++){
      current=await step(2,"flight-"+i);
      assert.equal(current.riding,"atlas-crane");
      assert.ok(Math.abs(current.player[1]-current.height)<1);
      if(i===2)assert.ok(current.height>102);
    }
    current=await step(3.75);
    assert.ok(current.height<6);
    assert.equal(current.nearby,"winter/atlas");
    assert.deepEqual(errors,[]);
    console.log("Crane flight passed on",engine,layout||"desktop");
  } finally {
    if(errors.length)console.error(errors);
    await browser.close();
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});
