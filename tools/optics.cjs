/* Interactive-only transport. Timeline T places a shot on the director's path.
   Flow keeps seawater and the ecosystems alive while the visitor stays at that point. */
'use strict';
module.exports=(src,seal)=>{
 src=seal(src,'uniform float T, Q;','uniform float T, Q, Flow, Water;');
 src=seal(src,'T:o.time??o.t??0,J:j','T:o.t??0,Flow:o.flow??o.t??0, Water:o.water??o.flow??o.t??0,J:j');
 src=seal(src,'grade=draw(o.time==null?state:{...state,T:o.t},layers[0])||room.grade;', 'grade=draw(state,layers[0])||room.grade;');
 function between(left,right,fn){
    const p=src.indexOf(left),q=src.indexOf(right,p+left.length);
    if(p<0||q<p)throw Error('Bad hook for '+left);
    const s=src.slice(p,q);
    src=src.slice(0,p)+fn(s)+src.slice(q);
 }
 // With a fixed camera and subpixel jitter the shadow projection is independent
 // of the pixel sample. A new exposure still redraws every shadow-casting mesh.
 src=seal(src,'state={R:[width,height],','state={sharedSun:k>0&&!opt.sampleAt,R:[width,height],');
 src=seal(src,'rnd:seed,depthOnly:0,shade:sm?.tex','sharedSun:state.sharedSun,rnd:seed,depthOnly:0,shade:sm?.tex');
 src=seal(src,'if(!sm)return;','if(!sm||u.sharedSun)return;');
 src=seal(src,'const jitterPairs=',`
 const extraSamples={
   3:[[.066,-.401],[.316,.259],[-.382,.142]],
   5:[[0,0],[.2,-.4],[-.4,-.2],[.4,.2],[-.2,.4]],
   6:[[-5,1],[3,5],[1,-3],[-1,3],[-3,-5],[5,-1]].map(p=>p.map(x=>x/12)),
   8:[[1,-3],[-1,3],[5,1],[-3,-5],[-5,5],[-7,-1],[3,7],[7,-7]].map(p=>p.map(x=>x/16))
 };
 const jitterPairs=`);
 src=seal(src,'else if(n===4)j=jitterPairs[3+k];','else if(n===4)j=jitterPairs[3+k];else if(extraSamples[n])j=extraSamples[n][k];');
 // Build the normal and reverse sheets from the same surface. Only phase is reversed,
 // so the curtain never collapses to a line halfway up when gravity is changed.
 between('const streams=s.solid','const billows=s.points',s=>s.replace(/\bT\b/g,'Water')
   .replace('abs(H.y-cu.z)','H.y').replace('abs(site.w-cu.z)','site.w')
   .replace('y=mix(cu.x-height,height,h0);','y=mix(cu.x-height,height,abs(h0-step(.5,cu.z)));'));
 src=seal(src,'float u=abs(cap-cu.z);','float u=abs(cap-step(.5,cu.z));');
 // Shader-local time is independent of progress through the film. The two coincide at every film frame.
 src=seal(src,'const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);',
    String.raw`const s=gl.createShader(type);
     const shift=code.replace(/\bT(?=\s*\*)|(?<=\*)T\b/g,'Flow');
     gl.shaderSource(s,shift);gl.compileShader(s);`);
 if(src.includes('float rotation=(T-43.611);'))src=seal(src,'float rotation=(T-43.611);','float rotation=(Flow-43.611);');
 src=seal(src,'float seaTime(){return T;}','float seaTime(){return Flow;}');
 src=seal(src,'t=T-age*.88','t=Flow-age*.88');
 src=seal(src,'float r=length(p),t=T;','float r=length(p),t=Flow;');
 src=src.replaceAll('min(T,37.)+max(0.,T-41.3)','min(T,37.)+max(0.,T-41.3)+(Flow-T)');
 src=seal(src,'t=T;\n   vec3 a=hash33(vec3(i,13.1,4.1))','t=Flow;\n   vec3 a=hash33(vec3(i,13.1,4.1))');
 src=seal(src,'float f=sm(9.36,13.95,t);','float f=sm(9.36,13.95,T);');
 src=seal(src,'t-.24*b.z','T-.24*b.z');
 src=seal(src,'sm(7.12,9.63,t-.11*row)','sm(7.12,9.63,T-.11*row)');
 src=src.replaceAll('float(gl_VertexID),t=T;', 'float(gl_VertexID),t=Flow;');
 src=seal(src,'float bendT(){return T*P.x+P.w;}','float bendT(){return P.w+P.x*(T);}');
 src=seal(src,'x=trackX(t);','x=trackX(state.opt.train??t);');
 // The near-side trees unfold only once the train is clear of the tracking camera.
 src=seal(src,'if(K.w==3.)ph*=mix(sm(15.61,17.2,T),1.,P.w);','if(K.w==3.)ph*=sm(15.61,17.2,T);');
 // Never advance the ignition envelope in a held view, just the internal plasma.
 src=src.replaceAll('solar.y-65.', 'solar.y+(Flow-T)-65.').replaceAll('solar.y-60.', 'solar.y+(Flow-T)-60.');
 src=src.replaceAll('s=solar.y;', 's=solar.y+(Flow-T);').replaceAll('float time=solar.y;', 'float time=solar.y+(Flow-T);');
 // A traveling wave of bioluminescence anchored to the three-dimensional reef.
 src=seal(src,'col=base*(skyCol*occ+sh*glow*nl)',`
   if(M.w>.0001&&S==1){
     vec3 origin=vec3((M.x-.5)*14.,1.,(M.y-.5)*7.);
     float dist0=length(wp-origin);
     float flash=exp(-.086*sq(dist0-M.z*9.83))*(.28+.72*sm(.0,.2,M.z));
     vec3 bloom=vec3(.061,.75,.98)*(.13+.71*sm(.0,.42,v2(wp.xz*3.)));
     emit+=M.w*(.52+.38*flash)*emit*4.26;
     emit+=flash*M.w*(bloom*1.72+emit*1.68)*(.41+.59*abs(dot(N,V)));
   }
   col=base*(skyCol*occ+sh*glow*nl)`);
 // Do not let the camera on the little boat slip under the surface as it circles it.
 src=seal(src,'const dir=unit(sub(focus,eye)),initial=',`
 if(state.S===1&&state.opt.id===0){
   eye[1]=Math.max(.92,Math.min(39.76+state.P[0],eye[1]));
 }
 const dir=unit(sub(focus,eye)),initial=`);
 src=seal(src,'const offset=ax(O,[side,up,dir],mul(state.W,scale));',`
 const offset=ax(O,[side,up,dir],mul(state.W,scale));
 if(state.S===1&&state.opt.id===0)offset[1]=Math.max(.79-eye[1],Math.min(39.72+state.P[0]-eye[1],offset[1]));
 if(state.S===1&&state.opt.id===1)offset[1]=Math.max(.77-eye[1],offset[1]);`);
 return src;
};
