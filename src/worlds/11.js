/* Helios · a mechanical orrery that draws its own light. */
'use strict';
const Helios=(()=>{
const {cos,sin,PI,tau,rand,pol,mesh,add,sub,mul,mad,mix,lerp,sat,smooth,ry,unit,cross,dot,basis,ax,X,Y,Z,O}=Bay;
const {max,min,abs,pow,sqrt,exp,floor}=Math;
const xy=[X,Z,Y],yz=[Y,X,Z];
const polar=(r,a,z=0)=>[cos(a)*r,sin(a)*r,z];
function axes(a){
 const u=polar(1,a),v=polar(1,a+PI*.5);return [u,v,Z]
}
function pin(m,p,r,h=0,a=0){
 const o=mad(p,Z,h);
 m.tag(5);m.tube(p,mad(o,Z,r*.134),r*1.19,r*1.19,8,true);
 m.tag(1);m.tube(mad(o,Z,r*.131),mad(o,Z,r*.38),r,r*.91,6,true);
 m.tag(6);m.box(mad(o,Z,r*.383),r*1.4,.287*r,.039*r,a);
}
function rim(m,o,r,width,d,material,n=64,az=0,span=tau){
 const {tag,grid,face}=m,a=r-width*.5,b=r+width*.5,c=d*.5;
 for(let s of [-1,1]){
   tag(material);
   grid(n,1,(u,v)=>[add(o,polar(mix(a,b,v),az+span*u,c*s)),mul(Z,s)]);
   const rad=s<0?a:b;
   grid(n,1,(u,v)=>[add(o,polar(rad,az+span*u,c*(v*2-1))),polar(s,az+span*u)]);
 }
 if(span<tau)for(let angle of [az,az+span]){
   face(add(o,polar(a,angle,c)),add(o,polar(a,angle,-c)),add(o,polar(b,angle,-c)),add(o,polar(b,angle,c)))
 }
}
// Common 30 mm module on the three 36-tooth pinions and the 52-tooth
// driving wheel. Coordinates below are in units of the pitch radius.
function hob(m,count){
 const {tag,face}=m;
 const step=tau/count;
 const phi=20*PI/180,base=cos(phi),mod=2/count,root=1-1.25*mod,top=1+mod;
 const flank=r=>{
   const a=Math.acos(min(1,base/r));
   return .242*step+Math.tan(phi)-phi-(Math.tan(a)-a);
 };
 const points=[];
 for(let i=0;i<count;i++){
   const ang=i*step,u=max(root+.001,base);
   points.push([ang-.5*step,root],[ang-flank(u)-.035*step,root]);
   for(let j=0;j<=4;j++){
     const r=mix(u,top,j*.25);
     points.push([ang-flank(r),r])
   }
   points.push([ang+flank(top),top]);
   for(let j=3;j>=0;j--){
     const r=mix(u,top,j*.25);
     points.push([ang+flank(r),r])
   }
   points.push([ang+flank(u)+.035*step,root])
 }
 const z=.077,c=.0052;
 for(let i=0;i<points.length;i++){
   const [a,ra]=points[i],[b,rb]=points[(i+1)%points.length];
   const p=(h,e=0)=>polar(ra-e,a,h),q=(h,e=0)=>polar(rb-e,b,h);
   tag(3);
   face(p(-z),q(-z),q(z),p(z));
   const toe=ra>1.&&rb>1.;
   tag(toe?3:1);
   face(p(z),q(z),q(z+c,c),p(z+c,c));
   tag(3);
   face(p(z+c,c),q(z+c,c),polar(.897,b,z+c),polar(.897,a,z+c),Z);
   face(p(-z),q(-z),polar(.897,b,-z),polar(.897,a,-z),[0,0,-1])
 }
}
const centres=Array.from({length:13},(_,i)=>{
 if(i<7||i>9)return polar(3.81-.38*(i%3),tau*(i+.143)/13,19.949);
 return add([-1.631,-1.853,20.028],polar(1.32,[2.709,3.981,5.21][i-7]))
});
function gearwork(teeth=34,spokes=7,main=false){
 const m=mesh(),{tag,box,tube,torus}=m;
 const B=(r,d,z,mat,n=teeth*2)=>rim(m,[0,0,z],r,d,.177,mat,n);
 B(.824,.176,0,1);
 B(.878,.061,.029,2);
 B(.765,.065,.052,3);
 B(.265,.211,0,1,48);
 B(.193,.053,.082,2,48);
 B(.373,.043,.034,3,48);
 hob(m,teeth);
 const phase=teeth>40?1.52:2.49;
 for(let i=0;i<teeth;i++){
   let a=tau*i/teeth;
   if(i%2===0)pin(m,polar(.808,a,.092),.024,.003,axes(a+.512));
   else{
     tag(5);box(polar(.796,a,.091),.052,.016,.007,axes(a));
     tag(2);box(polar(.796,a,.096),.041,.009,.003,axes(a));
   }
   if(i%4===0){
     tag(6);box(polar(.879,a,.118),.012,.044,.004,axes(a));
     tag(8,i*.18);box(polar(.88,a,.122),.008,.028,.003,axes(a));
   }
 }
 B(.905,.026,.027,1);
 tag(3);torus([0,0,.118],.919,.006,teeth*3,5,xy);
 tag(2);torus([0,0,.112],.756,.014,teeth*2,5,xy);
 tag(6);torus([0,0,.093],.834,.004,teeth*2,4,xy);
 for(let i=0;i<spokes;i++){
   const a=phase+i*tau/spokes;
   tag(5);tube(polar(.303,a,.083),polar(.303,a,.116),.042,.037,12,true);
   tag(3);tube(polar(.303,a,.117),polar(.303,a,.135),.029,.024,6,true);
 }
 for(let i=0;i<spokes;i++){
   let a=tau*i/spokes,U=axes(a);
   tag(1);box(polar(.565,a),.413,.089,.132,U);
   tag(3);box(polar(.566,a,.057),.402,.131,.049,U);
   tag(2);box(polar(.566,a,.082),.328,.047,.005,U);
   tag(6);box(polar(.566,a,.087),.223,.019,.008,U);
   for(let d of [-1,1]){
     tag(2);tube(polar(.434,a,0),polar(.78,a+d*.152,0),.021,.025,5);
     tag(3);box(polar(.328,a+d*.213,.058),.095,.041,.097,axes(a+d*.213))
   }
 }
 for(let j of [-1,1]){
   tag(3);torus([0,0,.083*j],.855,.021,teeth*2,6,xy);
   tag(1);torus([0,0,.09*j],.363,.038,48,6,xy);
   tag(5);torus([0,0,.098*j],.246,.019,48,6,xy)
 }
 tag(2);tube([0,0,-.157],[0,0,.201],.177,.163,32,true);
 tag(1);tube([0,0,.198],[0,0,.216],.149,.146,18,true);
 if(main){
 // Open race with running balls, copper cage, a keyed spindle and oil seals.
 for(let i=0;i<24;i++){
   const a=tau*i/24;
   tag(6);tube(polar(.458,a,-.087),polar(.458,a,-.053),.054,.054,9,true);
   tag(3);m.orb(polar(.458,a,-.051),.049,.049,.049,9,6);
 }
 rim(m,[0,0,-.074],.459,.121,.052,5,72);
 for(let p of [-1,1]){
    tag(2);torus([0,0,-.029],.458+.039*p,.009,64,5,xy);
    tag(3);torus([0,0,-.052],.458+.063*p,.018,64,5,xy);
 }
 tag(1);torus([0,0,.218],.072,.013,32,7,xy);
 tag(6);tube([0,0,.217],[0,0,.239],.066,.062,36,true);
 tag(2);tube([0,0,.239],[0,0,.241],.046,.044,6,true);
 tag(1);tube([0,0,.242],[0,0,.25],.037,.032,6,true);
 tag(5);tube([0,0,.249],[0,0,.252],.021,.02,6,true);
 tag(7,0);torus([0,0,.241],.054,.003,36,6,xy);
 for(let i=0;i<spokes;i++){
   const a=tau*i/spokes;
   for(let j of [1,-1]){
     pin(m,polar(.567+j*.145,a,.091),.01,.004,axes(a+j*.713))
   }
 }
   tag(3);torus([0,0,.218],.098,.018,32,6,xy);
   tag(7);torus([0,0,.214],.077,.007,32,6,xy);
   for(let i=0;i<6;i++)pin(m,polar(.121,tau*i/6,.217),.012)
 }
 return m
}
/* Lens of the pilot lamp, a bank of counterrotating servos and the relay drum. */
function vestibule(){
 const m=mesh(),{tag,aux,tube,box,torus,thread,orb}=m;
 const r=rand(1779);
 const metalRing=(z,R,w,d,k,count=96)=>rim(m,[0,0,z],R,w,d,k,count);
 aux(0,0,0,0);
 for(let h=0;h<6;h++){
   let z=18.96-h*1.34,R=1.67+h*.16;
   metalRing(z,R+.46,.92,.412,1);
   metalRing(z+.19,R+.41,.88,.1,5);
   metalRing(z+.279,R+.072,.079,.158,2);
   metalRing(z+.26,R+.174,.024,.124,7);
   metalRing(z+.264,R+.789,.17,.191,3);
   tag(3);torus([0,0,z+.294],R+.31,.044,88,6,xy);
   tag(2);torus([0,0,z+.23],R+.51,.064,84,6,xy);
   for(let j=0;j<24;j++){
    const a=tau*j/24+h*.21,Q=axes(a);
    tag(1);box(polar(R+.875,a,z-.424),.49,.51,1.43,Q);
    tag(3);box(polar(R+.594,a,z+.321),.297,.417,.092,Q);
    tag(5);box(polar(R+.594,a,z+.371),.14,.325,.019,Q);
    if(j%3===1){
      tag(8);box(polar(R+.594,a,z+.383),.046,.205,.02,Q)
    }
    tag(2);tube(polar(R+.379,a,z-.13),polar(R+.54,a,z-1.29),.095,.097,8);
    tag(3);tube(polar(R+.031,a+.09,z-.172),polar(R+.19,a+.09,z-1.23),.077,.077,9);
    if(h<2)for(let f of [-1,1])pin(m,polar(R+.26,a+f*.053,z+.369),.031,.012,axes(a));
    if(j%2===0){
      tag(1);box(polar(R-.038,a,z),.216,.132,.573,Q);
      tag(7);box(polar(R-.137,a,z+.13),.033,.147,.16,Q);
    }
   }
 }
 // Four iris collets, one per impact. An outer stator and runners
 // support the sliding shoes. The guide rails rotate with the shoes.
 for(let h=0;h<4;h++){
   const time=[7.56,8.746,9.816,10.593][h],z=[18.39,17.002,14.29,11.841][h];
   const R=[1.67,1.83,2.15,2.47][h]-.14,start=[1.007,.821,.583,.466][h];
   const travel=R-start-.191;
   aux(time,0,0,4);
   metalRing(z,R+.181,.381,.21,6);
   metalRing(z+.106,R+.095,.229,.061,1);
   metalRing(z-.093,R+.28,.209,.103,1);
   tag(2);torus([0,0,z+.098],R-.033,.041,96,7,xy);
   tag(3);torus([0,0,z-.108],R-.035,.017,96,6,xy);
   tag(1);torus([0,0,z-.002],R-.05,.037,96,5,xy);
   for(let i=0;i<12;i++){
     const a=i*PI/6+h*.32,Q=axes(a);
     const pos=(x,y=0,u=0)=>ax([0,0,z],Q,[x,y,u]);
     for(let d of [-1,1]){
       const k=a+d*.162;
       tag(3);box(mad(pos(R+.041,d*.215),Z,.087),.2,.081,.146,axes(k));
       tag(2);tube(pos(R+.17,d*.222,.136),pos(R-.109,d*.231,.136),.025,.025,8,true);
       tag(6);tube(pos(R+.109,d*.221,.136),pos(R+.074,d*.223,.136),.036,.033,8,true);
       tag(18,time,i);box(pos(R-.031,d*.247,.007),.062,.061,.148,Q);
     }
     tag(1);box(pos(R+.029,0,-.013),.338,.378,.298,Q);
     tag(2);box(pos(R+.049,0,.142),.283,.321,.042,Q);
     tag(5);box(pos(R+.061,0,.164),.229,.283,.04,Q);
     for(let k=0;k<4;k++){
       tag(k===2?18:3,time,i);box(pos(R-.01+.044*k,0,.189),.021,.187,.019,Q)
     }
     for(let d of [-1,1]){
        tag(3);tube(pos(R+.215,d*.135,-.07),pos(R-.13,d*.135,-.07),.051,.052,9,true);
        tag(1);box(pos(R+.08,d*.167,-.035),.441,.049,.284,Q);
        pin(m,pos(R+.067,d*.12,.187),.016,.007,axes(a+d*.716))
     }
     aux(time,a,travel,5);
     // Three nested diameters, with individual scrapers moving with
     // their section rather than dilating the casing on retraction.
     const root=start+.212;
     aux(time,a,travel,6);
     for(let stage=0;stage<3;stage++){
       const f=stage/3,origin=root+travel*f,end=root+travel*(f+1/3);
       const r=.067+.024*stage;
       tag([3,1,3][stage]);tube(pos(origin-.033),pos(end+.043),r,r,11,true);
       for(let w of [-1,1]){
          tag(2);tube(pos(origin-.012,.077*w,.027),pos(end+.029,.103*w,.027),.015,.018,7);
       }
     }
     for(let stage=0;stage<3;stage++){
       const f=stage/3,origin=root+travel*f;
       const r=.078+.026*stage;
       aux(time,a,(1-f)*travel,5);
       tag(1);tube(pos(origin-.032),pos(origin+.05),r,r,11,true);
       tag(2);tube(pos(origin-.026),pos(origin+.002),r+.008,r+.008,11,true);
       tag(6);tube(pos(origin+.003),pos(origin+.037),r+.003,r+.003,11,true);
       tag(18,time,i);tube(pos(origin+.019),pos(origin+.029),r+.004,r+.004,11);
     }
     aux(time,a,travel,5);
     tag(5);box(pos(start+.176),.293,.166,.182,Q);
     tag(3);box(pos(start+.101),.17,.186,.178,Q);
     tag(2);box(pos(start+.053),.098,.167,.192,Q);
     tag(1);box(pos(start+.017),.061,.181,.143,Q);
     tag(18,time,i);box(pos(start-.013),.022,.142,.111,Q);
     for(let q of [-1,1]){
       tag(6);box(pos(start+.091,0,q*.102),.156,.121,.017,Q);
       tag(18,time,i);box(pos(start+.088,0,q*.113),.118,.079,.006,Q);
       tag(3);tube(pos(start+.076,q*.087),pos(start+.192,q*.087),.023,.026,8,true);
     }
     aux(time,0,0,4)
   }
   aux(0);
 }
 // receding gilded conduits
 for(let k=0;k<44;k++){
    const a=k*tau/44;
    let f=r(),rad=1.956+1.119*r();
    tag(r()>.57?2:1);
    thread(65,t=>polar(rad+t*.75+.161*sin(17.*t),a+.5*t,19.1-t*7.29),.024+f*.095,7);
    tag(k%9?3:7);
    thread(25,t=>polar(1.798+t*.71+.08*cos(t*19.+a*3),a*.99+.72*t,19.1-t*7.29),.019,6);
 }
 // auxiliary drives next to the main pressure vessel
 for(let i=0;i<30;i++){
    let a=tau*i/30,q=axes(a);
    const R=3.1+.28*r();
    tag(1);box(polar(R,a,18.11),1.26,.442,1.69,q);
    tag(3);box(polar(R+.25,a,19.054),.84,.318,.251,q);
    tag(6);box(polar(R+.3,a,19.199),.88,.206,.044,q);
    for(let j=-2;j<=2;j++){
     tag(j===0&&i%3===1?7:2);box(polar(R+.28+j*.136,a,19.233),.069,.218,.051,q)
    }
    tag(3);tube(polar(R-.07,a,11.9),polar(R-.228,a,19.234),.18,.19,10,true);
    tag(2);tube(polar(R+.138,a+.035,14.1),polar(R+.32,a+.035,18.967),.092,.092,8,true);
    tag(1);tube(polar(4.89,a,19.4),polar(R,a,18.41),.067,.077,8);
 }
 const studs=[...centres,[-1.631,-1.853,20.028]];
 for(let j=0;j<studs.length;j++){
   let [x,y,z]=studs[j];
   let r=(j===13?.78:j>=7&&j<=9?.54:j===6?.62:.411+.027*(j%3));
   let end=z-r*.14;
   const at=w=>[x,y,w];
   tag(1);tube(at(18.547),at(z-.041),.197,.13,24,true);
   tag(2);tube(at(19.327),at(end-.073),.179,.197,24,true);
   tag(5);tube(at(end-.078),at(end),r*.383,r*.366,24,true);
   tag(8);torus(at(end-.061),r*.391,.008,39,5,xy);
   tag(3);torus(at(end-.009),r*.312,.014,38,5,xy);
   tag(6);torus(at(end-.03),r*.37,.01,38,5,xy);
 }

 // Floating gimbal sleeves. Rhodium cooling tubes around a stack of
 // ceramic staves, twelve linked segments release around the barrel.
 for(let i=0;i<12;i++){
   let a=tau*i/12;
   const pm=(r,x,t=0)=>polar(r,a+t,x);
   const arm=axes(a);
   let off=i%2===0?0:.134;
   tag(1);box(pm(3.679,15.06),.41,.92,6.28,arm);
   tag(2);box(pm(3.81,15.1),.224,.661,6.14,arm);
   tag(6);box(pm(3.928,15.12),.097,.487,5.806,arm);
   tag(7,i);box(pm(3.998,15.1),.067,.099,5.411,arm);
   for(let k=0;k<2;k++){
      const z=12.67+k*4.72;
      tag(3);box(pm(3.979,z),.201,1.94,.34,arm);
      tag(1);box(pm(4.086,z+.1),.085,1.661,.35,arm);
      tag(8);box(pm(4.134,z+.126),.042,.473,.082,arm);
      tag(1);box(pm(3.751,z-.521),.313,.802,.426,arm);
      tag(2);tube(pm(4.05,z),pm(4.201,z),.36,.274,16,true);
      tag(5);tube(pm(4.171,z),pm(4.282,z),.24,.181,12,true);
      tag(7);tube(pm(4.278,z),pm(4.303,z),.14,.14,11,true);
   }
   for(let d of [-1,1]){
     tag(1);tube(pm(3.73,11.86,d*.173),pm(3.73,18.497,d*.173),.202,.182,10,true);
     tag(3);tube(pm(3.89,12.41,d*.172),pm(3.89,17.362,d*.172),.131,.121,9,true);
     for(let j=0;j<3;j++){
       let z=13.43+j*1.32;
       tag(2);tube(pm(3.88,z,d*.172),pm(3.88,z+.31,d*.172),.178,.176,9,true);
       tag(6);tube(pm(3.89,z+.11,d*.172),pm(3.89,z+.18,d*.172),.193,.193,9,true);
     }
   }
   tag(2);tube(pm(3.992,12.79,-.113),pm(3.982,17.22,.114),.064,.074,7);
   tag(2);tube(pm(3.992,12.79,.113),pm(3.982,17.22,-.114),.064,.074,7);
   tag(3);tube(pm(3.774,13.02),pm(3.91,11.324),.291,.284,13,true);
   tag(1);tube(pm(3.91,11.324),pm(3.995,10.982),.31,.16,15,true);
   tag(7,i);orb(pm(3.99,11.06),.14,.14,.22,10,6);
   tag(3);box(pm(4.019,18.137),.241,.993,.173,arm);
   tag(3);box(pm(3.996,18.581),.32,.811,.563,arm);
   tag(5);box(pm(4.003,18.961),.251,.743,.331,arm);
   tag(8,i);box(pm(4.004,19.14),.091,.559,.048,arm);
   tag(2);thread(14,t=>pm(3.401+(.74+off)*sin(PI*t),18.958-1.426*t,t*.28),.061,7);
 }
 for(let d of [-1,1]){
   let z=15.1+1.955*d;
   tag(3);torus([0,0,z],4.092,.064,92,6,xy);
   tag(2);torus([0,0,z+.21],4.064,.073,92,6,xy);
   tag(7);torus([0,0,z+.115],4.133,.035,92,5,xy);
 }

 // pressure panel
 const x=-2.259,y=.37,z=20.238;
 tag(1);box([x,y,z-.54],1.55,1.387,1.);
 tag(5);box([x,y,z-.036],1.458,1.291,.063);
 tag(2);box([x,y,z+.018],1.36,1.2,.057);
 tag(1);box([x,y,z+.052],1.328,1.162,.04);
 const el=(a,f,l)=>[x+a,y+f,z+l];
 // Ten spring loaded contactors. The closures traverse both bus bars
 // in synchrony with the relay clicks, and a warm ribbon lights underneath.
 for(let d of [-1,1]){
   tag(1);box(el(d*.518,-.005,.089),.201,.846,.077);
   tag(5);box(el(d*.518,-.005,.123),.174,.803,.038);
   tag(6);box(el(d*.518,-.005,.142),.149,.771,.019);
   for(let end of [-1,1]){
     tag(3);box(el(d*.518,end*.421,.102),.196,.044,.061);
     pin(m,el(d*.518,end*.422,.128),.013,.006,axes(d*end*1.412));
     tag(1);box(el(d*(.518+.089*end),-.005,.143),.013,.778,.032);
     tag(2);box(el(d*(.518+.083*end),-.005,.149),.006,.764,.017);
   }
   for(let j=0;j<10;j++){
     const yy=-.333+j*.0733,xx=d*.518;
     const h=d<0?j:9-j;
     tag(5);box(el(xx,yy,.153),.142,.045,.013);
     tag(15,h,d);box(el(xx,yy-.002,.164),.127,.027,.014);
     aux(xx,yy+.023,h,1);
     tag(2);box(el(xx,yy,.182),.131,.044,.018);
     tag(1);box(el(xx,yy+.004,.194),.122,.022,.014);
     tag(3);box(el(xx,yy+.002,.203),.071,.007,.005);
     tag(3);tube(el(xx-.084,yy+.023,.179),el(xx+.084,yy+.023,.179),.008,.008,9,true);
     for(let q of [-1,1]){
       tag(6);tube(el(xx+q*.049,yy+.004,.201),el(xx+q*.049,yy+.004,.203),.008,.007,9,true)
     }
     aux(0)
   }
   // Curved field coils protected by perforated cheek plates.
   tag(2);tube(el(d*.638,-.377,.146),el(d*.638,.369,.146),.014,.014,12,true);
   for(let a of [-1,1]){
     tag(6);box(el(d*.638,a*.323,.153),.039,.077,.043);
     tag(3);box(el(d*.638,a*.326,.165),.037,.051,.022);
   }
   for(let i=0;i<14;i++){
      const yy=-.219+i*.034;
      tag(i%3?1:3);tube(el(d*.638,yy,.146),el(d*.638,yy+.014,.146),.019,.019,12,true)
   }
 }
 for(let d of [-1,1]){
  for(let s of [-1,1])pin(m,[x+d*.607,y+s*.522,z+.072],.039,.006,axes(s*.786));
  tag(3);tube([x+d*.714,y-.681,z+.142],[x+d*.714,y+.671,z+.142],.044,.044,12,true);
 }
 tag(1);tube(el(0,0,.064),el(0,0,.195),.41,.37,40,true);
 tag(3);tube(el(0,0,.193),el(0,0,.212),.353,.351,40,true);
 tag(6);tube(el(0,0,.211),el(0,0,.223),.282,.282,40,true);
 tag(2);torus(el(0,0,.224),.246,.018,54,9,xy);
 tag(3);torus(el(0,0,.239),.164,.014,48,8,xy);
 // Concentric convex Fresnel lens, two grooved bezels and graduated enamel face.
  // Eleven shutter leaves in front of the pilot light. Different planes
 // keep their overlaps in order even when seen edge-on through the housing.
 rim(m,el(0,0,.256),.154,.022,.059,6,128);
 rim(m,el(0,0,.298),.153,.031,.011,1,128);
 rim(m,el(0,0,.305),.164,.008,.005,2,128);
 tag(3);torus(el(0,0,.295),.1413,.0048,120,8,xy);
 for(let j=0;j<11;j++){
    const angle=tau*j/11;
    const pivot=polar(.156,angle);
    const alt=.2972-.00088*j;
    const point=(u,v,raise=0)=>{
       const r=.027+.126*u;
       const a=angle-.782*(1-u)-u*(1.-u)*.83-v*(.756-.061*u)-.023;
       return add(el(0,0,alt+raise),polar(r,a));
    };
    aux(pivot[0],pivot[1],j/11,3);
    tag(14,j);
    m.grid(24,5,(u,v)=>[point(u,v),Z,u,v]);
    tag(2);m.grid(18,1,(u,v)=>[point(u,v*.027,.00028),Z,u,v]);
    tag(3);m.grid(18,1,(u,v)=>[point(u,.031+v*.013,.00034),Z,u,v]);
    tag(2);m.grid(1,5,(u,v)=>[point(.019*u,v,.0004),Z,u,v]);
    aux(0);
    let pinPt=add(el(0,0,.3035),pivot);
    tag(2);tube(pinPt,mad(pinPt,Z,.0023),.0059,.0051,10,true);
    tag(6);tube(mad(pinPt,Z,.0022),mad(pinPt,Z,.0027),.0031,.003,6,true);
 }
 tag(9);orb(el(0,0,.222),.137,.137,.061,96,36);
 tag(6);torus(el(0,0,.237),.151,.0047,88,6,xy);
 tag(2);torus(el(0,0,.226),.268,.0031,92,5,xy);
 tag(5);torus(el(0,0,.211),.287,.0046,92,5,xy);
 tag(1);torus(el(0,0,.211),.337,.0034,92,5,xy);
 tag(2);torus(el(0,0,.211),.344,.0023,92,5,xy);
 for(let i=0;i<240;i++){
    const a=i*tau/240,n=i%10===0;
    tag(i%5===0?6:5);
    box(add(el(0,0,.213),polar(.325,a)),n?.019:i%5===0?.013:.0062,n?.0038:.0019,.0021,axes(a))
 }
 for(let i=0;i<12;i++){
    const a=i*tau/12+PI/12;
    let p=add(el(0,0,.213),polar(.304,a));
    tag(5);tube(p,add(p,[0,0,.004]),.008,.006,10,true);
    tag(2);tube(add(p,[0,0,.00391]),add(p,[0,0,.0047]),.0047,.0049,10,true);
 }
 aux(0,0,0,2);
 for(let sign of [-1,1]){
   let v=sign>0?0:PI;
   tag(2);rim(m,el(0,0,.239),.265,.009,.011,2,39,v+.129,PI-.49);
   tag(2);box(add(el(0,0,.246),polar(.267,v)),.044,.036,.02,axes(v));
   tag(6);box(add(el(0,0,.257),polar(.265,v)),.036,.024,.007,axes(v));
   tag(7);box(add(el(0,0,.263),polar(.263,v)),.028,.012,.005,axes(v));
 }
 aux(0);
 rim(m,el(0,0,.26),.239,.027,.102,1,96);
 rim(m,el(0,0,.31),.208,.081,.016,6,96);
 rim(m,el(0,0,.302),.232,.02,.038,2,96);
 tag(3);torus(el(0,0,.32),.224,.0041,96,7,xy);
 tag(1);torus(el(0,0,.323),.242,.0069,96,8,xy);
 tag(2);torus(el(0,0,.318),.173,.0054,96,8,xy);
 tag(10);torus(el(0,0,.317),.18,.0027,96,6,xy);
 for(let j=0;j<48;j++){
    let a=tau*j/48.,n=j%4===0;
    tag(1);box(add(el(0,0,.32),polar(.201,a)),n?.037:.026,n?.019:.008,.005,axes(a));
    tag(n?16:3,n?j*.25:0);box(add(el(0,0,.323),polar(.2,a)),n?.032:.017,n?.013:.0047,.0036,axes(a));
    if(j%6===0)pin(m,add(el(0,0,.213),polar(.312,a)),.023,.006,axes(a+.37))
 }
 for(let d of [-1,1]){
   let h=d<0?-.465:.48;
   tag(5);box(el(0,h,.079),.828,d>0?.084:.123,.022);
   tag(1);box(el(0,h,.092),.801,d>0?.068:.119,.012);
   for(let j of [-1,1]){
      tag(2);box(el(j*.41,h,.107),.023,.111,.026);
      tag(3);box(el(j*.409,h,.124),.013,.091,.008);
      pin(m,el(j*.408,h,.129),.009,.002,axes(j*.51));
   }
 }
 for(let i=0;i<10;i++){
    const a=(i-4.5)*.078;
    tag(6);box(el(a,.478,.101),.071,.051,.024);
    tag(2);box(el(a,.478,.115),.067,.046,.015);
    tag(5);box(el(a,.478,.124),.057,.034,.014);
    tag(15,i,0);box(el(a,.478,.132),.051,.026,.009);
    tag(6);box(el(a,-.464,.101),.067,.101,.018);
    tag(1);box(el(a,-.464,.113),.061,.091,.008);
    let di=i<5?i+2:11-i;
    for(let j=0;j<7;j++){
       tag(j<di?17:5,i,j);box(el(a,-.498+.011*j,.12),.052,.0073,.005)
    }
 }
 // The ends of every wire meet a metal ferrule at both ends. The radii
 // are concentric so even a bend viewed in profile keeps its insulation.
 for(let d of [-1,1]){
   const y0=y+d*.77,x0=x+.036,z0=20.294,rad=.479;
   const sy=y0+d*rad,bx=-3.894;
   tag(1);box([bx-.207,sy,19.803],.55,1.14,1.265);
   tag(5);box([bx-.221,sy,20.432],.498,1.094,.047);
   tag(3);box([bx-.218,sy,20.465],.448,1.035,.027);
   tag(6);box([bx-.191,sy,20.488],.322,.868,.033);
   for(let j=0;j<14;j++){
     let step=(j-6.5)*.061;
     tag(j%2?1:2);box([bx-.178,sy+step,20.512],.253,.031,.022);
     tag(j%3===1?7:3,j*.83);box([bx-.077,sy+step,20.525],.023,.026,.009)
   }
   for(let i of [-1,1]){
     pin(m,[bx-.201,sy+.473*i,20.479],.023,.018,axes(.51));
     tag(2);tube([bx-.361,sy+.441*i,19.797],[bx-.361,sy+.441*i,20.502],.055,.035,12,true);
   }
   tag(6);box([x0,y0-.081*d,z0-.051],.946,.14,.206);
   tag(1);box([x0,y0-.042*d,z0-.042],.935,.061,.207);
   for(let k=0;k<12;k++){
     const dx=(k-5.5)*.072,rx=rad+dx;
     const a0=[x0+dx,y0,z0],b0=[bx,sy+d*dx,z0+.024];
     const arc=u=>{
       const angle=.5*PI*min(1,u*2);
       const back=max(0,2*u-1),glide=sin(PI*u);
       return [mix(x0-rad+rx*cos(angle),bx,back),
               y0+d*rx*sin(angle),
               z0+.024*u+(.088+.079*dx)*glide*glide];
     };
     for(let port=0;port<2;port++){
       const origin=port?b0:a0,v=port?X:[0,d,0];
       const pt=a=>mad(origin,v,a);
       tag(k%3?3:2);tube(pt(-.132),pt(.004),.032,.033,10,true);
       tag(6);tube(pt(-.021),pt(.033),.035,.032,10,true);
       tag(2);tube(pt(-.002),pt(.022),.036,.034,10,true);
       tag(k%4?1:8,2.1*k);tube(pt(.021),pt(.03),.033,.033,10,true);
     }
     tag(k%3===0?2:k%3===1?12:1);thread(27,arc,.0278,9);
     for(let f of [.19,.81]){
        tag(6);tube(arc(f-.023),arc(f+.023),.029,.03,9,true);
        tag(3);tube(arc(f-.008),arc(f+.008),.031,.031,9);
     }
     if(k%3===1){
        tag(13,k,d);thread(42,u=>add(arc(u),[0,0,.027]),.0042,5)
     }
   }
 }
 // Annular bearing around the plug. Each stay terminates in the shoe
 // of the same girder, at the raised brace on the back of the panel.
 metalRing(19.411,4.89,.185,.263,1,120);
 metalRing(19.524,4.91,.103,.087,6,120);
 metalRing(19.563,4.943,.038,.038,2,120);
 metalRing(19.488,4.761,.113,.076,3,120);
 metalRing(19.28,4.483,.061,.115,2,120);
 metalRing(19.325,4.492,.038,.05,8,120);
 for(let i=0;i<30;i++){
    const a=i*tau/30,Q=axes(a);
    tag(1);box(polar(4.817,a,19.485),.352,.196,.156,Q);
    tag(2);box(polar(4.822,a,19.57),.328,.102,.034,Q);
    pin(m,polar(4.902,a,19.585),.031,.016,axes(a+1.32));
    tag(2);tube(polar(4.86,a,19.46),polar(4.455,a+.065,19.317),.031,.039,8);
    tag(3);tube(polar(4.86,a,19.46),polar(4.455,a-.065,19.317),.031,.039,8);
    tag(1);box(polar(4.41,a,19.29),.284,.326,.194,Q);
    tag(6);box(polar(4.405,a,19.392),.198,.237,.068,Q);
    tag(i%3?2:7,i/6);box(polar(4.433,a,19.443),.081,.168,.046,Q);
    tag(3);tube(polar(4.386,a,19.273),polar(4.078,a,18.641),.066,.07,8);
 }
 return m
}

/* One sector of a split flywheel. radial X, tangential Y in metres, Z along the axis. */
function casting(tier){
 const m=mesh(),{tag,aux,box,tube,grid,thread,orb,cyl,torus}=m,r=rand(7781);
 const N=48,R=16,d=R*tau/N,h=d*.5;
 m.transform=(p,n)=>{
    const a=p[1]/R;
    const v=polar(R+p[0],a,p[2]);
    return [v,[n[0]*cos(a)-n[1]*sin(a),n[0]*sin(a)+n[1]*cos(a),n[2]]]
 };
 function bar(x,w,z,b,mat,l=d,n=4){
    tag(mat);
    const hi=l*.5;
    const pts=[[x-w*.5,z-b*.5],[x+w*.5,z-b*.5],[x+w*.5,z+b*.5],[x-w*.5,z+b*.5]];
    for(let i=0;i<4;i++){
     const a=pts[i],b=pts[(i+1)%4],norm=[[0,0,-1],X,Z,[-1,0,0]][i];
     grid(n,1,(u,v)=>[[mix(a[0],b[0],v),(u*2-1)*hi,mix(a[1],b[1],v)],norm])
    }
 }
 if(tier===1){
   bar(0,.12,0,.115,1);
   for(let s of [-1,1]){
     bar(-.04,.089,s*.081,.03,s<0?2:3);
     bar(.066,.033,s*.049,.036,7);
   }
   tag(2);box([0,-h*.79,0],.232,.253,.262);
   tag(1);box([0,-h*.56,0],.17,.153,.196);
   tag(8);box([-.062,-h*.83,0],.18,.023,.272);
   aux(1);
   tag(1);box([0,0,0],.36,.55,.36);
   tag(2);box([0,0,0],.43,.33,.39);
   tag(3);box([0,0,0],.5,.18,.452);
   tag(7);box([0,0,0],.52,.054,.476);
   return m
 }
 bar(0,.479,0,1.11,1);
 bar(-.222,.201,0,.916,6);
 for(let s of [-1,1]){
   bar(-.241,.257,.511*s,.112,2);bar(.174,.292,.529*s,.124,3);
   bar(-.331,.127,s*.442,.064,7);
   bar(-.142,.087,.596*s,.099,3);
   bar(.183,.145,.621*s,.119,1);
   bar(.167,.084,.691*s,.023,s<0?2:7);
   bar(.372,.139,.379*s,.112,2);
   bar(.458,.04,.379*s,.09,7);
   tag(6);box([.011,0,s*.609],.135,d-.044,.127);
   tag(1);box([.292,-.159,s*.526],.406,1.323,.265);
   tag(3);box([.292,-.177,s*.664],.389,1.248,.082);
   tag(1);box([.251,-.176,s*.706],.291,1.134,.063);
   tag(2);box([.262,-.19,s*.738],.159,1.074,.031);
   for(let j=0;j<3;j++){
    let y=-.634+j*.43;
    tag(1);box([-.352,y,s*.419],.224,.278,.362);
    tag(2);box([-.367,y,s*.614],.189,.199,.051);
    tag(5);box([-.367,y,s*.646],.139,.107,.041)
   }
   for(let y of [.604,.892]){
    tag(3);box([.001,y,s*.639],.911,.142,.153);
    tag(1);box([-.072,y,s*.72],.24,.139,.031)
   }
   tag(5);box([-.228,-.009,s*.667],.092,1.148,.069);
   tag(7);box([-.245,-.042,s*.716],.031,.731,.038);
   tag(8);box([.232,.742,.755*s],.292,.064,.061);
   // exposed fuel manifolds
   for(let i=0;i<2;i++){
     const z=s*(.123+.133*i);
     tag(i?3:2);tube([.421,.891,z],[.421,-1.039,z],.046,.046,6);
     tag(5);tube([.421,.61,z],[.421,.723,z],.068,.068,7)
   }
 }
 for(let y of [-.852,.531,.912]){
   tag(1);box([.274,y,0],.581,.203,1.51);
   tag(3);box([.492,y,0],.214,.173,1.4);
   tag(5);box([.558,y,0],.163,.121,.882);
   tag(7);box([.622,y,-.051],.069,.04,.466);
   tag(2);box([-.413,y,0],.198,.192,.863);
 }
 tag(6);box([-.379,0,0],.118,1.723,.484);
 for(let j=0;j<5;j++){
   const y=(j-2)*.292;
   tag(j===2?3:1);box([-.47,y,0],.174,.139,.512);
   tag(7);box([-.523,y,0],.138,.026,.413);
   tag(1);box([.48,y,0],.247,.194,.229)
 }
 aux(1);
 tag(1);box([.686,0,0],.432,1.741,1.586);
 tag(2);box([.838,.01,0],.396,1.481,1.432);
 tag(5);box([1.011,0,.06],.196,1.451,1.324);
 for(let j=0;j<5;j++){
   let z=(j-2)*.26;
   tag(1);box([1.14,.027,z],.124,.913,.133);
   tag(7);box([1.161,0,z],.116,.79,.033)
 }
 for(let s of [-1,1]){
   tag(1);box([.461,-.068,s*.84],1.243,1.306,.271);
   tag(3);box([.381,-.064,s*.973],1.001,1.21,.08);
   tag(1);tube([.437,-.043,.962*s],[.437,-.043,1.198*s],.401,.359,18,true);
   tag(2);torus([.437,-.043,s*1.186],.291,.039,20,5,xy);
   tag(7);tube([.437,-.043,s*1.19],[.437,-.043,1.218*s],.129,.129,14,true);
 }
 return m
}
function pistons(){
 const m=mesh(),{tag,aux,box,tube,torus,cyl,orb,thread}=m,r=rand(524);
 const radial=(x,r1,r2,d,k,n=14,y=0,z=0)=>{tag(k);tube([x,y,z],[x+d,y,z],r1,r2,n,true)};
 const b=(x,y,z,f,w,l,k)=>{tag(k);box([x,y,z],f,w,l)};
 const hub=10.12;
 aux(0);
 b(hub,0,0,.45,1.12,1.22,1);b(9.871,0,0,.253,.929,1.24,3);
 radial(9.635,.613,.561,.339,1,22);
 radial(9.46,.472,.601,.174,2,22);
 radial(9.21,.398,.476,.25,1,18);
 radial(8.62,.366,.366,.621,5,22);
 for(let i=0;i<7;i++)radial(8.64+i*.095,.424,.423,.049,i%2?1:3,22);
 for(let d of [-1,1]){
   b(9.721,d*.463,0,.901,.266,.79,1);
   b(9.681,d*.56,0,.808,.113,.676,2);
   b(9.677,d*.626,0,.684,.047,.087,7);
   b(9.883,0,d*.566,.56,.87,.198,1);
   b(9.845,0,d*.667,.466,.877,.112,3);
   for(let a of [-1,1]){
     radial(9.21,.092,.134,.478,2,8,a*.361,d*.42);
     radial(8.714,.063,.063,.58,3,7,a*.381,d*.416)
   }
 }
 aux(1);
 radial(7.898,.221,.221,1.36,2,24);
 radial(8.381,.237,.338,.15,1);
 radial(8.033,.25,.25,.043,7);
 for(let i=0;i<8;i++){
   const a=tau*i/8;
   let y=.327*cos(a),z=.327*sin(a);
   tag(1);tube([7.92,y,z],[8.62,y*.9,z*.9],.081,.081,6);
   tag(3);tube([7.97,y,z],[8.317,y*.95,z*.95],.092,.062,6);
 }
 radial(7.92,.414,.433,.137,3,16);
 radial(7.801,.324,.413,.122,1,16);
 radial(7.714,.31,.31,.129,7,16);
 aux(2);
 radial(7.157,.166,.205,.621,6,14);
 for(let i=0;i<5;i++)radial(7.167+i*.109,.24,.24,.059,2,14);
 radial(7.045,.202,.259,.129,3,14);
 radial(6.965,.161,.181,.11,7,16);
 
 // Split bronze collet jaws, a ratchet and four linkage pairs.
 for(let i=0;i<18;i++){
   let a=tau*i/18;
   aux(2,0,0,1);
   let orient=[X,[0,cos(a),sin(a)],[0,-sin(a),cos(a)]];
   const key=(x,y,dx,dy,dz,k)=>{tag(k);box([x,y*cos(a),y*sin(a)],dx,dy,dz,orient)};
   key(7.113,.209,.094,.051,.054,1);
   key(7.113,.229,.056,.018,.032,i%3===0?8:2);
   for(let j=0;j<5;j++){
     key(7.193+j*.109,.243,.035,.011,.04,1)
   }
 }
 aux(2,0,0,1);
 for(let k=0;k<4;k++){
   radial(7.245+k*.109,.182,.182,.01,7,19)
 }
 for(let d of [-1,1])for(let side of [-1,1]){
    aux(0);
    let a=Math.atan2(.416*side,.381*d);
    let Y0=.381*d,Z0=.416*side;
    let diagonal=[0,cos(a),sin(a)],normal=[0,-sin(a),cos(a)];
    const bearing=(x,r,j,k,ax)=>{
       const o=[x,r*cos(a),r*sin(a)];
       tag(k);tube(mad(o,ax,-j),mad(o,ax,j),.078,.078,12,true);
       tag(3);
       for(let sig of [-1,1]){
          tube(mad(o,ax,sig*j),mad(o,ax,sig*(j+.032)),.037,.034,7,true)
       }
    };
    radial(8.681,.073,.093,.104,1,14,Y0,Z0);
    radial(8.753,.092,.092,.014,2,14,Y0,Z0);
    radial(8.937,.074,.074,.026,1,11,Y0,Z0);
    radial(8.976,.074,.074,.022,2,11,Y0,Z0);
    tag(1);tube([8.721,Y0,Z0],[8.682,Y0*.52,Z0*.52],.046,.068,10,true);
    bearing(8.672,.556,.068,2,normal);
    aux(1,0,0,0);
    bearing(8.019,.413,.07,2,normal);
    tag(5);tube([8.01,.298*cos(a),.298*sin(a)],[8.021,.419*cos(a),.419*sin(a)],.064,.056,9,true);
    // Stays. The sleeve telescopes towards the winding while its other end
    // is fixed to the body. Coordinates are interpolated at each vertex.
    for(let h of [-1,1]){
       const lever=(x,r)=>mad([x,r*cos(a),r*sin(a)],normal,h*.044);
       aux(1,0,0,3);
       tag(1);tube(lever(8.019,.413),lever(8.671,.554),.033,.033,8,true);
       tag(3);tube(lever(8.026,.414),lever(8.311,.477),.042,.042,9,true);
       tag(2);tube(lever(8.089,.426),lever(8.117,.433),.048,.048,10,true);
       tag(7);tube(lever(8.241,.463),lever(8.269,.469),.043,.043,10,true);
       tag(1);tube(lever(8.339,.482),lever(8.61,.539),.035,.035,9);
    }
 }
 for(let j=0;j<8;j++){
    aux(1,0,0,2);
    let a=j*tau/8+.391;
    let norm=x=>[x,.261*cos(a+1.4*(x-8.)),.261*sin(a+1.4*(x-8.))];
    tag(j%2===0?7:3);thread(14,u=>norm(8.026+.589*u),.013,6);
    tag(3);tube([7.872,.327*cos(a),.327*sin(a)],[7.932,.327*cos(a),.327*sin(a)],.024,.026,8,true)
 }
 for(let d of [-1,1]){
   aux(1);
   tag(2);torus([8.02+d*.023,0,0],.436,.007,52,6,yz);
   tag(1);torus([7.812+d*.022,0,0],.352,.007,52,6,yz);
   tag(2);torus([7.753+d*.029,0,0],.317,.017,52,6,yz);
 }
 // A ceramic collimator. Eight pivoting scoops open to clear the drawing
 // point. An optical slit and a return conductor run down each scoop.
 aux(2);
 radial(7.627,.267,.29,.081,5,36);
 radial(7.653,.305,.307,.037,3,36);
 tag(20,0);torus([7.681,0,0],.319,.009,48,6,yz);
 for(let j=0;j<8;j++){
    const a=(j+.5)*tau/8,Q=[X,[0,cos(a),sin(a)],[0,-sin(a),cos(a)]];
    const P=(x,r,h=0)=>ax(O,Q,[x,r,h]);
    const bolt=(x,r,t,u,k=3)=>{
       tag(k);tube(P(x,r,-t),P(x,r,t),u,u,9,true);
       tag(1);tube(P(x,r,t),P(x,r,t+.012),u*.621,u*.627,6,true);
       tag(1);tube(P(x,r,-t),P(x,r,-t-.012),u*.621,u*.627,6,true);
    };
    aux(2);
    tag(1);box(P(7.664,.3),.081,.098,.113,Q);
    tag(2);box(P(7.66,.347),.064,.031,.134,Q);
    bolt(7.654,.35,.083,.034,3);
    aux(2,a,j,4);
    tag(3);box(P(7.537,.348),.226,.044,.149,Q);
    tag(1);box(P(7.387,.348),.261,.052,.121,Q);
    tag(2);box(P(7.395,.377),.333,.012,.098,Q);
    tag(5);box(P(7.387,.387),.259,.017,.079,Q);
    tag(20,j);box(P(7.392,.397),.216,.006,.035,Q);
    tag(1);box(P(7.526,.367),.069,.053,.151,Q);
    tag(2);box(P(7.53,.396),.021,.012,.162,Q);
    tag(2);box(P(7.256,.343),.098,.088,.123,Q);
    tag(6);box(P(7.232,.337),.063,.119,.104,Q);
    tag(3);box(P(7.206,.337),.043,.092,.097,Q);
    tag(20,j);box(P(7.181,.338),.019,.061,.081,Q);
    for(let d of [-1,1]){
       tag(2);tube(P(7.239,.339,d*.068),P(7.567,.366,d*.067),.012,.013,7);
       tag(3);tube(P(7.377,.351,d*.068),P(7.464,.357,d*.068),.018,.018,9);
    }
    bolt(7.26,.395,.066,.016,3);
 }
 // Hairline coil turns and witness marks on the opposed brass drive.
 for(let j=0;j<5;j++){
    const a=7.161+j*.109;
    aux(2,0,0,1);
    tag(20,j);torus([a+.067,0,0],.217,.0094,40,5,yz);
    tag(1);torus([a+.029,0,0],.234,.0081,40,5,yz);
 }
 aux(1);
 // Fluted white insulators reveal the cables beneath the silver band.
 for(let j=0;j<8;j++){
   const a=tau*(j+.5)/8;
   const Q=[X,[0,cos(a),sin(a)],[0,-sin(a),cos(a)]];
   const U=(x,r,z=0)=>ax(O,Q,[x,r,z]);
   tag(5);tube(U(8.017,.311),U(8.682,.308),.037,.052,9);
   tag(20,j);tube(U(8.057,.318),U(8.571,.311),.036,.034,9);
   for(let s=0;s<5;s++){
     const x=8.143+s*.077;
     tag(3);tube(U(x,.317),U(x+.026,.317),.049,.048,8);
     tag(2);tube(U(x+.006,.317),U(x+.016,.317),.052,.051,8);
   }
   // Armoured rib with index mark and radiating relief slots.
   tag(1);box(U(7.985,.427),.136,.037,.112,Q);
   tag(2);box(U(7.984,.446),.086,.011,.091,Q);
   tag(6);box(U(7.984,.46),.041,.021,.086,Q);
   tag(20,j);box(U(7.984,.474),.028,.011,.068,Q);
 }
 // Actual helical feed around the centre rod.
 aux(1,0,0,2);
 for(let k=0;k<3;k++){
   tag(k===2?20:2,k);
   thread(108,t=>[8.032+.631*t,.232*sin((2.32*t+k/3)*tau),.232*cos((2.32*t+k/3)*tau)],.011,5)
 }
 aux(0);
 for(let i=0;i<4;i++){
   const x=8.7+i*.097;
   tag(20,i);torus([x,0,0],.399,.009,36,5,yz);
 }
 for(let i=0;i<10;i++){
   const a=i*tau/10,Q=[X,[0,cos(a),sin(a)],[0,-sin(a),cos(a)]];
   const P=(x,r,y=0)=>ax(O,Q,[x,r,y]);
   for(let k of [-1,1]){
     tag(1);tube(P(9.177,.414,k*.045),P(9.57,.516,k*.054),.031,.035,8);
     tag(2);tube(P(9.299,.447,k*.048),P(9.373,.467,k*.049),.039,.041,8);
   }
   tag(5);box(P(9.753,.612),.178,.073,.096,Q);
   tag(20,i);box(P(9.764,.657),.106,.022,.033,Q);
 }
 aux(2);
 tag(11);orb([6.952,0,0],.126,.14,.14,16,8);
 return m
}

const functions=`
const vec3 steel=vec3(.208,.257,.32),iridium=vec3(.426,.548,.674),copper=vec3(.69,.226,.064),glass=vec3(.014,.021,.026);
const vec3 amber=vec3(1.,.258,.032),nickel=vec3(.56,.78,1.),redhot=vec3(1.,.043,.004);
uniform mat3 rig;
float ringSize(float i);
float pressureAngle(float i){
 return i==7.?2.709:i==8.?3.981:5.21;
}
// At these early times the integrated motor clock equals t - 2.95.
// A flank passes the working line once at each of the 17 ratchet sounds.
float teethThrough(float clock){
 float v=(clock-1.38)/4.356;
 if(v<-.16)return -2.028032+25.3504*(v+.16);
 if(v>1.)return 16.+19.3470375*(v-1.);
 return v>0.?16.*pow(v,1.20918984):-79.22*v*v;
}
float driver(float clock){return 3.981+TAU*(teethThrough(clock)-32.)/52.;}
float pinionPhase(float i,float clock){
 float a=pressureAngle(i);
 return a+(a-driver(clock))*(52./36.)-PI/36.;
}
vec3 pressureShaft(){return vec3(-1.631,-1.853,20.028);}
float burn(){return du.z;}
float spinRate(float i){
 return (.224-.0132*i)*(mod(i,2.)<1.?1.:-1.);
}
float crank(float i,float clock){return clock*spinRate(i)+i*1.381;}
float height(float i,float clock){
 float swing=.5+.5*cos(clock*.083+i*1.571);
 float maxTilt=acos(6.98/ringSize(i));
 return maxTilt*(.53+.422*swing)*(1.-.88*sm(55.04,57.5,T));
}
mat3 orient(float i,float clock){
 if(T>=26.4){
   float a=i*1.219+clock*(.071+.014*i)*(mod(i,2.)<1.?.91:-1.);
   return rig*around(zz,a)*around(xx,height(i,clock));
 }
 float up=sm(8.,22.,T);
 float a=i*2.24+.194+clock*.038;
 float q=sm(14.,32.,T);
 float r=i*.921+clock*.028;
 float tilt=(.228+.58*sin(i*1.749)+(.61+.39*cos(a*.424))*sin(r*1.31)*up);
 float tilt2=.639*cos(a*1.1)+up*.716*sin(i*.787+r*.83);
 return around(zz,i*1.152+.077*clock)*around(yy,tilt2)*around(xx,tilt);
}
mat3 annulus(float i,float clock){return orient(i,clock)*around(zz,crank(i,clock));}
float ringSize(float i){return 10.13+2.846*min(i,2.)+1.926*max(i-2.,0.);}
float toolSize(float i){return i<.5?1.:.391;}
vec3 piston(float i,float j,float clock){
 mat3 a=annulus(i,clock);
 vec3 b=vec3(polar(TAU*j/9.+.11*i),0.);
 return a*b*(ringSize(i)+toolSize(i)*(-3.178+.076*sin(T*.357+j+i)));
}
mat3 rotGate(float j){
 float a=j*PI*.5;
 return around(yy,a)*around(zz,j*1.816+.137*(cu.x-7.)*sm(11.,26.,T));
}
vec3 gateOffset(float j){
 float u=sm(14.517,20.44,T);
 return mix(vec3(.0),vec3(7.63*sin(j*PI*.5),j==0.?-1.46:2.507,7.63*cos(j*PI*.5)),u)+
   (1.42*sm(23.1,29.,T)+72.*du.w)*vec3(sin(j*PI*.5),.73*(mod(j,2.)-.5),cos(j*PI*.5));
}
float dissociate(float i){
 return sm(55.08+i*.07,59.31+.178*i,T);
}
`;
const iv=`out vec3 steelPoint;
out vec4 badge;
`,ifr=`in vec3 steelPoint;in vec4 badge;
float greeble(vec2 c){
 vec2 e=abs(fract(c)-.5);
 return max(e.x,e.y);
}
vec3 mirrorEnvironment(vec3 d,float rough){
 float a=d.y+.21*d.x;
 float x=max(0.,dot(d,normalize(vec3(.26,.566,-1.))));
 vec3 c=mix(vec3(.005,.004,.003),vec3(.094,.169,.249),sm(-.48,.41,a));
 float w=.02+.46*rough;
 c+=nickel*(1.27*sm(w,.0,abs(a-.336))*sm(.51,-.1,d.x)+.167*sm(.112,.0,abs(a-.68)));
 c+=nickel*2.45*pwr(x,28.);
 c+=amber*1.82*pwr(dot(d,normalize(vec3(-.52,-.81,.36))),18.);
 c+=vec3(.91,.816,.637)*1.31*sm(.126+w,.0,abs(d.x+.836))*sm(.141,.373,d.z);
 return c;
}
`;
const furnace=`
 if(eu.w>.5){outColor=vec4(0.);return;}
 vec3 q=steelPoint;
 float k=floor(info.x+.5);
 vec3 unitN=N;
 float id=badge.x,r=badge.y;
 float cold=sm(1.23,4.197,T);
 float heat=du.y;
 float pulse=du.z;
 float power=sm(.18,1.2,T)*.002+cold*(1.-sm(42.4,56.4,T)*.46);
 float sh=shadow(wp+N*.009, .00022);
 float d=length(wp);
 float l=sm(68.,3.,dist);
 vec3 toCenter=-wp/max(.001,d);
 float proj=sat(dot(N,toCenter)),nl=sat(dot(N,ld));
 float vel=vl(q*vec3(11.,14.,17.));
 float broad=vl(q*3.74);
 float stroke=vl(q*vec3(116.,4.,69.));
 float grime=sm(.047,.84,vel)*.29+.37*broad+.28*stroke;
 float normalG=(vl(q*264.)-.5)*.00021+(stroke-.5)*.00072+vel*.000247;
 vec3 base=steel,metal=vec3(.224,.249,.269);
 float rough=.293,em=0.;
 vec3 color=amber;
 if(k==1.){base=steel*.337;metal=steel*.84;}
 else if(k==2.){base=copper*.46;metal=copper*.863;rough=.241;}
 else if(k==3.){base=iridium*.56;metal=iridium*.91;rough=.199;}
 else if(k==5.){base=glass*.921;metal=steel*.21;rough=.461;}
 else if(k==6.){base=glass*.29;metal=steel*.108;rough=.391;}
 else if(k==7.||k==8.){
   base=vec3(.041,.01,.007);rough=.211;metal=copper*.69;
   color=k==7.?mix(amber,vec3(1.,.71,.265),.17+.6*heat):mix(nickel,vec3(.32,.74,1.),r);
   float ping=max(0.,sin(16.*atan(wp.y,wp.x)-cu.x*2.21+id*4.65));
   float initial=sm(2.89+.144*id,3.125+.144*id,T);
   if(badge.w>1.5)initial=sm(1.91+info.y*.109+(20.371-wp.z)*.59,2.039+info.y*.109+(20.371-wp.z)*.59,T);
   float delay=sm(8.+.86*id,10.1+.85*id,T);
   if(badge.w<1.5)initial*=.12+.88*delay;
   em=(k==7.?1.39:2.91)*initial*(.49+.872*r+.713*pwr(ping,11.))*(.82+.33*du.x+heat);
   if(k==7.&&badge.w<.1)em*=.45+.58*sm(27.,45.,T);
 }
 else if(k==9.||k==10.){
   base=vec3(.083,.0002,.001);metal=vec3(.16,.014,.008);
   float u=length(q.xy-vec2(-2.259,.37));
   float blink=exp(-sq((T-.29)*8.63))+exp(-sq((T-1.023)*8.63))+exp(-sq((T-1.756)*8.63));
   float pulse1=.067+.812*blink+.69*sm(1.65,2.81,T)+.043*cos(T*7.8);
   em=(.96+1.2*pulse1)*(k==9.?(.081+.82*sm(.131,.027,u)+.22*lines(u*54.,.236)):1.61);
   color=vec3(1.,.003+.028*sm(.064,.006,u),.0003)*mix(1.,.41,power*.45);
   if(k==9.){
      vec2 uv=q.xy-vec2(-2.259,.37);
      float a=atan(uv.y,uv.x);
      float scratch=vl(q*vec3(182.,204.,71.));
      float rings=lines(7.86*sq(u*11.),.195);
      float prism=sm(1.22,.0,length(uv*vec2(1.,1.9)*7.));
      float rose=sm(.0041,.0012,abs(u-.078-.0171*cos(12.*a)));
      float wake=atan(sin(a-cu.x),cos(a-cu.x));
      float waves=sm(.041,.024,abs(sin(61.23*a)))*sm(.039,.091,u);
      em*=.763+.38*rings+.14*scratch+.39*rose;
      em+=.061*waves+.37*sm(.56,.02,abs(wake))*sm(.046,.09,u)*sm(1.01,2.2,T);
      color+=vec3(.53,.097,.003)*prism*.4;
      metal+=vec3(.061,.014,.002)*rings;
      normalG+=.00021*rings;
   }
   if(k==9.){
       em*=.762+.262*sm(.152,.084,u);
       vec2 l=7.643*(q.xy-vec2(-2.259,.37));
       float pattern=lines(atan(l.y,l.x)*18./PI,.218)*sm(.11,.41,length(l))*sm(1.,.87,length(l));
       float led=sm(.23,.036,length(l));
       float window=sm(.082,.02,abs(length(l+.21)-.813))*sm(.021,.62,l.y-l.x);
       color*=1.-.241*pattern;
       color+=vec3(.53,.216,.019)*led*blink+vec3(.051,.011,.023)*window;
   }
   rough=.094;
 }else if(k==14.){
   base=vec3(.036,.043,.052);metal=vec3(.197,.239,.311);
   float hatch=lines(st.x*77.,.168);
   float brushed=sm(.028,.087,st.y)*(1.-sm(.64,.91,st.y));
   base*=.436+.741*brushed+.19*hatch;
   metal*=.756+.646*brushed;
   color=vec3(1.,.057,.003);
   em=.036*sm(.77,.0,st.x)*(.25+sm(.76,.14,st.y))+sm(.143,.007,st.x)*.17;
   normalG+=.000037*hatch;
   rough=.172+.052*hatch;
 }else if(k==11.){color=mix(amber,vec3(1.,.93,.644),.47+.37*heat);em=cu.w*13.;base=glass;}
 else if(k==12.){
    base=glass*.66;metal=vec3(.073,.058,.048);rough=.245;
    float chain=sm(.045,.488,abs(fract(st.y*48.)-.5));
    normalG+=chain*.0019;
    base*=.45+.55*chain;
 }else if(k==13.){
    base=glass;metal=vec3(.2,.084,.022);rough=.186;
    float flow=st.y*1.6-(T-3.1)*1.917+.21*info.y;
    float wave=exp(-184.*sq(fract(flow)-.5));
    color=mix(vec3(1.,.16,.023),vec3(1.,.7,.31),wave);
    em=(.831+wave*3.71)*sm(2.77+.051*info.y,3.49+.051*info.y,T);
 }
 else if(k==15.||k==16.||k==17.){
    base=vec3(.011,.014,.018);metal=vec3(.151,.171,.212);rough=.151;
    float row=info.y;
    float close=1.91+.11*row;
    float closed=sm(-.014,.013,T-close);
    float shock=exp(-sq((T-close)*12.61));
    float led=sm(.52,.146,vmax(abs(vec3(st-.5,0.))));
    if(k==15.){
       float grille=lines(st.x*21.,.32);
       color=info.z==0.?mix(vec3(.114,.505,1.),vec3(.69,.921,1.),led):vec3(1.,.336,.041);
       em=(.482+.21*led+.34*grille)*(1.43*closed+shock*3.16);
    }else if(k==16.){
       float charge=sm(1.76+.109*row,1.89+.109*row,T);
       float drive=exp(-sq((T-2.87-.071*row)*10.41));
       em=charge*(.644+.736*led+.89*drive);
       color=mix(nickel,vec3(.23,.649,1.),.783*drive);
    }else{
       float sub=info.z;
       float power=sm(close+sub*.078-.017,close+sub*.078+.074,T);
       color=mix(amber,vec3(1.,.88,.41),sat(.091*sub));
       em=power*(1.14+.56*led+shock);
    }
 }
 else if(k==18.){
    base=glass;metal=vec3(.133,.196,.17);
    float t=T-info.y;
    float flash=exp(-sq(6.2*t));
    float strike=sm(-.17,.071,t);
    float led=.731+.269*abs(sin((st.x+st.y)*14.));
    float bank=sm(5.18,6.93,T)*sm(18.71,12.436,T);
    em=bank*led*(.81+1.123*strike+4.41*flash);
    color=mix(vec3(.982,.051,.004),vec3(.163,.672,1.),strike);
    color=mix(color,vec3(.773,.877,1.),flash*.68);
 }
 else if(k==20.){
    base=glass;rough=.206;metal=vec3(.193,.156,.117);
    float delay=.034*info.y+.047*badge.z+.067*badge.x;
    float run=sm(20.61+delay,22.411+delay,T);
    float live=sm(27.862+delay,28.657+delay,T)*sm(41.,37.,T);
    float electrode=abs(fract((steelPoint.x-6.936)*.377+T*.735-delay)-.5);
    float wave=exp(-146.*electrode*electrode);
    float strike=exp(-sq(5.31*(T-28.619-delay)))+exp(-sq(5.31*(T-29.212-delay*.084)));
    em=run*(.581+.374*du.x+.464*live+2.037*wave+2.747*strike)*cu.y;
    color=mix(mix(vec3(.981,.394,.066),vec3(.05,.681,1.),live),vec3(1.,.619,.281),du.x);
    color=mix(color,vec3(1.),clamp(.161*strike+.471*wave,.0,.72));
 }
 float tiling=1.,wear=0.;
 if((k==1.||k==5.||k==2.)&&badge.w<1.5){
   vec2 uv=vec2(atan(q.y,q.x)*16.,q.z+q.x*.424);
   vec2 tile=uv*vec2(3.4,5.1);
   float ao=sm(.494,.421,greeble(tile));
   float fine=lines(uv.y*29.,.242);
   float tiny=sm(.24,.08,length(fract(tile*vec2(1.,2.))-.5));
   float pattern=sm(.37,.071,length(fwidth(tile)));
   tiling=1.-pattern*(.36*(1.-ao)+.27*step(.736,r)*fine+.23*tiny);
   wear+=.24*pattern*sm(.057,.0,abs(greeble(tile)-.438));
   normalG+=ao*.002*pattern;
 }
 // Concentric tooling marks on the wheels. Unit radius = pitch circle.
 if(badge.w>2.5&&badge.w<4.5){
   float Rg=length(q.xy)/badge.z;
   float theta=atan(q.y,q.x)/TAU;
   float crown=sm(.881,.951,Rg);
   float machined=sm(.77,.08,dist*.32);
   float scrape=lines(Rg*315.+.08*vel,.192);
   float knurl=lines(theta*312.,.161);
   float milled=sm(.826,.843,Rg)*sm(.921,.876,Rg);
   float score=lines((Rg-.877)*83.4,.11);
   float count=badge.w>3.5?52.:36.;
   float pitch=lines(theta*count,.179);
   float slot=sm(.957,.946,Rg)*sm(.933,.94,Rg)*pitch;
   float band=sm(.989,.981,Rg)*sm(.952,.96,Rg);
   float nick=vl(q*vec3(51.,46.,199.));
   float stipple=vl(q*vec3(412.,425.,439.));
   float index=lines(theta*count*2.,.129)*milled;
   float damp=sat(.742*scrape+.34*knurl+.487*index+.355*slot+score*milled);
   float wear=sm(.47,.85,.19*vel+.72*nick+.22*stipple+.1*band)*crown;
   tiling*=mix(1.,.821-.34*damp+.18*stipple,machined);
   tiling*=1.-.63*slot;
   metal*=mix(1.,.94-.272*damp+.21*wear,machined);
   normalG=normalG*.512+machined*(scrape*.000034+milled*.000073*score+index*.000095+stipple*.000085);
   rough+=.056*crown+.021*milled+.017*machined*damp;
   if(k==3.){
     base*=mix(vec3(.66,.76,.871),vec3(.339,.443,.507),crown);
     metal*=mix(vec3(.737,.771,.84),vec3(.627,.685,.749),crown);
   }
   if(k==2.){base*=.813;metal*=.83;}
   if(k==8.)em*=.327;
 }
 vec2 f=abs(st-.5);
 float edge=sm(.049,.005,.5-max(f.x,f.y));
 vec3 b=bump(N,wp,normalG*l);
 if(dot(b,N)>.54)N=b;
 base*=tiling*(.51+.807*grime);
 metal*=.746+.392*grime+.09*edge+.32*wear;
 rough+=.229*(grime-.512)+.042*l;
 vec3 view=reflect(-V,N);
 float dotV=sat(dot(N,V));
 vec3 environ=mirrorEnvironment(view,rough)*fres(metal,dotV)*(.29+.71*sh);
 vec3 sun=vec3(1.37,1.34,1.31);
 vec3 fill=normalize(vec3(.306,.473,-.993));
 vec3 main=(base*(.09*nl+.034)+specular(N,V,ld,rough,metal))*sun*sh;
 main+=beaconScale()*(base*.137+specular(N,V,fill,rough+.15,metal))*nickel*(.28+.72*sh);
 main+=environ*.63+base*vec3(.021,.045,.088);
 vec3 lit=main*power;
 // Thermal irradiation from the centre and from the powered bus.
 vec3 tone=mix(vec3(1.,.187,.009),vec3(1.,.71,.398),sat(.12+heat*.63));
 vec3 reflec=fres(metal,dotV);
 float inc=sm(1.-.184*sat(10./d)-rough*.439,1.,dot(view,toCenter));
 lit+=(base*(.11*heat+proj*.89)+inc*reflec*2.31+specular(N,V,toCenter,.43,metal)*.41)*tone*(.162*cu.w+heat*3.31)*min(2.7,123./(d*d));
 lit+=base*.173*power*amber*(.5*sm(.0,1.,N.z)+.31*sm(.3,1.,broad));
 float hot=sm(.3,.82,.38*abs(sin(angleHere(q)))+.32*broad+.35*proj);
 float overTemp=mix(.263,1.,sm(.073,.441,r+.053*badge.y+.111*proj))*(.641+.379*sin(broad*3.17));
 float critical=sm(42.+id*1.233,48.82+id*.271,T);
 lit+=pulse*hot*vec3(.922,.031,.001)*(.46+grime*.94)*sat(14./d)*overTemp*critical;
 if(badge.w>1.5){
   float red=sm(.676,.0,length(q-vec3(-2.259,.37,20.54)));
   lit+=vec3(.758,.002,.00034)*red*red*(.153+vel*.372)*sm(.98,1.76,T);
   if(extra.w>2.5&&extra.w<3.5&&k!=9.)lit+=vec3(.491,.014,.002)*sm(.0,.31,T)*sm(.84,.013,st.x)*(.193+.37*sm(.0,.36,st.y));
   lit+=amber*sm(2.,4.87,T)*.041*(1.-sm(1.8,7.,d));
 }
 if(badge.w>2.5&&badge.w<4.5){
   // Shutter of a service light passes across the train as the gear engages.
   float qx=sm(5.12,5.61,T)*sm(7.93,6.85,T);
   float band=dot(vec3(.421,.586,.035),wp)+1.746-(T-5.34)*.892;
   vec3 beam=mix(amber,vec3(1.,.744,.392),.74*sm(.183,.034,abs(band)));
   lit*=1.-qx*.226;
   lit+=beam*qx*exp(-11.*band*band)*(.342*base+reflec*(.51+.31*vel));
 }
 if(extra.w>3.5&&badge.w==2.){
   float local=T-extra.x;
   float discharge=exp(-sq((local-.047)*3.992));
   float powertrain=sm(-.083,.161,local);
   float state=sm(6.2,7.73,T)*sm(16.74,13.72,T);
   float inside=sm(1.89,.633,length(q.xy));
   vec3 plasma=mix(vec3(.65,.074,.016),vec3(.13,.541,1.),powertrain);
   lit+=plasma*state*(.055+1.29*discharge+.69*inside)*(reflec*1.273+base*.49+.021);
 }
 lit+=color*em;
 // The cold ion pulse travels around the bus before the iron warms up.
 // Facing shells see the writing surface reflected in the brushed metal.
 float gather=.71*sm(22.,31.,T)*(1.-sm(36.,42.74,T));
 float front=sin(atan(wp.z,wp.x)*3.+id*.733+wp.y*.199-cu.x*.823);
 float reaction=.33+.67*sm(.11,.81,front);
 vec3 blue=vec3(.092,.448,1.);
 vec3 discharge=vec3(.238,.719,1.)*gather*reaction;
 lit+=discharge*(base*(.47*proj+.057)+(.412*inc+.4*proj)*reflec+specular(N,V,toCenter,.361,metal))*(.38+1.13*sat(13./d));
 if(badge.w<.5){
   float zone=sm(12.,23.,T)*sm(51.,41.,T);
   float trail=abs(fract(.5+(badge.z*.038+.013*id*T)-(cu.x*.214+id*.639))-.5);
   float ping=1.-sm(.01,.203,trail);
   float carrier=sm(.81,.36,abs(sin(cu.x*.672+id)));
   lit+=blue*ping*zone*carrier*((.16+1.31*proj)*base+reflec*.37);
   if(k==8.)lit+=vec3(.181,.676,1.)*(ping*zone*2.7);
   if(k==7.)lit=mix(lit,lit*vec3(.553,1.59,3.2),gather*.57*sm(.1,.64,r));
 }
 if(badge.w>1.5){
    float axial=1.-sm(.072,2.71,abs(q.z-(20.41-3.24*(T-3.12))));
    float bore=1.-sm(1.67,3.97,length(q.xy));
    float pulse=sm(2.97,6.73,T)*sm(14.01,12.061,T);
    float arc=sm(.4,.963,sin(q.z*.732-T*3.01+4.*atan(q.y,q.x)));
    float strobe=.553*axial+.636*arc*pulse;
    lit+=vec3(.738,.496,.317)*strobe*bore*(base*.823+reflec*1.47);
 }
 if(badge.w==1.&&T<14.99){
   float hit1=exp(-sq((T-11.297)*8.638)),hit2=exp(-sq((T-11.998)*8.238));
   float jet=sm(10.41,11.15,T)*sm(14.91,12.68,T);
   float f=jet*(.15+.07*sin(2.761*T+badge.z));
   float front=hit1*sm(.96,.0,badge.x)+hit2*sm(.32,1.,badge.x);
   vec3 ripple=mix(amber,vec3(.778,.933,1.),front*sm(7.9,7.03,q.x));
   lit+=ripple*(f+.71*front)*(base*.681+reflec*.474+sm(7.153,6.958,q.x)*1.188);
 }
 if(badge.w<1.65){
   float hot0=sm(42.,51.,T)*sm(54.54,52.,T);
   float vent=(.123+.877*sm(.43,.81,vl(q*2.713+id*43.)));
   float glow=sm(.51,.82,.64*vent+.67*proj);
   lit*=1.-hot0*.189;
   lit+=hot0*glow*vec3(.486,.023,.00097)*overTemp*critical;
 }

 if(badge.w>4.5){
    float comet=exp(-3.11*sq(badge.z-6.*fract((T+badge.x*.21)*.933)));
    vec3 ray=mix(amber,vec3(.073,.473,1.),sm(18.,22.1,T));
    lit=lit*.776+comet*ray*(.29*base+.81*reflec);
    if(k==19.)lit+=ray*(.982+4.16*comet);
 }
 if(badge.w>1.5 && k!=7. && k!=8. && k!=9. && k!=10. && k!=13. && k<15.){
    // Blackened titanium and electroplated contact surfaces in the lock.
    float strip=sm(3.3,4.636,T)*sm(14.75,13.25,T);
    float gate=sm(.49,.823,cos(dot(q,vec3(1.173,3.953,.84))+T*1.031));
    float stroke=cos(dot(view,vec3(4.83,2.3,4.17))-T*.62)*.5+.5;
    float highlight=sat(.41*gate+.83*pwr(stroke,6.7));
    float spec=sm(.023,.0,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
    float a=badge.w>2.5?1.:.4;
    float darkness=(.392+.22*a)*(.84+.16*strip);
    vec3 c=mix(vec3(.173,.227,.342),vec3(.836,.941,1.076),highlight);
    if(k==2.)c=mix(vec3(.521,.321,.205),vec3(1.1,.966,.82),highlight);
    if(k==3.&&badge.w>2.5&&badge.z<.6){
      c*=mix(vec3(1.),vec3(.843,.461,.289),sm(.897,.974,length(q.xy)/badge.z));
    }
    float angle=dot(view,vec3(.33,-.612,.179));
    float axis=sin(T*.914+angle*.78+wp.z*.47)*.8;
    float sweep=sm(.138,.014,abs(angle-axis));
    float hot=sweep*(.73*spec+.334)*(.276+.71*sh);
    lit=mix(lit,lit*c,darkness*1.408);
    if(badge.w>2.5 && k==3.)lit*=mix(vec3(1.),vec3(.668,.72,.873),sm(.823,.951,length(q.xy)/badge.z));
    lit+=reflec*(hot+.027*spec)*vec3(.916,.991,1.2)*power;
 }
 // Brownout travels from the outermost conductor to the emitter tips.
 float bandDelay=sm(28.,7.,length(wp));
 float blackout=sm(54.011,54.362,T-.171*bandDelay)*(1.-sm(55.028,55.29,T));
 vec3 quench=lit*vec3(.027,.008,.004);
 quench+=vec3(.011,.021,.044)*(base*.4+reflec*.221)*(.31+.69*sh);
 lit=mix(lit,quench,blackout);
 // Two legs of the wave path: from the centre to this plate, then to the lens.
 if(T>54.87&&T<58.68){
   float onset=sm(54.87,55.,T)*sm(58.68,58.23,T);
   float age=T-55.-.00584*(length(wp)+length(eye-wp)-length(eye));
   float flash=onset*sm(-.011,.178,age)*exp(-max(.0,age-.18)*3.172);
   float peak=onset*exp2(-sq((age-.178)*10.41));
   vec3 flashTint=mix(vec3(1.,.471,.115),vec3(1.,.737,.517),peak);
   lit*=mix(1.,mix(.177,1.,sm(-.027,.213,age)),onset);
   lit+=flashTint*flash*6.417*(.024*base+1.832*proj*base+.82*inc*reflec);
   lit+=vec3(1.,.519,.237)*.37*peak*sm(.47,.28,abs(dot(N,V)));
 }
 col=lit;
`;
const shadeOpt={v:iv,f:ifr+`
 float beaconScale(){return 1.44;}
 float angleHere(vec3 p){return p.x*2.1+p.y*3.76+p.z*.46;}
`,name:'钛金属与传热'};

// Launch cradle folded in eight arcs around the four locks. The sockets
// on one side are slightly lower, so the bus follows a shallow saddle.
function cradle(){
 const m=mesh(),{tag,box,tube}=m;
 for(let a of [-1,1]){
    tag(1);box([0,.284*a,0],2.417,.154,.346);
    tag(2);box([0,.369*a,.032],2.417,.021,.247);
    tag(3);box([0,.256*a,.161],2.417,.133,.061);
    tag(6);box([0,.247*a,.207],2.273,.084,.052);
    tag(19);box([0,.249*a,.231],1.821,.033,.024);
    tag(2);tube([-1.209,.313*a,.244],[1.209,.313*a,.244],.029,.029,6);
    tag(3);tube([-1.209,.139*a,.049],[1.209,.139*a,.049],.024,.024,7);
    tag(1);tube([-.925,.281*a,0],[.882,-.289*a,0],.073,.081,6);
    tag(3);tube([-.746,.222*a,0],[.133,-.054*a,0],.084,.089,6);
 }
 tag(1);box([.963,0,.017],.429,.994,.487);
 tag(2);box([1.028,0,.043],.134,1.071,.562);
 tag(5);box([1.013,0,.314],.312,.792,.152);
 tag(3);box([1.027,0,.371],.186,.719,.087);
 tag(19);box([1.024,0,.421],.068,.347,.036);
 for(let i=-2;i<=2;i++){
    tag(1);box([-.857+.121*i,0,.047],.073,.693,.221)
 }
 return m
}
function clockwork(s){
 const both=(m,vs,name)=>s.solid(m,vs,furnace,{...shadeOpt,name});
 const gate=both(vestibule(),`
   float j=eu.x;
   steelPoint=p;
   badge=vec4(0.,hash11(floor(7.*A.x-A.y)),0.,2.);
   if(K.w>3.5){
      float t=T-K.x;
      float sign0=K.x<8.?-1.:K.x<9.?1.:K.x<10.?-1.:1.;
      float rpm=sign0*(.292*cu.x+.51*sm(-.6,.422,t)+.097*sin(t*1.827));
      float stroke=sm(-.238,.13,t)-.021*sin(33.*(t-.094))*sm(.081,.149,t)*sm(.461,.118,t);
      if(K.w>4.5){
         // The end exposed to the beam slides, its fixed end enters a sleeve.
         float radius=dot(p.xy,polar(K.y));
         float r=K.x<8.?1.53:K.x<9.?1.69:K.x<10.?2.01:2.33;
         p.xy+=polar(K.y)*stroke*(K.w>5.5?clamp(r+.021-radius,.0,K.z):K.z)*.943;
      }
      p.xy=rot(rpm)*p.xy;n.xy=rot(rpm)*n.xy;
   }else if(K.w>.5&&K.w<1.5){
      vec2 hub=vec2(.37+K.y,20.417);
      float cycle=T-1.91-.11*K.z;
      float tilt=-1.041*sm(-.051,.123,cycle)+.14*sin(cycle*37.46)*sm(.13,.19,cycle)*sm(.46,.17,cycle);
      p.yz=hub+rot(tilt)*(p.yz-hub);
      n.yz=rot(tilt)*n.yz;
   }else if(K.w>2.5){
      vec2 hub=vec2(-2.259,.37)+K.xy;
      float delta=.031*sm(.18,.54,T)+.071*sm(.958,1.392,T)+.775*sm(1.769,3.219,T);
      float shutter=delta+.033*sin((T-2.806)*21.)*sm(2.77,2.9,T)*sm(3.47,2.939,T);
      p.xy=hub+rot(shutter)*(p.xy-hub);
      n.xy=rot(shutter)*n.xy;
   }else if(K.w>1.5){
      vec2 origin=vec2(-2.259,.37);
      float gauge=PI*(1.34*sm(1.69,3.51,T)+.31*sm(3.51,4.27,T));
      p.xy=origin+rot(gauge)*(p.xy-origin);
      n.xy=rot(gauge)*n.xy;
   }
   mat3 frame=rotGate(j);
   // The launch tube telescopes to a short coupling behind the drive.
   p.z+=3.781*sm(14.31,20.44,T)*sm(18.736,10.83,p.z);
   p=frame*p+gateOffset(j);n=frame*n;
 `,'点火室');
 const race=both(cradle(),`
    float k=float(gl_InstanceID),i=floor(k/12.),side=mod(k,12.)<6.?1.:-1.,j=mod(k,6.);
    float delta=(j+.5+p.x/2.418)/6.;
    float deploy=sm(14.48,20.418,T);
    float tick=sm(14.475,20.418,T+.089*sin(delta*TAU));
    float a=i*PI*.5+side*(.133+delta*(PI*.25-.133))*tick;
    float y=mix(gateOffset(1.).y,gateOffset(0.).y,pwr(cos(a),4.));
    float rad=15.14+7.63*sm(14.517,20.44,T)+1.18*sm(14.31,20.44,T)+1.417*sm(23.1,29.,T);
    float s=sm(.001,.214,deploy);
    vec3 r=vec3(sin(a),0.,cos(a)),x=vec3(cos(a),0.,-sin(a))*side;
    steelPoint=p;
    float swing=.448*sin(PI*deploy)*sin(6.*PI*delta);
    p=r*(rad+p.z*s)+yy*(y+p.y*s+swing);
    n=mat3(x,yy,r)*n;
    badge=vec4(i,hash11(k),j,5.);
    extra=vec4(j+st.x,i,side,0.);
 `,'外部汇流环');
 const gear=both(gearwork(36,8,true),`
   float j=eu.x;
   float i=mod(float(gl_InstanceID),13.);
   float angle=(i+.143)*TAU/13.;
   float spin=.57*(cu.x-1.74)*(mod(i,2.)<1.?1.:-1.);
   float size=i==6.?.62:.411+.027*mod(i,3.);
   vec3 center=vec3(polar(angle)*(3.81-.38*mod(i,3.)),19.949);
   spin+=i;
   if(i>=7.&&i<=9.){
      spin=pinionPhase(i,cu.x);
      center=pressureShaft()+vec3(1.32*polar(pressureAngle(i)),0.);
      size=.54;
   }
   steelPoint=p*size;
   mat3 frame=rotGate(j)*around(zz,spin);
   p=frame*p*size+rotGate(j)*center+gateOffset(j);
   n=frame*n;badge=vec4(i,hash11(i),size,3.);
 `,'联动齿盘');
 const drive=both(gearwork(52,10,true),`
   float j=eu.x;
   float spin=driver(cu.x);
   vec3 center=pressureShaft();
   float size=.78;
   mat3 frame=rotGate(j)*around(zz,spin);
   steelPoint=p*size;
   p=frame*p*size+rotGate(j)*center+gateOffset(j);
   n=frame*n;badge=vec4(0.,.8,size,4.);
 `,'压力传动');
 const flywheel=(tier)=>both(casting(tier),`
    float k=float(gl_InstanceID),sector=mod(k,48.);
    float i=floor(k/48.),ct=cu.x;
    float tier=${tier}.;
    float rad=ringSize(i);
    float secondary=0.;
    if(tier>.5){
      secondary=i;
      i=floor(i/3.);
      rad=ringSize(i)+1.126+(mod(secondary,3.)-1.)*.222;
    }
    float az=sector*TAU/48.;
    vec3 center=vec3(16,0,0);
    float h=hash11(i*48.+sector);
    mat3 turntable=annulus(i,ct);
    if(tier>.5){
      float amp=.049+.161*sm(16.,25.,T)*(.41+.59*P.y);
      if(T>=26.4)amp*=.32;
      if(i>4.9)amp+=T<26.4?.82*sm(13.14,17.35,T):.036; amp*=1.-.88*sm(55.,57.7,T);
      turntable=orient(i,ct)*around(xx,amp*(mod(secondary,3.)-1.)+.33*amp*cos(ct*.14+i))*around(zz,-crank(i,ct)*(.79+.147*mod(secondary,3.)));
    }
    mat3 frame=turntable*around(zz,az);
    if(K.x>.5&&mod(sector+(tier>.5?mod(secondary,3.):i),tier>.5?8.:4.)>.5)p=center;
    float ext=dissociate(i);
    float slide=ext*(106.+i*4.8+7.1*h)*(rad/16.)/(tier>.5?.365:.641);
    p.x+=slide;
    p.z+=ext*(h-.5)*3.5;
    steelPoint=p;
    float rad0=length(p.xy);
    float ratio=tier>.5?.365:.641;
    float thick=rad/16.;
    // Keep the teeth of adjacent annuli clear across every inclination.
    float sphere=rad+ratio*(rad0-16.);
    vec2 xy0=normalize(p.xy)*sqrt(max(.0001,sphere*sphere-sq(thick*p.z)));
    p=frame*vec3(xy0,p.z*(rad/16.));
    n=frame*n;
    badge=vec4(i,h,sector,0.);
 `,tier?'游丝轨道':'飞轮');
 const major=flywheel(0),thin=flywheel(1);
 const jaws=both(pistons(),`
    float k=float(gl_InstanceID);
    float i=floor(k/9.),j=mod(k,9.);
    float u=sm(21.+i*1.3,27.+i*1.3,T);
    float r=dissociate(i);
    vec3 axis=vec3(1,0,0);
    mat3 frame=annulus(i,cu.x)*around(zz,TAU*j/9.+.11*i);
    float dz=(1.-u)*.527+1.28*r;
    steelPoint=p;
    float pivot=K.w>2.5&&K.w<3.5?sm(8.671,8.019,p.x):1.;
    if(K.w>3.5){
       vec3 hinge=vec3(7.654,.35*cos(K.y),.35*sin(K.y));
       vec3 shaft=vec3(.0,-sin(K.y),cos(K.y));
       float release=T-28.657-.041*K.z-.226*i-.023*j;
       float engage=sm(-.419,.173,release);
       float angle=.074+.571*engage+.027*sm(.042,.14,release)*sm(.719,.19,release)*sin(release*26.);
       angle+=.096*sm(32.,38.,T)*sin(.917*cu.x+K.z+.341*j+i);
       mat3 adjust=around(shaft,-angle);
       p=hinge+adjust*(p-hinge);n=adjust*n;
    }
    if(K.w>.5&&K.w<2.5){
       float drive=K.w==1.?.56:-1.26;
       float slide=drive*(cu.x*.87+j+1.064*sin(.614*T));
       p.yz=rot(slide)*p.yz;n.yz=rot(slide)*n.yz;
    }
    p.x+=(.076*sin(T*.357+j+i)+dz)*K.x*.5*pivot;
    p.x+=.011*sm(9.67,10.121,A.x);
    p=vec3(ringSize(i),0.,0.)+toolSize(i)*(p-vec3(10.13,0.,0.));
    p.x+=r*(70.+3.*j);
    p=frame*p;n=frame*n;
    badge=vec4(i,hash11(k),j,1.);
 `,'注能活塞');
 // Test the complete bounding cylinder in camera space and again in
 // the orthographic light frustum. The viewport may be a tile of an 8K print.
 const apertures=u=>{
   const v=(a,j)=>a.slice(j,j+3);
   if(u.depthOnly===1){
      let planes=[];
      for(let j=0;j<3;j++)for(let d of [-1,1])planes.push([mul(v(u.sunCam,j*3),d),1/u.shadowScale[j]]);
      return {origin:u.sunFocus,planes}
   }
   let f=v(u.cam,6);
   const m=[.5*u.R[0]/u.R[1]/u.fl,.5/u.fl];
   let planes=[[f,-u.nearZ]];
   for(let j=0;j<2;j++)for(let d of [-1,1]){
      let angle=m[j]*(1.-d*2.*(u.J[j]+(u.paneShift?.[j]||0))/u.R[j]);
      planes.push([unit(mad(mul(v(u.cam,3*j),d),f,angle)),0])
   }
   return {origin:u.eye,planes}
 };
 function airlock(u,t){
    const {origin,planes}=apertures(u);
    const a=smooth(14.517,20.44,t),b=1.42*smooth(23.1,29.,t);
    const active=[];
    for(let j=0;j<4;j++){
       const dir=[sin(PI*.5*j),0,cos(PI*.5*j)];
       const at=sub(mad([0,a*(j?2.507:-1.46)+b*.73*(j%2-.5),0],dir,a*7.63+b),origin);
       const visible=(z,h,r)=>planes.every(([n,w])=>{
           const f=dot(n,dir);
           return dot(n,at)+f*z+w+.09+abs(f)*h+r*sqrt(max(0.,1.-f*f))>.0;
       });
       if(visible(15.66,5.14,5.11))active.push([{...u,eu:[j,0,0,0]},visible(19.988,.374,4.611)]);
    }
    // The iris and its overlapping plates can cover almost the whole sensor.
    // Seed early depth rejection, leaving several depth units for exact ties.
    if(!u.depthOnly&&t<8.7){
       const g=s.gl;
       g.colorMask(false,false,false,false);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(.62,16);
       for(const [q,present] of active){
          const pre={...q,eu:[q.eu[0],0,0,1]};
          gate(pre);if(present){gear(pre,13);drive(pre)}
       }
       g.disable(g.POLYGON_OFFSET_FILL);g.colorMask(true,true,true,true);
    }
    for(const [q] of active)gate(q);
    for(const [q,present] of active)if(present)gear(q,13);
    for(const [q,present] of active)if(present)drive(q);
 }
 return (u,t)=>{
  if(t<63.9){
    if(t<26.4){airlock(u,t);if(t>=14.48)race(u,48)}
    major(u,48*6);thin(u,48*18);jaws(u,27)
  }
 }
}
const spaceLib=`
float pointsOfLight(vec3 d,float size,float chance,float power){
 vec3 c=d*size,cell=floor(c);
 vec3 rnd=hash33(cell);
 float alive=sm(chance,1.,rnd.x);
 vec3 v=fract(c)-.5-(rnd.yzx-.5)*.322;
 float bright=exp2(-max(14.,204.*sq(power))*dot(v,v));
 return alive*bright;
}
vec3 sidereal(vec3 d,float amount){
 vec3 p=d*2.1+vec3(3.,6.,7.);
 float mist=f3(p*1.52+.51*vl(p*4.));
 float cloud=sm(.15,.75,mist)*sm(.599,.073,abs(dot(d,vec3(.365,.864,-.421))+.312*(vl(p*2.)-.5)+.24));
 float tilt=sm(-.47,.6,d.x+.39*d.z);
 vec3 wall=mix(vec3(.024,.062,.103),vec3(.104,.041,.018),tilt);
 vec3 ink=vec3(.00171,.00328,.00813);
 vec3 lit=ink+wall*cloud*(.191+1.27*vl(p*5.7));
 vec3 stars=vec3(.52,.72,1.)*pointsOfLight(d,121.,.897,.71)+vec3(1.,.761,.498)*1.37*pointsOfLight(d,46.,.924,.92)+vec3(.38,.57,.821)*.8*pointsOfLight(d,275.,.752,.69);
 return amount*(lit+stars*(.66+.934*cloud));
}
`;
const starlight=`
uniform vec3 solCenter;
uniform vec4 solar; // radius, local time, ignited, activity
uniform vec4 radiation; // birth, luminance, prominence, lens
mat3 meridian(){
 float t=solar.y-65.;
 return around(normalize(vec3(-.18,1.,.329)),.047*t);
}
vec3 convection(vec3 q,float tm) {
 vec3 w=q*3.13;
 float u=vl(w+vec3(tm,0.,.21*tm));
 float v=vl(w.yzx+vec3(2.,tm*.59,.17));
 float s=vl(w.zxy-vec3(12.,0.,tm));
 vec3 warp=q+.253*cross(q,vec3(s,v,u)-.5);
 w=warp*7.1;
 u=vl(w+vec3(.51*tm,2.,.73*tm));
 v=vl(w.yzx+vec3(1.,.62*tm,0.));
 s=vl(w.zxy-vec3(.831*tm,0.,12.));
 return warp+.122*cross(normalize(warp),vec3(u,v,s)-.5);
}
vec3 flux(vec3 p,float tm){
 float a=vl(p*13.+tm*.41);
 float b=vl(p*21.+tm*.69-13.4);
 float c=vl(p*34.-tm*.39);
 float v=a*1.218+b*.577+c*.25;
 vec3 q=p+.046*vec3(b-c,a-b,c-a);
 float p1=vl(q*47.+tm);
 float p2=vl(q*88.+tm*.84);
 float p3=vl(q*131.-tm*.61);
 float p4=vl(q*277.+tm);
 float g=vl(q*378.+tm*.761);
 float fine=(p1-.5)*.5+(p2-.5)*.49+(p3-.5)*.46+(p4-.5)*.49+(g-.5)*.3;
 float detail=.52*abs(2.*p1-1.)+.22*abs(2.*p2-1.)+.17*p3;
 float face1=1.-sm(.0,.38,abs(v+fine*.172-1.46));
 float pust=1.-sm(.0,.061,abs(p3-.454));
 float bright=.21*face1+.23*(v-.778)+.47*fine+.217*pust+.11*p4-.084;
 float hole=sm(.714,.911,a*.66+.23*b+.17*c+.12*fine);
 float line=sm(.067,.0,abs(v-1.51+.04*fine));
 return vec3(bright-.16*hole,detail+line*.407,hole);
}

// Paired magnetic poles. Fibrils along the penumbra keep their phase as
// the sphere turns. Two cooler umbrae break up into a trail of little pores.
vec3 photosite(vec3 dir,vec3 site,vec3 along,float radius,float tm){
  vec3 at=dir-site;
  if(dot(at,at)>radius*radius*21.16)return vec3(0.);
  vec3 dx=normalize(cross(site,along)),dy=cross(dx,site);
  vec2 uv=vec2(dot(dx,at),dot(dy,at))/radius;
  float base=length(uv);
  vec3 tidal=vec3(1.56*uv,.094*tm+2.);
  float undulate=vl(tidal);
  vec2 q=uv+vec2(undulate-.5,vl(tidal-13.)-.5)*.527;
  q.y+=.087*q.x*q.x+.051*sin(tm*.83+3.*uv.x);
  vec2 local=q*.99;
  float pen=length(local*vec2(.83,1.13));
  vec2 s1=q-vec2(1.527,.237),s2=q+vec2(1.783,-.016);
  pen=min(pen,min(length(s1*vec2(1.94,2.5)),length(s2*vec2(2.4,2.28))));
  vec2 sweep=normalize(q+vec2(.0001));
  float smear=.31*base+.177*tm;
  float fibre=vl(vec3(sweep*36.,smear))*.543+vl(vec3(sweep*63.,smear+10.))*.267+vl(vec3(sweep*12.,smear+4.))*.19;
  float spark=vl(vec3(q*17.7,tm*.118));
  float d=pen+.617*(fibre-.51)+.34*(spark-.471);
  float nucleus=sm(.921,.379,d);
  float fringe=sm(1.571,.684,d-.211)*(.4+.61*fibre);
  float split=sm(.913,.426,abs(2.37*q.x-.68*q.y+.224*(spark-.71)))*sm(.6,1.,q.y+.66);
  float pores=sm(.772,.955,vl(vec3(uv*4.15,.136*tm))+.271*(spark-.237))*sm(2.77,1.48,base)*sm(.81,.31,abs(q.y));
  float facula=sm(3.61,1.6,base)*(.41+.661*undulate);
  return vec3(sat(nucleus*(1.-.741*split)+.692*pores),fringe,facula);
}
vec3 heatMap(float strength){
 float g=sat(strength);
 vec3 c=mix(vec3(.068,.0028,.0009),vec3(.739,.056,.0041),sm(-.06,.37,g));
 c=mix(c,vec3(2.53,.491,.014),sm(.21,.669,g));
 c=mix(c,vec3(4.26,1.73,.18),sm(.522,.891,g));
 c=mix(c,vec3(9.16,4.79,1.092),sm(.77,1.,g));
 return c*(1.+2.65*max(0.,strength-1.));
}
`;
const photosphere=`
 vec3 normal=normalize(wn);
 float mu=sat(dot(normal,V)),s=solar.y;
 float tm=(s-60.)*.367;
 vec3 chord=normalize(meridian()*normal);
 vec3 p=convection(chord,tm);
 vec3 drift=flux(p,tm);
 float wide=f3(p*4.7-tm*.13);
 float seed=sm(.2,.6,radiation.x);
 float v=drift.x+.521+.067*(1.-wide)+.166*(drift.y-.45);
 float far=sm(.1,.94,mu);
 v+=.141*(wide-.473)+.111*far-.26*drift.z;
 float edge=sm(.27,.05,mu);
 v+=(.125+.057*velvet(p))*edge;
 v-=.18*(1.-solar.z)+.156;
 v+=.58*(drift.x-.242)-.054;
 v+=.17*(solar.w-1.);
 v-=.106*solar.z;
 float vein=vl(p*27.-tm*.23);
 float pore=sm(.616,.836,wide+.41*(vein-.39))*sm(.094,.64,solar.z);
 v-=pore*(.041+.178*sm(.433,.69,vein));
 v+=.133*sm(.47,.76,vein)*sm(.38,.78,drift.y);
 // The slower convective cells have a longer lifetime than their bright margins.
 // Give the quiet photosphere very fine grain while the turbulent latitudes
 // carry bands of tangled, high temperature gas.
 float fines=vl(168.*chord+3.3*p+tm*1.31);
 float cells=vl(432.*chord+16.7*p+tm*1.086);
 float edge1=sm(.031,.224,abs(fines-.511+.27*(cells-.513)));
 float quiet=.245+.229*edge1+.548*cells+.155*(vl(627.*chord-tm)-.5);
 vec3 field=chord*2.57+(p-chord)*2.073;
 float region=f3(field+vec3(.091*tm,.0,.37));
 float fluxB=vl(field*1.923+tm*.071);
 float mask=sm(.13,.74,region*.93+.33*fluxB-.077);
 float dim=sm(.427,.203,.81*region+.19*fluxB+.057*drift.x);
 float plage=sm(.59,.793,region+.237*(fluxB-.513)+.11*drift.x);
 float flare=.851*sm(.568,.884,vein)*sm(.21,.79,drift.y);
 float cv=.53+.102*solar.z-.092*dim+.088*plage+.17*(solar.w-1.);
 v=mix(cv,v,.572+.254*mask);
 v+=.148*(quiet-.615)+.293*(region-.487)+.095*plage-.133*dim+.107*flare;
 float limb=.201+.799*pwr(mu,.91);
 v+=.069*sm(.48,1.,mu)-.047*sm(.65,.023,mu);
 vec3 hot=heatMap(v);
 hot*=.672+.211*solar.z;
 hot*=.968-.753*drift.z;
 hot+=vec3(.929,.265,.061)*(.037+.208*sm(.51,.824,drift.y))*(quiet+.355);
 hot*=limb;
 hot*=mix(vec3(1.,.581,.39),vec3(.967,1.041,1.55),pwr(mu,.939));
 float hotRim=sm(.207,.01,mu);
 hot+=vec3(.896,.143,.007)*.64*hotRim*(.63+.741*quiet);
 hot+=vec3(1.,.27,.021)*1.43*sm(.137,.027,mu);
 // The two regions rotate with the luminous arch, even on the far side.
 vec3 a0=normalize(vec3(.96104,.243,-.1317));
 vec3 a1=normalize(vec3(.6472,-.411,-.642));
 vec3 f0=photosite(chord,a0,vec3(.1,1.,-.311),.054,tm);
 vec3 f1=photosite(chord,a1,vec3(.39,1.,.288),.033,tm);
 vec3 band=max(f0,f1);
 float hotStage=.793+.195*solar.z;
 hot+=(hot+.16)*.466*(.4+plage+quiet*.537)*band.z*limb;
 hot*=exp(-2.816*hotStage*band.y);
 hot=mix(hot,vec3(.058,.0034,.001)*(.183+1.186*quiet),band.x*hotStage);
 // The last coal contracts to the colour of the opening pilot light.
 float fire=radiation.w;
 float core=sm(.564,1.,mu);
 float ruby=sm(.238,.984,fire);
 hot=mix(hot,hot*vec3(.516,.039,.008)+vec3(1.,.017,.00067)*(.39+.32*core),ruby);
 vec3 ember=vec3(1.,.013,.00031)*(6.17+35.72*core*core);
 col=hot*radiation.y+ember*pow(fire,4.)*.198;
`;
const corona=`void main(){
 vec3 d=ray(uv()),to=solCenter-eye;
 float dist=length(to);vec3 axis=to/dist;
 float along=dot(d,axis);
 vec3 pos=d-axis*along;
 float rho=length(pos)*dist/max(.002,solar.x);
 if(along<0.){outColor=vec4(0.);return;}
 vec3 radial=normalize(pos+vec3(.00001));
 float x=max(0.,rho-.965),tm=(solar.y-60.)*.212;
 vec3 p=radial*(1.+x*.21)+x*axis*.138;
 float a=f3(p*7.+tm*.51);
 float b=vl(p*29.-tm*.31);
 float f=vl(p*134.+tm*1.794);
 float flicker=.76+.54*a+.13*b;
 float shaft=vl(p*225.+x*6.)*vl(p*23.-tm*.13);
 float w=sm(.49,.811,a)*.93+.127*b;
 float warp=.164*a+.077*b+.018*f;
 float halo=exp(-max(0.,x-.02)*4.23);
 vec3 c=vec3(1.,.314,.041)*(.177*halo+.051*exp(-1.43*x))*(.721+.453*a);
 c+=vec3(1.,.436,.091)*exp(-x*(6.08-3.11*w))*(.29*w+.11*shaft);
 c+=vec3(.986,.219,.014)*(.21+.94*sm(.33,.691,shaft))*exp(-x*8.3)*.29;
 c+=vec3(1.,.201,.019)*sm(.196,.01,x-warp+.146)*w*.714;
 c+=vec3(1.,.379,.056)*exp(-x*24.3)*flicker;
 c+=vec3(1.,.661,.184)*exp(-x*49.4)*2.03;
 c*=radiation.y*mix(.49,1.,solar.z);
 c+=vec3(1.,.007,.000413)*sq(radiation.w)*(.075*exp(-x*.33)+.493*exp(-x*1.863));
 outColor=vec4(max(vec3(0),c),1.);
}`;
function flareMesh(){
 const m=mesh();
 m.grid(55,1,(u,v)=>[u,v,0]);
 return m;
}
const eruptionVS=`
  float i=float(gl_InstanceID);
  float group=floor(i/17.);
  vec3 rand=hash33(vec3(group,5.,3.));
  vec3 g=hash33(vec3(i+12.,2.7,4.3));
  float a=TAU*rand.x,y=(rand.y-.5)*2.,xz=sqrt(max(0.,1.-y*y));
  vec3 anchor=vec3(cos(a)*xz,y,sin(a)*xz);
  if(group<1.)anchor=normalize(vec3(.517,.484,.848));
  else if(group<2.)anchor=normalize(vec3(-.53,.26,-.822));
  else if(group<3.)anchor=normalize(vec3(-.329,-.762,-.56));
  else if(group<4.)anchor=normalize(vec3(.174,-.936,.276));
  vec3 b=normalize(cross(anchor,yy)),c=cross(b,anchor);
  float tm=(solar.y-65.)*(.397+.204*rand.y)+rand.z*11.;
  float tilt=rand.x*7.+.44*sin(tm)+.41*(g.x-.5);
  if(group<4.)tilt=.4+.58*cos(tm*.402)+g.y*.112;
  vec3 u=cos(tilt)*b+sin(tilt)*c;
  vec3 v=cross(anchor,u);
  float life=.36+.64*sq(.5+.5*sin(tm));
  float broad=group<4.?(.201+.087*life):(.039+.183*sq(rand.z))*life;
  float height0=group<4.?.226+.133*sin(tm):(.038+.338*pwr(rand.z,4.))*life;
  height0*=mix(.378,1.,radiation.z)*(.817+g.x*.21);
  float t=A.x,x=(t-.5)*PI;
  float h=cos(x);
  float r=sin(x)*broad;
  float ripple=.36*sin(tm*2.14+g.y*.5+6.14*t)+.5*sin(18.*t+tm+g.z*2.);
  float loft=height0*h*(1.+.053*ripple);
  float w=(g.x-.5)*.2+(g.y-.5)*.17*sin(x*2.+tm);
  vec3 line=anchor*(.966+loft-.074*sq(1.-h))+u*(r+w*.26+height0*sq(h)*.31)+v*(ripple*broad*.16+w*.13);
  vec3 dir=normalize(u*cos(x)*broad-anchor*sin(x)*height0);
  mat3 rotStar=transpose(meridian());
  p=rotStar*line*solar.x+solCenter;
  vec3 side=normalize(cross(rotStar*dir,eye-p));
  float width=solar.x*(.00081+.00218*sq(g.z));
  width*=.69+.52*h;
  p+=side*width*(A.y-.5)*2.;
  info=vec4(t,g.x,group,ripple);
  extra=vec4(h,life,tm,g.y);
`;
const eruptionFS=`
 float t=st.x,u=st.y;
 float rand=info.y;
 float wave=.49+.51*sin(31.*t-4.*extra.z+rand*4.+info.w*4.1);
 float light=sm(.55,.006,abs(u-.5));
 alpha=light*(.143+.547*wave)*(.46+.54*extra.y)*radiation.z;
 col=vec3(1.,.093+.116*wave,.009)*(1.381+2.71*rand)*radiation.y;
`;

// Two magnetic arcades. An asymmetric helix expands and rains back down
// between paired footpoints. Thin hot strands are nested in a thicker sheath.
function coronalRopes(s){
 const m=mesh();
 m.grid(109,1,(u,v)=>[u,v,0]);
 return s.solid(m,`
   float time=solar.y;
   float strand=mod(float(gl_InstanceID),256.);
   float eventId=floor(float(gl_InstanceID)/256.);
   vec3 rng=hash33(vec3(strand,27.1,72.67));
   vec3 rnd=hash33(vec3(strand,7.71,19.1));
   vec3 eyeDir=normalize(vec3(21.23,.0,-12.56));
   vec3 ez=eyeDir;
   vec3 ex=normalize(cross(yy,eyeDir));
   vec3 ey=cross(ez,ex);
   float later=eventId;
   float axis=mix(2.626,.251,later);
   float tc=mix(time-46.62,time-63.22,later);
   float age=(tc+4.)*.189;
   vec3 up=normalize(ey*sin(axis)+ex*cos(axis)+ez*mix(-.051,.162,later));
   vec3 right=normalize(ey*cos(axis)-ex*sin(axis));
   vec3 back=cross(up,right);
   float density=sm(-5.88,-1.86,tc)*sm(7.57,2.64,tc);
   float t=A.x,phi=(t-.5)*PI;
   float family=floor(strand/9.);
   float wind=vl(vec3(family*1.312,19.,.27));
   float channel=cos(family*9.312+age)*.04;
   float s=sin(phi),ball=pow(max(.0,cos(phi)),.74);
   float shape=sm(-5.,.54+wind,tc)*(1.-.641*sm(2.,6.62,tc));
   float reach=(.146+.571*shape)*mix(.877,1.,later);
   reach*=.18+.457*wind+.33*rng.y+.399*rnd.z;
   float foot=.161+.214*wind+.069*rnd.x;
   float rise=ball*reach*(.991+.193*s+.069*sin(phi*4.11+tc*.86)+.051*cos(phi*8.91-tc*1.14+wind*6.21)+.18*wind);
   float bend=.39*sin(1.66*t+tc*.31+wind*.76);
   float coil=t*TAU*(.51+wind*.92)+family*31.2+tc*.947+1.86*rng.z;
   float wx=vl(vec3(wind*4.,t*8.62+.78*tc,35.22));
   float smoke=vl(vec3(family*1.534,27.*t+tc*1.054,rng.x*.62+tc*.45));
   float jitter=(wx-.5)*.043+.012*sin(39.*t+tc*2.34+family+4.*rnd.y)+.023*(smoke-.5);
   float shear=ball*(.061+.071*rnd.x)*sin(coil);
   float lift=.862+.063*ball+rise+shear+.6*jitter+.021*sin(2.*phi-.3*tc);
   float lateral=foot*s*(1.+.777*ball)+ball*(.147*bend+.121*sin(2.*phi+.612)+.263*rise)+channel+jitter*.96+.115*sin(2.*phi+tc*.603)*wind*rise+.041*sin(coil)*rise;
   float depth=.136*rnd.z-.068+.216*ball*bend+ball*.117*cos(coil);
   vec3 line=up*lift+right*lateral+back*depth;
   vec3 tangent=normalize(up*(-s*reach)+right*(ball*foot+.01));
   mat3 rr=transpose(meridian());
   p=solCenter+rr*line*solar.x;
   vec3 side=normalize(cross(rr*tangent,eye-p));
   float sheath=step(.856,rnd.z);
   float width=mix(.0008+.0027*rng.x,.014+.018*rng.x,sheath);
   p+=side*(A.y-.5)*2.*solar.x*width;
   info=vec4(density,rnd.y,sheath,age);
   extra=vec4(rnd.x,wind,jitter,rng.z);
 `,`
   float tc=info.w;
   float x=abs(st.y-.5)*2.;
   float v=st.x;
   float flow=v*(4.+3.06*extra.x)-tc*4.81;
   float tangle=vl(vec3(flow,extra.y*6.,tc*12.));
   float streak=.5+.5*sin(39.*v-19.*tc+.81*extra.y+71.*extra.z);
   float center=abs(v-.5);
   float target=.5+.51*sin(52.71*extra.x);
   // Small condensations travel along the magnetic field. Overlap several
   // passages instead of resetting a particle at the top of its trajectory.
   float electric=(v-.5)*sign(.51-target);
   float cycle=(.763+sqrt(max(.0001,.5+electric)))*5.414-tc*(2.08+1.158*extra.x)+extra.w*9.78;
   float hot = exp2(-sq(9.*(fract(cycle)-.5)));
   float knots=.24*vl(vec3(cycle*.31,5.01*extra.y,2.))+.679*hot;
   float jets=sat((.312+streak*.733)*(1.27*tangle+.33));
   float fringe=1.-info.z;
   float root=sm(.19,.381,center);
   float finger=vl(vec3(tangle*3.6+extra.w,v*82.545,2.33*extra.y));
   float ripples=.24*vl(vec3(17.1*extra.z,v*57.+extra.w,tc*2.83))+.76*finger;
   float gas=sm(.114,.789,tangle+.133*(ripples-.5));
   float strength=(.003+(.132+.32*streak)*gas)*(.812+.343*ripples);
   strength+=fringe*knots*jets*.262*sm(.23,.678,extra.w);
   vec3 c=mix(vec3(.984,.045,.006),vec3(1.,.346,.019),streak*tangle*.69+.136*root);
   float booster=sm(.67,.91,knots)*jets;
   c=mix(c,vec3(1.,.661,.189),booster*fringe*.938);
   float d=mix(sq(1.-x),exp2(-5.*x*x)*.074,info.z);
   col=c*(.531+3.12*sq(info.y)+2.49*root+booster)*radiation.y;
   alpha=d*strength*info.x*radiation.z*mix(2.78,1.13,solar.z);
 `,{v:starlight,f:starlight,name:'磁绳抛射与冕雨'});
}

// The limb of the chromosphere resolves into bundles of fine, short-lived jets.
// Each bundle is rooted below the visible surface and opens as its tip rises.
function spicules(s){
 const m=mesh();m.grid(4,1,(t,v)=>[t,v,0]);
 const draw=s.solid(m,`
    float key=float(gl_InstanceID);
    vec3 a=hash33(vec3(key,7.173,1.121)),b=hash33(vec3(key,.13,91.673));
    float y=2.*a.x-1.,h=sqrt(max(0.,1.-y*y));
    vec3 n0=vec3(polar(a.y*TAU)*h,y);
    vec3 base=transpose(meridian())*n0;
    float mu=dot(normalize(eye-solCenter-base*solar.x),base);
    float r=sm(-.351,-.064,mu)*sm(.45,.036,mu)*sm(39.,27.,length(eye-solCenter)/solar.x);
    if(r<.001){
      p=solCenter;info=vec4(0.);
    } else {
      float tm=(solar.y-60.)*.55;
      float age=b.y+tm*(.45+.71*b.z);
      float envelope=sq(sin(PI*age));
      vec3 sidestep=normalize(cross(n0,vec3(.521,.719,.239)));
      vec3 curl=cross(n0,sidestep);
      float f=vl(17.*n0-.31*tm);
      float slope=vl(n0*12.13+tm*.24);
      float height=(.008+.024*sm(.33,.74,f)+.013*a.z)*mix(.37,1.,envelope);
      float t=st.x,j=sq(t);
      vec3 left=sidestep*(.073+1.38*(slope-.5)+.31*(a.z-.5))+curl*(1.26*(f-.5)+.73*(b.x-.5));
      p=solCenter+solar.x*(base*(.9921+t*(.008+height))+transpose(meridian())*left*height*j);
      vec3 side=normalize(cross(base,eye-p));
      float width=.00168+.0029*b.x;
      p+=side*solar.x*width*(st.y-.5)*2.*(.61+.72*t);
      info=vec4(envelope,b.x,f,r);
    }
 `,`
    float h=st.x,y=st.y;
    float v=vl(vec3(h*3.77+.37*info.z,y*7.64+info.y*11.16,info.z*3.61));
    float needle=.2+.84*sm(.287,.714,v);
    float cover=sm(.51,.16,abs(st.y-.5))*sm(1.,.31,h);
    col=mix(vec3(1.,.035,.006),vec3(1.,.37,.033),v*v+info.x*.234)*(1.733+.81*info.z)*radiation.y;
    alpha=.72*needle*cover*info.w*(.68+.32*info.x)*radiation.z;
 `,{v:starlight,f:starlight,name:'色球边缘的针状体'});
 return u=>{
    const d=Bay.len(sub(u.eye,u.solCenter));
    if(d<solarReach(u))draw(u,30872)
 };
 function solarReach(u){return u.solar[0]*39.}
}
// Short magnetic connections over each dynamo region. These lines heat
// sequentially on either side of the spot. A bright front runs up one leg
// and cooler material drains back down to the neighbouring pore.
function springArc(s){
 const m=mesh();m.grid(68,1,(u,v)=>[u,v,0]);
 return s.solid(m,`
    float i=float(gl_InstanceID);
    float groupTag=step(160.,i);
    vec3 site=normalize(mix(vec3(.96104,.243,-.1317),vec3(.6472,-.411,-.642),groupTag));
    vec3 along=mix(vec3(.1,1.,-.311),vec3(.39,1.,.288),groupTag);
    vec3 dx=normalize(cross(site,along)),dy=cross(dx,site);
    float width=mix(.054,.033,groupTag);
    vec3 r=hash33(vec3(i,4.56,26.41)),h=hash33(vec3(i,31.9,.34));
    float t=st.x,l=sin(PI*t);
    float s=solar.y;
    float tm=(s-60.)*.238;
    float station=floor(mod(i,160.)/20.);
    float shift=tm*.68+.071*station+.037*r.z;
    float dynamo=sm(.071,.996,.5+.5*sin(shift*TAU));
    float hot=fract(shift-.241);
    float reach=1.84+1.737*r.y+.96*dynamo;
    float isWest=sign(r.z-.39);
    float angle=(r.x-.5)*1.427-.47+tm*.112;
    float swing=.31*sin(t*8.3+tm+.61*r.x)+.146*sin(t*25.+station+tm);
    float height=reach*l*(.469+.413*h.x)*(1.+.192*swing)-.31;
    float side=(.31+reach*t)*isWest*(.82+.18*l)+.19*h.y+.48*swing*l;
    float drift=(h.z-.5)*1.33+l*sin(angle*3.+TAU*t+tm+station*.16)*.243;
    vec2 planar=rot(angle)*vec2(side,drift);
    vec3 origin=site+width*(site*height+dx*planar.x+dy*planar.y);
    mat3 rr=transpose(meridian());
    p=solCenter+rr*origin*solar.x;
    vec3 tangent=normalize(site*cos(t*PI)*2.74+isWest*(dx*cos(angle)+dy*sin(angle)));
    vec3 across=normalize(cross(rr*tangent,eye-p));
    float sheath=step(.91,h.z);
    float strand=width*(.008+.026*r.x)*mix(1.,7.,sheath);
    p+=across*strand*solar.x*(st.y-.5)*2.;
    info=vec4(hot,dynamo,sheath,h.y);
    extra=vec4(height,station,h.x,r.z);
 `,`
    float pulse=exp2(-sq((st.x-info.x)*14.));
    float strength=(.4+.6*info.y)*(.239+.824*pulse);
    float fade=sm(.5,.027,abs(st.y-.5));
    float depth=sm(.018,.77,extra.x);
    vec3 color=mix(vec3(.916,.099,.019),vec3(1.,.723,.283),sat(pulse+.27*depth));
    col=color*(2.161+3.06*info.w)*radiation.y;
    alpha=strength*sq(fade)*mix(1.,.105,info.z)*(.087+.48*depth)*radiation.z;
 `,{v:starlight,f:starlight,name:'成对黑子间的磁拱'});
}

function makeSun(s){
 const needle=spicules(s),spans=springArc(s);
 const rope=coronalRopes(s);
 const m=mesh();
 m.orb(O,1.,1.,1.,314,167);
 const orb=s.solid(m,`
  float time=(solar.y-60.)*.22;
  float v=vl(A*93.+time)*.003+.003*vl(A*43.-time);
  p=solCenter+A*solar.x*(.997+v);
 `,photosphere,{v:starlight,f:starlight+'float velvet(vec3 p){return vl(p*46.);}',name:'光球层'});
 const plasma=s.solid(flareMesh(),eruptionVS,eruptionFS,{v:starlight,f:starlight,name:'磁力线与日珥'});
 const glow=s.background(starlight+corona);
 return (u,count=147)=>{
   if(u.solar[0]<.001||u.radiation[1]<.0001)return;
   s.alpha(true,false);glow(u);
   s.opaque();orb(u);
   s.alpha(true);needle(u);spans(u,320);plasma(u,count*17);if(u.solar[1]>40.68&&u.solar[1]<70.96)rope(u,512);s.reset();
 }
}
function lightStar(u,t,center=[0,0,0],rad=6.48){
 let ignite=smooth(55.,55.42,t),stop=smooth(54.012,54.564,t)*(1.-smooth(54.988,55.241,t));
 const q=u.du[0];
 u.solCenter=center;
 u.solar=[rad*(.042+.953*q+.079*u.cu[2]*.1-.878*stop),t,ignite,u.cu[1]];
 u.radiation=[q,q*(.394+.395*ignite+u.cu[2]*1.74)*u.cu[1]*(1.-stop*.881),q*(.56-.549*stop)+.44*ignite,stop];
 return u
}
const sky=`// Cold, cratered companion. The growing star reaches the near side
// of this moon a little later than the camera. Both paths are measured
// from each surface sample, so the flash sweeps across the relief.
float impactSite(float r){
 float bowl=sm(.83,.47,r);
 float rim=exp2(-sq(7.31*(r-.89)));
 return .266*rim-.886*bowl+.239*exp2(-sq(5.21*r));
}
float regolith(vec3 p){
 float v=f3(p*6.)-.473;
 float fault=.452-abs(.46-f3(p*4.73-.781*vl(p*9.73)));
 float h=.021*v+.014*fault+.005*vl(p*53.)+.0023*vl(p*143.)+.00131*vl(p*332.);
 // Eight sizes of impact populations. Restrict each bowl to its own
 // patch to keep the field continuous at integer boundaries.
 float rate=1.883;
 for(int j=0;j<8;j++){
    vec3 q=p*rate+float(j)*vec3(.311,2.638,4.417);
    vec3 cell=floor(q),s=hash33(cell+13.);
    float radius=.129+.241*s.z;
    vec3 d=fract(q)-.5+(s-.5)*.204;
    float r=length(d)/radius;
    h+=impactSite(r)*(.094*radius/rate)*sm(1.18,1.01,r);
    p=p.zxy*mat3(.8,.6,.0,-.6,.8,0.,0.,0.,1.);
    rate*=1.691;
 }
 return h;
}
vec3 eclipseMoon(vec3 d,vec3 space){
 vec3 C=vec3(-80.,-45.,-22.);
 vec3 a=C-eye;
 float Rm=7.228;
 float l=dot(a,d);
 vec3 b=d*l-a;
 float rho=length(b)/Rm;
 if(l<.0||rho>1.12)return space;
 vec3 light=normalize(vec3(-.48,.819,-.121));
 vec3 rel=b/Rm-d*sqrt(max(0.,1.-rho*rho));
 vec3 n0=normalize(rel),N=n0;
 vec3 site=C+Rm*n0;
 vec3 fire=normalize(-site);
 float delay=.00584*(length(site)+length(eye-site)-length(eye));
 float age=T-55.-delay;
 float rise=sm(-.041,.3,age);
 float skyLight=sm(35.4,53.5,T)*.071*sm(54.76,54.12,T);
 float turnOn=(exp2(-sq(age*2.753))*.61+.501)*rise*cu.y+skyLight;
 vec3 hotLight=mix(vec3(1.,.481,.149),vec3(1.,.768,.445),sm(.87,.341,age));
 vec3 haze=(nickel*.36*sat(dot(n0,light)+.19)+turnOn*hotLight*.27*sat(dot(n0,fire)+.19))*exp2(-sq(31.*(rho-1.)));
 if(rho>=1.)return space+.161*haze;
 mat3 rot0=around(yy,.472+.0063*T);
 vec3 p=rot0*n0;
 vec3 tx=normalize(cross(n0,abs(n0.y)>.876?xx:yy));
 vec3 ty=cross(n0,tx);
 float w=clamp(length(eye-site)*1.1/(fl*Rm*R.y),.0027,.046);
 float h=regolith(p);
 float x=regolith(p+w*(rot0*tx)),y=regolith(p+w*(rot0*ty));
 N=normalize(n0-(tx*(x-h)+ty*(y-h))*.69/w);
 float low=f3(p*8.1+4.64*vl(p*2.13));
 float dust=vl(p*72.)*.56+vl(p*182.)*.44;
 float albedo=(.403+.646*low+.213*dust)*(1.-.6*sm(.3,.7,low));
 float blue=sat(dot(light,N))*sm(-.11,.21,dot(light,n0));
 float gold=sat(dot(fire,N))*sm(-.11,.21,dot(fire,n0));
 vec3 soot=mix(vec3(.484,.395,.334),vec3(.796,.774,.697),sm(.26,.873,low+h*7.));
 vec3 c=(vec3(.008,.016,.027)+vec3(.366,.589,.91)*.624*blue)*albedo;
 c+=hotLight*turnOn*soot*gold*albedo;
 c+=vec3(.026,.047,.084)*pwr(1.-max(0.,dot(n0,-d)),4.);
 return c+haze*.613;
}

void main(){
  vec3 d=ray(uv());
  vec3 c=sidereal(d,sm(1.71,4.,T));
  c=eclipseMoon(d,c);
  c*=1.-.662*sm(54.173,54.533,T)*sm(55.29,55.03,T);
  outColor=vec4(c,1.);
}`;
const cam=[
 [[0,-2.259,.37,26.827,-2.259,.37,20.532,32,-.126],[.912,-2.258,.371,24.051,-2.259,.37,20.532,38,-.09],[2.03,-2.122,.377,21.587,-2.259,.371,20.511,46,-.061],[3.72,-1.92,.105,21.743,-2.172,.211,20.361,53,.016],[5.3,-1.276,-.85,22.483,-1.911,-.893,20.061,55,.13]],
 [[5.3,-1.793,-2.685,20.553,-2.15,-2.44,20.049,39,-.087],
 [5.96,-1.396,-2.893,20.667,-1.87,-2.538,20.041,46,-.137],
 [6.74,-.848,-2.121,20.796,-1.403,-2.124,20.051,56,-.211],
 [7.35,-.456,-1.314,20.494,-1.38,-1.169,19.131,57,-.155],
 [8.21,-.18,-.728,19.821,-.41,-.33,16.81,59,.05],
 [9.34,-.112,-.381,18.741,.33,-.1,13.71,65,.217],[11.1,.27,.26,12.907,.376,.73,9.7,58,.294],[12.4,.42,.31,10.72,-.17,.21,6.34,64,.163],[13.34,.021,.012,13.639,-.023,.034,6.813,65,.114],[14.19,.013,.004,22.819,-.129,-.26,9.186,63,.011],[14.93,.953,.121,27.531,.12,-.45,12.439,59,-.016],[18.,9.68,3.343,38.06,.38,-.23,4.127,58,-.076],[22.1,24.11,13.146,49.06,.471,.261,.427,48,.042],[26.4,36.61,16.824,35.756,.316,-.53,-.094,47,.011]],
 [[31.8333333,17.72,9.63,14.141,.22,.37,-.31,47,.045],[34.21,26.643,13.69,4.74,.13,.14,-.11,49,.104],[38.6,27.43,14.63,-20.48,0,0,0,48,-.056]],
 [[38.6,-13.,12.38,-18.22,.21,.29,.0,48,-.073],[43.,-4.191,9.614,-19.64,0,.0,0,44,.06],[46.1,6.712,4.73,-18.94,.0,.0,0,47,.096]],
 [[46.1,27.14,3.728,-25.521,.0,.0,.0,51,-.05],[51.41,37.14,11.62,-35.77,.0,.0,.0,52,.057],[55.,35.24,12.29,-31.17,.0,.0,.0,49,.033],[57.,39.23,11.35,-27.619,.0,.0,.0,52,-.046],[61.41,31.41,.517,-20.017,0,0,0,48,-.029],[65.,21.23,.0,-12.56,.0,.0,.0,46,0]]
];
function integrate(t,start,end){
 let d=end-start,z=sat((t-start)/d);
 return d*z*z*z*(1-z*.5)+max(0,t-end)
}
function phases(u,t,state){
 const a=state.P[0],b=state.P[2],energy=state.P[3]>0?state.P[3]:0;
 // Brake the heavy rotors to a standstill in the silence. The angular
 // clock catches up after release so the collar clears the lens as before.
 const brake=integrate(t,54.036,54.492)-integrate(t,55.022,55.268)-.881*smooth(55.268,56.975,t);
 const fly=t-brake;
 const chrono=integrate(fly,1.8,4.1)+.66*integrate(fly,23.,33.)+1.92*integrate(fly,33.,43.)+2.1*integrate(fly,43.,51.)-4.2*integrate(fly,54.,61.);
 const ignition=smooth(55.,55.174,t),blast=ignition*exp(-max(0,t-55.173)*3.117);
 const birth=smooth(35.716,47.5,t),ignitor=smooth(21.73,28.51,t);
 u.cu=[chrono*a+state.M[0],b,blast*6.92,ignitor*(1.-smooth(55.,56.4,t))*b];
 u.du=[birth,(.196*birth+.814*ignition)*b,smooth(42.,54.,t)*(1.-smooth(55.,57.,t))*b,smooth(55.,61.,t)];
 u.eu=[0,0,0,0];
 return u
}
function cameraPose(t,clock){
 let p=Bay.shot(cam,t),rig=[...X,...Y,...Z];
 if(t>=26.4&&t<31.8333333){
   const sl=Bay.chain([
    [26.4,8.78,-1.901,1.41,8.1,.04,-.091,48,-.06],
    [28.48,7.641,-2.119,1.276,7.63,.0,.0,42,.034],
    [30.53,6.67,-2.61,2.112,7.08,.0,.14,48,.031],
    [31.8333333,5.27,-3.72,3.12,6.11,.2,.37,54,-.086]
   ],t);
   let tilt=Math.acos(6.98/10.13)*(.53+.422*(.5+.5*cos(clock*.083)));
   const roll=clock*.071*.91;
   const rotate=([x,y,z],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
   const mat=v=>{
    const [x,y,z]=rotate(v,clock*.224);
    return rotate([x,y*cos(tilt)-z*sin(tilt),y*sin(tilt)+z*cos(tilt)],roll)
   };
   const upscale=t<31.8333333?sl:p;
   p=[...mat(upscale.slice(0,3)),...mat(upscale.slice(3,6)),...sl.slice(6)];
   p[7]+=roll+clock*.224;
 }else if(t>=31.8333333){
   const f=unit(p.slice(0,3)),a=unit(cross(Y,f)),b=cross(f,a);
   rig=[...a,...b,...f];
   if(t>=46.1)p[6]+=2.69*smooth(56.92,51.43,t)+2.634*smooth(54.048,54.62,t)*smooth(55.241,54.97,t)-.868*smooth(55.01,55.29,t)*smooth(56.23,55.337,t);
 }
 if(t<26.4)p[6]+=3.73*smooth(15.9,21.,t);
 return {p,rig}
}
const sparkFns=`
vec3 contact(float i,float j,float w){
  float u=sm(21.+i*1.3,27.+i*1.3,T);
  vec3 p=piston(i,j,w);
  return p+normalize(p)*((.527*(1.-u)+1.28*dissociate(i))*toolSize(i)+dissociate(i)*(70.+3.*j));
}
vec3 sweep(float i,float j,float len,float seed,float number){
 float clock=cu.x;
 vec3 hand=contact(i,j,clock);
 vec3 radius=normalize(hand);
 float u0=sat((len-.093)/.907);
 float beta=TAU*j/9.+i*2.39996;
 float mode=sm(30.41,37.,T);
 float a=beta+clock*(.32+.066*i)-u0*(3.64+1.76*mode);
 float theta=beta+i*1.457-clock*.12+u0*2.031;
 float f=i<.5?.13:i<1.5?.84:1.418;
 float twist=sin(a*(1.48+P.y*.71)+theta);
 mat3 r=rig*around(yy,theta*.916)*around(xx,f*P.y+mode*twist*.53)*around(zz,theta);
 vec3 aim=r*vec3(polar(a),.0);
 if(i<.5){
   float latitude=mix(.1,.826,mode)*(j-4.)*.236;
   aim=rig*around(yy,-.24*clock)*vec3(cos(a)*cos(latitude),sin(latitude),sin(a)*cos(latitude));
 }
 if(i>1.5){
   aim=rig*around(yy,theta+clock*.079)*around(zz,-.37+P.y*.59)*vec3(cos(a),sin(a),0.);
 }
 float rad=5.73+.56*sm(31.,42.,T);
 float d=sm(0.,.093,len);
 // Interpolate the first section on the sphere instead of plunging
 // through its centre when the writing point lies near the antipode.
 float dp=clamp(dot(radius,aim),-1.,1.);
 vec3 along=aim-radius*dp;
 vec3 orthogonal=normalize(along+vec3(.0000012));
 float turn=d*acos(dp);
 vec3 dir=radius*cos(turn)+orthogonal*sin(turn);
 vec3 where=normalize(dir)*mix(length(hand),rad,sm(0.,.065,len));
 vec3 v=normalize(cross(normalize(where),yy)+vec3(.001));
 vec3 w=normalize(cross(v,where));
 float life=sm(0.,.091,len);
 float k0=.467*(number*number);
 vec3 temp=vec3(13.*len,seed*42.,clock*.13);
 float amp=(.006+.087*life)*k0*sm(0.,.012,len)*(.73+.23*sin(19.*len+T+seed*9.));
 where+=amp*(v*(sin(seed*TAU+len*7.)+.273*vl(temp))+w*(cos(seed*TAU+len*14.)+.231*vl(temp.yzx)));
 return where;
}
`;
function plasmaCutter(s){
 const m=mesh();
 m.grid(512,1,(t,v)=>[t,v,0]);
 const tendril=s.solid(m,`
    float line=float(gl_InstanceID),i=mod(floor(line/9.),3.),j=mod(line,9.);
    float kind=floor(line/27.),seed=hash11(line+.194);
    float start=28.1+hash11(i*9.+j)*1.83;
    if(j==0.&&i==0.)start=26.67;
    float reach=sm(start,start+9.36,T)*(1.-sm(39.,45.,T));
    float t=A.x*reach;
    vec3 ctr=sweep(i,j,t,seed,kind);
    vec3 path=sweep(i,j,t+.0016,seed,kind)-ctr;
    vec3 dir=normalize(cross(path,eye-ctr)+vec3(.0000001));
    float radius=mix(.0193,.006,sm(0.,2.,kind))*(1.-.67*A.x)*(.843+.214*cos(t*86.+i+T*2.1));
    p=ctr+dir*radius*(A.y*2.-1.);
    info=vec4(t,kind,reach,seed);extra=vec4(i,j,0.,0.);
 `,`
   float t=info.x,kind=info.y,reach=info.z;
   float z=sm(.51,.039,abs(st.y-.5));
   float trail=sm(1.,.413,st.x);
   float beam=sm(1.,.02,t*19.);
   float a=sin(t*26.-T*11.+extra.y+info.w);
   vec3 c=mix(vec3(.12,.58,1.),vec3(.707,.944,1.),.33+.52*sat(a));
   c=mix(c,vec3(1.,.418,.052),.897*sm(34.,41.4,T));
   col=c*(1.36+1.67*sq(a)+1.47*beam)*(1.-.29*kind);
   alpha=trail*z*(.93+.8*beam)*sm(.0,.073,reach)*(1.-.83*sm(31.06,32.5,T)*sm(36.7,34.,T))*(.43+.57*sm(-.2,.4,dot(V,normalize(wp))));
 `,{v:sparkFns,name:'发光笔轨迹'});
 const motors=s.points(27,`
   float i=floor(float(gl_VertexID)/9.),j=mod(float(gl_VertexID),9.);
   p=contact(i,j,cu.x);
   vec3 dir=normalize(eye-p);
   p+=dir*.159*toolSize(i);
   gl_PointSize=clamp(1.3*sqrt(toolSize(i))*R.y*fl/max(.2,dot(cam[2],p-eye)),3.,1510.);
   info=vec4(i,j,0.,0.);
 `,`
   vec2 uv=gl_PointCoord-.5;
   float r=length(uv);
   float beam=.13*exp(-39.*r*r)+.71*exp(-119.*r*r)+.4*exp(-361.*r*r)+.114*exp(-3460.*uv.y*uv.y);
   col=mix(vec3(1.,.381,.013),vec3(.311,.642,1.),sm(25.4,27.8,T)*(1.-sm(35.,41.,T)))*beam*5.11;
   alpha=cu.w*sm(.48,.24,r)*(1.-.95*sm(54.215,54.561,T)*sm(55.235,55.069,T));
 `,{v:sparkFns});
 const filings=s.points(118000,`
   float vertexIndex=float(gl_VertexID);
   vec3 a=hash33(vec3(vertexIndex*.00387,mod(vertexIndex,689.),91.234));
   vec3 b=hash33(vec3(vertexIndex*2.1,vertexIndex*.0068,34.234));
   float j=mod(vertexIndex,9.),i=mod(floor(vertexIndex/9.),3.);
   float seed=hash11(j*9.+i);
   float age=fract(a.x+T*(.249+.59*a.z));
   vec3 pos=contact(i,j,cu.x);
   float x=sm(23.68+seed*3.,26.04+seed*3.,T)*(1.-sm(39.,46.,T));
   float w=sm(26.53,29.78,T);
   vec3 spd=normalize(a-.5)*(.8+b.z*1.627);
   vec3 center=normalize(pos)*max(1.,length(pos)-(.71+1.44*b.y)*age);
   p=center+age*spd*(1.-w*.937);
   float reach=sm(28.1+seed*1.83,37.46+seed*1.83,T)*(1.-sm(39.,45.,T));
   if(w>.321)p=mix(p,sweep(i,j,age*reach,a.y,1.17+.73*a.y)+.149*age*spd,sm(.321,1.,w));
   gl_PointSize=clamp((.37+.94*b.z)*(.0175*R.y*fl/max(.01,dot(cam[2],p-eye)))+.493,1.,16.);
   info=vec4(age,x,seed,b.x);
 `,`
   float r=length(gl_PointCoord-.5);
   col=mix(vec3(1.,.472,.067),vec3(.221,.578,1.),sm(26.,31.,T)*sm(40.,35.,T))*(1.7+4.*info.w);
   alpha=.718*sm(.5,.037,r)*sm(1.,.11,info.x)*info.y*(1.-.94*sm(30.,32.21,T)*sm(36.59,33.91,T));
 `,{v:sparkFns});
 const mode=`
 vec3 loom(float i,float u,out vec4 marks,out vec3 tangent){
   vec3 h=hash33(vec3(i,1.41,14.2));
   float k=floor(i/48.);
   float g=mod(i,48.);
   float angle=g/48.*TAU;
   float primary=1.-step(.5,mod(i,3.));
   float w=cu.x*.17*P.y;
   float y=(i/24.-1.)*1.381;
   float shell=k<.5?abs(g-24.)/24.:fract(g*.15416666);
   float start=30.294+.409*k+1.396*shell+.154*h.z+.273*(1.-primary);
   float phase=sm(start,start+2.086+.57*h.x,T);
   float freq=1.+floor(h.y*3.);
   float a0=k<.5?w*.24+angle*.213:PI*.5;
   float a=TAU*phase*u+a0;
   vec3 dir=k<.5?vec3(cos(a)*cos(y),sin(y),sin(a)*cos(y)):around(yy,angle)*vec3(cos(a),sin(a),.0);
   float s0=sm(35.,39.,T);
   vec3 delta=vec3(vl(dir*vec3(17.,19.,16.)+w),vl(dir*31.-w),vl(dir*21.+12.+w));
   mat3 launch=rig*around(zz,.41*sin(.71*w))*around(xx,.252+.094*sin(w*1.16))*around(yy,w*.49);
   tangent=launch*(k<.5?vec3(-sin(a),0.,cos(a)):around(yy,angle)*vec3(-sin(a),cos(a),.0));
   marks=vec4(k,phase,h.x,primary);
   return launch*dir*(6.193+s0*.061*sin(a*freq*2.+T*3.))+(delta-.5)*s0*.122;
 }
 `;
 const coils=mesh();
 coils.grid(236,1,(t,v)=>[t,v,0]);
 const threads=s.solid(coils,`
   float i=float(gl_InstanceID);
   vec3 v;
   p=loom(i,st.x,info,v);
   vec3 across=normalize(cross(v,eye-p));
   float width=mix(.0064,.0278,info.w);
   p+=across*width*(st.y-.5);
 `,`
   float pulse=abs(fract(st.x-.196*cu.x-info.z)-.5);
   col=mix(vec3(.063,.511,1.22),vec3(1.,.354,.052),sm(34.,40.,T))*4.13;
   if(info.x<.5)col=mix(col,vec3(.55,1.,1.05)*3.42,sm(34.,31.4,T));
   col*=1.+.49*sm(.097,.0,pulse);
   alpha=sm(.009,.084,info.y)*sm(40.773,34.881,T)*sm(.53,.16,abs(st.y-.5))*(.097+.903*sm(-.37,.076,dot(V,normalize(wp))));
 `,{v:mode,name:'经线与纬线'});
 const bead=s.points(96*36,`
    float k=float(gl_VertexID),i=floor(k/36.),j=mod(k,36.);
    vec3 noise=hash33(vec3(k,91.761,.464));
    vec3 v;
    float d=j<.5?0.:j<=12.?j*.0038:fract(.5*noise.x+.228*cu.x);
    p=loom(i,1.-d,info,v);
    float primary=info.w;
    float launch=sm(.018,.291,info.y)*sm(1.,.72,info.y);
    float strength=j<.5?launch:j<=12.?launch*sm(13.,1.,j):.189*sm(.41,.87,info.y)*sm(37.42,35.61,T);
    float size=(.032+.139*strength)*fl*R.y/max(.011,dot(cam[2],p-eye));
    gl_PointSize=clamp(2.4*size,2.,114.);
    info=vec4(strength*(.16+.84*primary),d,info.z,primary);
 `,`
    vec2 delta=gl_PointCoord-.5;
    float r=dot(delta,delta);
    col=mix(vec3(.453,.834,1.),vec3(1.,.464,.173),sm(34.,39.,T));
    float radiance=7.27*exp(-132.*r)+1.73*exp(-44.*r)+.129*exp(-12.*r);
    alpha=info.x*sm(.246,.16,r)*(.17+.83*sm(-.341,.127,dot(V,normalize(wp))));
    col*=radiance;
 `,{v:mode,name:'经线的光梭'});
 return (u,t)=>{
   if(t<21.6||t>56.71)return;
   s.alpha(true);motors(u);
   if(t>26.53&&t<45.02)tendril(u,81);
   if(t>23.2&&t<46.1)filings(u);
   if(t>30.22&&t<40.814){threads(u,96);if(t<37.42)bead(u)}
   s.reset()
 }
}
function veils(s,ctx){
 const shafts=ctx.makeFbo(960,540,false);
 const scatter=s.background(`
  uniform sampler2D gateLight;
  void main(){
    float intensity=sm(29.,34.,T)*sm(60.,57.,T);
    vec4 proj=clip(vec3(0.));
    vec2 center=proj.xy/proj.w*.5+.5;
    vec2 d=center-vUv;
    float r=length(d*vec2(R.x/R.y,1.));
    vec2 delta=d*.792/64.;
    vec3 flux=vec3(0.);
    float jitter=hash21(gl_FragCoord.xy+J*98.);
    vec2 at=vUv+jitter*delta;
    float w=1.;
    for(int i=0;i<64;i++){
     vec2 offset=at-center;
     float h=length(offset*vec2(R.x/R.y,1.));
     vec3 c=texture(gateLight,at).xyz;
     float aperture=1.-sm(.11,.238,h);
     float b=.03+max(0.,dot(c,vec3(.22,.697,.082))-.61);
     flux+=c*sat(.36*b)*aperture*w;
     w*=mix(1.,.94,sm(1.,3.,cu.z)*sm(.105,.49,h)*sm(.082,.0,b));
     at+=delta;
     w*=.986;
    }
    flux/=31.7;
    vec3 c=flux*sm(.045,.26,r)*(.151+.099*du.x+.036*cu.z);
    outColor=vec4(clamp(c,vec3(.0),vec3(11.)),1.);
  }`);
 const show=s.background(`
  uniform sampler2D rays;
  void main(){
   float t=T-55.;
   float weight=sm(29.,34.,T)*sm(60.,57.,T)*(1.-sm(54.25,54.57,T)*sm(55.234,55.,T));
   vec3 c=texture(rays,vUv).rgb*weight;
   vec4 p=clip(vec3(.0));
   vec2 center=p.xy/p.w*.5+.5;
   vec2 v=(vUv-center)*R/R.y;
   float r=length(v),a=atan(v.y,v.x);
   float shock=sm(.0,.161,t)*sm(1.83,.21,t);
   float scatter=.5+.15*sin(a*37.+.4)+.31*vl(vec3(polar(a)*92.,3.));
   vec3 gold=vec3(1.,.502,.114);
   if(t>0.&&t<1.788){
      // True apparent limb of an expanding shell. The foreshortened
      // layers at the turnaround are more luminous than its broad face.
      vec3 d=ray(uv());
      float along=dot(d,-eye);
      vec3 impact=eye+along*d;
      float shell=6.316+27.578*t+8.385*t*t;
      float rad=length(impact)/shell;
      if(rad>.44&&rad<1.48&&along>0.){
        vec3 tangent=normalize(impact);
        float gas=f3(tangent*6.01+.18*t);
        float fold=vl(66.*tangent+t*.489);
        float ribbon=vl(197.*tangent-t*.952);
        float w=rad-1.+.053*(gas-.52)+.0138*(fold-.5)+.005*(ribbon-.5);
        float wrinkle=sm(.166,.748,gas+.231*(fold-.5)+.14*(ribbon-.5));
        float plasma=sm(.87,.147,ribbon+.13*fold);
        float hull=exp2(-abs(w)*(w>.0?71.:27.));
        float thin=exp2(-abs(w-.00721)*293.);
        float dust=exp2(-abs(w+.054-.024*fold)*32.);
        float wind=vl(tangent*137.+normalize(eye)*w*28.);
        float flank=exp2(-abs(w+.132-.069*gas)*14.);
        vec3 rim=vec3(1.,.837,.547)*thin*(.373+1.31*plasma);
        vec3 glow=vec3(1.,.474,.116)*hull*(.541+.44*wind);
        vec3 plume=vec3(1.,.237,.016)*(flank*.072+dust*wind*.54);
        vec3 cobalt=vec3(.133,.53,1.)*exp2(-abs(w-.0227-.0063*gas)*120.)*.367;
        c+=shock*(.33+1.36*wrinkle)*(.42+.829*scatter)*(rim+glow+plume+cobalt);
      }
   }
   c+=vec3(1.,.763,.406)*cu.z*.071*exp(-r*r*3.72);
   c+=vec3(1.,.61,.328)*cu.z*exp(-abs(v.y)*37.-r*1.846)*.362;
   c+=vec3(1.,.81,.43)*(.57+1.2*scatter)*exp(-r*2.)*sq(sat(1.-abs(t-.176)*6.11))*1.243;
   float l=sm(33.,36.7,T)*sm(47.,40.4,T);
   c+=mix(vec3(.136,.491,.944),gold,sm(36.,41.,T))*(.047*l)*exp(-abs(v.y)*47.-r*.63);
   outColor=vec4(c,1.);
  }`);
 const g=s.gl;
 return (base,u,t)=>{
   if(t<=29||t>=60)return;
   ctx.target(shafts);scatter({...u,gateLight:base.tex});
   ctx.target(base);s.alpha(true,false);show({...u,rays:shafts.tex});s.reset()
 }
}
function expulsion(s){
 const m=mesh();
 m.grid(4,1,(t,v)=>[t,v,0]);
 const slag=s.solid(m,`
    vec3 r=hash33(vec3(float(gl_InstanceID),2.01,39.));
    vec3 f=hash33(vec3(float(gl_InstanceID),41.1,6.));
    float a=r.x*TAU;
    float z=(r.z-.5)*2.,m=sqrt(max(.0,1.-z*z));
    vec3 d=vec3(m*polar(a),z);
    float life=(T-55.009)-r.y*.541;
    float l=max(0.,life);
    vec3 delta=vec3(sin(l*1.61+f.y),cos(l*3.8),cos(l*1.36));
    vec3 dir=rig*d;
    p=dir*(6.72+1.82*r.y+(.72+f.y*.63)*(15.8*l+2.21*pow(l,1.33))-A.x*(.041+.51*sq(f.x)))+delta*.263;
    p+=normalize(cross(eye-p,dir))*(st.y-.5)*(.013+.036*sq(f.y));
    info=vec4(life,r.x,f.x,f.z);
 `,`
    float k=sm(0.,.084,info.x)*sm(2.26,.31,info.x);
    col=mix(vec3(.138,.332,.492),vec3(1.,.336,.047),sm(.083,.421,info.w))*(1.4+5.*info.z);
    alpha=k*(1.-st.x)*sm(.52,.02,abs(st.y-.5));
 `,{name:'日冕抛射'});
 return (u,t)=>{if(t>55.&&t<58.){s.alpha(true);slag(u,23411);s.reset()}}
}

// Sparse flecks lit by the ring and a stream of glowing filings as the
// flywheels saturate. Their positions inherit the rotor's angular velocity.
function burnish(s){
 const grit=s.points(4783,`
   float i=float(gl_VertexID);
   vec3 a=hash33(vec3(i,317.12,414.46)),b=hash33(vec3(.33,i,719.34));
   float x=(a.x-.5)*9.37;
   float y=(a.y-.5)*8.49;
   float z=10.24+a.z*13.;
   float t=T+b.y*72.;
   float d=sm(2.8,14.,T);
   p=vec3(x+sin(.844*t+z)*.18+.081*T,y+cos(t*.723)*.24,z+.33*sin(t*.819));
   p.xy=rot(T*.174*b.x)*p.xy;
   float f=dot(p-eye,cam[2]);
   float e=R.y*fl*.5/max(.031,f);
   float width=.00114+.00856*pow(b.z,4.);
   gl_PointSize=clamp(e*width+.96,1.,23.);
   float t1=sm(1.97,3.92,T)*sm(16.91,14.73,T);
   float var0=.117+.893*sm(.18,.792,sin(t*.61+a.x*17.8));
   float head=exp(-.741*abs(T-6.7));
   info=vec4(t1*sm(.31,.74,f)*sm(13.,4.,f)*var0*(1.+head),a.y,b.z,d);
 `,`
   float d=length(gl_PointCoord-.5);
   float spread=sm(.495,.013,d);
   col=mix(vec3(.19,.543,.942),vec3(.993,.647,.276),sm(.266,.623,info.y))*(.533+1.54*info.z);
   alpha=info.x*spread*spread*.594;
 `,{name:'舱内金属微屑'});
 const tape=mesh();
 tape.grid(6,1,(u,v)=>[u,v,0]);
 const spark=s.solid(tape,`
   float i=float(gl_InstanceID);
   vec3 a=hash33(vec3(i*.627,87.3,i*.496)),b=hash33(vec3(47.11,20.416,i));
   float ring=mod(floor(i/46.),6.);
   float group=mod(floor(i/276.),12.);
   float window=1.46+1.36*a.z;
   float age=fract(T*window+a.x);
   float elapsed=age/window;
   float stage=sm(41.12,49.46,T)*sm(54.73,53.96,T);
   float gate=sin((ring*2.923+group*.514+T*2.306))*2.1;
   float on=sm(.931,2.13,gate)*(1.-.183*b.z)*stage;
   float reach=age-(.029+.054*b.x)*A.x;
   float ang=(group*4.-ring)*TAU/48.;
   mat3 rotor=annulus(ring,cu.x-max(.0,reach)*1.14)*around(zz,ang);
   vec3 radial=rotor*vec3(1.,0.,0.);
   vec3 fly=rotor*vec3(.21+1.64*a.x,(2.63+1.73*a.z)*sign(spinRate(ring)),.98*(b.z-.5));
   vec3 start=rotor*vec3(ringSize(ring)*1.071,.05*a.z,.976*(a.y-.5));
   p=start+fly*reach*2.48;
   vec3 tangent=normalize(cross(fly,eye-p));
   p+=tangent*(st.y-.5)*(.0214+.0407*pow(b.y,3.));
   info=vec4(on,age,reach,a.y);
 `,`
   float life=sm(.0,.11,info.z)*sm(.938,.14,info.y);
   float power=sm(.51,.06,abs(st.y-.5))*(1.-.79*st.x);
   col=mix(vec3(1.,.109,.006),vec3(1.,.634,.197),sm(.0,1.,info.w))*(4.126+info.w*4.137);
   alpha=power*life*info.x;
 `,{name:'飞轮退火'});
 return (u,t)=>{
  if(t>=1.96&&t<17.){s.alpha(true);grit(u);s.reset()}
  if(t>41.12&&t<54.74){s.alpha(true);spark(u,3312);s.reset()}
 }
}

function build(ctx){
 const s=Bay.stage(ctx,functions+spaceLib,3072),galaxy=s.background(sky),device=clockwork(s),beams=veils(s,ctx),debris=expulsion(s),weave=plasmaCutter(s),dust=burnish(s),sun=makeSun(s),lens=Darkroom.lens(ctx);
 return (state,base)=>{
  const t=state.T,pre=phases({},t,state),{p:pose,rig}=cameraPose(t,pre.cu[0]),focus=pose.slice(3,6);
  let size=t<5.3?4.64:7.18+19.42*smooth(11.44,15.96,t);
  let u=phases(s.uniforms(state,pose,[-.476,.395,.77],focus,size,size,56.),t,state);
  u.R=state.R;u.J=state.J;u.paneShift=state.paneShift;
  u.rig=rig;u.nearZ=t<14.11||t>=26.4&&t<31.8333333?.014:.069;
  s.shadow(u,base,b=>device(b,t));
  lens.start(base);lightStar(u,t);
  if(u.radiation[1]<1e-4){
     const g=s.gl;
     s.opaque();device(u,t);
     g.depthFunc(g.LEQUAL);g.depthRange(1,1);g.depthMask(false);galaxy(u);
     g.depthRange(0,1);g.depthFunc(g.LESS);g.depthMask(true)
  }else{
     galaxy(u);sun(u);s.opaque();device(u,t)
  }
  dust(u,t);weave(u,t);debris(u,t);
  const focusDistance=Bay.len(sub(u.aim,u.eye));
  const cavity=smooth(10.42,11.306,t)*smooth(13.894,12.481,t);
  const pull=mix(focusDistance,focusDistance+4.93,cavity);
  s.reset();lens.print(base,u,t<5.3?.01023:t<7.64?.00942-.00372*smooth(6.759,7.64,t):t<14.1?.0057:t<31.8333333&&t>=26.4?.0076:.00238,pull,.85,1.89);beams(base,u,t);
  return [1.,.21,.66,1.097]
 }
}
return {build,cam,spaceLib,functions,makeSun,lightStar,common:starlight}
})();
Atelier.rooms[4]={build:Helios.build,name:'造日之机',defaults:[1,1,1,0],grade:[1.,.21,.66,1.097]};
