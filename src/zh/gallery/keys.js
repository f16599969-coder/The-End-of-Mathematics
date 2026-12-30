'use strict';
Object.assign(Exhibition.prototype,{
 keysOn(){
  const held=new Set(['a','w','s','d','q','e','z','x','shift']);
  window.addEventListener('keydown',e=>{
    if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return;
    const k=e.key.toLowerCase(),shift=e.shiftKey,isNumber=/^[1-6]$/.test(k);
    const consume=()=>e.preventDefault();
    const keyAction=fn=>{
      consume();
      if(e.repeat)return;
      this.lastUser=nowSec();this.sound.wake();
      try{const result=fn();result?.catch?.(err=>this.handle(err))}catch(err){this.handle(err)}
    };
    if(this.wait){
      if(k==='escape')keyAction(()=>this.home());
      return
    }
    if(this.dialog){
       if(['map','chart'].includes(this.dialog)&&k==='u')return keyAction(()=>this.voyage());
       if(this.dialog==='map'&&k==='k')return keyAction(()=>seaChart(this));
       if(this.dialog==='chart'&&k==='k')return keyAction(()=>this.map());
       if(this.dialog==='lightbox'&&(k==='arrowleft'||k==='arrowright'))keyAction(()=>this.pagePrint(k==='arrowleft'?-1:1));
       if(this.dialog==='lightbox'&&k==='f')keyAction(()=>this.full());
       if(k==='escape'){e.stopPropagation();keyAction(()=>this.closeDialog())}
       return
    }
    if(e.target.closest?.('input,select,textarea')&&/^(arrow|home|end|page)/.test(k))return;
    if(e.target.closest?.('a,button,select')&&(k==='enter'||k===' '))return;
    if(k==='escape'){
      keyAction(()=>{
       if(this.hold)this.stopHold(false);
       else if(this.locked)this.wake();
       else if(this.inArcade&&this.pier.top)this.overlook(false);
       else if(this.hasPicture||this.inArcade)this.back()
      });
      return
    }
    if(k==='j'&&this.hold){keyAction(()=>this.stopHold(true));return}
    if(this.hold&&(!this.inLab||!(held.has(k)||k==='enter'||k===' ')))return;
    if(k==='u'&&!this.gpuFail)return keyAction(()=>this.voyage());
    if(k==='f')return keyAction(()=>this.full());
    if(k==='m')return keyAction(()=>this.setSound());
    if(k==='n')return keyAction(()=>this.projection());
    if(k==='?'||k==='/')return keyAction(()=>this.guide('keys'));
    if(k==='b')return keyAction(()=>this.photos());
    if(k==='0')return keyAction(()=>this.home());
    if(k==='g')return keyAction(()=>this.inArcade?this.home():this.arcade(this.backTarget?.mode==='arcade'?this.backTarget:null));
    if(this.inArcade){
       if(held.has(k)||k==='arrowup'||k==='arrowdown'){
         consume();this.keys.add(k);return
       }
       if(k==='enter')return keyAction(()=>this.crossDoor());
       if(k===' ')return keyAction(()=>this.pausePier());
       if(k==='c')return keyAction(()=>this.photoPier());
       if(k==='t')return keyAction(()=>this.pierTime());
       if(k==='k')return keyAction(()=>this.overlook());
       if(k==='h')return keyAction(()=>this.wake(!this.visible,true));
       if(k==='r')return keyAction(()=>this.faceArch(this.chapter,true));
       if(k==='arrowleft'||k==='arrowright')return keyAction(()=>this.turnArcade(k==='arrowleft'?-1:1));
       if(isNumber)return keyAction(()=>this.faceArch(+k-1));
       return
    }
    if(k===' ')return keyAction(()=>this.toggle());
    if(k==='arrowleft'||k==='arrowright')return keyAction(()=>this.stepRoom(k==='arrowleft'?-1:1));
    if(isNumber)return keyAction(()=>this.enter(+k-1));
    if(this.inLab){
      if(held.has(k)){consume();this.keys.add(k);this.dirty=true;return}
      if(k==='k'&&this.lab.id===5)return keyAction(()=>seaChart(this));
      if(k==='p')return keyAction(()=>this.setPanel(!this.panelOn));
      if(k==='enter')return keyAction(()=>this.action());
      if(k==='r')return keyAction(()=>this.resetLab());
      if(k==='i')return keyAction(()=>this.info());
      if(k==='j')return keyAction(()=>this.startHold());
      if(k==='['||k===']')return keyAction(()=>{
        const l=this.lab;
        this.pose(BOUNDS((l.point+(k===']'?1:-1)+l.hall.points.length)%l.hall.points.length,0,l.hall.points.length-1))
      })
    }
    if(this.isRun){
       if(k==='l')return keyAction(()=>this.loops());
       if(k==='arrowup'||k==='arrowdown'){consume();this.seek(this.pos+(k==='arrowup'?5:-5));return}
       if(k==='i')return keyAction(()=>this.chapters());
       if(k==='enter'&&!this.gpuFail)return keyAction(()=>this.takeOver())
    }
    if(this.hasPicture){
      if(k==='h')return keyAction(()=>this.wake(this.lab?.scenic?this.locked:!this.visible,true));
      if(k==='v'&&!this.gpuFail)return keyAction(()=>this.clip());
      if(k==='c'&&!this.gpuFail)return keyAction(()=>this.camera());
      if(k===','||k==='.'||e.code==='Comma'||e.code==='Period'){
         consume();this.nudge((shift?.5:1/60)*(k===','||e.code==='Comma'?-1:1))
      }
    }
  });
  window.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()))
 }
});
