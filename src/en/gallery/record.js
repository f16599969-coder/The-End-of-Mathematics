/* The visitor records camera and parameter values, not the desktop.
   All outputs are rerendered later with a fixed clock. */
'use strict';
async function aac(audio,signal){
 const config={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:192000};
 if(!globalThis.AudioEncoder||!globalThis.AudioData||!(await AudioEncoder.isConfigSupported(config)).supported)throw Error('This device cannot encode AAC audio.');
 let description=null,fail,frames=[];
 const writer=new AudioEncoder({
    output:(chunk,hints)=>{
       if(hints?.decoderConfig?.description)description=new Uint8Array(hints.decoderConfig.description);
       const row=new Uint8Array(chunk.byteLength);chunk.copyTo(row);frames.push(row)
    },
    error:e=>fail=e
 });
 const [l,r]=[0,1].map(i=>audio.getChannelData(i)),n=audio.length/1024;
 if(!Number.isInteger(n))throw Error('Audio duration must match a whole number of frames.');
 try{
    writer.configure(config);
    for(let i=0;i<n;i++){
      if(signal.aborted)throw new DOMException('Cancel','AbortError');
      while(writer.encodeQueueSize>39&&!fail)await later(3);
      if(fail)throw fail;
      const p=i*1024,a=new Float32Array(2048);
      a.set(l.subarray(p,p+1024));a.set(r.subarray(p,p+1024),1024);
      const packet=new AudioData({format:'f32-planar',numberOfChannels:2,numberOfFrames:1024,sampleRate:48000,timestamp:Math.round(p*1e6/48000),data:a});
      try{writer.encode(packet)}finally{packet.close()}
    }
    await writer.flush();
    if(fail)throw fail;
    if(!description||frames.length<n)throw Error('Audio encoding did not finish.');
    if(frames.length>n)frames=frames.slice(frames.length-n);
    return {description,frames}
 }finally{if(writer.state!=='closed')writer.close()}
}
Object.assign(Exhibition.prototype,{
 makePath(){
    const d=this.point;
    if(this.style==='recorded'&&this.memoryTrack)return this.memoryTrack.path;
    if(this.style==='loop')return [[0,copyObj(d.frame)],[8,copyObj(d.frame)]];
    const path=[];
    let l;
    if(d.kind==='lab'){l=new Living(d.id,d.stash);l.playing=true}
    for(let i=0;i<=8*60;i++){
       let t=i/60;
       if(l){
         if(i)l.update(1/60,null,false);
         path.push([t,l.frame()])
       }else path.push([t,{sec:(d.sec+t)%LIMIT,clean:true}])
    }
    return path
 },
 async makeAudio(packet,signal){
    const scene=this.point,a=this.sound;
    const c=new OfflineAudioContext(2,48000*8,48000);
    const final=sourceGain(c,c.destination,1);
    final.gain.setValueAtTime(0,0);final.gain.linearRampToValueAtTime(.96,.058);
    final.gain.setValueAtTime(.96,7.748);final.gain.linearRampToValueAtTime(0,7.999);
    if(scene.kind==='projection'){
      const music=await a.load('track');if(!music)throw Error('Film audio is unavailable.');
      excerpt(c,final,music,0,scene.sec,8,.97,.018,.21,0,1,LIMIT)
    }else{
      const track=this.style==='recorded'?this.memoryTrack:null;
      const d=scene.stash,fx=fxBus(c,final);
      const buf=await a.load('effects');if(!buf)throw Error('Ambient audio is unavailable.');
      const acts=track?.acts??(d.action&&!d.scenic&&this.style!=='loop'?[{at:0,t:d.t,rate:d.follow}]:[]);
      const [off,len]=SPOTS[scene.id];
      if(d.scenic)renderCrossing(c,fx,buf,d.trip,this.style==='loop',!!track);
      else excerpt(c,fx,buf,0,off+(d.life%len+len)%len,8,acts.length?.49:1.1,.02,.11,0,1,[off,off+len]);
      if(acts.length){
         const music=await a.load('track');if(!music)throw Error('Film audio is unavailable.');
         const r=GALLERIES[scene.id];
         for(let action of acts){
            const duration=Math.min(8,action.end??8,action.at+(r.part[1]-action.t)/action.rate)-action.at;
            if(duration>.031)excerpt(c,final,music,action.at,r.start+action.t,duration,.83,.088,.21,0,action.rate)
         }
      }
      for(const event of track?.taps||[]){
        const {at,id,value,gain,pan}=event;
        if(at>=0&&at<7.99)hitSpot(c,fx,buf,at,id,value,gain,pan)
      }
    }
    const audio=await c.startRendering();
    if(signal.aborted)return;
    return aac(audio,signal)
 },
 async previewLoop(){
    const state=this.proof;if(!state)return;
    const button=$('trial');
    const finish=()=>{
       state.preview=false;
       if(this.sheetId!==state.id)return;
       replaceIcon(button,'play');titleButton(button,'Preview motion');
       this.proofStill(state,this.point.frame).catch(e=>this.handle(e))
    };
    if(state.preview){finish();return}
    state.preview=true;
    const run=state.previewNo=(state.previewNo||0)+1;
    replaceIcon(button,'pause');titleButton(button,'Stop preview');
    const trajectory=planRoute({path:this.makePath(),style:this.style});
    const start=nowSec();
    try{
      while(state.preview&&this.sheetId===state.id&&run===state.previewNo){
        const t=(nowSec()-start)/8;
        if(t>=1)break;
        const next=trajectory(t);
        await this.proofStill(state,next,true);await later(17)
      }
    }finally{if(state.preview&&state.previewNo===run)finish()}
 },
 startHold(){
    if(!this.inLab||this.hold)return;
    this.closeDialog(true);
    this.sound.wake();
    this.hold={at:nowSec()+2,previous:this.panelOn,recording:false,wasShowing:this.visible};
    this.sound.onTap=e=>{
      const h=this.hold;
      if(h?.recording&&h.taps.length<118)h.taps.push({...e,at:nowSec()-h.at})
    };
    outText($('held'),'Recording in 2 s');show($('held'));
    this.setPanel(false);this.wake(false,true);
    this.lab.playing=true;this.syncDeck()
 },
 holding(now){
    const h=this.hold;if(!h||!this.inLab)return;
    const t=now-h.at;
    if(t<0){outText($('held'),'Recording in '+Math.ceil(-t)+' s');return}
    const l=this.lab;
    if(!h.recording){
       h.at=now;h.recording=true;h.point=this.readCurrent();
       h.taps=[];h.acts=[];h.path=[];h.wasAction=false;
       if(l.action&&!l.scenic&&l.playing){h.acts.push({at:0,t:l.t,rate:l.follow});h.wasAction=true}
       h.path.push([0,l.frame()])
    }else{
       const active=l.action&&!l.scenic&&l.playing;
       if(h.wasAction&&!active&&h.acts.length)h.acts.at(-1).end=BOUNDS(t,0,8);
       else if(!h.wasAction&&active)h.acts.push({at:BOUNDS(t,0,8),t:l.t,rate:l.follow});
       h.wasAction=active;
       if(t>=8||t-h.path.at(-1)[0]>=1/125)h.path.push([BOUNDS(t,0,8),l.frame()])
    }
    outText($('held'),'Recording · '+Math.max(0,8-t).toFixed(1)+' s');
    if(t>=8)this.stopHold(true)
 },
 stopHold(keep){
    const h=this.hold;if(!h)return;
    this.hold=null;this.sound.onTap=null;show($('held'),false);
    this.setPanel(h.previous);this.wake(h.wasShowing);
    if(!keep||!h.recording||h.path.length<2){
       toast('Recording canceled',1200);return
    }
    if(h.path.at(-1)[0]<8){
       const last=h.path.at(-1)[1];h.path.push([8,last]);
       if(h.wasAction&&h.acts.length)h.acts.at(-1).end=BOUNDS(nowSec()-h.at,0,8)
    }
    this.clip(h)
 }
});
