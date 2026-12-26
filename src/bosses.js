'use strict';
// Battleship, Mech and Brood Mother: update, bombs, illustrated and fallback drawing, health bar.
// ================= BOSSES: BATTLESHIP / MECH / MOTHERSHIP =================
const CAMPAIGN_BOSSES=['BATTLESHIP','ASSAULT MECH','SEED MATRIARCH','TENDRIL WARDEN','BROOD MOTHER'];
const campaignBossKind=()=>Math.min(4,Math.max(0,Math.floor(level/5)-1));
function startBossWarning(){bossWarn=150;level++;eshots=[];SFX.siren(level>=15);addFloat(LW/2,150,'',C.red);}
function spawnBoss(){bossCount++;const kind=campaignBossKind(),mech=kind>=1&&kind<=3,mother=kind===4;
  const hpMax=Math.round([360,500,560,700,1050][kind]*(1+campaignLoop*.25));
  boss={kind,name:CAMPAIGN_BOSSES[kind],mech,mother,x:PX+PW/2,y:mother?-180:-120,ty:88,hp:hpMax,hpMax,t:0,phase:1,dir:1,fireT:90,volT:kind===0?145:200,flash:0,
    turrets:kind===2?[-1,1].map(side=>({dx:side*46,dy:32,hp:20,ct:90})):mother?[{dx:-68,dy:76,hp:24,ct:90},{dx:68,dy:76,hp:24,ct:150}]:mech?[]:[{dx:-52,dy:26,hp:12,ct:60},{dx:52,dy:26,hp:12,ct:120},{dx:0,dy:58,hp:16,ct:180}]};
  SFX.bossTheme(true);}
// The existing sector clock drives the blast, score reveal and salvage flight.
const VICTORY_TICKS=200,BLAST_TICKS=40,SALVAGE_START=60,SALVAGE_RECALL=88;
const victoryAge=()=>VICTORY_TICKS-waveT;
const bossBonus=()=>2000+bossCount*500;
function finishBoss(b){
  booms.push({x:b.x,y:b.y,f:0,life:BLAST_TICKS,kind:'exp_boss',bio:b.kind>=2,sc:1.4});
  flash=7;shake=20;slow=10;floats=[];evt=0;
  // Credit the kill and set all six core values now, even if the page is hidden.
  score+=bossBonus();lastW=kills;
  const centre=Math.max(PX+112,Math.min(PX+PW-112,b.x));
  for(const [i,k] of ['w','s','b','core','core','core','core','core','core'].entries()){
    const angle=(i<3?i-1:(i-3)*.4-1)*1.22;
    const radius=i<3?56:100;
    const x=centre+radius*Math.sin(angle),y=b.y+radius*Math.cos(angle);
    const drop=makeDrop(b.x,b.y,k);
    // Six pieces worth 30 / 35 / 40 / 45 / 50 across the five sectors.
    if(k==='core')drop.value=i-3<b.kind?10:5;
    drops.push({...drop,scatter:{x:b.x,y:b.y,dx:x-b.x,dy:y-b.y}});
  }
  boss=null;waveT=VICTORY_TICKS;sectorPending=true;enemies=[];eshots=[];shots=[];
  resetRockets();resetSideLasers();SFX.bossTheme(false);
}
// Use the boss clock so pause, hit stop and the painted transformation stay in sync.
const standDuration=b=>b.kind===0?60:90;
function standLeft(b){
  return b.phaseStart==null||bossDying?0:Math.max(0,standDuration(b)-(b.t-b.phaseStart));
}
function startStand(b){
  b.phase=2;b.phaseStart=b.t;
  // Advance the next signature volley without restarting an existing warning.
  if(b.kind===0)b.volT=Math.min(b.volT,30);
  else if(b.mother)b.volT=Math.min(b.volT,46);
  else b.fireT=Math.min(b.fireT,46);
  evt=45;evtText=PHASE_NAMES[b.kind];evtCol=PHASE_INK[b.kind];
  shake=reduceEffects?0:6;SFX.shield();
}
function damageHull(b,damage,x,y){
  if(standLeft(b)){
    if(b.t!==(b.deflect?.tick)){
      b.deflect={tick:b.t,x:x-b.x,y:y-b.y};
      if(b.t>=(b.nextPing||0)){SFX.shieldHit();b.nextPing=b.t+18;}
    }
    return 0;
  }
  const floor=b.phase===1?Math.floor(b.hpMax/2):0;
  const dealt=Math.min(damage,Math.max(0,b.hp-floor));
  b.hp-=dealt;
  if(b.phase===1&&b.hp<=floor&&b.y>=b.ty)startStand(b);
  return dealt;
}
// Replay attacks share their bearings with the warning artwork.
function bowHalf(b){return b.phase===1?2:campaignLoop?4:3;}
// Predict the countdown at the next sweep tick for both the guide and shot.
function sweepReady(b,ahead){
  if(b.phase!==2)return false;
  const remaining=b.volT-ahead;
  return campaignLoop>0||(remaining>30&&remaining<=105);
}
function sweepXs(tick){
  const offset=(tick*38)%PW;
  return campaignLoop?[PX+offset,PX+PW-offset]:[PX+offset];
}
function railSpread(b){return b.phase===2&&(campaignLoop||b.wide)?2:1;}
// Progress is shared by the illustrated and fallback entrances and their sound.
const PAD_LOCK=.32,MECH_DROP=.34,MECH_LAND=.76;
const entranceCues=[
  [[.14,'doors']],
  [[0,'rumble'],[.06,'hydraulics'],[PAD_LOCK,'lock'],[MECH_DROP,'drop'],[MECH_LAND,'land']],
  [[.18,'bloom']],[[.22,'tendrils']],[[.36,'brood']]
];
function arrivalProgress(b){
  const start=b.mother?-180:-120;
  return arrivalRamp((b.y-start)/(b.ty-start));
}
function updateBoss(){
  if(bossWarn>0){bossWarn--;if(bossWarn===120)SFX.announce(campaignBossKind());if(bossWarn===0)spawnBoss();return;}
  if(!boss)return;const b=boss;b.t++;if(b.flash>0)b.flash--;
  // Visual springs advance only with simulation ticks, including during hit flashes.
  if(b.kick>0)b.kick--;
  if(b.hurt>0)b.hurt--;
  for(const mount of b.turrets){
    if(mount.kick>0)mount.kick--;
    if(mount.hurt>0)mount.hurt--;
  }
  if(bossDying>0){bossDying--;
    if(bossDying%9===0)bossFailureBeat(b);
    b.y+=0.4;b.x+=Math.sin(b.t*0.3)*1.5;
    if(bossDying===0)finishBoss(b);
    return;}
  // entry
  if(b.y<b.ty){
    const before=arrivalProgress(b);
    b.y+=0.9;
    const after=arrivalProgress(b);
    for(const [at,cue] of entranceCues[b.kind]){
      if((before<at||at===0&&before===0)&&after>=at)SFX.entrance(cue);
    }
    return;
  }
  if(b.kind===2||b.kind===3)updateCampaignBoss(b);else if(b.mother)updateMothership(b);else if(b.mech)updateMech(b);else{
  // sway
  b.x+=b.dir*(b.phase===2?1.1:0.55);if(b.x<PX+110){b.dir=1;}if(b.x>PX+PW-110){b.dir=-1;}
  // Normal turrets start 60 ticks apart. Keep that spacing through both phases.
  const turretSpeed=!campaignLoop?1.9:bossCount===1?2.2:2.6;
  const turretInterval=!campaignLoop?180:bossCount===1?(b.phase===2?85:130):(b.phase===2?70:110);
  for(const tu of b.turrets){if(tu.hp<=0)continue;tu.ct--;if(tu.ct<=0){tu.kick=10;tu.ct=turretInterval;const tx=b.x+tu.dx,ty=b.y+tu.dy;const a=Math.atan2(ship.y-ty,ship.x-tx);launchBossShot('turret',{x:tx,y:ty,vx:Math.cos(a)*turretSpeed,vy:Math.sin(a)*turretSpeed});SFX.plasma();}}
  // bow volley: fan of plasma
  b.volT--;if(b.volT<=0){b.kick=12;b.volT=b.phase===2?150:230;
    // Destroying the central mount prevents the post-volley turn.
    if(b.phase===2&&b.turrets[2].hp>0)b.dir*=-1;
    const n=2*bowHalf(b)+1;for(let i=0;i<n;i++){const a=Math.PI/2+(i-(n-1)/2)*0.22;launchBossShot('bow',{x:b.x,y:b.y+70,vx:Math.cos(a)*2.2,vy:Math.sin(a)*2.2,blue:true});}SFX.plasma();}
  // phase 2 sweep: a line of shots that walks across
  if(b.t%16===0&&sweepReady(b,0)){for(const sx of sweepXs(b.t/16))launchBossShot('sweep',{x:sx,y:b.y+40,vx:0,vy:3.2});}
  }
  // player collision with hull
  if(b.mother?((Math.abs(ship.x-b.x)<28&&Math.abs(ship.y-b.y)<130)||(Math.abs(ship.x-b.x)<86&&Math.abs(ship.y-b.y)<62)):(Math.abs(ship.x-b.x)<(b.mech?44:70)&&Math.abs(ship.y-b.y)<(b.mech?30:55))){hitShip();}
  // Carrier lower wings stay open so shots can reach the launch bays.
  // player shots vs turrets then hull
  for(const s of shots){if(s.y<-50)continue;let hit=false;
    for(const tu of b.turrets){if(tu.hp>0&&Math.abs(s.x-(b.x+tu.dx))<14&&Math.abs(s.y-(b.y+tu.dy))<14){const damage=shotDamage(s,tu);tu.hp-=damage;tu.hurt=10;hit=true;addHitImpact(s.x,s.y,b.kind>=2||b.mother);addDamageFloat(s.x,s.y,damage,b.kind>=2||b.mother,tu);if(tu.hp<=0){boom(b.x+tu.dx,b.y+tu.dy,false,b.kind>=2);awardKill(150,b.x+tu.dx,b.y+tu.dy);}break;}}
    if(!hit&&(b.mother?((Math.abs(s.x-b.x)<32&&Math.abs(s.y-b.y)<142)||(Math.abs(s.x-b.x)<96&&Math.abs(s.y-b.y)<62)):(Math.abs(s.x-b.x)<(b.mech?54:80)&&Math.abs(s.y-b.y)<(b.mech?36:60)))){hit=true;
      const damage=damageHull(b,shotDamage(s,b),s.x,s.y);
      if(!damage){s.y=-99;continue;}
      b.hurt=10;b.flash=3;addHitImpact(s.x,s.y,b.kind>=2||b.mother);addDamageFloat(s.x,s.y,damage,b.kind>=2||b.mother,b);SFX.hit();}
    if(hit)s.y=-99;}
  if(b.phase===1&&b.hp>0&&b.hp<=b.hpMax/2)startStand(b);
  if(b.hp<=0){bossDying=110;eshots=[];SFX.bossTheme(false);}
}
function updateMech(b){
  if(b.fireFlash>0)b.fireFlash--;
  b.fireT--;
  if(b.fireT>45){
    const stride=b.phase===2?1.85:1.1;
    b.x+=b.dir*stride*Math.min(1,(b.fireT-45)/12);if(b.x<PX+80)b.dir=1;if(b.x>PX+PW-80)b.dir=-1;}
  // Lock aim before firing: moving out of the marked area is the counterplay.
  if(b.fireT===45){b.aimX=ship.x;b.aimY=Math.max(b.y+100,ship.y);}
  if(b.fireT<=0){
    for(const dx of [-40,40]){const x=b.x+dx,y=b.y+18,a=Math.atan2(b.aimY-y,b.aimX-x);
      for(let i=-railSpread(b);i<=railSpread(b);i++)launchBossShot('rail',{x,y,vx:Math.cos(a+i*0.16)*2.6,vy:Math.sin(a+i*0.16)*2.6,blue:true});}
    b.fireFlash=12;
    if(b.phase===2){b.dir=b.x>LW/2?-1:1;b.wide=!b.wide;}
    b.fireT=b.phase===2?110:150;SFX.plasma();}
}
function updateMothership(b){
  b.x+=b.dir*0.3;if(b.x<PX+140)b.dir=1;if(b.x>PX+PW-140)b.dir=-1;
  // Each surviving bay launches independently; cap escorts to bound the pressure.
  for(const bay of b.turrets){if(bay.hp<=0)continue;bay.ct--;
    if(bay.ct<=0){bay.ct=b.phase===2?150:210;if(enemies.length<6){bay.kick=10;enemies.push({k:0,x:b.x+bay.dx,y:b.y+bay.dy+10,ph:0,hp:1,t:0});SFX.wave();}}}
  b.volT--;
  if(b.volT===45)b.gap=[1,3,5,3][(b.salvo||0)%4];
  if(b.volT<=0){const spacing=(PW-64)/7;
    for(let i=0;i<8;i++){if(i===b.gap||i===b.gap+1)continue;launchBossShot('brood',{x:PX+32+i*spacing,y:b.y+135,vx:0,vy:campaignLoop&&b.phase===2&&(i+(b.salvo||0))%2?3.2:b.phase===2?2.4:2,blue:true});}
    b.salvo=(b.salvo||0)+1;b.kick=12;b.volT=b.phase===2?105+15*b.turrets.filter(bay=>bay.hp<=0).length:210;SFX.plasma();}
}
function bombBoss(){if(!boss||bossDying)return;
  // Bombs still clear bullets. Give the first three hulls three seconds to
  // recover between full blasts. Guarded hits never spend the full blast.
  const rapid=boss.kind<3&&boss.t<boss.bombRecovery;
  if(damageHull(boss,rapid?10:25,boss.x,boss.y+25)){
    if(boss.kind<3)boss.bombRecovery=boss.t+180;
    boss.hurt=10;boss.flash=6;
  }
  for(const tu of boss.turrets){const wasAlive=tu.hp>0;tu.hp-=8;tu.hurt=10;if(wasAlive&&tu.hp<=0){boom(boss.x+tu.dx,boss.y+tu.dy,false,boss.kind>=2);awardKill(150,boss.x+tu.dx,boss.y+tu.dy);}}}
function damageBossWithSideLaser(x,halfWidth,damage){
  if(!boss||bossDying||boss.y<boss.ty)return false;const b=boss,bio=b.kind>=2||b.mother;
  for(const tu of b.turrets){if(tu.hp>0&&Math.abs(x-(b.x+tu.dx))<=halfWidth+14){tu.hp-=damage;tu.hurt=10;if(tu.hp<=0){boom(b.x+tu.dx,b.y+tu.dy,false,b.kind>=2);awardKill(150,b.x+tu.dx,b.y+tu.dy);}return true;}}
  const overlaps=b.mother?Math.abs(x-b.x)<=halfWidth+96:Math.abs(x-b.x)<=halfWidth+(b.mech?54:80);
  if(!overlaps)return false;
  if(!damageHull(b,damage,x,b.y+(bio?35:20)))return true;
  b.hurt=10;b.flash=4;addHitImpact(x,b.y+(bio?35:20),bio);return true;
}
const BATTLESHIP_MOUNT=(()=>{
  const o=document.createElement('canvas');o.width=o.height=X(28);const g=o.getContext('2d');g.scale(K,K);g.translate(14,14);
  const metal=g.createRadialGradient(-5,-6,1,0,0,15);metal.addColorStop(0,'#a6a89c');metal.addColorStop(0.5,'#58636a');metal.addColorStop(1,'#202a33');
  g.beginPath();for(let i=0;i<8;i++){const a=(i+0.5)*Math.PI/4;if(i===0)g.moveTo(Math.cos(a)*12,Math.sin(a)*12);else g.lineTo(Math.cos(a)*12,Math.sin(a)*12);}
  g.closePath();g.fillStyle=metal;g.fill();g.strokeStyle='#171f27';g.lineWidth=1.2;g.stroke();
  g.beginPath();g.arc(0,0,8.5,0,Math.PI*2);g.fillStyle='#263039';g.fill();g.strokeStyle='#788087';g.lineWidth=0.7;g.stroke();
  for(const x of [-7,7])for(const y of [-7,7]){g.fillStyle='#17212a';g.fillRect(x-1,y-1,2,2);g.fillStyle='#acaa9b';g.fillRect(x-1,y-1,1,0.5);}
  return o;
})();
function bossFlinch(part){return ((part.hurt||0)/10)**2;}
// Atlas coordinates in pixels. Destination units follow the current boss transform.
const BOSS_PARTS={
  turret:[34,20,442,465],vent:[520,117,508,280],vane:[1190,0,184,481],
  petal:[76,505,210,506],wing:[350,525,682,456],blade:[1038,570,490,404],
  piston:[1190,177,184,304],barrel:[212,260,84,220]
};
function bossPart(name,x,y,w,h){
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(IMG.boss_parts,...BOSS_PARTS[name],x,y,w,h);
}
function mechLink(x,y,tx,ty,width){
  ctx.save();ctx.translate(x*K,y*K);ctx.rotate(Math.atan2(ty-y,tx-x)+Math.PI/2);
  const length=Math.hypot(tx-x,ty-y);
  bossPart('piston',-width*K/2,(-length-2)*K,width*K,(length+5)*K);
  ctx.restore();
}
function drawBattleshipHull(b){
  ctx.save();ctx.imageSmoothingEnabled=true;
  const hit=bossFlinch(b),kick=(b.kick||0)/12;
  const charge=bossDying?0:Math.max(0,1-b.volT/45);
  ctx.translate(X(hit*Math.sin(b.t*2)*2),X(-3*kick-2*hit));
  ctx.drawImage(IMG.battleship_hull,X(b.x-80),X(b.y-60),X(160),X(120));
  // Paired banks of armoured shutters expose the capacitors from stern to bow.
  for(const side of [-1,1]){
    ctx.save();ctx.translate(X(b.x+side*32),X(b.y-41));ctx.scale(side,1);
    for(let i=0;i<4;i++){
      const power=Math.min(1,Math.max(0,charge*5-i));
      const y=i*9,slide=power*5+kick*2+Math.sin(b.t*.09+i)*.6;
      if(IMG.boss_parts){
        bossPart('vent',(-7+slide)*K,y*K,14*K,8*K);
        if(power)organLight(0,y+4,power);
        continue;
      }
      ctx.fillStyle='#17242e';ctx.fillRect(X(-6),X(y),X(13),X(8));
      ctx.fillStyle=hit>.2?'#ff985b':power?'#85ecff':'#436777';
      ctx.fillRect(X(-5),X(y+2),X(10),X(3));
      ctx.fillStyle='#69747a';ctx.fillRect(X(-5+slide),X(y),X(11),X(6));
      ctx.fillStyle='#bdc4b7';ctx.fillRect(X(-5+slide),X(y),X(11),X(1));
    }
    ctx.restore();
  }
  // Heat in the recessed reactor replaces the flat phase-two rectangle.
  ctx.globalAlpha*=b.phase===2?0.65+Math.sin(b.t*0.12)*0.2:0.35;
  ctx.fillStyle=b.phase===2?'#ed8059':'#89553e';
  for(let j=0;j<3;j++)ctx.fillRect(X(b.x-4),X(b.y-7+j*5),X(8),X(1.5));
  ctx.restore();
}
function drawBattleshipTurret(b,tu){
  const x=b.x+tu.dx,y=b.y+tu.dy;ctx.save();ctx.translate(X(x),X(y));
  ctx.rotate(.28*bossFlinch(tu));
  if(IMG.boss_parts&&tu.hp>0){
    ctx.rotate(Math.atan2(ship.y-y,ship.x-x)-Math.PI/2);
    const recoil=(tu.kick||0)*.45+bossFlinch(tu)*3;
    bossPart('turret',-14*K,(-14-recoil)*K,28*K,29*K);
    if(!bossDying&&b.y>=b.ty&&tu.ct<25)organLight(0,0,1-tu.ct/25);
    ctx.restore();return;
  }
  if(IMG.foundry_wrecks&&tu.hp<=0){
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(IMG.foundry_wrecks,0,0,384,384,-15*K,-14*K,30*K,30*K);
    ctx.restore();return;
  }
  ctx.drawImage(BATTLESHIP_MOUNT,X(-14),X(-14));
  if(tu.hp<=0){
    ctx.fillStyle='#080d12';ctx.beginPath();ctx.ellipse(0,0,X(8),X(7),0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#73503b';ctx.lineWidth=X(1.5);ctx.beginPath();ctx.moveTo(X(-8),X(-6));ctx.lineTo(X(-3),X(-3));ctx.lineTo(X(-5),X(4));ctx.moveTo(X(8),X(6));ctx.lineTo(X(4),X(2));ctx.stroke();
  }else{
    ctx.rotate(Math.atan2(ship.y-y,ship.x-x)-Math.PI/2);
    const slide=(tu.kick||0)*.45+bossFlinch(tu)*3;
    ctx.translate(0,-X(slide));
    ctx.fillStyle='#414e57';ctx.fillRect(X(-7),X(-9),X(14),X(12));
    ctx.fillStyle='#929a98';ctx.fillRect(X(-7),X(-9),X(14),X(0.7));
    ctx.fillStyle='#25313a';ctx.fillRect(X(5),X(-8),X(2),X(10));
    ctx.fillStyle='#202a32';ctx.fillRect(X(-4),X(-11),X(8),X(12));
    ctx.fillStyle='#849098';ctx.fillRect(X(-4),X(-11),X(1),X(10));ctx.fillRect(X(3),X(-11),X(1),X(10));
    ctx.translate(0,X(slide));
    // The emitter is centred on the existing projectile origin, not the barrel tip.
    const charge=!bossDying&&b.y>=b.ty&&tu.ct<25?1-tu.ct/25:0;
    ctx.fillStyle=charge>0?'#ef8ca7':'#793e50';ctx.fillRect(X(-3),X(-1),X(6),X(2));
    if(charge>0){ctx.globalAlpha=charge*0.65;ctx.fillStyle='#ffb8bd';ctx.beginPath();ctx.arc(0,0,X(3+charge*2),0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
}
function drawMechArt(b){
  ctx.save();ctx.translate(X(b.x),X(b.y));ctx.lineCap='round';ctx.lineJoin='round';
  const active=!bossDying&&b.y>=b.ty;
  const stride=active?Math.min(1,Math.max(0,(b.fireT-45)/12)):0;
  // Four cosmetic legs brace while the existing aim lock stops movement.
  for(const side of [-1,1])for(const row of [-1,1]){
    const gait=Math.sin(b.t*0.16+(side===row?0:Math.PI))*stride;
    const fold=bossFlinch(b),brace=1-stride;
    const kneeY=row*(22-7*fold)+gait*5,footY=row*(31+4*brace-6*fold)-gait*4;
    const knee=44+brace*4-6*fold,foot=51+brace*8-9*fold+gait*b.dir*5;
    if(IMG.boss_parts){
      mechLink(side*20,row*8,side*knee,kneeY,12);
      mechLink(side*knee,kneeY,side*foot,footY,9);
      continue;
    }
    ctx.beginPath();ctx.moveTo(X(side*20),X(row*8));ctx.lineTo(X(side*knee),X(kneeY));ctx.lineTo(X(side*foot),X(footY));
    for(const [w,col] of [[9,'#141b22'],[6,'#667073'],[2,'#bab5a5']]){ctx.strokeStyle=col;ctx.lineWidth=X(w);ctx.stroke();}
    ctx.fillStyle='#252e35';ctx.beginPath();ctx.arc(X(side*knee),X(kneeY),X(4),0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#a79a87';ctx.fillRect(X(side*knee-1),X(kneeY-2),X(2),X(1));
    for(const toe of [-2,2]){ctx.beginPath();ctx.moveTo(X(side*foot),X(footY));ctx.lineTo(X(side*(foot+2+toe)),X(footY+row*3));ctx.lineWidth=X(2);ctx.strokeStyle='#8c8580';ctx.stroke();}
  }
  ctx.imageSmoothingEnabled=true;
  // The painted shoulder sockets align with the unchanged +/-40, +18 emitters.
  ctx.drawImage(IMG.mech_body,X(-50),X(-23),X(100),X(60));
  const fire=active?(b.fireFlash||0)/12:0;
  const charge=active&&b.fireT<=45&&b.aimX!==undefined?1-b.fireT/45:0;
  for(const dx of [-40,40]){
    ctx.save();ctx.translate(X(dx),X(18));
    if(b.aimX!==undefined)ctx.rotate(Math.atan2(b.aimY-(b.y+18),b.aimX-(b.x+dx))-Math.PI/2);
    const recoil=fire*6+bossFlinch(b)*4;
    if(charge>0){
      ctx.strokeStyle='#ffc57e';ctx.lineWidth=X(1);
      for(const a of [0,Math.PI]){
        const start=a+charge*3;
        ctx.beginPath();ctx.arc(0,0,X(13-8*charge),start,start+2.2);ctx.stroke();
      }
    }
    if(IMG.boss_parts)bossPart('barrel',-4*K,(-12-recoil)*K,8*K,14*K);
    else{
      ctx.fillStyle='#19242c';ctx.fillRect(X(-4),X(-11-recoil),X(8),X(12));
      ctx.fillStyle='#bbb7a8';ctx.fillRect(X(-4),X(-11-recoil),X(1.5),X(10));
      ctx.fillStyle='#63696a';ctx.fillRect(X(2.5),X(-11-recoil),X(1.5),X(10));
      ctx.fillStyle=charge>0||fire>0?'#f4ad67':'#713f38';ctx.fillRect(X(-3),X(-1),X(6),X(2));
    }
    if(charge>0||fire>0){ctx.globalAlpha*=Math.max(charge*0.5,fire);ctx.fillStyle=fire>0?'#ffe1b5':'#ed8c57';ctx.beginPath();ctx.ellipse(0,0,X(2+fire*3),X(2+fire*6),0,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }
  if(b.phase===2){ctx.globalAlpha*=0.55+Math.sin(b.t*0.15)*0.2;ctx.fillStyle='#f2b05f';for(const dx of [-1.5,1.5])ctx.fillRect(X(dx-0.5),X(-7),X(1),X(4));}
  ctx.restore();
}
// Source regions separate the painted chambers from the spine without extra assets.
const MOTHER_ART={top:-55,join:47,tip:142,cut:960,spineX:355,spineW:350,bayX:110,bayY:960,bayW:235,bayH:248};
// Foreshorten the crown and wings above the original firing spine. The shadow
// uses the same projection. The tail, chamber centres and shot origins stay put.
function paintMotherHull(g,art){
  const a=MOTHER_ART,sx=200/art.width;
  g.drawImage(art,0,0,art.width,a.cut,-100,a.top,200,a.join-a.top);
  g.drawImage(art,a.spineX,a.cut,a.spineW,art.height-a.cut,-100+a.spineX*sx,a.join,a.spineW*sx,a.tip-a.join);
}
function drawMothershipArt(b){
  ctx.save();ctx.translate(X(b.x),X(b.y));ctx.imageSmoothingEnabled=true;ctx.lineCap='round';
  for(const bay of b.turrets){
    const side=bay.dx<0?-1:1;
    const pulse=Math.sin(b.t*.085+side)*.42+bossFlinch(b)*1.3;
    if(IMG.alien_parts){
      alienLink(side*53,24,side*(62+pulse*4),48,9);
      alienLink(side*(62+pulse*4),48,bay.dx,bay.dy-7,7);
    }else feeler(side*52,31,-side*(.45+pulse),53,side*(.7+pulse),0);
  }
  ctx.save();ctx.scale(K,K);paintMotherHull(ctx,IMG.mothership_body);ctx.restore();
  const charge=!bossDying&&b.y>=b.ty&&b.volT<=45?1-b.volT/45:0;
  if(charge>0||b.hurt){
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha*=.4+.45*charge;
    ctx.drawImage(FOUNDRY_HEAT,X(-24),X(-44+charge*154),X(48),X(61));
  }
  ctx.restore();
}
function drawMothershipBay(b,bay){
  const art=IMG.mothership_body,a=MOTHER_ART;ctx.save();ctx.translate(X(b.x+bay.dx),X(b.y+bay.dy));ctx.imageSmoothingEnabled=true;
  if(bay.dx>0)ctx.scale(-1,1);
  if(bay.hp<=0){
    // Leave two spent shell rims hanging from the stalk. Crop out the live core.
    ctx.globalAlpha*=.78;
    for(const side of [-1,1]){
      ctx.save();ctx.translate(0,X(-14));ctx.rotate(-side*.35);
      ctx.drawImage(art,a.bayX+(side>0?a.bayW-73:0),a.bayY,73,194,
        X(side>0?1:-11),0,X(10),X(side>0?20:24));
      ctx.restore();
    }
  }else{
    const opening=!bossDying&&b.y>=b.ty&&bay.ct<=30?1-bay.ct/30:0;
    const width=30+opening*6+Math.sin(b.t*.08+bay.dx)*1.2;
    ctx.rotate(.32*bossFlinch(bay));
    ctx.drawImage(art,a.bayX,a.bayY,a.bayW,a.bayH,-width*K/2,X(-16),width*K,X(33));
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha*=.25+opening*.66;
    ctx.drawImage(FOUNDRY_HEAT,X(-15),X(-11),X(30),X(30));
  }
  ctx.restore();
}
// Thirteen beats on the existing nine-tick cadence. Local coordinates follow the wreck.
const BOSS_FAIL_POINTS=[
  [[-52,26],[52,26],[0,58],[-56,-35],[56,-35],[-31,-22],[31,-22],[0,-45],[0,-25],[0,32],[0,15],[0,-9],[0,0]],
  [[-51,-31],[51,31],[51,-31],[-51,31],[-40,18],[40,18],[-31,0],[31,0],[-15,-8],[15,-8],[0,18],[0,-8],[0,0]],
  [[0,23],[22,18],[38,0],[23,-20],[0,-28],[-23,-20],[-38,0],[-22,18],[0,18],[11,0],[0,-12],[-10,0],[0,0]],
  [[-49,17],[49,17],[-38,-7],[38,-7],[-28,16],[28,16],[-21,-12],[21,-12],[-14,7],[14,7],[0,-16],[0,16],[0,0]],
  [[-68,76],[68,76],[0,130],[0,92],[-68,24],[68,24],[0,62],[-44,-28],[44,-28],[0,-68],[0,-42],[0,30],[0,0]]
];
function bossFailureBeat(b){
  const beat=12-bossDying/9,[dx,dy]=BOSS_FAIL_POINTS[b.kind][beat];
  // Preserve the old three random draws so the next sector gets the same random stream.
  const x=b.x+dx+(Math.random()-.5)*9,y=b.y+dy+(Math.random()-.5)*9;
  const bio=b.kind>=2,large=Math.random()<.5||beat===4||beat===9;
  booms.push({x,y,life:24,bio,kind:large?'exp_big':'exp_small',sc:1});
  const count=beat===12?32:6;
  for(let i=0;i<count;i++){
    const spin=i*2*Math.PI/count+beat*2.4,speed=(2+i%4)*(beat===12?2:1);
    booms.push({x,y,vx:Math.cos(spin)*speed,vy:Math.sin(spin)*speed,spin,
      life:22+i%5*3,large:i%3===0,kind:bio?'husk':'shard'});
  }
  if(beat===4||beat===9||beat===12)booms.push({x:b.x,y:b.y,kind:'deathWave',style:b.kind,life:36,final:beat===12});
  SFX.boom(true);shake=10;
}
const DEATH_COLOURS=['#ffb64e','#9ceaff','#ff92cd','#c198ff','#67ffce'];
function drawDeathWave(f){
  const p=1-f.life/36,r=(f.final?165:84)*Math.sqrt(p);
  ctx.save();ctx.translate(X(f.x),X(f.y));ctx.scale(K,K);
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-p)*.86;
  ctx.strokeStyle=DEATH_COLOURS[f.style];ctx.lineWidth=2.6-2*p;
  if(f.final&&IMG.arrival&&f.style<4){
    ctx.imageSmoothingEnabled=true;
    if(f.style<2){
      // The hull vents across its beam. The Mech discharges through its landing pad.
      const w=r*(f.style===0?2.3:1.55),h=r*(f.style===0 ? .56:1.1);
      ctx.globalAlpha*=reduceEffects ? .25:.62;
      ctx.drawImage(IMG.arrival,1024,512,512,512,-w,-h,2*w,2*h);
    }else{
      const petals=f.style===2;
      ctx.globalCompositeOperation='source-over';
      for(let i=0;i<(petals?8:6);i++){
        ctx.save();ctx.rotate(i*Math.PI/(petals?4:3)+p*(petals?1:-1));
        ctx.translate(0,-r*(.78+.1*(i%3)));ctx.rotate(p*(i%2?3:-2));
        if(petals)ctx.drawImage(IMG.arrival,1138,4,286,492,-12,-24,24,48);
        else ctx.drawImage(IMG.arrival,519,650,499,254,-22,-11,44,22);
        ctx.restore();
      }
    }
    ctx.restore();return;
  }
  // The Brood Mother's spine vents in twin waves of luminous spores.
  if(f.style===4){
    for(const side of [-1,1])for(let j=0;j<28;j++){
      const a=j*.38-p*5,u=(j-13.5)/14;
      const x=side*(.48+.32*Math.sin(a))*r*(1-u*u),y=u*r*1.4;
      ctx.fillStyle=j%3?'#64ffc1':'#ecffd8';
      ctx.beginPath();ctx.arc(x,y,1.6+Math.cos(a*side+p*4),0,Math.PI*2);ctx.fill();
    }
    ctx.restore();return;
  }
  const arms=[2,4,8,6][f.style];
  for(let i=0;i<arms;i++){
    ctx.rotate(Math.PI*2/arms);
    ctx.beginPath();
    if(f.style===0)ctx.ellipse(0,0,r*1.55,r*.26,0,-1.56,1.56);
    else if(f.style===1){ctx.moveTo(r*.52,-r*.52);ctx.lineTo(r,0);ctx.lineTo(r*.52,r*.52);}
    else{
      const bend=f.style===3?r*.72:r*.24;
      ctx.moveTo(r*.24,0);ctx.bezierCurveTo(r*.55,-bend,r*.95,-bend,r,0);
      if(f.style!==3)ctx.quadraticCurveTo(r*.85,bend,r*.24,0);
    }
    ctx.stroke();
  }
  ctx.restore();
}
// Split the actual live drawing, including damaged mounts and procedural fallbacks.
// Each clip is in boss-local space. The health bar and loot never inherit these transforms.
function drawBreakingBoss(b){
  const age=110-bossDying,k=b.kind;
  const ramp=(start,length)=>Math.min(1,Math.max(0,(age-start)/length));
  const split=ramp(30,75),surge=ramp(76,34),pulse=Math.sin(age*.32);
  const x=X(b.x),y=X(b.y);
  function piece(points,dx,dy,angle,scale=1){
    ctx.save();ctx.translate(x+dx*K,y+dy*K);ctx.rotate(angle);ctx.scale(scale,scale);
    ctx.beginPath();
    for(const [u,v] of points)ctx.lineTo(u*K,v*K);
    ctx.closePath();ctx.clip();ctx.translate(-x,-y);
    drawBossBody(b);ctx.restore();
  }
  if(age<30)drawBossBody(b);
  else if(k===2){
    // Eight petals peel away in the same spiral as the failing seed pods.
    for(let i=0;i<8;i++){
      const a=Math.PI/2-i*Math.PI/4,p=ramp(30+i*5,42),d=p*42+surge*23;
      const edge=t=>[100*Math.cos(t),100*Math.sin(t)];
      piece([[0,0],edge(a-.393),edge(a+.393)],Math.cos(a)*d,Math.sin(a)*d,p*.85,1-.32*p);
    }
  }else for(const side of [-1,1]){
    const s=side;
    if(k===0){
      // The keel tears from the bow upwards.
      piece([[0,-90],[5,-24],[-5,0],[4,26],[0,90],[100*s,90],[100*s,-90]],
        s*(split*18+surge*30),split*8,-s*split*.4);
    }else if(k===1){
      // Shoulder pods eject in turn, leaving a collapsing cockpit.
      const p=ramp(s<0?30:46,52);
      piece([[22*s,-70],[90*s,-70],[90*s,70],[22*s,70]],s*p*63,p*p*58-p*44,s*p*1.7);
    }else if(k===3){
      // The two hooked wings fold in, then slingshot outwards.
      const fold=Math.sin(split*Math.PI);
      piece([[0,-80],[90*s,-80],[90*s,80],[0,80]],s*(surge*92-fold*6),-fold*20,s*(fold*.9-surge*1.6),1-fold*.32);
    }else{
      const p=ramp(30,70);
      piece([[20*s,-165],[120*s,-165],[120*s,165],[20*s,165]],s*p*53,p*38,-s*p*.52,1-p*.3);
    }
  }
  if(age>=30&&(k===1||k===4)){
    const w=k===1?22:20;
    piece([[-w,-160],[w,-160],[w,160],[-w,160]],0,k===1?split*25:0,pulse*split*.12,1-surge*.7);
  }
  const r=7+split*11+surge*26+pulse*2;
  ctx.save();ctx.translate(x,y);ctx.scale(K,K);ctx.globalCompositeOperation='lighter';
  const glow=ctx.createRadialGradient(0,0,0,0,0,r);
  glow.addColorStop(0,'#fffde0');glow.addColorStop(.32,DEATH_COLOURS[k]);glow.addColorStop(1,DEATH_COLOURS[k]+'00');
  ctx.fillStyle=glow;ctx.fillRect(-r,-r,2*r,2*r);
  ctx.restore();
}
// Phase two grows around the existing body. The start tick survives repeated hits;
// manually staged phase-two bosses without a start tick use the settled pose.
const PHASE_NAMES=['HULL BREACH','MECH OVERDRIVE','THORN BLOOM','SCYTHES UNFURLED','BROOD FRENZY'];
const PHASE_INK=['#ff994a','#54eaff','#ff83ad','#d7a2ff','#52ffc0'];
function hasPaintedFace(b){
  return (b.kind===2&&IMG.matriarch_body)||(b.kind===3&&IMG.warden_body);
}
function drawPhaseForm(b,front){
  if(front&&hasPaintedFace(b))return;
  const age=b.t-(b.phaseStart??(b.t-90)),k=b.kind;
  const ramp=(delay,duration)=>{
    const p=Math.max(0,Math.min(1,(age-delay)/duration));return p*p*(3-2*p);
  };
  const open=ramp(0,45),wave=ramp(6,64),beat=Math.sin(b.t*.12);
  const ink=PHASE_INK[k];
  ctx.save();ctx.translate(X(b.x),X(b.y));ctx.scale(K,K);ctx.lineJoin='round';
  function glow(x,y,r){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#fffad5');g.addColorStop(.25,ink);g.addColorStop(1,ink+'00');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function outline(fill){
    ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle='#231727';ctx.lineWidth=1.6;ctx.stroke();
  }
  if(!front){
    // Localised sparks, arcs and pollen stay behind the boss and its attack guides.
    if(wave>0&&wave<1&&!bossDying){
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.sin(wave*Math.PI)*.85;
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12+(k>=2?wave*1.6:0),r=(k===4?88:46)+wave*(54+13*(i%3));
        ctx.save();ctx.rotate(a);ctx.translate(r,0);
        if(k<2){
          ctx.fillStyle=ink;ctx.fillRect(-8-i%4*3,0,12+i%4*3,1.4);
        }else glow(0,0,3+i%4);
        ctx.restore();
      }
      ctx.restore();
    }
    if(k===2){
      // Alternating ranks of barbed petals unfold in a travelling spiral.
      for(let i=0;i<12;i++){
        const p=ramp(i*2,34),len=26+p*(i%2?31:42)+beat*2;
        ctx.save();ctx.rotate(i*Math.PI/6+.65*(1-p)+.06*Math.sin(b.t*.055));
        if(IMG.boss_parts){
          bossPart('petal',-13,13,26,len-13);
          ctx.restore();continue;
        }
        const silk=ctx.createLinearGradient(0,18,0,len);
        silk.addColorStop(0,'#411336');silk.addColorStop(.69,'#ae3158');silk.addColorStop(1,'#ffc178');
        ctx.beginPath();ctx.moveTo(-7,16);ctx.quadraticCurveTo(-20,len*.74,4,len);
        ctx.quadraticCurveTo(1,len*.8,11,len*.61);ctx.lineTo(6,16);outline(silk);
        ctx.strokeStyle='#ffae80';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,23);ctx.quadraticCurveTo(-7,len*.68,3,len-3);ctx.stroke();
        glow(0,len-10,4);ctx.restore();
      }
    }
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      if(k===0){
        // Retract the hull covers and telescope three banks of hot radiators.
        for(let j=0;j<3;j++){
          const p=ramp(j*8,29),x=62+p*(35-j*4),y=-43+21*j;
          if(IMG.boss_parts){
            bossPart('vent',52,y-5,x-52,20);
            continue;
          }
          ctx.beginPath();ctx.moveTo(52,y);ctx.lineTo(x,y-6);ctx.lineTo(x-3,y+12);ctx.lineTo(52,y+16);outline('#4c565f');
          ctx.fillStyle='#b7b7aa';ctx.fillRect(x-4,y-4,2,14);
          for(let h=0;h<3;h++){ctx.fillStyle=h===1?'#ffdf7c':'#ff732b';ctx.fillRect(x-22,y+h*4,16,2);}
        }
      }else if(k===1){
        // A pair of forked induction vanes swings up behind each shoulder.
        ctx.translate(31,-6);
        for(let j=0;j<2;j++){
          const p=ramp(j*13,32);
          ctx.save();ctx.rotate(1.8-p*(1.46-j*.55)+beat*.04);
          const h=12+p*(43-7*j);
          if(IMG.boss_parts){
            bossPart('vane',-10,-h,20,h+6);glow(0,-h+4,5+beat);
            ctx.restore();continue;
          }
          ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(-5,-h+9);ctx.lineTo(4,-h);ctx.lineTo(9,-9);ctx.lineTo(5,0);outline('#516175');
          ctx.fillStyle='#afc5cb';ctx.fillRect(-5,-h+10,2,h-10);
          ctx.fillStyle='#111b30';ctx.fillRect(-2,-h+9,6,h-9);
          ctx.fillStyle=ink;ctx.fillRect(0,-h+9,2,h-10);glow(1,-h+8,6+beat);ctx.restore();
        }
      }else if(k===3){
        // Ivory scythes curl out from the back, then flex independently.
        for(let j=0;j<3;j++){
          const p=ramp(j*8,38),bend=8*Math.sin(b.t*.07+j);
          ctx.save();ctx.translate(23,-6+j*7);ctx.rotate(-1.6+p*(.9+j*.56));
          const h=10+55*p;
          if(IMG.warden_body&&IMG.trial_parts){
            // Upper half of the sheet. Bury the tendon behind the painted shell.
            const width=h+8,height=width*.5;
            ctx.imageSmoothingEnabled=true;
            ctx.rotate(.08*Math.sin(b.t*.07+j));
            if(IMG.boss_parts&&j===1)bossPart('blade',-8,-height*.4,width+6,height*1.45);
            else ctx.drawImage(IMG.trial_parts,0,0,512,256,-8,-height*.43,width,height);
            const shadow=ctx.createRadialGradient(7,0,1,7,0,14);
            shadow.addColorStop(0,'#170d20c9');shadow.addColorStop(1,'#170d2000');
            ctx.fillStyle=shadow;ctx.fillRect(-7,-14,28,28);
            ctx.restore();continue;
          }
          const horn=ctx.createLinearGradient(0,-10,0,17);
          horn.addColorStop(0,'#572f54');horn.addColorStop(.5,'#f9deb3');horn.addColorStop(1,'#955478');
          ctx.beginPath();ctx.moveTo(0,-7);ctx.bezierCurveTo(h*.65,-20,h+10,-2,h-4,26+bend);
          ctx.quadraticCurveTo(h-12,-8,0,10);outline(horn);
          ctx.beginPath();ctx.moveTo(0,-4);ctx.quadraticCurveTo(h*.89,-18,h-5,18+bend);
          ctx.strokeStyle='#6a3c5c';ctx.lineWidth=1;ctx.stroke();
          for(let n=1;n<4;n++){
            ctx.beginPath();ctx.moveTo(h*.12*n,-8);ctx.lineTo(h*.12*n+5,3-n);ctx.stroke();
          }
          if(!IMG.warden_body)glow(h*.6,-5,5);
          ctx.restore();
        }
      }else if(k===4){
        // Wing membranes open in sequence from the top of the spine down.
        for(let j=0;j<5;j++){
          const p=ramp(j*7,34),x=40+p*(78-j*3),y=-14+j*14;
          if(IMG.boss_parts){
            const span=x-22;
            ctx.save();ctx.translate(22,y);ctx.rotate(.04*Math.sin(b.t*.12-j));
            bossPart('wing',0,-19,span,64);
            if(j===1||j===4)glow(span*.84,1,4+beat);
            ctx.restore();continue;
          }
          const wing=ctx.createLinearGradient(35,y,x,y);
          wing.addColorStop(0,'#280e23');wing.addColorStop(.76,'#862e45');wing.addColorStop(1,'#f5aa76');
          ctx.beginPath();ctx.moveTo(22,y);ctx.quadraticCurveTo(x-8,y-40,x,y+10+beat*3);
          ctx.quadraticCurveTo(x-22,y-2,48,y+44);outline(wing);
          ctx.strokeStyle='#ffbd90';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(48,y);ctx.quadraticCurveTo(x-12,y-24,x-2,y+6);ctx.stroke();
          ctx.beginPath();ctx.moveTo(x-5,y+1);ctx.quadraticCurveTo(x-30,y-12,54,y+30);
          ctx.strokeStyle='#ef937a';ctx.lineWidth=1;ctx.stroke();
          glow(x-10,y-2,6+beat);
        }
      }
      ctx.restore();
    }
  }else{
    ctx.globalAlpha*=open;
    if(k===0){
      const gap=5+open*6;
      for(const side of [-1,1]){
        if(IMG.boss_parts){
          ctx.save();ctx.translate(side*gap,0);ctx.rotate(Math.PI/2);
          bossPart('vent',-22,-4,43,8);ctx.restore();continue;
        }
        ctx.fillStyle='#352324';ctx.fillRect(side*gap-3,-23,6,43);
        for(let i=0;i<7;i++){ctx.fillStyle=i%2?'#ffc651':ink;ctx.fillRect(side*gap-2,-22+6*i,4,4);}
      }
      glow(0,0,14+beat*3);
    }else if(k===1){
      for(const s of [-1,1]){
        if(IMG.boss_parts){
          ctx.save();ctx.scale(s,1);ctx.translate(0,5);ctx.rotate(1.12);
          bossPart('vane',-4,-27,8,29);ctx.restore();continue;
        }
        ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,5);ctx.lineTo(15*s,-7);ctx.lineTo(24*s,-7);ctx.stroke();
      }
      glow(0,4,9+beat);
    }else if(k===4){
      for(const y of [4,45,99]){
        ctx.globalAlpha=ramp(y*.3,22)*.6;
        glow(0,y,5+2*Math.sin(b.t*.12-y));
      }
    }else{
      // The central eye opens vertically on the flower and horizontally on the Warden.
      ctx.save();ctx.rotate(k===2?Math.PI/2:0);
      ctx.beginPath();ctx.ellipse(0,0,5*open,12,0,0,Math.PI*2);outline(ink);
      ctx.fillStyle='#27102a';ctx.beginPath();ctx.ellipse(0,0,2,8,0,0,Math.PI*2);ctx.fill();
      glow(-1,-4,3);ctx.restore();
    }
    if(age>0&&age<46&&!bossDying)glow(0,0,4+Math.sin(age*Math.PI/46)*27);
  }
  ctx.restore();
}
function drawBossBody(b){
  if(b.phase===2)drawPhaseForm(b,false);
  const illustrated=!b.mother&&!b.mech&&IMG.battleship_hull;
  const mechArt=b.kind===1&&IMG.mech_body;
  const motherArt=b.mother&&IMG.mothership_body;
  const im=b.mother?IMG.boss_mothership:b.mech?((b.fireFlash>0?IMG.boss_mech_fire:IMG.boss_mech)||IMG.boss_mech||IMG.boss_mech_fire):IMG.boss_battleship;if(b.kind===2||b.kind===3){drawCampaignBoss(b);}else if(motherArt){drawMothershipArt(b);}else if(mechArt){drawMechArt(b);}else if(illustrated){drawBattleshipHull(b);}else if(im){ctx.drawImage(im,X(b.x)-im.width/2,X(b.y)-im.height/2);}
  else if(b.mother){drawMothershipFallback(b);}
  else if(b.mech){drawMechFallback(b);}
  else{ctx.fillStyle='#a03030';ctx.fillRect(X(b.x)-140,X(b.y)-100,280,200);}
  for(const tu of b.turrets){
    if(b.kind===2){
      if(IMG.mothership_body)drawMothershipBay(b,tu);
      else if(tu.hp>0){
        ctx.fillStyle='#913052';ctx.beginPath();ctx.ellipse(X(b.x+tu.dx),X(b.y+tu.dy),X(13),X(15),0,0,Math.PI*2);ctx.fill();
        organLight(b.x+tu.dx,b.y+tu.dy,.9);
      }
      continue;
    }
    if(motherArt){drawMothershipBay(b,tu);continue;}if(illustrated){drawBattleshipTurret(b,tu);continue;}if(b.mother){const x=b.x+tu.dx,y=b.y+tu.dy;bevel(x-12,y-10,24,20,true);ctx.fillStyle=tu.hp<=0?C.s0:(tu.ct<=30&&!bossDying?C.yellow:C.cyan);ctx.fillRect(X(x-8),X(y-6),X(16),X(12));continue;}if(tu.hp<=0){ctx.fillStyle='#201010';ctx.beginPath();ctx.arc(X(b.x+tu.dx),X(b.y+tu.dy),12,0,6.283);ctx.fill();continue;}
    const hot=tu.ct<25;ctx.fillStyle='#3a1418';ctx.beginPath();ctx.arc(X(b.x+tu.dx),X(b.y+tu.dy),16,0,6.283);ctx.fill();
    ctx.fillStyle=hot?C.magenta:'#c04050';ctx.beginPath();ctx.arc(X(b.x+tu.dx),X(b.y+tu.dy),10,0,6.283);ctx.fill();ctx.fillStyle=C.white;ctx.fillRect(X(b.x+tu.dx)-3,X(b.y+tu.dy)-3,6,6);}
  if(b.flash>0&&(b.kind===2||b.kind===3||motherArt||mechArt||illustrated||im)){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.25;if(b.kind===2||b.kind===3)drawCampaignBoss(b,false);else if(motherArt)drawMothershipArt(b);else if(mechArt)drawMechArt(b);else if(illustrated)drawBattleshipHull(b);else ctx.drawImage(im,X(b.x)-im.width/2,X(b.y)-im.height/2);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
  if(b.kind!==2&&b.kind!==3&&!motherArt&&!mechArt&&!illustrated&&b.phase===2&&!bossDying&&t%30<15){ctx.globalAlpha=0.25;ctx.fillStyle=C.red;ctx.fillRect(X(b.x)-60,X(b.y)-40,120,80);ctx.globalAlpha=1;}
  if(b.phase===2)drawPhaseForm(b,true);
}
// Boss weapons share the normal hostile-shot simulation. The origin is visual only.
const BOSS_INK={turret:'#ff5944',bow:'#ffa126',sweep:'#ffe45c',rail:'#49caff',
  seed:'#ff6094',fang:'#df91ff',brood:'#53ffc6'};
function launchBossShot(weapon,s){
  s.weapon=weapon;s.ox=s.x;s.oy=s.y;
  eshots.push(s);
}
// Local +Y follows flight. The bright centre marks the damaging point.
// Source bounds and hot centres in the original 1254 square painting.
const BOSS_BOLTS={
  turret:[78,0,284,384,221,276,16],
  bow:[503,0,245,398,627,275,15],
  sweep:[948,0,174,398,1035,267,10],
  rail:[111,401,217,402,220,670,13],
  fang:[500,408,240,396,605,656,15],
  brood:[894,411,292,398,1036,665,17]
};
function paintedBossShot(w,d){
  const art=IMG.boss_ordnance,cell=BOSS_BOLTS[w];
  if(!art||!cell)return false;
  const [x,y,width,height,cx,cy,size]=cell,k=art.width/1254,scale=size/width;
  ctx.imageSmoothingEnabled=true;
  if(d<23&&!reduceEffects){
    const col=w==='rail'?1:w==='brood'?2:0;
    const radius=10+d*.53;
    ctx.save();ctx.translate(0,-d);ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha*=(1-d/23)*(w==='bow'||w==='rail' ? .26 : .8);
    ctx.drawImage(art,(col*410+17)*k,835*k,395*k,390*k,-radius,-radius,2*radius,2*radius);
    ctx.restore();
  }
  ctx.drawImage(art,x*k,y*k,width*k,height*k,(x-cx)*scale,(y-cy)*scale,size,height*scale);
  return true;
}
function drawBossShot(s){
  const w=s.weapon,ink=BOSS_INK[w],a=Math.atan2(s.vy,s.vx)-Math.PI/2;
  const d=Math.hypot(s.x-s.ox,s.y-s.oy),pulse=Math.sin(t*.28+s.ox);
  ctx.save();ctx.translate(s.x*K,s.y*K);ctx.scale(K,K);ctx.rotate(a);
  ctx.lineJoin='round';ctx.lineCap='round';
  if(paintedBossShot(w,d)){ctx.restore();return;}
  if(w==='seed'&&IMG.ordnance){
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(IMG.ordnance,305,242,148,261,-6,-9,12,19);
    ctx.restore();return;
  }
  // Short-lived muzzle effects stay at the actual launch point.
  if(d<23){
    ctx.save();ctx.translate(0,-d);ctx.globalAlpha=(1-d/23)*.85;
    ctx.globalCompositeOperation='lighter';ctx.strokeStyle=ink;ctx.lineWidth=1.6;
    const r=3+d*.5;
    ctx.beginPath();
    if(w==='rail'){ctx.moveTo(-r,-3);ctx.lineTo(0,2);ctx.lineTo(r,-3);}
    else if(w==='fang'){ctx.moveTo(-r,-r);ctx.quadraticCurveTo(0,r,r,-r);}
    else if(w==='seed'||w==='brood')ctx.ellipse(0,0,r*.75,r,w==='seed' ? .65 : 0,0,Math.PI*2);
    else{ctx.moveTo(-r,0);ctx.lineTo(r,0);ctx.moveTo(0,-r*.45);ctx.lineTo(0,r*.45);}
    ctx.stroke();ctx.restore();
  }
  const tail=Math.min(d,18),dark='#210f27';
  ctx.save();ctx.globalAlpha=.4;ctx.fillStyle=ink;
  ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(0,-tail);ctx.lineTo(4,0);ctx.fill();
  ctx.beginPath();ctx.arc(0,0,6.4+pulse*.6,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.strokeStyle=dark;ctx.lineWidth=1.6;ctx.fillStyle=ink;ctx.beginPath();
  if(w==='rail'){
    ctx.rect(-2.8,-6,5.6,11);
  }else if(w==='bow'||w==='sweep'){
    ctx.moveTo(0,5);ctx.lineTo(-5,-3);ctx.lineTo(0,-1);ctx.lineTo(5,-3);ctx.closePath();
  }else if(w==='seed'){
    ctx.moveTo(0,-7);ctx.bezierCurveTo(9,0,3,5,0,5);ctx.bezierCurveTo(-3,5,-9,0,0,-7);
  }else if(w==='fang'){
    ctx.moveTo(-5,-6);ctx.quadraticCurveTo(8,-4,0,7);ctx.quadraticCurveTo(-3,1,-5,-6);
  }else ctx.arc(0,0,w==='turret'?4:4.7,0,Math.PI*2);
  ctx.stroke();ctx.fill();
  ctx.strokeStyle=ink;ctx.lineWidth=1.2;
  if(w==='rail'||w==='fang'||w==='brood'){
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(side*3,1);
      if(w==='brood')ctx.quadraticCurveTo(side*(9+pulse),-5,side*2,-tail);
      else ctx.lineTo(side*(w==='rail'?3:6),-tail*.7);
      ctx.stroke();
    }
  }
  ctx.fillStyle='#fffde7';ctx.beginPath();
  ctx.ellipse(0,0,w==='fang'?1.65:1.9,w==='rail'?4:2.1,0,0,Math.PI*2);ctx.fill();
  if(w==='seed'||w==='brood'){
    ctx.strokeStyle='#fff4be';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(0,0,6,2.5,t*.09+s.ox,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
}
// Dashed guides cannot be mistaken for a continuous damaging beam.
function bossGuide(x,y,a,length,charge,ink){
  ctx.save();ctx.translate(x*K,y*K);ctx.scale(K,K);ctx.rotate(a-Math.PI/2);
  ctx.strokeStyle=ink;ctx.globalAlpha=.45+.5*charge;ctx.lineWidth=1.25;
  ctx.setLineDash([4,4]);ctx.lineDashOffset=-charge*16;
  ctx.beginPath();ctx.moveTo(0,6);ctx.lineTo(0,length);ctx.stroke();
  ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(-3,length-4);
  ctx.lineTo(0,length);ctx.lineTo(3,length-4);ctx.stroke();ctx.restore();
}
function drawBossGuides(b){
  if(bossDying||b.y<b.ty)return;
  const down=Math.PI/2;
  if(b.kind===0){
    for(const tu of b.turrets)if(tu.hp>0&&tu.ct<=25){
      const x=b.x+tu.dx,y=b.y+tu.dy,q=1-tu.ct/25;
      bossGuide(x,y,Math.atan2(ship.y-y,ship.x-x),20+20*q,q,BOSS_INK.turret);
    }
    if(b.volT<=30){
      const q=1-b.volT/30,n=bowHalf(b);
      for(let i=-n;i<=n;i++)bossGuide(b.x,b.y+70,down+i*.22,30+22*q,q,BOSS_INK.bow);
    }
    if(sweepReady(b,16-b.t%16))for(const sx of sweepXs(Math.floor(b.t/16)+1))bossGuide(sx,b.y+40,down,24,b.t%16/16,BOSS_INK.sweep);
  }else if(b.kind===1&&b.fireT<=45&&b.aimX!==undefined){
    const q=1-b.fireT/45;
    for(const dx of [-40,40]){
      const x=b.x+dx,y=b.y+18,a=Math.atan2(b.aimY-y,b.aimX-x);
      for(let i=-railSpread(b);i<=railSpread(b);i++)bossGuide(x,y,a+i*.16,38+34*q,q,BOSS_INK.rail);
    }
  }else if(b.kind===2&&b.fireT<=45&&b.aimX!==undefined){
    const a=Math.atan2(b.aimY-b.y,b.aimX-b.x),q=1-b.fireT/45;
    if(IMG.ordnance)return; // Painted buds below mark the same five bearings.
    for(let j=-2;j<=2;j++)bossGuide(b.x,b.y+26,a+j*.25,31+22*q,q,BOSS_INK.seed);
  }else if(b.mother&&b.volT<=45&&b.gap!==undefined){
    const q=1-b.volT/45;
    for(let i=0;i<8;i++){
      if(i===b.gap||i===b.gap+1)continue;
      const x=PX+32+i*(PW-64)/7,y=b.y+135;
      ctx.save();ctx.globalAlpha=.22+.5*q;ctx.strokeStyle=BOSS_INK.brood;ctx.lineWidth=X(1);
      ctx.beginPath();ctx.moveTo(X(b.x),X(y-12));ctx.quadraticCurveTo(X(x),X(y-38-8*q),X(x),X(y));ctx.stroke();ctx.restore();
      bossGuide(x,y,down,22+28*q,q,BOSS_INK.brood);
    }
  }
}
// The warning and descent use the existing simulation clocks. No extra combat state.
const ARRIVAL_INK=['#ffb650','#70dcff','#ff93b0','#d2a0ff','#6affcb'];
const arrivalRamp=v=>Math.max(0,Math.min(1,v));
function drawBossIntro(){
  const k=campaignBossKind(),ink=ARRIVAL_INK[k],age=150-bossWarn;
  const open=arrivalRamp(Math.min(age+1,bossWarn)/18),centre=LW/2;
  const art=[IMG.battleship_hull,IMG.mech_body,IMG.matriarch_body,IMG.warden_body,IMG.mothership_body][k];
  const width=PW*open,left=centre-width/2;
  ctx.save();ctx.beginPath();ctx.rect(X(left),X(48),X(width),X(104));ctx.clip();
  ctx.fillStyle='#080b14';ctx.fillRect(X(PX),X(48),X(PW),X(104));
  if(art){
    const w=(k===4?315:260)+age*.3,h=w*art.height/art.width;
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(art,X(PX+103-w/2),X(100-h/2+12*Math.sin(age*.022)),X(w),X(h));
  }else{
    // Keep the warning readable while the deferred portraits load.
    ctx.strokeStyle=ink;ctx.lineWidth=X(2);
    for(let i=0;i<=3;i++){
      ctx.beginPath();ctx.arc(X(PX+90),X(100),X(12+i*11),age*.04+i,age*.04+i+5);ctx.stroke();
    }
  }
  const shade=ctx.createLinearGradient(X(PX+65),0,X(PX+215),0);
  shade.addColorStop(0,'#070a1300');shade.addColorStop(1,'#070a13fc');
  ctx.fillStyle=shade;ctx.fillRect(X(PX),X(48),X(PW),X(104));
  ctx.fillStyle=ink;
  for(const y of [48,150])ctx.fillRect(X(PX),X(y),X(PW),X(2));
  for(let i=0;i<10;i++){
    ctx.globalAlpha=age>=15*i?1:.18;
    ctx.fillRect(X(PX+237+i*17),X(128),X(13),X(2));
  }
  ctx.globalAlpha=1;
  txt('INCOMING / 0'+(k+1),PX+319,69,ink,11,'center');
  txt(CAMPAIGN_BOSSES[k],PX+319,93,'#fff4dd',17,'center');
  ctx.restore();
}
function drawBossArrival(b){
  const k=b.kind,ink=ARRIVAL_INK[k],p=arrivalProgress(b);
  const fade=arrivalRamp((1-p)*7),rise=arrivalRamp(p*6),a=b.t*.04;
  let x=0,y=b.y-b.ty,angle=0,size=1;
  ctx.save();ctx.translate(X(b.x),X(b.ty));ctx.scale(K,K);
  ctx.save();ctx.globalAlpha=rise*fade;ctx.lineCap='round';
  function arc(rx,ry,start,end,line){
    ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,start,end);ctx.lineWidth=line;ctx.strokeStyle=ink;ctx.stroke();
  }
  if(IMG.arrival){
    ctx.imageSmoothingEnabled=true;
    const sheet=IMG.arrival;
    if(k===0){
      y+=Math.sin(p*Math.PI)*20;
      const gap=8+220*arrivalRamp((p-.14)/.76);
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);
        ctx.drawImage(sheet,38,35,440,437,gap,-104,228,206);
        ctx.globalCompositeOperation='lighter';
        if(IMG.detonation){
          const frame=1+Math.floor(b.t/4)%2;
          ctx.drawImage(IMG.detonation,frame*320,0,320,320,22,y+15,34,78+9*Math.sin(a*4));
        }else ctx.drawImage(THRUST_LIGHT,22,y+20,34,62);
        ctx.restore();
      }
    }else if(k===1){
      const drop=arrivalRamp((p-MECH_DROP)/(MECH_LAND-MECH_DROP)),impact=arrivalRamp((p-MECH_LAND)/(1-MECH_LAND));
      y=-148*(1-drop*drop)+Math.sin(impact*Math.PI*2)*11*(1-impact);
      size=.65+.35*drop;
      // Rails close before the feet descend. Rejoin the original image at lock.
      const slide=reduceEffects?0:36*(1-arrivalRamp((p-.06)/(PAD_LOCK-.06)))**2;
      if(slide){
        ctx.drawImage(sheet,526,8,243,474,-80-slide,-62,80,156);
        ctx.drawImage(sheet,769,8,243,474,slide,-62,80,156);
      }else ctx.drawImage(sheet,526,8,486,474,-80,-62,160,156);
      if(impact>0){
        const r=80+155*impact;
        ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=1-impact;
        ctx.drawImage(sheet,1024,512,512,512,-r,16-r,2*r,2*r);
      }
    }else if(k===2){
      y=-88*(1-p)**2;size=.16+.84*Math.sin(p*Math.PI/2);angle=-2*(1-p)**2;
      ctx.translate(0,y);ctx.rotate(angle);
      for(let i=0;i<12;i++){
        ctx.rotate(Math.PI/6);
        const length=(45+79*p)*(i%2 ? .79 : 1)+4*Math.sin(a+i);
        ctx.drawImage(sheet,1138,4,286,492,-24,-length,48,length);
      }
    }else if(k===3){
      x=128*Math.sin(3*Math.PI*p)*(1-p);y=-88*(1-p);angle=(1-p)*Math.cos(p*Math.PI*3)*.65;
      // Bend each tendon along its moving centreline, keeping its ends attached.
      for(const side of [-1,1])for(let j=0;j<3;j++){
        const ax=side*228,ay=j*76-72,dx=x-ax;
        const bow=(1-p)*55*Math.sin(a+j+side);
        let last=ay;
        for(let i=1;i<=24;i++){
          const u=i/24,next=ay+(y-ay)*u+bow*Math.sin(Math.PI*u);
          ctx.save();ctx.translate(ax+dx*(i-1)/24,last);ctx.rotate(Math.atan2(next-last,dx/24));
          ctx.drawImage(sheet,16+20*(i-1),688,21,132,0,-9,Math.hypot(dx/24,next-last)+1,18);
          ctx.restore();last=next;
        }
      }
    }else{
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);
        for(let i=0;i<6;i++){
          const v=i*42-116,tip=8+182*p+10*Math.sin(i+a)+13*Math.cos(i*.86);
          ctx.drawImage(sheet,519,650,499,254,tip,v,247-tip,74+9*Math.sin(i));
        }
        ctx.restore();
      }
    }
  }else if(k===0){
    // Blast doors slide back and the hull brakes on paired plumes.
    y+=Math.sin(p*Math.PI)*20;
    const gap=86+140*arrivalRamp((p-.5)*2);
    for(const s of [-1,1]){
      ctx.save();ctx.scale(s,1);
      for(let i=0;i<6;i++){
        const v=-66+i*23;
        const steel=ctx.createLinearGradient(0,v,0,v+22);
        steel.addColorStop(0,'#647582');steel.addColorStop(.35,'#2c3744');steel.addColorStop(1,'#0a1119');
        ctx.fillStyle=steel;ctx.fillRect(gap,v,140,22);
        ctx.fillStyle='#0a1016';ctx.fillRect(gap+12,v+7,40,9);
        for(let j=0;j<6;j++)ctx.fillRect(gap+64+j*10,v+7,5,12);
        ctx.fillStyle='#485260';ctx.fillRect(gap+3,v+2,134,3);
        ctx.fillStyle=ink;ctx.fillRect(gap+3,v+8,3,8);
        for(let j=0;j<4;j++)ctx.fillRect(gap+14+j*9,v+10,5,3);
      }
      const len=24+7*Math.sin(a*6+s);
      const flame=ctx.createLinearGradient(0,y+40,0,y+40+len);
      flame.addColorStop(0,'#fffbd3');flame.addColorStop(.4,ink);flame.addColorStop(1,'#ff581000');
      ctx.fillStyle=flame;ctx.beginPath();ctx.moveTo(32,y+36);ctx.lineTo(39,y+40+len);ctx.lineTo(46,y+36);ctx.fill();
      ctx.restore();
    }
  }else if(k===1){
    // Lock onto the landing pad, drop, compress the legs and rebound.
    const drop=arrivalRamp((p-MECH_DROP)/(MECH_LAND-MECH_DROP)),impact=arrivalRamp((p-MECH_LAND)/(1-MECH_LAND));
    y=-148*(1-drop*drop)+Math.sin(impact*Math.PI*2)*11*(1-impact);
    size=.65+.35*drop;
    for(let i=0;i<4;i++){
      const start=i*Math.PI/2+a*.4;
      arc(80-27*drop,80-27*drop,start,start+1.12,2);
    }
    if(drop>0&&drop<1)for(const side of [-1,1]){
      const jet=ctx.createLinearGradient(0,y,0,y-66);
      jet.addColorStop(0,'#ffffff');jet.addColorStop(.3,ink);jet.addColorStop(1,'#349fff00');
      ctx.fillStyle=jet;ctx.beginPath();ctx.moveTo(side*32-6,y);ctx.lineTo(side*32,y-66);ctx.lineTo(side*32+6,y);ctx.fill();
    }
    if(impact>0){
      arc(52+impact*108,52+impact*108,0,Math.PI*2,3-2*impact);
      for(let i=0;i<28;i++){
        const r=50+impact*(70+i%5*12);
        ctx.fillStyle=i%2?ink:'#fff5d7';ctx.fillRect(Math.cos(i*2.4)*r,Math.sin(i*2.4)*r*.64,3,2);
      }
    }
  }else if(k===2){
    // The flower turns out of a rosette with a spiral of pollen.
    y=-88*(1-p)**2;size=.16+.84*Math.sin(p*Math.PI/2);angle=-2*(1-p)**2;
    ctx.translate(0,y);ctx.rotate(angle);
    const petal=ctx.createLinearGradient(0,0,0,24+80*p);
    petal.addColorStop(0,'#ffbc60');petal.addColorStop(.48,'#b6406bbb');petal.addColorStop(1,'#58144533');
    for(let i=0;i<10;i++){
      ctx.rotate(Math.PI/5);
      const length=24+80*p,spread=6+Math.sin(p*Math.PI)*16;
      ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-spread,length*.4,-spread,length*.7,0,length);
      ctx.bezierCurveTo(spread,length*.7,spread,length*.4,0,0);
      ctx.fillStyle=petal;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1.2;ctx.stroke();
      ctx.fillStyle='#ffdb81';ctx.beginPath();ctx.arc(0,length+9+6*Math.sin(a+i),2,0,Math.PI*2);ctx.fill();
    }
  }else if(k===3){
    // Sweep across the arena, pulling cords taut from alternate walls.
    x=128*Math.sin(3*Math.PI*p)*(1-p);y=-88*(1-p);angle=(1-p)*Math.cos(p*Math.PI*3)*.65;
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const anchor=s*225,v=j*44-67;
      ctx.beginPath();ctx.moveTo(anchor,v);
      ctx.bezierCurveTo(anchor*.6,v+60*Math.sin(a+j),x+s*95,y+85*Math.cos(a+j),x,y);
      for(const [w,col] of [[9,'#241328'],[6,'#86496b'],[2,ink]]){
        ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke();
      }
    }
  }else{
    // A ribbed membrane parts around the emerging brood ship.
    for(const s of [-1,1])for(let i=0;i<9;i++){
      const v=i*29-100,tip=s*(12+185*p+9*Math.sin(i+a)+17*Math.cos(i*.86));
      ctx.beginPath();ctx.moveTo(s*230,v-25);
      ctx.bezierCurveTo(s*185,v-32,tip,v-24,tip,v+15);
      ctx.quadraticCurveTo(tip+s*32,v-10,s*230,v+15);
      const rib=ctx.createLinearGradient(tip,v,s*230,v-25);
      rib.addColorStop(0,'#efd1a2');rib.addColorStop(.12,'#b36657');rib.addColorStop(.42,'#60213be6');rib.addColorStop(1,'#230d1d77');
      ctx.fillStyle=rib;ctx.fill();ctx.strokeStyle='#be7966';ctx.lineWidth=1.4;ctx.stroke();
      ctx.beginPath();ctx.moveTo(tip,v+12);ctx.quadraticCurveTo(tip+s*14,v-19,s*226,v-15);
      ctx.strokeStyle='#f0b98c99';ctx.lineWidth=2.5;ctx.stroke();
      ctx.fillStyle=ink;ctx.beginPath();ctx.arc(tip,v+13,2.6,0,Math.PI*2);ctx.fill();
    }
  }
  ctx.restore();
  if(k===4){
    // Settle below the warning strip before the ribs finish withdrawing.
    const descent=arrivalRamp(p/.67);
    y=-268*(1-descent*descent*(3-2*descent));
  }
  ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);
  // The projected shadow follows the actual entrance pose and meets the flight pass at p=1.
  castFlightShadow(BOSS_MASKS[k],0,k===1?7:0,22+18*(1-p),0,.73*p);
  ctx.scale(1/K,1/K);ctx.translate(-X(b.x),-X(b.y));drawBossBody(b);ctx.restore();
}
function drawHullGuard(b){
  const left=standLeft(b);if(!left)return;
  const k=b.kind,ink=PHASE_INK[k],age=b.t-b.phaseStart;
  const close=reduceEffects?1:Math.min(1,(age+1)/12,left/12);
  ctx.save();ctx.translate(X(b.x),X(b.y));ctx.scale(K,K);
  if(IMG.boss_parts){
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);ctx.globalAlpha=close;
      if(k===0){
        // Sliding exhaust shutters.
        ctx.translate((1-close)*28,0);
        for(let i=0;i<3;i++)bossPart('vent',0,-22+i*14,34,18);
      }else if(k===1){
        ctx.translate(22+(1-close)*20,4);ctx.rotate(.32*close);
        bossPart('vane',-8,-35,16,63);
      }else if(k===2){
        ctx.translate(12,18);ctx.rotate(.95*(1-close)-.21);
        bossPart('petal',-12,-48,22,52);
      }else if(k===3){
        ctx.translate(25,15);ctx.rotate(-.62*close);
        bossPart('blade',-32,-34,54,44);
      }else{
        ctx.translate(1+(1-close)*32,-10);ctx.rotate(.14);
        bossPart('wing',-2,-32,54,78);
      }
      ctx.restore();
    }
  }
  // A bright rim remains readable with the parts sheet disabled.
  const rx=[84,58,59,62,100][k],ry=[63,41,43,44,78][k];
  ctx.save();ctx.scale(rx,ry);ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=close*(k===1?.92:.65);
  const g=ctx.createRadialGradient(0,0,.25,0,0,1);
  g.addColorStop(0,ink+'12');g.addColorStop(.83,ink+'21');
  g.addColorStop(.97,ink+'ac');g.addColorStop(1,ink+'00');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  const d=b.deflect;
  if(d&&!reduceEffects&&b.t-d.tick<10){
    const f=(b.t-d.tick)/10;
    ctx.globalAlpha=1-f;ctx.strokeStyle='#fff7ce';ctx.lineWidth=1.7;
    for(const sign of [-1,1]){
      ctx.beginPath();ctx.moveTo(d.x+sign*18*f,d.y+10*f);
      ctx.lineTo(d.x+sign*(18*f+7),d.y+10*f+6);ctx.stroke();
    }
  }
  ctx.restore();
}
function drawBoss(){
  if(bossWarn>0)drawBossIntro();
  if(!boss)return;const b=boss;
  if(bossDying)drawBreakingBoss(b);else if(b.y<b.ty)drawBossArrival(b);else drawBossBody(b);
  drawHullGuard(b);
  drawBossGuides(b);
  // Telegraph existing attacks without changing their timers.
  if(!b.mother&&!b.mech&&!bossDying&&b.y>=b.ty){ctx.save();
    if(b.volT<=30){const r=5+b.volT/3;ctx.strokeStyle=C.cyan;ctx.lineWidth=X(1);ctx.beginPath();ctx.arc(X(b.x),X(b.y+70),X(r),0,Math.PI*2);ctx.stroke();}
    if(b.phase===2){const sx=PX+((Math.floor(b.t/16)+1)*38)%PW;const sy=b.y+40;ctx.fillStyle=C.yellow;ctx.beginPath();ctx.moveTo(X(sx-5),X(sy-12));ctx.lineTo(X(sx+5),X(sy-12));ctx.lineTo(X(sx),X(sy-5));ctx.closePath();ctx.fill();}
    ctx.restore();}
  if(b.kind===1&&!bossDying&&b.y>=b.ty&&b.fireT<=45&&b.aimX!==undefined){ctx.save();
    ctx.strokeStyle=C.yellow;ctx.lineWidth=X(1);ctx.setLineDash([X(3),X(4)]);ctx.beginPath();
    for(const dx of [-40,40]){ctx.moveTo(X(b.x+dx),X(b.y+18));ctx.lineTo(X(b.aimX),X(b.aimY));}ctx.stroke();ctx.setLineDash([]);
    ctx.strokeRect(X(b.aimX-10),X(b.aimY-10),X(20),X(20));ctx.restore();}
  if(b.mother&&!bossDying){
    if(b.y>=b.ty&&b.volT<=45&&b.gap!==undefined){const spacing=(PW-64)/7;ctx.save();ctx.strokeStyle=C.cyan;ctx.lineWidth=X(2);
      const centre=PX+32+(b.gap+0.5)*spacing,top=b.y+138;
      ctx.fillStyle='rgba(4,23,30,.89)';
      ctx.fillRect(X(centre-0.85*spacing),X(top),X(spacing*1.7),X(15));
      ctx.strokeRect(X(centre-0.85*spacing),X(top),X(spacing*1.7),X(15));
      txt('GAP',centre,top+2,C.white,15,'center');ctx.restore();}}
}
function drawMechFallback(b){
  // Keep the Mech legible when both sprites fail to load.
  for(const dx of [-38,26]){bevel(b.x+dx,b.y+12,12,24,false);bevel(b.x+dx-3,b.y+30,18,8,true);}
  bevel(b.x-32,b.y-26,64,48,false);bevel(b.x-50,b.y-12,18,34,true);bevel(b.x+32,b.y-12,18,34,true);
  ctx.fillStyle=b.fireFlash>0?C.white:C.cyan;ctx.fillRect(X(b.x-12),X(b.y-12),X(24),X(6));
  for(const dx of [-43,37]){ctx.fillStyle=b.fireT<=45?C.yellow:C.dim;ctx.fillRect(X(b.x+dx),X(b.y+16),X(6),X(8));}
}
function drawMothershipFallback(b){
  bevel(b.x-28,b.y-142,56,284,false);bevel(b.x-96,b.y-92,32,208,false);bevel(b.x+64,b.y-92,32,208,false);
  for(const dy of [-54,16,76])bevel(b.x-80,b.y+dy,160,16,false);
  ctx.fillStyle=C.orange;ctx.fillRect(X(b.x-8),X(b.y-100),X(16),X(180));
}

const wardenShotX=(lane,j)=>PX+PW*(lane+(campaignLoop ? .2:.35)+j*.3)/3;
const wardenFangs=()=>campaignLoop?3:2;
function updateCampaignBoss(b){
  if(b.recoil>0)b.recoil--;
  b.x=LW/2+Math.sin(b.t*0.012)*(b.kind===2?65:110);b.fireT--;
  if(b.kind===2)for(const pod of b.turrets)pod.ct=b.fireT;
  if(b.fireT===45){b.aimX=ship.x;b.aimY=ship.y;}
  if(b.fireT<=0){
    if(b.kind===2){const a=Math.atan2(b.aimY-b.y,b.aimX-b.x);for(let j=-2;j<=2;j++)launchBossShot('seed',{x:b.x,y:b.y+26,vx:Math.cos(a+j*0.25)*1.7,vy:Math.sin(a+j*0.25)*1.7,ground:true,bio:true});
      // The surviving pods launch alternately, then together after half hull.
      const pods=b.turrets.filter(p=>p.hp>0);
      if(b.phase===1&&pods.length===2)pods.splice((b.salvo||0)%2,1);
      for(const pod of pods){
        if(enemies.length>=4)break;
        enemies.push({k:5,x:b.x+pod.dx,y:b.y+pod.dy+6,hp:Math.ceil(4*(1+campaignLoop*.25)),t:0,
          ph:pod.dx<0?Math.PI:0,...(campaignLoop?{ct:72,aim:Math.PI/2}:{})});
      }
      b.salvo=(b.salvo||0)+1;
    }else{const gap=(b.salvo||0)%3;for(let lane=0;lane<3;lane++){if(lane===gap)continue;for(let j=0;j<wardenFangs();j++)launchBossShot('fang',{x:wardenShotX(lane,j),y:b.y+30,vx:0,vy:2,ground:true,bio:true});}b.salvo=(b.salvo||0)+1;}
    b.recoil=12;b.fireT=b.phase===2?130:180;SFX.plasma();
  }
}
// A hinged pair of ivory hooks on the Warden, two pairs of sepals on the flower.
function drawBossJaws(b,charge,hit,kick){
  const hook=b.kind===3;
  for(const side of [-1,1])for(let j=0;j<(hook?1:2);j++){
    const sway=Math.sin(b.t*.075+side*.55+j)*.18;
    ctx.save();ctx.translate(X(side*(hook?24:9+j*9)),X(hook?3:13-j*4));ctx.scale(side,1);
    ctx.rotate(sway+hit*.85+kick*.55+(hook ? .28:-j*.46)-charge*(hook?1:.8));
    ctx.beginPath();ctx.moveTo(X(-3),0);
    ctx.bezierCurveTo(X(8),X(-5),X(14),X(17),X(hook?-5:3),X(hook?30:23));
    ctx.quadraticCurveTo(X(hook?4:-5),X(11),X(-3),0);
    ctx.fillStyle=hook?'#b99a81':'#883764';ctx.fill();ctx.strokeStyle='#301525';ctx.lineWidth=X(1.3);ctx.stroke();
    ctx.beginPath();ctx.moveTo(X(1),X(1));ctx.quadraticCurveTo(X(10),X(7),X(3),X(18));
    ctx.strokeStyle=hook?'#fff1ce':'#ef9971';ctx.lineWidth=X(1);ctx.stroke();
    organLight(3,7,charge);
    ctx.restore();
  }
}
function drawBossWarning(b,charge){
  ctx.save();ctx.translate(X(b.x),X(b.y));ctx.strokeStyle='#ffb16c';ctx.lineWidth=X(1.5);
  if(b.kind===2){
    ctx.translate(0,X(26));
    if(b.aimX!==undefined)ctx.rotate(Math.atan2(b.aimY-b.y,b.aimX-b.x)-Math.PI/2);
    for(let j=-2;j<=2;j++){
      const r=8+charge*15;
      if(IMG.ordnance){
        ctx.save();ctx.rotate(j*.25);ctx.scale(K,K);ctx.imageSmoothingEnabled=true;
        // Ghost thorns extend outwards along each firing line before release.
        ctx.globalCompositeOperation='lighter';
        ctx.globalAlpha*=.38+.4*charge;
        ctx.drawImage(IMG.ordnance,305,242,148,261,-3,8,6,23+22*charge);
        ctx.restore();
      }else organLight(-Math.sin(j*.25)*r,Math.cos(j*.25)*r,charge);
    }
  }else{
    for(let lane=0;lane<3;lane++){
      if(lane===(b.salvo||0)%3)continue;
      for(let j=0;j<wardenFangs();j++){
        const x=wardenShotX(lane,j)-b.x,y=30;
        bossGuide(x,y,Math.PI/2,34+charge*50,charge,BOSS_INK.fang);
        // Opposing jaws close around each launch point, leaving the safe lane empty.
        ctx.save();ctx.strokeStyle=BOSS_INK.fang;
        for(const side of [-1,1]){
          const edge=x+side*(13-8*charge);
          ctx.beginPath();ctx.moveTo(X(edge),X(y-6));
          ctx.quadraticCurveTo(X(edge+side*6),X(y),X(edge),X(y+6));ctx.stroke();
        }
        ctx.restore();organLight(x,y,charge);
        ctx.beginPath();ctx.moveTo(X(x-4),X(y-10+charge*6));ctx.lineTo(X(x),X(y-6+charge*6));ctx.lineTo(X(x+4),X(y-10+charge*6));ctx.stroke();
      }
    }
  }
  ctx.restore();
}
function drawCampaignBoss(b,notice=true){ctx.save();ctx.translate(X(b.x),X(b.y));
  const charge=bossDying?0:Math.max(0,1-b.fireT/45),hit=Math.max(bossFlinch(b),creatureFlinch(b)*.5);
  const kick=(b.recoil||0)/12;
  for(const side of [-1,1]){
    const wave=Math.sin(b.t*0.064+side*0.45);
    if(b.kind===3){
      // The painted scythe form already fills this space.
      if(IMG.warden_body&&b.phase===2)continue;
      // Outer tendrils unfurl during the safe-lane warning and curl back on release.
      for(let j=0;j<2;j++){
        const swing=Math.sin(b.t*0.078-j*1.2+side*0.4);
        feeler(side*(28-j*10),5,-side*(0.72+wave*0.46+charge*0.6-kick*0.7),
          31-j*5,side*(swing*0.83+hit*1.1-charge*0.5),charge);
      }
    }else{
      // The flower opens paired hooked filaments around its firing organ.
      feeler(side*15,14,-side*(0.6+wave*0.29+charge*0.7-hit*0.5),24,side*(0.72+kick),charge);
      feeler(side*14,-15,-side*(2.7+wave*0.28-charge*0.6),21,side*(0.48+hit),charge);
    }
  }
  ctx.translate(0,-K*(hit*2.5+kick*3));
  ctx.save();
  if(b.kind===3&&!IMG.warden_body){for(const side of [-1,1])for(let j=0;j<3;j++){ctx.strokeStyle='#70556d';ctx.lineWidth=X(5-j);ctx.beginPath();ctx.moveTo(X(side*25),X(j*8-12));ctx.quadraticCurveTo(X(side*(40+j*6)),X(5+Math.sin(b.t*0.06+j)*8),X(side*48),X(26-j*8));ctx.stroke();}}
  if(b.kind===3&&IMG.warden_body){const breath=1+Math.sin(b.t*0.045)*0.012;ctx.scale(breath,breath);ctx.imageSmoothingEnabled=true;ctx.drawImage(IMG.warden_body,X(-54),X(-35),X(108),X(70));
    if(!bossDying&&(b.fireT<=45||b.phase===2)){ctx.globalAlpha*=b.fireT<=45?0.25*(1-b.fireT/45):0.12;ctx.fillStyle='#ffd99a';ctx.beginPath();ctx.ellipse(0,X(-3),X(3),X(7),0,0,Math.PI*2);ctx.fill();}}
  else if(b.kind===3){ctx.fillStyle='#776477';ctx.beginPath();ctx.moveTo(X(-48),X(-9));ctx.lineTo(X(-25),X(-27));ctx.lineTo(0,X(-15));ctx.lineTo(X(25),X(-27));ctx.lineTo(X(48),X(-9));ctx.lineTo(X(18),X(27));ctx.lineTo(0,X(16));ctx.lineTo(X(-18),X(27));ctx.closePath();ctx.fill();ctx.fillStyle='#342535';ctx.fillRect(X(-14),X(-12),X(28),X(28));ctx.fillStyle=b.fireT<=45?'#ffcd86':'#b18484';ctx.beginPath();ctx.ellipse(0,X(3),X(8),X(13),0,0,Math.PI*2);ctx.fill();}
  else if(IMG.matriarch_body){const breath=1+Math.sin(b.t*0.045)*0.012;ctx.scale(breath,breath);ctx.imageSmoothingEnabled=true;ctx.drawImage(IMG.matriarch_body,X(-54),X(-34),X(108),X(68));
    if(!bossDying&&IMG.ordnance){
      const r=(7+charge*8+kick*3)*K;
      ctx.translate(0,23*K);ctx.rotate(charge*.8);
      ctx.drawImage(IMG.ordnance,505,242,242,242,-r,-r,r*2,r*2);
    }else if(!bossDying&&(b.fireT<=45||b.phase===2)){ctx.globalAlpha*=b.fireT<=45?0.25*(1-b.fireT/45):0.12;ctx.fillStyle='#ffd99a';ctx.beginPath();ctx.ellipse(0,X(23),X(5),X(8),0,0,Math.PI*2);ctx.fill();}}
  else for(let j=-1;j<=1;j++){ctx.fillStyle='#706247';ctx.beginPath();ctx.ellipse(X(j*25),0,X(22),X(28),j*0.3,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#201724';ctx.lineWidth=X(2);ctx.stroke();ctx.fillStyle=b.fireT<=45?'#ffcd86':'#af7650';ctx.beginPath();ctx.ellipse(X(j*25),X(9),X(7),X(10),0,0,Math.PI*2);ctx.fill();}
  ctx.restore();
  if(!hasPaintedFace(b))drawBossJaws(b,charge,hit,kick);
  ctx.restore();if(notice&&b.fireT<=45&&!bossDying)drawBossWarning(b,charge);
}
