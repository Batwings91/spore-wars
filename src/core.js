'use strict';
// Canvas, scaling, asset loading, debug params, palette and the pixel-sprite helpers.
const BRAND='640K GAMES';
// Gameplay uses logical units. K also defines legacy sprite sizes and scroll anchors.
// Scale draw commands directly into the display buffer, never an intermediate 720p frame.
const LW=640,LH=360,PX=100,PW=440,K=2,W=LW*K,H=LH*K;
const X=v=>Math.round(v*K);
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const TOUCH=('ontouchstart' in window)||navigator.maxTouchPoints>0;
const DISPLAY_STEPS=[2,3,4,6];
let displayStep=0,displayLimit=matchMedia('(pointer: coarse)').matches?3:6;
const turnButton=document.getElementById('turn');
let turned=false;
function fit(){
  const portrait=TOUCH&&innerHeight>innerWidth;
  if(!portrait)turned=false;
  turnButton.hidden=!portrait;
  turnButton.textContent=turned?'Restore upright view':'Rotate game for a larger view';
  turnButton.setAttribute('aria-pressed',String(turned));
  // Leave room for the switch on portrait-locked devices.
  const height=innerHeight-(portrait?52:0);
  const css=turned?Math.min(height/LW,innerWidth/LH):Math.min(innerWidth/LW,height/LH);
  cv.style.transform=turned?'translateY(-26px) rotate(90deg)':'';

  cv.style.width=LW*css+'px';cv.style.height=LH*css+'px';
  const target=Math.min(displayLimit,css*(devicePixelRatio||1));
  const step=DISPLAY_STEPS.find(n=>n>=target)||6;
  if(step===displayStep)return;
  displayStep=step;
  cv.width=LW*step;cv.height=LH*step;
  ctx.setTransform(step/K,0,0,step/K,0,0);
  ctx.imageSmoothingEnabled=false;
}
addEventListener('resize',fit);fit();cv.focus();

// ---------- asset pack ----------
const DBG=new URLSearchParams(location.search);
const ASSET_DATA={}; // dev: everything loads from ./assets/. dist: tools/build.js inlines small PNG sprites here; the WebP illustrations and the music stay as files in dist/assets/.
const ASSET_EXT={flight_kit:'webp',wall_life:'webp',boss_ordnance:'webp',industrial_damage:'webp',foundry_spider:'webp',ordnance:'webp',foreground:'webp',touchdown:'webp',arrival:'webp',title_mark:'webp',epilogue:'webp',homebound:'webp',orbit:'webp',workshop_parts:'webp',boss_parts:'webp',brood_tissue:'webp',alien_parts:'webp',ray_wing:'webp',foundry_wrecks:'webp',armament:'webp',late_creatures:'webp',rupture:'webp',detonation:'webp',foundry_fleet:'webp',player_hd:'webp',trader_shop:'webp',menu_hangar:'webp',lurker_body:'webp',spore_skimmer:'webp',needle_body:'webp',colony_body:'webp',seeder_body:'webp',warden_body:'webp',matriarch_body:'webp',ground_sentries:'webp',ground_bunkers:'webp',wall_fauna:'png',ground_wrecks:'webp',spore_globule:'png',snap_barb:'png',crawler_body:'webp',battleship_hull:'webp',mech_body:'webp',mothership_body:'webp',world_labyrinth:'webp',world_wilds:'webp',world_foundry:'webp',world_salvage:'webp',world_brood:'webp',world_heart:'webp'};
if(DBG.get('artTrial')!=='0')ASSET_EXT.trial_parts='webp';
const MAIN_TRACK='assets/space-adventure.m4a';
const IMG={},STRIP={};let assetsReady=false,assetsFailed=false,menuReady=false;
(function(){
  // Load the actual opening before the ending. A failed request must never strand DOS.
  const singles=["logo_prompt","logo_icon","px_nebula","px_haze1","px_haze2","px_stars_far","px_stars_mid","px_stars_near",'player','player_hull','scout','bomber','frigate','cruiser','destroyer','heavycruiser','boss_battleship','boss_mothership','boss_mech','boss_mech_fire','bolt0','bolt1','bolt2','bolt3','bolt4','plasma_red','plasma_blue','icon_w','icon_s','icon_b','icon_core','flash0','flash1'];
  const menu=['title_mark','menu_hangar'];
  const opening=['player_hd','armament','flight_kit','world_foundry','foundry_fleet',
    'ordnance','trial_parts','foundry_spider','wall_life','foreground','industrial_damage'].filter(n=>ASSET_EXT[n]);
  const next=['trader_shop','workshop_parts','ground_sentries','ground_bunkers','foundry_wrecks','rupture','detonation',
    'arrival','boss_ordnance','battleship_hull','boss_parts','world_salvage'];
  const ending=['epilogue','homebound','orbit','touchdown'];
  const later=Object.keys(ASSET_EXT).filter(n=>!menu.includes(n)&&!opening.includes(n)&&!next.includes(n)&&!ending.includes(n));
  const strips={exp_small:12,exp_big:12,exp_boss:16,exp_ring:12,smoke:8};
  function load(n,priority){
    return new Promise(resolve=>{
      const im=new Image();
      im.fetchPriority=priority;
      im.onload=()=>{
        if(strips[n])STRIP[n]={img:im,n:strips[n],w:im.width/strips[n],h:im.height};
        else IMG[n]=im;
        resolve(true);
      };
      im.onerror=()=>resolve(false);
      im.src=ASSET_DATA[n]||('assets/'+n+'.'+(ASSET_EXT[n]||'png'));
    });
  }
  const reserve=['exp_boss','px_nebula','boss_mothership','boss_battleship','exp_big'];
  const first=[...opening,...singles,...Object.keys(strips)].filter(n=>!reserve.includes(n));
  async function batch(names,priority,timeout){
    let timer;
    const requests=names.map(n=>load(n,priority));
    const results=await Promise.race([Promise.all(requests),new Promise(resolve=>{
      timer=setTimeout(()=>resolve(null),timeout);
    })]);
    clearTimeout(timer);
    return results!==null&&results.every(Boolean);
  }
  (async()=>{
    // The painted menu is independent of wave one. A missed deadline uses the
    // existing fallback, and late images can still replace it when decoded.
    const painted=await batch(menu,'high',2400);
    menuReady=true;
    const ready=await batch(first,'high',9000);
    assetsReady=painted&&ready;assetsFailed=!assetsReady;
    await batch([...next,...reserve],'auto',6000);
    await batch(later,'low',12000);
    for(const n of ending)load(n,'low');
  })();
})();
function img(name,x,y,sc,alpha){const im=IMG[name];if(!im)return false;sc=sc||1;if(alpha!==undefined)ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=true;ctx.drawImage(im,x*K-im.width*sc/2,y*K-im.height*sc/2,im.width*sc,im.height*sc);ctx.imageSmoothingEnabled=false;if(alpha!==undefined)ctx.globalAlpha=1;return true;}
function strip(name,frame,x,y,sc){const st=STRIP[name];if(!st)return false;sc=sc||1;const f=Math.max(0,Math.min(st.n-1,Math.floor(frame)));ctx.drawImage(st.img,f*st.w,0,st.w,st.h,X(x)-Math.round(st.w*sc/2),X(y)-Math.round(st.h*sc/2),Math.round(st.w*sc),Math.round(st.h*sc));return true;}
const GOD=DBG.get('god')==='1',STARTWAVE=parseInt(DBG.get('wave')||'0')||0;
const DOS={grey:'#aaaaaa',white:'#ffffff'};
const C={yellow:'#ffff55',orange:'#ff8800',red:'#ff2200',magenta:'#ff55ff',cyan:'#55ffff',cyanD:'#00aaaa',white:'#ffffff',black:'#000000',
  m0:'#1c1c24',m1:'#3c3c48',m2:'#60606c',m3:'#8c8c98',m4:'#b8b8c0',m5:'#e4e4e8',
  b0:'#08040c',b1:'#180c24',b2:'#2c1440',b3:'#3c2058',b4:'#1c3c48',b5:'#2c5860',
  g0:'#083c08',g1:'#1c7c1c',g2:'#3cc03c',g3:'#a0ff70',g4:'#e0ffc0',
  r0:'#4c0000',r1:'#a00000',r2:'#ff2000',r3:'#ffa080',
  o0:'#4c2400',o1:'#a05000',o2:'#ff9000',o3:'#ffe080',
  s0:'#141828',s1:'#26304c',s2:'#3e4c74',s3:'#5c6e9a',s4:'#8ea0c0',s5:'#c4d0e4',s6:'#ffffff',
  G:'#f0b040',gd:'#8a5a10',ck:'#28c8c0',cK:'#c0fff8',cKf:'#80fff0',rd:'#e03040',
  text:'#c0c0c8',dim:'#70707c'};
function sprite(rows,map){const h=rows.length,w=rows[0].length,o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=rows[y][x];if(ch!=='.'&&map[ch]){g.fillStyle=map[ch];g.fillRect(x,y,1,1);}}return o;}
function mirror(rows){return rows.map(r=>r+r.split('').reverse().join(''));} // draw left half, mirror to right
