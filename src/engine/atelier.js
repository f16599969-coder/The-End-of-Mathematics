/* The End of Mathematics — shared renderer. Classic scripts work in a disconnected file:// tab. */
'use strict';
const Atelier = (() => {
const rooms=[], TAU=Math.PI*2, sat=x=>Math.max(0,Math.min(1,x));
const common=`#version 300 es
precision highp float;
precision highp int;
uniform vec2 R, J, paneShift;
uniform float T, Q;
uniform vec4 P, M, L;
uniform vec3 W;
uniform int S, D;
const float PI=3.141592653589793, TAU=6.283185307179586;
float sat(float a){return clamp(a,0.,1.);}
vec3 sat(vec3 a){return clamp(a,0.,1.);}
float sq(float a){return a*a;}
float vmax(vec3 a){return max(max(a.x,a.y),a.z);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float hash11(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}
float hash21(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float hash31(vec3 p){vec3 p3=fract(p*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec3 hash33(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float noise2(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
}
float noise3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 o=vec2(0,1);
 return mix(mix(mix(hash31(i),hash31(i+o.yxx),f.x),mix(hash31(i+o.xyx),hash31(i+o.yyx),f.x),f.y),
 mix(mix(hash31(i+o.xxy),hash31(i+o.yxy),f.x),mix(hash31(i+o.xyy),hash31(i+o.yyy),f.x),f.y),f.z);
}
float fbm(vec2 p){
 mat2 m=mat2(.8,.6,-.6,.8);
 float f=0.,a=.53;for(int i=0;i<5;i++){f+=noise2(p)*a;p=m*p*2.03+32.;a*=.495;} return f;
}
mat3 look(vec3 eye,vec3 focus,float roll){
 vec3 f=normalize(focus-eye), r=normalize(cross(f,vec3(sin(roll),cos(roll),0.)));
 return mat3(r,cross(r,f),f);
}
vec3 orbit(float a, float b, float radius){
 return vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b))*radius;
}
void move(inout vec3 eye, inout vec3 at){
 mat3 b=look(eye,at,0.);
 vec3 d=b*W;
 eye+=d;at+=d;
}
vec4 projectPoint(vec3 p,mat3 cam,vec3 eye,float focal){
 vec3 v=(p-eye)*cam;
 float z=v.z;
 return vec4(v.xy*focal*2.*vec2(R.y/R.x,1.)-(J+paneShift)*(2./R)*z,z*1.00004-.04,z);
}
vec3 hueTurn(vec3 c,float a){
 vec3 k=vec3(.577350269);
 return max(vec3(0.),c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a)));
}
`;
const screen=`out vec2 vUv;
void main(){
 vUv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(vUv*2.-1.,0.,1.);
}`;
const frag=`in vec2 vUv;
out vec4 outColor;
vec2 uv(){return (gl_FragCoord.xy+J+paneShift-.5*R)/R.y;}
`;
const down=`uniform sampler2D src;
void main(){
 vec2 d=1./vec2(textureSize(src,0)); vec3 c=texture(src,vUv).rgb*.25;
 c+=(texture(src,vUv+d*vec2(-1.,1.)).rgb+texture(src,vUv+d*vec2(1.,1.)).rgb+
     texture(src,vUv+d*vec2(-1.,-1.)).rgb+texture(src,vUv+d*vec2(1.,-1.)).rgb)*.125;
 c+=(texture(src,vUv+d*vec2(-2.,0.)).rgb+texture(src,vUv+d*vec2(0.,2.)).rgb+
     texture(src,vUv+d*vec2(2.,0.)).rgb+texture(src,vUv+d*vec2(0.,-2.)).rgb)*.0625;
 outColor=vec4(max(c,vec3(0.)),1.);
}`;
const finish=`
uniform sampler2D scene,b1,b2,b3,b4,b5;
uniform vec4 grade;
uniform float blackout;
vec3 film(vec3 c){
 c=max(c,0.);
 vec3 a=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
 float lum=dot(a,vec3(.2126,.7152,.0722));
 a=mix(vec3(lum),a,grade.w);
 return pow(sat(a),vec3(.454545));
}
void main(){
 vec2 f=vUv-.5;
 vec2 uv=vUv;
 vec2 pix=1./R;
 vec3 c=texture(scene,uv).rgb;
 vec3 bloom=.115*texture(b1,uv).rgb+.17*texture(b2,uv).rgb+.255*texture(b3,uv).rgb+.245*texture(b4,uv).rgb+.215*texture(b5,uv).rgb;
 c=mix(c,bloom,grade.y*.13)+bloom*grade.y;
 c*=grade.x*(1.-grade.z*smoothstep(.045,.56,dot(f,f)));
 c=film(c);
 float noise=fract(52.982*.99*fract(dot(gl_FragCoord.xy+mod(T*12.,91.),vec2(.06711056,.00583715))))-.5;
 c+=noise*(.011+max(0.,.17-c.g)*.028);
 outColor=vec4(clamp(c,0.,1.)*blackout,1.);
}`;
function create(canvas,settings={}){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,premultipliedAlpha:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:!!settings.preserve});
 if(!gl)throw new Error('无法启动 WebGL 2，请使用开启硬件加速的 Edge 或 Chrome');
 const hdr=!!gl.getExtension('EXT_color_buffer_float');
 gl.getExtension('EXT_float_blend');
 const caps={gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||gl.RENDERER),hdr,max:gl.getParameter(gl.MAX_TEXTURE_SIZE)};
 const empty=gl.createVertexArray();
 const asyncCompile=gl.getExtension('KHR_parallel_shader_compile');
 const pending=Array.from({length:rooms.length+1},()=>[]);let compiling=-1;
 const exhibits=[],warmAdded=new Set();
 caps.parallel=!!asyncCompile;
 let sum=null,resolved=null;
 let width=1,height=1,layers=[],renderers=[],state={};
 function prog(vs,fs,label=''){
   const p=gl.createProgram();
   for(const [type,code] of [[gl.VERTEX_SHADER,common+vs],[gl.FRAGMENT_SHADER,common+frag+fs]]){
     const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
     gl.attachShader(p,s);gl.deleteShader(s);
   }
   gl.linkProgram(p);
   const loc={};let checked=false;
   function check(wait){
   if(checked)return true;
   if(gl.isContextLost())return false;
   if(!wait&&asyncCompile&&!gl.getProgramParameter(p,asyncCompile.COMPLETION_STATUS_KHR))return false;
   if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
    let m=gl.getProgramInfoLog(p);
    for(const sh of gl.getAttachedShaders(p)||[]){
      const log=gl.getShaderInfoLog(sh);if(log){
        m+=log; const lines=gl.getShaderSource(sh).split('\n');
        for(const r of log.matchAll(/ERROR: \d+:(\d+)/g))m+=lines[+r[1]-1]+'\n';
      }
    }
    throw new Error(label+' 着色器\n'+m);
   }
   for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
     const u=gl.getActiveUniform(p,i);loc[u.name]={l:gl.getUniformLocation(p,u.name),t:u.type};
   }
   checked=true;return true;
   }
   if(compiling>=0&&asyncCompile){
      if(compiling<32)(pending[compiling]??=[]).push(check);
      else (exhibits[compiling-32]??=[]).push(check);
   }else check(true);
   function use(extra={}){
    if(!checked)check(true);
    gl.useProgram(p);let n=0;
    for(const [name,{l,t}] of Object.entries(loc)){
      const x=extra[name]??state[name];if(x===undefined)continue;
      if(t===gl.SAMPLER_2D||t===gl.SAMPLER_2D_SHADOW){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(l,n++);}
      else if(t===gl.INT)gl.uniform1i(l,x);
      else if(t===gl.FLOAT)gl.uniform1f(l,x);
      else if(t===gl.FLOAT_VEC2)gl.uniform2fv(l,x);
      else if(t===gl.FLOAT_VEC3)gl.uniform3fv(l,x);
      else if(t===gl.FLOAT_VEC4)gl.uniform4fv(l,x);
      else if(t===gl.FLOAT_MAT3)gl.uniformMatrix3fv(l,false,x);
      else if(t===gl.FLOAT_MAT4)gl.uniformMatrix4fv(l,false,x);
    }
   }
   return {p,use};
 }
 function quad(fs,label=''){
   const p=prog(screen,fs,label);
   return (u)=>{p.use(u);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3);};
 }
 function makeFbo(w,h,depth=false){
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texStorage2D(gl.TEXTURE_2D,1,hdr?gl.RGBA16F:gl.RGBA8,w,h);
  for(const k of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  let rb=null;
  if(depth){
   rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  }
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('离屏渲染尺寸过大');
  return {w,h,fb,tex,rb};
 }
 function target(o){gl.bindFramebuffer(gl.FRAMEBUFFER,o?o.fb:null);gl.viewport(0,0,o?o.w:width,o?o.h:height);}
 const reduce=quad(down,'晕光'),compose=quad(finish,'色调');
 const stack=quad(`
 uniform sampler2D frame;
 uniform float weight;
 void main(){
    vec3 c=texelFetch(frame,ivec2(gl_FragCoord.xy),0).rgb;
    c=mix(max(c,.0),vec3(0.),isnan(c));
    outColor=vec4(min(c,vec3(32.))*weight,1.);
 }`,'线性合成');
 function resize(w,h){
  w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));
  if(width===w&&height===h&&layers.length)return;
  for(const x of [...layers,sum,resolved]){if(!x)continue;gl.deleteFramebuffer(x.fb);gl.deleteTexture(x.tex);if(x.rb)gl.deleteRenderbuffer(x.rb);}
  canvas.width=width=w;canvas.height=height=h;sum=resolved=null;
  layers=Array.from({length:6},(_,i)=>makeFbo(Math.max(w>>i,1),Math.max(h>>i,1),!i));
 }
 function attr(vao,slot,data,size,divisor=0,type=gl.FLOAT,normalized=false){
  gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,size,type,normalized,0,0);gl.vertexAttribDivisor(slot,divisor);
  return b;
 }
 function stage(i){return i===rooms.length?Atelier.portico:rooms[i]}
 function prepare(i){
   if(!renderers[i])renderers[i]=stage(i).build({gl,prog,quad,attr,empty,hdr,makeFbo,target});
   return renderers[i];
 }
 function prewarm(i,feature=false){
  if(gl.isContextLost())return;
  let change=false;
  try{
   if(!renderers[i]){
     compiling=i;prepare(i);change=true;
   }
   const ticket=feature==='letter'?64+i:feature==='loom'?32+i:i;
   const launch=feature==='letter'?renderers[i].prepareLetter:feature==='loom'?renderers[i].prepareLoom:renderers[i].prepareWork;
   if(feature&&launch&&!warmAdded.has(ticket)){
     compiling=32+ticket;launch.call(renderers[i]);
     warmAdded.add(ticket);change=true;
   }
  }finally{compiling=-1}
  if(change)gl.flush();
 }
 function runnable(i,feature=false){
  if(!renderers[i])return false;
  const test=check=>check(false);
  if(pending[i]&&!pending[i].every(test))return false;
  const ticket=feature==='letter'?64+i:feature==='loom'?32+i:i;
  if(feature&&(feature==='letter'?renderers[i].prepareLetter:feature==='loom'?renderers[i].prepareLoom:renderers[i].prepareWork)){
    if(!warmAdded.has(ticket))return false;
    if(exhibits[ticket]&&!exhibits[ticket].every(test))return false;
  }
  return true;
 }
 const jitterPairs=[[0,0],[.25,.25],[-.25,-.25],[.375,-.125],[-.125,-.375],[-.375,.125],[.125,.375]];
 function reset(){
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
   gl.depthMask(true);gl.colorMask(true,true,true,true);gl.blendEquation(gl.FUNC_ADD);gl.bindVertexArray(empty);
 }
 function render(opt={}){
   const i=opt.id||0, room=stage(i), draw=prepare(i);
   const n=hdr?Math.max(1,opt.samples|0):1;
   let grade=room.grade,base=layers[0];
   if(n>1){
     if(!sum)sum=makeFbo(width,height);
     reset();target(sum);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   }
   let seed=opt.seed||0;
   for(let k=0;k<n;k++){
     const dt=(k+.5)/n-.5;
     const o=(n>1&&opt.sampleAt)?opt.sampleAt(dt):opt;
     let j=opt.jitter||[0,0];
     if(n===2)j=jitterPairs[1+k];
     else if(n===4)j=jitterPairs[3+k];
     else if(n>1){
        const x=(.5+(k+1)*.7548776662466927+seed)%1;
        const y=(.5+(k+1)*.56984029099805+seed*.37)%1;
        j=[x-.5,y-.5];
     }
     state={R:[width,height],paneShift:o.paneShift||[0,0],T:o.t??0,J:j,Q:opt.quality??1,P:o.params||room.defaults,M:o.mouse||[0,0,0,0],L:o.lens||[0,0,1,0],W:o.walk||[0,0,0],S:o.mode??0,D:o.color??0,words:o.words,lettering:o.lettering,opt:o};
     reset();target(layers[0]);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     grade=draw(state,layers[0])||room.grade;
     reset();
     if(n>1){
       target(sum);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
       stack({frame:layers[0].tex,weight:1/n});reset();
     }
   }
   if(n>1)base=sum;
   let source=base;
   for(let k=1;k<layers.length;k++){target(layers[k]);reduce({src:source.tex});source=layers[k]}
   if(opt.offscreen&&!resolved)resolved=makeFbo(width,height);
   target(opt.offscreen?resolved:null);
   compose({scene:base.tex,b1:layers[1].tex,b2:layers[2].tex,b3:layers[3].tex,b4:layers[4].tex,b5:layers[5].tex,grade:[grade[0]*(opt.exposure??1),grade[1]*(opt.bloom??1),grade[2],grade[3]],blackout:opt.visibility??1});
   return opt.offscreen?resolved.tex:null;
 }
 // A separate projection booth updates the live lenses without resizing the user's drawing buffer.
 let booth;
 function project(opt,atlas,index,side){
   const save={layers,base:sum,resolved,width,height,state};
   if(!booth)booth={
     layers:Array.from({length:6},(_,i)=>makeFbo(side>>i,side>>i,!i)),
     resolved:null,base:null
   };
   layers=booth.layers;sum=booth.base;resolved=booth.resolved;width=height=side;
   try{
     render({...opt,offscreen:true});
     const x=(index%3)*side,y=Math.floor(index/3)*side;
     gl.bindFramebuffer(gl.READ_FRAMEBUFFER,resolved.fb);
     gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,atlas.fb);
     gl.blitFramebuffer(0,0,side,side,x,y,x+side,y+side,gl.COLOR_BUFFER_BIT,gl.NEAREST);
   }finally{
     booth.base=sum;booth.resolved=resolved;
     layers=save.layers;sum=save.base;resolved=save.resolved;width=save.width;height=save.height;state=save.state;
     target(null);reset();
   }
 }
 return {gl,caps,quad,resize,render,prepare,prewarm,runnable,project,canvas,clear:()=>gl.getExtension('WEBGL_lose_context')?.loseContext()};
}
return {rooms,create,sat,TAU};
})();