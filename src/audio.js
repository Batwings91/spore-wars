'use strict';
// SFX: synthesised 8-bit effects, OPL-style fallback music, streamed main track, mute, tab audio ownership.
// ---------- Sound Blaster-style audio: OPL2 FM music + one 8-bit digitised channel ----------
const SFX=(function(){
  let ac=null,master=null,musicBus=null,pcmBus=null,pcmLP=null,previewBus=null,muted=false,musicMuted=false,seq=null;
  let audioBlocked=false,externalMuted=false,previewUntil=0;
  const volume={sound:1,music:1};
  const PREFS='640k.sporewars.audio.v1';
  function saveAudio(){
    try{localStorage.setItem(PREFS,JSON.stringify({muted,musicMuted,...volume}));}catch(e){}
  }
  // All projects on the same Pages host share storage. Only import the
  // old studio-wide keys for pilots with evidence of a previous visit.
  try{
    const raw=localStorage.getItem(PREFS);
    let prefs=raw===null?{}:JSON.parse(raw);
    if(raw===null&&(localStorage.getItem('640k.sporewars.bootSeen')==='1'||localStorage.getItem('640k.sporewars.v3'))){
      const off=localStorage.getItem('640k.mute')==='1',music=localStorage.getItem('640k.musicMute');
      prefs={muted:off,musicMuted:music===null?off:music==='1'};
      for(const k of ['sound','music']){
        const v=localStorage.getItem('640k.volume.'+k);
        if(v?.trim())prefs[k]=Number(v);
      }
    }
    muted=prefs?.muted===true;
    musicMuted=prefs?.musicMuted===true;
    for(const k of ['sound','music']){
      const v=prefs?.[k];
      if(Number.isFinite(v)&&v>=0&&v<=1)volume[k]=v;
    }
    if(raw===null)saveAudio();
  }catch(e){} // Unavailable or malformed storage leaves both channels on.
  const samples={impact:null,burst:null};let sampleLoading=false,lastImpact=-1,lastBurst=-1;
  function loadSamples(a){if(sampleLoading||!a)return;sampleLoading=true;for(const [k,file] of [['impact','impact.wav'],['burst','enemy-burst.wav'],['contact','contact.wav']])fetch('assets/'+file).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();}).then(b=>a.decodeAudioData(b)).then(b=>samples[k]=b).catch(()=>{});}
  // contact.wav: five 1.6 s names in campaign order, then five 1.1 s calls.
  const calls={chirp:0,gulp:1,hiss:2,servo:3,ratchet:4};
  // Keep the announcer outside the combat low-pass and duck both music paths.
  let background=null,voiceBus=null,gunBus=null;
  const contacts=new Set();
  let nextCall=0,lastCall='',repeatAt=0;
  function stopContacts(){
    for(const source of contacts)source.stop();
    contacts.clear();nextCall=repeatAt=0;
    if(background&&ac){
      background.gain.cancelScheduledValues(ac.currentTime);
      background.gain.setTargetAtTime(1,ac.currentTime,.025);
    }
  }
  function contact(offset,length,level,rate,bus=pcmBus){
    const s=ac.createBufferSource(),gain=ac.createGain();
    s.buffer=samples.contact;s.playbackRate.value=rate;
    gain.gain.value=level;s.connect(gain);gain.connect(bus);
    contacts.add(s);s.onended=()=>{contacts.delete(s);gain.disconnect();};
    s.start(ac.currentTime,offset,length);
  }
  function creature(call,rate=1){
    if(!samples.contact||muted||!volume.sound||!ctx())return;
    const now=ac.currentTime;
    if(now<nextCall||(call===lastCall&&now<repeatAt))return;
    nextCall=now+.52;repeatAt=now+1.35;lastCall=call;
    contact(8+calls[call]*1.1,1.1,call==='ratchet'?.17:.25,rate);
  }
  function announce(kind){
    if(!samples.contact||muted||!volume.sound||!ctx())return;
    stopContacts();nextCall=ac.currentTime+1.85;
    const now=ac.currentTime,duck=background.gain;
    duck.setTargetAtTime(.36,now,.018);
    duck.setTargetAtTime(1,now+[.76,1.31,1.48,1.46,1.23][kind],.085);
    contact(kind*1.6,1.6,1.12,1,voiceBus);
  }
  function sample(k,rate=1){const a=ctx();if(!a||!samples[k])return false;if(k==='impact'&&a.currentTime-lastImpact<0.045)return true;if(k==='impact')lastImpact=a.currentTime;if(k==='burst'&&a.currentTime-lastBurst<0.06)return true;if(k==='burst')lastBurst=a.currentTime;
    const src=a.createBufferSource();src.buffer=samples[k];src.playbackRate.value=rate;src.connect(pcmBus);src.start();return true;}
  function setVolume(k,v){if(!(k in volume))return;volume[k]=Math.max(0,Math.min(1,Math.round(v*10)/10));saveAudio();
    if(titleBus)titleBus.gain.setTargetAtTime(volume.music,ac.currentTime,.025);
    if(voiceBus)voiceBus.gain.value=muted?0:volume.sound;
    if(pcmBus)pcmBus.gain.value=muted?0:0.8*volume.sound;if(previewBus)previewBus.gain.value=0.8*volume.sound;
    if(musicBus)musicBus.gain.value=mainOn?0.5*volume.music:0;
    const tr=TR.main;if(tr.g&&ac){tr.g.gain.cancelScheduledValues(ac.currentTime);tr.g.gain.setTargetAtTime(mainOn?Math.max(0.0001,tr.gain*volume.music):0.0001,ac.currentTime,0.06);}}
  // The title TEST buttons must be audible even when that channel is switched off, or they read as broken: the
  // sound preview plays through its own bus at the row's volume, bypassing the mute but not the lowpass.
  function preview(k){if(k==='music'){previewUntil=performance.now()+5000;return;}const a=ctx();if(!a)return;
    if(!previewBus){previewBus=a.createGain();previewBus.connect(pcmLP);}previewBus.gain.value=0.8*volume.sound;pcm('previewBoom',0.55,explosion(0.55,0),11025,127,previewBus);}
  function stopPreview(){previewUntil=0;}

  function ctx(){if(document.hidden||audioBlocked||externalMuted)return null;if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();master=ac.createGain();master.gain.value=0.6;master.connect(ac.destination);
      background=ac.createGain();background.connect(master);
      voiceBus=ac.createGain();voiceBus.gain.value=muted?0:volume.sound;voiceBus.connect(master);
      musicBus=ac.createGain();musicBus.gain.value=0.5*volume.music;musicBus.connect(background);
      pcmBus=ac.createGain();pcmBus.gain.value=muted?0:0.8*volume.sound;pcmLP=ac.createBiquadFilter();pcmLP.type='lowpass';pcmLP.frequency.value=5200;pcmBus.connect(pcmLP);pcmLP.connect(background);
      gunBus=ac.createGain();gunBus.connect(pcmBus);loadSamples(ac);}
    if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});return ac;}

  // --- OPL2-style 2-op FM voice with ADSR, sine operators, optional vibrato ---
  function opl(f,t0,dur,p){const a=ac;if(!a)return;p=Object.assign({mod:1,idx:120,idxDecay:0.3,a:0.01,d:0.15,s:0.6,r:0.12,vol:0.3,vib:0,car:'sine',bus:musicBus,fb:0},p);
    const car=a.createOscillator(),md=a.createOscillator(),mg=a.createGain(),g=a.createGain();car.type=p.car;md.type='sine';
    car.frequency.setValueAtTime(f,t0);md.frequency.setValueAtTime(f*p.mod,t0);
    mg.gain.setValueAtTime(p.idx,t0);mg.gain.exponentialRampToValueAtTime(Math.max(1,p.idx*p.idxDecay),t0+dur);
    md.connect(mg);mg.connect(car.frequency);
    if(p.vib){const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=5.5;lg.gain.value=f*0.012;lfo.connect(lg);lg.connect(car.frequency);lfo.start(t0+0.15);lfo.stop(t0+dur+p.r);}
    const e=g.gain;e.setValueAtTime(0.0001,t0);e.linearRampToValueAtTime(p.vol,t0+p.a);e.exponentialRampToValueAtTime(Math.max(0.0001,p.vol*p.s),t0+p.a+p.d);
    e.setValueAtTime(Math.max(0.0001,p.vol*p.s),t0+dur);e.exponentialRampToValueAtTime(0.0001,t0+dur+p.r);
    car.connect(g);g.connect(p.bus);car.start(t0);md.start(t0);car.stop(t0+dur+p.r+0.02);md.stop(t0+dur+p.r+0.02);}

  // --- one channel of "digitised" audio: render to 8-bit @ 11025 Hz, play through a lowpass ---
  const cache={};
  function pcm(name,dur,gen,rate=11025,depth=127,bus=null){const a=ctx();if(!a)return;let b=cache[name];
    if(!b){const n=Math.floor(rate*dur);b=a.createBuffer(1,n,rate);const d=b.getChannelData(0);let st={};for(let i=0;i<n;i++){let v=gen(i/rate,i,st);v=Math.max(-1,Math.min(1,v));d[i]=Math.round(v*depth)/depth;}cache[name]=b;}
    const src=a.createBufferSource();src.buffer=b;src.connect(bus||pcmBus);src.start(a.currentTime);return src;}
  const rnd=()=>Math.random()*2-1;
  const env=(t,att,dec)=>t<att?t/att:Math.exp(-(t-att)/dec);
  // Realistic explosion: transient crack + low rumble + mid crackle + hiss + random debris pops. Layers are one-pole filtered noise.
  function explosion(size,seed){let rs=seed*9301+49297;const r=()=>{rs=(rs*9301+49297)%233280;return rs/233280*2-1;};
    const pops=[];for(let i=0;i<8;i++)pops.push({t:0.08+Math.abs(r())*0.5*size,l:0.01+Math.abs(r())*0.02,g:0.4+Math.abs(r())*0.5});
    return (t,i,st)=>{if(!st.init){st.init=1;st.lo=0;st.lo2=0;st.mid=0;st.hi=0;}
      const w=rnd();
      st.lo+=(w-st.lo)*0.035;st.lo2+=(st.lo-st.lo2)*0.035;          // rumble ~60-120Hz
      st.mid+=(w-st.mid)*0.25;                                        // crackle band
      st.hi=w-st.hi*0.3;                                              // hiss
      const crack=t<0.012?w*(1-t/0.012):0;                            // initial transient
      const rumble=st.lo2*9*env(t,0.006,0.28*size);
      const body=st.mid*1.6*env(t,0.004,0.11*size);
      const hiss=st.hi*0.25*env(t,0.002,0.05*size);
      let debris=0;for(const p of pops){if(t>p.t&&t<p.t+p.l)debris+=w*p.g*(1-(t-p.t)/p.l);}
      const tail=st.lo*2.5*env(t,0.05,0.5*size)*(t>0.15?1:0);         // slow low decay
      return (crack*0.9+rumble+body+hiss+debris*0.6+tail)*0.55;};}
  // Cached arrival textures: filtered noise, no pitched FM melody. A local seed avoids gameplay RNG.
  function arrival(bio,dur){let seed=117;
    return (t,i,st)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;const w=seed/2147483648-1;
      st.lo=(st.lo||0)+(w-(st.lo||0))*0.025;st.deep=(st.deep||0)+(st.lo-(st.deep||0))*0.035;
      st.mid=(st.mid||0)+(w-(st.mid||0))*(bio?0.10:0.22);
      const swell=Math.min(1,t/0.12)*Math.min(1,(dur-t)/0.3);
      const breath=bio?0.65+0.35*Math.sin(t*17+t*t*8):0.8;
      return (st.deep*5+st.mid*(bio?0.7:0.4)+(w-st.mid)*0.035)*swell*breath*0.65;};
  }
  // Stereo ion discharge and capacitor sweep. Local noise keeps first playback
  // from consuming the simulation's random sequence. Durations follow pulse count.
  let lanceSource=null;
  function stopLance(){
    if(lanceSource){lanceSource.stop();lanceSource=null;}
    if(ac&&gunBus){
      gunBus.gain.cancelScheduledValues(ac.currentTime);
      gunBus.gain.setTargetAtTime(1,ac.currentTime,.02);
    }
  }
  function lanceSound(firing,ticks,remaining=ticks){
    stopLance();
    const a=ctx();if(!a||muted||!volume.sound)return;
    const key=(firing?'ionBurst':'ionRise')+ticks,rate=24000;
    const hold=ticks/60,dur=hold+(firing ? .18 : 0);
    if(!cache[key]){
      const buffer=a.createBuffer(2,Math.ceil(rate*dur),rate);
      for(let channel=0;channel<2;channel++){
        const d=buffer.getChannelData(channel);
        let seed=410+channel,low=0,mid=0,phase=0;
        for(let i=0;i<d.length;i++){
          const t=i/rate,u=Math.min(t/hold,1);
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          const noise=seed/2147483648-1;
          low+=(noise-low)*.038;mid+=(noise-mid)*.41;
          const hz=firing?105+680*Math.exp(-t*32)+45*(1-u):155+820*u*u;
          phase+=2*Math.PI*(hz+channel*4)/rate;
          const edge=Math.min(1,t/.004,(dur-t)/.025);
          if(firing){
            const arc=Math.sin(phase+1.7*Math.sin(phase*3.04)+low*2);
            const snap=Math.exp(-t*33)*(.4*noise+.17*Math.sin(phase*.5));
            // Keep a distinct upper harmonic on phone speakers.
            const edgeTone=Math.sin(phase*5+.8*Math.sin(phase*2));
            const sustain=(.32*arc+.17*edgeTone+.48*low+.28*(mid-low))*(.8+.2*Math.cos(20*Math.PI*t));
            d[i]=edge*(1.35*snap+sustain*Math.exp(-Math.max(0,t-hold)*19));
          }else{
            const sweep=Math.sin(phase+.7*Math.sin(phase*2.01));
            d[i]=edge*u*(.16*sweep+.16*(mid-low))*(.8+.2*Math.sin(35*t+80*t*t));
          }
        }
      }
      cache[key]=buffer;
    }
    // Leave hostile tells alone while making space for a short or full discharge.
    if(firing){
      gunBus.gain.setTargetAtTime(.5,a.currentTime,.012);
      gunBus.gain.setTargetAtTime(1,a.currentTime+remaining/60,.05);
    }
    lanceSource=a.createBufferSource();lanceSource.buffer=cache[key];
    lanceSource.connect(pcmBus);lanceSource.start(0,Math.max(0,ticks-remaining)/60);
  }
  // Short, locally seeded effects. The same stop path as the announcer
  // cuts tails on pause, exit, focus loss and portal mute.
  const entranceLength={doors:1.45,rumble:1.3,hydraulics:.96,lock:.48,drop:1.62,land:1.14,
    bloom:1.7,tendrils:1.45,brood:2.05};
  function entrance(cue){
    if(muted||!volume.sound||!ctx()||ac.state!=='running')return;
    const duration=entranceLength[cue],bio=['bloom','tendrils','brood'].includes(cue);
    const noise=arrival(bio,duration),tau=2*Math.PI;
    const source=pcm('entry-'+cue,duration,(t,i,state)=>{
      const u=t/duration,n=noise(t,i,state);
      const wave=f=>Math.sin(tau*t*f);
      const fade=Math.min(1,t*80,(duration-t)*14);
      if(cue==='lock'||cue==='land'){
        const heavy=cue==='land';
        let v=0;
        for(const delay of [0,.085,.19]){
          const x=t-delay;if(x<0)continue;
          const ring=f=>Math.sin(tau*x*f);
          const metal=(ring(263)+.58*ring(417)+.38*ring(797))*Math.exp(-x*11);
          const thump=ring((heavy?49:92)+55*Math.exp(-x*13))*Math.exp(-x*(heavy?4:12));
          v+=(delay===0?1:delay<.1?.38:.17)*(metal*(heavy?.11:.27)+thump*(heavy?.59:.32));
        }
        return fade*(v+n*(heavy?.87:.38));
      }
      if(cue==='hydraulics'||cue==='doors'){
        const drive=wave(104+42*u)+.45*wave(207+84*u);
        return fade*(n*.82+.12*drive*(.75+.25*wave(13))+.038*wave(770-136*u));
      }
      if(cue==='drop')return fade*(.19*wave(230-76*u)+n*(.18+.82*u*u))*u;
      if(cue==='rumble')return fade*(.15*wave(54)+.11*wave(59)+n*.57);
      const pitch=cue==='bloom'?144:cue==='tendrils'?94:54;
      return fade*(n*.94+.22*wave(pitch*(1.2-.26*u))*(.65+.35*wave(cue==='brood'?3:7)));
    },22050,32767);
    contacts.add(source);source.onended=()=>contacts.delete(source);
  }
  // One short charging whine per lock. Stop with the other tracked combat cues.
  function turretCharge(){
    if(muted||!volume.sound||!ctx()||ac.state!=='running')return;
    const source=pcm('sentry-charge',.68,t=>{
      const u=t/.68,phase=2*Math.PI*t*(188+206*u);
      const winding=.095*Math.sin(phase)+.035*Math.sin(phase*2.04);
      const snap=.09*Math.sin(phase*3.3)*env(Math.max(0,t-.57),.004,.029);
      return (winding*u+snap)*Math.min(1,(.68-t)*25);
    },22050,32767);
    contacts.add(source);source.onended=()=>contacts.delete(source);
  }
  const S={
    turretCharge,entrance,lanceSound,stopLance,creature,announce,stopContacts,
    shot:(w)=>{const f=[900,1250,700][w];pcm('shot'+w,0.12,(t)=>Math.sign(Math.sin(2*Math.PI*f*Math.pow(0.35,t/0.12)*t))*0.5*env(t,0.002,0.03)+rnd()*0.15*env(t,0.001,0.015),11025,127,gunBus);},
    hit:()=>{if(!sample('impact'))pcm('hit',0.1,(t)=>rnd()*0.7*env(t,0.002,0.03));},
    boom:(big)=>{if(sample('burst',big?0.9:1.15))return;const v=Math.floor(Math.random()*3);pcm('boom'+(big?'B':'S')+v,big?1.1:0.55,explosion(big?1:0.55,v));},
    core:()=>pcm('core',.19,t=>{
      const a=2*Math.PI*t;
      return (.31*Math.sin(1560*a)+.16*Math.sin(2497*a))*env(t,.001,.042)
        +.19*Math.sin(3991*a)*env(t,.001,.011);
    }),
    power:()=>pcm('power',0.5,(t)=>{const k=Math.min(3,Math.floor(t/0.12)),f=[660,880,1100,1320][k];return (Math.sin(2*Math.PI*f*t)+0.4*Math.sin(2*Math.PI*f*2*t))*0.45*env(t-k*0.12,0.005,0.08);}),
    shield:()=>pcm('shield',0.5,(t)=>Math.sin(2*Math.PI*(300+t*1800)*t)*0.5*env(t,0.02,0.25)),
    shieldHit:()=>pcm('shieldHit',0.3,(t,i,st)=>{st.l=(st.l||0)*0.6+rnd()*0.4;return (st.l*2+Math.sin(2*Math.PI*1800*Math.exp(-t*4)*t))*0.5*env(t,0.002,0.09);}),
    die:()=>pcm('die',1.8,explosion(1.6,7)),
    siren:(bio)=>{
      const gen=arrival(bio,2.2),voice=!!samples.contact;
      pcm((bio?'broodArrival':'bossArrival')+voice,2.2,
        (t,i,st)=>gen(t,i,st)*(voice?1-.72*Math.min(1,Math.max(0,(t-.28)*5)):1),22050,32767);
    },
    bomb:()=>{pcm('bomb',2.2,explosion(2.4,11));const a=ctx();if(a){const t0=a.currentTime;[220,330,440,660,880].forEach((f,i)=>opl(f,t0+i*0.04,0.5,{mod:2,idx:400,idxDecay:0.1,vol:0.2,a:0.005,d:0.2,s:0.4,r:0.4,bus:pcmBus}));}},
    wave:()=>pcm('waveArrival',0.45,arrival(false,0.45),22050,32767),
    plasma:()=>pcm('plasma',0.2,(t)=>Math.sin(2*Math.PI*(700-t*2500)*t)*0.4*env(t,0.005,0.08)),
    ui:()=>pcm('ui',0.06,(t)=>Math.sin(2*Math.PI*990*t)*0.4*env(t,0.002,0.02)),
    boot:()=>pcm('boot',0.03,(t)=>Math.sign(Math.sin(2*Math.PI*1000*t))*0.2*env(t,0.001,0.01)),
  };

  // --- music: OPL-style arrangement. 125 bpm, 16th-note grid. A minor. ---
  const N=n=>440*Math.pow(2,(n-69)/12);
  const STEP=60/125/4; // seconds per 16th
  // chords per bar (8 bars): Am F C G | Am F E Am
  const chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62],[57,60,64],[53,57,60],[52,56,59],[57,60,64]];
  const roots=[45,41,36,43,45,41,40,45];
  // lead melody: [midi, length in 16ths]; 0 = rest. 8 bars = 128 16ths.
  const melody=[
    [69,2],[72,2],[76,4],[74,2],[72,2],[71,4],   [69,2],[71,2],[72,4],[76,2],[74,2],[72,4],
    [72,2],[74,2],[76,4],[79,2],[76,2],[74,4],   [71,2],[72,2],[74,6],[0,2],[71,2],[69,2],[67,2],[0,2],
    [69,2],[72,2],[76,4],[81,2],[79,2],[76,4],   [77,2],[76,2],[74,4],[72,2],[74,2],[76,4],
    [76,2],[74,2],[72,4],[71,2],[68,2],[71,4],   [69,8],[0,4],[64,2],[67,2]];
  let melPos=0,melWait=0,step=0;
  function tick(){if(musicMuted||!mainOn)return;const a=ctx();if(!a)return;const t0=a.currentTime+0.02;const bar=Math.floor(step/16)%8,inBar=step%16;
    // drums (OPL-style): kick on 1 & 3, snare on 2 & 4, hats every 8th
    if(inBar%8===0)pcm('kick',0.25,(t)=>Math.sin(2*Math.PI*140*Math.exp(-t*12)*t)*env(t,0.002,0.12),11025,127,musicBus);
    if(inBar%8===4)pcm('snare',0.2,(t,i,st)=>(rnd()*0.7+Math.sin(2*Math.PI*190*t)*0.4)*env(t,0.002,0.07),11025,127,musicBus);
    if(inBar%2===0)pcm('hat',0.05,(t)=>rnd()*0.35*env(t,0.001,0.02),11025,127,musicBus);
    // bass: root on 1, octave/fifth pattern
    const r=roots[bar];const bpat=[0,null,0,null,7,null,0,null,0,null,12,null,7,null,0,null][inBar];
    if(bpat!==null)opl(N(r+bpat),t0,STEP*0.9,{mod:1,idx:250,idxDecay:0.15,a:0.005,d:0.08,s:0.5,r:0.05,vol:0.34});
    // pad chord: sustained, soft, played once per bar
    if(inBar===0)chords[bar].forEach((n,i)=>opl(N(n),t0+i*0.01,STEP*15.5,{mod:2,idx:40,idxDecay:0.5,a:0.15,d:0.3,s:0.7,r:0.3,vol:0.09,vib:1}));
    // lead
    if(melWait<=0){const [n,len]=melody[melPos];if(n)opl(N(n),t0,STEP*len*0.9,{mod:3,idx:200,idxDecay:0.25,a:0.01,d:0.12,s:0.55,r:0.15,vol:0.26,vib:len>=4});
      melWait=len;melPos=(melPos+1)%melody.length;}
    melWait--;step++;}
  // Hangar mix of the existing eight-bar FM score. Use the audio clock so
  // the phrase stays in time when a frame is late. No network or drum samples.
  const titleBeat=60/96/4;
  let titleBus=null,titleNext=0,titleStep=0,titleNote=0,titleWait=0;
  function titleMusic(on){
    if(!on||!ac||ac.state!=='running'){
      if(titleBus){
        const tail=titleBus;
        tail.gain.setTargetAtTime(0,ac.currentTime,.035);
        setTimeout(()=>tail.disconnect(),220);
        titleBus=null;
      }
      return;
    }
    if(!titleBus){
      titleBus=ac.createGain();titleBus.connect(background);
      titleBus.gain.value=volume.music;
      titleStep=titleNote=titleWait=0;titleNext=ac.currentTime+.015;
    }
    titleNext=Math.max(titleNext,ac.currentTime);
    while(titleNext<ac.currentTime+.09){
      const bar=(titleStep>>4)%8,beat=titleStep%16,full=(titleStep&128)!==0;
      if(!beat)chords[bar].forEach((note,i)=>opl(N(note),titleNext+i*.035,titleBeat*15,
        {bus:titleBus,mod:2,idx:26,a:.24,d:.3,s:.72,r:.48,vol:.062}));
      if(beat%8===0)opl(N(roots[bar]),titleNext,titleBeat*6,
        {bus:titleBus,mod:1,idx:54,a:.025,d:.31,s:.45,r:.22,vol:.115});
      if(full&&beat%4===2)opl(N(chords[bar][(beat>>2)%3]+12),titleNext,.24,
        {bus:titleBus,mod:3,idx:145,a:.01,d:.14,s:.12,r:.34,vol:.045});
      if(!titleWait){
        const [note,length]=melody[titleNote];
        if(note)opl(N(note),titleNext,titleBeat*length*.84,
          {bus:titleBus,mod:2,idx:100,a:.018,d:.09,s:.55,r:.28,vol:.12});
        titleNote=(titleNote+1)%melody.length;titleWait=length;
      }
      titleWait--;titleStep++;titleNext+=titleBeat;
    }
  }
  const TR={main:{uri:MAIN_TRACK,gain:0.7}};let cur=null,mainOn=false,musicStage=0;
  function loadTrack(k){const a=ctx();const t=TR[k];if(!a||t.buf||t.busy)return;t.busy=true;fetch(t.uri).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).then(buf=>{
      // Author's 140-BPM loop: 76 bars. Preserve its musical tail instead of silence-trimming it.
      t.buf=buf;t.loopEnd=Math.min(buf.duration,76*4*60/140);
      if(cur===k&&!t.src)play(k);}).catch(()=>{t.busy=false;});}
  function setMusicStage(stage){musicStage=Math.max(0,Math.min(4,stage|0));const t=TR.main;if(!t.filter||t.stage===musicStage||!ac)return;
    const mixes=[[14000,0,0],[9500,1.5,0.10],[8500,2,0.12],[7200,2.5,0.15],[6500,3,0.18]],m=mixes[musicStage];t.stage=musicStage;
    t.filter.frequency.setTargetAtTime(m[0],ac.currentTime,0.5);t.bass.gain.setTargetAtTime(m[1],ac.currentTime,0.5);t.echo.gain.setTargetAtTime(m[2],ac.currentTime,0.5);
  }
  function play(k){const a=ctx();const t=TR[k];if(!a||!t.buf||t.src)return;if(seq){clearInterval(seq);seq=null;}
    t.src=a.createBufferSource();t.src.buffer=t.buf;t.src.loop=true;t.src.loopEnd=t.loopEnd;
    t.filter=a.createBiquadFilter();t.filter.type='lowpass';t.filter.Q.value=0.707;t.filter.frequency.value=14000;
    t.bass=a.createBiquadFilter();t.bass.type='lowshelf';t.bass.frequency.value=180;
    t.delay=a.createDelay(1);t.delay.delayTime.value=60/140*0.75;
    t.echo=a.createGain();t.echo.gain.value=0;t.feedback=a.createGain();t.feedback.gain.value=0.22;
    t.g=a.createGain();t.g.gain.setValueAtTime(0.0001,a.currentTime);t.g.gain.exponentialRampToValueAtTime(mainOn?Math.max(0.0001,t.gain*volume.music):0.0001,a.currentTime+1.0);
    t.src.connect(t.filter);t.filter.connect(t.bass);t.bass.connect(t.g);t.bass.connect(t.delay);t.delay.connect(t.echo);t.echo.connect(t.g);t.delay.connect(t.feedback);t.feedback.connect(t.delay);t.g.connect(background);
    setMusicStage(musicStage);t.src.start();}
  function stop(k){const t=TR[k];if(!t.src)return;t.src.stop();for(const n of ['src','filter','bass','delay','echo','feedback','g']){t[n].disconnect();t[n]=null;}delete t.stage;}
  function select(k){if(cur===k)return;if(cur)stop(cur);cur=k;if(!k)return;loadTrack(k);if(TR[k].buf)play(k);else if(k==='main'){step=0;melPos=0;melWait=0;if(!seq)seq=setInterval(tick,STEP*1000);}}
  // Duck the recorded loop rather than stopping it, so it keeps its position across pause, menus and focus changes.
  function music(on,stage=0,title=false){
    const audible=!document.hidden&&!audioBlocked&&!externalMuted;
    titleMusic(title&&audible&&(!musicMuted||performance.now()<previewUntil));
    on=on&&!title&&!musicMuted&&audible;if(on)setMusicStage(stage);if(mainOn===on)return;mainOn=on;const t=TR.main;
    const ramp=(to,secs)=>{if(!t.src||!t.g||!ac)return;const g=t.g.gain;g.cancelScheduledValues(ac.currentTime);g.setValueAtTime(Math.max(0.0001,g.value),ac.currentTime);g.exponentialRampToValueAtTime(to,ac.currentTime+secs);};
    if(on){const a=ctx();if(a)musicBus.gain.value=0.5*volume.music;if(cur!=='main')select('main');else if(t.src)ramp(Math.max(0.0001,t.gain*volume.music),0.6);else if(!t.buf&&!seq){step=0;melPos=0;melWait=0;seq=setInterval(tick,STEP*1000);}}
    else{ramp(0.0001,0.25);if(seq){clearInterval(seq);seq=null;}if(musicBus)musicBus.gain.value=0;}}
  // Only the most recently opened/focused game copy may produce audio.
  const AUDIO_KEY='640k.sporewars.audio-owner',audioId=Date.now()+'-'+Math.random();
  let audioChannel=null;
  function silenceAudio(){stopLance();stopContacts();stopPreview();music(false);if(master)master.gain.value=0;if(ac&&ac.state==='running')ac.suspend().catch(()=>{});}
  function takeAudio(){if(document.hidden)return;audioBlocked=false;if(master)master.gain.value=externalMuted?0:0.6;
    if(audioChannel)audioChannel.postMessage(audioId);
    try{localStorage.setItem(AUDIO_KEY,audioId);}catch(e){}
  }
  function otherAudio(id){if(typeof id!=='string'||id===audioId)return;audioBlocked=true;silenceAudio();}
  try{audioChannel=new BroadcastChannel(AUDIO_KEY);audioChannel.onmessage=e=>otherAudio(e.data);}catch(e){}
  addEventListener('storage',e=>{if(e.key===AUDIO_KEY&&e.newValue)otherAudio(e.newValue);});
  addEventListener('focus',takeAudio);
  addEventListener('blur',()=>{audioBlocked=true;silenceAudio();});
  // A click/key also reacquires audio when another visible window took ownership.
  for(const event of ['pointerdown','keydown'])addEventListener(event,()=>{if(audioBlocked)takeAudio();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){audioBlocked=true;silenceAudio();}else takeAudio();});
  addEventListener('pagehide',()=>{audioBlocked=true;silenceAudio();if(ac){ac.close().catch(()=>{});ac=null;}});
  // Some touch browsers grant activation on release, after touchstart.
  addEventListener('touchend',()=>{if(ac&&ac.state!=='running')ctx();},{passive:true});
  addEventListener('pageshow',takeAudio);
  takeAudio();
  function bossTheme(on){/* boss track removed: main theme plays throughout */}
  function loadBoss(){loadTrack('main');}
  function setExternalMute(on){externalMuted=!!on;if(externalMuted)silenceAudio();else if(!document.hidden&&!audioBlocked){if(master)master.gain.value=0.6;if(ac&&ac.state==='suspended')ac.resume().catch(()=>{});}}
  function toggleMute(){muted=!muted;if(muted){stopLance();stopContacts();}if(voiceBus)voiceBus.gain.value=muted?0:volume.sound;if(pcmBus)pcmBus.gain.value=muted?0:0.8*volume.sound;saveAudio();return muted;}
  // Only the off side is handled here: stepLogic() calls music() every step, so switching back on takes effect
  // on the next step for whichever mode is current.
  function toggleMusic(){stopPreview();musicMuted=!musicMuted;if(musicMuted)music(false);saveAudio();return musicMuted;}
  return Object.assign(S,{music,bossTheme,toggleMute,toggleMusic,setExternalMute,setVolume,getVolume:k=>volume[k],preview,stopPreview,needsGesture:()=>!musicMuted&&volume.music>0&&(!ac||ac.state!=='running'),isMuted:()=>muted,isMusicMuted:()=>musicMuted,unlock:ctx,preload:loadBoss});
})();
