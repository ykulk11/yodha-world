// These checks use real E / touch input. All travel between the test
// locations and the time step are supplied by the site's debug interface.
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { chromium, webkit } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const [, , base = "http://127.0.0.1:8042/", engine = "chrome", layout] = process.argv;
const phone = layout === "phone";
const url = new URL(base);
url.searchParams.set("debug", "");
const dir = process.env.PREVIEW_DIR;
if (dir) fs.mkdirSync(dir, { recursive:true });

async function run() {
  const browser = engine === "webkit" ? await webkit.launch() :
    await chromium.launch(engine === "chrome" ? {channel:"chrome"} : {});
  try {
    const page = await browser.newPage({
      viewport:phone ? { width:390, height:844 } : { width:1280, height:800 },
      isMobile:phone, hasTouch:phone
    });
    const errors = [];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",e=>{if(e.type()==="error" || /WebGL: INVALID|stand-in/.test(e.text()))errors.push(e.text().slice(0,176))});
    page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url())});
    const press=selector=>phone?page.tap(selector):page.click(selector);
    await page.goto(url.href,{waitUntil:"domcontentloaded",timeout:60000});
    await page.waitForFunction(()=>window.__app && !!document.querySelector("#coast.in-orbit"));
    await press("#coast .guide-link");
    await press('#nearby-routes [data-route="rail"]');
    await page.waitForFunction(()=>document.querySelector("#coast").hidden);
    await page.evaluate(()=>window.__app.manual(true));
    const photos = async tag=>{
      if(!dir)return;
      await page.waitForTimeout(240);
      await page.screenshot({path:path.join(dir,tag+".jpg"),quality:93});
    };
    const route=async (name,site=name)=>{
      await page.evaluate(async ([name,site])=>{
        const app=window.__app;
        await app.travel(name);
        app.advance(.9);
        app.render();
        window.localCompany=app.residents.groups.find(g=>g.site===site);
        if(!localCompany.group.visible)throw Error("Missing "+site+" residents");
        if(app.residents.groups.some(g=>g!==localCompany && g.group.visible))throw Error("Inactive residents visible");
      },[name,site]);
    };
    const use=async name=>{
      const target=await page.evaluate(name=>{
        const a=window.__app,crew=window.localCompany.actors;
        const actor=crew.find(p=>p.name===name);
        const pos=actor.point.position;
        // Stand beside the actor with both participants in view. Test
        // several free approaches when another resident is crossing.
        for(const i of [0,1,-1,2,-2,3,-3,4]){
          const yaw=(actor.side*1.07)+i*Math.PI/4;
          const x=pos.x+Math.sin(yaw)*1.61,z=pos.z+Math.cos(yaw)*1.61;
          a.walkTo(x,z,yaw+Math.PI);
          a.player.teleport(a.player.position,yaw+Math.PI,{camYaw:yaw+.56,camDist:3.5,camPitch:.17});
          a.step(1/60);
          if(a.info().nearby===actor.point.id)break;
        }
        a.render();
        return {near:a.info().nearby,id:actor.point.id,calls:actor.requests};
      },name);
      assert.equal(target.near,target.id);
      if(phone)await press(".use-btn.on");
      else await page.keyboard.press("e");
      const result=await page.evaluate(name=>{
        const a=window.__app,actor=window.localCompany.actors.find(w=>w.name===name);
        a.advance(.33);a.render();
        const gl=a.renderer.getContext();
        return {calls:actor.requests,status:actor.goal,errors:gl.getError(),lost:gl.isContextLost()};
      },name);
      assert.equal(result.errors,0);
      assert.ok(!result.lost);
      assert.equal(result.calls,target.calls+1,name);
      await photos(name);
      return result.status;
    };

    await route("home");
    for (const name of ["Tala","Ivo"]){
      assert.equal(await use(name),"airmail");
      assert.ok(await page.evaluate(()=>{
        const a=window.__app;
        a.advance(1.69);a.render();
        return localCompany.actors.every(h=>h.anim==="release");
      }));
      await photos(name+"-dispatch");
      await page.evaluate(()=>window.__app.advance(5));
    }
    await route("heavens/dojo","heavens");
    for (const name of ["Zia","Omar"]){
      assert.equal(await use(name),"bow");
      const sparred=await page.evaluate(name=>{
        const a=window.__app,crew=localCompany.actors;
        for(let i=0;i<35;i++){
          a.advance(.1);
          if(crew.find(h=>h.name===name).anim==="jab" && crew.some(h=>h.anim==="weave")){
            a.advance(.21);a.render();return true;
          }
        }
        return false;
      },name);
      assert.ok(sparred,name+" must lead");
      await photos(name+"-sparring");
    }

    await route("baratie");
    const service=await page.evaluate(()=>{
      const a=window.__app,crew=localCompany.actors;
      const acts=crew.map(()=>new Set());
      let plates=0;
      for(let n=0;n<180;n++){
        const loaded=crew[1].loaded;
        a.advance(.26);
        if(!loaded && crew[1].loaded)plates++;
        crew.forEach((h,i)=>acts[i].add(h.anim));
      }
      return {plates,actions:acts.map(set=>Array.from(set))};
    });
    assert.ok(service.plates>=2,"Dinner service stopped "+JSON.stringify(service));
    assert.ok(service.actions[0].includes("toss")&&service.actions[1].includes("carry")&&service.actions[2].includes("point"));
    console.log("Independent galley service",service.plates,"plates collected");
    for(const name of ["Sol","Bram","Mina"])await use(name);
    await route("blue/club","blue");
    for(const name of ["Naya","Eli"]){
      assert.equal(await use(name),"guide");
      const route=await page.evaluate(name=>{
        const a=window.__app;
        const guide=localCompany.actors.find(h=>h.name===name);
        let travelled=0;
        const pos=guide.point.position.clone();
        for(let k=0;k<160 && guide.goal==="guide";k++){
          // Step behind the walking guide. Jumps preserve the current
          // floor's own walkable bounds and collisions.
          a.walkTo(pos.x,pos.z);
          pos.copy(guide.point.position);
          a.advance(.21);
          travelled+=pos.distanceTo(guide.point.position);
        }
        a.render();
        return [guide.goal,Math.round(travelled),guide.x,guide.z];
      },name);
      assert.equal(route[0],"station",name+" stalled "+JSON.stringify(route));
      assert.ok(route[1]>34);
      console.log(name,"escort",route[1],"m");
      await page.evaluate(()=>window.__app.advance(38));
    }
    assert.deepEqual(errors,[]);
    console.log("All nine residents passed",engine,layout||"desktop");
  } finally {await browser.close()}
}

run().catch(err=>{console.error(err);process.exitCode=1});
