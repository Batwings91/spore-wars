'use strict';
// Gameplay update(): collisions, drops, pickups, bombs; enemy/ship drawing and drawField().
function boom(x,y,big,bio=false){
  SFX.boom(big);
  booms.push({x,y,bio,sc:big?1.6:1,life:24,kind:big?'exp_big':'exp_small'});
  // Keep the same three random draws per fragment as the original burst.
  for(let i=0;i<(big?10:4);i++){
    const angle=(i+Math.random())*Math.PI*2/(big?10:4),speed=(1+Math.random()*2)*(big?1.6:1);
    booms.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
      life:18+Math.random()*14,kind:bio?'husk':'shard',spin:angle,large:big&&i%3===0});
  }
}
function hitShip(){if(ship.inv>0||GOD)return;if(shield>0){shield--;ship.inv=40;shieldHit=12;SFX.shieldHit();addFloat(Math.max(PX+90,Math.min(PX+PW-90,ship.x)),ship.y-44,shield?'SHIELD 1 LEFT':'SHIELD DOWN',C.cyan,true);return;}
  ship.hull--;
  if(ship.hull>0){ship.inv=40;shake=6;flash=3;SFX.hit();addFloat(Math.max(PX+90,Math.min(PX+PW-90,ship.x)),ship.y-44,ship.hull===1?'HULL CRITICAL 33%':'HULL DAMAGED 67%',C.red,true);return;}
  resetRockets();resetSideLasers();resetWorldEncounters();chain=0;chainT=0;lives--;ship.hull=ship.hullDisplay=lives>0?MAX_HULL:0;boom(ship.x,ship.y,true);SFX.die();shake=14;flash=8;ship.inv=90;wpn=Math.max(save.weapon,wpn-1);if(lives>0)shield=save.shield;addFloat(ship.x,ship.y-40,'SHIP LOST',C.red);
  if(lives<=0){bankRunProgress();considerHighScore(score,level<=5);mode='dead';deadSel=0;t=0;tapped=false;ptr.down=false;SFX.bossTheme(false);}}
const BOMB_DROUGHT_LIMIT=22;
function rollCoreValue(r=Math.random(),wave=level){
  // A richer opening cache helps a new pilot get within reach of Twin.
  if(wave>=1&&wave<=5&&cores<50)return r<.35?1:r<.85?2:r<.98?5:10;
  // Protect the first 260 run cores (engine, Twin, shield and Mk I pods).
  if(wave>=6&&wave<=15&&cores<260)return r<.55?1:r<.96?2:r<.995?5:10;
  if(wave>=6&&wave<=15)return r<.76?1:r<.98?2:r<.998?5:10;
  return r<.9?1:r<.98?2:r<.995?5:10;
}
function updateCombatHints(){
  if(coreNotice>0)coreNotice--;
  if(bombHintCooldown>0)bombHintCooldown--;
  if(!bombs||bombFx||sectorPending||bossDying||bossWarn||ship.inv>0){bombHint=0;return;}
  if(bombHint>0){
    bombHint--;
    if(!eshots.some(s=>Math.hypot(ship.x-s.x,ship.y-s.y)<160))bombHint=0;
    return;
  }
  if(bombHintCooldown)return;
  let threats=0;
  for(const s of eshots){
    const dx=ship.x-s.x,dy=ship.y-s.y;
    if(dx*dx+dy*dy<150*150&&dx*s.vx+dy*s.vy>0&&++threats>=5){
      bombHint=110;bombHintCooldown=1200;break;
    }
  }
}
function makeDrop(x,y,k){return{x,y,k,...(k==='core'?{value:rollCoreValue()}:{})};}
// The Battleship reward unlocks Siege for the next sector.
function weaponCeiling(){return level<=5&&!sectorPending?MAXW-1:MAXW;}
function dropFor(e){kills++;
  const weaponGap=level<=5?9:15-3*save.weapon;
  if(wpn<weaponCeiling()&&(kills===1||kills-lastW>=weaponGap)){lastW=kills;return 'w';}
  const early=level<=4;const r=Math.random();bombDrought++;
  // Bombs keep their original 2% band, gain 2% from the no-drop range, and receive drought protection.
  // Guaranteed weapon drops do not count as eligible rolls and all other pickup probabilities stay fixed.
  if(bombDrought>=BOMB_DROUGHT_LIMIT||(r>=0.30&&r<0.32)||(r>=0.60&&r<0.62)){bombDrought=0;return 'b';}
  if(r<0.30)return 'core';
  if(r<(early?0.38:0.34))return 's';
  if(ship.hull<MAX_HULL&&r<(early?0.42:0.38))return 'h';
  if(r>=0.42&&r<0.57)return 'core';
  if(!orbActive&&level>=6&&r>=0.57&&r<0.60)return 'o';
  return null;}
function addHitImpact(x,y,bio){booms.push({x,y,life:8,kind:'impact',bio});}
function addGroundImpact(e,x,y){
  const bio=(e.world??e.stage??0)>0;
  addHitImpact(x,y,bio);
  // Organic residue belongs to the painted remains, never to a separate dot layer.
  if(bio)return;
  const seed=(e.visualSeed||17)+groundMarks.length*29;
  groundMarks.push({x:e.x,dx:x-e.x,dy:y-e.y,anchor:e.anchor,seed,age:0,life:70});
  if(groundMarks.length>40)groundMarks.shift();
}
function addFloat(x,y,txt,col,big,life=60){
  // Kills can occur at the top edge. Keep points beside the falling reward.
  if(!big&&/^\+\d+( x\d+)?$/.test(txt)){
    x+=x>PX+PW-108?-60:60;
    y=Math.max(36,y-16);
  }
  floats.push({x,y,txt,col,life,big});
}
function addDamageFloat(x,y,damage,bio=false,target){
  // Combine nearby hits from the same short burst without extending their lifetime.
  const col=bio?'#ffb69f':'#ffd07c';
  const recent=floats.find(f=>f.damage!==undefined&&f.target===target&&f.col===col&&f.life>=20&&
    Math.abs(f.x-x-16)<22&&Math.abs(f.y-y-8)<16);
  if(recent){recent.damage+=damage;recent.txt='-'+recent.damage;return;}
  addFloat(x+16,y+8,'-'+damage,col,false,28);
  Object.assign(floats[floats.length-1],{damage,target});
}
function pickupEvent(text,col){evt=50;evtText=text;evtCol=col;slow=10;rings.push({x:ship.x,y:ship.y,r:10,col,life:30});
  for(let i=0;i<14;i++)booms.push({x:ship.x,y:ship.y,vx:Math.cos(i/14*6.283)*4,vy:Math.sin(i/14*6.283)*4,life:18,col,kind:'pickup'});}
// Recessed machinery never absorbs a shot meant for a live enemy.
// Stashes are authored per passing fixture, independent of enemy drop RNG.
function hitMachine(m,damage){
  if(!m.hp||m.y<0||m.y>LH||sectorPending||(worldStage>1&&!m.fixture))return;
  m.hp=Math.max(0,m.hp-damage);m.heat=m.hp?9:38;
  if(m.fixture){
    m.heat=9;
    if(m.hp){addHitImpact(m.x,m.y,m.bio);SFX.hit();}
    else{
      SFX.boom(false);
      booms.push({x:m.x,y:m.y,bio:m.bio,life:24,kind:'exp_small',sc:.8});
    }
    return;
  }
  const x=m.x-m.side*9,y=m.y;
  if(m.hp){addHitImpact(x,y,false);SFX.hit();return;}
  SFX.boom(false);
  booms.push({x,y,life:24,kind:'exp_small',sc:1});
  if(!reduceEffects)for(let i=0;i<7;i++){
    const a=(i-3)*.42,speed=1.4+(i*7%5)*.57;
    booms.push({kind:'shard',industrial:true,blade:!m.ram&&i%2===0,x,y,
      vx:-m.side*Math.cos(a)*speed,vy:Math.sin(a)*speed,life:22+i*2,spin:i*5,large:i%2===0});
  }
  if(hiddenCaches<3&&(m.id+worldStage*2)%5===0){
    hiddenCaches++;
    drops.push({k:'core',value:2,x:m.x-m.side*52,y:Math.min(y,LH-100),cache:true});
  }
}
function shootMachinery(){
  if(sectorPending)return;
  for(const s of shots){
    if(s.y<0||s.y>LH||s.rocket&&s.target)continue;
    for(const m of machinery){
      if(!m.hp||m.y<0||m.y>LH||s.lastMachine===m||Math.abs(s.x-m.x)>(m.ram?21:28))continue;
      const dy=s.y-m.y;
      if(m.fixture){
        if(Math.hypot(s.x-m.x,dy)>(m.bio?26:17))continue;
      }else if(m.ram?(dy< -19&&!(dy>=-49&&Math.abs(s.x-m.x)<=9)||dy>42):Math.abs(dy)>27)continue;
      hitMachine(m,shotDamage(s,m));s.lastMachine=m;
    }
  }
}
function fireBomb(){if(paused||sectorPending||bombs<=0||bombFx>0)return;bombHint=0;bombs--;bombFx=40;shake=18;flash=10;slow=14;SFX.bomb();
  rings.push({x:ship.x,y:ship.y,r:20,col:C.white,life:40,big:true});booms.push({x:ship.x,y:ship.y,f:0,life:24,kind:'exp_ring',sc:1});
  for(const e of enemies){if(e.y>-10){e.hp-=6;if(e.hp<=0){awardKill(ENEMY_POINTS[e.k]||10,e.x,e.y);boom(e.x,e.y,true,e.k>=3);}}}
  for(const e of ground)if(e.y>-10&&e.hp>0){e.hp-=6;if(e.hp<=0)destroyGround(e);}
  for(const e of wallFauna)if(e.y>0&&e.y<LH)hitWallTarget(e,6);
  wallFauna=wallFauna.filter(e=>e.hp>0);
  for(const m of machinery)hitMachine(m,6);
  bombLattice(6);
  ground=ground.filter(e=>e.hp>0);
  enemies=enemies.filter(e=>e.hp>0);eshots=[];bombBoss();}
function update(){
  // Use the incoming wave and clock, before a formation can advance the wave.
  // Stretch only the final 100 ticks between ground emplacements.
  if(level>=1&&level<=3&&groundTimer<100&&t%2===0)groundTimer++;
  t++;scroll=(scroll+1.8)%TH;
  if(chainT>0&&--chainT===0)chain=0;
  let dx=0,dy=0;if(keys.l)dx-=1;if(keys.r)dx+=1;if(keys.u)dy-=1;if(keys.d)dy+=1;
  if(ptr.down){
    // Keep precise drags direct. Limit a flick by engine tier, including diagonals.
    const gain=4.6/spd();
    dx+=(ptr.x-ptr.lx)*gain;dy+=(ptr.y-ptr.ly)*gain;
    const limit=Math.max(1,Math.hypot(dx,dy)/3.5);
    dx/=limit;dy/=limit;ptr.lx=ptr.x;ptr.ly=ptr.y;
  }
  if(dx&&dy&&!ptr.down){dx*=0.707;dy*=0.707;}
  const previousX=ship.x;
  const shipEdge=sideLaserOwned()?58:30;ship.x=Math.max(PX+shipEdge,Math.min(PX+PW-shipEdge,ship.x+dx*spd()));ship.y=Math.max(34,Math.min(LH-34,ship.y+dy*spd()));
  // Bank follows displacement, including drag and stopping against the screen edge.
  const bank=ship.bank||0;
  ship.bank=bank+(Math.max(-1,Math.min(1,(ship.x-previousX)/spd()))-bank)*0.24;
  if(ship.inv>0)ship.inv--;
  fireT--;if(!sectorPending&&fireT<=0){const G=GUN[wpn];fireT=G.rate;muzz=6;SFX.shot(Math.min(2,wpn));
    for(const [ox,oy,vx,vy] of G.shots)shots.push({x:ship.x+ox,y:ship.y+oy,vx,vy,g:wpn,dmg:G.dmg});}
  updateRockets();
  for(const s of shots){s.x+=s.vx;s.y+=s.vy;}shots=shots.filter(s=>s.y>-12&&s.y<LH+20&&s.x>PX&&s.x<PX+PW);
  waveT--;
  if(boss||bossWarn>0||bossDying>0){ if(boss&&!boss.mother&&(campaignLoop||boss.kind===3)&&!bossDying&&t%240===0&&enemies.length<3){for(let i=0;i<2;i++)enemies.push({k:0,x:PX+60+Math.random()*(PW-120),y:-30-i*40,ph:i,hp:1,t:0});} }
  else if(!sectorPending&&AUTHORED_WAVES[level-1]&&formationGroup<AUTHORED_WAVES[level-1].length){
    if(waveT===formationInterval()/2)supportFlight();
    if(waveT<=0&&enemies.length<=2)spawnFormationGroup();
  }
  else if(!sectorPending&&enemies.length===0&&waveT<=0){if((level+1)%5===0){startBossWarning();}else{spawnWave();}}
  else if(!sectorPending&&!AUTHORED_WAVES[level-1]&&waveT<=0&&enemies.length<4&&(level+1)%5!==0){spawnWave();}
  updateBoss();updateWorld();updateGround();updateWorldEncounters();
  for(const e of enemies){e.t++;if(e.recoil>0)e.recoil--;
    if(e.k<2&&e.y>=20&&!e.heard){e.heard=true;SFX.creature('servo',e.k?1.18:.83);}
    // Foundry support flights bank back out, leaving the lower flight lane open.
    if(e.bankOut&&(e.y>=145||e.retreat)){
      e.retreat=(e.retreat||0)+1;
      e.x=Math.max(PX+26,Math.min(PX+PW-26,e.x+e.bankOut*Math.sin(Math.min(Math.PI,e.retreat*.065))*2));
      e.y+=Math.max(-3,2-e.retreat*.17);
      if(e.y<-45)e.hp=0;
    }else if(e.cross){
      e.y+=1.95;
      e.x=LW/2+e.cross*150*Math.cos(Math.PI*Math.min(1,e.t/164));
    }else if(e.k===0){e.y+=1.1+level*0.04;e.x+=Math.sin(e.t*0.05+e.ph)*1.8;}
    else if(e.k===1){e.y+=2.8+level*0.06;}
    if(e.k===9){
      if(e.state===2){e.x+=e.vx;e.y+=e.vy;if(--e.ct<=0){e.state=0;e.ct=150;}}
      else if(e.state===1){e.y+=0.28;if(--e.ct<=0){e.state=2;e.ct=34;e.vx=Math.max(-3.2,Math.min(3.2,(e.aimX-e.x)/26));e.vy=3.7;}}
      else{e.y+=0.62;e.x+=Math.sin(e.t*0.025+e.ph)*0.28;if(e.y>24&&--e.ct<=45){SFX.creature('hiss',.72);e.state=1;e.ct=45;e.aimX=ship.x;}}
    }
    else if(e.k===10){
      if(e.state===2){e.x+=e.vx;e.y+=e.vy;if(--e.ct<=0){e.state=0;e.ct=140;}}
      else if(e.state===1){e.y+=0.2;if(--e.ct<=0){const dx=e.aimX-e.x,dy=e.aimY-e.y,len=Math.hypot(dx,dy)||1;e.state=2;e.ct=24;e.vx=dx/len*4.1;e.vy=dy/len*4.1;}}
      else{e.y+=0.78;e.x=Math.max(PX+28,Math.min(PX+PW-28,e.x+Math.sin(e.t*0.055+e.ph)*1.25));if(e.y>20&&--e.ct<=36){SFX.creature('gulp',.86);e.state=1;e.ct=36;e.aimX=ship.x;e.aimY=ship.y;}}
      if(e.state===2)for(const tip of hunterTipPoints(e))if(Math.hypot(tip.x-ship.x,tip.y-ship.y)<12)hitShip();
    }
    else if(e.k>=6){
      if(e.k===7){e.y+=2.6;e.x=Math.max(PX+20,Math.min(PX+PW-20,e.x+Math.sin(e.t*0.08+e.ph)*2));}
      else{e.y+=e.k===8?0.65:0.9;e.x+=Math.sin(e.t*0.035+e.ph)*0.45;}
      if(e.y>20&&e.y<LH-100&&--e.ct<=0){const a=Math.atan2(ship.y-e.y,ship.x-e.x),fan=e.k===8?[-0.45,0,0.45]:e.k===6?[-0.18,0.18]:[0];for(const d of fan)eshots.push({x:e.x,y:e.y+12,vx:Math.cos(a+d)*1.8,vy:Math.sin(a+d)*1.8,ground:true,bio:true});e.recoil=10;e.ct=e.k===8?210:e.k===6?180:999;SFX.creature('gulp',e.k===8?.82:1.12);SFX.plasma();}
    }
    if(e.k===5){e.y+=1.28+Math.sin(e.t*0.09+e.ph)*0.22;e.x=Math.max(PX+30,Math.min(PX+PW-30,e.x+Math.sin(e.t*0.045+e.ph)*2.15));
      if(e.ct!==undefined&&e.y>24&&e.y<LH-105){if(e.ct===36)e.aim=Math.atan2(ship.y-e.y,ship.x-e.x);if(--e.ct<=0){for(const d of [-0.24,0,0.24])eshots.push({x:e.x,y:e.y+13,vx:Math.cos(e.aim+d)*1.65,vy:Math.sin(e.aim+d)*1.65,ground:true,bio:true,family:'ray'});e.recoil=10;e.ct=168+(Math.floor(e.ph*10)&15);SFX.creature('hiss');SFX.plasma();}}}
    if(e.k===3){if(e.y<e.ty)e.y+=0.8;else e.x+=Math.sin(e.t*0.02)*1.2;e.ct--;
      if(e.ct<=0&&e.y>0){e.recoil=10;e.ct=110;for(let j=-1;j<=1;j++){const a=Math.atan2(ship.y-e.y,ship.x-e.x)+j*0.35;eshots.push({x:e.x,y:e.y+20,vx:Math.cos(a)*2.2,vy:Math.sin(a)*2.2,blue:true});}SFX.creature('chirp');SFX.plasma();}
      for(const tn of e.tent){const tipx=e.x+Math.sin(e.t*0.05+tn.ph)*tn.len*1.2,tipy=e.y+18+tn.len*1.6;if(ship.inv<=0&&!GOD&&Math.abs(tipx-ship.x)<14&&Math.abs(tipy-ship.y)<16){boom(tipx,tipy,false);hitShip();}}}
    if(e.k===4){e.y+=0.9;if(e.lunge>0){e.lunge--;e.x+=e.dir*5;}else{e.x+=e.dir*0.6;if(Math.abs(e.y-ship.y)<30&&Math.random()<0.03){SFX.creature('chirp',1.14);e.lunge=22;e.dir=ship.x>e.x?1:-1;}}
      if(e.x<PX+16){e.x=PX+16;e.dir=1;}if(e.x>PX+PW-16){e.x=PX+PW-16;e.dir=-1;}}
    if(e.k===2){
      if(e.flank){
        // Close in between volleys, then exit without firing into the player at point blank.
        e.y+=e.t>180?2.5:0.9;
        if(e.t>90&&e.t<=180)e.x-=e.flank*0.85;
      }else e.y+=0.6;
      e.ct--;if(e.ct<=0&&e.y>0){e.ct=e.flank&&e.t>=180?Infinity:90;const a=Math.atan2(ship.y-e.y,ship.x-e.x);eshots.push({x:e.x,y:e.y+8,vx:Math.cos(a)*2.4,vy:Math.sin(a)*2.4});SFX.creature('ratchet',1.2);SFX.plasma();}}
    if(Math.abs(e.x-ship.x)<R[e.k]+6&&Math.abs(e.y-ship.y)<R[e.k]+10){e.hp=0;boom(e.x,e.y,false,e.k>=3);hitShip();}}
  if(!sectorPending)updateSideLasers();
  // One hit per shot per tick; spent shots (y=-99) must not test enemies still queued above the screen.
  for(const s of shots){if(s.y<-50)continue;for(const e of enemies){if(e.hp>0&&Math.abs(s.x-e.x)<R[e.k]&&Math.abs(s.y-e.y)<R[e.k]){const damage=shotDamage(s,e);e.hp-=damage;e.flash=4;addDamageFloat(s.x,s.y,damage,e.k>=3,e);if(e.hp>0){SFX.hit();addHitImpact(s.x,s.y,e.k>=3);}s.y=-99;
      if(e.hp<=0){awardKill(ENEMY_POINTS[e.k]||10,e.x,e.y);boom(e.x,e.y,e.k>=2,e.k>=3);const k=dropFor(e);if(k)drops.push(makeDrop(e.x,e.y,k));}break;}}}
  for(const s of shots){if(s.y<-50)continue;for(const e of ground)if(e.hp>0&&e.y>0&&Math.abs(s.x-e.x)<21&&Math.abs(s.y-e.y)<21){const damage=shotDamage(s,e);e.hp-=damage;addDamageFloat(s.x,s.y,damage,e.stage>0,e);if(e.hp>0)addGroundImpact(e,s.x,s.y);s.y=-99;e.flash=5;if(e.hp<=0)destroyGround(e);else SFX.hit();break;}}
  for(const s of shots){
    if(s.y<-50)continue;
    for(const e of wallFauna){
      if(e.hp>0&&e.y>0&&e.y<LH&&Math.abs(s.x-wallTargetX(e))<24&&Math.abs(s.y-e.y)<23){
        hitWallTarget(e,shotDamage(s,e));s.y=-99;break;
      }
    }
  }
  wallFauna=wallFauna.filter(e=>e.hp>0);
  damageLatticeWithShots();shootMachinery();
  ground=ground.filter(e=>e.hp>0);
  enemies=enemies.filter(e=>e.hp>0&&e.y<LH+30);if(enemies.some(e=>e.k===3)&&enemies.length>12)enemies=enemies.filter(e=>e.k!==0||e.y>-100);
  for(const s of eshots){s.x+=s.vx;s.y+=s.vy;const radius=s.radius||0;if(Math.abs(s.x-ship.x)<16+radius&&Math.abs(s.y-ship.y)<20+radius){s.y=999;hitShip();}}
  eshots=eshots.filter(s=>s.y<LH+10&&s.y>-10&&s.x>PX&&s.x<PX+PW);
  updateCombatHints();
  for(const d of drops){
    if(sectorPending){
      const age=victoryAge();
      if(age<BLAST_TICKS)continue;
      if(d.scatter&&age<SALVAGE_RECALL){
        const u=Math.max(0,(age-SALVAGE_START)/(SALVAGE_RECALL-SALVAGE_START));
        const spread=1-(1-u)**3;
        d.x=d.scatter.x+d.scatter.dx*spread;
        d.y=d.scatter.y+d.scatter.dy*spread;
        continue;
      }
      const dx=ship.x-d.x,dy=ship.y-d.y,len=Math.hypot(dx,dy)||1;d.x+=dx/len*7;d.y+=dy/len*7;}else d.y+=1.4;if(Math.hypot(d.x-ship.x,d.y-ship.y)<34+(d.k==='core'?4*save.engine:0)||(sectorPending&&waveT<=0)){const pickupX=d.x,pickupY=d.y;d.y=999;
      if(d.k==='core'){const value=d.value||1;if(Math.floor((cores+value)/25)>Math.floor(cores/25))coreNotice=96;cores+=value;score+=5*value;SFX.core();if(!d.scatter)addFloat(pickupX,pickupY,'+'+value+' CORE'+(value===1?'':'S'),value>=5?C.G:C.cyan,value>=5);}
      if(d.k==='w'){if(wpn<weaponCeiling()){wpn++;pickupEvent('GUN '+(wpn+1)+'/'+GUN.length+' / '+GUN[wpn].n,C.cyan);}else{score+=100;pickupEvent(wpn===MAXW?'GUN MAX / +100 SCORE':'STORM / +100 SCORE',C.cyan);}SFX.power();}
      if(d.k==='o'){if(orbActive){score+=100;pickupEvent('ORB ONLINE / +100 SCORE',C.cyan);}else{orbActive=true;resetOrb();pickupEvent('SEEKER ORB / AUTO-FIRES HOMING MISSILES THIS RUN',C.cyan);evt=150;}SFX.power();}
      if(d.k==='h'&&lives>0){const full=ship.hull>=MAX_HULL;ship.hull=Math.min(MAX_HULL,ship.hull+1);pickupEvent(full?'HULL FULL':'HULL REPAIRED', '#79e69b');SFX.power();}
      if(d.k==='s'){shield=Math.min(2,shield+1);pickupEvent('SHIELD',C.cyan);SFX.shield();}
      if(d.k==='b'){const full=bombs>=6;bombs=Math.min(6,bombs+1);pickupEvent(full?'BOMB FULL':'BOMB +1',C.G);SFX.power();}}}
  keepRouteEntitiesReachable();drops=drops.filter(d=>d.y<LH+12); // once per tick, after enemies, ground and drops have moved
  for(const b of booms){if(b.kind==='husk'){b.vx=b.vx*0.9+0.035*Math.sin(b.spin+b.life*0.32);b.vy=b.vy*0.9-0.035;}if(b.kind==='shard'){b.vx*=0.94;b.vy=b.vy*0.94+0.028;}if(b.vx!==undefined){b.x+=b.vx;b.y+=b.vy;}b.life--;}booms=booms.filter(b=>b.life>0);if(hint>0)hint--;if(muzz>0)muzz--;if(shieldHit>0)shieldHit--;
  for(const f of floats){f.y-=0.7;f.life--;}floats=floats.filter(f=>f.life>0);for(const r of rings){r.r+=r.big?9:4;r.life--;}rings=rings.filter(r=>r.life>0);if(evt>0)evt--;if(bombFx>0)bombFx--;
  for(const e of enemies)if(e.flash>0)e.flash--;
  if(sectorPending&&waveT<=0)completeSector();}

// Ground units share the scenery's pixel scroll, and never gate aerial wave progression.
function updateGround(){
  for(const w of groundWrecks){w.y=(worldScroll-w.anchor)/K;w.heat=Math.max(0,w.heat-1);w.age++;}groundWrecks=groundWrecks.filter(w=>w.y<LH+40);
  for(const m of groundMarks){m.age++;m.life--;}groundMarks=groundMarks.filter(m=>m.life>0&&(worldScroll-m.anchor)/K<LH+40);
  // Bosses and the sector sweep suppress new sentries and silence the live ones; existing units keep scrolling
  // off with the scenery instead of vanishing mid-screen. The timer is held so the first post-boss spawn waits 240 ticks.
  const suppress=boss||bossWarn||bossDying||sectorPending;if(suppress)groundTimer=Math.max(groundTimer,240);
  if(level<1)return;
  const progress=Math.min(3,(level-1)%5),cap=6+progress;
  if(!suppress&&--groundTimer<=0&&ground.length<cap){
    const n=groundCount,battery=level===3&&lives===3&&formationGroup===3&&waveT===formationInterval();
    const variant=battery||n%3===2?2:Math.floor(n/3)%2,edge=variant?72:45;
    const anchor=worldScroll+X(28),preferred=groundSide?1:-1;
    const side=variant===2?preferred:worldStage===0?spiderFreeEdge(preferred):freeWallEdge(preferred,anchor,false);
    if(side){
      const x=variant===2?PX+PW/2:side<0?PX+edge:PX+PW-edge;
      if(variant!==2)groundSide=side<0?1:0;
      groundCount++;
      const unit={x,y:-28,anchor,stage:Math.min(2,worldStage),world:worldStage,visualSeed:(n*97+variant*31+level*17)%997,variant,hp:Math.ceil(4*(1+campaignLoop*0.25)),ct:150,aim:Math.PI/2,flash:0};
      if(!battery||!ground.some(g=>Math.abs(g.x-x)<60&&Math.abs(g.anchor-anchor)<X(60)))ground.push(unit);
      groundTimer=150-progress*20;
      if(battery){
        // One central bunker flanked by staggered guns. Respect occupied edges.
        for(const side of [-1,1]){
          const at=anchor+X(side<0?36:70),x=LW/2+side*105;
          if(ground.length>=cap||ground.some(g=>Math.abs(g.x-x)<60&&Math.abs(g.anchor-at)<X(60)))continue;
          ground.push({...unit,x,y:(worldScroll-at)/K,anchor:at,variant:0,ct:130+side*12,visualSeed:n*17+side});
        }
        groundTimer=300;
      }
    }
  }
  for(const e of ground){e.y=(worldScroll-e.anchor)/K;if(e.flash>0)e.flash--;
    if(suppress||e.y<24||e.y>LH-90)continue;
    e.ct--;
    if(e.ct===45){
      e.aim=Math.atan2(ship.y-e.y,ship.x-e.x);
      if(!e.stage)SFX.turretCharge();
    }
    if(e.ct<=0){if(Math.hypot(ship.x-e.x,ship.y-e.y)>90){for(const spread of (e.variant===1?[-0.12,0.12]:[0])){const a=e.aim+spread,side=spread?Math.sign(spread)*7:0;eshots.push({x:e.x+Math.cos(e.aim)*18-Math.sin(e.aim)*side,y:e.y+Math.sin(e.aim)*18+Math.cos(e.aim)*side,vx:Math.cos(a)*1.7,vy:Math.sin(a)*1.7,ground:true,bio:e.stage>0});}SFX.creature(e.stage?'gulp':'ratchet',.92);SFX.plasma();}e.ct=e.variant?300:240;}
  }
  ground=ground.filter(e=>e.y<LH+35&&e.hp>0);
}
function destroyGround(e){if(e.destroyed)return;e.destroyed=true;
  awardKill(40,e.x,e.y);boom(e.x,e.y,true,e.stage>0);if(Math.random()<0.5)drops.push(makeDrop(e.x,e.y,'core')); // 50%: a guaranteed core tripled first-sector income
  groundWrecks.push({x:e.x,y:e.y,anchor:e.anchor,stage:e.stage,world:e.world===undefined?(e.stage||0):e.world,variant:e.variant,seed:e.visualSeed||groundCount*53,heat:90,age:0});if(groundWrecks.length>20)groundWrecks.shift();
}
const WRECK_SMOKE=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),h=g.createRadialGradient(32,32,3,32,32,31);h.addColorStop(0,'rgba(156,148,137,0.8)');h.addColorStop(0.5,'rgba(104,102,99,0.5)');h.addColorStop(1,'rgba(80,80,80,0)');g.fillStyle=h;g.fillRect(0,0,64,64);return c;})();
const GROUND_FALLBACK_GRADIENT=[null,null]; // radial gradients are in user space, so one per variant serves every unit
// Share fractional scenery scrolling while keeping a fixed world anchor.
const groundRenderY=anchor=>worldScroll-anchor;
const FOUNDRY_HEAT=(()=>{
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),h=g.createRadialGradient(32,32,0,32,32,32);
  h.addColorStop(0,'#ffea9a');h.addColorStop(0.2,'#ff8d25');h.addColorStop(1,'#f3400000');
  g.fillStyle=h;g.fillRect(0,0,64,64);return c;
})();
function drawFoundryWreck(w){
  const art=IMG.foundry_wrecks,cell=art.width/2,size=(w.variant===2?73:61)*K;
  ctx.save();ctx.imageSmoothingEnabled=true;
  // Vent heat from the torn centre. Keep the cold metal darker than a live gun.
  ctx.globalAlpha=0.86;
  ctx.drawImage(art,w.variant===1?cell:0,w.variant===2?cell:0,cell,cell,-size/2,-size/2,size,size);
  for(let i=0;i<2;i++){
    const angle=w.seed*0.37+i*2.7,r=(i?35:30)*K;
    ctx.save();ctx.translate(Math.cos(angle)*r,Math.sin(angle)*r*0.82);ctx.rotate(angle);
    const width=(i?16:22)*K;
    ctx.drawImage(art,cell,cell,cell,cell,-width/2,-width/2,width,width);
    ctx.restore();
  }
  if(w.heat>0){
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=w.heat/90*(0.8+0.18*Math.sin(w.age*0.36+w.seed));
    ctx.drawImage(FOUNDRY_HEAT,-13*K,-17*K,26*K,24*K);
  }
  ctx.restore();
}
const WRECK_SHADOW=(()=>{
  const c=document.createElement('canvas');c.width=c.height=96;
  const g=c.getContext('2d'),shadow=g.createRadialGradient(48,48,12,48,48,48);
  shadow.addColorStop(0,'#0b030b');shadow.addColorStop(.68,'#09040dde');shadow.addColorStop(1,'#09040d00');
  g.fillStyle=shadow;g.fillRect(0,0,96,96);return c;
})();
function drawGroundDebris(){
  for(const m of groundMarks){const fade=Math.min(1,m.age/10,m.life/60);ctx.save();ctx.translate(X(m.x+m.dx),groundRenderY(m.anchor)+X(m.dy));ctx.globalAlpha=fade;
    ctx.fillStyle='rgba(8,10,11,0.72)';ctx.beginPath();ctx.ellipse(0,0,X(3.5),X(2.3),m.seed,0,Math.PI*2);ctx.fill();if(m.age<24)for(let i=0;i<4;i++){const a=m.seed+i*1.7,r=3+m.age*0.55;ctx.strokeStyle=i%2?'#ffd285':'#e98843';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);ctx.stroke();}
    ctx.restore();}
  for(const w of groundWrecks){ctx.save();ctx.translate(X(w.x),groundRenderY(w.anchor));
    if(w.stage>0&&IMG.ground_wrecks){
      const art=IMG.ground_wrecks,cell=art.width/2;
      const frame=w.variant===2?3:(w.world??w.stage)===1?0:1+(w.seed&1);
      const size=(w.variant===2?72:61)*K;
      ctx.imageSmoothingEnabled=true;
      ctx.rotate(((w.seed%11)-5)*.058);
      ctx.globalAlpha=.68;ctx.drawImage(WRECK_SHADOW,-size*.51,-size*.42,size*1.08,size);
      ctx.globalAlpha=.9;
      ctx.drawImage(art,(frame%2)*cell,Math.floor(frame/2)*cell,cell,cell,-size/2,-size/2,size,size);
      // Keep the existing age-driven smoke subtle over the authored remains.
      if((w.world||w.stage)===1)for(let i=0;i<8;i++){const age=w.age-i*18;if(age<0||age>=300)continue;const f=age/300,puff=(16+f*24)*K;
        ctx.globalAlpha=0.2*Math.sin(Math.PI*f);ctx.drawImage(WRECK_SMOKE,(Math.sin(i*2+w.variant)*8+f*11)*K-puff/2,(-5-f*37)*K-puff/2,puff,puff);}
      ctx.restore();continue;
    }
    const world=w.world===undefined?(w.stage||0):w.world,bio=world>0,fluids=[null,['#597f38','#9dbb54','#6d4056'],['#6e913f','#c09e49','#593548'],['#75528c','#9db950','#643a61'],['#873e4c','#bd8045','#577e39']],fluid=fluids[Math.min(4,world)];
    if(!bio&&IMG.foundry_wrecks)drawFoundryWreck(w);
    else{
      const r=w.variant===2?32:27;ctx.fillStyle='rgba(5,8,12,0.4)';ctx.beginPath();ctx.ellipse(0,X(3),X(r),X(r*0.7),0,0,Math.PI*2);ctx.fill();
      if(bio){
        ctx.fillStyle=fluid[0];ctx.globalAlpha=.52;ctx.beginPath();
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6,rr=X((i%2?18:25)+(w.seed+i*7)%8);
          ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr*.62);
        }
        ctx.closePath();ctx.fill();ctx.globalAlpha=1;
      }
      // Four dark fragments on the Foundry floor. Keep the full organic fallback.
      for(let i=0;i<(bio?14:4);i++){const a=i*2.4+w.variant*0.7,dx=Math.cos(a)*(8+(i*7%23)),dy=Math.sin(a)*(5+(i*11%18));
        ctx.save();ctx.translate(X(dx),X(dy));ctx.rotate(a);const scale=0.7+(i%3)*0.25;ctx.scale(scale,scale);ctx.fillStyle=w.stage?(i%2?'#654651':'#493039'):(i%2?'#34383b':'#282d31');ctx.strokeStyle='#1c2023';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(X(-7),X(-4));ctx.lineTo(X(5),X(-3));ctx.lineTo(X(2),0);ctx.lineTo(X(7),X(3));ctx.lineTo(X(-4),X(2));ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
      ctx.fillStyle='#0c0d10';ctx.beginPath();ctx.ellipse(0,0,X(w.variant===2?15:10),X(8),-0.2,0,Math.PI*2);ctx.fill();
      if(bio){
        ctx.save();ctx.rotate(0.8+w.variant*0.4);ctx.fillStyle='#49323e';ctx.beginPath();ctx.roundRect(X(5),X(-3),X(15),X(5),X(2));ctx.fill();ctx.fillStyle='#111216';ctx.beginPath();ctx.arc(X(18),X(-0.5),X(2.5),0,Math.PI*2);ctx.fill();ctx.restore();
        ctx.strokeStyle=fluid[1];ctx.lineCap='round';for(let i=0;i<3;i++){ctx.lineWidth=X(2-i*0.4);ctx.beginPath();ctx.moveTo(X(-8+i*8),X(2));ctx.quadraticCurveTo(X(-14+i*11),X(13),X(-18+i*18),X(20));ctx.stroke();}}
      if(!bio&&w.heat>0){ctx.globalAlpha=w.heat/90;ctx.fillStyle='#d98b46';for(let i=0;i<3;i++)ctx.fillRect(X(i*5-6),X(i%2?3:-2),X(2),X(2));}
    }
    // Cached soft puffs: visible smoke without hiding incoming fire; logic age freezes on pause.
    if(world<=1)for(let i=0;i<8;i++){const age=w.age-i*18;if(age<0||age>=300)continue;const f=age/300,size=X(16+f*24);
      ctx.globalAlpha=(world===1?0.2:0.32)*Math.sin(Math.PI*f);ctx.drawImage(WRECK_SMOKE,X(Math.sin(i*2+w.variant)*8+f*11)-size/2,X(-5-f*37)-size/2,size,size);}
    ctx.restore();
  }
}
function drawGroundUnits(){
  for(const e of ground){drawGroundEnemy(e);if(e.flash>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(e.flash,4)*0.07;drawGroundEnemy(e);ctx.restore();}}
}
// Local coordinates in game units. A short overlap hides the moving joint.
function alienLink(x,y,tx,ty,width,claw=false){
  const length=Math.hypot(tx-x,ty-y);
  if(!length)return;
  ctx.save();ctx.translate(x*K,y*K);ctx.rotate(Math.atan2(ty-y,tx-x)-Math.PI/2);
  ctx.imageSmoothingEnabled=true;
  if(claw){
    // The tooth ends 28% right of the source centre. Shear it back onto the tip.
    ctx.transform(1,0,-0.28*width/length,1,0,0);
    ctx.drawImage(IMG.alien_parts,285,6,168,372,-width*K/2,-K,width*K,(length+1)*K);
  }else ctx.drawImage(IMG.alien_parts,60,8,122,374,-width*K/2,-K,width*K,(length+2)*K);
  ctx.restore();
}
// Aim locks for 45 ticks. Illuminate the painted vents first, then the
// actual launch points. Positive local x is opposite the shot's side offset.
function drawGroundCharge(e){
  if(e.ct>45||e.y<24||e.y>LH-90)return;
  const q=(45-e.ct)/45,heat=.38+.62*q;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.imageSmoothingEnabled=true;
  const vent=e.variant===2?14:10;
  ctx.globalAlpha=heat*.68;
  for(const side of [-1,1]){
    const x=side*vent;
    ctx.drawImage(FOUNDRY_HEAT,(x-7)*K,-11*K,14*K,17*K);
  }
  ctx.globalAlpha=heat;
  ctx.rotate(e.aim-Math.PI/2);
  for(const offset of e.variant===1?[-7,7]:[0]){
    ctx.save();ctx.translate(offset*K,18*K);
    const width=(6+q*6)*K;
    ctx.drawImage(FOUNDRY_HEAT,-width,-width,width*2,width*2);
    // Final discharge points down the locked firing line, including twin spread.
    ctx.rotate(-Math.sign(offset)*.12);
    const length=(5+q*q*13)*K;
    ctx.drawImage(ORGAN_LIGHT,-3*K,-length*.38,6*K,length);
    if(!reduceEffects&&e.ct<=10){
      ctx.drawImage(ORGAN_LIGHT,-13*K,-1.6*K,26*K,3.2*K);
    }
    ctx.restore();
  }
  ctx.restore();
}
function drawGroundEnemy(e){ctx.save();ctx.translate(X(e.x),groundRenderY(e.anchor));
    if(e.variant===2){
      if(e.stage===1&&IMG.alien_parts){
        for(let i=0;i<5;i++){
          const a=-2.8+i*1.4;
          alienLink(Math.cos(a)*14,Math.sin(a)*12,Math.cos(a)*36,Math.sin(a)*34,6);
        }
      }else if(e.stage===1){ctx.strokeStyle='#724a65';ctx.lineCap='round';for(let i=0;i<5;i++){const a=-2.8+i*1.4;ctx.lineWidth=X(3-(i%2)*0.7);ctx.beginPath();ctx.moveTo(X(Math.cos(a)*14),X(Math.sin(a)*12));ctx.quadraticCurveTo(X(Math.cos(a)*28),X(Math.sin(a)*25),X(Math.cos(a)*36),X(Math.sin(a)*34));ctx.stroke();ctx.strokeStyle=i%2?'#9a6c7d':'#5c3a55';}}
      if(IMG.ground_bunkers){const im=IMG.ground_bunkers,w=im.width/3;ctx.imageSmoothingEnabled=true;ctx.drawImage(im,e.stage*w,0,w,im.height,X(-34),X(-34),X(68),X(68));}
      else{ctx.fillStyle=e.stage?'#302631':'#252c30';ctx.beginPath();ctx.ellipse(0,0,X(32),X(30),0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=e.stage?'#74515e':'#657073';ctx.lineWidth=X(4);ctx.stroke();ctx.fillStyle='#17191c';ctx.fillRect(X(-13),X(-14),X(26),X(32));}
      if(e.stage===1&&!(IMG.alien_parts&&IMG.ground_bunkers)){ctx.strokeStyle='#c0919f';ctx.lineWidth=X(1);ctx.beginPath();ctx.arc(X(-7),X(4),X(13),0.3,4.5);ctx.stroke();for(const [x,y,r] of [[-13,-8,4],[14,7,5],[4,16,3]]){ctx.fillStyle='#3b2038';ctx.beginPath();ctx.ellipse(X(x),X(y),X(r+2),X(r),0.4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d774a5';ctx.beginPath();ctx.arc(X(x-1),X(y-1),X(1.2),0,Math.PI*2);ctx.fill();}}
      drawGroundCharge(e);
      ctx.restore();return;
    }
    ctx.fillStyle='rgba(0,0,0,0.38)';ctx.beginPath();ctx.ellipse(X(3),X(7),X(26),X(18),0,0,Math.PI*2);ctx.fill();
    if(e.stage===1&&IMG.alien_parts){
      for(const side of [-1,1])alienLink(side*9,8,side*29,23,5);
    }else if(e.stage===1){ctx.lineCap='round';for(const side of [-1,1])for(let i=0;i<2;i++){ctx.strokeStyle=i?'#9a7383':'#3c263b';ctx.lineWidth=X(i?1.3:4);ctx.beginPath();ctx.moveTo(X(side*(7+i*3)),X(8));ctx.quadraticCurveTo(X(side*(22+i*3)),X(17-i*9),X(side*(29+i*4)),X(23-i*4));ctx.stroke();}}
    if(IMG.ground_sentries){const im=IMG.ground_sentries,w=im.width/3;ctx.imageSmoothingEnabled=true;ctx.drawImage(im,e.stage*w,0,w,im.height,X(-26),X(-26),X(52),X(52));}
    else{const bio=e.stage>0;ctx.lineCap='round';for(const side of [-1,1])for(const y of [-12,12]){ctx.strokeStyle=bio?'#715365':'#69747a';ctx.lineWidth=X(4);ctx.beginPath();ctx.moveTo(X(side*8),X(y*0.5));ctx.lineTo(X(side*22),X(y));ctx.lineTo(X(side*24),X(y+7));ctx.stroke();}
      let g=GROUND_FALLBACK_GRADIENT[bio?1:0];if(!g){g=ctx.createRadialGradient(X(-5),X(-6),X(2),0,0,X(21));g.addColorStop(0,bio?'#a07583':'#a5a38e');g.addColorStop(1,bio?'#362236':'#27323a');GROUND_FALLBACK_GRADIENT[bio?1:0]=g;}ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,X(17),X(20),0,0,Math.PI*2);ctx.fill();}
    if(e.stage===1&&!(IMG.alien_parts&&IMG.ground_sentries)){ctx.fillStyle='#42223c';for(const [x,y,r] of [[-13,-4,5],[10,9,4],[5,-13,3]]){ctx.beginPath();ctx.ellipse(X(x),X(y),X(r+1),X(r),0.35,0,Math.PI*2);ctx.fill();ctx.fillStyle='#c66f9b';ctx.beginPath();ctx.arc(X(x-1),X(y-1),X(1.2),0,Math.PI*2);ctx.fill();}ctx.strokeStyle='#b68a99';ctx.lineWidth=X(0.8);ctx.beginPath();ctx.moveTo(X(-16),X(-7));ctx.quadraticCurveTo(0,X(-19),X(15),X(-6));ctx.stroke();}
    ctx.save();
    ctx.rotate(e.aim-Math.PI/2);
    for(const offset of (e.variant?[-7,7]:[0])){ctx.fillStyle=e.stage?'#382433':'#1a252e';
      if(e.stage&&IMG.alien_parts){
        ctx.imageSmoothingEnabled=true;
        ctx.drawImage(IMG.alien_parts,510,0,235,390,(offset-6)*K,2*K,12*K,18*K);
        continue;
      }
      if(IMG.ground_sentries&&!e.stage){
        continue;
      }
      if(e.stage){ctx.beginPath();ctx.moveTo(X(offset-5),X(7));ctx.quadraticCurveTo(X(offset-8),X(13),X(offset-5),X(20));ctx.quadraticCurveTo(X(offset),X(24),X(offset+5),X(20));ctx.quadraticCurveTo(X(offset+8),X(13),X(offset+5),X(7));ctx.closePath();ctx.fill();}else{ctx.beginPath();ctx.roundRect(X(offset-4),X(8),X(8),X(13),X(2));ctx.fill();}
      ctx.fillStyle='#887459';ctx.beginPath();ctx.ellipse(X(offset),X(18),X(2.2),X(3),0,0,Math.PI*2);ctx.fill();}
    ctx.restore();drawGroundCharge(e);ctx.restore();
}

function blit(img,x,y,sc){sc=sc||1;const w=img.width*sc,h=img.height*sc;ctx.drawImage(img,X(x)-Math.floor(w/2),X(y)-Math.floor(h/2),w,h);}
function seg(x,y,r,fill,edge){ctx.fillStyle=edge;ctx.fillRect(Math.round(x-r-1),Math.round(y-r-1),r*2+2,r*2+2);ctx.fillStyle=fill;ctx.fillRect(Math.round(x-r),Math.round(y-r),r*2,r*2);}
// Wave-six lurker: layered carapace over articulated, shaded tendrils.
// The endpoint expression matches the existing tip collision in update().
const LURKER_BANDS=[[1,5],[6,10],[11,14]]; // segment ranges sharing one stroke width, base to tip
function drawLurkerArt(e){
  // Keep moving joints and the breathing shell on the same fractional grid.
  const px=v=>v*K;
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(let j=0;j<e.tent.length;j++){
    const tn=e.tent[j],sw=Math.sin(e.t*0.05+tn.ph);
    const brace=Math.max(0,1-e.ct/25),flinch=creatureFlinch(e);
    const ax=e.x+(j-1.5)*(11+brace*3),ay=e.y+12-5*flinch;
    const tx=e.x+sw*tn.len*1.2,ty=e.y+18+tn.len*1.6;
    const points=[{x:ax,y:ay,r:4.5}];
    for(let i=1;i<=14;i++){const f=i/14,k=1-f;points.push({x:k*k*ax+2*k*f*(ax+sw*(22-10*brace)+(j-1.5)*((e.recoil||0)-flinch*5))+f*f*tx,y:k*k*ay+2*k*f*(ay+tn.len*0.9)+f*f*ty,r:4.5-3*f});}
    if(IMG.alien_parts){
      for(let i=0;i<14;i+=2){
        const a=points[i],b=points[i+2];
        alienLink(a.x,a.y,b.x,b.y,i===12?5:a.r*2.25,i===12);
      }
      continue;
    }
    // Finish each shading layer before the next, so joins never become metal-like rings. The taper is three width
    // bands per pass (9 strokes per tentacle) rather than a stroke per segment (42): the round joins hide the steps,
    // and this was the single largest draw cost on levels 2-3 (~170 strokes per lurker per frame).
    for(let pass=0;pass<3;pass++){const offset=pass===2?0.8:0;ctx.strokeStyle=['#130e20','#70445f','#a77586'][pass];
      for(const [a,b] of LURKER_BANDS){const r=points[(a+b)>>1].r;ctx.lineWidth=X(pass===0?r*2+2:pass===1?r*2:Math.max(0.6,r*0.45));
        ctx.beginPath();ctx.moveTo(px(points[a-1].x-offset),px(points[a-1].y-offset));for(let i=a;i<=b;i++)ctx.lineTo(px(points[i].x-offset),px(points[i].y-offset));ctx.stroke();}}
    // Pale tapered hook keeps the existing harmful tip easy to locate.
    ctx.beginPath();ctx.moveTo(px(tx-2),px(ty-4));ctx.quadraticCurveTo(px(tx),px(ty+3),px(tx+3),px(ty-3));ctx.strokeStyle='#d1b4c8';ctx.lineWidth=X(1);ctx.stroke();
  }
  const breath=1+Math.sin(e.t*0.07)*0.018;
  ctx.imageSmoothingEnabled=true;
  if(IMG.lurker_body)ctx.drawImage(IMG.lurker_body,px(e.x-31*breath),px(e.y-26*breath),px(62*breath),px(52*breath));
  else{ctx.fillStyle='#321e38';ctx.beginPath();ctx.ellipse(px(e.x),px(e.y),X(29),X(24),0,0,Math.PI*2);ctx.fill();
    for(let j=-1;j<=1;j++){ctx.fillStyle=j===0?'#805270':'#59364f';ctx.beginPath();ctx.ellipse(px(e.x+j*15),px(e.y-5),X(11),X(18),j*0.3,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#d7a34e';ctx.beginPath();ctx.ellipse(px(e.x+j*14),px(e.y+4),X(2),X(4),0,0,Math.PI*2);ctx.fill();}}

  // Firing organ swells and brightens during the existing 25-tick charge.
  const charge=e.ct<25?1-e.ct/25:0,glow=0.28+charge*0.65;
  const opacity=ctx.globalAlpha;ctx.globalAlpha=opacity*glow;ctx.fillStyle='#fa459a';ctx.beginPath();ctx.ellipse(px(e.x),px(e.y+20),X(2.2+charge*1.2),X(3.2+charge),0,0,Math.PI*2);ctx.fill();
  if(charge>0){ctx.globalAlpha=opacity*charge;ctx.strokeStyle='#ff9ed0';ctx.lineWidth=X(0.7);ctx.beginPath();ctx.arc(px(e.x),px(e.y+20),X(6-charge*2),0,Math.PI*2);ctx.stroke();}
  ctx.restore();
}


// The original skimmer core now sits inside a broad membrane so the Spore Ray reads wide even at gameplay scale.
function drawSporeSkimmer(e){
  const bank=Math.sin(e.t*0.045+e.ph),charge=e.y>24&&e.y<LH-105&&e.ct<=36?1-e.ct/36:0;
  ctx.save();ctx.translate(e.x*K,e.y*K);ctx.rotate(bank*0.16);ctx.imageSmoothingEnabled=true;
  const hit=creatureFlinch(e),kick=(e.recoil||0)/10;
  for(const side of [-1,1]){
    const beat=Math.sin(e.t*0.13+side*0.44)*(1-charge);
    const reach=30+beat*2+charge*4-hit*6-kick*4,tip=beat*7+bank*side*3-charge*8+kick*10;
    ctx.save();ctx.scale(side*K,K);
    if(IMG.ray_wing){
      ctx.translate(4,0);ctx.transform(1,(tip+10)/(reach-4),0,1,0,0);
      ctx.drawImage(IMG.ray_wing,0,-17,reach-4,36);
      ctx.restore();continue;
    }
    ctx.beginPath();ctx.moveTo(4,-17);ctx.quadraticCurveTo(21,-16+beat*3,reach,tip);
    ctx.quadraticCurveTo(23,tip-3,18,0);ctx.lineTo(reach-4,tip+11);
    ctx.quadraticCurveTo(14,9,4,19);ctx.closePath();
    ctx.fillStyle='#502139';ctx.strokeStyle='#180f20';ctx.lineWidth=2;ctx.fill();ctx.stroke();
    ctx.lineWidth=0.85;ctx.strokeStyle=charge>0.6?'#ffd089':'#c28a88';ctx.stroke();
    for(let n=1;n<=4;n++){
      ctx.beginPath();ctx.moveTo(6,6-n*4);ctx.quadraticCurveTo(14,-n*3,reach-10+n*2,tip-n);
      ctx.strokeStyle=n===4?'#ecc7a0':'#995166';ctx.lineWidth=n===4?1.2:0.55;ctx.stroke();
    }
    ctx.restore();
  }
  if(IMG.spore_skimmer)ctx.drawImage(IMG.spore_skimmer,X(-14),X(-20),X(28),X(40));
  else{ctx.fillStyle='#532e30';ctx.beginPath();ctx.moveTo(0,X(24));ctx.lineTo(X(-20),X(-12));ctx.lineTo(0,X(-20));ctx.lineTo(X(20),X(-12));ctx.closePath();ctx.fill();
    ctx.fillStyle='#d4b583';ctx.beginPath();ctx.moveTo(0,X(22));ctx.lineTo(X(-7),X(-12));ctx.lineTo(X(7),X(-12));ctx.closePath();ctx.fill();
    ctx.fillStyle='#db872f';ctx.beginPath();ctx.ellipse(0,X(-5),X(5),X(9),0,0,Math.PI*2);ctx.fill();}
  ctx.strokeStyle='#6d4052';ctx.lineWidth=X(2);for(const side of [-1,1]){
    if(IMG.alien_parts){
      const knee=side*10+bank*2;
      alienLink(side*7,15,knee,23,3);
      alienLink(knee,23,side*8+Math.sin(e.t*0.13+side)*5,32-hit*6-charge*4,2.5,true);
      continue;
    }
    ctx.beginPath();ctx.moveTo(X(side*7),X(15));ctx.quadraticCurveTo(X(side*12+bank*3),X(27),X(side*8+Math.sin(e.t*0.13+side)*5),X(32-hit*6-charge*4));ctx.stroke();}
  for(const side of [-1,0,1])organLight(side*8,11,charge);
  ctx.restore();
}

// The sheet faces down. Both organs brighten as the existing wind-up expires.
function drawLateBody(e,rammer,heat,angle){
  const sheet=IMG.late_creatures,attack=e.state===2;
  ctx.save();ctx.translate(e.x*K,e.y*K);ctx.rotate(angle);ctx.scale(K,K);
  ctx.imageSmoothingEnabled=true;
  const flex=attack?-0.07:heat*0.09+Math.sin(e.t*0.11+e.ph)*0.025;
  ctx.scale(1+flex,1-flex);
  if(rammer)ctx.drawImage(sheet,0,0,768,375,-34,-22,68,44);
  else ctx.drawImage(sheet,180,375,408,465,-15,-16,30,34);
  if(heat||e.flash>0){
    const radius=(rammer?20:12)*(0.65+heat*0.35);
    const glow=ctx.createRadialGradient(0,0,0,0,0,radius);
    glow.addColorStop(0,'#fffad5');glow.addColorStop(0.4,'#ff6918');glow.addColorStop(1,'#ff350000');
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=e.flash>0?1:0.35+heat*0.65;
    ctx.fillStyle=glow;ctx.fillRect(-radius,-radius,2*radius,2*radius);
    if(e.state===1){
      ctx.strokeStyle='#ffe4ae';ctx.lineWidth=0.9;ctx.beginPath();
      ctx.arc(0,0,radius*(1.2-heat*0.75),0,Math.PI*2);ctx.stroke();
    }
  }
  ctx.restore();
}
function drawCarapaceRammer(e){
  const tell=e.state===1,charging=e.state===2,open=tell?1-e.ct/45:charging?1:0,tilt=charging?Math.atan2(e.vy,e.vx)+Math.PI/2:Math.sin(e.t*0.025+e.ph)*0.08;
  if(IMG.late_creatures)return drawLateBody(e,true,open,charging?tilt-Math.PI:tilt);
  ctx.save();ctx.translate(e.x*K,e.y*K);ctx.rotate(tilt);
  if(charging){ctx.globalAlpha=0.3;ctx.fillStyle='#c96767';for(const side of [-1,1])ctx.fillRect(X(side*15-3),X(-31),X(6),X(18));ctx.globalAlpha=1;}
  ctx.fillStyle='#251824';ctx.strokeStyle='#d1b8a5';ctx.lineWidth=X(2);ctx.beginPath();ctx.moveTo(0,X(-23));ctx.quadraticCurveTo(X(-24),X(-25),X(-34),X(-5));ctx.lineTo(X(-24),X(14));ctx.quadraticCurveTo(X(-11),X(7),0,X(20));ctx.quadraticCurveTo(X(11),X(7),X(24),X(14));ctx.lineTo(X(34),X(-5));ctx.quadraticCurveTo(X(24),X(-25),0,X(-23));ctx.fill();ctx.stroke();
  ctx.fillStyle='#6c5361';for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(X(side*18),X(-5),X(12),X(16),side*0.25,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#9d8790';ctx.lineWidth=X(1);ctx.stroke();}
  ctx.fillStyle=tell||charging?'#ffae68':'#734451';ctx.beginPath();ctx.ellipse(0,X(1+open*3),X(4+open*4),X(7+open*2),0,0,Math.PI*2);ctx.fill();
  if(tell){ctx.globalAlpha=0.45+open*0.45;ctx.strokeStyle='#ffd49b';ctx.beginPath();ctx.arc(0,X(1),X(14-open*5),0,Math.PI*2);ctx.stroke();}
  ctx.restore();
}

function hunterTendrils(e){
  const heading=e.state===2?Math.atan2(e.vy,e.vx):Math.PI/2,reach=e.state===2?44:e.state===1?32:26,wave=Math.sin(e.t*0.12+e.ph)*6;
  return[-0.72,0.04,0.7].map((spread,i)=>{const a=heading+spread,root={x:e.x+Math.cos(a)*7,y:e.y+Math.sin(a)*7},tip={x:e.x+Math.cos(a)*reach,y:e.y+Math.sin(a)*reach};return{root,tip,cp:{x:(root.x+tip.x)/2+Math.cos(a+Math.PI/2)*wave*(i-1),y:(root.y+tip.y)/2+Math.sin(a+Math.PI/2)*wave*(i-1)}};});
}
function hunterTipPoints(e){return hunterTendrils(e).map(t=>t.tip);}
// Overlap the painted socket along the quadratic, ending the ivory barb at the hit point.
function drawHunterArm({root,cp,tip},lunging){
  const count=lunging?7:5;
  let x=root.x,y=root.y;
  for(let i=1;i<=count;i++){
    const u=i/count,v=1-u;
    const nx=v*v*root.x+2*u*v*cp.x+u*u*tip.x,ny=v*v*root.y+2*u*v*cp.y+u*u*tip.y;
    const width=5+v*3,length=Math.hypot(nx-x,ny-y);
    ctx.save();ctx.translate(nx*K,ny*K);ctx.rotate(Math.atan2(ny-y,nx-x)-Math.PI/2);
    ctx.scale(K,K);
    ctx.drawImage(IMG.late_creatures,348,680,72,i===count?144:57,-width/2,-length-2,width,length+2);
    ctx.restore();x=nx;y=ny;
  }
}
function drawTendrilHunter(e){
  const tell=e.state===1,lunging=e.state===2;
  if(IMG.late_creatures){
    ctx.save();ctx.imageSmoothingEnabled=true;
    for(const arm of hunterTendrils(e))drawHunterArm(arm,lunging);
    ctx.restore();
    return drawLateBody(e,false,tell?1-e.ct/36:lunging?1:0,lunging?Math.atan2(e.vy,e.vx)-Math.PI/2:0);
  }
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';for(const [i,tn] of hunterTendrils(e).entries()){
    ctx.strokeStyle='#170f1c';ctx.lineWidth=X(lunging?7:6);ctx.beginPath();ctx.moveTo(tn.root.x*K,tn.root.y*K);ctx.quadraticCurveTo(tn.cp.x*K,tn.cp.y*K,tn.tip.x*K,tn.tip.y*K);ctx.stroke();
    ctx.strokeStyle=i===1?'#96657d':'#6e475e';ctx.lineWidth=X(lunging?3.5:2.5);ctx.stroke();ctx.fillStyle=lunging?'#f1c39a':'#b090a0';ctx.beginPath();ctx.arc(tn.tip.x*K,tn.tip.y*K,X(2.5),0,Math.PI*2);ctx.fill();
  }ctx.translate(e.x*K,e.y*K);ctx.fillStyle='#2a192b';ctx.strokeStyle=tell?'#e9b07d':'#987688';ctx.lineWidth=X(tell?2:1);ctx.beginPath();ctx.moveTo(0,X(-13));ctx.lineTo(X(11),X(-3));ctx.lineTo(X(7),X(11));ctx.lineTo(X(-5),X(14));ctx.lineTo(X(-13),0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=tell||lunging?'#ffac68':'#7d465b';ctx.beginPath();ctx.ellipse(0,X(3),X(tell?5:3),X(tell?6:4),0,0,Math.PI*2);ctx.fill();ctx.restore();
}
// Crawler legs and amber organ animate from the existing gait/lunge state.
function drawCrawlerArt(e){
  ctx.save();ctx.translate(e.x*K,e.y*K);ctx.scale(e.dir,1);ctx.lineCap='round';ctx.lineJoin='round';
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const root=-13+j*10,step=Math.sin(e.t*0.25+j*1.8+side)*3;
    const tuck=creatureFlinch(e);
    const knee=root+(e.lunge>0?-6:step)-4*tuck,foot=root+(e.lunge>0?-10:step*1.5)+3*tuck;
    if(IMG.alien_parts){
      const joint=side*(18-5*tuck);
      alienLink(root,side*8,knee,joint,5);
      alienLink(knee,joint,foot+4,side*24,4);
      alienLink(foot+4,side*24,foot+8,side*21,3,true);
      continue;
    }
    ctx.beginPath();ctx.moveTo(X(root),X(side*8));ctx.lineTo(X(knee),X(side*(18-5*tuck)));ctx.lineTo(X(foot+4),X(side*24));
    ctx.strokeStyle='#16180f';ctx.lineWidth=X(4);ctx.stroke();
    ctx.strokeStyle='#6c6545';ctx.lineWidth=X(2.4);ctx.stroke();
    ctx.strokeStyle='#b7ac80';ctx.lineWidth=X(0.7);ctx.stroke();
    ctx.beginPath();ctx.moveTo(X(foot+4),X(side*24));ctx.lineTo(X(foot+8),X(side*21));ctx.strokeStyle='#d6c8a2';ctx.lineWidth=X(1.2);ctx.stroke();
  }
  ctx.imageSmoothingEnabled=true;
  const breath=1+Math.sin(e.t*0.1)*0.015;
  ctx.drawImage(IMG.crawler_body,X(-25),X(-18*breath),X(50),X(36*breath));
  ctx.globalAlpha=e.lunge>0?0.85:0.25;ctx.fillStyle='#ffad37';
  ctx.beginPath();ctx.ellipse(X(15),0,X(e.lunge>0?3:2),X(2),0,0,Math.PI*2);ctx.fill();
  ctx.restore();
}


function drawCrawler(e){const cx=e.x*K,cy=e.y*K,d=e.dir;
  // spiky segmented body
  for(let i=0;i<5;i++){seg(cx-d*i*10,cy+i*3,10-i,i%2?'#4a7a20':'#6aa030','#1c3808');}
  for(let i=0;i<6;i++){ctx.fillStyle='#d0f060';ctx.fillRect(cx-24+i*10,cy-18-(i%2)*4,3,10);}
  // hooked arms reaching in direction of travel, animated
  const a=Math.sin(e.t*0.25)*6;
  for(const side of[-1,1]){const ax=cx+d*18,ay=cy+side*10+a*side;ctx.fillStyle='#1c3808';ctx.fillRect(Math.min(cx,ax),ay-2,Math.abs(ax-cx),5);
    ctx.fillStyle=C.s5;ctx.fillRect(ax-2,ay-2,d>0?12:-12,4);ctx.fillRect(ax+d*8,ay-2-side*6,4,side>0?-6:6);ctx.fillRect(ax+d*8,ay-2,4,side*8);}
  seg(cx+d*6,cy,3,e.lunge>0?C.magenta:'#ff8000','#000');}
// Shop previews and live equipment use the same renderers; these never change loadout state.
// Engine housing gradients are position-free (drawn under a translate), so one per tier serves every frame.
const ENGINE_GRADIENT=[];
function drawEngines(tier,sx,sy,frame=t,bank=0){
  // Cool exhaust and physical housings share the same two rear sockets.
  ctx.save();
  for(const [dx,dy] of SHIP_MOUNTS.engine){
    const side=Math.sign(dx),x=(sx+dx)*K,y=X(sy+dy+tier),length=15+tier*4+Math.sin(frame*0.84+side)*2-side*bank*6;
    ctx.save();ctx.translate(x,y);ctx.rotate(bank*0.22);ctx.translate(-x,-y);
    ctx.drawImage(THRUST_LIGHT,x-18,y-16,36,44);
    ctx.fillStyle='#176d8a';ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x,y+length);ctx.lineTo(x+5,y);ctx.fill();ctx.fillStyle='#b8faff';ctx.beginPath();ctx.moveTo(x-2,y);ctx.lineTo(x,y+length*0.7);ctx.lineTo(x+2,y);ctx.fill();ctx.restore();}
  ctx.restore();
  ctx.save();
  for(const [dx,dy] of SHIP_MOUNTS.engine){
    const x=(sx+dx)*K,y=X(sy+dy-13),w=5+tier;
    let metal=ENGINE_GRADIENT[tier];if(!metal){metal=ctx.createLinearGradient(-w,0,w,0);metal.addColorStop(0,'#20282e');metal.addColorStop(0.4,'#afbabd');metal.addColorStop(1,'#3b464c');ENGINE_GRADIENT[tier]=metal;}
    ctx.save();ctx.translate(x,y);ctx.fillStyle=metal;ctx.strokeStyle='#101820';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-w+1,0);ctx.quadraticCurveTo(-w-2,4,-w,11);ctx.lineTo(-w+1,20+tier*2);ctx.quadraticCurveTo(0,27+tier*2,w-1,20+tier*2);ctx.lineTo(w,8);ctx.quadraticCurveTo(w,2,w-2,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#d3dad9';ctx.globalAlpha=0.48;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-w+2,4);ctx.lineTo(-w+2,18+tier*2);ctx.stroke();ctx.globalAlpha=1;ctx.restore();
    for(let n=0;n<tier;n++){
      ctx.fillStyle='#20313c';ctx.fillRect(x-w-2,y+4+n*7,w*2+4,3);
      ctx.fillStyle='#a9eff5';ctx.fillRect(x-w,y+4+n*7,w*2,1);
    }
    ctx.fillStyle='#152b3a';ctx.beginPath();ctx.roundRect(x-w,y+20+tier*2,w*2,6,2);ctx.fill();
    ctx.fillStyle='#9ef4ff';ctx.beginPath();ctx.roundRect(x-w+2,y+23+tier*2,w*2-4,3,1.5);ctx.fill();
  }
  ctx.restore();
}
function drawShieldLayers(count,sx,sy,frame=t,hit=shieldHit){
  if(count<=0)return;
  for(const side of [-1,1]){const x=X(sx+side*9),y=X(sy-3);ctx.save();ctx.fillStyle='#26323a';ctx.strokeStyle='#bca16a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=count>1?'#d9ffff':'#47cadf';ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();ctx.restore();}
  ctx.save();const pulse=1+Math.sin(frame*0.08)*0.015;
  ctx.strokeStyle=hit>0?'#eaffff':'#66dce9';ctx.lineWidth=hit>0?3:1;
  ctx.globalAlpha=hit>0?0.85:0.3;
  ctx.beginPath();ctx.ellipse(X(sx),X(sy),X(25*pulse),X(29*pulse),0,0,Math.PI*2);ctx.stroke();
  if(count>1){ctx.globalAlpha=hit>0?0.5:0.16;ctx.beginPath();ctx.ellipse(X(sx),X(sy),X(28*pulse),X(32*pulse),0,0,Math.PI*2);ctx.stroke();}
  ctx.restore();
}
// One layered assembly for live flight and previews; structural braces disappear beneath the hull.
function drawShipConnectors(x,y,loadout){
  if(IMG.armament){
    // The wing runs under the fuselage and ends inside the outermost socket.
    const span=loadout.sideLaser?51:loadout.rockets?41:[0,17,19,25,29,36][loadout.weapon];
    if(span){
      const depth=span>30?25:19;
      ctx.save();ctx.imageSmoothingEnabled=true;
      ctx.drawImage(IMG.armament,0,0,560,210,(x-span)*K,(y+6-depth)*K,span*2*K,depth*K);
      ctx.restore();
    }
    return;
  }
  ctx.save();ctx.lineCap='round';
  if(loadout.rockets)for(const side of [-1,1]){ctx.strokeStyle='#0e1820';ctx.lineWidth=X(7);ctx.beginPath();ctx.moveTo(X(x+side*5),X(y+4));ctx.lineTo(X(x+side*35),X(y-5));ctx.stroke();ctx.strokeStyle='#78888d';ctx.lineWidth=X(1);ctx.stroke();}
  if(loadout.sideLaser)for(const side of [-1,1]){ctx.strokeStyle='#0d171f';ctx.lineWidth=X(9);ctx.beginPath();ctx.moveTo(X(x+side*5),X(y+4));ctx.lineTo(X(x+side*45),X(y-5));ctx.stroke();ctx.strokeStyle='#64777f';ctx.lineWidth=X(1);ctx.stroke();}
  ctx.restore();}
// Source dimensions never determine the flight silhouette or Workshop mount positions.
function drawHull(x,y,w=79,h=100){
  const hull=IMG.player_hd||IMG.player_hull||IMG.player||SHIP;
  ctx.save();ctx.imageSmoothingEnabled=!!IMG.player_hd;
  ctx.drawImage(hull,x-w/2,y-h/2,w,h);ctx.restore();
}
const THRUST_LIGHT=(()=>{
  const light=document.createElement('canvas');light.width=light.height=96;
  const g=light.getContext('2d'),halo=g.createRadialGradient(48,48,0,48,48,48);
  halo.addColorStop(0,'#d9ffff');halo.addColorStop(0.3,'rgba(31,199,255,.68)');halo.addColorStop(1,'rgba(0,104,255,0)');
  g.fillStyle=halo;g.fillRect(0,0,96,96);return light;
})();
function drawShipAssembly(x,y,loadout,frame=t,gunFlash=0,pods=0,podFlash=0,podSide=-1,shieldFlash=0,laserPhase=0,laserT=0,bank=0){
  ctx.save();ctx.translate(x*K,y*K);
  // The hull rolls fully. Outboard mounts follow with a smaller roll to keep beams aligned.
  ctx.rotate(bank*0.055);ctx.scale(1-bank*bank*0.105,1);
  drawEquipmentModule('engine',loadout.engine,0,0,{frame,bank});
  ctx.restore();
  ctx.save();ctx.translate(x*K,y*K);ctx.rotate(bank*.035);ctx.translate(-x*K,-y*K);
  drawShipConnectors(x,y,loadout);
  if(IMG.armament)drawEquipmentModule('primary',loadout.weapon,x,y,{frame,flash:gunFlash});
  ctx.restore();
  ctx.save();ctx.translate(x*K,y*K);ctx.rotate(bank*0.055);ctx.scale(1-bank*bank*0.105,1);
  drawHull(0,0);
  if(IMG.player_hd&&Math.abs(bank)>0.04){
    // Hinged airbrake on the rising wing, with its own moving highlight.
    ctx.scale(Math.sign(bank),1);ctx.translate(-27,21);ctx.rotate(-Math.abs(bank)*0.36);
    ctx.globalAlpha=Math.abs(bank);ctx.fillStyle='#142435';ctx.fillRect(-6,-2,12,5);
    ctx.fillStyle='#ffe5a0';ctx.fillRect(-6,-2,12,1.4);
  }
  ctx.restore();
  ctx.save();ctx.translate(x*K,y*K);ctx.rotate(bank*.035);ctx.translate(-x*K,-y*K);
  if(!IMG.armament)drawEquipmentModule('primary',loadout.weapon,x,y,{frame,flash:gunFlash});
  drawEquipmentModule('ordnance',loadout.rockets,x,y,{frame,open:pods,flash:podFlash,side:podSide});
  drawEquipmentModule('defence',loadout.shield,x,y,{frame,flash:shieldFlash});
  drawEquipmentModule('support',loadout.orb,x,y,{frame});
  drawEquipmentModule('sideWeapon',loadout.sideLaser,x,y,{frame,laserPhase,laserT});
  ctx.restore();
}
function activeLoadout(){const loadout=savedLoadout();loadout.weapon=wpn;loadout.shield=shield;loadout.orb=orbActive?1:0;return loadout;}
function drawEquipmentPreview(kind,tier,x,y,scale=0.56){
  // A checkpoint preview starts from the live ship; the title Workshop starts from the saved launch fit.
  const loadout=candidateLoadout(shopFromSector?activeLoadout():savedLoadout(),kind,tier);
  ctx.save();ctx.translate(X(x),X(y));ctx.scale(scale,scale);
  drawShipAssembly(0,0,loadout,0,0,loadout.rockets?24:0);
  ctx.restore();
}
function drawWorkshopShip(kind,tier,x,y,scale=0.56){const loadout=candidateLoadout(savedLoadout(),kind,tier);
  ctx.save();ctx.translate(X(x),X(y));ctx.scale(scale,scale);drawShipAssembly(0,0,loadout,0,0,loadout.rockets?24:0);ctx.restore();}
function drawEquipmentIcon(id,tier,x,y,scale=0.5){ctx.save();ctx.translate(X(x),X(y));ctx.scale(scale,scale);
  if(id==='primary')drawGunMounts(tier,0,16,0);
  else if(id==='engine')drawEngines(tier,0,-16,0);
  else if(id==='defence')drawShieldLayers(Math.max(1,tier),0,0,0,0);
  else if(id==='ordnance')drawRocketPods(0,0,24,0,-1,tier);
  else if(id==='support')drawSeekerOrb(0,0,0,0);
  else if(id==='sideWeapon')drawSideLaserMounts(0,0,0,0,EQUIPMENT.sideWeapon.tiers[1].recharge);
  else if(id==='life'){for(let i=2;i>=0;i--){ctx.globalAlpha=i?0.42:1;drawHull(i*9,-i*5);}}
  ctx.restore();}
function drawShip(){if(mode==='title')return;if(ship.inv>0&&Math.floor(ship.inv/4)%2===0&&mode==='play')return;
  if(orbActive)drawSeekerOrb(orbX,orbY,t,orbFlash);
  const loadout=activeLoadout();loadout.orb=0;
  drawShipAssembly(ship.x,ship.y,loadout,t,muzz,podOpen,rocketFlash,rocketSide,shieldHit,sideLaserPhase,sideLaserT,ship.bank);
}

// Separate beneficial capsules from hostile red plasma and orange explosions.
function drawCapsule(d,y,p){
  const key=d.k==='w'?'icon_w':d.k==='b'?'icon_b':'icon_s';
  const colour=d.k==='w'?'#75ffce':d.k==='b'?'#ffdf80':'#8acfff';
  ctx.save();ctx.translate(d.x*K,y*K);
  if(IMG.ordnance){
    const cx=d.k==='b'?137:d.k==='w'?384:629,r=35*p;
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(IMG.ordnance,cx-116,4,232,232,-r,-r,2*r,2*r);
    ctx.restore();return;
  }
  if(IMG[key]){
    ctx.scale(p,p);ctx.beginPath();
    for(let j=0;j<6;j++){const a=j*Math.PI/3;ctx.lineTo(Math.cos(a)*33,Math.sin(a)*33);}
    ctx.closePath();ctx.fillStyle='#071522';ctx.fill();
    ctx.strokeStyle='#030c13';ctx.lineWidth=7;ctx.stroke();
    ctx.strokeStyle=colour;ctx.lineWidth=3;ctx.stroke();
    ctx.globalAlpha=0.18;img(key,0,0,0.62);ctx.globalAlpha=1;
  }else blit(d.k==='w'?CAP_W:d.k==='b'?CAP_B:CAP_S,0,0,2*p);
  txt(d.k.toUpperCase(),0,-5,colour,15,'center');
  ctx.restore();
}

// Small, time-only drift. Position-dependent phases jump during descent and salvage recall.
function pickupBob(tick){return reduceEffects?0:Math.sin(tick*.045)*.65;}

// Cache each turn at display resolution. The face and its badge travel as a single sprite.
const coreCoins=new Map(),COIN_MID=12;
let coinStep=0;
function coreCoin(value,pose,size){
  if(coinStep!==displayStep){coreCoins.clear();coinStep=displayStep;}
  const key=(value*64+size)*32+pose;
  if(coreCoins.has(key))return coreCoins.get(key);
  const coin=document.createElement('canvas'),side=size*displayStep;
  coin.width=side;coin.height=side+(value>1?10*displayStep:0);
  const c=coin.getContext('2d'),turn=(pose-COIN_MID)/COIN_MID;
  const angle=.32*turn,dx=5*Math.sin(angle);
  c.save();c.scale(side/96,side/96);c.translate(48,46);
  function gold(...stops){
    const g=c.createLinearGradient(-27+turn*28,-38,27+turn*28,38);
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
    return g;
  }
  function disc(r,fill,x=0,y=0){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  c.scale(Math.cos(angle),1);
  disc(45,'#1d1009',-dx,3);
  disc(43,gold('#562407','#ffba32','#793001','#f7a623','#5c2403'),-dx,3);
  c.translate(dx,-1);
  const rim=value===10?'#fffefa':value===5?'#fff3ca':value===2?'#ffe189':'#ffc449';
  disc(43,gold('#ffbd26','#fffed2',rim,'#ab4c06','#fff7ac','#ff990a'));
  disc(40,gold('#a84b06','#ffe661','#c16a08','#ffb627','#7f3200'));
  c.save();
  for(let i=0;i<24;i++){
    c.rotate(Math.PI/12);
    c.fillStyle=i%3?'#672900':'#fff9bd';
    c.fillRect(-2,-40,4,6);
  }
  c.restore();
  disc(35,gold('#884402','#fda211','#fff096','#d87301','#fff8ad'));
  disc(32,gold('#391704','#6b2900','#2b1409','#8a3800'));
  // Raised gold currency stamp over a recessed bronze field.
  for(const [y,ink,width] of [[2,'#190e06',13],[0,'#d07403',12],[-1,gold('#ffbb13','#ffffc4','#ffcb30','#fff694'),10]]){
    c.strokeStyle=ink;c.lineWidth=width;c.beginPath();
    c.arc(0,y,18,.225*Math.PI,1.775*Math.PI);c.stroke();
    c.fillStyle=ink;c.fillRect(-4,y-28,8,9);c.fillRect(-4,y+19,8,9);
  }
  c.strokeStyle='#fffce1';c.lineWidth=3;c.beginPath();
  c.arc(0,0,41,3.72+turn*.63,4.14+turn*.63);c.stroke();
  if(pose>=17&&pose<=23){
    const light=1-Math.abs(pose-20)/4;
    c.translate(21,-31);c.scale(light,light);c.fillStyle='#fffde6';
    c.beginPath();c.moveTo(0,-14);c.lineTo(3,-3);c.lineTo(12,0);c.lineTo(3,3);
    c.lineTo(0,14);c.lineTo(-3,3);c.lineTo(-12,0);c.lineTo(-3,-3);c.fill();
  }
  c.restore();
  if(value>1){
    const w=value===10?24:18;
    c.scale(displayStep/K,displayStep/K);c.translate(size,2*size+6);
    c.fillStyle='#241602';c.strokeStyle='#ffcf66';c.lineWidth=1.5;
    c.beginPath();c.roundRect(-w,-12,2*w,24,8);c.fill();c.stroke();
    c.font='800 21px "Segoe UI", Arial, sans-serif';
    c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fff0b2';
    c.fillText('×'+value,0,0,2*w-4);
  }
  coreCoins.set(key,coin);return coin;
}
function drawCoin(x,y,size,value=1,turn=0){
  const pose=COIN_MID+Math.round(turn*COIN_MID),side=size*K;
  const coin=coreCoin(value,pose,size),smooth=ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(coin,x*K-side/2,y*K-side/2,side,coin.height*K/displayStep);
  ctx.imageSmoothingEnabled=smooth;
}
function drawCoreDrop(d,bob){
  const value=d.value||1,y=d.y+(reduceEffects?0:bob);
  const size=value>=10?28:value>=5?25:value===2?23:21;
  drawCoin(d.x,y,size,value,reduceEffects?0:Math.sin(t*.036+d.x*.03));
}

// Draw-only effects. Smoke clears before the last armour fragments cool.
function drawMegaWave(r){
  const age=40-r.life,radius=r.r*1.58;
  ctx.save();ctx.translate(r.x*K,r.y*K);ctx.scale(K,K);
  ctx.imageSmoothingEnabled=true;ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=(reduceEffects ? .52 : .93)*Math.min(1,r.life/22);
  ctx.rotate(age*.017);
  ctx.drawImage(IMG.arrival,1024,512,512,512,-radius,-radius,2*radius,2*radius);
  if(!reduceEffects){
    const echo=radius*.68;
    ctx.globalAlpha*=.47;ctx.rotate(-age*.05);
    ctx.drawImage(IMG.arrival,1024,512,512,512,-echo,-echo,2*echo,2*echo);
  }
  ctx.restore();
}
function drawDetonation(b){
  const bossBlast=b.kind==='exp_boss',duration=bossBlast?BLAST_TICKS:24;
  const p=1-b.life/duration,size=bossBlast?470:b.kind==='exp_big'?192:112;
  ctx.save();ctx.translate(b.x*K,b.y*K);ctx.imageSmoothingEnabled=true;
  if(p<0.48){
    ctx.globalAlpha=0.58*(1-p/0.48);
    ctx.strokeStyle='#ffdb96';ctx.lineWidth=3-p*5;
    ctx.beginPath();ctx.arc(0,0,size*(0.1+1.1*p),0,Math.PI*2);ctx.stroke();
  }
  ctx.rotate((b.x*0.37+b.y)*0.7);
  const phase=Math.min(8,Math.sqrt(p)*8.4),frame=Math.floor(phase);
  const width=size*(0.85+0.42*p);
  for(let i=frame;i<=Math.min(8,frame+1);i++){
    ctx.globalAlpha=(1-Math.abs(phase-i))*Math.min(1,2.5*(1-p));
    ctx.drawImage(IMG.detonation,i%3*320,Math.floor(i/3)*320,320,320,-width/2,-width/2,width,width);
  }
  ctx.restore();
}
// Light pollen drifts upwards while the heavier shell pieces tumble outwards.
function drawHusk(b){
  ctx.save();ctx.translate(b.x*K,b.y*K);ctx.rotate(b.spin+b.life*0.14);
  ctx.globalAlpha=Math.min(1,b.life/14);
  if(b.large){
    ctx.scale(0.3+Math.abs(Math.sin(b.spin+b.life*0.17)),1);
    ctx.fillStyle='#683d62';ctx.beginPath();ctx.moveTo(-8,5);
    ctx.quadraticCurveTo(-4,-11,8,-5);ctx.quadraticCurveTo(2,-2,-8,5);ctx.fill();
    ctx.strokeStyle='#f1dfb9';ctx.lineWidth=2;ctx.stroke();
  }else{
    ctx.fillStyle='#baf18a';
    for(let i=0;i<3;i++){
      ctx.beginPath();ctx.ellipse(i*5,Math.sin(i+b.spin)*5,2.4-i*0.5,1.3,0,0,Math.PI*2);ctx.fill();
    }
  }
  ctx.restore();
}
function drawRupture(b){
  const finale=b.kind==='exp_boss',p=1-b.life/(finale?BLAST_TICKS:24);
  const span=(finale?400:b.kind==='exp_big'?165:90)*(0.65+0.55*Math.sqrt(p));
  ctx.save();ctx.translate(b.x*K,b.y*K);ctx.rotate(b.x*0.07+b.y*0.13);
  ctx.imageSmoothingEnabled=true;
  const phase=Math.min(8,1+9*p),first=Math.floor(phase);
  if(IMG.rupture){
    for(let i=first;i<=Math.min(8,first+1);i++){
      ctx.globalAlpha=(1-Math.abs(phase-i))*Math.min(1,3*(1-p));
      ctx.drawImage(IMG.rupture,i%3*256,Math.floor(i/3)*256,256,256,-span/2,-span/2,span,span);
    }
  }
  // Outward jets also provide a distinct fallback without the painted sheet.
  ctx.globalAlpha=(1-p)*(IMG.rupture?0.52:1);
  for(let j=0;j<11;j++){
    ctx.rotate(2*Math.PI/11);
    const r=span*(0.16+0.36*p)*(1+0.15*Math.sin(j*7));
    ctx.fillStyle=j%3?'#c7ffa8':'#f4d6a9';
    ctx.beginPath();ctx.ellipse(r,0,span*0.06*(1-p)+1,span*0.014,0.3,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}
function drawShard(b){
  ctx.save();ctx.translate(b.x*K,b.y*K);
  ctx.globalAlpha=Math.min(1,b.life/10);
  ctx.strokeStyle='#ffae46';ctx.lineWidth=b.large?2:1;
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-b.vx*6,-b.vy*6);ctx.stroke();
  ctx.rotate(b.spin+b.life*(b.large?0.22:-0.36));
  if(b.large)ctx.scale(1.65,1.65);
  if(b.blade&&IMG.foundry_spider){
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(IMG.foundry_spider,106,264,65,74,-5,-10,10,20);
    ctx.restore();return;
  }
  if((worldStage===0||b.industrial)&&IMG.foundry_wrecks){
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(IMG.foundry_wrecks,384,384,384,384,-8,-8,16,16);
    if(b.life>17){ctx.globalCompositeOperation='lighter';ctx.drawImage(FOUNDRY_HEAT,-7,-7,14,14);}
    ctx.restore();return;
  }
  ctx.fillStyle=b.life>17?'#ffac40':'#593d35';
  ctx.beginPath();ctx.moveTo(-5,-2);ctx.lineTo(4,-3);ctx.lineTo(2,3);ctx.lineTo(-3,1);ctx.fill();
  ctx.fillStyle=b.life>14?'#fff3bc':'#c68154';ctx.fillRect(-4,-2,7,1.5);
  ctx.restore();
}

function drawField(){ctx.save();ctx.beginPath();ctx.rect(X(PX),0,X(PW),H);ctx.clip();
  if(WORLD_TILES[worldStage])drawWorld();else{
  ctx.fillStyle='#04030a';ctx.fillRect(X(PX),0,X(PW),H);
  if(IMG.px_nebula){const layer=(nm,sp,al)=>{const im=IMG[nm];if(!im)return;const y=Math.floor((scroll*sp)%im.height);if(al!==undefined)ctx.globalAlpha=al;ctx.drawImage(im,0,0,X(PW),im.height,X(PX),y-im.height,X(PW),im.height);ctx.drawImage(im,0,0,X(PW),im.height,X(PX),y,X(PW),im.height);ctx.globalAlpha=1;};
    layer('px_nebula',0.35);layer('px_haze1',0.55,0.7);layer('px_stars_far',0.8,0.6);layer('px_haze2',1.0,0.5);layer('px_stars_mid',1.4,0.75);layer('px_stars_near',2.0,0.9);}
  else{ctx.globalAlpha=0.85;const sy=Math.floor(scroll);ctx.drawImage(BG,X(PX),sy-TH);ctx.drawImage(BG,X(PX),sy);ctx.globalAlpha=1;}
  for(const st of STARS){const yy=(st.y+scroll*1.6)%H;ctx.fillStyle=st.c;ctx.fillRect(X(PX)+st.x,Math.floor(yy),st.s,st.s);}
  }
  if(mode==='dead'){ctx.restore();return;}
  drawFaunaBackground();drawWorldDepth();drawGroundDebris();drawFlightDepth();
  drawRouteSegments();drawBroodLattice();drawGroundUnits();drawWallFauna();
  for(const e of enemies){
    // The legacy PNGs point up, opposite the painted fleet.
    const reverse=e.bankOut&&!IMG.foundry_fleet&&IMG[e.k===0?'scout':'bomber'];
    if(e.retreat||reverse||e.cross){
      ctx.save();ctx.translate(e.x*K,e.y*K);
      ctx.rotate(e.cross?(IMG.foundry_fleet?0:Math.PI)+e.cross*.86*Math.sin(Math.PI*Math.min(1,e.t/164)):
        (reverse?Math.PI:0)-e.bankOut*Math.min(Math.PI,(e.retreat||0)*.10));
      ctx.translate(-e.x*K,-e.y*K);
    }
    drawAirEnemy(e);
    if(e.flash>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(e.flash,4)*0.07;drawAirEnemy(e);ctx.restore();}
    if(e.retreat||reverse||e.cross)ctx.restore();
  }

  drawBoss();drawSideLaserBeams();
  for(const s of shots)drawFlightShot(s);
  for(const b of booms){
    if(b.kind==='exp_ring'&&IMG.arrival){if(IMG.detonation&&!reduceEffects)drawDetonation(b);continue;}
    if(b.kind==='pickup'){
      if(!reduceEffects){
        ctx.save();ctx.globalAlpha=b.life/18;ctx.lineCap='round';
        ctx.strokeStyle=b.col;ctx.lineWidth=X(1.5);ctx.beginPath();
        ctx.moveTo(X(b.x),X(b.y));ctx.lineTo(X(b.x-b.vx*1.6),X(b.y-b.vy*1.6));ctx.stroke();
        ctx.restore();
      }
      continue;
    }
    if(b.kind==='deathWave'){drawDeathWave(b);continue;}
    if(b.kind==='husk'){drawHusk(b);continue;}
    if(b.bio&&b.kind!=='impact'){drawRupture(b);continue;}
    if(b.kind==='shard'){drawShard(b);continue;}
    if(IMG.detonation&&(b.kind==='exp_small'||b.kind==='exp_big'||b.kind==='exp_boss')){drawDetonation(b);continue;}
    if(b.kind==='impact'){
    const age=8-b.life;ctx.save();ctx.globalAlpha=b.life/8;
    for(let i=0;i<4;i++){const a=i*2.4,dx=Math.cos(a),dy=Math.sin(a),r=2+age*0.7;
      if(b.bio){ctx.fillStyle=i%2?'#e9adbb':'#f6c886';ctx.beginPath();ctx.arc(X(b.x)+dx*r,X(b.y)+dy*r,Math.max(0.6,2-age*0.15),0,Math.PI*2);ctx.fill();}
      else{ctx.strokeStyle=i%2?'#e8cb9a':'#eb9b51';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X(b.x)+dx*r,X(b.y)+dy*r);ctx.lineTo(X(b.x)+dx*(r+3),X(b.y)+dy*(r+3));ctx.stroke();}}
    ctx.restore();continue;
  }if(b.vx===undefined){const st=STRIP[b.kind||'exp_small'];const tot=24;const prog=(tot-b.life)/tot;if(!(st&&strip(b.kind,prog*st.n,b.x,b.y,b.kind==='exp_big'?1.1:b.kind==='exp_ring'?2.4:1.4))){const fr=Math.floor((24-b.life)/4);if(fr<6)blit(BOOMF[fr],b.x,b.y,b.sc);}}
    else{const f=b.life/24;ctx.fillStyle=f>0.6?C.white:f>0.35?C.yellow:f>0.15?C.orange:C.red;const sz=f>0.5?9:6;ctx.fillRect(X(b.x),X(b.y),sz,sz);}}
  for(const d of drops){
    if(sectorPending&&victoryAge()<(d.scatter?SALVAGE_START:BLAST_TICKS))continue;
    const bob=pickupBob(t),p=reduceEffects?1:1+Math.sin(t*.05+d.x*.02)*.018;
    if(d.k==='core'){drawCoreDrop(d,bob);}
    else if(d.k==='o'){drawSeekerOrb(d.x,d.y+bob,t,0,true);txt('ORB',d.x,d.y+bob+16,C.cyan,8,'center');}
    else if(d.k==='h'){
      if(IMG.flight_kit){
        ctx.save();flightPart(9,d.x*K,(d.y+bob)*K,54*p,54*p);ctx.restore();
      }else{
        blit(CAP_H,d.x,d.y+bob,2*p);txt('+',d.x,d.y+bob-4,'#f0fff2',10,'center');
      }
      txt('REPAIR',d.x,d.y+bob+17,'#79e69b',8,'center');
    }
    else drawCapsule(d,d.y+bob,p);}
  for(const s of eshots){
    if(s.weapon){drawBossShot(s);continue;}
    if(s.fauna==='spore'){drawFaunaProjectile(s);continue;}if(s.family==='ray'){drawRayProjectile(s);continue;}
    if(s.ground&&!s.bio&&IMG.ordnance){
      // Keep the hot head on the collision point, with the tail behind it.
      ctx.save();ctx.translate(s.x*K,s.y*K);ctx.rotate(Math.atan2(s.vy,s.vx)-Math.PI/2);
      ctx.imageSmoothingEnabled=true;
      ctx.drawImage(IMG.ordnance,100,240,73,250,-7*K,-16*K,14*K,21*K);
      ctx.restore();continue;
    }
    if(s.ground){if(s.bio&&drawOrganicProjectile(s,4.5))continue;ctx.fillStyle=s.bio?'#e58cbd':'#efb65d';ctx.beginPath();ctx.arc(X(s.x),X(s.y),X(4.5),0,Math.PI*2);ctx.fill();ctx.fillStyle=s.bio?'#67334e':'#784b28';ctx.beginPath();ctx.arc(X(s.x-1),X(s.y+1),X(2),0,Math.PI*2);ctx.fill();continue;}
    if(IMG.alien_parts){drawAlienPlasma(s);continue;}
    const nm=s.blue?'plasma_blue':'plasma_red';for(let k=1;k<=3;k++){if(!img(nm,s.x-s.vx*k*1.5,s.y-s.vy*k*1.5,1-k*0.2,0.35-k*0.1))blit(PLASMA[1],s.x-s.vx*k*1.5,s.y-s.vy*k*1.5,3-k*0.6);}ctx.globalAlpha=1;if(!img(nm,s.x,s.y,1+(t%8<4?0.1:0)))blit(PLASMA[t%8<4?0:1],s.x,s.y,3);}
  // Reinforce small hostile heads over both dark machinery and pale ribs.
  // Preserve the bespoke boss ordnance and the larger painted sentry rounds.
  ctx.save();
  for(const s of eshots){
    if(s.weapon||(s.ground&&!s.bio&&IMG.ordnance))continue;
    const x=X(s.x),y=X(s.y);
    ctx.beginPath();ctx.arc(x,y,X(5.5),0,Math.PI*2);
    ctx.strokeStyle='#250c21';ctx.lineWidth=X(1.5);ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,X(4),0,Math.PI*2);
    ctx.fillStyle=s.bio?'#ff8546':'#ff5341';ctx.fill();
    ctx.beginPath();ctx.arc(x,y,X(2.5),0,Math.PI*2);
    ctx.fillStyle='#fffada';ctx.fill();
  }
  ctx.restore();
  for(const r of rings){if(r.big&&IMG.arrival){drawMegaWave(r);continue;}ctx.globalAlpha=r.life/(r.big?46:30);ctx.strokeStyle=r.col;ctx.lineWidth=r.big?6:3;ctx.beginPath();ctx.arc(X(r.x),X(r.y),X(r.r),0,6.283);ctx.stroke();if(r.big){ctx.lineWidth=2;ctx.beginPath();ctx.arc(X(r.x),X(r.y),X(r.r*0.7),0,6.283);ctx.stroke();}}ctx.globalAlpha=1;
  for(const f of floats){ctx.globalAlpha=Math.min(1,f.life/20);txt(f.txt,f.x+1,f.y+1,C.s0,f.big?22:13,'center');txt(f.txt,f.x,f.y,f.col,f.big?22:13,'center');}ctx.globalAlpha=1;
  drawShip();ctx.restore();}

// The legacy blue flag selects the Lurker's green volley. Keep it distinct
// from friendly cyan fire. Align the elongated red bolt with its velocity.
function drawAlienPlasma(s){
  const green=s.blue,r=(green?9:5)*K,stretch=green?1:1.65;
  ctx.save();ctx.imageSmoothingEnabled=true;
  ctx.translate(s.x*K,s.y*K);ctx.rotate(Math.atan2(s.vy,s.vx)-Math.PI/2);
  for(let i=3;i>=0;i--){
    const size=r*(1-i*0.18);
    ctx.globalAlpha=i?0.28-i*0.06:1;
    ctx.drawImage(IMG.alien_parts,green?0:250,443,250,250,-size,-size*stretch-i*r*0.55,2*size,2*size*stretch);
  }
  ctx.restore();
}

// Decorative appendages only. All poses sample fixed-step clocks, including while paused.
const ORGAN_LIGHT=(()=>{
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),light=g.createRadialGradient(32,32,0,32,32,32);
  light.addColorStop(0,'#fffbd1');light.addColorStop(0.24,'#ffd060');
  light.addColorStop(0.5,'rgba(255,127,39,0.65)');light.addColorStop(1,'rgba(255,72,12,0)');
  g.fillStyle=light;g.fillRect(0,0,64,64);return c;
})();
function organLight(x,y,charge){
  if(charge<=0)return;
  const r=(3+charge*4)*K;
  ctx.save();ctx.globalAlpha*=charge;ctx.imageSmoothingEnabled=true;
  ctx.drawImage(ORGAN_LIGHT,x*K-r,y*K-r,2*r,2*r);ctx.restore();
}
function creatureFlinch(e){return Math.min(1,(e.flash||0)/3);}
function feeler(x,y,angle,length,bend,lit){
  ctx.save();ctx.translate(x*K,y*K);ctx.scale(K,K);ctx.rotate(angle);
  // Three linked segments. Each joint inherits the previous joint's rotation.
  ctx.lineCap='round';
  for(let i=0;i<3;i++){
    const span=length*(0.42-i*0.087),radius=(2.6-i*0.72)*Math.min(1,length/19);
    ctx.rotate(bend*(0.24+i*0.25));
    if(IMG.alien_parts){
      ctx.imageSmoothingEnabled=true;
      ctx.drawImage(IMG.alien_parts,60,8,122,374,-radius*1.25,-0.7,radius*2.5,span+1.4);
      ctx.translate(0,span);continue;
    }
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,span);
    ctx.strokeStyle='#220f21';ctx.lineWidth=radius*2.35;ctx.stroke();
    ctx.strokeStyle='#884260';ctx.lineWidth=radius*1.65;ctx.stroke();
    ctx.beginPath();ctx.moveTo(-radius*0.48,0);ctx.lineTo(-radius*0.35,span);
    ctx.strokeStyle=lit>0.65?'#ffc577':'#d49e93';ctx.lineWidth=radius*0.48;ctx.stroke();
    ctx.translate(0,span);
  }
  if(IMG.alien_parts){
    ctx.drawImage(IMG.alien_parts,285,6,168,372,-1.7,-1,3.4,5);
    if(lit>0.65)ctx.drawImage(ORGAN_LIGHT,-3,-1,6,6);
    ctx.restore();return;
  }
  ctx.fillStyle=lit>0.65?'#fff4af':'#e4c6a4';
  ctx.beginPath();ctx.moveTo(-1.3,-1);ctx.quadraticCurveTo(-1,3,3,4);ctx.lineTo(1,0);ctx.fill();
  ctx.restore();
}
function drawFeedingLimbs(e,charge,hit,kick){
  const needle=e.k===7,colony=e.k===8,time=e.t*0.09+(e.ph||0);
  for(const side of [-1,1]){
    const sway=Math.sin(time+side*0.5);
    if(needle){
      // Alternating swimming strokes fold against the spine before the dart fires.
      for(let j=0;j<3;j++){
        const sweep=Math.sin(time*2-j*0.94)*0.42;
        feeler(side*2,4-j*5,-side*(2.1+sweep+charge*0.54-hit*0.46),10-j,side*0.42,charge);
      }
    }else{
      const spread=0.95+sway*0.28+charge*0.42-kick*0.9-hit*0.66;
      feeler(side*(colony?15:12),3,-side*spread,colony?21:17,side*(0.8-sway*0.32),charge);
      if(colony)feeler(side*12,-8,-side*(2.22+Math.cos(time)*0.35),17,side*(0.44+hit),charge);
    }
  }
}
function drawCampaignCreature(e){ctx.save();ctx.translate(e.x*K,e.y*K);const needle=e.k===7,colony=e.k===8;
  const charge=e.y>20&&e.y<LH-100?Math.max(0,1-e.ct/45):0;
  const hit=creatureFlinch(e),kick=(e.recoil||0)/10;
  ctx.translate(0,-K*(hit*2.5+kick*3));
  drawFeedingLimbs(e,charge,hit,kick);
  const pulse=Math.sin(e.t*0.07+(e.ph||0))*0.025;
  ctx.scale(1+pulse+charge*0.04,1-pulse-hit*0.07);
  if(colony&&IMG.colony_body){
    const art=IMG.colony_body,h=52,w=h*art.width/art.height;ctx.imageSmoothingEnabled=true;ctx.drawImage(art,X(-w/2),X(-26),X(w),X(h));
    for(let i=-1;i<=1;i++)organLight(i*7,16-Math.abs(i)*3,charge);
    ctx.restore();return;
  }
  if(needle&&IMG.needle_body){
    ctx.imageSmoothingEnabled=true;const art=IMG.needle_body,h=30,w=h*art.width/art.height;
    ctx.drawImage(art,X(-w/2),X(-17),X(w),X(h));
    organLight(0,10,charge);
    ctx.restore();return;
  }
  if(e.k===6&&IMG.seeder_body){
    ctx.imageSmoothingEnabled=true;ctx.drawImage(IMG.seeder_body,X(-22),X(-22),X(44),X(44));
    for(const side of [-1,1])organLight(side*4,12,charge);
    ctx.restore();return;
  }
  if(needle){for(let i=4;i>=0;i--){ctx.fillStyle=i%2?'#6f4865':'#aa8297';ctx.beginPath();ctx.ellipse(X(Math.sin(e.t*0.09-i)*3),X(i*5-12),X(7-i),X(5),0,0,Math.PI*2);ctx.fill();}}
  else{for(let i=0;i<(colony?5:3);i++){const a=i*2.4,x=Math.cos(a)*(colony?14:8),y=Math.sin(a)*12;ctx.fillStyle=colony?'#744553':'#68664b';ctx.beginPath();ctx.ellipse(X(x),X(y),X(13),X(16),a,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#2a1a29';ctx.lineWidth=X(2);ctx.stroke();}}
  ctx.fillStyle=e.ct<45?'#ffd09a':'#c78b59';ctx.beginPath();ctx.ellipse(0,X(7),X(needle?3:6),X(5),0,0,Math.PI*2);ctx.fill();ctx.restore();}

// Shared by normal drawing and the short silhouette-only additive hit pass.
// Each cell uses the original sprite footprint with three source pixels per drawing unit.
const FOUNDRY_SIZES=[[69,103],[79,121],[90,198]];
function drawFoundryShip(e){
  const [w,h]=FOUNDRY_SIZES[e.k];
  ctx.save();ctx.translate(e.x*K,e.y*K);ctx.imageSmoothingEnabled=true;
  if(e.k===0)ctx.rotate(Math.sin(e.t*0.05+(e.ph||0))*-0.14);
  if(e.k===1)ctx.rotate(Math.sin(e.t*0.3)*0.12);
  ctx.drawImage(IMG.foundry_fleet,e.k*272,0,w*3,h*3,-w/2,-h/2,w,h);
  if(e.k===2&&e.ct<30){
    const charge=1-e.ct/30;
    ctx.globalAlpha*=charge;
    ctx.fillStyle='#ff579a';ctx.beginPath();ctx.arc(0,20,7+charge*8,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff4c7';ctx.beginPath();ctx.arc(0,20,3+charge*5,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}
function drawAirEnemy(e){
    if(e.k<=2&&IMG.foundry_fleet){drawFoundryShip(e);return;}
    if(e.k===0){if(!img('scout',e.x,e.y,1+Math.sin(e.t*0.15)*0.04)){const p=1.5+Math.sin(e.t*0.15)*0.12;blit(E1,e.x,e.y,p);}}
    else if(e.k===1){const wob=Math.sin(e.t*0.3);ctx.save();ctx.translate(e.x*K,e.y*K);ctx.rotate(wob*0.12);const b=IMG.bomber;if(b)ctx.drawImage(b,-b.width/2,-b.height/2);else ctx.drawImage(E2,-E2.width*0.75,-E2.height*0.75,E2.width*1.5,E2.height*1.5);ctx.restore();}
    else if(e.k===2){if(!img('frigate',e.x,e.y))blit(E3,e.x,e.y,1.5);if(e.ct<30&&Math.floor(e.ct/4)%2===0){ctx.fillStyle=C.magenta;ctx.fillRect(X(e.x)-9,X(e.y)+8,18,6);}}
    else if(e.k===3){drawLurkerArt(e);}
    else if(e.k===5){drawSporeSkimmer(e);}
    else if(e.k===9){drawCarapaceRammer(e);}
    else if(e.k===10){drawTendrilHunter(e);}
    else if(e.k>=6){drawCampaignCreature(e);}
    else if(e.k===4&&IMG.crawler_body){drawCrawlerArt(e);}
    else{const sc=K/1.5,cx=e.x*K,cy=e.y*K;ctx.save();ctx.translate(cx*(1-sc),cy*(1-sc));ctx.scale(sc,sc);drawCrawler(e);ctx.restore();}

}
