/* The folded atlas. All dimensions in the model are local to a single sheet. */
'use strict';
const AtlasII=(()=>{
const {cos,sin,PI,tau,rand,pol,mesh,add,sub,mul,mad,mix,lerp,sat,smooth,ry,unit,cross,dot,basis,ax,X,Y,Z,O}=Bay;
const {max,min,abs,pow,sqrt,exp,floor}=Math;
const trackX=t=>Bay.chain([[0,-38.2],[6,-38.2],[8.5,-38.17],[12,-36.12],[17,-31.46],[23,-24.02],[29,-16.4],[34,-7.8],[37,-.63],[39,4.41],[44,17.],[47,24.5],[50,32.19],[55,44.5]],t)[0];
const linen=`
const vec3 ivory=vec3(.903,.795,.659),milk=vec3(.97,.921,.813),bronze=vec3(.58,.326,.094),ink=vec3(.024,.017,.02),vermilion=vec3(.71,.018,.008);
const vec3 sunLight=vec3(1.91,1.47,.984),blueLight=vec3(.296,.384,.51);
float makeAt(float x,float seed){
 float start=cu.x-1.63+6.*sm(3.9,9.,T);
 float grow=sm(-.24,4.18,cu.y-3.4-x-seed*1.8+14.*sm(5.1,8.7,T))*sm(2.1,5.3,T);
 return min(grow,1.-sm(46.31,51.,T));
}
float arrive(float x,float z,float seed){
 float q=sm(-3.,6.,cu.x-x+8.6-.54*abs(z)-seed*4.6);
 q*=sm(6.85+seed*2.,12.33+seed*2.,T);
 if(x<0.)q=max(q,sm(4.,-5.,x-cu.x-12.8+seed*6.6+.48*abs(z))*sm(8.1,15.7,T));
 if(x>=-17.1&&x<=-2.){
    float late=sm(15.86+seed*3.42+.278*abs(z),18.62+seed*2.81+.28*abs(z),T);
    q=max(q,late*smoothstep(-16.1,-14.1,x));
 }
 if(x>=18.)q=max(q,sm(22.4+seed*3.,27.52+seed*3.,T));
 float gone=sm(45.4,50.65,T-(x+46.)*.0225);
 return mix(q*(1.-gone),P.x,P.w);
}
float turnPage(){
 return mix(sm(32.1,36.67,T),P.y,P.w*(1.-M.w));
}
float shut(){
 return mix(sm(48.9,53.22,T),1.-P.z,P.w);
}
float joint(float side){
 float f=side<0.?sm(33.4,36.58,T):sm(33.88,36.863,T);
 return mix(f,P.y,P.w*(1.-M.w));
}
float railStay(float x){
  // Keep the rail level under the last pair of wheels until it has
  // crossed onto the far bank. Then the assembly zips shut from the rear.
  float span=sm(-14.286,-11.638,x-cu.x)*(1.-sm(33.467,41.629,x));
  return max(1.-sm(46.31,50.771,T),span*(1.-sm(50.41,52.542,T)));
}
float hingeAngle(){
 float f=turnPage();
 return (.069*(1.-f)+1.114*sin(f*PI))*(1.-shut());
}
vec2 hingeOrigin(){
 float b=1.-shut(),q=1.-turnPage();
 return vec2(18.+12.65*b*q,b*(-6.31*q+3.01*sin(q*PI)));
}
vec3 afterFold(vec3 p,float id){
 if(id>.5)p.xy=rot(hingeAngle())*(p.xy-vec2(18.,0.))+hingeOrigin();
 return p;
}
vec3 leaf(vec3 p,float side){
 float root=side<0.?0.:18.;
 float q=joint(side),v=(1.173*(1.-q)+.00047*sin((T-36.863)*22.)*sm(36.863,36.892,T)*sm(37.26,36.903,T))*side;
 p.x-=root;
 float extension=sm(.12,.96,q);
 float a=abs(p.x);p.x*=mix(.512,1.,extension);
 p.y+=.289*(1.-extension)*(.5-abs(fract(a/.9)-.5));
 v-=side>0.?1.027*hingeAngle():.0;
 p.xy=rot(v)*p.xy;p.x+=root;
 return afterFold(p,step(0.,side));
}
// The binding rises in a ripple from right to left. The two margins,
// the floor of the ravine and the ends of the blue river use this one fold.
float sealAt(float phase,float u){
    return sm(.035*(1.-u),.802+.177*(1.-u),phase);
}
float floorAt(float phase,float u){
    float live=sealAt(phase,u);
    float bed=-12.91+.0874*sin(PI*14.*u+.1);
    return mix(bed,.0,live);
}
float hullLine(float x){return .005;}
float fiber(vec3 p){
 float x=vl(p*vec3(47.,64.,92.));
 return .6*x+.4*vl(p*123.);
}
// A writing room outside the paper. The walls stay at their actual
// distance when the camera rides the train. Soft window tracery and
// reflected highlights remain in the out-of-focus background.
float sash(float edge,float blur,float v){return sm(edge+blur,edge-blur,abs(v));}
vec3 atelierWindow(vec3 origin,vec3 d,float blur){
  vec2 k=(vec2(149.,121.)-sign(d.xz)*(origin.xz-vec2(.0,-4.)))/max(vec2(.0001),abs(d.xz));
  bool side=k.x<k.y;
  float dist=min(k.x,k.y);
  vec3 hit=origin+dist*d;
  vec2 pos=vec2(side?hit.z:hit.x,hit.y-1.13);
  float arch=side?48.7:57.11;
  vec2 q=pos/arch;
  float col=floor(q.x+.5);
  vec2 h=q-vec2(col,0.);
  float aperture=max(max(abs(h.x),length(vec2(h.x,max(.0,h.y-.741))))-.367,-h.y-.026);
  float jamb=sm(.046+blur,.046-blur,abs(aperture-.039));
  float mould=sm(.011+blur,.011-blur,abs(aperture-.103));
  float frame=sm(1.571,1.389,abs(q.x));
  float sky=sm(blur,-blur,aperture);
  float wood=sm(.11,-.341,d.y);
  float ly=sm(1.527,1.073,q.y);
  vec3 warm=mix(vec3(.247,.107,.047),vec3(.723,.443,.218),sm(-.14,.46,d.y));
  float v=sm(.0,.281,abs(h.x));
  vec3 oak=warm*(.57+.14*v+.091*sin(29.*q.x)+.157*cos(13.*q.x+q.y*3.22));
  vec3 border=vec3(.692,.353,.136)*(.674+.367*cos(29.*h.x));
  vec3 paper=mix(vec3(.67,.492,.331),vec3(1.23,.816,.444),sm(.0,.93,q.y));
  vec3 c=mix(oak,mix(paper,border,.63*jamb+.32*mould),frame);
  // A few tall, gilt spines against the end walls.
  vec2 offset=vec2(-.197,.471);
  float strut=abs(fract((q.y-offset.y)*1.49)-.5);
  float shelf=sm(.391,.516,strut);
  float x=smoothstep(.466,.594,cos(41.*q.x+.71)+.49*cos(25.*q.x+.35));
  vec3 leaf=mix(vec3(.074,.116,.109),vec3(.361,.074,.019),x);
  leaf=mix(leaf,vec3(.454,.272,.118),.37+.312*cos(17.883*q.x+2.412));
  leaf*=.537+.737*sm(.519,.241,strut);
  leaf+=vec3(.784,.435,.167)*sm(.163,.0,abs(strut-.186))*(.45+.36*cos(q.x*27.1));
  c=mix(c,mix(leaf,oak*.61,shelf),.644*(1.-frame));
  float light=pwr(dot(d,normalize(vec3(-.762,.246,-.50))),3.);
  vec2 co=pos*vec2(.0497,.0526);
  float tree=.573*v2(co)+.29*v2(spice*co*2.131)+.137*v2(co*4.571);
  float outside=sm(.337,.629,tree-.537*h.y+.079*v2(co*8.123));
  vec3 skyLight=mix(vec3(1.87,1.396,.853),vec3(.352,.723,.941),outside);
  float dusk=sm(.41,1.17,h.y);
  skyLight=mix(skyLight,vec3(1.138,1.611,2.054),dusk);
  float rib=sash(.016,blur,h.x)+.817*sash(.012,blur,abs(h.x)-.192);
  float pane=.57*sash(.018,blur,h.y-.729)+.34*sash(.013,blur,h.y-.369);
  float star=cos(atan(h.x,h.y-.739)*8.);
  float fan=sm(.736,.918,h.y)*sm(.0,.237,abs(h.x))*(.37+.19*star);
  c=mix(c,skyLight,sat(sky*frame));
  c=mix(c,oak,.673*frame*sky*sat(pane+rib+fan));
  float wash=.624*sm(.178,-.08,d.y)+.47*sm(.862,1.089,d.y);
  c=mix(c,paper*.747,wash);
  float brass=mix(.31,.883,.5+.5*cos(21.8*q.x));
  float foot=sash(.021,.087,h.y+.03);
  c+=vec3(1.076,.587,.174)*(.592*light+.127+.17*brass*foot);
  return mix(vec3(.196,.139,.087),c,sm(-.17,.064,d.y)*ly);
}
vec3 atmosphere(vec3 c,vec3 p){
 float l=length(p-eye);
 float d=sm(7.,59.,l)*mix(1.,.024,sm(45.,51.,T))*(1.-.854*P.w*sm(44.74,46.13,T));
 vec3 haze=mix(vec3(.671,.464,.299),vec3(1.42,1.06,.58),pwr(dot(normalize(p-eye),lightDir),4.));
 return mix(c,haze,(1.-exp(-.0184*l))*d*(.89-.416*sm(31.,33.5,T)*sm(38.,36.7,T)));
}
vec3 printLight(vec3 base,vec3 p,vec3 n,vec3 v,vec3 shine,float rough,float occ){
 vec3 d=lightDir;
 float sh=shadow(p+n*cu.w*.69,.000094);
 vec3 light=sunLight*sh;
 float edge=sm(.051,.618,abs(p.z)*.036);
 float a=p.x*.167+p.z*.131+p.y*.426;
 float b=p.x*.093-p.z*.121-.072*p.y;
 float shade=sm(.21,.66,abs(sin(.84*a+.612)))*sm(.11,.42,abs(sin(1.247*b-.749)));
 float beam=.17*sm(.42,.981,sin(.423*a-.671*b));
 float room=sm(5.14,10.72,T)*sm(52.,47.64,T);
 float strength=room*(1.-.33*sm(31.,34.,T)*sm(38.,36.21,T));
 light*=mix(vec3(1.),vec3(.674,.738,.849)*(.74+.167*edge)+vec3(.649,.493,.274)*(shade+beam),strength);
 float scatter=.053*sat(dot(-n,d));
 float nl=sat(dot(n,d)),up=sat(n.y*.53+.47);
 vec3 sky=mix(vec3(.237,.147,.079),vec3(.31,.443,.61),up);
 sky*=.617+.383*sh;
 sky+=vec3(.023,.019,.017)*(.11+.79*sat(-dot(n,d)))*room;
 vec3 r=reflect(-v,n);
 vec3 gold=fres(shine,sat(dot(n,v)))*(.081+.37*sm(-.46,.62,r.y)+3.27*pwr(dot(r,normalize(vec3(.22,.83,-.7))),16.)+1.86*pwr(dot(r,normalize(vec3(-.87,.494,.016))),32.)+.345*sm(.43,.55,sin(r.x*9.+r.y*12.))*sm(-.13,.27,r.y))*vec3(1.,.883,.71);
 vec3 color=base*(occ*sky+light*(nl*.76+.09)+scatter)+specular(n,v,d,rough,shine)*light+gold;
 float rim=1.-sat(dot(n,v));
 color+=vec3(1.,.542,.13)*pwr(rim,4.881)*.118*sat(.64+p.y*.391)*(.441+.679*sh);
 color+=vec3(.083,.061,.022)*(1.-up)*base;
 return atmosphere(color,p);
}
`;
const skyline=`void main(){
 vec3 d=ray(uv());
 float light=pwr(dot(d,lightDir),5.);
 vec3 cream=mix(vec3(.133,.065,.033),vec3(.801,.681,.533),sm(-.19,.364,d.y));
 vec3 room=atelierWindow(eye,d,.11);
 float air=sm(6.1,9.14,T)*sm(48.71,43.75,T);
 vec3 c=mix(cream,room,.797-.283*sm(31.,34.,T)*sm(38.,36.1,T));
 c+=vec3(.81,.43,.151)*light*1.14;
 float fog=sm(.417,-.096,d.y);
 c=mix(c,vec3(.81,.592,.384)+.58*light,.246*fog);
 float angle=atan(d.x,d.z);
 // Dust motes out of focus near the rear windows.
 vec2 pano=vec2(angle,asin(d.y));
 vec2 drift=vec2(.00613,-.00482)*T;
 vec3 bokeh=vec3(0.);
 for(int i=0;i<2;i++){
    float j=float(i);
    float count=71.+j*59.;
    vec2 cell=(pano+drift*(.34+j*.547))*count/TAU;
    vec2 index=floor(cell);index.x=mod(index.x,count);
    vec4 seed=four(index+28.73*j);
    float glow=sm(.47,.879,seed.x)*sm(.07,.93,seed.w)*(.27+.733*seed.z);
    float r=length(fract(cell)-.5+.523*(seed.yz-.5));
    float radius=.053+.121*seed.w;
    float disc=sm(radius+.049,radius-.026,r)+.39*sm(.033,.0,abs(r-radius));
    bokeh+=vec3(2.2,1.416,.726)*disc*glow;
 }
 c+=bokeh*(.471+.93*light)*(.143+.637*air)*(.3+.7*sm(31.,29.2,T)+.403*sm(36.,39.,T));
 float skyFacing=sm(-.04,-.39,d.z)*sm(28.741,33.,T)*sm(47.34,44.07,T);
 if(skyFacing>.001){
    vec3 sun=vec3(hingeOrigin().x*.562+.16*sin(T*.4),2.163,-26.832);
    vec3 p=eye+d*((sun.z-eye.z)/min(-.001,d.z));
    float shade=sm(22.,3.1,length(p.xy-sun.xy));
    vec3 back=mix(c,vec3(.376,.203,.117),sm(13.7,5.281,length(p.xy-sun.xy))*.614);
    back+=vec3(.242,.105,.019)*shade;
    c=mix(c,back,skyFacing);
 }
 outColor=vec4(c,1.);
}`;
function express(miniature=false){
 const m=mesh(),{tag,box,grid,tube,orb,torus,aux,face,thread}=m;
 const dim=[X,Z,Y];
 function lamp(x,y,z,r){
   const sides=miniature?16:44,depth=.387*r;
   tag(7);
   tube([x-.006,y,z],[x+.003,y,z],r*1.132,r*1.069,sides,true);
   tag(4);torus([x+.004,y,z],r*1.034,.0028,sides,5,[Y,X,Z]);
   tag(5,y,z);
   grid(sides,9,(u,v)=>{
     let a=u*tau,b=v*1.322;
     let q=r*sin(b)*1.031;
     let dx=depth*(cos(b)-.246)+.0042;
     return [[x+dx,y+q*cos(a),z+q*sin(a)],unit([cos(b),.387*sin(b)*cos(a),.387*sin(b)*sin(a)])]
   });
 }
 function wheel(x,z){
   const d=Math.sign(z);
   aux(x,z,1,0);
   tag(7);tube([x,.229,z],[x,.229,z+.037*d],.134,.134,30,true);
   tag(4);torus([x,.229,z+.04*d],.108,.011,26,5,dim);
   for(let j=0;j<8;j++){
    let a=j/8*tau;tag(6);tube([x,.229,z+.048*d],[x+.095*cos(a),.229+.095*sin(a),z+.048*d],.009,.009,4)
   }
   tag(4);tube([x,.229,z+.046*d],[x,.229,z+.08*d],.045,.048,16,true);
   aux()
 }
 function casing(x,w,z0,y0,y1,r,material){
  tag(material);
  for(let d of [-1,1]){
    const a=z0*d;
    face([x-w*.5,y0,a],[x+w*.5,y0,a],[x+w*.5,y1-r,a],[x-w*.5,y1-r,a]);
    grid(8,1,(u,v)=>[x+(v-.5)*w,y1-r+r*sin(u*PI*.5),d*(z0-r+r*cos(u*PI*.5))],true);
    for(let side of [-1,1]){
       let xx=x+w*.5*side;
       grid(8,1,(u,v)=>[xx,y1-r+r*sin(u*PI*.5),v*d*(z0-r+r*cos(u*PI*.5))],true);
    }
  }
  for(let side of [-1,1]){
    let xx=x+w*.5*side;
    face([xx,y0,-z0],[xx,y0,z0],[xx,y1-r,z0],[xx,y1-r,-z0])
  }
  face([x-w*.5,y1,-z0+r],[x-w*.5,y1,z0-r],[x+w*.5,y1,z0-r],[x+w*.5,y1,-z0+r])
 }
 for(let i=0;i<4;i++){
   const x=-1.43-2.92*i,w=i===0?2.48:2.74,delta=i===0?-.102:0.,a=x+delta;
   tag(7);box([x,.309,0],2.91,.131,.674);
   casing(a,w,.411,.35,1.14,.123,1);
   casing(a,w+.036,.426,1.054,1.199,.14,2);
   tag(4);box([a,1.04,0],w+.042,.039,.849);
   // brass window jambs, lamps and a clerestory strip
   for(let d of [-1,1]){
    for(let y of [.423,.538,.648,.968]){tag(y===.538?2:4);box([a,y,d*.414],w+.011,y===.538?.088:.014,.019)}
    for(let j=0;j<7;j++){
     const q=a+(j-3)*.337;
     tag(4);box([q,.814,.423*d],.289,.281,.018);
     tag(3,j,i);box([q,.814,.433*d],.264,.249,.017);
     tag(2);box([q,.891,.446*d],.259,.013,.007);
     if(j===0||j===6){tag(4);box([q-.143,.69,d*.428],.023,.67,.02)}
    }
    for(let j of [-1,1]){
      const q=a+.854*j;
      tag(7);box([q,.29,d*.342],.66,.082,.06);
      for(let k of [-1,1])wheel(q+k*.171,d*.281);
      tag(6);box([q,.236,.377*d],.438,.044,.027)
    }
   }
   tag(6);
   for(let j=-2;j<=2;j++)box([a+j*.065,1.21,0],.037,.066,.42);
   if(i===1||i===3){
    tag(6);for(let d of [-1,1]){
      let p=[a-.33,1.21,d*.127],q=[a+.04,1.49,d*.127],r=[a+.36,1.21,d*.127],b=[a-.26,1.73,d*.127];
      tube(p,q,.014,.014,6);tube(r,q,.012,.012,6);tube(q,b,.016,.016,6)
    }
    tag(4);box([a-.26,1.73,0],.061,.021,.67)
   }
 }
 tag(1);
 // Radiused front shell.
 grid(84,10,(u,v)=>{
  let a=(u-.5)*PI;
  return [-.295+.337*cos(a)*(1.-v*.32),.31+.737*v,.409*sin(a)]
 },true);
 tag(2);
 grid(42,10,(u,v)=>{
   const a=(u-.5)*PI;
   return [-.311+.261*cos(a)*cos(v*PI*.5),1.05+.142*sin(v*PI*.5),.412*sin(a)*cos(v*PI*.5)]
 },true);
 for(const d of [-1,1]){
  tag(3,-1,0);
  grid(42,4,(u,v)=>{
    const a=d*(.059+1.04*u);
    return [-.276+.338*cos(a)*(1.-(.53+.37*v)*.32),.704+.27*v,.413*sin(a)]
  },true);
  for(let y of [.413,.488,.544,.97,1.04]){
    tag(y===.544?2:4);
    thread(24,t=>[-.29+.345*cos(t*PI*.5)*(1.-(y-.31)*.428),y,.415*d*sin(t*PI*.5)],y===.544?.046:.011,6)
  }
  tag(1);tube([-.15,.48,d*.257],[.019,.48,d*.257],.069,.071,26,true);
  tag(4);tube([-.014,.48,d*.257],[.091,.48,d*.257],.069,.067,36,true);
  tag(6);torus([.019,.48,d*.257],.069,.0043,26,5,[Y,X,Z]);
  lamp(.092,.48,.257*d,.0508);
  tag(7);tube([-.11,.307,.23*d],[.16,.307,.23*d],.043,.043,24,true);
  tube([.16,.307,.23*d],[.192,.307,.23*d],.085,.085,32,true)
 }
 tag(4);tube([-.063,.609,0],[.068,.609,0],.101,.1,48,true);
 lamp(.068,.609,0,.081);
 tag(2);box([-.027,.343,0],.18,.071,.87);
 tag(6);box([-.03,.247,0],.16,.124,.56);
 if(!miniature){
    for(let i=0;i<4;i++){
       const a=-1.43-2.92*i+(i?0:-.102),w=i?2.74:2.48;
       // Buffing plates, folded fabric gangway, underfloor tanks and suspension.
       tag(7);tube([a-.629,.243,.0],[a+.514,.243,.0],.136,.128,16,true);
       tag(6);for(let c of [-.511,-.138,.422])torus([a+c,.243,.0],.135,.008,24,5,[Y,X,Z]);
       if(i<3){
         tag(7);box([a-w*.5-.092,.732,0],.224,.691,.687);
         for(let j=0;j<5;j++){tag(j%2?6:7);box([a-w*.5-j*.046,.715,0],.014,.74,.726)}
       }
       if(i===0||i===2){
          for(let y0 of [-.647,.655]){
             tag(6);box([a+y0,1.211,.0],.287,.052,.396);
             for(let j=0;j<8;j++){
                tag(j%2?4:7);box([a+y0+(j-3.5)*.029,1.246,.0],.009,.013,.311)
             }
          }
       }
       if(i===1||i===3){
          // A second link closes the current collector, visible on the skyline.
          tag(6);
          for(let d of [-1,1]){
             const z=.127*d;
             const a0=[a-.33,1.21,z],joint=[a-.514,1.487,z],u=[a-.26,1.73,z],b=[a+.04,1.49,z];
             tube(a0,joint,.011,.01,6);tube(joint,u,.011,.009,6);
             tube(joint,b,.0055,.0055,6);
             tag(4);
             for(let q of [a0,joint,u,b]){
                tube(mad(q,Z,-.014),mad(q,Z,.014),.024,.024,10,true)
             }
             for(let j=0;j<=4;j++)m.cyl([a+.36,1.22+j*.016,z],.026,.013,.036,12);
             tag(6);
             thread(9,t=>[a-.26,1.732-.047*t*t,(.326+.128*t)*d],.008,6);
          }
          tube([a-.514,1.487,-.13],[a-.514,1.487,.13],.007,.007,6);
          tag(4);tube([a+.04,1.49,-.13],[a+.04,1.49,.13],.009,.009,6)
       }else{
          tag(6);for(let d of [-1,1]){
             for(let z of [-.213,.213]){
               if(d>0)tube([a-.197,1.229,z],[a+.197,1.229,z],.012,.014,6,true);
               tube([a+.634*d-.147,1.233,z],[a+.634*d+.145,1.233,z],.009,.009,6,true)
             }
          }
       }
       for(let d of [-1,1]){
          // Doubled spring leaves, axle housings and connecting pivots.
          for(let end of [-1,1]){
             const centre=a+end*.854;
             tag(6);
             for(let h=0;h<3;h++){
               thread(10,t=>[centre+(.278-.031*h)*(2*t-1.),.246+.013*h+.059*(2*t-1.)*(2*t-1.),.421*d],.008,5)
             }
             tag(4);
             for(let side of [-1,1]){
                let x=centre+.173*side;
                for(let y of [.211,.251])tube([x-.024,y,.39*d],[x+.024,y,.39*d],.005,.005,5);
                tube([x,.228,.418*d],[x,.228,.43*d],.017,.014,6,true);
                box([x+.066*side,.291,.417*d],.017,.061,.019);
             }
             tag(7);
             box([centre,.263,.421*d],.058,.061,.046);
             tag(4);tube([centre,.266,.443*d],[centre,.266,.453*d],.012,.012,6,true)
          }
          tag(6);
          for(let y of [.193,.262]){
             tube([a-.57,y,.333*d],[a+.58,y,.333*d],.013,.013,6);
             for(let x of [-.49,-.3,-.03,.3,.491]){
                tag(4);
                tube([a+x-.019,y,.333*d],[a+x+.019,y,.333*d],.019,.021,6,true)
             }
             tag(6)
          }
          for(let y of [.388,.602]){
            for(let j=0;j<18;j++){
              const x=a+(j-8.5)*.087;
              tag(4);tube([x,y,.411*d],[x,y,.422*d],.006,.005,6,true);
            }
          }
       }
       // A double ribbon of red enamel traces all four cars under
       // the glass canopy. Seen from the side it is a slim hairline.
       for(let d of [-1,1]){
          const b=.252*d;
          tag(1);box([a,1.206,b],w-.034,.011,.034);
          tag(4);box([a,1.208,b+.024*d],w-.053,.009,.007);
          box([a,1.208,b-.022*d],w-.049,.009,.004);
          for(let j of [-1,1]){
            const edge=a+j*(w*.5-.041);
            tag(1);box([edge,1.207,d*.216],.03,.012,.097);
            tag(4);box([edge,1.214,d*.178],.069,.007,.011)
          }
       }
       // Small roof ribs read as scored and folded stock at high angles.
       for(let j=-5;j<=5;j++){
          const x=a+j*.219;
          tag(4);
          tube([x,1.202,-.293],[x,1.202,.293],.003,.003,4);
          if(j%2===0)for(let d of [-1,1]){
             tag(2);tube([x,.996,d*.426],[x,1.11,d*.426],.006,.006,5)
          }
       }
       for(let d of [-1,1]){
          const z=d*.437;
          for(let u of [-1,1]){
             const xc=a+u*.854;
             tag(6);
             for(let pos of [-.178,.178]){
               let mid=xc+pos;
               tube([mid,.228,z*.857],[mid,.228,z*.922],.07,.07,10,true);
               tag(4);orb([mid,.228,z*.931],.033,.03,.021,7,5);
               tag(6);
               for(let j=0;j<3;j++)torus([mid,.249+j*.022,z*.78],.034,.006,8,4)
             }
          }
          // Doors, grab rails, recessed footplate, stanchions and blinds.
          for(let j=0;j<7;j++){
             const q=a+(j-3)*.337;
             tag(2);box([q,.823,z+d*.006],.006,.24,.005);
             if(j===0||j===6){
                tag(1);box([q,.512,z+d*.012],.273,.321,.024);
                tag(4);
                for(let u of [-1,1]){
                   box([q+.136*u,.531,z+d*.023],.007,.351,.012);
                   box([q+.113*u,.512,z+d*.029],.005,.224,.007);
                }
                for(let y of [.411,.625])box([q,y,z+d*.027],.222,.004,.009);
                tube([q+.052,.636,z+d*.04],[q+.111,.636,z+d*.04],.009,.009,7,true);
                tag(6);box([q,.342,z+d*.012],.346,.021,.136);
                box([q,.287,z+d*.037],.342,.021,.094);
             }else{
                tag(4);
                for(let u of [-1,1])orb([q+u*.115,.604,z],.008,.008,.007,6,4);
                if((j+i)%3===0){
                   tag(2);box([q,.971,z+d*.009],.296,.021,.024);
                }
             }
          }
          // Brass lightning panel and raised compass emblems.
          tag(4);
          for(let u of [-1,1]){
             let v0=[a,.523,z+d*.016];
             for(let k=0;k<3;k++)tube([a+.081*u,.532-k*.024,z+d*.017],[a+u*(.496-.069*k),.564-k*.031,z+d*.017],.007,.004,4);
          }
          tag(1);tube([a,.523,z],[a,.523,z+.021*d],.081,.077,24,true);
          tag(4);torus([a,.523,z+.021*d],.079,.008,24,4,dim);
          orb([a,.523,z+d*.026],.021,.021,.006,6,4);
          for(let j=0;j<8;j++){
             let v=mad([a,.523,z+d*.023],[cos(j*PI/4),sin(j*PI/4),0],.061);
             tube([a,.523,z+d*.023],v,.006,.003,4)
          }
       }
    }
    for(let d of [-1,1]){
       // Wraparound windscreen gasket, fine wipers and cowl.
       const glass=(a,y,z)=>[-.273+.338*cos(a)*(1.-(.53+(y-.704)/.27*.37)*.32)+z*.31,y,(.416+z)*sin(a)*d];
       tag(7);
       for(let a of [.061,1.095])tube(glass(a,.697,-.011),glass(a,.979,-.011),.013,.013,7);
       for(let y of [.699,.973])thread(27,t=>glass(.058+1.042*t,y,-.008),.012,6);
       tag(4);for(let y of [.702,.974])thread(34,t=>glass(.058+1.042*t,y,.0),.0076,7);
       for(let a of [.058,1.097])tube(glass(a,.698,.0),glass(a,.976,0.),.008,.008,6);
       tag(7);tube(glass(.63,.706,.011),glass(.23,.85,.054),.007,.004,6);
       tube(glass(.32,.746,.034),glass(.171,.906,.048),.007,.005,6);
       tag(4);orb(glass(.638,.715,.01),.014,.014,.014,10,8);
       tag(6);tube(glass(.631,.718,.005),glass(.54,.744,.067),.003,.003,6);
       // Beam housing, stepped lens rim and scrolled buffers.
       for(const [y,z,dx,rad] of [[.48,.257,.098,.066],[.609,0,.074,.099]]){
         if(z===0&&d<0)continue;
         const axis=[Z,X,Y];
         tag(4);torus([dx,y,d*z],rad,.007,26,6,axis);
         for(let j=0;j<8;j++){
           const a=tau*j/8;
           tag(6);orb([dx+.005,y+rad*cos(a),z*d+rad*sin(a)],.004,.004,.004,6,4)
         }
       }
       tag(6);tube([.193,.307,.23*d],[.197,.307,.23*d],.058,.061,17,true);
       tag(4);torus([.195,.307,.23*d],.069,.006,20,5,[Z,X,Y]);
       tag(7);box([.065,.364,.161*d],.086,.049,.181);
       tag(6);tube([.127,.347,.157*d],[.145,.359,.247*d],.006,.005,6);
       for(let k=0;k<4;k++){
          tag(7);box([.039,.434+k*.021,.115*d],.066,.011,.111);
       }
       tag(4);thread(12,t=>[.046+.035*cos(t*2.83),.497+t*.055,d*(.105+.162*t)],.006,6);
       tag(6);tube([.01,.246,.132*d],[.173,.209,.051*d],.019,.017,7)
    }
    // The enamel number plate is stamped into the brow, between horns.
    tag(7);tube([-.064,1.071,0],[-.034,1.071,0],.076,.073,40,true);
    tag(4);torus([-.032,1.071,0],.072,.0067,36,6,[Z,X,Y]);
    tag(1);tube([-.032,1.071,0],[-.029,1.071,0],.064,.062,34,true);
    tag(4);
    for(let d of [-1,1]){
       tube([-.023,1.035,-.022*d],[-.023,1.107,.022*d],d===1?.0061:.0034,d===1?.0061:.0034,5,true);
       for(let y of [1.035,1.107])box([-.023,y,.022*d],.006,.004,.023);
    }
    // The stepped brass crest spreads from the centre lamp across the nose.
    for(let d of [-1,1]){
       const f=([a,h])=>[-.291+.337*cos(a)*(1.-(h-.31)*.43),h,.411*sin(a)*d];
       for(let j=0;j<3;j++){
          let a=.226+.007*j,b=.68-.089*j,y=.618+.018*j;
          tag(4);grid(18,1,(u,v)=>{
            let t=a+b*u;
            const yy=y+.041*u+.018*sin(PI*u)+(.012-.009*u)*v;
            return f([t,yy])
          },true);
          thread(14,u=>f([a+b*u,y+.041*u+.018*sin(PI*u)]),u=>.0045-.0027*u,5);
       }
       tag(4);for(let i=0;i<6;i++){
          let a=.953+i*.097;orb(f([a,.645]),.006,.006,.005,8,5)
       }
       // Twin trumpets, circular mouths recessed inside rolled bell rims.
       const z=.156*d;
       tag(6);m.cyl([-.507,1.229,z],.031,.065,.023,10);
       tag(4);orb([-.588,1.253,z],.047,.029,.029,11,7);
       tube([-.597,1.253,z],[-.414,1.253,z],.023,.014,12);
       grid(22,6,(u,v)=>{
          let a=tau*u,r=.014+.034*v*v*v;
          return [-.414+.121*v,1.253+r*cos(a),z+r*sin(a)]
       },true);
       torus([-.293,1.253,z],.048,.004,22,5,[Y,X,Z]);
       tag(7);tube([-.308,1.253,z],[-.301,1.253,z],.038,.041,22,true);
       tag(6);tube([-.3,1.253,z],[-.299,1.253,z],.013,.014,14,true);
       tag(4);torus([-.49,1.253,z],.023,.0041,18,4,[Y,X,Z]);
       // Each circular buffer has a dished pad, fixing screws and bellows.
       const axle=[Z,X,Y],pad=.23*d;
       for(let i=0;i<5;i++){
          tag(i===0?4:6);torus([.069+.019*i,.307,pad],.044,.0068,18,5,axle)
       }
       tag(7);tube([.196,.307,pad],[.206,.307,pad],.056,.049,29,true);
       tag(6);orb([.205,.307,pad],.007,.045,.045,16,10);
       for(let j=0;j<8;j++){
         const t=tau*(j+.5)/8;
         tag(4);orb([.199,.307+.058*cos(t),pad+.058*sin(t)],.004,.004,.004,6,4)
       }
       // Handrail and brackets on the two steps.
       tag(4);
       let p=[-.384,.367,.491*d],q=[-.384,.629,.49*d];
       tube([-.384,.367,.434*d],p,.008,.008,6);
       tube(p,q,.008,.008,6);
       tube(q,[-.384,.632,.448*d],.008,.008,6);
       for(let y of [.277,.335]){
          tag(4);box([-.513,y+.021,d*(y<.3?.518:.513)],.318,.0043,.009);
       }
       tag(1);box([.073,.345,.373*d],.021,.077,.115);
       tag(4);box([.075,.385,.366*d],.022,.009,.128);
       for(let y of [.322,.365])for(let x of [.337,.405]){
          orb([.086,y,x*d],.007,.007,.007,8,5)
       }
       // Hose, valves, two folded pilot wings and coupler rods.
       tag(7);
       thread(22,t=>[.077+.051*sin(PI*t)+.096*t,.349-.129*sin(2.34*t),d*(.092+.036*sin(PI*t))],.0127,7);
       tag(4);
       tube([.091,.34,d*.091],[.118,.294,d*.109],.018,.016,8,true);
       box([.095,.339,d*.153],.011,.004,.135);
       tag(6);
       tube([.083,.357,.079*d],[.174,.229,.061*d],.013,.012,8,true);
       tube([.172,.229,.062*d],[.223,.222,.021*d],.015,.011,8,true);
       tag(7);
       face([.051,.253,.33*d],[.136,.253,.082*d],[.194,.145,.066*d],[.075,.148,.371*d]);
       tag(4);tube([.196,.146,.066*d],[.078,.15,.371*d],.009,.009,6);
       for(let j=0;j<10;j++){
         let t=j/10;
         tag(j%2===0?1:6);
         tube([.138-.082*t,.251,(.082+.248*t)*d],[.199-.118*t,.148,(.067+.306*t)*d],.007,.011,5);
       }
    }
    tag(7);tube([.096,.252,0],[.183,.226,0],.044,.046,12,true);
    tag(6);tube([.171,.224,0],[.235,.218,0],.032,.029,16,true);
    tag(4);torus([.222,.219,0],.029,.009,19,6,[Y,X,Z]);
    tag(7);tube([.19,.221,0],[.246,.221,0],.034,.028,6,true);
    tag(6);tube([.246,.221,0],[.249,.221,0],.016,.018,8,true);
    tag(4);box([.227,.249,0],.049,.008,.061);
    for(let v of [-1,1])tag(6).box([.248,.234,v*.028],.042,.029,.011);
 }
 return m
}
const locoVS=`
 if(K.z>.5){
  vec2 hub=vec2(K.x,.229);
  p.xy=hub+rot(-cu.x/.134)*(p.xy-hub);
  n.xy=rot(-cu.x/.134)*n.xy;
 }
 extra=vec4(A,0.);
 float reveal=mix(sm(4.52,6.94,T+A.x*.19)*sm(49.142,46.839,T+.107*A.x),P.z,P.w);
 p.x+=cu.x;
 float d=reveal;
 // The body lifts like the parallelogram in a pop-up card. The side
 // panels keep their length while the roof slides onto the wheelsets.
 float fold=(1.-d)*1.569;
 float knee=max(.0,p.y-.113);
 float page=mix(sm(4.306,4.938,T+A.x*.185)*sm(49.84,49.098,T+A.x*.107),sm(.0,.034,P.z),P.w);
 p.z=(p.z+knee*sin(fold))*page;
 p.y+=.064*sin(page*PI)*abs(p.z);
 float opening=sm(.0,.547,page);
 p.y=min(p.y,.113)*(.854+.146*d)+knee*cos(fold);
 p.y+=.044*sin(PI*d);
 p.y*=opening;
 if(abs(n.z)>.371){
   float tmp=n.y;
   n.y=n.y*cos(fold)-n.z*sin(fold);
   n.z=n.z*cos(fold)+tmp*sin(fold);
 }
 p.y+=(K.z>.5?.0025:.00268*sin(cu.x*4.8+A.x*.38))*d;
 if(cu.z>.5){
   p=afterFold(p,1.);
   n.xy=rot(hingeAngle())*n.xy;
 }
 info.w=page;
`;
const roomViews=`
// Shallow 3D rooms behind the windscreen and carriage windows.
// Intersect the passenger's eyeline with successive planes in car space.
float badgeRect(vec2 p,vec2 dim,float radius){
  vec2 q=abs(p)-dim+radius;
  return length(max(q,vec2(0.)))+min(.0,max(q.x,q.y))-radius;
}
vec3 sleeperCab(vec3 a,vec3 v,vec3 n,vec3 p){
  vec3 rayDir=normalize(mix(-v,-n,.132));
  vec3 local=vec3(a.x,a.y-.819,a.z);
  float lineBehind=-(.692+local.x)/min(-.0007,rayDir.x);
  float flank=(.394-sign(rayDir.z)*local.z)/max(.0007,abs(rayDir.z));
  float top=(.210-sign(rayDir.y)*local.y)/max(.0007,abs(rayDir.y));
  float dist=max(.0,min(lineBehind,min(flank,top)));
  vec3 hit=local+rayDir*dist;
  vec2 q=hit.zy;
  vec3 wall=vec3(.061,.017,.009),panel=vec3(.030,.073,.083);
  vec3 brass=vec3(.697,.322,.057);
  vec3 gold=vec3(.823,.517,.106),blue=vec3(.031,.119,.161);
  vec3 hot=vec3(2.838,1.320,.272);
  vec3 c=wall;
  if(dist==flank){
     q=vec2(hit.x+.45,hit.y);
     float edge=badgeRect(q,vec2(.136,.114),.016);
     float curtain=sm(.027,.081,abs(q.x)+q.y*.13);
     c=mix(wall,brass,.47*sm(.015,.0,abs(edge)));
     vec3 glass=mix(vec3(.171,.336,.42),vec3(.791,.876,.677),.53+.36*sin(p.x*1.52+q.x*21.));
     glass=mix(glass,vec3(.197,.074,.029)*(.837+.22*cos(q.x*299.)),curtain*.81);
     c=mix(c,glass,sm(-.001,-.007,edge));
     c*=1.-.64*sash(.004,.003,q.y-.061);
     if(hit.x>-.263)c=mix(c,vec3(.047,.076,.082),.73);
  }else if(dist==top){
     // Ceiling slats and two small glass shades.
     float y=sm(.009,.026,abs(fract(hit.x*13.))*.064);
     c=vec3(.266,.127,.041)*(.547+.391*y);
     float d=length(vec2(abs(hit.z)-.204,hit.x+.386));
     c=mix(c,brass,sm(.061,.043,d));
     c+=hot*sm(.041,.031,d)+hot*.13*sm(.19,.029,d);
     c*=sm(-.212,-.11,hit.y);
  }else{
     float pan=badgeRect(q-vec2(.0,-.051),vec2(.136,.301),.018);
     c=mix(wall,brass,.38*sm(.011,.003,abs(pan-.006)));
     c=mix(c,panel,sm(.004,-.004,pan));
     float door=badgeRect(q-vec2(.0,.062),vec2(.094,.094),.021);
     c=mix(c,brass,.67*sm(.01,.0,abs(door-.004)));
     c=mix(c,vec3(.894,.463,.129)*(.619+.38*cos(q.x*65.)),sm(.003,-.004,door));
     c+=hot*sm(.036,.019,length(vec2(q.x,q.y-.105)));
     c*=1.-.81*sm(.006,.002,abs(q.x));
     float rack=sm(.015,.004,abs(abs(q.x)-.294));
     c=mix(c,brass,rack*.53);
     c=mix(c,panel,.741*sm(.023,.007,abs(q.y+.085)));
  }
  float seat=(-.414-local.x)/min(-.0007,rayDir.x);
  if(seat>0.&&seat<dist){
     vec2 uv=(local+seat*rayDir).zy;
     uv.x=abs(uv.x)-.216;
     float pad=badgeRect(uv+vec2(.0,.068),vec2(.089,.146),.043);
     float head=badgeRect(uv-vec2(.0,.084),vec2(.064,.029),.016);
     float seam=sm(.008,.001,abs(min(head,pad)+.005));
     float crease=sm(.01,.022,abs(fract(uv.x*26.)-.5)*.048);
     vec3 upholstery=blue*(.41+.42*sm(-.083,.073,uv.y)+.24*crease);
     upholstery=mix(upholstery,vec3(.421,.299,.164),sm(.003,-.004,head));
     upholstery=mix(upholstery,gold,seam*.76);
     c=mix(c,upholstery,sm(.006,-.001,min(pad,head)));
  }
  float desk=(-.172-local.x)/min(-.0001,rayDir.x);
  if(desk>0.&&desk<dist){
     vec2 uv=(local+desk*rayDir).zy;
     vec2 b=vec2(abs(uv.x)-.188,uv.y+.091);
     float dash=badgeRect(b,vec2(.137,.052),.024);
     vec3 control=mix(wall,panel,sm(.002,-.005,dash));
     control=mix(control,brass,sm(.006,.001,abs(dash+.006)));
     float dial=length(b);
     control=mix(control,gold,sm(.035,.028,dial));
     control=mix(control,vec3(.91,.682,.221),sm(.026,.018,dial));
     control*=1.-.87*sm(.005,.002,abs(b.x+b.y*.42))*sm(.004,.021,b.y);
     c=mix(c,control,sm(.006,-.001,min(dash,b.y+.013)));
     float x=abs(uv.x)-.088;
     c=mix(c,vec3(.417,.176,.033),sash(.004,.002,x)*sm(.046,.042,b.y));
     c=mix(c,vec3(.83,.104,.019),sm(.013,.008,length(vec2(x,b.y-.046))));
  }
  return c;
}
vec3 paperSeats(vec3 a,vec3 v,vec4 tag,vec3 p){
  float side=sign(a.z);
  vec3 r=-v;
  float x0=-1.43-2.92*tag.z-(tag.z==.0?.102:.0)+(tag.y-3.)*.337;
  float phase=fract(.71194*tag.y+.4127*tag.z+.211);
  float lit=sm(.23,.579,phase);
  vec2 q=vec2(a.x-x0,a.y-.814);
  float dep=.647/max(.245,v.z*side);
  vec2 back=q+dep*r.xy;
  vec3 room=mix(vec3(.024,.073,.097),vec3(.457,.142,.029),lit);
  float plane=sm(.15,.08,abs(back.y));
  room*=.471+.643*plane;
  float shine=abs(fract(back.x/.337+.5)-.5)*.337;
  float end=badgeRect(vec2(shine,back.y),vec2(.102,.104),.013);
  room+=mix(vec3(.076,.144,.147),vec3(1.053,.619,.252),lit)*sm(.01,-.004,end);
  vec2 near=q+r.xy*.1243;
  vec2 hook=vec2(abs(near.x)-.079,near.y+.111);
  float b=badgeRect(hook,vec2(.073,.069),.026);
  float seat=sm(.008,-.003,b);
  vec3 leather=vec3(.016,.037,.041)+vec3(.109,.073,.029)*sm(.016,.002,abs(.057-hook.y));
  room=mix(room,leather,seat);
  float lamp=length(vec2(near.x*.78,near.y-.048));
  room+=lit*vec3(2.282,1.166,.349)*sm(.067,.003,lamp);
  room=mix(room,vec3(.179,.093,.021),.67*sash(.002,.002,near.x)*sm(.042,.076,near.y));
  float blind=sm(.064+.027*phase,.071+.027*phase,q.y);
  float curtain=sm(.082,.117,abs(q.x)+.1*q.y+.007*cos(q.y*29.));
  float edge=sm(.089,.119,abs(q.x));
  vec3 cloth=mix(vec3(.23,.028,.012),vec3(.941,.582,.23),lit)*(.719+.32*cos(q.x*331.));
  room=mix(room,cloth,max(curtain,blind));
  room*=1.-.563*edge;
  return room;
}
vec3 enamelCity(vec3 origin,vec3 d){
    vec3 room=atelierWindow(origin,d,.031);
    // A virtual street the same width as the trackside buildings.
    float s=(2.76-sign(d.z)*origin.z)/max(.004,abs(d.z));
    vec3 p=origin+d*s;
    float jt=floor((p.x+1.53)/3.43);
    float x=fract((p.x+1.53)/3.43);
    float height=2.189+.649*sin(jt*11.)+.464*sm(.0,.347,min(x,1.-x));
    float street=sm(.15,-.137,p.y-height)*sm(17.1,3.57,s);
    float window=sm(.37,.32,abs(fract(x*6.)-.5))*sm(.36,.33,abs(fract(.264+p.y*1.54)-.5));
    vec3 c=mix(mix(vec3(.147,.117,.082),vec3(.687,.719,.667),sm(.22,.96,p.y)),vec3(.021,.064,.094),window);
    c=mix(c,vec3(.399,.03,.007),sm(height-.384,height-.302,p.y));
    c*=mix(.67,1.,sm(.0,.149,min(x,1.-x)));
    float road=sm(.109,-.091,p.y);
    room=mix(room,c,street*sm(7.41,10.34,T)*sm(25.,21.47,T));
    room=mix(room,vec3(.361,.373,.337),.612*road);
    return room;
}
`;
const locoFS=`
 if(info.w<.009)discard;
 float k=floor(info.x+.5);
 vec3 base=vermilion*.71;
 vec3 spec=vec3(.051);
 float rough=.29;
 if(k==2.){base=vec3(.853,.64,.328);rough=.47;}
 if(k==3.){
   float side=sm(.18,.84,sin(info.y*12.+info.z*7.));
   base=mix(vec3(.008,.033,.047),vec3(.99,.414,.036)*(.31+.69*sm(.2,.91,st.y)),side*.38);
   rough=.21;spec=vec3(.102,.121,.111);
 }
 if(k==4.){base=bronze*.51;spec=bronze;rough=.298;}
 if(k==5.){base=ivory;}
 if(k==6.){base=vec3(.114,.098,.071);spec=vec3(.196);rough=.44;}
 if(k==7.)base=ink;
 // Lacquer, burnished rails, paper fibres and engine oil.
 float paperGrain=fiber(extra.xyz*2.)-.5;
 vec3 r=reflect(-V,N);
 if(k==1.){
   float lac=.716+.171*sm(.521,.729,extra.y)+paperGrain*.081;
   base=vermilion*lac;
   base.b+=.0049;
   spec=vec3(.062,.040,.027);
   rough=.249;
 }
 if(k==6.)base=vec3(.103,.080,.063);
 if(k==4.){
   float polish=sm(.053,.761,abs(N.y));
   base=bronze*mix(.397,.528,polish);
   rough=.235+paperGrain*.026;
 }
 float oc=mix(.61,.97,sm(.197,.419,extra.y));
 col=printLight(base*(1.+paperGrain*.149),wp,N,V,spec,rough,oc);
 if(k==5.){
   // True domed lens with radial prism flutes. The filament lies behind
   // the glass, so the bright circle shifts as the viewer moves.
   float radius=info.z==0.?.081:.0508;
   vec2 local=(extra.yz-info.yz)/radius;
   float rim=length(local);
   vec2 centre=local+V.yz*.319;
   float ray=length(centre);
   float a=atan(local.x,local.y);
   float bars=cos(a*36.+13.16*rim);
   float radial=sin(rim*32.);
   float lens=.433+.281*radial+.177*cos(centre.x*42.)+.124*cos(local.y*31.);
   float ribs=sm(.59,.92,bars)*sm(.41,.84,rim);
   float glow=sm(4.985,5.891,T+.27*abs(info.z));
   float shine=sm(.933,.869,rim);
   vec3 warm=vec3(1.861,.588,.057)*(.618+.55*lens+.291*ribs);
   warm*=.076+.924*shine;
   warm+=vec3(9.91,5.782,1.38)*exp(-5.184*ray*ray);
   warm+=vec3(3.64,1.426,.29)*sm(.087,.031,abs(.627-rim))*(.588+.457*cos(a*28.));
   warm+=vec3(1.22,.396,.033)*sm(.077,.003,abs(.887-rim));
   warm+=vec3(6.781,2.41,.366)*sm(.162,.026,abs(centre.x))*sm(.343,.12,abs(centre.y));
   col=warm*(.019+.981*glow)+enamelCity(wp,r)*(.063+.157*sq(1.-sat(dot(V,N)))+.124*ribs);
   col+=vec3(.468,.37,.181)*sm(.076,.014,abs(rim-.98));
 }
 if(k==3.){
   vec3 reflected=enamelCity(wp,r);
   vec3 cabin;
   bool front=info.y<.0;
   if(front)cabin=sleeperCab(extra.xyz,V,N,wp);
   else cabin=paperSeats(extra.xyz,V,info,wp);
   float grazing=pwr(1.-sat(dot(V,N)),3.);
   float rib=sm(.748,.977,extra.y);
   float edge=sm(.697,.738,extra.y)*sm(.975,.944,extra.y);
   float viewing=sat(.204+.718*edge+.123*rib);
   float amount=front?.137:.118;
   vec3 grade=vec3(.619,.788,.826);
   vec3 glass=reflected*vec3(.68,.931,1.199)*(amount+.279*grazing);
   float wipe=.63+.37*sm(.597,.713,extra.y-.117*abs(extra.z));
   col=cabin*grade*viewing*(front?.874:.782)*(1.-.557*grazing);
   col+=vec3(.001,.036,.056)*wipe+glass;
   col+=vec3(.249,.321,.387)*sm(.879,.921,sin(19.*r.x+12.*r.y))*sm(.28,.89,r.y);
   col*=.706+.294*edge;
   col+=.16*specular(N,V,ld,.29,vec3(.14));
 }else if(k==1.||k==4.||k==7.||k==6.){
   float f=1.-sat(dot(N,V));
   vec3 refl=enamelCity(wp,r);
   float metal=k==4.?.433:k==1.?.058:k==7.?.018:.104;
   vec3 tint=k==4.?vec3(1.,.682,.28):k==1.?vec3(.623,.317,.287):vec3(.423,.514,.594);
   col+=metal*tint*refl*(.739+.597*f*f);
   if(extra.x>-.227){
     vec2 ledge=vec2(extra.y-.609,extra.z);
     vec2 pin=vec2(extra.y-.48,abs(extra.z)-.257);
     float warm=exp(-24.31*length(ledge))+.673*exp(-27.31*length(pin));
     col+=vec3(2.673,.783,.047)*warm*sm(4.928,5.998,T);
   }
 }
`;

// A shallow meniscus at the leading edge of the red line. Coordinates
// for the pores are fixed to the sheet, so drying ink leaves a stable mark.
function wetNib(s){
 const film=mesh();
 film.grid(152,51,(u,v)=>{
   const x=.245-2.174*(1.-u)**1.48;
   const a=(v-.5)*PI;
   return [x,Math.cos(a),Math.sin(a)]
 });
 return s.solid(film,`
   st=A.xz;
   float x=cu.y+A.x;
   float k=sm(-1.91,-.36,A.x);
   float y=.5+.5*cos(A.x*12.-T*1.996);
   float cap=sqrt(max(.0,1.-sq(max(A.x,.0)/.245)));
   float pool=.0361*exp(-sq((A.x-.051)/.277))+.013*k+.0038;
   float w=.095+.00391*y+.018*sm(-.47,.162,A.x);
   float rough=vl(vec3(x*27.,12.6*A.z,2.71));
   float dry=sm(3.684,2.73,T);
   p=vec3(x,.00073+pool*cap*pow(A.y,.794)*dry*sm(-1.926,-1.083,A.x),A.z*w*cap);
   p.z+=k*(rough-.56)*.011;
   p.y+=pool*cap*rough*.118*dry*sm(-1.37,-.427,A.x);
   extra=vec4(k,y,rough,dry);
 `,`
   if(wp.x< -54.||extra.w<.006)discard;
   vec2 q=wp.xz;
   float f=v2(q*vec2(34.,119.));
   float g=f2(q*vec2(133.,13.76));
   float pool=sm(-1.849,-.367,st.x)*extra.w;
   float lip=sm(.683,1.,abs(st.y))+.53*sm(.149,.236,st.x);
   float bead=sm(-.56,.023,st.x);
   N=normalize(mix(yy,faceN(wp,yy),.37+.53*pool));
   N=bump(N,wp,(.065*f+.187*g)*.002*pool);
   vec3 r=reflect(-V,N);
   float edge=sat(1.-dot(N,V));
   float glint=pwr(dot(r,normalize(vec3(-.713,.611,-.327))),211.);
   vec3 lacquer=mix(vec3(.719,.0082,.0036),vec3(.173,.0013,.0038),pool*(.452+.37*bead));
   float dots=sm(.717,.857,f+.089*g)*sm(.37,.914,extra.z);
   lacquer*=1.+.047*extra.y+.381*lip+.092*(g-.5)+.42*dots;
   vec3 specularInk=vec3(.032,.014,.012)*(.81+.189*f);
   vec3 wet=printLight(lacquer,wp,N,V,specularInk,.183,.934);
   float gloss=sm(.0,.048,wp.y);
   vec3 caustic=vec3(1.256,.912,.662)*(.41+.59*gloss);
   float shaft=sm(.021,.127,abs(r.x-.137))*sm(.267,.039,abs(r.z+.413));
   float crossbar=sm(.071,.024,abs(r.x+.342*r.z-.06));
   float arc=sm(.057,.009,abs(abs(r.x)-.617));
   float windows=.177*shaft+.351*crossbar+.489*arc;
   wet+=caustic*pool*(1.68*glint+windows*.526+.078*pwr(edge,2.64));
   vec3 dry=vermilion*(.981+.549*f);
   col=mix(dry,wet,sm(.0,.72,pool));
   col+=vec3(.196,.036,.007)*sm(.13,.026,abs(st.y+.41))*pool;
   alpha=sm(-1.92,-.36,st.x+.114*(g-.5))*sm(.0,.62,extra.w);
   alpha*=sm(1.051,.936,abs(st.y)-.078*bead);
 `);
}
function sheet(){
 const m=mesh(),{tag,aux,face,grid,box,tube,orb,cyl,thread}=m;
 const paper=(x1,x2,y,z1,z2)=>face([x1,y,z1],[x1,y,z2],[x2,y,z2],[x2,y,z1],Y);
 // drafting surface
 aux(0,0,9);tag(9);paper(-420,420,-13.02,-420,420);
 // real edges of book
 for(let side of [-1,1]){
   let lo=side<0?-54:18,hi=side<0?0:58;
   aux(0,0,side<0?0:1);
   tag(0);paper(lo,hi,0,-27,27);
   tag(5);box([(hi+lo)*.5,-.132,0],hi-lo,.079,54);
   tag(4);box([(hi+lo)*.5,-.144,0],hi-lo+.012,.011,54.021);
   // A pleated hinge hangs from each bank and always meets the riverbed.
   // The page, binding, arch and all strips share the same two pivots.
   aux(0,side,10);
   for(let j=0;j<72;j++){
    const d=i=>i%2?.36:.04,w=54/72,z=w*j-27;
    for(let i=0;i<7;i++){
       const pt=(x0,y0)=>[d(x0)+.22*(y0%2),-y0/7,z+(x0-j)*w];
       tag(i===1||i===4?13:j%2?1:3);
       face(pt(j,i),pt(j+1,i),pt(j+1,i+1),pt(j,i+1));
       if(i>1&&j%3===0){
         tag(4);tube(pt(j,i),pt(j+1,i+1),.012,.012,4);
       }
    }
   }
 }
 aux(0,0,2);tag(10);grid(104,1,(u,v)=>[18*u,-12.38+sin(u*PI*14+.1)*.46,(v-.5)*54],true);
 // Seven overlapping cuts of rag paper, each backlit by the orange
 // fan. The gold side of a fold alternates with the mist-coloured side.
 const ro=rand(186),teeth=126;
 for(let layer=0;layer<7;layer++){
   let z=-26.17+layer*.873;
   aux(layer,0,11,ro());
   function ridge(t){
     let h=.023+Math.pow(Math.abs(t-.518)*1.96,1.57);
     let u=sin(t*18.132+layer*2.87)+.584*sin(t*43.+layer*5.3)+.327*cos(t*98.1+layer*1.11);
     let edge=.091*sin(t*198.58+layer*.67)+.074*sin(t*411.+layer*3.16);
     let y=-1.277-layer*1.448+h*(6.836-layer*.418)+u*(1.046-.07*layer)+edge;
     return [18*t,y,z+.073*sin(t*40.)+.031*cos(t*PI*teeth)]
   }
   let shade=1;
   for(let j=0;j<teeth;j++){
     let a=ridge(j/teeth),b=ridge((j+1)/teeth);
     const point=(p,v,offset=0)=>[p[0],p[1]-v,p[2]+.019+offset];
     let l=point(a,.072),r=point(b,.072);
     shade=ro();
     const k=layer%3===0?16:layer%3===1?15:14;
     tag(k,layer,shade);
     face([a[0],-13.63,a[2]],l,r,[b[0],-13.63,b[2]]);
     tag(4,layer);face(a,l,r,b);
     // Scored snowcaps and paper needles hang on the sunny face.
     const snow=u=>.246+.196*sin(u*.231+layer*5.52)+.527*pow(.51+.49*cos(1.61*u+layer),2);
     tag(18,layer,shade);face(point(a,.081,.007),point(a,snow(j),.044),point(b,snow(j+1),.044),point(b,.081,.007));
     if(j%3===0){
       let p=point(a,snow(j)*.82,.04),q=point(b,snow(j+1)*.93,.04);
       let r=point(a,snow(j)+.31+ro()*1.672,.079);
       tag(k,layer,.82);face(p,q,r);
       if(j%6===0){tag(4);tube(p,r,.016,.003,4)}
     }
   }
 }
 const disc=[10.11,2.163,-26.832];
 aux(1,0,12);
 const pen=(ang,r,off)=>add(disc,[r*cos(ang),r*sin(ang),off]);
 tag(17);tube(disc,add(disc,[0,0,.013]),4.132,4.137,144,true);
 for(let i=0;i<144;i++){
    const a=tau*i/144,b=tau*(i+1)/144;
    const raise=i%2?.041:.198,fold=i%2?.198:.041;
    tag(17,i%2);face(add(disc,[0,0,.149]),pen(a,4.161,raise),pen(b,4.161,fold));
    if(i%6===0){
       tag(4);tube(pen(a,3.161,.183),pen(a,4.029,.201),.016,.031,4);
    }
 }
 for(let [k,r] of [4.149,4.302,4.817].entries()){
   tag(4);m.torus(add(disc,[0,0,.084]),r,k===1?.031:.046,112,6,[X,Z,Y])
 }
 for(let j=0;j<80;j++){
    let a=tau*j/80,b=tau*(j+.5)/80;
    let len=j%10===0?2.66:j%5===0?1.949:j%2===0?1.314:.611;
    tag(j%5===0?19:4);
    face(pen(a-.012,4.866,.046),pen(a,4.866+len,.049),pen(a+.012,4.866,.046));
    if(j%2===0){
       tag(4);tube(pen(b,4.331,.061),pen(b,4.829,.059),.024,.041,5);
       tag(19);orb(pen(a,4.571,.071),.083,.083,.026,9,4)
    }
 }
 // Cloud scrolls are cut from the same stock as the mountain caps.
 for(let [i,x,y,w] of [[1,4.9,3.194,4.396],[2,12.678,1.484,4.130],[3,7.909,1.062,2.9],[4,15.44,5.092,3.712],[5,2.46,1.061,2.371],[6,9.807,4.707,2.032]]){
   aux(0,0,12,i);
   const o=[x,y,-26.606+.038*i],p=(u,v,h=.0)=>add(o,[w*u,v,h]);
   let d=i%2?-1:1;
   const outline=u=>.027+.178*exp(-108*(u-.129)**2)+.257*exp(-98*(u+.019)**2)+.136*exp(-226*(u+.117)**2);
   tag(18);grid(34,1,(u,v)=>p(u-.5,v*outline(u-.5)),true);
   tag(4);thread(24,t=>p(t-.5,outline(t-.5),.019),.014,5);
   tag(19);tube(p(-.551,.0),p(.48,.0),.022,.039,6,true);
   tag(18);tube(p(-.163,-.094),p(.182,-.094),.023,.023,5,true);
   tag(4);tube(p(.236*d,-.119),p(.384*d,-.119),.013,.026,5,true);
   tag(4);thread(26,t=>{
      const a=2.783*PI*t,r=.124*(1.-.843*t);
      return p(-.046+.069*d*cos(a)*(1.-.843*t),.136+r*sin(a),.028)
   },.012,4);
 }
 // inlaid latticework and the opening arch of the viaduct
 for(let side of [-1,1]){
   const root=side<0?0:18,at=x=>root-x*side;
   aux(root,side,3);
   tag(1);box([at(4.5),-.094,0],9,.188,1.936);
   tag(3);box([at(4.5),-.317,0],8.992,.301,1.81);
   for(let z of [-.892,.892]){
    for(let y of [-.19,-.336,-.47]){tag(y===-.336?4:2);box([at(4.5),y,z],9,.042,.086)}
    tag(4);box([at(4.5),.27,z],9,.044,.036);
    tag(2);box([at(4.5),.087,z],9,.033,.039);
    const arc=x=>-.47-4.5*(1.-sqrt(max(0,1-sq((9-x)/9.001))));
    const atarc=(x,delta=0)=>[at(x),arc(x)+delta,z];
    function sq(x){return x*x}
    for(let j=0;j<27;j++){
      const x=j/3;
      tag(j%3===0?2:4);box([at(x),.166,z],.036,.333,.034);
      let rise=-.394-arc(x);
      tag(1);box([at(x),-.4-rise*.5,z],.119,rise,.143);
      const foot=atarc(x+.333,-.17);
      tag(j%2===0?3:1);tube(atarc(x,-.17),foot,.149,.149,6);
      if(j%3===0){
        tag(4);tube(atarc(x,-.04),[at(x+1.),-.44,z],.037,.037,6);
        tube(atarc(x+1.,-.04),[at(x),-.44,z],.037,.037,6);
        tag(2);tube([at(x),-.433,z],[at(x),-.433,-z],.085,.085,6)
      }
    }
    tag(4);thread(64,u=>atarc(u*9.,-.297),.055,6);
    for(let j=0;j<3;j++){
      let x=j*3+.43;
      tag(2);box([at(x),.236,z],.126,.524,.134);
      tag(4);cyl([at(x),.571,z],.105,.152,.002,4)
    }
   }
 }
 // The small sector wheels are pinned to the binding, not the moving beam.
 // Six counterweights draw each leaf in. A locking star appears at the joint.
 for(let side of [-1,1])for(let sign of [-1,1]){
    const hub=[side<0.?0.:18.,-.419,sign*1.079],ring=[X,Z,Y];
    function cog(x,y,r,phase,teeth){
       let c=add(hub,[x*side,y,0]);
       aux(c[0],side,13,phase);
       tag(4);
       for(let i=0;i<teeth;i++){
         const a=tau*i/teeth;
         const tooth=[cos(a),sin(a),0],cross=[-sin(a),cos(a),0];
         box(mad(c,tooth,r*.979),r*.192,r*.117,r*.149,[tooth,cross,Z]);
       }
       for(let i=0;i<8;i++){
         const a=tau*i/8,d=[cos(a),sin(a),0];
         tag(2);
         tube(mad(c,d,r*.21),mad(c,d,r*.884),r*.066,r*.034,5,true);
         tag(4);tube(mad(c,d,r*.56),mad(c,d,r*.715),r*.061,r*.058,5,true)
       }
       tag(4);m.torus(c,r*.891,r*.081,42,7,ring);
       tag(1);m.torus(mad(c,Z,.056*sign),r*.768,r*.038,42,6,ring);
       tag(4);tube(mad(c,Z,-.171*sign),mad(c,Z,.081*sign),.311*r,.315*r,22,true);
       tag(6);tube(mad(c,Z,.083*sign),mad(c,Z,.112*sign),.216*r,.203*r,16,true);
       tag(4);orb(mad(c,Z,.128*sign),r*.109,r*.109,.047,9,6);
    }
    cog(.0,.0,.542,1,28);
    cog(-.249,-.744,.276,-2,14);
    cog(-.013,-1.295,.349,1.5,18);
    aux(hub[0],side,3);
    const onLeaf=(d,y0,v0)=>[hub[0]-side*d,y0,sign*v0];
    for(let j=0;j<8;j++){
      const l=j+.5;
      tag(4);
      tube(onLeaf(l-.386,-.394,1.001),onLeaf(l,-.658,1.001),.019,.013,6);
      tube(onLeaf(l+.386,-.394,1.001),onLeaf(l,-.658,1.001),.019,.013,6);
      tag(6);orb(onLeaf(l,-.658,1.001),.052,.079,.046,7,5);
      if(j%2===1){
        tag(4);tube(onLeaf(l,.24,.882),onLeaf(l,.748,.866),.026,.016,7,true);
        tag(20);orb(onLeaf(l,.796,.865),.05,.096,.049,8,5);
        tag(4);orb(onLeaf(l,.847,.865),.092,.046,.081,7,5);
        tube(onLeaf(l,.857,.865),onLeaf(l,.956,.865),.031,.0,6)
      }
    }
    for(let j=0;j<8;j++){
      const k=.35+j*.15;
      tag(4);
      let v=.12+.103*cos(j*1.3);
      tube(onLeaf(k,-.47,.966),onLeaf(k+.03,-.89-v,.966),.024,.018,5)
    }
    // A pair of 24-tooth wheels meets under the last sleeper. The tooth
    // of one wheel enters the gap of its mate at the centre of the bridge.
    const hub2=onLeaf(8.571,-.572,1.148);
    tag(3);tube(onLeaf(8.571,-.572,.929),onLeaf(8.571,-.572,1.061),.361,.367,44,true);
    aux(hub2[0],side,3,1);
    const p2=(a,r,b)=>add(hub2,[r*cos(a),r*sin(a),b*sign]);
    const cogStep=tau/24;
    for(let j=0;j<24;j++){
       const a=cogStep*(j+(side>0?.5:0.)),u=[cos(a),sin(a),0],v=[-sin(a),cos(a),0];
       tag(4);box(p2(a,.412,-.021),.071,.046,.092,[u,v,Z]);
       tag(4);tube(p2(a,.387,.0),p2(a,.392,.035),.016,.011,5);
    }
    tag(4);m.torus(p2(0,0,-.026),.373,.033,58,7,ring);
    m.torus(p2(0,0,.003),.343,.012,58,5,ring);
    tag(28);tube(onLeaf(8.571,-.572,1.042),onLeaf(8.571,-.572,1.138),.337,.337,48,true);
    tag(4);m.torus(p2(0,0,.001),.208,.009,42,5,ring);
    for(let j=0;j<12;j++){
       let a=(tau/12)*j,v=j%2===0?.322:.261;
       tag(4);
       face(p2(a-.381,.098,.016),p2(a,v,.031),p2(a,.134,.057));
       face(p2(a,.134,.057),p2(a,v,.031),p2(a+.381,.098,.016));
       tube(p2(a,.116,.027),p2(a+.047,v,.031),.031,.006,6);
       tag(1);orb(p2(a+.261,.307,.007),.013,.013,.009,7,5)
    }
    tag(4);tube(p2(0,0,-.01),p2(0,0,.064),.128,.116,20,true);
    m.torus(p2(0,0,.064),.103,.019,24,6,ring);
    tag(27);orb(p2(0,0,.083),.096,.096,.064,13,7);
    tag(4);
    for(let j=0;j<8;j++){
       tube(p2(tau*j/8,.099,.066),p2(tau*j/8,.086,.113),.009,.006,6)
    }
    aux(hub[0],side,3);
    for(let j=0;j<8;j++){
       const y=l=>-.47-4.5*(1.-sqrt(max(0,1-((9-l)/9.001)**2)));
       const l=j+.5;
       // Trellis, inspection plates, eight staggered studs.
       tag(4);tube(onLeaf(l-.359,-.419,1.016),onLeaf(l,-.548,1.017),.011,.009,6);
       tube(onLeaf(l+.359,-.419,1.016),onLeaf(l,-.548,1.017),.011,.009,6);
       m.torus(onLeaf(l,-.646,1.034),.084,.012,14,5,ring);
       for(let i=0;i<4;i++){
          let d=.112+j+.241*i;
          tag(6);tube(onLeaf(d,-.327,.916),onLeaf(d,-.327,.972),.022,.021,7,true);
       }
       for(let d of [-.27,.27]){
          tag(4);tube(onLeaf(l+d,.091,.918),onLeaf(l-d,.256,.918),.007,.007,5)
       }
       if(j<4){
          tag(4);
          thread(12,t=>onLeaf(l-.42+.84*t,-.432+.527*(1.-cos(t*PI*2))*(y(l)-.07+.432),.95),.011,4);
          const r=.137+min(.076,-.083*y(l));
          let o=onLeaf(l,-.561-2.*r,.972);
          m.torus(o,r,.018,25,5,ring);
          tag(3);m.torus(o,r*.77,.008,18,4,ring);
          for(let i=0;i<4;i++){
             let a=tau*i/4;
             tag(4);tube(o,add(o,[cos(a)*r,sin(a)*r,0]),.011,.007,5)
          }
       }
    }
 }
 // Line-side mechanical interlock. The two distant signals share a
 // camshaft. Their safety aspect is driven by the closure of both leaves.
 for(let bank of [-1,1]){
   const x=bank<0?-.632:18.632,z=bank*.979;
   const p=(u,y,d=0)=>[x+d*bank,y,z-bank*u];
   aux(x,bank,14,0);
   tag(7);cyl(p(0,.081),.141,.162,.138,12);
   tag(4);cyl(p(0,.164),.149,.019,.149,12);
   tag(13);cyl(p(0,.894),.051,1.564,.046,11);
   for(let j=0;j<6;j++){
      if(j<4)tag(6).cyl(p(0,.44+j*.271),.056,.107,.056,12);
      tag(4);cyl(p(0,.31+j*.249),.063,.023,.059,10)
   }
   tag(4);cyl(p(0,1.78),.074,.279,.019,11);
   tag(6);orb(p(0,1.927),.044,.061,.044,9,7);
   // A thin brass ladder and a fluted maintenance platform.
   tag(4);box(p(0,1.163,-.087),.337,.027,.394);
   tag(7);box(p(0,1.189,-.087),.329,.023,.386);
   for(let d of [-1,1]){
      tag(4);tube(p(.129*d,.184,-.243),p(.129*d,1.372,-.243),.012,.012,6);
      tube(p(.129*d,1.371,-.243),p(.129*d,1.371,-.073),.012,.012,6);
      tag(7);tube(p(.018*d,.847,-.016),p(.129*d,1.152,-.186),.018,.019,5)
   }
   for(let i=0;i<10;i++){
      const y=.18+i*.114;
      tag(i%2?4:7);tube(p(-.129,y,-.242),p(.129,y,-.242),.011,.011,5)
   }
   for(let i=0;i<2;i++){
      const h=1.329+i*.258;
      tag(7);tube(p(0,h,.039),p(0,h,.136),.131,.127,23,true);
      tag(4);m.torus(p(0,h,.142),.109,.014,24,5,[Z,X,Y]);
      tag(21+i);orb(p(0,h,.149),.044,.096,.096,15,8);
      tag(7);grid(13,1,(u,v)=>{
         const a=(u-.5)*PI*.94;
         return p(.121*sin(a),h+.124*cos(a),.128+v*.135*(.606+.394*cos(a)))
      },true);
      tag(4);thread(17,u=>{
         const a=(u-.5)*PI*.94;return p(.121*sin(a),h+.124*cos(a),.128+.135*(.606+.394*cos(a)))
      },.007,6);
   }
   aux(x,bank,14,1);
   tag(6);box(p(.382,1.612,-.079),.051,.152,.802);
   tag(13);box(p(.598,1.612,-.079),.055,.15,.101);
   tag(4);for(let k of [-1,1]){
      box(p(.391,1.612+.077*k,-.079),.054,.011,.796)
   }
   tag(4);tube(p(0,1.612,-.16),p(0,1.612,-.051),.101,.107,18,true);
   tag(7);box(p(-.119,1.612,-.073),.048,.058,.238);
   tag(4);tube(p(-.226,1.612,-.114),p(-.226,1.612,-.032),.061,.061,14,true);
   tag(6);box(p(-.227,1.612,-.073),.056,.068,.071);
 }
 // River made of pinched and die-cut strips. The ink in the grooves
 // is dark, the folded shoulder is pale, the lip has a burnished edge.
 const riverY=(x,j)=>{
   const z=j*54/66-27;
   const phase=.47*cos(j*1.13)+.269*cos(j*2.6);
   return -11.837+.536*sin(x*.729+z*.358+phase)+.326*cos(x*.413+phase)+.118*sin(x*1.892-z*.318);
 };
 for(let j=0;j<67;j++){
   let z=j*54/66-27;
   aux(0,0,8,j);
   const trough=(x,b=0,zz=0)=>[x,riverY(x,j)+b,z+zz];
   const n=48;
   for(let t=0;t<n;t++){
     const x=18*t/n,y=18*(t+1)/n;
     tag(11,j);face(trough(x),trough(y),trough(y,-1.696),trough(x,-1.696));
     // Scored tab angled back to meet the next strip. The paper now
     // remains visible from the plunging top-down view at the brink.
     if(j<66){
        tag(23,j);face(trough(x),trough(y),trough(y,-.353,.439),trough(x,-.353,.439));
        tag(24,j);face(trough(x,-.353,.439),trough(y,-.353,.439),[y,riverY(y,j+1),z+54/66],[x,riverY(x,j+1),z+54/66])
     }
     if(j%3===0){
       tag(4);face(trough(x,.009,.001),trough(y,.009,.001),trough(y,-.021,.048),trough(x,-.021,.048))
     }else if(j%4===1){
       tag(25,j);face(trough(x,.009,.001),trough(y,.009,.001),trough(y,-.029,.052),trough(x,-.029,.052))
     }
   }
   if(j%5===2){
     const x=2.61+11.08*(.5+.5*cos(j*4.319));
     const reach=.813+.274*sin(j*1.72);
     const d=j%8===2?1:-1;
     const curl=t=>{
       const a=.6*PI+1.61*PI*t,r=(1.-.81*t);
       return trough(x+d*reach*r*cos(a),.268+.417*r*sin(a),.156*t)
     };
     // Each crest winds around a cut-out air pocket.
     const o=trough(x-1.21*d, -.461);
     for(let k=0;k<11;k++){
       let a=curl(k/11),b=curl((k+1)/11);
       if(k<5){
         tag(11,j);face(o,a,b);
         tag(24,j);face(a,b,mad(b,Z,-.099),mad(a,Z,-.099))
       }
       tag(k%4===3?4:25);tube(a,b,.039,.034,5);
     }
     for(let k=0;k<4;k++){
        let u=trough(x+d*(.187+.23*k),.53+.14*cos(k*2.1),.017);
        tag(k===2?4:25);orb(u,.048,.033,.013,7,4)
     }
   }
 }
 // The tiny red yawl returns as a folded paper boat. Its hull and two
 // scored sails share the motion and local pitch of the water beneath it.
 for(let [i,x,j,bearing,scale] of [[0,5.162,35,.282,1.264],[1,12.597,25,-.22,.841],[2,8.647,15,.443,.53]]){
    const a=[x,riverY(x,j)+.392,j*54/66-27+.067];
    const p=(u,v,t=.0)=>add(a,ry([u*scale,v*scale,t*scale],bearing));
    aux(a[0],a[1],15,j);
    for(let d of [-1,1]){
       let bow=p(1.26,.196),stern=p(-1.067,.187),keel=p(.0,-.27);
       let near=p(.047,.073,.387*d),lip=p(.0,.19,.429*d),end=p(-.46,-.164,.111*d);
       tag(0);face(stern,end,near);face(end,keel,near);face(bow,near,keel);
       tag(4);face(stern,near,lip);face(bow,near,lip);
       tag(1);face(stern,lip,p(-.08,.42));face(bow,lip,p(-.08,.42));
       tag(4);tube(bow,lip,.026,.017,5);tube(lip,stern,.018,.019,5);
       tag(1);face(p(.0,.261,.017*d),p(.012,1.427,.02*d),p(.869,.327,.073*d));
       tag(4);tube(p(.0,1.441),p(.865,.327,.072*d),.015,.014,4);
    }
    tag(4);tube(p(.0,-.16),p(.0,1.81),.024,.015,6);
    tag(6);face(p(-.031,.287),p(-.022,1.67),p(-.569,.723,.161),p(-.897,.348));
    tag(6);face(p(-.031,.287),p(-.022,1.67),p(-.186,.447,.077));
    tag(4);tube(p(.0,1.685),p(-.938,.338),.027,.013,4);
    tag(4);face(p(0,1.798),p(-.312,1.793),p(.0,1.686));
 }
 // A jointed bed, folded sleeper halves and two brass rail profiles.
 // Adjacent sections share an exact end point along the central gap.
 for(let j=-108;j<116;j++){
   const x=j*.5+.25;
   const bind=kind=>aux(x,x<9?-1:1,(x>0&&x<18)?5:(x<0?4:6),kind);
   bind(0);
   tag(7);box([x,.017,0],.4988,.031,.963);
   tag(6);box([x,.034,0],.5,.012,.139);
   for(let d of [-1,1]){
      bind(2);
      const z=.3*d;
      tag(4);
      box([x,.0917,z],.49996,.0116,.044);
      box([x,.071,z],.4999,.033,.021);
      box([x,.0571,z],.498,.007,.067);
      // On the two running surfaces, a hairline of enamel breaks the glare.
      tag(13);box([x,.0977,z+d*.012],.497,.00123,.004);
      for(let side of [-1,1]){
        const a=x+side*.125;
        bind(1);
        tag(2,side);box([a,.043,d*.229],.119,.026,.456);
        tag(6,side);box([a,.0562,d*.094],.108,.002,.012);
        tag(4,side);box([a,.0576,d*.412],.078,.003,.009);
        bind(3);
        tag(7);box([a,.0586,z],.086,.008,.161);
        tag(4);
        for(let u of [-1,1]){
          const q=z+u*.056;
          box([a,.065,q],.041,.006,.038);
          tube([a,.066,q],[a,.083,q],.0147,.0137,6,true);
        }
        tag(13);box([a,.068,z-d*.043],.017,.007,.021);
      }
   }
 }
 return m
}
const landVS=`
 float k=K.z;
 float q=shut();
 extra.x=1.;extra.y=k;st=A.xz;
 if(k==14.){
   float stage=mix(sm(21.83,27.43,T)*(1.-sm(45.45,50.93,T)),P.x,P.w);
   float latch=min(joint(-1.),joint(1.));
   float ready=sm(.949,1.,latch);
   float tremor=.037*sin(42.7*(T-36.85))*sm(36.85,36.934,T)*sm(37.341,36.927,T)*(1.-P.w*(1.-M.w));
   if(K.w>.0){
      vec2 base=vec2(1.612,K.y*.979);
      p.yz=base+rot(K.y*(1.283*ready+tremor))*(p.yz-base);
   }
   p.xy=vec2(K.x,.0)+rot(K.y*1.569*(1.-stage))*(p.xy-vec2(K.x,.0));
   p.y-=.381*(1.-stage);
   if(K.y>0.)p=afterFold(p,1.);
   extra.x=stage;
   extra.w=sm(.99999,1.,latch);
 }else if(k==13.){
   float growth=mix(sm(20.,26.,T)*sm(50.,47.4,T),P.z,P.w);
   float cy=K.w==1.?-.419:K.w<.0?-1.163:-1.714;
   vec2 c=vec2(K.x,cy);
   float a=(8.41*joint(K.y)+.145*sin(T*2.1))*K.y*K.w;
   p.xy=c+rot(a)*(p.xy-c)*growth;
   n.xy=rot(a)*n.xy;
   if(K.y>.0)p=afterFold(p,1.);
   extra.x=growth;
 }else if(k==11.||k==12.){
   st=A.xy;
   float unfurl=sm(17.4+K.x*.58,24.9+K.x*.21,T)*sm(50.62,46.41,T);
   float stage=mix(unfurl,P.z,P.w);
   p.x*=hingeOrigin().x/18.;
   if(k==12.)p.x=hingeOrigin().x*.562+(A.x-10.11)+.16*sin(T*.4+K.w);
   p.y=mix(-13.44,p.y,stage);
   p.z+=.53*(1.-stage)*(A.y+12.42);
   extra.x=stage;
 }else if(k==10.){
   vec2 root=K.y>.0?hingeOrigin():vec2(.0);
   float v=sat(-A.y);
   float spread=.78*v+.116*sin(PI*v)+A.x*sm(.0,.166,v);
   float end=step(.0,K.y);
   float fall=sealAt(q,end);
   p.x=root.x-K.y*spread*(1.-fall);
   p.y=mix(root.y,floorAt(q,end),v)-.047*(1.-fall);
   extra.x=1.-q;st=vec2(A.z,v);
 }else if(k<1.1){
   if(H.x>0.&&H.x<4.)p.y=mix(p.y,-.191,q);
   p=afterFold(p,k);if(k>.5)n.xy=rot(hingeAngle())*n.xy;
 }else if(k==2.){
   p.y=floorAt(q,A.x/18.);
   n=mix(n,yy,q);
   p.x*=hingeOrigin().x/18.;
 }else if(k==15.){
   float gate=mix(sm(18.451,24.837,T)*sm(49.354,45.2,T),P.z,P.w);
   vec2 base=vec2(K.x,K.y);
   p.xy=base+rot(.108*sin(1.56*T+K.w))*(p.xy-base)*gate;
   p.z=(K.w*54./66.-27.+.067)*(1.-gate)+p.z*gate;
   p.y-=.347*(1.-gate);
   p.y+=.22*sin(1.16*T+K.w*.49+K.x*.392);
   p.z+=.098*sin(T*.881+K.x*1.143);
   p.x*=hingeOrigin().x/18.;
   extra.x=gate;
 }else if(k==8.){
   float s=sealAt(q,A.x/18.);
   float bed=floorAt(q,A.x/18.);
   float w0=sin(1.16*T+K.w*.49+p.x*.392);
   p.y=bed+(p.y+12.941+.21*w0)*(1.-sm(.12,.769,s))-.221*sm(.748,.894,s);
   p.x*=hingeOrigin().x/18.;
   extra.x=1.-s;
 }else if(k==9.){p.y=mix(-15.21,-.216,max(q,sm(10.,4.,T)));}
 else{
   if(k>=4.){
     float start=sm(1.918,2.857,T);
     float anchor=K.w<.5||K.w==2.?A.x:K.x+H.y*.083;
     float retract=railStay(anchor);
     float station=cu.y-anchor-3.026+14.*sm(5.1,8.7,T);
     float assembly=sm(.0,2.882,station)*start;
     float lift=mix(assembly*retract,sm(.0,.61,P.z),P.w);
     extra.x=lift;
     float side=sign(A.z);
     float q=sm(.0,.34,lift);
     // The spine grows out of the ink. Sleeper halves rise off the
     // centreline before dropping flat. The last step locks each chair.
     if(K.w<.25){
        float w=mix(.0,.817,q)+.183*sm(.244,.463,lift);
        p.z*=w;
        p.y*=q;
        if(H.x==6.)p.y+=.019*sin(PI*q);
     }else if(K.w<1.5){
        float turn=sm(.112,.791,lift-.063*H.y);
        float rise=sm(.018,.282,lift-.048*H.y);
        float theta=side*1.297*(1.-turn);
        mat2 m=rot(-theta);
        p.yz=rise*(m*vec2(p.y-.043,p.z)+vec2(.043,.0));
        p.x=K.x+(p.x-K.x)*rise;
        n.yz=m*n.yz;
        extra.x=rise;
     }else{
        float height=sm(.377,.687,lift);
        float turn=sm(.488,.969,lift);
        float flight=sin(PI*turn);
        float v=1.-turn;
        // A channel rolls from the edge into its two slots.
        vec2 centre=vec2(.056,.30*side);
        float theta=side*(1.373*v+.134*flight);
        mat2 m=rot(theta);
        p.yz=centre+m*(p.yz-centre);
        n.yz=m*n.yz;
        p.z+=side*(.209*v+.017*flight);
        p.y+=flight*.091+sin(PI*height)*.018;
        if(K.w>2.5){
           float down=sm(.756,1.,lift);
           p.y+=.106*sin(PI*down);
           p.x=K.x+(p.x-K.x)*(.69+.31*down);
           p.y*=sm(.387,.71,lift);
        }
        p.y*=height;
        extra.x=height;
     }
     if(K.w==3.&&extra.x<.004)p.y-=.261;
     if(K.w==2.)p.y-=.017*(1.-sm(.27,.49,lift));
   }
   if(k==3.){
     if(K.w==1.){
       float drive=sm(36.77,37.398,T)*1.309;
       float trainForce=sm(6.2,10.56,cu.x)*2.618+sm(10.56,19.42,cu.x)*3.142;
       float prior=1.-min(joint(-1.),joint(1.));
       float recall=mix(drive,sm(.947,1.,P.y)*1.309,P.w*(1.-M.w));
       float turn=-K.y*(recall+trainForce-5.236*prior);
       vec2 center=vec2(K.x,-.572);
       p.xy=center+rot(turn)*(p.xy-center);
     }
     p.y=min(p.y*.999,p.y)*(1.-.9999*sm(.0,.793,q))-.195*sm(.968,1.,q);extra.x=1.-q;
     extra.w=K.w;
  }
   if(k==3.||k==5.)p=leaf(p,K.y);
   if(k==6.)p=afterFold(p,1.);
 }
`;
const landFS=`
 float k=floor(info.x+.5),h=floor(extra.y+.5);
 if(extra.x<.009)discard;
 if(h>=2.&&h<=6.||h>=8.)N=faceN(wp,V);
 float wide=length(eye-wp),smoothShot=sm(4.,29.,wide);
 float gr=(fiber(wp)-.5)*sm(32.,4.,wide);
 float grain=f2(st*vec2(26.3,6.3))-.5;
 vec3 base=milk;vec3 shin=vec3(.013);float rough=.77,oc=1.;
 if(k==0.||k==10.){
   vec2 q=st;
   // Long and short fibres cross on a real sheet. Capillary spread is
   // strongest along the grain and only catches the fresh end of the line.
   float rawFiber=f2(vec2(14.14*q.x+7.71*q.y,136.4*q.y+31.1*q.x));
   float whisker=v2(vec2(161.2*q.x+76.14*q.y,13.4*q.y-7.71*q.x));
   float nearest=sm(10.,3.1,wide);
   float weave=(.67*rawFiber+.33*whisker-.5)*nearest;
   vec2 cellPaper=q+vec2(.0121,.02)*(rawFiber-.5);
   vec2 longGrain=spice*cellPaper*vec2(4.6,77.62);
   float bent=v2(longGrain+2.2*v2(cellPaper*9.28));
   float paperLight=sm(11.2,2.77,wide);
   float rogue=v2(cellPaper*vec2(12.1,392.)+1.83*bent);
   float fibre=sm(.763,.922,bent+.117*rogue);
   float hair=sm(.197,.038,abs(bent-.48))*(.23+.77*rawFiber);
   float lay=sin(cellPaper.y*137.+.276*rawFiber+.146*sin(cellPaper.x*2.8));
   float chip=v2((spice*spice)*cellPaper*71.);
   float tooth=(.281*bent+.256*rogue+.217*rawFiber+.21*whisker+.056*chip-.51)*paperLight;
   float incision=abs(q.y)+.041*weave+.012*gr+.014*tooth;
   float dd=abs(q.x-cu.y);
   float tip=length(vec2(max(.0,q.x-cu.y)*.423,incision));
   float aa=max(.0027,.52*length(fwidth(q)));
   float pull=sm(44.,81.,wide)*sm(46.,50.,T);
   float nibRadius=.098+.127*pull;
   float line=sm(nibRadius+.006+aa,nibRadius-.006-aa,tip+.024*weave*sm(.39,.0,dd));
   if(pull>0.)line=max(line,pull*sm(nibRadius+.024+aa,nibRadius-.008,tip)*.89);
   float wet=sm(.97,.21,dd)*line;
   float nib=sm(.128,.073,tip)*sm(.073,.039,dd);
   float dry=sm(1.44,4.3,cu.y-q.x)*sm(1.3,3.9,T);
   float map=sm(11.,2.,q.x-cu.x)*sm(4.,9.,T)*sm(51.2,45.,T);
   float f=abs(q.y);
   float crease=abs(f-.462);
   float score=sm(-.17,2.18,cu.y-q.x)*sm(.46,1.74,T)*sm(53.,50.,T);
   float fold=sm(.087,.006,crease)*score;
   float trim=1.-sm(.003,.014,abs(f-.56));
   float edge=min(27.-f,min(54.+q.x,58.-q.x));
   float inset=1.-sm(.025,.043,abs(edge-.94));
   inset+=1.-sm(.009,.021,abs(edge-1.072));
   inset+=max(lines(q.x, .035),lines(q.y,.035))*sm(.163,.061,abs(edge-.811))*.62;
   float section=abs(fract((q.x+.7)/3.4)-.5);
   float stroke=max(lines((q.x+.41)/3.4,.0034),lines((f+.72)/3.1,.005));
   float contours=lines(f2(q*.108)*22.+q.x*.3,.065)*sm(1.3,2.,f);
   float ring=length(q-vec2(-40.,0.));
   float emboss=sm(.032,.011,abs(ring-1.24))+sm(.031,.017,abs(ring-1.32))+.41*lines(atan(q.y,q.x+40.)*38.197,.078)*sm(.056,.017,abs(ring-1.21));
   float gilt=sat((inset*sm(1.7,4.4,T)+(.92*emboss+trim)*dry)*sm(53.5,50.,T)+map*(stroke*.79+.3*contours));
   float arc=atan(q.y,q.x+40.001);
   float rose=sm(.03,.013,abs(ring-.686-.265*cos(8.*arc)));
   float petal=sm(.013,.003,abs(ring-.689-.264*cos(16.*arc)));
   float face=sm(.049,.026,abs(ring-.376));
   float stylus=(rose+.86*petal+.34*face)*sm(2.71,3.52,T)*sm(53.4,48.,T)*sm(17.,4.,wide);
   float ticks=lines(arc*(180./TAU),.037)*sm(1.62,1.33,ring)*sm(1.26,1.353,ring);
   float loop=sm(.018,.005,abs(.208*sq(cos(6.*arc))+.961-ring));
   float band=sm(.019,.004,abs(1.57-ring))*.673;
   float leaves=sm(.028,.002,abs(ring-.876-.268*cos(12.*arc)*cos(12.*arc)));
   float compass=loop+.687*band+.68*ticks+.581*leaves;
   float inside=sm(2.23,1.37,ring)*sm(.136,.37,f);
   float go=sm(2.917,3.843,T)*sm(51.,48.,T)*sm(15.,4.,wide);
   float inkGold=sat((.819+.38*cos(6.28*ring+1.427*arc-5.71*T))*compass);
   gilt=sat(gilt+.84*stylus+go*inside*inkGold);

   base=mix(milk,ivory,.39+.314*gr+.288*grain);
   base*=1.+.276*weave+.057*gr;
   base=mix(base,base*.5,fold*sm(53.,50.,T));
   base=mix(base,bronze*.74,gilt);
   shin+=gilt*bronze*.97;rough-=.43*gilt;
   vec3 red=mix(vermilion*.82,vec3(.429,.004,.006),.73*wet);
   float border=sm(.146,.103,tip)-line;
   base=mix(base,red*(1.+.49*weave+.118*grain),sat(line+.072*border));
   base*=1.+.043*score*sm(.061,.0,abs(crease-.063));
   shin+=vec3(.137,.031,.018)*wet;
   rough=mix(rough,.286,wet);
   float insetOc=sm(1.64,.31,f)*makeAt(q.x,.24);
   oc*=1.-.33*insetOc;
   if(k==10.){
    float flatten=sm(-10.741,-.017,wp.y);
    oc*=mix(.082,1.,flatten);base=mix(vec3(.047,.128,.171),base,flatten);
    shin*=flatten;
   }
   float d=(.00198*gr+.00195*grain+.00169*weave-.028*fold+.008*score*sm(.062,.0,abs(crease-.067))+.006*stylus+.007*wet+.004*nib)*sm(20.,6.,wide);
   // The still wet edge bleeds into long cross-grain fibres. Mica in the
   // paper shows up as a handful of flat gilt slivers in grazing light.
   float halo=sm(.076,.0,abs(incision-.121-.037*weave))*sm(.0,.148,cu.y-q.x);
   float stem=sm(.592,.873,f2(cellPaper*vec2(118.,31.99))+.17*chip);
   float vein=.92*sm(.719,.876,whisker+.17*bent);
   float pigment=clamp(stem*.8+.51*vein-.16*bent,.0,1.);
   float loose=sm(.687,.997,chip+.154*rogue)*sm(.29,.077,f);
   float grit=pigment*halo+.246*loose;
   base=mix(base,vermilion*.56,grit*nearest*sm(.27,-.043,q.x-cu.y));
   base*=1.+nearest*(.213*tooth-.043*hair-.062*fibre+.021*lay);
   float mica=sm(.891,.974,bent)*sm(.666,.889,whisker+.16*rawFiber)*nearest;
   base=mix(base,mix(base,bronze*1.38,.68),mica);
   shin+=bronze*mica;
   d+=.00268*tooth+.00137*paperLight*fibre+.00066*lay*paperLight;
   // The street plan is a blind impression in the same sheet. Pavement
   // lines, kerbs and six-petal rivets unfold a little ahead of the tram.
   float sMap=arrive(q.x,f,.411)*sm(4.9,10.7,T)*sm(51.02,46.5,T);
   sMap*=sm(5.13,2.047,f)*sm(.49,.623,f)*(k==10.?.0:1.);
   float lip=sm(.051+aa,.008,abs(f-.666));
   float beads=sm(.051,.006,abs(f-.843));
   float stones=sm(.972,.839,f)*sm(.678,.739,f);
   float joint=lines(q.x*3.671,.021);
   float marker=sm(.073,.026,abs(fract(q.x*.736)-.5))*stones;
   float streetline=sm(.056,.014,abs(f-1.128))+sm(.013,.006,abs(f-1.056));
   float sill=sm(.053,.018,abs(f-1.993));
   float stepway=sm(.18,.464,f)*sm(2.04,1.824,f);
   vec2 pavement=vec2(q.x*2.317,f*2.736);
   float tile=lines(pavement.y,.033)+lines(pavement.x+.5*floor(pavement.y),.022);
   float lozenge=sm(.119,.097,length(fract(pavement*.5)-.5));
   vec2 node=vec2((fract(q.x*.47+.5)-.5)/.47,f-.867);
   float bronzePin=sm(.027,.004,abs(length(node)-.142));
   float flame=sin(6.*atan(node.y,node.x));
   float stamp=sm(.029,.003,abs(length(node)-.064-.027*flame));
   float avenue=.74*joint*stones+.386*marker+.827*stamp+.884*bronzePin;
   float lane=sat(lip+.396*beads+avenue+streetline*.548+.393*sill);
   vec3 printed=mix(ivory*.941,vec3(.648,.559,.438),.46*stepway+.214*stones);
   printed=mix(printed,bronze,sat(lane));
   printed*=1.-stepway*.114*sat(tile)-.097*lozenge;
   base=mix(base,printed,.633*sMap);
   shin+=sMap*bronze*lane*.617;
   rough-=.143*sMap*lane;
   d+=sMap*sm(18.73,6.4,wide)*(.0041*lane-.007*stepway*tile+.002*lozenge);
   N=bump(N,wp,d);
 }else if(k==1.)base=ivory;
 else if(k==28.){base=vec3(.014,.078,.099);shin=vec3(.106);rough=.41;}
 else if(k==2.)base=vec3(.469,.236,.133);
 else if(k==3.)base=ivory*.67;
 else if(k==4.){base=bronze*.4;shin=bronze;rough=.36;}
 else if(k==5.)base=ivory*.61;
 else if(k==6.)base=vermilion;
 else if(k==7.)base=vec3(.163,.112,.067);
 else if(k==13.){base=ivory*.67;shin=vec3(.087);}
 else if(k==11.){base=mix(vec3(.021,.141,.199),vec3(.272,.569,.628),.5+.5*sin(info.y*2.));shin=vec3(.037);oc=.65;}
 else if(k==9.){
    vec2 q=st*vec2(.091,2.51);
    float d=f2(q*.18),t=f2(q*vec2(1.6,2.46)+d*vec2(.81,8.3));
    float w=f2(q*vec2(5.,9.)+t*.61+d*8.65);
    base=vec3(.097,.036,.012)*(.73+.37*cos(t*34.)+.56*w);
    oc=sm(0.,1.06,max(abs(st.y)-27.,abs(st.x-2.)-56.));
    oc=.15+.85*oc;
 }
 if(h==11.||h==12.){
   if(k>=14.&&k<=16.){
     vec3 dark=mix(vec3(.043,.118,.147),vec3(.272,.394,.394),.238+.41*(k-14.));
     base=mix(dark,milk,sm(6.32,.0,info.y)*.764);
     base*=.87+.23*sm(.12,.66,info.z);
     shin=vec3(.019);
   }
   if(k==17.){
      vec2 ray=vec2(wp.x-hingeOrigin().x*.562-.16*sin(T*.4+extra.w),wp.y-2.163);
      float radius=length(ray);
      float spokes=cos(48.*atan(ray.y,ray.x));
      base=mix(vec3(.689,.044,.003),vec3(.991,.129,.013),.5+.42*spokes);
      base=mix(base,bronze,sm(.84,1.,abs(spokes))*sm(3.,4.,radius));
   }
 }
 if(h==10.){
   float seam=max(lines(st.y*7.,.024),lines((st.x+27.)/.75,.021));
   float strata=lines(st.y*89.+sin(st.x*2.1)*.156,.116);
   float lower=sm(.18,.982,st.y);
   base=mix(base,vec3(.13,.247,.239),lower*.728);
   base=mix(base,bronze*.479,seam*.97);
   shin+=bronze*seam*.73;
   base*=1.-strata*.246;
   oc*=.98-.47*lower;rough-=.211*seam;
 }
 col=printLight(base*(1.+.076*gr),wp,N,V,shin,rough,oc);
 // A timber lattice beyond the table casts a soft raking light.
 // Only present as the book falls still or before the drawing comes to life.
 if(k==0.||k==9.||k==10.){
   vec2 q=wp.xz;
   float close=sm(17.,11.,T);
   float far=sm(48.57,53.7,T);
   float day=max(sm(5.13,.46,T),far)*(1.-P.w);
   if(day>.001){
     vec2 point=mix(q,vec2(-53.,.2)+(q-vec2(-53.,0.))*14.3,close);
     vec2 a=vec2(dot(point,vec2(.815,-.577)),dot(point,vec2(.577,.815)));
     a+=vec2(.57*sin(T*.296)+.28*T,1.9*cos(T*.38));
     vec2 d=abs(fract((a+vec2(20.4,28.1))/vec2(48.,61.))-.5)*vec2(48.,61.);
     float panes=sm(.074,4.73,d.x)*sm(.09,5.61,d.y);
     float corner=sm(-17.,-37.,a.y+18.*close)*.8+sm(21.,41.,a.y+8.*close);
     float streak=sm(.7,1.,sin(a.x*.133+.81+a.y*.023));
     float glow=exp(-.00086*dot(point-vec2(19.,17.),point-vec2(19.,17.)));
     vec3 tint=vec3(1.06,.988,.916)+vec3(.093,.071,.052)*glow;
     vec3 window=mix(vec3(.389,.449,.556),tint,1.-.333*(1.-panes));
     window*=1.-vec3(.54,.436,.348)*sat(corner+.137*streak);
     if(k==9.){
        vec2 dv=abs(q-vec2(2.,0.))-vec2(56.,27.);
        float shadowDistance=length(max(dv,vec2(.0)));
        window*=mix(vec3(.348,.245,.204),vec3(.924,.951,.988),sm(.0,.79,shadowDistance));
        window*=1.-.213*sm(1.64,.0,shadowDistance);
        float varnish=sin(q.x*.09+q.y*.48+1.29*sin(q.x*.071));
        window*=.9+.141*varnish;
     }else{
        vec2 fibres=vec2(q.x*(1.8+8.*close)+.9*q.y,q.y*(3.8+21.*close)-q.x*1.57);
        window*=.974+.151*(f2(fibres)-.5)+.072*(f2(q*.747)-.5);
     }
     col*=mix(vec3(1.),window,day);
   }
 }
 if(h==3.||h==5.){
    float d=length(wp.xy-vec2(9.,-.136));
    float start=T-36.853;
    float lock=sm(-.039,.008,start)*sm(.76,.021,start)*(1.-P.w*(1.-M.w));
    float wash=lock*exp(-1.291*d);
    float pulse=sm(.0,.032,start)*sm(.983,.453,start)*exp(-3.118*sq(d-14.4*start))*(1.-P.w*(1.-M.w));
    vec3 glow=vec3(1.,.492,.091);
    col+=glow*(wash*4.018+pulse*.673);
    float on=sm(.9971,1.,min(joint(1.),joint(-1.)));
    float rail=sm(.49,.0,abs(wp.x-cu.x+.357));
    col+=glow*on*rail*.214*sm(.36,.01,abs(wp.y));
    if(h==3.){
       float pass=exp(-.678*sq(wp.x-cu.x+.67));
       float crest=sm(1.55,.21,d);
       if(k==27.)col=vec3(.614,.024,.002)*(1.+5.83*pass)+glow*(on*.224+lock*3.126+rail*.624);
       if(k==4.)col+=glow*(pass*.49+on*crest*.164+.203*pulse);
       if(k==6.)col+=vec3(1.,.191,.014)*pass*.982;
       if(k==20.)col+=glow*3.42*pass;
    }
 }
 if(h==3.&&k==1.){
   float mark=sm(46.277,49.728,T)*sm(.233,.177,abs(wp.z));
   col=mix(col,vermilion*.89,mark*(1.-P.w));
 }
 if(k==21.||k==22.){
   float aspect=k==22.?1.-extra.w:extra.w;
   vec3 glass=k==22.?vec3(1.,.013,.002):vec3(.011,.732,.354);
   vec3 r=reflect(-V,N);
   float lamp=sm(.0,.929,dot(N,V));
   col=glass*(.091+(1.642+6.31*lamp)*aspect);
   col+=sat(dot(r,lightDir))*vec3(.103,.073,.049);
 }
 if(k==20.)col+=vec3(2.61,1.442,.31);
 if(k==11.||k==23.||k==24.){
    float edge=sm(-12.67,-11.26,wp.y);
    float sun=sm(8.04,.474,abs(wp.x-.556*hingeOrigin().x));
    vec3 cobalt=vec3(.007,.041,.092),turquoise=vec3(.022,.197,.254);
    vec3 glacial=vec3(.329,.524,.493);
    float front=sm(-.69,.71,sin(info.y*1.24+wp.x*.31));
    float chirp=sm(.063,.881,sin(info.y*2.63+wp.x*.836+T*1.164));
    float ripple=.47+.5*sin(info.y*.91+wp.x*.531+T*.37);
    vec3 sea=mix(cobalt,turquoise,.139+.533*front+.319*edge);
    sea=mix(sea,glacial,(k==23.?.299:.079)*edge*ripple);
    float level=k==24.?.702:k==23.?1.138:1.;
    if(k==11.)level*=.694+.313*edge;
    float horizon=sm(32.,35.,T)*sm(47.,44.,T);
    col=mix(col*.413,sea*(.649+.533*edge)*level,.876);
    col+=sun*chirp*(.759+.241*front)*edge*vec3(.497,.207,.045);
    col*=.88+.123*horizon;
 }
 if(k==25.)col=mix(col,vec3(.73,.916,.877),.643);
 if(h==8.){
   float s=1.-extra.x;
   float v=sm(.216,.684,s);
   vec3 flattened=printLight(milk*.918,wp,yy,V,vec3(.011),.737,1.);
   col=mix(col,flattened,v);
 }
 if(h==15.){
    vec3 paper=k==4.?vec3(.881,.49,.091):k==6.?vermilion*1.126:milk;
    col=mix(col,paper*(.746+.238*N.y),.713);
 }
 if(h==8.&&k==4.)col+=vec3(.324,.139,.024);
 if(h==12.&&k==17.){
    float radius=length(st-vec2(10.11,2.163));
    vec3 amber=mix(vec3(1.047,.121,.003),vec3(1.376,.329,.018),sm(2.164,4.16,radius));
    float s=sm(2.863,4.147,radius);
    float corona=sm(.041,.011,abs(radius-3.981));
    float crease=.502+.498*info.y;
    col=mix(col,amber*crease,.814)+corona*bronze+.137*vec3(1.,.62,.193)*s;
 }
 if(h==12.&&k==18.)col=mix(col,milk*.921,.691);
 if(h==12.&&k==19.)col=vec3(1.369,.616,.037);
 if(h==12.&&k==4.)col=mix(col,vec3(.946,.463,.079),.421);
 if(h==11.&&(k==14.||k==15.||k==16.||k==18.)){
    float far=sm(6.69,-.27,info.y);
    float snow=sm(.483,4.01,st.y+.817*info.y+.384*cos(st.x*3.13));
    vec3 inkWash=mix(vec3(.028,.142,.201),vec3(.696,.778,.737),far);
    inkWash=mix(inkWash,vec3(.834,.749,.613),.533*snow);
    float cut=sat(.496+.713*info.z);
    float shaft=.131*sm(.6,.93,cos(17.1*st.x+st.y*2.87));
    float bounce=.557+.426*sm(-12.4,-.185,st.y);
    float flank=sm(.591,.203,abs(st.x/18.-.552));
    vec3 shade=inkWash*mix(.723,1.134,cut)*(.947+shaft)*bounce;
    shade+=vec3(.212,.087,.026)*far*flank;
    if(k==18.)shade=mix(shade,milk,.28+.547*far);
    col=mix(col,shade,.798);
 }
 if(h==11.&&k==4.)col=mix(col,vec3(.901,.483,.134),.521);
`;

function metropolis(){
 const m=mesh(),{tag,aux,face,box,grid,cyl,tube,orb,torus,thread}=m,r=rand(1448);
 function arch(x,y,z,w,h,t,material=4){
  const p=(a,b)=>[x+cos(a)*b,y+h-w*.41+sin(a)*b,z];
  for(let d of [-1,1]){
    tag(material);box([x+d*(w*.5-t*.5),y+(h-w*.41)*.5,z],t,h-w*.41+.017,t*1.4)
  }
  tag(material);
  for(let i=0;i<12;i++){
    let a=i*PI/12,b=a+PI/12;
    face(p(a,w*.5-t),p(a,w*.5),p(b,w*.5),p(b,w*.5-t))
  }
 }
 function gable(x,y,z,w,l,h,k,top=.24){
  let d=w*.5,f=l*.5,peak=w*top;
  for(let s of [-1,1]){
    tag(w>1.1?12:k,k,w,h);face([x-d,y,z+s*f],[x+d,y,z+s*f],[x+peak,y+h,z],[x-peak,y+h,z]);
    tag(k===2?3:k);face([x+s*d,y,z+f],[x+s*d,y,z-f],[x+s*peak,y+h,z]);
    tag(4);tube([x+s*d,y,z+f],[x+s*peak,y+h,z],.018,.009,4);
  }
  if(w>1.1){
    // Parallel score lines and burnished paper on the hip ends.
    const leaf=(t,v,s)=>[x+mix(d,peak,t)*v,y+h*t+.007,z+f*(1.-t)*s];
    const detail=abs(z)<8.4;
    for(let s of [-1,1]){
       tag(4);
       tube(leaf(.011,-1,s),leaf(.011,1,s),.011,.011,4);
       tube(leaf(0.,-s,s),leaf(1.,-s,s),.012,.009,4);
       if(detail){
          for(let i=0;i<5;i++){
            const u=(i-2)*.401;
            tube(leaf(.0,u,s),leaf(1.,u,s),.006,.005,4)
          }
          tag(1);
          tube(leaf(.992,-1,s),leaf(.992,1,s),.015,.015,4)
       }
    }
    if(detail&&k!==3){
       for(let i of [-1,1]){
         const u=x+i*peak*.939;
         tag(4);cyl([u,y+h+.094,z],.029,.196,.011,6);
         tag(2);orb([u,y+h+.115,z],.041,.058,.041,7,5)
       }
    }
  }
  tag(4);box([x,y+h,z],peak*2+.039,.041,.046);
 }
 function clock(x,y,z,radius,side,turn=false){
  // The signed orientation is carried into the shader, so all four faces
  // show the same time when read from the street.
  const o=[x,y,z],across=turn?mul(Z,-side):mul(X,side);
  const outward=turn?mul(X,side):mul(Z,side);
  const local=[across,Y,outward],ring=[across,outward,Y];
  const p=(u,v,h)=>ax(o,local,[u*radius,v*radius,h*radius]);
  const at=(a,q,h)=>p(sin(a)*q,cos(a)*q,h);
  const dial=(r,y0,y1,k)=>{tag(k);tube(p(0,0,y0),p(0,0,y1),r*radius,r*radius,48,true)};
  const trim=(r,h,t,k=4)=>{tag(k);torus(p(0,0,h),r*radius,t*radius,52,4,ring)};
  dial(1.018,-.027,.047,4);
  dial(.963,.037,.056,3);
  dial(.856,.051,.071,8);
  trim(.969,.054,.023);trim(.879,.061,.017);trim(.827,.075,.006);
  trim(.584,.076,.012);trim(.535,.076,.006);
  for(let j=0;j<60;j++){
    const a=j*tau/60;
    tag(j%5===0?1:4);tube(at(a,j%5===0?.879:.921,.067),at(a,.957,.067),radius*(j%5===0?.013:.009),radius*.006,4);
    if(j%5===0){
      tag(2);orb(at(a,.803,.081),.016*radius,.016*radius,.011*radius,6,4);
      tag(4);tube(at(a,.596,.079),at(a,.621,.079),.007,.004,4)
    }
  }
  const digits=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  for(let j=0;j<12;j++){
    const a=j*PI/6,d=digits[j];
    let g=j>3&&j<9?-1:1;
    function here(x,y){
      const r=.705+g*y,h=x*g;
      return p(r*sin(a)+h*cos(a),r*cos(a)-h*sin(a),.082);
    }
    const glyph=(x,y,u,v,t)=>tube(here(x,y),here(u,v),radius*t,radius*t,4);
    const size=x=>x==='I'?.063:.113;
    let col=-.5*[...d].reduce((a,b)=>a+size(b),0);
    tag(3);
    for(let k of d){
      const width=size(k),c=col+width*.5;col+=width;
      if(k==='I'){
        glyph(c,.061,c,-.061,.013);
        for(let v of [-.061,.061])glyph(c-.024,v,c+.024,v,.006)
      }else if(k==='V'){
        glyph(c-.042,.062,c,-.064,.014);glyph(c,-.064,c+.042,.062,.009)
      }else{
        glyph(c-.041,.062,c+.041,-.062,.013);glyph(c-.041,-.062,c+.041,.062,.009)
      }
    }
  }
  // A pale crescent rises above a blue enamel sky. A thin gold grille
  // and eight wandering stars complete the small astronomical dial.
  const sky=p(0,.291,.081);
  tag(3);tube(sky,p(0,.291,.091),.202*radius,.194*radius,30,true);
  tag(4);torus(p(0,.291,.097),.201*radius,.009*radius,32,5,ring);
  tag(4);
  grid(15,1,(u,v)=>{
     const a=PI*(u-.5),x=.104*cos(a);
     return p(-.036-x*(v?.937:.281),.29+.109*sin(a),.103)
  },true);
  for(let j=0;j<6;j++){
     let a=tau*j/6+.1;
     const s=p(.051+.077*cos(a),.294+.128*sin(a),.107);
     tag(j%2?1:4);orb(s,.013,.013,.011,5,4);
  }
  for(let i=0;i<12;i++){
     const h=tau*i/12;
     const q=at(h,.497,.082);
     tag(4);orb(q,.009,.009,.007,6,3);
  }
  for(let i of [-1,1])for(let j of [-1,1]){
    const r=[i*.987,j*.987];
    const v=p(...r,.048);
    tag(3);tube(p(...r,-.091),p(...r,.023),radius*.159,radius*.151,14,true);
    tag(4);torus(v,radius*.149,radius*.014,20,4,ring);
    tag(2);tube(p(...r,.018),p(...r,.051),radius*.111,radius*.089,12,true);
    tag(4);orb(p(...r,.06),.039,.039,.037,8,5);
    for(let k=0;k<2;k++){
       let b=r.slice();b[k]*=.411;
       tube(v,p(...b,.028),.016,.003,4)
    }
  }
  for(let i=1;i<=3;i++){
    const len=i===1?.727:i===2?.473:.812;
    const thick=i===1?.021:i===2?.032:.009;
    const h=.119+.024*i;
    tag(turn?9:6,(turn?-1:1)*side*i,turn?z:x,y);
    tube(p(0,-.12,h),p(0,len,h),radius*thick*1.17,radius*thick*.44,6);
    if(i<3){
       const mid=p(.0,len*.727,h);
       const r=radius*thick*1.879;
       torus(mid,r,r*.346,12,4,ring);
       face(p(-thick*1.51,len*.739,h),p(0,len,h),p(thick*1.51,len*.739,h),p(0,len*.61,h))
    }else{
       torus(p(0,-.156,h),.042*radius,.011*radius,11,4,ring)
    }
  }
  tag(4);tube(p(.0,.0,.099),p(0,0,.207),.067*radius,.046*radius,22,true);
  tag(2);orb(p(.0,.0,.209),.027*radius,.028*radius,.027*radius,9,5)
 }
 function turret(x,z,w,h,style=0){
  let seed=r();aux(x,z,seed,z>0?-1:1);
  let floors=max(1,floor(h/.83)),l=w*(style===1?1:.68+r()*.52);
  tag(7,seed,floors,w);box([x,h*.5,z],w,h,l);
  tag(1);box([x,.113,z],w+.126,.218,l+.111);
  const crown=(a,b,c,d,k)=>{tag(k);box([x,a,z],w*b,c,l*d)};
  crown(h,1.06,.124,1.06,0);crown(h-.187,1.03,.047,1.035,4);
  if(style>0||abs(z)<10){
    for(let s of [-1,1])for(let a of [-1,1]){
      tag(style===2?4:0);box([x+s*w*.489,h*.5,z+a*l*.491],.111,h,.117)
    }
    if(h>2.)crown(h*.39,1.026,.104,1.033,1);
    if(abs(z)<7.5){
      const d=Math.sign(z);
      let ct=max(2,Math.round(w*1.31)),sz=w/ct;
      for(let j=0;j<ct;j++)arch(x+(j+.5-ct*.5)*sz,.113,z-d*(l*.5+.056),sz,1.04,.065,1);
      crown(1.29,1.044,.051,1.06,4)
    }
  }
  if(abs(z)<8.2&&w>1.449){
    const side=-Math.sign(z),front=z+side*l*.5;
    const fore=(dx,y,dz)=>[x+dx,y,front+side*dz];
    let cols=Math.max(2,Math.floor(w*1.69)),step=w/cols;
    // Recessed gold fanlights, individual ledges and rolled awnings.
    for(let j=0;j<cols;j++){
       let mid=(j+.5)*step-w*.5;
       if(j%2===0){
          tag(1);box(fore(mid,.106,.111),step*.79,.156,.19);
          tag(4);box(fore(mid,.196,.112),step*.81,.027,.201)
       }
       for(let i=1;i<Math.min(floors,5);i++){
          const y=(i+.149)*h/floors;
          tag(1);box(fore(mid,y,.052),step*.66,.061,.112);
          tag(4);box(fore(mid,y+.021,.11),step*.67,.019,.026);
          if(seed>.655&&i===1){
            tag(3);
            for(let d of [-1,1])tube(fore(mid+d*step*.284,y,.11),fore(mid+d*step*.284,y+.193,.11),.008,.007,4);
            tag(4);tube(fore(mid-step*.303,y+.177,.11),fore(mid+step*.303,y+.177,.11),.012,.012,4)
          }
       }
       if(style!==1&&h>1.41&&seed>.33){
          // Seven alternating leaves of the striped valance.
          for(let k=0;k<7;k++){
            let dx=mid+step*(k/7-.5),u=step/7;
            tag(k%2?1:(seed>.67?2:3));
            face(fore(dx,1.226,.024),fore(dx+u,1.226,.024),fore(dx+u,.983,.31),fore(dx,.983,.31));
            face(fore(dx,.983,.31),fore(dx+u,.983,.31),fore(dx+u,.922,.31),fore(dx,.922,.31))
          }
          tag(4);tube(fore(mid-step*.49,.985,.318),fore(mid+step*.49,.985,.318),.012,.012,4)
       }
    }
    for(let i of [-1,1]){
       tag(1);box(fore(.491*i*w,.707,.073),.093,1.246,.121);
       tag(4);box(fore(.491*i*w,1.211,.089),.126,.073,.146)
    }
    if(style===0){
       for(let j=-1;j<=1;j++){
          const d=fore(j*w*.222,h+.131,.003);
          tag(1);box(d,.271,.232,.331);
          tag(3);box(mad(d,Z,side*.17),.183,.146,.021);
          tag(4);box(mad(d,Z,side*.184),.017,.16,.022);
          gable(d[0],d[1]+.122,d[2],.329,.371,.113,seed>.714?2:4,.014)
       }
    }
    // Corner book stalls: a row of bindings, folded sunshade, two
    // horseshoe brackets, an enamel blade sign and openwork balconies.
    if(style===0&&h>1.314){
       const dim=[X,Z,Y];
       let frontDoor=Math.floor(seed*cols);
       for(let j=0;j<cols;j++){
         const c=(j+.5)*step-w*.5;
         if(j===frontDoor){
           tag(3);box(fore(c,.465,.089),step*.48,.72,.051);
           tag(2);box(fore(c,.436,.129),step*.446,.611,.061);
           tag(4);
           box(fore(c,.433,.164),.011,.608,.009);
           box(fore(c,.529,.163),step*.427,.015,.013);
           for(let d of [-1,1]){
              const u=c+d*.113*step;
              tag(3);box(fore(u,.638,.165),step*.194,.183,.013);
              tag(4);tube(fore(u,.146,.171),fore(u,.412,.171),.008,.009,5);
              orb(fore(c+d*.032,.489,.173),.012,.012,.009,7,4);
           }
           tag(1);box(fore(c,.066,.227),step*.639,.114,.364);
           tag(4);box(fore(c,.116,.381),step*.66,.017,.026);
           continue
         }
         const light=seed>.552?2:3;
         tag(4);box(fore(c,.229,.146),step*.72,.019,.161);
         tag(1);box(fore(c,.177,.183),step*.71,.103,.122);
         for(let k=0;k<9;k++){
            let u=c+step*(k-4)*.074;
            let v=.102+.089*(.5+.5*cos(21.*k+7.4*j));
            tag([light,5,3,2,4,3,5,2,1][k]);box(fore(u,.236+v*.5,.181),step*.063,v,.079);
            tag(4);box(fore(u,.261,.223),step*.062,.009,.006);
         }
         for(let d of [-1,1]){
           const u=c+d*.388*step;
           tag(4);
           tube(fore(u,.864,.137),fore(u,1.066,.276),.011,.007,6);
           tube(fore(u,1.042,.293),fore(u,1.197,.034),.012,.008,6)
         }
         if(floors>1){
           const y=(1+.149)*h/floors+.059;
           tag(3);
           for(let k=0;k<4;k++){
             const u=c+step*(k-1.5)*.146;
             const o=fore(u,y+.036,.121);
             torus(o,.037,.0056,8,3,dim);
           }
           tag(4);box(fore(c,y+.111,.134),step*.643,.009,.012);
         }
       }
       const u=w*.413,far=.486,d=fore(u,.811,far);
       tag(4);tube(fore(u,1.06,.064),fore(u,1.06,far+.151),.009,.009,5);
       tube(fore(u,1.058,.163),fore(u,1.217,.087),.013,.011,5);
       tube(fore(u,1.056,far),d,.007,.007,5);
       tag(3);tube(mad(d,X,-.016),mad(d,X,.016),.143,.143,20,true);
       for(let i of [-1,1]){
          const o=mad(d,X,.016*i);
          tag(4);torus(o,.137,.009,18,5,[Y,X,Z]);
          let a=mad(o,X,.007*i);
          for(let dir of [-1,1]){
             tube(add(a,[0.,.01,.073*dir]),a,.007,.008,4);
             tube(add(a,[0.,.093,.023*dir]),add(a,[.0,.045,.073*dir]),.006,.003,4);
             tube(add(a,[.0,.045,.073*dir]),add(a,[.0,-.053,.083*dir]),.006,.004,4);
             face(add(a,[.0,.04,.002*dir]),add(a,[.0,.06,.057*dir]),add(a,[.0,-.052,.058*dir]),add(a,[.0,-.068,.0]))
          }
       }
       if(seed>.5)for(let j=-1;j<=1;j++){
         const c=w*.355*j,pos=fore(c,1.226,.115);
         tag(4);tube(pos,fore(c,1.298,.264),.009,.007,5);
         tag(10);orb(fore(c,1.256,.28),.033,.038,.033,7,4);
         tag(3);cyl(fore(c,1.292,.276),.057,.061,.017,7)
       }
    }
    if(style===4){
       for(let j=0;j<12;j++){
          tag(4);thread(10,t=>add([x,h+w*.276,z],pol(cos(t*PI*.5)*w*.496,tau*j/12,w*.556*sin(t*PI*.5))),.011,4);
          const b=add([x,h,z],pol(w*.507,tau*j/12,.074*w));
          tag(1);tube(b,mad(b,Y,w*.277),.034,.026,5)
       }
    }
  }
  if(style===1){
    // Clock / library.
    crown(h+w*.51,1.,w,1.,1);
    for(let d of [-1,1]){
     clock(x,h+w*.479,z+d*w*.506,w*.413,d);
     tag(4);box([x+d*w*.487,h+w*.51,z],.081,w*1.036,w*1.02)
    }
    for(let d of [-1,1]){
      clock(x+d*.506*w,h+w*.479,z,w*.413,d,true);
    }
    for(let i=0;i<5;i++){
       for(let d of [-1,1]){
         tag(1);box([x+(i-2)*w*.161,h-.412,z+d*w*.526],.196,.327,.161);
         tag(4);box([x+(i-2)*w*.161,h-.597,z+d*w*.526],.213,.029,.183);
       }
    }
    for(let k of [-1,1])for(let j of [-1,1]){
        tag(4);tube([x+.572*w*k,h+1.027*w,z+.572*w*j],[x+.066*w*k,h+1.557*w,z+.017*w*j],.031,.012,5);
        tag(1);tube([x+.387*w*k,h+1.062*w,z+.544*w*j],[x+.043*w*k,h+1.568*w,z+.02*w*j],.014,.008,4);
    }
    crown(h+w,1.137,.086,1.123,4);
    gable(x,h+w+.029,z,w*1.17,w*1.17,w*.54,3,.083);
    for(let j of [-1,1])for(let d of [-1,1]){
      tag(2);cyl([x+j*.47*w,h+w*1.21,z+d*w*.47],.102*w,.53*w,.008,4)
    }
    tag(4);cyl([x,h+w*1.91,z],.044*w,w*.92,.018,8);
    tag(2);orb([x,h+w*2.08,z],w*.09,w*.14,w*.09,9,5);
    tag(4);cyl([x,h+w*2.4,z],.053*w,w*.81,.0,6);
  }else if(style===2){
    const a=h+.1;
    for(let i=0;i<3;i++){
      let q=1.-i*.173;
      crown(a+i*.43*w,q,.33*w,q,i===1?0:1);
      gable(x,a+(i*.43+.17)*w,z,(q+.22)*w,(q+.22)*l,w*.23,i===1?3:4,.155);
    }
    tag(4);cyl([x,h+1.7*w,z],.13*w,w*1.24,.0,6)
  }else if(style===3){
    // Art deco setbacks
    for(let i=0;i<5;i++){
      let q=.89-i*.132;
      crown(h+.49*(i+.5),q,.502,q,i===4?4:1);
      crown(h+.469+.49*i,q+.04,.087,q+.04,4)
    }
    tag(3);cyl([x,h+2.774,z],w*.152,.8,.008,4);
    tag(4);cyl([x,h+3.54,z],.042,1.1,.019,6);
  }else if(style===4){
    crown(h+.15,1,.354,1,0);
    tag(4);cyl([x,h+w*.217,z],w*.534,w*.28,w*.534,12);
    tag(3);grid(20,8,(u,v)=>add([x,h+w*.27,z],pol(cos(v*PI*.5)*w*.49,u*tau,w*.55*sin(v*PI*.5))),true);
    if(abs(z)<9.1){
       // Brass orrery on the two observatory roofs. Each ring has its
       // own inclination and angular rate around the same central pin.
       const centre=[x,h+1.163*w,z];
       tag(4);cyl([x,h+.842*w,z],.19*w,.078*w,.179*w,13);
       tag(3);cyl([x,h+.912*w,z],.181*w,.103*w,.079*w,13);
       tag(4);cyl([x,h+1.115*w,z],.021*w,.529*w,.016*w,9);
       tag(2);orb(centre,.123*w,.123*w,.123*w,16,11);
       tag(4);torus(centre,.121*w,.009,24,5);
       for(let j=0;j<3;j++){
          const b=.377+.743*j,R=w*(.159+.041*j);
          const f=[X,[0,cos(b),sin(b)],[0,-sin(b),cos(b)]];
          tag(40,j,centre[1],w);torus(centre,R,.014,32,5,f);
          tag(41,j,centre[1],w);orb(mad(centre,X,-R),.022*w,.022*w,.022*w,9,5)
       }
       // Glazed lantern windows between the ribs of the dome drum.
       for(let j=0;j<12;j++){
          let a=(j+.5)*tau/12;
          let e=add([x,h+.22*w,z],pol(w*.522,a));
          tag(3);box(e,.029,w*.172,w*.178,a);
          tag(4);box(mad(e,Y,.093*w),.051,.031,w*.201,a);
          for(let i of [-1,1]){
             if(i<0)tag(10).box(add(e,pol(w*.022,a)),.018,w*.107,.018,a);
             tag(4);box(add(e,pol(.069*w,a+i*PI*.5)),.041,.171*w,.013,a)
          }
       }
    }
    else tag(4).cyl([x,h+w*1.1,z],w*.052,w*.736,0,7)
  }else{
    gable(x,h+.05,z,w*1.14,l*1.13,w*(.28+.4*r()),r()<.25?2:r()<.33?3:1);
    if(abs(z)<11.){tag(1);box([x+.31*w,h+.47*w,z-.13*l],.21,w*.73,.237)}
  }
 }
 for(let side of [-1,1])for(let j=0;j<6;j++)for(let x=-50+r();x<56;){
   let z=(3.32+j*3.49+r()*.414)*side,w=1.337+r()*1.772,x0=x+w*.5;
   x+=w+.21+r()*.82;
   if(x0>-.5-w*.5&&x0<18.35+w*.5||x0>55.75)continue;
   if(j<2&&side===1&&x0<-39)continue;
   if(j===0&&side===1&&r()<.63)continue;
   if(j===0&&((side<0&&abs(x0+27)<3.2)||(side>0&&abs(x0-24)<3.4)||(side<0&&abs(x0+5)<2.9)))continue;
   const tall=j>0&&r()<.39;
   let h=1.47+r()*(.93+j*.61)+ (tall?r()*6.6:0.);
   let k=tall?[3,4,3,2,0][floor(r()*5)]:0;
   if(j===0&&w>2.1)k=r()<.83?0:4;
   turret(x0,z,w,h,k);
 }
 turret(-27,-3.76,2.23,5.41,1);
 turret(-5,-3.61,2.16,4.74,1);
 turret(24,4.05,2.71,6.98,1);
 // The planters are miniature pop-up books. A branch unfolds into
 // either pleated gingko fans, maple cuts, or stacked eight-sided firs.
 const flora=rand(413813);
 function plant(x,z,h,t,style){
   const side=Math.sign(z),shade=style<.335?1:style<.666?2:3;
   const hush=x<-33.1&&x>-35.3&&side<0;
   if(hush){style=.64;h*=.728}
   h=min(h,1.96);
   const leafType=hush?33:t===2?31:32;
   const accent=hush?34:leafType===31?36:33;
   const mode=hush?2:shade;
   const stem=[x,.0,z];
   const A=(dx,y,dz)=>add(stem,mul([dx,y,dz],h));
   // Raised binding, inlaid soil and a gilded folded guard.
   const room=.111+min(1.97,h)*.043;
   tag(5);cyl([x,.033,z],room,.066,room+.021,8);
   tag(4);cyl([x,.066,z],room+.031,.021,room+.037,8);
   tag(3);cyl([x,.081,z],room+.014,.014,room+.011,8);
   for(let j=0;j<7;j++){
      let q=add(stem,pol(.64*room,tau*j/7,.082));
      tag(j%2?4:1);face(q,mad(q,X,.043),add(q,[-.019,.058,.009]))
   }
   tag(3);tube(A(0,.044,0),A(0,.743,.0),.036,.011,6);
   tag(4);tube(A(.014,.075,.0),A(.008,.749,.0),.009,.006,4);
   if(mode===1){
      // Each base of a folded cone is alternately tucked in and flared.
      for(let j=0;j<4;j++){
        const scale=.212-j*.029,phase=.14*j;
        const y=.303+j*.158;
        let top=A(.0,y+.349,.0);
        function corner(i){
          const radius=scale*(i%2?.687:1.),a=i*tau/18+phase;
          return A(radius*cos(a),y+(i%2?.061:.0),radius*sin(a))
        }
        for(let i=0;i<18;i++){
          const u=corner(i),v=corner(i+1);
          let k=j===3?33:j===0&&i%2?32:leafType;
          tag(k,...top);face(u,v,top);
          tag(35,...top);face(u,v,lerp(v,top,.049),lerp(u,top,.049));
          if(i%3===0)tube(u,top,.0034,.0017,4);
        }
      }
   }else{
      let turn=flora()*tau;
      const n=mode===2?16:20;
      const centre=mode===2?.391:.361;
      for(let j=0;j<n;j++){
        const height=j/(n-1),a=turn+j*2.3996,atTop=height>.91;
        const rad=Math.sqrt(1.-height*height)*(.139+.083*flora());
        const q=A(0,centre+height*.376,0);
        const e=A(rad*cos(a),centre+.050+.326*height,rad*sin(a));
        const base=lerp(q,e,.681);
        tag(3);tube(q,base,.0114,.0073,4);
        tag(4);tube(base,e,.008,.004,4);
        const s=.113+flora()*.049;
        const bend=.49+.36*flora()-.23*height;
        const u=[-sin(a),0,cos(a)],v=unit([cos(a)*sin(bend),cos(bend),sin(a)*sin(bend)]);
        const normal=cross(u,v),lift=mad(e,v,h*s*.787);
        let origin=j%3?base:lerp(base,e,.29);
        const m0=mode===2?14:12;
        const tip=i=>{
           let t=(i/m0-.5)*2,a=t*(mode===2?1.161:1.523);
           let radius;
           if(mode===2){
             radius=1.147-.164*t*t-.272*exp(-201*t*t);
           }else{
             radius=(i%2===0?.971:.51)*(1.263-.35*abs(t));
           }
           const z=(i%2?.0:.166)-.043*t*t;
           return ax(lift,[u,v,normal],mul([radius*sin(a),radius*cos(a)-.8,z],h*s));
        }
        let type=atTop&&mode===2?34:flora()>.53?leafType:flora()>.36?accent:leafType===31?31:34;
        if(hush)type=flora()>.4?33:34;
        for(let i=0;i<m0;i++){
           let a=tip(i),b=tip(i+1);
           tag(type,...origin);face(origin,a,b);
           if(i===m0*.5-1||i===3||i===m0-4){
             tag(35,...origin);tube(origin,a,.0032,.00067,3);
           }
           if(i%2===0&&j%3===0){
             tag(35,...origin);face(a,b,lerp(b,origin,.039),lerp(a,origin,.039))
           }
        }
      }
   }
 }
 for(let side of [-1,1])for(let x=-48;x<55;x+=.69+r()*1.94){
   if(x>-.4&&x<18.4||x>-24.1&&x<-16.6)continue;
   const z=side*(1.4+r()*.38),h=.67+r()*1.4;
   if(x<-34&&side===1)continue;
   aux(x,z,r(),x<-26&&side>0?3:side);
   const style=r(),t=r()>.31?2:3;
   if(style>=.34){r();r();r()}
   plant(x,z,h,t,style);
 }
 // A small station unfolds ahead of the cab. Each transverse rib has a real hinge at its foot.
 for(let j=0;j<9;j++){
  const x=-23.87+j*.873, h=2.47, w=1.58;
  aux(x,h,j/9,5); // independent rise
  const end=j===0||j===8;
  for(let d of [-1,1]){
    let z=d*w;
    tag(1);box([x,h*.5,z],end?.231:.158,h,.159);
    tag(4);box([x,h*.5,z-.071*d],.064,h,.047);
    tag(2);box([x,h*.34,z],.171,.18,.188);
    for(let y of [.169,1.99,2.31]){
      tag(1);box([x,y,z],.29,.175,.279);
      tag(4);box([x,y+.097,z],.314,.036,.306)
    }
    // Inset Art Nouveau arches, cast rosettes and hanging lamps.
    const L=(dx,y,dz=0)=>[x+dx,y,z-dz*d];
    for(let dir of [-1,1]){
       tag(4);
       thread(14,t=>L(dir*.394*(1.-cos(t*PI*.5)),1.827+.533*sin(t*PI*.5),.085),.023,5);
       tag(4);tube(L(.312*dir,2.373,.083),L(.312*dir,2.589,.07),.015,.013,6);
       tag(1);orb(L(.303*dir,2.492,.085),.053,.067,.037,7,4)
    }
    let Lc=L(0,2.567,.416);
    tag(4);thread(14,t=>L(0,1.873+.871*sin(t*PI*.5),.087+.424*(1.-cos(t*PI*.5))),.018,6);
    tag(4);tube(L(.0,2.671,.058),L(0,2.713,.417),.024,.019,7,true);
    tag(3);tube(L(0,2.721,.417),Lc,.013,.012,6);
    tag(4);cyl(Lc,.091,.087,.033,8);
    tag(10);cyl(mad(Lc,Y,-.101),.053,.137,.083,8);
    tag(4);cyl(mad(Lc,Y,-.197),.017,.051,.069,8);
    for(let k=0;k<4;k++){
      let r=pol(.062,k*PI/2),rr=mul(r,1.31);
      tag(3);tube(add(mad(Lc,Y,-.172),r),add(mad(Lc,Y,-.042),rr),.0041,.004,4)
    }
    // Reeded plaster and gilded tracery, down to the platform curb.
    for(let r of [-.061,.061]){
      tag(4);tube(L(r,.28,.082),L(r,1.915,.082),.012,.012,6);
    }
    for(let s0 of [1.62,.346]){
      tag(1);box(L(.0,s0),.211,.061,.229);
      tag(4);box(L(.0,s0+.041),.204,.017,.212)
    }
    if(j<8){
       tag(1);box(L(.437,.054,.36),.881,.088,.516);
       tag(4);box(L(.437,.11,.578),.88,.021,.026);
       tag(2);box(L(.437,.111,.522),.88,.018,.041);
       for(let n=0;n<7;n++){
         tag(4);box(L(.056+n*.126,.107,.345),.037,.014,.212);
       }
       tag(4);tube(L(.0,2.356,.071),L(.865,2.356,.071),.013,.014,6);
       tag(4);torus(L(.436,2.164,.039),.159,.016,20,5,[X,Z,Y]);
       tag(2);orb(L(.436,2.164,.039),.046,.067,.036,9,5);
       for(let n=0;n<4;n++){
          let a=n*PI*.5;
          tag(4);tube(L(.436,2.164,.039),L(.436+.18*cos(a),2.164+.18*sin(a),.039),.012,.012,4)
       }
    }
    if(end){
      tag(4);tube([x,h,z],[x,h+1.341,z],.054,.027,7);
      tag(14);grid(16,5,(u,v)=>[x-u*(.716-.124*v),h+.812+.468*v+.033*u,z+.048*d*u],true);
      tag(4);orb([x,h+1.34,z],.057,.095,.057,8,5);
    }
    if(j<8){
      aux(x,h,j/9,6);tag(4);box([x+.437,h,z],.875,.081,.088);
      for(let y of [1.7,1.791])box([x+.437,y,z],.875,.026,.051);
      tag(1);box([x+.437,.093,z],.874,.188,.43);aux(x,h,j/9,5)
    }
  }
  const arc=(a,w0=w)=>[x,h+w0*sin(a),w0*cos(a)];
  for(let d of [-1,1]){
     const u=d===1?0:PI;
     const inside=(a,r)=>arc(u+d*a,r);
     tag(4);thread(31,t=>inside(t*PI*.499,w-.176),.015,6);
     for(let n=0;n<7;n++){
       const a=n*PI/14;
       tag(4);tube(inside(a,w-.176),inside(a+PI/14,w-.028),.014,.017,5);
       if(end||j%2===0){
         tag(4);tube(inside(a,w-.028),inside(a+PI/14,w-.176),.014,.017,5)
       }
       if(j<8){
         aux(x,h,j/9,6);
         const rad=w+.041;
         const ga=(vx,t,down=.0)=>mad(inside((n+t)*PI/14,rad-down),X,vx*.873);
         const A=ga(0,0),B=ga(1,0),C=ga(1,1),D=ga(0,1);
         const a=ga(.5,.031,.027),b=ga(.978,.5),c=ga(.5,.968,.027),e=ga(.022,.5);
         const mid=ga(.5,.5,.042);
         tag(4);tube(A,B,.011,.014,5);
         if(n!==0){
            tag(4);tube(a,b,.013,.011,5);tube(b,c,.011,.013,5);
            tube(c,e,.013,.011,5);tube(e,a,.011,.013,5);
         }
         // Pierced Art Nouveau glazing. Transparent spaces are physical
         // apertures between the small, separately hinged metal leaves.
         if((n+j)%2===0||n===0||n===6){
            const coloring=n===0?3:n===6?13:11;
            tag(coloring);face(A,a,e);face(C,b,c);
            tag(n===6?11:13);face(a,B,b);face(D,e,c);
            if(n===0||n===6&&j%2===0){
               tag(n===6?13:11);face(a,b,c,e)
            }else{
               tag(4);tube(e,mid,.007,.009,4);tube(mid,b,.009,.007,4)
            }
         }else{
            if(n<=3||j%3===0){tag(13);face(a,b,mid,e);face(c,e,mid,b)}
            tag(4);tube(D,mid,.013,.009,4);tube(mid,B,.009,.013,4);
         }
         if(n===2||n===4||n===6){
           tag(j%2?2:4);orb(mid,.033,.042,.041,6,4)
         }
         aux(x,h,j/9,5);
       }
     }
     tag(4);tube(inside(.11,w-.084),[x,1.927,d*1.518],.024,.024,6);
  }
  for(const radius of [w-.031,w+.044]){
    tag(radius<w?1:4);thread(32,t=>arc(t*PI,radius),end?.092:.043,6)
  }
  for(let i=0;i<17;i++){
    const a=i*PI/16,p=arc(a);
    if(j<8&&(i%2===0||i===7||i===9)){
     aux(x,h,j/9,6);tag(i%4?4:1);box([x+.437,p[1],p[2]],.877,.049,i===8?.212:.064);aux(x,h,j/9,5)
    }
    if(end){
      tag(4);tube(arc(a,w-.058),arc(a,w-.308),.019,.018,5);
      if(i<16){tag(2);tube(arc(a,w-.308),arc(a+PI/16,w-.308),.032,.032,7)}
    }
  }
  if(end){
    tag(4);tube(arc(PI*.5,w-.16),[x,3.186,0],.026,.026,6);
    tag(4);tube([x-.089,3.267,0],[x+.089,3.267,0],.272,.272,32,true);
    tag(2);tube([x-.091,3.267,0],[x+.091,3.267,0],.226,.226,32,true);
    tag(4);for(let i=0;i<12;i++){
      let a=tau*i/12,b=a+PI*.5;
      tube([x-.096,3.267+.076*sin(a),.076*cos(a)],[x-.096,3.267+.182*sin(a+.51),.182*cos(a+.51)],.014,.008,5)
    }
    tag(4);orb([x-.108,3.267,0],.042,.049,.049,8,5)
  }
 }
 // The low bank becomes a tram-side street without hiding the nose.
 for(let j=0;j<5;j++){
   let x=-50.81+j*2.24,z=2.913+(j%2?.2:0.);
   turret(x,z,1.741,1.13+(j%2?.46:.113),0)
 }
 for(let d of [-1,1]){
    for(let j=0;j<35;j++){
       let x=-50.13+3.06*j;
       if((x>-.41&&x<18.61)||(x>-24.34&&x<-15.2)||(x>-44.7&&x<-28.3&&d>0.))continue;
       let z=d*1.273;
       aux(x,z,.317+.315*cos(j),d);
       tag(3);cyl([x,.437,z],.027,.874,.016,6);
       tag(4);cyl([x,.122,z],.067,.244,.031,9);
       tag(10);cyl([x,.894,z],.046,.146,.074,6);
       tag(4);cyl([x,.999,z],.098,.082,.013,6);
       tag(4);orb([x,1.062,z],.021,.036,.021,6,4);
       if(j%3===0){
          tag(4);tube([x,.767,z],[x+.324,.767,z],.009,.008,6);
          tag(j%2?2:3);face([x+.051,.76,z],[x+.297,.76,z],[x+.297,.413,z+d*.074],[x+.051,.438,z])
       }
    }
 }
 // folded horizon
 for(let side of [-1,1])for(let x=-50;x<53;x+=2+r()*3.6){
  if(x>-2&&x<20)continue;
  const z=side*(22+r()*2),h=(2.3+r()*11.8)*(side>0&&x>17?.36:1.),w=2+r()*2,hd=[x+.96,h,z-.371];
  aux(x,z,r(),side);
  let p=[x-w,-.04,z],q;
  for(let i=1;i<=9;i++){
    const a=i*tau/9+PI;
    q=[x+w*cos(a),-.12,z+w*sin(a)*.77];
    let u=lerp(p,hd,.45+r()*.4),v=lerp(q,hd,.64);
    tag(i%2?5:1);face(p,q,v,u);
    tag(0);face(u,v,hd);
    if(i%3===0){tag(4);tube(p,hd,.013,.008,4)}
    p=q;
  }
 }
 return m
}

const cityVS=`
 float ph=arrive(K.x,K.y,K.z);if(K.w==3.)ph*=mix(sm(15.61,17.2,T),1.,P.w);
 if(H.x==40.||H.x==41.){
    vec2 centre=vec2(K.x,K.y);
    p.xz=centre+rot(T*(.31+.163*H.y)+H.y*1.719)*(p.xz-centre);
 }
 if(H.x==6.||H.x==9.){
   float time=T*1.-23.61;
   float hand=abs(H.y);
   float second=floor(time)+sm(.811,1.,fract(time));
   float angle=hand==3.?second*TAU/60.:
               hand==1.?TAU*(.6+time/3600.):TAU*(5.6/12.+time/43200.);
   float spin=-sign(H.y)*angle;
   vec2 o=H.zw;
   if(H.x==6.){p.xy=rot(spin)*(p.xy-o)+o;n.xy=rot(spin)*n.xy;}
   else{p.zy=rot(spin)*(p.zy-o)+o;n.zy=rot(spin)*n.zy;}
 }
 if(H.x>=31.&&H.x<=36.){
    float progress=sm(.137,.938,ph+.036*cos(23.71*K.z+4.61*H.z));
    vec3 v=p-H.yzw;
    p=H.yzw+v*progress;
    float wind=.052*sin(3.181*T+K.x*3.53+H.z*4.61)+.081*cos(1.295*T+H.z*3.14);
    p.x+=v.y*wind*progress;
    p.z+=v.x*.072*sin(2.76*T+16.61*H.y)*progress;
    p.y-=.413*abs(v.x)*sin(PI*progress);
 }
 if(K.w>4.){
    ph=mix(sm(15.78+K.z*2.41,19.451+K.z*2.41,T)*(1.-sm(46.17,49.99,T)),P.x,P.w);
    float a=(1.-ph)*1.57;
    if(H.x==14.){
       float h=.81+2.47;
       float wind=sin(12.11*p.x+3.71*T)+.428*cos(T*6.491+17.06*p.x+4.12*p.y);
       float f=sm(.0,.623,K.x-p.x);
       p.y+=.054*wind*f;
       p.z+=f*.137*wind+.024*f;
       p.x+=.042*f*sin(T*3.79+p.y*11.78);
    }
    if(K.w==6.){
       // Bind the ends of every longitudinal panel to the adjacent
       // hoop. Their shared corners also coincide during the rise.
       float z=K.z+1./9.;
       float to=mix(sm(15.78+z*2.41,19.451+z*2.41,T)*(1.-sm(46.17,49.99,T)),P.x,P.w);
       float f=sat((A.x-K.x)/.873);
       vec2 v=rot(-a)*vec2(.0,p.y);
       vec2 next=rot(-1.57*(1.-to))*vec2(.0,p.y);
       p.xy=vec2(p.x,.0)+mix(v,next,f);
       ph=mix(ph,to,f);
    }else p.xy=rot(-a)*(p.xy-vec2(K.x,0.))+vec2(K.x,0.);
    p.y-=.161*(1.-ph);
    if(ph<.042)p.y-=.217*(1.-sm(.0,.042,ph));
 }else if(ph<.002){p=vec3(0.,-29.,0.);}
 else{
   float fold=(1.-ph)*1.57;
   float a=p.y;
   p.y=p.y*cos(fold)-.017*(1.-ph);
   // Apply a single hinge to every keyed vertex, including the return
   // faces and roof. Wall edges stay welded as a tower rises.
   float lean=sin(fold)*mix(.793,.481,sm(4.,11.,abs(K.y)));
   float sway=.057*sin(ph*PI)*cos(K.z*11.1);
   p.z+=a*lean*sign(K.y)*(abs(K.y)>16.88?-1.:1.);
   p.x=K.x+(p.x-K.x)*(.78+.22*ph)+a*sway;
   if(K.x>0.)p=afterFold(p,1.);
 }
 extra.w=A.y;extra.z=ph;if(abs(B.x)>.99)st=C.yx;
`;
const cityFS=`
 if(extra.z<.002)discard;
 float k=floor(info.x+.5),g=fiber(wp)-.5;
 N=faceN(wp,V);
 vec3 base=mix(milk,ivory,fract(extra.x*14.21)*.71);
 vec3 spec=vec3(.021);float rough=.637;
 vec3 candle=vec3(0.);
 float oc=.681+.307*sm(.013,1.54,extra.w);
 oc*=.81+.19*extra.z;
 if(k==1.)base=ivory;
 if(k==2.){base=vermilion;spec=vec3(.044);rough=.53;}
 if(k==3.)base=mix(ink,vec3(.105,.167,.18),.68);
 if(k==4.){base=bronze*.54;spec=bronze;rough=.346;}
 if(k==5.)base=ivory*.68;
 if(k==6.)base=ink;
 if(k>=31.&&k<=36.){
   float crease=sm(.032,.002,abs(st.y-.129));
   float vein=.21+.23*cos(31.41*extra.x+3.59*extra.w);
   if(k==31.)base=vec3(.688,.023,.011);
   if(k==32.)base=vec3(.024,.108,.12);
   if(k==33.)base=milk;
   if(k==34.)base=vec3(.918,.49,.104);
   if(k==35.){base=bronze*.661;spec=bronze;rough=.346;}
   if(k==36.)base=vec3(.926,.139,.023);
   base=mix(base,bronze,.128*crease);
   oc*=.877+vein;
   candle=base*vec3(.163,.084,.047)*sat(-dot(N,lightDir));
 }
 if(k==12.){
   // Locked to the cut shapes. Printed scallops stretch with the paper.
   float fl=info.y;
   vec2 p=st*vec2(max(4.,info.z*6.48),max(1.,info.w*9.));
   float g=length(fwidth(p));
   float row=floor(p.y);
   float u=fract(p.x+.5*row)-.5;
   float v=fract(p.y)-.221*sq(u*2.);
   float seam=lines(v,.043);
   float groove=lines(p.x+row*.5+.5,.042);
   float tone=fract(row*.177+floor(p.x+row*.5)*.29);
   float top=sm(.041,.002,abs(v-.887));
   float shade=sm(.827,.343,g)*(.06*tone+.051*v-.131*seam-.119*groove+.034*top);
   base=fl==1.?vec3(.793,.694,.534):fl==2.?vec3(.556,.023,.008):fl==3.?vec3(.042,.113,.133):bronze*.662;
   base*=.981+shade;
   rough=fl==4.?.361:.563;
   spec=fl==4.?bronze:vec3(.048,.046,.038);
   spec+=bronze*(.039*groove+.033*seam);
 }
 if(k==40.){base=bronze*.513;spec=bronze;rough=.232;}
 if(k==41.){base=vermilion;spec=vec3(.122);rough=.179;}
 if(k==7.&&abs(N.y)<.88){
   vec2 uv=st*vec2(max(floor(info.w*1.69),2.),info.z);
   vec2 fp=fract(uv)-.5;
   float w=length(fwidth(uv));
   float i=sm(.72,.18,w);
   float arch=max(abs(fp.x)*1.36,max(-fp.y*.929,length(vec2(fp.x*1.36,max(0.,fp.y-.067))*vec2(1.,1.32))));
   float white=sm(.34-.411*w,.34+.422*w,arch);
   float lintel=sm(.294-.4*w,.294+.46*w,arch);
   float slit=lines(uv.x+.5,.028)+lines(uv.y+.276,.026);
   vec3 pane=mix(vec3(.063,.042,.033),vec3(.65,.318,.072),.07+.216*sm(.53,.75,fract((floor(uv.y)+floor(uv.x)*9.)*.317+.96*info.y)));
   float roomHash=fract(.79*floor(uv.y)+.4*floor(uv.x)+info.y*10.237);
   float evening=sm(.61,.886,roomHash);
   float recess=sm(.387,.063,arch);
   float refl=sm(-.42,.716,reflect(-V,N).y+.23*fp.x);
   float fan=sm(.197,.344,fp.y)*lines(atan(fp.y-.103,fp.x)*1.91,.081);
   pane=mix(pane,vec3(.012,.039,.067)+vec3(.119,.173,.19)*refl,.68);
   pane+=vec3(.713,.354,.127)*evening*(.11+.36*recess);
   pane=mix(pane,ivory*.67,sat(slit+.71*fan)*.763);
   candle=vec3(.49,.214,.051)*evening*(1.-lintel)*i*(1.-.8*sat(slit))*(.14+.57*recess);
   float crown=sm(.041,.0,abs(arch-.382))*sm(.213,.336,fp.y);
   base*=1.-.214*i*crown;
   // Staggered blinds and brass mullions. The top quarter of each
   // pane is a radiating fanlight, like the one on the station gable.
   float rail=sm(.047,.009,abs(fp.y-.086));
   float lattice=lines(uv.x*4.,.039)*sm(.176,.066,fp.y);
   float perspectiveShift=dot(V,abs(N.z)>.66?xx:zz);
   float parallax=fp.x+.226*perspectiveShift;
   float blind=sm(.084,.271,abs(parallax)+.044*sin(5.*fp.y));
   float panel=sm(.116,.069,fp.y)*blind;
   float pole=sm(.016,.003,abs(parallax))*.736;
   float bulb=length(vec2(parallax,fp.y-.013));
   float spot=sm(.121,.019,bulb);
   float gleam=sm(.3,.9,reflect(-V,N).y);
   pane*=1.+.092*gleam+.139*panel*cos(112.93*parallax);
   vec3 tape=mix(vec3(.226,.083,.011),vec3(.836,.411,.167),evening);
   pane=mix(pane,tape,.24*panel);
   pane=mix(pane,vec3(.069,.044,.019),pole*sm(.0,.043,fp.y));
   pane=mix(pane,bronze*.91,sat(.73*rail+.311*lattice));
   candle+=vec3(1.214,.587,.124)*spot*evening*(1.-lintel)*i;
   candle*=1.-sat(rail+lattice)*.5;
   float bevel=sm(.044,.012,abs(arch-.369));
   float stone=lines(atan(fp.y-.102,fp.x)*2.865,.061)*sm(.123,.217,fp.y)*bevel;
   vec3 plaster=mix(milk,vec3(.544,.407,.261),sm(.421,.85,info.y)*.637);
   base=mix(base,plaster,.381);
   base*=1.-i*(.176*stone+.087*bevel);
   vec3 frame=mix(pane,bronze*.85,lintel);
   base=mix(base*.847,mix(frame,base,white),i);
   base*=1.-.26*lines(uv.y,.029)-.092*lines(uv.x,.019);
   spec+=.138*(1.-white)*i;
   oc*=.88+.1*sm(1.,.74,fract(uv.y));
 }
 if(k==8.){base=milk;rough=.73;}
 if(k==6.||k==9.)base=abs(info.y)==3.?vermilion:ink;
 if(k==10.)base=ivory;
 if(k==11.||k==13.){
    // Laminated tracing paper lit from outside the shed.
    float paper=sm(.871,.273,g+.41);
    vec3 glaze=k==11.?vec3(.031,.181,.212):vec3(.731,.583,.316);
    float shade=sm(.1,.81,sat(dot(-V,yy)));
    base=glaze*(.78+.27*paper);
    rough=.229;spec=mix(vec3(.073,.109,.12),vec3(.129,.089,.032),k-11.>.5?.625:.0);
    float warm=k==11.?.137:.496;
    candle=(glaze+vec3(.103,.089,.061))*warm*(.849+.444*shade);
    candle+=vec3(.027,.038,.049)*sm(.66,.211,abs(reflect(-V,N).y));
 }
 if(k==14.){
    vec2 q=st;
    vec2 v=q-vec2(.53,.516);
    float h=length(v);
    float cut=sm(.03,.011,abs(abs(v.x)-.73*abs(v.y)))*sm(.241,.189,h);
    float ring=sm(.025,.0,abs(h-.296));
    float gilt=max(max(ring,cut),sm(.052,.025,min(min(q.x,q.y),min(1.-q.x,1.-q.y))));
    base=mix(vec3(.589,.009,.003),bronze*.87,gilt);
    spec=mix(vec3(.041),bronze,gilt);rough=.446;
    candle=vec3(.067,.007,.0);
 }
 
 col=printLight(base*(1.+g*sm(30.,5.,dist)*.17),wp,N,V,spec,rough,oc);
 col+=candle;
 if(k==10.)col+=vec3(2.412,1.22,.233);
`;
// Each bird consists of a pleated keel, a reversed head fold, and two
// pinched wing panels. The moving crease is their hinge, not a scale factor.
const courier=t=>Bay.chain([
 [7.8,-17.7,1.7,.33],[10.33,-10.93,2.371,.71],[11.64,-6.28,2.381,.9],
 [12.69,-3.36,2.117,.955],[13.36,-1.49,2.048,1.045],[14.03,.041,1.818,.962],
 [14.69,1.066,1.968,.731],[15.94,2.359,2.212,-.167],[17.8,3.131,2.023,-.263],
 [18.97,3.843,1.996,.172],[20.3,5.793,2.01,.163],[21.48,7.97,2.12,-.126],
 [22.6,11.89,3.131,-.716],[25.7,14.87,6.484,-2.21],
 [28.32,11.434,3.151,-.63],[30.7,9.446,2.364,-.146],[31.72,10.614,1.803,.198],[32.49,11.251,1.146,.369],
 [33.37,13.871,-1.141,1.863],[34.307,14.453,-2.146,4.167],[35.62,12.639,.64,4.21],
 [36.867,10.772,2.974,2.763],[37.684,10.639,3.842,1.47],[39.52,12.768,4.61,.129],[41.72,13.652,6.373,.687],[44,14.8,9.1,.81]
],t);
function aerostat(s){
 const m=mesh(),{grid,cyl,tube,tag,torus,thread,orb,box,face}=m;
 const sectors=16;
 const section=v=>Bay.chain([[0,.176,-1.23],[.12,.222,-1.086],[.27,.524,-.774],[.463,.866,-.321],[.647,.967,.139],[.79,.859,.521],[.927,.559,.846],[1,.291,.942]],v);
 function skin(j,t,v,offset=0){
    const angle=tau*(j+t)/sectors;
    const [w,y]=section(v);
    let b=w*(.953+.064*sin(PI*t));
    return pol(b+offset,angle,y)
 }
 for(let j=0;j<sectors;j++){
    tag(1,j);
    grid(8,24,(u,v)=>skin(j,u,v),true);
    tag(4);thread(29,t=>skin(j,0,t,.009),.009,5);
    // Gold bands across the creased balloon and hanging scallops.
    for(let v of [.076,.162,.784,.918]){
       tag(4);grid(9,1,(t,u)=>skin(j,t,v+u*.019,.012),true)
    }
    tag(2);
    grid(10,3,(t,v)=>skin(j,t,.598+.109*v-.049*sin(t*PI),.014),true);
    tag(4);
    for(let level of [.598,.707]){
       thread(12,t=>skin(j,t,level-.049*sin(PI*t),.021),.009,5)
    }
    const o=skin(j,.5,.604,.024);
    tag(4);
    for(let k=0;k<8;k++){
       const a=k*PI/4+.031,l=k%2?.045:.083;
       const endpoint=skin(j,.5+sin(a)*l*2.69,.604+cos(a)*l*.464,.028);
       tube(o,endpoint,.013,.0031,4)
    }
    if(j%2===0){
       tag(4);
       const a=j/sectors*tau;
       const pin=skin(j,0,.4,.013);
       let b=pol(.207,a,-1.43);
       tube(pin,b,.006,.006,5);
       let c=pol(.189,a,-1.666);
       tube(b,c,.007,.007,4);
       tag(5);orb(pin,.024,.039,.024,6,5);
       for(let d of [-1,1]){
          const corner=skin(j,.5+.407*d,.384,.013);
          const hi=skin(j,.5,.514,.014),lo=skin(j,.5,.273,.019);
          tag(5);face(lo,hi,corner);
          tag(4);tube(hi,corner,.006,.006,5);tube(corner,lo,.006,.004,5);
       }
    }
 }
 for(let [y,r] of [[.938,.301],[-1.208,.179],[-1.396,.223],[-1.471,.207],[-1.656,.212],[-1.927,.166]]){
    tag(4);torus([0,y,0],r,.018,36,5)
 }
 tag(5);cyl([0,.953,0],.301,.078,.16,22);
 tag(4);cyl([0,1.102,0],.077,.291,.023,12);
 tag(5);orb([0,1.19,0],.083,.076,.083,10,7);
 tag(4);cyl([0,1.317,0],.028,.221,.0,9);
 tag(3);cyl([0,-1.201,0],.148,.127,.145,12);
 tag(6);orb([0,-1.29,0],.089,.113,.089,10,7);
 tag(3);cyl([0,-1.791,0],.161,.269,.217,16);
 tag(4);
 for(let i=0;i<21;i++){
    const a=i*tau/21;
    tube(pol(.163,a,-1.921),pol(.212,a+.084,-1.665),.008,.008,4);
 }
 for(let j=0;j<4;j++){
    const a=tau*j/4;
    tag(5);orb(pol(.197,a,-1.774),.037,.062,.037,8,6)
 }
 tag(4);torus([0,-1.839,0],.183,.013,27,4);
 tag(4);torus([0,-1.729,0],.206,.009,24,4);
 return s.solid(m,`
   float i=float(gl_InstanceID);
   float t=T;
   float w=i<.5?.806:i<1.5?.839:.708;
   float phase=i<.5?ttBalloon(t,20.21,21.92,42.1,48.68):ttBalloon(t,17.71,20.7,41.2,48.5);
   vec2 origin=i<.5?vec2(-25.569,2.579):i<1.5?vec2(-7.77,-4.453):vec2(-13.524,4.128);
   float dt=clamp(t-21.48,-.49,12.4);
   float drift=1.-sm(37.,46.,t);
   float rise=i<.5?max(.0,1.174+1.542*dt):i<1.5?3.661+.57*dt:4.721+.77*dt;
   rise=mix(rise*drift,rise,P.w);
   float q=phase;
   float height=mix(.071,1.,sm(.0,.713,q));
   p.xz*=w*sm(.0,.728,q);
   p.y=(p.y+1.926)*height*w;
   p.y-=.29*(1.-q);
   p.y+=.398*sin(3.14159*q)*abs(p.z);
   p.xz=rot(.22*T+.915*i)*p.xz;
   p.yz=rot(.098*cos(1.713*T+1.716*i))*p.yz;
   p.xz+=origin+vec2(.378*sin(T*.639+1.361*i),.291*sin(.837*T+i*1.661))*q;
   p.y+=mix(.0,rise,sm(.23,1.,q))+.126*q*sin(T*1.84+1.546*i);
   extra=vec4(A,q);info.z=i;
   if(q<.002)p=vec3(0.,-28.,0.);
 `,`
   if(extra.w<.003)discard;
   vec3 a=vec3(.031,.128,.141),b=vec3(.019,.052,.091),wine=vec3(.613,.031,.006);
   float k=info.x;
   vec3 c=info.z<.5?mix(a,b,mod(info.y,2.)):info.z<1.5?mix(wine,ivory,mod(info.y,2.)):mix(ivory,bronze,mod(info.y,2.));
   if(k==2.)c=info.z<.5?wine:a;
   if(k==3.)c=vec3(.136,.041,.025);
   if(k==4.)c=bronze*.724;
   if(k==5.)c=info.z<.5?vermilion:a;
   if(k==6.)c=ivory;
   if(k==1.){
      float fold=.866+.134*sin(st.x*PI);
      float woven=lines(st.x*21.,.133)*.086;
      c*=fold-woven+.146*(fiber(1.21*extra.xyz)-.5);
      if(st.y<.151)c=mix(c,wine,.763);
      if(st.y>.925)c=wine;
   }
   vec3 chair=k==4.?bronze:vec3(.027);
   N=faceN(wp,V);
   col=printLight(c,wp,N,V,chair,k==4.?.342:.648,.963);
   col+=c*.232*sat(-dot(N,lightDir));
   col+=vec3(2.583,1.22,.221)*exp(-11.3*abs(extra.y+1.283))*.261;
   if(k==6.)col+=vec3(4.67,1.89,.138);
 `,{v:`
    float ttBalloon(float t,float a,float b,float c,float d){
       return mix(sm(a,b,t)*(1.-sm(c,d,t)),sm(.21,.93,P.x)*sm(a,b,t),P.w);
    }
 `})
}
function swifts(s){
 const m=mesh(),{tag,face,tube,orb,torus}=m;
 // Hat-shaped body. The inner reverse folds of the neck and tail meet
 // on the spine. Long wing edges hinge around the line at y=.051.
 const back=[.017,.181,0],point=[.115,.084,0],aft=[-.174,.088,0];
 const head=[.347,.318,0],fore=[.412,.317,0],beak=[.534,.209,0];
 const throat=[.363,.252,.0],bow=[.154,.019,0],keel=[.003,-.136,0],tuck=[-.135,-.016,.0];
 const fin=[-.61,.277,0],tail=[-.37,.157,.0];
 for(let d of [-1,1]){
    const chin=[.363,.281,d*.024],crown=[.392,.323,d*.017];
    const nape=[.338,.312,d*.018],v=[.253,.169,d*.032],g=[.193,.153,d*.022];
    const root=[.122,.051,d*.073],hip=[-.153,.051,d*.073],chest=[.083,-.049,d*.062],base=[-.054,-.056,d*.071];
    tag(1);face(root,chest,bow);face(keel,chest,bow);
    tag(0);face(root,hip,back);face(back,point,root);face(back,hip,aft);
    tag(1);face(hip,tuck,base);face(tuck,base,keel);
    tag(3);face(hip,root,chest,base);face(base,chest,keel);
    // The neck is folded back on itself and has a small golden ruff.
    tag(1);face(root,g,nape);face(root,nape,v);face(v,root,bow);face(v,nape,chin);face(chin,v,bow);
    tag(3);face(chin,throat,bow);
    tag(0);face(root,point,g);face(point,nape,g);face(nape,point,head);
    tag(2);face(v,nape,lerp(chin,nape,.63));face(chin,throat,beak);
    tag(1);face(nape,head,crown);face(nape,crown,chin);
    tag(0);face(crown,fore,head);face(crown,fore,beak);
    tag(2);face(crown,chin,beak);
    tag(3);tube(chin,beak,.004,.0003,5);
    tag(2);tube(chest,bow,.003,.002,5);tube(point,head,.004,.002,5);
    tube(root,back,.004,.003,6);tube(hip,back,.0037,.0026,6);
    const eye=[.3674,.304,d*.022];
    tag(4);orb(eye,.0094,.0094,.0061,12,7);
    tag(2);torus(eye,.0107,.00191,12,4,[X,Z,Y]);
    tag(5);orb([.369,.308,.0274*d],.00221,.0023,.0019,6,4);
    // Pleated tail, scored in gold.
    const blade=[-.217,.113,d*.034],rootTail=[-.192,.011,d*.012],corner=[-.345,.109,d*.031];
    tag(1);face(hip,blade,aft);face(blade,tail,aft);face(blade,fin,tail);
    tag(0);face(hip,blade,fin);
    tag(1);face(hip,fin,corner);face(corner,rootTail,hip);face(tuck,hip,rootTail);
    tag(3);face(rootTail,fin,corner);face(tuck,rootTail,fin);
    tag(2);tube(hip,fin,.0047,.001,5);tube(blade,fin,.0037,.001,5);
    // A valley pleat and a return fold underneath each flight surface.
    const tip=[-.134,.137,d*.821],lead=[.052,.085,d*.475],aftWing=[-.327,.042,d*.347];
    const joint=[-.051,.114,d*.422],rim=[-.244,.068,d*.513];
    const knuckle=[-.113,.034,d*.326],mid=[-.015,.051,d*.073];
    tag(1,1);face(root,mid,joint);face(root,joint,lead);face(lead,joint,tip);
    tag(0,1);face(mid,joint,knuckle);face(knuckle,joint,tip);
    tag(3,1);face(hip,mid,knuckle);face(hip,knuckle,aftWing);
    tag(1,1);face(knuckle,tip,rim);face(knuckle,rim,aftWing);
    tag(2,1);tube(tip,lead,.003,.0042,5);tube(lead,root,.0042,.0071,5);
    tube(tip,rim,.0024,.0047,5);tube(rim,aftWing,.0047,.0058,5);
    tube(aftWing,hip,.0058,.0032,5);tube(tip,joint,.001,.0032,5);tube(joint,mid,.0032,.0021,5);
    tube(mid,knuckle,.0024,.0021,5);tube(knuckle,tip,.0021,.0017,5);
    // Narrow lifted strips along the trailing edge.
    for(let k=0;k<3;k++){
      const a=lerp(knuckle,rim,.19+k*.188),b=lerp(knuckle,rim,.26+k*.188),c=lerp(knuckle,aftWing,.24+k*.218);
      tag(k===0?0:2,1);face(mad(a,Y,.001),mad(b,Y,.002),mad(c,Y,.002));
    }
 }
 return s.solid(m,`
   float i=float(gl_InstanceID);
   vec4 h=four(vec2(12.5,i+.5));
   float tm=T+i*.632;
   float a=tm*5.67+h.x*3.;
   float flap=.413+.716*sin(a)+.12*sin(a*2.24);
   if(i<.5){
     a=4.16*T+.38;
     flap=.26+.67*sin(a)+.19*sin(3.17*T);
     float glide=sm(15.4,16.71,T)*sm(19.15,17.82,T);
     flap=mix(flap,.219+.161*sin(a*.69),glide*.697);
   }
   extra.xyz=A;
   if(H.y>.5){
      float r=max(.0,abs(A.z)-.073);
      float d=sign(A.z);
      float outer=sm(.197,.754,r);
      float theta=flap*(1.-.079*outer)-.181*outer*cos(a);
      vec2 q=rot(-theta)*vec2(A.y-.051,r);
      p.y=.051+q.x;
      p.z=d*(.073+q.y);
      p.x+=r*.073*cos(a);
   }
   p*=i<.5?.872:.362+.563*h.w;
   if(i<.5){
     p.xy=rot(du.x+.046*sin(a-.4))*p.xy;
     p.yz=rot(du.y+.066*sin(T*1.57))*p.yz;
     p.xz=rot(eu.w)*p.xz;
     p+=eu.xyz;p.y+=.057*sin(a+2.6);
   }else{
     // A pair of staggered lines keeps the flock above the roof ridge.
     float x=-35.+(T-14.)*(2.32+h.y*.38)+3.3*h.z-i*.619;
     float z=(.223+.234*i)*sign(mod(i,2.)-.39)+.872*cos(tm*.612);
     float y=2.617+h.x*2.96+sin(tm*1.61)*.183;
     y+=2.58*sm(13.56,17.91,T)+1.36*sm(15.,18.86,T);
     float cut=sm(-3.16,4.63,x)*sm(20.,13.4,x);
     z*=.68+.32*cut;
     p.xy=rot(.037+.093*sin(1.922*T+i))*p.xy;
     p.xz=rot(atan(-.781*sin(tm*.612),2.32+.38*h.y))*p.xz;
     p+=vec3(x,y,z);
   }
   info.z=i;
   p.y-=9.*sm(10.62,7.91,T)-11.*sm(39.,45.,T);
 `,`
   bool hero=info.z<.5;
   float k=info.x;
   float gilt=k==2.?1.:.0;
   vec3 a=k<.5?milk:k<1.5?vermilion:k==2.?bronze*.713:k==3.?vec3(.379,.007,.003):k==4.?ink:milk;
   if(hero&&k==0.)a=vec3(.956,.174,.015);
   if(!hero&&k==1.&&mod(info.z,4.)<1.5)a=ivory;
   // Repeating waves stamped into the moving sheet, in paper space.
   if(hero&&k<4.&&gilt<.5){
       vec2 q=vec2(extra.x+.191*abs(extra.z),abs(extra.z))/.089;
       float level=floor(2.*q.y);
       vec2 f=vec2(fract(q.x+level*.5)-.5,q.y-level*.5+.063);
       float v=length(f);
       float lip=sm(.033,.0,abs(.497-v))+.64*sm(.026,.0,abs(.391-v))+.317*sm(.02,.0,abs(.298-v));
       float end=sm(.167,.511,abs(extra.z));
       float collar=sm(.117,.271,extra.x)*sm(.331,.279,extra.x);
       float edge=sm(.007,.0,abs(extra.y-1.25*extra.x+.107))*collar;
       float fleck=.37+.54*v2(q*1.56);
       float pattern=sat(lip*end*fleck+edge);
       a=mix(a,bronze*.881,pattern);
       gilt+=pattern;
   }
   float tex=vl(extra.xyz*142.);
   vec3 n=faceN(wp,V);
   col=printLight(a*(.929+.141*tex),wp,n,V,mix(vec3(.033),bronze,gilt),.51-.22*gilt,.91);
   if(hero&&k<4.)col+=vec3(.146,.014,.001)+gilt*vec3(.049,.044,.003);
   if(k==4.)col=vec3(.014,.007,.001);
   if(k==5.)col=vec3(1.2,.981,.579);
 `)
}
const cameras=[
 [[0,-51.7,5.94,5.39,-52.82,0,-.284,48,-.19],[1.6,-47.46,2.47,3.97,-48.51,0,.048,38,-.15],[3.8,-39.17,2.21,3.49,-40.49,.014,-.12,34,-.073],[6.8,-35.42,1.68,3.42,-38.88,.621,0,32,0],[9.15,-35.11,1.041,3.42,-38.81,.729,0,29,.034]],
 // relative to front bogie
 [[9.15,1.6,.57,.761,-.17,.63,.08,46,.041],[12.8,2.5,1.64,2.07,-1.09,.729,-.298,45,.008],[16,2.28,2.33,3.1,-1.952,.853,-1.,44,-.065]],
 [[16,-5.1,2.26,-.221,2.2,1.46,.03,61,-.08],[18.9,-1.08,1.94,.791,2.82,1.986,0,53,.013],[21.48,4.99,1.022,.133,9.88,2.183,-.01,67,.064]],
 [[21.48,-34.,6.12,1.81,-24.87,2.64,-2.63,47,-.052],[25.6,-29.94,12.82,5.74,-24.17,3.251,-2.421,42,.019],[30.7,-14.4,22.7,13.91,-19.19,1.44,-1.83,46,.056]],
 [[30.7,-2.51,1.991,.066,7.641,.448,-.047,55,-.026],[31.4,-1.026,2.137,.154,7.637,.141,.0,56,.017],[32.05,2.517,2.974,.076,10.13,-1.197,.133,60,.029],[33.,7.433,4.543,-.069,14.79,-3.467,-.171,67,-.071]],
 [[33.,6.01,7.9,33.58,12.05,-2.3,0,51,-.036],[33.77,3.17,9.81,38.23,17.75,1.96,0,50.4,-.049],[34.49,2.1,9.53,40.54,19.23,5.67,0,50.3,-.018],[35.21,5.47,8.49,35.46,15.13,3.64,0,49,.02],[36.51,8.49,6.58,22.41,8.79,-1.31,0,46,.024],[37.55,6.62,3.761,14.53,7.77,.419,0,44,.027]],
 [[37.55,7.14,-2.47,6.14,2.26,.192,0,42,-.045],[40.96,9.02,-1.07,8.73,7.22,.419,-.36,39,.046],[44.37,13.71,2.252,9.55,14.78,.271,-.7,37,.051]],
 [[44.37,14.35,4.81,-6.44,20.31,1.198,.154,47,.051],[46.3,14.68,12.81,-11.31,22.71,1.51,1.31,46,.014],[49.,33.41,35.51,-19.72,13.93,.54,.223,46,-.024],[52.4,14.27,86.57,-42.761,3.41,.022,0,47,-.032],[55.,9.17,95.67,-48.19,1.86,0,0,47,-.042]]
];
function build(ctx){
 const s=Bay.stage(ctx,linen,4096),sky=s.background(skyline),lens=Darkroom.lens(ctx);
 const nib=wetNib(s),land=s.solid(sheet(),landVS,landFS),tram=s.solid(express(),locoVS,locoFS,{f:roomViews}),urban=s.solid(metropolis(),cityVS,cityFS),birds=swifts(s),balloons=aerostat(s);
 return (state,base)=>{
  const t=Math.round(state.T*1e6)*1e-6,pose=Bay.shot(cameras,t),x=trackX(t);
  if(t>=9.15&&t<21.48||t>=30.7&&t<33){pose[0]+=x;pose[3]+=x}
  if(state.P[3]>.5&&t>=46.12){
     const q=1.-state.P[1];
     const slope=sin(PI*q),rise=slope*15.22;
     pose.splice(0,8,23.1+4.13*q,72.74+rise,75.92+8.76*q,
                 2.41-3.42*slope+6.224*q,2.43+.463*rise,0,46.1,-.031);
  }
  const chase=smooth(10.29,13.45,t)*smooth(15.73,14.46,t);
  pose[4]+=.314*chase;
  pose[0]-=.223*chase;pose[3]+=.319*chase;
  pose[6]+=.27*chase;
  let w=Bay.chain([[0,8],[6,5.3],[11,5.7],[16,9.5],[21.5,16.4],[27,25],[31,25],[34.34,42],[37,22.5],[42,18.93],[45,16.03],[51,55],[55,64]],t)[0];
  if(state.P[3]>.5&&t>=46.12)w=75;
  let focus=pose.slice(3,6);focus[1]*=.6;
  const u=s.uniforms(state,pose,[-.614,.819,-.542],focus,w,w,w*2.8);
  const tip=Bay.chain([[0,-55.31],[2.3,-44.54],[4.9,-31.7],[10,-25.64],[20,-8.26],[26,2.12],[30,18],[36,34.21],[44,53.1],[50,57.14],[55,58]],t)[0];
  let bird=courier(t);
  const mark=q=>add(courier(q),[trackX(q),0,0]);
  const delta=sub(mark(t+.086),mark(t-.086));
  const yaw=q=>{let v=sub(mark(q+.169),mark(q-.169));return Math.atan2(v[2],v[0])};
  const bank=max(-.478,min(.478,(yaw(t+.263)-yaw(t-.263))*.88));
  u.eu=[x+bird[0],bird[1],bird[2],Math.atan2(delta[2],delta[0])];
  u.du=[Math.atan2(delta[1],Math.hypot(delta[0],delta[2])),bank,0,0];
  u.cu=[x,tip,0,w/2050];u.nearZ=.053+.4*smooth(45.,50.7,t);
  // On the workbench the visitor may take the bridge apart at any
  // point. Its mechanical interlock first shunts the train onto a bank.
  // The following carriages then rise on that same page, wheels on rails.
  if(state.P[3]>.5&&x>-.914){
     const [build,travel,land]=state.P;
     const far=t>=44.37;
     const position=far?max(30.613,x):min(-.953,x);
     u.P=[build,min(1,travel/.683),land,1];
     u.cu[0]=mix(position,x,smooth(.683,1.,travel));
     if(far)u.cu[2]=1;
  }
  const draw=o=>{
    if(t>4.28&&t<52.29||state.P[3])tram(o);
    if(t>6.43&&t<53||state.P[3])urban(o);
    if(t>9.1&&t<43.89)birds(o,14);
    if(t>17.57&&t<48.74||state.P[3])balloons(o,3);
    land(o)
  };
  s.shadow(u,base,draw);lens.start(base);s.opaque();draw(u);
  const g=s.gl;
  g.depthMask(false);g.depthFunc(g.LEQUAL);g.depthRange(1,1);
  sky(u);
  g.depthRange(0,1);g.depthFunc(g.LESS);
  if(t<3.691){s.alpha(false);nib(u)}
  s.reset();
  let aperture=t<9.15?.0123:t<16?.0074:t<21.48?.0043:t<30.7?.0081:t<33?.0054:t<37.55?.0076:t<44.37?.0092:.011*max(.01,1.-smooth(48.,52.,t));
  let focusDistance=Bay.len(Bay.sub(u.eye,u.aim));
  if(t>=30.7&&t<33.){
    const plane=Bay.dot(Bay.sub(u.eu,u.eye),u.cam.slice(6,9));
    const weight=smooth(31.17,32.73,t);
    focusDistance=mix(focusDistance,max(1.,plane),.951*weight);
    aperture*=1.-.56*weight;
  }
  if(t>=21.48&&t<26.52){
    const plane=Bay.dot(Bay.sub([-26.6,6.484,-2.84],u.eye),u.cam.slice(6,9));
    const weight=1.-smooth(23.93,26.52,t);
    focusDistance=mix(focusDistance,max(1.,plane),.633*weight);
    aperture*=1.-.521*weight;
  }
  if(t>=22.171&&t<29.266){
    const focus=smooth(22.171,24.763,t)*smooth(28.52,26.37,t);
    const balloon=[-25.569+.378*sin(t*.639),2.74+1.542*(t-21.48),2.579+.291*sin(t*.837)];
    const dist=Bay.dot(Bay.sub(balloon,u.eye),u.cam.slice(6,9));
    focusDistance=mix(focusDistance,max(1.,dist),.953*focus);
    aperture*=1.-.184*focus;
  }
  if(chase>0){
    const plane=Bay.dot(Bay.sub(u.eu,u.eye),u.cam.slice(6,9));
    focusDistance=mix(focusDistance,max(1.,plane),.893*chase*smooth(11.97,13.924,t));
    aperture*=1.-.41*chase;
  }
  lens.print(base,u,aperture,focusDistance,1.,1.5);
  return [.751,.064,.56,1.13]
 }
}
return {build,express,metropolis,trackX,cameras}
})();
Atelier.rooms[3]={build:AtlasII.build,name:'折纸文明',defaults:[1,1,1,0],grade:[.9,.09,.42,1.04]};
