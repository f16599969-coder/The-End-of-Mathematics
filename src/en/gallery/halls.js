'use strict';
const KEYTONES=[55,82,110,147,165,220,294,330,440];
const rangeMarkup=(id,name,value,min,max,step,kind)=>'<label class="fader"><span>'+name+'</span><output for="'+id+'" id="'+id+'Read">'+labelValue(value,kind)+'</output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" data-unit="'+kind+'" value="'+value+'"></label>';
function updateRange(el,value){
 if(!el)return;
 if(value!==undefined&&Math.abs(+el.value-value)>.0001)el.value=value;
 const k=(+el.value-el.min)/(el.max-el.min);
 el.style.setProperty('--at',BOUNDS(k)*100+'%');
 const words=labelValue(+el.value,el.dataset.unit);
 outText($(el.id+'Read'),words);
 el.setAttribute('aria-valuetext',words)
}
Object.assign(Exhibition.prototype,{
 async enter(id,stash,backTarget){
   if(this.gpuFail)return this.cinema(1,MARKS[id]+1);
   this.sound.wake();
   const ticket=this.resetView('lab',backTarget),room=this.lab=new Living(id,stash);
   this.panelOn=!isSmall()&&!room.pin&&!room.scenic;
   this.populate();this.sessionUI();
   this.sound.prime('lab');
   if(!this.hp.warmed.has(id))this.waitFor(true,room.hall.name,room.hall.no);
   try{
     await this.hp.warm(id);
     if(id===5)await this.hp.warm(0);
     if(ticket!==this.pass)return;
     this.margin=this.dockShift();
     await this.hp.finishFrame('lab',room.frame(),{margin:this.margin});
   }catch(err){if(ticket===this.pass)this.noGPU(err);return}
   if(ticket!==this.pass)return;
   this.waitFor(false);this.prevTime=0;this.wake();
   this.sound.room(id);
   if(room.action&&room.playing)this.sound.cue(room);
   if(room.scenic){if(room.playing)this.wake(false);this.waymark()}
   else if(room.pin)toast('You have control · Drag to orbit · Scroll to zoom',2380);
   else if(isSmall())toast('Drag to look around · Tap Controls to adjust the scene',2530)
 },
 populate(){
   const l=this.lab,r=l.hall;
   $('session').style.setProperty('--accent',r.accent);
   $('deck').innerHTML=
    '<div class="deckHead"><div>'+svg(r.icon)+'<span>'+r.idea+'</span></div><button class="ico" data-do="panel" title="Hide controls  P" aria-label="Hide controls">'+svg('close')+'</button></div>'+
    '<div id="deckBody"><div class="switches">'+r.points.map(([title],i)=>'<button class="angle" data-do="pose" data-key="'+i+'">'+title+'</button>').join('')+'</div>'+
    (r.id===5?'<div class="sailPair"><button id="atlasBtn" class="atlas-hint" data-do="map" title="Twelve worlds along the route">'+svg('compass')+'Route map</button><button id="depart" data-do="voyage" title="Start the slow tour  U" class="atlas-hint">'+svg('play')+'Slow tour<small>02:00</small></button></div>':'')+
    '<div class="rack">'+r.slides.map(([name,min,max,step,kind],i)=>rangeMarkup('s'+i,name,l.goal[i],min,max,step,kind)).join('')+'</div>'+
    (r.id===1?'<div id="instrument">'+KEYTONES.map((hz,i)=>'<button type="button" title="'+hz+' Hz" aria-label="'+hz+' Hz" data-do="key" data-key="'+hz+'"><small>'+(i+1)+'</small></button>').join('')+'</div>':'')+
    (r.id===5?'<label class="fly"><span>'+svg('compass')+'<b id="tripTitle">Position</b></span><output id="station"></output><input type="range" id="itinerary" aria-label="Position" min="35.14" max="52.76" step=".001" value="35.14"></label>':'')+
    '<div class="actRow"><button id="primary" data-do="do" aria-label="'+r.act+'" title="'+r.act+'  Enter">'+svg(r.id===1?'bell':r.icon)+'<span>'+r.act+'</span><i></i></button>'+
    '<button class="smallPlay" data-do="watch" title="Watch chapter" aria-label="Watch chapter">'+svg('movie')+'</button></div>'+
    '<p class="micro" id="what">'+r.cue+'</p></div>';
   $$('input[id^=s]',$('deck')).forEach((el,i)=>{
      el.addEventListener('input',e=>this.setSlide(i,+el.value,e));
      el.addEventListener('change',()=>{
         if(this.lab?.id===1&&i===0)this.pressBell(+el.value);
      })
   });
   $('itinerary')?.addEventListener('input',e=>{
     if(this.lab.scenic){
       this.lab.moor(+e.target.value);this.wake();this.sessionUI();this.syncDeck();return
     }
     if(this.lab.action){this.lab.action=false;this.sound.stopPlaying()}
     if(this.lab.t<35||this.lab.t>52.8)this.lab.clearCamera();
     this.lab.tour(+e.target.value);this.lab.playing=true;this.sessionUI();this.syncDeck()
   });
   this.syncDeck();this.adjustDeck()
 },
 syncDeck(){
   const l=this.lab,r=l.hall;
   for(const [i,x] of l.goal.entries())updateRange($('s'+i),x);
   $$('.angle',$('deck')).forEach((b,i)=>flip(b,l.point===i));
   if(r.id===1)for(const b of $$('#instrument button'))flip(b,+b.dataset.key===Math.round(l.goal[0]));
   if(r.id===5){
      const x=$('itinerary'),scenic=l.scenic;
      const at=LANDINGS.find(d=>l.trip>=d[0]&&l.trip<d[1]);
      const last=STATIONS.reduce((m,q)=>Math.abs(m[1]-l.t)<Math.abs(q[1]-l.t)?m:q);
      const title=scenic?timeCode(l.trip)+(at?' '+at[3]:''):l.t<35?(l.t>12?'Panorama':last[0]):l.t<37?'Dive':last[0];
      if(+x.max!==(scenic?VOYAGE:52.76)){
        x.min=scenic?0:35.14;x.max=scenic?VOYAGE:52.76;x.step=scenic?.01:.001;
        outText($('tripTitle'),scenic?'Slow tour':'Position');
        x.setAttribute('aria-label',scenic?'Slow tour progress':'Position')
      }
      x.value=scenic?l.trip:l.t;
      x.style.setProperty('--at',(BOUNDS((+x.value-x.min)/(x.max-x.min))*100)+'%');
      outText($('station'),title);x.setAttribute('aria-valuetext',title);
      this.waymark()
   }
   const primary=$('primary');
   const label=l.action?(l.playing?(l.scenic?'Pause tour':'Pause here'):'Resume'):l.scenic?'Repeat tour':r.act;
   outText(primary.querySelector('span'),label);titleButton(primary,label,'Enter');
   const head=l.scenic?l.trip:l.t-r.part[0],duration=l.scenic?VOYAGE:r.part[1]-r.part[0];
   primary.style.setProperty('--percent',l.action?BOUNDS(head/duration)*100+'%':'0%');
   outText($('gesture'),l.action?(l.scenic?'Slow tour':r.act)+' '+timeCode(head)+' / '+timeCode(duration):l.scenic?'Tour complete · Press U to go again':l.pin?'You have control · Drag to look around · Scroll to zoom':this.panelOn?'Drag to look around · Scroll to zoom · H to hide':r.cue);
   this.dirty=true
 },
 adjustDeck(){
   const box=$('deck');
   if(!box||!this.inLab)return;
   box.classList.toggle('short',innerHeight<670||isSmall());
   if(this.panelOn&&isSmall()&&innerWidth<428)$('deckBody').scrollTop=0
 },
 dockShift(){
   if(!this.panelOn||!this.visible||isSmall()||this.hold)return 0;
   return BOUNDS(($('deck').offsetWidth+innerWidth*.014)/innerWidth*.392,0,.152)
 },
 liveUpdate(now,dt){
   const s=this.lab;
   s.update(dt,this.keys);
   this.sound.animate(s);
   const dest=this.dockShift();
   const lift=this.visible&&this.panelOn&&isPortrait()?Math.min(.248,$('deck').offsetHeight/innerHeight*.474):0;
   if(Math.abs(lift-this.lift)>.00003){
      this.lift=decay(this.lift,lift,dt*12);
      this.dirty=true;this.refineAt=now+.21
   }
   if(Math.abs(dest-this.margin)>.00003){
      this.margin=decay(this.margin,dest,dt*10);
      this.dirty=true;this.refineAt=now+.22
   }
   if(s.activation){
      s.activation=false;this.sound.stopPlaying();this.sessionUI();this.syncDeck();
      if(s.scenic&&!this.locked&&!this.hold)this.wake()
   }
   if(s.action&&now-(this.lastDeck||0)>.052){this.lastDeck=now;this.syncDeck()}
   if(this.visible&&!this.panelOn&&!this.hovering&&now-this.moveTime>3.48&&s.playing)this.wake(false)
 },
 pose(i){
    this.sound.stopPlaying();
    this.lab.goto(+i);this.wake();this.syncDeck();this.sessionUI()
 },
 resetLab(){
   if(!this.inLab)return;
   this.sound.stopPlaying();this.lab.reset();this.syncDeck();this.sessionUI();this.wake();
   toast('View reset',1190)
 },
 watch(){
   const start=MARKS[this.chapter];
   return this.projection(start,false,true)
 },
 async voyage(){
   if(this.hold||this.wait)return;
   if(!this.inLab||this.lab?.id!==5){
     const l=new Living(5);l.sail();
     const home=this.inArcade?this.pier.store():this.isRun?{mode:this.mode,movieMode:this.movieMode,pos:this.pos,wasPlaying:this.playing}:this.backTarget;
     await this.enter(5,l.snapshot(),home);
     return
   }
   this.closeDialog(false);
   this.sound.stopPlaying();this.lab.sail();
   this.setPanel(false);this.margin=this.lift=0;
   this.sound.room(5);
   this.dirty=true;this.prevTime=0;this.wake(false);
   this.syncDeck();this.sessionUI();
   $('surface').focus({preventScroll:true})
 },
 waymark(){
   const l=this.lab,el=$('waymark');
   if(!l?.scenic||this.locked||this.hold){if(!el.hidden)show(el,false);return}
   const s=l.trip;
   const k=LANDINGS.findIndex(([a,b])=>s>=a&&s<=b);
   if(k<0){if(!el.hidden)show(el,false);return}
   const [a,b,i,name,sub]=LANDINGS[k],hall=STATIONS[i][2];
   if(+el.dataset.key!==k){
     el.dataset.key=k;
     outText($('where'),pad(hall)+' '+(hall>6?NAMES[hall-7]:BEFORE[hall-1]));
     outText($('vista'),name);outText($('remark'),sub)
   }
   if(el.hidden)show(el,true);
   el.style.opacity=(easeRange(a,a+.41,s)*easeRange(b,b-.45,s)).toFixed(3)
 },
 action(){
   const l=this.lab;
   if(!l)return;
   this.wake();
   if(l.scenic){
     if(!l.action)return this.voyage();
     this.toggle();this.syncDeck();return
   }
   if(l.id===1){this.pressBell(l.goal[0]);return}
   if(l.action){
     if(!l.playing)return this.play();
     l.halt();this.sound.stopPlaying()
   }else{
     l.start();
     if(l.id===3)l.goal[0]=l.p[0]=100;
     this.sound.cue(l)
   }
   this.syncDeck();this.sessionUI()
 },
 pressBell(hz){
    const l=this.lab;if(l?.id!==1)return;
    l.pulse(Math.log2(hz/55)/3,.5);l.set(0,hz,true);
    this.sound.tap(1,hz,.54+.46*l.p[1]*.01,.74*(Math.log2(hz/55)/3-.5),true);
    this.wake();this.syncDeck();this.sessionUI();
    for(const b of $$('#instrument button'))if(+b.dataset.key===+hz){
       b.animate([{filter:'brightness(1.71)',transform:'translateY(1px)'},{filter:'brightness(1)',transform:'none'}],310)
    }
 },
 singleAction(x,y){
    const l=this.lab;if(!l)return;
    if(l.scenic){if(l.action)this.toggle();else this.voyage();return}
    if(l.id===1)return this.pressBell(Math.round(55*2**(3*BOUNDS(x))));
    if(l.action){l.action=false;this.sound.stopPlaying()}
    l.pulse(x,y);
    this.sound.tap(l.id,.91+.22*x,1,.84*(x-.5));
    this.syncDeck();this.sessionUI()
 },
 setSlide(i,v){
    const l=this.lab;if(!l)return;
    const before=l.goal[i],was=l.action;
    l.set(i,v);this.wake();this.syncDeck();
    if(was&&!l.action){this.sound.stopPlaying();this.sessionUI()}
    const k=BOUNDS(.936+v*.001,.789,1.36);
    if(l.id===3&&Math.abs(v-before)>0)this.sound.tap(3,k,.61,.37*(i-1));
    if(l.id===0&&i===2&&Math.sign(before)!==Math.sign(v))this.sound.tap(0,.92,.674,.1);
    if(l.id===4&&i===0&&Math.sign(before)!==Math.sign(v))this.sound.tap(4,.83,.681,-.27);
    if(l.id===2&&i===1&&Math.abs(v-before)>12)this.sound.tap(2,1.,.36,.09);
    if(l.id===1&&i===0){
       if(nowSec()-(this.bellLast||0)>.153){
         this.bellLast=nowSec();l.age=0;this.sound.tap(1,v,.392,.2)
       }
    }
 },
 chosen(i){
   const l=this.lab;l.chooseStation(+i);
   this.sound.stopPlaying();this.closeDialog(false);this.wake();
   this.sound.tap(5,1.01,.75,-.13);
   this.sessionUI();this.syncDeck();toast(STATIONS[i][0]+' · Gallery '+pad(STATIONS[i][2]),1827)
 },
 bindLiving(){
   Object.assign(this.handlers,{
      pose:t=>this.pose(t),do:()=>this.action(),watch:()=>this.watch(),
      key:t=>this.pressBell(+t),station:i=>this.chosen(i),
      map:()=>this.map(),voyage:()=>this.voyage()
   });
   const surf=$('surface');
   const points=this.positions=new Map();
   surf.addEventListener('contextmenu',e=>e.preventDefault());
   surf.addEventListener('wheel',e=>{
      if(!this.inLab||this.dialog||this.wait)return;
      e.preventDefault();this.lab.zoom(BOUNDS(e.deltaY*(e.deltaMode?.022:.00092),-.46,.46));this.dirty=true;
      if(!this.locked)this.wake()
   },{passive:false});
   surf.addEventListener('pointerdown',e=>{
      if(!this.hasPicture||this.busy||e.button===3||e.button===4)return;
      e.preventDefault();surf.focus({preventScroll:true});surf.setPointerCapture(e.pointerId);
      this.sound.wake();
      const kind=e.button===2||e.altKey?'action':e.button===1||e.shiftKey?'pan':'aim';
      const n={x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,t:performance.now(),kind,moved:false,wasHidden:!this.visible,triggered:false};
      points.set(e.pointerId,n);
      if(points.size>1)points.forEach(x=>x.moved=true)
   });
   surf.addEventListener('pointermove',e=>{
      const p=points.get(e.pointerId);if(!p||!this.inLab||this.busy)return;
      let dx=e.clientX-p.x,dy=e.clientY-p.y;
      if(Math.hypot(e.clientX-p.ox,e.clientY-p.oy)>3.5)p.moved=true;
      const w=Math.min(innerWidth,innerHeight*1.61),h=Math.min(innerHeight,innerWidth*1.2);
      if(points.size===2){
         const q=[...points.values()].find(x=>x!==p);
         const r=Math.hypot(p.x-q.x,p.y-q.y),u=Math.hypot(e.clientX-q.x,e.clientY-q.y);
         if(r>9&&u>9)this.lab.zoom(Math.log(r/u));
         this.lab.drag(.5*dx/w,.5*dy/h,true)
      }else if(p.kind==='action'&&p.moved){
         if(!p.triggered&&this.lab.id===3&&!this.lab.action&&![2,3,4].includes(this.lab.point))this.pose(2);
         p.triggered=true;
         const x=BOUNDS(e.clientX/innerWidth),y=BOUNDS(e.clientY/innerHeight);
         const l=this.lab;
         switch(l.id){
           case 0:this.setSlide(1,Math.round(100*(1-y)));break;
           case 1:this.setSlide(0,Math.round(55*2**(3*x)));break;
           case 2:if(nowSec()-(this.lastFlare||0)>.41){this.lastFlare=nowSec();this.singleAction(x,y)}break;
           case 3:this.setSlide(1,BOUNDS((x-.18)*172,0,100));break;
           case 4:this.setSlide(0,BOUNDS(Math.round((x-.5)*512),-200,200));break;
           case 5:
            if(l.scenic){l.moor(x*VOYAGE);this.syncDeck();this.sessionUI();break}
            if(l.action)this.sound.stopPlaying();l.action=false;l.tour(35.21+17.47*x);this.syncDeck();break;
         }
      }else if(p.moved)this.lab.drag(dx/w,dy/h,p.kind==='pan');
      p.x=e.clientX;p.y=e.clientY;
      this.dirty=true;this.refineAt=nowSec()+.23
   });
   surf.addEventListener('pointercancel',e=>points.delete(e.pointerId));
   surf.addEventListener('lostpointercapture',e=>points.delete(e.pointerId));
   surf.addEventListener('pointerup',e=>{
      const p=points.get(e.pointerId);points.delete(e.pointerId);
      if(!p||p.moved||this.busy)return;
      if(this.locked&&!this.hold){this.wake();return}
      if(p.wasHidden&&!this.hold&&e.pointerType==='touch'){this.wake();return}
      if(this.inLab){
        const x=p.x/innerWidth,y=p.y/innerHeight;
        const ring=$('ripple');ring.classList.remove('pulse');
        ring.style.left=p.x+'px';ring.style.top=p.y+'px';void ring.offsetWidth;ring.classList.add('pulse');
        this.singleAction(x,y);
        if(!this.hold)this.wake();
      }else if(this.isRun){
        if(e.button===0)this.toggle();else this.wake()
      }
   });
 }
});
