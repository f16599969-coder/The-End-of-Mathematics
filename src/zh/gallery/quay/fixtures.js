'use strict';
Arcade.lamps=()=>{
 const {PI,cos,sin,sqrt,max}=Math;
 const {tau,ax,mad,mul,unit,rand,mesh,lerp,sub,add,X,Y,Z,O}=Bay;
 const seed=rand(17618),m=mesh();
 const polar=(a,r,d)=>[r*sin(a),d,-r*cos(a)];
 const tag=(k,v=1)=>m.tag(k,v,seed(),1);
 const kind=(p,a,w,h,b,k=2,n=8,v=1)=>{tag(k,v);m.cyl(add(p,[0,a,0]),w,h,b,n,true)};
 const hoop=(p,a,w,d,mat=2,steps=32)=>{tag(mat);m.torus(add(p,[0,a,0]),w,d,steps,6)};
 const orb=(p,w,k=4,v=1,h=w)=>{tag(k,v);m.orb(p,w,h,w,9,6)};
 const line=(a,b,d,k=2,v=1)=>{tag(k,v);m.tube(a,b,d,d,6)};
 function profile(p,points,scale=1,n=12){
   for(let j=0;j<points.length-1;j++){
      const [y,w]=points[j],[yb,wb,k,v=1]=points[j+1];
      kind(p,scale*(y+yb)*.5,scale*w,scale*(yb-y),scale*wb,k,n,v)
   }
 }
 function shrine(x,z,q=1){
   const p=[x,0,z];
   profile(p,[[0,1.093],[.12,1.135,2],[.28,.971,1],[.38,1.,2],[.47,.841,0],[.63,.837,1],[.72,.944,2],
    [1.2,.542,1],[1.36,.554,2],[1.48,.41,3],[1.62,.302,2],[1.92,.441,3],[2.16,.717,2],[2.21,.687,1],
    [2.309,.629,2],[2.44,.532,3],[3.472,.534,5,.214],[3.614,.637,2],[3.74,.81,1],[3.81,.78,2],
    [3.924,.52,1],[4.415,.051,2],[4.571,.108,1],[4.74,.083,2],[5.241,.002,2]],q);
   for(let j=0;j<12;j++){
     const a=j*tau/12;
     line(add(p,polar(a,.552*q,2.231*q)),add(p,polar(a,.554*q,3.615*q)),.041*q,2);
     const u=add(p,polar(a,.766*q,3.81*q)),v=add(p,polar(a,.604*q,4.171*q));
     line(u,v,.033*q);orb(v,.057*q,4)
   }
   orb(add(p,[0,2.933*q,0]),.564*q,4,1.887,.541*q)
 }
 const pier=[0,0,-22.91];
 profile(pier,[[.002,2.24],[.206,2.06,1],[.34,2.056,2],[.61,1.912,1],[.66,1.808,4],[.854,1.613,0],
   [1.1,1.37,1],[1.34,1.43,2],[1.522,1.234,1],[3.02,.69,0],[3.28,.726,2],[3.52,.581,1],
   [7.34,.426,0],[7.53,.528,2],[7.62,.552,4,.39],[7.83,.54,3],[9.,.49,1],[11.234,.269,2],
   [13.26,.261,0],[13.41,.437,1],[13.59,.438,2],[13.61,.398,4],[13.82,.419,3],[14.511,.167,1],[14.591,.247,2],
   [14.647,.16,2],[15.81,.162,5,1.18],[16.112,.204,2],[16.2,.201,1],[17.51,.012,2]],1,16);
 for(let k=0;k<3;k++)hoop(pier,9.467+.617*k,.751-.057*k,.044,2);
 for(let j=0;j<6;j++){
   const a=j*tau/6;
   const loc=(r,y)=>add(pier,polar(a,r,y));
   tag(1);m.thread(33,t=>loc(.53+.916*sqrt(1.-t)-.46*sin(t*PI),.64+6.94*t),t=>.083+.145*(1-t),6);
   tag(2);m.thread(33,t=>loc(.624+.979*sqrt(1.-t)-.43*sin(t*PI),.827+6.762*t),t=>.034+.065*(1-t),5);
   tag(2);m.thread(47,t=>add(pier,polar(a+t*PI*.98,.459+.31*sin(t*PI),7.94+5.48*t)),.052,5);
   orb(loc(.59,8.15),.073,4,1.32,.135);
   orb(loc(1.471,1.136),.172,4,1.35,.26);
 }
 // Arches rising out of the water behind the main court.
 for(let n=0;n<5;n++){
   const a=Arcade.step*(n/5-.5);
   const r=32.62,top=13.74;
   const p=polar(a,r,0);
   profile(p,[[0,1.46],[.42,1.25,1],[.49,1.23,4],[.83,1.101,2],[1.31,.83,1],[1.67,.84,2],[2.64,.5,0],
      [top-1.59,.376,1],[top-1.47,.42,2],[top-.53,.62,1],[top-.412,.73,2],[top,.71,0]],1,8);
   const path=(t,off=0)=>polar(a+Arcade.step/5*t,r+off,top+2.26*Math.pow(Math.max(0,sin(t*PI)),.72));
   tag(0);m.thread(28,t=>path(t),.34,7);
   tag(2);m.thread(28,t=>path(t,-.295),.086,6);
   tag(1);m.thread(28,t=>add(path(t),[0,.511,0]),.209,6);
   const lamp=path(.5);orb(lamp,.462,3);
   const bead=mad(lamp,Y,-1.75);
   line(lamp,bead,.018);
   orb(bead,.136,4,.861,.394);
 }
 for(const [y,r,d,k] of [[1.17,32.4,.326,1],[16.245,32.62,.418,1],[16.343,32.082,.076,4],[16.603,32.31,.147,2],[16.843,32.62,.273,1]]){
    tag(k,k===4?.326:1.);
    m.thread(35,t=>polar((t-.5)*Arcade.step,r,y),d,7)
 }
 // Shipyard chains sweep up and out beyond the line of sight.
 for(let j=0;j<3;j++){
   const path=t=>polar(t*Arcade.step,22.91+j*1.24,15.972+j*1.65+sin(PI*t)*(5.98+.57*j));
   tag(j===0?2:1);m.thread(55,path,j===0?.064:.093,5);
   tag(j===0?4:2,.69);m.thread(55,t=>add(path(t),[0,.193,0]),j===0?.019:.044,5);
   if(j===0)for(let i=1;i<29;i++){
      const a=i/29,l=sin(PI*a),start=path(a),bottom=add(start,[0,-.82-l*(.77+.36*cos(91*a)),0]);
      line(start,bottom,.012);orb(bottom,.063,4,.748,.168)
   }
 }
 for(let k=0;k<8;k++){
   const a=Arcade.step*k/8;
   const pos=(t,u=0)=>polar(a+.185*t*t,27.44-6.49*t,16.82+t*5.43+u+.34*sin(t*PI));
   tag(2);m.thread(23,t=>pos(t),.038,5);
   orb(pos(.86),.097,4,.72,.157);
 }
 shrine(0,-16.161,.814);
 for(let d of [-1,1]){
    shrine(d*1.527,-17.27,.386);
    for(let j=0;j<2;j++){
      const p=polar(d*(.185+.108*j),22.2,0);
      shrine(p[0],p[2],1.445-.456*j)
    }
 }
 return m
};
Arcade.fixtures=(s,ctx)=>{
 const model=Arcade.lamps();
 const draw=s.solid(model,`
   float di=float(gl_InstanceID);extra.w=di;
   mat2 r=rot((di+.5)*PI/3.);
   p.xz=r*p.xz;n.xz=r*n.xz;
 `,Arcade.stoneFS,{f:'uniform sampler2D signs,gates;',name:'回廊 · 桥灯'});
 const flecks=s.points(9000,`
   float i=float(gl_VertexID);
   vec3 a=hash33(vec3(i,17.,5.2)),b=hash33(vec3(i,149.,7.1));
   float phase=T*(.013+.028*b.x)*mix(-1.,1.,step(.5,b.z))+a.x*TAU;
   float r=8.+b.y*19.;
   p=vec3(cos(phase)*r,0.,sin(phase)*r);
   p.y=.091+18.*a.z*a.z*a.z+.41*sin(T*b.y+.913*i);
   p.y=abs(p.y)+.014;
   float z=length(p-eye);
   info=vec4(b.y,.42+.58*sm(-.48,.486,sin(a.y*TAU+T*.87)),sm(2.1,5.7,z),0.);
   gl_PointSize=clamp((.028+.101*a.y)*R.y*fl/max(z,1.),1.81,47.);
 `,`
   vec2 d=gl_PointCoord*2.-1.;
   float v=dot(d,d);
   col=mix(vec3(1.,.483,.074),vec3(.069,.712,.938),step(.67,info.x))*(.25+marine.x*.36);
   alpha=info.y*info.z*(exp(-v*3.4)*.51+3.2*exp(-v*21.));
 `,{name:'回廊 · 水尘'});
 return {body:v=>draw(v,6),light:v=>flecks(v)}
};