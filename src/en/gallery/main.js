'use strict';
const root=document.documentElement;
const show=(el,value=true)=>{el.hidden=!value};
const flip=(el,v=true)=>{el.setAttribute('aria-pressed',String(v))};
const outText=(el,v)=>{if(el.textContent!==v)el.textContent=v};
function replaceIcon(button,key){
 if(button.dataset.current===key)return;
 const old=button.querySelector('svg,i');
 if(old)old.outerHTML=svg(key);else button.insertAdjacentHTML('afterbegin',svg(key));
 button.dataset.current=key
}
function titleButton(b,what,hot=''){
 b.title=what+(hot?'  '+hot:'');b.setAttribute('aria-label',what)
}
function escaped(x){
 return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
}
function loadSetting(k,defaultValue){
 try{return JSON.parse(localStorage.getItem('eom.2.'+k))??defaultValue}catch{return defaultValue}
}
function saveSetting(k,x){
 try{localStorage.setItem('eom.2.'+k,JSON.stringify(x));return true}catch{return false}
}
let toastTimer;
function toast(t,time=2410){
 clearTimeout(toastTimer);
 if(!t){show($('toast'),false);return}
 let el=$('toast');
 const parent=$('panel').open?$('panel'):document.body;
 if(el.parentElement!==parent)parent.append(el);
 outText(el,t);show(el);
 toastTimer=setTimeout(()=>show(el,false),time)
}
const viewImages=JSON.parse($('stills').textContent);
const coverArt=id=>viewImages[CURATED[id]];
const animationTime=()=>performance.now()*.001;
const QL={auto:'Auto',eco:'Smooth',native:'Native',ultra:'Ultra'};
class Exhibition{
 constructor(){
   this.mode='home';this.lab=null;this.pos=0;this.prevTime=0;this.lastDraw=0;
   this.finished=false;this.playing=false;this.keys=new Set();this.pass=0;
   this.wait=false;this.pausedByTab=false;this.movieMode=1;this.length=336;
   this.loop=loadSetting('loop',true);this.rate=1;this.activePart=1;
   this.grade=loadSetting('grade','auto');if(!QL[this.grade])this.grade='auto';
   this.showInfo=false;this.panelOn=!isSmall();this.visible=true;
   this.focus=[0,0];this.mouse=[0,0];this.light=0;this.moveTime=nowSec();this.ambient=0;
   this.parked=null;this.dialog='';this.dirty=true;this.lastUser=nowSec();
   this.sound=new Concert(t=>toast(t,3600));
   this.sound.setVolume(loadSetting('volume',.88),loadSetting('quiet',false));
   this.features=[$('overture'),$('feature')];
   this.fullByUs=false;this.idleSince=nowSec();
   this.widgets();
   this.machine();
   this.events();
   this.refreshHead();
   this.sessionUI();
   this.tick=this.tick.bind(this);
   requestAnimationFrame(this.tick)
 }
 get inArcade(){return this.mode==='arcade'}
 get isRun(){return this.mode==='projection'||this.mode==='cinema'}
 get inLab(){return this.mode==='lab'}
 get onFilm(){return this.mode==='cinema'}
 get hasPicture(){return this.inLab||this.isRun}
 get video(){return this.features[this.activePart]}
 get chapter(){
    return this.inArcade?this.pier?.selection||0:this.inLab?this.lab.id:this.onFilm&&this.activePart===0?BOUNDS(Math.floor(this.video.currentTime/24),0,5):inHall(this.relative)
 }
 get relative(){return this.onFilm&&this.movieMode===2&&this.activePart===1?this.pos-336:this.pos}
 get busy(){return this.wait||!!this.dialog||document.hidden}
 get paused(){return this.inLab?!this.lab.playing:!this.playing}
 widgets(){
   $$('i[data-glyph]').forEach(i=>i.outerHTML=svg(i.dataset.glyph));
   $$('.sigil').forEach(g=>g.innerHTML=rosette());
   $('cards').innerHTML=GALLERIES.map(d=>
      '<button type="button" class="cover" data-do="room" data-key="'+d.id+'" title="'+d.page+'  '+(d.id+1)+'">'+
      '<span class="art"><img src="'+coverArt(d.id)+'" alt="" draggable="false"></span><span class="desc"><small>'+d.no+'</small>'+d.name+svg('right')+'</span></button>'
   ).join('');
   this.features.forEach(v=>{v.controls=false;v.volume=this.sound.volume;v.muted=this.sound.mute})
 }
 machine(force=false){
    this.gpuFail=null;
    this.hp=new Projector($('live'),e=>this.noGPU(e));
    this.hp.quality=this.grade;
    this.hp.connect(force);
    show($('gpuNote'),false);
    const e=this.hp;
    e.active.then(c=>{
       if(this.hp!==e)return;
       if(e.software){
          this.gpuFail='Your browser is using software rendering. Enable hardware acceleration for smoother playback.';
          this.explainGPU();return
       }
       if(this.mode==='home'&&!noMotion.matches&&!e.mobile)e.warm(4).catch(()=>{})
    }).catch(()=>{});
 }
 noGPU(err){
   console.warn('Display',err.message);
   this.gpuFail='Live rendering is unavailable. You can still watch the 4K film.';
   this.explainGPU();
   if(this.inArcade||this.inLab||this.mode==='projection'){
      const t=this.inLab?this.lab.hall.start+this.lab.t:this.pos;
      this.home(false);this.unavailable?.(t,err)
   }
 }
 explainGPU(){
    $('gpuNote').innerHTML=this.gpuFail+' <button class="bare" data-do="retry">Retry</button>';
    show($('gpuNote'),true)
 }
 retryGPU(){
    this.hp.close();this.closeDialog(false);this.machine(true);toast('Checking graphics acceleration')
 }
 lightUp(x,y){
   this.lastUser=nowSec();
   if(this.mode==='home'){
      this.focus=[(x/innerWidth-.5)*2,(y/innerHeight-.5)*2];return
   }
   if(!this.locked)this.wake()
 }
 wake(visible=true,persist=false){
    if(this.hold){visible=false;persist=true}
    const changed=visible!==this.visible;
    this.visible=visible;this.locked=!visible&&persist;
    this.moveTime=nowSec();
    $('session').classList.toggle('hidden-chrome',!visible);
    if(this.inLab){
       show($('deck'),this.panelOn&&visible);
       if(this.lab?.scenic)this.waymark()
    }
    if(changed)this.dirty=true;this.refineAt=nowSec()+.16
 }
 setPanel(v){
    if(v)toast('');
    this.panelOn=v;show($('deck'),this.inLab&&v&&this.visible);
    flip(document.querySelector('.tune[data-do=panel]'),v);
    this.wake()
 }
 refreshHead(){
   const muted=this.sound.mute;
   $$('.speaker').forEach(b=>{replaceIcon(b,muted?'silent':'sound');titleButton(b,muted?'Unmute':'Mute','M')});
   const full=!!document.fullscreenElement;
   $$('.size').forEach(b=>{replaceIcon(b,full?'fit':'full');titleButton(b,full?'Exit full screen':'Full screen','F')})
 }
 setSound(value=this.sound.level,mute=!this.sound.mute){
   if(!mute&&+value===0)value=.88;
   this.sound.wake();
   this.sound.setVolume(value,mute);
   this.features.forEach(v=>{v.muted=this.sound.mute;v.volume=BOUNDS(this.sound.volume)});
   saveSetting('quiet',mute);saveSetting('volume',this.sound.level);
   this.refreshHead();
   if(this.mode==='home'&&!this.sound.mute)this.sound.room(4);
   if(!this.dialog)toast(this.sound.mute?'Sound off':'Sound on',1240)
 }
 full(v=!document.fullscreenElement,auto=false){
   if(document.fullscreenElement&&v)return;
   if(!document.fullscreenEnabled){if(!auto)toast('Use the full-screen option in your browser.');return}
   if(v){this.fullByUs=auto;root.requestFullscreen({navigationUI:'hide'}).catch(()=>{this.fullByUs=false;if(!auto)toast('Press F11 to enter full screen.')})}
   else if(document.fullscreenElement){this.fullByUs=false;document.exitFullscreen().catch(()=>{})}
 }
 waitFor(on,title='Preparing the gallery',sub=''){
    this.wait=on;show($('veil'),on);
    if(on){
       $('bar').removeAttribute('value');
       outText($('waiting'),title);outText($('waitCount'),sub)
    }
 }
 waitPoint(i,n,label){
    $('bar').value=i/n;
    outText($('waitCount'),n===1?'':pad(i)+' / '+pad(n));
    if(label)outText($('waiting'),label)
 }
 resetView(mode,next){
    this.pass++;this.stopScrub?.();this.closeDialog?.(false);this.stopHold?.(false);
    this.leaveArcade?.();this.keys.clear();this.positions?.clear();this.lastId=null;this.stamped=false;
    this.playing=false;this.sound.letGo();this.lab=null;this.waitFor(false);
    this.features.forEach(v=>{
      v.pause();v.classList.remove('foreground');
      if(mode!=='cinema'&&v.getAttribute('src')){v.removeAttribute('src');v.load()}
    });
    this.hp.unsee();
    this.mode=mode;root.dataset.view=mode;
    this.pos=0;this.length=LIMIT;this.rate=1;this.finished=false;this.openedAt=nowSec();
    this.locked=false;this.lastDraw=0;this.margin=0;this.lift=0;this.backTarget=next;
    show($('waymark'),false);
    show($('session'),mode!=='home');show($('foyer'),mode==='home');show($('deck'),false);
    show($('resume'),false);show($('paused'),false);$('shutter').classList.remove('black');
    if(mode!=='home')$('surface').focus({preventScroll:true});
    this.wake();toast('');
    return this.pass
 }
 home(exit=true){
    const old=this.mode;
    this.resetView('home');this.sessionUI();
    if(this.fullByUs&&exit)this.full(false);
    if(!this.gpuFail&&!noMotion.matches&&!this.hp.mobile)this.hp.warm(4).catch(()=>{});
    if(old!=='home'){
       this.focus=[0,0];this.mouse=[0,0];this.prevTime=0
    }
 }
 tick(time){
   requestAnimationFrame(this.tick);
   const n=time*.001,dt=this.prevTime?BOUNDS(n-this.prevTime,0,.31):0;
   this.prevTime=n;
   if(this.busy)return;
   const hp=this.hp;
   if(this.mode==='home'){
     if(!hp.warmed.has(4)||hp.busy||this.gpuFail||noMotion.matches)return;
     const ms=n-this.lastUser<3?1/45:n-this.lastUser<90?1/27:1/12;
     if(n-this.lastDraw<ms-.004)return;
     this.ambient+=Math.min(n-this.lastDraw,.129);
     this.lastDraw=n;this.mouse=this.mouse.map((x,i)=>decay(x,this.focus[i],.19));
     hp.frame('home',frontispiece(this.ambient,...this.mouse)).catch(()=>{});
     return
   }
   if(this.inArcade){
      this.arcadeTick(n,dt);return
   }
   if(this.isRun){
      if(this.playing&&!this.seeking)this.advance?.(dt);
      this.uiTrack?.(n);
      if(this.visible&&this.playing&&!this.seeking&&!this.hovering&&n-this.moveTime>2.55)this.wake(false)
   }else if(this.inLab){
      this.liveUpdate?.(n,dt)
   }
   if(!this.onFilm)this.updateFrame?.(n);
   this.holding?.(n)
 }
}
