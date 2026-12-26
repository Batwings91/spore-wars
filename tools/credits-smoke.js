#!/usr/bin/env node
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.env.URL||'http://127.0.0.1:8000/index.html';
const expected=fs.readFileSync(require('node:path').join(__dirname,'../CREDITS.txt'),'utf8');
(async()=>{
  fs.mkdirSync('tools/smoke-out',{recursive:true});
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await browser.newPage({viewport:{width:800,height:450},hasTouch:true});
    const errors=[];let requests=0;
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/CREDITS.txt',route=>++requests===1?route.abort():route.continue());
    await p.goto(url);
    await p.waitForFunction("assetsReady&&t>60");
    if(await p.evaluate(()=>mode==='boot'))await p.keyboard.press('Enter');
    await p.waitForFunction("mode==='title'&&t>15");
    assert.equal(requests,0);
    for(const key of ['ArrowUp','ArrowUp','Enter'])await p.keyboard.press(key);
    const body=p.locator('#credits article');
    await p.getByText('Credits unavailable',{exact:false}).waitFor();
    await p.keyboard.press('Escape');
    await p.waitForFunction('!creditDialog.open&&titleSel===0');
    await p.mouse.click(600,375);
    await p.waitForSelector('#credits article[data-loaded=yes]');
    assert.equal(await body.textContent(),expected);
    const links=await body.locator('a').evaluateAll(nodes=>nodes.map(a=>[a.href,a.rel,a.target]));
    assert.deepEqual(links,expected.match(/https:\/\/[^\s)]+/g).map(url=>[url,'noopener noreferrer','_blank']));
    assert.equal(await p.locator('#credits select option').count(),5);
    await p.keyboard.press('q');
    assert.equal(await p.evaluate(()=>mode),'title');
    await p.screenshot({path:'tools/smoke-out/38-credits.png'});
    await p.selectOption('#credits select','4');
    assert(await body.evaluate(el=>el.scrollTop>0));
    await p.getByRole('button',{name:'Close'}).click();
    await p.setViewportSize({width:390,height:844});
    await p.waitForFunction('!creditDialog.open&&titleSel===0&&cv.getBoundingClientRect().width<=390');
    const r=await p.locator('canvas').boundingBox();
    await p.touchscreen.tap(r.x+r.width*481/640,r.y+r.height*300/360);
    await body.waitFor();
    assert(await body.evaluate(el=>!el.scrollTop&&el.scrollWidth<=el.clientWidth));
    await p.screenshot({path:'tools/smoke-out/38-phone.png'});
    const session=await p.context().newCDPSession(p);
    for(const [type,y] of [['touchStart',610],['touchMove',400],['touchMove',200],['touchEnd',0]]){
      await session.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:180,y}]:[]});
    }
    await p.waitForFunction("creditDialog.querySelector('article').scrollTop>0");
    // Wait for the swipe to settle before tapping so Chrome does not consume the tap to stop inertia.
    await body.evaluate(el=>new Promise(resolve=>{
      let y=el.scrollTop,stable=0;
      function frame(){
        stable=el.scrollTop===y?stable+1:0;y=el.scrollTop;
        if(stable>=5)resolve();else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }));
    await p.getByRole('button',{name:'Close'}).tap();
    await p.waitForFunction("!creditDialog.open&&mode==='title'&&titleSel===0");
    await p.evaluate(()=>{save.replay=1;});
    await p.keyboard.press('ArrowUp');
    assert.equal(await p.evaluate(()=>titleSel),7);
    await p.keyboard.press('Enter');
    await p.waitForFunction("mode==='play'&&campaignLoop===1");
    assert.equal(requests,2);assert.deepEqual(errors,[]);
    console.log('PASS credits parity, links, navigation, retry, caching, keyboard, mouse and portrait touch scroll');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
