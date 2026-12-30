/* Local darkroom. There is no screen, camera, microphone or network capture. */
'use strict';
const FORMATS={wide:'Wide',square:'Square'};
const DIMENSIONS={wide:[16,9],square:[1,1]};
function shotSize(choice,side){
 const [u,v]=DIMENSIONS[choice],sz=side/(choice==='square'?Math.sqrt(16/9):1);
 return [u,v].map(k=>2*Math.round(sz*k/(2*Math.max(u,v))))
}
function takeFile(url,name){
 const a=document.createElement('a');a.href=url;a.download=name;
 document.body.append(a);a.click();a.remove()
}
function optionsFor(options,key,sel){
 return '<div class="segments">'+Object.entries(options).map(([k,v])=>menuButton(key,v,k,String(sel)===k)).join('')+'</div>'
}
function clockStamp(){
 const d=new Date();
 return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate()),'-',pad(d.getHours()),pad(d.getMinutes()),pad(d.getSeconds())].join('')
}
async function smallImage(blob,w=360,h=201){
 const b=await createImageBitmap(blob),c=document.createElement('canvas');
 const g=c.getContext('2d',{alpha:false});
 const z=Math.min(w/b.width,h/b.height);
 c.width=Math.round(z*b.width);c.height=Math.round(z*b.height);
 g.imageSmoothingQuality='high';g.drawImage(b,0,0,c.width,c.height);b.close();
 return c.toDataURL('image/jpeg',.87)
}
Object.assign(Exhibition.prototype,{
 bindStudio(){
   this.bank=loadSetting('cameras',[]);if(!Array.isArray(this.bank))this.bank=[];
   this.printMode='wide';this.printW=3840;
   this.clipW=1920;this.fps=30;this.style='live';
   this.previewCache=null;this.audioOut=!!(window.AudioEncoder&&window.AudioData);
   Object.assign(this.handlers,{
     photoShape:k=>{this.printMode=k;this.studioPane()},
     stillPixels:k=>{this.printW=+k;this.studioPane()},
     clipPixels:k=>{this.clipW=+k;this.studioPane()},
     editFps:k=>{this.fps=+k;this.studioPane()},
     editMotion:k=>{this.style=k;this.studioPane()},
     saveStill:()=>this.makeOutput(),
     saveClip:()=>this.makeOutput(),
     favorite:()=>this.remember(),
     restore:k=>this.loadCamera(k),
     forget:k=>this.forget(k),
     clearOne:k=>this.confirmForget(k),
     record:()=>this.startHold(),
     previewClip:()=>this.previewLoop(),
     retryShot:()=>this.studioPane(),
     quitRender:()=>this.cancelRender(),
     takeFile:()=>this.exported&&takeFile(this.exported.url,this.exported.name),
     audience:()=>this.setClipAudio()
   })
 },
 async jobs(o,progress){
    const last=this.queue||Promise.resolve();
    const next=last.catch(()=>{}).then(async()=>{
        if(o.op==='clip'){
          const ids=new Set(o.path.map(([,x])=>x.id??(x.sec>=313?0:inHall(x.sec))));
          if(o.path.some(([,x])=>x.sec>312.46&&x.sec<313))ids.add(0);
          for(const id of ids)await this.hp.warm(id)
        }else{
           if(o.frame?.sec>312.46)await this.hp.warm(0);
           await this.hp.warm(o.frame.id??(o.frame.sec>=313?0:inHall(o.frame.sec)))
        }
        if(o.ticket&&o.ticket!==this.sheetId||o.abort?.aborted)return null;
        const {ticket,abort,...options}=o;
        return this.hp.output(options,progress)
    });
    this.queue=next.then(()=>{},()=>{});return next
 },
 readCurrent(){
    const id=this.chapter;
    const onFilm=this.isRun;
    if(onFilm&&this.onFilm&&this.activePart===0)return null;
    if(this.inLab){
       const stash=this.lab.snapshot();
       if(this.dialog&&this.parked?.was)stash.playing=true;
       return {id,stash,frame:this.lab.frame(),kind:'lab'}
    }else if(onFilm){
       const sec=BOUNDS(this.relative,0,LIMIT-.0001);
       return {id,sec,frame:{sec,clean:true},kind:'projection'}
    }
    return null
 },
 camera(){
   if(this.wait||this.hold||this.gpuFail)return;
   const point=this.readCurrent();
   if(!point)return toast('Choose a view in Volume II first.');
   this.point=point;this.clipMode=false;this.previewCache=null;
   this.studioPane()
 },
 clip(track){
   if(this.wait||this.hold||this.gpuFail)return;
   const point=track?.point||this.readCurrent();
   if(!point)return toast('Choose a view in Volume II first.');
   this.point=point;this.clipMode=true;
   this.memoryTrack=track?.path?track:null;
   this.previewCache=null;
   this.style=this.memoryTrack?'recorded':point.kind==='projection'?'live':'glide';
   this.studioPane()
 },
 studioPane(){
    const shot=this.point,clip=this.clipMode;
    const width=clip?this.clipW:this.printW;
    const [w,h]=shotSize(this.printMode,width);
    const res=clip?{1920:'HD',3840:'4K'}:
       (this.hp.mobile||this.hp.caps.max<8192?{1920:'HD',3840:'4K'}:{1920:'HD',3840:'4K',7680:'8K'});
    const tab=(name,o,act,pick)=>'<div class="setting"><h3>'+name+'</h3>'+optionsFor(o,act,pick)+'</div>';
    const audioOK='AudioEncoder' in window;
    const hasRecord=this.memoryTrack&&clip;
    let modes=hasRecord?{recorded:'Recorded',loop:'Orbit'}:shot.kind==='projection'?{live:'Original',loop:'Orbit'}:{live:'Fixed',glide:'Push in',loop:'Orbit'};
    const opt=tab('Format',FORMATS,'photoShape',this.printMode)+tab('Resolution',res,clip?'clipPixels':'stillPixels',width)+
       (clip?tab('Camera',modes,'editMotion',this.style)+tab('Frame rate',{30:'30',60:'60'},'editFps',this.fps)+
         '<div class="setting row"><div><h3>'+(shot.kind==='projection'?'Film audio':'Ambience and effects')+'</h3></div>'+
         '<button class="switch" role="switch" data-do="audience" aria-label="Clip audio" aria-checked="'+(audioOK&&this.audioOut)+'" '+(!audioOK?'disabled':'')+'><i></i></button></div>':'');
    const title=clip?'Create a clip':'Capture';
    const meta=clip?'8 s · MP4':'PNG';
    const extras=clip?(this.inLab?pill('record',hasRecord?'Record again':'Record moves','clip'):''):pill('favorite','Save view','bookmark');
    const hero='<section class="finder"><div class="contact">'+
       '<img id="proof" hidden alt="Current view"><span id="proofLoading" class="sigil">'+rosette()+'</span>'+
       (clip?'<button class="circle ico" id="trial" data-do="previewClip" title="Preview motion" aria-label="Preview motion">'+svg('play')+'</button>':'')+'</div>'+
       '<div class="row lower"><div>'+NAMES[shot.id]+'</div><small>'+w+' × '+h+' · '+meta+'</small></div>'+
       '<p class="note">'+(clip?(this.style==='loop'?'Freeze this moment and orbit the scene in a seamless loop.':this.style==='recorded'?'Replay your camera moves and interactions in the selected format.':'Press play to preview. Each frame renders without the controls when you export.'):'Capture this view without buttons or controls.')+'</p></section>';
    const body='<div class="darkroom">'+hero+'<div class="spec">'+opt+'</div></div><div class="bottomBtns">'+
       pill(clip?'saveClip':'saveStill',clip?'Export 8 s clip':'Save photo','download','',true)+extras+
       (!clip?pill('photos','Saved views','lens'):'')+'</div>';
    const turn=this.popup('studio',title,body,{caption:clip?'SHORT FILM':'PHOTOGRAPHY'});
    const state={id:turn,objectURL:'',preview:false,quit:false,request:null};
    this.proof=state;
    this.killSheet=()=>{
       state.quit=true;state.preview=false;
       if(state.objectURL)URL.revokeObjectURL(state.objectURL)
    };
    this.proofStill(state,shot.frame).catch(err=>{if(state.id===this.sheetId)this.handle(err)})
 },
 setClipAudio(){
   this.audioOut=!this.audioOut;
   document.querySelector('[data-do=audience]').setAttribute('aria-checked',String(this.audioOut))
 },
 async proofStill(state,frame,small=false){
    const [w,h]=shotSize(this.printMode,small?720:1056);
    const cache=this.previewCache;
    let data;
    if(!small&&cache?.w===w&&cache?.h===h)data=cache.data;
    else{
       const p=this.jobs({op:'print',w,h,ticket:state.id,fast:small,samples:small?1:5,frame});
       if(!small)state.request=p;
       data=await p
    }
    if(!data||this.sheetId!==state.id||state.quit||small&&!state.preview)return;
    if(!small){state.request=Promise.resolve(data);this.previewCache={w,h,data}}
    const img=$('proof');const url=URL.createObjectURL(data);
    if(state.objectURL)URL.revokeObjectURL(state.objectURL);
    state.objectURL=url;img.src=url;
    show(img);show($('proofLoading'),false);
    await img.decode().catch(()=>{})
 },
 async remember(){
    const st=this.proof;
    if(!st||this.dialog!=='studio'||st.added)return;
    st.added=true;
    if(this.bank.length>=24){toast('All 24 slots are full. Remove a view from Saved views first.');return}
    const data=await st.request;
    if(st.quit||!data)return;
    const img=await smallImage(data);
    if(st.quit)return;
    const rec={key:Date.now()+'',created:Date.now(),point:this.point,img,format:this.printMode};
    this.bank.unshift(rec);
    const saved=saveSetting('cameras',this.bank);
    toast(saved?'View saved · Press B to see your collection':'Saved for this visit only. This browser cannot keep views between visits.',3170);
    const b=document.querySelector('[data-do=favorite]');if(b){b.disabled=true;b.innerHTML=svg('check')+'Saved'}
 },
 photos(){
    const list=this.bank;
    let body='<p class="preface">This browser can remember up to 24 views, including your camera position and gallery settings.</p>';
    if(!list.length){
       body+='<div class="emptyRoom"><figure>'+svg('lens')+'</figure><h3>Keep a favorite view</h3><p>In Volume II, press C, choose a format, then select “Save view”.</p>'+pill('chooseHall','Start at the red sail','forward','0')+'</div>'
    }else{
      body+='<div class="memories">'+list.map(x=>{
        const h=GALLERIES[x.point?.id];if(!h||!/^\d+$/u.test(x.key))return '';
        const d=new Date(x.created),label=pad(d.getMonth()+1)+'/'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes());
        const url=x.img?.startsWith?.('data:image/jpeg;base64,')?escaped(x.img):coverArt(h.id);
        return '<div class="saved"><button data-do="restore" data-key="'+x.key+'"><img src="'+url+'" alt=""><span>'+h.name+'</span><time>'+label+'</time></button>'+
           iconButton('forget','close','Remove view',x.key)+'</div>'
      }).join('')+'</div>'
    }
    this.popup('photos','Saved views',body,{caption:list.length+' / 24'})
 },
 forget(k){
    const rec=this.bank.find(x=>x.key===k);if(!rec)return;
    this.popup('problem','Remove this view?','<p class="preface">This removes only your saved view of “'+NAMES[rec.point.id]+'”. Your downloaded photos and clips will stay on your device.</p><div class="bottomBtns">'+pill('photos','Keep','back','',true)+pill('clearOne','Remove','',k)+'</div>')
 },
 confirmForget(k){
    const i=this.bank.findIndex(x=>x.key===k);if(i<0)return;
    this.bank.splice(i,1);saveSetting('cameras',this.bank);this.photos()
 },
 loadCamera(k){
    const rec=this.bank.find(x=>x.key===k);
    if(!rec)return;
    const p=rec.point;
    this.printMode=FORMATS[rec.format]?rec.format:'wide';
    if(p.kind==='lab')return this.enter(p.id,p.stash);
    return this.projection(p.sec,false,false)
 },
 async outputPrint(i){
   const d=PRINTS[i];
   const [w,h]=shotSize('wide',3840);
   await this.processFile(d.name+'.png',{op:'print',frame:{sec:d.sec,clean:true,lens:d.lens},w,h,samples:32},i)
 },
 async makeOutput(){
   const clip=this.clipMode;
   const [w,h]=shotSize(this.printMode,clip?this.clipW:this.printW);
   const name=NAMES[this.point.id]+' · '+clockStamp()+(clip?'.mp4':'.png');
   const {frame}=this.point;
   if(clip){
      const path=this.makePath();
      await this.processFile(name,{op:'clip',frame,w,h,fps:this.fps,seconds:8,style:this.style,path,samples:this.clipW>2000?6:8})
   }else{
      await this.processFile(name,{op:'print',w,h,frame,samples:this.printW>=7680?8:28})
   }
 },
 cancelRender(){
    if(this.outputBusy){
       this.abortOutput?.abort();
       this.hp.abortOutput();outText($('jobLabel'),'Stopping…')
    }
 },
 async processFile(name,packet,index){
   if(this.outputBusy)return;
   this.outputBusy=true;
   const c=this.abortOutput=new AbortController(),abort=c.signal;
   const film=packet.op==='clip';
   const back=()=>{if(this.dialog==='working'&&this.outputBusy)return;if(index!==undefined)this.lightbox(index);else this.studioPane()};
   const t=this.popup('working',film?'Create a clip':'Rendering photo',
    '<div class="job"><span class="sigil">'+rosette()+'</span><p id="jobLabel">Preparing the scene</p><progress max="1" id="jobBar"></progress><small id="jobTime"></small>'+pill('quitRender','Cancel')+'</div>');
   let data,label='';
   try{
     const begin=nowSec();
     if(film&&this.audioOut){
       outText($('jobLabel'),'Mixing audio');
       try{packet.sound=await this.makeAudio(packet,abort)}
       catch(e){throw Error('Audio export failed. Turn off clip audio and try again. '+e.message)}
     }
     if(abort.aborted){this.outputBusy=false;back();return}
     outText($('jobLabel'),film?'Rendering frame 1':'Rendering in high detail');
     data=await this.jobs({...packet,ticket:t,abort},(n,total)=>{
        if(this.sheetId!==t||abort.aborted)return;
        $('jobBar').value=n/total;
        const left=Math.ceil((nowSec()-begin)/n*(total-n));
        outText($('jobLabel'),'Frame '+n+' / '+total);
        if(n>6)outText($('jobTime'),left>0?'About '+timeCode(left)+' left':'Finishing MP4')
     })
   }catch(err){
      label=err.message==='avc-not-supported'?'No H.264 encoder is available. Try a smaller size or the latest version of Edge.':err.message
   }finally{
      this.outputBusy=false;this.abortOutput=null
   }
   if(this.sheetId!==t)return;
   if(abort.aborted||!data){
      back();if(label&&!abort.aborted)toast(label,5200);return
   }
   const url=URL.createObjectURL(data);
   this.exported={url,name};
   const detail=packet.w+' × '+packet.h+' '+(film?packet.fps+' FPS '+(packet.sound?'Stereo':'Silent'):'PNG')+' '+(data.size/1048576).toFixed(1)+' MB';
   this.popup('savedFile',film?'Clip ready':'Photo ready',
        '<div class="encoded">'+(film?'<video src="'+url+'" id="madeClip" controls playsinline></video>':'<img src="'+url+'" alt="Finished photo">')+'</div><p class="note">'+detail+'</p>'+
        '<div class="bottomBtns">'+pill('takeFile','Save again','download','',true)+(index!==undefined?pill('printShow','Back to Prints','back',index):pill('retryShot','Back to camera','back'))+'</div>');
   this.killSheet=()=>{if($('madeClip'))$('madeClip').pause();URL.revokeObjectURL(url);this.exported=null};
   if($('madeClip')){$('madeClip').muted=this.sound.mute;$('madeClip').volume=this.sound.volume}
   takeFile(url,name)
 }
});
