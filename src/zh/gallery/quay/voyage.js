'use strict';
/* The actual opening model from 07, complete down to her rigging, oarlocks and binnacle.
   Extra boats carry the same sails, with simplified fittings at this scale. */
Arcade.voyage=(s,ctx)=>{
 const fleet=Bay.mesh(),small=Bay.mesh();
 Tides.boat(fleet,1,false);Tides.boat(small,1,true);
 const phases=`
    float k=float(id);
    vec4 course=ship(id);
    vec2 at=course.xy;
    float now=T+k*2.46;
    float roll=.072*sin(now*2.14)+.051*sin(now*1.172)+.044;
    float pitch=.049*sin(now*1.614)+.021*sin(now*2.26);
    mat3 swing=around(yy,-course.z)*around(xx,pitch)*around(zz,roll);
    vec3 seat=vec3(at.x,.022*sin(now*2.164)+.016*cos(now*3.18),at.y);
 `;
 const vs=`
    int id=gl_InstanceID+int(skiff);
    ${phases}
    if(H.x==5.){
       float gust=H.y>1.5?1.:sin(C.x*PI)*(.2+.8*sq(C.y));
       p.x+=gust*(.103*sin(C.y*8.5+now*3.12+C.x*7.)+.046*sin(C.y*13.+now*5.14+C.x*17.));
       if(H.y>1.5)p.y+=.19*C.x*sin(now*5.+C.x*11.);
    }
    p=seat+(swing*p)*course.w;n=swing*n;
    extra.x=course.w;
    extra.y=seat.y;
    if(course.w<.006)p=vec3(0.,-434.,0.);
 `;
 const {shadeFS,brassSeal}=Tides;
 const materials=shadeFS.slice(shadeFS.indexOf('float plank='),shadeFS.indexOf('}else if(ty<14.5)'));
 if(!materials.includes('compassRose'))throw Error('07 · 帆布材质不可用');
 const fs=`
   if(wp.y<0.||extra.x<.006)discard;
   float ty=floor(info.x+.5);
   float h=max(0.,dot(N,ld)),a=max(0.,dot(N,V));
   float s=shadow(wp+.009*N,.00044);
   vec3 dif=vec3(.42),shine=vec3(.035),emit=vec3(0.);
   float rough=.46;
   vec3 p=(wp-yy*extra.y)/max(.011,extra.x);
   ${materials}
   vec3 sun=mix(vec3(2.43,1.639,.813),vec3(.511,.823,1.254),marine.x);
   vec3 ambient=mix(vec3(.391,.493,.643),vec3(.176,.261,.362),marine.x);
   vec3 edge=reflect(-V,N);
   vec3 ref=amber*(.72+.6*marine.x)*exp(-abs(edge.y)*5.1);
   vec3 f=fres(shine,a);
   if(ty==5.){
       emit+=dif*(.227+marine.x*.55);
   }else if(ty==7.){
       emit+=vec3(1.842,.768,.186);
   }
   col=dif*(ambient+sun*s*h+vec3(.31,.168,.071)*sat(dot(N,normalize(vec3(.6,.39,.7)))));
   col+=min(vec3(5.6),specular(N,V,ld,rough,shine)*sun)*s;
   col+=emit+f*(ref+.416*ambient);
   col=atmos(col,-V,dist);
 `;
 const opt={v:'uniform float skiff;',f:brassSeal,name:'回廊 · 红帆'};
 const line=s.solid(fleet,vs,fs,opt),skiff=s.solid(small,vs,fs,opt);
 const lights=s.points(900,`
    float i=float(gl_VertexID);
    vec3 sel=hash33(vec3(i,4.12,16.1)),sel2=hash33(vec3(i,134.,.66));
    int id=gl_VertexID/180;
    ${phases}
    float f=fract(sel.x+now*.306);
    float side=sel.y<.5?-1.:1.;
    vec3 loc=vec3(side*(1.21+f*(2.65+sel.z*2.72)),.016+.171*sin(PI*f),-1.1+16.*f+sel2.x);
    float lamp=1.-step(3.5,mod(i,180.));
    if(lamp>.5){
        loc=mod(i,180.)<2.?vec3(0.,7.28,-.64):vec3(.71*side,1.38,2.26);
        p=seat+(swing*loc)*course.w;
    }else{
        p=vec3(at.x,.019,at.y);
        p.xz+=rot(course.z)*loc.xz*course.w;
        p.y+=loc.y*course.w*sel.y;
    }
    float d=length(eye-p);
    float diameter=course.w*mix(.074+.294*sel2.y,1.731,lamp);
    gl_PointSize=clamp(diameter*fl*R.y/max(.71,d),1.,93.);
    info=vec4(mix(sin(PI*f)*(.41+.59*sel2.y),1.,lamp),lamp,sm(.016,.131,course.w),sel.z);
    if(course.w<.006)p=vec3(0.,-434.,0.);
 `,`
    vec2 q=gl_PointCoord*2.-1.;float rad=dot(q,q);
    col=mix(vec3(.071,.51,.63),vec3(1.,.421,.083),info.y);
    float glow=exp(-rad*5.42)*.54+4.22*exp(-103.*rad);
    alpha=info.x*info.z*glow*(.52+.62*info.y);
 `,{name:'回廊 · 航灯'});
 const amount=o=>o.tides?.length||0;
 return {body:(v,o)=>{
   line({...v,skiff:0});
   if(amount(o))skiff({...v,skiff:1},Math.min(4,amount(o)));
 },light:(v,o)=>lights(v,180*(1+Math.min(4,amount(o))))}
};