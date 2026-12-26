#!/usr/bin/env node
'use strict';
// Meter the real Web Audio mix before Chrome's output mute. No production test hooks.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.URL||'http://127.0.0.1:8000/index.html';
(async()=>{
  require('fs').mkdirSync('tools/smoke-out',{recursive:true});
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--autoplay-policy=user-gesture-required']});
  try{
    const silentSink=process.env.SILENT_SINK==='1';
    // Keep the real graph and analyser when the test host lacks a working output device.
    async function configureSink(page){
      if(silentSink)await page.addInitScript(()=>{
        window.AudioContext=class extends AudioContext{
          constructor(options){super({...options,sinkId:{type:'none'}});}
        };
      });
    }
    const p=await browser.newPage({viewport:{width:960,height:540}});
    await configureSink(p);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      // Simulate another project on the same GitHub Pages origin.
      localStorage.setItem('640k.mute','1');
      localStorage.setItem('640k.volume.music','0');
      localStorage.setItem('640k.volume.sound','0');
      const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start;
      window.loops=0;window.cues=[];
      AudioNode.prototype.connect=function(to,...args){
        if(to===this.context.destination){
          window.audioClock=()=>this.context.currentTime;
          const meter=this.context.createAnalyser();meter.fftSize=2048;
          connect.call(this,meter);
          const data=new Float32Array(meter.fftSize);
          window.peak=()=>{meter.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs));};
        }
        return connect.call(this,to,...args);
      };
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.loop)window.loops++;
        if(window.recordCue)window.cues.push(this);
        return start.apply(this,args);
      };
    });
    const sound=()=>p.waitForFunction('window.peak&&peak()>.002');
    async function quiet(){
      await p.waitForTimeout(550);
      for(let i=0;i<4;i++){
        assert(await p.evaluate(()=>!window.peak||peak()<.0002),'unexpected audio');
        await p.waitForTimeout(70);
      }
    }
    const title=()=>p.waitForFunction("typeof mode!=='undefined'&&mode==='title'&&t>12");
    const settings=page=>page.evaluate(()=>[SFX.isMuted(),SFX.isMusicMuted(),SFX.getVolume('sound'),SFX.getVolume('music')]);
    await p.goto(url);await title();
    assert.deepEqual(await settings(p),[false,false,1,1],'foreign settings on first visit');
    if(await p.evaluate(()=>SFX.needsGesture()))await quiet();
    await p.keyboard.press('ArrowDown');await sound();
    const clock=await p.evaluate(()=>audioClock());
    await p.waitForFunction(start=>audioClock()>start+.1,clock,{timeout:4000}).catch(err=>{
      throw Error('Chrome audio clock stalled. Check the output device or retry with SILENT_SINK=1.',{cause:err});
    });
    assert.equal(await p.evaluate(()=>loops),0);
    await p.keyboard.press('m');await sound();
    await p.keyboard.press('n');await quiet();
    await p.reload();await title();await p.keyboard.press('ArrowDown');await quiet();
    assert(await p.evaluate(()=>SFX.isMuted()&&SFX.isMusicMuted()));
    await p.keyboard.press('n');await sound();
    await p.evaluate(()=>SFX.setVolume('music',0));await quiet();
    await p.evaluate(()=>SFX.setVolume('music',1));await sound();
    await p.evaluate(()=>SFX.setExternalMute(true));
    await p.waitForFunction('SFX.unlock()===null');
    await p.evaluate(()=>SFX.setExternalMute(false));await sound();
    await p.keyboard.press('Enter');await p.waitForFunction("mode==='shop'");await quiet();
    await p.keyboard.press('Escape');await title();await sound();
    await p.keyboard.press('Enter');await p.waitForFunction("mode==='play'&&loops===1");await sound();
    await p.keyboard.press('Escape');await quiet();
    await p.evaluate(()=>{
      requestAnimationFrame=()=>0;
      SFX.toggleMusic();SFX.stopContacts();
    });
    await p.waitForTimeout(150);
    const entries=await p.evaluate(()=>{
      const original=SFX.entrance,events=[];
      window.recordCue=true;
      SFX.entrance('land');if(cues.length)throw Error('sound mute');
      SFX.toggleMute();
      SFX.entrance=cue=>{events.push([boss.kind,boss.t,cue]);original(cue);};
      try{
        for(let k=0;k<5;k++){
          newRun();mode='play';setPaused(false);level=5*(k+1);spawnBoss();
          while(boss.y<boss.ty){
            if(boss.t===25){
              setPaused(true);stepLogic();render();render();
              if(boss.t!==25)throw Error('arrival advanced while paused');
              setPaused(false);
            }
            updateBoss();
          }
          SFX.stopContacts();
        }
        if(cues.length!==events.length)throw Error('missing entrance buffers');
        for(const s of cues){
          const data=s.buffer.getChannelData(0);
          if(!data.some(v=>Math.abs(v)>.05)||data.some(v=>!Number.isFinite(v)))throw Error('bad cue');
        }
        return events;
      }finally{SFX.entrance=original;window.recordCue=false;}
    });
    assert.deepEqual(entries,[[0,33,'doors'],[1,1,'rumble'],[1,14,'hydraulics'],[1,74,'lock'],
      [1,79,'drop'],[1,176,'land'],[2,42,'bloom'],[3,51,'tendrils'],[4,108,'brood']]);
    await quiet();
    await p.evaluate(()=>SFX.core());await sound();await quiet();
    await p.evaluate(()=>{SFX.toggleMute();SFX.core();});
    await p.waitForTimeout(45);
    assert(await p.evaluate(()=>peak()<.0002),'muted coin');
    await p.evaluate(()=>SFX.toggleMute());
    await p.evaluate(()=>SFX.turretCharge());await sound();
    await p.evaluate(()=>SFX.stopContacts());await quiet();
    await p.evaluate(()=>SFX.entrance('land'));await sound();
    await p.evaluate(()=>setPaused(true));await quiet();
    for(const frame of [24,75,180]){
      await p.evaluate(n=>{
        newRun();mode='play';setPaused(false);level=10;resetWorld(10);worldNotice=hint=0;
        spawnBoss();for(let j=0;j<n;j++)updateBoss();render();
      },frame);
      await p.screenshot({path:'tools/smoke-out/39-mech-'+frame+'.png'});
    }
    assert.deepEqual(await p.evaluate(()=>['mute','musicMute','volume.music','volume.sound'].map(k=>localStorage.getItem('640k.'+k))),['1',null,'0','0']);
    await p.close();
    for(const [seed,expected] of [
      [{'bootSeen':'1'},[true,true,0,.4]],
      [{'v3':'{}','legacyMusic':'0'},[true,false,0,.4]],
      [{'audio.v1':'bad'},[false,false,1,1]]
    ]){
      const old=await browser.newPage();
      await old.addInitScript(data=>{
        localStorage.setItem('640k.mute','1');
        localStorage.setItem('640k.volume.music','0.4');
        localStorage.setItem('640k.volume.sound','0');
        for(const [k,v] of Object.entries(data))localStorage.setItem(k==='legacyMusic'?'640k.musicMute':'640k.sporewars.'+k,v);
      },seed);
      await old.goto(url);await old.waitForFunction("typeof SFX!=='undefined'");
      assert.deepEqual(await settings(old),expected);
      if(seed.bootSeen){
        await old.evaluate(()=>{SFX.toggleMute();SFX.setVolume('sound',.7);});
        await old.reload();await old.waitForFunction("typeof SFX!=='undefined'");
        assert.deepEqual(await settings(old),[false,true,.7,.4]);
      }
      await old.close();
    }
    const phone=await browser.newPage({viewport:{width:800,height:450},hasTouch:true});
    await configureSink(phone);
    phone.on('pageerror',e=>errors.push(e.message));
    await phone.route('**/space-adventure.m4a',route=>route.abort());
    await phone.goto(url);
    assert.deepEqual(await settings(phone),[false,false,1,1]);
    await phone.waitForFunction("typeof mode!=='undefined'&&assetsReady&&t>60");
    if(await phone.evaluate(()=>mode==='boot'))await phone.touchscreen.tap(700,120);
    await phone.waitForFunction("mode==='title'&&t>15");
    await phone.touchscreen.tap(700,120);
    await phone.waitForFunction("SFX.unlock()?.state==='running'");
    await phone.evaluate(()=>{
      const start=OscillatorNode.prototype.start;
      window.notes=0;
      OscillatorNode.prototype.start=function(...args){window.notes++;return start.apply(this,args);};
    });
    await phone.waitForFunction('notes>2');
    await phone.touchscreen.tap(160,245);
    await phone.waitForFunction("mode==='play'&&level===1");
    await phone.evaluate(()=>{window.notes=0;});
    await phone.waitForFunction('notes>12');
    await phone.close();
    assert.deepEqual(errors,[]);
    console.log('PASS title audio, settings, portal mute, gameplay handover nine entrance cues, touch and fallback');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
