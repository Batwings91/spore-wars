'use strict';
// Save data, keyboard, pointer/touch handlers, pause-on-blur.
const KEY='640k.sporewars.v3',SAVE_DEFAULTS=Object.freeze({cores:0,best:0,weapon:0,shield:0,engine:0,orb:0,rockets:0,sideLaser:0});
const ASSISTED=GOD||STARTWAVE>0||POD_TRIAL;
const BACKUP_KEY=KEY+'.backup',DAMAGED_KEY=KEY+'.damaged';
let sessionOnly=false,saveNotice='';
function saveStatus(){
  if(ASSISTED)return 'PRACTICE   /   PROGRESS AND SCORES NOT SAVED';
  if(sessionOnly)return 'SESSION ONLY   /   STORAGE UNAVAILABLE';
  return saveNotice;
}
function migrateSaveData(raw,legacy=false){
  const source=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  const next={...SAVE_DEFAULTS};
  for(const key of ['cores','best']){
    if(Number.isSafeInteger(source[key])&&source[key]>=0)next[key]=source[key];
  }
  for(const {saveKey,maxOwned} of Object.values(EQUIPMENT)){
    const value=source[saveKey];
    if(Number.isInteger(value))next[saveKey]=Math.min(maxOwned,Math.max(0,value));
  }
  if(source.replay===1)next.replay=1;
  // Old v3 saves predate separately purchased rocket pods.
  if(legacy&&!Object.prototype.hasOwnProperty.call(source,'rockets'))next.rockets=1;
  return next;
}
function parseProgress(text){
  if(text===null)return null;
  try{
    const obj=JSON.parse(text);
    if(obj&&typeof obj==='object'&&!Array.isArray(obj)&&
      Object.keys(SAVE_DEFAULTS).some(k=>Number.isSafeInteger(obj[k])))return obj;
  }catch(e){}
  return null;
}
function readProgress(){
  try{
    const raw=localStorage.getItem(KEY);
    let record=parseProgress(raw);
    if(!record){
      record=parseProgress(localStorage.getItem(BACKUP_KEY));
      if(raw!==null||record){
        saveNotice=record?'SAVE RESTORED FROM BACKUP':'SAVE UNREADABLE   /   STARTING FRESH';
        // Never overwrite unreadable data if the quarantine copy cannot be written.
        if(raw!==null&&!ASSISTED){
          try{localStorage.setItem(DAMAGED_KEY,raw);}catch(e){sessionOnly=true;}
        }
      }
    }
    const clean=migrateSaveData(record,!!record);
    if(record&&Object.keys(clean).some(k=>k in record&&record[k]!==clean[k])){
      saveNotice='SAVE REPAIRED   /   CHECK YOUR EQUIPMENT';
    }
    return clean;
  }catch(e){sessionOnly=true;return {...SAVE_DEFAULTS};}
}
let save=readProgress();
function persist(){
  if(ASSISTED||sessionOnly)return;
  const text=JSON.stringify(save);
  try{localStorage.setItem(KEY,text);}catch(e){sessionOnly=true;return;}
  try{localStorage.setItem(BACKUP_KEY,text);}catch(e){saveNotice='PROGRESS SAVED   /   BACKUP UNAVAILABLE';}
}
// Store legacy conversions and establish a recovery copy on first launch.
persist();

// Store presentation preferences separately from the run and score tables.
const COMFORT_KEY='640k.sporewars.reduceEffects';
let reduceEffects=false;
try{reduceEffects=localStorage.getItem(COMFORT_KEY)==='1';}catch(e){}
function toggleEffects(){
  reduceEffects=!reduceEffects;
  try{localStorage.setItem(COMFORT_KEY,reduceEffects?'1':'0');}catch(e){}
}
// The release already ships the complete attribution file. Read it only on request.
const creditDialog=document.getElementById('credits');
async function openCredits(){
  const body=creditDialog.querySelector('article');
  tapped=ptr.down=false;ptr.id=null;
  const jump=creditDialog.querySelector('select');
  // Reset before opening so a deferred close event cannot undo the next arrow key.
  titleSel=0;
  creditDialog.showModal();
  body.focus();body.scrollTop=0;jump.selectedIndex=0;
  if(body.dataset.loaded)return;
  body.textContent='Loading credits...';
  body.dataset.loaded='pending';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8000);
  try{
    const response=await fetch('CREDITS.txt',{signal:controller.signal});
    if(!response.ok)throw Error('Missing credits');
    const text=await response.text();
    if(!text.startsWith('SPORE WARS'))throw Error('Unexpected credits');
    const sections=[body];
    jump.replaceChildren(new Option('Overview','0'));
    const content=document.createDocumentFragment();
    // Preserve the shipped text exactly, adding navigation without parsing HTML.
    for(const [i,part] of text.split(/(https:\/\/[^\s)]+|^[^\r\n]+(?=\r?\n-{4,}))/gm).entries()){
      if(i%2===0){content.append(part);continue;}
      if(part.startsWith('https://')){
        const link=document.createElement('a');
        link.textContent=link.href=part;
        link.target='_blank';link.rel='noopener noreferrer';
        content.append(link);
      }else{
        const heading=document.createElement('strong');
        heading.textContent=part;
        jump.add(new Option(part,String(sections.length)));
        sections.push(heading);content.append(heading);
      }
    }
    body.replaceChildren(content);
    jump.onchange=()=>{
      if(jump.selectedIndex)sections[jump.selectedIndex].scrollIntoView({block:'start'});
      else body.scrollTop=0;
      body.focus();
    };
    jump.hidden=false;
    body.dataset.loaded='yes';
  }catch{
    delete body.dataset.loaded;
    body.textContent='Credits unavailable. Close and reopen to retry, or read CREDITS.txt in the game folder.';
  }finally{clearTimeout(timer);}

}
const keys={};let tapped=false,tapSrc='key';
const KEYMAP={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d'};
addEventListener('keydown',e=>{
  if(creditDialog.open)return;
  if(adPlaying||rewardPending){e.preventDefault();return;}
  if(deathInputLocked()){e.preventDefault();return;}
  if(highScoreEntry){e.preventDefault();if(!e.repeat)highScoreKey(e);if(!highScoreEntry&&mode==='dead')t=0;return;}
  if(mode==='title'||mode==='boot'){SFX.unlock();SFX.preload();}
  if(e.code==='KeyM'&&!e.repeat){SFX.toggleMute();}
  if(e.code==='KeyN'&&!e.repeat){SFX.toggleMusic();}
  if(mode==='play'||mode==='travel'){
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)setPaused(!paused);return;}
    if(paused){
      e.preventDefault();if(e.repeat)return;
      if(e.code==='KeyR'&&!exitConfirm){toggleEffects();return;}
      if(e.code==='ArrowUp'||e.code==='ArrowDown'||e.code==='KeyW'||e.code==='KeyS'){if(exitConfirm)exitChoice=1-exitChoice;else pauseSel=1-pauseSel;}
      else if(e.code==='Enter'){if(!exitConfirm){if(pauseSel===0)setPaused(false);else{exitConfirm=true;exitChoice=0;exitWait=15;}}else if(exitChoice===1)quitRun();else setPaused(false);}
      else if(e.code==='Space')setPaused(false);
      return;
    }
  }
  if(KEYMAP[e.code]){if(mode==='play')keys[KEYMAP[e.code]]=true;e.preventDefault();}
  if(e.code==='Space'&&mode==='play'){e.preventDefault();if(!e.repeat)fireLancesEarly();return;}
  if(e.code==='Space'){if(!e.repeat){tapped=true;tapSrc='key';}e.preventDefault();}
  if(e.code==='Enter'&&!e.repeat){tapped=true;tapSrc='key';}
  if(e.code==='KeyL'&&!e.repeat)fireLancesEarly();
  if((e.code==='KeyX'||e.code==='KeyB'||e.code==='ShiftLeft')&&!e.repeat&&mode==='play'&&!paused)fireBomb();
  if(e.code==='KeyX'&&!e.repeat&&mode==='shop'&&shopSel<SHOP.length)sell();
  if(e.code==='KeyQ'&&!e.repeat){if(mode==='sector'){if(t<60)t=60;else{shopInstalled=null;shopFromSector=true;mode='shop';t=0;}}else if(mode==='dead')openDefeatShop();else if(mode==='title'){titleScores=false;titleSel=0;shopInstalled=null;shopFromSector=false;mode='shop';}else if(mode==='shop')leaveShop();}
  if(mode==='shop'){
    const previousShopSel=shopSel;
    if(shopSel<SHOP.length)shopItem=shopSel;
    if(e.code==='ArrowDown'||e.code==='KeyS'){
      if(shopSel<SHOP.length){const next=shopSel+SHOP_COLUMNS;shopSel=next<SHOP.length?next:SHOP.length;if(shopSel<SHOP.length)shopItem=shopSel;}
    }
    else if(e.code==='ArrowUp'||e.code==='KeyW'){
      if(shopSel===SHOP.length)shopSel=shopItem;else if(shopSel>=SHOP_COLUMNS){shopSel-=SHOP_COLUMNS;shopItem=shopSel;}
    }
    else if(shopSel<SHOP.length&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){shopSel=(shopSel+(e.code==='ArrowLeft'?SHOP.length-1:1))%SHOP.length;shopItem=shopSel;}
    if(shopSel!==previousShopSel)shopInstalled=null;
  }
  if((mode==='sector'||mode==='victory')&&!e.repeat&&(e.code==='ArrowUp'||e.code==='KeyW'))sectorSel=(sectorSel+sectorOptions().length-1)%sectorOptions().length;
  if((mode==='sector'||mode==='victory')&&!e.repeat&&(e.code==='ArrowDown'||e.code==='KeyS'))sectorSel=(sectorSel+1)%sectorOptions().length;
  if(mode==='dead'&&!e.repeat){const n=deadOptions().length;if(e.code==='ArrowUp'||e.code==='KeyW')deadSel=(deadSel+n-1)%n;if(e.code==='ArrowDown'||e.code==='KeyS')deadSel=(deadSel+1)%n;}
  if(mode==='title'&&(titleSel===2||titleSel===3)){const k=titleSel===2?'sound':'music';if(e.code==='ArrowLeft'||e.code==='ArrowRight'){SFX.setVolume(k,SFX.getVolume(k)+(e.code==='ArrowLeft'?-0.1:0.1));SFX.preview(k);}if(e.code==='KeyV'&&!e.repeat)SFX.preview(k);}
  if(mode==='title'){if(e.code==='ArrowUp'||e.code==='KeyW')titleSel=(titleSel+titleButtons().length-1)%titleButtons().length;if(e.code==='ArrowDown'||e.code==='KeyS')titleSel=(titleSel+1)%titleButtons().length;}
  if(e.code==='Escape'&&!e.repeat){if(mode==='title'&&titleScores){titleScores=false;titleSel=0;}else if(mode==='shop')leaveShop();else if(mode==='dead'){deadSel=deadOptions().length-1;tapped=false;}}
  if(mode==='dead'&&e.code==='KeyC'&&!e.repeat&&!usedContinue)requestContinue();
  if(mode==='boot'&&!e.repeat)enterTitle();
});
addEventListener('keyup',e=>{if(KEYMAP[e.code])keys[KEYMAP[e.code]]=false;});
// Losing window focus pauses a live run: an alt-tabbed player should not die off-screen.
addEventListener('blur',()=>{if((mode==='play'||mode==='travel')&&!paused)setPaused(true,true);});
const TOUCH_PAUSE={x:PX+PW+12,y:322,w:LW-PX-PW-24,h:37};
let ptr={down:false,id:null,x:0,y:0,lx:0,ly:0,rel:0};
turnButton.addEventListener('click',()=>{
  turned=!turned;ptr.down=false;ptr.id=null;tapped=false;
  fit();cv.focus();
});
function pos(point){
  const r=cv.getBoundingClientRect();
  if(turned)return {x:(point.clientY-r.top)/r.height*LW,y:(r.right-point.clientX)/r.width*LH};
  return {x:(point.clientX-r.left)/r.width*LW,y:(point.clientY-r.top)/r.height*LH};
}
function pressPoint(point){
  const p=pos(point),active=mode==='play'||mode==='travel';
  if(p.x<0||p.x>LW||p.y<0||p.y>LH)return;
  if(deathInputLocked())return;
  if(highScoreEntry){highScoreTap(p);if(!highScoreEntry&&mode==='dead')t=0;return;}
  if(p.x>=PX+PW+12&&p.x<=LW-12&&(active||mode==='dead')){
    if(p.y>=268&&p.y<=292){SFX.toggleMute();return;}
    if(p.y>=296&&p.y<=320){SFX.toggleMusic();return;}
  }
  if(active&&paused){pauseTap(p);return;}
  const button=TOUCH_PAUSE;
  if(TOUCH&&active&&p.x>=button.x&&p.x<=button.x+button.w&&p.y>=button.y&&p.y<=button.y+button.h){
    setPaused(true);return;
  }
  const lance=LANCE_BUTTON;
  if(mode==='play'&&sideLaserOwned()&&p.x>=lance.x&&p.x<=lance.x+lance.w&&p.y>=lance.y&&p.y<=lance.y+lance.h){
    fireLancesEarly();return;
  }
  // Action fingers never take over or release the steering drag.
  if(mode==='play'&&p.x>=PX+PW+12&&p.y>=168&&p.y<(TOUCH?266:248)){fireBomb();return;}
  if(ptr.down&&mode==='play')return;
  ptr.down=true;ptr.id=point.identifier??null;ptr.pointerId=null;
  ptr.x=ptr.lx=p.x;ptr.y=ptr.ly=p.y;ptr.rel=p.y/LH;tapped=true;tapSrc='ptr';
}
// Use canvas pointer capture for steering. Keep menu and panel taps on the
// existing touch path so a second finger can operate them independently.
cv.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||mode!=='play'||paused||creditDialog.open||adPlaying||rewardPending)return;
  if(pos(e).x>=PX+PW+12)return;
  if(ptr.down&&!e.isPrimary)return;
  try{cv.setPointerCapture(e.pointerId);}catch{} // Window listeners still handle in-frame motion.
  ptr.down=false;
  pressPoint(e);ptr.pointerId=e.pointerId;
});
addEventListener('pointermove',e=>{
  if(!ptr.down||ptr.pointerId!==e.pointerId)return;
  const p=pos(e);ptr.x=p.x;ptr.y=p.y;
},true);
function endPointer(e){
  if(ptr.pointerId===e.pointerId){ptr.down=false;ptr.id=ptr.pointerId=null;}
}
addEventListener('pointerup',endPointer,true);
addEventListener('pointercancel',endPointer,true);
cv.addEventListener('lostpointercapture',endPointer);
function pdown(e){
  if(creditDialog.open||e.target===turnButton)return;
  if(e.cancelable)e.preventDefault();
  if(adPlaying||rewardPending)return;
  if(mode==='title'||mode==='boot'){SFX.unlock();SFX.preload();}
  cv.focus();
  if(!e.changedTouches){pressPoint(e);return;}
  // Recover a lost release without displacing a live steering finger.
  if(mode==='play'&&ptr.down&&ptr.pointerId!=null&&ptr.id===null){
    // Touch and Pointer events use different IDs. Match the initial contact
    // so touchmove can still steer if pointer motion is unavailable.
    const start=Array.from(e.changedTouches).find(point=>{
      const p=pos(point);return Math.hypot(p.x-ptr.x,p.y-ptr.y)<3;
    });
    if(start)ptr.id=start.identifier;
  }
  if(mode==='play'&&ptr.down&&ptr.pointerId==null&&e.touches&&!Array.from(e.touches).some(p=>p.identifier===ptr.id)){
    ptr.down=false;ptr.id=null;
  }
  for(const point of e.changedTouches){
    const steering=mode==='play'&&!paused;
    pressPoint(point);
    if(!steering||paused)break;
  }
}
function dragPoint(e){
  if(!e.changedTouches)return ptr.id===null?e:null;
  return Array.from(e.changedTouches).find(point=>point.identifier===ptr.id);
}
function pmove(e){
  if(creditDialog.open)return;
  if(mode==='title'&&!e.touches){const p=pos(e),i=titleButtons().findIndex(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h);if(i>=0)titleSel=i;}
  if(!ptr.down)return;
  if(e.cancelable)e.preventDefault();
  const point=dragPoint(e);if(!point)return;
  const p=pos(point);ptr.x=p.x;ptr.y=p.y;
}
function pup(e){
  if(creditDialog.open||e.target===turnButton)return;
  if(e.cancelable)e.preventDefault();
  if(dragPoint(e)){ptr.down=false;ptr.id=null;}
}
addEventListener('mousedown',pdown);addEventListener('mousemove',pmove);addEventListener('mouseup',pup);
addEventListener('touchstart',pdown,{passive:false});addEventListener('touchmove',pmove,{passive:false});addEventListener('touchend',pup,{passive:false});
addEventListener('touchcancel',pup,{passive:false});
