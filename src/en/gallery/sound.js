/* The audio device is the transport for projection. Effects and the visitor's bronze
   plate have a separate bus so a tap never changes the film mix. */
'use strict';
async function packedAudio(id){
 if(!offlineEdition){
   const path=id==='track'?'media/exhibition.m4a':'media/visit.ogg';
   const response=await fetch(path);
   if(!response.ok)throw Error('Audio '+response.status);
   return response.arrayBuffer()
 }
 const el=document.getElementById(id);
 const chunk=el.textContent.trim(),count=chunk.length;
 const bytes=new Uint8Array((count/4|0)*3-(chunk.endsWith('==')?2:chunk.endsWith('=')?1:0));
 const stride=4*1024*22;
 let j=0;
 for(let i=0;i<count;i+=stride){
   const text=atob(chunk.slice(i,i+stride));
   for(let k=0;k<text.length;k++)bytes[j++]=text.charCodeAt(k);
 }
 return bytes.buffer
}
function sourceGain(ctx,target,level,pan=0){
 const g=ctx.createGain();g.gain.value=level;
 if(pan&&ctx.createStereoPanner){
   const l=ctx.createStereoPanner();l.pan.value=BOUNDS(pan,-1,1);g.connect(l);l.connect(target)
 }else g.connect(target);
 return g
}
function stopCue(track,d=.081){
 if(!track||track.dead)return;
 const now=track.g.context.currentTime;track.dead=true;
 const gain=track.g.gain;
 try{
   if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(now);
   else{const v=gain.value;gain.cancelScheduledValues(now);gain.setValueAtTime(v,now)}
   gain.linearRampToValueAtTime(0,now+d);track.s.stop(now+d+.01)
 }catch{}
}
function fxBus(ctx,parent){
 const limiter=ctx.createDynamicsCompressor();
 limiter.threshold.value=-10;limiter.knee.value=8;limiter.ratio.value=8;
 limiter.attack.value=.002;limiter.release.value=.153;
 limiter.connect(parent);return limiter
}
function excerpt(ctx,out,buf,start,offset,duration,level=1,fadeIn=.004,fadeOut=.033,pan=0,rate=1,loop=0){
 if(!buf||duration<=0||!rate)return;
 const s=ctx.createBufferSource(),g=sourceGain(ctx,out,0,pan);
 s.buffer=buf;s.playbackRate.value=rate;s.connect(g);
 const a=g.gain,lo=BOUNDS(offset,0,buf.duration-.001);
 a.setValueAtTime(0,start);a.linearRampToValueAtTime(level,start+Math.min(fadeIn,duration*.39));
 if(loop){s.loop=true;s.loopStart=Array.isArray(loop)?loop[0]:0;s.loopEnd=Array.isArray(loop)?loop[1]:loop}
 if(Number.isFinite(duration)){
   const stop=start+duration;
   a.setValueAtTime(level,stop-Math.min(duration*.42,fadeOut));a.linearRampToValueAtTime(0,stop);
   s.stopAfter=stop+.01
 }
 s.start(start,lo);if(s.stopAfter)s.stop(s.stopAfter);
 s.onended=()=>{s.disconnect();g.disconnect()};
 return {s,g,start,lo,rate}
}
function bronzePlate(ctx,out,when,f,energy=1,pan=0){
 // Striking the membrane excites detuned, inharmonic modes with independent decay times.
 const g=sourceGain(ctx,out,.4*Math.min(1.15,energy)*Math.min(1.12,(154/f)**.27),pan);
 const values=[[1,.59,2.56],[1.009,.225,2.13],[1.978,.28,2.04],[2.713,.156,1.378],[3.917,.106,.938],[5.417,.089,.613],[7.218,.064,.57],[9.63,.051,.28],[11.417,.036,.181],[13.125,.017,.097]];
 let active=values.length;
 for(const [ratio,amount,length] of values){
   const s=ctx.createOscillator(),g1=ctx.createGain();
   s.type='sine';
   const d=length*(.87+.19*Math.min(1.88,156/f));
   s.frequency.setValueAtTime(ratio*f*1.006,when);
   s.frequency.exponentialRampToValueAtTime(ratio*f,when+.054);
   g1.gain.setValueAtTime(.00001,when);g1.gain.exponentialRampToValueAtTime(amount,when+.0041);
   g1.gain.exponentialRampToValueAtTime(.000037,when+d);
   s.connect(g1);g1.connect(g);s.start(when);s.stop(when+d+.012);
   s.onended=()=>{s.disconnect();g1.disconnect();if(!--active)g.disconnect()}
 }
 return g
}
function hitSpot(ctx,out,buf,when,id,value,amount=1,pan=0){
 const [offset,length]=SPOTS[id+6],v=BOUNDS(value||1,.7,1.59);
 let rate=id===1?.74+Math.log2(value/55)*.18:v;
 if(id===1)bronzePlate(ctx,out,when,BOUNDS(value,50,440),amount,pan);
 return excerpt(ctx,out,buf,when,offset,length/rate,[.71,.49,.948,1.,.832,.731][id]*amount,.003,.17,pan,rate)
}
// The route has its own location sound. Crossfade the six seamless stereo
// field beds in real time. Nothing pitch-shifts the score in the film.
const SHORES=[
 // seconds, sea, sand, reef, rail, turbines, upper atmosphere
 [  0, .00,0,0,0,.96,.27],[ 3.4,.15,0,0,0,.67,.69],[6.21,1.,0,0,0,0,.41],
 [ 12,1.12,0,0,0,0,.27],[19.22,.44,0,0,0,0,.89],[24.37,.03,.48,0,0,0,1.19],
 [32.46,.07,.12,.23,0,0,1.13],[37.7,.22,.47,0,0,0,1.17],[41.3,.91,.53,0,.26,0,.62],
 [45.91,.93,.23,.42,0,0,.58],[50.12,.58,0,1.08,0,0,.42],[54.86,.77,0,.57,0,.27,.48],
 [60.17,.25,.54,0,0,.49,1.02],[63.06,.02,.27,.26,0,.52,.81],[66.71,0,0,.54,0,.64,.41],
 [70.47,.08,.31,.18,0,.33,.85],[75.87,.38,.42,0,.16,.39,.87],[79.6,.65,.03,.07,0,0,.87],
 [83.1,.71,.93,0,0,0,.53],[86.2,.48,1.42,0,0,0,.39],[88.29,.63,.79,.52,0,0,.44],
 [91.99,.53,.02,.99,0,0,.49],[94.41,.39,0,.41,.57,0,.58],[98.83,.34,0,0,1.29,0,.54],
 [101.13,.64,0,0,.89,0,.54],[104.76,.96,0,0,.04,0,.52],[109.3,.92,0,0,0,0,.33],
 [114.61,.65,0,0,0,0,.39],[119.61,1.01,0,0,0,0,.23]
];
const SOUNDMARKS=[
 // sec, room effect, speed or bronze frequency, level, pan
 [.75,4,.81,.48,.16],[5.162,0,.83,.57,-.32],[17.47,5,.739,.591,.34],
 [34.09,5,.83,.78,-.26],[39.38,0,1.29,.59,-.24],[47.85,2,.91,.94,.26],
 [54.02,0,1.27,.48,-.38],[58.84,5,1.04,.69,.23],[64.56,4,.712,.45,-.331],
 [69.64,5,.816,.56,.39],[74.25,4,.93,.35,.3],[81.35,5,.98,.73,-.32],
 [85.19,1,82,.62,-.11],[89.16,2,.84,.94,-.22],[96.28,3,.89,.514,.22],
 [98.64,3,1.076,.664,.142],[102.14,5,1.29,.439,-.37],[107.48,0,.78,.51,.29],
 [114.18,5,.745,.413,-.19]
];
const PORTS=[[-.13,.977],[.081,.961],[.18,.93],[-.19,1.03],[.08,.91],[0,1]];
function airMix(t){
   const i=BOUNDS(SHORES.findLastIndex(x=>x[0]<=t),0,SHORES.length-2);
   const a=SHORES[i],b=SHORES[i+1],k=easeRange(a[0],b[0],t);
   return a.slice(1).map((x,j)=>x+(b[j+1]-x)*k)
}
function renderCrossing(ctx,fx,buf,start,stationary,recorded){
   const t=stationary?0:1,steps=160;
   const levels=Array.from({length:steps+1},(_,j)=>airMix(start+t*j*8/steps));
   for(const [j,[pan,rate]] of PORTS.entries()){
     if(levels.every(k=>k[j]===0))continue;
     const [off,d]=SPOTS[j],at=off+start*rate%d;
     const cue=excerpt(ctx,fx,buf,0,at,8.02,1,.008,.077,pan,rate,[off,off+d]),gain=cue.g.gain;
     gain.cancelScheduledValues(0);
     gain.setValueCurveAtTime(new Float32Array(levels.map(x=>x[j])),0,8)
   }
   if(!stationary&&!recorded){
     for(const [s,j,k,v,p] of SOUNDMARKS){
         if(s>=start&&s<start+7.98)hitSpot(ctx,fx,buf,s-start,j,k,v,p)
     }
   }
}
class Concert{
 constructor(msg){
   this.msg=msg;this.level=.88;this.quiet=false;this.ready={};
   this.key=0;this.last=-1;this.notes=[];this.activeId=-1;this.sources={}
 }
 get ctx(){return this._ctx}
 get mute(){return this.quiet||!(+this.level)}
 get volume(){return this.mute?0:this.level}
 setVolume(v,quiet=false){
   this.level=BOUNDS(v);this.quiet=quiet;
   if(this.master)this.master.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.012)
 }
 wake(){
   if(!this.ctx){
     try{
       this._ctx=new AudioContext({latencyHint:'interactive',sampleRate:48000});
       const c=this.ctx;
       this.master=sourceGain(c,c.destination,this.volume);
       this.fx=fxBus(c,this.master);this.visitor=sourceGain(c,this.fx,1);
     }catch(e){return}
   }
   if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
 }
 load(id){
    if(!this.ctx)return Promise.resolve(null);
    return this.ready[id]??=packedAudio(id).then(data=>this.ctx.decodeAudioData(data)).then(b=>(this.sources[id]=b)).catch(e=>{
      console.warn('Audio',id,e.message);
      if(!this.mute)this.msg(id==='track'?'Film audio could not be decoded. Try the 4K film instead.':'The browser could not play ambient audio.');
      return null
    })
 }
 // Synchronise an absolute position to the sound card. startPlaying() is called only
 // after the first full frame is on screen, so warm-up time never enters the film.
 async prime(mode){
   this.wake();
   return this.load(mode==='projection'?'track':'effects')
 }
 letGo(){
    this.dropShores();
    this.key++;stopCue(this.current,.035);this.current=null;
    stopCue(this.bed,.18);this.bed=null;this.activeId=-1;
    if(this.visitor){
      const prev=this.visitor;this.visitor=sourceGain(this.ctx,this.fx,1);
      prev.gain.setTargetAtTime(0,this.ctx.currentTime,.045);
      setTimeout(()=>prev.disconnect(),470)
    }
 }
 startPlaying(t,rate=1){
    stopCue(this.current,.019);this.current=null;
    this.anchor=performance.now()*.001;this.offset=t;this.rate=rate;
    if(this.sources.track&&this.ctx?.state==='running'){
      this.current=excerpt(this.ctx,this.master,this.sources.track,this.ctx.currentTime+.023,t,Infinity,1,.016,0,0,rate,LIMIT)
    }
 }
 position(){
    if(this.current&&this.ctx.state==='running'){
      return this.offset+Math.max(0,this.ctx.currentTime-this.current.start)*this.rate
    }
    return this.offset+Math.max(0,performance.now()*.001-this.anchor)*this.rate
 }
 resetAnchor(t){this.offset=t;this.anchor=performance.now()*.001;if(this.current)this.current.start=this.ctx.currentTime}
 stopPlaying(){stopCue(this.current,.027);this.current=null}
 room(id,fade=.27){
    this.letGo();this.activeId=id;
    if(id<0)return;
    const k=this.key;
    this.load('effects').then(buf=>{
      if(k!==this.key||!buf)return;
      const [off,span]=SPOTS[id];
      this.bed=excerpt(this.ctx,this.visitor,buf,this.ctx.currentTime,off,Infinity,1,fade,0,0,1,[off,off+span])
    })
 }
 dropShores(){
   if(!this.shores)return;
   for(const k of this.shores)stopCue(k,.44);
   this.shores=null;this.lastTrip=null
 }
 duck(){
   const c=this.ctx,bed=this.bed;if(!bed)return;
   for(const s of [...this.shores||[],bed]){
      s.g.gain.setTargetAtTime((s.av??1)*.39,c.currentTime,.17);s.av=null
   }
 }
 glide(lab){
   const {ctx:c,sources:{effects:buf},bed}=this,now=c.currentTime;
   if(!this.shores){
     this.shores=PORTS.slice(0,5).map(([pan,rate],j)=>{
        const [off,d]=SPOTS[j];
        return excerpt(c,this.visitor,buf,now,off+lab.trip*rate%d,Infinity,0,.002,0,pan,rate,[off,off+d])
     });
     this.lastTrip=lab.trip;
   }
   const time=lab.trip,last=this.lastTrip;
   const mixer=airMix(time);
   for(const [j,s] of [...this.shores,bed].entries()){
     const level=mixer[j]*(lab.playing?1:.37);
     if(s.av==null||Math.abs(s.av-level)>.004){
       if(s.av==null){
         const g=s.g.gain;
         if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);
         else{const v=g.value;g.cancelScheduledValues(now);g.setValueAtTime(v,now)}
       }
       s.g.gain.setTargetAtTime(level,now,.127);s.av=level
     }
   }
   if(lab.playing&&time>last&&time-last<.32){
     for(const [at,...item] of SOUNDMARKS){
       if(last<at&&time>=at)this.tap(...item,true)
     }
   }
   this.lastTrip=time
 }
 animate(lab){
   if(!this.bed||lab.id!==this.activeId)return;
   if(lab.scenic)return this.glide(lab);
   if(this.shores){this.dropShores();this.bed.av=null}
   const id=lab.id,p=lab.p,g=this.bed.g.gain,c=this.ctx,now=c.currentTime;
   if(now<this.bed.start+.28)return;
   const r=id===4?.54+.57*Math.abs(p[0]/100):id===2?.74+.26*p[0]*.01:id===0?.951+.13*p[1]*.01:1;
   if(Math.abs(this.bed.rate-r)>.008){this.bed.s.playbackRate.setTargetAtTime(r,now,.19);this.bed.rate=r}
   const volume=(lab.action?.33:1.)*(lab.playing?1.:.6)*(id===0?.86+.46*p[1]*.01:1);
   if(volume!==this.bed.av){g.setTargetAtTime(volume,now,.17);this.bed.av=volume}
 }
 cue(lab){
    const k=this.key;
    stopCue(this.current,.04);this.current=null;
    if(!lab?.action||!lab.playing||lab.scenic)return;
    this.load('track').then(buf=>{
      if(!buf||k!==this.key||!lab.playing||!lab.action||lab.scenic)return;
      const {t,finish,follow,hall,id}=lab;
      this.current=excerpt(this.ctx,this.master,buf,this.ctx.currentTime+.012,t+hall.start,(finish-t)/follow,.877,.244,.72,0,follow)
    })
 }
 tap(id,value=1,gain=1,pan=0,force=false){
   const t=performance.now()*.001,threshold=id===1?.051:id===3?.142:.2;
   if(!force&&t-this.last<threshold)return;
   this.last=t;
   const k=this.key;
   const sound=id===1?BOUNDS(value,55,440):BOUNDS(value,.71,1.59);
   this.onTap?.({id,value:sound,gain,pan});
   this.load('effects').then(buf=>{
     if(!buf||k!==this.key)return;
     const now=this.ctx.currentTime+.005;
     const s=hitSpot(this.ctx,this.visitor,buf,now,id,sound,gain,pan);
     this.notes=this.notes.filter(x=>x.start>now-6.5);
     if(this.notes.length>=7)stopCue(this.notes.shift());
     if(s)this.notes.push(s)
   })
 }
}
