'use strict';
const FIRST_TIMES=[0,24,48,72,96,120,144,228];
const FIRST_NAMES=BEFORE.concat(['Hands of Wonder','Star Tapestry']);
Object.assign(Exhibition.prototype,{
 bindSessions(){
   this.libraryPlay();
   const time=$('time');
   const peek=e=>{
     const box=time.getBoundingClientRect(),x=BOUNDS((e.clientX-box.left)/box.width),sec=x*this.length;
     if(!(box.width>0)||!this.isRun)return;
     const cursor=$('cursor');show(cursor);
     const half=cursor.offsetWidth*.5;
     cursor.style.left=BOUNDS(x*box.width,half-4,box.width-half+4)+'px';
     const a=this.atChapter(sec);
     const out=cursor.querySelector('output');
     out.textContent=a.name+' '+timeCode(sec);
     this.showThumbnail?.(a,sec);this.wake()
   };
   time.addEventListener('pointermove',peek);
   time.addEventListener('pointerleave',()=>show($('cursor'),false));
   time.addEventListener('pointerdown',e=>{
      this.startScrub();time.setPointerCapture(e.pointerId);peek(e)
   });
   time.addEventListener('input',()=>{
      const t=+time.value;
      if(!this.seeking)this.startScrub();
      this.seek(t,true);
      clearTimeout(this.keySeek);if(!time.matches(':active'))this.keySeek=setTimeout(()=>this.endScrub(),138)
   });
   for(const event of ['pointerup','pointercancel','lostpointercapture','change'])time.addEventListener(event,()=>this.endScrub());
   document.addEventListener('visibilitychange',()=>{
     if(document.hidden){
        this.keys.clear();
        if(this.dialog||this.wait)return;
        if(this.hold)this.stopHold(false);
        this.pausedByTab=this.hasPicture&&!this.paused;
        if(this.pausedByTab)this.pause();
        if(this.sound.ctx?.state==='running')this.sound.ctx.suspend().catch(()=>{})
     }else{
        this.prevTime=0;
        if(this.sound.ctx?.state==='suspended')this.sound.ctx.resume().catch(()=>{});
        if(this.pausedByTab&&this.hasPicture&&!this.wait&&!this.dialog){
          this.pausedByTab=false;this.play()
        }
     }
   });
   addEventListener('blur',()=>{this.keys.clear();this.positions?.clear()});
   addEventListener('pagehide',e=>{if(!e.persisted)this.hp.close()})
 },
 libraryPlay(){
   this.features.forEach((v,i)=>{
     const active=()=>this.onFilm&&this.activePart===i&&v.hasAttribute('src');
     v.addEventListener('error',()=>{
       if(!active())return;
       this.videoMissing(i,v.error)
     });
     v.addEventListener('ended',()=>{
       if(!active()||this.seeking||!this.playing)return;
       if(i===0&&this.movieMode===2){
          this.activateFilm(1,0,true);
       }else if(this.loop){
          this.activateFilm(this.movieMode===2?0:this.activePart,0,true)
       }else this.ended()
     });
     v.addEventListener('loadedmetadata',()=>{
       if(!active())return;
       if(Math.abs(v.currentTime-this.relative)>.081)this.seekVideo(this.relative);
       v.playbackRate=this.rate
     });
     const reveal=()=>{
       if(!active()||v.readyState<2)return;
       if(this.wait){this.waitFor(false);this.moveTime=nowSec();this.sessionUI()}
       v.classList.add('foreground');
       this.features[1-i].classList.remove('foreground');
       if(this.playing&&!this.seeking&&!this.dialog&&!document.hidden)this.playVideo(v)
     };
     v.addEventListener('loadeddata',reveal);v.addEventListener('canplay',reveal);
     v.addEventListener('playing',reveal)
   })
 },
 async playVideo(v=this.video){
   if(!v.paused)return;
   try{await v.play()}catch(e){
      if(this.video!==v||!this.onFilm||e.name==='AbortError')return;
      if(e.name==='NotAllowedError'){this.playing=false;this.wake();this.sessionUI();toast('Press play to continue.')}
      else this.videoMissing(this.activePart,e)
   }
 },
 seekVideo(t){
    const v=this.video;
    if(v.readyState<1)return;
    const sec=BOUNDS(t,0,(Number.isFinite(v.duration)?v.duration:LIMIT)-1/120);
    if(Math.abs(v.currentTime-sec)>.003)v.currentTime=sec
 },
 activateFilm(i,t,playing){
    if(!this.onFilm)return;
    this.features[1-i].pause();
    this.activePart=i;this.pos=(i===1&&this.movieMode===2?LIMIT:0)+t;
    this.playing=playing;this.finished=false;
    const v=this.video;
    v.preload='auto';
    if(!v.getAttribute('src'))v.src=v.dataset.film;
    if(v.error){this.videoMissing(i,v.error);return}
    v.playbackRate=this.rate;v.muted=this.sound.mute;v.volume=this.sound.volume;
    this.seekVideo(t);
    if(v.readyState>=2){
       this.waitFor(false);v.classList.add('foreground');this.features[1-i].classList.remove('foreground');
       if(playing)this.playVideo(v)
    }else if(!this.seeking)this.waitFor(true,'Opening film',i===0?'Ⅰ':'Ⅱ');
    if(!playing)v.pause();else if(v.readyState<2)this.playVideo(v);
    this.sessionUI();this.uiTrack(nowSec(),true)
 },
 cinema(which=1,t=0,full=true,play=true){
    if(!this.features[1].dataset.film)return this.offerFilm(t,full,play);
    this.resetView('cinema');
    this.movieMode=which;this.length=which===2?2*LIMIT:LIMIT;
    this.updateRail();
    const second=which===1||which===2&&t>=LIMIT;
    if(which===2){
      const v=this.features[+!second];
      if(!v.getAttribute('src')){v.preload='metadata';v.src=v.dataset.film}
      // Allow the second local video element in the same gesture. It remains
      // paused on its first frame until the projectionist changes reels.
      if(play&&navigator.userActivation?.isActive){v.play().catch(()=>{});v.pause()}
    }
    this.activateFilm(+second,t-(which===2&&second?LIMIT:0),play);
    if(full)this.full(true,true);
    this.wake(!play)
 },
 videoMissing(i,err){
    if(!this.onFilm||this.activePart!==i)return;
    const t=this.relative;
    this.home(false);
    this.missing?.(i,t,err)
 },
 async prepareAll(ticket,primary){
    const order=Array.from(new Set([primary,0,1,2,3,4,5]));
    let j=0;
    for(const id of order){
       if(ticket!==this.pass)return false;
       this.waitPoint(j,6,'Preparing the screening');
       await this.hp.warm(id);
       j++;
    }
    if(ticket!==this.pass)return false;
    this.waitPoint(6,6,'Lights ready');
    return true
 },
 async projection(start=0,full=true,play=true){
   if(this.gpuFail)return this.cinema(1,start,full,play);
   this.sound.wake();
   if(full)this.full(true,true);
   const ticket=this.resetView('projection');
   this.pos=BOUNDS(start,0,LIMIT-1/120);
   this.waitFor(true,'Preparing the screening');this.updateRail();this.sessionUI();this.uiTrack(nowSec(),true);
   try{
     const audio=this.sound.prime('projection');
     const ok=await this.prepareAll(ticket,this.chapter);
     if(!ok||ticket!==this.pass)return;
     await Promise.all([audio,this.hp.finishFrame('projection',{sec:this.pos},{finish:!play})]);
   }catch(e){if(this.pass===ticket)this.noGPU(e);return}
   if(ticket!==this.pass)return;
   this.waitFor(false);
   if(play&&!document.hidden){this.play();this.wake(false)}
   else{this.pausedByTab=play;this.wake();this.sessionUI()}
 },
 play(){
   if(this.wait||this.dialog||!this.hasPicture)return;
   this.sound.wake();
   if(this.inLab){
     this.lab.playing=true;
     if(this.lab.scenic)this.syncDeck();
     if(this.lab.action)this.sound.cue(this.lab)
   }else{
     if(this.finished){
        this.finished=false;
        this.seek(0,false)
     }
     this.playing=true;
     if(this.onFilm)this.playVideo();
     else this.sound.startPlaying(this.pos,this.rate)
   }
   this.wake();this.sessionUI()
 },
 pause(){
   if(this.inLab){
     this.lab.playing=false;
     if(this.lab.scenic)this.syncDeck();
     if(this.lab.action)this.sound.stopPlaying();
   }else if(this.isRun){
     if(!this.playing)return;
     this.playing=false;
     if(this.onFilm)this.video.pause();
     else this.sound.stopPlaying()
   }
   this.wake();this.sessionUI()
 },
 toggle(){if(this.mode==='home')return this.projection();if(this.paused)this.play();else this.pause()},
 ended(){
    this.playing=false;this.finished=true;this.pos=this.length;
    this.sound.stopPlaying();this.wake();this.sessionUI()
 },
 advance(dt){
   if(this.onFilm){
      const v=this.video;
      if(v.readyState>1&&!v.seeking)this.pos=v.currentTime+(this.movieMode===2&&this.activePart===1?LIMIT:0)
   }else{
      const t=this.sound.position();
      if(t>=this.length&&!this.loop){this.ended();return}
      this.pos=t%LIMIT
   }
 },
 seek(t,quiet=false){
   if(!this.isRun)return;
   this.finished=false;
   this.pos=BOUNDS(t,0,this.length-1/120);
   if(this.onFilm){
      const first=this.movieMode===2?this.pos<LIMIT:this.movieMode===0;
      if(this.activePart===+first)this.activateFilm(+!first,this.pos-(this.movieMode===2&&!first?LIMIT:0),this.playing&&!quiet);
      else this.seekVideo(this.relative)
   }else if(this.playing&&!quiet)this.sound.startPlaying(this.pos,this.rate);
   this.wake();this.dirty=true;this.sessionUI();this.uiTrack(nowSec(),true)
 },
 startScrub(){
   if(!this.isRun||this.seeking)return;
   this.wasPlaying=this.playing;this.seeking=true;
   this.pause();this.wake()
 },
 stopScrub(){
    clearTimeout(this.keySeek);this.seeking=false;show($('cursor'),false)
 },
 endScrub(){
    if(!this.seeking)return;
    this.stopScrub();
    if(this.wasPlaying)this.play();else this.sessionUI()
 },
 loops(){
   this.loop=!this.loop;saveSetting('loop',this.loop);this.sessionUI();
   toast(this.loop?'Loop on':'Loop off',1610)
 },
 setRate(v){
   this.rate=v;
   if(this.onFilm)this.video.playbackRate=v;
   else if(this.playing)this.sound.startPlaying(this.pos,v);
   this.wake()
 },
 atChapter(sec){
    const part=!this.onFilm||this.movieMode===1||this.movieMode===2&&sec>=LIMIT?1:0;
    const t=BOUNDS(sec-(this.movieMode===2&&this.onFilm&&part===1?LIMIT:0),0,LIMIT);
    const i=part?inHall(t):FIRST_TIMES.findLastIndex(s=>t>=s);
    return {part,id:i,name:part?NAMES[i]:FIRST_NAMES[i],t}
 },
 updateRail(){
    const times=this.onFilm&&this.movieMode===2?FIRST_TIMES.concat(MARKS.slice(0,6).map(t=>t+LIMIT)):
      this.onFilm&&this.movieMode===0?FIRST_TIMES.slice():MARKS.slice(0,6);
    this.marks=times;$('time').max=this.length;
    $('ticks').innerHTML=times.slice(1).map(t=>'<b style="left:'+t*100/this.length+'%"></b>').join('');
    $('end').textContent=timeCode(this.length);this.timeLast=-8
 },
 uiTrack(n,force=false){
   if(this.lastId!==this.chapter||this.lastPart!==this.activePart){
     this.lastId=this.chapter;this.lastPart=this.activePart;this.sessionUI()
   }
   $('playFoot').classList.toggle('endtitles',(!this.onFilm||this.activePart===1)&&this.relative>=312&&this.relative<326);
   if(!this.visible&&!force)return;
   if(!force&&n-this.timeLast<.042)return;this.timeLast=n;
   if(!this.seeking)$('time').value=this.pos;
   $('time').setAttribute('aria-valuetext',timeCode(this.pos)+' / '+timeCode(this.length));
   $('rail').style.setProperty('--played',(this.pos*100/this.length).toFixed(4)+'%');
   outText($('now'),timeCode(this.pos))
 },
 stepRoom(v){
   if(this.dialog||this.wait)return;
   if(this.inLab)return this.enter((this.lab.id+v+6)%6,null,this.backTarget?.mode==='arcade'?this.backTarget:undefined);
   if(!this.isRun)return this.enter(v===1?0:5);
   const i=this.marks.findLastIndex(x=>x<=this.pos+.004);
   const j=(i+v+this.marks.length)%this.marks.length;
   this.seek(this.marks[j]+(this.paused?.931:.001))
 },
 nudge(v){
    this.pause();
    if(this.isRun)this.seek(BOUNDS(this.pos+v,0,this.length-1/60));
    else if(this.inLab){
       this.lab.update(v,null,true);this.syncDeck();this.dirty=true
    }
 },
 takeOver(){
    if(this.mode==='home'||this.inLab||this.onFilm&&this.activePart===0)return;
    let t=BOUNDS(this.relative,0,335.999),i=t>=313?0:inHall(t);
    const back={mode:this.mode,movieMode:this.movieMode,pos:this.pos,wasPlaying:this.playing};
    const l=new Living(i);l.takeOver(t>=313?t-336:t-MARKS[i]);
    return this.enter(i,l.snapshot(),back)
 },
 updateFrame(n){
   const hp=this.hp;
   if(!hp.available||hp.busy||!this.hasPicture)return;
   const moving=!this.paused||this.inLab&&this.lab.hasMotion();
   const settle=!moving&&!this.seeking&&n>this.refineAt;
   if(!(moving||this.dirty||settle&&!this.stamped))return;
   let frame;
   if(this.inLab)frame=this.lab.frame();
   else frame={sec:BOUNDS(this.pos,0,LIMIT-1/120)};
   this.lastDraw=n;this.dirty=false;this.stamped=settle;
   hp.frame(this.mode,frame,{margin:this.margin,lift:this.lift,finish:settle}).catch(()=>{})
 }
});
