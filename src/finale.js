'use strict';
// Final salvage has already been banked. Advance on the same 60 Hz clock as flight.
const FINALE_END=720;
function updateFinale(){
  if(t>=FINALE_END||(tapped&&t>15)){
    mode='victory';t=60;sectorSel=0;ptr.down=false;considerHighScore(score);
    return;
  }
  if(t===74||t===105)SFX.boom(true);
  if(t===206)SFX.wave();
  if(t===490)SFX.power();
}

function filmRamp(frame,start,duration){
  const u=Math.max(0,Math.min(1,(frame-start)/duration));
  return u*u*(3-2*u);
}
function filmStars(frame,speed){
  ctx.fillStyle='#030615';ctx.fillRect(0,0,LW,LH);
  for(let i=1;i<=175;i++){
    const z=1-((i*.618034+frame*speed)%1),a=i*2.4;
    const r=24/(z+.025),x=455+Math.cos(a)*r*2,y=206+Math.sin(a)*r;
    ctx.fillStyle=i%3?'#9fbcd7':'#ffdfb0';ctx.globalAlpha=.9-.6*z;
    ctx.fillRect(x,y,1.6-z,1.6-z);
  }
  ctx.globalAlpha=1;
}
function filmBackdrop(colony,progress){
  const art=IMG.epilogue;
  if(!art)return;
  const width=720+(reduceEffects?0:progress*38);
  ctx.drawImage(art,0,colony?629:0,1254,624,(LW-width)/2,(LH-width/2)/2,width,width/2);
}
function heartCollapse(frame){
  const collapse=filmRamp(frame,88,52);
  filmStars(frame,0);
  ctx.save();ctx.globalAlpha=1-collapse;
  if(IMG.epilogue)filmBackdrop(false,frame/160);
  else if(IMG.mothership_body)ctx.drawImage(IMG.mothership_body,0,0,1060,960,146,15,348,315);
  ctx.restore();
  // Separate shell fragments accelerate outwards from the core.
  for(let i=0;i<46;i++){
    const age=frame-85-i%14;
    if(age<=0)continue;
    const a=i*2.4,r=age*(.9+(i%9)*.37),size=4+i%11;
    ctx.save();ctx.translate(320+Math.cos(a)*r,155+Math.sin(a)*r);
    ctx.rotate(a+age*.045);ctx.globalAlpha=1-filmRamp(age,45,60);
    if(IMG.alien_parts)ctx.drawImage(IMG.alien_parts,285,6,168,372,-size/2,-size,size,size*2);
    else{ctx.fillStyle='#ffc078';ctx.fillRect(0,0,size,2);}
    ctx.restore();
  }
  for(let i=0;i<10;i++){
    const p=(frame-(i===9?88:45+i*7))/(i===9?110:62);
    if(p<=0||p>=1)continue;
    const a=i*2.4,r=i===9?0:45+i*11;
    ctx.save();ctx.translate(320+Math.cos(a)*r,155+Math.sin(a)*r*.8);
    ctx.rotate(a);
    const size=(i===9?550:145)*Math.sqrt(p);
    ctx.globalAlpha=Math.min(1,(1-p)*3);
    if(IMG.detonation){
      const phase=p*8,first=Math.floor(phase);
      for(let cell=first;cell<=first+1;cell++){
        ctx.globalAlpha=(1-Math.abs(phase-cell))*Math.min(1,(1-p)*3);
        ctx.drawImage(IMG.detonation,cell%3*320,Math.floor(cell/3)*320,320,320,-size/2,-size/2,size,size);
      }
    }else ctx.drawImage(FOUNDRY_HEAT,-size/2,-size/2,size,size);
    ctx.restore();
  }
  const burst=filmRamp(frame,68,39)*(1-filmRamp(frame,107,53));
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=burst*(reduceEffects ? .18 : .75);
  ctx.drawImage(FOUNDRY_HEAT,-50,-140,740,590);ctx.restore();
}
function homeboundShip(x,y,width,bank){
  ctx.save();ctx.translate(x,y);ctx.rotate(bank);
  if(IMG.homebound){
    ctx.drawImage(IMG.homebound,-width/2,-width/4,width,width/2);
    ctx.globalCompositeOperation='lighter';
    for(const side of [-1,1]){
      const size=width*.19;
      ctx.drawImage(THRUST_LIGHT,side*width*.14-size/2,width*.15-size/2,size,size);
    }
  }else drawHull(0,0,width*.58,width*.72);
  ctx.restore();
}
function escapeFlight(frame){
  const u=frame/240;
  if(!IMG.orbit)filmStars(frame,reduceEffects?0:.004);
  if(IMG.orbit){
    const zoom=reduceEffects?0:40*u;
    ctx.drawImage(IMG.orbit,-zoom*.72,-zoom*.34,LW+zoom,LH+zoom*.5625);
  }
  const turn=filmRamp(frame,0,130),dive=filmRamp(frame,85,155);
  const width=reduceEffects?156-125*u:440/(1+u*2+u*u*u*18);
  homeboundShip(145+130*turn+191*dive,350-195*turn+49*dive,width,
    reduceEffects?0:-.29+.52*turn-.28*dive);
}
function colonyDawn(frame){
  if(IMG.epilogue)filmBackdrop(true,1-filmRamp(frame,0,280));
  else if(IMG.orbit)ctx.drawImage(IMG.orbit,0,0,LW,LH);
  else filmStars(frame,0);
  const glide=filmRamp(frame,0,250);
  homeboundShip(64+406*glide,58+89*glide,92-83*glide,.17-.28*glide);
}
function finaleScreen(){
  const heart=t<200,orbit=t>=200&&t<440;
  const age=heart?t:orbit?t-200:t-440;
  ctx.save();ctx.scale(K,K);ctx.imageSmoothingEnabled=true;
  if(heart)heartCollapse(t);else if(orbit)escapeFlight(age);else colonyDawn(age);
  const fade=1-filmRamp(age,0,18)+filmRamp(age,(heart?200:orbit?240:280)-18,18);
  ctx.fillStyle='#030812';ctx.globalAlpha=fade;ctx.fillRect(0,0,LW,LH);
  ctx.globalAlpha=1;ctx.fillStyle='#030812';ctx.fillRect(0,0,LW,19);ctx.fillRect(0,304,LW,56);
  ctx.fillStyle='#5dcad7';ctx.fillRect(0,358,LW*t/FINALE_END,2);
  ctx.restore();
  const title=heart?'THE BROOD HEART':orbit?'ESCAPE VECTOR':'THE COLONY SURVIVES';
  const message=heart?'Core failure. The hive is breaking apart.':orbit?'Signal acquired. Heading home.':'Landing clearance granted. Welcome back.';
  txt(title,19,313,heart?'#ffb479':'#f7d490',17);
  txt(message,19,335,'#c8dbea',12);
  txt(TOUCH?'TAP TO SKIP':'ENTER / SKIP',620,329,'#82cddd',10,'right');
}
