'use strict';
// HUD panels, play scene, boot, title, pause, game over, sector complete and Workshop screens.
function drawPanels(){
  ctx.save();
  ctx.fillStyle='#09121d';ctx.fillRect(0,0,X(PX),H);ctx.fillRect(X(PX+PW),0,X(LW-PX-PW),H);
  ctx.fillStyle='#263f4e';ctx.fillRect(X(PX-1),0,X(1),H);ctx.fillRect(X(PX+PW),0,X(1),H);
  const label=(s,x,y,align)=>txt(s,x,y,'#91a7b5',9,align);
  const panel=(x,y,w,h)=>{ctx.fillStyle='#0e1c29';ctx.fillRect(X(x),X(y),X(w),X(h));ctx.fillStyle='#294251';ctx.fillRect(X(x),X(y),X(w),X(0.5));};
  const key=(s,x,y)=>{ctx.strokeStyle='#49616f';ctx.lineWidth=1;ctx.strokeRect(X(x),X(y),X(10),X(11));label(s,x+5,y+1,'center');};
  const box=(x,y,w,h,label,val,col)=>{panel(x,y,w,h);txt(label,x+8,y+6,'#91a7b5',9);if(val!==undefined)txt(val,x+8,y+21,col,15);};
  const shownScore=sectorPending&&victoryAge()<BLAST_TICKS?score-bossBonus():score;
  box(12,12,PX-24,44,'SCORE',String(shownScore).padStart(6,'0'),C.yellow);
  box(12,64,PX-24,44,'BEST',String(Math.max(shownScore,save.best)).padStart(6,'0'),C.text);
  box(12,116,PX-24,44,'LIVES');for(let i=0;i<lives;i++)drawHull(X(26+i*22),X(144),20,25);
  box(12,168,PX-24,44,'LEVEL',Math.max(1,Math.ceil(level/5))+'/5',C.text);txt(boss||bossWarn?'BOSS':'WAVE '+Math.max(1,level),20,203,boss||bossWarn?C.red:'#91a7b5',7);
  const mult=chainMultiplier(),nextAt=mult*3,chainHelp=mult>=4?'MAX CHAIN':Math.max(1,nextAt-chain)+' TO x'+(mult+1);
  panel(12,220,PX-24,56);txt('KILL STREAK',20,226,'#91a7b5',7);txt('SCORE x'+mult,20,240,chainT>0?C.yellow:C.dim,12);txt(chainHelp,20,254,chainT>0?'#b8a76f':'#778a96',6);
  ctx.fillStyle=C.s1;ctx.fillRect(X(20),X(264),X(PX-40),X(4));ctx.fillStyle=C.yellow;ctx.fillRect(X(20),X(264),X((PX-40)*chainT/CHAIN_TIME),X(4));
  box(12,284,PX-24,64,'HULL');
  const health=Math.max(0,Math.min(1,ship.hullDisplay/MAX_HULL));
  ctx.fillStyle='#243542';ctx.fillRect(X(20),X(307),X(PX-40),X(12));
  ctx.fillStyle='hsl('+Math.round(Math.max(0,(health-1/3)*180))+',65%,60%)';ctx.fillRect(X(20),X(307),X((PX-40)*health),X(12));
  ctx.fillStyle='rgba(255,255,255,0.18)';ctx.fillRect(X(20),X(307),X((PX-40)*health),X(2));
  const percent=Math.round(ship.hull/MAX_HULL*100);
  txt(ship.hull===0?'DESTROYED':percent+(ship.hull===1?'% CRITICAL':'% HEALTH'),PX/2,330,ship.hull===1?'#ed8474':'#91a7b5',7,'center');
  const rx=PX+PW+12,rw=LW-PX-PW-24;
  box(rx,12,rw,44,'GUN',GUN[wpn].n,C.cyan);for(let i=0;i<GUN.length;i++){ctx.fillStyle=i<=wpn?C.cyan:C.s1;ctx.fillRect(X(rx+rw-40+i*6),X(18),X(4),X(8));}
  box(rx,64,rw,44,'SHIELD');for(let i=0;i<2;i++){ctx.globalAlpha=i<shield?1:0.25;ctx.drawImage(SHF[Math.floor(t/4)%8],X(rx+8+i*30),X(80),X(18),X(18));ctx.globalAlpha=1;}
  txt(shield+' '+(shield===1?'hit left':'hits left'),rx+rw/2,99,shield?'#91cbd3':'#e5a08e',7,'center');
  box(rx,116,rw,44,'RUN CORES',String(cores),C.cyan);
  txt('Upgrades',rx+8,151,'#91a7b5',7);
  box(rx,168,rw,80,'BOMBS');
  const touchBomb=TOUCH&&mode==='play'&&!paused;
  if(touchBomb){
    const ready=bombs>0&&!bombFx;
    ctx.strokeStyle=ready?'#e5b964':'#3b5362';ctx.lineWidth=X(1);
    ctx.strokeRect(X(rx)+1,X(168)+1,X(rw)-2,X(80)-2);
    txt(bombs+'/6',rx+rw-6,174,ready?'#ffda8c':'#91a7b5',10,'right');
  }
  if(!TOUCH)key('X',rx+rw-15,171);
  for(let i=0;i<6;i++){
    const bx=rx+16+(i%3)*22,by=197+Math.floor(i/3)*26;
    ctx.save();ctx.globalAlpha=i<bombs?1:0.2;
    ctx.fillStyle='#8a642e';ctx.fillRect(X(bx-6),X(by+3),X(12),X(6));
    ctx.fillStyle=i<bombs?'#e1b96c':'#70808a';ctx.beginPath();ctx.ellipse(X(bx),X(by),X(4.5),X(9),0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff0c1';ctx.fillRect(X(bx-2),X(by-5),X(1.5),X(8));
    ctx.fillStyle='#493a28';ctx.fillRect(X(bx-4),X(by+3),X(8),X(2));ctx.restore();
  }
  if(TOUCH&&!paused&&(mode==='play'||mode==='travel')){
    const {x,y,w,h}=TOUCH_PAUSE;
    ctx.fillStyle='#123b49';ctx.fillRect(X(x),X(y),X(w),X(h));
    glassPanel(x,y,w,h,C.cyan);
    ctx.fillStyle=C.cyan;
    for(const dx of [10,16])ctx.fillRect(X(x+dx),X(y+12),X(3),X(13));
    txt('PAUSE',x+46,y+13,C.white,13,'center');
  }else if(IMG.logo_icon)ctx.drawImage(IMG.logo_icon,X(rx+rw/2)-24,X(328),48,48);else label('640K GAMES',rx+rw/2,337,'center');
  for(let i=0;i<2;i++){const off=i?SFX.isMusicMuted():SFX.isMuted(),y=268+i*28;panel(rx,y,rw,24);txt((i?'MUSIC ':'SOUND ')+(off?'OFF':'ON'),rx+rw/2-(TOUCH?0:5),y+8,off?'#91a7b5':C.cyan,8,'center');if(!TOUCH)key(i?'N':'M',rx+rw-15,y+7);}if(touchBomb)txt(bombFx?'ACTIVE':!bombs?'EMPTY':'TAP TO USE',rx+rw/2,254,bombs?'#ffda8c':'#91a7b5',10,'center');ctx.restore();}
// Read the same locks and timers as the in-world guides. No second attack clock.
function bossInstruction(b){
  if(bossDying||b.y<b.ty)return '';
  switch(b.kind){
    case 0:return b.volT<=30?'BOW VOLLEY / MOVE CLEAR':'';
    case 1:return b.fireT<=45&&b.aimX!==undefined?'AIM LOCKED / MOVE CLEAR':'';
    case 2:return b.fireT<=45?'SEED VOLLEY / KEEP MOVING':'';
    case 3:return b.fireT<=45?['LEFT LANE SAFE','CENTRE LANE SAFE','RIGHT LANE SAFE'][(b.salvo||0)%3]:'';
    case 4:
      if(b.volT<=45&&b.gap!==undefined)return 'MOVE TO THE GAP';
      return b.turrets.some(bay=>bay.hp>0)?'DESTROY SPORE SACS':'SPORE SACS RUPTURED';
    default:return '';
  }
}
function drawBossStatus(b){
  const fraction=Math.max(0,Math.min(1,b.hp/b.hpMax)),health=b.phase===2?'#ff8784':'#ffc079';
  const instruction=bossInstruction(b),notice=evt>0&&!sectorPending;
  const action=instruction||(notice?evtText:bossDying?'TARGET DOWN':'PHASE '+b.phase);
  const accent=instruction?'#ffda87':notice?evtCol:'#a0bac9';
  const detail=instruction&&notice?evtText:'';
  const cx=PX+302;
  ctx.save();
  ctx.fillStyle='#07121ef5';ctx.fillRect(X(PX),0,X(PW),X(26));
  ctx.fillStyle='#324753';ctx.fillRect(X(PX),X(25),X(PW),X(1));
  ctx.fillRect(X(PX+164),X(4),X(1),X(17));
  txt(b.name,PX+9,4,'#e5edf4',12);
  txt(Math.ceil(fraction*100)+'%',PX+155,4,health,11,'right');
  ctx.fillStyle='#2c3b49';ctx.fillRect(X(PX+9),X(15),X(146),X(5));
  ctx.fillStyle=health;ctx.fillRect(X(PX+9),X(15),X(146*fraction),X(5));
  txt(action,cx,detail?2:7,accent,15,'center');
  if(detail){ctx.globalAlpha=Math.min(1,evt/12);txt(detail,cx,15,evtCol,10,'center');}
  ctx.restore();
}
function playScene(){const sx=shake?Math.round((Math.random()-0.5)*shake):0,sy=shake?Math.round((Math.random()-0.5)*shake):0;
  // Keep the same random draws for both settings so gameplay randomness is unaffected.
  ctx.save();if(!reduceEffects&&!paused)ctx.translate(sx,sy);drawField();ctx.restore();drawPanels();
  if(!evt)drawWorldNotice();
  // A bomb and a hit can coincide. Use a single overlay with a shared opacity cap.
  if(mode==='play'&&!reduceEffects&&!paused&&(flash>0||bombFx>0)){
    const blast=sectorPending&&victoryAge()<BLAST_TICKS;
    ctx.save();ctx.globalAlpha=blast?flash/52:Math.min(.25,bombFx&&IMG.arrival?bombFx/550:Math.max(flash/48,bombFx/200));
    ctx.fillStyle=blast?DEATH_COLOURS[campaignBossKind()]:bombFx>0?C.G:'#fff';ctx.fillRect(X(PX),0,X(PW),H);ctx.restore();
  }
  if(boss&&mode==='play'&&!paused)drawBossStatus(boss);
  else if(evt>0&&mode==='play'&&!sectorPending&&!paused&&!bossWarn){ctx.save();ctx.globalAlpha=Math.min(1,evt/12);ctx.fillStyle='#07121ef5';ctx.fillRect(X(PX),0,X(PW),X(24));txt(evtText,LW/2,6,evtCol,15,'center');ctx.restore();}
  if(mode==='play'&&sectorPending&&!paused)drawVictorySweep();
  if(hint>0&&mode==='play'&&!paused&&!boss&&!bossWarn){glassPanel(PX+32,LH-30,PW-64,23,'#55c5d8');txt(TOUCH?'DRAG TO MOVE / AUTO-FIRE':'ARROWS / WASD TO MOVE / AUTO-FIRE',LW/2,LH-24,'#d2e8ef',11,'center');}}
const BOOT_LINES=[[0,'Starting DOS...'],[30,''],[40,'HIMEM is testing extended memory...done.'],[80,'640K Sound System v1.0 installed. AdLib compatible.'],
  [110,''],[120,'C:\\>cd games\\spore'],[150,'C:\\GAMES\\SPORE>spore.exe'],[180,''],[185,'<logo>'],[195,'SPORE WARS  (c) 1991 '+BRAND],
  [200,'VGA detected. 256 colours. 590K conventional memory free.'],[230,'']];
function bootBeep(){for(const [n,s] of BOOT_LINES)if(t===n+1&&s)SFX.boot();}
function bootScreen(){ctx.fillStyle=C.black;ctx.fillRect(0,0,W,H);const L=BOOT_LINES.filter(([n])=>t>n).map(([,s])=>[s,DOS.grey]);
  L.forEach((l,i)=>{if(l[0]!=='<logo>')txt(l[0],16,16+i*20,l[1],16);else if(IMG.logo_prompt)ctx.drawImage(IMG.logo_prompt,X(16)-16,X(16+i*20)-12,388,60);else txt('C:\\>'+BRAND+'_',16,16+i*20,l[1],16);});
  if(t<=230&&Math.floor(blink/16)%2===0){ctx.fillStyle=DOS.grey;ctx.fillRect(X(16),X(16+L.length*20),X(10),X(16));}
  if(t>60){if(assetsReady||assetsFailed)txt('Press Enter or tap to continue . . .',16,304,DOS.white,16);else txt('Loading graphics'+'.'.repeat(Math.floor(t/15)%4),16,304,DOS.white,16);}}
let titleSel=0,paused=false,focusPaused=false,adPlaying=false,exitConfirm=false,exitChoice=0,exitWait=0,pauseSel=0,sectorSel=0,deadSel=0,shopItem=0,shopInstalled=null;
let rewardPending=null,rewardNotice='',rewardNoticeT=0;
function setPaused(on,fromFocus=false){pauseSel=0;paused=on;focusPaused=on&&fromFocus;exitConfirm=false;exitChoice=0;tapped=false;ptr.down=false;for(const k in keys)keys[k]=false;}
function pauseTap(p){
  if(exitConfirm&&exitWait>0)return;
  const y=exitConfirm?190:174;
  if(p.x<LW/2-130||p.x>LW/2+130)return;
  if(!exitConfirm&&p.y>=256&&p.y<=292){toggleEffects();return;}
  if(p.y>=y&&p.y<=y+30)setPaused(false);
  else if(p.y>=y+44&&p.y<=y+74){if(exitConfirm)quitRun();else{exitConfirm=true;exitChoice=0;exitWait=15;}}
}
let titleScores=false;
const TITLE_BUTTONS=[{x:40,y:178,w:300,h:38},{x:40,y:224,w:300,h:32},{x:40,y:262,w:300,h:24},{x:40,y:290,w:300,h:24},{x:402,y:285,w:210,h:29}]; // audio rows end at x=340 so they clear the hangar art
function titleAudioAction(i,x){const k=i===2?'sound':'music';
  if(x===undefined||x<164){if(i===2)SFX.toggleMute();else SFX.toggleMusic();}
  else if(x<188){SFX.setVolume(k,SFX.getVolume(k)-0.1);SFX.preview(k);}
  else if(x<260){SFX.setVolume(k,(x-188)/72);SFX.preview(k);}
  else if(x<282){SFX.setVolume(k,SFX.getVolume(k)+0.1);SFX.preview(k);}
  else SFX.preview(k);
}
// Translucent surfaces keep the scene visible; text remains fully opaque.
function glassPanel(x,y,w,h,accent){
  ctx.save();ctx.fillStyle='rgba(5,12,22,0.48)';ctx.fillRect(X(x),X(y),X(w),X(h));
  ctx.strokeStyle=accent||'#435765';ctx.lineWidth=X(0.5);ctx.strokeRect(X(x)+0.5,X(y)+0.5,X(w)-1,X(h)-1);
  ctx.fillStyle=accent||'#597481';ctx.fillRect(X(x+12),X(y),X(Math.min(28,w-24)),X(1));ctx.restore();
}
// Smooth type for hangar controls. DOS and in-flight text retain their bitmap glyphs.
function hangarText(label,x,y,size,colour,align='left',weight=600,maxWidth=LW){
  ctx.save();
  ctx.font=weight+' '+(size*K)+'px "Segoe UI", Arial, sans-serif';
  ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=colour;
  ctx.fillText(label,X(x),X(y),X(maxWidth));
  ctx.restore();
}
function drawHighScoreTable(x,y,w,h,rowStep=12){
  if(mode==='title'){
    ctx.fillStyle='rgba(3,10,20,.95)';ctx.fillRect(X(x),X(y),X(w),X(h));
    glassPanel(x,y,w,h,'#618796');
    hangarText('LOCAL TOP 10',x+w/2,y+20,14,'#a6edfa','center',800);
    for(let i=0;i<10;i++){
      const row=highScores[i],cy=y+45+i*rowStep;
      hangarText(String(i+1).padStart(2,'0'),x+14,cy,11,'#8caabd');
      hangarText(row?row.initials:'—',x+49,cy,13,'#edf8ff');
      hangarText(row?String(row.score).padStart(7,'0'):'—',x+w-16,cy,13,row?'#ffcc72':'#7793a2','right');
    }
    return;
  }
  glassPanel(x,y,w,h,'#708898');txt('LOCAL TOP 10',x+w/2,y+8,'#b9dce5',9,'center');
  for(let i=0;i<10;i++){const row=highScores[i],yy=y+27+i*rowStep;txt(String(i+1).padStart(2,'0'),x+9,yy,'#718996',7);txt(row?row.initials:'---',x+31,yy,row?'#dce8e9':'#546672',8);txt(row?String(row.score).padStart(7,'0'):'-------',x+w-9,yy,row?'#d6b36c':'#546672',8,'right');}
}
function highScoreEntryScreen(){
  ctx.fillStyle='rgba(0,0,0,0.72)';ctx.fillRect(0,0,W,H);glassPanel(180,70,280,220,'#d6b36c');
  txt('NEW LOCAL HIGH SCORE',LW/2,89,'#f0d59c',16,'center');txt(String(highScoreEntry.score).padStart(7,'0'),LW/2,114,C.cyan,13,'center');
  const centers=[260,320,380];for(let i=0;i<3;i++){const hot=highScoreEntry.position===i;txt('+',centers[i],130,hot?'#85deeb':'#617985',16,'center');
    ctx.fillStyle=hot?'rgba(31,109,128,0.55)':'rgba(8,19,29,0.7)';ctx.fillRect(X(centers[i]-22),X(151),X(44),X(43));ctx.strokeStyle=hot?'#85deeb':'#435765';ctx.strokeRect(X(centers[i]-22)+0.5,X(151)+0.5,X(44)-1,X(43)-1);
    txt(highScoreEntry.letters[i],centers[i],158,hot?'#fff4c9':'#c6d6dc',28,'center');txt('-',centers[i],199,hot?'#85deeb':'#617985',16,'center');}
  menuChoice('SAVE INITIALS',250,238,140,34,true,12);
  txt(TOUCH?'Tap arrows, then SAVE':'TYPE A-Z / ARROWS / ENTER',LW/2,277,'#9fb3bf',9,'center');
}
function titleScreen(){
  ctx.fillStyle='#050a12';ctx.fillRect(0,0,W,H);
  if(IMG.menu_hangar){ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(IMG.menu_hangar,0,0,W,H);ctx.restore();}
  else{
    // A complete title remains usable when the illustration is unavailable.
    for(const st of STARS){ctx.fillStyle=st.c;ctx.fillRect(st.x,(st.y+scroll*0.3)%H,st.s,st.s);}
    ctx.strokeStyle='#263b4c';ctx.lineWidth=X(3);ctx.strokeRect(X(355),X(42),X(230),X(265));
    drawHull(X(470),X(190),158,200);
  }
  ctx.save();
  ctx.imageSmoothingEnabled=true;
  if(IMG.title_mark)ctx.drawImage(IMG.title_mark,X(26),X(13),X(328),X(137));
  else hangarText('SPORE WARS',190,89,45,'#ffdc92','center',900,318);
  hangarText('B E Y O N D   T H E   L A S T   M A C H I N E',190,160,10,'#abcee0','center',600,292);
  if(titleScores)drawHighScoreTable(402,31,210,247,21);
  const labels=['LAUNCH','WORKSHOP',SFX.isMuted()?'Sound off':'Sound on',SFX.isMusicMuted()?'Music off':'Music on',titleScores?'CLOSE SCORES':'HIGH SCORES'];
  TITLE_BUTTONS.forEach(({x,y,w,h},i)=>{
    const hot=titleSel===i,cy=y+h/2,audio=i===2||i===3;
    const fill=ctx.createLinearGradient(X(x),0,X(x+w),0);
    fill.addColorStop(0,hot?'#126179':'#112639');
    fill.addColorStop(1,hot?'#092337':'#060f1bf2');
    ctx.fillStyle=fill;ctx.fillRect(X(x),X(y),X(w),X(h));
    ctx.strokeStyle=hot?'#87ebff':'#345165';ctx.lineWidth=Math.max(1,K*.55);
    ctx.strokeRect(X(x)+.5,X(y)+.5,X(w)-1,X(h)-1);
    if(hot){ctx.fillStyle='#ffbe52';ctx.fillRect(X(x),X(y),X(4),X(h));}
    const ink=hot?'#ffffff':'#c6deec';
    hangarText(labels[i],i===4?x+w/2:x+18,cy,i===0?20:i===1?15:12,ink,i===4?'center':'left',audio?600:800);
    if(i<2)hangarText(TOUCH?'›':i?'Q':'ENTER',x+w-16,cy,TOUCH?21:11,hot?'#acefff':'#90aaba','right');
    if(audio){
      const v=SFX.getVolume(i===2?'sound':'music');
      ctx.fillStyle='#223948';ctx.fillRect(X(188),X(y+4),X(72),X(16));
      ctx.fillStyle='#226076';ctx.fillRect(X(188),X(y+4),X(72*v),X(16));
      hangarText(Math.round(v*100)+'%',224,cy,11,'#fff','center');
      hangarText('−',174,cy,16,ink,'center');hangarText('+',270,cy,16,ink,'center');
      hangarText('TEST',312,cy,11,'#a9edf7','center');
    }
  });
  ctx.fillStyle='rgba(2,8,16,.9)';ctx.fillRect(0,X(320),W,X(40));
  const audio=titleSel===2||titleSel===3;
  hangarText(audio?(TOUCH?'Tap the level to adjust volume   ·   TEST to listen':'← / →  Volume     ·     Enter  Toggle     ·     V  Test'):(TOUCH?'Drag to move     ·     Tap BOMB to clear enemy fire':'Arrows / WASD  Move     ·     X  Bomb     ·     P  Pause'),320,330,11,'#c8e3f1','center');
  if(IMG.logo_prompt)ctx.drawImage(IMG.logo_prompt,X(12),X(336),X(131),X(20));
  else hangarText('640K GAMES',76,347,12,'#ffd17a','center',800);
  hangarText('Art: Skorpio · Daniel Cook · chabull · LuminousDragonGames     /     Music: MintoDog',386,347,10,'#a5b9c7','center',500,474);
  ctx.restore();
}

// These rectangles match the existing keyboard and touch option bounds.
function menuChoice(label,x,y,w,h,selected,size=12){
  ctx.save();ctx.fillStyle=selected?'rgba(31,109,128,0.45)':'rgba(8,19,29,0.3)';ctx.fillRect(X(x),X(y),X(w),X(h));
  if(selected){ctx.strokeStyle='#85deeb';ctx.lineWidth=1;ctx.strokeRect(X(x)+0.5,X(y)+0.5,X(w)-1,X(h)-1);ctx.fillStyle='#85deeb';ctx.fillRect(X(x),X(y+6),X(2),X(h-12));}
  txt(label,x+w/2,y+(h-7*Math.max(2,Math.round(size*K/10))/K)/2,selected?'#eefbff':'#a4b8c6',size,'center');ctx.restore();
}
function rewardSuffix(){return ads.ready()?' / WATCH AD':' / FREE';}
function deadOptions(){return usedContinue?['RETRY','WORKSHOP','MAIN MENU']:['RETRY','CONTINUE [C]'+rewardSuffix(),'WORKSHOP','MAIN MENU'];}
async function claimReward(kind,grant){if(rewardPending)return;rewardPending=kind;rewardNotice='';const granted=await ads.showRewarded(kind);rewardPending=null;if(granted)grant();else{rewardNotice='AD UNAVAILABLE - TRY AGAIN';rewardNoticeT=180;}}
function requestContinue(){if(mode==='dead'&&!usedContinue)return claimReward('continue',()=>{if(mode==='dead')continueRun();});}
function chooseDead(i){const action=deadOptions()[i];if(action==='RETRY'){newRun();mode='play';t=0;}else if(action.startsWith('CONTINUE'))requestContinue();else if(action==='WORKSHOP'){shopInstalled=null;shopFromSector=false;mode='shop';}else if(action==='MAIN MENU'){clearScene();mode='title';t=0;}}
function deadScreen(){
  playScene();
  ctx.fillStyle='rgba(3,9,16,0.70)';ctx.fillRect(X(PX),0,X(PW),H);
  glassPanel(PX+8,50,PW-16,292,'#b86a72');
  if(score>=save.best&&score>0)txt('NEW BEST!',PX+PW-18,57,C.yellow,9,'right');
  txt('FLEET LOST',230,72,'#ff8979',25,'center');
  txt('SCORE '+score+' / WAVE '+level,230,106,C.white,13,'center');
  txt(cores+' run cores saved',230,130,C.cyan,10,'center');txt(save.cores+' available',230,147,'#a4b8c6',9,'center');
  deadOptions().forEach((label,i)=>menuChoice(rewardPending==='continue'&&label.startsWith('CONTINUE')?'CONTACTING PORTAL...':label,130,170+i*25,200,23,deadSel===i,label.length>18?8:11));
  drawHighScoreTable(350,83,164,202,16);
  txt(rewardNotice|| (TOUCH?'Tap an option':'UP/DOWN choose / ENTER select'),230,315,rewardNotice?'#e6b27f':'#a4b8c6',8,'center');}

function pauseScreen(){
  glassPanel(PX+40,90,PW-80,exitConfirm?190:232,'#55c5d8');
  txt(exitConfirm?'RETURN TO MAIN MENU?':'PAUSED',LW/2,108,'#d2e8ef',exitConfirm?20:28,'center');
  if(exitConfirm){txt('Your cores will be saved.',LW/2,145,'#a4b8c6',12,'center');txt('This run will end.',LW/2,163,'#a4b8c6',12,'center');}
  else txt('Shields absorb hits. Empty hull costs a life.',LW/2,145,'#a4b8c6',10,'center');
  const y=exitConfirm?190:174,labels=exitConfirm?['KEEP PLAYING','RETURN TO MAIN MENU']:['RESUME','MAIN MENU'];
  labels.forEach((label,i)=>{const hot=exitConfirm?exitChoice===i:pauseSel===i;
    menuChoice(label,LW/2-130,y+i*44,260,30,hot);});
  if(!exitConfirm)menuChoice((TOUCH?'':'R  ')+'REDUCE FLASHES AND SHAKE  '+(reduceEffects?'ON':'OFF'),LW/2-130,256,260,36,reduceEffects,11);
  if(!TOUCH)txt('UP/DOWN choose / ENTER select / ESC resume',LW/2,exitConfirm?264:302,'#a4b8c6',9,'center');
}
const SHOP_GRID={x:292,y:43,size:77,gap:5,cols:SHOP_COLUMNS};
function shopTileBounds(i){const col=i%SHOP_GRID.cols,row=Math.floor(i/SHOP_GRID.cols);return{x:SHOP_GRID.x+col*(SHOP_GRID.size+SHOP_GRID.gap),y:SHOP_GRID.y+row*(SHOP_GRID.size+SHOP_GRID.gap),w:SHOP_GRID.size,h:SHOP_GRID.size};}
function shopHitTest(x,y){for(let i=0;i<SHOP.length;i++){const b=shopTileBounds(i);if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return i;}return-1;}
// Presentation follows the existing 200-tick reward sweep; it never awards cores.
function drawVictorySweep(){
  const age=victoryAge();
  if(age<BLAST_TICKS)return;
  const k=campaignBossKind(),accent=DEATH_COLOURS[k];
  ctx.save();ctx.globalAlpha=Math.min(1,(age-BLAST_TICKS+1)/6,waveT/18);
  const y=9;
  glassPanel(PX+14,y,PW-28,36,accent);
  hangarText(CAMPAIGN_BOSSES[k]+' DEFEATED',PX+26,y+18,14,'#fff3d8','left',800,PW-168);
  hangarText('+'+bossBonus(),PX+PW-26,y+18,18,accent,'right',800);
  ctx.fillStyle=accent;
  ctx.fillRect(X(PX+14),X(y+35),X((PW-28)*(age-BLAST_TICKS)/(VICTORY_TICKS-BLAST_TICKS)),X(1));
  ctx.restore();
}
function completeSector(){
  if(!sectorPending)return;
  resetGround();resetWorldEncounters(); // travel resets worldScroll to 0, so anchored scenery encounters must clear too
  sectorBanked=bankRunProgress();sectorDoubled=false;
  sectorPending=false;mode=level>=CAMPAIGN_WAVES?'finale':'sector';sectorSel=0;t=0;setPaused(false);shots=[];eshots=[];resetRockets();resetSideLasers();
}
let travelOrigin={x:0,y:0};
function nextSector(){
  if(mode!=='sector'||level>=CAMPAIGN_WAVES)return;
  travelOrigin={x:ship.x,y:ship.y};shopFromSector=false;mode='travel';t=0;setPaused(false);
  shots=[];eshots=[];booms=[];floats=[];rings=[];evt=0;flash=0;shake=0;slow=0;muzz=0;
}
function updateSectorTravel(){
  worldScroll+=t<60?5:2;
  if(t<60){const p=t/60;ship.x=travelOrigin.x+(LW/2-travelOrigin.x)*p;ship.y=travelOrigin.y-(travelOrigin.y+90)*p*p;}
  else if(t===60){worldStage=worldFrom=worldForWave(level+1);worldFade=0;worldNotice=0;worldScroll=0;ship.x=LW/2;ship.y=LH+80;}
  else if(t>=90){const p=Math.min(1,(t-90)/60);ship.y=LH+80-140*(1-(1-p)*(1-p));}
  if(t>=180){mode='play';t=0;waveT=0;tapped=false;ptr.down=false;for(const k in keys)keys[k]=false;}
}
function sectorTravelScreen(){
  playScene();
  const curtain=t<60?Math.max(0,(t-30)/30):Math.max(0,1-(t-60)/30);
  ctx.fillStyle='rgba(5,10,18,'+curtain+')';ctx.fillRect(X(PX),0,X(PW),H);
  if(t>=72){const world=WORLDS[worldForWave(level+1)],fade=Math.min(1,(t-72)/24,(180-t)/24);
    ctx.save();ctx.globalAlpha=fade;glassPanel(PX+20,83,PW-40,101,world.accent);
    txt('LEVEL '+(Math.floor(level/5)+1),LW/2,97,world.accent,12,'center');
    txt(world.name,LW/2,121,'#e2edf0',22,'center');
    txt(world.detail,LW/2,157,world.accent,10,'center');ctx.restore();}
}
function leaveShop(){shopInstalled=null;if(shopFromSector){mode='sector';sectorSel=1;t=60;tapped=false;}else{clearScene();mode='title';t=0;}}
function sectorOptions(){return mode==='victory'?['HARDER REPLAY','MAIN MENU',sectorDoubled?'CORES DOUBLED':sectorBanked?'DOUBLE CORES'+rewardSuffix():'NO CORES TO DOUBLE']:['UPGRADE / WORKSHOP','PROCEED',sectorDoubled?'CORES DOUBLED':sectorBanked?'DOUBLE CORES'+rewardSuffix():'NO CORES TO DOUBLE'];}
function requestDoubleCores(){if((mode!=='sector'&&mode!=='victory')||sectorDoubled||sectorBanked<=0)return;return claimReward('doubleCores',()=>{if(mode!=='sector'&&mode!=='victory')return;save.cores+=sectorBanked;sectorDoubled=true;persist();SFX.core();});}
function chooseSector(i){
  if(i===2){requestDoubleCores();return;}
  if(mode==='victory'){if(i===0){newRun(campaignLoop+1);mode='play';t=0;setPaused(false);}else{clearScene();mode='title';t=0;}tapped=false;ptr.down=false;return;}
  if(i===0){shopInstalled=null;shopFromSector=true;mode='shop';t=0;}else nextSector();
}
function sectorScreen(){
  const won=mode==='victory';
  if(won){
    ctx.save();ctx.scale(K,K);ctx.imageSmoothingEnabled=true;colonyDawn(280);ctx.restore();
  }else playScene();
  ctx.save();const reveal=Math.min(1,t/30);ctx.globalAlpha=reveal;
  ctx.fillStyle=won?'rgba(5,10,18,0.78)':'rgba(5,10,18,0.66)';
  ctx.fillRect(X(PX),0,X(PW),H);
  glassPanel(PX+14,16,PW-28,334,'#d6b36c');
  txt(won?'THE BROOD HAS FALLEN':'SECTOR SECURED',LW/2,34,'#d6b36c',11,'center');
  txt(won?'CAMPAIGN COMPLETE':'LEVEL '+Math.floor(level/5)+' COMPLETE',LW/2,57,'#f0d59c',26,'center');
  txt(won?'Five worlds cleared. The colony is safe.':'Take a breath. The next world can wait.',LW/2,97,'#a4b8c6',10,'center');
  txt('+'+Math.floor(sectorBanked*Math.min(1,t/60))+' cores banked'+(sectorDoubled?' + '+sectorBanked+' ad bonus':''),LW/2,125,C.cyan,14,'center');
  txt(save.cores+' cores available for upgrades',LW/2,146,'#a4b8c6',12,'center');
  ctx.globalAlpha=reveal*(t<60?0.35:1);
  for(const [i,label] of sectorOptions().entries()){
    const shown=rewardPending==='doubleCores'&&i===2?'CONTACTING PORTAL...':label;
    menuChoice(shown,LW/2-130,174+i*42,260,30,i===sectorSel,i===2?10:13);}
  ctx.globalAlpha=reveal;
  txt(rewardNotice||(won?'FINAL SCORE: '+score:'NEXT: '+WORLDS[worldForWave(level+1)].name),LW/2,307,rewardNotice?'#e6b27f':'#d6b36c',10,'center');
  if(t<60)txt(TOUCH?'Tap to finish tally':'ENTER to finish tally',LW/2,329,'#a4b8c6',9,'center');
  else txt(TOUCH?'Choose when you are ready':won?'UP/DOWN choose / ENTER select':'UP/DOWN choose / ENTER select / Q Workshop',LW/2,329,'#a4b8c6',9,'center');
  ctx.restore();
}

function drawTraderAnimation(painted){const blink=t%210<9,eyeY=painted?125:139,eyes=painted?[108,153]:[115,159],swing=Math.sin(t*0.08)*3;
  if(blink){ctx.fillStyle=painted?'#38251f':'#526047';ctx.strokeStyle='#171117';ctx.lineWidth=X(1);for(const x of eyes){ctx.beginPath();ctx.ellipse(X(x),X(eyeY),X(5),X(1.7),-0.12,0,Math.PI*2);ctx.fill();ctx.stroke();}}
  // A bright moving earring and an occasional claw tap make the salesman visibly alive even in the static painted scene.
  ctx.save();ctx.translate(X(painted?188:177),X(painted?139:153));ctx.rotate(swing*0.035);ctx.strokeStyle='#d5a94d';ctx.lineWidth=X(1);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(X(swing),X(12));ctx.stroke();ctx.fillStyle='#f2cf70';ctx.beginPath();ctx.arc(X(swing),X(14),X(2),0,Math.PI*2);ctx.fill();ctx.restore();
  const tap=t%150;if(tap<28){const f=tap/28,x=painted?219:198,y=painted?282:279;ctx.globalAlpha=Math.sin(Math.PI*f);ctx.strokeStyle='#f0c86b';ctx.lineWidth=X(1);for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(X(x),X(y),X(3+i*3+f*4),0.2,1.25);ctx.stroke();}ctx.globalAlpha=1;}}

// Keep product portraits independent of the equipped tier and flight mount spacing.
const SHOP_PRODUCTS={
  primary:[1,4,270,238],defence:[284,3,205,247],engine:[493,0,275,249],
  ordnance:[1,273,249,222],support:[250,258,263,246],sideWeapon:[503,258,265,241]
};
const SHOP_ICON_SCALE={primary:0.52,defence:0.72,engine:0.72,ordnance:0.34,support:0.72,sideWeapon:0.29,life:0.34};
function drawShopProduct(id,tier,x,y){
  const crop=SHOP_PRODUCTS[id];
  ctx.save();ctx.imageSmoothingEnabled=true;
  if(id==='life'&&IMG.player_hd){
    ctx.translate(X(x),X(y));ctx.rotate(Math.PI/5);
    drawHull(0,0,34*K,43*K);
  }else if(crop&&IMG.workshop_parts){
    const scale=K*Math.min(60/crop[2],42/crop[3]);
    const w=crop[2]*scale,h=crop[3]*scale;
    ctx.translate(X(x)-w/2,X(y)-h/2);
    // The orb fin and laser grip share a narrow strip of the sheet at different heights.
    if(id==='support'||id==='sideWeapon'){
      const inset=13*scale;
      ctx.beginPath();
      if(id==='support'){
        ctx.rect(0,0,w,h/2);ctx.rect(0,h/2,w-inset,h/2);
      }else{
        ctx.rect(inset,0,w-inset,h/2);ctx.rect(0,h/2,w,h/2);
      }
      ctx.clip();
    }
    ctx.drawImage(IMG.workshop_parts,...crop,0,0,w,h);
  }else drawEquipmentIcon(id,tier,x,y,SHOP_ICON_SCALE[id]);
  ctx.restore();
}
function shopScreen(){
  ctx.fillStyle='#050a12';ctx.fillRect(0,0,W,H);
  if(IMG.trader_shop){ctx.save();ctx.imageSmoothingEnabled=true;const breath=1.005+Math.sin(t/55)*0.004;ctx.translate(X(145),X(140));ctx.scale(breath,breath);ctx.drawImage(IMG.trader_shop,-X(145),-X(140),W,H);ctx.restore();drawTraderAnimation(true);}
  else{
    // A complete counter and merchant remain when the illustration is unavailable.
    ctx.fillStyle='#352b35';ctx.fillRect(X(48),X(178),X(178),X(115));ctx.fillStyle='#777952';
    ctx.beginPath();ctx.ellipse(X(136),X(148),X(49),X(58),0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#111b23';ctx.fillRect(X(104),X(135),X(22),X(8));ctx.fillRect(X(148),X(130),X(22),X(8));ctx.fillRect(X(116),X(170),X(47),X(5));
    ctx.fillStyle='#29333c';ctx.fillRect(X(20),X(265),X(250),X(34));drawTraderAnimation(false);
  }
  const small=(text,x,y,col,size=9,align='left')=>txt(text,x,y,col,size,align);
  const surface=(x,y,w,h,hot)=>{ctx.fillStyle='rgba(7,16,25,0.88)';ctx.fillRect(X(x),X(y),X(w),X(h));ctx.strokeStyle=hot?'#b4e7ee':'#41505a';ctx.lineWidth=hot?2:1;ctx.strokeRect(X(x),X(y),X(w),X(h));};
  small('SALVAGE EXCHANGE',24,22,'#e5d4b7',15);small('WEAPONS / SYSTEMS / PARTS',24,43,'#93a4ae',8);
  small('EQUIPMENT',SHOP_GRID.x,22,'#d3e4ed',15);
  small('AVAILABLE',470,24,'#a3b6c5',9,'right');
  txt(save.cores+' cores',614,22,'#b5f1f4',14,'right');
  const launchFit=savedLoadout();
  SHOP.forEach((it,i)=>{const b=shopTileBounds(i),isLife=it.id==='life',lvl=isLife?lives:equipmentOwned(it),maxed=!isLife&&lvl>=it.maxOwned&&!it.locked,cost=equipmentCost(it,lvl),hot=shopSel===i,can=cost!==null&&save.cores>=cost;
    surface(b.x,b.y,b.w,b.h,hot);
    if(hot){
      ctx.fillStyle='#164155';ctx.fillRect(X(b.x+1),X(b.y+1),X(b.w-2),X(b.h-2));
      ctx.fillStyle='#80edff';ctx.fillRect(X(b.x),X(b.y),X(3),X(b.h));
      small('>',b.x+6,b.y+5,'#e8ffff',8);
    }
    const previewTier=isLife?Math.max(1,lvl):it.locked?1:Math.max(1,Math.min(it.maxOwned,lvl+1)),fitted=isLife?shopFromSector&&lives>1:it.id==='primary'||it.id==='engine'||launchFit[it.loadoutKey]>0;
    ctx.save();ctx.globalAlpha=fitted||hot?1:0.75;drawShopProduct(it.id,previewTier,b.x+b.w/2,b.y+23);ctx.restore();
    const state=isLife?(shopFromSector?(lives>1?(lives-1)+' SPARE':'FINAL SHIP'):'AT BREAK'):it.locked?'LOCKED':maxed?'MAX FIT':fitted?'FITTED':'NOT FITTED',price=isLife?'+ '+LIFE_SELL_VALUE+' CORES':cost===null?(maxed?'MAX':'---'):cost+' CORES';
    small(it.label,b.x+b.w/2,b.y+46,hot?'#ffffff':'#e0e8ec',7,'center');
    small(state,b.x+b.w/2,b.y+56,it.locked?'#a5b7bf':fitted?'#91e4ef':'#a2b4c0',6,'center');
    small(price,b.x+b.w/2,b.y+66,isLife?(fitted?'#a8e4cf':'#8fa2ac'):cost!==null?(can?'#a8e4cf':'#d4ad91'):'#8fa2ac',6,'center');
  });
  if(shopSel<SHOP.length)shopItem=shopSel;
  const it=SHOP[shopItem],isLife=it.id==='life',lvl=isLife?lives:equipmentOwned(it),maxed=!isLife&&lvl>=it.maxOwned&&!it.locked,cost=equipmentCost(it,lvl),can=cost!==null&&save.cores>=cost,notice=shopInstalled&&shopInstalled.id===it.id?shopInstalled:null,bought=!!(notice&&notice.action!=='sold'),sold=!!(notice&&notice.action==='sold'),candidate=notice||isLife?lvl:it.locked?0:Math.min(it.maxOwned,lvl+1),sellValue=isLife?LIFE_SELL_VALUE:equipmentSellValue(it,lvl),canSell=isLife?shopFromSector&&lives>1:sellValue!==null;
  surface(292,207,322,84,false);small(shopFromSector?'NEXT LAUNCH':'YOUR SHIP',302,213,'#8faebc',7);drawWorkshopShip(it.id,candidate,352,252,0.8);
  ctx.fillStyle='#354956';ctx.fillRect(X(407),X(215),X(1),X(68));
  small(it.name,418,213,'#e4e9e9',10);small(isLife?lives+' SHIP'+(lives===1?'':'S'):it.locked?'RESERVED':'OWNED '+lvl+' / '+it.maxOwned,602,214,'#a6b7c0',7,'right');
  // At this font size 30 characters fit between the divider and right margin.
  function detail(text,y,colour){
    const split=text.length>30?text.lastIndexOf(' ',30):-1;
    small(split<0?text:text.slice(0,split),418,y,colour,7);
    if(split>=0)small(text.slice(split+1),418,y+10,colour,7);
  }
  detail(it.effect(candidate),226,'#d6e1e6');detail(it.note,247,'#b2c8cc');
  const installCopy=sold?'SOLD / +'+notice.value+' CORES':bought?'INSTALLED / FULL SHIP UPDATED':isLife?(shopFromSector?'Keep at least one ship.':'Return after clearing a sector.'):it.locked?'Preview leaves the loadout unchanged.':maxed?'Installed / preview and combat match.':can?(shopFromSector&&(it.id==='primary'||it.id==='defence')?'Applies on your next launch.':'Ready to install.'):'Collect '+(cost-save.cores)+' more cores.';
  detail(installCopy,268,sold||bought?'#a8e4cf':can||canSell?'#9cb7b8':'#d4ad91');
  const buyLabel=isLife?'NO BUY':sold?'SOLD':bought?'INSTALLED':it.locked?'NOT FOR SALE':maxed?'FULLY EQUIPPED':can?'BUY '+cost:'NEED CORES',sellLabel=notice?(sold?'SOLD +'+notice.value:'INSTALLED'):canSell?'SELL +'+sellValue:isLife?(shopFromSector?'KEEP 1 SHIP':'CHECKPOINT'):'NOTHING TO SELL';
  surface(292,298,101,32,shopSel<SHOP.length&&!isLife&&!it.locked);small(buyLabel,342.5,310,bought?'#a8e4cf':maxed||!can?'#8fa2ac':'#d9f1ee',7,'center');
  surface(399,298,103,32,shopSel<SHOP.length&&canSell);small(sellLabel,450.5,310,sold?'#a8e4cf':canSell?'#f0c98a':'#8fa2ac',7,'center');
  surface(510,298,104,32,shopSel===SHOP.length);small(shopFromSector?'MENU':'BACK',562,310,'#d9e1e4',9,'center');
  small('"Quality parts. Mostly legal."',146,318,'#ddc8ac',9,'center');
  if(!TOUCH)small('ARROWS choose / ENTER buy / X sell',453,344,'#8b9fae',8,'center');
}

function buy(){const it=SHOP[shopSel];if(!it||it.virtual||it.locked||(shopInstalled&&shopInstalled.id===it.id))return;const lvl=equipmentOwned(it),cost=equipmentCost(it,lvl);if(cost===null)return;if(save.cores<cost){flash=4;SFX.hit();return;}save.cores-=cost;save[it.saveKey]=lvl+1;shopInstalled={id:it.id,tier:lvl+1,action:'bought'};if(it.id==='support'){orbActive=true;resetOrb();}if(it.id==='ordnance')resetRockets();if(it.id==='sideWeapon')resetSideLasers();persist();SFX.power();}
function sell(){const it=SHOP[shopSel];if(!it||(shopInstalled&&shopInstalled.id===it.id))return;if(it.id==='life'){if(!shopFromSector||lives<=1){flash=4;SFX.hit();return;}lives--;save.cores+=LIFE_SELL_VALUE;shopInstalled={id:it.id,tier:lives,action:'sold',value:LIFE_SELL_VALUE};persist();SFX.core();return;}const lvl=equipmentOwned(it),value=equipmentSellValue(it,lvl);if(value===null){flash=4;SFX.hit();return;}save[it.saveKey]=lvl-1;save.cores+=value;shopInstalled={id:it.id,tier:lvl-1,action:'sold',value};if(it.id==='support'){orbActive=false;shots=shots.filter(s=>!s.orb);resetOrb();}if(it.id==='ordnance')resetRockets();if(it.id==='sideWeapon')resetSideLasers();persist();SFX.core();}
