/* Pelagos — a travelling reef. One undulating skeleton drives the skin, garden, gills and spray. */
'use strict';
const Pelagos=(()=>{
const {cos,sin,PI,tau,rand,pol,mesh,add,sub,mul,mad,mix,lerp,sat,smooth,ry,unit,cross,dot,basis,ax,X,Y,Z,O}=Bay;
const {max,min,abs,pow,sqrt,exp}=Math;
function shape(x){
 const r=abs(x)/18,t=Math.pow(r,1.45),tail=1-t;
 const front=-5.66+5.80*(.41*smooth(.10,.44,r)+.59*pow(r,1.74))+.24*sin(r*PI*1.1)+.13*smooth(.37,.15,r)*cos(29.*r);
 const back=.04+6.83*pow(tail,1.43)-2.06*sin(r*PI)*exp(-.5*r)+.16*sin(PI*r*7)*Math.sin(PI*r);
 return [front,back,1.85*exp(-r*r*15.)+.452*pow(1.-r,.64)];
}
// The mouth has a curved flexible rim. Its upper and lower edges are also the
// leading boundaries of the dorsal and ventral surfaces, so a breathing
// mouth can no longer show the bright, uncut skin behind the palate.
const jawWidth=2.79;
function lip(x,cap,front=shape(x)[0]){
 const r=abs(x)/jawWidth;
 const root=pow(max(0,1.-r*r),.714);
 const a=r*jawWidth/18,t=.20*a*a+.17*sin(3.*a)-.15+.105*cos(a*PI);
 const y=t+root*(-.165+.116*r*r+.029*cos(x*1.28)+cap*(.397+.054*cos(2.48*x)));
 return [x,y,mix(front,-5.99+.213*r*r+.037*cos(2.*x)-.071*cap,1.-smooth(.693,1.,r))];
}
function skin(x,v,cap){
 const [a,b,r]=shape(x),t=abs(x)/18; let z=mix(a,b,v);
 const w=.2*t*t+.17*sin(3.*t)-.15*cos(v*PI*2)+.105*cos(t*PI)*cos(PI*v);
 let h=r*Math.pow(max(0,4*v*(1.-v)),.52-.23*exp(-64.*t*t))*(1.17-.48*v);
 h*=1+.056*cos(x*1.96)*smooth(.43,.0,t)*sin(PI*v)+.044*cos(PI*v*4)*t;
 const extra=cap>0?.23*exp(-.41*x*x)*sin(v*PI)**2:0;
 let y=mix(w,.16,smooth(.86,1.,t))+cap*h*(cap>0?1:.68)+extra;
 if(abs(x)<jawWidth&&v<.234){
   const leading=lip(x,cap,a);
   const u=smooth(.234,0.,v);
   const k=smooth(.0,.257,v);
   const r0=smooth(jawWidth,jawWidth-.642,abs(x));
   z+=(leading[2]-a)*u*exp(-8*v);
   y=mix(y,leading[1]+cap*(.519*(1.-exp(-16.*v))+.43*k),r0*u);
   y+=u*(1.-r0)*(leading[1]-(.2*t*t+.17*sin(3.*t)-.15+.105*cos(t*PI)));
 }
 return [x,y,z]
}
function floorAt(x,z,cap=1){
 const [a,b]=shape(x);let v=sat((z-a)/(b-a));
 if(abs(x)<jawWidth&&v<.234){
    let lo=0,hi=.234;
    for(let k=0;k<15;k++){
       const mid=.5*(lo+hi);
       if(skin(x,mid,cap)[2]<z)lo=mid;else hi=mid;
    }
    v=.5*(lo+hi)
 }
 return skin(x,v,cap)[1];
}
const eyePos=[3.35,.398,-4.63],eyeDirection=unit([.69,.165,-.72]),eyeSize=.402;
function body(m,lod=0){
 const small=lod===1,far=lod===2,r=rand(221);
 const {grid,tag,aux,thread,tube,orb,torus,face}=m;
 for(const cap of [1,-1]){
  tag(1,cap);grid(far?50:small?126:434,far?16:small?49:138,(u,v)=>{
   const x=Math.sin((u-.5)*PI)*17.999;
   const v0=.5-.5*cos(PI*v);
   return [skin(x,v0,cap),Y,x/18,v0]
  },true);
 }
 // Whip tail and the small triangular dorsal sail in front of its root.
 tag(2);thread(far?21:small?50:124,w=>[.0,-.06-.44*w,5.28+14.1*w],w=>.31*(1.-w)**1.74+.021,far?5:13);
 for(let d of [-1,1]){
  tag(2);grid(far?6:28,far?6:22,(u,v)=>[d*.18*sin(u*PI)*(1-v),.19+v*(1.31-.16*u)+.74*(1-u)*(1-v),4.1+u*(2.39-1.5*v)+1.4*v-.22*sin(PI*v)*cos(u*PI)],true)
 }
 // Flexible scoop-shaped cephalic fins with a rolled edge and a pale interior.
 function horn(d,u,v){
   let r=.72-.32*u-.258*smooth(.66,1.,u),a=(.016+.959*v)*tau*(.86-.3*u);
   let y=.072+sin(a-1.86)*r*.84-.68*sin(u*PI*.9)+.08*u;
   return [d*(2.68+.582*sin(u*PI)-.35*u+cos(a-1.86)*r),y,-4.72-u*3.49-.42*sin(u*PI)*cos(a)*r]
 }
 for(const d of [-1,1]){
  tag(3,d);grid(far?13:small?31:84,far?10:small?23:58,(u,v)=>horn(d,u,v),true);
  for(let k of [0,1]){tag(4,d,k+1);thread(far?16:small?32:77,t=>horn(d,t,k),w=>.079*(1.-w*.683),small||far?4:9)}
 }
 // A tapered cavity behind each lip meets a continuous dark pharynx.
 const arch=(w,h)=>lip((w*2.-1.)*jawWidth,h);
 const mouthRes=far?29:small?52:132;
 tag(5);grid(mouthRes,far?5:small?11:37,(u,v)=>{
   const pt=arch(u,v*2.-1.),rx=2*u-1;
   pt[2]+=(1.-rx*rx)*sin(v*PI)*(1.574+.044*cos(12.*PI*v)*smooth(.07,.23,v));
   pt[1]+=.046*sin(6.283*v)*(1.-rx*rx);
   return pt
 },true);
 for(const d of [-1,1]){
   tag(d<0?4.3:2.3,d);
   thread(mouthRes,u=>arch(u,d),u=>.008+(.102+.012*cos(12.*u))*sin(u*PI)**.767,far?5:small?8:15);
   if(!small&&!far){
    tag(6,d);thread(mouthRes,u=>add(arch(u,d),[0,-d*.084,.059]),u=>.006+.043*sin(u*PI),9)
   }
 }
 for(let d of [-1,1]){
  // The darker raised folds around the lateral eyes.
  let center=eyePos.slice();center[0]*=d;
  let gaze=[d*eyeDirection[0],eyeDirection[1],eyeDirection[2]];
  const ex=unit(cross(Y,gaze)),ey=unit(cross(gaze,ex));
  const pos=(x,y,z)=>ax(center,[ex,ey,gaze],[x,y,z]);
  tag(2);orb(pos(0.,-.047,-.351),.792,.582,.598,far?10:24,far?8:18,[ex,ey,gaze]);
  if(!far){
    // The membrane winds back along the globe, keeping one continuous wet rim.
    // Fine furrows gather on the outside of the fold as the eye opens.
    if(!small){
      tag(2.1,d);
      grid(196,51,(u,v)=>{
       const th=u*tau,ct=cos(th),st=sin(th),ecc=.95-.12*st*st;
       const feather=.0031*sin(31*th+v*12)+.003*cos(17*th-4*v);
       const span=.416+.31*v+.014*sin(3*th-.4)+.014*cos(5*th+v);
       const fold=.009*sin(v*28+1.4*sin(2*th+v*.42)+.24*cos(13*th))+.004*sin(61*v+sin(th*8)*.87);
       const high=.069*st*st+.022*st+.013*cos(3*th+1.3);
       return pos(ct*(span+feather),st*(span*ecc-.043+feather),.167-.348*v+.692*high+.061*sin(PI*v)+fold+feather*.71)
      },'ring');
      const rp=rand(2217);
      for(let i=0;i<131;i++){
       const th=rp()*tau,ct=cos(th),st=sin(th),y=.391-.057*st*st;
       const g=.43+.157*rp(),w=.004+.018*rp()**2;
       let a=pos(g*ct,(y+g-.43)*st,.152-(g-.446)*.941+.045*st*st+.016*st);
       tag(2.2,d,rp());orb(a,w*1.47,w,.88*w,7,5,[ex,ey,gaze])
      }
    }else{
      for(let i=0;i<3;i++) {
       const radius=.416+i*.065;
       tag(2);thread(48,t=>pos(cos(t*tau)*radius,sin(t*tau)*radius*.79,.137-.067*i+.021*cos(8.*t*tau)),.051,6)
      }
    }
  }
  tag(2);
  grid(far?24:small?56:144,far?6:small?12:28,(u,v)=>{
     const a=u*tau,r=.377+.57*v;
     return pos(r*cos(a),sin(a)*r*(.695+.095*v),.247-.69*v-.081*v*v+.046*cos(a*2.+3.1)+.017*sin(21*a+v)*v)
  },'ring');
  tag(7,d);orb(center,eyeSize,eyeSize,eyeSize,far?9:small?29:107,far?8:small?22:72,[ex,ey,gaze]);
  if(!small&&!far){
    aux(...center,d);
    for(let v of [-1,1]){
     tag(8,v,d);grid(102,48,(u,w)=>{
       const aa=(u-.5)*PI,ph=v*w,rr=.424;
       return [pos(rr*sin(aa),rr*cos(aa)*sin(ph),rr*cos(aa)*cos(ph)),Y,aa,ph]
     },true)
    }
    aux();
  }
  // Five paired opercular flaps. Both edges of every slit have the
  // curvature of the belly. The branchial filaments sit below the upper flap.
  if(!far)for(let i=0;i<5;i++){
    const arc=(u,v)=>{
       const x=d*(.398+(2.64-i*.094)*u+.069*i);
       const z=-3.27+.562*i+.126*u+.66*u*u+.112*sin(PI*u*1.3)+v;
       return [x,floorAt(x,z,-1),z]
    };
    const width=u=>pow(max(.0,sin(u*PI)),.672);
    const surface=small?21:52;
    tag(9,i,d);grid(surface,small?3:11,(u,v)=>{
       let k=width(u),p=arc(u,(v-.5)*.286*k);p[1]-=(.012+.024*sin(v*PI))*k+.008;return p
    },true);
    for(let side of [-1,1]){
     tag(10,i,d,side);
     grid(surface,small?5:15,(u,v)=>{
       let k=width(u);
       let p=arc(u,side*(.089+.227*v)*k);
       p[1]-=(.081+.057*sin(PI*v))*(1.-smooth(.183,.957,v))*k;
       p[1]+=.077*v*v;
       return p
     },true);
    }
    if(!small){
     for(let j=0;j<66;j++){
       let u=(j+.5)/66,k=width(u);
       tag(9.1,i,d,j/65);thread(4,v=>{
         let p=arc(u+.003*sin(v*PI),(.129-.263*v)*k);
         p[1]-=(.029+.024*sin(PI*v))*k+.007;return p
       },.0082*k,4)
     }
    }
  }
  if(!small&&!far){
    // An oval spiracle curls around the slope of each shoulder. The fine
    // ridges are mapped onto the skin and follow the same breath as the gills.
    const port=(u,v)=>{
      let a=u*tau,ct=cos(a),st=sin(a),rad=.741+.446*v;
      let x=d*(4.341+.302*rad*ct+.013*st);
      let t=.045+.007*rad*ct+.0134*rad*st+.0017*sin(2.*a);
      let p=skin(x,t,1);
      let n=unit(cross(sub(skin(x,t+.0009,1),p),sub(skin(x+.008,t,1),p)));
      const y=.016+.026*sin(PI*v)-.026*v*v+.003*sin(13.*a+2*v);
      return mad(p,n,y)
    };
    tag(11.2,d);
    grid(78,14,(u,v)=>port(u,v),'ring');
    tag(11.3,d);
    grid(78,11,(u,v)=>{
      let a=u*tau,ct=cos(a),st=sin(a),rad=.741*(1.-v);
      let x=d*(4.341+.302*rad*ct+.013*st*(1.-v));
      let z=.045+.007*rad*ct+.0134*rad*st+.0017*sin(2.*a)*(1.-v);
      const p=skin(x,z,1);
      let n=unit(cross(sub(skin(x,z+.0009,1),p),sub(skin(x+.008,z,1),p)));
      return mad(p,n,.016-.009*v+.003*sin(13.*a)*(1.-v))
    },'ring');
    const rnd=rand(15031);
    for(let i=0;i<184;i++){
       let k=i/184,x=d*(3.69+2.74*k+.023*(rnd()-.5));
       let w=.0026+.0087*rnd()**1.97;
       let v=.0014+.0047*sin(k*7.164)**2+.0041*rnd()+.028*(i%4===0);
       const p=skin(x,v,1);
       tag(11.1,d,rnd(),rnd());orb(p,w*1.56,w,w*1.16,8,5);
    }
  }
  for(let k=0;k<(far?2:4);k++){
    tag(11,k,d);
    thread(far?25:123,u=>skin(d*(4.62+u*13.3),.022+.013*k+.033*sin(u*PI),k<2?1:-1),u=>.001+.021*pow(sin(u*PI),.5),far?4:6)
  }
 }
 // Acorn barnacles attached to the dorsal mesh. Use the local derivative
 // of skin(), not a world-space random displacement, so sockets cannot float.
 if(!small&&!far){
   const rb=rand(6371);
   for(let j=0;j<79;j++){
      const sign=rb()<.5?-1:1;
      let x=sign*(2.19+Math.pow(rb(),1.61)*10.31),v=.256+.536*rb();
      if(j<18){x=sign*(3.48+1.72*rb());v=.079+.27*rb()}
      const n=2+Math.floor(12*rb());
      for(let k=0;k<n;k++){
        const dx=x+.35*(rb()-.5),f=v+.043*(rb()-.5);
        const root=skin(dx,f,1);
        const tx=sub(skin(dx+.035,f,1),root),tz=sub(skin(dx,f+.003,1),root);
        const norm=unit(cross(tz,tx)),w=.014+.037*rb(),u=rb()*tau;
        const a=mad(root,norm,-w*.32),b=mad(root,norm,w*(.43+rb()*.74));
        tag(26,rb(),0,1);
        tube(a,b,w*1.31,w*.714,8,false);
        tag(27,rb(),0,1);
        tube(mad(b,norm,-.004),mad(b,norm,.002),w*.73,w*.628,8,true);
      }
   }
 }
}
function built(gl,fn){let m=mesh();fn(m);return m.upload(gl)}
const seaWorld=`
float bendT(){return T*P.x+P.w;}
float wakeUp(){return sm(10.,18.,T);}
float openEye(){return max(sm(17.4,18.58,T)*sm(21.02,20.76,T),sm(21.,21.27,T));}
float breach(){return sm(39.,45.,T);}
float reefGlow(){return P.y;}
float oceanHeight(){return cu.x;}
// The moving coordinate system is fixed to the ray. Waves, keel, shoreline
// clipping, airborne water and the two wingtips all use one moving datum.
float seaLevel(float u){
   return mix(5.41,-10.68,sm(41.18,48.8,u))+1.44*sm(52.17,54.16,u)*sm(56.21,54.49,u);
}
float highTide(){return sm(41.94,43.39,T)*sm(49.49,45.07,T);}
float frontAt(vec2 p){
   float d=length(p);
   vec2 u=p/max(.03,d);
   return d-1.76-4.78*(T-42.)+.377*u.x*u.y+
    .226*sin(6.04*u.x-3.07*u.y)+.29*(v2(p*.716-T*.34)-.57);
}
vec4 waveField(vec2 p){
   float a=dot(p,vec2(.824,.394))+T*1.64,b=dot(p,vec2(.71,-1.31))+T*1.92;
   float c=dot(p,vec2(-.393,2.247))+T*2.38,d=dot(p,vec2(-.293,.456))+T*1.31;
   float m=.164*sin(a)-.024*cos(2.*a)+.114*sin(b)-.018*cos(2.*b)+.062*sin(c);
   m+=.128*sin(d)+.038*sin(dot(p,vec2(2.81,1.59))+T*2.84);
   m+=.038*cos(dot(p,vec2(1.84,-3.74))-T*3.091);
   m+=.022*sin(dot(p,vec2(5.971,2.72))-T*3.87);
   float z=highTide(),crest=.0,spume=.0,broken=.0;
   if(z>.0){
      float k=frontAt(p);
      float r=length(p);
      float f=vl(vec3(p*.843,T*1.22));
      float l=vl(vec3(p*2.68,T*2.13));
      float face=exp(-sq(k*(1.12+.48*sm(-.01,.51,k))));
      float edge=exp(-sq((k+2.32)*1.173));
      float line=exp(-sq((k+4.86)*.89));
      float trough=exp(-sq((k-.99)*1.43));
      float shove=exp(-sq((k+2.75)*.224));
      float sea=z*(.767+.467*f);
      vec2 outward=p/max(.05,r);
      float fray=vl(vec3(1.396*p+.611*outward*k+f,T*1.19));
      float mottle=vl(vec3(4.62*p+2.07*fray,T*2.16));
      float crackle=.969+.836*(fray-.5)+.367*(mottle-.5);
      float tendril=sm(.513,.857,fray+.112*mottle);
      float chop=.28*sin(2.73*(k+.29*f)+.11*r+T*2.6)+.31*(f-.5)+.193*(l-.5);
      m+=sea*((1.171*face+.593*edge+.311*line)*crackle-.162*trough+shove*(chop+.162+.24*tendril));
      crest=sea*(face+.587*edge+.27*line)*crackle;
      spume=sea*((.889*face+.709*edge+.67*line)*crackle+shove*(.214+.423*l+.127*fray));
      broken=sea*shove;
   }
   // The disturbed water at the tips retains expanding ripples when
   // the fin starts pulling up and loses contact.
   vec2 q=vec2(abs(p.x)-14.37,p.y-.56);
   float h=length(q*vec2(.85,1.));
   float when=T<50.?45.86:53.64;
   float elapsed=T-when;
   float arrival=sm(-.41,.697,elapsed)*sm(3.67,1.17,elapsed);
   float arc=arrival*exp(-sq((h-(1.61+elapsed*2.21))*.416));
   float lift=.191*arc*sin(7.65*h-8.24*T);
   m+=lift;spume+=.31*arc+1.92*max(.0,lift);
   return vec4(m,crest,spume,broken);
}
float sheet(vec2 p){
   return oceanHeight()+waveField(p).x;
}
float finAngle(float a,float z,float phase){
 float amp=.78+.27*sm(3.,14.,a);
 return (amp*sin(phase-a*.105-z*.129)+.068+.02*z)*sm(1.2,7.,a);
}
float wingTime(float t){
 return (t-18.)*.86-.18;
}
vec3 skeleton(vec3 p,float phase){
 float len=abs(p.x),z=p.z;
 float d=len*.25;
 vec2 s=polar(finAngle(.5*d,z,phase))+polar(finAngle(1.5*d,z,phase))+polar(finAngle(2.5*d,z,phase))+polar(finAngle(3.5*d,z,phase));
 vec2 t=polar(finAngle(len,z,phase));
 vec2 coord=d*s+p.y*vec2(-t.y,t.x);
 p.x=sign(p.x)*coord.x;p.y=coord.y+.109*sin(phase-z*.37);
 float tail=sm(6.24,20.,z);
 p.y+=tail*1.24*sin(phase-z*.51);
 p.x+=tail*(2.69*cos(phase*.83-z*.4)-1.1);
 float curl=sm(-5.4,-8.8,z);
 p.x+=curl*.31*sin(phase*1.7)*sign(p.x);
 p.y+=curl*.3*cos(phase*1.7-z*.69);
 return p;
}
float caustic(vec3 p){
 vec2 c=p.xz*.58+p.y*vec2(.25,-.08);
 vec2 x=vec2(c.x+.45*sin(c.y+T*.8),c.y+.51*sin(c.x-T*.63));
 float e=abs(v2(x*.94+vec2(.37,.09)*T)-v2(spice*x*1.534-vec2(.19,.21)*T));
 float y=abs(v2(1.7*spice*x+vec2(.27,-.05)*T)-v2(x*1.72+vec2(-.17,.07)*T));
 return (1.-sm(.0,.098,e))+.63*(1.-sm(.0,.084,y));
}
uniform sampler2D cirrus,irisOcclusion;
float eclipseAtLens(){
   if(cu.w<.5)return 0.;
   float cover=1.-texelFetch(irisOcclusion,ivec2(0),0).x;
   return sm(.091,.996,cover);
}
vec3 white(vec3 d){
 float r=sat(dot(d,lightDir));
 float theta=atan(d.x,d.z),h=sat(d.y);
 float a=(T-44.)*.0036;
 vec2 uv=vec2(.5+theta/TAU+a*.227,asin(h)*.63662);
 vec2 s=vec2(14.3*d.x+4.*d.z-1.43*a,29.*d.y-.6*d.x);
 float thin=v2(s*vec2(.771,.63)+.39);
 float fin=v2(spice*vec2(3.18,4.93)*s+3.87*thin-2.3*a);
 vec2 gust=vec2(thin-.42,fin-.54);
 vec4 cloud=textureLod(cirrus,uv+.00136*gust,0.);
 vec3 c=mix(vec3(.849,.363,.153),vec3(.127,.079,.157),sm(-.041,.469,d.y));
 c=mix(c,vec3(.024,.077,.207),sm(.264,.793,d.y));
 c+=vec3(.519,.176,.018)*exp(-14.3*abs(d.y-.024));
 c+=vec3(1.03,.437,.108)*(.163*pwr(r,4.)+.891*pwr(r,37.));
 float eclipse=eclipseAtLens();
 c=c*(1.-cloud.a)+cloud.rgb*(.94+.116*fin);
 c*=mix(vec3(1.),vec3(.499,.687,.946),eclipse);
 c+=vec3(.13,.074,.059)*eclipse*pwr(r,64.);
 float haze=sm(.421,.739,thin*.72+fin*.28)*sm(.094,.399,h);
 c=mix(c,vec3(.911,.463,.269)*(.564+.49*thin),.129*haze);
 float bloom=pwr(r,143.)+3.1*pwr(r,811.);
 c+=vec3(1.67,.663,.162)*((1.-.537*eclipse)*bloom+.162*pwr(r,18.))*(1.-.64*cloud.a);
 c+=vec3(3.26,1.817,.427)*(15.2*sm(.999311,.999383,r)+.914*pwr(r,1631.));
 return c;
}
float shaft(vec3 d){
 float w=d.y+.234;
 float v=.11+.5*(w+sqrt(w*w+.091));
 vec2 coord=d.xz/v+eye.xz*.026;
 float flow=.73*v2(11.*coord+T*.081)+.19*v2(37.*coord-T*.26)+.08*v2(71.*coord+T*.13);
 return mix(.46,flow,sm(-.723,.261,d.y));
}
vec3 deep(vec3 d){
 float q=sat(dot(d,lightDir));
 vec3 hue=mix(vec3(.0013,.0068,.026),vec3(.009,.146,.233),pwr(sat((d.y+.64)*.73),1.97));
 float fx=shaft(d);
 return hue*(.91+.51*fx)+vec3(.156,.645,.64)*(.42*pwr(q,4.)+.64*pwr(q,25.)+3.31*pwr(q,108.))*fx;
}
vec3 pelagicLight(vec3 d,bool behind){
   if(behind&&T<23.)return vec3(.0);
   float a=sat(dot(d,lightDir));
   
   vec3 v=normalize(cross(d,lightDir)+vec3(.00001));
   vec2 r=vec2(v.x+v.z*.417,v.y+v.z*.22);
   float t=T*.022;
   float fog=f2(r*vec2(4.1,6.3)+t);
   float rays=.43*f2(r*vec2(19.,27.)-t)+.57*fog;
   float column=sm(.41,.79,rays)*(pwr(a,3.)*.4+.163)*(.15+.85*sm(-.23,.64,d.y));
   float rim=sm(.35,.65,fog)*.045;
   vec3 energy=vec3(.447,.86,.773)*(column+rim*.57)*(.92+.12*cos(T*.62));
   float level=.62*sm(14.8,9.,T)+sm(22.,26.,T)*mix(.53,.29,sm(32.,34.,T));
   // Light entering each gap diverges. Keep most of the long rays on the
   // far side of the leading animal, and a short veil of mist in the foreground.
   float crossing=sm(23.,34.,T);
   vec2 phase=vec2(v.x+.391*v.z,v.y+.414*v.z);
   float u=length(d-lightDir);
   float ribbon=sm(.464,.791,f2(r*vec2(46.13,29.3)+vec2(t*1.31,-t)*1.37));
   float band=sm(.48,.84,rays);
   float raysFine=(.361+.69*ribbon)*band+.139*ribbon;
   float narrow=sm(.47,.79,v2(phase*41.763+vec2(.94*t,4.*u+T*.29)));
   vec3 glow=mix(vec3(.134,.69,.806),vec3(1.34,.932,.477),sm(.714,.996,a));
   float weight=(.077+.472*pwr(a,4.1))*(.24+.73*sm(-.16,.537,d.y));
   float broad=sm(.512,.733,fog)*.041;
   vec3 cascade=glow*(weight*(.096*narrow+.391*column+.436*raysFine)+broad);
   cascade+=glow*pwr(a,24.)*(.048+.145*band+.041*ribbon);
   vec3 actual=energy*level+vec3(.034,.38,.48)*pwr(a,27.)*.35;

   if(behind)return .774*cascade*crossing;
   if(crossing>.0){
       vec3 intersect=eye+d*min(8.7,length(eye)*.38);
       float eclipse=shadow(intersect,.002);
       cascade*=mix(.087,.306,eclipse);
   }
   return mix(actual,cascade,crossing);
}
vec3 fog(vec3 c,vec3 p){
 vec3 d=p-eye;float l=max(.001,length(d));d/=l;
 if(cu.w>.5) {
   return mix(c,vec3(.49,.46,.34)*.71,1.-exp(-l*.00135));
 }
 float close=sm(4.,21.,eye.y+length(eye.xz));
 float k=mix(.163,.013,close);k*=mix(1.,.274,sm(31.,34.,T));
 vec3 absorb=exp(-l*k*vec3(1.36,.73,.69));
 vec3 mist=deep(d)*mix(vec3(1.),vec3(.838,.917,1.13),sm(26.,38.,T));
 return c*absorb+mist*(1.-absorb)*(.38+.56*sm(.0,36.,l));
}
`;

const reefVS=`
 float id=H.x;
 float phi=wingTime(bendT());
 // Local coordinates for the skin shader stay locked to the swimming animal.
 info=H;extra=vec4(A,0.);
 if(id>7.5&&id<8.5){
   float a=C.x,op=openEye(),v=abs(C.y);
   float hinge=cos(a);
   float line=.051*sin(2.2*a+.321)-.059+.054*cos(4.7*a)+.013*cos(11.*a+1.3);
   float margin=(H.y>0.? .709:.605)+.033*cos(a*4.+1.7*H.y);
   float start=mix(-.012,margin,op);
   float arc=H.y*mix(start,1.676,v)+line*(1.-v*v);
   float roll=.0048*exp(-sq((v-.039)*35.))+.0039*exp(-sq((v-.109)*39.));
   float crease=sin(26.*v+1.23*sin(4.*a)+2.11*sin(a*2.67+v*.7))+.56*sin(53.*v+2.6*sin(3.72*a+v*4.));
   float rr=.413+hinge*(.012*sm(.0,.124,v)+roll+(.006+.003*op)*crease*sm(.025,.23,v)+.0017*sin(23.*a+9.6*v));
   vec3 z=normalize(vec3(.69*K.w,.165,-.72));
   vec3 x=normalize(cross(yy,z)),y=cross(z,x);
   n=mat3(x,y,z)*vec3(sin(a),hinge*sin(arc),hinge*cos(arc));p=K.xyz+rr*n;
   extra=vec4(p,H.y);st=vec2(a,v);
 }
 if(abs(id-7.)<.1){extra=vec4(B,0);}
 // The left and right cephalic lobes unroll as the intake opens.
 // Border ridges and the sheet share the very same coordinate function.
 if(id==3.||id==4.){
    float u=id==3.?C.x:C.y;
    float v=id==3.?C.y:H.z-1.;
    float gather=(.45+.51*sin(phi*1.32-.37)-.23*sin(phi*.914))*sm(16.,24.2,T);
    float spread=(.232+.228*gather+.083*sm(28.,33.,T))*sm(.03,.72,u)*sm(47.,39.,T);
    float side=H.y;
    float r=.72-.32*u-.258*sm(.66,1.,u);
    float a=(.016+.959*v)*TAU*(.86-.3*u);
    vec2 start=vec2(cos(a-1.86),.84*sin(a-1.86))*r;
    float b=a*(1.-.47*spread)-1.86+.45*spread;
    vec2 offset=vec2(cos(b),.84*sin(b))*r*(1.+1.25*spread);
    float down=sm(.07,.73,u);
    vec2 shift=offset-start+vec2((.667*gather-.151)*u,-.372*gather-.217*sin(PI*u))*down;
    p.xy+=vec2(shift.x*side,shift.y);
    p.z+=.171*spread*(v-.31);
    n.xy=rot(side*(b-a+1.86))*n.xy;
 }
 float inhale=sin(.91*phi-.228)*.34+.121*sin(phi*1.71+.78);
 if(id>8.5&&id<10.5){
   float breathe=sin(phi*1.67-H.y*.339-.136);
   float w=id==9.1?H.w:C.x;
   float lengthwise=pwr(sin(w*PI),.72);
   if(id>9.5){
     float response=(1.-sm(.0,.73,C.y))*lengthwise;
     p.z+=H.w*(.077*breathe-.018)*response;
     p.y-=.061*breathe*response;
   }
 }
 if(id<=1.15||(id>2.24&&id<2.42)||(id>4.23&&id<6.14)){
   float muscle=sm(2.81,1.37,abs(p.x))*sm(-4.21,-5.94,p.z);
   float stretch=inhale+.25*sm(16.,26.,T)-.59*sm(36.,44.,T);
   p.y+=muscle*(p.y+.133)*stretch;
 }
 if(id<1.15||abs(id-9.38)<1.16)
    p.y-=.079*inhale*sm(-.201,-.61,p.y)*sm(4.16,2.53,abs(p.x))*sm(-5.4,-3.3,p.z)*sm(3.1,.61,p.z);
 if(id>11.16&&id<11.47){
   float breath=.5+.5*sin(phi*1.67+.081);
   float aperture=id<11.26?1.-C.y:1.-C.y*.79;
   p.y+=aperture*.012*breath;p.z-=aperture*.009*breath;
 }
 if(id>11.5&&id<25.5){
   float f=bendT();
   float amp=(.66+.38*wakeUp())*H.z;
   float wave=.22*sin(dot(p.xz,vec2(.81,.71))+f*1.24)+.183*sin(p.y*1.38+f*.85+H.w*3.);
   p.x+=amp*wave;
   p.z+=amp*(.4+.22*sin(f*.77+p.x*.62)+.088*cos(f*2.34-p.y*3.));
   if(id>=13.&&id<14.)p.z+=C.y*.09*sin(3.23*f+C.y*8.);
 }
 float ang=finAngle(abs(p.x),p.z,phi)*sign(p.x);
 n.xy=rot(ang)*n.xy;
 p=skeleton(p,phi);
 float pitch=cu.y;
 p.yz=rot(pitch)*p.yz;n.yz=rot(pitch)*n.yz;
 p.xy=rot(cu.z)*p.xy;n.xy=rot(cu.z)*n.xy;
`;
const reefFS=`
 float id=floor(info.x*10.+.5)*.1;
 vec3 ref=extra.xyz;
 if(cu.w>.5&&wp.y<sheet(wp.xz)-.022)discard;
 float dry=cu.w;
 float cst=caustic(wp);
 float sh=shadow(wp+.013*N,.000194);
 vec3 base=vec3(.046,.095,.115),emit=vec3(0.),spec=vec3(.074);
 vec3 cyan=vec3(.032,1.24,1.09),amber=vec3(1.74,.61,.075);
 vec3 ivory=vec3(.76,.725,.534);
 float rough=.34,subsurface=0.,occ=1.;
 if(id<11.5){
   N=sideN(mix(N,faceN(wp,N),.149),V);
   float a=abs(ref.x),r=length(ref.xz),w=abs(st.x);
   vec3 q=vec3(abs(ref.x),ref.y,ref.z);
   float c=f3(q*.96+4.44);
   float t=f3(q*5.87+2.15);
   float grain=vl(q*31.)*.42+.58*vl(q*53.);
   vec3 upper=mix(vec3(.004,.014,.041),vec3(.032,.093,.116),sm(.35,.82,c));
   float bands=sin(ref.z*12.+a*3.5+2.*sin(a*1.82)+3.1*t);
   upper*=.39+.52*grain+.56*t+.14*bands;
   base=upper;rough=.24+.21*t;
   if(id<1.5){
    float v=st.y;
    float edge=min(v,1.-v);
    float e=exp(-edge*24.);
    float pore=sm(.58,.69,grain);
    float branch=abs(sin(34.2*v+2.*a+.79*sin(a*1.3)));
    float veins=sm(.29,.04,branch)*sm(4.1,11.,a)*sm(.91,.39,v);
    float mark=sm(.2,.086,abs(a-(3.+5.8*v-2.12*v*v+.38*c))*.164)*sm(.07,.18,v)*sm(.44,.19,v);
    float marking=sm(.55,.79,vl(q*1.92+5.71)+.57*(c-.46));
    float bright=sm(.612,.766,t)*sm(.02,.07,edge)*sm(4.,10.,a);
    if(info.y>.0){
      base=mix(base,vec3(.22,.333,.312),mark*(.63+.37*marking));
      base+=vec3(.31,.29,.18)*bright;
      base+=vec3(.021,.083,.122)*e;
      base+=vec3(.1,.24,.17)*veins*.34;
      emit+=cyan*P.y*(.58*bright+.076*veins+.29*e*marking+.39*pore*marking);
    }else{
      float fade=sm(.03,.19,edge)*(1.-sm(6.,16.,a));
      float black=sm(.61,.762,t)*sm(.5,.84,v)+.37*sm(.34,.76,c)*sm(.45,.67,v);
      base=mix(base,ivory*(.78+.36*c),fade*(1.-black));
      emit+=cyan*P.y*(e+.1)*(.046+.38*marking+.14*veins);
    }
    subsurface=.24*sm(6.,18.,a)*(.31+.69*sat(dot(-N,ld)));
    // Freckles along the pectoral margin. The pulse travels from the
    // shoulder to the tip as the ray raises its wing for the first time.
    float wing=sm(3.41,8.7,a)*sm(18.25,15.8,a);
    float arc=st.y+.021*sin(1.731*a)+.029*cos(3.2*a+4.*st.y);
    float tendon=abs(sin(arc*53.+.73*sin(4.*a)+.21*a));
    float tracer=sm(.29,.06,tendon)*sm(.361,.061,arc)*sm(.013,.054,arc);
    float speck=sm(.623,.79,vl(q*9.2+vec3(t*.71,1.93,4.1)));
    float turn=sm(.302,.65,sin(.78*a+.312*ref.z-bendT()*1.93+.73*bands+.816*c));
    float pulse=exp(-sq((a-(T-21.8)*3.32)/2.7))+.54*exp(-sq((a-(T-26.2)*3.28)/3.12));
    float lace=tracer*.37+sm(.012,.0,abs(arc-.118))*.17+.47*speck*sm(.28,.043,edge);
    float spark=lace*(.47+.76*turn+.96*pulse);
    vec3 glimmer=mix(vec3(.079,1.39,1.66),vec3(1.73,.782,.163),.21+turn*.24+pulse*.37);
    emit+=wing*P.y*(spark*glimmer+.13*cyan*pulse*(.12+marking));
    // Very thin, amber scattering through the distal side of the fins.
    float backlit=sm(.57,.96,dot(ld,-V));
    emit+=mix(vec3(.031,.43,.52),vec3(1.42,.61,.21),dry)*wing*backlit*(.12+.27*t+.084*bands)*(.46+e);
    // Pale remodelling line following an old abrasion on the left flank.
    float cut=ref.z+.586*(a-4.2)+3.61+.071*sin(a*3.21)+.052*(t-.462);
    float scarMask=sm(3.69,4.05,a)*sm(5.76,5.26,a)*sm(.15,.96,ref.x);
    float scar=scarMask*(sm(.049,.0,abs(cut))+.6*sm(.028,.0,abs(cut-.116)));
    base=mix(base,vec3(.34,.46,.348),scar*(.49+.37*grain));
    // Clusters of photophores run in pairs around the shoulder markings.
    // Coordinates are anatomical: the patterns never slide as the wing bends.
    vec2 derm=vec2(a+.34*ref.y,ref.z+.31*ref.y);
    float flow=v2(derm*1.64+vec2(t,c));
    vec2 face=derm+vec2(.251*c+.019*grain,.12*t+.22*c);
    float broad=sm(.389,.698,f2(face*1.74+.61));
    float veinLine=face.x-.314*face.y-4.765+.346*sin(.76*face.y);
    float neck=sm(.18,.261,v)*sm(.79,.52,v)*sm(6.47,4.29,a);
    float nostril=sm(.016,.093,v)*sm(.34,.13,v)*sm(3.51,2.62,a);
    float cloak=sm(.952,.317,abs(veinLine))+.673*sm(.671,.001,abs(veinLine-.934));
    float ba=sm(.42,.861,flow)*sm(.067,.143,v)*sm(.59,.31,v);
    vec2 dispersal=face*vec2(8.1,8.31);
    dispersal.y+=sin(2.2*face.x)+.47*face.x;
    vec4 scatter0=four(floor(dispersal)+.215);
    vec2 dotp=fract(dispersal)-.5+.49*(scatter0.xy-.5);
    float pigment=sm(.061,-.046,length(dotp)-(.063+.154*scatter0.z))*sm(.27,.64,scatter0.w);
    float edgeSpot=sm(.054,-.017,abs(length(dotp)-.157)-.011)*sm(.1,.61,scatter0.w);
    float portLight=sm(.048,-.042,length(dotp)-(.047+.046*scatter0.z));
    float colourTrip=sm(.57,.731,scatter0.z)*sm(.42,.77,scatter0.x);
    float orbit=sm(.123,.0,abs(veinLine+.068))+.43*sm(.081,.004,abs(veinLine-.316));
    float timed=.28+.31*sm(.26,.83,sin(2.58*bendT()+2.7*ref.z+.31*a+2.3*broad))+sm(.14,.71,pulse)*1.4;
    float fracture=sm(.68,.139,edge)*sm(1.23,3.81,a);
    float yellow=sm(.54,.932,c+.18*flow)*.62;
    float seaGold=sm(.21,.74,flow);
    vec3 pearls=mix(mix(cyan,vec3(.18,1.43,1.997),broad),vec3(2.711,1.17,.174),yellow+colourTrip*.6);
    float veinlets=sm(.033,.0,abs(sin(5.*a+14.4*v+5.71*c)))*sm(.31,.74,flow);
    float plate=sm(.049,.118,v)*sm(.94,.73,v);
    if(info.y>.0) {
      base*=.648+.42*broad+.14*grain;
      base+=vec3(.103,.183,.179)*(.42*edgeSpot+.441*pigment)*plate;
      emit*=(.426+.44*broad+.23*grain)*(.33+.67*sm(.0,.139,edge));
      float splinter=plate*(.73*ba+.53*broad+.53*neck);
      float firefly=(.115*edgeSpot+.385*pigment+.74*portLight)*(.28*broad+.147+.48*flow);
      float spears=(.197+.53*fracture)*(.03*orbit+.419*veinlets);
      emit+=pearls*P.y*(firefly*timed*(.54+splinter+.68*cloak)+spears)*(.27+.73*plate);
      float snout=.37*nostril;
      emit+=pearls*P.y*snout*sm(.716,.84,t)*(.47+flow);
    }else{
      // The pale belly and its constellation of identifying spots.
      float dust=sm(.626,.778,v2(face*3.173+t*.91)+.21*flow)*sm(.2,.53,v);
      float gill=sm(.28,.84,a)*sm(4.61,2.85,a)*sm(-4.08,-3.11,ref.z)*sm(.99,.12,ref.z);
      float belly=sm(9.73,4.72,a)*sm(.001,.43,v)*sm(.937,.62,v);
      base=mix(base,ivory*(.762+.56*t),.413*belly);
      base=mix(base,upper*1.759,dust*.859*belly);
      base*=1.-.47*gill*(.73+.229*grain);
      emit*=.156+.644*wing;
      emit+=P.y*pearls*(.107*pigment+.197*portLight)*(.12+.624*plate)*(.151+.97*wing);
      emit+=vec3(.036,.092,.128)*belly*(.273+.42*flow)*(1.-dust)*(1.-.71*gill);
      emit+=cyan*P.y*(.19*e+.16*veinlets)*wing;
    }
    // Color and transmitted light in the narrow membrane after the last ray.
    float skinny=sm(6.7,16.61,a)*sm(.396,.057,1.-v);
    float filigree=sm(.981,.413,sin(a*24.+8.72*v+.73*sin(5.*a+12.*v)+.7*c));
    float through=.34+.56*sm(-.1,.57,dot(-N,ld))+.37*sm(.29,.94,dot(ld,-V));
    vec3 lagoon=mix(vec3(.053,.782,.783),vec3(1.753,.576,.128),dry);
    emit+=lagoon*through*skinny*(.17+.27*filigree+.252*t);
    emit+=lagoon*skinny*(.14+.56*filigree)*.34*pulse;
    float fine=vl(q*118.);
    float firstPulse=exp(-sq((a-3.1-(T-20.87)*4.06)/2.01))*sm(2.3,4.16,a);
    float shoulder=sm(6.08,1.86,a)*sm(.58,.16,v)*sm(.02,.13,v);
    float rimBlood=sm(.091,.031,edge);
    emit+=P.y*(firstPulse+.451*pulse)*(glimmer*(.073+.53*pigment+.21*broad)+cyan*rimBlood*.37)*(.137+.74*wing);
    emit+=mix(vec3(.113,.52,.66),cyan,pigment)*P.y*(.191+.34*pulse)*wing*(.36*lace+.76*rimBlood+.091*flow);
    float caravan=sm(30.1,33.,T)*(1.-dry);
    float sail=sm(3.13,11.5,a)*sm(.481,.007,edge);
    float fringe=sm(.199,.008,edge)+.241*veinlets;
    float streak=sm(.67,.98,cos(2.7*a-41.8*st.y+2.61*flow));
    vec3 deepWing=mix(vec3(.013,.322,.471),vec3(.193,.858,.893),flow);
    float rays=sm(.21,.871,dot(-V,ld));
    if(info.y<.0){
       float shoal=sm(.016,.174,edge)*sm(10.,5.46,a);
       base*=1.-.761*caravan*shoal;
       emit*=1.-caravan*.641*shoal;
       emit+=deepWing*caravan*(.059+.37*pigment+.19*streak)*sail*(.61+.72*rays)*P.y;
       emit+=deepWing*caravan*fringe*sail*(.071+.24*P.y);
       vec3 sunlight=vec3(1.221,.871,.359);
       emit+=sunlight*caravan*(.041+.34*streak)*sail*(.073+.413*fringe)*rays;
       emit+=vec3(.037,.083,.121)*caravan*shoal*sm(.374,.673,t)*.29;
    }
    if(info.y>.0) {
      emit+=P.y*shoulder*cyan*(.458+.51*sm(.031,.34,openEye()))*(.16*portLight+.24*pigment+.148*sm(.61,.823,t));
      emit+=P.y*cyan*sm(.162,.027,v)*sm(3.37,5.2,a)*(.083+.217*marking);
    }
    float anterior=sm(.0127,.0003,v)*sm(2.88,3.73,a);
    vec3 margin=mix(upper,vec3(.173,.292,.211),.039+.047*grain);
    base=mix(base,margin,anterior);
    emit=mix(emit,cyan*P.y*(.021+.161*wing+.039*marking+.013*pigment),anterior);
    // As the creature crosses the sun the night signal from the reef
    // becomes visible once more. Follow the fins' actual material coordinates.
    if(dry>.5){
       float gleam=eclipseAtLens();
       float flowX=(T-48.127)*6.789;
       float at=a+.497*ref.z-.43*flow;
       float shock=exp(-sq((at-flowX)/3.783));
       float scale=sm(1.72,4.082,a);
       float energy=(.084+.83*gleam+2.379*shock)*scale*P.y;
       float shell=sm(.283,.067,v);
       float rib=sm(.013,.002,abs(sin(a*47.1+.96*sin(v*7.91))));
       float spotLine=sm(.961,.994,cos(a*67.8+flow*1.57))*sm(.064,.011,abs(.123-v+.079*flow));
       vec3 blade=mix(vec3(.019,.736,.967),vec3(.146,1.38,1.09),fracture);
       blade=mix(blade,vec3(1.479,.763,.276),.69*sm(.361,.816,flow));
       float tip=sm(.01,.149,edge);
       emit+=blade*energy*(.27*lace+.43*portLight+.27*pigment+.031*streak)*(.29+.771*shell)*tip;
       emit+=vec3(.077,1.069,1.39)*energy*shell*(.067*rimBlood+.049*veinlets+.161*spotLine+.039*rib);
       emit+=vec3(2.76,1.27,.413)*sm(.042,.0,v)*(.19+.97*shock)*scale*(.74+.48*pigment);
       emit+=cyan*gleam*shoulder*P.y*(.33*portLight+.16*pigment+.161*veinlets+.033);
    }
    float groove=sm(.739,.83,fine)*sm(.62,.875,t);
    float grains=sm(.59,.681,grain);
    float relief=t*.033+c*.087+grain*.0054-.016*scar+.0031*groove-.0028*grains+.00196*fine;
    relief+=.00149*(edgeSpot+pigment+.5*portLight);
    N=bump(N,wp,relief*sm(52.,7.,dist));
    rough*=.761+.28*grain;
   }else if(id<3.5){
    float hash=vl(q*119.);
    float plates=sm(.054,.014,abs(vl(q*38.)-.559))+.47*sm(.724,.871,hash);
    base+=vec3(.087,.161,.142)*sm(.58,.76,t)*.49;
    base*=.66+.256*grain+.27*hash+.24*plates;
    emit=cyan*sm(.61,.87,c)*sm(.43,.81,t)*.112*P.y;
    if(id>2.02&&id<2.25){
       vec3 dome=mix(vec3(.078,.24,.273),vec3(.14,.119,.063),.58*grain);
       float bud=sm(.76,.519,length(st-.5));
       float pores=sm(.622,.763,vl(q*64.82));
       base=mix(base,dome,(id>2.17?.381:.161)*grain*bud);
       emit+=P.y*mix(cyan,amber,sm(.62,.77,c))*pores*bud*(.043+.147*sm(.59,.76,t))*openEye();
       rough=.343+.141*grain;
    }
    if(id>2.96){
       vec2 spiracle=vec2(st.x*25.+sin(12.*st.y),st.y*29.+sin(5.2*st.x));
       vec2 offset=four(floor(spiracle)).xy*.39;
       float pin=sm(.161,.036,length(fract(spiracle)-.31-offset));
       float luminous=sm(.53,.71,t)*sm(.24,.82,c);
       float rib=sm(.031,.007,abs(st.y-.279-.052*sin(st.x*5.+c)));
       emit+=P.y*mix(cyan,amber,sm(.418,.72,c))*(.082*rib+.38*pin)*(.218+luminous)*(.47+.34*sin(3.21*bendT()-4.821*st.x));
       base+=vec3(.064,.183,.192)*pin*(.47+.43*grain);
    }
    N=bump(N,wp,(t*.014+grain*.0042+plates*.00094+.00116*hash)*sm(35.,4.,dist));
    if(id>2.85){
      N=normalize(mix(N,faceN(wp,N),.32));
      float thin=sm(.09,.47,st.x);
      float ridge=sm(.003,.389,st.y)*sm(.941,.713,st.y);
      float lumen=sm(.229,.881,st.y)*thin;
      float crest=.243+.71*sm(.495,.77,t+.14*c);
      float barb=sm(.81,.998,cos(st.y*64.+1.31*sin(st.x*7.+c)+1.75*t));
      base=mix(base,ivory*(.27+.45*t+.08*barb),lumen*(.329+.15*crest));
      emit+=P.y*cyan*lumen*(.014+.046*crest+.027*barb);
      emit+=cyan*.091*P.y*thin*ridge*(.47+.61*grain);
    }
   }else if(id<4.5){
    base=ivory*(.437+.524*t);
    emit=.016*cyan;
    if(id>4.13){
      base=mix(vec3(.071,.145,.161),ivory,.391+.36*grain);
      spec*=.51;
      N=bump(N,wp,.012*t+.004*grain);
    }
   }else if(id<5.87){
    float palate=min(st.y,1.-st.y);
    float seam=sm(.523,.94,cos(41.*st.y+1.6*sin(2.7*ref.x)+t));
    base=mix(vec3(.021,.004,.008),vec3(.127,.037,.036),t)*sm(.48,.061,palate)*(.58+.37*seam+.174*grain);
    rough=.546;occ=sm(.23,.047,palate);spec*=.057;sh*=.17;
   }else if(id<6.5){
    base=vec3(.078,.128,.103);
    base=vec3(.227,.123,.108)*(.513+.59*grain);
    spec*=.616;
   }else if(id<7.5){
    // Follow a refracted ray through the cornea to two different stromal layers.
    // The iris is a recessed disc on a ball joint. The travelling surface glint
    // and its own parallax stay independent of the muscles steering the gaze.
    float time=bendT();
    vec3 gaze=normalize(vec3(info.y*.69,.165,-.72));
    vec3 h=normalize(cross(yy,gaze)),v=cross(gaze,h);
    
    float pivot=.136*sm(18.81,19.38,T)-.117*sm(20.31,20.86,T)+.12*sm(21.12,21.41,T);
    float a0=.049*cos(time*.68)-.041-pivot;
    float a1=.064*sin(time*.58)+.047+pivot*.381;
    float compress=sm(18.12,19.63,T)-.69*sm(20.89,21.26,T)+.52*sm(21.32,22.37,T);
    mat3 eyeFrame=around(zz,cu.z)*around(xx,cu.y)*around(zz,finAngle(3.35,-4.63,wingTime(time))*info.y);
    mat3 axis=mat3(h,v,gaze);
    mat3 ball=axis*around(yy,a0)*around(xx,a1);
    vec3 outward=normalize(ref);
    vec3 local=outward*ball;
    vec3 observer=V*eyeFrame*ball;
    vec3 inside=refract(-observer,local,.881);
    vec2 uv=local.xy+inside.xy*((local.z-.592)/max(.151,-inside.z));
    vec2 uv2=uv+inside.xy*.068;
    float r=length(uv),r2=length(uv2);
    vec2 dir=uv/max(.00001,r),ang2=uv2/max(.00001,r2);
    float theta=atan(uv.y,uv.x+.000001);
    float vein=v2(dir*17.48+1.73);
    float pore=v2(dir*42.+13.69);
    float ring=.369-.083*compress+.006*cos(9.*theta+.2)+.007*(vein-.5);
    float pupilR=length((uv+vec2(0.,.014*cos(theta*2.)+.012*cos(theta*4.+1.9)))*vec2(.817,1.263));
    float pupil=sm(.012,-.004,pupilR-ring);
    float limbal=.661+.018*sin(6.*theta)+.032*(vein-.5);
    float iris=sm(limbal+.035,limbal-.025,r)*sm(.107,.33,local.z);
    float live=sat((pupilR-ring)/(max(.021,pupilR-ring+.66-r)));
    float spur=v2(dir*22.+vec2(2.7,1.6)*r);
    float knot=.051*sin(r*29.+vein*3.)+.092*(spur-.45);
    float fibre=v2(rot(knot)*dir*63.+vec2(2.,-.8)*r);
    float suture=sin(179.*theta+9.*knot+4.6*fibre+2.7*pore+1.34*sin(27.*r+14.*dir.y));
    float web=sm(.23,1.,suture);
    float root=sm(.93,.04,sin(theta*33.+fibre*2.8)+.12*sin(theta*67.+8.*vein));
    float ringFibres=.41*sm(.49,.94,fibre)+.359*web+.26*root;
    float amberDepth=v2(ang2*82.+r2*1.51);
    float bark=sm(.391,.84,v2(uv*vec2(54.,79.)+fibre*.29))*sm(.48,.66,pore);
    float fm=v2(rot(.037*sin(23.*r+15.*vein))*dir*117.+r*4.17);
    float thread=sm(.291,.93,fm)*sm(.68,.21,live);
    float pulson=sm(.93,.99,sin(311.*theta+9.54*knot+5.73*fm+fibre*2.65));
    float knots=sm(.71,.96,vl(vec3(uv*191.,r*31.+.2)));
    float ruff=sm(.082,.021,abs(live-.361-.132*(vein-.362)-.136*(pore-.51)));
    float fold0=sm(.041,.004,abs(pupilR-ring-.097+.031*sin(theta*19.+1.73*ringFibres)));
    vec3 darkFish=vec3(.0004,.0014,.0031);
    vec3 mineral=mix(vec3(.29,.035,.006),vec3(1.82,.812,.121),sm(.086,.83,.63*spur+.33*fibre+.19*web));
    float cold=sm(.406,.69,r)*(.298+.724*root+.26*fm);
    mineral=mix(mineral,vec3(.049,.731,.668)*(.441+.79*pore),cold);
    vec3 paint=mineral*(.162+.79*ringFibres+.083*fm+.41*thread+.28*ruff+.271*amberDepth+.146*pulson);
    paint*=.318+.615*sm(.0,.19,live)+.251*(.39+web)*sm(.32,.059,live);
    paint+=vec3(.85,.55,.14)*(.08*web+.37*fold0+.497*thread*.28+.43*knots);
    paint+=mix(vec3(.381,.66,.74),amber,vein)*(.13*ruff+.43*knots+.159*amberDepth*bark);
    paint*=.89+.19*web-.54*bark;
    paint*=sm(.702,.591,r)*(.456+.59*sm(.343,-.47,uv.y))*(.42+.933*spur);
    float rim=sm(.042,.003,abs(pupilR-ring-.031));
    paint+=vec3(.537,.151,.027)*(.243+.74*pore)*rim;
    vec3 socket=vec3(.0012,.008,.014)+vec3(.019,.071,.069)*pwr(v2(dir*16.+r*2.),1.41);
    socket+=vec3(.023,.217,.212)*sm(.068,.0,abs(r-limbal-.059))*(.124+.66*amberDepth)*(.28+.76*root);
    float haze=sm(.71,.83,r)*sm(.97,.77,r);
    socket+=vec3(.062,.097,.083)*haze*sm(.62,.792,f2(uv*26.));
    base=vec3(.002,.007,.009);
    float open=openEye();
    float shadeLid=sm(-.019,.286,(.605+.05*sign(local.y))*open-abs((outward*axis).y));
    emit=mix(socket,mix(paint,darkFish,pupil),iris)*(.18+.82*shadeLid)*(.592+.31*open);
    // A little image of the fish, bright wavelets and shafts in the convex glass.
    vec3 Rf=reflect(-V,N);
    vec3 dr=Rf*eyeFrame*axis;
    vec2 pool=dr.xz/(.406+max(.0,dr.y));
    float cloud=f2(pool*3.23+vec2(.387*time,-.544*time));
    float patches=v2(pool*11.+vec2(-time*.631,2.81*cloud));
    float glint=sm(.017,.0,abs(cloud-patches));
    float path=sm(.056,.653,dr.y+.061*sin(7.*dr.x)+.14*cloud);
    float beam=sm(.51,.811,f2(vec2(26.*dr.x-6.28*dr.y+1.83*cloud,time*.451+dr.y*2.2)))*sm(-.361,.826,dr.y);
    vec3 surface=mix(vec3(.004,.023,.053),vec3(.148,.59,.506),path*(.27+cloud*.72+.47*patches));
    surface+=vec3(.35,.71,.79)*(beam*.193+.314*glint*path);
    vec2 school=dr.xy+vec2(.073*dr.y,.14*sin(1.41*dr.x+.738*time)+.096*dr.x*dr.x);
    vec2 cell=school*vec2(5.83,9.2)-vec2(1.167*time,.471*sin(time*.936));
    vec2 unit0=fract(cell)-.5;
    vec3 seed=hash33(vec3(floor(cell),17.91));
    vec2 body=unit0+(seed.xy-.5)*.376;
    body.y+=body.x*(.47-seed.y)*.42;
    float tail=sm(.014,-.013,abs(body.y)+.772*(body.x+.197))*sm(.169,.302,abs(body.x))*sm(.327,.29,-body.x);
    tail*=sm(.303,.249,abs(body.x)-abs(body.y)*.83);
    float fish=max(tail,sm(.231,.142,length(body*vec2(1.,2.33))))*sm(.29,.73,seed.z);
    float inner=sm(.902,.366,r);
    float specEdge=pwr(1.-sat(dot(N,V)),3.2);
    emit+=surface*(.04+.241*pupil+.33*specEdge+.043*inner)*(.54+.46*shadeLid)*(1.-fish*.913);
    emit+=vec3(.074,.237,.216)*specEdge*(.71+.54*path);
    float shine=sat(dot(N,normalize(V+normalize(vec3(-.36,.79,-1.)))));
    float island=sm(.88,.216,patches);
    emit+=vec3(2.81,3.27,3.391)*(.83*island+.38*cloud)*(pwr(shine,923.)+.049*pwr(shine,84.));
    emit+=vec3(2.38,2.76,2.47)*pwr(dot(N,normalize(V+normalize(vec3(-.42,.68,-1.)))),2890.)*(.73+.27*island);
    spec=vec3(.086);rough=.105;
   }else if(id<8.5) {
    vec2 g=vec2(st.x,st.y);
    float ridge=sm(.007,.048,g.y)*sm(.136,.032,g.y);
    float fold=sin(26.*g.y+1.23*sin(4.*g.x)+2.11*sin(g.x*2.67+g.y*.7));
    float drag=f2(g*vec2(8.,56.)+vec2(7.*t,2.6*c));
    float isWet=sm(.074,.014,g.y);
    float grain0=vl(q*227.56);
    float mask=sm(.099,.181,g.y);
    float frail=sm(.73,.86,grain)*sm(.33,.69,c)*mask;
    float bleb=sm(.567,.746,vl(q*93.8+1.181))+sm(.697,.766,vl(q*147.77+.12));
    base=upper*(.664+drag*.54+.27*fold)*(.7+.62*grain);
    base+=vec3(.092,.077,.063)*ridge*(.63+.43*grain0)+vec3(.084,.132,.099)*frail;
    base+=vec3(.025,.056,.073)*bleb*(.31+.35*mask);
    emit=cyan*((.022+.033*abs(fold))*pwr(1.-abs(dot(N,V)),2.3)+.179*frail*openEye()*bleb);
    emit+=mix(amber,cyan,.39)*isWet*.028*openEye()*(.23+.96*grain);
    N=sideN(mix(N,faceN(wp,N),.321),V);
    N=bump(N,wp,(.00037*grain0+.00137*grain+.0017*drag+.00052*bleb+.0028*fold)*(.28+.69*mask)+.00153*ridge);
    spec*=.524+.75*isWet;
    rough=mix(.139,.379,sm(.041,.137,g.y))+.079*grain0;
    occ=.34+.56*sm(.008,.108,g.y);
   }else if(id<9.5){
    base=id>9.02?mix(vec3(.066,.023,.052),vec3(.348,.135,.058),t)*(.53+grain):vec3(.011,.005,.018);
    spec*=.16;rough=.59;occ=.31+.247*sin(bendT()*1.63-info.y*.319);
   }else if(id<10.5){
    base=mix(ivory,vec3(.263,.24,.16),sm(.57,.08,st.y))*(.592+t*.46);
    float streak=sm(.69,.81,sin(207.*st.x+13.*c+1.74*st.y));
    occ=.58+.38*sm(.0,.7,st.y);
    base*=.826+.22*grain+.161*streak;
    emit=.038*cyan*P.y*(.33+streak*.47)*sm(.31,.0,st.y);
    N=sideN(mix(N,faceN(wp,N),.53),V);
    N=bump(N,wp,.004*grain+.012*t);
   }else{
    base=ivory*.45;emit=mix(cyan,amber,.09)*(.09+.83*sm(.5,.77,c))*P.y;
    if(id>11.04&&id<11.15){
       base=vec3(.16,.42,.513);
       float lightup=sm(.04,.92,openEye());
       float sparkle=sm(.29,.81,grain)*.57+.47*sm(.31,.91,abs(dot(V,N)));
       emit=mix(cyan,amber,sm(.584,.99,info.z)*.83)*P.y*(.079+.347*lightup)*(.32+info.w)*(.371+.64*sparkle);
       spec*=.88;
    }else if(id>11.15){
       base=vec3(.016,.086,.081)*(.38+.913*grain);
       float flange=sm(.32,.02,abs(st.y-.277));
       base+=id<11.26?vec3(.139,.158,.12)*flange*(.244+.76*grain):vec3(-.023,-.033,-.018);
       float rim=sm(.774,.99,cos(st.x*138.23+grain*4.));
       emit=cyan*P.y*.103*flange*rim*(id<11.26?1.:.16);
       N=bump(N,wp,.006*grain+.00161*rim);
       spec*=id<11.26?.796:.089;
       if(id>11.27){occ=.118;sh*=.14;base*=.13;}
    }
   }
 }else if(id>25.5){
   float cap=sm(.38,.16,length(st-.5));
   float rim=sm(.608,.951,st.y);
   float ash=.74+.221*sin(47.*st.x+info.y);
   base=id>26.5?mix(vec3(.417,.511,.396),vec3(.014,.052,.061),cap):mix(vec3(.023,.166,.181),vec3(.612,.542,.317),rim)*ash;
   rough=.416;spec=vec3(.136);
 }else{
  /*FLORA*/
 }
 float direct=sat(dot(N,ld)),edge=pwr(1.-sat(dot(N,V)),3.4);
 vec3 amb=mix(vec3(.018,.087,.151),vec3(.146,.37,.45),sat(.5+.5*N.y));
 vec3 skyCol=mix(amb,mix(vec3(.18,.23,.24),vec3(.41,.659,.817),.5+.5*N.y),dry);
 vec3 glow=mix(vec3(.54,1.13,1.26),vec3(2.6,1.93,1.08),dry);
 vec3 high=specular(N,V,ld,rough,spec);
 float nl=direct*(1.+cst*(1.-dry)*1.46);
 float insideMouth=(id>4.76&&id<5.7)?sm(.47,.0,min(st.y,1.-st.y))*.04:id>11.27&&id<11.45?.08:1.;
 vec3 scatter=mix(vec3(.017,.072,.117),vec3(.276,.215,.16),dry)*edge*insideMouth;
 col=base*(skyCol*occ+sh*glow*nl)+sh*glow*min(vec3(7),high)*(1.+cst)+scatter+emit*mix(1.,.52,dry);
 col+=subsurface*vec3(.056,.46,.326)*(.2+sh*.87);
 vec3 Rr=reflect(-V,N);
 col+=min(vec3(3.),mix(deep(Rr),white(Rr),dry))*fres(spec,sat(dot(N,V)))*.37*insideMouth;
 col=fog(col,wp);
 if(dry>.5){float k=eclipseAtLens();col*=mix(vec3(1.,.978,.967),vec3(.814,.935,.971),k);}
`;
const skyFS=`
 void main(){
  vec3 d=ray(uv());
  vec3 col;
  if(cu.w>.5){
    col=white(d);
  }else{
    col=deep(d)*1.042;
    vec2 k=d.xz/max(.04,d.y);
    float light=pwr(dot(d,lightDir),5.);
    float pat=f2(k*2.1+vec2(T*.27,T*.068));
    float n=f2(k*4.1-vec2(T*.09,pat*.84)+3.);
    float line=abs(pat-n);
    float surf=sm(.12,.86,d.y)*(sm(.25,.0,line)*sm(.59,.28,pat)+.35*pat);
    col+=vec3(.057,.52,.56)*surf*(.45+light*2.);
    col+=vec3(.44,.8,.68)*pwr(dot(d,lightDir),850.)*.9;
    col*=.68+.32*sm(9.,24.,T);
    // Approach the sunlit underside of the sea. The edge of the refracted
    // window breaks over the moving wave normals. Narrow slits of warm sky
    // show through a colder, darker body of water.
    if(T<21.9){outColor=vec4(col,1.);return;}
    float rise=sm(22.,32.72,T);
    float q=sat(dot(d,lightDir));
    float reach=(mix(42.,8.14,sm(32.,41.,T))-eye.y);
    vec2 hit=d.xz*(reach/max(.17,d.y))+eye.xz;
    vec2 h=.134*hit+vec2(T*.18,T*.051);
    vec2 dr=vec2(.71*sin(h.y*.74+T*.54),.83*cos(1.453*h.x-.37*T));
    vec2 p=h*vec2(.887,1.431)+dr+.57*four(h*1.44+T*.091).wz;
    float lens=f2(p+T*.139);
    float l2=f2(spice*p*1.412+vec2(lens*1.91,-.47*T));
    vec2 fine=vec2(sin(4.1*p.y+4.*l2),cos(p.x*3.36+4.1*lens));
    vec2 slope=.34*(vec2(lens,l2)-.5)+.041*fine+.188*(four(p*7.+1.19*l2-T*.251).yz-.5);
    float open=sat(dot(d,normalize(vec3(-slope.x,1.,-slope.y))));
    float threshold=sm(.582,.759,open);
    float split=sm(.021,.0,abs(open-.682));
    float sample0=abs(v2(2.1*p+dr-vec2(.39,.071)*T)-v2(2.89*spice*p+vec2(.07,.19)*T));
    float glitter=sm(.051,.0,sample0)*(.31+.69*sm(.47,.82,l2));
    float watercut=sm(.267,.026,abs(lens-l2));
    float cel=sm(.063,.0,abs(sin(3.852*p.x+3.456*lens)+sin(3.6*p.y+l2*4.7)));
    float window=sm(.568,.904,d.y);
    float spark=sm(.722,.941,v2(p*3.2+fine*.33))*(.29+.71*lens);
    float body=sm(.126,.629,d.y);
    float caust=sm(.083,.791,d.y)*sm(.913,.371,lens)*(.467+.643*l2);
    float luminous=pwr(q,9.)+.6*pwr(q,46.);
    vec3 blue=mix(vec3(.0017,.011,.049),vec3(.006,.127,.292),sm(-.69,.71,d.y));
    vec3 green=mix(vec3(.004,.064,.097),vec3(.017,.479,.52),.19+.81*body);
    vec3 surface=mix(blue,mix(blue,green,.29+lens*.56),body);
    surface+=vec3(.018,.316,.29)*caust*(.13+.27*watercut+.18*threshold+.074*glitter);
    surface+=vec3(.118,.731,.821)*window*(.064+.261*l2+.049*split+.048*spark);
    surface+=vec3(.161,.69,.671)*(glitter*.039+cel*.026+watercut*.051)*threshold*body;
    vec3 corona=vec3(1.371,1.152,.619)*(.673+.624*threshold);
    float shock=sm(.982,.99988,q);
    surface+=corona*(.199*luminous*(.197+.51*lens+.681*glitter+.074*cel+.29*spark)+.14*shock);
    surface+=vec3(1.86,1.597,.923)*pwr(q,576.)*(.34+1.13*glitter+.98*spark);
    vec2 folded=hit*vec2(.51,.93)+1.17*slope-.417*T;
    float rip=v2(spice*folded+vec2(1.24*lens,1.191*l2));
    float strip=v2(spice*folded*1.35+vec2(-.61*T,l2*1.18));
    float arch=sm(.069,.011,abs(strip-rip))*sm(.371,.621,strip);
    float lowf=f2(hit*vec2(.193,.421)+.57*dr-.23*T);
    float contrast=sm(.461,.803,lowf);
    vec3 caustics=vec3(.118,.286,.301)*arch*(.131+.261*contrast+.39*luminous)+vec3(.021,.083,.120)*glitter+.34*corona*cel*pwr(q,31.);
    float swell=sm(.14,.847,d.y);
    float upper=swell*(.436+.59*sm(28.1,38.718,T));
    surface=mix(surface,surface*(.69+.327*rip+.279*contrast)+caustics,upper);
    surface+=vec3(.163,.289,.289)*body*sm(.561,.877,lens+.12*l2)*threshold;
    col=mix(col,col*vec3(.727,.418,.781)+surface*.712,rise);
    col+=pelagicLight(d,true);

  }
  outColor=vec4(col,1);
 }`;
const cam=[
 [[0,-.51,2.5,4.65,.44,3.3,2.31,57,.08],[3.,-.03,3.17,3.25,.22,3.18,.61,58,.0],[6.,.3,3.1,1.9,-.41,3.24,-1.84,59,-.08],[9.62,-.086,3.4,-.22,-.22,3.97,-3.,59,-.083],[11.8,.067,5.21,-1.49,.83,4.03,-4.23,56,-.042],[12.71,.168,6.26,-2.16,1.28,3.579,-4.67,56,-.055],[13.78,.98,6.75,-3.72,2.24,2.472,-4.62,55.2,-.031],[14.7,2.57,5.82,-5.11,3.28,.68,-4.48,54,.053],[15.43,4.067,3.491,-6.037,3.35,.491,-4.57,49,.061],[16.,4.66,1.68,-6.34,3.35,.52,-4.63,48,.031]],
 [[16.,4.94,.62,-6.35,3.35,.49,-4.61,39,-.1],[19.5,4.51,.82,-6.1,3.35,.435,-4.62,46,-.057],[21.7,5.36,.55,-6.66,3.35,.362,-4.63,46,.046],[24.,10.6,-.18,-11,1.72,.1,-2.05,54,.095],[28.1,15.,4.82,-19.65,0,1.3,.19,56,.079],[32.5,10.7,9.16,-24.9,0.,1.44,.1,53,-.073]],
 [[32.5,-19.,-10.7,-22.,-.64,3.56,-1.,58,.112],[35.,-14.7,-14.3,-25.,0.,3.2,.23,61,.036],[38.,-6.02,-19.96,-19.6,1.,4.,0,65,-.091],[41.,2.6,-15.32,-4.78,1.,1.,3.41,61,-.268]],
 [[41.,-12.,6.68,-27.2,0.,8.,-1.2,48,-.024],[43.,-10.2,4.83,-28.,.15,5.1,-1.07,51,.021],[46.,-4.6,-1.95,-32.6,1.,-1.,-1.44,49,.016],[49.,5.8,-6.98,-35.8,1.5,-1.28,0.,48,.03],[52.,15.,-6.24,-32.,1.,-.59,0.,48,.028],[55.,22.,-4.12,-26.65,1.,-2.8,0.,47,.042]]
];
// Every holdfast is attached to a point on the dorsal surface, even during a wing stroke.
function garden(s){
 const g=s.gl,randA=rand(7621),bins=Array.from({length:9},()=>[]);
 const put=(kind,x,z,h,a=randA()*tau,hue=randA())=>{
   const [l,r]=shape(x);
   if(z<l+.92||z>r-.54)return;
   const y=floorAt(x,z)-.054-.06*h;
   bins[kind].push(x,y,z,h,a,hue,randA(),randA())
 };
 // Paired tree ferns along the sunken route with a clear sight line through the middle.
 for(let d of [-1,1]){
  for(const [j,z] of [4.33,3.28,2.21,1.09,-.26,-1.21,-2.53,-3.21].entries()){
    let x=d*(1.16+.78*randA()-.1*d*cos(z*2.));
    put(j%3===1?1:0,x,z+.16*d,1.7+1.9*randA(),d*1.25+randA(),.22+.45*randA());
    put(2,x*.84,z-.39*d,.76+randA()*.76,randA()*.62+d*.47,randA());
    if(j%3!==1)put(1,x*.85,z+.47,1.1+.71*randA(),randA()*5.,.16*randA()+.71);
  }
 }
 for(let i=0;i<68;i++){
   const x=(1.98+randA()*2.34)*Math.sign(randA()-.5),z=-2.57+randA()*7.17;
   const k=i%5===0?1:i%4===0?2:0;
   put(k,x,z,(2.9-.43*abs(x))*(.69+randA()*.87))
 }
 for(let i=0;i<320;i++){
  const x=(randA()-.5)*12.,z=-3.72+randA()*8.6;
  if(abs(x)<.87&&z<4.4)continue;
  const h=(1.-min(1,abs(x/6))*.82)*(.54+1.13*randA());
  put(i%7===0?1:3,x,z,h)
 }
 for(let i=0;i<1950;i++){
  const x=(randA()-.5)*13.,z=-3.65+randA()*9.27;
  const h=(.27+randA()*.57)*mix(1,.4,smooth(1.1,6,abs(x)))*mix(.28,1.,smooth(.15,.91,abs(x)));
  const k=i%11===0?5:4;
  put(k,x,z,h);
 }
 for(let i=0;i<450;i++){
  const x=(randA()-.5)*12.4,z=-3.53+randA()*8.32;
  if(abs(x)<.68&&z<4.65)continue;
  const h=(.144+randA()*.48)*mix(1.,.56,smooth(1.1,5.7,abs(x)));
  put(i%5===1?7:i%4===0?8:6,x,z,h);
 }
 for(let i=0;i<1400;i++){
   const x=(randA()-.5)*2.75,z=-4.3+randA()*9.2;
   let h=(.118+randA()*.313)*(.71+.25*sin(x*13.+z*2.)+.12*cos(z*3.45));
   const profile=sin(2.*x+z*3.1)+.61*cos(9.2*x-z*1.81);
   const type=i%8===0?5:i%6===0?4:profile>.64?7:profile<-.41?8:6;
   put(type,x,z,h*(type===7?1.153:1.));
 }
 // Estimate the warm and cool bounce per colony in its rest coordinates.
 // High fronds catch the ceiling, low sponges receive the amber downlight.
 const lamp=[];
 for(let i=0;i<bins[1].length;i+=8){
    const [x,y,z,size,angle,pigment,seed]=bins[1].slice(i,i+7);
    const top=add([x,y,z],ry([0,size*.97,size*.124],angle));
    lamp.push([top,size,.44+.56*seed,smooth(.666,.75,pigment)]);
 }
 const lightBuff=(batch,list)=>{
    const data=new Float32Array(list.length/4);
    for(let i=0;i<list.length;i+=8){
       const p=list.slice(i,i+3);
       p[1]+=.67*list[i+3];
       let a=0,b=0;
       for(const [q,r,w,h] of lamp){
          const x=p[0]-q[0],y=p[1]-q[1],z=p[2]-q[2];
          const d=(x*x+z*z+.62*y*y)/(r*r);
          const off=w*max(0,1.-.39*d)**3/(.29+d);
          a+=off*h;b+=off*(1.-h);
       }
       data[i/4]=a/(1.+a);
       data[i/4+1]=b/(1.+b);
    }
    g.bindVertexArray(batch.vao);
    const colors=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,colors);g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);
    g.enableVertexAttribArray(7);g.vertexAttribPointer(7,2,g.FLOAT,false,8,0);g.vertexAttribDivisor(7,1)
 };
 const plants=[];
 for(let kind=0;kind<bins.length;kind++){
   const m=mesh(),rn=rand(9357+kind),{tag,aux,tube,thread,orb,grid,face}=m;
   let rough=0;
   function blade(base,top,width,a,spread,bend,mat,detail){
     tag(mat,kind,1,rn());
     grid(detail>5?9:2,detail>5?detail*2:detail,(u,v)=>{
       const x=u*2-1,ph=a+v*.262+.117*sin(v*5.413+a+1.);
       const off=sin(PI*v)*bend;
       const r=spread*pow(v,1.19);
       return add(base,ry([x*width*pow(sin(v*PI),.697)*(.918+.082*sin(v*PI*7.5+a)),
        top*v+off-abs(x)*.269*width*sin(v*PI)+(.138*x+.049*x*x)*width*sin(v*PI*4.3+a),
        r-.16*width*abs(x)*sin(v*PI)],ph))
     },true)
   }
   function plumose(base,top,width,a,spread,bend){
     const curve=v=>add(base,ry([.012*sin(v*3.26),top*v+sin(v*PI)*bend,spread*pow(v,1.113)],a+v*.163));
     tag(12,kind,1,rn());thread(21,curve,w=>.0071*(1.-w*.77),6);
     for(const sign of [-1,1]){
       for(let l=0;l<15;l++){
         let ph=(l+.72+.18*sign)/16.,size=.446+.64*sin(ph*PI),b=curve(ph);
         const seed=rn();
         tag(13,kind,1,seed);
         grid(2,5,(u,v)=>{
             const x=sign*v*size*width*(.874+seed*.517);
             const j=(u-.5)*sin(v*PI);
             return add(b,ry([x,.014*sin(v*PI)+v*v*(.037-.035*seed)+.013*j+.00271*sin(PI*v)*cos(u*tau),.043*v+.027*j+v*v*.028],a+ph*.163+.099*sin(l*.346)))
         },true)
       }
     }
   }
   if(kind===0){
     tag(12);
     thread(12,t=>[.072*sin(3.*t),t,-t*t*.215],t=>.044-.031*t,6);
     for(let i=0;i<13;i++){
       const a=i*2.41,t=.134+i/16.;
       const base=[.072*sin(3.*t),t,-t*t*.215];
       if(i%3!==0)plumose(base,.09+t*t*.186,.064+.018*rn(),a,.49*(1.-t*.46),.186*(1.-t*.28));
       else blade(base,.08+t*t*.18,.063+.024*rn(),a,.48*(1.-t*.49),.19*(1.-t*.33),13,16)
     }
     blade([0,.91,-.174],.23,.059,.01,.14,.077,13,10)
     // One new frond is just unrolling beside the older canopy.
     for(let j=0;j<3;j++){
       const t0=.524+.147*j,a=1.94+j*2.73;
       const base=[.072*sin(3.*t0),t0,-t0*t0*.215];
       const trunk=v=>add(base,ry([-.036*v*v,.174*v,.21*(v-.183*v*v)],a));
       const root=trunk(1);
       const curl=v=>{
         const theta=2.*PI*v*1.346,r=.058-.048*v;
         return add(root,ry([-.008*sin(3*v),r*sin(theta),.058-r*cos(theta)],a))
       };
       tag(12,j,1,.94);thread(10,trunk,t=>.0097-.0029*t,5);
       tag(12,j,1,.61);thread(36,curl,t=>.0063-.0037*t,6);
       for(let k=1;k<=8;k++){
         const u=k/10,h=curl(u),d=unit(sub(curl(u+.008),h));
         tag(12.5,k,1,.31+.52*rn());
         orb(h,.0062,.0103,.0051,6,4,basis(d))
       }
     }
   }else if(kind===1){
    // Stalked hydroids: one umbrella is a colony. Its living edge is
    // scalloped in twelve lobes with smaller, asymmetrical radial canals.
    const stalk=t=>[.144*sin(PI*t)+.031*sin(t*9.),t,.124*t*t-.087*sin(t*PI)];
    tag(14);thread(29,stalk,t=>.016+.048*(1.-t)**3+.048*t**12,10);
    const capCenter=stalk(1);
    const cap=(th,v)=>{
      const r=.368+.029*cos(th*12.)+.013*sin(th*4.)+.004*cos(th*36.);
      let z=v*(1.482-.49*v);
      let h=.109-.179*pow(v,1.51)-.061*v**5;
      h+=v**1.5*(.023*cos(6.*th)+.058*cos(th*12.)*v**.8+.015*sin(th*25.+v*3.39)*v**3);
      h+=.021*sin(th*3.+.36)*v;
      return add(capCenter,pol(z*r,th,h))
    };
    tag(15);grid(168,19,(u,v)=>cap(u*tau,v),'ring');
    // The scalloped outer ring is rolled over the translucent bell.
    tag(15.1);thread(176,t=>cap(t*tau,.981),t=>.0032+.002*(.5+.5*cos(12.*tau*t)),5);
    for(let i=0;i<26;i++){
      const seed=rn(),th=i*tau/26+.053*rn();
      let h=i%3?.102+.321*seed:.397+.166*seed;
      let r=.002+.003*rn();
      let anchor=cap(th,i%2?.961:.793);
      const line=u=>{
        let a=th+.21*sin(3.1*u+th),s=u*(.014+.026*seed+.016*sin(u*14.+th));
        let sweep=pol(s,a,-h*u);
        return add(anchor,add(sweep,[.024*sin(12*u)*u,0,.018*(cos(18*u)-1.)*u]))
      };
      tag(16,i/26,1,seed);
      thread(17,line,t=>r*(1.-t*.673+.18*sin(12.*t+4*th)),4);
      tag(17,i/26,1,seed);orb(line(1.),.0037+.0028*seed,.0074+.0057*seed,.0037+.0028*seed,7,4);
      if(i%3!==0){
          tag(17,i/26,1,seed);
          orb(line(.412+.38*rn()),.0031,.0048,.0031,5,3)
      }
    }
    for(let k=0;k<7;k++){
      const a=k*tau/7,swirl=t=>add(stalk(.73+.27*t),pol(.024+.089*sin(t*3.17),a+2.64*t));
      tag(14,k,1,rn());thread(11,swirl,v=>.0044+.0023*v,4);
    }
   }else if(kind===2){
    // Gorgonian branches grow through the forks. A ring of pinnules
    // surrounds each feeding polyp, above a small, reflective cup.
    const fork=rand(4131);
    function branch(pos,a,l,w,n){
      const end=add(pos,[sin(a)*l,cos(a)*l,(rn()-.47)*.143]);
      const seed=rn();
      tag(18,n,1,seed);
      const bend=v=>add(lerp(pos,end,v),[.09*l*sin(a*2.79+.03)*sin(v*PI),.0,.071*l*sin(2.*a+.07)*sin(v*PI)]);
      thread(3,bend,v=>w*(1.-v*.294+.121*cos(v*tau)),6);
      if(n<1){
       tag(19,0,1,seed);orb(end,w*1.26,w*1.61,w*1.26,7,4);
       const b=basis(sub(end,pos));
       for(let i=0;i<7;i++){
         const phi=i*tau/7,h=w*(1.66+.93*fork());
         const petal=v=>ax(end,b,pol(w*(.57+.93*v*v+.19*sin(PI*v)),phi,h*v));
         tag(19.4,i,1,seed);
         grid(1,3,(u,v)=>mad(petal(v),unit(ax(O,b,pol(1,phi+PI*.5))),w*(u-.5)*(.481+.164*sin(PI*v))),true)
       }
       return
      }
      branch(end,a*.77+.25+rn()*.43,l*(.69+rn()*.16),w*.72,n-1);
      branch(end,a*.77-.25-rn()*.43,l*(.69+rn()*.16),w*.72,n-1)
    }
    branch(O,.04,.274,.044,5)
   }else if(kind===3){
    for(let i=0;i<9;i++){
     const a=i*2.4;
     blade(O,.34+.61*rn(),.08,a,.148+.31*rn(),.16,20,5)
    }
   }else if(kind===4){
    for(let i=0;i<5;i++){
     const a=i*2.4;
     blade(pol(.11,a),.73*rn()+.32,.049,a,.342*rn(),.087,21,4)
    }
   }else if(kind===5){
    for(let i=0;i<5;i++){
     let a=i*2.4,r=rn()*.27,h=.45+rn()*.58;
     tag(22);tube(pol(r,a),pol(r*1.4,a,h),.028,.012,4);
     tag(23,i,0,rn());
     grid(8,7,(u,v)=>add(pol(r*1.4,a,h),pol(.053*sin(PI*v)**.72*(.87+.22*sin(u*tau*5.)),u*tau,(v-.5)*.28+.031*v*sin(u*tau*4.))),'ring')
    }
   }else if(kind===7){
     // A crown of individually curling tentacles on a folded basal disk.
     tag(23.2);
     grid(15,4,(u,v)=>{
        const radius=.239+.158*v+.036*sin(u*tau*6.+v);
        return pol(radius,u*tau,.107+v*.283+.027*sin(u*6.*tau))
     },'ring');
     for(let j=0;j<18;j++){
        const seed=rn(),a=j*2.39996,bend=.09+.21*seed,r=.081+.293*rn();
        const height=.421+.22*rn()-.31*r;
        tag(23.3,j,1,seed);
        grid(5,6,(u,v)=>{
          let w=.056*(.74+seed*.31)*(.677+.32*cos(3.1*v)+.56*exp(-((v-.804)**2)*66.))*smooth(1.01,.871,v);
          const rad=r+.021*sin(v*6.)+bend*v*v;
          const p=pol(rad,a+.341*sin(v*4.),.304+v*height);
          return add(p,pol(w,u*tau))
        },'ring')
     }
   }else if(kind===8){
     // Tiered table corals: broad cupped sheets grow out from a common rock.
     tag(23.6);
     for(let j=0;j<4;j++){
        const seed=rn(),a=2.37*j,loc=pol(.241,a,.171+.116*j);
        const radius=.74-j*.087+.167*seed;
        tag(23.6,j,1,seed);
        grid(23,5,(u,v)=>{
           const th=u*tau;
           const lobe=.86+.091*sin(5.*th+seed*6.)+.072*cos(9.*th+a);
           return add(loc,pol(radius*v*lobe,th,.131*v+.141*v*v+.067*cos(7.*th+a)*v*v+.014*sin(12.*th*v)))
        },'ring')
     }
     tag(24);orb(O,.41,.49,.386,8,4)
   }else{
    // Fluted tube sponges, with an actual rim and a recessed opening.
    tag(24);orb(O,.78,.767,.67,11,7);
    for(let i=0;i<6;i++){
     const a=rn()*tau,r=.41+rn()*.51,t=.61+rn()*.39;
     const base=pol(r*.57,a,.23),tip=pol(r,a,t);
     tag(25,0,0,rn());
     grid(10,6,(u,v)=>{
       const a=tau*u;
       const radial=[.197,.156,.139,.165,.156,.118,.079];
       const h=[0.,.431,.83,.95,1.,.971,.534];
       const bend=.018*sin(4*a+.267)+.021*sin(2*a-.417);
       const step=Math.round(v*6),shape=radial[step]*(1.+.084*cos(a*5.+2.3*v));
       let q=lerp(base,tip,h[step]);
       return add(q,pol(shape,a,bend*v+.058*sin(a+.614)*v**2))
     },'ring');
    }
   }
   const batch=m.upload(g);
   const data=bins[kind],nums=data.length/8;
   g.bindVertexArray(batch.vao);
   const buff=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buff);g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),g.STATIC_DRAW);
   for(let ix=5;ix<=6;ix++){g.enableVertexAttribArray(ix);g.vertexAttribPointer(ix,4,g.FLOAT,false,32,(ix-5)*16);g.vertexAttribDivisor(ix,1)}
   lightBuff(batch,data);
   plants.push([batch,nums])
 }
 // One shared column of water pushes every rooted plant. Neither branches
 // nor the little bulbs can move independently of the stems at a joint.
 const fullVS=`
  float phi=wingTime(bendT()),f=bendT();
  float height=max(0.,A.y),s=sat(height);
  float height0=hold.w;
  float id=H.x;
  vec3 natural=A;
  float seed=phase.z;
  float gentle=.63*sin(f*1.17+dot(hold.xz,vec2(.793,.517)))+.33*cos(.671*f-1.53*height+.64*seed);
  float shock=sm(8.713,10.28,T)*sm(14.61,10.88,T);
  float wake=.067*sm(18.631,24.3,T)*sin(.93*phi+hold.x*.346);
  float release=sm(40.62,44.7,T);
  float stiffness=id>=24.?.122:id>17.5&&id<20.?.71:1.;
  float strain=shock*(.348+.181*sin(2.61*f-.64*hold.z+.51*height));
  float flash=.058*sin(f*3.32-A.z*4.8+seed*4.03);
  float spread=.92+.192*phase.w;
  float bend=s*stiffness;
  if(id>=14.&&id<=17.5) {
    // Bell, rim, pendent filaments and their end bulbs have a common pulse.
    float d=length(natural.xz-vec2(.031*sin(9.),.124));
    float swell=sin(f*(1.81+.35*seed)+11.*seed+2.37*d+3.61*height);
    float amount=sm(.08,.31,d);
    natural.xz*=1.+(.083*swell-.105*release)*amount;
    natural.y+=.022*swell*amount;
    float pull=sm(.861,.62,height)*amount;
    natural.xz+=pull*.063*polar(2.57*f+10.*height+1.7*seed);
    natural.y-=release*(.037+.051*(1.-s))*amount;
  }else if(id==13.||id==20.||id==21.) {
    float flutter=.016*sin(3.35*f+C.y*5.6+2.*height+seed*21.)*C.y*C.y;
    natural.y+=flutter*(.64+spread*.41);
    natural.x+=C.y*flash*.38;
    natural.y-=release*.24*C.y*height*(1.-.6*seed);
  }
  if(id>23.23&&id<23.45){
    natural.xz+=C.y*C.y*vec2(.117*cos(2.41*f+3.51*seed-1.71*C.y),.061*sin(2.44*f+1.7*C.y-1.14*H.w));
    natural.y+=.062*sin(2.1*f+9.34*H.w+11.78*seed)*C.y;
  }
  if(id>=24.){
    natural.y*=.87+.127*sin(phase.w*12.+A.x*4.+A.z*2.71)+.096*seed;
    natural.xz*=vec2(1.21-.46*seed,.773+.42*phase.w);
    natural.x+=.053*sin(f*1.18+13.14*phase.x+3.*A.z)*s*s;
  }
  mat3 pose=around(yy,phase.x+.052*gentle*s);
  float windPitch=(.143+.136*gentle+wake+strain+.18*release+.39*flash)*bend;
  float heel=(-.188*gentle+.116*strain-.026*sin(f+seed*11.53))*bend;
  pose=around(xx,windPitch)*around(zz,heel)*pose;
  natural.xz*=spread;
  p=hold.xyz+pose*natural*height0;
  n=pose*B;
  info=vec4(H.x,torch.xy,H.w);extra=vec4(A.y,phase.yzw);
 `+reefVS.slice(reefVS.indexOf(' float ang=finAngle('));
 const fs=`
   float seed=extra.z,valH=extra.x,r=extra.y,deco=info.w;
   float u=st.x,v=st.y;
   float noise=v2(st*14.2+vec2(seed,r)*13.);
   float bloom=P.y*(.65+.38*sin(.94*T+seed*12.+v*1.08));
   float root=sm(.0,.84,valH);
   vec3 tip=mix(vec3(.091,.843,.356),vec3(.353,.716,.084),seed);
   vec3 jade=mix(vec3(.003,.059,.068),vec3(.023,.191,.109),deco);
   float fr=pwr(1.-sat(dot(N,V)),2.);
   float veinNoise=v2(st*vec2(71.,49.)+vec2(seed*7.61,9.32*deco));
   float contour=sm(.91,.02,abs(dot(N,V)));
   float chip=sm(.561,.79,noise+.082*veinNoise);
   float torchW=info.y,torchC=info.z;
   vec3 amberGlow=vec3(1.767,.462,.053);
   vec3 skylight=vec3(.058,.75,.869);
   float pulse0=1.+.15*sin(T*1.61-r*9.14)+.67*sm(8.63,10.38,T)*sm(12.902,10.62,T);
   vec3 goldLeaf=vec3(.97,.29,.052);
   vec3 rose=vec3(1.24,.091,.054);
   vec3 azure=vec3(.07,.91,1.47);
   base=jade*.5;rough=.43;occ=.32+.68*root;
   if(abs(id-13.)<.2||abs(id-20.5)<.75){
     float g=abs(u-.5);
     float edge=sm(.048,.0,min(u,1.-u));
     float rib=sm(.043,.003,g);
     float veinP=v-.166*g+.017*sin(16.*v+seed*17.)*g;
     float veins=sin(veinP*143.+2.4*noise);
     float fine=sm(.82,1.,veins)*sm(.047,.004,fwidth(v));
     float cells=sm(.43,.51,abs(v2(st*vec2(27.,74.)+seed*63.)-.5));
     float capillary=sm(.71,1.,sin(veinP*521.-17.*g+2.8*noise))*sm(.016,.001,fwidth(v));
     float spoils=sm(.68,.96,noise)*sm(.243,.46,g);
     float dent=sin(veinP*174.)*.116+sin(veinP*79.)*.153;
     if(id==13.&&g>.39&&g> .49-.077*spoils+.13*dent+.008*noise)discard;
     float rim=sm(.067,.026,min(u,1.-u));
     float throat=sm(.03,.00,g);
     float cerise=sm(.56,.84,seed)*sm(.62,.177,abs(v-.491));
     float fern=id<13.1?1.:.27;
     float warm=.751*sm(.46,.829,r)*sm(.24,.73,deco);
     float harmony=sat(.22*deco+.24*seed+.13*sin(5.26*valH+7.*deco)+.49*warm);
     vec3 darkLeaf=mix(vec3(.007,.039,.058),vec3(.051,.214,.042),harmony);
     vec3 leaf=mix(vec3(.017,.413,.291),vec3(.511,.706,.103),harmony);
     float blade=sm(.0,.54,valH)*(.47+.45*sin(v*2.79));
     float cap=sm(.74,.98,v);
     float damask=.21+.49*noise+.216*veinNoise;
     float fleck=sm(.728,.976,veinNoise+.137*noise);
     base=mix(darkLeaf,leaf,(.352+.27*deco)*blade+.049*noise);
     base*=.286+.783*damask+.349*fine+.671*rib+.173*capillary+.14*cells;
     base*=1.-spoils*.573;
     if(id>19.5)base*=mix(vec3(.194,.718,1.),vec3(1.217,.674,.207),deco);
     vec3 aColor=mix(vec3(.053,1.43,.761),vec3(.891,1.23,.117),harmony);
     float shine=sm(.43,.84,seed)*sm(.027,.001,abs(g-.43))*sm(.427,.069,abs(v-.651));
     float vessel=(.127*throat+.083*fine+.132*rim+.181*cap+.21*shine+.027*capillary);
     float creep=sm(.09,.84,sin(v*6.91+2.76*T+.813*deco+seed*21.));
     float photo=sm(.17,.85,valH)*(.29+.73*creep)*(.31+.62*deco);
     emit+=bloom*aColor*fern*photo*(.123*fleck+.064*fr+vessel)*(.347+.79*v);
     emit+=bloom*mix(cyan,vec3(.137,.957,1.32),deco)*.21*fern*fleck*sm(.36,.76,v)*cerise;
     float thin=sm(-.197,.92,-dot(N,ld));
     subsurface=thin*(.09+.23*noise)*(.78+.22*cst);
     emit+=leaf*(thin*.287+.069*fr)*(.64+.37*deco)*root*(.43+.514*sh);
     N=sideN(mix(N,faceN(wp,N),.25),V);
     N=bump(N,wp,.0011*(rib+.37*fine+.134*noise+.16*cells)*sm(6.,.67,dist));
     rough=.337+.119*noise;
   }else if(id>14.94&&id<15.19){
      // Twelve primary radial canals fork under the thin film. A few
      // alternating lobes are lined with tiny, discrete light organs.
      float a=TAU*u;
      float ph=cos(a*12.);
      float count=sm(.487,.791,v);
      float wav=.118*sin(8.36*v+cos(3.*a)+4.8*seed)+.043*cos(26.3*v+7.*a);
      float ridge=sm(.273,.018,abs(sin(6.*a+wav)));
      float fil=abs(sin(6.*a+wav));
      float fork=sm(.079,.014,abs(fil-.44*sm(.47,.793,v)));
      float fork2=sm(.056,.003,abs(fil-.173*sm(.59,.891,v)));
      float micro=sm(.093,.005,abs(sin(48.*a+3.71*fil+.83*v+.913*noise)));
      float outer=.51+.49*sin(ph*2.619+36.*a+13.*seed);
      float hill=sm(.061,.001,abs(v-.728+.071*ph+.016*sin(19.*a)));
      float sect=abs(sin(6.*a-wav*.917))+.21*cos(5.1*v+a*4.58)+.057*noise;
      float sac=sm(.419,.069,length(vec2(sect-.74,(v-.588)*3.91)));
      float pool=sm(.033,.007,abs(length(vec2(sect-.74,(v-.588)*3.91))-.311));
      float cell=sm(.511,.957,v2(vec2(71.*u,v*28.)+vec2(1.,.073*ph)+seed));
      float sparkle=sm(.761,.926,veinNoise+.173*noise);
      vec3 icy=mix(vec3(.014,.318,.731),vec3(.038,1.21,1.146),.73*seed+.14*ph);
      vec3 hot=mix(vec3(.567,.099,.022),vec3(2.81,1.222,.158),.46*noise+.136*outer+.268*ridge);
      vec3 lamp=mix(icy,hot,sm(.647,.774,r));
      vec3 peak=mix(vec3(.321,1.641,1.527),vec3(2.34,1.261,.337),sm(.68,.752,r));
      float edge=sm(.943,.994,v);
      float heart=sm(.42,.041,v);
      float veins=(.271*ridge+.26*fork+.093*fork2+.157*micro+.083*hill)*sm(.061,.381,v);
      float drift=.74+.27*sin(T*2.041-6.61*v+3.13*seed+ph*.31);
      float twinkle=.13+.91*sm(.451,.979,sin(v*5.331+2.3*T+12.*seed));
      float rim=sm(.923,.987,v);
      float inside=sm(.99,.544,v);
      base=lamp*(.073+.089*noise+.122*sac+.071*cell);
      base+=vec3(.082,.123,.068)*root*noise*fr;
      float spots=.256*cell*count+.11*pool+.16*micro*count+.083*chip+.347*sparkle;
      float layer=spots*drift+veins+.07*noise+.185*heart+.049*sac;
      emit=lamp*(.061+.96*layer+.273*edge*(.72+.44*ph))*bloom*pulse0;
      emit+=peak*((.052+.241*twinkle)*veins+.058*pool+.21*rim*outer+.074*sparkle)*bloom;
      emit+=lamp*(.093+.043*fr)*contour;
      float membrane=.126+.041*ph+.034*noise;
      subsurface=membrane*sm(-.03,.76,-dot(N,ld));
      if(id>15.04){
        float bead=sm(.18,.92,sin(v*511.+2.4*seed));
        emit=peak*(.282+.292*bead+.117*chip)*bloom*drift;
        spec*=.42;
      }
      N=sideN(mix(N,faceN(wp,N),.25),V);
      N=bump(N,wp,(.0032*ridge+.0016*fork+.0014*cell+.00082*micro+.001*noise)*sm(5.,1.,dist));
      rough=.287+.097*noise;
   }else if(id==16.||id==17.||id==14.){
      float w=sm(.632,.751,r);
      vec3 dye=mix(mix(azure,cyan,seed),amber,w);
      float bud=sm(.357,.789,sin(37.*v+8.*deco+3.1*r-3.82*T));
      float gain=.71+.33*cos(deco*26.+seed*11.+1.73*T-v*2.58);
      if(id<14.5){
         float channel=sm(.83,.997,sin(41.*u+5.35*v+.91*noise));
         base=mix(jade,vec3(.376,.157,.073),w)*(.39+.581*noise+.281*channel);
         emit=dye*bloom*root*(.013+.12*channel+.051*fr);
         N=bump(N,wp,.00093*channel+.0021*noise);
      }else{
         base=dye*(.183+.189*noise)*.714;
         emit=dye*bloom*root*(id==17.?1.66+.93*fr:.201+.759*bud+.29*fr)*gain*pulse0;
         if(id==17.)emit+=vec3(.831,1.12,.86)*bloom*(.081+.54*sm(.18,.85,abs(dot(V,N))));
      }
   }else if(id>=18.&&id<19.6){
      vec3 coral=mix(vec3(.486,.026,.113),vec3(.989,.267,.027),sm(.261,.798,seed));
      float stalk=sm(.51,.96,noise+.243*chip);
      float grooves=sm(.527,.971,sin(32.*u-2.19*v+deco)*.66+noise*.571);
      base=coral*(.191+.57*root)*(.427+.481*noise+.169*grooves);
      emit=coral*bloom*(id>18.5?.87+.43*fr:.041+.126*stalk+.024*grooves)*(.38+root*.91);
      emit+=mix(vec3(.623,.088,.054),amber,seed)*bloom*(id>19.1?.53+.78*v:.042*grooves);
      N=bump(N,wp,.0013*grooves+.003*noise);
      rough=.391;
   }else if(id<12.9){
      float groove=sm(.74,.94,sin(u*41.+2.08*noise+v*7.83));
      base=mix(jade,vec3(.078,.118,.054),seed)*(.23+.451*noise+.28*groove);
      emit=mix(cyan,vec3(1.214,.67,.052),seed)*bloom*root*(id>12.3?.349+.39*fr:.014+.113*groove+.030*fr);
      N=bump(N,wp,(.0026*groove+.0013*noise)*sm(5.,.361,dist));
   }else if(id==22.||id==23.){
      base=.065*tip;
      emit=mix(amber,cyan,sm(.42,.51,r))*bloom*(id==23.?.085+.55*sm(.01,.78,st.y)*(.62+.34*sin(u*39.+v*3.)):.042)*(.34+.57*r);
      if(id==23.)base+=vec3(.032,.128,.213)*noise;

   }else if(id>23.13&&id<23.5){
      vec3 hot=mix(vec3(.881,.104,.043),vec3(.941,.032,.254),r);
      vec3 cool=mix(vec3(.011,.144,.41),vec3(.12,.813,.782),deco);
      vec3 pod=mix(cool,hot,sm(.43,.58,seed));
      float inside=sm(.24,.81,v);
      float trail=sm(.19,.88,cos(3.4*deco+12.*seed+T*2.3-v*6.1));
      float dome=sm(.681,.814,v)*sm(.992,.812,v);
      float age=sm(.33,.84,valH);
      float end=sm(.66,.996,v);
      float gleam=(.147*inside+.161*end+.166*dome*trail);
      base=pod*(.16+.45*root+.05*chip);
      if(id>23.24){
         emit=pod*bloom*(.071+gleam+.029*fr)*(.54+1.26*age)*(.39+.681*deco);
         emit+=mix(vec3(.091,.86,1.53),vec3(1.754,.558,.12),sm(.353,.74,seed))*dome*bloom*age*(.211+.471*trail)*(.714+.32*fr);
      }else{
        base*=.31+.417*chip+.2*noise;rough=.47;
      }
   }else if(id>23.57&&id<23.74){
      float rim=sm(.826,.996,v);
      float veins=sm(.71,.983,sin(18.*TAU*u+.83*deco+2.61*noise));
      float dots=sm(.74,.831,v2(vec2(71.*u,11.14*v)+.41*noise+seed*6.7));
      float ridges=sm(.89,.998,cos(v*42.+6.13*noise));
      vec3 shelf=mix(vec3(.44,.039,.114),vec3(.82,.192,.042),deco);
      shelf=mix(shelf,vec3(.094,.187,.256),sm(.471,.681,r));
      float row=.66+.21*noise+.38*veins+.128*dots;
      base=shelf*(.17+.436*valH+.136*veins+.16*chip+.141*ridges+.187*dots)*row;
      emit=mix(vec3(1.627,.326,.053),cyan,sm(.43,.647,r))*bloom*(.113*rim+.046*dots+.091*rim*veins+.043*fr+.037*veins)*v;
      N=bump(N,wp,(.00114*veins+.00081*ridges+.001*noise+.0017*dots)*sm(4.2,.41,dist));
      rough=.408;
   }else if(id==24.||id==25.){
      float k=f3(vec3(wp.xz*7.,ref.x*1.46)+wp*1.46);
      base=mix(vec3(.01,.024,.031),vec3(.09,.185,.049),k);
      if(id==25.){
         vec3 reef=mix(vec3(.661,.061,.066),vec3(.616,.179,.053),r);
         reef=mix(reef,vec3(.024,.244,.151),sm(.576,.841,seed));
         float lip=sm(.25,.061,abs(v-.654));
         float web=sm(.731,.968,sin(u*93.72+v*9.+3.43*noise));
         float inside=sm(.831,.69,v);
         float rib=sm(.813,.968,sin(56.52*u+3.*noise));
         float cells=sm(.51,.82,v2(vec2(24.*u,8.*v+noise)*1.82)+.093*chip);
         base=reef*(.063+.417*noise+.144*web+.23*lip+.18*rib+.277*cells)*inside+vec3(.005,.014,.014);
         emit=reef*(.039+.16*web+.098*cells)*lip*bloom*inside;
         emit+=mix(vec3(1.08,.298,.117),cyan,sm(.587,.821,seed))*bloom*lip*(.142*chip+.027*fr+.043*rib);
         N=bump(N,wp,(.0014*rib+.0011*web+.00121*noise+.00084*cells)*inside);
         spec=vec3(.045);
         occ=.261+.43*lip;
         rough=.416;
       }else{
          base*=.53+.21*chip;
          N=bump(N,wp,k*.018);
       }
   }
   float low=1.-.614*sm(.39,.97,valH);
   float bioBounce=low*(.22+.577*noise+.16*fr+.078*chip)*(.387+.67*sat(N.y));
   vec3 castGlow=amberGlow*torchW*torchW+skylight*torchC*torchC;
   if(id>19.89) {
     float spark=sm(.31,1.4,cst);
     emit+=vec3(.060,.136,.115)*spark*root*bioBounce*(.621+.473*seed);
     base*=.86+.51*root;
   }
   emit+=castGlow*(.041*bioBounce+.527*base)*(.61+.391*root)*bloom*pulse0;
 `;
 const draw=s.solid((mode)=>{
    for(let [i,[batch,number]] of plants.entries()){
      if(mode===2&&i>3)continue;
      batch(mode===2?Math.min(number,56):mode===3?Math.min(i<3?number:130,number):number)
    }
 },fullVS,reefFS.slice(0,reefFS.indexOf(' if(id<11.5){'))+'{'+fs+'}'+reefFS.slice(reefFS.indexOf(' float direct=sat(dot(N,ld))')),
    {v:'layout(location=5) in vec4 hold;layout(location=6) in vec4 phase;layout(location=7) in vec2 torch;'});
 return draw;
}

function fauna(s){
 const g=s.gl,f=mesh();
 // Forked caudal fin. Local X points downstream. Give the flank scales a
 // separate parametrisation from the fin rays so the shoal reads in silhouette.
 f.tag(1);f.grid(16,11,(u,v)=>{
   let r=pow(Math.max(.000001,sin(u*PI)),.675)*(1.31-.99*u);
   const z=.115*r*sin(v*tau);
   const y=.173*r*cos(v*tau)+.017*sin(u*7.);
   return [u-.49,y,z]
 },true);
 f.tag(2);
 for(const k of [-1,1]){
   f.grid(4,5,(u,v)=>[.33+.29*u+(.097*u*u-.084)*v,.017+k*u*(.026+.181*v**1.2),.019*u*sin(PI*v)],true);
   f.grid(6,1,(u,v)=>[-.22+.45*u+.104*v,.135+k*.022+.064*sin(u*PI)+.108*v*Math.pow(1.-u,.7),k*.005*v],true);
   f.tag(2);
   f.grid(5,2,(u,v)=>[-.226+u*.34,-.004-u*.092+.107*v*sin(u*PI),k*(.072+u*.127+.014*v)],true);
   f.tag(3);f.orb([-.314,.067,.088*k],.033,.032,.019,7,5);
   f.tag(4);f.orb([-.322,.068,.102*k],.02,.022,.012,6,4);
   f.tag(2);
 }
 const school=s.solid(f,`
   float i=float(gl_InstanceID),t=T;
   vec3 a=hash33(vec3(i,13.1,4.1)),b=hash33(vec3(i,14.37,9.02));
   float radius=a.z,len=.146+.184*b.x;
   vec3 off;vec3 swim;
   float f=sm(9.36,13.95,t);
   if(i<465.){
     float q=a.x+.022*min(t,16.),x=q*17.8-10.1;
     vec3 start=vec3(x,3.8+.63*cos(.77*x+t*.69)+b.z*1.24, -2.15+a.y*3.52+.45*sin(x*1.19+t*1.04));
     float fly=f*(4.7+5.54*b.z);
     start.y+=fly*b.y;
     start.x+=fly*2.83*sign(b.z-.51);
     start.z+=fly*(-1.3+.8*b.x);
     off=start;
     swim=normalize(vec3(1.+f*4.34*sign(b.z-.51),-.54*sin(.77*x+t*.69)+b.y*f,.576*cos(x*1.19+t*1.04)-f));
     len*=.58;info.y=1.;
   }else if(T<16.){
     // A second, compact shoal streaks out of the fern crowns just
     // ahead of the camera. Individual rows start a little later.
     float row=mod(i,6.),side=mod(row,2.)<.5?1.:-1.;
     float run=sm(8.54+.264*row,12.64+.172*row,t-.24*b.z);
     float emerge=sm(7.12,9.63,t-.11*row);
     float cluster=(a.x-.5)*1.49;
     float x=side*(4.01-3.79*emerge+8.1*run);
     float y=3.59+.154*row+.58*emerge+3.18*run;
     float z=-2.28+.142*row-.453*run-3.15*run*run;
     off=vec3(x+cluster,y+a.y*.48+.32*sin(x*1.47+cluster+.5*t),z+.56*(b.z-.5)+.26*cluster);
     swim=normalize(vec3(side*mix(-1.,1.,sm(.0,.14,run)),.41+.21*sin(3.24*x+t+cluster),-.253-.27*run));
     len*=.289*emerge;info.y=1.;
   }else{
     float j=floor((i-465.)/307.);
     float q=a.x*4.2+j*1.56+t*(.33+.053*j);
     float r=10.8+j*4.14+(a.y-.5)*4.61+2.4*cos(q*3.3);
     off=vec3(r*cos(q),4.21*sin(q*1.53+j)+b.y*4.61+1.2+j*.44,r*sin(q));
     swim=normalize(vec3(-sin(q),.29*cos(q*1.53+j),cos(q)));
     len*=(.52+.34*b.z)*sm(21.99,23.87,T);
     info.y=.0;
   }
   extra.xyz=A;
   float fin=sin(t*(11.+a.y*5.)-p.x*5.+8.*b.y);
   p.z+=fin*.173*sm(-.16,.65,p.x);
   p.z+=sm(-.03,.19,abs(p.z))*.021*cos(9.*t+a.x*20.)*sign(p.z);
   n.xz=rot(.471*fin*sm(.121,.433,p.x))*n.xz;
   vec3 side=normalize(cross(-swim,yy));mat3 m=mat3(-swim,cross(side,-swim),side)*around(xx,.323*sin(t*2.81+b.y*17.));
   float inFront=dot(off-eye,cam[2]);
   vec2 screen=vec2(dot(off-eye,cam[0]),dot(off-eye,cam[1]))/max(.01,inFront);
   float against=sm(.26,.12,length(screen));
   len*=1.-against*sm(8.,2.,inFront)*sm(21.7,23.,T)*.98;
   p=off+(m*p)*len;n=m*n;
   info.zw=b.xz;extra.w=len;
 `,`
    if(dist<.295||extra.w<.0016)discard;
    float U=extra.x+.49,v=extra.y;
    float q=info.z;
    float a=sin(U*31.+v*2.1+.72*sin(v*14.));
    float bar=sm(.81,.96,a)*sm(.29,.48,U)*sm(.843,.63,U);
    bool sideFish=info.y>.01;
    vec3 seaBlue=vec3(.031,.169,.262),pearl=vec3(.744,.942,.83);
    vec3 ink=mix(seaBlue,vec3(.007,.064,.196),q);
    vec3 band=mix(vec3(.996,.28,.032),vec3(.99,.648,.065),info.w);
    vec3 flank=mix(ink,pearl,sm(.105,-.087,v));
    float stripe=sm(.059,.012,abs(v-.016+.026*sin(U*6.)));
    vec3 silver=mix(vec3(.136,.577,.771),vec3(.648,.833,.688),info.w);
    flank=mix(flank,silver,stripe*.7);
    float gill=sm(.022,.0,abs(U-.27+.062*cos(v*12.)));
    float marine=sm(.46,.59,q);
    if(sideFish)flank=mix(flank,mix(band,vec3(.016,.42,1.),marine),sm(-.112,.021,v));
    flank*=1.-.62*bar-.31*gill;
    float k=floor(v*54.);
    vec2 scale=fract(vec2(U*36.+k*.5,v*54.))-.5;
    flank*=.84+.36*sm(.37,.53,length(scale));
    vec3 glitter=specular(N,V,ld,.221,vec3(.093,.211,.29))*3.16;
    vec3 emission=mix(vec3(.94,.76,.41),vec3(.08,1.26,.944),info.w)*stripe*.137;
    if(info.x>1.5){
      if(info.x<2.5){
        float ray=sm(.74,.99,sin(st.y*43.+st.x));
        flank=mix(ink,mix(silver,band,sideFish?.84:.22),.35+.43*st.x+.114*ray);
        emission+=.081*silver*ray;
        glitter*=.14;
      }else{
        flank=info.x<3.5?vec3(.921,.652,.237):vec3(.002,.004,.013);
        emission=vec3(.0);
      }
    }
    vec3 sh=(flank*(.22+.83*sat(dot(N,ld)))+min(glitter,vec3(2.18))+emission+
        mix(vec3(.122,.341,.553),silver,.63)*pwr(1.-sat(dot(N,V)),4.)*.91);
    col=fog(sh,wp);
 `);
 // A school of slender glassfish streams through the lower canopy, dives
 // over the brow and opens like a curtain. The tangent of each swimming path
 // gives the fish its heading, including on the far side of a bend.
 const smelt=mesh();
 smelt.tag(1);
 smelt.grid(10,6,(u,v)=>{
    let r=pow(Math.max(.000001,sin(u*PI)),.657)*(1.31-.96*u);
    return [u-.5,r*.116*cos(tau*v),r*.083*sin(tau*v)]
 },true);
 for(let d of [-1,1]){
    smelt.tag(2);
    smelt.grid(3,2,(u,v)=>[.389+u*(.139+.139*v),d*u*(.019+.119*v),.016*u*v],true);
    smelt.grid(3,1,(u,v)=>[-.191+.38*u+v*.096,d*.089+.087*v*sin(PI*u),.0],true);
    smelt.tag(3);
    smelt.grid(2,1,(u,v)=>[-.294+.154*u+.092*v,.018-.047*u,d*(.071+.091*v)],true)
 }
 const glassfish=s.solid(smelt,`
   float i=float(gl_InstanceID),t=1.*T;
   vec3 a=hash33(vec3(i,718.2,.41)),b=hash33(vec3(i,3.71,684.77));
   float theta=TAU*b.z;
   float group=floor(a.x*3.);
   float side=a.y<.457?-1.:1.;
   float delay=.198*group+1.537*a.z+.29*b.x;
   float progress=T-delay;
   vec3 p0=flight(progress,group,side,theta,a,b);
   vec3 p1=flight(progress+.027,group,side,theta,a,b);
   float inc=.068*sin(2.7*t+3.1*b.y);
   vec3 heading=vec3((.011+.077*sm(10.41,12.1,progress))*side,.007-.011*sm(9.2,11.94,progress),-.024);
   vec3 vFish=normalize((p1-p0)*.734+heading+vec3(.00017,inc*.022,.00029));
   vec3 sFish=normalize(cross(-vFish,yy));
   vec3 upFish=normalize(cross(sFish,-vFish));
   float excite=sm(8.8,10.27,T);
   float roll=.271*sin(t*3.24+theta+group*.71)+.163*excite*sin(progress*4.73+group*.73);
   mat3 fr=mat3(-vFish,upFish,sFish)*around(xx,roll);
   float len=(.061+.092*sq(b.y))*(.79+.417*sm(10.,12.,T))*sm(5.9,8.,T)*sm(15.4,14.17,T);
   float flick=(14.36+3.*a.x)*t+18.754*b.y;
   // Integrate a curvature wave in arclength. Now the tail really swings
   // at its peduncle while the head stays aligned with the school.
   float u=max(.0,p.x+.176);
   float turn=.731*sm(.0,.74,u)*sin(flick-4.67*u);
   float bias=.391*u*sin(flick-2.31*u);
   float bias0=.623*u*sin(flick-3.81*u);
   if(u>.0)p.xz=vec2(-.176,0.)+u*(vec2(.341,.0)+.339*polar(bias)+.32*polar(bias0))+p.z*polar(turn+1.571);
   p.y+=.013*sm(.031,.578,p.x)*sin(t*11.63-.86*b.x);
   n.xz=rot(turn)*n.xz;
   n=fr*n;
   p=p0+fr*p*len;
   if(len<.001||length(p0-eye)<.264)p=eye-cam[2];
   info.yzw=vec3(a.x,b.z,b.y);
   extra=vec4(A,roll);
 `,`
   float q=extra.x+.5;
   vec3 pearl=vec3(.829,.884,.78);
   vec3 azur=vec3(.024,.137,.356);
   vec3 bronze=vec3(1.3,.541,.066);
   vec3 silk=mix(azur,bronze,sm(.39,.94,info.z));
   float spot=sm(.046,.026,length(extra.xy-vec2(-.31,.035)));
   float lateral=sm(.021,.003,abs(extra.y+.013*sin(6.72*q)));
   float shadow=sm(.18,.84,sin(q*27.2+.73*cos(extra.y*12.93)+info.w));
   float fresnel=pwr(1.-sat(dot(V,N)),2.81);
   vec3 sideColor=mix(silk,pearl,sm(.057,-.053,extra.y))*(.61+.29*shadow);
   vec3 fire=mix(vec3(.043,.743,.881),bronze,sm(.671,.873,info.y));
   vec3 steel=min(vec3(3.),specular(N,V,ld,.191,vec3(.086,.118,.114)));
   float pulse=sm(.47,.957,sin(extra.w*8.72+info.z*4.1));
   float scales=sm(.84,.997,cos(q*67.+extra.y*23.764));
   float gill=sm(.024,.005,abs(q-.253+cos(extra.y*22.)*.029));
   sideColor*=.82+.21*scales-.47*gill;
   vec3 c=sideColor*(.24+.501*sat(dot(N,ld)))+fire*(.41*lateral+.277*fresnel)*info.w;
   c+=mix(pearl,fire,.53)*pulse*(lateral*.31+.04)*(.151+.996*info.y);
   c+=steel*(.51+.71*info.y);
   if(info.x>1.5)c=mix(c,silk*(.49+.26*st.x),.46);
   float pupil=sm(.027,.012,length(extra.xy-vec2(-.315,.034)));
   c=mix(c,mix(vec3(.831,.611,.232),vec3(.003,.007,.018),pupil),spot);
   col=fog(c,wp);
 `,{v:`
 vec3 flight(float t,float group,float side,float theta,vec3 jitter,vec3 b){
   float p=sm(5.,9.39,t);
   float tease=sm(8.7,11.82,t);
   float churn=sm(9.63,13.54,t);
   float split=sm(10.36,13.521,t);
   float flee=sm(11.483,14.162,t);
   float arc=t*1.17+.931*group;
   vec3 leading=vec3(side*(4.3-3.94*p+.211*group+.42*sin(.81*arc)+4.71*split+11.3*flee),
     3.248+.164*group+.33*sin(arc)+.713*tease-1.36*churn-.153*flee,
     -1.623-.341*group-.68*p-1.61*tease-2.7*churn-3.67*flee);
   float spiral=.48+.387*churn+.21*sin(.9*t+.731*group);
   float a=theta+t*.83+group*.56;
   float r=spiral*(.31+.76*b.x);
   leading.x+=.86*r*cos(a)+.23*(b.z-.497);
   leading.y+=r*sin(a)+.081*cos(3.571*t+4.1*b.z);
   leading.z+=.71*r*cos(a)+.47*sin(a)+.61*(b.y-.46);
   return leading;
 }
 `});
 // Several depths of the ascending procession. The brightest individuals
 // are nearest the sun. Distant calves are carried by the same pressure wave.
 const procession=`
 vec3 migrate(vec3 p,float i,float tm,out mat3 frame,out float mass){
    vec3 seed=hash33(vec3(i,122.48,71.));
    float a=i*2.3999+1.49;
    float r=41.+1.61*i+13.*seed.y;
    vec4 loc=vec4(cos(a)*r,17.94*sin(i*2.1)+26.5*seed.x-4.6,sin(a)*r,.41+.29*seed.y);
    if(i<0.5)loc=vec4(-33.000,5.700,28.000,0.640);
    else if(i<1.5)loc=vec4(29.000,10.000,25.600,0.0);
    else if(i<2.5)loc=vec4(50.000,9.430,-3.000,0.720);
    else if(i<3.5)loc=vec4(-17.290,14.521,31.730,0.630);
    else if(i<4.5)loc=vec4(17.000,-0.500,48.000,0.0);
    else if(i<5.5)loc=vec4(24.360,6.610,-17.870,0.590);
    else if(i<6.5)loc=vec4(-16.400,12.400,-17.000,0.0);
    else if(i<7.5)loc=vec4(-33.280,-2.640,-10.320,0.550);
    else if(i<8.5)loc=vec4(44.000,38.000,21.700,0.543);
    else if(i<9.5)loc=vec4(31.000,41.000,-4.000,0.380);
    else if(i<10.5)loc=vec4(41.000,5.000,46.000,0.520);
    else if(i<11.5)loc=vec4(-13.000,1.700,55.700,0.481);
    else if(i<12.5)loc=vec4(-7.000,29.000,15.000,0.375);
    else if(i<13.5)loc=vec4(-45.000,17.000,11.000,0.741);
    else if(i<14.5)loc=vec4(30.000,-12.830,19.380,0.441);
    else if(i<15.5)loc=vec4(-54.000,-4.000,43.000,0.899);
    else if(i<16.5)loc=vec4(57.000,-9.400,9.000,0.418);
    float phase=tm*(.678+.093*seed.y)+i*4.2;
    float up=sm(23.4+2.04*seed.z,36.14+3.8*seed.z,T);
    float rise=sm(21.,32.76,T);
    float lean=-.31+.49*seed.x+.131*sin(tm*.211+13.48*seed.z);
    float roll=.104*sin(.347*tm+i*.71)-.043*(seed.z-.47);
    float pitch=-.071-.266*seed.z+.034*sin(.55*phase);
    mat3 pose=around(zz,roll)*around(xx,pitch)*around(yy,lean);
    frame=pose*around(zz,finAngle(abs(p.x),p.z,phase)*sign(p.x));
    p=skeleton(p,phase);
    mass=loc.w>.09?loc.w:.531+.183*seed.z;
    vec3 drift=vec3(1.42*cos(.41*tm+i*3.49),.529*sin(.61*tm+seed.z*8.),1.57*(seed.x-.431)*(T-33.));
    vec3 o=loc.xyz+drift;
    o.y+=up*(2.7+seed.y*7.3)-(1.-up)*11.7-(1.-rise)*(7.6+7.3*seed.y);
    return o+mass*(pose*p);
 }
 `;
 let low=mesh();body(low,2);
 const rn=rand(3727);
 for(let i=0;i<53;i++){
    let x=(rn()-.5)*7.7,z=rn()*6.22-2.82;
    let a=[x,floorAt(x,z)-.221,z],h=(rn()*2.63+.916)*(1.-.46*smooth(2.,4.,abs(x)));
    let b=add(a,[rn()-.5,h,rn()-.5]);
    low.tag(12);low.tube(a,b,.097,.049,4);
    if(i%4===1){
       low.tag(13,rn());
       low.grid(16,3,(u,v)=>{
         const r=.381*v*h*(1.+.071*sin(6.*u*tau));
         return add(b,pol(r,u*tau,h*(.076-.164*v*v+.041*sin(u*tau*7.)*v*v)))
       },'ring')
    }else{
       let shift=rn();
       for(let j=0;j<6;j++){
         let k=j*2.399+3.*shift,q=lerp(a,b,.67+j*.061);
         low.tag(12.5,shift,j);
         low.grid(2,3,(u,v)=>{
           let side=(u-.5)*sin(PI*v)*h*.177;
           return add(q,ry([side,h*(.18*v+.117*sin(v*3.026)-abs(side)*.1),.353*h*v],k))
         },true)
       }
    }
 }
 const fleet=s.solid(low,`
  float i=float(gl_InstanceID),mass;
  mat3 frame;
  p=migrate(A,i,bendT(),frame,mass);
  n=frame*B;
  extra=vec4(abs(A.x),A.yz,i);
 `,`
   N=sideN(mix(N,faceN(wp,N),.46),V);
   vec3 q=extra.xyz;
   float a=q.x,i=extra.w;
   float light=sat(dot(N,ld));
   float living=sm(22.4,32.31,T);
   float rise=sm(22.+mod(i,4.),32.25,T)*sm(128.,49.,dist);
   float cst=caustic(wp);
   float v=st.y,edge=min(st.y,1.-st.y);
   float grain=vl(q*2.17+i+.64);
   float tissue=vl(q*4.9+1.24*grain);
   float curve=sm(.511,.736,grain+.121*tissue);
   float filigree=sm(.97,.999,sin(41.*st.y+a*1.379+.713*grain));
   float breath=.571+.39*cos(.69*bendT()+i*4.21-a*.37);
   vec3 c=mix(vec3(.002,.009,.026),vec3(.039,.131,.146),light);
   vec3 teal=mix(vec3(.074,.962,.873),vec3(.114,.447,.931),.49+.48*cos(i*1.171));
   if(info.x<1.35){
     float wing=sm(4.3,11.,a);
     float wingLine=sm(.107,.008,edge)*sm(2.6,6.71,a);
     float pore=sm(.67,.789,tissue);
     float dots=sm(.71,.939,vl(q*8.37+.28*tissue))*sm(.423,.731,grain);
     float belly=sm(.043,.228,edge)*sm(.886,.68,v)*sm(12.61,4.18,a);
     vec3 flank=mix(vec3(.019,.046,.056),vec3(.319,.533,.467),belly);
     c+=info.y<.0?flank*(.171+.187*light)*(.683+.27*curve):c*(.16+.59*grain);
     vec3 skinLight=teal*((.064*pore+.197*dots)*(.41+.62*wing)+.043*wingLine*curve+.062*filigree*wing);
     c+=P.y*skinLight*(.57+breath)*(.41+.66*rise);
     c+=teal*wing*(.060*wingLine+.093*sm(.39,.003,edge)*sat(dot(-V,ld)));
     c*=.66+.37*grain+.26*cst;
   }else if(info.x>11.55){
      c+=vec3(.039,.114,.078)*(.237+.539*grain);
      if(info.x>12.77){
        vec3 amber=vec3(.923,.443,.067);
        c+=mix(teal,amber,sm(.63,.816,info.y))*P.y*(.152+.283*sm(.681,.992,v))*(.621+.129*breath);
      }
   }else if(info.x==7.)c+=vec3(.763,.371,.063)*.541;
   else if(info.x>8.6&&info.x<9.66)c*=.236;
   else if(info.x==11.)c+=.171*teal;
   float mask=sm(157.,89.,dist)*sm(22.,32.,T);
   float near=sm(85.,29.,dist);
   vec3 atmosphere=mix(deep(-V)*vec3(.646,.647,.874),vec3(.012,.169,.296),.27);
   c*=vec3(.536,.782,.983);
   col=mix(atmosphere,c,mask*(.392+.594*near));
 `,{v:procession});
 const foamFlight=s.points(51999,`
    float k=float(gl_VertexID);
    vec3 a=hash33(vec3(k,12.47,1.)),b=hash33(vec3(k,17.51,44.1));
    float i=floor(k/3000.);
    float age=fract(b.z+T*(.231+.032*b.x));
    float side=a.x<.5?1.:-1.,mass;
    mat3 frame;
    vec3 pos=vec3(side*(17.6-2.43*a.y),.131,.748*a.z);
    p=migrate(pos,i,bendT()-age*2.175,frame,mass);
    p.xy+=mass*.987*age*polar(7.*age+9.*b.x)*a.y;
    p.y+=1.47*age*age-.72*age;p.z+=mass*age*(7.+6.*a.z);
    info=vec4(b.x,age,a.z,mass);
    gl_PointSize=clamp(R.y*fl*mass*(.021+.094*sq(a.y))/max(1.,dot(p-eye,cam[2])),.871,8.);
 `,`
    vec2 q=gl_PointCoord-.5;
    col=mix(vec3(.08,.471,.714),vec3(.32,.92,.871),info.z);
    alpha=sm(.237,.018,dot(q,q))*sm(.056,.171,info.y)*sm(.98,.264,info.y)*sm(24.,32.1,T)*sm(112.,39.,dist)*(.156+.14*info.x)*P.y;
 `,{v:procession});
 const dust=s.points(41439,`
   float i=float(gl_VertexID),t=T;
   vec3 h=hash33(vec3(i,4.2,3.387)),q=hash33(vec3(i,12.24,57.79));
   float radius=i<13000.?6.:27.;
   p=(h-.5)*radius*2.;
   p.y=2.4+mod(h.y*radius*2.+.085*t,2.*radius)-radius;
   p.x+=.34*sin(.82*t+p.z*1.35);
   p.z+=.37*cos(.56*t+p.y*.22);
   float size=i<13000.?(.004+.018*sq(q.z)):(.019+.034*q.z);
   float z=dot(p-eye,cam[2]);
   gl_PointSize=clamp(R.y*fl*size/max(z,.16),1.,42.);
   float inside=sm(0.,1.12,radius-abs(p.y-2.4));
   info=vec4(q,inside);
 `,`
  vec2 u=gl_PointCoord-.5;float r=dot(u,u);
  vec3 c=mix(vec3(.29,.76,.956),vec3(.95,.84,.39),info.z);
  float bright=sm(.85,.98,info.y)*1.7;
  col=c*(.28+bright);
  alpha=sm(.222,.02,r)*info.w*(.08+.57*info.x)*sm(23.,1.,dist)*sm(.15,.67,dist)*(.75+.25*sin(T*1.4+34.*info.x));
 `);
 // Plankton near the surface forms a diffuse lee behind the ascending pod.
 const veil=s.points(28846,`
    float i=float(gl_VertexID);
    vec3 a=hash33(vec3(i,.311,7123.)),b=hash33(vec3(i,84.17,942.));
    float row=floor(b.z*4.);
    float arc=(a.x-.53)*4.628+.381*row+.174*(T-35.);
    float r=17.+11.*row+3.4*b.x;
    p=vec3(6.83+r*cos(arc),9.+5.1*row+4.62*cos(1.51*arc),r*sin(arc));
    p.y+=a.y*4.-1.182;
    p.z+=a.z*7.-3.3;
    p+=vec3(2.76*cos(T*.621+p.z*.76),2.181*sin(T*.482+p.x*.416),1.147*sin(arc*4.+b.y*8.));
    float t=sat(dot(normalize(p-eye),lightDir));
    float sz=.021+.071*b.y*b.y;
    info=vec4(t,sm(30.,34.26,T)*sm(41.,40.77,T)*sin(PI*a.x),a.y,b.x);
    gl_PointSize=clamp(R.y*fl*sz/max(.314,dot(p-eye,cam[2])),.9,12.);
 `,`
    vec2 delta=gl_PointCoord-.5;
    vec3 hue=mix(vec3(.139,.523,.748),vec3(1.43,.783,.24),info.z);
    col=hue*(.096+2.1*pwr(info.x,8.))*info.w;
    alpha=sm(.24,.002,dot(delta,delta))*info.y*(.184+.64*info.w);
 `);
 // A stroke leaves a thin, broken wake in the plankton behind each wingtip.
 const vortices=s.points(23913,`
    float i=float(gl_VertexID);
    vec3 a=hash33(vec3(i,47.23,7.)),b=hash33(vec3(i,9.73,46.1));
    float side=sign(b.x-.5),age=fract(a.y+T*(.25+.028*b.y));
    float timeOfStroke=bendT()-age*2.03;
    float rad=age*(.161+1.87*a.x);
    p=skeleton(vec3(side*(17.83-3.7*sq(b.z)),.023,1.42-1.28*b.z),wingTime(timeOfStroke));
    p.z+=age*(8.+a.z*6.);
    p.xy+=rad*polar(age*8.7+18.*a.z)+vec2(side*.071,2.7*age*age);
    float u=sm(.018,.11,age)*sm(.99,.264,age)*sm(21.8,24.7,T)*sm(41.,39.,T);
    info=vec4(u,b);
    gl_PointSize=clamp(R.y*fl*(.004+.057*sq(b.y))/max(1.,dot(p-eye,cam[2])),.87,12.);
 `,`
    vec2 q=gl_PointCoord-.5;
    col=mix(vec3(.032,.463,.792),vec3(.718,1.46,1.07),info.z)*P.y*.71;
    alpha=sm(.267,.018,dot(q,q))*info.x*(.21+.43*info.w)*.46;
 `);
 const bubbles=s.points(1393,`
  float i=float(gl_VertexID);
  vec3 u=hash33(vec3(i,32.48,721.)),j=hash33(vec3(1.23,i,417.48));
  float age=fract(u.z+T*(.066+.072*j.x));
  float school=mod(floor(i/23.),7.);
  vec3 axis=hash33(vec3(school,13.13,281.));
  p.xz=(axis.zx-.5)*vec2(9.,11.)+(j.yz-.5)*3.;
  p.y=1.57+6.92*age;
  p.x+=.41*sin(age*13.3+school)+.54*age;
  p.z+=.25*cos(age*8.+12.*j.z);
  float size=.004+.081*pow(u.x,5.);
  float op=sin(PI*age)*sm(.28,1.13,length(p-eye))*sm(19.,7.,length(p-eye));
  gl_PointSize=clamp(R.y*fl*size/max(.12,dot(p-eye,cam[2])),1.,126.);
  info=vec4(op,u.x,j.z,u.y);
 `,`
  vec2 q=gl_PointCoord*2.-1.;
  float r=length(q);
  if(r>1.)discard;
  float rim=sm(.54,.97,r)*sm(1.,.868,r);
  float highlight=sm(.34,.0,length(q-vec2(-.33,-.63)));
  float lower=sm(.27,.05,length(q-vec2(.14,.63)));
  vec3 cold=vec3(.18,.92,1.41),warm=vec3(1.84,1.33,.434);
  col=mix(cold,warm,sm(.82,.93,info.z));
  col+=vec3(.63,1.,1.37)*(1.3*highlight+.57*lower);
  alpha=info.x*sm(1.,.917,r)*(.27*rim+.47*highlight+.31*lower+.021)*(.46+.35*info.w);
 `);
 const light=s.background(`
 void main(){
   outColor=vec4(pelagicLight(ray(uv()),false),1.);
 }`);
 return {o:u=>{if(u.cu[3]>.5)return;
    if(u.drawSec>5.9&&u.drawSec<15.4&&u.school>0)glassfish(u,Math.round(2351*u.school));
    if(u.drawSec>21.&&u.school>0)fleet(u,Math.round(17*u.school));
    if((u.drawSec<16.||u.drawSec>22.)&&u.school>0)school(u,Math.max(1,Math.round((u.drawSec<7.1?465:u.drawSec<16.?1150:1850)*u.school)))
 },x:u=>{if(u.cu[3]>.5)return;s.alpha(true);dust(u);if(u.drawSec>30.)veil(u);if(u.drawSec<18.)bubbles(u);if(u.drawSec>21.)vortices(u);if(u.drawSec>24.&&u.school>0)foamFlight(u,Math.min(51999,Math.round(3000*Math.round(17*u.school))));s.alpha(true,false);light(u)}}
}
function airStage(s,ctx){
 const {gl:g}=s;
 const mirror=ctx.makeFbo(1216,684,true);
 // A hemispheric cloud volume, lit at a grazing angle. Optical depth and
 // light transport are independent of the camera. Integrate the vault once
 // then advect its projection in the moving air, including in the wave facets.
 let volume=null;
 const paint=s.background(`
 float cloudField(vec3 p) {
   float h=p.y;
   float foot=sm(.023,.19,h)*sm(1.067,.591,h);
   float a=vl(p*vec3(.613,.956,.791)+26.12);
   float m=vl(vec3(p.xz*1.424,p.y*1.31)+17.14);
   float w=vl(3.147*p+vec3(73.,13.,41.));
   float u=vl(8.144*p+vec3(.62,m,w));
   float q=.442*a+.276*m+.173*w+.109*u;
   return sm(.486,.737,q+.141*foot-.115*(1.-foot))*foot;
 }
 void main(){
    vec2 u=vUv;
    float a=(u.x-.5)*TAU,el=u.y*1.571;
    vec3 d=vec3(sin(a)*cos(el),sin(el),cos(a)*cos(el));
    vec3 sun=normalize(vec3(-.298,.259,1.));
    float mu=sat(dot(d,sun));
    float zenith=1./sqrt(.0056+d.y*d.y);
    float forward=pwr(mu,6.);
    vec3 peach=vec3(1.67,.621,.197)*(.71+.383*forward);
    vec3 sky=vec3(.138,.193,.337);
    float vanish=sm(.056,.247,d.y)*(1.-.843*sm(.832,.99,mu));
    float remain=1.;
    vec3 light=vec3(0.);
    if(vanish>.0001)for(int j=0;j<37;j++){
       float h=(float(j)+.562)/37.;
       vec3 p=vec3(18.753,0.,11.126)+d*(1.42+.758*h)*zenith;
       p.y=h;
       p.xz*=1.373;
       float density=cloudField(p);
       if(density<.003)continue;
       float s0=cloudField(p+.17*sun);
       float s1=cloudField(p+.41*sun);
       float s2=cloudField(p+.86*sun);
       float tr=exp(-.964*s0-1.72*s1-2.08*s2);
       float edge=sm(.01,.163,density-s0);
       float forwardHG=forward*(.52+.61*tr+.46*edge);
       vec3 ambient=mix(vec3(.061,.044,.099),sky,h)*(.741+.467*h);
       vec3 phase=peach*(tr*(.36+.86*edge+.823*forwardHG)+.037);
       phase+=vec3(1.227,.744,.412)*tr*tr*edge;
       phase+=vec3(.394,.126,.017)*sm(.34,.107,h);
       float absorb=exp(-density*min(3.71,zenith)*.2994);
       light+=remain*(1.-absorb)*(ambient+phase);
       remain*=absorb;
       if(remain<.008)break;
    }
    outColor=vec4(light*vanish,(1.-remain)*vanish);
 }`);
 function makeSky(u){
    if(volume)return;
    const cap=g.getParameter(g.MAX_TEXTURE_SIZE);
    const width=Math.min(cap,ctx.hdr===false?2048:4096);
    volume=ctx.makeFbo(width,width/4);
    g.bindTexture(g.TEXTURE_2D,volume.tex);
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);
    ctx.target(volume);s.reset();paint(u);
 }
 const horizon=s.background(`
 void main(){
   vec3 d=ray(uv());float a=sat(dot(d,lightDir));
   float theta=atan(d.x,d.z);
   float h=d.y;
   vec3 c=white(d);
   float billow=f2(vec2(theta*7.1-T*.072,h*29.))*.77;
   c*=vec3(.841,.789,.911);
   // A second, much higher layer of ice clouds. Project its long mitred
   // strands in world space so the camera moves through the light.
   if(d.y>.027){
      vec2 p=d.xz*(2.56/max(.048,d.y));
      p=spice*p;
      p.x-=T*.059;
      float cloud=f2(p*.464+.12);
      float flock=f2(p.yx*vec2(1.017,.709)+cloud*1.94);
      vec2 arc=p+vec2(.579*flock,1.077*cloud-.021*p.x*p.x);
      float low=f2(arc*vec2(1.466,3.687)+.32*flock);
      float mid=f2(arc*vec2(3.327,8.87)+.92*low);
      float high=f2(arc*vec2(6.94,17.356)+.52*mid-.0006*T);
      float whip=v2(arc*vec2(23.88,52.14)+.77*mid+.53*high);
      float fine=.37*low+.26*mid+.219*high+.151*whip;
      float pip=sm(.267,.712,cloud*.59+flock*.43);
      float m=sm(.346,.783,fine+.113*flock);
      float n=sm(.299,.866,.318*cloud+.346*low+.147*flock+.14*mid+.049*high);
      float lobe=sm(.049,.293,d.y)*sm(.99,.902,a);
      float stokes=sm(.047,.014,abs(n-.516));
      vec3 dust=mix(vec3(.069,.038,.134),vec3(.751,.338,.219),n);
      vec3 light=vec3(1.13,.573,.343)*(.19+1.14*pwr(a,5.));
      vec3 hue=mix(dust,light,sm(.361,.879,fine))*mix(1.,.84,eclipseAtLens());
      c*=1.+lobe*(.276*(fine-.528)+.14*(flock-.531));
      c=mix(c,hue,lobe*(.206*m+.177*pip*m+.207*n+.063*stokes));
      c+=light*lobe*(.36+.73*flock)*sm(.539,.743,fine)*.217;
   }

   // Successively cooler and more distant chains. Domain-warp each ridge,
   // then cut narrow drainage channels where lit ridgelines meet the ocean.
   if(h<.151){
    for(int i=0;i<4;i++){
     float j=float(i),m=f2(vec2(theta*(12.+j*2.8),j*8.5));
     float elev=-.041+(.21-.037*j)*(.85*m+.22*(v2(vec2(theta*64.,j*91.))-1.4));
     elev+=.016*sin(theta*22.+j);
     float ledge=f2(vec2(theta*145.,34.*j));
     elev+=.023*(ledge-.47)+.0058*(v2(vec2(theta*548.,41.+j))-.5);
     if(h>elev+.004)continue;
     float v=elev-h;
     vec2 xy=vec2(theta-1.07*h,2.17*h)*39.+j*81.;
     float f=f2(xy+vec2(1.,2.)*ledge),u=f2(spice*1.98*xy);
     float fold=sm(.342,.674,f*.73+u*.4);
     float detail=(.49+.52*f+.37*ledge+.14*u)*(.79+.31*fold);
     vec3 summit=mix(vec3(.092,.087,.132),vec3(.73,.411,.24),.62-j*.171);
     vec3 land=summit*detail+vec3(.93,.345,.083)*(.94-.19*j)*pwr(a,13.);
     float rim=sm(.011,.0004,v);
     land+=vec3(1.,.41,.1)*rim*(.35+.53*f)*pwr(a,12.);
     land=mix(land,vec3(.97,.552,.269)*(.6+.75*pwr(a,19.)),.08+.38*sm(.037,-.006,h));
     c=mix(c,land,sm(elev+.0015,elev-.0017,h));
    }
   }
   float mist=sm(.073,-.046,h);
   c+=vec3(.12,.1,.097)*mist*(.8+billow);
   outColor=vec4(c,1);
 }`);
 // A second projection attenuates direct sunlight at the ocean. At a low
 // sun angle the penumbra is broadest near the end of the long wing shadow.
 const penumbra=ctx.makeFbo(592,560);
 const radiance=s.background(`
 void main(){
    vec3 pick=sunFocus+sunCam*vec3((vUv*2.-1.)/shadowScale.xy,.0);
    float path=(pick.y-cu.x)/max(.03,lightDir.y);
    vec3 hit=pick-path*lightDir;
    float radius=clamp(.0359*path,.061,1.427);
    vec3 proj=vec3(vUv,.5+.5*path*shadowScale.z-.00071);
    float sum=.0;
    vec2 uvScale=.5*radius*shadowScale.xy;
    if(path< -14.||path>47.){outColor=vec4(1.);return;}
    vec2 delta=vec2(.122,.078);
    mat2 turn=mat2(-.7373689,.6754903,-.6754903,-.7373689);
    float circle=hash21(floor(vUv*vec2(592.,560.)))*TAU;
    vec2 v=polar(circle);
    for(int j=0;j<57;j++){
       delta=v*sqrt((float(j)+.5)/57.);
       sum+=texture(shade,proj+vec3(uvScale*delta,.0));
       v=turn*v;
    }
    sum=mix(1.,sum/57.,sm(47.,31.,path));
    outColor=vec4(vec3(sum),1.);
 }`);
 const sunVeil=`
 uniform sampler2D halfLight;
 float seaShadow(vec3 p,float s){
    vec3 st=sunP(p)*.5+.5;
    float light=texture(halfLight,st.xy).r;
    return mix(s,light,.926*sm(.5,.41,vmax(abs(st-.5)))*sm(6.3,-.18,abs(p.y-cu.x)));
 }`;
 let sea=mesh(),d=u=>{let t=(u*2-1);return 28*t+78*t*t*t+186*Math.pow(t,9)};
 sea.grid(548,524,(u,v)=>[d(u),0,d(v)]);
 const ocean=s.solid(sea,`
  p.xz+=eye.xz*.57;
  extra=waveField(p.xz);
  p.y=cu.x+extra.x;
  float stepN=.044+.168*sm(16.,74.,length(p.xz-eye.xz));
  vec2 dx=vec2(stepN,.0);
  n=vec3(sheet(p.xz-dx)-sheet(p.xz+dx),2.*stepN,sheet(p.xz-dx.yx)-sheet(p.xz+dx.yx));
  n=normalize(n);
 `,`
  vec2 x=wp.xz;
  float k=dist;
  vec2 adrift=spice*x*vec2(1.29,1.58)-T*.22;
  vec2 b=.393*four(adrift*.65+T*.45).zy;
  vec2 rip=(four(adrift*1.91+b*2.7-.8*T).zw-.5)*.223;
  rip+=.173*(four(x*vec2(2.21,4.831)+b*3.14+T*1.2).yx-.5);
  rip+=.159*(four(x*12.29+b*6.16-T*.47).wy-.5);
  rip+=.083*(four(x*32.52-rip*2.14-T*.981).xy-.5)*sm(41.,2.,k);
  rip+=.049*(four(x*73.21-b*4.346+T*.767).yz-.5)*sm(18.,2.,k);
  N=normalize(wn-vec3(rip.x,0.,rip.y)*(.837+.527*extra.w));
  vec2 ripple=-N.xz;
  vec3 r=reflect(-V,N);
  float fr=.0217+.971*pwr(1.-sat(dot(V,N)),4.38);
  float sh=seaShadow(wp,shadow(wp+.061*N,.0006));
  float altitude=sat(.43+.39*extra.x+.26*N.y);
  vec3 base=mix(vec3(.0017,.013,.043),vec3(.008,.119,.157),altitude);
  vec3 sky=min(vec3(3.14),white(r)*vec3(.76,.64,.49));
  vec3 sc=((wp-vec3(0.,cu.x,0.))*vec3(1,-1,1)+vec3(0.,cu.x,0.)-eye)*cam;
  vec2 co=.5+sc.xy*vec2(R.y/R.x,1.)*fl/max(.01,sc.z);
  co+=vec2(ripple.x*.065,ripple.y*.22);
  vec4 m=texture(reflected,co);
  float hit=sm(.499,.46,max(abs(co.x-.5),abs(co.y-.5)))*m.a;
  sky=mix(sky,m.rgb,hit*.96);
  // Compound foam. Carry the bulk outwards, then curl, fragment and drain
  // each patch down the face of the swell. The higher-frequency strands
  // are filtered with distance to keep the specular horizon stable.
  vec2 dir=x/max(.1,length(x));
  vec2 orbit=x+dir*(.48*extra.x+.34*sin(2.6*extra.y+.67*T));
  vec2 q0=orbit*vec2(1.37,1.564)+b+vec2(-.33,.63)*T;
  vec2 swirl=four(q0+.043*T).xy-.5;
  float foil=f2(q0+swirl*.823);
  float vein=v2(spice*(orbit*5.93+2.44*vec2(foil,swirl.y))+T*vec2(.71,-.861));
  float inner=v2(spice*orbit*16.73+swirl*5.27+3.67*vein-T*1.422);
  float salt=v2(orbit*51.3+3.67*inner+swirl*11.8-T*.671);
  float structure=.529*foil+.298*vein+.173*inner;
  float lace=sm(.147,.022,abs(structure+.046*salt-.557));
  float island=sm(.519,.782,structure+.072*salt);
  // The rolling face is parameterised with arclength and elevation,
  // avoiding a comb of stretched lines when a wall is nearly vertical.
  float crestFoam=sm(.221,.943,extra.z*.516+.117*structure+.264*extra.x);
  float drift=sm(.247,.693,extra.z)*sm(.394,.677,structure+.168*swirl.y);
  float skim=sm(.59,.853,extra.x+.236*foil)*(.084+.263*island);
  float rime=.37*drift*(.44+.291*lace+.085*inner);
  if(extra.z>.07){
     float elevation=wp.y-cu.x;
     vec3 roll=vec3(orbit.x-dir.x*extra.y*.298,elevation+.312*T,orbit.y-dir.y*extra.y*.298);
     roll.xz+=.76*swirl;
     float many=vl(1.42*roll+T*vec3(.163,-.83,.321));
     float spout=vl(roll*vec3(4.31,6.17,3.46)+2.654*many+.746*swirl.x);
     float tendon=vl(roll*11.21+spout*2.23+vec3(.0,1.69,.24)*T);
     float fleck=vl(roll*29.43+tendon*4.17);
     float air=.3*many+.27*spout+.213*tendon+.173*fleck+.079*foil;
     float grains=sm(.519,.698,air);
     float skin=sm(.122,.017,abs(.13*salt+.073*inner+air-.628));
     float curl=sm(-.268,.382,dot(N.xz,dir));
     float dislodge=sm(.61,1.22,extra.y)*curl;
     float cap=sm(.44,.817,air+.169*crestFoam+.089*elevation);
     float globs=sm(.328,.569,air+.071*crestFoam-.028*elevation);
     float shell=sm(.35,.61,.639*tendon+.219*fleck+.27*spout);
     float laceEdge=.193*skin+.147*shell+.31*grains;
     rime+=crestFoam*(.137+.624*cap+.171*globs+.843*laceEdge)*(.45+.681*globs);
     rime+=dislodge*(.691*skin+.23*cap)+.24*drift*grains;
     island=mix(island,grains,crestFoam);
     structure=mix(structure,air*.91+.027,crestFoam);
     lace=mix(lace,skin,crestFoam);
  }
  float foam=skim+rime*sm(66.,24.,k);
  vec3 relative=around(yy,.86)*vec3(x.x-du.x,0.,x.y-du.z);
  vec2 q=relative.xz;
  float bow=length(q*vec2(2.6,.972));
  float froth=f2(q*vec2(15.7,7.)-T*vec2(.28,2.17));
  float wave=abs(abs(q.x)-(.357+.364*q.y+.036*sin(q.y*9.-7.31*T))+.074*(froth-.5));
  float wake=sm(-.893,-.2,q.y)*sm(4.35,.33,q.y)*sm(.32+.11*q.y,.01,wave);
  float wash=max(wake*.82,sm(.282,.03,abs(bow-.91+.36*(froth-.5))));
  foam+=wash*(.28+.95*froth)+1.1*wake*sm(.53,.82,froth);
  // Where the tips dip back, a pair of expanding foam rings disturb the sheet.
  for(int i=-1;i<=1;i+=2){
    vec3 tip=skeleton(vec3(float(i)*17.46,.09,.23),wingTime(bendT()));
    float d=length((x-tip.xz)*vec2(1.,.82));
    float spray=sm(3.9,.0,max(.0,tip.y-cu.x))*sm(3.9,.42,d)*(.631+.47*foil);
    foam+=spray*(.42+1.37*sm(.37,.78,foil));
  }
  vec3 e=texture(breakers,clamp(.5+(x+swirl*.23)/vec2(48.,24.),.0,1.)).rgb;
  float landing=sm(.057,1.02,e.r+.429*e.g+.136*e.b);
  foam+=landing*(.22+.58*island+.49*lace+.37*inner)+.235*sat(e.g)*structure;
  vec3 sun=vec3(3.81,2.293,.81)*sh;
  col=mix(base,sky,fr)*(.46+.54*sh)+vec3(.012,.214,.296)*landing;
  float grazed=sm(.34,.86,dot(-V,ld));
  vec3 glint=specular(N,V,ld,.163+.091*extra.w,vec3(.031));
  col+=min(glint,vec3(21))*sun;
  col+=sun*(.172*pwr(dot(r,ld),23.)+.241*pwr(dot(r,ld),169.));
  col+=vec3(.007,.136,.151)*(.36+.641*sh)*sm(.0,.71,extra.x)*(.24+grazed)*(.42+.818*vein);
  col+=vec3(.026,.237,.219)*sm(.07,.83,extra.y)*(.34+.66*foil)*(.53+.47*sh);
  col*=.47+.53*sm(.56,1.64,bow);
  float sail=sm(.33+abs(q.y)*.04,.0,abs(q.x-.778*min(0.,q.y)))*
    sm(4.32,-.472,abs(q.y+.499))*(.3+.38*foil);
  col=mix(col,vec3(.41,.021,.007),sail*.43);
  vec3 waterWhite=mix(vec3(.169,.452,.51),vec3(1.13,.945,.71),sat(1.1*structure+.31*island+.121*lace));
  waterWhite*=.518+.477*sh;
  waterWhite+=vec3(.81,.387,.116)*(.33+.68*salt)*(.11+.53*grazed)*sh;
  col=mix(col,waterWhite,sat(foam));
  col+=vec3(.692,.836,.814)*sat(foam)*sm(.724,.925,inner*.56+salt*.482)*sh;
  col=mix(col,vec3(.69,.44,.25),sm(63.,241.,dist)*.84);
  col*=mix(vec3(1.),vec3(.423,.568,.816),eclipseAtLens());
 `,{f:sunVeil+'uniform sampler2D reflected,breakers;'});
 const details=built(g,m=>Tides.boat(m));
 const launch=s.solid(details,`
   // The free corner and the pennant are hit by the pressure front.
   if(H.x==5.){
     float w=.057+.129*sm(41.,44.,T)*sm(51.,44.,T);
     p.x+=w*sm(0.,1.,abs(p.z+.64))*(.61+.43*sin(9.47*T-4.07*p.z+1.44*p.y));
     if(H.y>1.5)p.x+=.31*abs(p.z)*sin(17.*T-9.1*p.z);
   }
   // Four keel samples and a central buoyancy point, so both the pitch
   // and the roll follow the same expanding wave that lifts the boat.
   mat3 yaw=around(yy,-.86);
   vec2 keel=yaw[2].xz*.677;
   float c=sheet(du.xz);
   float a=sheet(du.xz-keel),b=sheet(du.xz+keel);
   float port=sheet(du.xz-yaw[0].xz*.36),star=sheet(du.xz+yaw[0].xz*.36);
   float pitch=clamp((b-a)*.447,-.245,.245);
   float roll=clamp((star-port)*.624+.055*sin(T*1.2),-.244,.244);
   mat3 attitude=yaw*around(vec3(1,0,0),-pitch)*around(vec3(0,0,1),roll);
   p=attitude*p*.35+du.xyz;n=attitude*n;
   p.y+=mix(c,.36*(a+b)+.14*(port+star),.633)-cu.x;
 `,`
   float kind=floor(info.x+.5);
   vec3 dust=kind==1.?vec3(.032,.073,.101):kind==2.?vec3(.71,.345,.068):vec3(.194,.076,.033);
   col=dust*(.27+sat(dot(N,ld)));
   if(kind==5.){
     col=vec3(.81,.008,.008)*(.67+.29*abs(dot(N,ld))+.18*v2(st*34.));
     vec2 q=(st-vec2(.46,.442))*vec2(.78,1.51);
     if(info.y<.5)col+=vec3(.61,.38,.056)*compassRose(st,length(fwidth(st)));
   }
   if(kind==7.)col=vec3(1.8,.78,.124);
   float sh=seaShadow(wp,shadow(wp,.00051));
   col*=mix(vec3(.654,.771,.899),vec3(1.01,.982,.973),sh);
   col+=specular(N,V,ld,.37,vec3(.047))*1.4*sh;
 `,{f:sunVeil});
 // Save the point on the actual moving fin at time of release. Its
 // velocity is measured in the sea frame, not the moving ray's frame.
 const rainMath=`
 vec3 natal(vec3 site,float delay){
    float t=T-delay;
    vec3 a=skeleton(site,wingTime(bendT()-P.x*delay));
    a.yz=rot(-.08*sm(42.,46.,t))*a.yz;
    a.xy=rot(cu.z)*a.xy;
    a.y+=cu.x-seaLevel(t);
    return a;
 }
 vec3 trail(vec3 site,float age,float variation,float gust,float lag,out float height){
   vec3 p=natal(site,age+lag);
   height=p.y-cu.x;
   vec3 v=(p-natal(site,age+lag+.048))*(1./.048);
   float away=sign(site.x);
   float layer=sm(1.,14.,abs(site.x));
   // High, narrow ribbons retain less momentum than coherent sheets.
   v.x*=.473-.103*layer;
   v.z*=.314;
   v.y=clamp(v.y,-5.,8.71)*(.242+.228*variation);
   v.y-=.681+.709*gust;
   v.z+=.713+.71*gust+.13*abs(site.x);
   v.x+=away*(.601+.417*layer+.976*variation);
   p+=age*v;
   p.y-=4.933*sq(age);
   p.z+=.246*sq(age);
   p.x+=sq(age)*(.159+.257*gust);
   return p;
 }
 float shedding(float age,float charge,float height,float radius){
   float life=T-age;
   float high=sm(41.66,43.72,life);
   float low=sm(52.31+charge*1.39-.073*radius,47.19+charge*1.97-.042*radius,life);
   return high*low*sm(-.024,.82,height);
 }
 `;
 let curtains=mesh(),anchors=mesh(),rn=rand(431);
 // Broad coherent veils, runnels and narrow streams with ragged margins.
 for(let j=0;j<267;j++){
   const d=j%2?1:-1;
   const x0=d*(j<67?2.047+Math.floor(j/2)*.468+rn()*.456:1.32+rn()*16.53);
   const w=j<67?.328+.706*rn():j<177?.118+.428*rn():.029+.171*rn();
   const sz=rn(),side=rn();
   const stream=[sz,side,rn(),x0],attr=[.659+1.813*rn(),w,rand(j+291)(),rn()];
   curtains.tag(...stream);curtains.aux(...attr);
   anchors.tag(...stream);anchors.aux(...attr);
   anchors.pt(skin(x0,side>.477?.972:.041,-1));
   curtains.grid(j<94?10:6,j<198?43:34,(u,v)=>{
     const x=max(-17.986,min(17.986,x0+(u-.5)*w));
     return skin(x,side>.477?.972:.041,-1)
   })
 }
 // The impact of a ribbon is found in the very same trajectory that
 // draws its surface. Save four instants of contact to form a trailing
 // foam print. This also provides launch sites for the rebound spray.
 const traces=anchors.upload(g,g.POINTS);
 const impact=ctx.makeFbo(traces.count,4);
 const washMap=ctx.makeFbo(576,288);
 const probe=ctx.prog(Bay.libs+seaWorld+rainMath+`
 layout(location=0) in vec3 A;
 layout(location=3) in vec4 H;
 layout(location=4) in vec4 K;
 uniform float taps;
 out vec4 crossing;
 void main(){
   float lag=float(gl_InstanceID)*.201;
   gl_Position=vec4((float(gl_VertexID)+.5)*2./taps-1.,(float(gl_InstanceID)+.5)*.5-1.,.0,1.);
   gl_PointSize=1.;
   float l=0.,r=2.83;
   vec3 p=vec3(0.);
   float height=0.;
   for(int j=0;j<10;j++){
     float a=.5*(l+r);
     p=trail(A,a,H.x,H.z,lag,height);
     if(p.y>cu.x)l=a;
     else r=a;
   }
   float age=(l+r)*.5;
   p=trail(A,age,H.x,H.z,lag,height);
   float wet=shedding(age+lag,K.w,height,abs(H.w));
   float w=sm(.02,.64,K.y)*.54+.43;
   float activeFall=wet*w*sm(.083,.714,age)*sm(1.,.693,age/K.x);
   crossing=vec4(.5+p.xz/vec2(48.,24.),activeFall,sat(age*.45));
 }`,`
 in vec4 crossing;
 void main(){outColor=crossing;}
 `,'流束接触点');
 const deposit=ctx.prog(Bay.libs+`
 uniform sampler2D runoff;
 out vec3 strength;
 void main(){
   ivec2 cell=ivec2(gl_VertexID,gl_InstanceID);
   vec4 hit=texelFetch(runoff,cell,0);
   float t=float(gl_InstanceID);
   gl_Position=vec4(hit.xy*2.-1.,.0,1.);
   gl_PointSize=(15.+19.*hit.w+9.42*t);
   strength=vec3(hit.z*(1.-.225*t),hit.w,.25*t);
 }`,Bay.libs+`
 in vec3 strength;
 void main(){
    vec2 q=2.*gl_PointCoord-1.;
    float d=length(q);
    float core=sm(.93,.017,d);
    float ring=sm(.193,.042,abs(d-.57-.16*strength.z));
    float spray=core*(.52+.77*strength.y);
    outColor=vec4(spray,ring,core*(1.-strength.z),1.)*vec4(vec3(.439*strength.x),1.);
 }`,'入水白沫');
 function collision(u){
   ctx.target(impact);s.reset();
   probe.use({...u,taps:traces.count});traces(4);
   u.runoff=impact.tex;
   ctx.target(washMap);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);s.alpha(true,false);
   deposit.use(u);g.bindVertexArray(ctx.empty);
   g.drawArraysInstanced(g.POINTS,0,traces.count,4);
   u.breakers=washMap.tex;s.reset();
 }
 const rebound=s.points(102400,`
   float f=float(gl_VertexID);
   vec3 a=hash33(vec3(mod(f,2899.),floor(f/2899.),.563));
   vec3 b=hash33(a*46.4+11.);
   float age=fract(a.x+T*(1.46+.38*b.z));
   int x=gl_VertexID%textureSize(runoff,0).x;
   vec4 hit=texelFetch(runoff,ivec2(x,int(floor(age*3.16))),0);
   float speed=hit.z;
   vec2 dir=polar(TAU*b.x);
   p.xz=(hit.xy-.5)*vec2(48.,24.)+dir*(.117+.35*b.z+age*(.441+a.y));
   p.y=cu.x+.12+(.23+.76*hit.w)*sin(PI*age)*(.267+1.31*sq(b.y));
   float d=dot(p-eye,cam[2]);
   gl_PointSize=clamp((.016+.053*a.z)*R.y*fl/max(.26,d),1.,16.);
   info=vec4(age,speed,b.y,a.z);
   if(speed<.017)p=eye-cam[2];
 `,`
   vec2 q=gl_PointCoord-.5;
   float k=sm(.24,.019,dot(q,q));
   col=vec3(.917,.952,.876)*(.51+.64*info.z);
   col+=vec3(1.56,.762,.297)*pwr(dot(-V,ld),27.)*info.w;
   alpha=k*info.y*sm(.0,.26,info.x)*sm(1.,.47,info.x)*.622;
 `,{v:'uniform sampler2D runoff;'});
 const drip=s.solid(curtains,`
   float v=C.y;
   float age=pow(v,1.167)*K.x;
   float height;
   p=trail(A,age,H.x,H.z,.0,height);
   float gate=shedding(age,K.w,height,abs(H.w));
   float f=vl(vec3(A.x*5.81,(age-T*.94)*9.,H.y*61.));
   float rip=.114*sin(age*6.341-T*2.64+H.w)*age;
   p.x+=(age+.023)*(.214+.197*age)*(f-.5)+rip;
   p.z+=age*.281*(f-.5);
   p.y+=age*.269*(f-.5);
   extra=vec4(age,gate,p.y-cu.x,K.y);
 `,`
   float v=st.y;
   float drop=extra.x;
   float w=extra.w;
   float crown=sm(.317,.0,drop);
   float hem=sm(.036,.282,min(st.x,1.-st.x));
   float y=drop-T*1.;
   vec2 parcelUV=vec2(info.w*2.69+st.x*(2.06+5.61*w),y*5.46);
   float broad=f2(.647*parcelUV+vec2(.317*T,1.251*info.y));
   vec2 wave=vec2(broad,.401*info.z);
   float tex=f2(parcelUV*vec2(1.58,.731)+wave*1.623);
   float f=f2(parcelUV*vec2(4.07,1.38)+tex*1.51);
   float bead=v2(parcelUV*vec2(6.18,4.3)+vec2(f,tex)*2.31);
   float snag=sm(.628,.851,bead*.68+.271*f+.12*tex);
   float lane=.267*broad+.43*tex+.252*f+.086*bead;
   float mist=sm(.13,.763,lane-.114*crown);
   float sparkle=sm(.563,.871,lane)*(.537+.46*sin(.992*T+info.w))+snag;
   float eclipse=shadow(wp+.036*ld,.00078);
   float rim=sm(.09,.23,drop)*sm(.0,.227,extra.z);
   float sun=pwr(dot(-V,ld),16.);
   vec3 bleach=vec3(.961,1.14,1.26)*(.476+.589*eclipse);
   vec3 gleam=vec3(1.52,.734,.249)*(sparkle*1.81+.19*mist);
   vec3 water=mix(vec3(.015,.124,.17),vec3(.082,.389,.353),broad);
   col=mix(water,bleach,mist)*(.714+.29*rim);
   col+=gleam*(.45+.87*sun)*(.23+.77*eclipse);
   col+=vec3(.753,.411,.147)*mist*(.07+.831*eclipse*sun);
   float leak=sm(.281+.172*v,.631+.172*v,lane+.103*hem-.052*drop);
   float body=sm(.042,.891,1.28*hem+.684*leak-.38*v+.117*tex);
   alpha=extra.y*sm(1.,.63,v)*sm(-.01,.076,drop)*sm(-.11,.82,extra.z)*body*hem;
   float flow=sm(.26,.67,.34*lane+.24*broad+.29*tex+.23*info.z);
   float light=eclipseAtLens();
   float causticBand=sm(.58,.773,lane+.021*gl_FragCoord.y/R.y);
   col*=mix(vec3(1.),vec3(.473,.697,.791),light*(1.-.861*causticBand));
   float waveFromEdge=exp(-sq((abs(info.w)-(T-drop-48.247)*6.796)/3.24));
   col+=vec3(.036,1.047,1.49)*waveFromEdge*(.31+.74*snag)*P.y;
   float stream=sm(.164,.583,.417*info.x+.283*info.z+.243*broad-.071*drop);
   alpha*=(.139+.379*leak+.083*mist+.321*snag)*(.214+.921*flow)*(.058+.941*stream);
 `,{v:rainMath});
 // Fragments detach from individual channels. Shared birth sites prevent a
 // cloud of uniformly distributed particles from hiding the face of the ray.
 const sprayFS=`
   vec2 d=(gl_PointCoord-.5);
   vec2 vel=extra.xy;
   d-=vel*(.377*dot(d,vel));
   float d2=dot(d,d);
   float lobe=sm(.219,.003,d2);
   float sparkle=sm(.803,.988,info.y);
   float hot=pwr(dot(-V,ld),17.);
   vec3 ice=mix(vec3(.137,.443,.569),vec3(1.021,1.106,1.001),info.z);
   float sh=extra.z;
   col=ice*(.626+.52*sh);
   col+=vec3(1.079,.517,.162)*sh*(.402+hot)*(.19+1.663*info.y+.721*sparkle);
   col+=vec3(.829,.758,.519)*sparkle*(.563+.96*sh)*sm(.084,.0,d2);
   alpha=lobe*info.x*(.411+.371*info.w+.21*sparkle);
 `;
 const droplet=`
 uniform sampler2D halfLight;
 float sunThrough(vec3 p){
   vec3 h=.5+.5*sunP(p);
   float sh=texture(shade,h-vec3(.0,.0,.00047));
   float soft=textureLod(halfLight,h.xy,0.).x;
   return mix(1.,mix(soft,sh,sm(1.,4.,p.y-cu.x)),sm(.51,.434,vmax(abs(h-.5))));
 }
 vec2 elongate(vec3 v){
    vec2 q=(v*cam).xy;
    return q/max(1.,length(q));
 }
 `;
 const rain=s.solid(traces,`
   float i=float(gl_VertexID),j=float(gl_InstanceID);
   vec3 a=hash33(vec3(i+21.23,j+2.65,172.)),b=hash33(a*71.34);
   float t=fract(b.x+T*(.391+.143*b.z));
   float age=t*(1.893+.737*b.y);
   float height;
   p=trail(A,age,H.x,H.z,.0,height);
   float fade=shedding(age,K.w,height,abs(H.w));
   float spread=(.12+.36*t)*(.261+1.3*a.z);
   vec3 edge=vec3((a.x-.5)*K.y,.0,(a.y-.5)*.116);
   vec3 wind=vec3(.67+2.63*(b.z-.5),.89*b.y-.59,(a.y-.47)*2.97);
   p+=edge+wind*spread*age;
   float op=sm(.006,.287,age)*sm(1.,.764,t)*sm(-.091,.381,p.y-cu.x)*fade;
   float d=dot(p-eye,cam[2]);
   gl_PointSize=clamp((.0061+.063*sq(a.y)*sq(a.y))*(R.y*fl)/max(.343,d),1.,17.);
   info=vec4(op*(.644+.61*K.y),b.y,a.x,a.y);
   extra=vec4(elongate(wind+vec3(.0,-9.81*age,0.)),sunThrough(p),age);
   if(info.x<.002)p=eye-cam[2];
 `,sprayFS,{v:rainMath+droplet});
 // Emission strips on both edges and over the broad shoulders. Each strip
 // releases compressed water only as it enters or leaves the surface.
 const lipSpray=mesh();
 for(let j=0;j<1024;j++){
   const d=j%2?1:-1;
   const x=d*(j<298?14.573+rn()*3.39:.19+rn()*17.739);
   const v=j<298?.79*rn()+.07:rn()<.51?.88+rn()*.114:.018+rn()*.074;
   lipSpray.tag(d,rn(),rn(),rn());
   lipSpray.aux(rn(),rn(),rn(),rn());
   lipSpray.pt(skin(x,v,1),Y,v,Math.abs(x));
 }
 const sources=lipSpray.upload(g,g.POINTS);
 const pressure=`
 vec3 erupt(vec3 site,float lag,vec3 rndA,vec3 rndB,out float amount,out vec3 speed){
    vec3 p=natal(site,lag);
    vec3 v=(p-natal(site,lag+.046))/.046;
    float rise=v.y,impact=sm(.14,5.87,abs(rise));
    float rad=abs(site.x),w=sm(6.,16.,rad),d=sign(site.x);
    float flow=(1.-sm(.16,1.136+.361*w,abs(p.y-cu.x-.316)))*sm(-.353,.21,p.y-cu.x);
    float jet=.322+.549*H.y+.111*K.y;
    vec2 side=normalize(vec2(d*(.27+K.x),site.z<0.?-.48:.751)+.55*(rndB.xy-.5));
    float upward=sm(-2.44,2.33,rise);
    float strength=mix(2.42,4.61,upward)+abs(rise)*.742;
    float fire=jet*(.58+.841*rndA.x);
    speed=vec3(.0,max(1.45,strength*fire),.0);
    speed.xz=v.xz*.28+side*(.961+3.27*H.z+1.23*rndA.z);
    speed+=vec3(rndA.z-.5,.3*rndB.y,rndB.x-.5)*(1.37+2.743*K.z);
    speed.y=min(13.491,speed.y)*(.841+.136*upward);
    float broken=(.82+1.51*K.w)*(.32+1.07*w);
    amount=flow*(.42+.58*impact)*(.632+.368*jet);
    p.xz+=(rndA.yz-.5)*.54;
    p.y=cu.x+.19*(p.y-cu.x)+.131*(rndB.z-.54);
    p+=speed*lag;
    p.x+=.12*sq(lag);
    p.y-=4.93*sq(lag);
    p.xz+=.31*sq(lag)*(rndA.yz-.5)*broken;
    return p;
 }
 `;
 // A fast rising wing first pulls a continuous curve off the surface.
 // Then vents along each row of small channels throw coherent fans of spray.
 let banners=mesh();
 for(let j=0;j<292;j++){
   const d=j%2?1:-1;
   const tip=j<159;
   const x0=tip?13.87+rn()*4.08:1.2+rn()*15.28;
   const w=.193+.981*rn();
   const edge=rn()<.36?.974:.038;
   const side=rn();
   banners.tag(d,.112+.887*rn(),rn(),rn()).aux(rn(),side,rn(),rn());
   banners.grid(7,49,(u,v)=>skin(d*min(17.978,x0+w*(u-.5)),edge,1))
 }
 const spindrift=s.solid(banners,`
   float reach=.925+1.218*K.z;
   float age=reach*pow(C.y,1.232);
   float op;
   vec3 v;
   float tuft=vl(vec3(A.x*4.17,13.51*H.w,5.02*age-4.75*T));
   float crease=vl(vec3(A.x*8.41+tuft,47.7*K.y,6.71*age-6.51*T));
   vec3 cloud=vec3(.381+.27*K.x+.21*tuft,.16+.356*H.y+.238*C.x,.293+.46*K.w+.25*(crease-.5));
   p=erupt(A,age,cloud,K.zwy,op,v);
   float h=natal(A,age).y-cu.x;
   float head=sm(.44,5.66,v.y);
   float wide=sm(.0,1.8+1.37*sm(.224,.865,age),abs(h));
   float flare=(1.-wide)*sm(-.484,.63,h+.017);
   op=mix(op,flare,.61)*head;
   float radius=(.053+age*.41);
   p.x+=H.x*radius*(.73*tuft+1.217*crease-1.17);
   p.z+=radius*(tuft-.38);
   p.y+=.127*(tuft-.56)+age*.68*(crease-.43);
   // Fan instead of a single thin parabola, with a liquid root.
   p.x+=age*.62*(C.x-.5);
   p.y+=age*.923*(C.x-.5)*K.y;
   extra=vec4(op,p.y-cu.x,age,sunThrough(p));
 `,`
   float margin=sm(.0,.277,min(st.x,1.-st.x));
   float t=extra.z-T*1.;
   vec2 uv=vec2(4.371*st.x+info.w*27.1,t*5.168);
   float m=f2(uv);
   float clipper=f2(uv*2.63+.71*m);
   float l=v2(uv*7.81+clipper*3.17);
   float streak=sm(.127,.0,abs(m+.416*clipper+.187*l-.744));
   float density=.385*m+.362*clipper+.27*l+.073*streak;
   float net=sm(.295,.631,density-.086*extra.z);
   vec3 ice=mix(vec3(.023,.356,.441),vec3(.963,1.173,1.128),net);
   float gleam=pwr(dot(-V,ld),16.);
   vec3 flame=vec3(1.241,.659,.224)*(.22+.927*gleam)*(.23+.67*streak+.634*l);
   col=ice*(.46+.57*extra.w)+flame*extra.w;
   float inAir=sm(-.18,.17,extra.y)*sm(1.,.68,st.y);
   alpha=margin*inAir*extra.x*(.047+.31*net)*(.367+.698*clipper);
   alpha*=sm(1.36,.527,extra.z)*sm(49.56,48.47,T)+.89*sm(53.24,53.97,T);
 `,{v:rainMath+droplet+pressure});
 const pressureSpray=s.solid(sources,`
   float i=float(gl_VertexID),j=float(gl_InstanceID);
   vec3 a=hash33(vec3(i+1.92,17.39+j,161.)),b=hash33(a*97.54);
   float t=fract(b.x+T*(.32+.57*b.z));
   float age=t*(.79+1.434*H.x*H.x*K.y+1.037*K.w);
   float op;vec3 vel;
   p=erupt(A,age,a,b,op,vel);
   op*=sm(.0,.056,age)*sm(.0,.215,p.y-cu.x)*sm(.993,.431,t);
   op*=sm(49.49,48.73,T)+sm(53.22,53.61,T);
   float d=dot(p-eye,cam[2]);
   gl_PointSize=clamp((.009+.074*sq(b.y))*(R.y*fl)/max(.323,d),1.,29.);
   info=vec4(op*(.718+.24*H.w),a.x*.739,.461+.539*a.z,b.y);
   extra=vec4(elongate(vel-vec3(0.,9.81*age,.0)),sunThrough(p),t);
   if(op<.001)p=eye-cam[2];
 `,sprayFS,{v:rainMath+droplet+pressure});
 // Young breaking crests and the red yawl's bow are two different emitters.
 const salty=s.points(141000,`
    float f=float(gl_VertexID);
    vec3 a=hash33(vec3(mod(f,3049.),floor(f/3049.),.273)),b=hash33(a*57.3);
    float age=fract(b.y+T*(1.16+1.14*b.z));
    float rise=sin(age*PI);
    float op=0.,size=.016;vec3 vel=vec3(0.);
    if(f<12000.){
      float side=b.z<.5?-1.:1.;
      mat3 yaw=around(yy,-.86);
      float lift=sm(1.62,.0,abs(frontAt(du.xz)))*highTide();
      float relative=(.179+.116*b.x+.319*age+.336*age*lift);
      float dz=-.819+1.718*a.z+.52*age;
      p.xz=du.xz+(yaw*vec3(side*relative,.0,dz)).xz;
      p.y=sheet(p.xz)+(.044+.129*b.x+.477*lift*sq(a.y))*rise;
      op=sm(.0,.161,age)*sm(1.,.36,age)*(.27+.673*lift);
      size=.003+.022*sq(b.x);
      vel=vec3(side,.67-age*1.33,1.);
    }else if(T>41.91&&T<49.51){
      vec2 outp=polar(TAU*a.x);
      vec2 q=vec2(-outp.y,outp.x);
      float r=1.76+4.78*(T-42.);
      float offset=frontAt(r*outp);
      float skip=step(.83,a.y);
      r-=offset+skip*2.312;
      vec2 emitP=outp*(r+.241*(b.z-.5));
      vec4 lift=waveField(emitP);
      float L=lift.y;
      float up=(.177+.61*L)*(.41+.894*b.x);
      float d=1.-cos(age*PI*.53);
      p.xz=emitP+outp*(age*(.26+1.15*a.z))+q*(a.y-.41)*(.221+age);
      p.y=cu.x+lift.x*(1.-.83*age)+up*rise-1.34*d;
      op=sm(.0,.18,age)*sm(1.,.44,age)*highTide()*sm(.16,.931,L);
      op*=sm(2.17,6.81,length(p-eye));
      vel=vec3(outp.x,up*(.5-age),outp.y);
      size=.011+.087*sq(a.z)*sq(b.x);
    }
    float d=dot(p-eye,cam[2]);
    gl_PointSize=clamp(R.y*fl*size/max(.2,d),1.,18.);
    info=vec4(op*(f<12000.?.914:.713),b.x*.86,.431+.56*a.z,a.y);
    extra=vec4(elongate(vel),sunThrough(p),b.z);
    if(op<.001)p=eye-cam[2];
 `,sprayFS,{v:droplet});
 const seaMist=`
   vec2 d=gl_PointCoord-.5;
   vec2 h=info.zw;
   float tuft=f2(gl_PointCoord*4.87+h*21.+T*vec2(.07,.261));
   float soft=sm(.286,.0,dot(d,d));
   alpha=soft*info.x*sm(.23,.817,tuft);
   float facing=pwr(dot(-V,ld),19.);
   col=mix(vec3(.342,.484,.512),vec3(.94,.913,.799),info.y);
   col+=info.y*vec3(.821,.381,.114)*(.38+facing)*tuft;
 `;
 const haze=s.solid(sources,`
   float i=float(gl_VertexID);
   vec3 a=hash33(vec3(i+6.62,22.,191.)),b=hash33(a*59.417);
   float t=fract(b.x+T*(.483+.28*b.z));
   float age=t*(1.12+1.13*H.w);
   float op;vec3 vel;
   p=erupt(A,age,a,b,op,vel);
   p.y=mix(p.y,cu.x+.376+1.253*t,.691);
   p.xz+=vec2(.31,.117)*t;
   float depth=dot(p-eye,cam[2]);
   gl_PointSize=clamp((2.471+2.69*t)*R.y*fl/max(.48,depth),1.,792.);
   op*=sm(-.31,.36,p.y-cu.x)*sm(.0,.07,t)*sm(1.,.413,t);
   info=vec4(op*.179,sunThrough(p),a.yz);
   if(op<.007)p=eye-cam[2];
 `,seaMist,{v:rainMath+droplet+pressure});
 const aerosol=s.points(1130,`
   float i=float(gl_VertexID);vec3 a=hash33(vec3(i,37.,15.));
   float life=fract(a.y+T*(.583+.316*a.z));
   float op=1.,stretch=1.;
   if(i>378.){
     int tapCount=textureSize(runoff,0).x;
     vec4 hit=texelFetch(runoff,ivec2(gl_VertexID%tapCount,int(floor(life*3.93))),0);
     p.xz=(hit.xy-.5)*vec2(48.,24.)+polar(a.x*TAU)*(life*.838);
     p.y=cu.x+.331+life*(.59+1.428*hit.w+.35*a.z);
     op=hit.z*(.596+.34*a.y);
     stretch=2.837+3.56*life;
   }else{
     vec2 dir=polar(a.x*TAU);
     float r=1.76+4.78*(T-42.);
     vec2 start=dir*(r-frontAt(dir*r));
     vec4 h=waveField(start);
     p.xz=start+dir*(.07+.41*life-.29*a.z);
     p.y=cu.x+h.x+.16+.697*life;
     op=highTide()*sm(4.,13.,length(eye-p))*.783;
     stretch=1.071+2.31*life;
   }
   info=vec4(.104*op*sin(PI*life),sunThrough(p),a.xz);
   gl_PointSize=clamp(stretch*R.y*fl/max(.5,dot(p-eye,cam[2])),1.,806.);
   if(op<.007)p=eye-cam[2];
 `,seaMist,{v:droplet+'uniform sampler2D runoff;'});
 // Integrate the angular size of the sun against this frame's actual light
 // projection. The 1x1 irradiance meter is shared across the whole lens.
 const meter=ctx.makeFbo(1,1);
 const iris=s.background(`
 void main(){
    float farSide=dot(sunFocus-eye,lightDir);
    vec3 v=sunP(eye)*.5+.5;
    v.z-=.00038;
    float radius=clamp(.0361*farSide,.05,2.78);
    vec2 r=radius*shadowScale.xy*.5;
    float w=.0;
    vec2 centre=vec2(.0);
    // Area sampling, not a set of rays all directed to the centre.
    for(int i=0;i<233;i++){
       float id=float(i)+.5;
       vec2 q=polar(id*2.39996323)*sqrt(id/233.);
       vec3 d=v+vec3(q*r,.0);
       float thru=mix(1.,texture(shade,d),sm(.511,.48,max(abs(d.x-.5),abs(d.y-.5))));
       w+=thru;
       centre+=thru*q;
    }
    float visible=w/233.;
    outColor=vec4(visible,.5+.5*centre/max(7.,w),1.);
 }`);
 const bloom=s.background(`
 void main(){
    vec3 r=ray(uv());float a=sat(dot(r,lightDir));
    if(a<.56){outColor=vec4(0.);return;}
    vec3 delta=texture(irisOcclusion,vec2(.5)).rgb;
    vec2 shift=delta.yz*2.-1.;
    vec3 chief=normalize(lightDir+.035*(sunCam[0]*shift.x+sunCam[1]*shift.y));
    float mu=sat(dot(r,chief));
    float cone=clamp(dot(sunFocus-eye,lightDir),1.,47.);
    vec3 d=.5*((r*sunCam)*shadowScale)*cone;
    vec3 x=.5+.5*sunP(eye);
    float shaft=.0;
    // Morning haze. Extinction is high close to the surface. March to the
    // plane of the crest and accumulate the golden gaps between the wings.
    if(a>.812){
       for(int j=0;j<8;j++){
          float k=(float(j)+.5)*.119;
          vec3 pos=x+k*d;
          float w=sm(.501,.421,vmax(abs(pos-.5)));
          shaft+=mix(1.,texture(shade,pos-vec3(0.,0.,.0004)),w)*(.066+.127*k);
       }
    }
    float visible=delta.x;
    float eclipse=eclipseAtLens();
    float coneFog=sm(.811,.88,a)*(.156*pwr(a,36.)+.054*pwr(a,9.));
    vec3 frost=vec3(1.,.472,.113);
    vec3 c=frost*(coneFog*shaft+.043*pwr(a,27.))*(1.-.531*eclipse);
    float flare=(.268*pwr(mu,178.)+.779*pwr(mu,895.))*visible;
    vec3 v=chief*cam;
    if(v.z>.34){
       vec2 xy=uv()-fl*v.xy/v.z;
       float slash=exp(-240.*abs(xy.y+.01*xy.x)-11.*abs(xy.x));
       float roll=sm(.0,.184,visible)*sm(.996,.072,visible);
       flare+=(.078+.63*roll)*slash*sm(.0,.328,visible);
    }
    c+=vec3(1.,.635,.246)*flare;
    outColor=vec4(c,1.);
 }`);
 const render=(u,base,head,forest)=>{
   const t=u.drawSec;
   u.cirrus=volume.tex;
   ctx.target(meter);s.reset();iris(u);u.irisOcclusion=meter.tex;
   ctx.target(penumbra);radiance(u);u.halfLight=penumbra.tex;
   const z=-9.74+.56*sin(t*.48);
   u.du=[-4.61-.91*smooth(49.,41.,t), u.cu[0]-.009,z,0];
   collision(u);
   const m={...u,eye:[u.eye[0],2*u.cu[0]-u.eye[1],u.eye[2]],cam:u.cam.map((x,i)=>i%3===1?-x:x)};
   ctx.target(mirror);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);s.opaque();
   head(m);forest(m,2);launch(m);
   s.reset();ctx.target(base);u.reflected=mirror.tex;
   horizon(u);s.opaque();ocean(u);launch(u);head(u);forest(u,3);
   s.alpha(false);
   if(t>41.65){drip(u);rain(u,650)}
   aerosol(u);haze(u);
   if(t<49.59||t>53.21){spindrift(u);pressureSpray(u,302)}
   salty(u,t<49.51?141000:12000);
   if(t>42.8)rebound(u);
   s.alpha(true,false);bloom(u)
 }
 render.warm=makeSky;return render;
}
function build(ctx){
 const s=Bay.stage(ctx,seaWorld+Tides.brassSeal,3072),g=s.gl;
 const lens=Darkroom.lens(ctx);
 const head=s.solid(built(g,m=>body(m)),reefVS,reefFS);
 const sky=s.background(skyFS),forest=garden(s),wild=fauna(s),surface=airStage(s,ctx);
 return (state,base)=>{
   let t=state.T,pose=Bay.shot(cam,t),out=t>=41;
   if(t>8.22&&t<11.79){
     const hum=smooth(8.22,8.936,t)*smooth(11.79,9.72,t);
     pose[1]+=.014*hum*(sin(24.1*t)+.26*sin(42.9*t));
     pose[7]+=.0039*hum*sin(18.7*t+.41);
     pose[5]-=.076*hum;
   }
   if(t>=32.5&&t<41.){
     const m=.014+.201*smooth(32.55,35.64,t)-.236*smooth(37.38,40.71,t);
     for(let i=0;i<3;i++)pose[i]=mix(pose[i],pose[i+3],m);
     pose[6]-=(1.076*sin(.37*(t-32.5)))*smooth(41.,39.73,t);
   }
   if(out){
     const w=smooth(44,48,t)*(.977-.22*smooth(52,55,t)),sight=Bay.sub(pose.slice(0,3),pose.slice(3,6));
     const h=Math.hypot(sight[0],sight[2]),f=-.043*w;
     pose[6]+=1.8*w;
     pose[1]+=(h*sin(f)+sight[1]*(cos(f)-1));
     for(let i=0;i<3;i++)pose[i]=mix(pose[i],pose[i+3],.066*w);
   }
   let u=s.uniforms(state,pose,out?[-.298,.259,1]:[mix(-.28,-.404,smooth(15,23,t)),.728,mix(-.69,.78,smooth(15,23,t))],[0,.5,0],20,19,44);
   u.cu=[mix(5.41,-10.68,smooth(41.18,48.8,t))+1.44*smooth(52.17,54.16,t)*smooth(56.21,54.49,t),out?-.08*smooth(42,46,t):0,0,+out];
   u.drawSec=t;u.school=state.P[2];u.cirrus=u.rnd;u.irisOcclusion=u.rnd;surface.warm(u);s.shadow(u,base,b=>{head(b);forest(b,t<16?1:3)});
   if(out){surface(u,base,head,forest);s.reset();return [.742,.127,.76,1.11]}
   lens.start(base);sky(u);s.opaque();wild.o(u);head(u);forest(u,t<23?1:3);wild.x(u);
   s.reset();
   const aperture=.00087+.00146*smooth(16.,12.8,t)+.00346*smooth(14.83,16.,t)*smooth(23.,21.,t);
   const look=Bay.len(Bay.sub(u.eye,u.aim));
   const focus=mix(look,max(.24,look-.36),smooth(14.65,16.,t)*smooth(24.,22.,t));
   lens.print(base,u,aperture,focus,.86,t<22?.26:1.71);
   return [.864,.166,.69,1.129];
 }
}
return {body,floorAt,skin,build,seaWorld,reefVS,reefFS,cam}
})();
Atelier.rooms[2]={build:Pelagos.build,name:'浮生巨境',defaults:[1,1,1,0],grade:[1,.15,.68,1.12]};
