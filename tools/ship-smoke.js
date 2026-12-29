#!/usr/bin/env node
// Ship/shop regression over Chrome DevTools Protocol. Serve the game on port 8000, then run node tools/ship-smoke.js.
// Uses a fresh browser profile; output is in tools/smoke-out (ignored).
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),{webSocketImpl}=require('./cdp-socket');
const WebSocketImpl=webSocketImpl();
const BASE=process.env.URL||'http://localhost:8000/index.html',PORT=Number(process.env.SMOKE_PORT)||9464;
const CANDIDATES=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].filter(Boolean);
const EXE=CANDIDATES.find(p=>fs.existsSync(p));if(!EXE){console.error('No Chrome/Edge found; set CHROME=<path>');process.exit(2);}
const OUT=path.join(__dirname,'smoke-out');fs.mkdirSync(OUT,{recursive:true});
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'spore-smoke-'));
const chrome=spawn(EXE,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--autoplay-policy=no-user-gesture-required',
  '--remote-allow-origins=*','--remote-debugging-port='+PORT,'--window-size=1280,760','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errors=[];
const keepAlive=setInterval(()=>{},1000);
function finish(code){clearInterval(keepAlive);try{chrome.kill();}catch(e){}try{fs.rmSync(profile,{recursive:true,force:true});}catch(e){}process.exit(code);}
(async()=>{
  let wsUrl;for(let i=0;i<50&&!wsUrl;i++){try{const l=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();const pg=l.find(t=>t.type==='page');if(pg)wsUrl=pg.webSocketDebuggerUrl;}catch(e){}if(!wsUrl)await sleep(200);}
  if(!wsUrl)throw new Error('no CDP page target');wsUrl=wsUrl.replace('localhost','127.0.0.1');
  const ws=new WebSocketImpl(wsUrl);ws.binaryType='arraybuffer';await Promise.race([new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=()=>reject(Error('CDP websocket failed'));ws.onclose=()=>reject(Error('CDP websocket closed before opening'));}),sleep(20000).then(()=>{throw Error('CDP websocket open timeout');})]);
  let id=0;const pending={};
  ws.addEventListener('message',ev=>{const raw=typeof ev.data==='string'?ev.data:Buffer.from(ev.data).toString('utf8'),m=JSON.parse(raw);if(m.id&&pending[m.id]){clearTimeout(pending[m.id].timer);pending[m.id].resolve(m.result||m.error);delete pending[m.id];}
    if(m.method==='Runtime.exceptionThrown')errors.push('EXCEPTION: '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text));
    if(m.method==='Runtime.consoleAPICalled'&&(m.params.type==='error'||m.params.type==='warning'))errors.push(m.params.type.toUpperCase()+': '+m.params.args.map(a=>a.value??a.description).join(' '));
    if(m.method==='Log.entryAdded'&&m.params.entry.level==='error'&&!/favicon|sdk\.crazygames\.com/.test(m.params.entry.text+m.params.entry.url))errors.push('LOG: '+m.params.entry.text+' '+(m.params.entry.url||''));});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const i=++id,timer=setTimeout(()=>{delete pending[i];reject(Error('CDP timeout: '+method));},10000);pending[i]={resolve,timer};ws.send(JSON.stringify({id:i,method,params}));});
  await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
  const VK={Enter:13,Escape:27,ArrowUp:38,ArrowDown:40,Space:32,KeyP:80,KeyQ:81};
  const KEYS={Enter:'Enter',Escape:'Escape',ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',Space:' ',KeyP:'p',KeyQ:'q'};
  const key=async code=>{const b={code,key:KEYS[code],windowsVirtualKeyCode:VK[code],nativeVirtualKeyCode:VK[code]};
    await send('Input.dispatchKeyEvent',{type:code==='Space'?'keyDown':'rawKeyDown',...b,...(code==='Space'?{text:' '}:{})});await send('Input.dispatchKeyEvent',{type:'keyUp',...b});await sleep(60);};
  const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(OUT,name+'.png'),Buffer.from(r.data,'base64'));console.log('shot',name);};
  const evalJs=async expr=>(await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true})).result?.value;
  // Navigate, then wait until resource loading has settled (the boot screen ignores keys until assets are in),
  // plus the boot screen's own 60-tick minimum.
  const go=async url=>{await send('Page.navigate',{url});let last=-1,stable=0;
    for(let i=0;i<80;i++){await sleep(500);const n=await evalJs("performance.getEntriesByType('resource').length");if(n===last&&i>=2)stable++;else stable=0;last=n;if(stable>=2)break;}
    let ready=false;
    for(let i=0;i<120;i++){ready=await evalJs("typeof assetsReady!=='undefined'&&(assetsReady||assetsFailed)&&typeof t!=='undefined'&&t>60");if(ready)break;await sleep(250);}
    if(!ready)throw new Error('Boot assets did not settle within 30 seconds');
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
    await sleep(1500);};







  await go(BASE);await evalJs('requestAnimationFrame=()=>0');await sleep(100);
  const check=async code=>{const r=await evalJs('(()=>{'+code+';return true})()');if(r!==true)throw Error('Check failed '+code+' '+errors.join(' | '));};

  await check("if(save.rockets!==0||save.sideLaser!==0)throw Error('fresh save equipment');newRun();mode='play';ship.inv=0;hint=0;level=1;worldNotice=0;if(!IMG.player_hull)throw Error('hull missing');");
  for(const [width,height] of [[1920,1080],[2560,1440],[3840,2160],[1280,720]]){
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await check("fit();render();const r=cv.getBoundingClientRect(),p=pos({clientX:r.left+r.width/2,clientY:r.top+r.height/2});if(cv.width!=="+width+"||cv.height!=="+height+"||p.x!==320||p.y!==180||ctx.getTransform().a!==cv.width/W)throw Error('display fit');");
    if(width===1920){
      await shot('ship-1080p');
      await check("if(IMG.foundry_fleet?.width!==816)throw Error('fleet atlas');enemies=[0,1,2].map(k=>({k,x:220+100*k,y:135,t:28,ph:0,ct:5,hp:1}));const state=JSON.stringify(enemies);render();if(JSON.stringify(enemies)!==state)throw Error('fleet render mutation')");
      await shot('fleet-hd');
      await check("const art=IMG.foundry_fleet;delete IMG.foundry_fleet;render();IMG.foundry_fleet=art;enemies=[]");
      await shot('fleet-legacy');
      await check("const art=IMG.detonation;if(art?.width!==960)throw Error('missing explosion');boom(220,140,false);boom(330,140,true);booms.push({kind:'exp_boss',x:430,y:140,life:32,sc:1.4});for(let i=0;i<5;i++)update();const before=JSON.stringify(booms);render();if(before!==JSON.stringify(booms)||!booms.some(b=>b.kind==='shard'))throw Error('debris state')");
      await shot('destruction-hd');
      await check("const art=IMG.detonation;delete IMG.detonation;render();IMG.detonation=art;booms=[]");
      await shot('destruction-fallback');
      await check("if(IMG.rupture?.width!==768)throw Error('missing rupture sheet');boom(230,140,true,true);booms.push({kind:'exp_boss',bio:true,x:395,y:150,life:29});for(let i=0;i<5;i++)update();const before=JSON.stringify(booms);render();if(JSON.stringify(booms)!==before||!booms.some(b=>b.kind==='husk'))throw Error('rupture state')");
      await shot('rupture-hd');
      await check("const art=IMG.rupture;delete IMG.rupture;render();IMG.rupture=art;booms=[]");
      await shot('rupture-fallback');
    }
  }
  await send('Emulation.clearDeviceMetricsOverride');
  await check("fit();keys.r=true;update();keys.r=false;if(!(ship.bank>0))throw Error('no bank');const bank=ship.bank;render();if(ship.bank!==bank)throw Error('render changed bank');newRun();mode='play';ship.inv=0;hint=0;level=1;worldNotice=0;");
  for(let gun=0;gun<6;gun++){
    await check("wpn="+gun+";save.engine=2;save.rockets=1;shield=2;podOpen=24;rocketFlash=0;render()");await shot('ship-tier-'+gun);
    await check("const before=JSON.stringify([save,wpn,shield,podOpen,rocketT,rocketSide]);drawEquipmentPreview('weapon',"+gun+",343,120);if(JSON.stringify([save,wpn,shield,podOpen,rocketT,rocketSide])!==before)throw Error('preview mutation');");
  }
  await check(`
    const art=IMG.workshop_parts,draw=ctx.drawImage,seen=new Set();
    if(art?.width!==768||art.height!==512||!IMG.player_hd)throw Error('Workshop art missing');
    const before=JSON.stringify([save,wpn,shield,lives,shopSel]);
    ctx.drawImage=function(img,...args){
      if(img===art||img===IMG.player_hd){
        if(args.at(-1)<40*K)throw Error('small portrait');
        seen.add(img===art?args.slice(0,2).join(): 'ship');
      }
      return draw.call(this,img,...args);
    };
    try{
      SHOP.forEach(({id},i)=>{
        const {x,y,w,h}=shopTileBounds(i);
        for(const [dx,dy] of [[1,1],[w-1,h-1],[w/2,h/2]]){
          if(shopHitTest(x+dx,y+dy)!==i)throw Error('tile bounds '+id);
        }
        if(shopHitTest(x+w+2,y+h/2)!==-1||shopHitTest(x+w/2,y+h+2)!==-1)throw Error('gap '+id);
        drawShopProduct(id,1,x+w/2,y+23);
      });
      if(seen.size!==7||shopHitTest(240,100)!==-1)throw Error('portrait coverage or merchant');
      delete IMG.workshop_parts;ctx.drawImage=draw;
      for(const it of SHOP)drawShopProduct(it.id,1,350,100);
      if(before!==JSON.stringify([save,wpn,shield,lives,shopSel]))throw Error('portrait mutation');
    }finally{IMG.workshop_parts=art;ctx.drawImage=draw;}
  `);
  await check("save.weapon=2;save.engine=2;save.shield=2;save.rockets=1;save.orb=1;save.sideLaser=1;save.cores=300;mode='shop';shopSel=0;render()");await shot('ship-workshop');
  await send('Emulation.setDeviceMetricsOverride',{width:800,height:500,deviceScaleFactor:1,mobile:false});await sleep(250);await shot('ship-workshop-small');await send('Emulation.clearDeviceMetricsOverride');await sleep(250);
  await check("shopFromSector=false;const old=drawShipAssembly;let got;drawShipAssembly=(x,y,loadout)=>{got=loadout;};drawEquipmentPreview('primary',4,0,0);drawShipAssembly=old;if(got.weapon!==4||got.engine!==2||got.shield!==2||got.rockets!==1||got.orb!==1||got.sideLaser!==1)throw Error('preview lost equipment');");
  await check("shopFromSector=true;wpn=5;shield=1;orbActive=false;const old=drawShipAssembly;let got;drawShipAssembly=(x,y,loadout)=>{got=loadout;};drawEquipmentPreview('engine',3,0,0);drawShipAssembly=old;shopFromSector=false;if(got.weapon!==5||got.engine!==3||got.shield!==1||got.rockets!==1||got.orb!==0)throw Error('checkpoint preview lost live fit');");
  await check("const before=savedLoadout(),candidate=previewLoadout('ordnance',0);for(const k of Object.keys(before))if(k!=='rockets'&&candidate[k]!==before[k])throw Error('candidate changed '+k);if(candidate.rockets!==0)throw Error('candidate ordnance');save.sideLaser=0;const laser=previewLoadout('sideWeapon',1);if(laser.sideLaser!==1)throw Error('laser candidate');save.sideLaser=1;");
  await check("for(let i=0;i<GUN.length;i++)if(JSON.stringify(GUN_PORTS[i])!==JSON.stringify(GUN[i].shots.map(s=>s.slice(0,2))))throw Error('gun mount drift');if(EQUIPMENT.ordnance.tiers[1].reload!==180||EQUIPMENT.sideWeapon.tiers[1].width!==14||SHOP[3]!==EQUIPMENT.ordnance||SHOP[5]!==EQUIPMENT.sideWeapon)throw Error('equipment catalogue drift');");
  await check("wpn=MAXW;level=1;kills=lastW=0;bombDrought=0;const random=Math.random;Math.random=()=>0.99;for(let i=0;i<BOMB_DROUGHT_LIMIT-1;i++)if(dropFor({})==='b')throw Error('early forced bomb');if(dropFor({})!=='b'||bombDrought!==0)throw Error('bomb drought');Math.random=()=>0.31;if(dropFor({})!=='b'||bombDrought!==0)throw Error('random bomb');Math.random=random;");
  await check("level=16;if(rollCoreValue(0.1)!==1||rollCoreValue(0.91)!==2||rollCoreValue(0.981)!==5||rollCoreValue(0.999)!==10)throw Error('core tiers');newRun();mode='play';cores=0;drops=[{k:'core',value:10,x:ship.x,y:ship.y}];update();if(cores!==10||!floats.some(f=>f.txt==='+10 CORES'&&f.y<LH))throw Error('core value/visible text');");
  await check(`
    const kit=IMG.flight_kit,original=ctx.drawImage,cells=new Set();
    if(kit?.width!==1024||kit.height!==768)throw Error('missing flight kit');
    const flight=()=>{
      newRun();mode='play';ship.inv=0;save.sideLaser=1;sideLaserPhase=2;sideLaserT=lanceBurst=36;
      shots=Array.from({length:8},(_,g)=>({x:180+g*35,y:110,vx:0,vy:-8,g:g%6,rocket:g>=6,orb:g===7,life:80}));
      drops=[{k:'h',x:220,y:180},{k:'o',x:420,y:180}];
      const state=JSON.stringify([shots,drops,ship,bombs,sideLaserT]);
      render();
      if(state!==JSON.stringify([shots,drops,ship,bombs,sideLaserT]))throw Error('flight draw mutated combat');
    };
    const prevLaser=save.sideLaser,prevReduced=reduceEffects;
    try{
      reduceEffects=false;
      ctx.drawImage=function(img,x,y,...args){
        if(img===kit)cells.add((x-2)/256+4*(y-2)/256);
        return original.call(this,img,x,y,...args);
      };
      flight();
      for(let n=0;n<12;n++)if(!cells.has(n))throw Error('flight kit cell '+n);
      cells.clear();delete IMG.flight_kit;flight();
      if(cells.size)throw Error('flight kit fallback');
    }finally{
      ctx.drawImage=original;IMG.flight_kit=kit;save.sideLaser=prevLaser;reduceEffects=prevReduced;newRun();
    }
    const sheet=IMG.armament,draw=ctx.drawImage;
    if(sheet?.width!==560||sheet.height!==709)throw Error('armament atlas missing');
    const ports=[],parts=[];
    ctx.save();ctx.resetTransform();
    try{
      ctx.drawImage=function(img,x,y,...args){
        if(img===sheet){
          if(y===230&&x===45){const m=ctx.getTransform();ports.push([m.e/K,m.f/K]);}
          parts.push(x);
        }
        return draw.call(this,img,x,y,...args);
      };
      for(let weapon=0;weapon<GUN.length;weapon++){
        const fit={weapon,rockets:1,sideLaser:1,shield:0,orb:0,engine:0};
        ports.length=parts.length=0;
        drawShipAssembly(0,0,fit,20,4,24,6,1,0,1,10);
        if(JSON.stringify(ports)!==JSON.stringify(GUN_PORTS[weapon]))throw Error('painted port drift '+weapon);
        for(const x of [0,195,405])if(parts.filter(n=>n===x).length!==(x===0?1:2))throw Error('missing wing or pod '+x);
        delete IMG.armament;parts.length=0;
        drawShipAssembly(0,0,fit,20,4,24,6,1,0,1,10);
        if(parts.length)throw Error('unexpected atlas draw');
        IMG.armament=sheet;
      }
    }finally{ctx.restore();ctx.drawImage=draw;IMG.armament=sheet;}
  `);
  await check("mode='play';const old=IMG.player_hull,hd=IMG.player_hd;if(hd?.width!==316)throw Error('HD hull missing');delete IMG.player_hd;render();delete IMG.player_hull;render();IMG.player_hull=old;IMG.player_hd=hd;");await shot('ship-fallback');

  await check("if(GUN.length!==6||MAXW!==5||BOLT.length!==6||GUN_PORTS.length!==6)throw Error('tier tables');save.orb=0;newRun();mode='play';ship.inv=0;wpn=5;fireT=0;waveT=999;level=1;formationGroup=AUTHORED_WAVES[0].length;update();if(shots.filter(s=>!s.rocket).length!==6||shots.some(s=>s.dmg!==3))throw Error('Siege fire');render()");await shot('ship-siege');
  await check("save.orb=0;orbActive=false;drops=[{k:'o',x:ship.x,y:ship.y}];update();if(!orbActive||save.orb||!evtText.includes('AUTO-FIRES')||!evtText.includes('THIS RUN')||evt<140)throw Error('run pickup');worldNotice=hint=0;render();");await shot('42-orb');
  await check("newRun();if(orbActive)throw Error('pickup persisted');mode='shop';shopSel=4;save.cores=0;buy();if(save.orb||orbActive)throw Error('unaffordable');save.cores=200;buy();if(save.orb!==1||save.cores!==115||!orbActive)throw Error('purchase');buy();if(save.cores!==115)throw Error('duplicate purchase');newRun();if(!orbActive)throw Error('owned reset');mode='play';wpn=0;enemies=[{x:ship.x,y:100,hp:100,k:0}];ground=[];shots=[];for(let i=0;i<89;i++)updateRockets();if(shots.length)throw Error('early orb missile');updateRockets();if(shots.length!==1||!shots[0].orb||shots[0].target!==enemies[0])throw Error('orb launch');if(!Number.isFinite(shots[0].vx+shots[0].vy))throw Error('steering');");
  await check("orbT=0;shots=[{orb:true,rocket:true,y:100,life:180,vx:0,vy:-2},{orb:true,rocket:true,y:110,life:180,vx:0,vy:-2}];updateRockets();if(shots.length!==2)throw Error('orb cap');shots=[];enemies=[];boss=null;orbT=0;updateRockets();if(shots.length)throw Error('no target');enemies=[{x:ship.x+60,y:100,hp:5,k:0}];updateRockets();if(shots.length!==1)throw Error('target recovery');ship.inv=0;shield=0;ship.hull=1;lives=3;hitShip();if(!orbActive||shots.some(s=>s.orb))throw Error('life reset');continueRun();if(!orbActive||orbReady)throw Error('continue reset');");
  await check("newRun();mode='play';paused=true;orbReady=true;orbX=100;orbY=200;orbT=95;const before=JSON.stringify([orbX,orbY,orbT]);stepLogic();if(JSON.stringify([orbX,orbY,orbT])!==before)throw Error('pause');paused=false;mode='shop';shopSel=0;shopItem=0;");
  await key('ArrowDown');await check("if(shopSel!==4)throw Error('grid down');");await key('ArrowUp');await check("if(shopSel!==0)throw Error('grid up');");await check("shopSel=3;shopItem=3;");await key('ArrowDown');await check("if(shopSel!==7)throw Error('bomb tile');");await key('ArrowDown');await check("if(shopSel!==SHOP.length)throw Error('down to back');");await key('ArrowUp');await check("if(shopSel!==7)throw Error('return to item');");
  await check("const b=shopTileBounds(4);shopSel=0;ptr.x=b.x+b.w/2;ptr.y=b.y+b.h/2;tapSrc='ptr';tapped=true;stepLogic();if(shopSel!==4)throw Error('orb touch');render()");await shot('shop-orb');
  await check("mode='shop';shopFromSector=true;sectorSel=0;shopInstalled={id:'engine',tier:1};leaveShop();if(mode!=='sector'||sectorSel!==1||shopInstalled!==null)throw Error('shop menu/default');");
  await check("mode='shop';shopSel=5;save.sideLaser=0;save.cores=239;buy();if(save.sideLaser||save.cores!==239)throw Error('unaffordable laser');save.cores=500;buy();if(save.sideLaser!==1||save.cores!==260)throw Error('laser purchase');buy();if(save.cores!==260)throw Error('laser duplicate');const stored=JSON.parse(localStorage.getItem(KEY));if(stored.sideLaser!==1)throw Error('laser save');");
  await check("mode='shop';shopSel=3;save.rockets=0;save.cores=99;buy();if(save.rockets||save.cores!==99)throw Error('pod shortfall');save.cores=100;buy();if(save.rockets!==1||save.cores!==0)throw Error('rocket purchase');buy();if(save.cores!==0)throw Error('rocket duplicate');");
  await check("shopInstalled=null;mode='shop';shopSel=2;save.engine=2;save.cores=0;sell();if(save.engine!==1||save.cores!==60)throw Error('engine buyback');sell();if(save.engine!==1||save.cores!==60)throw Error('repeat sale');shopInstalled=null;shopFromSector=true;shopSel=6;lives=3;sell();if(lives!==2||save.cores!==135)throw Error('life sale');sell();if(lives!==2||save.cores!==135)throw Error('repeat life sale');shopFromSector=false;");
  await check(`
    shopSel=3;shopInstalled=null;save.cores=149;buy();
    if(save.rockets!==1||save.cores!==149)throw Error('Mk II shortfall');
    save.cores=360;shopItem=3;render();
  `);await shot('42-pods');
  await check(`
    for(const [tier,price,reload] of [[2,150,156],[3,210,132]]){
      shopInstalled=null;const before=save.cores;
      buy();buy();
      if(save.rockets!==tier||save.cores!==before-price||savedLoadout().rockets!==tier||
        migrateSaveData(JSON.parse(localStorage.getItem(KEY))).rockets!==tier)throw Error('pod tier '+tier);
      const target={x:ship.x,y:100,hp:100};ground=[target];enemies=[];boss=null;
      orbActive=false;sectorPending=false;shots=[];resetRockets();
      for(let tick=1;tick<=23+2*reload;tick++){
        updateRockets();
        if(shots.length!==Number(tick===23+reload||tick===23+2*reload))throw Error('reload '+tier+' '+tick);
        if(shots.length&&(!shots[0].lethal||shots[0].target!==target))throw Error('pod targeting');
        shots=[];
      }
    }
    shopInstalled=null;save.cores=300;buy();
    if(save.cores!==300||save.rockets!==3)throw Error('pod maximum');
    sell();sell();if(save.rockets!==2||save.cores!==405)throw Error('Mk III refund');
    shopInstalled=null;sell();if(save.rockets!==1||save.cores!==480)throw Error('Mk II refund');
    shopInstalled=null;save.rockets=3;
    const previousEngine=save.engine;
    save.engine=3;
    for(const wave of [5,10,15,20]){
      newRun();level=wave;mode='shop';save.cores=190;shopSel=6;
      buy();sell();shopSel=7;buy();
      if(save.cores!==190||lives!==3||bombs!==1)throw Error('title supplies');
      shopFromSector=true;shopSel=6;save.cores=150;
      for(const item of SHOP){
        if(item.virtual){
          const offer=exchangeOffer(item);
          if(!offer.buying||offer.balance<0)throw Error('supply availability');
        }else if(equipmentOwned(item)!==item.maxOwned)throw Error('expected full kit');
      }
      save.cores=149;buy();
      if(save.cores!==149||lives!==3)throw Error('short');
      save.cores=190;buy();buy();sell();
      if(lives!==4||save.cores!==40)throw Error('ship receipt');
      shopAction(0);buy();if(lives!==4)throw Error('ship cap');
      const b=shopTileBounds(7);
      for(const [x,y] of [[b.x+30,b.y+20],[280,314]]){
        ptr.x=x;ptr.y=y;tapSrc='ptr';tapped=true;stepLogic();
      }
      if(bombs!==2||save.cores!==0)throw Error('bomb tap');
      shopAction(0);sell();buy();
      if(bombs!==2||save.cores!==0)throw Error('bomb funds or resale');
      if(wave===20)break;
      shopSel=6;save.cores=150;sell();shopAction(0);buy();
      if(lives!==3||save.cores!==225||!exchangeOffer(SHOP[6]).soldOut)throw Error('reserve rebuy');
      leaveShop();nextSector();
      if(mode!=='travel'||lives!==3||bombs!==2)throw Error('departure');
    }
    save.engine=previousEngine;leaveShop();nextSector();
    if(lives!==4||bombs!==2||!reserveBought)throw Error('purchased ship lost');
    mode='play';render();
  `);await shot('shop-four-ships');
  await check(`
    newRun(1);if(reserveBought||lives!==3||bombs!==1)throw Error('replay reset');
    mode='shop';shopFromSector=true;shopSel=7;bombs=6;save.cores=150;buy();
    if(bombs!==6||save.cores!==150)throw Error('bomb cap');
    shopSel=6;lives=1;sell();if(lives!==1||save.cores!==150)throw Error('last ship');
    lives=3;render();
  `);await shot('shop-reserve');
  await check("shopSel=7;bombs=4;const art=IMG.flight_kit;try{delete IMG.flight_kit;render()}finally{IMG.flight_kit=art}render()");await shot('shop-bomb');
  await check("newRun();mode='play';wpn=5;podOpen=24;ship.inv=0;hint=0;level=1;worldNotice=0;updateOrb();render()");await shot('ship-siege-orb');await send('Emulation.setDeviceMetricsOverride',{width:800,height:500,deviceScaleFactor:1,mobile:false});await sleep(250);await shot('ship-siege-orb-small');await send('Emulation.clearDeviceMetricsOverride');await sleep(250);
  await go(BASE);await evalJs('requestAnimationFrame=()=>0');await sleep(100);await check("newRun();if(save.orb!==1||!orbActive||save.sideLaser!==1||savedLoadout().sideLaser!==1)throw Error('saved loadout reload');");
  await check("save.orb=0;orbActive=false;level=6;wpn=MAXW;kills=20;lastW=20;const random=Math.random;Math.random=()=>0.585;if(dropFor({})!=='o')throw Error('orb drop');orbActive=true;if(dropFor({})==='o')throw Error('owned orb drop');Math.random=random;localStorage.setItem(KEY,JSON.stringify({cores:37,best:999,weapon:2,shield:1,engine:3,orb:1}));");
  await go(BASE);await evalJs('requestAnimationFrame=()=>0');await sleep(100);await check("newRun();if(save.cores!==37||save.best!==999||save.weapon!==2||save.shield!==1||save.engine!==3||save.orb!==1||save.rockets!==1||save.sideLaser!==0||!orbActive)throw Error('legacy save migration');const stored=JSON.parse(localStorage.getItem(KEY));if(stored.rockets!==1||stored.sideLaser!==0)throw Error('migration not persisted');");

  await check("save.sideLaser=1;newRun();mode='play';fireT=999;waveT=999;level=1;formationGroup=AUTHORED_WAVES[0].length;enemies=[];ground=[];boss=null;const p=EQUIPMENT.sideWeapon.tiers[1],starts=[];for(let tick=1;tick<=700;tick++){const was=sideLaserPhase;updateSideLasers();if(was!==2&&sideLaserPhase===2)starts.push(tick);}if(starts[0]!==p.recharge+p.windup||starts[1]-starts[0]!==p.duration+p.recharge+p.windup)throw Error('laser cadence '+starts);if(sideLaserPhase===2&&sideLaserT>p.duration)throw Error('laser duration');");
  await check(`
    const play=SFX.lanceSound,signals=[];
    SFX.lanceSound=(firing,ticks)=>signals.push([firing,ticks]);
    try{
      for(const [ticks,hits] of [[79,0],[80,2],[118,2],[119,3],[158,3],[159,5],[197,5],[198,6]]){
        resetSideLasers();signals.length=0;
        const dummy={x:ship.x-50,y:100,k:0,hp:20,flash:0};
        enemies=[dummy];
        for(let i=0;i<ticks;i++)updateSideLasers();
        dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));
        if(!hits){if(sideLaserPhase===2||signals.length)throw Error('premature fire');continue;}
        if(sideLaserPhase!==2||sideLaserT!==hits*6)throw Error('burst length '+ticks);
        updateSideLasers();fireLancesEarly();
        for(let i=1;i<hits*6;i++)updateSideLasers();
        if(dummy.hp!==20-hits||sideLaserPhase!==0||lancePercent()!==0)throw Error('pulse count '+ticks);
        if(JSON.stringify(signals)!==JSON.stringify(ticks>=150?[[false,48],[true,hits*6]]:[[true,hits*6]]))throw Error('cue timing '+ticks);
      }
      sideLaserT=40;
      paused=true;fireLancesEarly();paused=false;
      sectorPending=true;fireLancesEarly();sectorPending=false;
      save.sideLaser=0;fireLancesEarly();save.sideLaser=1;
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL',repeat:true}));
      if(sideLaserPhase!==0||sideLaserT!==40)throw Error('blocked discharge');
    }finally{SFX.lanceSound=play;resetSideLasers();enemies=[];}
  `);
  await check("resetSideLasers();sideLaserPhase=2;sideLaserT=EQUIPMENT.sideWeapon.tiers[1].duration;const x=ship.x+SHIP_MOUNTS.sideWeapon[0][0],edge=EQUIPMENT.sideWeapon.tiers[1].width/2+R[0],inside={x:x-edge+0.1,y:120,hp:2,k:0,flash:0,t:0,ph:0},outside={x:x-edge-0.1,y:150,hp:2,k:0,flash:0,t:0,ph:0};enemies=[inside,outside];ground=[];damageWithSideLasers();if(inside.hp!==1||outside.hp!==2)throw Error('beam footprint');if(sideLaserImpacts.length!==1||sideLaserImpacts[0].x!==x)throw Error('beam mount impact');sideLaserPhase=2;sideLaserT=20;render()");await shot('side-laser-active');
  await send('Emulation.setDeviceMetricsOverride',{width:800,height:500,deviceScaleFactor:1,mobile:false});await sleep(250);await shot('side-laser-active-small');await send('Emulation.clearDeviceMetricsOverride');await sleep(250);
  await check("sideLaserPhase=1;sideLaserT=24;enemies=[];render()");await shot('side-laser-windup');
  await check("const x=ship.x+SHIP_MOUNTS.sideWeapon[1][0],g={x,y:180,anchor:worldScroll-X(180),hp:2,stage:0,variant:0,ct:200,aim:0,flash:0};enemies=[];ground=[g];damageWithSideLasers();if(g.hp!==1)throw Error('beam ground damage');boss={x:ship.x,y:88,ty:88,hp:5,kind:0,mech:false,mother:false,turrets:[]};damageWithSideLasers();if(boss.hp!==3)throw Error('twin boss beam damage');boss=null;");
  await check("sideLaserPhase=1;sideLaserT=20;paused=true;const before=JSON.stringify([sideLaserPhase,sideLaserT]);stepLogic();if(JSON.stringify([sideLaserPhase,sideLaserT])!==before)throw Error('laser pause');paused=false;continueRun();if(sideLaserPhase!==0||sideLaserT!==EQUIPMENT.sideWeapon.tiers[1].recharge)throw Error('laser lifecycle reset');");

  await check("newRun();mode='play';orbActive=false;enemies=[];boss=null;const target={x:ship.x,y:100,hp:100,anchor:0},profile=EQUIPMENT.ordnance.tiers[1];ground=[target];save.rockets=0;wpn=5;resetRockets();for(let i=0;i<500;i++)updateRockets();if(podOpen!==0||shots.length)throw Error('gun unlocked rockets');save.rockets=1;wpn=0;resetRockets();shots=[];const launches=[];for(let tick=1;tick<=600;tick++){updateRockets();if(shots.length){const s=shots[0],mount=SHIP_MOUNTS.ordnance[launches.length%2];if(s.target!==target||s.dmg!==profile.damage||!s.lethal)throw Error('ground missile');if(s.x!==ship.x+mount[0]||s.y!==ship.y+mount[1])throw Error('launch origin');launches.push(tick);shots=[];}}if(launches[0]!==23+profile.reload)throw Error('first launch');for(let i=1;i<launches.length;i++)if(launches[i]-launches[i-1]!==profile.reload)throw Error('cadence');rocketT=0;shots=Array.from({length:profile.limit},()=>({rocket:true,x:ship.x,y:200,vx:0,vy:-2,life:180,target}));updateRockets();if(shots.length!==profile.limit)throw Error('pod cap');if(shotDamage({lethal:true,dmg:1},{hp:47})!==47||shotDamage({rocket:true,orb:true,dmg:1},{hp:47})!==1)throw Error('lethal pod damage contract');");
  await check("newRun();mode='play';orbActive=false;save.rockets=1;bossWarn=0;level=1;groundTimer=0;updateGround();if(groundTimer!==150)throw Error('ground interval');level=4;groundTimer=0;updateGround();if(groundTimer!==90)throw Error('late ground interval');const e=ground[0];e.y=120;e.anchor=worldScroll-X(120);e.hp=0;destroyGround(e);destroyGround(e);if(groundWrecks.length!==1)throw Error('duplicate wreck');for(let i=0;i<150;i++)updateGround();if(groundWrecks[0].age!==150)throw Error('wreck age');wpn=1;podOpen=24;ship.inv=0;hint=0;worldNotice=0;groundWrecks[0].x=320;groundWrecks[0].anchor=worldScroll-X(180);render()");await shot('side-missiles-wreck-smoke');
  await check("newRun();mode='play';orbActive=false;wpn=0;fireT=999;waveT=999;level=1;formationGroup=AUTHORED_WAVES[0].length;const e={x:ship.x,y:ship.y-70,anchor:worldScroll-X(ship.y-70),hp:7,stage:0,variant:0,ct:200,aim:0,flash:0};ground=[e];enemies=[];shots=[{x:e.x,y:e.y,vx:0,vy:-1,rocket:true,lethal:true,g:0,dmg:1,target:e,life:180,retargeted:false}];update();if(ground.includes(e)||groundWrecks.length!==1||!floats.some(f=>f.txt==='-7'))throw Error('lethal missile ground kill/damage');");
  await check(`
    const owned=save.weapon,defence=save.shield;save.shield=1;
    save.weapon=2;newRun();mode='play';ship.inv=shield=0;ship.hull=1;hitShip();
    if(lives!==2||wpn!==2||shield!==1)throw Error('purchased gun lost');
    wpn=5;ship.inv=shield=0;ship.hull=1;hitShip();
    if(wpn!==4)throw Error('temporary gun penalty lost');
    mode='sector';level=5;nextSector();
    if(shield!==2||wpn!==4)throw Error('departure reduced pickup or missed shield');
    mode='sector';wpn=0;nextSector();
    if(shield!==2||wpn!==2)throw Error('departure loadout');
    save.weapon=owned;save.shield=defence;
    newRun();level=1;wpn=4;kills=10;lastW=10;
    for(let n=1;n<=40;n++)if(dropFor({})==='w')throw Error('early Siege');
    mode='play';waveT=500;wpn=3;
    drops=[0,1].map(()=>makeDrop(ship.x,ship.y,'w'));update();
    if(wpn!==4||score!==100)throw Error('stacked W bypassed Storm');
    const motor=save.engine;save.engine=0;
    drops=[{k:'core',value:1,x:ship.x+36,y:ship.y}];update();
    if(cores)throw Error('base core reach');
    save.engine=1;update();save.engine=motor;
    if(cores!==1)throw Error('engine core reach');
    level=6;
    for(const [rank,gap] of [[0,15],[1,12],[2,9]]){
      save.weapon=rank;kills=lastW=10;
      for(let n=1;n<gap;n++)if(dropFor({})==='w')throw Error('early recovery '+rank);
      if(dropFor({})!=='w')throw Error('missing recovery '+rank);
    }
    save.weapon=owned;
    for(const [wave,hp,reward] of [[5,360,30],[10,500,35],[15,560,40],[20,700,45],[25,1050,50]]){
      newRun();level=wave;spawnBoss();
      const pod={lethal:true};
      if(POD_TRIAL||boss.hp!==hp||shotDamage(pod,boss)!==hp/10)throw Error('pod impact '+wave);
      for(const mount of boss.turrets)if(shotDamage(pod,mount)!==mount.hp)throw Error('mount lethality');
      boss.hp=2;if(shotDamage(pod,boss)!==2)throw Error('pod finisher');
      finishBoss(boss);
      if(wave===5&&weaponCeiling()!==MAXW)throw Error('Siege reward locked');
      if(reward&&drops.reduce((n,d)=>n+(d.value||0),0)!==reward)throw Error('salvage '+wave);
    }
    newRun();mode='play';level=1;waveT=500;cores=24;ship.inv=0;
    if(rollCoreValue(.5,1)!==2||rollCoreValue(.97,15)!==5||rollCoreValue(.5,16)!==1)throw Error('early core tiers');
    cores=259;if(rollCoreValue(.65,10)!==2)throw Error('protected cores');
    cores=260;if([.75,.76,.98,.998].map(r=>rollCoreValue(r,11)).join()!=='1,2,5,10')throw Error('surplus cores');
    cores=50;if(rollCoreValue(.5,5)!==1||rollCoreValue(.6,6)!==2)throw Error('opening bonus boundary');
    cores=24;
    drops=[{k:'core',value:5,x:ship.x,y:ship.y}];update();
    if(cores!==29||!coreNotice)throw Error('milestone crossing');
    eshots=Array.from({length:5},()=>({x:ship.x,y:ship.y-90,vx:0,vy:1}));
    bombs=0;updateCombatHints();if(bombHint)throw Error('empty bomb hint');
    bombs=1;updateCombatHints();if(!bombHint)throw Error('missing bomb hint');
    fireBomb();if(bombHint||eshots.length)throw Error('spent bomb hint');
  `);
  await go(BASE+'?god=1&podTrial=1');await evalJs('requestAnimationFrame=()=>0');await sleep(100);
  await check(`
    if(!POD_TRIAL)throw Error('missing pod trial');
    const pod={rocket:true,lethal:true,dmg:1};
    for(let k=0;k<5;k++){
      newRun();level=(k+1)*5;spawnBoss();
      if(shotDamage(pod,boss)!==Math.floor(boss.hpMax/20))throw Error('boss cap '+k);
      for(const mount of boss.turrets){
        if(shotDamage(pod,mount)!==8)throw Error('mount cap');
        mount.hp=3;if(shotDamage(pod,mount)!==3)throw Error('mount overkill');
      }
      boss.hp=1;if(shotDamage(pod,boss)!==1)throw Error('hull overkill');
      if(shotDamage(pod,{hp:50})!==50||shotDamage({rocket:true,orb:true,dmg:1},boss)!==1)throw Error('other targets');
    }
  `);
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});
  await go(BASE+'?god=1');await evalJs('requestAnimationFrame=()=>0');await sleep(100);
  await check(`
    if(!TOUCH)throw Error('touch detection');
    newRun();mode='play';setPaused(false);waveT=999;hint=0;bombs=5;
    const r=cv.getBoundingClientRect(),active=new Map();
    function finger(type,id,x,y){
      const point=new Touch({identifier:id,target:cv,clientX:r.left+x*r.width/LW,clientY:r.top+y*r.height/LH});
      if(type==='end'||type==='cancel')active.delete(id);else active.set(id,point);
      cv.dispatchEvent(new TouchEvent('touch'+type,{bubbles:true,cancelable:true,touches:[...active.values()],changedTouches:[point]}));
    }
    function tap(x,y){finger('start',7,x,y);finger('end',7,x,y);}
    mode='title';t=30;
    finger('start',3,100,195);stepLogic();
    if(mode!=='play'||ptr.down||ptr.id!==null)throw Error('launch captured steering');
    active.clear(); // No touchend delivered by the embed.
    for(const id of [4,5]){
      const before=ship.x;
      finger('start',id,270,220);finger('move',id,300,220);stepLogic();
      if(ptr.id!==id||ship.x<=before)throw Error('lost release blocked steering '+id);
      active.clear();
    }
    finger('end',5,300,220);
    // Simulate an embed delivering pointer motion but no touchmove events.
    function pointer(type,id,x,y){
      cv.dispatchEvent(new PointerEvent('pointer'+type,{pointerType:'touch',pointerId:id,isPrimary:id===11,
        bubbles:true,clientX:r.left+x*r.width/LW,clientY:r.top+y*r.height/LH}));
    }
    const startX=ship.x;
    pointer('down',11,250,200);finger('start',8,250,200);
    pointer('down',12,590,200);tap(590,200);pointer('up',12,590,200);
    pointer('move',11,300,200);update();
    if(ship.x<=startX||bombs!==0||!ptr.down)throw Error('pointer steering with bomb');
    pointer('cancel',11,300,200);finger('cancel',8,300,200);
    if(ptr.down)throw Error('pointer cancel stuck');
    bombFx=slow=0;
    newRun();waveT=999;hint=0;bombs=5;
    finger('start',0,260,240);
    save.sideLaser=1;resetSideLasers();sideLaserT=30;
    tap(590,134);
    if(!ptr.down||ptr.id!==0||sideLaserPhase!==2||sideLaserT!==18||bombs!==5)throw Error('lance stole drag');
    resetSideLasers();
    for(let i=0;i<5;i++){
      bombFx=0;slow=0;const x=ship.x;
      finger('start',7,590,200);
      finger('move',7,580,210);
      finger(i===2?'cancel':'end',7,580,210);
      if(!ptr.down||ptr.id!==0||bombs!==4-i)throw Error('bomb stole drag '+i);
      finger('move',0,262+i*2,240);update();
      if(ship.x<=x||ship.x>x+11)throw Error('steering lost or jumped '+i);
    }
    finger('cancel',0,270,240);if(ptr.down)throw Error('cancel stuck');
    finger('start',0,280,240);tap(590,340);
    if(!paused||ptr.down)throw Error('touch pause');
    finger('end',0,280,240);const frozen=t;stepLogic();if(t!==frozen)throw Error('pause advanced');
    tap(320,273);if(!paused||!reduceEffects)throw Error('touch comfort toggle');
    tap(320,188);if(paused)throw Error('resume');
    newRun();mode='play';setPaused(false);render();
  `);
  await shot('touch-controls');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await sleep(250);
  await check(`
    if(turnButton.hidden)throw Error('portrait switch missing');
    turnButton.click();render();
    const rect=cv.getBoundingClientRect();
    if(!turned||rect.height<650)throw Error('rotation did not enlarge canvas');
    const point=(x,y)=>({clientX:rect.right-y*rect.width/LH,clientY:rect.top+x*rect.height/LW});
    pressPoint({...point(255,220),identifier:7});
    if(!ptr.down||Math.abs(ptr.x-255)>1||Math.abs(ptr.y-220)>1)throw Error('rotated steering');
    bombs=2;pressPoint({...point(590,255),identifier:8});
    if(bombs!==1||ptr.id!==7)throw Error('rotated bomb');
    pressPoint(point(590,340));
    if(!paused||ptr.down)throw Error('rotated pause');
    pressPoint(point(320,188));
    if(paused)throw Error('rotated resume');
    turnButton.click();if(turned)throw Error('restore upright');
    newRun();mode='play';
  `);
  await send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});
  await sleep(250);
  await check("setPaused(true);render()");await shot('touch-pause');
  await go(BASE);await evalJs('requestAnimationFrame=()=>0');await sleep(100);
  await check(`
    if(!reduceEffects)throw Error('comfort preference lost');
    newRun();mode='play';setPaused(false);
    pickupEvent('SHIELD',C.cyan);if(flash!==0||!rings.length)throw Error('pickup flash');
    flash=14;shake=20;bombFx=40;
    const draw=drawField,fill=ctx.fillRect,transforms=[],flashes=[];
    try{
      drawField=()=>{const m=ctx.getTransform();transforms.push([m.e,m.f]);};
      ctx.fillRect=function(x,y,w,h){
        if(x===X(PX)&&y===0&&w===X(PW)&&h===H)flashes.push(this.globalAlpha);
        return fill.call(this,x,y,w,h);
      };
      playScene();
      if(flashes.length||transforms[0].some(Boolean))throw Error('comfort overlay or shake');
      setPaused(true);window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
      if(reduceEffects||!paused)throw Error('keyboard comfort toggle');
      setPaused(false);playScene();
      if(flashes.length!==1||flashes[0]>.25)throw Error('combined flash');
    }finally{drawField=draw;ctx.fillRect=fill;}
    newRun();mode='play';
  `);
  await check(`
    const r=cv.getBoundingClientRect();
    function tap(x,y){
      const point=new Touch({identifier:1,target:cv,clientX:r.left+x*r.width/LW,clientY:r.top+y*r.height/LH});
      for(const type of ['touchstart','touchend'])cv.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,changedTouches:[point],touches:type==='touchstart'?[point]:[]}));
    }
    mode='travel';tap(590,340);if(!paused)throw Error('travel pause');
    tap(320,230);if(!exitConfirm)throw Error('menu confirmation');
    for(let i=0;i<16;i++)stepLogic();tap(320,245);
    if(mode!=='title'||paused)throw Error('touch quit');
  `);
  await check(`
    mode='shop';shopInstalled=null;shopFromSector=false;shopSel=shopItem=0;
    save.weapon=0;save.cores=125;
    const gear=SHOP.filter(it=>!it.virtual);
    const prices=gear.flatMap(it=>it.costs);
    if(prices.length!==12||prices.reduce((a,b)=>a+b,0)!==1630)throw Error('upgrade budget');
    if(equipmentSellValue(SHOP[3],1)!==50||equipmentSellValue(SHOP[4],1)!==42)throw Error('equipment resale');
    const offer=()=>exchangeOffer(SHOP[0]);
    const tapAction=i=>{
      const b=SHOP_ACTIONS[i];ptr.x=b.x+b.w/2;ptr.y=314;tapSrc='ptr';tapped=true;stepLogic();render();
    };
    if(offer().balance!==45||offer().cost!==80||offer().after!==1)throw Error('upgrade quote');
    tapAction(0);
    if(save.cores!==45||save.weapon!==1||offer().before!==0||offer().receipt.value!==80)throw Error('purchase receipt');
    tapAction(0);
    if(offer().balance!==-180||offer().refund!==40||save.cores!==45)throw Error('shortfall');
    tapAction(1);
    if(save.weapon!==0||save.cores!==85||!offer().sold||offer().before!==1)throw Error('sale receipt');
    tapAction(2);if(mode!=='title')throw Error('exchange exit');
  `);
  await check(`
    const press=(code,repeat=false)=>dispatchEvent(new KeyboardEvent('keydown',{code,repeat}));
    newRun();mode='play';paused=false;score=0;shield=0;ship.inv=0;ship.hull=lives=1;
    save.sideLaser=1;resetSideLasers();sideLaserT=40;tapped=false;
    press('Space',true);if(sideLaserPhase===2)throw Error('repeat fired');
    press('Space');if(sideLaserPhase!==2||tapped)throw Error('Space lance');
    press('Enter');hitShip();
    if(mode!=='dead'||tapped||usedContinue)throw Error('last hit');
    const r=cv.getBoundingClientRect();
    pressPoint({clientX:r.left+r.width*200/LW,clientY:r.top+r.height*180/LH});
    if(tapped)throw Error('early touch');
    for(const code of ['Space','Enter','KeyQ','Escape','KeyC'])press(code);
    for(let i=0;i<31;i++)stepLogic();
    if(mode!=='dead'||usedContinue||rewardPending)throw Error('early exit');
    press('Space',true);stepLogic();if(mode!=='dead')throw Error('held key');
    for(const item of SHOP)if(item.saveKey)save[item.saveKey]=item.maxOwned;
    if(nextUpgrade())throw Error('maxed goal');
    render();save.engine=0;save.cores=14;
    const goal=nextUpgrade();
    if(goal.item.id!=='engine'||goal.cost-save.cores!==6||goal.tier!==1)throw Error('upgrade gap');
    save.cores=20;render();press('KeyQ');
    if(mode!=='shop'||SHOP[shopSel].id!=='engine')throw Error('goal focus');
    mode='dead';t=31;deadSel=1;let grants=0;
    const request=requestContinue;
    try{requestContinue=()=>grants++;press('Enter');stepLogic();if(grants!==1)throw Error('continue selection');}
    finally{requestContinue=request;}
  `);
  console.log('PASS touch steering, bombs, pause and quit, equipment catalogue/mount parity, full-loadout preview, v3 migration, independent lethal rockets, six tiers, orb, ground missile kill, pause and grid keyboard/touch shop');console.log(errors);ws.close();finish(errors.length?1:0);
})().catch(e=>{console.error(e);finish(2);});
