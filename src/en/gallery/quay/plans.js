/* The tidal arcade. Metres in a right-handed frame, sea level y=0.
   The portals are true openings generated from two arcs of one compass. */
'use strict';
const Arcade=(()=>{
 const {PI,sin,cos,atan2,hypot,acos,sqrt,max,min,abs,tan}=Math;
 const ring=18.4,base=1.48,half=5.96,spring=6.75,rise=7.75,peak=spring+rise;
 const c=.5*(rise*rise/half-half),radius=c+half,span=acos(c/radius);
 const step=PI/3,mod=i=>(i%6+6)%6;
 const titles=['Tides Above','Resonance','Living Islands','Paper Metropolis','Sun Foundry','The Other Side'];
 const clamp=(x,a=0,b=1)=>min(b,max(a,x));
 const smooth=q=>(q=clamp(q),q*q*(3-2*q));
 const mix=(x,y,q)=>x+(y-x)*q;
 const wrap=q=>atan2(sin(q),cos(q));
 const turn=(x,z,theta)=>[cos(theta)*x-sin(theta)*z,sin(theta)*x+cos(theta)*z];
 function centre(i){
   const [x,z]=turn(0,-ring,i*step);return [x,6.69,z]
 }
 function dock(i){
   const [x,z]=turn(0,8.61,i*step);
   return {x,y:2.71,z,yaw:i*step,pitch:.162};
 }
 function camera(p){
   return [p.x,p.y,p.z,p.x+sin(p.yaw)*cos(p.pitch),p.y+sin(p.pitch),p.z-cos(p.yaw)*cos(p.pitch),p.fov??64.75,p.roll||0]
 }
 function lens(aspect,fov=64.75){return .5/tan(fov*PI/360)*min(1,(aspect/1.77778)**.69)}
 function ray(p,x,y,w,h){
   const fl=lens(w/h,p.fov),u=(x-.5*w)/(h*fl),v=(.5*h-y)/(h*fl);
   const horizontal=cos(p.pitch)-v*sin(p.pitch),e=sin(p.yaw),f=cos(p.yaw);
   return [f*u+e*horizontal,sin(p.pitch)+v*cos(p.pitch),e*u-f*horizontal]
 }
 function pick(p,x,y,w,h){
   const [dx,dy,dz]=ray(p,x,y,w,h);
   let nearest=1e6,index=-1;
   for(let j=0;j<6;j++){
     const a=j*step,u=cos(a),v=sin(a);
     const depth=dx*v-dz*u;
     if(depth<1e-4)continue;
     const d=(ring-(p.x*v-p.z*u))/depth;
     if(d<.13||d>nearest)continue;
     const local=abs((p.x+dx*d)*u+(p.z+dz*d)*v),height=p.y+dy*d;
     if(height<.094||local>half+.68)continue;
     if(height>spring&&hypot(height-spring,c+local)>radius+.914)continue;
     index=j;nearest=d
   }
   return index;
 }
 // Return the exact site of an arch in screen coordinates. Also used in the air.
 function project(p,point,w,h){
   const x=point[0]-p.x,y=point[1]-p.y,z=point[2]-p.z;
   const a=x*sin(p.yaw)-z*cos(p.yaw),b=x*cos(p.yaw)+z*sin(p.yaw);
   const f=a*cos(p.pitch)+y*sin(p.pitch);
   if(f<.05)return null;
   const k=h*lens(w/h,p.fov)/f;
   return [.5*w+b*k,.5*h-(y*cos(p.pitch)-a*sin(p.pitch))*k];
 }
 function cast(p,x,y,w,h){
   const [dx,dy,dz]=ray(p,x,y,w,h);
   if(dy>-.0001)return null;
   const a=p.x-dx*p.y/dy,b=p.z-dz*p.y/dy;
   if(hypot(a,b)>13.92)return null;
   return [a,b]
 }
 const views=[
   [11.72,1.46,-.026,.019,1.186],
   [37.6,.49,0,.09,1.09],
   [25.14,1.12,.036,.013,1.032],
   [13.7,.49,-.067,.022,1.177],
   [42.61,1.79,-.03,.041,1.38],
   [30.33,1.27,0,0,1.102]
 ];
 function glimpse(id,t){
    const [sec,amp,x,y,z]=views[id],p=t*(id===3?.56:.323)+id*4.94;
    const s=sec+amp*sin(p),lens=[x+.038*sin(.49*p),y+.019*cos(.79*p),z+.022*sin(.445*p),0];
    const o={id,t:s,flow:sec+.624*t,mode:1,lens,clean:true};
    if(id===2)o.params=[1,1.02,1,(t*.68+sec)-s];
    if(id===4)o.mouse=[t*.55,0,0,0];
    return o
 }
 return {ring,base,half,spring,rise,peak,c,radius,span,step,mod,titles,clamp,smooth,mix,wrap,turn,centre,dock,camera,lens,ray,pick,glimpse,project,cast}
})();
