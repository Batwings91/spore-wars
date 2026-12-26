'use strict';
// Cold packaged startup, return visit, pointer limits and hostile shot centres.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.URL||'http://127.0.0.1:8000/index.html';
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    require('fs').mkdirSync('tools/smoke-out',{recursive:true});
    const timings=[];
    for(const mbps of [4,12]){
      const p=await browser.newPage({viewport:{width:800,height:450},hasTouch:mbps===12});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      const c=await p.context().newCDPSession(p);
      await c.send('Network.enable');
      const rate=mbps*1e6/8;
      await c.send('Network.emulateNetworkConditions',{offline:false,latency:mbps===4?80:45,downloadThroughput:rate,uploadThroughput:rate});
      await p.goto(url,{waitUntil:'commit'});
      await p.waitForFunction("performance.getEntriesByName('first-contentful-paint').length>0");
      const paint=await p.evaluate(()=>performance.getEntriesByName('first-contentful-paint')[0].startTime);
      await p.waitForFunction("typeof mode!=='undefined'&&mode==='title'");
      const cold=await p.evaluate(()=>performance.now());
      console.log(mbps,'Mbps first content / title ms',paint,cold);
      assert(cold<5000,'cold title over five seconds: '+cold);
      assert(await p.evaluate(()=>!!IMG.title_mark&&!!IMG.menu_hangar),'missing painted menu');
      timings.push(paint);
      await p.waitForFunction('Object.keys(ASSET_EXT).every(n=>IMG[n])',{},{timeout:60000});
      // A reload revalidates the HTML even with a fresh cache. Simulate a return visit.
      await p.goto('about:blank');
      await p.goto(url,{waitUntil:'commit'});
      await p.waitForFunction("typeof mode!=='undefined'&&mode==='title'&&t>12");
      const warm=await p.evaluate(()=>performance.now());
      console.log('warm title ms',warm);
      assert(warm<5000);
      await p.keyboard.press('Enter');
      await p.waitForFunction("mode==='play'&&!!IMG.world_labyrinth");
      await p.evaluate(()=>{requestAnimationFrame=()=>0;});
      await p.waitForTimeout(100);
      await p.evaluate(()=>{
        for(let tier=0;tier<=3;tier++){
          save.engine=tier;
          for(const [dx,dy] of [[1,0],[75,0],[-75,75],[0,-75]]){
            newRun();ship.x=320;ship.y=180;waveT=999;
            Object.assign(ptr,{down:true,x:300+dx,y:150+dy,lx:300,ly:150});
            update();
            const expected=Math.min(4.6*Math.hypot(dx,dy),3.5*(3.7+tier*.5));
            if(Math.abs(Math.hypot(ship.x-320,ship.y-180)-expected)>.001)throw Error('drag '+tier);
            const x=ship.x,y=ship.y;update();
            if(x!==ship.x||y!==ship.y)throw Error('residual motion');
          }
        }
        ptr.down=false;
        for(const wave of [1,6,11,21,18]){
          newRun();level=wave;resetWorld(wave);hint=worldNotice=0;
          eshots=[{}, {blue:true},{ground:true,bio:true},{family:'ray',bio:true,ground:true},{fauna:'spore',bio:true,ground:true}]
            .map((s,i)=>({...s,x:180+i*70,y:145,vx:0,vy:2}));
          pickupEvent('SHIELD',C.cyan);
          for(const b of booms){b.x+=b.vx*9;b.y+=b.vy*9;b.life=9;}
          const before=JSON.stringify(eshots);render();
          if(before!==JSON.stringify(eshots))throw Error('shot state');
          for(const s of eshots){
            const [r,g,b]=ctx.getImageData(s.x*displayStep,s.y*displayStep,1,1).data;
            if(r<240||g<230||b<190)throw Error('dim centre '+wave);
          }
        }
      });
      await p.screenshot({path:'tools/smoke-out/34-flight-'+mbps+'.png'});
      assert.deepEqual(errors,[]);
      await p.close();
    }
    assert(timings.every(ms=>ms<2000),JSON.stringify(timings));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
