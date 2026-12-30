'use strict';
const atlases=JSON.parse($('atlases').textContent);
const fileFor=i=>'prints/'+String(i+1).padStart(2,'0')+'.jpg';
const iconButton=(act,glyph,txt,key='')=>'<button class="ico" data-do="'+act+'" data-key="'+key+'" aria-label="'+txt+'" title="'+txt+'">'+svg(glyph)+'</button>';
const pill=(act,txt,icon='',k='',strong=false)=>'<button type="button" class="pill'+(strong?' bright':'')+'" data-do="'+act+'" data-key="'+k+'">'+(icon?svg(icon):'')+txt+'</button>';
const menuButton=(act,txt,v,chosen)=>'<button data-do="'+act+'" data-key="'+v+'" aria-pressed="'+!!chosen+'">'+txt+'</button>';
function atlasTile(el,k,j){
   if(!el)return;
   if(!atlases[k]){
     el.style.backgroundImage='url('+coverArt(BOUNDS(inHall(j*2),0,5))+')';el.style.backgroundSize='cover';el.style.backgroundPosition='50% 50%';return
   }
   const cols=k===2?7:14,rows=k===2?2:12;
   j=BOUNDS(j,0,rows*cols-1);
   if(+el.dataset.atlas!==k){
      el.dataset.atlas=k;el.style.backgroundImage='url('+atlases[k]+')';el.style.backgroundSize=cols*100+'% '+rows*100+'%';
      el.style.backgroundRepeat='no-repeat'
   }
   el.style.backgroundPosition=(j%cols)*100/(cols-1)+'% '+Math.floor(j/cols)*100/(rows-1)+'%';
   el.classList.add('ready')
}
Object.assign(Exhibition.prototype,{
 bindSheets(){
   const d=$('panel');
   d.addEventListener('cancel',e=>{e.preventDefault();this.closeDialog()});
   d.addEventListener('click',e=>{
      if(e.target===d){
         const box=d.getBoundingClientRect();
         if(e.clientX<box.left||e.clientY<box.top||e.clientX>=box.right||e.clientY>=box.bottom)this.closeDialog()
      }
   });
   Object.assign(this.handlers,{
      openChapter:id=>{
        const t=+id,was=this.parked?.was;
        this.closeDialog(false);this.seek(BOUNDS(t+(was?.001:1.023),0,this.length-.1));
        if(was)this.play();else this.pause()
      },
      chooseHall:i=>this.inArcade?this.crossDoor(+i):this.enter(+i,null,this.backTarget?.mode==='arcade'?this.backTarget:undefined),
      selectSpeed:x=>{this.setRate(+x);this.settings()},
      changeQuality:x=>{this.hp.quality=this.grade=x;this.hp.measure();saveSetting('grade',x);this.settings();this.dirty=true},
      switchRun:()=>{
        const t=this.relative,was=this.parked?.was??true;
        if(this.onFilm)return this.projection(t,false,was);
        return this.cinema(1,t,false,was)
      },
      unit:i=>this.cinema(+i),
      fromTop:()=>this.projection(0,false),
      hints:i=>this.guide(i),
      printShow:i=>this.lightbox(+i),
      printStep:i=>this.pagePrint(+i),
      printPose:i=>this.visitPrint(+i),
      printSave:i=>this.savePrint(+i),
      printView:()=>this.toggleZoom(),
      chart:()=>seaChart(this),
      inspect:i=>this.info(+i),
      know:i=>this.enter(+i),
      series:()=>this.cinema(2),
      goStart:()=>this.home()
   })
 },
 showThumbnail(ch){atlasTile($('peek'),ch.part,Math.min(167,Math.floor(ch.t*.5)))},
 popup(name,title,body,opt={}){
    const p=$('panel');
    this.killSheet?.();
    this.killSheet=null;
    if(!p.open){
       this.parked={was:this.hasPicture&&!this.paused,hidden:!this.visible,pass:this.pass};
       this.keys.clear();this.positions.clear();this.pier?.touches.clear();
       if(this.parked.was)this.pause();
       if(this.inLab&&this.sound.bed)this.sound.duck()
    }
    this.dialog=name;
    this.sheetId=(this.sheetId||0)+1;
    toast('');
    p.className=opt.className||name;
    const nav=opt.back?iconButton(opt.back,'back','Back'):''; 
    const cap=opt.caption?'<span class="cap">'+opt.caption+'</span>':'';
    const right=opt.actions||'';
    $('inside').innerHTML='<div class="sheetTitle">'+nav+'<div><h2 id="modalTitle">'+title+'</h2>'+cap+'</div><div class="sheetActions">'+right+iconButton('close','close','Close')+'</div></div><div class="sheetBody">'+body+'</div>';
    p.scrollTop=0;
    if(!p.open)p.showModal();
    p.focus({preventScroll:true});
    $$('.sheetBody input[type=range][data-unit]',p).forEach(x=>updateRange(x));
    return this.sheetId
 },
 closeDialog(resume=true){
   if(!$('panel').open&&!this.dialog)return;
   if(this.outputBusy&&resume){this.cancelRender?.();return}
   this.killSheet?.();this.killSheet=null;
   this.sheetId++;
   toast('');
   $('panel').close();this.dialog='';$('inside').replaceChildren();
   const parked=this.parked;this.parked=null;this.prevTime=0;
   if(this.inLab&&this.sound.bed)this.sound.bed.av=null;
   if(resume&&parked?.pass===this.pass){
      if(parked.was)this.play();else this.wake();
      if(parked.hidden&&this.isRun)this.wake(false);
      this.dirty=true;this.stamped=false;this.refineAt=nowSec()+.198
   }
 },
 chapters(){
   const inWorld=this.inLab||this.inArcade;
   const tile=(name,img,key,tag,start,selected,action)=>'<button class="chapter" data-do="'+action+'" data-key="'+key+'"'+(selected?' aria-current="true"':'')+'>'+
     '<span class="thumb" '+img+'><b>'+svg(action==='openChapter'?'play':'hand')+'</b></span><span><small>'+tag+'</small>'+name+(start?'<time>'+start+'</time>':'')+'</span></button>';
   let body='';
   if(this.onFilm&&this.movieMode!==1){
      body+='<h3 class="label">Volume I</h3><div class="tiles eight">'+FIRST_TIMES.map((s,i)=>tile(FIRST_NAMES[i],'data-shot="'+(s+(i===7?52:8))+'"',s,i<6?pad(i+1):i===6?'Special':'Encore',timeCode(s),this.activePart===0&&i===this.atChapter(this.pos).id,'openChapter')).join('')+'</div>';
   }
   if(!this.onFilm||this.movieMode>0){
      const add=this.onFilm&&this.movieMode===2?LIMIT:0;
      if(add)body+='<h3 class="label">Volume II</h3>';
      body+='<div class="tiles">'+GALLERIES.map(({id,name,start,no})=>tile(name,'data-thumb="'+id+'"',inWorld?id:start+add,no,inWorld?'':timeCode(start+add),this.chapter===id&&(!this.onFilm||this.activePart===1),inWorld?'chooseHall':'openChapter')).join('')+'</div>';
   }
   const both=this.onFilm&&this.movieMode===2;
   if(both)body='<div class="parallel"><section>'+body.replace('<h3 class="label">Volume II','</section><section><h3 class="label">Volume II')+'</section></div>';
   this.popup('chapters',inWorld?'Choose a gallery':'Chapters',body,{caption:both?'Both volumes · 11:12':this.onFilm?'4K · 60 FPS':'VOL. II',className:both?'chapters reels':undefined});
   $$('[data-thumb]',$('panel')).forEach(el=>{el.style.backgroundImage='url('+coverArt(+el.dataset.thumb)+')'});
   $$('[data-shot]',$('panel')).forEach(el=>atlasTile(el,0,Math.floor(+el.dataset.shot/2)))
 },
 map(){
    const l=this.lab;
    const title='Stops along the loop';
    let t='<p class="preface">Choose a stop or take a two-minute flight over the sea.</p><div class="sailIntro">'+pill('voyage',l.scenic?'Restart tour <small>02:00</small>':'Slow tour <small>02:00</small>','play','',true)+'<span>Click to pause · Drag to look around · H hides labels</span></div><div class="stops">';
    t+=STATIONS.map(([label,sec,id],i)=>'<button class="station" data-do="station" data-key="'+i+'" '+(Math.abs(l.t-sec)<.011?'aria-current="true"':'')+'><span class="thumb"></span><span>'+label+'<small>'+pad(id)+'</small></span></button>').join('')+'</div>';
    this.popup('map',title,t,{caption:'Route map',actions:pill('chart','Full map','compass')});
    $$('.station .thumb').forEach((el,i)=>atlasTile(el,2,i))
 },
 settings(){
   const speed=[.5,.75,1,1.25,1.5];
   let body='<div class="setting">'+rangeMarkup('volume','Volume',Math.round(this.sound.volume*100),0,100,1,'%')+'</div>';
   if(this.isRun)body+='<div class="setting"><h3>Playback speed</h3><div class="segments">'+speed.map(n=>menuButton('selectSpeed',n+'×',n,this.rate===n)).join('')+'</div></div>';
   if(!this.onFilm)body+='<div class="setting"><h3>Live quality</h3><div class="segments">'+Object.entries(QL).map(([key,v])=>menuButton('changeQuality',v,key,this.grade===key)).join('')+'</div>'+
     '<p class="note">'+({auto:'Adjusts resolution and sampling to match your GPU. Pause to bring out finer details.',eco:'Lowers resolution and draws fewer particles to save power.',native:'Matches your screen up to 3840 × 2160.',ultra:'Takes extra samples per frame for fine lines and reflections on metal.'})[this.grade]+'</p></div>';
   if(this.onFilm||this.mode==='projection'){
      body+='<div class="setting row"><div><h3>Loop</h3><p class="note">Return to the red sail at the start.</p></div><button id="replaySwitch" class="switch" role="switch" aria-label="Loop" aria-checked="'+this.loop+'"><i></i></button></div>';
      if(!(this.onFilm&&this.movieMode!==1)&&!this.gpuFail)body+='<div class="bottomBtns">'+pill('switchRun',this.onFilm?'Switch to live screening':'Switch to 4K film',this.onFilm?'spark':'movie')+'</div>'
   }
   if(this.inLab)body+='<div class="bottomBtns">'+pill('photos','Saved views','bookmark')+pill('prints','Prints','gallery')+'</div>';
   this.popup('settings','Settings',body);
   $('volume').addEventListener('input',e=>{updateRange(e.target);this.setSound(+e.target.value/100,+e.target.value===0)});
   $('replaySwitch')?.addEventListener('click',e=>{this.loops();e.currentTarget.setAttribute('aria-checked',String(this.loop))})
 },
 unavailable(t,err){
    if(!this.gpuFail)return;
    this.popup('problem','Live screening interrupted','<p class="preface">Turn on graphics acceleration in Microsoft Edge or Chrome, then reopen this page. You can also switch to the film at the same point if the video is available.</p>'+
       '<div class="bottomBtns">'+pill('film','Open 4K film','movie','',true)+pill('retry','Try again','reset')+'</div>')
 },
 missing(i,t,err){this.forgetFilm();this.offerFilm(t,true,true,true)}
});
