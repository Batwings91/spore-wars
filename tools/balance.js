'use strict';
// Run against an isolated dev build. Never opens the user's profile or modifies their saves.
// NODE_PATH must provide Playwright. node tools/balance.js baseline 30
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const [label='balance',count='30']=process.argv.slice(2);
if(!/^[a-z0-9-]+$/i.test(label)||!Number.isInteger(+count)||+count<1)throw Error('Expected label and positive run count');
const out=path.join(__dirname,'smoke-out');
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-gpu']});
  try{
    const rows=[];
    for(const assisted of [false,true]){
      const p=await browser.newPage();
      await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
      const url=new URL(process.env.URL||'http://127.0.0.1:8000/index.html');
      url.searchParams.set('god',assisted?'1':'0');
      await p.goto(url.href);
      await p.waitForFunction('assetsReady&&Object.keys(ASSET_EXT).every(k=>IMG[k])',null,{polling:100});
      for(const policy of assisted?['pods-first','defence-first']:['collector','predictive','pods','buy-pods','buy-defence']){
        const batch=await p.evaluate(({policy,count})=>{
          for(const k of Object.keys(SFX))if(typeof SFX[k]==='function')SFX[k]=()=>{};
          const rows=[];
          function steer(){
            const drop=drops.filter(d=>d.y>150&&d.y<ship.y+20).sort((a,b)=>b.y-a.y)[0];
            let aim=boss?boss.x:enemies.filter(e=>e.y>0&&e.y<ship.y).sort((a,b)=>b.y-a.y)[0]?.x??320;
            if(!boss&&policy!=='collector'){
              const g=ground.filter(g=>g.y>0&&g.y<240).sort((a,b)=>b.y-a.y)[0];
              if(g&&(!enemies.some(e=>e.y>135)||g.ct<48))aim=g.x;
            }
            if(drop&&!boss)aim=drop.x;
            let target=aim;
            if(policy!=='collector'){
              let best=Infinity;
              for(let j=-3;j<=3;j++){
                const x=Math.max(130,Math.min(510,ship.x+j*16));
                let risk=Math.abs(x-aim);
                for(const e of [...eshots,...enemies]){
                  const dt=(ship.y-e.y)/(e.vy||1.3);
                  if(dt< -8||dt>48)continue;
                  risk+=Math.max(0,30-Math.abs(x-e.x-dt*(e.vx||0)))*8;
                }
                if(risk<best){target=x;best=risk;}
              }
              if(!ship.inv&&bombs&&eshots.some(e=>Math.hypot(ship.x-e.x,ship.y-e.y)<44))fireBomb();
            }
            keys.l=target<ship.x-9;keys.r=target>ship.x+9;
          }
          for(let seed=1;seed<=count;seed++){
            let state=7429*seed;
            Math.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
            Object.assign(save,{cores:0,weapon:0,engine:0,rockets:+(policy==='pods'),shield:0,orb:0,sideLaser:0});
            newRun();mode='play';t=0;paused=false;keys.l=keys.r=false;
            const plan=policy.endsWith('defence')||policy==='defence-first'?['defence','engine','primary','sideWeapon','ordnance']:['ordnance','primary','support','sideWeapon','defence'];
            for(let sector=1;sector<=5;sector++){
              let start=cores,ticks=0,gun=-1,phase2=0,frames=0;
              for(;frames<24000&&mode==='play';frames++){
                if(boss&&boss.y>=boss.ty&&!bossDying){
                  if(!ticks)gun=wpn;
                  ticks++;if(boss.phase===2)phase2++;
                }
                if(frames%(policy==='collector'?12:4)===0)steer();
                update();
              }
              const result=mode,earned=cores-start;
              if(result==='play')throw Error('Timeout '+[policy,seed,sector,level]);
              const bought=[];
              if(result==='sector'&&(GOD||policy.startsWith('buy-'))){
                shopFromSector=true;
                while(plan.length&&save.cores>=equipmentCost(EQUIPMENT[plan[0]])){
                  const id=plan.shift();shopSel=SHOP.indexOf(EQUIPMENT[id]);shopInstalled=null;
                  buy();if(!shopInstalled)throw Error('Purchase '+id);bought.push(id);
                }
              }
              rows.push({policy,seed,sector,result,earned,bank:save.cores,bought:bought.join('+'),gun,ticks,phase2,lives,frames});
              if(result!=='sector')break;
              nextSector();while(mode==='travel'){t++;updateSectorTravel();}
            }
          }
          return rows;
        },{policy,count:+count});
        rows.push(...batch);console.log(policy,batch.length);
        fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify(rows));
      }
      await p.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
