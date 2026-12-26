#!/usr/bin/env node
'use strict';
// Run against a local dev or release URL. Each case uses disposable browser storage.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.URL||'http://127.0.0.1:8000/index.html';
const key='640k.sporewars.v3';
const valid={weapon:1,engine:2,shield:1,cores:91,best:200,rockets:1,orb:1,sideLaser:1};
(async()=>{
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
      await p.waitForFunction('t>60');
      if(stall){
        assert.equal(await p.evaluate(()=>assetsReady||assetsFailed),false);
        await p.keyboard.press('Enter');
        assert.equal(await p.evaluate(()=>mode),'boot');
      }
      await p.waitForFunction('assetsReady||assetsFailed');
      const info=await p.evaluate(()=>{
        const art=['title_mark','menu_hangar','world_foundry','foundry_fleet','player_hd','armament'];
        return {ready:assetsReady,hasArt:art.every(n=>!!IMG[n]),status:saveStatus(),save,practice:ASSISTED};
      });
      assert.equal(info.ready,!(missing||stall));
      assert.equal(info.hasArt,info.ready);
      await p.keyboard.press('Enter');
      await p.waitForFunction("mode==='title'&&t>12");
      await p.keyboard.press('Enter');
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
          cores=1234;score=87654;quitRun();
          return [JSON.parse(localStorage.getItem(KEY)),localStorage.getItem(BACKUP_KEY),localStorage.getItem(SCORES_KEY),highScoreEntry];
        }),[valid,null,null,null]);
      });
    }
    await check({missing:'title_mark'},async()=>{});
    await check({stall:'world_foundry'},async()=>{});
    console.log('PASS opening art, failed and stalled requests, save recovery, blocked storage and practice isolation');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
