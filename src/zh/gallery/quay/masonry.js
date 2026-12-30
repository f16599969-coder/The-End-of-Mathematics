/* Limestone ribs, beaten bronze tracery and the optical door. One architect's
   model is instanced six times, including in the reflection and the sun pass. */
'use strict';
Arcade.stonework=()=>{
 const {PI,sin,cos,acos,sqrt,pow,min,max}=Math;
 const {tau,X,Y,Z,O,unit,lerp,add,sub,mul,ax,mesh,rand}=Bay;
 const {half:b,radius:R,base,spring:h,c,span,peak,step}=Arcade;
 const m=mesh(),r=rand(130771);
 const front=[X,Z,Y],reverse=[X,Z,[0,-1,0]];
 let count=0;
 const set=(kind,v=1,a=r(),b=0)=>m.tag(kind,v,a,b);
 const box=(x,y,z,w,d,l,k,v=1)=>{set(k,v);m.box([x,y,z],w,d,l)};
 const ring=(x,y,z,size,width,k=2,steps=60)=>{set(k);m.torus([x,y,z],size,width,steps,5,front)};
 function spike(o,u,r1,r2,k,n=8){
   set(k);m.tube(o,u,r1,r2,n,true);
 }
 function finial(x,y,z,scale=1){
   const lathe=spec=>{
     for(let i=1;i<spec.length;i++){
       const [a,u]=spec[i-1],[b,v,k]=spec[i];
       spike([x,y+a*scale,z],[x,y+b*scale,z],u*scale,v*scale,k??2)
     }
   };
   lathe([[0,.29],[.064,.37,1],[.139,.26],[.26,.16,1],[.43,.41],[.87,.31,3],[.93,.37],[1.22,.31,1],[1.58,.19,2],[1.64,.21],[1.76,.12],[2.77,.012]]);
   set(4,.8);m.orb([x,y+1.78*scale,z],.075*scale,.087*scale,.075*scale,9,5)
 }
 function strip(row,a,b,fn,n=35){
    for(let j=0;j<row.length-1;j++){
      const [d,z]=row[j], [e,w,k0=2]=row[j+1];
      set(k0);
      m.grid(n,1,(v,u)=>fn(a+(b-a)*v,d+(e-d)*u,z+(w-z)*u),true)
    }
 }
 function arch(side,t,d=0,z=0){
   return [side*((R+d)*cos(t)-c),h+(R+d)*sin(t),z]
 }
 function rib(shape,side,lo=0,hi=1,n=34){
    strip(shape,lo,hi,(u,d,z)=>arch(side,u*acos(c/(R+d)),d,z),n);
    if(!lo)strip(shape,base,h,(y,d,z)=>[side*(b+d),y,z],1)
 }
 function bead(o,n0,n1,x,y,src=2){
    const u=unit(Bay.cross(n1,n0));
    set(src);
    m.orb(o,x,y,x*.73,7,4,[n0,n1,u])
 }
 function star(x,y,z,n,size,turn=0,glow=false){
   const pts=[];
   for(let a=0;a<n*2;a++){
     const p=PI*a/n+turn,f=size*(a%2?.212:a%4?.643:1.);
     pts.push([x+cos(p)*f,y+sin(p)*f,z])
   }
   const point=[x,y,z+.144*size];for(let j=0;j<pts.length;j++){set(j%2?2:3);m.face(pts[j],pts[(j+1)%pts.length],point)}
   if(glow){set(4);m.orb([x,y,z+.17*size],size*.068,size*.067,size*.05,10,6)}
 }
 function reed(x,z,rad,level,fluted=true){
   const h0=base-.12,s=rad/.42;
   const ends=[
     [base-.64,1.88,1],[h0-.18,1.89,1],[h0,1.74,2],[h0+.109,1.73,1],[h0+.297,1.24,0],[h0+.35,1.31,2],
     [h0+.47,1.25,3],[h0+.82,1,1],[h0+.881,1.091,2],[h0+.979,1.026,1],[level-.64,.817,0],
     [level-.52,1.032,2],[level-.37,.974,1],[level-.28,1.14,2],[level-.071,1.37,0],[level,1.44,2],
     [level+.182,1.386,3],[level+.267,1.,2]
   ];
   for(let j=1;j<ends.length;j++){
     const [u,d]=ends[j-1],[v,e,k]=ends[j];
     if(j===10&&fluted){
       set(0,1);
       m.grid(72,1,(q,a)=>{
         const phi=tau*q;
         const l=rad*(d+(e-d)*a)*(.911+.089*cos(phi*12));
         const p=phi+.553*sin(12*phi);
         return [[x+l*cos(phi),u+(v-u)*a,z+l*sin(phi)],[cos(p),.009,sin(p)]]
       });
       for(let t=0;t<tau-.0001;t+=PI/3){
          const A=[x+rad*d*cos(t),u,z+rad*d*sin(t)],B=[x+rad*e*cos(t),v,z+rad*e*sin(t)];
          set(2);m.tube(A,B,.008*s,.009*s,4)
       }
     }else{
       set(k,j===8?1.21:1);
       m.tube([x,u,z],[x,v,z],rad*d,rad*e,fluted?12:8,j===1||j===ends.length-1)
     }
   }
 }
 function screen(){
   const z=-.031;
   set(8);
   for(const sign of [-1,1]){
      m.grid(72,1,(s,t)=>{
         const p=arch(sign,s*span);
         return [[p[0],base+(p[1]-base)*t,z],Z,p[0]/(b*2)+.5,(p[1]-base)*t/(peak-base)]
      })
   }
   set(7);m.face([-4.359,.482,2.105],[4.359,.482,2.105],[4.359,1.367,2.105],[-4.359,1.367,2.105],Z);
 }
 screen();
 // Breakwater, steps and the dark glazed stretcher carrying the inscription.
 for(let [y,w,h0,d,z,k] of [
   [.1,15.75,.24,5.06,-.22,1],[.266,15.28,.112,4.22,-.11,2],[.344,15.12,.091,4.13,-.12,0],
   [.469,14.83,.2,3.81,-.16,0],[.59,14.77,.052,3.76,-.16,2],
   [.721,14.48,.237,3.09,-.18,1],[.891,14.35,.11,2.89,-.13,2],
   [1.092,14.32,.35,2.31,-.19,0],[1.293,14.36,.075,2.37,-.16,1],
   [1.38,14.58,.111,2.44,-.045,2],[1.455,14.52,.05,2.27,-.088,4],
   [.922,9.63,.967,1.15,1.504,1],[.922,9.36,1.012,.088,2.039,1],
   [.441,9.76,.065,.217,2.091,2],[1.406,9.76,.079,.209,2.091,2]
 ])box(0,y,z,w,h0,d,k);
 for(let d of [-1,1]){
   star(4.372*d,.947,2.128,8,.27,0,true);
   for(let k=0;k<19;k++){
     const x=(.94+k*.318)*d;
     box(x,.321,1.982,.019,.088,.061,3)
   }
 }
 // The arch mouldings meet exactly on the centreline, even at their outer edges.
 for(let side of [-1,1]){
   const x=b*side;
   rib([[0,-.71],[0,.237,2],[.059,.294,4],[.136,.314,2],[.206,.294,1],[.213,.39,2],[.33,.482,0],[.402,.483,0],[.5,.423,2],[.533,.22,1],[.798,.237,6],[.84,.368,2],[1.34,.368,0],[1.4,.659,1],[1.73,.659,0],[1.78,.451,2],[1.776,-.742,1],[0,-.71,1]],side);
   rib([[.276,.403],[.32,.58,2],[.399,.61,2],[.429,.361,2]],side);
   rib([[.86,.336],[.878,.492,2],[.928,.501,2],[.96,.388,3]],side);
   rib([[1.534,.612],[1.546,.69,2],[1.585,.741,3],[1.615,.642,2]],side);
   rib([[1.786,-.42],[1.94,-.499,2],[1.958,-.237,1],[1.929,-.18,2],[1.81,-.266,1]],side);
   const count=25;
   for(let i=0;i<count;i++){
      let l=i/count,v=(i+.977)/count;
      const w=.427+(i%3===1?.114:0);
      rib([[.977,.331],[.999,w,2],[1.352,w,i%3===1?1:0],[1.383,.37,2]],side,l+.003,v,2);
      const th=(l+v)*.5*acos(c/(R+1.173));
      const o=arch(side,th,1.173,w+.014);
      if(i%3===1){
         star(...o,4,.201,th*side,true)
      }else{
         set(2);m.orb(o,.044,.044,.049,8,4)
      }
   }
   // Spiral filigree between the two voussoir courses.
   for(let k=0;k<2;k++){
     const fn=t=>{
       const offset=.642+.106*cos(t*tau*9.+k*PI);
       return arch(side,t*acos(c/(R+offset)),offset,.31+.041*sin(t*tau*9.+k*PI))
     };
     set(k?2:5,.682);m.thread(171,fn,.019,4)
   }
   for(let i=0;i<9;i++){
     const a=i/9+.052,o=arch(side,a*acos(c/(R+.642)),.642,.325);
     set(5,1.18);m.orb(o,.052,.052,.069,6,3)
   }
   reed(x+side*1.167,.52,.497,h);
   reed(x+side*1.832,.618,.241,h+.875,false);
   reed(x+side*.48,.57,.183,h-.146,false);
   reed(x+side*1.65,1.285,.124,h*.93,false);
   for(let [a,z,y,k] of [[1.25,.48,h+.24,1.32],[1.865,.59,h+1.027,.87],[.48,.597,h+.04,.514]]){
     finial(x+a*side,y,z,k)
   }
   for(let i=-1;i<2;i++){
     set(2);m.thread(46,t=>{
       const y=h+1.+i*.35, end=arch(side,.52+.082*i,1.78,-.091);
       const q=lerp([x+side*(1.82+.06*i),y,.48],end,t);
       q[1]-=sin(t*PI)*(.61+.06*i);
       return q
     },i===0?.074:.038,5)
   }
   for(let i=0;i<2;i++){
     const y=base+1.44+i*2.774;
     set(2);m.cyl([x+side*1.167,y,.52],.534-i*.045,.189,.534-i*.045,18,false);
     set(4,.497);m.cyl([x+side*1.167,y,.52],.539-i*.045,.036,.539-i*.045,18,false)
   }
   // White wind-harps over the canal: each line touches the polished outer seam.
   for(let j=0;j<8;j++){
     const z=-.422-.093*j, at=arch(side,.37+.097*j,1.923,z);
     const y=h+3.4+.47*j;
     const knot=[side*(8.77-.42*j),y,z];
     const fn=t=>{
       const q=lerp(at,knot,t);q[1]-=sin(t*PI)*.38;return q
     };
     set(2);m.thread(17,fn,.022+.009*(j%2),5);
     const tip=[side*(.47+.125*j),peak+2.33+j*.31,-3.68-.69*j];
     set(j%3===0?5:3,.93);
     m.thread(33,t=>{const q=lerp(knot,tip,t);q[1]+=sin(PI*t)*1.426;return q},t=>.061+.047*sin(t*PI),5);
     set(4,.448);
     m.orb(knot,.054,.076,.059,6,4)
   }
 }
 // The lantern is a small armillary sphere, turning on an axis over each lintel.
 const gy=peak+1.37;
 ring(0,gy,.672,1.055,.104,1);
 ring(0,gy,.799,1.04,.048,2);
 ring(0,gy,.827,.866,.031,2);
 ring(0,gy,.803,.813,.018,4);
 for(let j=0;j<64;j++){
   const a=tau*j/64;
   const w=j%8===0?.132:j%4===0?.087:.034;
   set(2);m.tube([.86*cos(a),gy+.86*sin(a),.852],[(.86+w)*cos(a),gy+(.86+w)*sin(a),.852],.018,.016,4)
 }
 star(0,gy,.91,8,.814,0,true);
 set(4,1.069);m.orb([0,gy,1.09],.164,.164,.128,24,12);
 finial(0,gy+1.016,.208,.79);
 for(let d of [-1,1]){
   for(let i=0;i<2;i++){
     const a=arch(d,.92+i*.149,1.538,.68);
     finial(a[0],a[1],a[2],1-i*.46)
   }
 }
 return m
};
