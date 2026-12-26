'use strict';
// Player weapons, shared equipment definitions, mount data and support ordnance.
// Shop, preview, ship assembly and combat all resolve through these records.
// The optional trial applies a stricter cap across all five bosses.
const POD_TRIAL=DBG.get('podTrial')==='1';
const SHIP_MOUNTS=Object.freeze({
  engine:[[-6.75,23],[6.75,23]],defence:[[-9,-3],[9,-3]],
  ordnance:[[-40,-8],[40,-8]],sideWeapon:[[-50,-14],[50,-14]],support:[[0,34]]
});
const GUN=[
  {n:'PULSE',dmg:1,rate:12,shots:[[0,-32,0,-8]]},
  {n:'TWIN',dmg:1,rate:11,shots:[[-14,-20,0,-8],[14,-20,0,-8]]},
  {n:'TRIPLE',dmg:2,rate:10,shots:[[0,-34,0,-9],[-16,-20,0,-8.5],[16,-20,0,-8.5]]},
  {n:'SPREAD',dmg:2,rate:16,shots:[[0,-34,0,-9],[-14,-22,-0.55,-8.4],[14,-22,0.55,-8.4],[-22,-14,-1,-7.6],[22,-14,1,-7.6]]},
  {n:'STORM',dmg:2,rate:18,shots:[[-6,-34,0,-10],[6,-34,0,-10],[-18,-22,-0.5,-9],[18,-22,0.5,-9],[-26,-12,-1.05,-8],[26,-12,1.05,-8]]},
  {n:'SIEGE',dmg:3,rate:20,shots:[[-6,-34,0,-10],[6,-34,0,-10],[-28,-24,-0.2,-9],[28,-24,0.2,-9],[-34,-18,-0.4,-8.5],[34,-18,0.4,-8.5]]}
];
const MAXW=GUN.length-1,GUN_PORTS=GUN.map(g=>g.shots.map(s=>s.slice(0,2)));
const POD_MARKS=["","I","II","III"];
const EQUIPMENT=Object.freeze({
  primary:{id:'primary',saveKey:'weapon',loadoutKey:'weapon',label:'PRIMARY',name:'Starting gun',maxOwned:2,costs:[80,225],tiers:GUN,
    effect:t=>'Launch and respawn with at least '+GUN[t].n,note:'Sector 2 onwards, W drops 3 kills sooner per tier.',
    draw:(tier,x,y,v)=>{if(tier===5&&!IMG.armament)drawSiegeHousings(x,y,v.frame,v.flash);drawGunMounts(tier,x,y,v.flash);}},
  defence:{id:'defence',saveKey:'shield',loadoutKey:'shield',label:'SHIELD',name:'Shield emitters',maxOwned:2,costs:[60,150],tiers:[{capacity:0},{capacity:1},{capacity:2}],
    effect:t=>t+' shield '+(t===1?'charge':'charges')+' per ship',note:'Also recharges at sector departure. Maximum 2.',
    draw:(tier,x,y,v)=>drawShieldLayers(tier,x,y,v.frame,v.flash)},
  engine:{id:'engine',saveKey:'engine',loadoutKey:'engine',label:'ENGINE',name:'Engine tune',maxOwned:3,costs:[20,120,190],tiers:[{bonus:0},{bonus:0.5},{bonus:1},{bonus:1.5}],
    effect:t=>'Flight speed +'+Math.round(EQUIPMENT.engine.tiers[t].bonus/3.7*100)+'%',note:'Also adds 4 px of core reach per tier.',
    draw:(tier,x,y,v)=>drawEngines(tier,x,y,v.frame,v.bank)},
  ordnance:{id:'ordnance',saveKey:'rockets',loadoutKey:'rockets',label:'ROCKET PODS',name:'Twin rocket pods',maxOwned:3,costs:[100,150,210],
    tiers:[null,...[180,156,132].map(reload=>({reload,limit:2,damage:1,life:180,turn:0.055,maxSpeed:4.2,accel:0.06}))],
    effect:t=>t?'Mk '+POD_MARKS[t]+' homing pods / '+(EQUIPMENT.ordnance.tiers[t].reload/60).toFixed(1)+' sec reload':'No ordnance fitted',
    note:POD_TRIAL?'Boss damage capped at 5%, mounts at 8.':'Boss hulls: up to 10% per hit. Other targets: lethal.',
    draw:(tier,x,y,v)=>{if(tier)drawRocketPods(x,y,v.open,v.flash,v.side,tier);}},
  support:{id:'support',saveKey:'orb',loadoutKey:'orb',label:'SEEKER ORB',name:'Seeker orb',maxOwned:1,costs:[85],tiers:[null,{reload:90,limit:2,damage:1}],
    effect:t=>t?'Homing support missile / 1.5 sec reload':'No support fitted',note:'Auto-fires for 1 damage. Buying keeps it for future runs.',
    draw:(tier,x,y,v)=>{if(tier)drawSeekerOrb(x+SHIP_MOUNTS.support[0][0],y+SHIP_MOUNTS.support[0][1],v.frame,0);}},
  sideWeapon:{id:'sideWeapon',saveKey:'sideLaser',loadoutKey:'sideLaser',label:'SIDE LASER',name:'Twin ion lances',maxOwned:1,costs:[240],tiers:[null,{recharge:150,windup:48,duration:36,pulse:6,damage:1,width:14}],
    effect:t=>t?'Twin sustained beams / 3.9 sec cycle':'No side weapon fitted',note:'Space, L or tap at 40% for a short burst. Wider hull (+28 each side).',
    draw:(tier,x,y,v)=>{if(tier)drawSideLaserMounts(x,y,v.frame,v.laserPhase,v.laserT);}}
});
const LIFE_SELL_VALUE=75;
const LIFE_OFFER=Object.freeze({id:'life',virtual:true,label:'SPARE SHIP',name:'Reserve ship',maxOwned:4,price:150,
  note:'Buy once per run. Keep at least one ship.'});
const BOMB_OFFER=Object.freeze({id:'bomb',virtual:true,label:'BOMB',name:'Extra bomb',maxOwned:6,price:40,
  note:'This run only. Bombs cannot be sold.'});
const SHOP_COLUMNS=4,SHOP=Object.freeze(['primary','defence','engine','ordnance','support','sideWeapon'].map(id=>EQUIPMENT[id]).concat(LIFE_OFFER,BOMB_OFFER));
function equipmentFor(key){return EQUIPMENT[key]||SHOP.find(it=>it.saveKey===key||it.loadoutKey===key);}
function equipmentOwned(it,source=save){return it.saveKey?Math.max(0,Math.min(it.maxOwned,Number(source[it.saveKey])||0)):0;}
function equipmentCost(it,level=equipmentOwned(it)){return it.virtual||it.locked||level>=it.maxOwned?null:it.costs[level];}
function equipmentSellValue(it,level=equipmentOwned(it)){return !it||it.virtual||level<=0?null:Math.floor(it.costs[level-1]*0.5);}
function savedLoadout(source=save){return{weapon:Number(source.weapon)||0,shield:Number(source.shield)||0,engine:Number(source.engine)||0,rockets:equipmentOwned(EQUIPMENT.ordnance,source),orb:source.orb===1?1:0,sideLaser:source.sideLaser===1?1:0};}
function candidateLoadout(base,kind,tier){const it=equipmentFor(kind),loadout=Object.assign({},base);if(it&&!it.locked&&it.loadoutKey)loadout[it.loadoutKey]=tier;return loadout;}
function previewLoadout(kind,tier,source=save){return candidateLoadout(savedLoadout(source),kind,tier);}
function drawEquipmentModule(id,tier,x,y,visual={}){const it=EQUIPMENT[id];if(!it)return;it.draw(tier,x,y,{bank:visual.bank||0,frame:visual.frame||0,flash:visual.flash||0,open:visual.open||0,side:visual.side===undefined?-1:visual.side,laserPhase:visual.laserPhase||0,laserT:visual.laserT||0});}
// Player-only, cached white/cyan bolts: needle, rails, spear, chevron, split lance.
// Generated once at render resolution; no per-shot gradients or shared enemy sprites.
// Flight kit cells are centred on the same anchors in the field and Exchange.
function flightPart(cell,x,y,w,h){
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(IMG.flight_kit,cell%4*256+2,Math.floor(cell/4)*256+2,252,252,x-w/2,y-h/2,w,h);
}
const BOLT_WIDTH=[30,29,24,24,26,25];
function drawFlightShot(s){
  ctx.save();ctx.translate(s.x*K,s.y*K);ctx.rotate(Math.atan2(s.vy,s.vx)+Math.PI/2);
  if(IMG.flight_kit){
    if(s.orb)flightPart(11,0,0,24,28);
    else if(s.rocket){
      flightPart(6,0,4,27,43);
      if(!reduceEffects)flightPart(11,0,15,9,9+s.life%4*2);
    }else flightPart(s.g,0,5,BOLT_WIDTH[s.g],42);
  }else{
    if(s.rocket){
      const flame=7+(s.life%4)*2;
      ctx.fillStyle='rgba(67,209,236,0.3)';ctx.beginPath();ctx.moveTo(X(-3),X(5));ctx.lineTo(0,X(5+flame));ctx.lineTo(X(3),X(5));ctx.fill();
      ctx.fillStyle='#d9fbff';ctx.fillRect(X(-1),X(5),X(2),X(flame*.55));
    }
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(s.rocket?ROCKET:BOLT[s.g],s.rocket?-10:-12,-12,s.rocket?20:24,s.rocket?40:52);
  }
  ctx.restore();
}
const BOLT=Array.from({length:6},(_,level)=>{
  const o=document.createElement('canvas');o.width=24*3;o.height=52*3;
  const g=o.getContext('2d');g.scale(3,3);
  const glow=g.createRadialGradient(12,16,1,12,16,12);
  glow.addColorStop(0,'#b3ffff');glow.addColorStop(0.45,'rgba(0,213,255,0.48)');glow.addColorStop(1,'rgba(0,174,255,0)');
  g.save();g.scale(1,1.5);g.translate(0,-5);g.fillStyle=glow;g.fillRect(0,4,24,24);g.restore();
  const shapes=[
    [[12,0],[17,11],[15,29],[9,29],[7,11]],
    [[8,2],[11,10],[10,28],[6,28],[5,10]],
    [[12,0],[19,15],[14,12],[15,31],[9,31],[10,12],[5,15]],
    [[12,1],[22,18],[16,15],[14,30],[10,30],[8,15],[2,18]],
    [[7,0],[11,12],[10,32],[4,32],[3,12]],
    [[12,0],[20,12],[17,29],[7,29],[4,12]]
  ];
  const tail=g.createLinearGradient(0,18,0,52);tail.addColorStop(0,'rgba(52,213,246,0.65)');tail.addColorStop(1,'rgba(52,213,246,0)');
  g.fillStyle=tail;g.fillRect(level===4?4:9,18,level===4?16:6,34);
  const paint=(points,offset=0)=>{
    g.beginPath();points.forEach(([x,y],i)=>{if(i)g.lineTo(x+offset,y);else g.moveTo(x+offset,y);});g.closePath();
    g.fillStyle='#34bbdb';g.fill();g.strokeStyle='#102d43';g.lineWidth=1;g.stroke();
  };
  paint(shapes[level]);if(level===1)paint(shapes[level],8);if(level===4)paint(shapes[level],10);
  g.fillStyle='#eaffff';
  if(level===1){g.fillRect(7,8,2,17);g.fillRect(15,8,2,17);}
  else if(level===4){g.fillRect(6,7,2,23);g.fillRect(16,7,2,23);g.fillRect(9,16,6,2);}
  else if(level===0)g.fillRect(10,6,4,20);
  else g.fillRect(11,7,2,21);
  return o;
});
// Visual mount locations are derived from the firing profiles above.
function drawGunMounts(gun=wpn,sx=ship.x,sy=ship.y,flash=muzz){
  ctx.save();
  for(const [ox,oy] of GUN_PORTS[gun]){
    const w=[6,6,7,8,9,10][gun],length=[25,27,32,31,37,42][gun];ctx.save();ctx.translate(X(sx+ox),X(sy+oy));
    if(IMG.armament){
      // Bury each receiver in the wing. The muzzle remains at the gameplay port.
      const width=gun===5&&Math.abs(ox)>=28?5.9:gun>=3?7.5:8;
      const depth=Math.abs(ox)<10?23:4-oy;
      ctx.imageSmoothingEnabled=true;
      const barrel=width*1.5,neck=depth*0.36;
      ctx.drawImage(IMG.armament,45,230,105,195,-barrel*K/2,-K,barrel*K,(neck+1)*K);
      ctx.drawImage(IMG.armament,45,420,105,250,-width*K/2,(neck-0.3)*K,width*K,(depth-neck+0.3)*K);
      if(flash>0){
        ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=flash/6;
        ctx.drawImage(THRUST_LIGHT,-w,-24,w*2,32);
        ctx.drawImage(THRUST_LIGHT,-4,-19,8,24);
      }
    }else{
      // Recess barrels into the airframe without changing GUN_PORTS or bullet spawns.
      const inset=Math.abs(ox)<10?9:Math.abs(ox)<24?6:3;
      ctx.save();ctx.translate(0,X(inset));ctx.scale(.8,1);
      // Rounded root collars overlap the hull nose so every barrel reads as installed hardware rather than a loose block.
      ctx.fillStyle='#101820';ctx.beginPath();ctx.ellipse(0,length-4,w+4,7,0,0,Math.PI*2);ctx.fill();
      const metal=ctx.createLinearGradient(-w,0,w,0);metal.addColorStop(0,'#aeb9bd');metal.addColorStop(0.22,'#65747c');metal.addColorStop(0.64,'#34434b');metal.addColorStop(1,'#17232b');
      ctx.fillStyle=metal;ctx.strokeStyle='#0b1117';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-w+2,9);ctx.quadraticCurveTo(-w,12,-w,17);ctx.lineTo(-w+1,length-5);ctx.quadraticCurveTo(-w+3,length,w-2,length+1);ctx.quadraticCurveTo(w+2,length-2,w,length-7);ctx.lineTo(w,17);ctx.quadraticCurveTo(w,11,w-3,9);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.strokeStyle='#c2c9c9';ctx.globalAlpha=0.55;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-w+3,13);ctx.quadraticCurveTo(-w+2,20,-w+1,length-8);ctx.stroke();ctx.globalAlpha=1;
      ctx.fillStyle='#b49b64';ctx.beginPath();ctx.roundRect(-w+1,length-7,w*2-2,3,1.5);ctx.fill();
      // The barrel is tapered and inset into the receiver, with a fine highlight and a dark muzzle bore.
      ctx.fillStyle='#080e14';ctx.beginPath();ctx.moveTo(-4,1);ctx.quadraticCurveTo(-4,-2,-2,-3);ctx.lineTo(2,-3);ctx.quadraticCurveTo(4,-2,4,1);ctx.lineTo(3,17);ctx.lineTo(-3,17);ctx.closePath();ctx.fill();
      const barrel=ctx.createLinearGradient(-3,0,3,0);barrel.addColorStop(0,'#aebdc1');barrel.addColorStop(0.35,'#687a83');barrel.addColorStop(1,'#263841');ctx.fillStyle=barrel;ctx.beginPath();ctx.moveTo(-2,-1);ctx.lineTo(2,-1);ctx.lineTo(2,15);ctx.quadraticCurveTo(0,17,-2,15);ctx.closePath();ctx.fill();
      ctx.fillStyle='#071018';ctx.beginPath();ctx.ellipse(0,-1,2.2,1.6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d8ffff';ctx.fillRect(-1,1,1,9);
      if(gun>=2)for(let i=0;i<(gun===4?4:3);i++){const yy=15+i*4;ctx.strokeStyle='#17242c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-w,yy);ctx.lineTo(w,yy);ctx.stroke();ctx.strokeStyle='#829198';ctx.lineWidth=0.7;ctx.beginPath();ctx.moveTo(-w+1,yy-1);ctx.lineTo(-w+4,yy-1);ctx.stroke();}
      ctx.restore();
    }
    if(!IMG.armament&&flash>0){ctx.globalAlpha=flash/6;ctx.fillStyle='#36bada';ctx.beginPath();ctx.moveTo(0,-16);ctx.quadraticCurveTo(w,-6,w+1,-2);ctx.lineTo(0,3);ctx.lineTo(-w-1,-2);ctx.quadraticCurveTo(-w,-6,0,-16);ctx.fill();ctx.fillStyle='#efffff';ctx.fillRect(-1,-11,2,12);ctx.globalAlpha=1;}
    ctx.restore();
  }
  ctx.restore();
}

// Small original player-only missile; cached at startup like the main bolts.
const ROCKET=(()=>{const c=document.createElement('canvas');c.width=60;c.height=120;const g=c.getContext('2d');g.scale(3,3);
  g.fillStyle='#173348';g.beginPath();g.moveTo(10,1);g.lineTo(15,10);g.lineTo(15,23);g.lineTo(19,30);g.lineTo(1,30);g.lineTo(5,23);g.lineTo(5,10);g.closePath();g.fill();
  g.fillStyle='#819aa7';g.fillRect(6,11,8,17);g.fillStyle='#eaffff';g.fillRect(7,9,3,18);
  g.fillStyle='#54e5ff';g.fillRect(6,14,8,3);g.fillRect(8,29,4,9);return c;})();
let podOpen=0,rocketT=240,rocketSide=-1,rocketFlash=0;
function resetRockets(){resetOrb();podOpen=0;rocketT=240;rocketSide=-1;rocketFlash=0;if(shots)shots=shots.filter(s=>!s.rocket);}
function shotDamage(s,target){
  if(!s.lethal||!target||target.hp<=0)return s.dmg||1;
  if(POD_TRIAL&&boss){
    if(target===boss)return Math.min(target.hp,Math.max(1,Math.floor(boss.hpMax*.05)));
    if(boss.turrets.includes(target))return Math.min(target.hp,8);
  }
  if(target===boss)return Math.min(target.hp,Math.floor(boss.hpMax/10));
  return target.hp;
}
function rocketTarget(x,y){
  const candidates=enemies.concat(ground,wallFauna).filter(e=>e.hp>0&&e.y>0&&e.y<y&&e.x>PX&&e.x<PX+PW);
  if(!candidates.length)return boss&&!bossDying&&boss.hp>0&&boss.y>=boss.ty&&boss.y<y?boss:null;
  let best=null,rank=Infinity;
  for(const e of candidates){const reserved=shots.some(s=>s.rocket&&s.y>0&&s.target===e);const r=Math.hypot(e.x-x,e.y-y)+(reserved?1000:0);if(r<rank){best=e;rank=r;}}
  return best;
}
function updateRockets(){
  const tier=equipmentOwned(EQUIPMENT.ordnance),profile=EQUIPMENT.ordnance.tiers[tier];
  if(rocketFlash>0)rocketFlash--;
  podOpen=Math.max(0,Math.min(24,podOpen+(profile?1:-1)));
  if(!profile)rocketT=240;
  else rocketT=Math.min(rocketT,profile.reload);
  if(!sectorPending&&profile&&podOpen===24&&--rocketT<=0&&shots.filter(s=>s.rocket&&!s.orb&&s.y>0).length<profile.limit){
    const mount=SHIP_MOUNTS.ordnance[rocketSide<0?0:1],x=ship.x+mount[0],y=ship.y+mount[1],target=rocketTarget(x,ship.y);
    if(target){shots.push({x,y,vx:rocketSide*0.7,vy:-2.4,g:wpn,dmg:profile.damage,rocket:true,lethal:true,target,life:profile.life,retargeted:false});rocketSide*=-1;rocketT=profile.reload;rocketFlash=12;}
  }
  updateOrb();
  for(const s of shots){if(!s.rocket||s.y<-50)continue;
    if(--s.life<=0){s.y=-99;continue;}
    if(!s.target||s.target.hp<=0||!(enemies.includes(s.target)||ground.includes(s.target)||wallFauna.includes(s.target)||(s.target===boss&&!bossDying))||s.target.y<0||s.target.y>LH){
      s.target=s.retargeted?null:rocketTarget(s.x,s.y);s.retargeted=true;
    }
    let angle=Math.atan2(s.vy,s.vx);
    const steer=s.orb?EQUIPMENT.ordnance.tiers[1]:profile||EQUIPMENT.ordnance.tiers[1];
    if(s.target){const desired=Math.atan2(s.target.y-s.y,(wallFauna.includes(s.target)?wallTargetX(s.target):s.target.x)-s.x);const delta=Math.atan2(Math.sin(desired-angle),Math.cos(desired-angle));angle+=Math.max(-steer.turn,Math.min(steer.turn,delta));}
    const speed=Math.min(steer.maxSpeed,Math.hypot(s.vx,s.vy)+steer.accel);s.vx=Math.cos(angle)*speed;s.vy=Math.sin(angle)*speed;
  }
}
function drawRocketPods(sx=ship.x,sy=ship.y,openTicks=podOpen,flash=rocketFlash,nextSide=rocketSide,tier=1){if(openTicks<=0)return;ctx.save();
  for(const [i,side] of [-1,1].entries()){const open=openTicks/24,ease=open*open*(3-2*open),firing=flash>0&&side===-nextSide,mount=SHIP_MOUNTS.ordnance[i];
    const x=sx+side*(25+(Math.abs(mount[0])-25)*ease),y=sy+mount[1]+(firing?flash*0.3:0);
    if(IMG.armament){
      ctx.save();ctx.translate(X(x),X(y));ctx.imageSmoothingEnabled=true;
      ctx.drawImage(IMG.armament,195,270,170,400,-5.5*K,-9*K,11*K,24*K);
    }else{
      ctx.strokeStyle='#17242c';ctx.lineWidth=X(5);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(X(sx+side*21),X(y+6));ctx.lineTo(X(x-side*4),X(y+4));ctx.stroke();ctx.strokeStyle='#71858d';ctx.lineWidth=X(1);ctx.stroke();
      ctx.save();ctx.translate(X(x),X(y));ctx.scale(.86,.86);const podMetal=ctx.createLinearGradient(X(-7),0,X(7),0);podMetal.addColorStop(0,'#9eabad');podMetal.addColorStop(0.28,'#536872');podMetal.addColorStop(0.72,'#263843');podMetal.addColorStop(1,'#101a22');
      ctx.fillStyle=podMetal;ctx.strokeStyle='#091117';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X(-5),X(-9));ctx.quadraticCurveTo(X(-8),X(-5),X(-7),X(4));ctx.lineTo(X(-6),X(11));ctx.quadraticCurveTo(0,X(16),X(6),X(11));ctx.lineTo(X(7),X(-3));ctx.quadraticCurveTo(X(6),X(-8),X(2),X(-10));ctx.closePath();ctx.fill();ctx.stroke();
      ctx.strokeStyle='#bec8c8';ctx.globalAlpha=0.55;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X(-4),X(-6));ctx.quadraticCurveTo(X(-5),X(1),X(-4),X(10));ctx.stroke();ctx.globalAlpha=1;
      ctx.fillStyle='#9a885f';ctx.beginPath();ctx.roundRect(X(-5),X(10),X(10),X(2),X(1));ctx.fill();ctx.fillStyle='#09131c';ctx.beginPath();ctx.roundRect(X(-4),X(-8),X(8),X(7),X(2));ctx.fill();
      ctx.fillStyle=openTicks<24?'#dca761':'#83efff';ctx.beginPath();ctx.arc(X(side*3),X(6),X(1.5),0,Math.PI*2);ctx.fill();
      // Visible magazines use the player missile's silver body and cyan band.
      if(openTicks>=12)for(const offset of [-2,2]){ctx.fillStyle='#c6d5d9';ctx.beginPath();ctx.roundRect(X(offset-0.8),X(-5),X(1.6),X(9),X(0.8));ctx.fill();ctx.fillStyle='#6be7f6';ctx.fillRect(X(offset-0.8),X(-1),X(1.6),X(2));}
      ctx.fillStyle='#bffaff';ctx.beginPath();ctx.roundRect(X(-2),X(-7),X(4),X(2),X(1));ctx.fill();
    }
    // Magazine bands stay on the same pod anchors in both render paths.
    if(tier>1){
      ctx.fillStyle=tier===3?'#ffca68':'#69eeff';
      for(let j=0;j<tier-1;j++)ctx.fillRect(X(-3),X(6-j*3),X(6),X(1.5));
    }
    if(firing&&IMG.armament){
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=flash/12;
      ctx.drawImage(THRUST_LIGHT,-12,-34,24,36);
      ctx.drawImage(THRUST_LIGHT,-10,16,20,32);
    }else if(firing){ctx.globalAlpha=flash/12;ctx.fillStyle='#eaffff';ctx.beginPath();ctx.moveTo(X(-4),X(-8));ctx.lineTo(0,X(-22));ctx.lineTo(X(4),X(-8));ctx.fill();ctx.fillStyle='#5bdaeb';ctx.beginPath();ctx.moveTo(X(-3),X(14));ctx.lineTo(0,X(25));ctx.lineTo(X(3),X(14));ctx.fill();ctx.globalAlpha=1;}
    ctx.restore();
  }ctx.restore();
}

// Twin side lances use one fixed-step state machine. The opaque core width below is also the collision width;
// the wider translucent line is light spill only. Damage pulses stay bounded independently of enemy density.
let sideLaserPhase=0,sideLaserT=EQUIPMENT.sideWeapon.tiers[1].recharge,sideLaserImpacts=[];
const LANCE_BUTTON={x:552,y:108,w:76,h:54};
let lanceBurst=0;
function lanceRemaining(){
  const p=EQUIPMENT.sideWeapon.tiers[1];
  return sideLaserPhase===0?sideLaserT+p.windup:sideLaserPhase===1?sideLaserT:0;
}
function lancePercent(){
  const p=EQUIPMENT.sideWeapon.tiers[1],cycle=p.recharge+p.windup;
  return Math.floor(100*(cycle-lanceRemaining())/cycle);
}
function startLanceBurst(pulses){
  const p=EQUIPMENT.sideWeapon.tiers[1];
  sideLaserPhase=2;sideLaserT=lanceBurst=pulses*p.pulse;
  SFX.lanceSound(true,lanceBurst);
}
function fireLancesEarly(){
  if(!sideLaserOwned()||mode!=='play'||paused||adPlaying||rewardPending||sectorPending||sideLaserPhase===2)return;
  const charge=lancePercent();
  if(charge>=40)startLanceBurst(charge>=80?5:charge>=60?3:2);
}
function resetSideLasers(){SFX.stopLance();lanceBurst=0;const p=EQUIPMENT.sideWeapon.tiers[1];sideLaserPhase=0;sideLaserT=p.recharge;sideLaserImpacts=[];}
function sideLaserOwned(){return save.sideLaser===1;}
function sideLaserHitsX(beamX,targetX,radius=0){const p=EQUIPMENT.sideWeapon.tiers[1];return Math.abs(beamX-targetX)<=p.width/2+radius;}
function sideLaserImpact(x,y,bio=false){sideLaserImpacts.push({x,y,bio,life:8});if(sideLaserImpacts.length>12)sideLaserImpacts.splice(0,sideLaserImpacts.length-12);}
function damageWithSideLasers(){
  const p=EQUIPMENT.sideWeapon.tiers[1];let hit=false;
  for(const mount of SHIP_MOUNTS.sideWeapon){const x=ship.x+mount[0],top=ship.y+mount[1];
    for(const e of enemies){if(e.hp<=0||e.y<0||e.y>top||!sideLaserHitsX(x,e.x,R[e.k]))continue;e.hp-=p.damage;e.flash=6;sideLaserImpact(x,e.y,e.k>=3);hit=true;
      if(e.hp<=0){awardKill(ENEMY_POINTS[e.k]||10,e.x,e.y);boom(e.x,e.y,e.k>=2,e.k>=3);const k=dropFor(e);if(k)drops.push(makeDrop(e.x,e.y,k));}}
    for(const e of ground){if(e.hp<=0||e.y<=0||e.y>top||!sideLaserHitsX(x,e.x,21))continue;e.hp-=p.damage;e.flash=6;sideLaserImpact(x,e.y,e.stage>0);hit=true;if(e.hp<=0)destroyGround(e);else addGroundImpact(e,x,e.y);}
    for(const e of wallFauna){
      if(e.hp>0&&e.y>0&&e.y<=top&&sideLaserHitsX(x,wallTargetX(e),24)){
        hitWallTarget(e,p.damage);hit=true;
      }
    }
    for(const m of machinery){
      if(m.hp>0&&m.y>=0&&m.y<top&&sideLaserHitsX(x,m.x,m.fixture?(m.bio?26:17):m.ram?21:28))hitMachine(m,p.damage);
    }
    if(typeof damageBossWithSideLaser==='function'&&damageBossWithSideLaser(x,p.width/2,p.damage)){sideLaserImpact(x,boss?boss.y+30:80,true);hit=true;}
    if(typeof damageLatticeWithSideLaser==='function'&&damageLatticeWithSideLaser(x,p.width/2,p.damage)){sideLaserImpact(x,80,true);hit=true;}
  }
  if(hit){shake=Math.max(shake,2);SFX.hit();}
}
function updateSideLasers(){
  for(const impact of sideLaserImpacts)impact.life--;sideLaserImpacts=sideLaserImpacts.filter(i=>i.life>0);
  const p=EQUIPMENT.sideWeapon.tiers[1];
  if(!sideLaserOwned()){sideLaserPhase=0;sideLaserT=p.recharge;return;}
  if(sideLaserPhase===0){if(--sideLaserT<=0){sideLaserPhase=1;sideLaserT=p.windup;SFX.lanceSound(false,p.windup);}}
  else if(sideLaserPhase===1){if(--sideLaserT<=0){startLanceBurst(p.duration/p.pulse);}}
  else{
    if(sideLaserT===p.duration||sideLaserT%p.pulse===0)damageWithSideLasers();
    if(--sideLaserT<=0){sideLaserPhase=0;sideLaserT=p.recharge;}
  }
}
function drawSideLaserMounts(sx,sy,frame=t,phase=sideLaserPhase,phaseT=sideLaserT){
  const p=EQUIPMENT.sideWeapon.tiers[1],charge=phase===1?1-phaseT/p.windup:phase===2?1:Math.max(0,0.28*(1-phaseT/p.recharge));
  ctx.save();
  for(const [i,side] of [-1,1].entries()){const [ox,oy]=SHIP_MOUNTS.sideWeapon[i],x=sx+ox,y=sy+oy;
    if(IMG.armament){
      ctx.save();ctx.translate(X(x),X(y));ctx.imageSmoothingEnabled=true;
      ctx.drawImage(IMG.armament,405,230,120,440,-6*K,-7.5*K,12*K,30*K);
    }else{
      ctx.strokeStyle='#15242d';ctx.lineWidth=X(7);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(X(sx+side*21),X(y+10));ctx.lineTo(X(x-side*6),X(y+8));ctx.stroke();ctx.strokeStyle='#778890';ctx.lineWidth=X(1);ctx.stroke();
      ctx.save();ctx.translate(X(x),X(y));ctx.scale(.76,.76);const lanceMetal=ctx.createLinearGradient(X(-10),0,X(10),0);lanceMetal.addColorStop(0,'#aeb9ba');lanceMetal.addColorStop(0.25,'#64737a');lanceMetal.addColorStop(0.72,'#293a43');lanceMetal.addColorStop(1,'#101921');ctx.fillStyle=lanceMetal;ctx.strokeStyle='#081118';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(X(-6),X(-7));ctx.quadraticCurveTo(X(-10),X(-2),X(-9),X(10));ctx.quadraticCurveTo(X(-8),X(19),X(-4),X(22));ctx.lineTo(X(4),X(22));ctx.quadraticCurveTo(X(8),X(18),X(9),X(10));ctx.lineTo(X(8),X(-1));ctx.quadraticCurveTo(X(7),X(-6),X(3),X(-8));ctx.closePath();ctx.fill();ctx.stroke();
      ctx.strokeStyle='#c1cbca';ctx.globalAlpha=0.5;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X(-5),X(-3));ctx.quadraticCurveTo(X(-6),X(7),X(-4),X(16));ctx.stroke();ctx.globalAlpha=1;
      ctx.fillStyle='#b49b64';ctx.beginPath();ctx.roundRect(X(-7),X(13),X(14),X(4),X(1.5));ctx.fill();ctx.fillStyle='#07121b';ctx.beginPath();ctx.roundRect(X(-5),X(-8),X(10),X(9),X(3));ctx.fill();
    }
    const pulse=0.75+Math.sin(frame*0.25+i)*0.25;
    if(IMG.armament){
      const r=(4+charge*7)*K;
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=charge*pulse;
      ctx.drawImage(THRUST_LIGHT,-r,-5*K-r,2*r,2*r);
    }else{
      ctx.globalAlpha=0.35+charge*0.65;ctx.fillStyle=phase===2?'#f5ffff':'#64e8f3';ctx.beginPath();ctx.ellipse(0,X(-6),X(3+charge*2),X(2+charge),0,0,Math.PI*2);ctx.fill();
    if(phase===1){ctx.globalAlpha=charge*pulse;ctx.strokeStyle='#9cffff';ctx.lineWidth=X(1);ctx.beginPath();ctx.arc(0,X(-5),X(5+charge*6),0,Math.PI*2);ctx.stroke();}
    }
    ctx.restore();
    ctx.globalAlpha=1;
  }
  ctx.restore();
}
function drawSideLaserBeams(){if(!sideLaserOwned()||sideLaserPhase!==2)return;const p=EQUIPMENT.sideWeapon.tiers[1],flicker=reduceEffects?1:0.9+((sideLaserT+t)%3)*0.05;
  const power=(lanceBurst||p.duration)/p.duration;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='butt';
  for(const mount of SHIP_MOUNTS.sideWeapon){const x=X(ship.x+mount[0]),bottom=X(ship.y+mount[1]);
    if(IMG.flight_kit){
      ctx.save();ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=flicker*(.68+.28*power);
      const width=X(p.width*1.85);
      // Reflect successive lengths to keep the electric edge continuous.
      ctx.translate(x,bottom);
      for(let y=0;y<bottom;y+=104){
        flightPart(7,0,-52,width,104);
        ctx.translate(0,-104);ctx.scale(-1,1);
      }
      ctx.restore();
      continue;
    }
    ctx.globalAlpha=(reduceEffects ? .10 : .27)*flicker*power;ctx.strokeStyle='#39dbe9';ctx.lineWidth=X(p.width+8);ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,bottom);ctx.stroke();
    ctx.globalAlpha=.36+.36*power;ctx.strokeStyle='#72f4ff';ctx.lineWidth=X(p.width);ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,bottom);ctx.stroke();
    ctx.globalAlpha=0.95;ctx.strokeStyle='#f4ffff';ctx.lineWidth=X(2+4*power);ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,bottom);ctx.stroke();
  }
  if(!reduceEffects){
    const r=X(10+9*power);
    for(const [dx,dy] of SHIP_MOUNTS.sideWeapon){
      ctx.globalAlpha=.8;
      if(IMG.flight_kit)flightPart(11,X(ship.x+dx),X(ship.y+dy),2*r,2*r);
      else ctx.drawImage(THRUST_LIGHT,X(ship.x+dx)-r,X(ship.y+dy)-r,r*2,r*2);
    }
    for(const hit of sideLaserImpacts){
      ctx.globalAlpha=hit.life/8;
      ctx.drawImage(hit.bio?FOUNDRY_HEAT:THRUST_LIGHT,X(hit.x)-r,X(hit.y)-r,r*2,r*2);
    }
  }
  for(const impact of sideLaserImpacts){const a=impact.life/8;ctx.globalAlpha=a;ctx.fillStyle=impact.bio?'#ffd3ed':'#fff0ba';ctx.beginPath();ctx.arc(X(impact.x),X(impact.y),X(3+(8-impact.life)),0,Math.PI*2);ctx.fill();ctx.strokeStyle='#eaffff';ctx.lineWidth=X(1);ctx.beginPath();ctx.moveTo(X(impact.x-9*a),X(impact.y));ctx.lineTo(X(impact.x+9*a),X(impact.y));ctx.moveTo(X(impact.x),X(impact.y-9*a));ctx.lineTo(X(impact.x),X(impact.y+9*a));ctx.stroke();}
  ctx.restore();
}

// Independent, run-owned support orb; saved ownership equips it on new runs.
let orbActive=false,orbX=0,orbY=0,orbT=EQUIPMENT.support.tiers[1].reload,orbFlash=0,orbReady=false;
function resetOrb(){orbT=EQUIPMENT.support.tiers[1].reload;orbFlash=0;orbReady=false;}
function updateOrb(){
  if(!orbActive)return;
  const profile=EQUIPMENT.support.tiers[1];
  const tx=ship.x,ty=Math.min(LH-12,ship.y+34);
  if(!orbReady){orbX=tx;orbY=ty;orbReady=true;}else{orbX+=(tx-orbX)*0.12;orbY+=(ty-orbY)*0.12;}
  if(orbFlash>0)orbFlash--;
  if(orbT>0)orbT--;
  if(!sectorPending&&orbT===0&&shots.filter(s=>s.orb&&s.y>0).length<profile.limit){const target=rocketTarget(orbX,ship.y);
    if(target){shots.push({x:orbX,y:orbY-7,vx:0,vy:-2.4,g:wpn,dmg:profile.damage,rocket:true,orb:true,target,life:180,retargeted:false});orbT=profile.reload;orbFlash=12;}}
}
function drawSeekerOrb(x,y,frame=t,flash=0,pickup=false){
  if(IMG.flight_kit){
    ctx.save();
    const w=pickup?54:39;
    flightPart(8,X(x),X(y),w,w*.86);
    if(flash&&!reduceEffects){
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=flash/12;
      flightPart(11,X(x),X(y),36,36);
    }
    ctx.restore();return;
  }
  ctx.save();ctx.translate(X(x),X(y));const pulse=1+Math.sin(frame*0.07)*0.04;ctx.scale(pulse,pulse);
  ctx.fillStyle='#121d27';ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#a58f61';ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#42545f';ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=flash?'#f0ffff':'#61e1ed';ctx.beginPath();ctx.arc(-1,-1,6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d5ffff';ctx.beginPath();ctx.arc(-3,-3,2,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#18252e';for(const side of [-1,1])ctx.fillRect(side*8-2,-3,4,6);
  if(flash){ctx.globalAlpha=flash/12;ctx.fillStyle='#cbffff';ctx.fillRect(-2,-24,4,12);}ctx.restore();
}
function drawSiegeHousings(x,y,frame=t,flash=0){
  ctx.save();
  for(const side of [-1,1]){const cx=X(x+side*29),cy=X(y-4);
    ctx.fillStyle='#1c2a33';ctx.fillRect(X(x+Math.min(side*10,side*29)),cy+9,X(19),13);
    ctx.fillStyle='#101920';ctx.beginPath();ctx.moveTo(cx-13,cy-35);ctx.lineTo(cx+10,cy-35);ctx.lineTo(cx+18,cy-20);ctx.lineTo(cx+18,cy+32);ctx.lineTo(cx+7,cy+39);ctx.lineTo(cx-16,cy+26);ctx.lineTo(cx-16,cy-22);ctx.closePath();ctx.fill();
    ctx.fillStyle='#57656c';ctx.fillRect(cx-11,cy-22,23,48);ctx.fillStyle='#a4afb1';ctx.fillRect(cx-11,cy-22,3,43);ctx.fillStyle='#2b3941';ctx.fillRect(cx+3,cy-22,9,48);
    ctx.fillStyle='#b29960';ctx.fillRect(cx-11,cy+23,23,5);ctx.fillRect(cx-9,cy-28,19,4);
    for(let i=0;i<4;i++){ctx.fillStyle='#16242d';ctx.fillRect(cx-10,cy+i*6,20,3);}
    ctx.fillStyle=flash?'#efffff':'#43cddc';ctx.fillRect(cx-5,cy-18,9,10);
  }ctx.restore();
}
