/* Small in-memory, MP4 writer for the gallery's constant-rate AVC and optional stereo AAC.
   Samples are length-prefixed AVC. One mdat box with a front-loaded index. All work is local. */
Atelier.movie=(()=>{
 const join=(...views)=>{
    const v=new Uint8Array(views.reduce((n,a)=>n+a.byteLength,0));
    let pos=0;for(const a of views){v.set(a,pos);pos+=a.byteLength}return v
 };
 const u8=(...a)=>new Uint8Array(a);
 const u16=(...a)=>new Uint8Array(a.flatMap(n=>[n>>>8,n]));
 const u32=(...a)=>new Uint8Array(a.flatMap(n=>[n>>>24,n>>>16,n>>>8,n]));
 const str=s=>new TextEncoder().encode(s);
 const box=(k,...data)=>join(u32(8+data.reduce((n,a)=>n+a.byteLength,0)),str(k),...data);
 const full=(k,flags,...data)=>box(k,u32(flags),...data);
 const matrix=u32(65536,0,0,0,65536,0,0,0,1073741824);
 function mux(frames,keys,desc,width,height,fps,cs,sound){
   const count=frames.length;
   const scale=fps*1000,duration=count*1000;
   const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41'));
   const mvhd=full('mvhd',0,u32(0,0,scale,duration,65536),u16(256,0),u32(0,0),matrix,u32(0,0,0,0,0,0,sound?3:2));
   const tkhd=full('tkhd',7,u32(0,0,1,0,duration,0,0),u16(0,0,0,0),matrix,u32(width*65536,height*65536));
   const mdhd=full('mdhd',0,u32(0,0,scale,duration),u16(0x55c4,0));
   const hdlr=full('hdlr',0,u32(0),str('vide'),u32(0,0,0),str('Digital Museum'),u8(0));
   const vmhd=full('vmhd',1,u16(0,0,0,0));
   const dinf=box('dinf',full('dref',0,u32(1),full('url ',1)));
   const indices={bt709:1,bt470bg:5,smpte170m:6,'iec61966-2-1':13,bt2020:9};
   const colr=box('colr',str('nclx'),u16(indices[cs?.primaries]||1,indices[cs?.transfer]||1,indices[cs?.matrix]||1),u8(cs?.fullRange?128:0));
   const encoder=join(u8(11),str('Atelier AVC'),new Uint8Array(20));
   const avc1=box('avc1',u32(0),u16(0,1),u32(0,0,0,0),u16(width,height),u32(72<<16,72<<16,0),u16(1),encoder,u16(24,65535),box('avcC',desc),box('pasp',u32(1,1)),colr);
   const stsd=full('stsd',0,u32(1),avc1);
   const stts=full('stts',0,u32(1,count,1000));
   const stss=full('stss',0,u32(keys.length,...keys));
   const stsz=full('stsz',0,u32(0,count,...frames.map(f=>f.byteLength)));
   // Half-second, interleaved media chunks. Keep both tracks in the same short
   // read window when a local player seeks, including non-integral AAC boundaries.
   const tracks=[{rows:frames,offsets:[],layout:[]}];
   if(sound){
     if(sound.frames.length*1024!==48000*count/fps)throw Error('Unexpected soundtrack length');
     tracks.push({rows:sound.frames,offsets:[],layout:[]})
   }
   const payload=[],parts=Math.ceil(count*2/fps);
   let bytes=0;
   for(let i=0;i<parts;i++)for(const t of tracks){
     const j=Math.round(t.rows.length*i/parts),k=Math.round(t.rows.length*(i+1)/parts);
     if(t.layout.at(-2)!==k-j)t.layout.push(i+1,k-j,1);
     t.offsets.push(bytes);
     for(let p=j;p<k;p++){payload.push(t.rows[p]);bytes+=t.rows[p].byteLength}
   }
   function chunkBoxes(track,base){
     const t=tracks[track];
     return [full('stsc',0,u32(t.layout.length/3,...t.layout)),full('stco',0,u32(t.offsets.length,...t.offsets.map(v=>v+base)))];
   }
   function audioTrack(base){
     const samples=sound.frames;
     const tk=full('tkhd',7,u32(0,0,2,0,duration,0,0),u16(0,0,256,0),matrix,u32(0,0));
     const md=full('mdhd',0,u32(0,0,48000,samples.length*1024),u16(0x55c4,0));
     const hd=full('hdlr',0,u32(0),str('soun'),u32(0,0,0),str('Gallery Stereo'),u8(0));
     const group=(tag,...rows)=>{
       const body=join(...rows);if(body.byteLength>127)throw Error('Unsupported AAC configuration');
       return join(u8(tag,body.byteLength),body)
     };
     const es=full('esds',0,group(3,u16(2),u8(0),group(4,u8(0x40,0x15,0,0x20,0),u32(320000,192000),group(5,sound.description)),group(6,u8(2))));
     const mp4a=box('mp4a',u32(0),u16(0,1),u32(0,0),u16(2,16,0,0),u32(48000*65536),es);
     const sd=full('stsd',0,u32(1),mp4a);
     const sz=full('stsz',0,u32(0,samples.length,...samples.map(x=>x.byteLength)));
     const ts=full('stts',0,u32(1,samples.length,1024));
     const [sc,co]=chunkBoxes(1,base);
     const media=box('minf',full('smhd',0,u16(0,0)),dinf,box('stbl',sd,ts,sc,sz,co));
     return box('trak',tk,box('mdia',md,hd,media))
   }
   function header(offset){
     const [stsc,stco]=chunkBoxes(0,offset);
     const stbl=box('stbl',stsd,stts,stss,stsc,stsz,stco);
     const minf=box('minf',vmhd,dinf,stbl);
     const mdia=box('mdia',mdhd,hdlr,minf);
     const items=[mvhd,box('trak',tkhd,mdia)];
     if(sound)items.push(audioTrack(offset));
     return box('moov',...items)
   }
   const moov=header(ftyp.byteLength+header(0).byteLength+8);
   return new Blob([ftyp,moov,u32(8+bytes),str('mdat'),...payload],{type:'video/mp4'});
 }
 // A complete camera revolution in phase space. All animated coordinates and their first
 // derivatives agree at the seam, even if the scene is frozen on a hand interaction.
 function pose(o,phase,style=0,seconds=8,tempo=1){
   const {sin,cos,PI,min,max}=Math;
   const a=2*PI*phase,s=sin(a),j=.5-.5*cos(a),k=sin(2*a);
   const l=[...o.lens],id=o.id;
   const strength=min(1.05,max(.28,l[2]));
   const swing=[.066,.252,.48,.516,.152,.331][id]*strength;
   const rise=[.069,.152,.204,.208,.113,.174][id]*strength;
   const dr=[1.518,1.62,2.387,1.995,2.6,1.62][id];
   let t=o.t;
   if(style===0){
     l[0]+=swing*(.85*s+.13*k);
     l[1]+=rise*(.87*j-.21*k);
     l[2]*=1.-.068*j-.012*k;
     l[3]+=.027*s;
     t+=dr*j;
   }else if(style===1){
     l[0]+=swing*1.61*s;
     l[1]+=rise*(1.04*j-.24*k);
     l[2]*=1.-.122*j;
     l[3]+=.031*k;
   }else if(style===3){
     const u=phase-Math.floor(phase);
     const smooth=(x,y)=>{
       const z=max(0,min(1,(u-x)/(y-x)));
       return z*z*(3-2*z)
     };
     const pressure=smooth(.042,.446)*(1.-smooth(.58,.96));
     const mouse=[...(o.mouse||[0,0,0,0])];
     const weight=mouse[2],other=weight>.419?0:1;
     mouse[2]+=pressure*(other-weight);
     mouse[0]=mouse[0]*(1.-.68*j)+(.196*s+.073*k);
     mouse[1]=mouse[1]*(1.-.68*j)+(.091*j-.113*k);
     l[0]+=swing*.58*s;l[1]+=rise*(.34*j+.29*s);
     l[2]*=1.+.034*j;l[3]+=.017*k;
     t+=dr*.89*j+.152*k;
     const walk=[...(o.walk||[0,0,0])];
     if(id===0&&o.mode===Atelier.rooms[0]?.feature?.mode)walk[2]+=1.397*j;
     return {...o,t,lens:l,mouse,walk,visibility:1};
   }else{
     // This option makes a linear, non-looping eight-second shot from the current instant.
     const x=max(0,min(1,phase)),e=x*x*(3-2*x);
     t+=seconds*x*tempo;
     l[0]+=swing*e*.54;l[1]+=rise*.34*sin(x*PI);
     l[2]*=1.-.153*e;l[3]+=.053*sin(x*PI);
   }
   return {...o,t,lens:l,visibility:1};
 }
 async function config(w,h,fps){
   if(!(globalThis.isSecureContext&&globalThis.VideoEncoder&&globalThis.VideoFrame))return null;
   const pixels=w*h;
   const high=pixels>2100000;
   const key=high?(fps>30?'34':'33'):'2a';
   const bitrate=Math.min(96000000,Math.ceil(pixels*8.7*(fps===60?1.39:1)/1000000)*1000000);
   for(const codec of ['avc1.6400'+key,'avc1.4d00'+key,'avc1.4200'+key]){
    for(const acceleration of ['prefer-hardware','no-preference']){
     const opt={codec,width:w,height:h,bitrate,framerate:fps,latencyMode:'quality',
        hardwareAcceleration:acceleration,avc:{format:'avc'}};
     try{if((await VideoEncoder.isConfigSupported(opt)).supported)return opt}catch{}
    }
   }
   return null;
 }
 async function encode({eng,w,h,fps=30,seconds=8,style=0,tempo=1,scene,signal,progress=()=>{},samples,path,sound}){
   const opt=await config(w,h,fps);
   if(!opt)throw Error('avc-not-supported');
   const frames=[],keys=[],count=fps*seconds;
   let desc,cs,exception=null,last=0;
   const timestamp=i=>Math.round(i*1e6/fps);
   const encoder=new VideoEncoder({
     output(chunk,meta){
       if(signal?.aborted)return;
       if(meta?.decoderConfig?.description){
         desc=new Uint8Array(meta.decoderConfig.description);
         cs=meta.decoderConfig.colorSpace;
       }
       if(chunk.timestamp!==timestamp(frames.length)){
          exception=Error('Encoder returned an out-of-order sample at '+frames.length+' with timestamp '+chunk.timestamp);
          return;
       }
       if(chunk.type==='key')keys.push(frames.length+1);
       const bytes=new Uint8Array(chunk.byteLength);
       chunk.copyTo(bytes);frames.push(bytes);
     },
     error(e){exception=e}
   });
   const check=()=>{
     if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
     if(exception)throw exception;
     if(eng.gl.isContextLost())throw Error('The renderer was interrupted')
   };
   const yieldToUI=()=>new Promise(r=>setTimeout(r,0));
   const sample=u=>path?path(u/count):pose(scene,u/count,style,seconds,tempo);
   const aa=samples||(Math.max(w,h)>2000?4:6);
   try{
     encoder.configure(opt);
     eng.resize(w,h);
     for(let i=0;i<count;i++){
        check();
        while(encoder.encodeQueueSize>5){
           const deadline=performance.now()+11000;
           do{
             await new Promise(r=>setTimeout(r,6));check();
             if(performance.now()>deadline)throw Error('Video encoder did not respond');
           }while(encoder.encodeQueueSize>3)
        }
        eng.render({...sample(i),quality:2,samples:aa,sampleAt:x=>sample(i+.54*x)});
        const frame=new VideoFrame(eng.canvas,{alpha:'discard',timestamp:timestamp(i),duration:timestamp(i+1)-timestamp(i)});
        try{encoder.encode(frame,{keyFrame:i%(fps*2)===0})}finally{frame.close()}
        const now=performance.now();
        if(now-last>123||i+1===count){progress(i+1,count);last=now}
        if(i%2===0||i+1===count)await yieldToUI();
     }
     await encoder.flush();check();
     if(eng.gl.getError()!==0||frames.length!==count||!desc?.length||keys[0]!==1)throw Error('Incomplete AVC stream');
     return mux(frames,keys,desc,w,h,fps,cs,sound);
   }finally{if(encoder.state!=='closed')encoder.close()}
 }
 return {pose,encode,config}
})();