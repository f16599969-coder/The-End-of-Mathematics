/* Message interface shared by the private drawing thread and the inline fallback.
   A single frame in flight. Paint into an unbound surface, then hand the complete image to the client. */
'use strict';
function projection(post){
 let eng,canvas,failed=false,job=null;
 const warm=new Set(),lit=new Set();
 const send=(op,data={},transfer=[])=>post({op,...data},transfer);
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const fatal=e=>{
    if(failed)return;
    failed=true;
    send('failure',{reason:String(e?.message||e).slice(0,540)})
 };
 function build(i){
   if(!warm.has(i)){
     eng.prewarm(i);
     warm.add(i)
   }
 }
 function start(surface){
   canvas=surface||new OffscreenCanvas(64,36);
   canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();fatal(Error('Graphics context lost'))
   });
   eng=Atelier.create(canvas,{preserve:!!surface});
   eng.resize(640,360);
   send('ready',{caps:eng.caps})
 }
 const scene=o=>{
   const {sec,...args}=o;
   return sec==null?args:{...Atelier.direction.frame(sec),...args}
 };
 function paint(m){
   if(job){send('skip',{key:m.key});return}
   const begin=performance.now(),{key,w,h}=m;
   const o=scene(m.frame);
   build(o.id);
   if(o.match)build(0);
   eng.resize(w,h);
   if(o.id===6){
      if(o.refined)eng.prepare(6).populate(eng,o.t,true);else eng.prepare(6).visit(eng,o)
   }
   eng.render(o);
   const bitmap=canvas.transferToImageBitmap?.();
   if(eng.gl.isContextLost())throw Error('Graphics device unavailable');
   send('frame',{key,w,h,bitmap,took:performance.now()-begin},bitmap?[bitmap]:[]);
 }
 async function preload(m){
    const before=performance.now();
    build(m.id);
    while(!failed&&!eng.runnable(m.id)){
      if(performance.now()-before>95000)throw Error('Shader timed out');
      await sleep(19)
    }
    if(!failed&&!lit.has(m.id)&&!job){
       // D3D links some vertex-layout variants (and night textures) at first use.
       // Light each stage once, before the soundtrack begins. No film frame is lost.
       const gl=eng.gl;
       const [id,t]=[m.id,[11.85,35.42,4.65,24.2,43.09,30.1][m.id]];
       if(id===6){
          eng.prepare(6).populate(eng,4.62);
          eng.render({id,t:4.62,samples:1,quality:2,params:[1,0,-1,0]})
       }else eng.render({id,t,samples:1,quality:2,clean:true});
       const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
       gl.flush();
       if(fence){
         while(!failed&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
           if(performance.now()-before>95000)throw Error('Scene timed out');
           await sleep(6)
         }
         gl.deleteSync(fence)
       }
       lit.add(m.id)
    }
    if(!failed)send('warm',{id:m.id,took:performance.now()-before})
 }
 return async m=>{
   try{
     if(failed)return;
     switch(m.op){
       case 'start':start(m.surface);break;
       case 'preload':await preload(m);break;
       case 'frame':paint(m);break;
       case 'stop':if(job)job.abort();break;
       case 'print':case 'clip':await output(m);break;
     }
   }catch(e){fatal(e)}
 };
 async function output(m){
   if(job)throw Error('An export is in progress');
   job=new AbortController();
   const signal=job.signal;
   try{
      const {w,h,key}=m;
      if(Math.max(w,h)>eng.caps.max)throw Error('Image size exceeds GPU limits');
      const frame=scene(m.frame);
      let data;
      if(m.op==='print'){
        eng.resize(w,h);
        if(frame.id===6)eng.prepare(6).populate(eng,frame.t,true);
        eng.render({...frame,quality:2,samples:m.samples||16});
        if(eng.gl.getError()!==0)throw Error('Insufficient graphics memory. Choose a smaller size.');
        const type=m.fast?'image/jpeg':'image/png';
        data=canvas.convertToBlob?await canvas.convertToBlob({type,quality:.89}):await new Promise(r=>canvas.toBlob(r,type,.89));
      }else{
        const frameAt=planRoute(m);
        data=await Atelier.movie.encode({...m,eng,signal,scene:frame,path:p=>scene(frameAt(p)),progress:(n,total)=>send('progress',{key,n,total})});
      }
      if(!data?.size)throw Error('Could not create image');
      if(signal.aborted)send('cancelled',{key});else send('file',{key,data});
   }catch(e){
      if(signal.aborted)send('cancelled',{key:m.key});
      else send('rejected',{key:m.key,reason:String(e?.message||e).slice(0,288)});
   }finally{job=null}
 }
}
if(!globalThis.document){
 const onPacket=projection((d,a)=>globalThis.postMessage(d,a));
 globalThis.onmessage=e=>onPacket(e.data);
}