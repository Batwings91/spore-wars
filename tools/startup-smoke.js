#!/usr/bin/env node
'use strict';
// Run against a local dev or release URL. Each case uses disposable browser storage.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.URL||'http://127.0.0.1:8000/index.html';
const key='640k.sporewars.v3';
const valid={weapon:1,engine:2,shield:1,cores:91,best:200,rockets:1,orb:1,sideLaser:1};
(async()=>{
  require('fs').mkdirSync('tools/smoke-out',{recursive:true});
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    async function check({raw,backup,blocked,query='',missing,stall},verify){
      const p=await browser.newPage({viewport:{width:800,height:450}});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.addInitScript(({key,raw,backup,blocked})=>{
        if(blocked){
          Object.defineProperty(window,'localStorage',{get(){throw Error('blocked');}});
        }else{
          if(raw!==undefined)localStorage.setItem(key,raw);
          if(backup)localStorage.setItem(key+'.backup',JSON.stringify(backup));
        }
      },{key,raw,backup,blocked});
      if(missing)await p.route('**/assets/'+missing+'.webp',route=>route.abort());
      if(stall)await p.route('**/assets/'+stall+'.webp',()=>{});
      const url=new URL(base);
      if(query)url.search=query;
      await p.goto(url.href,{waitUntil:'domcontentloaded'});
      if(stall){
        await p.waitForFunction("typeof mode!=='undefined'&&mode==='boot'");
        assert.equal(await p.evaluate(()=>assetsReady||assetsFailed),false);
        await p.keyboard.press('Enter');
        await p.waitForFunction("mode==='title'&&t>12");
        assert.equal(await p.evaluate(()=>assetsReady||assetsFailed),false);
        await p.keyboard.press('Enter');
        await p.waitForFunction("mode==='play'&&level>0");
        await p.keyboard.press('p');
        await p.waitForFunction('paused');
      }
      await p.waitForFunction('assetsReady||assetsFailed');
      const info=await p.evaluate(()=>{
        const art=['title_mark','menu_hangar','world_foundry','foundry_fleet','player_hd','armament'];
        return {ready:assetsReady,hasArt:art.every(n=>!!IMG[n]),status:saveStatus(),save,practice:ASSISTED};
      });
      assert.equal(info.ready,!(missing||stall));
      assert.equal(info.hasArt,info.ready);
      if(!stall){
        if(await p.evaluate(()=>mode==='boot'))await p.keyboard.press('Enter');
        await p.waitForFunction("mode==='title'&&t>12");
        await p.keyboard.press('Enter');
      }
      await p.waitForFunction("mode==='play'&&level>0");
      await verify(info,p);
      assert.deepEqual(errors,[]);
      await p.close();
    }
    for(const raw of ['null','{"cores":','[]']){
      await check({raw,backup:valid},async(info,p)=>{
        assert.deepEqual(info.save,valid);
        assert.match(info.status,/RESTORED/);
        assert.equal(await p.evaluate(()=>localStorage.getItem(DAMAGED_KEY)),raw);
        assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem(KEY))),valid);
      });
    }
    await check({raw:'null'},async info=>{
      assert.equal(info.save.cores,0);
      assert.equal(info.save.rockets,0);
      assert.match(info.status,/UNREADABLE/);
    });
    await check({raw:JSON.stringify({...valid,engine:4,weapon:99,shield:-1})},async info=>{
      assert.deepEqual(info.save,{...valid,engine:3,weapon:2,shield:0});
      assert.match(info.status,/REPAIRED/);
    });
    await check({blocked:true},async(info,p)=>{
      assert.match(info.status,/SESSION ONLY/);
      assert.equal(await p.evaluate(()=>{cores=14;quitRun();return save.cores;}),14);
    });
    for(const query of ['god=1','wave=4','podTrial=1']){
      await check({query,raw:JSON.stringify(valid)},async(info,p)=>{
        assert(info.practice);assert.match(info.status,/PRACTICE/);
        assert.deepEqual(info.save,valid);
        assert.deepEqual(await p.evaluate(()=>{
          level=25;sectorPending=true;completeSector();assertNoUnlock();
          function assertNoUnlock(){if(save.replay)throw Error('practice unlock');}
          mode='play';cores=1234;score=87654;quitRun();
          return [JSON.parse(localStorage.getItem(KEY)),localStorage.getItem(BACKUP_KEY),localStorage.getItem(SCORES_KEY),highScoreEntry];
        }),[valid,null,null,null]);
      });
    }
    await check({},async(_,p)=>{
      assert.deepEqual(await p.evaluate(()=>{
        level=3;score=740;ship.inv=shield=0;ship.hull=lives=1;hitShip();
        return [!!highScoreEntry,highScores[0].initials,deadOptions()[0]];
      }),[false,'---','RETRY']);
      await p.waitForFunction('t>30');
      await p.screenshot({path:'tools/smoke-out/33-early.png'});
      await p.mouse.click(288,291);
      await p.waitForFunction('!!highScoreEntry');
      for(const key of ['a','b','c','Enter'])await p.keyboard.press(key);
      await p.waitForFunction('t>30');
      await p.keyboard.press('Escape');
      await p.keyboard.press('c');
      await p.waitForFunction("mode==='play'&&usedContinue");
      assert.deepEqual(await p.evaluate(()=>{
        level=25;score=900;sectorPending=true;completeSector();t=20;tapped=true;stepLogic();
        for(let i=0;i<8;i++)stepLogic();
        tapped=true;stepLogic();
        return [mode,highScores.length,highScores[0].initials,highScores[0].score,save.replay];
      }),['victory',1,'ABC',900,1]);
      await p.reload();
      await p.waitForFunction('assetsReady&&returningPilot');
      await p.waitForFunction("mode==='title'&&t>15");
      await p.screenshot({path:'tools/smoke-out/33-title.png'});
      await p.mouse.click(515,375);
      await p.waitForFunction('reduceEffects');
      await p.mouse.click(515,375);
      await p.waitForFunction('!reduceEffects');
      await p.mouse.click(325,245);
      await p.waitForFunction("mode==='play'&&level===1");
      assert.equal(await p.evaluate(()=>campaignLoop),1);
      await p.evaluate(()=>quitRun());
      await p.waitForFunction("mode==='title'&&t>15");
      await p.keyboard.press('Enter');
      await p.waitForFunction("mode==='play'");
      assert.equal(await p.evaluate(()=>campaignLoop),0);
      await p.evaluate(()=>{
        for(const fit of [0,1])for(const side of [-1,1])for(const k of ['core','w','h','b','s','o']){
          save.sideLaser=fit;newRun();level=18;resetWorld(18);waveT=999;
          spawnRouteSegment();routeSegment.y=30;ship.inv=0;ship.y=160;
          ship.x=320+side*(52+(fit?58:30)+3);
          const d={x:320+side,y:159,k};drops=[d];keepRouteEntitiesReachable();update();
          if(drops.includes(d)||ship.inv||routeSegment.playerContact)throw Error('island '+[fit,side,k]);
        }
      });
    });
    await check({missing:'title_mark'},async()=>{});
    await check({stall:'world_foundry'},async()=>{});
    await check({stall:'menu_hangar'},async()=>{});
    console.log('PASS opening art, failed and stalled requests, save recovery, blocked storage and practice isolation');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
