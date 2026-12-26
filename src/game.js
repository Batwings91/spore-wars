'use strict';
// Run state, kill chain, newRun, guns, wave spawning.
let mode='boot',t=0,blink=0,shopSel=0,scroll=0,lastW=0;
let boss=null,bossWarn=0,bossDying=0,bossCount=0;let muzz=0,shieldHit=0,floats=[],evt=0,evtText='',evtCol='#fff',rings=[],bombs=0,bombFx=0,slow=0;let ship,shots,eshots,enemies,drops,booms,score,lives,cores,wpn,shield,usedContinue,shake,flash,waveT,level,fireT,hint,kills,bombDrought;
const CAMPAIGN_WAVES=25;let campaignLoop=0;
let formationGroup=0;
let ground=[],groundWrecks=[],groundMarks=[],groundTimer=240,groundSide=0,groundCount=0;
function resetGround(clearWrecks=true){if(clearWrecks){groundWrecks=[];groundMarks=[];}ground=[];groundTimer=240;groundSide=0;groundCount=0;}
let reserveBought=false,bankedCores=0,sectorPending=false,sectorBanked=0,sectorDoubled=false,shopFromSector=false;
// Mid-sector saves still count towards the next checkpoint's Double Cores offer.
let earlyCores=0;
let coreNotice=0,bombHint=0,bombHintCooldown=0;
function bankRunProgress(early=false){
  const earned=cores-bankedCores;
  save.cores+=earned;
  bankedCores=cores;
  if(score>save.best)save.best=score;
  persist();
  const total=earlyCores+earned;
  earlyCores=early?total:0;
  return total;
}
function protectRunProgress(){
  if(mode==='play'&&(cores>bankedCores||score>save.best))bankRunProgress(true);
}
addEventListener('pagehide',protectRunProgress);
document.addEventListener('visibilitychange',()=>{if(document.hidden)protectRunProgress();});
const MAX_HULL=3;
const CHAIN_TIME=240;let chain=0,chainT=0;
const chainMultiplier=()=>Math.min(4,1+Math.floor(chain/3));
function awardKill(points,x,y){chain++;chainT=CHAIN_TIME;const mult=chainMultiplier(),earned=points*mult;score+=earned;addFloat(x,y,'+'+earned+(mult>1?' x'+mult:''),C.yellow);}
function newRun(loop=0){startScoreRun();reserveBought=false;campaignLoop=loop;const startWave=loop>0?0:Math.min(24,STARTWAVE),starting=savedLoadout();resetGround();resetWorldEncounters();formationGroup=startWave?(AUTHORED_WAVES[startWave-1]?.length||0):0;sectorPending=false;sectorBanked=0;sectorDoubled=false;shopFromSector=false;shopInstalled=null;resetRockets();resetSideLasers();resetWorld(startWave+1);chain=0;chainT=0;bankedCores=earlyCores=0;ship={x:PX+PW/2,y:LH-60,inv:60,hull:MAX_HULL,hullDisplay:MAX_HULL};shots=[];eshots=[];enemies=[];drops=[];booms=[];
  coreNotice=bombHint=bombHintCooldown=0;score=0;lives=3;cores=0;wpn=starting.weapon;shield=starting.shield;orbActive=!!starting.orb;usedContinue=false;shake=0;flash=0;waveT=0;level=0;fireT=0;hint=240;kills=0;bombDrought=0;floats=[];rings=[];evt=0;bombs=1;bombFx=0;slow=0;lastW=0;boss=null;bossWarn=0;bossDying=0;bossCount=0;if(startWave)level=startWave;}
const spd=()=>3.7+EQUIPMENT.engine.tiers[save.engine].bonus;
const R={0:17,1:20,2:23,3:30,4:20,5:28,6:22,7:13,8:26,9:32,10:18};
const ENEMY_POINTS=[10,20,50,150,60,70,80,50,120,110,90];
const ENEMY_HP=[1,1,3,8,4,4,6,3,10,9,5];
// Authored formations through all five sectors; null entries are boss waves.
// Entries are [enemy kind, count, horizontal fraction of the playfield].
const AUTHORED_WAVES=[
  [[0,2,0.5],[0,2,0.28],[0,2,0.72],[0,2,0.4],[0,2,0.65],[0,2,0.3],[0,2,0.7]],
  [[0,2,0.25],[0,2,0.75],[0,2,0.5],[0,2,0.3],[0,2,0.7],[0,2,0.4],[0,2,0.6]],
  [[0,2,0.5],[1,2,0.3],[1,2,0.7],[0,2,0.25],[1,2,0.6],[1,2,0.4],[0,2,0.7]],
  [[2,1,0.5],[1,2,0.5],[2,2,0.5],[1,2,0.3],[2,1,0.7],[1,2,0.65],[2,1,0.35]],
  null,
  // Infected Salvage: introduce lurkers singly; crawlers first appear in wave 9.
  [[0,2,0.5],[3,1,0.5],[0,2,0.3],[3,1,0.7],[0,2,0.7],[3,1,0.3]],
  [[3,1,0.3],[1,2,0.6],[2,1,0.7],[3,1,0.5],[1,2,0.3],[2,1,0.6]],
  [[2,1,0.3],[3,1,0.7],[0,2,0.5],[3,1,0.35],[0,2,0.25],[3,1,0.6]],
  [[4,1,0.06],[0,2,0.7],[4,1,0.94],[3,1,0.5],[4,1,0.06],[0,2,0.4]],
  null,
  // Spore Heart: biological attackers, building towards the final paired lurkers.
  [[5,2,0.3],[6,1,0.5],[4,2,0.94],[3,1,0.3],[5,2,0.65],[6,1,0.3]],
  [[9,1,0.28],[3,1,0.65],[5,2,0.65],[3,1,0.35],[5,2,0.3],[3,1,0.6]],
  [[6,1,0.3],[5,2,0.35],[9,1,0.7],[4,2,0.94],[10,1,0.06],[5,2,0.65]],
  [[10,1,0.06],[6,1,0.35],[5,2,0.65],[9,1,0.5],[6,1,0.65],[10,1,0.94]],
  null,
  [[7,2,0.25],[10,1,0.94],[3,1,0.5],[7,2,0.7],[9,1,0.5],[3,1,0.3]],
  [[9,1,0.3],[7,2,0.65],[6,1,0.4],[10,1,0.94],[6,1,0.65],[7,2,0.3]],
  [[5,2,0.3],[10,1,0.06],[9,1,0.7],[6,1,0.5],[7,2,0.65],[4,2,0.06]],
  [[9,1,0.3],[7,3,0.6],[10,1,0.94],[4,2,0.06],[3,1,0.65],[5,2,0.3]],
  null,
  [[8,1,0.5],[5,2,0.3],[9,1,0.7],[6,1,0.5],[10,1,0.06],[8,1,0.65]],
  [[6,1,0.25],[8,1,0.7],[10,1,0.06],[7,2,0.6],[5,2,0.65],[9,1,0.5]],
  [[8,1,0.3],[7,3,0.65],[9,1,0.5],[10,1,0.94],[7,2,0.3],[8,1,0.65]],
  [[5,2,0.3],[8,1,0.6],[10,1,0.06],[9,1,0.4],[6,1,0.3],[8,1,0.65]],
  null
];
// Each character schedules a supporting flight between two main groups.
// A dash leaves space for a warning, route choice or sustained attack.
const SUPPORT_FLIGHTS=[
  '---L--', 'LRVCRL', 'VCLRCV', '----R-', null,
  'VPLGR', 'L-G-R', 'P-C-V', '-R-L-', null,
  'LR-LR', '-L-R-', 'R--L-', 'P-L-R', null,
  'VCLPG', 'P-RGV', 'L----', '---C-', null,
  'GPVLC', 'V-CPG', 'L--R-', 'PGVCG', null
];
const FLIGHT_SHAPES={
  L:[[.22,0],[.37,48]], R:[[.78,0],[.63,48]],
  V:[[.5,0],[.32,44],[.68,44]],
  C:[[.5,0],[.5,65],[.5,130]],
  P:[[.2,0],[.8,0],[.35,74],[.65,74]],
  G:[[.18,0],[.32,15],[.68,15],[.82,0]]
};
// One flanking pair per replay wave. Keep the familiar timing through waves 17-19.
const REPLAY_GROUP=[3,5,2,4,0, 4,2,5,3,0, 2,4,3,5,0, 4,3,3,3,0, 3,4,5,2,0];
function formationInterval(){
  // Keep the original recovery time after losing a ship in the opening.
  if(lives===3&&level>=1&&level<=4)return [0,152,180,196,212][level];
  return level<=2?240:level<=4?300:270;
}
function supportFlight(){
  const shape=FLIGHT_SHAPES[SUPPORT_FLIGHTS[level-1][formationGroup-1]];
  if(level<=4&&lives<3)return;
  if(!shape||routeSegment||activeLatticeNode())return;
  if(enemies.length>(level<6?2:3))return;
  // Avoid stacking with replay flankers. Keep the original middle-sector
  // roster on replay through the island and its following wave.
  if(campaignLoop&&(formationGroup===REPLAY_GROUP[level-1]||(level>=11&&level<=19)))return;
  // Scout, bomber, mixed salvage, Ray and Needle respectively.
  const kind=level<=2?0:level<=4?1:level<=9?1-formationGroup%2:level<=14?5:7;
  const hp=Math.ceil(ENEMY_HP[kind]*(1+campaignLoop*.25));
  for(const [lane,delay] of shape){
    const x=PX+PW*lane;
    enemies.push({k:kind,x,y:-26-delay,hp,t:0,ph:Math.PI/2,ct:kind===5?175:120,aim:Math.PI/2,bankOut:level<=4||kind===0?(lane<.5?-1:1):0});
  }
}
function spawnFormationGroup(){
  const groups=AUTHORED_WAVES[level-1],[kind,count,lane]=groups[formationGroup];
  if(kind===3&&enemies.filter(e=>e.k===3).length+count>2)return;
  const first=enemies.length;formationGroup++;
  const fresh=lives===3;
  // Break up the straight columns with alternating diagonal attack runs.
  const crossing=fresh&&level===2&&formationGroup%2===1;
  if(fresh&&level===3&&formationGroup===3)groundTimer=1;
  for(let i=0;i<count;i++){
    const x=PX+PW*lane+(kind===2||kind===3?(i-(count-1)/2)*110:0);
    if(crossing){
      const side=(i?1:-1)*(formationGroup%4===1?1:-1);
      enemies.push({k:0,x:LW/2+side*150,y:-24-i*36,ph:0,hp:1,t:0,cross:side});
    }else if(kind===0)enemies.push({k:0,x,y:-24-i*80,ph:i*0.6,hp:1,t:0});
    else if(kind===1)enemies.push({k:1,x:x+(i?24:-24),y:-24-i*90,hp:1,t:0});
    else if(kind===2)enemies.push({k:2,x,y:-24-i*30,hp:3,t:0,ct:60+i*20});
    else if(kind===3)enemies.push({k:3,x,y:-40-i*30,hp:8,t:i*20,ct:80,ty:50+i*12,tent:[0,1,2,3].map(j=>({ph:j*1.7+i,len:26+j*4}))});
    else if(kind===5)enemies.push({k:5,x:x+i*40,y:-30-i*80,hp:ENEMY_HP[5],t:0,ph:i*Math.PI,ct:110+i*24,aim:Math.PI/2});
    else if(kind>=6)enemies.push({k:kind,x:x+i*32,y:-32-i*65,hp:ENEMY_HP[kind],t:0,ph:i*1.7,ct:120+i*30,state:0,vx:0,vy:0});
    else{const edge=i%2?1-lane:lane;enemies.push({k:4,x:PX+PW*edge,y:-30-i*60,hp:4,t:0,dir:edge<0.5?1:-1,lunge:0});}
  }
  // A pair of scouts screens the two heavy waves, then peels away.
  if(fresh&&level===4&&(formationGroup===1||formationGroup===5)){
    for(const side of [-1,1])enemies.push({k:0,x:PX+PW*lane+side*68,y:-8,ph:Math.PI/2,hp:1,t:0,bankOut:side});
  }
  // Once per replay wave, two flankers cover the selected group. They share
  // a fire clock but either can be shot down independently.
  if(campaignLoop&&formationGroup===REPLAY_GROUP[level-1]){
    for(const side of [-1,1])enemies.push({k:2,x:PX+PW/2+side*(PW/2-30),y:-24,hp:3,t:0,ct:90,flank:side});
  }
  for(let i=first;i<enemies.length;i++)enemies[i].hp=Math.ceil(enemies[i].hp*(1+campaignLoop*0.25));
  // The existing two-enemy gate still limits overlap.
  waveT=formationGroup<groups.length?formationInterval():(level<=4?120:150);
}
function spawnWave(){if(level>=CAMPAIGN_WAVES)return;level++;if(level>1)SFX.wave();
  if(lives===3&&level>=2&&level<=4&&evt<=0){
    evt=78;evtText=['CROSSING PATROLS','GUN BATTERY','BATTLESHIP ESCORT'][level-2];evtCol=C.cyan;
  }
  if(AUTHORED_WAVES[level-1]){formationGroup=0;spawnFormationGroup();return;}waveT=90;const n=Math.min(8,3+Math.floor(level/2));
  let kind=level%4===3?2:(level%3===0?1:0);
  if(level>=6&&level%3===0)kind=3;if(level>=9&&level%4===1)kind=4;if(level>=16&&level%5===1)kind=5;
  const base=level===1?PX+PW/2:PX+56+Math.random()*(PW-112);
  for(let i=0;i<n;i++){
    if(kind===0)enemies.push({k:0,x:base,y:-24-i*40,ph:i*0.6,hp:1,t:0});
    if(kind===1)enemies.push({k:1,x:PX+28+Math.random()*(PW-56),y:-24-i*48,hp:1,t:0});
    if(kind===2)enemies.push({k:2,x:PX+56+i*((PW-112)/Math.max(1,n-1)),y:-24-(i%2)*30,hp:3,t:0,ct:60+i*20});
    if(kind===3&&i<3)enemies.push({k:3,x:PX+80+i*((PW-160)/2),y:-40-i*30,hp:8,t:i*20,ct:80,ty:50+i*12,tent:[0,1,2,3].map(j=>({ph:j*1.7+i,len:26+j*4}))});
    if(kind===5&&i<4)enemies.push({k:5,x:PX+80+i*70,y:-30-i*80,hp:ENEMY_HP[5],t:0,ph:i*Math.PI,ct:110+i*24,aim:Math.PI/2});
    if(kind===4&&i<4)enemies.push({k:4,x:i%2?PX+20:PX+PW-20,y:-30-i*60,hp:4,t:0,dir:i%2?1:-1,lunge:0});}
  // add a few drifters alongside the new types so the screen isn't empty
  if(kind>=3)for(let i=0;i<4;i++)enemies.push({k:0,x:base,y:-140-i*40,ph:i*0.6,hp:1,t:0});}
