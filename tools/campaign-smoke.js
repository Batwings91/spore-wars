#!/usr/bin/env node
// Campaign regression over Chrome DevTools Protocol. Serve the game on port 8000, then run node tools/campaign-smoke.js.
// Uses a fresh browser profile; output is in tools/smoke-out (ignored).
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),{webSocketImpl}=require('./cdp-socket');
const WebSocketImpl=webSocketImpl();
const BASE=process.env.URL||'http://localhost:8000/index.html',PORT=Number(process.env.SMOKE_PORT)||9462;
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
  const evalJs=async expr=>{
    const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result?.value;
  };
  // Navigate, then wait until resource loading has settled (the boot screen ignores keys until assets are in),
  // plus the boot screen's own 60-tick minimum.
  const go=async url=>{await send('Page.navigate',{url});let last=-1,stable=0;
    for(let i=0;i<80;i++){await sleep(500);const n=await evalJs("performance.getEntriesByType('resource').length");if(n===last&&i>=2)stable++;else stable=0;last=n;if(stable>=2)break;}
    let ready=false;
    for(let i=0;i<120;i++){ready=await evalJs("typeof assetsReady!=='undefined'&&(assetsReady||assetsFailed)&&typeof t!=='undefined'&&t>60");if(ready)break;await sleep(250);}
    if(!ready)throw new Error('Boot assets did not settle within 30 seconds');
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
    await sleep(1500);
    // Art checks require deferred illustrations, which do not gate the game boot.
    let artReady=false;for(let i=0;i<120;i++){artReady=await evalJs("Object.keys(ASSET_EXT).every(k=>IMG[k])");if(artReady)break;await sleep(250);}
    if(!artReady)throw Error('Deferred artwork did not load within 30 seconds');};







  await go(BASE);await evalJs('requestAnimationFrame=()=>0');await sleep(100);
  const check=async code=>{const r=await evalJs('(()=>{'+code+';return true})()');if(r!==true)throw Error('Check failed '+code+' '+errors.join(' | '));};
  await check("newRun();mode='play';if(WORLDS.length!==5||AUTHORED_WAVES.length!==25)throw Error('campaign length');for(let w=1;w<=25;w++){if(worldForWave(w)!==Math.floor((w-1)/5))throw Error('world mapping');if(w%5===0){if(AUTHORED_WAVES[w-1]!==null)throw Error('boss slot');continue;}level=w;formationGroup=0;enemies=[];while(formationGroup<AUTHORED_WAVES[w-1].length){enemies=[];spawnFormationGroup();for(const e of enemies)if(!R[e.k]||!Number.isFinite(e.hp))throw Error('enemy definition');}worldStage=worldForWave(w);render();}");
  await check(`
    newRun();mode='play';level=2;resetWorld(2);formationGroup=0;spawnFormationGroup();
    fireT=groundTimer=waveT=999;ship.inv=999;
    for(let i=0;i<96;i++)update();
    if(enemies.length!==2||enemies.some(e=>!e.cross||(e.x-LW/2)*e.cross>=0))throw Error('crossing pair');
    level=3;formationGroup=2;spawnFormationGroup();updateGround();
    if(ground.length!==3||ground[0].variant!==2||new Set(ground.map(g=>g.ct)).size!==3)throw Error('battery');
    for(const life of [3,2]){
      level=4;lives=life;formationGroup=0;enemies=[];spawnFormationGroup();
      if(enemies.filter(e=>e.bankOut).length!==(life===3?2:0))throw Error('frigate screen');
    }
    for(const wave of [5,10,15,20,25]){
      newRun();mode='play';level=wave;spawnBoss();const b=boss;b.y=b.ty;
      const hp=b.hp;
      for(let i=0;i<4;i++){bombBoss();b.t+=40;}
      if(hp-b.hp!==(wave<=15?55:100)||b.turrets.some(p=>p.hp>0))throw Error('bomb chain '+wave);
      b.t+=140;const before=b.hp;bombBoss();if(before-b.hp!==25)throw Error('blast recovery');
    }
    newRun();mode='play';level=5;spawnBoss();boss.y=boss.ty;boss.phase=2;
    for(const hp of [16,0]){
      boss.turrets[2].hp=hp;boss.dir=1;boss.volT=1;updateBoss();
      if(boss.dir!==(hp?-1:1))throw Error('bow feint');
    }
    newRun();mode='play';level=10;spawnBoss();boss.y=boss.ty;boss.phase=2;
    for(const count of [6,10,6]){
      eshots=[];boss.fireT=46;updateBoss();const x=boss.x;ship.x+=15;
      for(let i=0;i<45;i++)updateBoss();
      if(boss.x!==x||eshots.length!==count)throw Error('locked rails '+count);
    }
    newRun();mode='play';level=15;spawnBoss();boss.y=boss.ty;
    let last;
    for(const count of [1,1,2,1,0]){
      enemies=[];eshots=[];boss.fireT=1;updateBoss();
      if(eshots.length!==5||enemies.length!==count)throw Error('seed launch '+count);
      if(boss.phase===1){
        if(last===enemies[0].ph)throw Error('pod alternation');
        if(last!==undefined)boss.phase=2;
        last=enemies[0].ph;
      }else if(count)boss.turrets[count-1].hp=0;
    }
  `);
  await check(`
    newRun();mode='play';level=25;spawnBoss();boss.y=boss.ty;
    const b=boss;
    b.volT=45;b.gap=3;
    if(bossInstruction(b)!=='MOVE TO THE GAP')throw Error('gap priority');
    b.volT=46;
    if(bossInstruction(b)!=='DESTROY SPORE SACS')throw Error('sac instruction');
    b.turrets.forEach(tu=>tu.hp=0);
    if(bossInstruction(b)!=='SPORE SACS RUPTURED')throw Error('sac completion');
    for(let i=0;i<3;i++){
      const w={kind:3,salvo:i,fireT:45,y:88,ty:88};
      if(bossInstruction(w)!==['LEFT','CENTRE','RIGHT'][i]+' LANE SAFE')throw Error('lane '+i);
      w.fireT++;if(bossInstruction(w))throw Error('early lane warning');
    }
    for(const [kind,text] of [[0,'BOW VOLLEY'],[1,'AIM LOCKED'],[2,'SEED VOLLEY']]){
      const attack={kind,volT:30,fireT:45,aimX:310,y:88,ty:88};
      if(!bossInstruction(attack).startsWith(text))throw Error('missing '+text);
      attack.y--;if(bossInstruction(attack))throw Error('warning during arrival');
    }
    floats=[];addDamageFloat(320,120,2,true,b);addDamageFloat(322,122,3,true,b);
    addDamageFloat(321,122,1,true,b.turrets[0]);
    if(floats.length!==2||floats[0].txt!=='-5'||floats[1].txt!=='-1')throw Error('damage aggregation');
    floats[0].life=19;addDamageFloat(320,120,1,true,b);
    if(floats.length!==3)throw Error('stale damage merged');
    const original=txt,labels=[];
    try{
      txt=(str,x,y,...args)=>{labels.push([str,y]);original(str,x,y,...args);};
      evt=50;evtText='GUN 3/6 / TRIPLE';b.volT=20;render();
      if(!labels.some(([s,y])=>s==='MOVE TO THE GAP'&&y===2)||
         !labels.some(([s,y])=>s===evtText&&y===15))throw Error('warning and upgrade layout');
      mode='dead';labels.length=0;render();
      if(labels.some(([s])=>[evtText,'MOVE TO THE GAP','GAP','-5'].includes(s)))throw Error('defeat clutter');
    }finally{txt=original;}
  `);
  await check(`
    newRun();mode='play';
    const ammo=IMG.boss_ordnance;
    if(!ammo||ammo.width!==768)throw Error('missing boss ordnance');
    for(const weapon of ['turret','bow','sweep','rail','fang','brood']){
      const s={weapon,x:300,y:122,ox:300,oy:110,vx:0,vy:2};
      const draw=ctx.drawImage,state=JSON.stringify(s);
      let calls=0;
      try{
        ctx.drawImage=function(image,...args){if(image===ammo)calls++;return draw.call(this,image,...args);};
        drawBossShot(s);
        if(calls!==(reduceEffects?1:2))throw Error('painted weapon '+weapon);
        delete IMG.boss_ordnance;drawBossShot(s);
        if(JSON.stringify(s)!==state)throw Error('weapon render mutation');
      }finally{IMG.boss_ordnance=ammo;ctx.drawImage=draw;}
    }
    const sheet=IMG.ordnance,original=ctx.drawImage,seen=[];
    if(!sheet||sheet.width!==768||sheet.height!==512)throw Error('pickup and seed sheet');
    drops=['b','w','s'].map((k,i)=>({k,x:220+60*i,y:200}));
    eshots=[{ground:true,x:230,y:142,vx:0,vy:1}];
    launchBossShot('seed',{x:300,y:120,vx:0,vy:1,ground:true,bio:true});
    try{
      ctx.drawImage=function(image,...args){if(image===sheet)seen.push(args[0]);return original.call(this,image,...args)};
      render();
      for(const x of [21,268,513,100,305])if(!seen.includes(x))throw Error('missing painted cell '+x);
      delete IMG.ordnance;render();
    }finally{IMG.ordnance=sheet;ctx.drawImage=original;}
  `);
  await check(`
    newRun();mode='play';bombs=2;fireBomb();
    const art=IMG.arrival,draw=ctx.drawImage,reduced=reduceEffects;
    let waves=0;
    try{
      ctx.drawImage=function(image,...args){if(image===art)waves++;return draw.call(this,image,...args);};
      reduceEffects=false;render();
      if(waves!==2)throw Error('Megabomb wave and echo');
      reduceEffects=true;render();
      if(waves!==3)throw Error('reduced Megabomb');
      delete IMG.arrival;render();
      if(bombs!==1||bombFx!==40)throw Error('Megabomb render mutation');
    }finally{IMG.arrival=art;ctx.drawImage=draw;reduceEffects=reduced;}
  `);
  await check(`for(let k=0;k<5;k++){
    newRun();mode='play';level=5*k+4;startBossWarning();
    for(let i=0;i<150;i++){
      if(boss||bossWarn!==150-i)throw Error('warning clock '+k);
      if(i===70)render();
      updateBoss();
    }
    if(!boss||boss.kind!==k||bossWarn)throw Error('arrival order '+k);
    const entryTicks=k===4?298:232;
    for(let i=0;i<entryTicks;i++){
      if(boss.y>=boss.ty)throw Error('early arrival '+k);
      if(i%40===0){
        const entry=JSON.stringify(boss);render();render();
        if(i===120){
          const art=IMG.arrival,draw=ctx.drawImage;
          let painted=false;
          if(!art)throw Error('missing entrance art');
          try{
            ctx.drawImage=function(image,...args){if(image===art)painted=true;return draw.call(this,image,...args);};
            render();if(!painted)throw Error('unpainted entrance '+k);
            delete IMG.arrival;render();
          }finally{IMG.arrival=art;ctx.drawImage=draw;}
        }
        if(JSON.stringify(boss)!==entry)throw Error('arrival render mutation '+k);
      }
      updateBoss();
    }
    if(k===4){
      const art=IMG.mothership_body,draw=ctx.drawImage,parts=[];
      ctx.drawImage=function(im,...args){
        if(im===art)parts.push(args);
        return draw.call(this,im,...args);
      };
      try{drawBossBody(boss);}finally{ctx.drawImage=draw;}
      const crown=parts.find(a=>a[1]===0&&a[3]===MOTHER_ART.cut);
      if(!art||!crown||boss.y+crown[5]<=28||parts.filter(a=>a[0]===MOTHER_ART.bayX&&a[2]===MOTHER_ART.bayW).length!==2)
        throw Error('Brood Mother crest or intact chambers missing');
    }
    if(boss.y<boss.ty||boss.fireT!==90||boss.volT!==(k===0?145:200)||eshots.length)throw Error('arrival timing '+k);
    boss.hp=boss.hpMax/2+1;updateBoss();
    if(boss.phase!==1)throw Error('early phase change '+k);
    shots=[{x:boss.x,y:boss.y,dmg:12},{x:boss.x,y:boss.y,lethal:true}];updateBoss();shots=[];
    const start=boss.t;
    if(boss.phase!==2||boss.phaseStart!==start)throw Error('missing transformation '+k);
    const duration=k===0?60:90,half=boss.hpMax/2;
    if(standLeft(boss)!==duration||boss.hp!==half)throw Error('threshold overrun '+k);
    const mount=boss.turrets[0],mountHP=mount?.hp;
    // Aim between the centre and flank turrets so both probes hit hull.
    bombBoss();damageBossWithSideLaser(boss.x+26,1,5);
    if(boss.hp!==half||(mount&&mount.hp!==mountHP-8))throw Error('guard or mount damage '+k);
    paused=true;stepLogic();paused=false;
    if(standLeft(boss)!==duration)throw Error('paused guard '+k);
    for(let frame=0;frame<96;frame++){
      if(frame===21)shots=[{x:boss.x,y:boss.y,dmg:1}];
      updateBoss();shots=[];
      if(frame<duration-1&&boss.hp!==half)throw Error('shield leak '+k);
      if(frame===duration-1){
        if(standLeft(boss)||!eshots.some(s=>s.weapon===['bow','rail','seed','fang','brood'][k]))throw Error('missing counter '+k);
        damageBossWithSideLaser(boss.x+26,1,5);
        if(boss.hp!==half-5)throw Error('guard did not open '+k);
      }
      if(frame%20===0){
        const state=JSON.stringify([boss,eshots]);render();render();
        if(state!==JSON.stringify([boss,eshots]))throw Error('phase render mutation '+k);
      }
    }
    if(boss.phaseStart!==start||boss.phase!==2)throw Error('phase restarted '+k);
    {
      const sheet=IMG.boss_parts,draw=ctx.drawImage,seen=[];
      if(sheet?.width!==1536||sheet.height!==1024)throw Error('boss sheet missing');
      const before=JSON.stringify([boss,eshots]);
      ctx.drawImage=function(im,x,...args){
        if(im===sheet)seen.push(x);
        return draw.call(this,im,x,...args);
      };
      try{
        drawPhaseForm(boss,false);
        const name=['vent','vane','petal','blade','wing'][k];
        if(seen.length!==[6,4,12,2,10][k]||seen.some(x=>x!==BOSS_PARTS[name][0]))throw Error('phase parts '+name);
        seen.length=0;delete IMG.boss_parts;render();
        if(seen.length||before!==JSON.stringify([boss,eshots]))throw Error('phase fallback '+k);
      }finally{ctx.drawImage=draw;IMG.boss_parts=sheet;}
    }
    newRun();mode='play';level=5*(k+1);spawnBoss();const b=boss;b.y=b.ty;
    b.fireT=b.volT=46;for(const part of b.turrets)part.ct=80;
    shots=[{x:b.x,y:b.y,dmg:1}];updateBoss();shots=[];
    if(!b.hurt||b.hp!==b.hpMax-1)throw Error('boss hit '+k);
    const pose=JSON.stringify(b);render();render();
    if(JSON.stringify(b)!==pose)throw Error('render advanced pose '+k);
    for(let i=0;i<44;i++)updateBoss();
    if(b.hurt||eshots.length)throw Error('early release '+k);
    render();updateBoss();render();
    if(eshots.length!==[5,6,5,4,6][k]||!(b.kick||b.fireFlash||b.recoil))throw Error('release '+k);
    const weapon=['bow','rail','seed','fang','brood'][k];
    if(eshots.some(s=>s.weapon!==weapon||s.ox!==s.x||s.oy!==s.y||s.radius))throw Error('shot origin '+k);
    const volley=JSON.stringify(eshots);render();render();
    if(JSON.stringify(eshots)!==volley)throw Error('shot draw mutation '+k);
    if(k===0){
      b.phase=2;b.t=15;b.volT=90;b.turrets[0].ct=1;eshots=[];render();updateBoss();render();
      if(eshots.length!==2||eshots[0].weapon!=='turret'||eshots[1].weapon!=='sweep')throw Error('secondary fire');
    }
    if(k===4&&eshots.some(s=>Math.abs(s.x-(PX+32+(b.gap+.5)*(PW-64)/7))<(PW-64)/7))throw Error('blocked gap');
    if(k===4){
      b.phase=2;b.salvo=0;
      for(const [gap,broken] of [[1,0],[3,1],[5,2],[3,2],[1,2]]){
        if(broken)b.turrets[broken-1].hp=0;
        b.volT=46;eshots=[];updateMothership(b);
        if(b.gap!==gap||eshots.length)throw Error('Brood warning');
        for(let n=0;n<45;n++)updateMothership(b);
        if(b.volT!==105+15*broken||eshots.length!==6)throw Error('Brood cadence');
      }
    }
    if(k===3&&eshots.some(s=>s.x<PX+PW/3))throw Error('unsafe gap');
    b.hp=0;updateBoss();
    if(bossDying!==110||eshots.length)throw Error('defeat start '+k);
    const initial=score;
    for(let frame=1;frame<=110;frame++){
      updateBoss();
      if(frame<110&&(sectorPending||boss!==b||score!==initial))throw Error('early reward '+k);
      if([12,46,80,106,110].includes(frame)){
        const state=JSON.stringify([boss,bossDying,booms]);render();render();
        if(JSON.stringify([boss,bossDying,booms])!==state)throw Error('death draw mutation '+k);
      }
    }
    updateBoss();
    const waves=booms.filter(f=>f.kind==='deathWave'&&f.style===k);
    if(waves.length!==3||!waves[2].final||boss||!sectorPending||score!==initial+2500||
       drops.filter(d=>d.k==='core').length!==6)throw Error('defeat reward '+k);
  }
  // Exercise the same sweep with the ship directly over the wreck.
  newRun();mode='play';level=5;spawnBoss();boss.y=boss.ty;bossDying=1;
  ship.y=boss.ty;wpn=shield=0;orbActive=true;updateBoss();
  const value=drops.reduce((sum,d)=>sum+(d.value||0),0);
  const reward=JSON.stringify(drops);
  for(let i=0;i<40;i++)update();
  if(shots.length||floats.length||JSON.stringify(drops)!==reward||score!==2500)throw Error('blast not clear');
  paused=true;stepLogic();render();paused=false;
  if(victoryAge()!==40)throw Error('paused reward clock');
  for(let i=0;i<19;i++)update();
  if(JSON.stringify(drops)!==reward)throw Error('early scatter');
  for(let i=0;i<22;i++)update();
  if(drops.length!==9||new Set(drops.map(d=>Math.round(d.x))).size<7)throw Error('salvage fan');
  ship.x=PX+50;
  for(let i=0;i<115;i++)update();
  if(drops.length||cores!==value||score!==2500+value*5||wpn!==1||shield!==1||bombs!==2||Math.abs(orbX-ship.x)>1)throw Error('boss recovery');
  newRun();mode='play';`);
  for(let stage=0;stage<5;stage++){
    await check("newRun();mode='play';level="+(stage*5+1)+";worldStage=worldFrom="+stage+";worldFade=0;worldNotice=0;formationGroup=0;spawnFormationGroup();groundTimer=0;updateGround();render()");await shot('campaign-world-'+(stage+1));
    await check("level="+((stage+1)*5)+";bossWarn=0;spawnBoss();boss.y=boss.ty;if(boss.kind!=="+stage+")throw Error('boss order');const b=boss;for(let i=0;i<240;i++){if(b.kind===2||b.kind===3)updateCampaignBoss(b);else if(b.mother)updateMothership(b);else if(b.mech)updateMech(b);}if(eshots.some(s=>!Number.isFinite(s.x+s.y+s.vx+s.vy)))throw Error('bad projectile');render()");await shot('campaign-boss-'+(stage+1));
    await check("cores=10;bankedCores=0;save.cores=0;"+(stage===4?"score=500;":"")+"bossDying=1;updateBoss();if(!sectorPending)throw Error('boss reward');completeSector();if(save.cores!==10||mode!=="+JSON.stringify(stage===4?'finale':'sector')+")throw Error('completion');completeSector();if(save.cores!==10)throw Error('double bank');t=80;render()");
    if(stage===0)await check("const before=save.cores;return requestDoubleCores().then(()=>{if(!sectorDoubled||save.cores!==before+sectorBanked)throw Error('double cores reward');return true})");
    if(stage<4)await check("chooseSector(0);if(mode!=='shop')throw Error('shop');leaveShop();nextSector();for(let i=0;i<180;i++)stepLogic();if(mode!=='play'||worldStage!=="+(stage+1)+")throw Error('travel');");
  }
  await check(`
    if(!IMG.touchdown||!IMG.epilogue||!IMG.homebound||!IMG.orbit||highScoreEntry)throw Error('finale assets or early initials');
    const before=JSON.stringify([score,save,cores,sectorBanked,bankedCores]);
    const landed=landingPose(CONTACT-DECK_CUT),parked=landingPose(690-DECK_CUT);
    if(landed.gear!==1||landed.y!==parked.y||parked.thrust!==0||parked.bank!==0)throw Error('landing pose');
    for(const frame of [120,170,300,540,610,CONTACT,690]){
      while(t<frame&&mode==='finale')stepLogic();
      render();render();
      if(mode!=='finale'||JSON.stringify([score,save,cores,sectorBanked,bankedCores])!==before)throw Error('finale drift');
    }
    const backup={};
    try{
      for(const id of ['epilogue','homebound','orbit','detonation','touchdown']){backup[id]=IMG[id];delete IMG[id];}
      for(const frame of [115,300,540,680]){t=frame;render();}
    }finally{Object.assign(IMG,backup);}
    while(t<FINALE_END-1&&mode==='finale')stepLogic();
    if(mode!=='finale')throw Error('short finale');
    stepLogic();
    if(mode!=='victory'||save.cores!==10)throw Error('natural finish');
  `);
  await check("if(!highScoreEntry)throw Error('victory high-score entry');highScoreEntry.letters=['T','S','T'];submitHighScore();render()");await shot('campaign-victory');
  await check("const w=level;for(let i=0;i<200;i++)stepLogic();if(level!==w||mode!=='victory')throw Error('end must wait');chooseSector(0);if(mode!=='play'||level!==0||worldStage!==0||campaignLoop!==1||bankedCores!==0)throw Error('hard replay reset');spawnWave();if(enemies[0].hp!==2)throw Error('harder HP');mode='victory';chooseSector(1);if(mode!=='title')throw Error('victory menu');newRun();if(campaignLoop)throw Error('normal launch resets challenge');");
  await check(`
    for(const loop of [0,1]){
      for(let w=1;w<=25;w++){
        if(w%5===0)continue;
        newRun(loop);mode='play';level=w;resetWorld(w);
        const schedule=SUPPORT_FLIGHTS[w-1];
        if(schedule.length!==AUTHORED_WAVES[w-1].length-1)throw Error('schedule '+w);
        let flanks=0;
        for(let i=0;i<=schedule.length;i++){
          enemies=[];spawnFormationGroup();
          flanks+=enemies.filter(e=>e.flank).length;
          if(i===schedule.length)break;
          enemies=[];supportFlight();
          const expected=loop&&(i+1===REPLAY_GROUP[w-1]||(w>=11&&w<=19))?0:schedule[i]==='-'?0:FLIGHT_SHAPES[schedule[i]].length;
          if(enemies.length!==expected||enemies.some(e=>e.x<PX+R[e.k]||e.x>PX+PW-R[e.k]||e.hp!==Math.ceil(ENEMY_HP[e.k]*(1+loop*.25))))throw Error('flight '+w);
        }
        if(flanks!==2*loop)throw Error('flank count '+w);
      }
    }
    newRun();level=2;mode='play';formationGroup=1;waveT=formationInterval()/2+1;fireT=999;groundTimer=999;
    update();if(enemies.length!==2)throw Error('support timing');
    const escort=enemies[0];setPaused(true);stepLogic();setPaused(false);
    if(escort.t!==1)throw Error('paused escort');
    waveT=999;for(let i=0;i<260;i++)update();
    if(!escort.retreat||enemies.includes(escort)||score||kills)throw Error('banking exit');
    newRun();level=2;formationGroup=1;lives=2;supportFlight();
    if(enemies.length||formationInterval()!==240)throw Error('opening recovery');
    newRun();level=3;formationGroup=1;lives=2;supportFlight();
    if(enemies.length||formationInterval()!==300)throw Error('bomber recovery');
    newRun();level=6;formationGroup=1;enemies=[{},{},{},{}];supportFlight();
    if(enemies.length!==4)throw Error('crowded flight');
    newRun();level=23;formationGroup=1;spawnBroodLattice();
    broodLattice.nodes[LATTICE_INTERACTIVE[0]].state='tell';supportFlight();
    if(enemies.length)throw Error('lattice reinforcement');
    newRun();level=18;formationGroup=1;spawnRouteSegment();supportFlight();
    if(enemies.length)throw Error('split reinforcement');
    for(const loop of [1,0]){
      newRun(loop);mode='play';level=1;formationGroup=2;spawnFormationGroup();
      enemies=enemies.filter(e=>e.flank);
      if(enemies.length!==2*loop)throw Error('flank formation '+loop);
      if(loop){
        waveT=999;groundTimer=999;fireT=999;
        for(let i=0;i<90;i++)update();
        if(eshots.length!==2||eshots[0].vx<=0||eshots[1].vx>=0)throw Error('crossfire');
        for(let i=0;i<90;i++)update();
        if(enemies.filter(e=>e.flank&&e.ct===Infinity).length!==2)throw Error('flank exit');
      }
      for(const phase of [1,2]){
        newRun(loop);mode='play';level=5;spawnBoss();t=239;fireT=999;
        boss.y=boss.ty;boss.phase=phase;boss.turrets[0].ct=1;
        update();
        if(enemies.length!==2*loop)throw Error('Battleship escorts '+phase);
        const shot=eshots.find(s=>s.weapon==='turret');
        if(!shot||Math.abs(Math.hypot(shot.vx,shot.vy)-(loop?2.2:1.9))>1e-6||
           boss.turrets[0].ct!==(loop?(phase===1?130:85):180))throw Error('turret rhythm');
      }
      for(let k=0;k<5;k++){
        newRun(loop);mode='play';level=5*(k+1);spawnBoss();
        const b=boss;b.y=b.ty;b.phase=2;b.t=15;
        if(shotDamage({lethal:true},b)!==Math.floor(b.hpMax/10))throw Error('rocket cap '+k);
        b.fireT=b.volT=1;b.aimX=ship.x;b.aimY=ship.y;b.gap=3;
        updateBoss();
        if(k===0){
          if(eshots.filter(s=>s.weapon==='sweep').length!==2*loop)throw Error('mirror sweep');
          const bows=eshots.filter(s=>s.weapon==='bow');
          if(bows.length!==7+2*loop)throw Error('bow width');
          const original=bossGuide;
          try{
            for(const countdown of [1,30,31,32,106,107,150]){
              const fan=[],lanes=[];
              bossGuide=(x,y,a,len,q,ink)=>{
                if(ink===BOSS_INK.bow)fan.push(a);
                if(ink===BOSS_INK.sweep)lanes.push(x);
              };
              b.t=15;b.volT=countdown;eshots=[];drawBossGuides(b);updateBoss();
              const fired=eshots.filter(s=>s.weapon==='sweep').map(s=>s.x);
              const expected=loop?2:countdown>=32&&countdown<=106?1:0;
              if(fired.length!==expected||String(fired)!==String(lanes))throw Error('sweep cue '+countdown);
              if(fan.length!==(countdown<=30?bows.length:0)||fan.some((a,i)=>Math.abs(a-Math.atan2(bows[i].vy,bows[i].vx))>1e-6))throw Error('bow cue');
            }
          }finally{bossGuide=original;}
        }
        if(k===1&&eshots.length!==6+4*loop)throw Error('rail width');
        if(k===2&&(!enemies.length||!!enemies[0].ct!==!!loop))throw Error('armed escort');
        if(k===3&&(eshots.length!==4+2*loop||eshots.some(s=>s.x<PX+PW/3)))throw Error('fang lanes');
        if(k===4&&(eshots.filter(s=>s.vy>3).length!==3*loop||eshots.some(s=>Math.abs(s.x-LW/2)<(PW-64)/7)))throw Error('staggered brood');
      }
    }
  `);
  await check("newRun();mode='play';level=3;resetWorld(3);worldNotice=hint=0;formationGroup=1;fireT=groundTimer=waveT=999;supportFlight();for(let j=0;j<75;j++)update();if(!enemies.some(e=>e.retreat))throw Error('turn');const art=IMG.foundry_fleet;try{delete IMG.foundry_fleet;render()}finally{IMG.foundry_fleet=art}");
  await shot('support-turn-fallback');
  for(const w of [2,6,16,24]){
    await check("newRun();mode='play';level="+w+";resetWorld(level);worldNotice=hint=0;formationGroup=1;fireT=groundTimer=999;waveT=999;supportFlight();for(let j=0;j<90;j++)update();render()");
    await shot('support-wave-'+w);
  }
  await check("newRun();mode='play';level=25;sectorPending=true;completeSector();t=120");
  await key('Enter');
  await check(`
    stepLogic();stepLogic();
    if(mode!=='victory'||campaignLoop||tapped)throw Error('keyboard skip selected replay');
    newRun();mode='play';level=25;sectorPending=true;completeSector();t=670;
    const rect=cv.getBoundingClientRect();
    pressPoint({identifier:8,clientX:rect.left+rect.width/2,clientY:rect.top+rect.height*.52});
    stepLogic();stepLogic();
    if(mode!=='victory'||ptr.down||tapped||campaignLoop)throw Error('touch skip selected replay');
  `);
  await go(BASE+'?wave=24');await evalJs('requestAnimationFrame=()=>0');await sleep(100);await check("newRun();mode='play';stepLogic();if(level!==25||!bossWarn||worldStage!==4)throw Error('debug finale');newRun(1);if(level!==0||worldStage!==0)throw Error('debug harder replay must start at beginning');");

  await check("newRun();mode='play';level=11;worldStage=worldFrom=2;worldFade=0;worldNotice=0;ship.inv=0;hint=0;const art=IMG.world_wilds;if(!art||WORLDS[2].asset!=='world_wilds')throw Error('Wilds image');const h=Math.round(art.height*X(PW)/art.width);worldScroll=h-1;render()");await shot('wilds-seam-before');
  await check("worldScroll++;render()");await shot('wilds-seam');
  await check("worldScroll++;render();const before=worldScroll;paused=true;stepLogic();if(worldScroll!==before)throw Error('paused scroll');paused=false;const art=IMG.world_wilds;delete IMG.world_wilds;render();IMG.world_wilds=art;");await shot('wilds-fallback');
  await check("worldScroll=0;render()");await shot('wilds-painted');
  await check("if(!IMG.seeder_body)throw Error('Seeder image missing');enemies=[{k:6,x:320,y:120,hp:6,t:60,ph:0,ct:22}];const before=JSON.stringify(enemies);render();if(JSON.stringify(enemies)!==before)throw Error('render mutation')");await shot('wilds-seeder');
  await check("const art=IMG.seeder_body;delete IMG.seeder_body;render();IMG.seeder_body=art;");await shot('wilds-seeder-fallback');
  await check("enemies=[{k:6,x:320,y:120,hp:6,t:60,ph:0,ct:60,flash:0}];booms=[];render();const normal=ctx.getImageData(X(298),X(98),88,88).data;enemies[0].flash=4;render();const hit=ctx.getImageData(X(298),X(98),88,88).data;let changes=0;for(let i=0;i<hit.length;i++)if(hit[i]!==normal[i])changes++;if(!changes)throw Error('no hit tint');for(const i of [0,87*4,87*88*4,(88*88-1)*4])for(let c=0;c<3;c++)if(normal[i+c]!==hit[i+c])throw Error('rectangular flash');if(ctx.filter!=='none')throw Error('filter leak');addHitImpact(320,135,true);render()");await shot('organic-hit');
  await check("enemies=[{k:2,x:320,y:120,hp:3,t:60,ct:60,flash:4}];booms=[];addHitImpact(320,135,false);render()");await shot('mechanical-hit');
  await check("newRun();mode='play';level=15;worldStage=worldFrom=2;worldFade=0;worldNotice=0;ship.inv=0;hint=0;spawnBoss();boss.y=boss.ty;boss.flash=3;boss.phase=2;boss.fireT=22;if(!IMG.matriarch_body)throw Error('Matriarch missing');const draw=ctx.drawImage;let wrong=false;ctx.drawImage=function(im,...args){if(im===IMG.boss_mech||im===IMG.boss_mech_fire)wrong=true;return draw.call(this,im,...args);};render();ctx.drawImage=draw;if(wrong)throw Error('wrong boss hit sprite');");await shot('matriarch-hit-phase2');
  await check("const art=IMG.matriarch_body;delete IMG.matriarch_body;render();IMG.matriarch_body=art;");await shot('matriarch-fallback');
  await check("newRun();mode='play';level=16;worldStage=worldFrom=3;worldFade=0;worldNotice=0;ship.inv=0;hint=0;if(!IMG.world_labyrinth||WORLDS[3].asset!=='world_labyrinth')throw Error('Labyrinth image');worldScroll=0;render()");await shot('labyrinth-painted');
  await check("const h=Math.round(IMG.world_labyrinth.height*X(PW)/IMG.world_labyrinth.width);for(const y of [h-1,h,h+1,h*2-1,h*2,h*2+1]){worldScroll=y;render();}const before=worldScroll;paused=true;stepLogic();if(worldScroll!==before)throw Error('Labyrinth pause');paused=false;");await shot('labyrinth-seam');
  await check("const art=IMG.world_labyrinth;delete IMG.world_labyrinth;render();IMG.world_labyrinth=art;");await shot('labyrinth-fallback');
  await check("newRun();mode='play';level=16;worldStage=worldFrom=3;worldFade=0;worldNotice=0;hint=0;ship.inv=0;if(!IMG.needle_body)throw Error('Needle missing');enemies=[{k:7,x:280,y:110,hp:3,t:60,ph:0,ct:22},{k:7,x:320,y:130,hp:3,t:75,ph:0,ct:80,flash:4},{k:7,x:360,y:110,hp:3,t:90,ph:0,ct:80}];const before=JSON.stringify(enemies);render();if(JSON.stringify(enemies)!==before)throw Error('Needle render mutation');if(ctx.globalAlpha!==1||ctx.globalCompositeOperation!=='source-over')throw Error('Needle canvas leak');");await shot('labyrinth-needles');
  await check("const art=IMG.needle_body;delete IMG.needle_body;render();IMG.needle_body=art;");await shot('needle-fallback');
  await check("newRun();mode='play';level=20;worldStage=worldFrom=3;worldFade=0;worldNotice=0;hint=0;ship.inv=0;spawnBoss();boss.y=boss.ty;boss.fireT=22;boss.phase=2;boss.flash=3;if(!IMG.warden_body)throw Error('Warden missing');const before=JSON.stringify(boss);render();if(JSON.stringify(boss)!==before)throw Error('Warden render mutation');");await shot('warden-painted');
  await check("const art=IMG.warden_body;delete IMG.warden_body;render();IMG.warden_body=art;");await shot('warden-fallback');
  await check("newRun();mode='play';level=21;worldStage=worldFrom=4;worldFade=0;worldNotice=0;hint=0;ship.inv=0;if(!IMG.world_brood||WORLDS[4].asset!=='world_brood')throw Error('Brood image');worldScroll=0;render();");await shot('brood-painted');
  await check("const h=Math.round(IMG.world_brood.height*X(PW)/IMG.world_brood.width);for(const y of [h-1,h,h+1,h*2-1,h*2,h*2+1]){worldScroll=y;render();}const before=worldScroll;paused=true;stepLogic();if(worldScroll!==before)throw Error('Brood pause');paused=false;");await shot('brood-seam');
  await check("const art=IMG.world_brood;delete IMG.world_brood;render();IMG.world_brood=art;");await shot('brood-fallback');
  await check("worldScroll=0;enemies=[{k:8,x:280,y:110,hp:8,t:60,ph:0,ct:22},{k:8,x:360,y:130,hp:8,t:80,ph:0,ct:80,flash:4}];if(!IMG.colony_body)throw Error('Colony missing');const before=JSON.stringify(enemies);render();if(JSON.stringify(enemies)!==before)throw Error('Colony render mutation');if(ctx.globalAlpha!==1||ctx.globalCompositeOperation!=='source-over')throw Error('Colony canvas leak');");await shot('colony-painted');
  await check("const art=IMG.colony_body;delete IMG.colony_body;render();IMG.colony_body=art;");await shot('colony-fallback');
  await check(`
    const before=[KEY,BACKUP_KEY,SCORES_KEY].map(k=>localStorage.getItem(k));
    newRun();mode='play';cores=900;score=9999999;quitRun();
    if(highScoreEntry||before.some((v,i)=>v!==localStorage.getItem([KEY,BACKUP_KEY,SCORES_KEY][i])))throw Error('practice run persisted');
  `);
  await go(BASE);await evalJs('requestAnimationFrame=()=>0');await sleep(100);
  await check(`
    newRun();mode='play';save.cores=11;save.best=0;cores=37;score=9999;paused=true;
    const hide=()=>window.dispatchEvent(new Event('pagehide'));
    const stored=()=>JSON.parse(localStorage.getItem(KEY));
    hide();hide();
    if(stored().cores!==48||stored().best!==9999)throw Error('paused hide');
    paused=false;cores+=5;sectorPending=true;level=5;completeSector();
    if(save.cores!==53||sectorBanked!==42)throw Error('hide changed checkpoint reward');
    mode='play';cores+=2;ship.inv=shield=0;ship.hull=lives=1;hitShip();hide();
    if(mode!=='dead'||stored().cores!==55)throw Error('death after hide');
    continueRun();cores+=3;score=10001;hide();hide();quitRun();
    if(stored().cores!==58||stored().best!==10001)throw Error('Continue bank');
    newRun();mode='play';cores=7;score=10003;paused=true;
  `);
  await go(BASE);
  await check("if(save.cores!==65||save.best!==10003)throw Error('reload lost progress')");
  await check("if(!ASSET_EXT.trial_parts)throw Error('painted parts missing by default')");
  await go(BASE+'?artTrial=0');
  await check("if(IMG.trial_parts||ASSET_EXT.trial_parts)throw Error('comparison override')");
  await go(BASE);await evalJs('requestAnimationFrame=()=>0');await sleep(100);
  await check(`
    newRun();mode='play';level=20;worldStage=worldFrom=3;spawnBoss();boss.y=boss.ty;
    boss.phase=2;boss.fireT=20;drops=[1,2,5,10].map((value,i)=>({x:210+i*65,y:220,k:'core',value}));
    const sheet=IMG.trial_parts,draw=ctx.drawImage,state=JSON.stringify([boss,drops]);
    let blades=0,coresDrawn=0;
    if(!sheet||sheet.width!==512||sheet.height!==512)throw Error('trial sheet');
    ctx.drawImage=function(im,...args){
      if(im===sheet){if(args[1]===0)blades++;else throw Error('old core crop');}
      // Destination width excludes HUD. Multi-value sprites include the badge below the face.
      if([...coreCoins.values()].includes(im)&&args[2]>18*K){
        if(args[2]*im.height!==args[3]*im.width)throw Error('coin aspect');
        coresDrawn++;
      }
      return draw.call(this,im,...args);
    };
    try{render();delete IMG.trial_parts;render();}
    finally{ctx.drawImage=draw;IMG.trial_parts=sheet;}
    if(blades!==4||coresDrawn!==8||JSON.stringify([boss,drops])!==state)throw Error('trial paint or fallback');
    render();
  `);
  await shot('painted-trial');
  await check(`
    newRun();mode='play';level=4;resetWorld(4);worldNotice=hint=evt=0;cores=63;
    drops=[{x:292,y:99,k:'h'},{x:318,y:106,k:'core'},...[2,5,10].map((value,i)=>({x:220+i*90,y:190,k:'core',value}))];
    render();
  `);await shot('46-coins');
  await check(`
    const old=reduceEffects;reduceEffects=false;
    for(let i=1;i<=360;i++){
      const dy=1.4+pickupBob(i)-pickupBob(i-1);
      if(!(dy>1.37&&dy<1.43))throw Error('uneven pickup descent');
    }
    drops=['b','s','w','h','o','core'].map((k,i)=>({x:175+i*58,y:140.25,k}));
    const state=JSON.stringify(drops);
    coreCoins.clear();
    for(let i=0;i<360;i++){t++;drawCoreDrop(drops[5],pickupBob(t));}
    if(coreCoins.size!==25||JSON.stringify(drops)!==state)throw Error('coin pose cache');
    for(const k of ['b','s','w'])drawCapsule({k,x:210},130,1);
    reduceEffects=old;render();
  `);await shot('46-pickups');
  await check(`
    const old=reduceEffects;reduceEffects=true;
    const frame=()=>{ctx.clearRect(0,0,cv.width,cv.height);for(const d of drops.slice(1))drawCoreDrop(d,t);return cv.toDataURL();};
    const first=frame();t+=30;if(first!==frame())throw Error('coin motion under reduced FX');
    reduceEffects=old;
    for(const value of [1,2,5,10]){
      newRun();mode='play';drops=[{x:ship.x,y:ship.y,k:'core',value}];update();update();
      if(cores!==value||score!==5*value)throw Error('coin accounting '+value);
    }
    mode='shop';shopFromSector=true;shopInstalled=null;shopSel=shopItem=3;save.cores=1234;render();
  `);await shot('46-prices');
  console.log('PASS 25-wave roster, five worlds/bosses, projectiles, checkpoints/shop/travel, final banking, victory wait/replay/menu, debug finale');console.log(errors);ws.close();finish(errors.length?1:0);
})().catch(e=>{console.error(e);finish(2);});
