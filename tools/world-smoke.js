#!/usr/bin/env node
// Phase 3 living-world regression over Chrome DevTools Protocol. Serve the project on port 8000 first.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),{webSocketImpl}=require('./cdp-socket');
const WebSocketImpl=webSocketImpl();
const BASE=process.env.URL||'http://localhost:8000/index.html',PORT=Number(process.env.SMOKE_PORT)||9471;
const CANDIDATES=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].filter(Boolean);
const EXE=CANDIDATES.find(p=>fs.existsSync(p));if(!EXE){console.error('No Chrome/Edge found; set CHROME=<path>');process.exit(2);}
const OUT=path.join(__dirname,'smoke-out');fs.mkdirSync(OUT,{recursive:true});
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'spore-world-smoke-'));
const chrome=spawn(EXE,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--autoplay-policy=no-user-gesture-required',
  '--remote-allow-origins=*','--remote-debugging-port='+PORT,'--window-size=1280,760','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),errors=[];
const keepAlive=setInterval(()=>{},1000);
function finish(code){clearInterval(keepAlive);try{chrome.kill();}catch(e){}try{fs.rmSync(profile,{recursive:true,force:true});}catch(e){}process.exit(code);}
(async()=>{
  let wsUrl;for(let i=0;i<50&&!wsUrl;i++){try{const l=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(),pg=l.find(t=>t.type==='page');if(pg)wsUrl=pg.webSocketDebuggerUrl;}catch(e){}if(!wsUrl)await sleep(200);}
  if(!wsUrl)throw new Error('no CDP page target');wsUrl=wsUrl.replace('localhost','127.0.0.1');
  const ws=new WebSocketImpl(wsUrl);await Promise.race([new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=()=>reject(Error('CDP websocket failed'));ws.onclose=()=>reject(Error('CDP websocket closed before opening'));}),sleep(20000).then(()=>{throw Error('CDP websocket open timeout');})]);let id=0;const pending={};
  const onMessage=async payload=>{const data=payload&&payload.data!==undefined?payload.data:payload,raw=typeof data==='string'?data:data&&typeof data.text==='function'?await data.text():Buffer.from(data).toString('utf8'),m=JSON.parse(raw);if(m.id&&pending[m.id]){clearTimeout(pending[m.id].timer);pending[m.id].resolve(m.result||m.error);delete pending[m.id];}
    if(m.method==='Runtime.exceptionThrown')errors.push('EXCEPTION: '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text));
    if(m.method==='Runtime.consoleAPICalled'&&(m.params.type==='error'||m.params.type==='warning'))errors.push(m.params.type.toUpperCase()+': '+m.params.args.map(a=>a.value??a.description).join(' '));
    if(m.method==='Log.entryAdded'&&m.params.entry.level==='error'&&!/favicon|sdk\.crazygames\.com/.test(m.params.entry.text+m.params.entry.url))errors.push('LOG: '+m.params.entry.text+' '+(m.params.entry.url||''));};
  if(typeof ws.on==='function')ws.on('message',onMessage);else ws.addEventListener('message',onMessage);
  const send=(method,params={})=>new Promise((resolve,reject)=>{const i=++id,timer=setTimeout(()=>{delete pending[i];reject(Error('CDP timeout: '+method));},10000);pending[i]={resolve,timer};ws.send(JSON.stringify({id:i,method,params}));});
  const evalJs=async expr=>{
    const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result?.value;
  };
  const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(OUT,name+'.png'),Buffer.from(r.data,'base64'));console.log('shot',name);};
  await send('Page.enable');await send('Runtime.enable');await send('Log.enable');await send('Page.navigate',{url:BASE});
  let ready=false;for(let i=0;i<120;i++){await sleep(250);ready=await evalJs("typeof assetsReady!=='undefined'&&(assetsReady||assetsFailed)&&typeof t!=='undefined'&&t>60");if(ready)break;}if(!ready)throw Error('boot timeout');
  await evalJs('requestAnimationFrame=()=>0');await sleep(100);
  const check=async code=>{const r=await evalJs('(()=>{'+code+';return true})()');if(r!==true)throw Error('Check failed: '+code+' | '+errors.join(' | '));};

  await check(`
    if(!IMG.foreground||IMG.foreground.width!==1200)throw Error('edge artwork');
    const original=IMG.foreground,previous=reduceEffects;
    const mask=flightMask(FIGHTER_MASK);
    if(mask!==flightMask(FIGHTER_MASK)||!mask.mask.getContext('2d').getImageData(0,0,mask.mask.width,mask.mask.height).data.some((v,i)=>i%4===3&&v>128))throw Error('empty or uncached shadow');
    newRun();mode='play';ship.inv=0;
    try{
      for(let stage=0;stage<5;stage++){
        worldStage=worldFrom=stage;level=stage*5+1;worldScroll=170;paused=true;
        const state=JSON.stringify([ship,worldScroll,ground,enemies,t]);
        stepLogic();render();render();
        if(JSON.stringify([ship,worldScroll,ground,enemies,t])!==state)throw Error('paused depth drift '+stage);
        paused=false;
      }
      reduceEffects=true;render();delete IMG.foreground;render();
    }finally{IMG.foreground=original;reduceEffects=previous;paused=false;}
    const draw=ctx.drawImage,centres=[];
    const e={x:240,y:100,t:30,ct:60,tent:[]};
    ctx.drawImage=function(im,x,y,w,h){
      if(im===IMG.lurker_body)centres.push((x+w/2)/K);
      return draw.call(this,im,x,y,w,h);
    };
    try{for(let i=0;i<5;i++){e.x+=.1;drawLurkerArt(e);}}finally{ctx.drawImage=draw;}
    if(centres.length!==5||centres.some((x,i)=>Math.abs(x-240-(i+1)*.1)>1e-6))throw Error('rounded lurker motion');
  `);
  await check("for(let s=1;s<=4;s++){const c=faunaDecor(s);if(c.width!==X(PW)||c.height!==FAUNA_DECOR_H||faunaDecor(s)!==c)throw Error('decor cache '+s);}if(FAUNA_DECOR.filter(Boolean).length!==1||!FAUNA_DECOR[4])throw Error('decor eviction');if(WALL_FAUNA_LIMIT!==3)throw Error('fauna cap');if(!IMG.wall_fauna||IMG.wall_fauna.width!==768||IMG.wall_fauna.height!==232)throw Error('painted fauna sheet');if([wallFaunaFrame('spitter',false),wallFaunaFrame('spitter',true),wallFaunaFrame('snap',false),wallFaunaFrame('snap',true)].join(',')!=='0,1,2,3')throw Error('painted fauna frames');");
  await check("newRun();mode='play';level=6;worldStage=worldFrom=1;worldNotice=0;ship.inv=0;shield=0;wallFauna=[];eshots=[];const e=spawnWallFauna('spitter',-1);e.anchor=worldScroll-X(120);e.ct=WALL_FAUNA.spitter.tell;updateWallFauna();if(e.ct!==WALL_FAUNA.spitter.tell-1||!Number.isFinite(e.aim))throw Error('spitter tell');e.ct=1;updateWallFauna();const s=eshots.find(q=>q.fauna==='spore');if(!s||s.radius!==6||Math.abs(Math.hypot(s.vx,s.vy)-1.15)>.001||e.ct!==WALL_FAUNA.spitter.cycle+(e.id%3)*17)throw Error('spitter fire/cadence');");
  await check("wallFauna=[];const e=spawnWallFauna('snap',-1);e.anchor=worldScroll-X(ship.y);e.ct=WALL_FAUNA.snap.active;ship.x=PX+44;ship.inv=0;ship.hull=3;updateWallFauna();if(ship.hull!==2||e.ct!==WALL_FAUNA.snap.active-1)throw Error('snap active damage');");
  await check("paused=true;wallFauna[0].ct=20;routeSegment=spawnRouteSegment();routeSegment.y=30;const before=JSON.stringify([wallFauna,routeSegment,worldScroll,ship.x,ship.y]);stepLogic();if(JSON.stringify([wallFauna,routeSegment,worldScroll,ship.x,ship.y])!==before)throw Error('pause freeze');paused=false;");
  await check("save.sideLaser=1;routeSegment=spawnRouteSegment();routeSegment.y=80;const c=routeLaneClearance();if(c.left<c.required||c.right<c.required||routeSegment.template.telegraph<80)throw Error('mature clearance/telegraph');ship.inv=90;ship.y=180;ship.x=PX+MAX_SHIP_HALF_WIDTH;if(resolvePlayerTerrain())throw Error('left lane blocked');ship.x=PX+PW-MAX_SHIP_HALF_WIDTH;if(resolvePlayerTerrain())throw Error('right lane blocked');ship.x=PX+PW/2;ship.y=180;ship.inv=0;ship.hull=3;if(!resolvePlayerTerrain()||ship.hull!==2||routePrimitives().some(r=>rectOverlap(ship.x,ship.y,MAX_SHIP_HALF_WIDTH,23,r)))throw Error('terrain collision');");
  await check(`for(const remaining of [3,1]){
    newRun();mode='play';worldStage=worldFrom=3;level=18;waveT=100;
    routeSegment=spawnRouteSegment();routeSegment.y=80;
    ship.x=320;ship.y=180;ship.inv=shield=0;ship.hull=1;lives=remaining;
    stepLogic();render();
    if(routeSegment||lives!==remaining-1||mode!==(remaining===1?'dead':'play'))throw Error('island loss '+remaining);
    const after=t;stepLogic();render();
    if(t<=after||lives!==remaining-1||ship.hull!==(remaining===1?0:MAX_HULL))throw Error('island clock '+remaining);
  }
  newRun();mode='play';`);
  await check("resetWorldEncounters();mode='play';worldStage=worldFrom=3;level=18;boss=null;bossWarn=0;bossDying=0;sectorPending=false;for(let i=0;i<239;i++)updateRouteSegment();if(routeSegment)throw Error('early split');updateRouteSegment();if(!routeSegment||routeSpawnedLevel!==18)throw Error('split schedule');wallFauna=[];const e=spawnWallFauna('snap',-1);e.anchor=worldScroll-X(ship.y);e.ct=WALL_FAUNA.snap.active;ship.x=PX+44;ship.inv=0;ship.hull=3;updateWallFauna();if(ship.hull!==3||e.ct!==WALL_FAUNA.snap.tell+1)throw Error('split snap suppression');");
  await check("routeSegment=spawnRouteSegment();routeSegment.y=80;const enemy={x:320,y:160,hp:2,k:0},rocket={x:320,y:160,rocket:true},drop={x:320,y:160,k:'core'},fixture={x:320,y:160,hp:2};enemies=[enemy];shots=[rocket];drops=[drop];ground=[fixture];keepRouteEntitiesReachable();if(enemy.x!==320||rocket.x!==320)throw Error('air overflight');if(drop.x===320||fixture.x===320)throw Error('reward/fixture lane placement');routeSegment.y=LH+31;updateRouteSegment();if(routeSegment)throw Error('clean rejoin');");
  await check("wallFauna=[{kind:'snap'}];routeSegment=spawnRouteSegment();eshots=[{fauna:'spore'},{ground:true}];resetWorldEncounters();if(eshots.length!==1||eshots[0].fauna)throw Error('seed cleanup');wallFauna=[{kind:'snap'}];routeSegment=spawnRouteSegment();ship.inv=0;ship.hull=1;lives=3;hitShip();if(wallFauna.length||routeSegment)throw Error('life cleanup');wallFauna=[{kind:'snap'}];routeSegment=spawnRouteSegment();continueRun();if(wallFauna.length||routeSegment)throw Error('continue cleanup');wallFauna=[{kind:'snap'}];routeSegment=spawnRouteSegment();clearScene();if(wallFauna.length||routeSegment)throw Error('menu cleanup');");

  await check("newRun();mode='play';level=6;worldStage=worldFrom=1;worldNotice=0;hint=0;ship.inv=0;wallFauna=[];let a=spawnWallFauna('spitter',-1);a.y=118;a.ct=20;a=spawnWallFauna('snap',1);a.y=205;a.ct=18;render();");await shot('phase3-salvage-fauna');
  await check("const painted=IMG.wall_fauna;IMG.wall_fauna=null;render();IMG.wall_fauna=painted;");await shot('phase3-salvage-fauna-fallback');
  await check("worldStage=worldFrom=2;wallFauna=[];let a=spawnWallFauna('spitter',1);a.y=140;a.ct=22;render();");await shot('phase3-wilds-fauna');
  await check("worldStage=worldFrom=3;level=18;routeSegment=spawnRouteSegment();routeSegment.y=24;wallFauna=[];ship.x=PX+80;render();");await shot('phase3-labyrinth-split');
  await check(`
    const label=hangarText,seen=[],state=JSON.stringify(routeSegment);
    try{
      hangarText=(s,...args)=>{seen.push(s);label(s,...args);};
      routeSegment.y=-90;drawRouteSegments();
      if(seen.length!==1||!seen[0].includes('PASS EITHER SIDE'))throw Error('route guidance');
    }finally{routeSegment.y=24;hangarText=label;}
    if(JSON.stringify(routeSegment)!==state)throw Error('route geometry changed');
    for(const kind of ['spitter','snap']){
      const e={kind,id:0,ct:WALL_FAUNA[kind].tell,flash:0};
      let prev=0;
      for(;e.ct>0;e.ct--){
        const value=wallFaunaOpen(e),before=JSON.stringify(e);
        drawBloom(e,IMG.wall_fauna);
        if(value<prev||value-prev>.1||JSON.stringify(e)!==before)throw Error('bloom opening');
        prev=value;
      }
    }
    render();
  `);
  await send('Emulation.setDeviceMetricsOverride',{width:800,height:500,deviceScaleFactor:1,mobile:false});await sleep(250);await shot('phase3-labyrinth-split-small');await send('Emulation.clearDeviceMetricsOverride');await sleep(250);
  await check("worldStage=worldFrom=4;level=21;routeSegment=null;wallFauna=[];let a=spawnWallFauna('snap',-1);a.y=170;a.ct=12;render();");await shot('phase3-brood-fauna');
  await check("for(const kind of ['spitter','snap']){const e={kind,id:0,ct:WALL_FAUNA[kind].tell};if(wallFaunaOpen(e)!==0)throw Error('pose starts closed');e.ct-=9;const mid=wallFaunaOpen(e);if(mid<=0||mid>=1)throw Error('pose must ease');e.ct=1;if(wallFaunaOpen(e)!==1)throw Error('attack pose');e.ct=WALL_FAUNA[kind].cycle-9;if(wallFaunaOpen(e)!==0.5)throw Error('recovery pose');}const anchor=19.35,before=groundRenderY(anchor);worldScroll+=1.1;if(Math.abs(groundRenderY(anchor)-before-1.1)>1e-9)throw Error('subpixel scroll');worldScroll-=1.1;");
  await check(`
    newRun();mode='play';level=1;worldStage=worldFrom=0;hint=worldNotice=0;ground=[];
    groundWrecks=[0,1,2].map(variant=>({x:210+110*variant,y:160,anchor:worldScroll-320.5,stage:0,world:0,variant,seed:29+variant,heat:50,age:40}));
    const art=IMG.foundry_wrecks,draw=ctx.drawImage,cells=[],before=JSON.stringify(groundWrecks);
    if(art?.width!==768||art.height!==768)throw Error('Foundry sheet missing');
    ctx.drawImage=function(img,x,y,...rest){
      if(img===art)cells.push((x+2*y)/384);
      return draw.call(this,img,x,y,...rest);
    };
    try{
      drawGroundDebris();drawShard({x:200,y:150,vx:1,vy:2,spin:1,life:22,large:true});
      if(cells.join()!=='0,3,3,1,3,3,2,3,3,3')throw Error('wreck or scrap frames '+cells);
      delete IMG.foundry_wrecks;drawGroundDebris();
      if(cells.length!==10||before!==JSON.stringify(groundWrecks))throw Error('wreck fallback or drift');
    }finally{ctx.drawImage=draw;IMG.foundry_wrecks=art;}
    render();
  `);await shot('foundry-painted-wrecks');
  await check(`
    newRun();mode='play';level=2;resetWorld(2);worldNotice=hint=0;ship.inv=0;groundTimer=999;
    const make=(variant,x,ct)=>({variant,x,y:120,ct,anchor:worldScroll-X(120),stage:0,world:0,hp:4,aim:1.2,flash:0});
    const charge=SFX.turretCharge,arc=ctx.arc,draw=ctx.drawImage;
    let calls=0,muzzles=0;
    try{
      SFX.turretCharge=()=>calls++;
      ctx.arc=function(x,y,r,...args){
        if(r===X(22)||r===X(25))throw Error('warning ring');
        return arc.call(this,x,y,r,...args);
      };
      ctx.drawImage=function(im,...args){
        if(im===ORGAN_LIGHT)muzzles++;
        return draw.call(this,im,...args);
      };
      for(const variant of [0,1,2]){
        const e=make(variant,230,46);ground=[e];eshots=[];muzzles=0;
        drawGroundEnemy(e);if(muzzles)throw Error('early tell');
        updateGround();drawGroundEnemy(e);
        if(muzzles!==(variant===1?2:1)||calls!==variant+1)throw Error('charge count');
        const aim=e.aim;
        for(let i=0;i<44;i++)updateGround();
        if(eshots.length||e.aim!==aim)throw Error('early fire');
        updateGround();
        if(eshots.length!==(variant===1?2:1)||calls!==variant+1)throw Error('release count');
        for(const [j,shot] of eshots.entries()){
          const angle=aim+(variant===1?(j? .12:-.12):0);
          if(Math.abs(shot.vx-Math.cos(angle)*1.7)>1e-6||Math.abs(shot.vy-Math.sin(angle)*1.7)>1e-6)throw Error('bearing');
        }
      }
    }finally{SFX.turretCharge=charge;ctx.arc=arc;ctx.drawImage=draw;}
    eshots=[];ground=[make(0,174,6),make(1,452,12),make(2,320,22)];render();
  `);await shot('40-turrets');
  await check(`
    newRun();mode='play';level=11;resetWorld(11);worldNotice=hint=0;ship.inv=0;
    const art=IMG.ground_wrecks,draw=ctx.drawImage;
    if(art.width!==384||art.height!==384)throw Error('wreck sheet');
    groundWrecks=[0,1,2,3].map(i=>({x:155+i*108,y:175,anchor:worldScroll-X(175),
      stage:i?2:1,world:i?2:1,variant:i===3?2:0,seed:20+(i===2?1:0),heat:0,age:70}));
    for(const w of groundWrecks)addGroundImpact(w,w.x,w.y+18);
    if(groundMarks.length)throw Error('detached organic residue');
    addGroundImpact({...groundWrecks[0],stage:0,world:0},155,175);
    if(groundMarks.length!==1)throw Error('missing scorch');
    groundMarks=[];booms=[];
    const cells=[],ys=[];
    ctx.drawImage=function(im,...args){
      if(im===art)cells.push(args[0]/192+2*args[1]/192);
      if(im===IMG.foreground)ys.push(this.getTransform().f);
      return draw.call(this,im,...args);
    };
    try{
      drawGroundDebris();
      if(String(cells)!=='0,1,2,3')throw Error('wreck crops '+cells);
      drawWorldDepth();const n=ys.length;
      worldScroll+=1.1;drawWorldDepth();worldScroll-=1.1;
      if(!n||Math.abs(ys[n]-ys[0]-1.1*ctx.getTransform().d)>0.001)throw Error('Wilds root drift '+ys);
    }finally{ctx.drawImage=draw;}
    render();
  `);await shot('40-wilds');
  await check("if(!IMG.ground_wrecks||!IMG.spore_globule||!IMG.snap_barb)throw Error('organic assets');newRun();mode='play';level=6;worldStage=worldFrom=1;worldNotice=0;hint=0;ground=[];groundWrecks=[0,1,2].map((variant,i)=>({x:PX+95+i*120,y:175,anchor:worldScroll-350,stage:1,world:i===1?2:1,variant,seed:29+i,heat:0,age:120}));wallFauna=[];let a=spawnWallFauna('spitter',-1);a.y=100.25;a.ct=28;a=spawnWallFauna('snap',1);a.y=230.25;a.ct=18;eshots=[{x:230,y:110,vx:1,vy:0,fauna:'spore',radius:6},{x:360,y:240,vx:-1,vy:1,ground:true,bio:true}];const state=JSON.stringify([groundWrecks,wallFauna,eshots,worldScroll,t]);render();if(state!==JSON.stringify([groundWrecks,wallFauna,eshots,worldScroll,t]))throw Error('render mutated state');");await shot('organic-art-salvage');
  await check("const names=['ground_wrecks','spore_globule','snap_barb'],art=names.map(n=>IMG[n]);names.forEach(n=>IMG[n]=null);render();names.forEach((n,i)=>IMG[n]=art[i]);");await shot('organic-art-fallback');
  await send('Emulation.setDeviceMetricsOverride',{width:800,height:500,deviceScaleFactor:1,mobile:false});await sleep(100);await check('render()');await shot('organic-art-small');await send('Emulation.clearDeviceMetricsOverride');
  await check(`
    // Schedule both spawners in normal update order, with the floor moving.
    for(let wave=6;wave<=24;wave++){
      if(wave%5===0)continue;
      newRun();mode='play';level=wave;worldStage=worldFrom=worldForWave(level);
      for(let frame=0;frame<1800;frame++){
        updateWorld();updateGround();updateWallFauna();eshots=[];
        for(const f of wallFauna)for(const g of ground){
          if(Math.abs(f.x-g.x)<96&&Math.abs(f.y-g.y)<79.99)
            throw Error('wall fixture overlap '+wave+' at tick '+frame);
        }
      }
      if(faunaCount<4||groundCount<8)throw Error('fixture starvation '+wave);
    }
    newRun();mode='play';level=6;worldStage=worldFrom=1;
    spawnWallFauna('snap',-1);spawnWallFauna('spitter',1);
    groundTimer=1;updateGround();
    if(groundCount||ground.length)throw Error('blocked turret must wait');
    wallFauna.pop();updateGround();
    if(groundCount!==1||ground[0].x<LW/2)throw Error('turret retry');
    resetWorldEncounters();ground.push({...ground[0],x:PX+45});
    faunaTimer=1;updateWallFauna();
    if(faunaCount||wallFauna.length)throw Error('blocked flower must wait');
    ground.pop();updateWallFauna();
    if(faunaCount!==1||wallFauna[0].x>LW/2)throw Error('flower retry');
  `);
  await check(`
    for(const wave of [1,2,3,4]){
      newRun();mode='play';level=wave;waveT=fireT=999;t=0;
      groundTimer=99;spiderTimer=1;
      for(let i=0;i<99;i++)update();
      if(wave===4){
        if(!groundCount||!wallFauna.length)throw Error('wave four cadence');
      }else{
        if(groundCount||wallFauna.length||groundTimer!==50)throw Error('opening pressure '+wave);
        for(let i=0;i<99;i++)update();
        if(groundCount!==1||wallFauna.length||spiderTimer!==200)throw Error('opening sentry '+wave);
      }
    }
    newRun();mode='play';level=4;worldStage=worldFrom=0;groundTimer=240;
    function advance(n){
      for(let i=0;i<n;i++){
        updateWorld();updateGround();updateWallFauna();
        for(const e of wallFauna)for(const g of ground)
          if(Math.abs(g.x-e.x)<75&&Math.abs(g.y-e.y)<79)throw Error('spider clearance');
      }
    }
    advance(99);if(wallFauna.length)throw Error('early spider');
    advance(160);
    const e=wallFauna[0],art=IMG.foundry_spider;
    if(!art||art.width!==768||e.kind!=='spider'||e.x!==PX+34||e.age!==SPIDER_LOCK||e.y!==142)throw Error('first lock');
    const state=JSON.stringify([e,worldScroll]),reduced=reduceEffects;
    try{
      paused=true;stepLogic();render();reduceEffects=true;render();delete IMG.foundry_spider;render();
      if(state!==JSON.stringify([e,worldScroll]))throw Error('spider pause drift');
    }finally{IMG.foundry_spider=art;reduceEffects=reduced;paused=false;}
    const a=e.aim;ship.x+=70;advance(59);
    if(eshots.some(s=>s.fauna==='spider')||e.aim!==a)throw Error('aim drift');
    advance(1);advance(100);
    const bolts=eshots.filter(s=>s.fauna==='spider');
    if(bolts.length!==1||Math.abs(bolts[0].vx-Math.cos(a)*1.35)>.001||wallFauna.length)throw Error('single shot or retreat');
    resetWorldEncounters();ground=[];groundTimer=500;spiderTimer=1;
    advance(100);const target=wallFauna[0];
    if(rocketTarget(target.x,ship.y)!==target)throw Error('spider target');
    hitWallTarget(target,3);hitWallTarget(target,3);
    if(drops.length!==1||drops[0].k!=='core'||!booms.some(b=>b.kind==='shard'))throw Error('mechanical salvage');
    bossWarn=1;advance(1);if(wallFauna.length)throw Error('boss suppression');
    bossWarn=0;ground=[];spiderTimer=1;groundTimer=500;
    ground.push({x:PX+45,y:20,anchor:worldScroll-X(20),hp:4,ct:500,flash:0});
    spiderSide=1;advance(160);
    if(wallFauna[0].stop<=142)throw Error('short climb');
    ship.x=wallFauna[0].x;ship.y=wallFauna[0].y+33;
    advance(60);if(eshots.some(s=>s.fauna==='spider'))throw Error('point blank shot');
  `);
  await check(`
    newRun();mode='play';level=1;paused=false;resetWorld(1);
    const fan=machinery[0];
    shots=[{x:fan.x,y:fan.y,dmg:3,vx:0,vy:-8,g:0}];shootMachinery();shootMachinery();
    if(fan.hp!==3||shots.length!==1)throw Error('machine shot repeat or absorption');
    ship.x=fan.x+50;ship.y=300;damageWithSideLasers();
    if(fan.hp>=3)throw Error('lances missed fan');
    bombs=1;fireBomb();hitMachine(fan,6);
    if(fan.hp||drops.filter(d=>d.cache).length!==1)throw Error('bomb or repeated cache');
    const art=IMG.industrial_damage;IMG.industrial_damage=null;render();IMG.industrial_damage=art;
    for(const stage of [0,1]){
      worldStage=stage;resetMachinery();drops=[];
      let destroyed=0;
      for(let i=0;i<600;i++){
        advanceMachinery(10);booms=[];
        for(const m of machinery)if(m.hp&&m.y>0&&m.y<LH){hitMachine(m,6);destroyed++;}
      }
      if(destroyed<30||drops.length!==3||drops.some(d=>!d.cache||d.value!==2))throw Error('machine recycling or cache cap '+stage);
    }
    for(const wave of [1,6,11,16,21]){
      resetWorld(wave);drops=[];booms=[];
      if(hiddenCaches||wave>=11&&machinery.some(m=>!m.bio))throw Error('industrial state leaked');
      const f=machinery.find(m=>m.fixture&&m.y>0&&m.y<LH);
      if(!f||f.bio!==(wave>=11)||!IMG.wall_life)throw Error('missing wall fixture '+wave);
      shots=[{x:f.x,y:f.y,dmg:2}];shootMachinery();shootMachinery();
      if(f.hp!==2||shots.length!==1)throw Error('wall penetration '+wave);
      hitMachine(f,2);hitMachine(f,2);
      if(f.hp||drops.length||booms.filter(b=>b.kind==='exp_small').length!==1)throw Error('wall burst '+wave);
      const atlas=IMG.wall_life;IMG.wall_life=null;drawWorldDepth();IMG.wall_life=atlas;
      f.y=LH+53;advanceMachinery(1);
      if(f.hp!==4||f.y>=0)throw Error('wall recycling '+wave);
    }
    shots=[];
  `);
  if(errors.length)throw Error(errors.join('\n'));
  await check(`
    newRun();mode='play';level=11;worldStage=worldFrom=2;waveT=500;fireT=500;
    const f=spawnWallFauna('spitter',-1);f.anchor=worldScroll-X(140);
    shots=Array.from({length:5},()=>({x:wallTargetX(f),y:148,vx:0,vy:-8,dmg:1,g:0}));
    update();
    if(wallFauna.includes(f)||drops.length!==1||score!==40)throw Error('spitter destruction');
    const snap=spawnWallFauna('snap',1);snap.y=150;
    if(rocketTarget(wallTargetX(snap),300)!==snap)throw Error('flower targeting');
    ship.x=wallTargetX(snap)-50;damageWithSideLasers();
    if(snap.hp>=4)throw Error('beam missed flower');
    bombs=1;fireBomb();if(wallFauna.length||drops.length!==2)throw Error('bomb flower reward');
  `);
  console.log('PASS painted fauna/fallback, cache/tells/fire/cadence/damage/pause/lifecycle, split telegraph/collision/mature clearance/rejoin and reachable rewards');ws.close();finish(0);
})().catch(e=>{console.error(e);finish(2);});
