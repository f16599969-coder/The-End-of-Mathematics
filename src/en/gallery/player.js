'use strict';
const $=(id)=>document.getElementById(id);
const $$=(sel,dom=document)=>Array.from(dom.querySelectorAll(sel));
const nowSec=()=>performance.now()*.001;
const later=ms=>new Promise(ok=>setTimeout(ok,ms));
const nextPaint=()=>new Promise(ok=>requestAnimationFrame(ok));
const defer=()=>{let ok,no;const promise=new Promise((res,rej)=>{ok=res;no=rej});return {promise,ok,no}};
const idle=fn=>window.requestIdleCallback?window.requestIdleCallback(fn,{timeout:1400}):setTimeout(fn,400);
const noMotion=matchMedia('(prefers-reduced-motion: reduce)');
const isSmall=()=>innerWidth<781||innerHeight<501||innerWidth<innerHeight*.98;
const isPortrait=()=>innerWidth<innerHeight*.93;

class Projector{
 constructor(view,failed){
    this.canvas=view;this.failed=failed;this.pass=0;this.items=new Map();this.warmed=new Set();
    this.compositor=view.getContext('bitmaprenderer')||view.getContext('2d',{alpha:false});
    this.bitmap=!!this.compositor.transferFromImageBitmap;
    this.watching=0;this.total=0;this.lastFrame=null;
    this.starting=defer();this.starting.promise.catch(()=>{});
    this.quality='auto';this.factor=1;this.meter=[];this.measure();
    this.drawn=0;this.pollTime=performance.now();
 }
 connect(forceInline=false){
    const src=$('program').textContent;
    if(!forceInline&&window.Worker&&window.OffscreenCanvas){
      let url;
      try{
        url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
        const ww=this.worker=new Worker(url);
        this.post=m=>ww.postMessage(m);
        ww.onmessage=e=>this.received(e.data);
        ww.onerror=e=>{
          if(!this.caps&&!this.inline){
            e.preventDefault();ww.terminate();this.connect(true)
          }else this.abort(Error(e.message||'The rendering thread stopped.'))
        };
        this.post({op:'start'});return
      }catch{this.worker?.terminate()}
      finally{if(url)URL.revokeObjectURL(url)}
    }
    this.inline=true;
    try{
      const el=document.createElement('script');
      el.textContent='(()=>{'+src+'\n;document.currentScript.onPacket=projection(r=>document.dispatchEvent(new CustomEvent("eom2.frame",{detail:r})));})()';
      document.head.appendChild(el);
      const pass=el.onPacket;el.remove();
      this.fallbackSurface=document.createElement('canvas');
      this.inlineFn=e=>{
          const p=e.detail;
          if(p.op==='frame'&&!p.bitmap&&this.bitmap){
             const canvas=this.fallbackSurface;
             createImageBitmap(canvas).then(b=>this.received({...p,bitmap:b})).catch(error=>this.abort(error))
          }else this.received(p)
      };
      document.addEventListener('eom2.frame',this.inlineFn);
      this.post=m=>setTimeout(()=>pass(m),0);this.post({op:'start',surface:this.fallbackSurface})
    }catch(e){this.abort(e)}
 }
 measure(){
   this.meter.length=0;this.recover=0;this.previous=0;this.liveFps=0;this.factor=1;
   this.flags=this.flags||new Map();this.liveKey=null;this.omit=0
 }
 get available(){return !this.err&&!!this.caps}
 get busy(){return !!(this.inFlight||this.rendering)}
 get gpu(){return this.caps?.gpu||''}
 get active(){return this.starting.promise}
 abort(e){
    if(this.err)return;
    this.err=e;
    this.worker?.terminate();
    if(this.inlineFn)document.removeEventListener('eom2.frame',this.inlineFn);
    this.starting.no(e);this.inFlight?.no(e);this.inFlight=null;
    this.rendering?.no(e);this.rendering=null;
    for(const slot of this.items.values())slot.no(e);
    this.items.clear();this.failed(e)
 }
 close(){
    this.worker?.terminate();
    if(this.inlineFn)document.removeEventListener('eom2.frame',this.inlineFn)
 }
 warm(id){
    if(this.err)return Promise.reject(this.err);
    if(this.warmed.has(id))return Promise.resolve();
    if(this.items.has(id))return this.items.get(id).promise;
    const job=defer();
    this.items.set(id,job);
    this.active.then(()=>{
      if(!this.err)this.post({op:'preload',id})
    },job.no);
    return job.promise
 }
 received(m){
   if(this.err){m.bitmap?.close();return}
   switch(m.op){
    case 'failure':this.abort(Error(m.reason));return;
    case 'ready':
     this.caps=m.caps;this.software=/swiftshader|llvmpipe|microsoft basic render/i.test(this.gpu);
     this.mobile=!!navigator.userAgent.match(/Mobile|iPad/i);
     const fast=/RTX (?:[45]0[789]0|3090)|Radeon RX (?:79[01]0|9070)/i.test(this.gpu);
     const mid=/RTX (?:[45]060|30[78]0)|Radeon RX (?:69[05]0|78[05]0)/i.test(this.gpu);
     const other=/GeForce|Radeon RX|Arc [AB]|Apple M/i.test(this.gpu);
     this.tier=this.software||this.mobile?0:fast&&!/Laptop|Mobile/i.test(this.gpu)?3:fast||mid?2:other?1:0;
     this.starting.ok(m.caps);return;
    case 'warm':
     this.warmed.add(m.id);this.items.get(m.id)?.ok(m.took);this.items.delete(m.id);return;
    case 'frame':{
      const last=this.inFlight;
      if(!last||m.key!==last.key){m.bitmap?.close();return}
      this.inFlight=null;
      if(last.pass===this.pass){
        if(m.w!==this.canvas.width||m.h!==this.canvas.height){this.canvas.width=m.w;this.canvas.height=m.h}
        if(this.bitmap)this.compositor.transferFromImageBitmap(m.bitmap);
        else{this.compositor.drawImage(m.bitmap||this.fallbackSurface,0,0);m.bitmap?.close()}
        this.total++;this.drawn++;
        this.canvas.classList.add('revealed');
        this.lastFrame=last.frame;this.lastMs=performance.now()-last.when;
        this.lastGrade=[m.w,m.h,last.frame.samples,last.frame.quality];
        this.lastDisplay=performance.now();
        if(this.lastDisplay-this.pollTime>=1100){
            this.liveFps=1000*this.drawn/(this.lastDisplay-this.pollTime);this.pollTime=this.lastDisplay;this.drawn=0
        }
        last.ok(true)
      }else{m.bitmap?.close();last.ok(false)}
      return
    }
    case 'skip':this.inFlight?.ok(false);this.inFlight=null;return;
    case 'file':this.rendering?.ok(m.data);this.rendering=null;return;
    case 'progress':this.rendering?.update?.(m.n,m.total);return;
    case 'cancelled':this.rendering?.ok(null);this.rendering=null;return;
    case 'rejected':this.rendering?.no(Error(m.reason));this.rendering=null;return;
   }
 }
 unsee(){
   this.pass++;this.canvas.classList.remove('revealed');this.lastFrame=null;this.measure()
 }
 // An overloaded device first gives up subpixel samples. Full-resolution geometry
 // and the same film grade survive until several windows still miss the frame budget.
 baseSamples(id,w,h){
    if(!this.caps?.hdr||this.mobile||this.software)return 1;
    const tier=this.tier,mp=w*h/1e6;
    if(tier<1)return 1;
    const small=mp<=2.33,mid=mp<=4.55;
    const target=(small?[4,6,6,4,5,2,4]:mid?[3,5,5,4,4,2,3]:[2,4,3,3,3,2,2])[id]||2;
    return tier===3?target:tier===2?Math.max(1,Math.round(target*.63)):mp<=3?2:1
 }
 cadence(now,mode,id){
   const key=mode+'-'+id+'-'+(innerWidth>>7)+'-'+(innerHeight>>7)+'-'+(devicePixelRatio*10|0);
   if(this.liveKey!==key){
      this.liveKey=key;this.meter.length=0;this.previous=0;this.recover=0;
      const last=this.flags.get(key);
      this.factor=last?.scale??1;this.omit=last?.omit??0
   }
   const dt=now-this.previous;this.previous=now;
   if(this.quality!=='auto'||mode==='home'||dt>175||dt<1.)return;
   this.meter.push(dt);
   const cap=this.meter.length;
   if(cap>=47||cap>=14&&this.meter.slice(-14).filter(t=>t>35).length>10){
      const m=this.meter.slice().sort((a,b)=>a-b),s=m.slice(cap*.09,cap*.9);
      const t=s.reduce((a,b)=>a+b,0)/s.length;
      const bad=t>18.14||t>17.28&&m[cap-5]>24;
      const poor=t>32,aa=this.lastGrade?.[2]||1;
      if(bad){
        this.recover=0;
        if(aa>1){
          this.omit+=poor?Math.max(1,Math.floor(aa/2)):1;
        }else if(this.tier<3||mode!=='projection'||t>21.45){
          // Hold native resolution through short spray / shore passages.
          // A clearly overloaded card can still step down.
          this.factor=Math.max(.56,Math.round(this.factor*(poor?.8:.917)*100)/100)
        }
      }else if(t<17.75&&m[cap-5]<20&&++this.recover>=4){
        if(this.factor<1)this.factor=Math.min(1,this.factor+.073);
        else if(this.omit&&t<14.6/(1+1/aa))this.omit--;
        this.recover=0
      }
      this.flags.set(key,{scale:this.factor,omit:this.omit});this.meter.length=0
   }
 }
 size(mode,still=false,id=this.lastId){
    const screen=mode==='projection';
    const hero=mode==='home';
    const w0=innerWidth,h0=innerHeight;
    const scale=screen?Math.min(w0/16,h0/9):1;
    const w=screen?16*scale:w0,h=screen?9*scale:h0;
    const density=BOUNDS(window.devicePixelRatio||1,1,this.mobile?2:2.5);
    const low=this.quality==='eco',ultra=this.quality==='ultra',auto=this.quality==='auto';
    let limit=(this.mobile?1200:hero?this.tier===3&&!low?3840:this.tier>=2?2880:2133:low?1422:auto&&this.tier<2?2736:3840)*.75;
    if(this.software)limit=400;
    if(still)limit=this.mobile?1550:2880;
    const native=Math.min(density,limit/Math.sqrt(w*h),3840/Math.max(w,h));
    const factor=!still&&!hero&&auto?native*this.factor:native;
    const k=Math.max(2,Math.round(w*factor/16));
    let width=screen?k*16:Math.max(2,Math.round(w*factor/2)*2);
    let height=screen?k*9:Math.max(2,Math.round(h*factor/2)*2);
    let aa=still?this.mobile?4:this.tier>=2?18:8:ultra?this.mobile?2:Math.max(4,this.baseSamples(id,width,height)):1;
    if(!still&&auto)aa=Math.max(1,this.baseSamples(id,w*native,h*native)-(this.omit||0));
    const quality=low&&!still||this.mobile&&!still?.7:2;
    if(hero&&!this.mobile&&!this.software)aa=this.tier>=2?4:2;
    if(this.software)aa=1;
    return {w:width,h:height,quality,samples:aa}
 }
 frame(mode,source,opt={}){
   if(this.err)return Promise.reject(this.err);
   if(this.busy)return Promise.resolve(false);
   const id=this.lastId=source.id??(source.sec>=313?0:inHall(source.sec));
   if(!opt.finish&&!opt.slow)this.cadence(performance.now(),mode,id);
   const {w,h,quality,samples}=this.size(mode,opt.finish,id);
   const key=++this.watching;
   const frame={...source,quality,samples};
   if(this.quality==='auto'&&(mode==='projection'||mode==='lab'&&source.id===5)&&w*h>5350000&&!opt.finish){
     // Leave headroom for the spray, the deep gear shaft and the doubled
     // lighthouse at the optical join. All retain full-size geometry.
     const s=mode==='lab'?260+source.t:source.sec;
     if(s>=8.73&&s<15.61||s>=32.57&&s<37.43||s>=265.19&&s<299.767||s>302.496&&s<304.449||s>306.185&&s<309.769||s>=312.365&&s<313)frame.samples=1;
     if(s>=40&&s<54.67||s>=63.4&&s<74.32)frame.samples=Math.min(2,samples);
     if(s>=71.38&&s<74.163)frame.samples=1;
     if(s>=74.32&&s<76.31||s>=81.29&&s<83.017)frame.samples=Math.min(3,samples);
     if(s>=85&&s<94.32||s>=99.19&&s<107.93)frame.samples=Math.min(2,samples);
     if(s>=186.875&&s<193.47||s>=195&&s<214)frame.samples=Math.min(2,samples);
   }
   if(this.quality==='auto'&&mode==='projection'&&!opt.finish&&w*h<=5350000&&source.sec>=32.57&&source.sec<35.98){
     frame.samples=Math.min(2,samples);
   }
   if(this.quality==='auto'&&mode==='projection'&&!opt.finish&&w*h<=5350000&&w*h>2220000){
      const s=source.sec;
      if(s>=40&&s<54.67||s>=63.4&&s<74.32){
        frame.samples=Math.min(s>=43.31&&s<45.4||s>=48.5&&s<50.47||s>=63.4&&s<74.32?3:4,samples)
      }
   }
   if(this.quality==='auto'&&mode==='projection'&&!opt.finish&&w*h<=2220000&&id===1&&source.sec>=71.38&&source.sec<74.163)frame.samples=Math.min(4,samples);
   if(this.quality==='auto'&&mode==='projection'&&!opt.finish&&w*h<=5350000&&id===2){
     const s=source.sec;
     if(s<94.32||s>=99.19&&s<107.93||s>=126)frame.samples=Math.min(s<93.18||s>=127.83&&s<133.89?3:4,samples);
   }
   if(mode==='home')frame.paneShift=innerWidth<innerHeight?[-.043*w,-.257*h]:[-w*(w/h<1.58?.222:.19),-h*.093];
   if(mode==='lab'){
      const shot=source;
      if(opt.margin||opt.lift)frame.paneShift=[w*(opt.margin||0),-h*(opt.lift||0)];
      if(shot.mode===1&&shot.id===5&&shot.t>18.1&&shot.t<36&&shot.lens){
         frame.lens=shot.lens.slice();
         const gain=Math.max(0,Math.min(1,(shot.t-18.1)*.161,(36-shot.t)*.62));
         frame.lens[2]*=1+gain*(Math.max(0,1.-w/h)*.59+(opt.margin||0)*.98);
      }
    }
   const packet=this.inFlight={...defer(),key,pass:this.pass,frame,when:performance.now()};
   this.post({op:'frame',key,w,h,frame});
   return packet.promise
 }
 async finishFrame(mode,o,opt){
    const pass=this.pass;
    if(this.inFlight)await this.inFlight.promise;
    if(pass!==this.pass)return false;
    return this.frame(mode,o,opt)
 }
 async output(options,update){
   if(this.err)throw this.err;
   if(this.rendering)throw Error('An export is already in progress.');
   if(this.inFlight)await this.inFlight.promise;
   const key=++this.watching;
   this.rendering={...defer(),key,update};
   this.post({...options,key});
   return this.rendering.promise
 }
 abortOutput(){if(this.rendering)this.post({op:'stop'})}
}
