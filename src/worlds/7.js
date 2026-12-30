/* Sea above sea.  The little yawl and the lamp share one coordinate frame with the finale. */
'use strict';
const Tides=(()=>{
const {add,sub,dot,mul,unit,lerp,mad,max,min,sin,cos,PI,tau,sat,ease,mix,chain,smooth,mesh,rand,pol,ry,X,Y,Z,O}=Bay;
const lamp=[10,0,-38],light=[10,19.54,-38],height=41;
function boat(m,scale=1,low=false){
 const {box,tube,orb,thread,torus,grid,face,tag,aux}=m;
 const base=m.transform;
 const hull=(u,v,s)=>{const a=u*2-1,b=1-a*a,r=1.11*Math.max(0,1-a*a*(.76-.24*Math.min(a,0)*-1))*(.68+.32*v)*Math.pow(.05+.95*v,.44);
   return [s*r,-.73+v*(1.54+.32*a*a-.11*a)+a*a*(1-v)*.49,a*(2.9+.27*v)-.08*(1-v)]};
 for(let s of [-1,1]){
   tag(1,s);grid(60,14,(u,v)=>hull(u,v,s),true);
   if(!low)for(let v of [.58,.78,.81,.98,1.01]){
    tag(v>.96?3:2,s);thread(44,t=>hull(t,v,s),v>.96?.045:.018)
   }
   if(!low){
     for(let j=0;j<15;j++){
      let t=j/14,a=hull(t,1,s),b=add(a,[0,.275,0]);tag(3);tube(a,b,.023,.018,6);
      if(j%3===0){tag(2);orb(b,.028,.038,.028,6,4)}
     }
     tag(3);thread(54,t=>add(hull(t,1,s),[0,.275,0]),.026)
   }
 }
 tag(1);grid(14,10,(u,v)=>lerp(hull(1,v,-1),hull(1,v,1),u),true);
 tag(4);grid(13,30,(u,v)=>lerp(hull(v,1,-1),hull(v,1,1),u),true);
 tag(3);tube([0,-.14,-2.86],[0,1.27,-3.23],.065,.044,9);tube([0,1.03,-2.5],[0,1.48,-4.05],.077,.032,10,true);
 let mast=[0,7.28,-.64],foot=[0,.64,-.64];
 tag(3);tube(foot,mast,.09,.042,12,true);
 if(!low){
  tag(3);box([0,1.026,1.31],1.14,.48,1.34);tag(4);box([0,1.29,1.31],1.29,.09,1.5);
  for(let s of [-1,1]){
   for(let i=0;i<3;i++){
    tag(2);tube([s*.566,1.09,.87+i*.43],[s*.598,1.09,.87+i*.43],.124,.12,14,true);
    tag(7);tube([s*.598,1.09,.87+i*.43],[s*.608,1.09,.87+i*.43],.092,.092,14,true)
   }
   tag(3);tube([s*.4,.96,2.63],[s*.4,1.48,2.63],.026,.026,6);tag(2);tube([s*.4,1.41,2.63],[s*.4,1.47,2.63],.08,.08,14,true);
   tag(6);
   for(let [j,p] of [[.86,hull(.37,1,s)],[.92,hull(.59,1,s)],[.99,hull(.92,1,s)]]){
     const k=lerp(foot,mast,j);
     thread(16,t=>add(lerp(p,k,t),[0,-.13*sin(t*PI),.022*sin(PI*t)]),.009)
   }
   for(let z of [1.9,2.2]){tag(3);box([s*.6,1,z],.14,.06,.15)}
  }
  for(let y of [1.42,1.64,2.12,2.65,3.32,4.05,4.7,5.4,5.89,6.5,6.95,7.24]){
   tag(2);tube([0,y-.03,-.64],[0,y+.03,-.64],.108-.007*y,.108-.007*y,10,true);
  }
  tag(2);torus([0,1.31,2.22],.21,.026,26,7,[X,Z,Y]);
  for(let k=0;k<8;k++){let a=k*PI/4;tag(3);tube([0,1.31,2.22],[.28*cos(a),1.31+.28*sin(a),2.22],.014,.014,6)}
  tag(3);box([0,1.09,2.3],.11,.52,.12);tube([0,.61,2.75],[0,1.75,3.17],.031,.017);
  for(let k=0;k<2;k++){tag(6);tube([0,1.47,-4.04+k*.72],[0,7.06-.42*k,-.64],.012,.012,7)}
 }
 // Stern rail, brass binnacle, hatch slats, gaff ropes and two small oil lights.
 if(!low){
   for(let k of [-1,1]){
     for(let y of [.05,.69,.925]){
       let a=hull(1,y,-1),b=hull(1,y,1);
       tag(y<.6?3:2);
       tube(a,b,.017,.017,9,true);
     }
     for(let i=0;i<6;i++){
        let a=hull(.035+.906*i/6,.88,k);
        tag(2);orb(a,.026,.019,.021,7,5)
     }
     tag(3);tube(hull(1,1,k),add(hull(1,1,k),[0,.429,.025]),.037,.023,8,true);
     tag(2);orb(add(hull(1,1,k),[0,.458,.025]),.046,.061,.046,10,6);
     tag(6);
     thread(24,t=>add(lerp(hull(.95,1,k),[0,6.98,-.627],t),[.023*k,-.209*sin(PI*t),0]),.012);
     for(let z of [-.92,-2.43,2.19]){
       let a=hull((z+3.17)/6.34,1,k);
       tag(2);tube(add(a,[0,.009,0]),add(a,[0,.102,0]),.049,.038,9,true);
       tube(add(a,[0,.085,-.123]),add(a,[0,.092,.125]),.028,.016,7,true)
     }
     for(let i=0;i<3;i++){
      for(let j=0;j<8;j++){
       const a=j*tau/8;
       tag(2);orb([k*.601,1.09+.105*cos(a),.87+i*.43+.105*sin(a)],.0051,.005,.005,5,4);
      }
     }
     tag(2);box([k*.55,1.24,1.315],.032,.038,1.43);box([k*.565,.877,1.315],.041,.032,1.42);
     tag(3);box([k*.136,1.06,1.995],.256,.384,.034);tag(2);box([k*.13,1.228,2.012],.27,.016,.02);
     tag(7);box([k*.13,1.117,2.023],.186,.174,.013);
     tag(2);tube([k*.032,1.02,2.044],[k*.035,1.032,2.071],.011,.021,8,true);
     for(let j=-1;j<2;j++)box([k*.137,1.114+j*.048,2.036],.226,.009,.014);
     const lamp=[k*.71,1.38,2.26];
     tag(3);tube(add(lamp,[0,-.43,0]),add(lamp,[0,-.12,0]),.019,.02,6);
     tag(8);orb(lamp,.059,.091,.059,12,8);
     tag(2);
     for(let e of [-1,1])tube(add(lamp,[0,e*.082,0]),add(lamp,[0,e*.125,0]),.081,.048,13,true);
     for(let i=0;i<5;i++){
       const mid=add(lamp,pol(.065,tau*i/5));tube(add(mid,[0,-.088,0]),add(mid,[0,.088,0]),.005,.005,5)
     }
     torus(add(lamp,[0,.148,0]),.032,.0047,14,5,[Z,Y,X]);
     tag(6);for(let i=0;i<5;i++)torus([k*.798,.946+i*.018,.443],.088+i*.004,.014,17,4);
     tag(2);box([k*.36,1.354,1.18],.027,.037,.931);
   }
   tag(3);box([0,1.368,1.186],.747,.072,.96);
   for(let j=0;j<9;j++){
      tag(3);box([0,1.412,.787+j*.10],.664,.022,.081)
   }
   tag(2);box([0,1.413,1.65],.741,.035,.052);
   const dial=[.46,1.076,-1.36];
   tube([.46,.784,-1.36],dial,.066,.091,14,true);tag(7);orb(dial,.12,.12,.12,14,12);
   tag(2);torus(dial,.123,.013,18,5);
   tag(3);thread(44,t=>lerp(add(hull(1,1,-1),[0,.275,0]),add(hull(1,1,1),[0,.275,0]),t),.028);
   // Brass portlights, sprung catches and cabin eaves. Keep the original
   // eight material indices so the same boat works on the other two seas.
   const ring=(p,r,w,k=2,ax=[X,Y,Z],q=22)=>{tag(k);torus(p,r,w,q,6,ax)};
   const pin=(p,r,k=2)=>{tag(k);orb(p,r,r,r,8,5)};
   const bar=(a,b,r,k=2,s=r)=>{tag(k);tube(a,b,r,s,8,true)};
   const post=(x,y,z,h,r,k=2,s=r)=>bar([x,y,z],[x,y+h,z],r,k,s);
   for(const k of [-1,1]){
     const o=(x,y,z)=>[k*x,y,z];
     for(let i=0;i<3;i++){
        const z=.87+i*.43;
        ring(o(.609,1.09,z),.117,.0094,2,[Y,Z,X],24);
        ring(o(.609,1.09,z),.092,.0071,2,[Y,Z,X],24);
        bar(o(.612,1.011,z),o(.612,1.163,z),.0035);
        bar(o(.613,1.086,z-.088),o(.613,1.086,z+.088),.0046);
        bar(o(.628,1.214,z-.046),o(.628,1.214,z+.046),.011,3);
        tag(2);
        box(o(.618,.961,z),.047,.023,.032);
        pin(o(.631,.958,z),.009);
     }
     for(let z of [.67,1.086,1.51,1.94]){
       bar(o(.569,.864,z),o(.574,1.271,z),.015);
       pin(o(.585,1.224,z),.019);
       pin(o(.585,.893,z),.014)
     }
     bar(o(.648,1.314,.544),o(.648,1.314,2.077),.009);
     bar(o(.648,1.261,.544),o(.648,1.261,2.077),.013);
     for(let i=0;i<16;i++){
       pin(o(.619,1.341,.581+i*.095),.007);
       if(!(i%2))pin(o(.36,1.429,.852+i*.0489),.009)
     }
     bar(o(.362,1.425,.74),o(.362,1.425,1.637),.012);
     for(let j=0;j<24;j++){
       let u=.061+.919*j/23;
       for(let v of [.619,.865]){
         const b=hull(u,v,k);b[0]+=.004*k;
         tag(2);orb(b,.0098,.012,.013,6,4);
       }
       if(j%4===0){
         let lo=add(hull(u,1,k),[0,.047,0]);
         bar(lo,add(lo,[0,.252,0]),.031,3,.021);
         pin(add(lo,[0,.256,0]),.033);
         for(let a of [0,.197])bar(add(lo,[0,a,0]),add(lo,[0,a+.024,0]),.032);
       }
     }
     tag(2);thread(54,t=>add(hull(t,1,k),[0,.305,0]),.008,5);
     tag(6);thread(54,t=>add(hull(t,1,k),[0,.158-.021*Math.abs(sin(14*t*PI)),0]),.009,5);
     // Reflected oil lights, wind shields and cupolas.
     let lx=.71,z=2.26;
     for(let y of [1.272,1.304,1.453,1.489])ring(o(lx,y,z),.071,.0087,2,[X,Z,Y],16);
     post(k*lx,1.142,z,.09,.039,3,.029);
     post(k*lx,1.211,z,.037,.042,2,.079);
     post(k*lx,1.491,z,.036,.062,2,.022);
     // A single crossed set of shrouds; fairleads terminate at the rail.
     for(let j=0;j<2;j++){
       let foot=hull(.315+.17*j,1,k);
       let top=add(foot,[0,.143,0]);
       let join=[.061*k,5.39+.46*j,-.648];
       ring(top,.044,.012,3,[Y,Z,X],13);
       pin(foot,.031);
       bar(foot,top,.012);
       bar(top,lerp(top,join,.022),.021,2,.018);
       tag(6);thread(27,t=>add(lerp(top,join,t),[k*.074*sin(PI*t),-.049*sin(PI*t),.021*sin(PI*t)]),.0061,5);
       for(let m=1;m<=4;m++){
          let e=lerp(top,join,.007*m);e[0]+=.004*k;
          pin(e,.017,m===3?3:2)
       }
     }
   }
      // Transom, hinge straps and submerged rudder.
   for(const k of [-1,1]){
     let y=hull(1,1,k);
     tag(2);thread(18,v=>add(hull(1,v,k),[.004*k,0,.003]),.012,6);
     bar([0,.313,3.161],y,.012,2);
     bar([0,.636,3.174],y,.009,2)
   }
   tag(3);
   const blade=(u,v)=>[v*.064-.032,-.863+u*1.934,3.03+.14*u];
   grid(7,2,blade,true);
   for(let side of [-1,1]){
      grid(3,5,(u,v)=>[side*.034,-.86+v*1.792+.107*u,3.034+.138*v+(.306-.181*v)*u],true);
   }
   bar([0,-.694,3.046],[0,1.053,3.171],.049,3);
   for(let h of [-.174,.168,.462,.833]){
      let p=[0,h,3.104+.079*h];
      bar(p,add(p,[0,.057,0]),.06);
      bar(p,add(p,[0,.0,.139]),.018)
   }
   tag(3);box([0,.908,3.183],.112,.114,.395);
   bar([0,1.043,3.193],[.133,.941,2.592],.03,3,.023);
   pin([.132,.941,2.602],.034);
   for(let h of [.134,.48,.813]){
      const z=3.104+.079*h;
      tag(2);box([0,h+.02,z-.078],.106,.048,.266);
      for(let k of [-1,1]){
         let p=[.141*k,h+.02,3.002+.124*h];
         tag(2);box(p,.114,.04,.037);
         bar(p,[.054*k,h+.02,z],.018);
         pin(add(p,[0,0,.017]),.02)
      }
   }
   // Three tiny bowsing eyelets on each end of the main boom.
   for(const v of [0,1]){
      let a=sheet(0,v,false),b=sheet(1,v,false);
      for(let j=0;j<11;j++){
         let i=.04+.921*j/10;
         ring(lerp(a,b,i),.046,.0065,2,[Y,unit(add(X,Z)),unit(sub(X,Z))],12)
      }
   }
   // Turned spokes with separate grips, bronze hub, helm support.
   const atWheel=(a,r,z=2.22)=>[r*cos(a),1.31+r*sin(a),z];
   ring([0,1.31,2.247],.208,.0071);ring([0,1.31,2.239],.184,.0094,3);
   for(let j=0;j<8;j++){
      let a=PI*.25*j;
      bar(atWheel(a,.224),atWheel(a,.279),.022,3,.012);
      pin(atWheel(a,.282),.016);pin(atWheel(a,.213,2.252),.01);
   }
   bar(atWheel(0,.0,2.145),atWheel(0,.0,2.243),.066,3);
   bar(atWheel(0,.0,2.245),atWheel(0,.0,2.267),.059);
   pin(atWheel(0,0,2.269),.029,3);
   // Tapered bowsprit stays and the bound spar below the pennant.
   for(let j=0;j<17;j++){
     let a=(j+.41)/17;
     let pt=lerp([0,1.03,-2.5],[0,1.48,-4.05],a),q=add(pt,[0,.0041,-.014]);
     if(j<5||j>12||j%4===2)bar(pt,q,.086-.03*a,j%3?6:2);
   }
   for(let j=0;j<4;j++){
     let y=1.076+j*.066;
     post(0,y,-.64,.033,.12,2);
     post(0,y+.033,-.64,.021,.109,6)
   }
   for(let h of [1.615,2.154,3.361,4.717,5.431,6.512]){
     let r=.123-h*.0083;
     ring([0,h,-.64],r,.012,6,[X,Z,Y],16);
     bar([-.04,h,-.641],[-.145,h,-.641],.028,2,.012)
   }
   // A fall of rope, fastened to the fore cleat.
   let b=hull(.165,1,1);
   for(let j=0;j<5;j++){
      tag(6);
      thread(34,f=>[b[0]+.039+.09*sin(PI*2*f)+.0081*j,b[1]-.047+.135*cos(2*PI*f)-.0052*j,b[2]+.064*sin(PI*4*f)],.011,5)
   }

 }
 function sheet(u,v,jib){
   if(jib){
    let w=1-v*.985;
    return [-(.09+.65*sin(u*PI)*sin(v*2.38+.4)+.27*u)*w,-.17*u+1.54+5.41*v, -3.84+3.18*v+u*2.79*w+.19*sin(u*PI)*w]
   }
   const w=1-.666*v,belly=sin(u*PI)*w*(.04+.96*Math.pow(max(.0,sin(PI*v)),.53));
   return [-.09-u*1.94*w+.71*belly,1.59+v*5.02+u*(.086+.12*v)-.194*belly,-.62+u*2.65*w-.64*belly]
 }
 for(let j=0;j<2;j++){
  tag(5,j);grid(low?14:48,low?16:52,(u,v)=>sheet(u,v,j),true);
  if(!low){
   tag(3);tube(sheet(0,0,j),sheet(1,0,j),.036,.029,9,true);
   if(!j){tag(3);tube(sheet(0,1,j),sheet(1,1,j),.04,.029,9,true);tag(6);tube(mast,sheet(1,1,j),.013,.013,6)}
   tag(6);let anchor=hull(.89,1,-1);tube(sheet(1,0,j),anchor,.016,.016,6)
  }
 }
 tag(5,2);grid(30,5,(u,v)=>[u*.48+.12*sin(u*tau),7.11+(v-.5)*.33*(1-u*.85)-.13*u,-.64+u*1.38],true);
 tag(2);orb(mast,.086,.086,.086,12,6);
 if(!low){
   for(let i=0;i<13;i++){
    const a=i*2.4,r=.068+.006*i;tag(6);torus([-.63,.886+i*.014,.4],r,.019,16,4)
   }
 }
}
function tower(m,mini=false){
 const {box:bx,tube,orb,grid,torus,tag,thread}=m;
 const at=(r,a,y)=>pol(r,a,y),ring=(y,r,s,h,kind,n=48)=>{tag(kind==2?9.6:kind);tube([0,y,0],[0,y+h,0],r,s,n,true)};
 for(const [a,b,c,d,e] of [[2.96,3.6,3.4,.88,10],[3.82,3.5,3.07,.44,11],[4.25,3.,2.06,12.4,10],[16.62,2.08,2.66,.46,11],[17.02,2.6,2.7,.2,2],[17.2,2.7,2.75,.36,11],[17.55,2.85,2.85,.2,10],[17.7,1.84,1.82,.62,11],[18.29,1.78,1.74,2.48,12],[20.79,1.89,1.9,.19,2],[20.99,2.12,2.34,.16,11],[21.14,2.33,2.05,.21,13],[22.96,.5,.47,.16,2],[23.1,.31,.31,.25,11],[23.33,.14,.035,1.42,2]])ring(a,b,c,d,e,mini?20:56);
 tag(13);grid(44,16,(u,v)=>at(.25+1.85*cos(v*1.46),tau*u,21.28+1.71*sin(v*1.46)),true);
 tag(9.6);orb([0,23.45,0],.25,.33,.25);orb([0,24.79,0],.078);
 if(mini)return;
 for(let y of [4.45,4.66,7.2,10.43,13.62,16.45]){
  const r=3-(y-4.25)*.94/12.4;ring(y,r+.046,r+.04,.065,y<5?13:10)
 }
 for(let j=0;j<4;j++){
  const y=5.62+3.16*j,r=3-(y-4.25)*.94/12.4;
  for(let i=0;i<5;i++){
    const a=i*tau/5+.184*sin(j*2.25+.42),p=[sin(a),0,cos(a)];
    const obj=(w,h,l,k,dy=0,d=0)=>{tag(k==2?9.6:k);bx(mad([0,y+dy,0],p,r+d),w,h,l,a)};
    obj(.64,1.74,.23,11);obj(.47,1.53,.15,14,0,.092);obj(.7,.13,.33,10,-.84,.02);
    obj(.04,1.55,.05,2,0,.18);obj(.52,.04,.05,2,.22,.18)
  }
 }
 for(let j=0;j<24;j++){
  const a=tau*j/24;
  tag(11);tube(at(2.73,a,17.68),at(2.73,a,18.76),.034,.031,7);
  if(j%2===0){
    tube(at(2.61,a,17.21),at(2.11,a,15.97),.075,.054,7);
    tube(at(1.81,a,18.25),at(1.81,a,20.89),.074,.05,7);tube(at(1.81,a,18.25),at(1.81,a+tau/12,20.89),.028,.028,5);
    tag(9.6);thread(18,u=>at(.25+1.88*cos(u*1.46),a,21.3+1.72*sin(u*1.46)),.026)
  }
 }
 for(const y of [18.01,18.34,18.75,18.92,20.27]){
   tag(y>18.72?9.6:11);torus([0,y,0],y>18.81?1.84:2.72,y===18.75?.056:.03,52,7)
 }
 for(let i=0;i<8;i++){tag(11);torus([0,18.44+.288*i,0],1.788,.028,48,5)}
 // Lantern gallery. Ribbed cast fittings, outward-sloping cast-iron knees and
 // a separate bolt crown. Made in tower space so the return sees the same parts.
 const axle=(a,r,y)=>at(r,a,y),fillet=(a,r,y,s,k=9.6)=>{tag(k);orb(axle(a,r,y),s,.91*s,s,8,5)};
 const rod=(a,b,s,k=11,r=s)=>{tag(k);tube(a,b,s,r,7,true)};
 const bead=(y,r,d,k=9.6)=>{tag(k);torus([0,y,0],r,d,104,10)};
 for(const [y,r,d,k] of [[16.68,2.24,.061,9.6],[17.161,2.687,.062,11],[17.465,2.741,.043,9.6],[17.71,2.843,.043,9.6],
   [17.773,1.863,.067,11],[18.156,1.849,.044,9.6],[18.287,1.891,.047,11],[18.342,1.81,.032,9.6],
   [20.756,1.879,.054,11],[20.873,1.965,.039,9.6],[21.026,2.227,.05,11],[21.216,2.311,.045,9.6],
   [22.783,.916,.064,9.6],[22.877,.808,.038,13],[23.027,.568,.053,11]])bead(y,r,d,k);
 for(let j=0;j<24;j++){
    const a=j*tau/24;
    const point=(r,h,t=a)=>axle(t,r,h);
    // Rails with a flared foot and a brass button where the hand rail is joined.
    rod(point(2.733,17.65),point(2.733,17.814),.078,11,.058);
    rod(point(2.733,17.81),point(2.733,17.871),.059,9.6,.041);
    for(const h of [18.01,18.34,18.755])fillet(a,2.73,h,.057,h>18.5?9.6:11);
    if(!(j%3))fillet(a,2.73,18.822,.043);
    for(let u=0;u<3;u++)fillet(a+u*tau/72,2.794,17.55,.032);
    if(j%2===0){
       tag(11);thread(22,t=>point(2.094+.49*(1.-cos(t*1.52)),16.01+1.22*sin(t*1.52)),.061,6);
       rod(point(2.175,16.378),point(2.237,16.015),.076);
       fillet(a,2.223,16.087,.066,9.6);
       // Long brass straps over the diagonal glazing bars.
       rod(point(1.867,18.26),point(1.867,20.793),.019,9.6);
       for(let k=0;k<9;k++){
          const y=18.372+.29*k;
          fillet(a,1.866,y,.027,9.6);
          if(k===0||k===8)rod(point(1.81,y-.072),point(1.81,y+.072),.113,11,.101)
       }
       for(let k=0;k<3;k++){
          let r=1.897+.171*k;
          rod(point(r,20.845+.047*k),point(r,21.083+.03*k),.043,9.6);
          fillet(a,r,20.843+.047*k,.051,11);
          rod(point(r,20.872+.042*k),point(r,20.94+.048*k),.067,11);
       }
    }
    // Small radial deck seams, ribs in the copper dome.
    rod(point(1.924,17.758),point(2.711,17.758),.008,11);
    if(j%2){
       tag(11);thread(19,t=>point(.25+1.873*cos(t*1.46),21.3+1.716*sin(t*1.46)),.016,5);
    }
    for(const [z,rad] of [[18.264,1.869],[20.885,1.965],[21.163,2.312]]){
       fillet(a+.044,rad,z,.031,9.6)
    }
 }
 for(let j=0;j<4;j++){
   const y=5.62+3.16*j,r=3-(y-4.25)*.94/12.4;
   for(let i=0;i<5;i++){
     const a=i*tau/5+.184*sin(j*2.25+.42),d=[sin(a),0,cos(a)],side=[cos(a),0,-sin(a)];
     const o=(x,h,z)=>mad(mad([0,y+h,0],d,r+z),side,x);
     for(let sideSign of [-1,1]){
       rod(o(sideSign*.323,-.836,.069),o(sideSign*.323,.712,.069),.057,10);
       for(let k=0;k<3;k++)rod(o(.307*sideSign,k*.54-.604,.138),o(.314*sideSign,k*.54-.538,.138),.032,9.6);
       tag(10);bx(o(.214*sideSign,-.941,.04),.13,.136,.307,a)
     }
     for(let h of [-.728,-.272,.183,.624])rod(o(-.242,h,.179),o(.242,h,.179),.02,11);
     tag(10);bx(o(0,.831,.025),.837,.182,.304,a);
     tag(11);bx(o(0,.922,.044),.92,.041,.328,a);
     tag(9.6);bx(o(0,.793,.197),.088,.088,.013,a);
   }
 }
 for(const h of [4.48,4.73,7.684,10.492,13.577,16.354]){
   let r=3-(h-4.25)*.94/12.4;
   bead(h,r+.049,.019,11);bead(h+.036,r+.051,.025,10)
 }
 // A maintenance ladder, hoop guards and two lightning conductors.
 for(const a of [PI*.3]){
    const point=(y,z=0,w=0)=>at(3.172-(y-4.25)*.94/12.4+z,a+w,y);
    for(const k of [-1,1]){
       rod(point(4.,.0,k*.102),point(16.928,0,k*.102),.029);
       for(let j=0;j<7;j++){
         let h=4.61+j*1.89;
         rod(point(h,-.213,k*.102),point(h,.036,k*.102),.024,9.6)
       }
    }
    for(let j=0;j<34;j++){
       const h=4.18+j*.377;
       rod(point(h,0,-.102),point(h,0,.102),.02,j%5?11:9.6)
    }
    for(let j=0;j<9;j++){
       const h=6.491+j*1.152;
       tag(11);thread(14,f=>point(h,.329*sin(PI*f),.105*cos(PI*f)),.016,5)
    }
    rod(point(4,.04,.196),point(16.97,.04,.196),.011,9.6)
 }
}
function island(m,x,z,r,h,top,seed,main=0){
 const rn=rand(seed),f=rn()*6,l=.68+.5*rn();
 const ripple=(a,v)=>.21*cos(3*a+f+v*.48)+.14*cos(a*7-f-1.1*v)+.088*sin(a*13-f+v)+.053*cos(a*27+f*.3);
 const contour=(a,v)=>{
  const s=r*(.02+.98*Math.pow(max(0,1-v*v*v),main?.26:.37))*(.87+ripple(a,v)+sin(a*2+f)*.081);
  const y=h*(v*(main?1-.26*min(1,s/r)**2:1+.17*sin(a*4+f)*(1-v)))+h*.104*sin(a*9+v*2)*sin(PI*v)+h*.25*(ripple(a,v))*sin(v*1.45)*(1-v*v*v*v);
  return [x+s*cos(a)+v*v*r*(main?0:.25)*sin(f),y-1,z+s*sin(a)*l]
 };
 m.aux();m.tag(15,top,h,seed);m.grid(main?112:90,main?22:23,(u,v)=>contour(u*tau,v),true);
 const count=main?98:r>9?53:22;
 for(let i=0;i<count;i++){
  let a=(i+rn())/count*tau,s=rn(),r1=r*(.021+.14*rn()),v=.13+rn()*.81;
  const pos=contour(a,v),b=[x+(pos[0]-x)*1.33,-1.68,z+(pos[2]-z)*1.33];
  const d=[pos[0],pos[1]+.07*h*rn(),pos[2]];
  m.tag(16,top,rn(),seed);m.tube(b,d,r1,r1*(.31+rn()*.7),4+floorRand(3,rn),true)
 }
 // A fringe of real trees and skirt boulders. The same cliff contour anchors
 // these details to both coasts when changing the distance between the seas.
 const grain=rand(seed^0x8612),leaf=rand(seed^0xab631),close=main||Math.hypot(x-.0,z+23.)<71.;
 // Build a shelf that runs into the cliff below each rooted tree. The same
 // anchor, including its erosion offset, is passed to every leaf and stone.
 const shelf=(base,a,root,w)=>{
   const near=[root[0],root[1]-.224*w,root[2]];
   const inner=add(base,[-cos(a)*(.66+1.09*w),-1.39*w,-sin(a)*(.66+1.13*w)]);
   m.aux(...base,h);
   m.tag(16,top,leaf(),seed);
   m.tube(inner,near,w*.72,w*.344,5,true);
   if(close){
     m.orb(near,.49*w,.332*w,.477*w,7,4);
     if(leaf()<.47){
        const sh=add(near,[.132*w*cos(a),.161*w,.17*w*sin(a)]);
        m.tag(18,top,.24+.63*leaf(),leaf());m.orb(sh,.353*w,.211*w,.263*w,7,4)
     }
   }
 };
 const clumps=main?187:r<9?82:134;
 for(let i=0;i<clumps;i++){
   const a=(i+grain())*tau/clumps,v=main?.38+.42*grain():.436+.56*Math.pow(grain(),.58);
   const base=contour(a,v);
   let size=(.71+grain()**2*1.53)*(main?.53:.83);
   const [u,y,z0]=add(base,[.127*cos(a),-.098,.101*sin(a)]);
   shelf(base,a,[u,y,z0],.316+.371*size);
   const hue=grain();
   m.tag(17,top,hue,grain());
   const drift=size*(grain()-.4)*.3,twig=[u+drift,y+size,z0+.065];
   m.tube([u,y-.33,z0],twig,.061*size,.013,5);
   m.tag(18,top,hue,grain());
   const crown=grain();
   if(crown<.47){
     const b=a*.453;
     if(close){
         for(let limb=0;limb<3;limb++){
           const d=a+limb*tau*.3333+.45*leaf(),len=.13+.181*leaf();
           const end=[u+.452*drift+size*len*cos(d),y+(.38+.2*leaf())*size,z0+(.076+len*sin(d))*size];
           m.tag(17,top,hue,leaf()); m.tube([u+.23*drift,y+.13*size,z0],end,.031*size,.014*size,4);
           m.tag(18,top,.53*hue+.434*leaf(),leaf());
           m.orb(end,(.141+.12*leaf())*size,(.122+.166*leaf())*size,.164*size,7,4)
         }
         m.tag(18,top,hue,leaf());
       }
       m.grid(8,5,(k,w)=>{
       const e=k*tau,f=.36*size*Math.pow(sin(PI*w),.67)*(.81+.218*sin(5.*e+b+w*5.));
       return [u+drift+f*cos(e),y+(.55+.66*w+.084*cos(e*3.+w*6.))*size,z0+.08+f*sin(e)]
     },true)
   }else{
     for(let j=0;j<3;j++){
       const y1=y+(.26+.218*j)*size,r1=size*(.214+grain()*.102)*(1.-.21*j);
       m.grid(close?10:7,1,(k,w)=>{
        const a0=k*tau+j*2.137;
        const s=r1*(.938+.176*sin(a0*4.)+.096*cos(a0*13.6))*(1.-w);
        return [u+s*cos(a0)+drift*(.32+.21*j+w*.18),y1+.475*size*w-.073*(1.-w)*size*cos(a0*3.2),z0+s*sin(a0)];
       },true)
     }
   }
 }
 for(let i=0;i<(main?62:21);i++){
    const a=tau*grain(),o=contour(a,.153*grain()+.065);
    const b=add(o,[cos(a)*.396,-.22,sin(a)*.429]),length=(main?1.04:1.63)*grain()+.3;
    m.aux(...o,h);m.tag(16,top,leaf(),seed);
    m.tube([b[0]-.16*cos(a),-2.265,b[2]-.14*sin(a)],b,.876*length,.566*length,6,true);
    m.tag(16,top,grain(),seed);m.orb(b,length,length*(.38+.69*grain()),length*.75,8,4);
 }
 m.aux();
 function floorRand(t,r){return Math.floor(t*r())}
}

const brassSeal=`
float compassRose(vec2 uv,float stroke){
  vec2 w=(uv-vec2(.46,.439))*vec2(.78,1.51);
  float r=length(w),a=atan(w.y,w.x);
  float aa=clamp(stroke*.44,.00038,.0054);
  float arc=abs(fract(a*12./TAU+.5)-.5);
  float ring=min(abs(r-.173)-.0029,abs(r-.159)-.00141);
  float lotus=abs(abs(r-.094)-.052*cos(arc*PI)*cos(arc*PI))-.002252;
  float rose=min(abs(r-.031)-.0027,abs(r-.054)-.00175);
  float mark=min(rose,min(ring,lotus));
  mark=min(mark,r-.0127);
  float tip=length(vec2((r-.129)*.57,arc*.052))-.0062;
  mark=min(mark,tip);
  mark=min(mark,max(abs(r-.08)-.057,.464-arc)*.77);
  return (1.-sm(-aa,aa,mark))*sm(.193,.172,r);
}
`;
// Lantern behind the gallery glass. Intersect a rotating hexagonal drum,
// then resolve the bull's eye, annular steps and upper/lower prism courses.
const fresnelStack=`
vec3 lantern(vec3 p,vec3 vv,vec2 az){
 vec3 rd=-normalize(vv),n=vec3(normalize(p.xz).x,0.,normalize(p.xz).y);
 float alignment=sat(dot(n.xz,az)),face=sat(dot(n,vv));
 p.y-=19.54;
 // Air to thin glass to air. The exit ray is displaced at grazing incidence.
 p+=.035*refract(rd,n,.664);
 vec2 xx=az,front=az;
 float t0=-100.,t1=100.;
 for(int ii=0;ii<6;ii++){
   float a=dot(xx,rd.xz);
   float t=(1.221-dot(xx,p.xz))/((a<0.?-1.:1.)*max(abs(a),.0001));
   if(a<0.&&t>t0){front=xx;t0=t;}
   if(a>0.)t1=min(t1,t);
   xx=mat2(.5,.8660254,-.8660254,.5)*xx;
 }
 vec3 h=p+clamp(t0,.04,1.391)*rd;
 vec2 uv=vec2(dot(h.xz,vec2(front.y,-front.x)),h.y);
 float adj=dot(front,az),lamp=.23+.12*adj+1.08*sm(.97,.999,adj);
 float pane=sm(-.008,.008,t1-t0)*(1.-sm(1.117,1.129,abs(uv.y)));
 float screen=sm(.731,.678,abs(uv.x));
 float r=length(uv),rimWidth=length(fwidth(uv));
 float disk=sm(.651+rimWidth,.639-rimWidth,r);
 float gap=1.-.93*lines((r-.647)*9.82,.125)*sm(.721,.617,r)*sm(.47,.644,r);
 float zone=mix(abs(uv.y)*9.6,r*12.15+.22,disk);
 float edge=sm(.16,.22,r),tooth=fract(zone);
 float gl=sm(.84,.985,tooth)+.51*sm(.115,.005,tooth);
 float detail=sm(.68,.19,fwidth(zone));
 vec3 flare=mix(vec3(.98,.397,.081),vec3(1.,.831,.53),sat(.88*gl+.23*disk));
 vec3 brass=vec3(.146,.061,.012)*(.37+.63*face);
 // Diffuser and focused beam. One condenser is fed directly by the central flame.
 float tilt=sat(dot(vv,normalize(vec3(front.x,.31,front.y))));
 float focus=.38+.98*sq(tilt)+1.74*pwr(tilt,26.);
 float falloff=exp(-r*r*1.61);
 float pulse=1.-edge+edge*mix(1.,.135+tooth*1.11+2.91*gl,detail);
 vec3 lens=flare*focus*(.359+1.45*falloff)*pulse*lamp;
 lens+=vec3(1.,.69,.327)*(5.17*exp(-22.*r*r)+.65*falloff)*(.64+1.9*lamp);
 lens*=gap*(1.-.9*lines(zone,.025)*edge);
 lens+=vec3(.247,.56,.739)*pwr(sin(zone*6.283+uv.x*4.32+1.45),6.)*edge*detail*(.12+.44*face);
 vec3 frameGlow=brass+vec3(.944,.521,.154)*(.11+.16*adj+.049*sin(82.*h.y));
 float turned=1.-.88*lines(uv.y*7.+.28,.11);
 frameGlow*=turned;
 lens=mix(frameGlow,lens,screen*sm(1.087,1.019,abs(uv.y))*(1.-.67*lines(uv.y*6.,.033)*(1.-disk)));
 float flute=lines(p.y*15.,.047);
 vec3 inside=mix(brass*(.43+.49*flute),lens,pane);
 // Light through the far side of the room, streaks and sky in the front glass.
 float leak=sm(.973,.665,abs(p.y))*(1.-pane)*(.53+.47*face);
 inside+=vec3(.577,.64,.522)*leak+vec3(1.,.451,.091)*(.101+.39*alignment)*sm(1.247,.983,abs(p.y));
 vec3 R=reflect(rd,n);
 float wet=v2(vec2(58.*(p.x+p.z),p.y*2.5));
 vec3 horizon=mix(vec3(.083,.28,.373),vec3(.647,.797,.813),sm(.03,.261,abs(R.y+.16)));
 horizon+=vec3(.707,.617,.491)*pwr(.5+.5*sin(14.*R.x+6.*R.z+1.7*R.y),14.);
 float enamel=.053+.73*pwr(1.-face,2.43);
 inside+=vec3(1.,.59,.198)*(.13+.27*focus)*sq(alignment)*(1.-.39*flute);
 inside*=.863+.193*wet;
 return mix(inside,horizon,enamel)+vec3(1.,.408,.126)*.041;
}
vec3 whitewash(vec3 p,vec3 init){
 // Tapered courses of limewashed masonry, runs of salt and raised pointing.
 float a=atan(p.x,p.z)*.159154943;
 float h=p.y*3.66;
 float grain=v2(vec2(a*437.,p.y*2.1));
 float damp=f2(vec2(a*83.,p.y*.51));
 float stone=v2(vec2(a*24.+.5*mod(floor(h),2.),floor(h)));
 float joint=lines(h,.036)+lines(a*24.+.5*mod(floor(h),2.),.017);
 float paint=sm(7.781,7.834,p.y)*sm(10.36,10.294,p.y);
 vec3 b=mix(init,vec3(.779,.023,.009),paint);
 b*=1.032+.083*(stone-.5)+.161*(grain-.5)+.242*(damp-.53);
 b*=1.-.088*joint-.133*sm(.72,.96,damp)*sm(.39,.82,grain);
 b*=1.-.35*sm(16.02,16.72,p.y)-.14*sm(6.4,3.8,p.y);
 b+=vec3(.046,.022,.005)*sm(.47,1.,grain)*sm(15.3,16.42,p.y);
 return b;
}
// Sea and sky reflected in the rolled edges of brass fittings. Construct a
// backdrop in local space so the two views share a single horizon.
vec3 galleryMetal(vec3 p,vec3 N,vec3 V,float kind){
 float kd=1.-sm(9.9,10.,kind),iron=sm(10.5,10.9,kind)*sm(11.46,11.8,kind);
 vec3 axis=normalize(vec3(-.255,-.19,-1.));
 vec3 R=reflect(-V,N);
 float facing=sat(dot(N,V)),r=abs(R.y-.022);
 float dust=v2((p.xz+p.yy*.88)*31.);
 float cerulean=sm(-.17,.067,R.y);
 float horizon=exp(-sq(9.24*r));
 float flash=pwr(dot(axis,R),83.);
 float ocean=pow(.58+.42*abs(sin(R.x*11.+R.z*3.+R.y*7.8)),4.);
 float sun=pwr(dot(axis,R),11.);
 float diff=mix(.9,1.01,dust);
 vec3 env=mix(vec3(.033,.158,.197),vec3(.328,.588,.743),cerulean)*(.241+ocean*.79);
 env+=vec3(.904,.737,.47)*(horizon*(.72+.33*ocean)+.53*sun+3.6*flash);
 float lower=sm(17.54,17.66,p.y)*sm(19.24,17.78,p.y);
 float hot=sm(2.8,1.93,length(p.xz))*lower;
 env=mix(env,env*.31+vec3(.128,.063,.018),hot*(.49-.48*R.y));
 float bloom=sm(16.57,17.96,p.y)*sm(22.08,20.89,p.y);
 vec3 q=p-vec3(0,19.54,0);
 vec3 lamp=normalize(-q);
 float power=pwr(dot(R,lamp),8.);
 env+=vec3(1.,.544,.245)*bloom*(2.64*power+.131);
 vec3 tint=kd*vec3(.856,.437,.132)+iron*vec3(.129,.174,.193);
 tint+=vec3(.078,.181,.157)*sm(12.85,13.,kind)*sm(13.76,13.42,kind);
 return env*tint*diff*(.339+.354*sq(1.-facing));
}
// Ambient occlusion in the masonry around projecting sills, belt courses,
// railing feet and support brackets. Uses the same spacings as the mesh.
float masonryShadow(vec3 p){
 float a=atan(p.x,p.z);
 float h=p.y;
 float m=clamp(floor((h-5.62)/3.16+.5),.0,3.);
 float y=h-(5.62+3.16*m);
 float theta=.184*sin(m*2.25+.42);
 float x=abs(fract((a-theta)*.79577472+.5)-.5)*1.256637*(3.-(5.62+m*3.16-4.25)*.94/12.4);
 float wall=1.-.43*exp(-7.21*length(max(vec2(x,abs(y))-vec2(.37,.89),vec2(0.))));
 wall-=.154*exp(-sq(7.41*(y+.972)))*sm(.69,.328,x);
 float deck=sm(17.72,17.759,h)*sm(17.98,17.789,h);
 float len=length(p.xz),foot=abs(fract(a*3.81971863+.5)-.5)*.712;
 float aa=1.-.621*exp(-7.3*abs(len-1.79))-.762*exp(-11.68*length(vec2(foot,len-2.734)));
 float stair=sm(.7,0.,abs(atan(sin(a-.6283),cos(a-.6283))))*sm(16.89,16.18,h);
 return mix(wall*(1.-.11*stair),aa,deck);
}
vec3 lanternTint(vec3 p,vec3 norm,vec2 az){
 vec3 q=p-vec3(.0,19.54,.0);
 float d=length(q);
 float oc=sm(2.89,1.274,abs(q.y));
 float side=sat(dot(-q/d,norm));
 float beam=pwr(dot(az,normalize(p.xz+vec2(.004))),5.);
 return vec3(.94,.457,.172)*oc*(.16+side*.81)*(.59+beam*1.818)/(1.+.44*d*d);
}
`;
const shared=brassSeal+`
// Profiles of the eleven waterfalls in the XZ plane.
const vec4 mouths[11]=vec4[11](vec4(-33.00,-13.00,5.90,1.00),
vec4(-21.00,-44.00,3.15,0.00),
vec4(-44.00,-74.00,1.80,1.00),
vec4(-46.00,-36.00,2.60,1.00),
vec4(20.00,-43.00,2.60,1.00),
vec4(28.00,-33.00,2.10,1.00),
vec4(33.00,-28.00,4.20,0.00),
vec4(49.00,-9.00,7.60,0.00),
vec4(21.00,26.00,4.00,0.00),
vec4(-29.00,16.00,5.50,1.00),
vec4(-5.00,68.00,7.00,0.00));
float bankWater(vec2 w,float cap){
 float fly=0.;
 for(int j=0;j<11;j++){
  vec4 a=mouths[j];
  vec2 p=w-a.xy;
  float r2=dot(p,p),R=3.2+a.z*1.44;
  if(r2<R*R){
     float side=1.-abs(a.w-cu.z);
     float x=length(p)/(R-.01);
     fly+=sm(1.,.14,x)*(.75+.25*cos(x*17.-3.78*T))*(1.-.83*abs(cap-side));
  }
 }
 return sat(fly);
}
const vec3 beaconXZ=vec3(10.,0.,-38.);
vec3 lampPoint(){return beaconXZ+vec3(0,cu.x-19.54,0);}
float seaTime(){return T;}
// The lens settles briefly on the red sail. Integrate two smooth speed
// changes in azimuth so the beam is tangent-continuous across the return.
float coast(float u,float w){
 return u<=-w?0.:u>=w?u:(u+w)*(u+w)*(.25/w);
}
vec3 beamDir(){
 float a=T*.68-.26;
 a-=.594*(coast(T+18.57,.36)-coast(T+17.26,.61));
 a+=.77814*sm(-16.6,-10.81,T);
 if(T<.92){
   if(T<-.001){
     a+=TAU;
     a=mix(-.26,a,sm(-5.82,-9.84,T));
   }else a=mix(-.26,a,sm(.0,.92,T));
 }
 return normalize(vec3(sin(a),-.457,cos(a)));
}
float beamSpot(vec3 p){
 vec3 q=p-lampPoint();
 vec3 d=beamDir();
 float z=dot(q,d);
 float k=.671+z*.064;
 float r=length(q-z*d)/max(.03,k);
 return sm(1.32,.09,r)*sm(2.06,6.,z)*sm(84.,47.,z);
}
float storm(float t){return max(cu.y,sm(13.,28.,t)*sm(41.,31.,t));}
// The passing umbra sweeps across the deck. Caustic ridges are evaluated
// in world space, so all the materials catch the same ripples of light.
float eclipse(vec3 q){
 float tic=T-3.02;
 float a=sm(1.267,2.67,T)*sm(5.74,3.83,T);
 vec2 pos=vec2(q.x*.85+q.z*.64-tic*8.1,q.z*.88-q.x*.38);
 float shadow=sm(9.3,2.6,abs(pos.x+.57*sin(pos.y*.9)-.28*q.y))*sm(66.,10.,abs(pos.y));
 return mix(1.,.174,shadow*a);
}
float liquidLight(vec3 q){
 float speed=.46+storm(T)*.33;
 vec2 st=vec2(q.z+.56*q.y,q.x-.38*q.y)*3.17;
 vec2 r=four(st*.59+vec2(.31,-.42)*T).xy-.5;
 float a=v2(st+r*.75+vec2(-.85,.47)*T);
 float v=sin(st.x+cos(st.y*.56+T*.51)+a*2.1+T*1.49);
 float b=sin(st.y*.82+cos(st.x*.59-T)+r.y*1.6-T*1.37);
 return (.47+.53*a)*(1.-sm(.017,.198,abs(v+b*.86)))+
    .28*(1.-sm(.019,.12,abs(v-.88*b)));
}
float surgeAt(vec2 p,float cap){
 float phase= T-(cap>.5?27.:32.9),body=storm(T);
 float d=(p.y-phase*5.35+.185*p.x+2.4*sin(p.x*.094+T*.3))/(cap>.5?5.6:4.8);
 return body*exp(-d*d)*(cap>.5?13.6:6.6)*(1.+.18*sin(p.x*.42-T*.4));
}
float swell(vec2 p,float h){
 float t=T*(h>.5?-1.:1.)+h*6.58;
 p+=h*vec2(1.55*sin(p.x*.172-p.y*.097+.59*T)+2.11*sin(p.y*.132+p.x*.15-.73*T),1.29*cos(p.x*.27+p.y*.071+T*.27)+1.14*cos(p.x*.081+p.y*.18-T*.4));
 return (sin(dot(p,vec2(.35,-.55))+1.51*t)+.48*sin(p.x*.98+p.y*.28+t*2.)+.45*sin(p.x*.18+p.y*1.89-2.73*t)+.24*sin(dot(p,vec2(2.8,-.86))+3.65*t))*(.135+h*.155)*(1.+.42*storm(T));
}
float pairWave(vec2 p,float cap){
   float q=sm(25.82,34.70,T)*sm(39.6,35.3,T);q=max(q,cu.y*.95);
   float x=p.x+3.4+.12*(p.y+19.);
   float z=p.y+18.+2.71*sin(x*.119+T*.89)+3.2*(cap-.5);
   float crest=exp(-.021*sq(z)-.0032*sq(x))*sq(q);
   if(crest<.00001)return 0.;
   float flutes=sin(1.21*p.x+T*.963+.637*cos(x*.786-T*.74));
   float nose=sin(.571*x+.217*z-T*1.616);
   float split=sin(2.48*x-.547*z+.71*T+1.259*nose);
   float foam=vl(vec3(.8*x,T*.84,.52*z)+cap*71.);
   return crest*(24.83+1.422*flutes+1.548*nose+.716*split+2.39*(foam-.5));
}
float tide(vec2 p,float cap){return swell(p,cap)+surgeAt(p,cap)+pairWave(p,cap);}
vec3 sky(vec3 rd){
 rd=normalize(rd);float a=sat(dot(rd,lightDir)),h=abs(rd.y),glow=pwr(a,5.);
 vec3 col=mix(vec3(.54,.8,.98)+vec3(1.5,.62,.14)*glow,vec3(.046,.229,.488),1.-exp(-h*4.6));
 col+=vec3(1.,.71,.35)*(.38*pwr(a,12.)+1.51*pwr(a,92.)+6.*pwr(a,1800.)+32.*sm(.99986,.999958,a));
 return col;
}
vec3 air(vec3 c,vec3 p){
 vec3 d=p-eye;float z=length(d);d/=max(.0001,z);
 vec3 atm=mix(vec3(.073,.176,.228),min(sky(d),vec3(2.6,1.87,1.31))*.79,.28+.42*pwr(dot(d,lightDir),8.));
 float r=exp(-.0036*z*(.52+.67*sm(11.,76.,z)+.32*storm(T)));
 return mix(atm,c,r);
}
// Sample the Eulerian water height after the surge has displaced the
// horizontal mesh. Fixed point inversion is damped at the breaking face.
vec2 keel(vec2 p){
 float h=surgeAt(p,0.);
 if(h>.008){
    for(int j=0;j<6;j++){
      float s=surgeAt(p-vec2(.0,h*.435),.0);
      h=mix(h,s,.879);
    }
 }
 vec2 u=p-vec2(.0,h*.435);
 return vec2(h+pairWave(u,0.),swell(u,0.));
}
vec3 yawl(vec3 p){
 float a=.036*sin(1.15*T)+.035*sin(1.83*T);
 float b=.082*sin(1.35*T+.5)+.036*cos(T*2.18);
 float fore=swell(vec2(0,-2.36),0.),rear=swell(vec2(0,2.36),0.);
 a=.694*a+.139*(rear-fore);
 float h=tide(vec2(-.12,-.57),0.)*.58+.138*(fore+rear)-.219;
 if(T>29.4&&T<36.8||cu.y>.01){
   vec2 mid=keel(vec2(0,-.1));
   vec2 bow=keel(vec2(0,-2.11)),stern=keel(vec2(0,2.11));
   vec2 port=keel(vec2(-.86,.0)),starboard=keel(vec2(.86,.0));
   float yaw=sm(.021,.674,mid.x+.214*bow.x+.214*stern.x);
   float trim=atan(dot(stern-bow,vec2(1.,.324))*.2371);
   float heel=atan(dot(port-starboard,vec2(1.,.351))*.568);
   float water=dot(mid,vec2(.63,.381))+dot(port+starboard,vec2(.102,.102))+dot(bow+stern,vec2(.083,.061));
   h=mix(h,water-.078+.084*abs(sin(trim)),yaw);
   a+=yaw*clamp(.941*trim,-.791,.82);
   b+=yaw*clamp(.772*heel,-.383,.383);
 }
 p.yz=turn(a)*p.yz;
 p.xy=turn(b)*p.xy;
 p.y+=h;return p;
}
`;
const farSky=`
void main(){
 vec3 d=ray(uv());
 float sun=sat(dot(d,lightDir)),a=atan(d.x,-d.z);
 vec3 c=sky(d);float s=abs(d.y);
 vec2 q=vec2(a*8.,d.y*12.);q.x+=T*.036;
 float v=f2(q*vec2(.52,1.04)+vec2(4,12))+f2(q*vec2(.98,2.41)-vec2(T*.018,4))*.34;
 vec3 cloud=mix(vec3(.38,.58,.69),vec3(1.85,1.73,1.5),sm(.94,.49,v));
 c=mix(c,cloud+.63*vec3(1,.61,.28)*pwr(sun,12.),sm(.585,.84,v)*.84*(1.-pwr(sun,220.)));
 float rid=0.;
 for(int i=0;i<4;i++){
   float j=float(i),m=(f2(vec2(a*(5.3+j*1.6),15.*j+70.))-.34)*(.4-.066*j)+.012-.07*pwr(sun,6.);
   vec3 k=mix(vec3(.18,.31,.37),vec3(.72,.84,.89),1.-.203*j)+vec3(1.,.54,.22)*(.72-.13*j)*pwr(sun,8.);
   c=mix(c,k,(1.-sm(m-.001,m+.001,d.y))*sm(-.015,.018,d.y));
 }
 outColor=vec4(c,1);
}`;
const moveVS=`
float typ=H.x;
if(typ<9.5){
 extra.xyz=A;
 if(typ==5.){
  float f=H.y>1.5?1.:sin(C.x*PI)*(.2+.8*sq(C.y));
  p.x+=f*(.088*sin(C.y*8.5+T*3.+C.x*7.)+.038*sin(C.y*13.+T*5.+C.x*17.));
  if(H.y>1.5)p.y+=.09*C.x*sin(T*5.+C.x*11.);
 }
 p=yawl(p);n=yawl(n)-yawl(vec3(0));
}else if(typ<14.5){
 p=p*vec3(1,-1,1)+beaconXZ+cu.x*yy;n.y=-n.y;
}else {
 vec3 root=K.w>.01?K.xyz:p;
 float dd=vl(root*.82+H.y*14.)-.45;
 p.y+=min(1.,max(0.,root.y+.05))*dd*((typ<15.5||K.w>.01)?.83:.37);
 if((typ<15.5&&H.z>7.)||K.w>7.){
   p.xz+=vec2(dd,vl(root*.62)-.5)*1.24;
   p.y+=1.27*(vl(root*.24)-.5)+1.59*(vl(vec3(root.x*.25,root.z*.2,2.5))-.54);
 }
 if(typ>16.5&&typ<18.5)p.x+=sm(.09,2.4,A.y-root.y)*.104*sin(root.z*1.74+T*2.33);
 if(H.y>.5){p.y=cu.x-p.y;n.y=-n.y;}
}
`;
const shadeFS=`
float ty=info.x;if(eu.x>.5&&wp.y<.0)discard;
float h=max(0.,dot(N,ld)),a=max(0.,dot(N,V));
float s=shadow(wp+.032*N,.00045);
vec3 sun=vec3(2.05,1.59,1.09),dif=vec3(.42),shine=vec3(.035),emit=vec3(0.);
float rough=.46,ao=1.;
vec3 p=wp;float oc=0.;
if(ty<9.5){
 p.y-=tide(vec2(0),0.);
 float plank=lines(st.y*9.,.029);
 if(ty<1.5){
  dif=mix(vec3(.028,.117,.14),vec3(.016,.051,.071),sm(.49,.52,st.y));dif=mix(dif,vec3(.42,.093,.034),1.-sm(.39,.41,st.y));
  dif*=.47+.53*sm(-.18,.4,p.y);dif*=1.-.58*plank;rough=.23;
 }else if(ty<2.5){dif=vec3(.57,.285,.07);shine=dif*.87;rough=.23;}
 else if(ty<4.5){
  vec2 b=ty<3.5?vec2(st.x*11.,st.y*3.):wp.xz*vec2(44.,2.);
  dif=mix(vec3(.094,.021,.009),vec3(.52,.183,.046),v2(b)*.73+.25*v2(b*3.));rough=.39;
  if(ty>3.5)dif*=1.-.82*lines(st.x*14.,.023);
 }else if(ty<5.5){
  N=sideN(mix(N,faceN(wp,N),.28),V);float stitch=lines(st.x*10.,.012);
  float ripple=.029*sin(st.x*172.+sin(st.y*6.)+sin(4.*T+12.*st.y)*.82);
  float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
  float cord=lines(edge,.012)*sm(.06,.03,edge);
  float seam=sm(.09,.02,edge);
  dif=mix(vec3(.38,.006,.013),vec3(.708,.017,.007),sm(.05,.76,st.x));
  dif*=.71+ripple+.18*v2(st*vec2(24,7))-.45*stitch+.098*sin(st.x*63.)+.048*v2(st*vec2(90,16));
  dif=mix(dif,vec3(.34,.005,.008),cord*.85);
  if(info.y<.5){
    float letter=compassRose(st,length(fwidth(st)));
    dif=mix(dif,vec3(.884,.493,.098),sat(letter)*.91);
    emit=vec3(.043,.025,.001)*letter;
   }
   float hem=sm(.0026,.0,abs(edge-.021))*.6;
  dif+=vec3(.44,.22,.036)*hem;
  emit+=dif*(.16+.66*sat(-dot(N,ld))+.22*abs(dot(N,ld)))*(.91-.29*seam)*(.57+.43*s);
  shine=vec3(.003);rough=.8;
 }else if(ty<6.5)dif=vec3(.32,.174,.076);
 else if(ty<7.5){dif=vec3(.009,.038,.055);shine=vec3(.36);rough=.125;emit=vec3(.051,.18,.179)*pwr(1.-a,3.);}
 else{dif=vec3(.81,.495,.12);emit=vec3(6.34,2.61,.47)*(.59+.41*sat(a));shine=vec3(.21);rough=.15;}
}else if(ty<14.5){
 p.y=cu.x-p.y;
 vec3 towerSpace=vec3(wp.x-10.,p.y,wp.z+38.);
 vec2 az=normalize(beamDir().xz);
 if(ty<9.9){dif=vec3(.427,.205,.034);shine=vec3(.662,.341,.069);rough=.23;}
 else if(ty<10.5){
   dif=whitewash(towerSpace,vec3(.825,.761,.619));
   ao=(.55+.45*sm(3.8,6.,p.y))*masonryShadow(towerSpace);
   shine=vec3(.017);rough=.69;
   N=bump(N,wp,.0013*vl(wp*64.)+.0027*vl(wp*17.));
 }else if(ty<11.5){
   dif=vec3(.021,.069,.081)*(.7+.56*vl(wp*9.));
   shine=vec3(.126,.182,.183);rough=.286;
 }else if(ty<12.5){
   emit=lantern(towerSpace,V*vec3(1,-1,1),az);
   dif=vec3(.016,.038,.046);rough=.124;shine=vec3(.161);
 }else if(ty<13.5){
   dif=mix(vec3(.023,.185,.154),vec3(.073,.314,.208),sm(.411,.731,vl(wp*4.)))*(.796+.48*vl(wp*35.));
   rough=.281;shine=vec3(.069,.164,.138);
 }else{
   float gl=sm(.11,.24,abs(reflect(-V,N).y));
   dif=vec3(.007,.038,.059);
   emit=vec3(.036,.136,.156)*gl*(.36+.42*vl(wp*.47))+.277*vec3(.761,.237,.05)*pwr(1.-gl,3.);
   rough=.13;shine=vec3(.193);
 }
 if(ty<11.5||ty>12.5){
  vec3 localN=N*vec3(1,-1,1);
  emit+=lanternTint(towerSpace,localN,az)*ao;
  emit+=galleryMetal(towerSpace,localN,V*vec3(1,-1,1),ty);
 }}else{
 float y=info.y>.5?cu.x-p.y:p.y;
 vec3 nn=sideN(faceN(wp,N),V);
 N=normalize(mix(N,nn,.78));
 float layer=f3(wp*vec3(2.7,.62,2.7)+13.41),r=f3(wp*vec3(.34,.71,.43)+layer*.23);
 float cracks=f3(wp*vec3(7.,2.2,7.));
 float coat=sm(.09,.58,N.y*(info.y<.5?1.:-1.)+(r-.52)*1.51)*sm(.49,2.28,y);
 dif=mix(vec3(.014,.026,.032),vec3(.192,.148,.118),sm(.38,.73,r)*.76)*(.34+layer);
 dif=mix(dif,vec3(.12,.183,.036)*(.54+cracks*1.4),coat);
 float moss=vl(wp*3.6)+vl(wp*9.)*.54+vl(wp*23.)*.25;
 dif*=.17+cracks*.94+.56*moss;
 dif+=vec3(.089,.11,.015)*sm(.52,1.36,moss)*sm(.235,.81,layer)*sm(1.,2.,y);
 float wet=sm(1.2,.04,y);
 rough=mix(.72,.25,wet);dif*=1.-.43*wet;
 float pixel=length(fwidth(wp));N=bump(N,wp,.163*layer+.059*cracks+.028*moss);
 ao=.48+.63*sm(.19,.82,layer);
 ao*=.39+.61*sm(-.37,.9,y);
 s=mix(s,.72,sm(32.,90.,dist));
 if(ty>16.5){
 dif=ty<17.5?vec3(.079,.063,.029):mix(vec3(.012,.119,.073),vec3(.318,.382,.052),sq(info.z))*(.44+.64*st.y+.46*cracks);
 rough=.78;ao=.64+.39*st.y;shine=vec3(.025);s=.17+.83*s;
 if(ty>17.5)emit=dif*vec3(.21,.19,.117)*sm(.22,.92,st.y);
 }
}
if(ty<9.5){
 float shadowT=eclipse(wp);
 s*=shadowT;
 if(ty!=8.)emit*=.24+.76*shadowT;
 float deck=sm(.86,1.25,wp.y);
 if(ty!=5.&&ty!=8.)ao*=.54+.46*deck;
 float waterLight=liquidLight(wp);
 if(ty==5.){
   float cloth=v2(st*vec2(271.,178.));
   float dd=sm(.955,.68,st.y)*sm(.04,.23,st.y);
   float cord=sm(.35,.07,abs(fract(st.x*8.0)-.5));
   dif*=.78+.23*cloth+.12*cord;
   float wave=sm(2.1,4.81,T)*sm(10.31,8.,T);
   emit=emit*(.85+.15*cloth+.17*cord)+vec3(.63,.28,.14)*waterLight*(.125+1.25*storm(T)+.58*wave)*dd;
   emit+=vec3(.061,.01,.003)*(.47+.53*sat(V.y));
 }else if(ty<4.6){
   float wood=v2(st*vec2(159.,43.));
   float whorl=lines(st.x*36.+.192*sin(st.y*41.3),.067);
   if(ty>2.6)dif*=.8+.248*wood-.17*whorl;
   if(ty<2.5)dif*=.86+.26*v2(wp.zy*20.);
   emit+=vec3(.169,.33,.452)*waterLight*sm(1.54,.03,wp.y)*.103;
 }
 // Deck and hull are in boat coordinates. Lamp pools therefore stay
 // glued to the cabin and the gunwale when the keel tilts on the crest.
 vec3 local=extra.xyz;
 vec3 nr=reflect(-V,N);
 float waterFacing=sat(.51-.51*nr.y);
 float horizon=exp(-sq(8.8*(nr.y-.035)));
 float sparkling=pwr(dot(nr,ld),42.);
 vec3 skySpec=mix(vec3(.198,.442,.59),vec3(.034,.109,.164),waterFacing);
 skySpec+=vec3(.984,.693,.344)*(.74*horizon+2.19*sparkling);
 vec3 bulb=vec3(.71*sign(local.x),1.38,2.26)-local;
 float fall=exp(-2.91*length(bulb))*(.367+.62*sat(dot(normalize(bulb+vec3(.0002)),N)));
 if(ty<1.5){
   float course=floor(st.y*9.);
   float strake=.37+v2(vec2(st.x*158.,course)*.16);
   dif*=.88+.19*strake-.034*lines(st.y*61.+.51*sin(128.*st.x),.077);
   float bead=lines(st.y*9.+.047,.017);
   dif+=vec3(.032,.047,.049)*bead;
   shine=vec3(.094,.148,.171);
   rough=.226;
   emit+=skySpec*(.083+.147*sq(1.-a))*(.781+.266*strake);
 }else if(ty<2.5){
   float bronze=.751+.35*vl(local*29.);
   dif*=bronze;
   shine=mix(vec3(.524,.223,.034),vec3(.963,.524,.147),bronze);
   rough=.219;
   emit+=skySpec*shine*(.439+.17*sq(1.-a))*bronze;
 }else if(ty<4.5){
   // Book-matched teak. Grain follows the local timber instead of the swell.
   float knots=f2(local.zy*vec2(.629,33.6)+vec2(.316*local.x,12.1*local.x));
   float ray=v2(vec2(local.z*5.62+local.x,local.y*141.+local.x*57.22+knots*1.87));
   dif*=.76+.231*ray+.387*knots;
   shine=vec3(.094,.072,.054);rough=.291;
   emit+=skySpec*shine*(.41+.44*sq(1.-a));
   float seam=length(max(vec3(0),abs(local-vec3(0.,1.058,1.31))-vec3(.585,.34,.681)));
   ao*=.72+.28*sm(.0,.239,seam);
 }else if(ty<5.5){
   float f0=st.x*10.;
   float stitch=sm(.022,.006,abs(fract(f0+.523)-.5))*lines(st.y*133.,.16);
   float warp=v2(st*vec2(183.,6.));
   dif*=.93+.127*warp;
   emit+=vec3(.069,.029,.008)*stitch;
 }else if(ty<6.5){
   dif*=.52+.72*sm(.17,.82,vl(local*42.));
   rough=.727;
 }else if(ty<7.5){
   float port=sm(.47,.535,abs(local.x))*sm(1.28,1.152,local.y);
   vec2 line=vec2((local.z-.87)/.43,local.y*4.71);
   float reflection=.17+.603*sm(.93,.719,abs(nr.y-.193));
   float room=.66+.31*v2(vec2(floor(.5+line.x),3.61))+.071*sin(T*3.78+floor(.5+line.x));
   float blind=.22+.52*sm(.058,.241,abs(fract(line.y+.267)-.5));
   blind*=.66+.44*sm(.096,.0,abs(local.y-1.09));
   emit+=vec3(.697,.241,.047)*room*port*blind;
   emit+=skySpec*.262*reflection;
   shine=vec3(.44);
 }else{
   emit*=1.+.047*sin(8.3*T)+.037*sin(11.3*T+local.x);
 }
 if(ty<4.5)emit+=vec3(.924,.385,.077)*fall*(.119+.873*dif+.762*shine);
 if(ty<4.5&&local.y<.913){
    float waterLine=wp.y-dot(keel(wp.xz),vec2(1.));
    float index=vl(wp*vec3(8.,14.,7.)+vec3(.0,1.,-8.)*T);
    float lather=vl(wp*vec3(33.,52.,36.)-vec3(.0,3.,28.)*T);
    float soak=sm(.28,.042,waterLine);
    float sud=sm(.153,.034,waterLine+.119-.211*index)*sm(-.073,.028,waterLine+.021);
    emit+=soak*vec3(.014,.085,.103)*(.46+.672*index);
    dif*=1.-.32*soak;
    emit+=vec3(.456,.681,.826)*sud*sm(.282,.867,index*.609+lather*.484);
    rough=mix(rough,.138,soak);
 }
 float shaft=beamSpot(wp)*(.39+.61*sm(-8.7,-11.61,T));
 float side=sat(abs(dot(beamDir(),N))+.24);
 emit+=shaft*(dif*vec3(1.526,1.27,.616)*(.116+.65*side)+shine*vec3(.467,.359,.158));
 emit+=shaft*vec3(.069,.053,.018)*pwr(1.-a,2.);
}
vec3 glint=specular(N,V,ld,rough,shine);
vec3 refl=reflect(-V,N);
float ca=f2(wp.xz*.98+wp.y*.3-T*.6);
float wa=1.+.39*sm(.43,.505,ca)*sm(.57,.51,ca)*sm(7.,.1,min(wp.y,cu.x-wp.y));
vec3 amb=mix(vec3(.052,.131,.153),vec3(.263,.39,.48),sat(N.y*.51+.52));
col=ao*amb*dif*wa+(dif*sat(dot(N,ld))+glint)*s*sun+emit;
col+=fres(shine,a)*(.16+.39*sat(refl.y))*mix(vec3(.13,.29,.4),min(sky(refl),vec3(1.)),.15)*sm(.79,.16,rough);
col=air(col,wp);
`;

const seaVS=`
float cap=float(gl_InstanceID);
info.x=cap;
vec2 v=A.xz;
p.xz=v+eye.xz*.76;
float y=tide(p.xz,cap);
float dx=tide(p.xz+vec2(.035,0.),cap)-y,dy=tide(p.xz+vec2(0.,.035),cap)-y;
p.y=cap>.5?cu.x-y:y;
float crest=surgeAt(p.xz,cap);
p.z+=crest*.435;crest+=pairWave(p.xz,cap);
vec2 q=eye.xz*.76+v;
float sur=surgeAt(q,cap);
float sx=.435*(surgeAt(q+vec2(.035,0.),cap)-sur)/.035;
float jac=1.+.435*(surgeAt(q+vec2(0.,.035),cap)-sur)/.035;
n=normalize(vec3(-dx*jac+dy*sx,(cap>.5?-.035:.035)*jac,-dy));
extra=vec4(y,crest,jac,sur);
`;
const seaFS=`
float cap=info.x,signH=1.-cap*2.;
vec2 p=wp.xz;
float d=dist,farZ=sm(28.,145.,d);
float t=T*(cap>.5?-.89:1.)+cap*11.;
vec2 wx=p*vec2(1.24,2.15)+vec2(t*.28,t*.84);
wx+=sm(.03,2.89,extra.y)*(wp.y-cap*cu.x)*vec2(.573,1.644);
vec2 bo=four(wx*.55+vec2(t*.17,0)).gb-.5;
vec2 wk=spice*wx+2.38*bo;
float a0=v2(wk+vec2(t*.6,0.)),a1=v2(spice*wk*2.74-t*.8),a2=v2(wk*7.86+bo*2.+t*1.75);
float b0=v2(p*2.45-vec2(0,t)+1.87*bo);
vec2 sw=(four(wx*.72+.42*bo).zy-.5)*vec2(.171,.159)
   +(four(wk*1.61-t*.37).yz-.5)*vec2(.146,.16)
   +(four(spice*wk*4.49+t*.66).wy-.5)*vec2(.154,.12)
   +(four(wx*13.+bo*1.7+t*.97).zy-.5)*vec2(.082,.097)*sm(43.,8.,d);
 sw+=vec2(.021,.084)*sin(dot(p,vec2(3.4,12.8))+t*4.+a0*5.)
    +vec2(-.037,.023)*sin(dot(p,vec2(-9.1,5.75))+t*2.+b0*7.);
 sw+=(four(spice*wx*28.31+t*2.).zw-.5)*vec2(.072,.083)*sm(32.,2.,d);
 N=normalize(N+vec3(sw.x,.0,sw.y)*(1.-farZ*.57)*vec3(1.59,.0,1.23));
vec3 Rf=reflect(-V,N);
float nv=sat(dot(V,N)),f=.022+.95*pwr(1.-nv,4.55);
float rough=.117+.087*sm(4.,78.,d);
float sunSpot=sat(dot(Rf,ld));
// A wide penumbra near the cliffs, fine rail shadows around the keel.
float sh=shadow(wp,.00023);
float pen=0.;vec2 rnd0=sw*5.;
vec2 le=vec2(1.7,0.);
for(int j=0;j<9;j++){
  pen+=shadow(wp+vec3(le.x+rnd0.x,0.,le.y+rnd0.y)*(.37+float(j)*.241),.00031);
  le=rot(2.399963)*le;
}
sh=mix(sh,pen/9.,.63+.34*sm(2.,6.,length(p)));
sh=(.13+.87*sh)*eclipse(wp);
vec3 surf=sky(vec3(Rf.x,abs(Rf.y)*1.54,Rf.z))*(cap>.5?.47:.66);
vec3 base=mix(vec3(.002,.022,.057),vec3(.009,.202,.232),sat(.44+.48*N.y*signH+.32*extra.x-.7*nv));
base*=.75+.31*v2(p*.32+t*.085)+.88*sm(.12,.47,extra.x-extra.y)*pwr(dot(-V,ld),6.);
if(cap>.5)base+=vec3(.003,.012,.024);
float edge=length(p);
float hull=sm(1.32,.85,abs(p.x))*sm(3.63,2.73,abs(p.y));
if(cap<.5){
 base*=1.-.77*hull;
 float blur=(a0-.5)*.79+(a1-.5)*.59;
 float q=clamp(-wp.y/max(.05,-Rf.y),0.,8.);
 vec2 point=p+Rf.xz*(p.y-1.)*.81+blur*2.;
 float sail=sm(1.68,.1,abs(point.x-.68))*sm(2.6,.3,abs(point.y))*sm(10.,1.,edge);
 vec3 sc=(wp*vec3(1,-1,1)-eye)*cam;
 vec2 lookup=.5+sc.xy*vec2(R.y/R.x,1.)*fl/max(.1,sc.z);
 vec2 rel=N.xz*mat2(cam[0].x,cam[1].x,cam[0].z,cam[1].z);
 lookup+=vec2(rel.x*.2+.026*sw.y,N.x*cam[2].x*.156+N.z*cam[2].z*.151);
 vec4 mir=texture(reflected,lookup);
 float ok=sm(.502,.45,max(abs(lookup.x-.5),abs(lookup.y-.5)));
 surf=mix(surf,mix(surf,mir.rgb,.89),ok*mir.a);
 base=mix(base,mir.rgb*.54,ok*mir.a*.126);
}
vec3 glint=specular(N,V,ld,rough,vec3(.031));
float focus=sm(.202,.013,abs((b0+a0*.44)-.76));
float lace=sm(.84,.975,b0*.4+a1*.62+a2*.23);
float crest=sm(.34+cap*.45,.72+cap*.64,extra.x-extra.y);
float strength=sm(.64,7.43,extra.y);
float strata=0.;
float bank=bankWater(p+sw*1.62,cap);
float localFoam=bank*(.544+.61*a0+.54*b0)+sm(.81,.146,abs(length(p-lampPoint().xz)-9.63)+b0*.287)*cap;
float wake=0.,streak=0.;
if(cap<.5&&max(abs(p.x),abs(p.y))<23.){
  // Two diverging wake branches with a rolling bow wave and frothy stern.
  float aft=max(0.,p.y+3.07);
  float x=abs(p.x+.24*sw.x);
  float side=x-(.82+.131*p.y+.13*(b0-.4));
  float z0=p.y-1.62*T;
  vec2 q=vec2(side*2.48,z0*.93);
  float swirl=v2(q+bo*.761);
  float radius=min(.958,.31+aft*.093);
  wake=sm(radius,.071,abs(side+.25*(swirl-.45)))*sm(14.,.67,p.y)*sm(-3.58,-2.09,p.y);
  float wing=x-.313*aft+.068*sin(z0*2.17)+.162*bo.x;
  float train=sin(5.27*wing+.783*swirl-.6*T);
  float rib=sm(2.3,.09,abs(wing+.18*bo.y))*(.63+.29*train)*sm(1.77,4.78,aft);
  float stern=sm(2.271,.217,x+.14*swirl)*sm(2.,4.61,p.y)*sm(15.,3.9,p.y);
  float rudder=sm(.463,.017,x+.201*swirl-.06)*sm(2.781,3.126,p.y)*sm(6.11,3.39,p.y);
  float trace=abs(x-1.04*sqrt(max(.0,1.-.092*p.y*p.y)));
  float seam=sm(.274,.051,trace)*sm(3.25,2.58,abs(p.y));
  wake+=.934*rudder+.48*seam;
  streak=(rib*.7+.66*stern)*sm(21.,3.4,aft);
  wake+=.24*streak;
}
float wash=sm(.06,.67,crest*.61+.03+a0*.28-a1*.56)*sm(.06,.42,crest);
float breaker=0.,flakes=0.,bubble=.36;
if(extra.y>.19||wake+bank+streak>.009){
  // Advect coarse tendrils with the elevation, fine air bubbles down the
  // overturning face. Include the vertical coordinate to avoid stretched
  // texture at the steepest points of the standing column.
  vec3 parcel=vec3(p.x,wp.y*signH+T*2.59,p.y-T*2.31);
  parcel.x+=.24*a1+.12*b0;parcel.y+=.45*bo.y;
  float mass=vl(parcel*vec3(.79,.26,.581)+vec3(.0,.17,.34)*T);
  vec3 jitter=vec3(bo.y,sw.y,sw.x)*.93;
  float tendril=f3(parcel*vec3(1.314,.519,.796)+jitter+mass*1.68);
  float salt=vl(parcel*vec3(5.916,2.74,4.16)+tendril*3.27+jitter);
  float micro=vl(parcel*vec3(17.4,14.53,19.87)+salt*1.547);
  float pore=v2(p*vec2(43.,53.)+19.26*wp.y+jitter.xy+salt+vec2(.61,-.73)*T);
  float clots=.446*tendril+.307*mass+.166*salt+.124*micro;
  float lacy=sm(.136,.019,abs(salt*.546+micro*.37+pore*.23-.616));
  float collapse=sm(.927,.287,extra.z);
  float overturn=sm(1.53,5.78,extra.w);
  float elevation=sm(7.2,22.,extra.y-extra.w);
  float ledge=sm(.245,.859,abs(N.y));
  float born=overturn*(.084+.54*collapse+.34*ledge)+elevation*.196;
  strata=sat(.57*mass+.72*tendril-.166);
  float lane=sm(.37,.68,clots+.147*collapse+.047*ledge);
  float net=sm(.39,.62,clots-.072*lacy);
  breaker=strength*sat(.51*lane+.91*born+.12*sm(.0,.74,clots));
  flakes=sm(.713,.961,micro*.49+pore*.357+.316*salt)*(.987*strength+.72*wake);
  bubble=sat(.26*lacy+.89*net+.15*micro+.21*salt-.11);
  wash*=.76+.31*bubble;
  wash+=strength*(.33*net+.329*lane+.074*lacy+.192*ledge);
  wash*=.76+.341*bubble;
  wash+=.311*breaker+.271*flakes;
  wash+=wake*(.163+.43*b0+.29*salt+.63*net+.173*lacy)+streak*(.303*bubble+.179*micro);
  wash+=localFoam*(.684+.316*bubble);
}
float foam=sm(.314,1.36,wash*.882+.11*focus+lace*.546);
foam=max(foam,wash*(.06+.424*a2+.129*bubble));
foam*=.66+.363*bubble;
vec3 water=mix(base,surf,f)*( .38+.62*sh);
water+=min(glint,vec3(29.))*vec3(3.7,2.78,1.42)*sh+vec3(.9,.66,.34)*sh*(.26*pwr(sunSpot,27.)+.79*pwr(sunSpot,280.)+3.8*pwr(sunSpot,1900.));
water+=vec3(.015,.22,.237)*sm(-.3,.61,extra.x-extra.y)*pwr(dot(-V,ld),6.)*sh*(.68+.38*b0);
water+=vec3(.022,.167,.185)*strength*strata;
water+=vec3(.013,.156,.211)*breaker*sh*(.32+.79*strata);
water+=vec3(.036,.238,.257)*streak*(.37+.68*bubble);
if(cap<.5&&edge<7.) {
   float lampDist=length(vec2(abs(p.x+.231*sw.y)-.83,p.y-2.27));
   float glintL=sm(.25,.027,length(vec2(abs(p.x+1.28*sw.x)-.74,p.y-2.4)*vec2(.86,.21)));
   water+=vec3(.794,.341,.061)*(.132*exp(-2.13*lampDist)+.55*glintL*(.41+.76*b0))*sm(1.42,.214,hull);
}
float bridge=sm(4.31,17.7,extra.y-extra.w);
foam*=1.-.527*bridge;
vec3 suds=mix(vec3(.232,.466,.551),vec3(.83,.986,1.055),bubble);
water*=1.-.284*bridge;
suds*=(.55+.45*sh)*(.989+.19*b0-.17*a1+.18*breaker);
suds+=vec3(.252,.194,.126)*pwr(dot(-V,ld),7.);
water=mix(water,suds,sat(foam));
water+=vec3(.29,.437,.463)*flakes;
water=mix(water,vec3(.762,.985,1.053),bank*sat(.73+.53*(a1-.5))*(.57+.27*bubble));
float lampBounce=beamSpot(wp+vec3(sw.x,0,sw.y)*1.84);
float sparkle=pwr(dot(-Rf,beamDir()),26.);
water+=vec3(1.,.598,.168)*lampBounce*(.066+.382*foam+.174*lace+.851*sparkle);
col=air(water,wp);
vec3 east=normalize(wp-eye);
col=mix(col,mix(sky(east)*.73,vec3(1.78,1.06,.43),.11),sm(87.,268.,d)*(.66+cap*.34));
`;
function boatMesh(gl){let m=mesh();boat(m);return m.upload(gl)}
function landMesh(gl){
 const m=mesh();tower(m);
 island(m,10,-38,10.,5.6,1,324,1);
 for(const [x,z,r,h,c] of [[-49,-33,15,31,0],[-32,-58,10.7,17,0],[-40,-7,8,15,0],[48,-45,13,21,0],[53,-64,15,14,0],[24,-91,19,19,0],[-17,-126,13,9,0],[-53,-49,14,10,1],[-29,-18,8.3,12,1],[35,9,9,18,1],[36,-58,8,16,1],[19,41,9,12,0],[-55,33,30,24,0],[0,106,35,33,1],[64,47,16,19,1],[-44,39,26,17,1],[-91,-19,36,22,0],[109,-5,39,19,0],[-59,-132,31,32,0]]){
   island(m,x,z,r,h,c,1234+x*19+z*31)
 }
 return m.upload(gl)
}
const shots=[
 [[0,4.46,3.47,5.56,-.31,1.116,-.68,44.3,.023],[1.9,4.91,3.15,6.32,-.43,1.55,-.61,43,-.013],[3.92,5.91,2.31,7.96,-.28,2.46,-1.21,47,-.009],[6.8,8.63,1.62,10.24,1.22,5.7,-4.46,54,-.04],[11,14.,1.04,13.,1.55,9.,-11.,57,.02],[15.6,18.1,2.27,15.,.6,12.86,-18.,59,.03]],
 [[15.6,-2.26,22.47,-28.,10,25.7,-38.,59,-.22],[19.,10.62,22.,-24.8,10.5,25.,-39.,57,-.14],[22.5,25.56,15.,-26.,5.55,21.7,-32.8,55,.05]],
 [[22.5,-12.,3.35,15.,1.96,10.,-12.,60,.02],[26.,-7.88,1.24,7.45,.67,9.,-7.,70,-.06],[30.,-7.55,3.25,-5.21,3.,20.,-10.,77,-.18]],
 [[30.,-18.,14.,19.,-1.,9.731,-16.,59,.052],[34.,-12.,12.94,29.49,1.,12.89,-17.,57,.052],[40.,1.,7.65,24.4,5.,11.17,-21.,56,-.024]]
];
const reverse=[
 [[-23.,10.4,21.28,-27.,10.,25.,-38.,56,PI],[-18.,11.6,21.,-33.82,10.,21.,-38.,59,PI]],
 [[-18.,10.6,21.45,-35.66,.66,6.,-1.,49,PI],[-13.,12.44,16.7,-29.,.26,3.,-.4,34,PI],[-8.,12.4,10.7,-15.,0.,3.5,-1.,39,PI*1.6],[-5.3,10.12,6.,-6.21,.21,3.21,-.28,46,6.03],[-2.6,8.22,2.78,4.33,.14,3.15,-1.,54,6.19],[-.7,4.71,3.39,5.85,-.32,1.29,-.68,44.8,6.29],[0.,4.46,3.47,5.56,-.31,1.116,-.68,44.3,tau+.023]]
];
function makeSea(gl){
 const a=mesh(),f=u=>{let x=2.*u-1;return 21*x+89*x*x*x+174*Math.pow(x,9)};
 a.grid(456,492,(u,v)=>[f(u),0,f(v)]);return a.upload(gl)
}
function seaDetails(s){
 const {gl}=s,rn=rand(420),m=mesh();
 const falls=[[-33.,-13.,5.9,1,0.6],[-21,-44,3.15,0,.24],[-44,-74,1.8,1,.27],[-46.,-36.,2.6,1,.02],[20.,-43.,2.6,1,.2],[28.,-33.,2.1,1,-.7],[33.,-28.,4.2,0,-.78],[49.,-9.,7.6,0,-.6],[21.,26.,4.,0,-.7],[-29.,16.,5.5,1,.42],[-5.,68.,7.,0,-.15]];
 for(let i=0;i<falls.length;i++){
  const [x,z,w,c,a]=falls[i];
  const n=6+Math.floor(2*w);
  m.tag(1.371,c,w,a);m.aux(x,z,0,.276);
  m.grid(Math.floor(28+4.2*w),95,(u,v)=>[(u-.5)*w*1.816,v,0]);
  for(let j=0;j<n;j++){
    const off=(j/n-.47)*w*1.63,seed=rn();
    m.tag(seed,c,w,a);m.aux(x,z,off,1.3*rn()+.39);
    m.grid(9,111,(u,v)=>[(u-.5)*(1.97*w/n)*(seed+.66),v,0])
  }
 }
 const streams=s.solid(m,`
   float v=A.y,z=H.w+(v-.5)*.19;
   float h=mix(v,1.-v,abs(H.y-cu.z))*1.13-.065;
   // Footprint of the discharge narrows, then blossoms into spray. The surface
   // advects in travel time (approximately the square root of the drop).
   float age=sqrt(v+.056),flow=7.54*age-T*1.613;
   float head=sm(.032,.38,v),tail=sm(.57,.954,v),seed=fract(H.x);
   float w=K.z+A.x;
   float s=sin(v*PI),off=sin(w*1.47+K.x);
   float wind=.33*s*sin(4.*v+K.y+.86*T)+.51*s*sin(3.57*v-.69*T+1.529*K.x);
   float roll=(.097+.179*v)*sin(w*1.7+1.447*flow+H.z);
   float split=H.x>1.?.27:1.;
   vec2 curl=four(vec2(3.41*flow+.21*w,4.137*H.z+5.2*seed)).zw-.5;
   float horiz=K.z*(1.-.113*s)+A.x*(1.+.64*v+.26*tail)+(.28+.51*seed)*off*s+wind+roll;
   float pull=sin(seed*4.1+v*9.332+T*.653)*.33+.94*v*v*sin(seed*29.+.343*T)+.238*s*sin(seed*33.+flow*2.19);
   horiz+=split*(pull+.427*curl.y*(.29+.69*head));
   float depth=K.w-1.118*s+.36*cos(w*1.739+v*6.01+K.y)+.21*sin(w*3.91+flow*.6);
   depth+=split*(.46*seed+curl.x*.331+.19*tail*sin(4.09*flow+seed*21.));
   vec2 delta=turn(z)*vec2(horiz,depth);
   p=vec3(K.x+delta.x,cu.x*h,K.y+delta.y);
   extra=vec4(w,wind,off,depth);
 `,`
   float v=st.y,f=st.x,seed=fract(info.x);
   float chute=step(1.,info.x),age=sqrt(v+.056);
   float aerate=sm(.097,.897,v);
   float flow=7.54*age-T*1.613;
   float tail=sm(.63,.962,v);
   // The horizontal warping belongs to the moving parcel; the secondary
   // froth has a shorter lifetime and its own fine-grained trajectory.
   float sx=mix(3.87*f+seed*91.,extra.x*2.11,chute);
   vec2 rip=four(vec2(sx*.833+info.z*16.33,flow*1.24)).gb-.5;
   vec2 pos=vec2(sx,flow*3.6-.36*T*seed)+rip*vec2(.51,.38);
   vec2 sp=four(pos*vec2(1.75,1.55)+vec2(.027*wp.z,0.)).yz-.5;
   pos.x+=sp.y*.17;
   float folds=f2(vec2(pos.x*.697+info.z,pos.y*.51));
   float lace=v2(vec2(pos.x*4.07+.19*rip.x,flow*4.73+sp.x*.41));
   float curl=f2(vec2(sx*2.02+1.423*sp.x,flow*17.72+T*.324+extra.x));
   float bubble=v2(pos*vec2(14.4,15.81)+sp*2.14);
   float glint=v2(pos*vec2(22.3,6.27)+rip*2.);
   float cell=sm(.27,.789,.353*folds+.279*lace+.273*curl+.26*glint-.062);
   float mass=sm(.086,.82,.66*folds+.36*lace+.21*curl);
   float veil=sm(.741,.91,bubble*.44+glint*.43+.23*curl+.092*lace);
   float haze=.83*tail+.37*sm(.23,.036,v);
   float width=sm(-.012,.223,f)*sm(1.015,.777,f);
   float knot=sm(.235,.754,curl*.721+folds*.294+sp.x*.41);
   float chunks=mix(1.,.42+.91*knot,aerate);
   float sun=sat(dot(-V,ld));
   float polar=shadow(wp+vec3(0.,.016,0.),.00043);
   vec3 blue=mix(vec3(.019,.161,.209),vec3(.126,.417,.589),folds);
   vec3 water=mix(blue,vec3(.843,1.,1.098),cell);
   water*=.381+.426*sm(.051,.76,v)+.35*seed+.108*mass;
   water+=vec3(.131,.229,.324)*haze;
   water+=vec3(1.312,1.709,1.83)*(veil*(.154+.761*aerate)+.25*knot*tail);
   water*=.743+.244*polar+.124*sun;
   water+=vec3(1.19,.742,.276)*pwr(sun,7.)*polar*(.124+.667*veil);
   water=mix(water,vec3(.41,.62,.795),sm(37.,111.,dist)*.437);
   water+=vec3(.617,.292,.094)*beamSpot(wp);
   col=air(water,wp);
   float opacity=.101+.42*cell+.13*lace+.23*mass+.28*veil;
   alpha=sat(opacity*width*sm(.0,.066,v)*chunks)*(.691+.356*bubble);
   alpha*=mix(.739+.32*mass,.474-.228*tail,chute);
 `,{name:'落水与飞瀑'});
 const flume=s.points(58724,`
   float i=float(gl_VertexID);
   vec3 h=hash33(vec3(i,13.,21.)),n0=hash33(vec3(i,148.,33.));
   vec4 site=mouths[gl_VertexID%11];
   float h0=abs(site.w-cu.z);
   float rate=1.+h.x*.34;
   float f=fract(h.y+T*rate*.545);
   float rad=.36+site.z*(.33+n0.y*.39);
   vec2 v=polar(h.z*TAU);
   vec2 side=v*rad*(.48+f*f*.86);
   vec2 base=site.xy+vec2(.673,1.11);
   float drop=f*(.186+.814*f);
   float d=mix(h0,1.-h0,drop);
   float y=mix(.043,cu.x-.043,d);
   float op=sm(.06,.46,f)*(.22+.7*sm(.38,1.,f));
   float size=.011+.041*sq(n0.x);
   if(n0.z<.48){
      float projectile=4.*f*(1.-f);
      float height=.07+(1.1+.56*site.z)*(.28+n0.x*.86)*projectile;
      y=mix(cu.x-height,height,h0);
      side=v*(rad*(.64+1.11*f)+.63*f);
      op=sin(f*PI);
      size*=1.36;
   }
   p=vec3(base.x+side.x,y,base.y+side.y);
   info=vec4(op,n0.xyz);
   gl_PointSize=clamp(R.y*fl*size/max(1.,dot(p-eye,cam[2])),.81,22.);
 `,`
   vec2 z=gl_PointCoord-.5;
   col=mix(vec3(.29,.75,.98),vec3(1.54,1.82,1.93),info.y)*(.41+.78*info.z);
   alpha=info.x*sm(.255,.047,dot(z,z))*.55;
 `);
 // Parcels separated from the column. Turbulence broadens the falling
 // spray and turns the jet into an annular splash at its point of contact.
 const spume=s.points(138930,`
   int id=gl_VertexID%11;
   const float twists[11]=float[11](.6,.24,.27,.02,.2,-.7,-.78,-.6,-.7,.42,-.15);
   float i=float(gl_VertexID);
   vec4 site=mouths[id];
   vec3 h=hash33(vec3(i,1.41,39.3)),u=hash33(vec3(i,27.6,1.9));
   float puff=step(i,2416.),jet=step(.56,u.z);
   float f=fract(h.y+T*(.286+.125*u.x)*(.904+.327*jet));
   float frac=f*(.142+f*.858);
   float vel=(.85+.39*h.x);
   float r=site.z*(.34+.59*h.z);
   float theta=twists[id]+(frac-.5)*.19;
   float x=site.z*(h.x*1.887-.944);
   vec2 q=polar(TAU*u.y);
   float life=sin(f*PI);
   float span=.013+.026*sq(h.x);
   float vis=sm(.12,.653,f)*sm(.999,.912,f);
   float bend=f*f*(.1+2.37*u.z);
   float flow=sqrt(frac+.056)*7.54-T*1.613;
   float offset=.237*h.z*cos(flow*h.z*1.88+site.x);
   vec2 fan=vec2(x*(.944+.19*frac),.63-.61*sin(PI*frac));
   fan+=.434*vec2(sin(1.47*x+site.x),cos(1.72*x+site.y))*sin(PI*frac);
   fan+=q*(.23+bend)+vec2(offset+.52*frac,offset);
   float origin=site.w;
   float y=mix(frac,1.-frac,origin)*cu.x;
   if(jet>.5){
      bool source=u.z>.866;
      float hgt=.034+(1.9+.53*site.z)*vel*(.187+.876*sq(h.z))*4.*f*(1.-f);
      if(source)hgt*=.302;
      float end=source?origin:1.-origin;
      y=mix(hgt,cu.x-hgt,end);
      span*=mix(1.46,1.91,h.z);
      fan=vec2(x*.872,.841)+q*(.634+.31*r+f*(1.72+1.71*h.z))*(source?.76:1.);
      vis=life*(1.-sq(f));
   }
   if(puff>.5){
      span=(.486+1.641*h.z)*(.69+.74*f);
      if(jet>.5)span*=1.21;
   }
   vec2 center=site.xy+turn(theta)*fan;
   p=vec3(center.x,y,center.y);
   float z=dot(p-eye,cam[2]);
   float size=R.y*fl*span/max(.13,z);
   float brightness=sm(137.,19.,z)*vis;
   if(puff<.5)brightness*=sm(.13,1.34,size);
   if(z<.4||brightness<.008)p=eye-cam[2];
   gl_PointSize=clamp(size,.91,527.);
   info=vec4(brightness,puff,jet,h.x);
   extra=vec4(h.y,h.z,f,q.x);
 `,`
   vec2 uv=gl_PointCoord-.5;
   float d=dot(uv,uv),f=extra.z;
   float sun=pwr(dot(-V,ld),6.);
   if(info.y>.5){
      float n=f2(3.37*uv-vec2(.32,-.73)*f+vec2(info.w*731.7,extra.x*261.39));
      float cloud=sm(.269,.677,n);
      col=mix(vec3(.312,.636,.76),vec3(.967,1.168,1.22),cloud)+vec3(.82,.513,.218)*sun;
      alpha=info.x*sm(.241,.016,d+.096*(.5-n))*(.08+.21*info.z)*(.13+cloud);
   }else{
      float a=sm(.25,.012,d);
      col=mix(vec3(.158,.624,.827),vec3(1.86,2.57,2.74),extra.x)+sun*vec3(.91,.68,.38);
      alpha=info.x*a*(.351+.371*info.z);
   }
 `,{name:'漩涡与水雾'});
 const billows=s.points(370,`
   float i=float(gl_VertexID);
   vec3 h=hash33(vec3(i,55.,91.)),v=hash33(vec3(i,24.,319.));
   float f=fract(h.x+T*(.23+v.y*.31));
   vec2 a=vec2(-4.+(v.x-.5)*26.,-18.+f*8.+(h.y-.5)*8.);
   float z=pairWave(a,step(.5,h.z));
   float amp=max(sm(31.1,33.7,T)*sm(39.19,35.6,T),cu.y);
   p=vec3(a.x+f*(v.y-.5)*14.,cu.x*(.5+(h.z-.5)*(.65*f+.19)),a.y+f*8.);
   float vis=.336*sm(.21,.82,amp)*sin(PI*f)*sm(5.,21.,z+amp*9.);
   info=vec4(vis,h);
   gl_PointSize=clamp(R.y*fl*(2.+6.*v.z+6.*f)/max(1.,dot(p-eye,cam[2])),1.,1380.);
   if(vis<.001)p=eye-cam[2];
 `,`
   vec2 z=gl_PointCoord-.5;
   float k=f2(z*3.5+vec2(info.z*12.,info.w*67.)+T*vec2(.61,.37));
   alpha=info.x*.088*sm(.22,.01,dot(z,z))*sm(.19,.79,k);
   col=mix(vec3(.37,.74,.91),vec3(1.31,1.46,1.39),k);
 `);
 const mist=s.points(2090,`
   float i=float(gl_VertexID);
   vec3 r=hash33(vec3(i,2.,13.)),b=hash33(vec3(i,43.,23.));
   float t=T*(.045+.057*b.x),id=mod(i,11.);
   vec2 off;float cap;
   if(id<.5){off=vec2(-33,-13);cap=1.;}
   else if(id<1.5){off=vec2(-21,-44);cap=0.;}
   else if(id<2.5){off=vec2(-44,-74);cap=1.;}
   else if(id<3.5){off=vec2(-46,-36);cap=1.;}
   else if(id<4.5){off=vec2(20,-43);cap=1.;}
   else if(id<5.5){off=vec2(28,-33);cap=1.;}
   else if(id<6.5){off=vec2(33,-28);cap=0.;}
   else if(id<7.5){off=vec2(49,-9);cap=0.;}
   else if(id<8.5){off=vec2(21,26);cap=0.;}
   else if(id<9.5){off=vec2(-29,16);cap=1.;}
   else {off=vec2(-5,68);cap=0.;}
   float life=fract(t+b.y);
   off+=polar(r.y*TAU)*(.65+life*9.38);
   p.xz=off;float u=abs(cap-cu.z);if(r.z>.84)u=1.-u;
   float lift=.12+life*(1.73+5.*r.x)+r.y*.78;
   p.y=mix(cu.x-lift,lift,u);
   info=vec4(life,r.xyz);
   gl_PointSize=clamp((1.55+life*9.42)*R.y*fl/max(.5,dot(p-eye,cam[2])),1.,1024.);
 `,`
   vec2 c=gl_PointCoord-.5;
   float d=dot(c,c),cloud=f2(gl_PointCoord*3.+info.z*37.-T*.13);
   alpha=.086*sm(.24,.0,d)*sin(info.x*PI)*cloud*cloud*2.;
   col=air(vec3(.81,.995,1.02),wp);
 `);
 const burst=s.points(158000,`
    float i=float(gl_VertexID);vec3 a=hash33(vec3(i,11,42)),b=hash33(vec3(i,7,15));
    float cap=step(.55,b.y);
    float age=fract(b.x+T*(.42+.41*b.z));
    float t=T-age*.88;
    float x=(a.x-.5)*99.,z=(t-mix(32.9,27.,cap))*5.35-.185*x-2.4*sin(x*.094+t*.3);
    z+=a.y*2.6;
    float crest=surgeAt(vec2(x,z-1.3-2.7*age),cap);
    vec3 w=vec3(x+(a.z-.5)*(3.1*age+.53),crest+age*(10.*a.z+7.*b.z)-age*age*18.,z+crest*.435+3.8*age);
    float opacity=sm(13.,22.,T)*sm(38.,34.,T)*sin(PI*age);
    if(cap>.5)w.y=cu.x-w.y;
    if(i<19000.){
     w.y=.03+age*(1.28*a.x+.45)-age*age*1.71;
     w.z=-2.76+5.54*b.z;
     w.x=sign(a.y-.5)*(.988-.69*sq(w.z/3.)+1.27*age*a.z);
     opacity=.44*sin(PI*age)*(.35+.65*sq(sin(T*1.8)));
     w.z+=1.62*age;
     if(i<4371.){
       w.x=(a.y-.5)*(.417+age*1.46);
       w.z=2.973+.391*b.z+1.286*age;
       w.y=.037+age*(1.74*a.x+.367)-age*age*2.066;
       opacity=.789*sin(PI*age);
     }
     w.y+=dot(keel(w.xz),vec2(1));
    }
    if(i>113000.){
       float life=fract(b.y+T*.62);
       vec2 c=vec2((a.x-.5)*34.-3.4,-19.+4.7*(a.y-.5)+2.41*sin(a.x*21.+T*.98));
       float wave=pairWave(c,cap);
       w=vec3(c.x+life*4.*sin(b.z*57.),mix(wave*.84,cu.x-wave*.84,cap)+sin(life*PI)*b.x*10.*sign(.5-cap),c.y+life*8.*a.z);
       opacity=sin(PI*life)*sm(4.,16.,wave)*.92;
    }
    p=w;float zc=dot(w-eye,cam[2]);
    float sz=(i<19000.?.007+.01*a.y:.012+.068*b.z);
    gl_PointSize=clamp(R.y*fl*sz/max(1.,zc),1.,32.);
    info=vec4(opacity,cap,age,b.z);
    if(opacity<.01)p=eye-cam[2];
 `,`
    vec2 d=gl_PointCoord-.5;float a=sm(.27,.04,dot(d,d));
    col=vec3(.9,1.31,1.28)*(1.+info.w*1.41);
    alpha=a*info.x*.56;
 `);
 // Wind tearing the lip off the wave. Parcels are launched from the
 // displaced crest, with an initial vertical velocity and a ballistic fall.
 const rollers=s.points(217088,`
    float i=float(gl_VertexID);
    vec3 a=hash33(vec3(i,2.471,7.17)),b=hash33(vec3(i,9.61,2.98));
    vec3 c=hash33(vec3(i,8.33,19.94));
    bool puff=i<3306.;
    float pair=step(.613,c.z),cap=step(.5,b.x);
    float f=fract(c.x+T*(.612+.51*c.y));
    float time=f*(.814+.678*c.y);
    vec2 born=vec2((a.x-.5)*79.,(T-mix(32.9,27.,cap))*5.35);
    born.y+=-.185*born.x-2.4*sin(born.x*.094+T*.3);
    born.y+=(b.y-.5)*3.1+.71;
    if(pair>.5){
       born.x=-3.4+(a.x-.5)*36.;
       born.y=-18.-2.71*sin((born.x+3.4)*.119+T*.89)-3.2*(cap-.5)+(b.y-.5)*6.2;
    }
    float sr=surgeAt(born,cap);
    float lift=pairWave(born,cap);
    float strength=mix(sm(1.27,5.82,sr),sm(2.52,17.36,lift),pair);
    float height=sr+lift+swell(born,cap);
    float r=(.194+1.37*sq(b.z))*strength;
    float rise=(2.51+3.683*r)*time-5.391*time*time;
    if(pair>.5)rise+=1.96*time;
    float side=(a.y-.54)*time*(2.42+2.61*pair)+.26*sin(a.x*37.+time);
    float push=(.96+2.81*a.z)*time;
    if(pair<.5)push-=2.26*time;
    vec3 w=vec3(born.x+side,height+rise-.114,born.y+.435*sr+push);
    if(cap>.5)w.y=cu.x-w.y;
    float life=sm(.0,.237,f)*sm(.968,.49,f)*strength;
    float z=dot(w-eye,cam[2]);
    float radius=puff?.22+f*(.641+1.97*b.z):.012+.049*sq(a.y);
    float size=radius*R.y*fl/max(z,.31);
    life*=sm(.79,4.61,z)*sm(113.,65.1,z);
    p=w;
    if(life<.014||z<.1)p=eye-cam[2];
    gl_PointSize=clamp(size,.82,puff?408.:18.);
    info=vec4(life,puff?1.:0.,f,a.z);
    extra=vec4(c.xy,r,a.x);
 `,`
    vec2 z=gl_PointCoord-.5;
    float r=dot(z,z);
    float sun=pwr(dot(-V,ld),11.);
    if(info.y>.5){
       vec2 q=z*3.26+vec2(.57,.89)*info.z;
       float n=f2(q+extra.xy*97.91);
       float cloud=sm(.27,.732,n);
       col=mix(vec3(.359,.745,.822),vec3(1.241,1.482,1.43),cloud);
       col+=vec3(.726,.54,.19)*sun;
       alpha=info.x*sm(.231,.014,r+.121*(.5-n))*(.019+.114*cloud);
    }else{
       float edge=sm(.251,.041,r);
       col=mix(vec3(.091,.512,.726),vec3(1.94,2.31,2.35),info.w);
       col+=vec3(.403,.291,.071)*sun;
       alpha=info.x*edge*(.436+.36*extra.y);
    }
 `,{name:'碎浪'});
 // Jets squeezed out by the meeting of both seas. Their origin and time
 // are sampled from the two deformed surfaces (see studio/touch.cjs).
 const fountain=mesh(),capillary=rand(9517);
 for(let i=0;i<52;i++){
    const a=tau*(i+.58*capillary())/52;
    const w=.057+.147*capillary();
    fountain.tag(a,w,i/52,capillary());
    fountain.aux(capillary(),capillary(),capillary(),capillary());
    fountain.grid(13,31,(u,v)=>[u-.5,v,0]);
 }
 const petals=s.solid(fountain,`
    float dt=T-32.863;
    float a=H.x+A.x*H.y;
    float t=max(0.,dt-.039-.27*K.y-.51*A.y);
    float da=.281*sin(5.*a+K.w)*t;
    vec2 q=polar(a+.29*da);
    float thrust=16.26+7.66*K.z+2.66*sin(22.76*a+K.y*2.);
    float r=thrust*t/(1.+.328*t)+.61*A.y;
    float v=(K.x-.52)*12.76+1.66*sin(11.72*a);
    float y=t*v-2.21*t*t*sign(v);
    float grow=sm(.017,.271,t);
    y+=grow*(.22*cos(43.*a)+.383*sin(8.67*A.y+H.y+.17*t)+1.46*A.x*(.44+.61*t));
    p=vec3(-4.98+r*q.x,20.492+y,-16.41+r*q.y+1.27*t);
    extra=vec4(dt,t,r,K.w);
 `,`
    vec2 u=st;
    float t=extra.y;
    vec2 q=vec2(5.62*u.x+143.21*info.z,3.87*u.y+t*.83);
    float foam=f2(q);
    float cell=vl(wp*vec3(3.21,5.84,4.43)+vec3(0.,-.67*T,-.53*T));
    float edge=sm(.0,.17,u.x)*sm(1.,.85,u.x)*sm(1.,.623,u.y);
    float body=sm(.147,.42,t)*sm(1.35,.392,t);
    float veil=sm(.13,.818,foam*.57+cell*.74);
    col=mix(vec3(.152,.687,.871),vec3(1.271,1.578,1.51),veil);
    col+=vec3(1.,.743,.467)*pwr(dot(-V,ld),7.)*(.19+1.07*cell);
    alpha=body*edge*sm(.276,.718,foam+.28*cell)*(.321+extra.w*.237);
 `,{name:'相击的水翼'});
 const impact=s.points(157001,`
   float i=float(gl_VertexID);
   vec3 a=hash33(vec3(i,7.8,122.)),b=hash33(vec3(i,80.,53.)); 
   vec3 seed=hash33(vec3(i,2.78,88.69));
   float dt=T-32.863;
   bool mist=i<1871.;
   float start=.84*sq(a.z);
   float t=max(.0,dt-start);
   float angle=TAU*a.x;
   float jet=cos(11.73*angle+.32*sin(angle*16.87));
   float lobe=.5+.5*sin(7.*angle);
   float speed=12.39+10.23*b.x+2.716*jet;
   vec2 push=polar(angle-.10*sq(b.y)*t);
   float r=1.07*start+speed*t/(1.+.225*t);
   float dy=(b.z-.497)*15.47+3.6*jet;
   float y=dy*t-(1.641+2.37*seed.y)*t*t*sign(dy);
   p=vec3(-4.98,20.498,-16.41)+vec3(r*push.x,y,r*push.y+1.54*t)+(seed-.5)*(.16+1.92*t);
   float z=dot(p-eye,cam[2]);
   float volume=sm(.0,.183,t)*sm(2.26,.596,t)*sm(2.95,1.51,dt);
   float size=mix(.011,.064,sq(a.y));
   if(mist)size=.544+(1.452+2.65*seed.x)*t;
   if(volume<.003||z<.316)p=eye-cam[2];
   info=vec4(volume,mist?1.:0.,b.x,seed.z);
   extra=vec4(seed.x,t,a.z,lobe);
   gl_PointSize=clamp(R.y*fl*size/max(.031,z),.81,mist?694.:27.);
 `,`
   vec2 d=gl_PointCoord-.5;
   float r=dot(d,d),sun=pwr(dot(-V,ld),8.);
   if(info.y>.5){
     float v=f2(4.17*d+197.3*info.w+extra.y*vec2(.215,-.192));
     col=mix(vec3(.167,.568,.641),vec3(.913,1.053,1.115),v);
     col+=vec3(.327,.17,.098)*sun;
     alpha=.065*info.x*sm(.23,.006,r+.12*(.46-v))*sm(.227,.71,v);
   }else{
     col=mix(vec3(.283,.734,.832),vec3(1.441,2.17,2.433),extra.x)+sun*vec3(1.662,1.09,.41);
     alpha=sm(.251,.034,r)*info.x*(.227+.628*info.z);
   }
 `,{name:'跃起的飞沫'});
 const flare=s.points(1,`
  p=lampPoint()+normalize(eye-lampPoint())*2.55;
  float d=dot(beamDir(),normalize(eye-p));
  info.x=.22+.86*pwr(d,15.);
  gl_PointSize=clamp(R.y*fl*17./max(.01,dot(p-eye,cam[2])),.1,1460.);
 `,`
  vec2 u=gl_PointCoord-.5;float l=length(u);
  float a=.5*exp(-10.*l)+.12*exp(-45.*l)+.14*exp(-54.*abs(u.y)-5.*abs(u.x));
  alpha=sm(.5,.3,l)*info.x*a;
  col=vec3(4.,1.86,.46);
 `);
 // The shoulder lifts first. The wrist opens later and the long primaries
 // lag on the upstroke. The body follows the tangent of the flight path.
 const bird=mesh();
 for(let k of [-1,1]){
   const wing=(u,v)=>{
     const fold=Math.max(0,u-.48);
     const camber=Math.sin(v*PI)*(.042-.036*u);
     const chord=(.215-.063*u-.175*fold)*(1.-u**8*.785);
     let bow=-Math.sin(u*PI)*.056+fold*fold*.796;
     let feather=.0053*Math.sin(PI*29*u)*Math.sin(u*PI)*v*v;
     return [k*(u*.716+.027),.023+.086*Math.sin(PI*u)+camber-.039*u*u-.028*v*v,(v-.421)*chord+bow+feather]
   };
   bird.tag(1,k);bird.grid(36,6,(u,v)=>wing(u,v),true);
   for(let j=0;j<7;j++){
     let t=.559+.059*j;
     bird.tag(2,k,j);
     bird.grid(5,2,(u,v)=>{
        const w=wing(t+(.037+.017*u)*(2.*v-1.),.681+.217*u);
        return add(w,[k*u*u*(.046+.012*j),-.009*u*u,.061*u*(1.-.027*j)])
     },true);
   }
   bird.tag(3,k);bird.grid(3,3,(u,v)=>[k*(v*.105*u+.01),.011*u,.079+.162*u+.041*u*v],true);
   bird.tag(5);bird.orb([k*.044,.067,-.198],.009,.009,.008,7,5)
 }
 bird.tag(3);bird.orb([0,.008,.0],.064,.061,.195,14,8);
 bird.orb([0,.031,-.123],.052,.053,.085,10,7);
 bird.orb([0,.053,-.182],.049,.048,.065,12,9);
 bird.tag(4);bird.tube([0,.048,-.222],[0,.043,-.303],.018,.0078,7,true);
 bird.tube([0,.043,-.303],[0,.032,-.311],.008,.002,6,true);
 const birds=s.solid(bird,`
  float f=float(gl_InstanceID);
  vec3 d=hash33(vec3(f,7,54));
  float a=-T*(.207+.064*d.z)+d.x*2.37-.7;
  float s=sin(T*.86+d.y*7.6+5.*d.x);
  float bank=.31+.22*cos(T*.84+d.y*4.33);
  vec3 shift=vec3(-7,8.+8.*d.z+1.4*sin(d.x*9.+T*.58),-22.);
  shift.xz+=polar(a)*(13.+d.y*12.);
  float size=.714+.46*d.y;
  if(f>=31.){
     // An escort skimming the upper half of the sail, in profile.
     float j=f-31.,q=T-10.75-.297*j-.132*d.y;
     float y=.42*sin(q*1.336+.79*j);
     shift=vec3(10.42-6.26*q,6.29+y+.46*j+.12*d.x-.56*sin(1.91*j),5.73+2.48*q-1.46*j+.37*sin(1.66*q+.42*j));
     a=-1.944-.081*cos(1.66*q+.42*j);
     bank=.087+.37*sin(1.39*q+1.98*j);
     size=.966+.114*d.y;
     s=sin(q*1.472+1.451*j);
  }
  float flap=sm(-.27,.49,s);
  float beat=T*(13.72+4.37*d.x)+f*1.4;
  float dx=abs(A.x);
  if(H.x<2.5){
     float wrist=sm(.264,.46,dx);
     float w=beat-.614*dx-.62*wrist-.81*A.z;
     float theta=.066+.012*sin(w*.28)+flap*(.57*sin(w)+.17*wrist*sin(w-.77));
     p.y+=dx*sin(theta)-.041*wrist*flap*sm(-.61,.72,cos(w));
     p.x=H.y*dx*cos(theta);
     p.z+=.054*wrist*flap*cos(w);
     n.xy=rot(H.y*theta)*n.xy;
  }
  p.y+=.017*flap*sin(beat+1.37);
  extra=vec4(A.x,A.y,A.z,B.y);
  p.xy=rot(bank)*p.xy;
  p.xz=rot(a)*p.xz;
  n.xy=rot(bank)*n.xy;
  n.xz=rot(a)*n.xz;
  p=shift+size*p;
 `,`
  float u=sat(dot(N,ld));
  float wrap=.39+.55*abs(dot(N,ld));
  vec3 wing=vec3(.637,.75,.816)*(.69+.24*sm(.64,.18,st.y));
  float hand=sm(.708,.876,st.x-.043*st.y);
  float course=lines(22.13*st.x-.94*sq(st.y),.112);
  float edge=sm(.241,.9,st.y);
  wing*=1.-.297*course*edge-.181*sm(.37,.1,st.x);
  wing+=vec3(.159,.094,.013)*(.22+.67*edge);
  vec3 ink=vec3(.018,.035,.072);
  vec3 coat=info.x<1.5?mix(wing,ink,hand):info.x<2.5?mix(ink,vec3(.91,.87,.76),sm(.812,.98,st.x)):info.x<3.5?vec3(.881,.873,.841):info.x<4.5?vec3(.93,.262,.031):ink;
  if(info.x>2.5&&info.x<3.5){
     float nape=sm(-.175,-.058,extra.z);
     coat*=mix(vec3(.723,.743,.814),vec3(1.,.972,.944),sm(-.037,.019,extra.y));
     coat*=1.-.23*nape*sm(.18,.03,abs(extra.z));
     coat=mix(coat,vec3(.287,.376,.447),sm(.011,.061,extra.y)*nape);
  }
  vec3 rim=vec3(.435,.214,.072)*pwr(1.-sat(dot(N,V)),3.);
  col=air(coat*(vec3(.151,.18,.196)+vec3(.938,.753,.57)*(.63*u+.407*wrap))+rim,wp);
 `,{name:'循光的海鸥'});
 const halo=s.background(`
 void main(){
   vec3 d=ray(uv());
   float a=dot(d,lightDir);
   vec3 to=normalize(mix(vec3(-.33,-.095,-1),vec3(.14,-.18,-1),sm(26.,34.,T)));
   float v=length(d-to);
   vec3 rainbow=exp(-sq(1./.017)*(v-vec3(.436,.413,.39))*(v-vec3(.436,.413,.39)));
   float corona=.33*pwr(a,255.)+.088*pwr(a,28.);
   vec3 rgb=vec3(1.,.63,.187)*corona;
   rgb+=rainbow*sm(30.,34.,T)*sm(40.,37.,T)*sm(.0,.27,d.y)*.329;
   outColor=vec4(rgb,1.);
 }`);
 return u=>{
  birds(u,34);s.alpha(false);streams(u);flume(u);spume(u);mist(u);burst(u);if(u.cu[1]>.05||u.storm)billows(u);if((u.cueTime>15.6&&u.cueTime<39.6)||u.cu[1]>.011)rollers(u);
  if(u.cueTime>=32.85&&u.cueTime<35.86){petals(u);impact(u)}
  s.alpha(true);flare(u);s.alpha(true,false);halo(u)
 }
}

// Capture the opaque coast depth before the translucent spray. A short ray
// integral through the actual light-space occluders produces the sun shafts.
// Integrate at 1/4 width, reconstruct against the full-size depth to suppress halos.
function harbour(s){
 const {gl:g,ctx}=s;
 const {target,makeFbo}=ctx;
 let picture,air;
 function start(frame){
   const {w,h}=frame;
   if(!picture||w!==picture.w||h!==picture.h){
     for(const f of [picture,air])if(f){
       g.deleteTexture(f.tex);g.deleteFramebuffer(f.fb);
       if(f.depth)g.deleteTexture(f.depth)
     }
     air=makeFbo(Math.max(8,w>>2),Math.max(8,h>>2));
     picture=makeFbo(w,h);
     const z=picture.depth=g.createTexture();
     g.bindTexture(g.TEXTURE_2D,z);
     g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,w,h);
     for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);
     for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);
     g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,z,0);
     if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Water depth');
   }
   target(picture);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 }
 const volume=s.background(`
   uniform highp sampler2D depth;
   void main(){
     vec3 rd=ray(((vUv-.5)*R+J+paneShift)/R.y);
     float d=nearZ/max(1e-6,1.0000015-texture(depth,vUv).x);
     float lengthR=min(d/max(.12,dot(rd,cam[2])),93.);
     float j=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005836)))+J.x*14.934+J.y*3.6);
     float stepR=lengthR/23.,trans=exp(-stepR*.016);
     float shafts=0.,occluded=0.,light=.0,drift=1.;
     vec3 point=eye+rd*j*stepR;
     for(int k=0;k<23;k++){
       vec3 x=point+rd*(float(k)*stepR);
       vec3 st=.5+.5*sunP(x);
       float trim=sm(.491,.367,vmax(abs(st-.5)));
       float sun=mix(1.,texture(shade,st-vec3(0.,0.,.00032)),trim);
       float density=.38+.62*exp(-min(max(x.y,.0),max(cu.x-x.y,.0))*.168);
       float water=1.-sat(x.y/cu.x);
       vec2 m=x.xz+vec2(-.329,-.917)*(cu.x-x.y);
       vec2 o=four(m*.14+T*.26).gb-.5;
       float cell=val(m*vec2(.671,.086)+vec2(-T*.33,T*.17)+o*1.5);
       shafts+=sun*drift*density;
       occluded+=drift*(1.-sun);
       light+=drift*(.33+.67*sun)*cell*cell*cell*(1.-water*.61);
       drift*=trans;
     }
     float sc=stepR*.016;
     outColor=vec4(shafts*sc,occluded*sc,light*sc,min(d,155.));
   }`);
 const print=s.background(`
   uniform highp sampler2D depth;
   uniform sampler2D scattering;
   uniform sampler2D plate;
   float lantern(vec3 rd,float len){
     vec3 d=beamDir(),o=eye-lampPoint();
     float c=dot(rd,d),z=dot(o,d),x=dot(o,rd);
     float k=.059,r=.583+z*k;
     float A=1.-c*c-k*k*c*c,B=x-c*z-r*k*c,C=dot(o,o)-z*z-r*r;
     float delta=B*B-A*C;
     if(delta<0.&&A>.0)return 0.;
     float edge=sqrt(max(0.,delta));
     float lo=0.,hi=min(93.,len);
     if(A>.0001){
       lo=max(.0,(-B-edge)/A);hi=min(hi,(-B+edge)/A);
     }
     if(hi<=lo)return 0.;
     float sum=0.;
     for(int i=0;i<12;i++){
       float u=mix(lo,hi,(float(i)+.5)/12.);
       float q=u*c+z;
       if(q<1.48||q>82.)continue;
       vec3 v=o+u*rd-d*q;
       float beamRange=sm(.11,.91,sat(T+21.21))*sm(-13.36,-16.17,T);
       float rad=.583+q*k,fog=mix(sm(73.,18.,q),sm(55.,13.,q)*(1.-.61*sm(10.,40.,q)),beamRange)*sm(1.54,1.84,q);
       fog*=.046+.954*sm(.63,8.13,cu.x*.5-abs((u*rd+eye).y-cu.x*.5));
       float d2=dot(v,v)/(rad*rad);
       float haze=.364+.716*vl((u*rd+eye)*.47+T*.11);
       haze*=.763+.463*vl((u*rd+eye)*1.371+T*.241);
       float reach=sm(2.6,13.,q)*sm(67.,12.,q);
       haze*=.722+.473*reach;
       float band=sin(8.13*dot(v/rad,vec3(.54,.28,.63)));
       haze*=.914+.116*band;
       vec3 sliver=v/rad;
       haze*=.62+.71*vl(sliver*vec3(6.7,4.17,6.2)+T*.237);
       haze*=.81+.39*sm(.18,.62,vl(11.*sliver*vec3(.83,.741,1.71)+T*.183));
       sum+=haze*fog*exp(-2.71*d2)*sm(1.,.45,d2)/pow(rad,1.26);
     }
     return min(1.893,sum*(hi-lo)/12.)*(.327+.33*pwr(-c,4.));
   }
   void main(){
     vec3 rd=ray(uv());
     float d=nearZ/max(1e-6,1.0000015-texture(depth,vUv).x);
     float a=sat(dot(rd,lightDir));
     vec3 col=texture(plate,vUv).rgb;
     vec4 beams=texture(scattering,vUv);
     float p=sat((d+.9)/max(1.,beams.w));
     vec3 sunlight=vec3(1.,.724,.395)*(.062+.69*pwr(a,19.)+1.03*pwr(a,272.));
     float l=sm(-.07,.32,rd.y);
     vec3 cool=vec3(.045,.441,.752)*(.21+1.13*storm(T)+.55*l);
     vec3 bloom=(beams.x*sunlight+beams.z*cool)*p;
     float useFog=sm(11.,85.,d);
     float shine=sm(.04,.86,beams.x);
     col*=exp(-.39*p*beams.y-.092*useFog);
     float basin=sm(30.98,33.22,T)*sm(38.11,35.86,T);
     col+=bloom*(.73+.17*useFog)*(1.-.316*basin);
     col*=1.-.058*basin;
     if(T<6.9||T>14.77&&T<23.1){
       float focus=length(eye-aim);
       float aperture=(.00166+.00219*sm(2.,.21,abs(T-1.81)))*max(sm(6.9,4.,T)*sm(-5.,-.82,T),sm(14.77,16.8,T)*sm(23.,20.7,T));
       float coc=min(.007,aperture*abs(1.-focus/max(.21,d)));
       coc*=1.-.871*sm(6.93,4.41,T)*sm(1.16*focus,.978*focus,d);
       if(coc*R.y>.52){
         vec2 r=polar(6.283*hash21(gl_FragCoord.xy+J*712.));
         vec3 c=col;float w=1.;
         for(int i=0;i<14;i++){
           r=rot(2.39996)*r;
           vec2 u=vUv+r*coc*sqrt((float(i)+.22)/14.)*R.y/R;
           float d2=nearZ/max(1e-6,1.0000015-texture(depth,u).x);
           float ok=d2>=d*.969?1.:sm(.31,1.11,aperture*abs(1.-focus/max(.21,d2))/max(coc,.00001));
           c+=ok*(texture(plate,u).rgb*exp(-.39*p*beams.y-.092*useFog)+bloom*(.73+.17*useFog));w+=ok;
         }
         col=mix(col,c/w,sm(.52,1.52,coc*R.y));
       }
     }
     float shaft=lantern(rd,d/max(.17,dot(rd,cam[2])))*mix(.161,.636,sm(2.56,22.94,d));
     float pierce=sm(-20.9,-18.6,T)*sm(-14.62,-16.21,T);
     shaft*=1.-.325*pierce*sm(23.,38.,d);
     col+=shaft*vec3(2.051,1.126,.412);
     // A low scatter floor keeps the sail red without neutralising the foam.
     float y=dot(col,vec3(.2126,.7152,.0722));
     col=max(vec3(0.),col*(1.031+.091*sm(.28,.98,y))-vec3(.0064,.0079,.009));
     outColor=vec4(col,1.);
   }`);
 return {start,apply(f,u){
   target(air);volume({...u,depth:picture.depth});
   target(f);print({...u,depth:picture.depth,plate:picture.tex,scattering:air.tex});
 }};
}
function build(ctx){
 const s=Bay.stage(ctx,shared,3072),{gl}=s;
 const land=s.solid(landMesh(gl),moveVS,shadeFS,{f:fresnelStack});
 const ship=s.solid(boatMesh(gl),moveVS,shadeFS,{f:fresnelStack});
 const mirror=ctx.makeFbo(1280,720,true);
 const water=s.solid(makeSea(gl),seaVS,seaFS,{f:'uniform sampler2D reflected;'});
 const sky=s.background(farSky),detail=seaDetails(s),lab=harbour(s);
 return function(state,base){
   const t=state.T,pose=Bay.shot(t<0?reverse:shots,t);
   let u=s.uniforms(state,pose,[-.255,.103,-1.],[4,15,-17],38,32,108);
   u.cu=[height+state.P[0],state.P[1],state.P[2],state.P[3]];
   u.cueTime=t;u.storm=t>=30.8&&t<39.28;s.shadow(u,base,b=>{ship(b);land(b)});
   ctx.target(mirror);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);s.opaque();
   const m={...u,eye:[u.eye[0],-u.eye[1],u.eye[2]],cam:u.cam.map((x,i)=>i%3===1?-x:x),eu:[1,0,0,0]};
   ship(m);land(m);s.reset();lab.start(base);u.reflected=mirror.tex;
   sky(u);
   s.opaque();ship(u);land(u);water(u,2);detail(u);
   s.reset();lab.apply(base,u);
   return [.78,.071,.68,1.11]
 }
}
return {build,boat,tower,island,brassSeal,fresnelStack,shared,moveVS,shadeFS,shots,reverse};
})();
Atelier.rooms[0]={name:'天海倒悬',grade:[1,.12,.46,1.08],defaults:[0,0,0,0],build:Tides.build};
