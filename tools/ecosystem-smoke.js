#!/usr/bin/env node
// Phase 4 creature-family and Brood Lattice regression over Chrome DevTools Protocol (no npm dependencies).
// Serve the project on port 8000 first. Ported from the Playwright version so it runs on every machine.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),{webSocketImpl}=require('./cdp-socket');
const WebSocketImpl=webSocketImpl();
const BASE=process.env.URL||'http://localhost:8000/index.html',PORT=Number(process.env.SMOKE_PORT)||9482;
const CANDIDATES=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].filter(Boolean);
const EXE=CANDIDATES.find(p=>fs.existsSync(p));if(!EXE){console.error('No Chrome/Edge found; set CHROME=<path>');process.exit(2);}
const OUT=path.join(__dirname,'smoke-out');fs.mkdirSync(OUT,{recursive:true});
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'spore-eco-smoke-'));
const chrome=spawn(EXE,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--autoplay-policy=no-user-gesture-required',
  '--remote-allow-origins=*','--remote-debugging-port='+PORT,'--window-size=1280,760','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),errors=[];
const keepAlive=setInterval(()=>{},1000);
function finish(code){clearInterval(keepAlive);try{chrome.kill();}catch(e){}try{fs.rmSync(profile,{recursive:true,force:true});}catch(e){}process.exit(code);}
(async()=>{
  let wsUrl;for(let i=0;i<50&&!wsUrl;i++){try{const l=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(),pg=l.find(t=>t.type==='page');if(pg)wsUrl=pg.webSocketDebuggerUrl;}catch(e){}if(!wsUrl)await sleep(200);}
  if(!wsUrl)throw new Error('no CDP page target');wsUrl=wsUrl.replace('localhost','127.0.0.1');
  const ws=new WebSocketImpl(wsUrl);await Promise.race([new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=()=>reject(Error('CDP websocket failed'));ws.onclose=()=>reject(Error('CDP websocket closed before opening'));}),sleep(20000).then(()=>{throw Error('CDP websocket open timeout');})]);let id=0;const pending={};
  ws.addEventListener('message',async ev=>{const raw=typeof ev.data==='string'?ev.data:ev.data&&typeof ev.data.text==='function'?await ev.data.text():Buffer.from(ev.data).toString('utf8'),m=JSON.parse(raw);if(m.id&&pending[m.id]){clearTimeout(pending[m.id].timer);pending[m.id].resolve(m.result||m.error);delete pending[m.id];}
    if(m.method==='Runtime.exceptionThrown')errors.push('EXCEPTION: '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text));
    if(m.method==='Runtime.consoleAPICalled'&&(m.params.type==='error'||m.params.type==='warning'))errors.push(m.params.type.toUpperCase()+': '+m.params.args.map(a=>a.value??a.description).join(' '));
    if(m.method==='Log.entryAdded'&&m.params.entry.level==='error'&&!/favicon|sdk\.crazygames\.com/.test(m.params.entry.text+m.params.entry.url))errors.push('LOG: '+m.params.entry.text+' '+(m.params.entry.url||''));});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const i=++id,timer=setTimeout(()=>{delete pending[i];reject(Error('CDP timeout: '+method));},10000);pending[i]={resolve,timer};ws.send(JSON.stringify({id:i,method,params}));});
  const evalJs=async expr=>(await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true})).result?.value;
  const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(OUT,name+'.png'),Buffer.from(r.data,'base64'));console.log('shot',name);};
  await send('Page.enable');await send('Runtime.enable');await send('Log.enable');await send('Page.navigate',{url:BASE+(BASE.includes('?')?'&':'?')+'god=1'});
  let ready=false;for(let i=0;i<120;i++){await sleep(250);ready=await evalJs("typeof assetsReady!=='undefined'&&(assetsReady||assetsFailed)&&typeof t!=='undefined'&&t>60");if(ready)break;}if(!ready)throw Error('boot timeout');
  await evalJs('requestAnimationFrame=()=>0');await sleep(100);
  const check=async code=>{const r=await send('Runtime.evaluate',{expression:'(()=>{'+code+'})()',returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Check failed: '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text)+'\n  in: '+code.slice(0,160));if(r.result?.value!==true)throw Error('Check did not return true: '+code.slice(0,160));};

  await check(`
    const sheet=IMG.late_creatures,draw=ctx.drawImage;
    if(!sheet||sheet.width!==768||sheet.height!==840)throw Error('late creature sheet');
    let bodies=0,barbs=0;
    ctx.drawImage=function(img,x,y,w,h,...rest){
      if(img===sheet){if(w>=408)bodies++;if(h===144)barbs++;}
      return draw.call(this,img,x,y,w,h,...rest);
    };
    try{
      for(const state of [0,1,2]){
        const e={state,t:8,ph:1,ct:12,x:320,y:120,vx:1,vy:3.7};
        const before=JSON.stringify([e,hunterTipPoints(e)]);
        for(const painted of [true,false]){
          if(painted)IMG.late_creatures=sheet;else delete IMG.late_creatures;
          drawCarapaceRammer(e);drawTendrilHunter(e);
          if(before!==JSON.stringify([e,hunterTipPoints(e)]))throw Error('render changed attack');
        }
      }
      if(bodies!==6||barbs!==9)throw Error('painted bodies or tips missing');
    }finally{ctx.drawImage=draw;IMG.late_creatures=sheet;}
    return true;
  `);
  await check(`
    const sheet=IMG.alien_parts,wing=IMG.ray_wing,draw=ctx.drawImage;
    if(sheet?.width!==750||sheet.height!==750||!wing)throw Error('alien artwork missing');
    const e={k:3,x:225,y:90,t:34,ct:8,ph:1,recoil:3,tent:[0,1,2,3].map(i=>({ph:i*1.7,len:26+i*4}))};
    const before=JSON.stringify(e),tips=[],shotsSeen=[];
    let wings=0,nozzles=0;
    ctx.save();ctx.resetTransform();
    try{
      ctx.drawImage=function(img,x,y,...args){
        if(img===wing)wings++;
        if(img===sheet){
          if(x===285)tips.push(ctx.getTransform().transformPoint({x:0,y:args[3]+args[5]}));
          if(x===510)nozzles++;
          if(y===443&&ctx.globalAlpha===1)shotsSeen.push(x);
        }
        return draw.call(this,img,x,y,...args);
      };
      drawLurkerArt(e);
      if(tips.length!==4)throw Error('missing hooks');
      e.tent.forEach((tn,i)=>{
        const x=e.x+Math.sin(e.t*.05+tn.ph)*tn.len*1.2,y=e.y+18+tn.len*1.6;
        if(Math.hypot(tips[i].x/K-x,tips[i].y/K-y)>2)throw Error('hook alignment');
      });
      for(const blue of [true,false])drawAlienPlasma({x:200,y:150,vx:1,vy:2,blue});
      for(const painted of [true,false]){
        if(!painted){delete IMG.alien_parts;delete IMG.ray_wing;drawLurkerArt(e);}
        drawSporeSkimmer({...e,k:5});
        drawGroundEnemy({...e,stage:1,variant:1,aim:1.5,anchor:worldScroll-150});
        drawRayProjectile({x:100,y:100,vx:1,vy:2});
      }
      if(wings!==2||nozzles!==2||shotsSeen.join()!=='0,250,250'||JSON.stringify(e)!==before)throw Error('alien parts or render drift');
    }finally{ctx.drawImage=draw;IMG.alien_parts=sheet;IMG.ray_wing=wing;ctx.restore();}
    return true;
  `);
  await check("if(ENEMY_POINTS.length!==11||ENEMY_HP.length!==11||R[5]!==28||R[9]!==32||R[10]!==18)throw Error('family tables/hit radii');const first=k=>AUTHORED_WAVES.findIndex(w=>w&&w.some(g=>g[0]===k))+1;if(first(5)!==11||first(9)!==12||first(10)!==13)throw Error('family introductions');return true;");
  await check("newRun();mode='play';level=11;formationGroup=AUTHORED_WAVES[10].length;waveT=999;fireT=999;ground=[];groundTimer=999;eshots=[];const e={k:5,x:320,y:100,hp:4,t:0,ph:0,ct:1,aim:Math.PI/2};enemies=[e];update();const ray=eshots.filter(s=>s.family==='ray');if(ray.length!==3||ray.some(s=>!s.bio||!s.ground||Math.abs(Math.hypot(s.vx,s.vy)-1.65)>.001)||e.ct<168)throw Error('ray volley/cadence');return true;");
  await check("enemies=[5,6,7,8].map((k,i)=>({k,x:180+90*i,y:95,hp:10,t:10,ph:0,ct:2,aim:1}));eshots=[];update();if(eshots.length)throw Error('early volley');update();if(eshots.length!==9||enemies.some(e=>e.recoil!==10))throw Error('volley and recoil');enemies[1].flash=3;const before=JSON.stringify(enemies);render();paused=true;stepLogic();render();paused=false;if(before!==JSON.stringify(enemies))throw Error('pose drift');update();if(enemies.some(e=>e.recoil!==9))throw Error('recoil decay');return true;");
  await check("newRun();mode='play';level=12;formationGroup=AUTHORED_WAVES[11].length;waveT=999;fireT=999;ground=[];groundTimer=999;const e={k:9,x:320,y:100,hp:9,t:0,ph:0,ct:46,state:0,vx:0,vy:0};enemies=[e];update();if(e.state!==1||e.ct!==45||e.aimX!==ship.x)throw Error('rammer brace');e.ct=1;update();if(e.state!==2||e.ct!==34||e.vy!==3.7||Math.abs(e.vx)>3.2)throw Error('rammer charge');return true;");
  await check("newRun();mode='play';level=13;formationGroup=AUTHORED_WAVES[12].length;waveT=999;fireT=999;ground=[];groundTimer=999;const e={k:10,x:300,y:100,hp:5,t:0,ph:0,ct:37,state:0,vx:0,vy:0};enemies=[e];update();if(e.state!==1||e.ct!==36||e.aimX!==ship.x||e.aimY!==ship.y)throw Error('hunter tell');e.ct=1;update();if(e.state!==2||e.ct!==24||Math.abs(Math.hypot(e.vx,e.vy)-4.1)>.001)throw Error('hunter lunge');const a=hunterTipPoints(e),b=hunterTendrils(e).map(t=>t.tip);if(JSON.stringify(a)!==JSON.stringify(b)||a.some(p=>Math.hypot(p.x-e.x,p.y-e.y)<43.9))throw Error('hunter draw/hit tips');return true;");
  await check("newRun();mode='play';level=13;formationGroup=AUTHORED_WAVES[12].length;waveT=999;fireT=999;ground=[];groundTimer=999;let e={k:10,x:300,y:100,hp:1,t:0,ph:0,ct:20,state:1,vx:0,vy:0};enemies=[e];shots=[{x:300,y:100.2,vx:0,vy:0,g:0,dmg:1}];update();if(score!==ENEMY_POINTS[10])throw Error('shot family reward');save.sideLaser=1;score=0;chain=0;enemies=[{k:9,x:ship.x+SHIP_MOUNTS.sideWeapon[0][0],y:100,hp:1,t:0,ph:0,ct:100,state:0,vx:0,vy:0,flash:0}];damageWithSideLasers();if(score!==ENEMY_POINTS[9])throw Error('beam family reward');score=0;chain=0;bombs=1;bombFx=0;enemies=[{k:10,x:300,y:100,hp:1,t:0,ph:0,ct:100,state:0,vx:0,vy:0}];fireBomb();if(score!==ENEMY_POINTS[10])throw Error('bomb family reward');return true;");
  await check("newRun();mode='play';worldStage=worldFrom=4;level=23;boss=null;bossWarn=0;bossDying=0;sectorPending=false;for(let i=0;i<179;i++)updateBroodLattice();if(broodLattice)throw Error('early lattice');updateBroodLattice();if(!broodLattice||latticeSpawnedLevel!==23||broodLattice.nodes.length!==11||LATTICE_INTERACTIVE.length!==3||latticeNodeWorld(LATTICE_INTERACTIVE[0]).y<=0)throw Error('lattice schedule/layout');const radii=new Set(LATTICE_NODES.map(n=>n.r));if(radii.size<8||new Set(LATTICE_NODES.map(n=>n.x+','+n.y)).size!==11)throw Error('regular/repeated lattice');for(let i=0;i<LATTICE_PULSE_PATH.length-1;i++){const a=LATTICE_PULSE_PATH[i],b=LATTICE_PULSE_PATH[i+1];if(!LATTICE_LINKS.some(q=>(q[0]===a&&q[1]===b)||(q[0]===b&&q[1]===a)))throw Error('unlinked pulse hop');}return true;");
  await check("broodLattice.y=80;broodLattice.t=72;const target=LATTICE_INTERACTIVE[0],step=LATTICE_PULSE_PATH.indexOf(target);broodLattice.pulse=step*9-1;updateBroodLattice();let n=broodLattice.nodes[target];if(n.state!=='tell'||n.timer!==42)throw Error('travelling pulse/tell');for(let i=0;i<42;i++)updateBroodLattice();if(n.state!=='open'||n.timer!==150)throw Error('opening window');const bg=broodLattice.nodes[0],bp=latticeNodeWorld(0);shots=[{x:bp.x,y:bp.y,dmg:99}];damageLatticeWithShots();if(bg.state!=='background'||shots[0].y===-99)throw Error('background targetable');drops=[];score=0;for(const i of LATTICE_INTERACTIVE){n=broodLattice.nodes[i];n.state='open';n.hp=1;const p=latticeNodeWorld(i);shots=[{x:p.x,y:p.y,dmg:1}];if(!damageLatticeWithShots()||n.state!=='destroyed')throw Error('target damage '+i);}if(!broodLattice.open||!broodLattice.rewarded||drops.filter(d=>d.k==='core').length!==3||score!==300||booms.filter(b=>b.kind==='rupture'&&b.bio).length!==3||booms.some(b=>b.kind==='exp_big'||b.kind==='exp_small'))throw Error('lattice reward/burst');return true;");
  await check("spawnBroodLattice();broodLattice.y=80;drops=[];let n=broodLattice.nodes[LATTICE_INTERACTIVE[0]];n.state='open';n.hp=2;const p=latticeNodeWorld(n.i);ship.y=320;if(!damageLatticeWithSideLaser(p.x,7,1)||n.hp!==1)throw Error('lattice side laser');bombLattice(6);if(n.state!=='destroyed')throw Error('lattice bomb');paused=true;const before=JSON.stringify(broodLattice);stepLogic();if(JSON.stringify(broodLattice)!==before)throw Error('lattice pause');paused=false;boss={};updateBroodLattice();if(broodLattice)throw Error('boss cleanup');boss=null;spawnBroodLattice();continueRun();if(broodLattice)throw Error('continue cleanup');return true;");
  await check("save.sideLaser=1;routeSegment=spawnRouteSegment();routeSegment.y=80;const c=routeLaneClearance();if(c.left<c.required||c.right<c.required)throw Error('route clearance regression');return true;");
  await check("newRun();mode='play';worldStage=worldFrom=3;level=18;worldNotice=0;hint=0;ship.inv=999;enemies=[{k:9,x:225,y:90,hp:9,t:20,ph:0,ct:30,state:1,vx:0,vy:0},{k:10,x:320,y:90,hp:5,t:20,ph:0,ct:18,state:1,vx:0,vy:0},{k:5,x:415,y:90,hp:4,t:20,ph:0,ct:18,aim:1.5},{k:6,x:225,y:185,hp:6,t:20,ph:0,ct:80,state:0,vx:0,vy:0},{k:7,x:320,y:185,hp:3,t:20,ph:0,ct:80,state:0,vx:0,vy:0},{k:8,x:415,y:185,hp:10,t:20,ph:0,ct:30,state:0,vx:0,vy:0}];ground=[];wallFauna=[];routeSegment=null;render();return true;");await shot('phase4-six-family-lineup');
  await check("enemies=[];routeSegment=spawnRouteSegment();routeSegment.y=24;ship.x=PX+82;render();return true;");await shot('phase4-refined-split');
  await check(`
    const sheet=IMG.brood_tissue,draw=ctx.drawImage,old=broodLattice;
    if(sheet?.width!==960||sheet.height!==960)throw Error('missing tissue sheet');
    ctx.save();ctx.resetTransform();
    try{
      ctx.fillStyle='#00ff00';ctx.fillRect(0,0,cv.width,cv.height);
      drawRouteSegments();
      for(const y of [1,41,43,128,217,219,259]){
        const half=y<42||y>=218?36:52;
        for(const x of [-half-1,-half+1,0,half-1,half+1]){
          const green=ctx.getImageData((routeSegment.x+x)*K,(routeSegment.y+y)*K,1,1).data[1];
          if((green===255)!==(Math.abs(x)>half))throw Error('island boundary '+x+','+y);
        }
      }
      spawnBroodLattice();
      const surface=latticeSurface(),seen=[];
      if(surface===LATTICE_ART||surface!==latticeSurface())throw Error('painted vessel cache');
      ctx.drawImage=function(img,x,y,...args){
        if(img===sheet)seen.push(y);
        return draw.call(this,img,x,y,...args);
      };
      for(const state of ['tell','open','destroyed']){
        const n=broodLattice.nodes[LATTICE_INTERACTIVE[0]];
        n.state=state;n.timer=18;
        const before=JSON.stringify(broodLattice);
        drawBroodLattice();
        if(before!==JSON.stringify(broodLattice))throw Error('lattice draw changed state');
      }
      if(seen.join()!=='148,402,658')throw Error('lattice organ states '+seen);
      delete IMG.brood_tissue;drawRouteSegments();drawBroodLattice();
      if(latticeSurface()!==LATTICE_ART)throw Error('lattice fallback');
    }finally{ctx.restore();ctx.drawImage=draw;IMG.brood_tissue=sheet;broodLattice=old;}
    return true;
  `);
  await check("worldStage=worldFrom=4;level=21;worldScroll=2500;enemies=[];broodLattice=null;wallFauna=[];routeSegment=null;render();return true;");await shot('phase4-lattice-foreshadow');
  await check("level=23;spawnBroodLattice();broodLattice.y=22;let n=broodLattice.nodes[LATTICE_INTERACTIVE[0]];n.state='tell';n.timer=18;render();return true;");await shot('phase4-lattice-tell');
  await check("let n=broodLattice.nodes[LATTICE_INTERACTIVE[0]];n.state='open';n.timer=120;render();return true;");await shot('phase4-lattice-open');
  await check("for(const i of LATTICE_INTERACTIVE)broodLattice.nodes[i].state='destroyed';broodLattice.open=true;drops=LATTICE_INTERACTIVE.map((_,i)=>({x:broodLattice.x+(i-1)*30,y:285,k:'core'}));evt=50;evtText='LATTICE OPEN / SALVAGE RELEASED';evtCol='#f0b174';render();return true;");await shot('phase4-lattice-salvage');
  await send('Emulation.setDeviceMetricsOverride',{width:800,height:500,deviceScaleFactor:1,mobile:false});await sleep(250);await shot('phase4-lattice-salvage-small');

  await send('Emulation.clearDeviceMetricsOverride');
  if(errors.length)throw Error(errors.join('\n'));
  console.log('PASS six family introductions/behaviours/hit geometry/rewards and lattice layout/schedule/pulse/windows/weapons/reward/pause/lifecycle');ws.close();finish(0);
})().catch(e=>{console.error(e);finish(2);});
