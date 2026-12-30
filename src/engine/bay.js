/* II  •  Geometry workshop + photographic tools. World coordinates are right handed, Y up. */
'use strict';
const Bay=(()=>{
const {sin,cos,sqrt,pow,max,min,PI,abs,floor,exp,atan2}=Math,tau=PI*2,sat=Atelier.sat;
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]),
 mul=(a,b)=>a.map(x=>x*b),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d],len=a=>Math.hypot(a[0],a[1],a[2]),
 unit=a=>mul(a,1/(len(a)||1)), mix=(a,b,t)=>a+(b-a)*t, lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t)),
 mad=(a,b,t)=>a.map((v,i)=>v+b[i]*t),ease=x=>(x=sat(x),x*x*(3-2*x)),smooth=(a,b,x)=>ease((x-a)/(b-a)),
 X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0],ry=([x,y,z],a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)],
 rand=(s=1)=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296),
 pol=(r,a,y=0)=>[r*cos(a),y,r*sin(a)];
function basis(axis,ref=abs(axis[1])>.92*len(axis)?Z:Y){
 const j=unit(axis),i=unit(cross(j,ref)),k=unit(cross(i,j));return [i,j,k]
}
const ax=(base,[i,j,k],[x,y,z])=>[base[0]+i[0]*x+j[0]*y+k[0]*z,base[1]+i[1]*x+j[1]*y+k[1]*z,base[2]+i[2]*x+j[2]*y+k[2]*z];
const forward=(v)=>[...v];
function chain(keys,t,sharp=0){
 let n=keys.findIndex(k=>k[0]>=t);
 if(n===0)return keys[0].slice(1);if(n<0)return keys.at(-1).slice(1);
 const b=keys[n-1],c=keys[n],a=keys[n-2]||b,d=keys[n+1]||c,span=c[0]-b[0],f=(t-b[0])/span;
 const h=1-sharp;
 return b.map((x,i)=>{
  const m=(c[i]-a[i])/(c[0]-a[0])*span,j=(d[i]-b[i])/(d[0]-b[0])*span;
  return mix(x,c[i],ease(f))+h*f*(1-f)*((1-f)*m-f*j)
 }).slice(1)
}
function shot(list,t){
 const k=list.findLastIndex(x=>x[0][0]<=t);
 return chain(list[Math.max(0,k)],t)
}
function camera(v,state,scale=1){
 let [x,y,z,a,b,c,f=44,r=0]=v, eye=[x,y,z],focus=[a,b,c],L=state.L;
 if(L[0]||L[1]||L[2]!==1){
  const w=sub(eye,focus),l=len(w)*L[2],phi=atan2(w[0],w[2])+L[0],th=min(1.48,max(-1.48,Math.asin(w[1]/len(w))+L[1]));
  eye=add(focus,mul([sin(phi)*cos(th),sin(th),cos(phi)*cos(th)],l))
 }
 const dir=unit(sub(focus,eye)),initial=unit(cross(dir,abs(dir[1])>.99998?Z:Y)),j=cross(initial,dir);
 const side=add(mul(initial,cos(r)),mul(j,sin(r))),up=cross(side,dir);
 const offset=ax(O,[side,up,dir],mul(state.W,scale));
 const aspect=state.R[0]/state.R[1], fl=.5/Math.tan(f*PI/360)*Math.min(1,(aspect/1.77778)**.69);
 return {eye:add(eye,offset),aim:add(focus,offset),cam:[...side,...up,...dir],fl,nearZ:max(.006,scale*.03)}
}
function enlarge(a,n){if(a.length>=n)return a;const b=new a.constructor(Math.max(a.length*2,n));b.set(a);return b}
function mesh(){
 let v=new Float32Array(4096*16),ix=new Uint32Array(4096*3),n=0,m=0,data=[0,0,0,0],meta=[0,0,0,0],xf=null;
 function tag(k=0,a=0,b=0,c=0){data=[k,a,b,c];return api}
 function aux(a=0,b=0,c=0,d=0){meta=[a,b,c,d];return api}
 function pt(p,no=Y,u=0,w=0,d=data,q=meta){
  const j=n*16;
  if(xf){[p,no]=xf(p,no)}
  v=enlarge(v,j+16);v.set(p,j);v.set(no,j+3);v[j+6]=u;v[j+7]=w;v.set(d,j+8);v.set(q,j+12);return n++;
 }
 function tri(a,b,c){ix=enlarge(ix,m+3);ix[m++]=a;ix[m++]=b;ix[m++]=c}
 function cell(a,b,c,d){tri(a,b,c);tri(a,c,d)}
 function face(a,b,c,d,no){
  let j=n;no=no||unit(cross(sub(b,a),sub(c,a)));
  pt(a,no,0,0);pt(b,no,1,0);pt(c,no,1,1);
  if(d){pt(d,no,0,1);cell(j,j+1,j+2,j+3)}else tri(j,j+1,j+2);
 }
 function grid(nx,ny,point,normal=false,inv=false){
  let s=n;
  for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
   const u=x/nx,w=y/ny,p=point(u,w,x,y);
   if(typeof p[0]==='number')pt(p,Y,u,w);
   else pt(p[0],p[1],p[2]??u,p[3]??w,p[4],p[5]);
   if(x&&y){let a=n-1; if(inv)cell(a-nx-2,a-1,a,a-nx-1);else cell(a-nx-2,a-nx-1,a,a-1)}
  }
  if(normal){
    for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
     const o=s+y*(nx+1)+x,lo=o-(x?1:normal==='ring'?1-nx:0),hi=o+(x<nx?1:normal==='ring'?1-nx:0),bt=o-(y?nx+1:0),tp=o+(y<ny?nx+1:0);
     const d=(i,j)=>[v[i*16]-v[j*16],v[i*16+1]-v[j*16+1],v[i*16+2]-v[j*16+2]];
     const no=unit(cross(d(hi,lo),d(tp,bt)));v.set(inv?mul(no,-1):no,o*16+3)
    }
  }
 }
 function box(o,w,h,l,a=0){
  const axes=Array.isArray(a)?a:[ry(X,a),Y,ry(Z,a)],q=[w,h,l].map((k,i)=>mul(axes[i],k*.5));
  for(let i=0;i<3;i++){
   const b=q[(i+1)%3],c=q[(i+2)%3];
   for(let d of [-1,1]){
    let e=mad(o,q[i],d);face(sub(sub(e,b),c),sub(add(e,b),c),add(add(e,b),c),add(sub(e,b),c),mul(axes[i],d))
   }
  }
 }
 function tube(a,b,r,s=r,steps=10,caps=false){
  const l=len(sub(b,a));if(l<1e-6)return;
  const [i,j,k]=basis(sub(b,a));let t=n;
  for(let z=0;z<=steps;z++){
    const u=z/steps,vec=add(mul(i,cos(u*tau)),mul(k,sin(u*tau))),no=unit(mad(vec,j,(r-s)/l));
    pt(mad(a,vec,r),no,u,0);pt(mad(b,vec,s),no,u,1);
    if(z)cell(n-4,n-3,n-1,n-2);
  }
  if(caps){
   for(let end=0;end<2;end++){
    const o=end?b:a,rad=end?s:r;
    if(!rad)continue;
    let no=mul(j,end?1:-1),a0=pt(o,no,.5,.5);
    for(let z=0;z<=steps;z++){
      let f=z/steps*tau,vec=add(mul(i,cos(f)),mul(k,sin(f)));
      pt(mad(o,vec,rad),no,cos(f)*.5+.5,sin(f)*.5+.5);
      if(z)tri(a0,n-2,n-1)
    }
   }
  }
 }
 function cyl(o,r,h,s=r,k=24,caps=true){tube(mad(o,Y,-h*.5),mad(o,Y,h*.5),r,s,k,caps)}
 function orb(o,x,y=x,z=x,steps=14,rows=10,axes=[X,Y,Z]){
  grid(steps,rows,(u,w)=>{
   let a=u*tau,b=(w-.5)*PI,dx=cos(a)*cos(b),dy=sin(b),dz=sin(a)*cos(b);
   return [ax(o,axes,[dx*x,dy*y,dz*z]),unit(ax(O,axes,[dx/x,dy/y,dz/z]))]
  })
 }
 function torus(o,r,s,steps=36,count=8,axes=[X,Y,Z],angle=tau){
  grid(steps,count,(u,w)=>{
   let a=u*angle,b=w*tau,dir=ax(O,axes,pol(cos(b),a,sin(b)));
   return [mad(ax(o,axes,pol(r,a)),dir,s),dir]
  })
 }
 function thread(steps,fn,r,k=6){
  let path=Array.from({length:steps+1},(_,i)=>fn(i/steps)),last;
  const bs=path.map((p,i)=>{
    const dir=unit(sub(path[min(i+1,steps)],path[max(i-1,0)]));
    const x=last?unit(sub(last,mul(dir,dot(last,dir)))):basis(dir)[0];last=x;
    return [x,dir,cross(x,dir)]
  });
  grid(k,steps,(u,w,i,j)=>{
   const no=ax(O,bs[j],pol(1,u*tau));
   return [mad(path[j],no,typeof r==='function'?r(w):r),no]
  })
 }
 function upload(gl,mode=gl.TRIANGLES){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const vb=gl.createBuffer(),ib=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,v.subarray(0,n*16),gl.STATIC_DRAW);
  let offset=0;
  for(let [slot,size] of [3,3,2,4,4].entries()){
   gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,size,gl.FLOAT,false,64,offset);offset+=size*4
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix.subarray(0,m),gl.STATIC_DRAW);
  const count=m||n;v=ix=null;
  const go=(instances=1)=>{
   gl.bindVertexArray(vao);
   if(m)gl.drawElementsInstanced(mode,m,gl.UNSIGNED_INT,0,instances);
   else gl.drawArraysInstanced(mode,0,n,instances)
  };
  go.count=count;go.vao=vao;return go;
 }
 const api={tag,aux,pt,tri,cell,face,grid,box,tube,cyl,torus,orb,thread,upload,set transform(f){xf=f},get size(){return n}};
 return api
}

function noiseMap(gl){
 if(gl._clouds)return gl._clouds;
 let s=512,bytes=new Uint8Array(s*s*4),random=rand(894123);
 for(let i=0;i<bytes.length;i++)bytes[i]=random()*256;
 let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,s,s,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
 return gl._clouds=tex;
}
const libs=`
uniform sampler2D rnd;
uniform vec3 eye,aim,lightDir;
uniform mat3 cam;
uniform float fl,nearZ;
uniform vec4 cu,du,eu;
const vec3 xx=vec3(1,0,0), yy=vec3(0,1,0), zz=vec3(0,0,1);
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
mat3 around(vec3 a,float t){
 float s=sin(t),c=cos(t),v=1.-c;
 return mat3(a.x*a*v+vec3(c,s*a.z,-s*a.y),a.y*a*v+vec3(-s*a.z,c,s*a.x),a.z*a*v+vec3(s*a.y,-s*a.x,c));
}
float sm(float a,float b,float t){t=sat((t-a)/(b-a));return t*t*(3.-2.*t);}
float pwr(float t,float k){return pow(max(t,.00000001),k);}
vec2 polar(float a){return vec2(cos(a),sin(a));}
float val(vec2 p){return textureLod(rnd,(p+.5)/512.,0.).x;}
vec4 four(vec2 p){return textureLod(rnd,(p+.5)/512.,0.);}
float vl(vec3 p){
 vec3 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 d=a.xy+f.xy+a.z*vec2(37,73);
 return mix(val(d),val(d+vec2(37,73)),f.z);
}
float v2(vec2 p){
 vec2 a=floor(p),f=fract(p);
 return val(a+f*f*(3.-2.*f));
}
const mat2 spice=mat2(.8,.6,-.6,.8);
float f2(vec2 p){
 float u=.512*v2(p);p=spice*p*2.08+12.;u+=.261*v2(p);p=spice*p*2.06-3.;
 u+=.132*v2(p);p=spice*p*2.04+9.;u+=.064*v2(p);u+=.031*v2(spice*p*2.02);return u;
}
float f3(vec3 p){
 float x=vl(p)*.53;p=p.yzx*2.04+17.4;x+=vl(p)*.26;p=p.zxy*2.05-11.;
 x+=vl(p)*.13+.065*vl(p*2.11)+.032*vl(p*4.57);return x;
}
vec3 ray(vec2 u){return normalize(cam*vec3(u,fl));}
vec4 clip(vec3 p){
 vec3 v=(p-eye)*cam;
 return vec4((v.xy*vec2(R.y/R.x,1.)*(2.*fl)-2.*(J+paneShift)*v.z/R),v.z*1.000003-2.*nearZ,v.z);
}
vec3 fres(vec3 f,float co){return f+(1.-f)*pwr(1.-sat(co),5.);}
vec3 specular(vec3 N,vec3 V,vec3 light,float rough,vec3 f){
 vec3 H=normalize(V+light);
 float nl=sat(dot(N,light)),nv=sat(dot(N,V)),nh=sat(dot(N,H)),vh=sat(dot(V,H));
 float a2=sq(sq(max(.055,rough))),q=(1.+rough)*(1.+rough)*.125;
 float D=a2/(PI*sq(1.+(a2-1.)*nh*nh));
 return D*fres(f,vh)*nl/(4.*(nv*(1.-q)+q)*(nl*(1.-q)+q));
}
uniform vec3 sunFocus;
uniform mat3 sunCam;
uniform vec3 shadowScale;
uniform float mapStep;
uniform highp sampler2DShadow shade;
vec3 sunP(vec3 p){return ((p-sunFocus)*sunCam)*shadowScale;}
float shadow(vec3 pos,float bias){
 vec3 st=.5+.5*sunP(pos);
 float border=sm(.5,.43,vmax(abs(st-.5)));
 if(border<=.0)return 1.;
 vec2 d=vec2(.6,.2)*mapStep;st.z-=bias;
 return mix(1.,.25*(texture(shade,st+vec3(d,0.))+texture(shade,st+vec3(-d,0.))+texture(shade,st+vec3(d.y,-d.x,0.))+texture(shade,st+vec3(-d.y,d.x,0.))),border);
}
`;
const vshead=`
layout(location=0) in vec3 A;
layout(location=1) in vec3 B;
layout(location=2) in vec2 C;
layout(location=3) in vec4 H;
layout(location=4) in vec4 K;
out vec3 wp,wn;
out vec2 st;
out vec4 info,extra;
uniform int depthOnly;
`;
const fshead=`
in vec3 wp,wn;
in vec2 st;
in vec4 info,extra;
uniform int depthOnly;
vec3 faceN(vec3 p,vec3 guide){
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));return dot(n,guide)<0.?-n:n;
}
float lines(float q,float n){float g=fwidth(q);return (1.-sm(n-g*.5,n+g*.5,abs(fract(q+.5)-.5)))*sm(.85,.45,g);}
vec3 sideN(vec3 norm,vec3 v){norm=normalize(norm);return dot(norm,v)<0.?-norm:norm;}
vec3 bump(vec3 n,vec3 p,float height){
 vec3 dx=dFdx(p),dy=dFdy(p),R1=cross(dy,n),R2=cross(n,dx);
 float k=dot(dx,R1);
 return normalize(max(1e-10,abs(k))*n-sign(k)*(dFdx(height)*R1+dFdy(height)*R2));
}
`;
function shadeBox(g,res){
 const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);
 const tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);
 g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,res,res);
 for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);
 for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);
 g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,tex,0);
 g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
 if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('shadow map');
 return {fb,tex,w:res,h:res}
}
function stage(ctx,pre='',size=0){
 const {gl:g,quad,prog,empty,target}=ctx;
 const seed=noiseMap(g),sm=size?shadeBox(g,size):null;if(size)nullTex(g);
 const background=(fs,extra='')=>quad(libs+pre+extra+fs,'天空与远景');
 function solid(batch,vs,fs,opt={}){
   const v=libs+pre+vshead+(opt.v||'')+`
    void main(){
    vec3 p=A,n=B;st=C;info=H;extra=K;gl_PointSize=1.;
    `+vs+`
    wp=p;wn=n;
    gl_Position=depthOnly!=0?vec4(sunP(p),1.):clip(p);
    }`;
   const f=libs+pre+fshead+(opt.f||'')+`
    void main(){
    if(depthOnly!=0){outColor=vec4(1);return;}
    vec3 V=normalize(eye-wp),N=sideN(wn,V),ld=lightDir;
    float dist=length(eye-wp);vec3 col=vec3(1.);float alpha=1.;
    `+fs+`
    outColor=vec4(max(col,vec3(0)),alpha);}`;
   const shader=prog(v,f,opt.name||'造型');
   const go=typeof batch==='function'?batch:batch.upload(g,opt.mode||g.TRIANGLES);
   return (u,instances=1)=>{shader.use(u);go(instances)}
 }
 function points(count,vs,fs,opt={}){
  return solid((num)=>{g.bindVertexArray(empty);g.drawArrays(g.POINTS,0,num===1?count:num)},vs,fs,opt)
 }
 function uniforms(state,cam,dir,center=[0,0,0],sx=32,sy=sx,sz=sx*3){
   const d=unit(dir),i=unit(cross(d,abs(d[1])>.96?Z:Y)),j=cross(i,d);
   return {...camera(cam,state,cam[8]??1),lightDir:d,sunFocus:center,sunCam:[...i,...j,...mul(d,-1)],shadowScale:[1/sx,1/sy,1/sz],mapStep:1/(size||1),
   cu:[0,0,0,0],du:[0,0,0,0],eu:[0,0,0,0],rnd:seed,depthOnly:0,shade:sm?.tex};
 }
 function shadow(u,base,fn){
  if(!sm)return;
  target(sm);g.enable(g.DEPTH_TEST);g.clear(g.DEPTH_BUFFER_BIT);
  g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.3,2);
  fn({...u,depthOnly:1,shade:nullTex(g)});
  g.disable(g.POLYGON_OFFSET_FILL);g.disable(g.DEPTH_TEST);target(base);
 }
 function opaque(){g.depthMask(true);g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthFunc(g.LESS)}
 function alpha(add=false,depth=true){
  g.depthMask(false);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,add?g.ONE:g.ONE_MINUS_SRC_ALPHA);
  if(depth)g.enable(g.DEPTH_TEST);else g.disable(g.DEPTH_TEST)
 }
 function reset(){g.depthMask(true);g.disable(g.BLEND);g.disable(g.DEPTH_TEST)}
 return {background,solid,points,uniforms,shadow,opaque,alpha,reset,gl:g,prog,quad,ctx,sm}
}
function nullTex(g){return g._white??=shadeBox(g,2).tex}
return {add,sub,mul,dot,cross,max,min,unit,X,Y,Z,O,ax,sat,sin,cos,PI,tau,mix,lerp,smooth,ease,ry,rand,pol,mad,len,basis,chain,shot,camera,mesh,libs,vshead,fshead,noiseMap,stage};
})();
