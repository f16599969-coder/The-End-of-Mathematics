'use strict';
Object.assign(Exhibition.prototype,{
 events(){
    this.handlers={
     room:x=>this.enter(+x),film:()=>this.cinema(1),
     show:()=>this.projection(),full:()=>this.full(),sound:()=>this.setSound(),
     guide:()=>this.guide(),info:()=>this.info(),prints:()=>this.prints(),photos:()=>this.photos(),
     chapters:()=>this.chapters(),hand:()=>this.takeOver(),clip:()=>this.clip(),
     camera:()=>this.camera(),reset:()=>this.resetLab(),panel:()=>this.setPanel(!this.panelOn),
     toggle:()=>this.toggle(),prev:()=>this.stepRoom(-1),next:()=>this.stepRoom(1),hide:()=>this.wake(false,true),
     settings:()=>this.settings(),loop:()=>this.loops(),retry:()=>this.retryGPU(),
     cancel:()=>this.home(),back:()=>this.back(),close:()=>this.closeDialog(),home:()=>this.home(),
     endCapture:()=>this.stopHold(true)
    };
    document.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button>0)return;
      const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
      if(this.wait&&b.dataset.do!=='cancel')return;
      const fn=this.handlers[b.dataset.do];
      if(fn){
         e.preventDefault();this.sound.wake();this.lastUser=nowSec();
         if(e.detail)b.blur();
         try{
            const k=fn(b.dataset.key,b,e);
            if(k?.catch)k.catch(err=>this.handle(err))
         }catch(err){this.handle(err)}
      }
    });
    window.addEventListener('resize',()=>{
      this.dirty=true;this.refineAt=nowSec()+.261;this.lastDraw=0;
      if(this.inLab)this.adjustDeck?.()
    });
    document.addEventListener('fullscreenchange',()=>this.refreshHead());
    document.addEventListener('pointermove',e=>{
       if(e.pointerType!=='touch'&&!this.dialog){
          this.hovering=!!e.target.closest('.chrome,#deck');this.lightUp(e.clientX,e.clientY)
       }
    });
    this.bindSessions?.();this.bindLiving?.();this.bindSheets?.();this.keysOn?.();this.bindStudio?.();this.bindArcade?.()
 },
 handle(err){
   if(err?.name==='AbortError')return;
   console.error(err);toast((err?.message||'Please enter the gallery again.').slice(0,154),4600)
 },
 sessionUI(){
   const run=this.isRun;
   show($('playFoot'),run);show($('labFoot'),this.inLab);show($('pierFoot'),this.inArcade);
   show($('deck'),this.inLab&&this.visible&&this.panelOn);
   show($('resume'),run&&this.finished);
   show($('paused'),run&&!this.finished&&!this.playing&&!this.seeking&&this.visible);
   if(this.mode==='home')return;
   if(this.inArcade)return this.arcadeUI(true);
   const chapter=this.chapter;
   const a=$('ident');
   const first=this.onFilm&&this.activePart===0;
   let name=first?BEFORE[chapter]:NAMES[chapter],label=first?pad(chapter+1):formatNo(chapter);
   if(first&&this.relative>=144){name=this.relative<228?'Hands of Wonder':'Star Tapestry';label='Ⅰ'}
   outText(a.querySelector('small'),label);outText(a.querySelector('span'),name);
   outText($('source'),this.inLab?(this.lab?.scenic?'Slow tour':'Interactive'):this.onFilm?(first?'Vol. I':'Vol. II')+' · 4K':'Live screening');
   $$('.transport').forEach(b=>{replaceIcon(b,this.finished?'replay':this.paused?'play':'pause');titleButton(b,this.paused?'Play':'Pause','Space')});
   for(const act of ['hand','camera','clip'])show(document.querySelector('#playFoot [data-do='+act+']'),!first&&!this.gpuFail);
   flip(document.querySelector('[data-do=loop]'),this.loop);
   if(this.inLab)flip(document.querySelector('.tune[data-do=panel]'),this.panelOn);
   this.dirty=true;this.refineAt=nowSec()+.22;
 },
 back(){
   if(this.dialog)return this.closeDialog();
   const tag=this.backTarget;
   if(this.inLab&&tag){
      if(tag.mode==='arcade')return this.arcade(tag);
      if(tag.mode==='cinema')return this.cinema(tag.movieMode,tag.pos,false,tag.wasPlaying);
      return this.projection(tag.pos,false,tag.wasPlaying)
   }
   this.home()
 }
});
window.addEventListener('DOMContentLoaded',()=>{window.gallery=new Exhibition()},{once:true});
