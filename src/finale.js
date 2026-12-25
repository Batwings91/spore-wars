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
  if(t===CONTACT)SFX.power();
}

function filmRamp(frame,start,duration){
  const u=Math.max(0,Math.min(1,(frame-start)/duration));
  return u*u*(3-2*u);
}
// Independent samples avoid correlated radius/angle spirals. Never consume gameplay RNG.
const flightStars=(()=>{
  let seed=721;
  const unit=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  return Array.from({length:260},()=>({x:unit()*LW,y:unit()*LH,z:unit(),warm:unit()<.2}));
})();
function filmStars(frame,speed){
  ctx.fillStyle='#030615';ctx.fillRect(0,0,LW,LH);
  for(const {x,y,z,warm} of flightStars){
    const size=.45+z*z*1.1;
    ctx.fillStyle=warm?'#ffdfb0':'#9fbcd7';ctx.globalAlpha=.3+.65*z;
    ctx.fillRect(x,(y+frame*speed*LH*z)%LH,size,size);
  }
  ctx.globalAlpha=1;
}
function filmBackdrop(colony,progress,art=IMG.epilogue){
  if(!art)return;
  const width=720+(reduceEffects?0:progress*38);
  ctx.drawImage(art,0,colony?629:0,1254,624,(LW-width)/2,(LH-width/2)/2,width,width/2);
}
// Fracture paths follow the ribs in the upper panorama, in 600 x 300 art coordinates.
// Adjacent pieces share their broken edge and pivot independently around their own mass.
const heartEdges=[
  [[298,0],[302,52],[290,78],[305,107]],
  [[375,0],[366,37],[335,67],[340,93],[323,110]],
  [[450,61],[406,99],[395,95],[370,128],[340,124]],
  [[465,148],[433,143],[412,167],[357,151]],
  [[432,222],[397,202],[372,210],[352,175],[324,163]],
  [[344,287],[358,239],[328,210],[319,168]],
  [[277,293],[285,237],[274,198],[296,167]],
  [[192,246],[228,214],[235,181],[267,167]],
  [[138,169],[191,168],[204,148],[255,148]],
  [[145,80],[193,112],[209,107],[245,130]],
  [[211,0],[229,48],[263,72],[250,88],[278,111]]
].map(points=>{
  const edge=[points[0]];
  for(let j=1;j<points.length;j++){
    const [ax,ay]=points[j-1],[ex,ey]=points[j];
    for(let m=1;m<8;m++){
      const v=m/8,w=Math.sin((ax+ex)*m*.3)*.095;
      edge.push([ax+(ex-ax)*v-(ey-ay)*w,ay+(ey-ay)*v+(ex-ax)*w]);
    }
    edge.push(points[j]);
  }
  return edge;
});
function splitHeart(frame){
  const scale=(720+(reduceEffects?0:38*frame/160))/600;
  ctx.save();ctx.translate(320,180);ctx.scale(scale,scale);ctx.translate(-300,-150);
  for(let i=0;i<heartEdges.length;i++){
    const left=heartEdges[i],right=heartEdges[(i+1)%heartEdges.length];
    const dx=(left[0][0]+right[0][0])/2-300,dy=(left[0][1]+right[0][1])/2-140;
    const age=Math.max(0,frame-82-(i*7)%13);
    const travel=age*(.004+age*.00024)*(1+i%4*.18);
    const x=300+dx*.66,y=140+dy*.66;
    ctx.save();ctx.translate(x+dx*travel,y+dy*travel+age*age*.004);
    ctx.rotate(age*(i%2?-.019:.015)*(reduceEffects ? .28:1));
    const depth=1+age*((i%3)-1)*.004;
    ctx.scale(depth,depth);ctx.translate(-x,-y);
    // The molten centre vents through a widening, ragged opening.
    const vent=filmRamp(frame,82,16);
    ctx.beginPath();ctx.moveTo(300+dx*.31*vent,137+dy*.31*vent);
    for(let j=left.length-1;j>=0;j--)ctx.lineTo(...left[j]);
    // Outer arc encloses the chitin between neighbouring fractures.
    ctx.lineTo(300+dx*1.14,140+dy*1.14);
    for(const point of right)ctx.lineTo(...point);
    ctx.closePath();ctx.clip();
    ctx.drawImage(IMG.epilogue,0,0,1254,624,0,0,600,300);
    ctx.restore();
  }
  ctx.restore();
}
function heartCollapse(frame){
  if(IMG.touchdown)filmBackdrop(false,frame/160,IMG.touchdown);else filmStars(frame,0);
  if(IMG.epilogue){
    if(frame<82)filmBackdrop(false,frame/160);
    else splitHeart(frame);
  }else if(IMG.mothership_body&&frame<92){
    ctx.drawImage(IMG.mothership_body,0,0,1060,960,146,15,348,315);
  }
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
function homeboundShip(x,y,width,bank,thrust=1){
  ctx.save();ctx.translate(x,y);ctx.rotate(bank);
  if(IMG.homebound){
    ctx.drawImage(IMG.homebound,-width/2,-width/4,width,width/2);
    if(thrust<1){
      ctx.globalAlpha=1-thrust;
      for(const side of [-1,1]){
        const x=side*width*.14,y=width*.155,r=width*.09;
        const idle=ctx.createRadialGradient(x,y,0,x,y,r);
        idle.addColorStop(0,'#467798');idle.addColorStop(.68,'#071629ef');idle.addColorStop(1,'#0a122000');
        ctx.fillStyle=idle;ctx.fillRect(x-r,y-r,r*2,r*2);
      }
    }
    ctx.globalCompositeOperation='lighter';
    for(const side of [-1,1]){
      const size=width*.19;ctx.globalAlpha=thrust;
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
const DECK_CUT=550,CONTACT=DECK_CUT+102;
function landingPose(frame){
  const approach=filmRamp(frame,0,98),drop=filmRamp(frame,26,76);
  const settle=filmRamp(frame,102,6)*(1-filmRamp(frame,108,9));
  const width=340-104*approach;
  return {width,x:320-62*(1-approach),y:48+148*drop+4*settle,
    bank:reduceEffects?0:.12*(1-approach),gear:filmRamp(frame,24,46),
    thrust:1-filmRamp(frame,84,34)};
}
function landFighter(frame){
  if(IMG.touchdown)filmBackdrop(true,0,IMG.touchdown);
  else{
    if(IMG.epilogue)filmBackdrop(true,0);else filmStars(0,0);
    ctx.fillStyle='#293645';ctx.fillRect(0,222,LW,90);
    ctx.strokeStyle='#eab85c';ctx.lineWidth=3;ctx.beginPath();
    ctx.ellipse(320,266,245,30,0,0,Math.PI*2);ctx.stroke();
  }
  const {x,y,width,bank,gear,thrust}=landingPose(frame);
  const altitude=1-filmRamp(frame,26,76);
  ctx.save();ctx.translate(x-45*altitude,274);ctx.scale(1,.16);
  const shadow=ctx.createRadialGradient(0,0,0,0,0,width*.64);
  shadow.addColorStop(0,'#030615');shadow.addColorStop(.45,'#080b17d9');shadow.addColorStop(1,'#070b1500');
  ctx.globalAlpha=.96-.68*altitude;ctx.fillStyle=shadow;
  ctx.fillRect(-width,-width,width*2,width*2);ctx.restore();
  // Struts extend below the engine housings. The feet stay planted during compression.
  ctx.save();ctx.translate(x,y);ctx.rotate(bank);
  for(const side of [-1,1]){
    const leg=side*width*.155,foot=Math.min(76,width*(.12+.2*gear)) - Math.max(0,y-196);
    ctx.fillStyle='#101421';ctx.fillRect(leg-5,0,10,foot);
    ctx.fillStyle='#a6b4bb';ctx.fillRect(leg-2,0,3,foot);
    ctx.fillStyle='#10121b';ctx.fillRect(leg-11,foot-4,22,7);
    ctx.fillStyle='#d4a459';ctx.fillRect(leg-9,foot-4,18,1.5);
    ctx.globalAlpha=.6*thrust;
    ctx.drawImage(THRUST_LIGHT,leg-35,width*.15,70,72*thrust);
    ctx.globalAlpha=1;
  }
  ctx.restore();
  homeboundShip(x,y,width,bank,thrust);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.17;
  ctx.drawImage(FOUNDRY_HEAT,350,28,420,270);ctx.restore();
}
function finaleScreen(){
  const heart=t<200,orbit=t>=200&&t<440;
  const landing=t>=DECK_CUT;
  const age=heart?t:orbit?t-200:landing?t-DECK_CUT:t-440;
  const duration=heart?200:orbit?240:landing?FINALE_END-DECK_CUT:DECK_CUT-440;
  ctx.save();ctx.scale(K,K);ctx.imageSmoothingEnabled=true;
  if(heart)heartCollapse(t);else if(orbit)escapeFlight(age);else if(landing)landFighter(age);else colonyDawn(age*1.8);
  const fade=1-filmRamp(age,0,18)+filmRamp(age,duration-18,18);
  ctx.fillStyle='#030812';ctx.globalAlpha=fade;ctx.fillRect(0,0,LW,LH);
  ctx.globalAlpha=1;ctx.fillStyle='#030812';ctx.fillRect(0,0,LW,19);ctx.fillRect(0,304,LW,56);
  ctx.fillStyle='#5dcad7';ctx.fillRect(0,358,LW*t/FINALE_END,2);
  ctx.restore();
  const title=heart?'THE BROOD HEART':orbit?'ESCAPE VECTOR':'THE COLONY SURVIVES';
  const message=heart?'Core failure. The hive is breaking apart.':orbit?'Signal acquired. Heading home.':t>=CONTACT?'Touchdown confirmed. Welcome home.':'Landing clearance granted.';
  txt(title,19,313,heart?'#ffb479':'#f7d490',17);
  txt(message,19,335,'#c8dbea',12);
  txt(TOUCH?'TAP TO SKIP':'ENTER / SKIP',620,329,'#82cddd',10,'right');
}
