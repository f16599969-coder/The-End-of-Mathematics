'use strict';
/* Rotating an arch, lifting the view and walking all share the same optical frame.
   The arcade is independent of the film clock. */
const tidalHome=i=>({...Arcade.dock(i),fov:64.75});
function pierBlend(a,b,f){
   const {mix,wrap}=Arcade;
   return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),z:mix(a.z,b.z,f),
      yaw:a.yaw+wrap(b.yaw-a.yaw)*f,pitch:mix(a.pitch,b.pitch,f),
      fov:mix(a.fov||64.75,b.fov||64.75,f)}
}
const skyHome=()=>({x:0,z:5.32,y:47.48,yaw:0,pitch:-1.493,fov:65.32});
function pierEase(f){
  const v=BOUNDS(f);return v*v*v*(10.+v*(-15.+v*6.))
}
class TidalCourt{
 constructor(stash,night){
    const start=stash?.id??0;
    this.p=stash?.p?{...stash.p}:tidalHome(start);this.want={...this.p};
    this.t=stash?.t??4.62;this.night=stash?.night??night;
    this.dark=stash?.dark??!!this.night;
    this.top=false;this.air=0;this.playing=stash?.playing??true;
    this.fleet=stash?.fleet?.map(x=>x.slice())||[];
    this.cursor=null;this.hover=-1;this.hot=-1;this.shine=0;
    this.touches=new Map();this.gliding=null;
    this.selection=start;this.keep=start;
    this.crossing=null;this.target=start;this.boost=0;
    if(stash?.top){this.top=true;this.air=1;this.returnHere={...this.p};this.p=this.want=skyHome()}
 }
 store(id=this.selection){
   return {mode:'arcade',id,p:{...(this.top?this.returnHere||tidalHome(id):this.p)},
     t:this.t,night:this.night,dark:this.dark,playing:this.playing,fleet:this.fleet,top:this.top}
 }
 optical(){
   const ratio=innerWidth/innerHeight;
   const p={...this.p},f=BOUNDS((1.21-ratio)/.76);
   p.fov*=1.-(.286-.126*this.air)*f;
   return p
 }
 nearest(){
    const {step,mod,pick}=Arcade;
    const p=this.optical();
    let on=pick(p,.5*innerWidth,.5*innerHeight,innerWidth,innerHeight);
    return on>=0?on:mod(Math.round(p.yaw/step))
 }
 test(x,y){
    const {pick,cast,project,centre}=Arcade,p=this.optical(),w=innerWidth,h=innerHeight;
    if(this.top){
       let id=-1,d=1e12;
       for(let j=0;j<6;j++){
          const center=project(p,centre(j),w,h);
          if(!center)continue;
          const r=Math.hypot(x-center[0],y-center[1]);
          if(r<Math.max(33,Math.min(w,h)*.133)&&r<d){id=j;d=r}
       }
       if(id>=0)return {id};
    }
    const id=pick(p,x,y,w,h);
    return {id,at:id===-1?cast(p,x,y,w,h):null}
 }
 allowed(){
    const p=this.want;
    const radius=Math.hypot(p.x,p.z);
    if(radius>13.49){p.x*=13.49/radius;p.z*=13.49/radius}
    p.y=BOUNDS(p.y,1.02,16.27);
    p.pitch=BOUNDS(p.pitch,-1.382,1.405)
 }
 hands(){
    if(this.crossing||this.top||this.air>.015)return false;
    if(this.gliding){this.gliding=null;this.want={...this.p}}
    return true
 }
 drift(x,z,y=0){
    if(!this.hands())return;
    const {sin,cos}=Math,p=this.want;
    p.x+=x*cos(p.yaw)+z*sin(p.yaw);
    p.z+=x*sin(p.yaw)-z*cos(p.yaw);
    p.y+=y;this.allowed()
 }
 pointer(dx,dy,pan){
    if(!this.hands())return;
    const k=Math.min(innerWidth*.91,innerHeight*1.51),p=this.want;
    if(pan)this.drift(-18*dx/k,0,16*dy/k);
    else{
       p.yaw-=dx*2.53/k;
       p.pitch+=dy*2.27/k;
       this.allowed()
    }
 }
 launch(at){
    if(!at||this.crossing||this.gliding)return false;
    if(!this.playing)this.playing=true;
    const i=this.selection;
    this.fleet.push([...at,this.t,i+1]);
    if(this.fleet.length>4)this.fleet.shift();
    return true
 }
 go(i,reset=false){
    if(this.crossing)return;
    const {mod,wrap,step}=Arcade;
    i=this.selection=mod(i);
    if(this.top&&!reset)return;
    const dest=tidalHome(i);
    const len=Math.abs(wrap(i*step-this.p.yaw))/step;
    const time=this.top?1.52:.925+.325*len;
    this.top=false;
    this.fly(dest,time,0,i)
 }
 overview(value){
    if(this.crossing||this.top===value)return;
    if(value)this.returnHere=this.air>.01?tidalHome(this.selection):{...this.p};
    this.top=value;
    this.fly(value?skyHome():this.returnHere||tidalHome(this.selection),1.68,+value,this.selection)
 }
 fly(to,duration,up,id){
    this.gliding={from:{...this.p},to:{...to},u:0,duration:noMotion.matches?.045:duration,was:this.air,up,id};
    this.want={...to};this.cursor=null;
 }
 step(dt,keys){
    const {mix,smooth,clamp,mod,step,centre}=Arcade;
    if(this.playing){
       this.t+=dt;
       if(this.fleet.length&&this.t-this.fleet[0][2]>19.)this.fleet.shift()
    }
    const k=noMotion.matches?1:1-Math.exp(-dt*1.93);
    this.night=mix(this.night,+this.dark,k);
    if(Math.abs(this.night-this.dark)<.0011)this.night=+this.dark;
    if(this.crossing){
       const a=this.crossing;
       a.u=clamp(a.u+dt/a.duration);
       const u=a.u;
       const h=smooth(u/.718),f=u*u*(1.49-.49*u);
       const b=pierBlend(a.from,a.to,h),d=pierBlend(a.from,a.to,f);
       this.p={...d,pitch:b.pitch,yaw:b.yaw};
       if(!a.air)this.p.y+=.397*Math.sin(f*Math.PI);
       this.boost=smooth((u-.49)/.42);this.air=a.air*(1-h);
       return
    }
    if(keys.size){
       const x=+keys.has('d')-keys.has('a');
       const z=+keys.has('w')-keys.has('s')||+keys.has('arrowup')-keys.has('arrowdown');
       const y=+keys.has('e')-keys.has('q');
       const speed=dt*(keys.has('shift')?12.8:5.66)/Math.max(1,Math.hypot(x,y,z));
       if(x||y||z)this.drift(x*speed,z*speed,y*speed)
    }
    if(this.gliding){
       const g=this.gliding;
       g.u=clamp(g.u+dt/g.duration);
       const f=pierEase(g.u);
       this.p=pierBlend(g.from,g.to,f);
       this.air=mix(g.was,g.up,f);
       if((g.was<.01&&g.up===0)&&!noMotion.matches){
          const span=Math.hypot(g.to.x-g.from.x,g.to.z-g.from.z);
          this.p.y+=clamp(span/7)*Math.sin(f*Math.PI)*.413
       }
       if(g.u===1){
          this.p={...g.to};this.gliding=null
       }
    }else if(!this.top){
       this.p=pierBlend(this.p,this.want,noMotion.matches?1:1-Math.exp(-18.1*dt));
       this.selection=this.nearest();
    }
    let next=null;
    if(this.cursor&&!this.gliding&&!this.touches.size)next=this.test(...this.cursor);
    this.hover=next?.id??-1;
    this.grip=this.hover>=0?'arch':next?.at?'water':'loose';
    if(this.hover!==this.hot&&this.shine<.015)this.hot=this.hover;
    const gleam=this.hot===this.hover&&this.hover>=0;
    this.shine=mix(this.shine,+gleam,1-Math.exp(-dt*(gleam?7.4:22.4)))
 }
 cross(id){
    if(this.crossing)return;
    const live=this.store(id);
    if(this.gliding&&!this.top)live.p=tidalHome(id);
    const t=id*Arcade.step,u=Arcade.turn(0,-16.521,t);
    this.selection=id;this.gliding=null;
    this.crossing={id,live,u:0,duration:noMotion.matches?.145:this.top?1.721:1.226,
      from:{...this.p},to:{x:u[0],y:7.07,z:u[1],yaw:t,pitch:0,fov:49.17},air:this.air};
    this.hot=id;this.shine=1
 }
 packet(){
    const p=this.optical();
    return {id:6,t:this.t,pose:Arcade.camera(p),tides:this.fleet.map(x=>x.slice()),
      params:[this.night,this.selection,this.hot,this.shine],
      mouse:[this.boost,0,this.air,1],rich:false,clean:true}
 }
}

Object.assign(Exhibition.prototype,{
 bindArcade(){
   const canvas=$('surface');
   $('skyChart').innerHTML=GALLERIES.map(r=>
     '<button data-do="archEnter" data-key="'+r.id+'" title="Enter '+r.name+'"><small>'+r.no+'</small>'+r.name+'</button>').join('');
   Object.assign(this.handlers,{
     arcade:()=>this.arcade(),
     pierPrev:()=>this.turnArcade(-1),
     pierNext:()=>this.turnArcade(1),
     tideTime:()=>this.pierTime(),
     overlook:()=>this.overlook(),
     pierReset:()=>this.faceArch(this.chapter,true),
     pierPause:()=>this.pausePier(),
     archEnter:k=>this.crossDoor(k===undefined?undefined:+k),
     pierHelp:()=>this.pierHelp(),pierShot:()=>this.photoPier()
   });
   const valid=()=>this.inArcade&&!this.busy&&!this.pier.crossing;
   canvas.addEventListener('wheel',e=>{
     if(!valid())return;
     e.preventDefault();
     const q=this.pier;
     const m=BOUNDS(-e.deltaY*(e.deltaMode?.49:.0121),-3.47,3.47);
     if(q.top&&m>.23)this.overlook(false);else q.drift(0,m);
     if(!this.locked)this.wake()
   },{passive:false});
   canvas.addEventListener('pointerdown',e=>{
     if(!valid()||e.button>2)return;
     e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
     this.sound.wake();
     const c=this.pier.touches;
     const x=e.clientX,y=e.clientY;
     c.set(e.pointerId,{x,y,ox:x,oy:y,moved:false,pan:e.shiftKey||e.button!==0,hidden:!this.visible});
     if(c.size>1)for(let t of c.values())t.moved=true
   });
   canvas.addEventListener('pointermove',e=>{
     if(!valid())return;
     const q=this.pier,v=q.touches.get(e.pointerId);
     const x=e.clientX,y=e.clientY;
     q.cursor=e.pointerType!=='touch'?[x,y]:null;
     if(!v)return;
     const u=x-v.x,w=y-v.y;
     if(Math.hypot(x-v.ox,y-v.oy)>4.3)v.moved=true;
     if(q.touches.size===2){
       const b=[...q.touches.values()].find(t=>t!==v);
       const old=Math.hypot(b.x-v.x,b.y-v.y),dist=Math.hypot(b.x-x,b.y-y);
       if(old>8&&dist>8)q.drift(0,Math.log(dist/old)*8.4);
       q.pointer(u*.5,w*.5,true)
     }else if(v.moved)q.pointer(u,w,v.pan);
     v.x=x;v.y=y
   });
   canvas.addEventListener('pointerleave',()=>{if(this.pier)this.pier.cursor=null});
   for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>this.pier?.touches.delete(e.pointerId));
   canvas.addEventListener('pointerup',e=>{
     if(!valid())return;
     const q=this.pier,v=q.touches.get(e.pointerId);
     q.touches.delete(e.pointerId);
     if(!v||v.moved)return;
     if(this.locked||v.hidden){this.wake();return}
     const outcome=q.test(e.clientX,e.clientY);
     if(outcome.id>=0){
        if(v.pan)this.faceArch(outcome.id,true);else this.crossDoor(outcome.id);
        return
     }
     if(q.launch(outcome.at)){
        const pan=2*e.clientX/innerWidth-1;
        this.sound.tap(0,.914+.394*Math.random(),.573,pan*.75,true);
        this.sound.tap(5,1.208+pan*.233,.178,pan*.838,true);
        this.arcadeUI(true)
     }else if(q.top)this.overlook(false);
     else if(v.pan)this.faceArch(this.chapter,true)
   });
   window.addEventListener('blur',()=>{if(this.pier){this.pier.touches.clear();this.pier.cursor=null}})
 },
 async arcade(stash){
   if(this.gpuFail)return this.unavailable(0);
   if(this.inArcade){this.closeDialog();return}
   this.sound.wake();
   const ticket=this.resetView('arcade');
   const id=stash?.id??0;
   const court=this.pier=new TidalCourt(stash,loadSetting('pierNight',true)?1:0);
   const brief=!this.hp.warmed.has(6);
   this.waitFor(brief,'Waterfront','Aligning the six gates');
   this.sessionUI();
   try{
      const air=this.sound.prime('lab');
      const order=Array.from(new Set([id,0,1,2,3,4,5,6]));
      for(let j=0;j<order.length;j++){
         this.waitPoint(j,7,j===6?'Waterfront':'Preparing · '+GALLERIES[order[j]].name);
         await this.hp.warm(order[j]);
         if(ticket!==this.pass)return
      }
      this.waitPoint(7,7,'Opening the gates');
      await Promise.all([air,this.hp.finishFrame('arcade',court.packet())])
   }catch(e){if(ticket===this.pass)this.noGPU(e);return}
   if(ticket!==this.pass)return;
   this.waitFor(false);this.prevTime=0;this.wake();
   this.sound.room(0,.715);
   if(!stash)this.sound.tap(5,.967,.42);
   this.arcadeUI(true);
   if(!stash&&isSmall())toast('Tap a gate to enter · Tap the water to launch a boat',3100);
 },
 leaveArcade(){
    if(this.pier)this.pier.touches.clear();
    this.pier=null;
    $('surface').removeAttribute('data-grip');
    show($('skyChart'),false);show($('pierFoot'),false);
    $('threshold').style.opacity=0;
    $('threshold').getAnimations?.().forEach(a=>a.cancel())
 },
 arcFlash(){
    if(!noMotion.matches)$('threshold').animate([{opacity:1},{opacity:0}],{duration:721,easing:'ease-out'})
 },
 pierHelp(){
   this.popup('pierHelp','Waterfront',guideEntry('01','Choose a gate','Select a gate to fly through it. Press Esc to return to the water. Use ← and → to turn, Enter to go through the gate ahead, or K to see all six gates from above.')+
    guideEntry('02','Launch a boat','Tap the water to launch a boat with a red sail. Press T to switch between dawn and starlight, Space to freeze the boat and waves, or C to take a photo with the controls hidden.')+
    guideEntry('03','Move closer','Drag to look around and scroll to move closer or farther away. Move with WASD, rise or descend with Q and E, and hold Shift to speed up. On touchscreens, use two fingers to zoom and pan. Press R to return to the gate.')+
    '<div class="bottomBtns">'+pill('tideTime','Day / night','sun')+pill('overlook','Overview','chart','',true)+'</div>',{caption:'THE TIDAL ARCADE'})
 },
 pierTime(){
   if(!this.inArcade||this.pier.crossing)return;
   if(this.dialog)this.closeDialog();
   const q=this.pier;
   q.dark=!q.dark;
   this.sound.tap(5,q.dark?.84:1.24,.427);
   saveSetting('pierNight',q.dark);this.arcadeUI(true)
 },
 overlook(state){
   if(!this.inArcade||this.pier.crossing)return;
   if(this.dialog)this.closeDialog();
   const q=this.pier;
   q.overview(state??!q.top);
   this.sound.tap(5,q.top?1.045:.773,.406);
   this.arcadeUI(true)
 },
 pausePier(){
   if(!this.inArcade||this.pier.crossing)return;
   const q=this.pier;q.playing=!q.playing;
   this.arcadeUI(true);this.wake()
 },
 turnArcade(dir){
   if(this.inArcade)this.faceArch(Arcade.mod(this.chapter+dir))
 },
 faceArch(id,reset=false){
   if(!this.inArcade||this.pier.crossing)return;
   this.pier.go(id,reset);
   this.sound.tap(5,.9+.059*id,.249);
   if(!this.locked)this.wake();
   this.arcadeUI(true)
 },
 crossDoor(id=this.chapter){
   if(!this.inArcade||this.pier.crossing||this.wait)return;
   if(this.dialog)this.closeDialog(false);
   const q=this.pier;
   this.keys.clear();
   q.cross(id);
   this.sound.tap(5,.917,.674,0,true);
   this.sound.tap(0,.775,.374,0,true);
   this.wake(false,true);
   this.arcadeUI(true)
 },
 async stepThrough(a){
   const p=this.enter(a.id,null,a.live);
   this.arcFlash();await p
 },

 arcadeUI(force=false){
   const q=this.pier;
   if(!q)return;
   if(force){
      const a=$('ident');
      outText(a.querySelector('small'),'Ⅱ');outText(a.querySelector('span'),'Waterfront');
      outText($('source'),'Explore');
      replaceIcon($('sunrise'),q.dark?'sun':'moon');
      outText($('sunrise').querySelector('span'),q.dark?'Day':'Night');
      titleButton($('sunrise'),q.dark?'Switch to daylight':'Switch to night','T');
      outText($('birdsEye').querySelector('span'),q.top?'Return':'Overview');
      titleButton($('birdsEye'),q.top?'Return to the water':'See all six gates','K');
      flip($('birdsEye'),q.top);
      replaceIcon($('letTide'),q.playing?'pause':'play');
      titleButton($('letTide'),q.playing?'Pause':'Resume','Space')
   }
   if(q.grip!==$('surface').dataset.grip)$('surface').dataset.grip=q.grip||'loose';
   if(force||this.lastPier!==q.selection){
      const id=this.lastPier=q.selection;
      const a=$('through');
      outText(a.querySelector('small'),formatNo(id));
      outText(a.querySelector('span'),NAMES[id]);
      a.title='Enter '+NAMES[id]+'  Enter';
      Array.from($('skyChart').children).forEach((b,i)=>b.setAttribute('aria-current',id===i?'true':'false'))
   }
   const chart=q.top&&q.air>.975&&!q.crossing;
   const main=$('skyChart');
   if(chart===main.hidden)show(main,chart);
   const w=innerWidth,h=innerHeight;
   if(chart&&(force||q.gliding||q.wasAir!==q.air||q.width!==w||q.height!==h)){
      const view=q.optical();
      for(const [i,b] of Array.from(main.children).entries()){
         const mark=Arcade.project(view,Arcade.centre(i),w,h);
         if(!mark)continue;
         b.style.left=BOUNDS(mark[0],b.offsetWidth*.53,w-b.offsetWidth*.53)+'px';
         b.style.top=mark[1]+'px'
      }
      q.width=w;q.height=h;
   }
   q.wasAir=q.air
 },
 arcadeTick(n,dt){
    const q=this.pier;
    if(!q)return;
    q.step(Math.min(.085,dt),this.keys);
    if(q.crossing){
       const a=q.crossing;
       $('threshold').style.opacity=Arcade.smooth((a.u-.833)/.167);
       if(a.u===1){
          this.stepThrough(a).catch(e=>this.handle(e));return
       }
    }
    this.arcadeUI();
    const hp=this.hp;
    if(!hp.available||hp.busy||n-this.lastDraw<.009)return;
    const frame=q.packet();
    const idle=!q.playing&&!q.gliding&&!q.crossing&&!q.touches.size&&!this.keys.size;
    if(idle){
       const mark=JSON.stringify([frame.pose.map(v=>v.toFixed(5)),frame.params.map(v=>v.toFixed(3)),innerWidth,innerHeight,hp.quality,devicePixelRatio]);
       if(mark===q.stopTag&&q.settled)return;
       if(mark===q.stopTag){q.settled=frame.refined=true}
       else{q.settled=false;q.stopTag=mark}
    }else q.settled=false;
    this.lastDraw=n;
    hp.frame('arcade',frame,{finish:frame.refined,slow:idle}).catch(()=>{})
 },
 async photoPier(){
    if(!this.inArcade||this.pier.crossing||this.hp.rendering)return;
    const q=this.pier,hp=this.hp;
    const w=3840,h=2160;
    const snap=q.packet(),pass=this.pass;
    this.waitFor(true,'Waterfront',w+' × '+h);
    try{
       const file=await hp.output({op:'print',frame:snap,w,h,samples:hp.mobile?6:16});
       if(!file||pass!==this.pass)return;
       const url=URL.createObjectURL(file);
       takeFile(url,'Waterfront·'+(q.night>.5?'Night':'Dawn')+'·'+clockStamp()+'.png');
       setTimeout(()=>URL.revokeObjectURL(url),55000);
       toast('Photo ready '+w+' × '+h)
    }finally{
       if(this.pass===pass){this.waitFor(false);this.prevTime=0}
    }
 }
});
