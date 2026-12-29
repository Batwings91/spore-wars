'use strict';
// Run transitions (clearScene/quitRun/continueRun), the fixed-step loop, stepLogic() and render().
// drawField() draws the live world (enemies, boss, booms, floats), and the title uses it as a backdrop:
// clear the run's transient state on every return to the title so nothing bleeds through.
function clearScene(){SFX.stopContacts();orbActive=false;resetGround();resetWorldEncounters();resetRockets();resetSideLasers();enemies=[];eshots=[];shots=[];drops=[];booms=[];floats=[];rings=[];boss=null;bossWarn=0;bossDying=0;}
function quitRun(){clearScene();bankRunProgress();considerHighScore(score);setPaused(false);mode='title';t=0;SFX.bossTheme(false);}
function continueRun(){resetGround();resetWorldEncounters();resetRockets();resetSideLasers();chain=0;chainT=0;usedContinue=true;mode='play';lives=2;shield=save.shield;ship.hull=ship.hullDisplay=MAX_HULL;ship.inv=120;eshots=[];enemies=[];flash=6;}

const BOOT_SEEN='640k.sporewars.bootSeen';
let returningPilot=false;
try{returningPilot=localStorage.getItem(BOOT_SEEN)==='1';}catch(e){}
function enterTitle(){
  if(!SFX.isMusicMuted()&&SFX.getVolume('music'))SFX.unlock();
  mode='title';t=0;tapped=false;ptr.down=false;
  try{localStorage.setItem(BOOT_SEEN,'1');}catch(e){}
}
newRun();
ads.configure({onAdState:on=>{adPlaying=on;tapped=false;ptr.down=false;for(const k in keys)keys[k]=false;},onMuteChange:SFX.setExternalMute});
let lastT=0,acc=0;
// Reduce pixel cost after a 120-frame window of sustained missed frames in active play.
let sampledFrames=0,slowFrames=0;
function monitorDisplay(dt){
  if(displayStep<=2||mode!=='play'||paused||adPlaying||document.hidden){
    sampledFrames=slowFrames=0;return;
  }
  if(dt>24)slowFrames++;
  if(++sampledFrames>=120){
    if(slowFrames>=60){
      displayLimit=DISPLAY_STEPS[DISPLAY_STEPS.indexOf(displayStep)-1];
      fit();
    }
    sampledFrames=slowFrames=0;
  }
}
function frame(now){
  // Keep the next frame scheduled even if an update or draw throws.
  requestAnimationFrame(frame);
  const STEP=1000/60;const dt=lastT?Math.min(50,now-lastT):STEP;lastT=now;monitorDisplay(dt);acc+=dt;let steps=0;while(acc>=STEP&&steps<3){acc-=STEP;steps++;stepLogic();}if(steps>0)render();
}
function stepLogic(){const gameplay=(mode==='play'||mode==='travel')&&(!paused||focusPaused)&&!adPlaying;ads.setGameplay(gameplay);if(adPlaying){SFX.music(false);tapped=false;return;}if(rewardNoticeT>0){rewardNoticeT--;if(rewardNoticeT===0)rewardNotice='';}if(!paused)ship.hullDisplay+=Math.max(-0.08,Math.min(0.08,ship.hull-ship.hullDisplay));if(exitWait>0)exitWait--;blink++;if(mode!=='play'&&!paused){t++;if(mode!=='sector')scroll=(scroll+0.9)%TH;}
  if(shake>0)shake--;if(flash>0)flash--;
  if(mode==='boot'){
    if(!returningPilot)bootBeep();
    if(tapped||(menuReady&&(returningPilot||t>=120||performance.now()>=3200)))enterTitle();
  }
  else if(mode==='title'){
    if(tapped&&t>10){
      const i=tapSrc==='ptr'?titleButtons().findIndex(b=>ptr.x>=b.x&&ptr.x<=b.x+b.w&&ptr.y>=b.y&&ptr.y<=b.y+b.h):titleSel;
      if(i===4)toggleEffects();
      else if(i===5)openCredits();
      else if(i===6){
        titleScores=!titleScores;
        if(!titleScores)titleSel=0;
      }else if(i===2||i===3)titleAudioAction(i,tapSrc==='ptr'?ptr.x:undefined);
      else if(i===0||i===1||i===7){
        titleScores=false;titleSel=0;
        if(i===1){shopInstalled=null;mode='shop';}
        else{
          // The Launch tap belongs to the menu, even if its release never arrives.
          ptr.down=false;ptr.id=null;
          newRun(i===7?1:0);mode='play';t=0;
        }
      }
    }
  }
  else if(mode==='play'){if(!paused){if(slow>0){slow--;if(blink%2===0)update();}else update();}}
  else if(mode==='finale')updateFinale();
  else if(mode==='travel'){if(!paused)updateSectorTravel();}
  else if(mode==='dead'){if(tapped&&!highScoreEntry&&!deathInputLocked()){if(tapSrc==='key')chooseDead(deadSel);else if(ptr.x>=130&&ptr.x<=330){const i=Math.floor((ptr.y-deadOptionY(0))/25);if(i>=0&&i<deadOptions().length&&ptr.y<=deadOptionY(i)+23)chooseDead(i);}}}
  else if(mode==='sector'||mode==='victory'){if(tapped&&t>(mode==='victory'?45:15)){if(t<60)t=60;else if(tapSrc==='key')chooseSector(sectorSel);else if(ptr.x>=LW/2-130&&ptr.x<=LW/2+130){const i=Math.floor((ptr.y-174)/42);if(i>=0&&i<sectorOptions().length&&ptr.y<=174+i*42+30)chooseSector(i);}}}
  else if(mode==='shop'&&tapped){
    if(tapSrc==='key')shopAction(shopSel===SHOP.length?2:0);
    else{
      const i=shopHitTest(ptr.x,ptr.y);
      if(i>=0){
        if(shopSel!==i)shopInstalled=null;
        shopSel=shopItem=i;
      }else if(ptr.y>=298&&ptr.y<=330){
        const action=SHOP_ACTIONS.findIndex(b=>ptr.x>=b.x&&ptr.x<b.x+b.w);
        if(action>=0)shopAction(action);
      }
    }
  }
  if(mode!=='title')SFX.stopPreview();
  // Music runs through play and the sector travel sequence; ducking it for the 3-second flight read as the track stopping.
  SFX.music((mode==='play'||mode==='travel')&&!paused,worldStage,mode==='title');
  tapped=false;}
// Draw exactly once per animation frame. Catch-up logic steps no longer multiply the render cost, which used to
// triple the drawing work on a device that was already falling behind.
function render(){
  if(mode==='boot')bootScreen();
  else if(mode==='title')titleScreen();
  else if(mode==='play'){playScene();if(paused)pauseScreen();}
  else if(mode==='finale')finaleScreen();
  else if(mode==='dead')deadScreen();
  else if(mode==='sector'||mode==='victory')sectorScreen();
  else if(mode==='travel'){sectorTravelScreen();if(paused)pauseScreen();}
  else if(mode==='shop')shopScreen();
  if(highScoreEntry)highScoreEntryScreen();}
requestAnimationFrame(frame);
document.getElementById("starting").hidden=true;
