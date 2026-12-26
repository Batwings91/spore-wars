'use strict';
// HUD panels, play scene, boot, title, pause, game over, sector complete and Workshop screens.
function drawLancePanel(){
  const {x,y,w,h}=LANCE_BUTTON,centre=x+w/2;
  const active=sideLaserPhase===2,enabled=mode==='play'&&!paused&&!sectorPending;
  const pct=lancePercent(),ready=enabled&&!active&&pct>=40;
  const ink=active?'#fff5ca':ready?'#7cfff4':'#91afc6';
  const fill=active?sideLaserT/(lanceBurst||EQUIPMENT.sideWeapon.tiers[1].duration):pct/100;
  ctx.fillStyle=ready?'#103740':'#102334';ctx.fillRect(X(x),X(y),X(w),X(h));
  glassPanel(x,y,w,h,ink);
  hangarText('ION LANCES',centre,y+8,10.5,ink,'center',800,w-6);
  const status=active?'FIRING':pct+'%   '+(Math.ceil(lanceRemaining()/6)/10).toFixed(1)+'s';
  hangarText(status,centre,y+21,12,'#f2fcff','center',700,w-8);
  ctx.fillStyle='#294c60';ctx.fillRect(X(x+6),X(y+29),X(w-12),X(5));
  ctx.fillStyle=ink;ctx.fillRect(X(x+6),X(y+29),X((w-12)*fill),X(5));
  if(!active){
    ctx.fillStyle='#ffc775';ctx.fillRect(X(x+6+(w-12)*.4),X(y+28),X(1),X(7));
  }
  const action=!enabled?'STANDBY':active?(lanceBurst===EQUIPMENT.sideWeapon.tiers[1].duration?'FULL POWER':'EARLY BURST'):
    ready?(TOUCH?'TAP TO FIRE':'SPACE  FIRE'):(TOUCH?'TAP AT 40%':'SPACE  40%+');
  hangarText(action,centre,y+44,11,ready?'#ffdf89':ink,'center',800,w-6);
}
function drawPanels(){
  ctx.save();
  ctx.fillStyle='#09121d';ctx.fillRect(0,0,X(PX),H);ctx.fillRect(X(PX+PW),0,X(LW-PX-PW),H);
  ctx.fillStyle='#263f4e';ctx.fillRect(X(PX-1),0,X(1),H);ctx.fillRect(X(PX+PW),0,X(1),H);
  const label=(s,x,y,align)=>hangarText(s,x,y+4,10,'#b0c6d8',align);
  const panel=(x,y,w,h)=>{
    const fill=ctx.createLinearGradient(0,X(y),0,X(y+h));
    fill.addColorStop(0,'#172d41');fill.addColorStop(1,'#0b1928');
    ctx.fillStyle=fill;ctx.fillRect(X(x),X(y),X(w),X(h));
    ctx.fillStyle='#385367';ctx.fillRect(X(x),X(y),X(w),1);
  };
  const key=(s,x,y)=>{ctx.strokeStyle='#49616f';ctx.lineWidth=1;ctx.strokeRect(X(x),X(y),X(10),X(11));label(s,x+5,y+1,'center');};
  const box=(x,y,w,h,title,val,col)=>{
    panel(x,y,w,h);
    hangarText(title,x+7,y+10,10.5,'#abc4d7','left',700);
    if(val!==undefined)hangarText(val,x+7,y+28,16,col,'left',800,w-14);
  };
  const shownScore=sectorPending&&victoryAge()<BLAST_TICKS?score-bossBonus():score;
  box(12,12,PX-24,44,'SCORE',String(shownScore).padStart(6,'0'),'#ffd16d');
  box(12,64,PX-24,44,'BEST',String(Math.max(shownScore,save.best)).padStart(6,'0'),C.text);
  box(12,116,PX-24,44,'LIVES');for(let i=0;i<lives;i++)drawHull(X(26+i*(lives>3?14:22)),X(144),20,25);
  panel(12,168,PX-24,44);
  hangarText('LEVEL',19,180,10.5,'#abc4d7');
  hangarText(Math.max(1,Math.ceil(level/5))+'/5',81,180,12,'#e9f5ff','right',800);
  hangarText(boss||bossWarn?'BOSS':'WAVE '+Math.max(1,level),19,199,12,boss||bossWarn?'#ff9f7e':'#cde4fa','left',800,64);
  const mult=chainMultiplier(),nextAt=mult*3,chainHelp=mult>=4?'MAX CHAIN':Math.max(1,nextAt-chain)+' TO x'+(mult+1);
  panel(12,220,PX-24,56);hangarText('STREAK',20,230,10.5,'#abc4d7');
  hangarText('×'+mult,80,231,13,chainT>0?'#ffd16d':'#adc5d4','right',800);
  hangarText(chainHelp,50,251,11,chainT>0?'#ffda84':'#acc4d4','center',700,66);
  ctx.fillStyle=C.s1;ctx.fillRect(X(20),X(264),X(PX-40),X(4));ctx.fillStyle=C.yellow;ctx.fillRect(X(20),X(264),X((PX-40)*chainT/CHAIN_TIME),X(4));
  box(12,284,PX-24,64,'HULL');
  const health=Math.max(0,Math.min(1,ship.hullDisplay/MAX_HULL));
  ctx.fillStyle='#243542';ctx.fillRect(X(20),X(307),X(PX-40),X(12));
  ctx.fillStyle='hsl('+Math.round(Math.max(0,(health-1/3)*180))+',65%,60%)';ctx.fillRect(X(20),X(307),X((PX-40)*health),X(12));
  ctx.fillStyle='rgba(255,255,255,0.18)';ctx.fillRect(X(20),X(307),X((PX-40)*health),X(2));
  // Three cells match the actual hull hits, while the fill still eases after damage.
  ctx.fillStyle='#09121d';
  for(const x of [40,60])ctx.fillRect(X(x-1),X(307),X(2),X(12));
  const percent=Math.round(ship.hull/MAX_HULL*100);
  hangarText(!ship.hull?'DESTROYED':ship.hull===1?'CRITICAL':percent+'%',50,334,12,ship.hull<=1?'#ff9c86':'#c6e6ed','center',800,68);
  const rx=PX+PW+12,rw=LW-PX-PW-24;
  if(sideLaserOwned()){
    panel(rx,8,rw,50);
    for(const [i,name,value] of [[0,'GUN',GUN[wpn].n],[1,'SHIELD',shield+'/2']]){
      hangarText(name,rx+5,20+i*24,10.5,'#b8d3e5');
      hangarText(value,rx+rw-5,20+i*24,11,i&&!shield?'#ffab89':C.cyan,'right',700,i?22:39);
    }
    glassPanel(rx,63,rw,39,coreNotice?'#ffd978':'#52d9db');
    hangarText('RUN CORES',rx+rw/2,72,10.5,'#ccebf1','center',700);
    drawCoin(rx+14,90,17);
    hangarText(String(cores),rx+rw/2+9,90,19,coreNotice?'#ffd978':'#71ffef','center',800,rw-25);
    drawLancePanel();
  }else{
  box(rx,12,rw,44,'GUN',GUN[wpn].n,C.cyan);for(let i=0;i<GUN.length;i++){ctx.fillStyle=i<=wpn?C.cyan:C.s1;ctx.fillRect(X(rx+rw-40+i*6),X(18),X(4),X(8));}
  box(rx,64,rw,44,'SHIELD');for(let i=0;i<2;i++){ctx.globalAlpha=i<shield?1:0.25;ctx.drawImage(SHF[Math.floor(t/4)%8],X(rx+8+i*30),X(80),X(18),X(18));ctx.globalAlpha=1;}
  txt(shield+' '+(shield===1?'hit left':'hits left'),rx+rw/2,99,shield?'#91cbd3':'#e5a08e',7,'center');
  const bright=coreNotice>0;
  glassPanel(rx,116,rw,44,bright?'#ffd978':'#52d9db');
  hangarText('RUN CORES',rx+rw/2,126,10.5,'#ccebf1','center',700);
  drawCoin(rx+14,145,17);
  hangarText(String(cores),rx+rw/2+9,145,22,bright?'#ffd978':'#71ffef','center',800,rw-25);
  }
  box(rx,168,rw,80,'BOMBS');
  const touchBomb=TOUCH&&mode==='play'&&!paused;
  if(touchBomb){
    const ready=bombs>0&&!bombFx;
    ctx.strokeStyle=ready?'#e5b964':'#3b5362';ctx.lineWidth=X(1);
    ctx.strokeRect(X(rx)+1,X(168)+1,X(rw)-2,X(80)-2);
    txt(bombs+'/6',rx+rw-6,174,ready?'#ffda8c':'#91a7b5',10,'right');
  }
  if(!TOUCH){
    key('B',rx+rw-15,171);
    hangarText('B / X   BOMB',rx+rw/2,256,10,'#ffda8c','center',700);
  }
  for(let i=0;i<6;i++){
    const bx=rx+16+(i%3)*22,by=197+Math.floor(i/3)*26;
    ctx.save();ctx.globalAlpha=i<bombs?1:0.2;
    ctx.fillStyle='#8a642e';ctx.fillRect(X(bx-6),X(by+3),X(12),X(6));
    if(IMG.flight_kit){
      flightPart(10,X(bx),X(by),X(15),X(24));ctx.restore();continue;
    }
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
    hangarText('PAUSE',x+46,y+h/2,13,'#dbfaff','center',800);
  }else if(IMG.logo_icon)ctx.drawImage(IMG.logo_icon,X(rx+rw/2)-24,X(328),48,48);else label('640K GAMES',rx+rw/2,337,'center');
  for(let i=0;i<2;i++){const off=i?SFX.isMusicMuted():SFX.isMuted(),y=268+i*28;panel(rx,y,rw,24);txt((i?'MUSIC ':'SOUND ')+(off?'OFF':'ON'),rx+rw/2-(TOUCH?0:5),y+8,off?'#91a7b5':C.cyan,8,'center');if(!TOUCH)key(i?'N':'M',rx+rw-15,y+7);}if(touchBomb)hangarText(bombFx?'ACTIVE':!bombs?'EMPTY':'TAP BOMB',rx+rw/2,256,11,bombs?'#ffda8c':'#91a7b5','center',800);ctx.restore();}
// Read the same locks and timers as the in-world guides. No second attack clock.
function bossInstruction(b){
  if(bossDying||b.y<b.ty)return '';
  switch(b.kind){
    case 0:return b.volT<=30?'BOW VOLLEY / MOVE CLEAR':b.phase===2&&b.turrets[2].hp>0?'BREAK CENTRE GUN / STOP FEINTS':'';
    case 1:return b.fireT<=45&&b.aimX!==undefined?(b.wide&&!campaignLoop?'WIDE VOLLEY / MOVE CLEAR':'AIM LOCKED / MOVE CLEAR'):'';
    case 2:return b.fireT<=45?'SEED VOLLEY / KEEP MOVING':b.turrets?.some(p=>p.hp>0)?'BREAK THE SEED PODS':'PODS DESTROYED';
    case 3:return b.fireT<=45?['LEFT LANE SAFE','CENTRE LANE SAFE','RIGHT LANE SAFE'][(b.salvo||0)%3]:'';
    case 4:
      if(b.volT<=45&&b.gap!==undefined)return 'MOVE TO THE GAP';
      return b.turrets.some(bay=>bay.hp>0)?'DESTROY SPORE SACS':'SPORE SACS RUPTURED';
    default:return '';
  }
}
function drawBossStatus(b){
  const guard=standLeft(b);
  const fraction=Math.max(0,Math.min(1,b.hp/b.hpMax)),health=guard?PHASE_INK[b.kind]:b.phase===2?'#ff8784':'#ffc079';
  const instruction=bossInstruction(b),notice=evt>0&&!sectorPending;
  const action=instruction||(notice?evtText:bossDying?'TARGET DOWN':'PHASE '+b.phase);
  const accent=instruction?'#ffda87':notice?evtCol:'#a0bac9';
  const detail=instruction&&notice?evtText:'';
  const cx=PX+302;
  ctx.save();
  ctx.fillStyle='#07121ef5';ctx.fillRect(X(PX),0,X(PW),X(26));
  ctx.fillStyle='#324753';ctx.fillRect(X(PX),X(25),X(PW),X(1));
  ctx.fillRect(X(PX+164),X(4),X(1),X(17));
  if(guard)hangarText('SHIELDED  '+(Math.ceil(guard/6)/10).toFixed(1)+'s',PX+9,8,11,health,'left',800,107);
  else hangarText(b.name,PX+9,8,11.5,'#e5edf4','left',800,107);
  hangarText(Math.ceil(fraction*100)+'%',PX+155,8,11,health,'right',800,34);
  ctx.fillStyle='#2c3b49';ctx.fillRect(X(PX+9),X(15),X(146),X(5));
  ctx.fillStyle=health;ctx.fillRect(X(PX+9),X(15),X(146*fraction),X(5));
  if(guard){
    ctx.fillStyle='#fff5cf';ctx.fillRect(X(PX+9),X(21),X(146*guard/standDuration(b)),X(2));
  }
  if(instruction){
    ctx.fillStyle='#39291b';ctx.fillRect(X(PX+165),0,X(275),X(25));
    ctx.fillStyle=accent;ctx.fillRect(X(PX+165),0,X(2),X(25));
  }
  txt(action,cx,detail?2:7,accent,detail?13:15,'center',255);
  if(detail){ctx.globalAlpha=Math.min(1,evt/12);txt(detail,cx,15,evtCol,10,'center',255);}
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
  else if(evt>0&&mode==='play'&&!sectorPending&&!paused&&!bossWarn){ctx.save();ctx.globalAlpha=Math.min(1,evt/12);ctx.fillStyle='#07121ef5';ctx.fillRect(X(PX),0,X(PW),X(24));txt(evtText,LW/2,6,evtCol,15,'center',PW-16);ctx.restore();}
  if(mode==='play'&&sectorPending&&!paused)drawVictorySweep();
  if(mode==='play'&&!paused&&!bossWarn&&!bossDying&&!sectorPending){
    const danger=bombHint>0&&bombs>0&&!bombFx;
    if(danger||(!boss&&!evt&&!worldNotice&&coreNotice>0)){
      const y=boss||worldNotice?62:evt?42:18;
      const text=danger?(TOUCH?'TAP BOMB  ·  CLEAR FIRE':'PRESS B  ·  CLEAR FIRE'):cores+' RUN CORES';
      ctx.save();
      ctx.fillStyle='#06121def';ctx.fillRect(X(240),X(y-11),X(160),X(22));
      hangarText(text,320,y,12,danger?'#ffe091':'#71ffef','center',700,152);
      ctx.restore();
    }
  }
  if(hint>0&&mode==='play'&&!paused&&!boss&&!bossWarn){glassPanel(PX+32,LH-30,PW-64,23,'#55c5d8');txt(TOUCH?'DRAG TO MOVE / AUTO-FIRE':'ARROWS / WASD TO MOVE / AUTO-FIRE',LW/2,LH-24,'#d2e8ef',11,'center');}}
const BOOT_LINES=[[0,'Starting DOS...'],[30,''],[40,'HIMEM is testing extended memory...done.'],[80,'640K Sound System v1.0 installed. AdLib compatible.'],
  [110,''],[120,'C:\\>cd games\\spore'],[150,'C:\\GAMES\\SPORE>spore.exe'],[180,''],[185,'<logo>'],[195,'SPORE WARS  (c) 1991 '+BRAND],
  [200,'VGA detected. 256 colours. 590K conventional memory free.'],[230,'']];
function bootBeep(){for(const [n,s] of BOOT_LINES)if(t===n+1&&s)SFX.boot();}
function bootScreen(){
  ctx.save();
  ctx.fillStyle='#020509';ctx.fillRect(0,0,W,H);
  ctx.font=X(15)+'px Consolas, "Liberation Mono", monospace';
  ctx.textBaseline='middle';ctx.textAlign='left';ctx.imageSmoothingEnabled=true;
  const left=X(28),line=(s,y,col)=>{
    ctx.fillStyle=col;ctx.fillText(s,left,X(y),X(586));
  };
  let cursor=left,row=28;
  for(const [i,[start,value]] of BOOT_LINES.entries()){
    if(t<=start)break;
    row=28+i*21;
    if(value==='<logo>'&&IMG.logo_prompt){
      ctx.drawImage(IMG.logo_prompt,left-X(8),X(row-15),X(194),X(30));
      cursor=left+X(190);continue;
    }
    const text=value==='<logo>'?'C:\\>'+BRAND:value;
    const duration=Math.min(25,(BOOT_LINES[i+1]?.[0]??start+20)-start);
    const shown=reduceEffects?text:text.slice(0,Math.ceil(text.length*(t-start)/duration));
    line(shown,row,i===5||i===6?'#a4e4ef':'#c1cdd4');
    cursor=left+ctx.measureText(shown).width;
  }
  if(t>60){
    const ready=assetsReady||assetsFailed;
    const prompt=ready?(TOUCH?'Tap to continue':'Press Enter to continue'):'Loading graphics... '+openingPercent+'%';
    line(prompt,311,ready?'#ffda8e':'#b8cbd1');
    if(t>230){row=311;cursor=left+ctx.measureText(prompt).width+X(8);}
  }
  if(reduceEffects||Math.floor(blink/24)%2===0){
    ctx.fillStyle='#f4f7fb';ctx.fillRect(cursor+X(2),X(row-7),X(8),X(15));
  }
  ctx.restore();
}
let titleSel=0,paused=false,focusPaused=false,adPlaying=false,exitConfirm=false,exitChoice=0,exitWait=0,pauseSel=0,sectorSel=0,deadSel=0,shopItem=0,shopInstalled=null;
let rewardPending=null,rewardNotice='',rewardNoticeT=0;
function setPaused(on,fromFocus=false){
  if(on){SFX.stopLance();SFX.stopContacts();}
  else if(paused&&mode==='play'&&sideLaserOwned()&&sideLaserPhase){
    const firing=sideLaserPhase===2;
    SFX.lanceSound(firing,firing?lanceBurst:EQUIPMENT.sideWeapon.tiers[1].windup,sideLaserT);
  }
  pauseSel=0;paused=on;focusPaused=on&&fromFocus;exitConfirm=false;exitChoice=0;tapped=false;ptr.down=false;for(const k in keys)keys[k]=false;}
function pauseTap(p){
  if(exitConfirm&&exitWait>0)return;
  const y=exitConfirm?190:174;
  if(p.x<LW/2-130||p.x>LW/2+130)return;
  if(!exitConfirm&&p.y>=256&&p.y<=292){toggleEffects();return;}
  if(p.y>=y&&p.y<=y+30)setPaused(false);
  else if(p.y>=y+44&&p.y<=y+74){if(exitConfirm)quitRun();else{exitConfirm=true;exitChoice=0;exitWait=15;}}
}
let titleScores=false;
function titleButtons(){
  if(save.replay!==1)return TITLE_BUTTONS;
  return [{...TITLE_BUTTONS[0],w:139},...TITLE_BUTTONS.slice(1),{x:185,y:178,w:155,h:38}];
}
const TITLE_BUTTONS=[{x:40,y:178,w:300,h:38},{x:40,y:224,w:300,h:32},{x:40,y:262,w:300,h:24},{x:40,y:290,w:300,h:24},{x:350,y:285,w:88,h:29},{x:444,y:285,w:74,h:29},{x:524,y:285,w:94,h:29}]; // audio rows end at x=340 so they clear the hangar art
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
// Shared type for hangar and flight controls. DOS keeps its own terminal face.
function hangarText(label,x,y,size,colour,align='left',weight=600,maxWidth=LW){
  if(TOUCH)size=Math.max(size,10.5);
  ctx.save();
  ctx.font=weight+' '+(size*K)+'px "Segoe UI", Arial, sans-serif';
  ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=colour;
  ctx.fillText(label,X(x),X(y),X(maxWidth));
  ctx.restore();
}
function drawHighScoreTable(x,y,w,h,rowStep=12){
  ctx.fillStyle='rgba(3,10,20,.95)';ctx.fillRect(X(x),X(y),X(w),X(h));
  glassPanel(x,y,w,h,'#618796');
  hangarText('LOCAL TOP 10',x+w/2,y+20,14,'#a6edfa','center',800);
  for(let i=0;i<10;i++){
    const row=highScores[i],cy=y+45+i*rowStep;
    hangarText(String(i+1).padStart(2,'0'),x+14,cy,11,'#8caabd');
    hangarText(row?row.initials:'—',x+49,cy,13,'#edf8ff');
    hangarText(row?String(row.score).padStart(7,'0'):'—',x+w-16,cy,13,row?'#ffcc72':'#7793a2','right');
  }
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
  const status=saveStatus()||(SFX.needsGesture()?(TOUCH?'Tap for music':'Click or press a key for music'):'');
  hangarText(status||'B E Y O N D   T H E   L A S T   M A C H I N E',190,160,10,status?'#ffd685':'#abcee0','center',600,292);
  if(titleScores)drawHighScoreTable(402,31,210,247,21);
  const labels=['LAUNCH','WORKSHOP',SFX.isMuted()?'Sound off':'Sound on',SFX.isMusicMuted()?'Music off':'Music on',reduceEffects?'FX: REDUCED':'FX: FULL','CREDITS',titleScores?'CLOSE SCORES':'HIGH SCORES','HARDER REPLAY'];
  titleButtons().forEach(({x,y,w,h},i)=>{
    const hot=titleSel===i,cy=y+h/2,audio=i===2||i===3;
    const fill=ctx.createLinearGradient(X(x),0,X(x+w),0);
    fill.addColorStop(0,hot?'#126179':'#112639');
    fill.addColorStop(1,hot?'#092337':'#060f1bf2');
    ctx.fillStyle=fill;ctx.fillRect(X(x),X(y),X(w),X(h));
    ctx.strokeStyle=hot?'#87ebff':'#345165';ctx.lineWidth=Math.max(1,K*.55);
    ctx.strokeRect(X(x)+.5,X(y)+.5,X(w)-1,X(h)-1);
    if(hot){ctx.fillStyle='#ffbe52';ctx.fillRect(X(x),X(y),X(4),X(h));}
    const ink=hot?'#ffffff':'#c6deec';
    hangarText(labels[i],i>=4?x+w/2:x+18,cy,i===0?(save.replay?15:20):i===1?15:12,ink,i>=4?'center':'left',audio?600:800,w-10);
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
  hangarText(audio?(TOUCH?'Tap the level to adjust volume   ·   TEST to listen':'← / →  Volume     ·     Enter  Toggle     ·     V  Test'):(TOUCH?'Drag to move     ·     Tap BOMB to clear enemy fire':'Arrows / WASD  Move     ·     B / X  Bomb     ·     P  Pause'),320,330,11,'#c8e3f1','center');
  if(IMG.logo_prompt)ctx.drawImage(IMG.logo_prompt,X(12),X(336),X(131),X(20));
  else hangarText('640K GAMES',76,347,12,'#ffd17a','center',800);
  hangarText('640K Games  /  Licensed art + AI artwork and audio  /  Gameplay music by MintoDog',386,347,10,'#b7cad7','center',500,474);
  ctx.restore();
}

// These rectangles match the existing keyboard and touch option bounds.
function menuChoice(label,x,y,w,h,selected,size=12){
  ctx.save();ctx.fillStyle=selected?'rgba(31,109,128,0.45)':'rgba(8,19,29,0.3)';ctx.fillRect(X(x),X(y),X(w),X(h));
  if(selected){ctx.strokeStyle='#85deeb';ctx.lineWidth=1;ctx.strokeRect(X(x)+0.5,X(y)+0.5,X(w)-1,X(h)-1);ctx.fillStyle='#85deeb';ctx.fillRect(X(x),X(y+6),X(2),X(h-12));}
  hangarText(label,x+w/2,y+h/2,Math.max(size,12),selected?'#f5ffff':'#c8dae5','center',selected?800:600,w-14);ctx.restore();
}
function rewardSuffix(){return ads.ready()?' / WATCH AD':' / FREE';}
function deadOptions(){return ['RETRY',...(!usedContinue?['CONTINUE [C]'+rewardSuffix()]:[]),'WORKSHOP',...(unnamedBest()?['ADD INITIALS']:[]),'MAIN MENU'];}
async function claimReward(kind,grant){if(rewardPending)return;rewardPending=kind;rewardNotice='';const granted=await ads.showRewarded(kind);rewardPending=null;if(granted)grant();else{rewardNotice='AD UNAVAILABLE - TRY AGAIN';rewardNoticeT=180;}}
function requestContinue(){if(mode==='dead'&&!usedContinue)return claimReward('continue',()=>{if(mode==='dead')continueRun();});}
function chooseDead(i){const action=deadOptions()[i];if(action==='RETRY'){newRun();mode='play';t=0;}else if(action.startsWith('CONTINUE'))requestContinue();else if(action==='WORKSHOP')openDefeatShop();else if(action==='ADD INITIALS'){considerHighScore(score);deadSel=0;}else if(action==='MAIN MENU'){clearScene();mode='title';t=0;}}
// At 60 ticks/s, discard half a second of carry-over input on defeat.
function deadOptionY(i){return (deadOptions().length>4?147:170)+i*25;}
function deathInputLocked(){return mode==='dead'&&t<30;}
function nextUpgrade(){
  let goal=null;
  for(const item of SHOP){
    const cost=equipmentCost(item);
    if(cost!==null&&(!goal||cost<goal.cost))goal={item,cost,tier:equipmentOwned(item)+1};
  }
  return goal;
}
function openDefeatShop(){
  const goal=nextUpgrade();
  shopSel=shopItem=goal?SHOP.indexOf(goal.item):0;
  shopInstalled=null;shopFromSector=false;mode='shop';
}
function deadScreen(){
  playScene();
  ctx.fillStyle='rgba(3,9,16,.82)';ctx.fillRect(X(PX),0,X(PW),H);
  glassPanel(PX+8,24,PW-16,318,'#b86a72');
  hangarText('FLEET LOST',230,53,25,'#ff978a','center',800);
  hangarText('WAVE '+level+'    /    '+score+' PTS',230,80,13,'#f0f7ff','center',700);
  if(score>=save.best&&score>0)hangarText('NEW BEST',432,50,12,'#ffd377','center',800);
  hangarText('RUN  +'+cores+' CORES',230,112,12,'#91e5ef','center',700);
  hangarText(save.cores+' available',230,136,18,'#ffd377','center',800);
  const locked=deathInputLocked();
  deadOptions().forEach((label,i)=>{
    const selected=deadSel===i,y=deadOptionY(i);
    ctx.fillStyle=selected?'#15495a':'#102230';ctx.fillRect(X(130),X(y),X(200),X(23));
    if(selected){ctx.fillStyle='#85deeb';ctx.fillRect(X(130),X(y),X(3),X(23));}
    hangarText(rewardPending==='continue'&&label.startsWith('CONTINUE')?'CONTACTING PORTAL...':label,
      230,y+12,11,locked?'#96acb9':selected?'#fff':'#c4d5df','center',700,188);
  });
  drawHighScoreTable(350,65,164,202,16);
  const goal=nextUpgrade();
  if(goal){
    const {item,cost,tier}=goal,missing=cost-save.cores;
    drawShopProduct(item.id,tier,158,294);
    hangarText('NEXT  /  '+item.name.toUpperCase()+(item.maxOwned>1?'  '+tier:''),196,285,12,'#eaf6ff','left',700,310);
    hangarText(cost+' cores   •   '+(missing>0?missing+' more needed':'Ready in Workshop'),196,302,12,missing>0?'#ffd377':'#86efd5','left',700,310);
    ctx.fillStyle='#284759';ctx.fillRect(X(196),X(312),X(316),X(2));
    ctx.fillStyle='#86efd5';ctx.fillRect(X(196),X(312),X(316*Math.min(1,save.cores/cost)),X(2));
  }else hangarText('ALL PERMANENT UPGRADES FITTED',LW/2,295,13,'#86efd5','center',700);
  hangarText(rewardNotice||(locked?'Stand by…':TOUCH?'Tap an option':'↑ ↓  Choose     Enter  Select     Q  Workshop'),LW/2,328,10,rewardNotice?'#ffbf85':'#b1c7d6','center');
}

function pauseScreen(){
  ctx.fillStyle='#020815ad';ctx.fillRect(X(PX),0,X(PW),H);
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
const SHOP_GRID={x:262,y:50,w:87,h:73,gap:6,cols:SHOP_COLUMNS};
function shopTileBounds(i){
  const {x,y,w,h,gap,cols}=SHOP_GRID;
  return {x:x+i%cols*(w+gap),y:y+Math.floor(i/cols)*(h+gap),w,h};
}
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
  if(level>=CAMPAIGN_WAVES&&!ASSISTED)save.replay=1;
  sectorBanked=bankRunProgress();sectorDoubled=false;
  sectorPending=false;mode=level>=CAMPAIGN_WAVES?'finale':'sector';sectorSel=0;t=0;setPaused(false);shots=[];eshots=[];resetRockets();resetSideLasers();
}
let travelOrigin={x:0,y:0};
function nextSector(){
  if(mode!=='sector'||level>=CAMPAIGN_WAVES)return;
  // Fit checkpoint purchases once on departure, preserving stronger run pickups.
  wpn=Math.max(wpn,save.weapon);
  shield=Math.min(2,shield+save.shield);
  travelOrigin={x:ship.x,y:ship.y};shopFromSector=false;mode='travel';t=0;setPaused(false);
  shots=[];eshots=[];booms=[];floats=[];rings=[];evt=0;flash=0;shake=0;slow=0;muzz=0;
}
function updateSectorTravel(){
  worldScroll+=t<60?5:2;advanceMachinery(t<60?5:2);
  if(t<60){const p=t/60;ship.x=travelOrigin.x+(LW/2-travelOrigin.x)*p;ship.y=travelOrigin.y-(travelOrigin.y+90)*p*p;}
  else if(t===60){worldStage=worldFrom=worldForWave(level+1);worldFade=0;worldNotice=0;worldScroll=0;resetMachinery();ship.x=LW/2;ship.y=LH+80;}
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
  hangarText(won?'THE BROOD HAS FALLEN':'SECTOR SECURED',320,38,11,'#f3c777','center',800);
  hangarText(won?'CAMPAIGN COMPLETE':'LEVEL '+Math.floor(level/5)+' COMPLETE',320,69,27,'#fff4d8','center',800,380);
  hangarText(won?'Five worlds cleared. The colony is safe.':WORLDS[worldStage].name,320,94,12,'#b6cddf','center');
  for(const [i,label,value] of [[0,sectorDoubled?'BANKED + BONUS':'CORES BANKED','+'+Math.floor(sectorBanked*Math.min(1,t/60))*(sectorDoubled?2:1)],
    [1,'AVAILABLE TO SPEND',save.cores]]){
    const x=230+i*180,ink=i?'#ffcf78':'#75ffed';
    glassPanel(x-86,110,172,54,ink);
    hangarText(label,x,123,10.5,'#c0d7e7','center',700);
    hangarText(String(value),x,146,21,ink,'center',800,154);
  }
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
  if(id==='bomb'){
    if(IMG.flight_kit)flightPart(10,X(x),X(y),X(23),X(37));
    else{
      ctx.fillStyle='#e1b96c';ctx.beginPath();ctx.ellipse(X(x),X(y),X(8),X(16),0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#935f35';ctx.fillRect(X(x-7),X(y+9),X(14),X(6));
      ctx.fillStyle='#fff0c1';ctx.fillRect(X(x-3),X(y-10),X(3),X(15));
    }
  }else if(id==='life'&&IMG.player_hd){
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
const SHOP_ACTIONS=[{x:262,w:125},{x:393,w:119},{x:518,w:110}];
function exchangeOffer(it){
  const life=it.id==='life',owned=it.virtual?(shopFromSector?(life?lives:bombs):0):equipmentOwned(it);
  const receipt=shopInstalled?.id===it.id?shopInstalled:null;
  const sold=receipt?.action==='sold';
  const soldOut=life&&shopFromSector&&reserveBought;
  const cost=it.virtual?(shopFromSector&&!soldOut&&owned<it.maxOwned?it.price:null):equipmentCost(it,owned);
  const refund=life?(shopFromSector&&lives>1?LIFE_SELL_VALUE:null):equipmentSellValue(it,owned);
  const buying=cost!==null&&!receipt,selling=!receipt&&!buying&&refund!==null;
  const before=receipt?owned+(sold?1:-1):owned;
  const after=owned+(buying?1:selling?-1:0);
  const change=receipt?0:buying?-cost:selling?refund:0;
  return {life,soldOut,owned,receipt,sold,cost,refund,buying,selling,before,after,balance:save.cores+change};
}
function shopAction(i){
  if(i===2){leaveShop();return;}
  if(shopSel>=SHOP.length)return;
  if(shopInstalled?.id===SHOP[shopSel].id){
    if(i===0)shopInstalled=null;
    return;
  }
  if(i===0)buy();else if(i===1)sell();
}
function shopTierName(it,tier){
  if(it.virtual&&!shopFromSector)return 'Sector only';
  if(it.id==='bomb')return tier+' bomb'+(tier===1?'':'s');
  if(it.virtual)return tier+' ship'+(tier===1?'':'s');
  if(it.id==='primary')return GUN[tier].n;
  if(it.id==='ordnance'&&tier)return 'Mk '+POD_MARKS[tier]+' / '+(it.tiers[tier].reload/60).toFixed(1)+'s';
  if(it.id==='engine')return tier?it.effect(tier):'Base speed';
  if(it.id==='defence')return tier+' charge'+(tier===1?'':'s');
  return tier?'Fitted':'Not fitted';
}
function drawFitComparison(it,q){
  const frame=reduceEffects?0:t;
  const base=it.virtual&&shopFromSector?activeLoadout():savedLoadout();
  const configs=[q.before,q.after].map(tier=>candidateLoadout(base,it.id,tier));
  // Keep the scale identical so adding a side pod never makes the hull look smaller.
  const scale=configs.some(c=>c.sideLaser)?1:configs.some(c=>c.rockets)?1.14:configs.some(c=>c.orb)?1.32:1.54;
  for(const [i,fit] of configs.entries()){
    const x=68+i*123,y=it.id==='primary'?261:254;
    const caption=q.receipt?(i?'NOW':'BEFORE'):i?(q.buying?'PREVIEW':q.selling?'AFTER SALE':'UNCHANGED'):'CURRENT';
    const colour=i?'#83f1f3':'#c2cfda';
    hangarText(caption,x,189,10,colour,'center',800);
    ctx.save();ctx.beginPath();ctx.rect(X(x-60),X(199),X(120),X(108));ctx.clip();
    ctx.translate(X(x),X(y));ctx.scale(scale,scale);
    if(it.id==='primary'){
      const offset=reduceEffects?4:(frame%24)*.55;
      for(const [dx,dy] of GUN[fit.weapon].shots){
        if(IMG.flight_kit)flightPart(fit.weapon,dx*K,dy*K-offset,18,28);
        else ctx.drawImage(BOLT[fit.weapon],dx*K-7,dy*K-offset-10,14,20);
      }
    }
    drawShipAssembly(0,0,fit,frame,0,fit.rockets?24:0);
    ctx.restore();
    hangarText(shopTierName(it,i?q.after:q.before),x,315,12,colour,'center',700,110);
  }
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
  const cyan='#94efff',gold='#ffd087',white='#eff7ff',muted='#acbfd0',good='#87ebc1',warn='#ffac86';
  const panel=(x,y,w,h,fill,stroke)=>{
    ctx.fillStyle=fill;ctx.fillRect(X(x),X(y),X(w),X(h));
    if(stroke){ctx.lineWidth=1.5;ctx.strokeStyle=stroke;ctx.strokeRect(X(x)+.5,X(y)+.5,X(w)-1,X(h)-1);}
  };
  const text=hangarText;
  panel(0,0,640,43,'#060f19ed');
  panel(0,43,640,1,'#365666');
  text('SALVAGE EXCHANGE',15,21,20,white,'left',800,229);
  const gear=SHOP.filter(item=>!item.virtual);
  const count=gear.reduce((sum,item)=>sum+equipmentOwned(item),0);
  const total=gear.reduce((sum,item)=>sum+item.maxOwned,0);
  text('UPGRADES  '+count+' / '+total,263,22,12,cyan,'left',700,156);
  const bank=save.cores.toLocaleString('en-GB');
  drawCoin(502-Math.min(113,bank.length*16),22,17);
  text('BANKED CORES',610-Math.min(113,bank.length*16),22,12,gold,'right',700);
  text(bank,626,21,25,gold,'right',800,113);
  panel(0,175,255,155,'#06131ff5','#375567');
  panel(130,183,1,138,'#284353');
  if(shopSel<SHOP.length)shopItem=shopSel;
  const it=SHOP[shopItem],q=exchangeOffer(it);
  drawFitComparison(it,q);
  const fitted='#b6c4ff';
  SHOP.forEach((item,i)=>{
    const {x,y,w,h}=shopTileBounds(i),hot=i===shopItem;
    const {owned:tier,cost,soldOut}=exchangeOffer(item),supply=item.virtual;
    const available=cost!==null&&save.cores>=cost;
    const offer=soldOut?'Sold out':supply&&!shopFromSector?'At break':
      cost===null?(item.maxOwned===1?'FITTED':'FULL  '+tier+'/'+item.maxOwned):
      available?'Buy '+cost:cost+' cores';
    const ink=supply&&!shopFromSector?muted:cost===null?fitted:available?good:warn;
    panel(x,y,w,h,hot?'#15394b':'#081724ef',hot?cyan:'#314755');
    if(hot)panel(x,y,3,h,cyan);
    drawShopProduct(item.id,supply?1:Math.min(item.maxOwned,tier+1),x+w/2,y+22);
    if((!supply||shopFromSector)&&item.maxOwned>1){
      panel(x+4,y+3,23,13,'#040e1aef');
      text(tier+'/'+item.maxOwned,x+15,y+10,10,tier?fitted:muted,'center',750);
    }
    text(item.label,x+w/2,y+49,10,white,'center',750,w-6);
    panel(x+4,y+56,w-8,15,cost===null&&!supply?'#292e50':'#050e18');
    const priced=cost!==null&&!soldOut;
    if(priced)drawCoin(x+12,y+64,13);
    text(offer,x+w/2+(priced?7:0),y+64,11,ink,'center',750,w-(priced?23:9));
  });
  panel(262,206,366,86,'#081724f5','#365265');
  text(it.name,273,220,14,white,'left',750,157);
  const status=q.receipt?(q.sold?'Sold  +'+q.receipt.value:(it.virtual?'Bought  ':'Installed  ')+'−'+q.receipt.value):
    it.virtual?(shopFromSector?q.owned+' / '+it.maxOwned+' held':'Sector breaks only'):q.selling?(it.maxOwned===1?'Installed':'Fully upgraded'):it.maxOwned===1?'Not installed':'Next tier  '+q.after+' / '+it.maxOwned;
  text(status,617,220,12,q.receipt?good:muted,'right',700,172);
  const effect=it.virtual?(!shopFromSector?'Available after clearing a sector.':
    q.receipt?shopTierName(it,q.owned)+' remaining.':
    q.soldOut?'One reserve purchase per run.':q.buying?(q.life?'Add one reserve ship.':'Add one bomb to your stock.'):'At capacity.'):
    it.effect(q.buying?q.after:q.owned);
  text(effect,273,239,11,white,'left',600,344);
  text(it.note,273,254,10,muted,'left',500,344);
  panel(263,264,364,27,'#102638');
  const short=q.balance<0;
  const amount=q.receipt?'Was   '+(save.cores+(q.sold?-1:1)*q.receipt.value):q.buying?'Cost   '+q.cost:q.selling?'Sell for   '+q.refund:'No purchase';
  const result=q.receipt?'Balance':short?'Short by':q.buying?'After purchase':q.selling?'After sale':'Balance';
  text(amount,273,277,12,gold,'left',700,141);
  text(result+'   '+Math.abs(q.balance)+' cores',617,277,13,short?warn:good,'right',800,200);
  const active=shopSel<SHOP.length;
  const labels=[q.receipt?'CONTINUE':q.soldOut?'SOLD OUT':it.virtual&&!q.buying?(shopFromSector?'FULL':'AT BREAK'):!q.buying?(it.maxOwned===1?'FITTED':'FULLY FITTED'):short?(-q.balance)+' SHORT':'BUY  '+q.cost,
    q.receipt||q.refund===null?'NO SALE':'SELL  +'+q.refund,shopFromSector?'SECTOR MENU':'BACK'];
  const enabled=[active&&(q.receipt||q.buying&&!short),active&&!q.receipt&&q.refund!==null,!active];
  SHOP_ACTIONS.forEach(({x,w},i)=>{
    panel(x,298,w,32,enabled[i]?(i===1?'#553a20':'#126079'):'#101d2a',enabled[i]?(i===1?gold:cyan):'#384e61');
    const alternateSale=i===1&&enabled[i]&&q.buying;
    text(labels[i],x+w/2,alternateSale?308:314,12,enabled[i]||i===2?white:'#9cafbf','center',800,w-8);
    if(alternateSale)text('After sale: '+(save.cores+q.refund),x+w/2,321,10,gold,'center',600,w-8);
  });
  panel(0,335,640,25,'#050d17ef');
  text(it.virtual?'Supplies last for this run only.':'Equipment carries over to future runs.',14,347,10,gold,'left',600);
  text(TOUCH?'Tap an item to preview, then choose an action':active?'Arrows  Select'+(q.receipt?'     Enter  Continue':(q.buying&&!short?'     Enter  Buy':'')+(q.refund!==null?'     X  Sell':''))+'     Esc  Back':'Enter  Back     ↑  Equipment',626,347,11,muted,'right',600,385);
}

function buy(){const it=SHOP[shopSel];if(!it||it.locked||shopInstalled?.id===it.id)return;
  if(it.virtual){
    const {cost,after}=exchangeOffer(it);
    if(mode!=='shop'||cost===null)return;
    if(save.cores<cost){flash=4;SFX.hit();return;}
    save.cores-=cost;
    if(it.id==='life'){lives=after;reserveBought=true;}else bombs=after;
    shopInstalled={id:it.id,tier:after,action:'bought',value:cost};
    persist();SFX.power();return;
  }
  const lvl=equipmentOwned(it),cost=equipmentCost(it,lvl);if(cost===null)return;if(save.cores<cost){flash=4;SFX.hit();return;}save.cores-=cost;save[it.saveKey]=lvl+1;shopInstalled={id:it.id,tier:lvl+1,action:'bought',value:cost};if(it.id==='support'){orbActive=true;resetOrb();}if(it.id==='ordnance')resetRockets();if(it.id==='sideWeapon')resetSideLasers();persist();SFX.power();}
function sell(){const it=SHOP[shopSel];if(!it||(shopInstalled&&shopInstalled.id===it.id))return;if(it.id==='life'){if(mode!=='shop'||!shopFromSector||lives<=1){flash=4;SFX.hit();return;}lives--;save.cores+=LIFE_SELL_VALUE;shopInstalled={id:it.id,tier:lives,action:'sold',value:LIFE_SELL_VALUE};persist();SFX.core();return;}const lvl=equipmentOwned(it),value=equipmentSellValue(it,lvl);if(value===null){flash=4;SFX.hit();return;}save[it.saveKey]=lvl-1;save.cores+=value;shopInstalled={id:it.id,tier:lvl-1,action:'sold',value};if(it.id==='support'){orbActive=false;shots=shots.filter(s=>!s.orb);resetOrb();}if(it.id==='ordnance')resetRockets();if(it.id==='sideWeapon')resetSideLasers();persist();SFX.core();}
