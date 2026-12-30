/* Restored model-making routines, from Vol I / 02, 06.
   Only the surface maps and the component addresses are shared between volumes. */
'use strict';
const Relics=(()=>{
function imperialCity(){
 const {cos,sin,PI,sqrt}=Math,tau=2*PI;
 let seed=8043;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const pos=[],size=[],facing=[],code=[];
 function add(x,y,z,sx,sy,sz,ry,m,rx=0,rz=0){
  pos.push(x,y,z);size.push(sx,sy,sz);facing.push(ry,rx,rz);
  code.push(m,random(),random(),random());
 }
 function around(n,r,fn,offset=0,x=0,z=0){
  for(let i=0;i<n;i++){
   const a=(i+offset)*tau/n;
   fn(x+r*sin(a),z+r*cos(a),a,i);
  }
 }
 // 0 ivory limestone, 1 shaded bronze, 2 gilding, 3 glowing, 4 basalt, 5 vermilion roof
 function drum(x,z,h,r,th,mat,n=24,gap=.006){
   around(n,r*.5,(a,b,yaw)=>add(a,h,b,r*2*Math.tan(PI/n)*(1-gap),th,r,yaw,mat+.125),0,x,z);
 }
 function rim(x,z,h,r,th,w,mat,n=36){
  around(n,r,(a,b,yaw)=>add(a,h,b,2*r*Math.tan(PI/n)*.99,th,w,yaw,mat),0,x,z);
 }
 function tower(x,z,y,r,h,n,steps,spire=1){
   let a=y;
   for(let j=0;j<steps;j++){
     const radius=r*(1-.52*j/steps);
     const rise=h/steps*(1-.06*j);
     drum(x,z,a+rise*.45,radius*.86,rise*.91,j%2===0?4:1,n);
     around(n,radius*.934,(X,Z,yaw,i)=>{
       let w=radius*tau/n*.46;
       add(X,a+rise*.42,Z,w,rise*.91,radius*.144,yaw,0);
       if(j<3&&i%2===0)add(X+sin(yaw)*radius*.094,a+rise*.5,Z+cos(yaw)*radius*.094,w*.28,rise*.8,radius*.1,yaw,2);
     },0,x,z);
     // The dark aperture, fluted shaft and stepped impost are separate pieces.
     const d=radius*.922;
     around(n,d,(X,Z,yaw,i)=>{
       const w=radius*tau/n;
       if(r>.15){
         add(X,a+rise*.09,Z,w*.722,rise*.129,radius*.224,yaw,1);
         add(X,a+rise*.765,Z,w*.621,rise*.10,radius*.213,yaw,2);
       }
       if(r>.41){
         const slide=(u,v)=>[X+u*cos(yaw)+v*sin(yaw),Z-u*sin(yaw)+v*cos(yaw)];
         for(const sign of [-1,1]){
           const [px,pz]=slide(sign*w*.19,.07*radius);
           add(px,a+rise*.432,pz,w*.061,rise*.674,radius*.073,yaw,2);
           const [qx,qz]=slide(sign*w*.268,.109*radius);
           add(qx,a+rise*.795,qz,w*.393,rise*.123,radius*.067,yaw,0,0,sign*-.64);
         }
         const off=PI/n;
         add(x+sin(yaw+off)*radius*.886,a+rise*.43,z+cos(yaw+off)*radius*.886,w*.055,rise*.665,radius*.041,yaw+off,2);
         add(x+sin(yaw+off)*radius*.872,a+rise*.19,z+cos(yaw+off)*radius*.872,w*.437,rise*.053,radius*.036,yaw+off,3);
       }
     },0,x,z);
     rim(x,z,a+rise*.72,radius*.873,.016,radius*.037,3,n);
     
     drum(x,z,a+rise*.871,radius*1.06,rise*.103,0,n);
     drum(x,z,a+rise*.955,radius*1.09,rise*.055,2,n);
     drum(x,z,a+rise*.996,radius,rise*.087,5,n);
     a+=rise;
   }
   if(r>.47){
    // A copper cupola with radial ribs and a pendant at the tip.
    for(let j=0;j<10;j++){
      const f=j/10,b=(j+.4)/10;
      const rr=r*(.063+.523*Math.sqrt(1.-b*b));
      rim(x,z,a+(.029+j*.048)*r,rr,.059*r,.055*r,j===1||j===9?2:5,40);
      around(20,rr+.021*r,(X,Z,yaw)=>{
        add(X,a+(.039+j*.048)*r,Z,.012,.112*r,.017,yaw,.0+2,.66*b);
      },0,x,z);
    }
    for(let j=0;j<5;j++)drum(x,z,a+(.51+j*.034)*r,r*(.246-j*.04),.037*r,j%2===0?2:1,24);
    around(16,r*.127,(X,Z,yaw)=>add(X,a+.674*r,Z,.019,.177*r,.022,yaw,2),0,x,z);
    for(let j=0;j<5;j++){
      const k=j/4,rr=.032+.117*Math.sin(k*PI);
      drum(x,z,a+(.774+.056*j)*r,rr*r,.063*r,j===2?3:2,16);
    }
    for(let j=0;j<7;j++){
      const h=.32+.08*j;
      add(x,a+(1.02+.135*j)*r,z,r*.052*(1.-.129*j),.15*r,r*.052*(1.-.129*j),0,j>4?3:2);
    }
   }else{
    for(let j=0;j<6;j++)drum(x,z,a+(.072+j*.112)*r,r*(.733-j*.119),.126*r,j%3===0?2:5,12);
    add(x,a+.58*r,z,.11*r,.97*r,.11*r,0,2);
    add(x,a+.99*r,z,.042*r,1.53*r*spire,.042*r,0,3);
   }
 }
 // Tapered roots and hanging pinnacles under the lowest cornice
 for(let i=0;i<1450;i++){
   const a=random()*tau,r=Math.pow(random(),.59)*2.02;
   const h=(.093+1.78*Math.pow(1-r/2.035,1.02))*(.51+.76*random());
   let w=.024+random()*.106;
   add(sin(a)*r,-.44-.5*h,cos(a)*r,w,h,w,a,i%11===0?2:i%3===0?1:4);
   if(i%11===0)add(sin(a)*r,-.44-h,cos(a)*r,w*.35,.19,w*.35,a,3);
 }
 drum(0,0,-.41,2.12,.19,1,64);
 rim(0,0,-.405,2.13,.026,.065,3,108);
 drum(0,0,-.292,2.17,.066,0,96);
 rim(0,0,-.235,2.16,.06,.11,2,96);
 drum(0,0,-.12,1.73,.28,0,64);
 around(112,1.755,(x,z,a,i)=>{
    add(x,-.093,z,.056,.326,.113,a,i%7===0?2:0);
    add(x,.043,z,.097,.041,.058,a,1);
 });
 drum(0,0,.065,1.89,.093,1,72);rim(0,0,.11,1.88,.026,.072,2,72);
 // Outer piers carry a broken colonnade and radial promenades
 around(12,2.01,(x,z,a,i)=>{
   for(let k=0;k<15;k++){
    let b=a+k*.0314+.01, e=2.11;
    let l=.14+.22*Math.sin(PI*(k+.5)/15);
    add(Math.sin(b)*e,-.26-.5*l,Math.cos(b)*e,.042,l,.096,b,k%3===0?2:0);
   }
   for(let k=0;k<8;k++){
    let d=1.95+k*.098;
    add(sin(a)*d,-.19,cos(a)*d,.182,.17-.013*k,.099,a,k%3===0?2:0);
   }
   let d=2.74;
   add(sin(a)*d,-.26,cos(a)*d,.24,.27,.24,a,1);
   tower(sin(a)*d,cos(a)*d,-.14,.117,.27+.25*(i%3===0),8,2);
 });
 around(16,1.57,(x,z,a,i)=>{
   const r=i%2===0?.187:.114;
   tower(x,z,.1,r,i%2===0?.66:.43,10,2);
 });
 for(let i=0;i<550;i++){
  const a=random()*tau,r=1.11+.52*random(),h=.1+random()*.39;
  add(sin(a)*r,.11+h/2,cos(a)*r,.031+random()*.08,h,.035+random()*.072,a,random()>.77?2:0);
 }
 drum(0,0,.24,1.16,.31,0,42);rim(0,0,.38,1.19,.046,.061,2,64);
 around(8,1.053,(x,z,a,i)=>tower(x,z,.31,.171,.54+.29*(i%2),9,2));
 tower(0,0,.386,.836,1.78,32,5,.91);
 // A floating crown of arched segments, and pendulums suspended from the drum
 around(192,2.396,(x,z,a,i)=>{
  const len=.018+.079*(i%4===0)+.01*random();
  add(x,-.382,z,.076,.019,.025,a,2);
  add(x,-.416-len*.5,z,.013,len,.024,a,i%4===0?3:2);
 });
 around(54,1.94,(x,z,a,i)=>{
    const h=.21+.46*random();
    add(x,-.49-h*.5,z,.009,h,.009,a,2);
    add(x,-.51-h,z,.028,.106,.028,a,3);
 });
 // Recessed windows and stairs
 around(8,0,(x,z,a,i)=>{
   for(let j=0;j<33;j++){
     let d=.84+.041*j;
     add(sin(a)*d,.42-.019*j,cos(a)*d,.172,.043,.057,a,0);
     for(const k of [-1,1])add(sin(a)*d+.098*cos(a)*k,.452-.019*j,cos(a)*d-.098*sin(a)*k,.021,.063,.055,a,2);
   }
 },.5);
 // Gilded trusses and bracketed lanterns on all twelve cantilevered decks.
 around(12,2.74,(x,z,a,i)=>{
   drum(x,z,-.145,.184,.062,2,10);
   drum(x,z,-.236,.175,.146,4,10);
   for(let k=0;k<4;k++)drum(x,z,-.32-k*.063,.174-.028*k,.061,k%2?1:2,10);
   add(x,-.645,z,.022,.38,.022,a,2);add(x,-.819,z,.038,.051,.038,a,3);
   for(const sign of [-1,1]){
     const offset=sign*.099;
     let lx=cos(a)*offset,lz=-sin(a)*offset;
     add(sin(a)*2.411+lx,-.336,cos(a)*2.411+lz,.034,.028,.675,a,1,-.34);
     add(sin(a)*2.409+lx,-.073,cos(a)*2.409+lz,.008,.017,.714,a,2);
     for(let k=0;k<8;k++)add(sin(a)*(2.092+k*.078)+lx,-.12,cos(a)*(2.092+k*.078)+lz,.012,.102,.012,a,0);
   }
 });
 around(8,1.413,(x,z,a,i)=>{
    let y=1.28+.188*(i%2);
    const r=i%2===0?.095:.082;
    drum(x,z,y*.43,r*.87,y*.87,0,8);
    drum(x,z,y*.87,r*1.23,.04,2,8);
    drum(x,z,y*.91,r*.8,y*.1,1,8);
    for(let j=0;j<6;j++)drum(x,z,y*(.962+.024*j),r*(1.07-.161*j),y*.029,j===1?5:2,8);
    add(x,1.196*y,z,.009,.24*y,.009,a,3);
    around(8,r*.9,(a,b,ang)=>add(a,y*.5,b,.009,y*.86,.009,ang,2),0,x,z);
 },.5);
 around(16,0,(x,z,a,i)=>{
  for(let k=0;k<18;k++){
   const v=k/17,d=.49+.866*v,y=.55+.998*(1.-Math.sqrt(v));
   add(sin(a)*d,y,cos(a)*d,.05,.098,.09,a,2,.31+Math.atan(.46/Math.sqrt(v+.005)));
   add(sin(a)*d,y-.062,cos(a)*d,.023,.092,.081,a,0);
  }
 },.5);
 // Walkways along the eaves, suspended lanterns, arched flying buttresses.
 around(96,1.865,(x,z,a,i)=>{
   add(x,.168,z,.015,.137,.012,a,0);
   add(x,.208,z,.116,.013,.018,a,2);
   if(i%3===0){
     add(x,.236,z,.032,.048,.032,a,3);
     add(x,.26,z,.041,.015,.041,a,1);
   }
 });
 around(24,2.153,(x,z,a,i)=>{
   const h=.53+.42*(i%2)+.11*random();
   add(x,-.403-h*.5,z,.01,h,.01,a,1);
   for(let j=0;j<4;j++){
      const r=[.039,.055,.04,.014][j];
      add(x,-.43-h-j*.047,z,r,j===3?.105:.05,r,a,j%2===0?2:3);
   }
 });
 around(64,1.28,(x,z,a,i)=>{
   const h=.35+.522*Math.pow(random(),3.);
   add(x,-.49-h*.74,z,.086,h,.081,a,0);
   add(x,-.49-h*1.21,z,.09,.052,.087,a,2);
   add(x,-.538-h*1.24,z,.031,.143,.038,a,i%2===0?3:2);
 });
 around(24,0,(x,z,a,i)=>{
    for(let k=0;k<14;k++){
      const f=k/13,d=2.049-1.424*f;
      const h=-.574-1.1*f*f;
      add(sin(a)*d,h,cos(a)*d,.022,.042,.211,a,2,-.997*f);
      if(k<10)add(sin(a)*d,h+.052,cos(a)*d,.067,.088,.121,a,1,-.997*f);
    }
 });
 for(let j=0;j<12;j++){
   const r=.39*(1.-j/13.);
   drum(0,0,-1.78-j*.063,r,.064,j%3===0?3:2,20);
 }
 add(0,-2.69,0,.031,.45,.031,0,2);
 add(0,-2.89,0,.013,.389,.013,0,3);
 // Three detached orreries. Their teeth pass each other at the point
 // of closest approach, driven by a single differential below the pier.
 for(let j=0;j<3;j++){
   const rn=2.166-.691*j, y=-.923-.488*j;
   const m0=j===0?6:j===1?7:8;
   for(let h of [0,1]){
      around(120,rn-.059*h,(x,z,ang,i)=>{
        add(x,y-.067*h,z,(rn-.059*h)*.053,.023,.017,ang,m0+.26*h);
        if(!h&&i%2===0){
           let open=i%5===0;
           add(x,y+.019,z,open?.044:.012,open?.119:.044,.024,ang,m0+.61);
           if(open)add(x,y+.064,z,.073,.017,.033,ang,m0+.82);
           add(x-.011*sin(ang),y-.034,z-.011*cos(ang),.017,.097,.097,ang,m0+.22,.69);
        }
      })
   }
 }
 around(30,1.804,(x,z,a,i)=>{
    let base=2.057+.141*cos(i*2.);
    const h=.234+random()*.738;
    for(let j=0;j<=12;j++){
       let b=a+.12*sin(Math.PI*j/12),w=base-j*.114;
       let y=-.57-j*.096-.37*sin(Math.PI*j/12)-.042*h;
       add(w*sin(b),y,w*cos(b),.021,.023,.19,b,2,-.64-.617*cos(Math.PI*j/12));
       if(j%3===0)add(w*sin(b),y-.045,w*cos(b),.034,.124,.038,b,3)
    }
 });
 around(21,1.671,(x,z,a,i)=>{
   const y=-1.411-.251*sin(3*a);
   const r=i%3===0?.037:.024;
   add(x,(y-.51)/2,z,.009,-y-.49,.009,a,2);
   for(let j=0;j<7;j++){
      const v=r*(.33+.795*sin(Math.PI*j/6));
      add(x,y-j*.036,z,v,.043,v,a,j===0||j===5?3:j===3?1:2)
   }
 });
 // Repeated eaves and fine window lights wrap the aerial observatory.
 around(12,2.74,(x,z,a,i)=>{
   for(let l=0;l<3;l++){
      let r=.13-l*.019;
      let y=-.017+.093*l;
      around(12,r,(x1,z1,ang,j)=>{
         add(x1,y,z1,.024,.049,.017,ang,j%3===0?3:2)
      },.061,x,z);
   }
 });
 // Nine keystones complete the planetary courses.
 around(9,.074,(x,z,a,i)=>add(x,2.556,z,.036,.114,.054,a,2));
 return {pos,size,facing,code}
}
const shapes=`
 struct Sample {vec3 p;float heat;float value;};
 uint hash(uint v){
   v^=v>>16u;v*=0x7feb352du;v^=v>>15u;v*=0x846ca68bu;v^=v>>16u;return v;
 }
 float rand(inout uint v){v=hash(v);return float(v>>8u)/16777216.;}
 float flip(float v){return v>.0?1.:-1.;}
 float facing(float side){
   float bearing=.112+.17*sin(.38*T+.1)+L.x;
   return smoothstep(-.31,.26,side*cos(bearing));
 }
 vec3 bez(vec3 a,vec3 b,vec3 c,vec3 d,float t){
   float k=1.-t;
   return a*k*k*k+3.*b*k*k*t+3.*c*t*t*k+d*t*t*t;
 }
 vec3 globe(float theta,float phi){
   float f=sqrt(max(0.,1.-phi*phi));return vec3(f*cos(theta),phi,f*sin(theta));
 }
 vec3 tailLine(float u){
   float tail=sin(.89*T-4.64*u+2.);
   return vec3(2.08-3.98*u,
     .12-.279*sin(u*4.2)+(.13+.385*tail)*u*u*u*u+.048*sin(.69*T+u*1.3),
     .115*sin(5.4*u+T*.57)*u+.242*sin(.52*T-4.*u)*u*u*u);
 }
 vec3 whaleSurface(float u,float theta){
   float c=cos(theta),s=sin(theta);
   float r=sqrt(max(.00001,sin(pow(u,.695)*PI)+.147*pow(u,15.)))*(1.07-.87*smoothstep(.3,1.,u));
   float jaw=1.-smoothstep(.32,.49,u);
   float chin=(1.-smoothstep(-.19,.0,c))*smoothstep(.0,.08,u)*jaw;
   float fold=.019*sin(49.*theta+.24*sin(42.*u))*chin;
   float brow=.019*smoothstep(.04,.17,c)*jaw*pow(sat(.5+.5*cos(u*96.+theta*2.)),11.);
   vec3 p=tailLine(u);
   p.y+=c*(.49+fold+brow)*r-jaw*.052*r+.062*(1.-smoothstep(.0,.34,u));
   p.z+=s*(.427+fold+brow)*r;
   return p;
 }
 Sample whale(vec4 z){
   float u=z.x,th=z.y*TAU,r=z.z,g=z.w;
   float co=cos(th),si=sin(th),side=flip(si);
   float heat=.04,a=.72;
   vec3 p;
   if(r<.588){
     float jaw=1.-smoothstep(.248,.35,u);
     float chin=(1.-smoothstep(-.25,-.12,co))*smoothstep(.0,.13,u)*(1.-smoothstep(.36,.61,u));
     float groove=pow(sat(.5+.5*sin(49.*th+.24*sin(42.*u))),10.);
     float lip=.083-.344*smoothstep(.0,.31,u);
     float mouth=abs(co-lip);
     p=whaleSurface(u,th);
     // Long throat pleats have a more closely sampled raised edge.
     float back=pow(sat(co),4.);
     float sideLight=.3+.7*smoothstep(.2,.85,abs(si));
     a=(.18+1.3*back+.29*chin+.92*chin*groove)*(.73+.65*u);
     a+=.32*pow(.5+.5*cos(u*219.+3.*sin(th*11.)),9.);
     a+=.23*sideLight*smoothstep(.86,.99,sin(51.*th+12.*u))*(1.-chin);
     heat=chin*groove*.58+.077*pow(1.-u,3.);
     a*=mix(1.,smoothstep(.014,.074,mouth),jaw);
     if(g<.21)a*=.04;
     if(u<.27&&co>.27&&g<.16){p+=globe(th,co)*.012;heat=.73;a=.75;}
   }else if(r<.642){
     float strand=floor(12.*g);
     float x=.033+.442*u;
     float c=.083-.344*smoothstep(.0,.31,x);
     float t=acos(c)+(.13+strand*.116)*pow(u,.46);
     p=whaleSurface(x,side*t);
     p.y+=.01*si;
     heat=.33+.45*hash11(strand+.25);
     a=(.054+.52*pow(sin(PI*u),.68))*(.13+.87*facing(side));
   }else if(r<.768){
     // Both lobes share the peduncle, and flex together around its axis.
     float s=abs(2.*z.y-1.);
     vec3 b=tailLine(1.);
     float trailing=.365+.142*sin(s*4.2)+.02*sin(33.*s);
     float x=.123-.779*pow(s,1.79)-trailing*pow(1.-s*s,.63)*u;
     float y=.087*sin(s*4.)+.176*s*s+.034*u+.04*sin(PI*u)*sin(PI*s);
     p=vec3(x,y,side*s*1.023);
     p.y+=.052*(g-.5)*sin(PI*u)+.021*sin(37.*s)*u;
     p.yz=rot(.70+.193*sin(T*.65))*p.yz;
     p.xy=rot(-.125+.253*cos(T*.89-2.64))*p.xy;
     p+=b;
     a=.27+1.04*pow(u,5.)+.61*pow(1.-u,7.)+.31*pow(.5+.5*cos(s*43.),8.);
     heat=sq(u)*.77;
   }else if(r<.93){
     // Lifted pectorals, with a curved, scalloped leading edge.
     float v=abs(z.y*2.-1.);
     float f=sin(u*PI);
     float wave=sin(.88*T+side*.39);
     wave+=.331*sin(.73*T+1.74*side);
     vec3 root=whaleSurface(.351,side*1.967);
     float span=pow(1.-u,.58)*(.355+.19*f);
     vec3 fin=vec3(-1.085*u-.13*sin(3.*u),-.69*u-.33*f+.25*u*wave,side*(.98*u-.22*u*u));
     vec3 crosswise=normalize(vec3(.79,-.71,.42*side));
     fin+=crosswise*((v-.5)*span+.025*sin(61.*u)*v*v);
     fin.x+=u*(.197*side+.049*cos(T*1.17+side));
     fin.y+=u*(.171-.213*side);
     fin.y+=.07*sin(PI*v)*f+.051*(g-.5)*f;
     p=root+fin;
     a=.27+.71*pow(1.-v,7.)+1.41*smoothstep(.88,1.,v)+.32*pow(sat(.5+.5*cos(28.*v-5.*u)),5.);
     heat=smoothstep(.78,.98,v)*.65;
     a*=.43+.57*facing(side);
   }else if(r<.957){
     float x=.003+.265*u;
     float c=.083-.344*smoothstep(.0,.31,x);
     p=whaleSurface(x,side*acos(c));
     p.y+=.009*(g-.5);
     a=(.16+.2*pow(u,3.))*facing(side);heat=.6;
   }else if(r<.967){
     // Dark pupil surrounded by an amber ring, clearly visible in profile.
     vec3 base=whaleSurface(.284,side*1.873);
     float phi=u*TAU;
     float d=.028+.004*pow(g,3.);
     p=base+vec3(d*cos(phi),d*.76*sin(phi),.009*side);
     a=.568+.26*cos(phi);heat=1.;
     if(g<.12){p=base+vec3(.013,.008,.011*side)+globe(th,2.*u-1.)*.006;a=.26;heat=.09;}
        a*=facing(side);
   }else if(r<.982){
     float q=.585+.145*u;
     p=whaleSurface(q,.0);
     float lift=.22*pow(sin(u*PI),2.2)*g;
     p+=vec3(-.85*lift,lift,si*.027*(1.-g));
     heat=.1;a=.57;
   }else{
     float strand=floor(17.*g);
     float b=hash11(strand+63.);
     float x=.048+.94*u;
     float phi=side*(.15+.25*b+.16*sin(x*4.+b*12.));
     p=whaleSurface(x,phi);
     p+=vec3(-.51*u,.042+.09*sin(T*1.05+strand*.82+u*4.)+.14*b*u,side*.125*b)*u;
     heat=.04;a=.092*(1.-u);
   }
   p.x+=.236;p.y+=.182;
   p.xy=rot(.094+.051*cos(.52*T))*p.xy;
   return Sample(p,heat,a);
 }
 vec3 spine(float t){
   // Joined cubic arcs. Z bends back through the loops to give the dance real depth.
   vec3 a=vec3(1.33,.573,.184),b=vec3(.61,-.38,-.18),c=vec3(-.153,-.078,.084);
   vec3 d=vec3(-.983,.29,.072),e=vec3(-1.567,-.312,-.084),f=vec3(-2.084,.24,.148);
   float v=5.*t;
   vec3 p;
   if(v<1.)p=bez(a,vec3(.953,.591,.113),vec3(.864,-.137,-.095),b,v);
   else if(v<2.)p=bez(b,vec3(.301,-.69,-.25),vec3(.067,-.713,-.113),c,v-1.);
   else if(v<3.)p=bez(c,vec3(-.374,.558,.29),vec3(-.647,.701,.31),d,v-2.);
   else if(v<4.)p=bez(d,vec3(-1.276,-.121,-.159),vec3(-1.245,-.359,-.199),e,v-3.);
   else p=bez(e,vec3(-1.881,-.265,.05),vec3(-1.92,.116,.25),f,v-4.);
   float phase=1.32*T-8.91*t;
   return p+vec3(.084*sin(phase+.52),.11*sin(phase)+.042*sin(.48*T+t*16.),.162*cos(T*.79-10.*t));
 }
 vec3 headLocal(vec3 p){
   p.xy=rot(-.109+.082*sin(T+.15))*p.xy;
   p.xz=rot(.083*cos(T*.82)-.027)*p.xz;
   return spine(0.)+p;
 }
 mat3 triad(float b){
   vec3 axis=normalize(spine(b-.0007)-spine(b+.0007));
   vec3 up=normalize(vec3(-axis.y,axis.x,0.));
   return mat3(axis,up,cross(axis,up));
 }
 float girth(float b){return (.151+.035*sin(PI*b))*pow(max(.003,1.-b),.59)+.008;}
 vec3 snout(float t){
   float y=.018+.035*cos(5.83*t+.79);
   float taper=sqrt(max(.001,1.-pow(t,8.)));
   return vec3(y+.031*t*t,(.106-.051*t+.033*pow(t,7.))*taper,(.145-.051*t)*taper);
 }
 vec3 jaw(float t){
   return vec3(-.096-.079*t-.038*sin(PI*t)+.022*sin(T*2.15)*t, .052-.018*t,.09-.041*t)*vec3(1.,vec2(sqrt(max(.0,1.-pow(t,11.)))));
 }
 Sample dragon(vec4 z){
   float u=z.x, v=z.y, r=z.z, g=z.w;
   float th=v*TAU,co=cos(th),si=sin(th),s=flip(si);
   float a=.5,h=.12;
   vec3 p;
   if(r<.425){
     float w=girth(u);
     float rings=.5+.5*cos(th*16.);
     float band=cos(292.*u+.92*sin(u*16.)+3.1*rings);
     float scaleLight=pow(sat(.5+.5*band),8.);
     float ridge=pow(sat(.5+.5*cos(18.*th)),6.);
     float size=w*(1.+.057*band+.012*ridge);
     p=spine(u)+triad(u)*vec3(0.,co*size,si*size);
     float belly=1.-smoothstep(-.71,-.38,co);
     a=.086+1.36*scaleLight+.13*ridge+.32*pow(co*.5+.5,7.);
     a+=.71*pow(sat(.5+.5*cos(15.*th+1.16*sin(33.*u))),21.);
     h=.0+.55*belly+.062*scaleLight;
     a*=(.41+.74*sqrt(1.-u))*(.56+.44*facing(s));
     a+=belly*.38*pow(sat(.5+.5*cos(295.*u)),8.);
   }else if(r<.516){
     // Thirty-nine satin dorsal fins, each with a curved leading spine.
     float b=(floor(u*39.)+.2)/39.;
     float k=fract(u*39.),w=girth(b);
     float height=.098+.034*sin(161.*b+T);
     p=spine(b)+triad(b)*vec3(-(.111+.045*sin(T*1.8-b*22.))*v-.087*k*(1.-v),w*(.79+8.8*height*pow(v,1.35)),.021*co*(1.-v)+.037*v*sin(11.*b+T));
     a=.21+.38*pow(1.-k,6.)+.25*g;h=.71+.21*v;
   }else if(r<.619){
     // Brow, muzzle, hinged jaw, nostrils, and curved teeth. Symmetric from the back.
     float q=(r-.516)/.103;
     vec3 n=globe(th,u*2.-1.);
     if(q<.445){
       p=n*vec3(.229,.185,.188)+vec3(.045,.012,0.);
       p.x+=.028*n.y*n.y;
       a=.238+.34*pow(1.-abs(n.z),6.);
       h=.02+.39*pow(sat(-n.y),3.);
     }else if(q<.70){
       vec3 m=snout(u);
       p=vec3(.094+.499*u,m.x+co*m.y,si*m.z);
       a=.231+.39*pow(sat(-co),5.)+.31*pow(sat(co),7.);
       h=.116+.38*pow(abs(co),5.);
     }else if(q<.855){
       vec3 m=jaw(u);
       p=vec3(.083+.461*u,m.x+co*m.y,si*m.z);
       h=.212+.26*pow(abs(co),4.);a=.235+.58*pow(sat(co),6.);
     }else if(q<.914){
       p=vec3(.514,.089,0.)+n*vec3(.077,.059,.102);
       h=.26;a=.251;
     }else{
       bool upper=g>.312;
       float ix=floor(abs(2.*v-1.)*5.);
       float x=.247+.053*ix+(upper?.0:.021);
       vec3 m=upper?snout((x-.094)/.499):jaw((x-.083)/.461);
       float over=upper?1.:-1.;
       float lengthT=ix>3.5&&upper?.081:.047-.003*ix;
       float phi=TAU*(q-.914)/.086;
       p=vec3(x-.032*pow(u,2.),m.x-over*(.58*m.y+lengthT*u),s*.53*m.z);
       p+=vec3(.017*cos(phi),.0,.018*sin(phi))*(1.-u);
       h=.72;a=.318*(1.-.21*u);
     }
     p=headLocal(p);a*=.67+.33*facing(s);
   }else if(r<.664){
     float q=(r-.619)/.045;
     if(q<.31){
       float theta=u*TAU;
       p=vec3(.196,.04,s*.159)+vec3(.055*cos(theta),.028*sin(theta)-.021*cos(theta),s*.016)*(.86+.14*g);
       h=1.;a=.59*facing(s);
       if(g<.22){p=vec3(.21,.041,s*.177)+.011*globe(TAU*u,2.*g/.22-1.);h=.13;a=.39*facing(s);}
     }else if(q<.826){
       p=bez(vec3(.256,.064,.11*s),vec3(.213,.112,.159*s),vec3(.102,.145,.187*s),vec3(-.085,.244,.24*s),u);
       p+=vec3(0.,.029*co,.019*si)*(1.-u);
       h=.77;a=.28*(.32+.68*facing(s));
     }else{
       p=vec3(.55,.086,.084*s)+vec3(.018*cos(u*TAU),.01*sin(u*TAU),.0);
       h=.92;a=.24*facing(s);
     }
     p=headLocal(p);
   }else if(r<.71){
     // The tines branch from a long, ridged shaft on either temple.
     float stem=1.;
     if(g<.49){
       p=bez(vec3(.013,.134,.085*s),vec3(-.134,.323,.14*s),vec3(-.42,.223,.26*s),vec3(-.714,.503,.291*s),u);
     }else if(g<.69){p=bez(vec3(-.224,.286,s*.16),vec3(-.30,.331,s*.17),vec3(-.296,.47,s*.14),vec3(-.369,.551,s*.123),u);stem=.67;}
     else if(g<.83){p=bez(vec3(-.418,.345,s*.221),vec3(-.48,.391,s*.231),vec3(-.456,.453,s*.244),vec3(-.526,.507,s*.24),u);stem=.62;}
     else {p=bez(vec3(-.09,.211,s*.127),vec3(-.124,.239,s*.125),vec3(-.092,.324,s*.18),vec3(-.146,.408,s*.212),u);stem=.58;}
     p+=vec3(.023*si,.026*co,.016*sin(21.*u))*(1.-u)*stem;
     a=.46*stem*(.74+.39*facing(s));h=.85+.15*u;
     p=headLocal(p);
   }else if(r<.808){
     // Distinct wind-blown locks. Individual strands have the same anchor for the whole motion.
     float j=floor(g*34.);
     float d=hash11(j+21.);
     float theta=TAU*(j+.08*si)/34.;
     float y=cos(theta),b=sin(theta),k=.78+.265*sin(j*117.);
     float ext=.21+.196*d+.048*sin(j*17.);
     p=vec3(.059-u*(.68+.43*d),.034+y*(.174+u*ext),b*(.179+u*(.19+.16*k)));
     p.y+=u*(.116+.117*sin(8.6*u+2.*T+j*.55))+.032*si*(1.-u);
     p.z+=.031*(1.-u)*co+.094*sin(u*7.+T+j*.78)*u;
     p.x-=.062*y*sin(1.5*T-j+u*3.);
     h=.23+.75*smoothstep(-.43,.39,y);a=(.64-.45*u)*k;
     p=headLocal(p);
   }else if(r<.86){
     if(g>.41){
       p=bez(vec3(.49,.073,.086*s),vec3(1.132,.31-.347*s,.207*s),vec3(.714,-.972+.174*s,.47*s),vec3(-.161,-.413+s*.084+.068*sin(T),.471*s),u);
       p.y+=u*(.069*sin(9.*u+T*.994+s*1.19)+.103*cos(T*1.37+3.*u+.641*s));
       p+=vec3(.009*co,.009*si,.003*g)*(1.-.64*u);
       a=.246+.139*(1.-u);h=.97;
     }else{
       float j=floor(g*31.);
       p=vec3(.311-.387*u+.079*sin(4.*u)-.084*cos(j)*u,-.143-u*(.242+.069*cos(j))+.067*sin(8.*u+.73*T+j*.41)*u,.077*si+.069*s*u);
       p.x+=.061*u*sin(6.11*u+T*1.573+j*.614);
       p.y+=.041*u*cos(12.04*u+T*1.58);
       p.y+=.022*sin(th*3.);
       if(g<.158){
        p.x+=.08;p.y+=.071*sin(3.6*u);
       }
       a=.24*(1.-.923*u);h=.89;
     }
     p=headLocal(p);
   }else if(r<.961){
     // Four distinct legs. The forearm crooks under the shoulder. Each foot has four hooked claws.
     bool hind=r>.913;
     float k=sin(1.28*T-.76*s+(hind?1.:0.));
     vec3 origin=spine((hind?.563:.147)+.015*s);
     float z0=(hind?.101:.118)*s;
     vec3 root=origin+vec3(0.,-.026,z0);
     vec3 elbow=root+(hind?vec3(.141+.037*k,-.231-.091*s,.178*s):vec3(-.139+.111*k,-.274-.142*s,.212*s));
     vec3 wrist=elbow+(hind?vec3(-.221+.068*k,-.201-.061*k,.066*s):vec3(.32+.111*k,-.143+.065*k,.094*s));
     vec3 palm=wrist+(hind?vec3(.136,-.102+.065*k,.045*s):vec3(.169,.098+.066*k,.043*s));
     float bend=sin(u*PI);
     vec3 v0=globe(th,2.*g-1.);
     float q=hind?(r-.913)/.048:(r-.86)/.053;
     if(q<.344){
       p=mix(root,elbow,u)+v0*(.081-.037*u+.024*bend)+vec3(.047*bend,.019*bend,.016*bend*s);
       a=.596;h=.12;
     }else if(q<.618){
       p=mix(elbow,wrist,u)+v0*(.049-.02*u+.016*bend);
       p.y-=.053*bend;p.z+=.047*s*bend;
       h=.21+.23*pow(sat(.5+.5*sin(31.*u)),6.);a=.53+.13*bend;
     }else if(q<.72){
       p=mix(wrist,palm,u)+v0*.039;
       h=.33;a=.81;
     }else{
       float digit=floor(g*4.);
       float theta=(digit-1.5)*.619+(hind?-.148:.16);
       vec3 toe=vec3(.173*cos(theta),.204*sin(theta),.105*cos(digit*1.3)*s);
       p=palm+u*toe+.024*(1.-u)*globe(th,2.*fract(4.*g)-1.);
       p.y+=.035*bend-.026*u*u;
       p.x-=.061*pow(u,5.);p.y-=.036*pow(u,6.);
       h=.41+.59*u;a=.83;
     }
     a*=.85+.43*facing(s);
   }else{
     // Multiple streamers extend the taper in the direction of travel.
     float j=floor(g*14.);
     float phi=j*2.399963;
     p=spine(1.)+vec3(-u*(.258+.169*cos(phi))-.136*sin(2.9*u),u*(.37+.16*sin(phi))+.133*sin(T*1.56+u*6.+j*.44)*u,.135*u*cos(phi));
     p+=.029*(1.-u)*globe(th,2.*fract(g*16.)-1.);
     h=.28+.67*g;a=.58*(1.-.79*u);
   }
   p.y-=.097;p.x+=.061;
   return Sample(p,h,a);
 }
`;

function make(s,ctx){
 const {pos,size,facing,code}=imperialCity(),M=Bay.mesh();
 M.box([0,0,0],1,1,1);const box=M.upload(s.gl);
 [pos,size,facing,code].forEach((v,i)=>ctx.attr(box.vao,5+i,new Float32Array(v),i===3?4:3,1));
 const castle=s.solid(box,`
   float time=T*.19;
   float station=119.9,u=river(station)-4.367;
   float scale=1.179;
   mat3 frame=coordinates(station,u);
   vec3 center=locate(frame,station,u,5.441+.147*sin(time*3.));
   vec3 b=block;
   float k=floor(finishCode.x+.007);
   float spin=k==6.?.261*T:k==7.?-.307*T:k==8.?.372*T:0.;
   mat3 orient=around(yy,time*.542+spin);
   mat3 q=around(yy,angles.x)*around(xx,angles.y)*around(zz,angles.z);
   p=center+frame*orient*(b+q*(A*extent))*scale;
   n=frame*orient*q*n;
   info=finishCode;extra=vec4(b,0.);
 `,`
   float k=floor(info.x+.01),noise=info.y;
   vec3 base=vec3(.734,.532,.323);
   vec3 spec=vec3(.086);
   float rough=.36;
   if(k==1.){base=vec3(.086,.057,.036);spec=vec3(.438,.263,.136);}
   if(k==2.){base=vec3(.725,.333,.052);spec=vec3(.834,.534,.142);rough=.231;}
   if(k==3.){base=vec3(.974,.469,.036);}
   if(k==4.)base=vec3(.031,.031,.051);
   if(k==5.){base=vec3(.301,.019,.006);spec=vec3(.411,.129,.038);}
   float tooth=fract(info.x);
   if(k>=6.){
      base=tooth>.14&&tooth<.36?vec3(.024,.054,.131):vec3(.532,.267,.083);
      spec=vec3(.967,.441,.163);rough=.219;
   }
   float edge=max(lines(st.x,.079),lines(st.y,.072));
   float glaze=vl(wp*44.)*.282+vl(wp*197.3)*.131;
   base*=.806+glaze;
   if(extra.y<-.39&&k<5.&&k!=3.){
      base*=.84-.32*sm(.021,.294,st.y);
      float keyline=lines(st.x,.117)*.62+lines(st.y*4.,.047)*.526;
      base=mix(base,vec3(.431,.211,.046),sat(keyline)*(.43+.136*noise));
      spec+=vec3(.227,.126,.074)*keyline;
   }
   if(k==0.)base*=1.-.317*edge;
   float oc=shadow(wp+.009*N,.000146);
   float glint=pwr(1.-abs(dot(N,V)),3.);
   float day=sat(dot(N,lightDir));
   vec3 solar=normalize(vec3(.174,-1.,.611));
   vec3 bright=normalize(vec3(.811,-.13,-.73));
   vec3 sky=vec3(.47,.631,.874);
   col=base*(1.18*sat(dot(N,solar))*vec3(1.,.793,.36)+(.157+.256*info.w)*sky+sunlight(wp)*day*.71*oc);
   col+=specular(N,V,bright,rough,spec)*vec3(1.194,.691,.173)+specular(N,V,lightDir,rough,spec)*sunlight(wp)*oc;
   col+=spec*glint*.25;
   if(k==2.)col+=vec3(.19,.034,.003);
   if(k==3.)col+=vec3(5.019,1.576,.128)*(.592+.176*sin(info.z*11.+T))*(.73+.337*sm(.24,.46,st.y));
   if(k>=6.)col+=vec3(1.711,.769,.184)*(.211+1.263*sm(.684,.731,tooth)+.581*edge);
   if(k<3.&&extra.y<-.371){
      float cell=sm(.149,.0,abs(st.x-.5))*sm(.73,.34,abs(st.y-.517));
      col+=vec3(.463,.151,.029)*cell*sm(.29,.937,noise)*.716;
      col+=vec3(.386,.171,.041)*edge*.24;
   }
   col=vapor(col,wp,V);
 `,{name:'天上城',v:`
   layout(location=5) in vec3 block;
   layout(location=6) in vec3 extent;
   layout(location=7) in vec3 angles;
   layout(location=8) in vec4 finishCode;
 `});
 // Reuse the exact parametrisation of each constellation to give the inner
 // volume a skin. Points on the far side are now hidden by the near surface.
 const core=Bay.mesh();
 for(const [part,u,v] of [[1,236,112],[2,61,82],[3,56,66],[4,234,52],[5,52,44],[6,51,28],[7,39,20]]){
    core.tag(part);
    if(part===2||part===3){
       // Never connect a triangle across the caudal cleft or between the
       // two pectoral fins. Both chart edges approach .5 independently.
       for(let l=0;l<2;l++)core.grid(u,v/2,(x,y)=>[x,.00001+l*.5+.49998*y,0])
    }else core.grid(u,v,(x,y)=>[x,y,0])
 }
 const spirit=s.solid(core,`
   float u=A.x,v=A.y,a=v*TAU;
   bool fin=H.x<3.5;
   vec3 head;
   if(fin){
     if(H.x<1.5){
        vec3 surface=whaleSurface(u,a),line=tailLine(u);
        head=mix(line,surface,.982);
        head.x+=.236;head.y+=.182;
        head.xy=rot(.094+.051*cos(.52*T))*head.xy;
     }else{
        bool fluke=H.x<2.5;
        vec4 sampleAt=vec4(u,v,fluke?.671:.824,.5);
        head=whale(sampleAt).p;
        // The two lobes meet at the centreline only at the narrow peduncle.
        if(!fluke){
          float side=v<.5?1.:-1.;
          head.z-=side*.013;
        }
     }
   }else{
     if(H.x<4.5){
        float g=girth(u)*.923;
        head=spine(u)+triad(u)*vec3(0.,cos(a)*g,sin(a)*g);
     }else if(H.x<5.5){
        vec3 n=globe(a,u*2.-1.);
        head=n*vec3(.216,.175,.174)+vec3(.045,.012,0.);
        head.x+=.028*n.y*n.y;head=headLocal(head);
     }else{
        bool upper=H.x<6.5;
        vec3 h=upper?snout(u):jaw(u);
        head=headLocal(vec3(upper?.094+.499*u:.083+.461*u,h.x+cos(a)*h.y*.921,sin(a)*h.z*.923));
     }
     head.y-=.097;head.x+=.061;
   }
   float scale=fin?2.18:2.36;
   float station=fin?61.814:152.474;
   float u0=river(station)+(fin?-.285:.219);
   mat3 frame=coordinates(station,u0);
   float alt=fin?5.219:5.35;
   vec3 o=locate(frame,station,u0,alt+.235*sin(T*.74));
   mat3 twirl=around(yy,fin?.043:.19);
   p=o+frame*twirl*(scale*vec3(-head.x,head.y,-head.z));
   extra=vec4(head,0.);
   n=frame[1];
 `,`

   vec3 normal=faceN(wp,V);
   float tilt=sat(dot(normal,N));
   float edge=pwr(1.-sat(dot(normal,V)),1.96);
   float w=f3(extra.xyz*31.16);
   float spot=vl(extra.xyz*88.19);
   float moire=sin(dot(extra.xyz,vec3(31.417,67.31,-12.734))+w*5.31+T*1.617);
   float halo=sm(.41,.741,w*.76+.33*spot);
   float scale=.213+.53*w+.163*moire;
   vec3 deep=mix(vec3(.003,.011,.049),vec3(.008,.067,.163),halo);
   vec3 rim=mix(vec3(.061,.383,.627),vec3(.231,.461,.516),tilt);
   if(info.x<1.5){
      float angle=st.y*TAU;
      float c=cos(angle);
      float l=.083-.344*sm(.0,.31,st.x);
      float cut=sm(.041,.0,abs(c-l))*sm(.39,.159,st.x);
      float chin=sm(-.12,-.461,c)*sm(.61,.261,st.x);
      float pleat=pwr(.5+.5*sin(49.*angle+.24*sin(42.*st.x)),6.)*chin;
      vec3 under=mix(vec3(.027,.059,.093),vec3(.163,.224,.284),w);
      deep=mix(deep,under,chin);
      deep+=vec3(.393,.166,.04)*pleat;
      deep*=1.-.91*cut;
      
      float atlas=length(vec2((st.x-.284)*1.318,(c+.298)*.133));
      float pupil=sm(.019,.007,atlas);
      deep=mix(deep,vec3(.244,.077,.018),sm(.021,.009,atlas));
      deep*=1.-.97*pupil;
      edge*=1.-pupil;
   }
   if(info.x==4.){
      vec2 g=vec2(st.x*96.,st.y*16.);
      g.x+=.5*mod(floor(g.y),2.);
      vec2 b=fract(g)-.5;
      float ring=sm(.132,.031,abs(length(b*vec2(1.,.83))-.38));
      deep+=vec3(.087,.291,.349)*ring*(.367+.721*halo);
      deep*=.51+.491*w;
   }
   col=deep*scale+rim*(.37+.83*halo)*edge;
   col+=vec3(.038,.099,.146)*tilt*sm(.7,.94,spot);
   col+=specular(normal,V,ld,.381,vec3(.031,.071,.096))*.673;
   col=vapor(col,wp,V);
 `,{v:shapes,name:'星尘内层'});
 const creatures=s.points(396000,`
   uint seed=uint(gl_VertexID)+1712u;
   vec4 w=vec4(rand(seed),rand(seed),rand(seed),rand(seed));
   bool fin=(gl_VertexID<187000);
   Sample part;if(fin)part=whale(w);else part=dragon(w);
   float scale=fin?2.18:2.36;
   float station=fin?61.814:152.474;
   float u=river(station)+(fin?-.285:.219);
   mat3 frame=coordinates(station,u);
   float alt=fin?5.219:5.35;
   vec3 o=locate(frame,station,u,alt+.235*sin(T*.74));
   mat3 twirl=around(yy,fin?.043:.19);
   vec3 pt=vec3(-part.p.x,part.p.y,-part.p.z);
   p=o+frame*twirl*(scale*pt);
   float dist=max(.01,dot(p-eye,cam[2]));
   float drop=R.y*fl*.0216/dist;
   gl_PointSize=clamp(drop*(.537+.267*part.value+.267*w.w),1.,24.);
   info=vec4(part.heat,part.value,fin?1.:0.,sm(.0,.911,drop));
   extra=w;
 `,`
   float d=length(gl_PointCoord-.5);
   vec3 v=mix(vec3(.033,.193,.536),vec3(.341,.792,1.17),sm(.116,.435,info.x));
   vec3 c=mix(v,vec3(1.54,.677,.141),sm(.462,.73,info.x));
   col=c*clamp(.366+info.y*1.394,.093,3.1);
   if(info.z>.5){
      float p=sm(.3,.97,info.y)*(.31+.639*extra.w);
      col+=vec3(.121,.166,.174)*p;
      float tip=sm(.641,.77,extra.z)*sm(.844,.754,extra.z);
      float throat=sm(.261,.69,info.x);
      float flash=sm(.463,.816,sin(8.631*extra.x+T*.71));
      col=mix(col,col*vec3(1.514,.917,.731),.66*throat+.236*flash);
      col+=vec3(.943,.464,.077)*tip*sm(.467,.981,extra.x)*p;
   }
   alpha=(1.-sm(.061,.49,d))*.89*info.w;
 `,{v:shapes,name:'星尘长鲸与游龙'});
 // Small drifting constellations in the slipstream. Each ribbon starts
 // on a sampled fluke or shoulder. Only the detached dust is in free flight.
 const stream=s.points(42870,`
    uint seed=uint(gl_VertexID)+114191u;
    vec4 v=vec4(rand(seed),rand(seed),rand(seed),rand(seed));
    bool fin=gl_VertexID<24760;
    float strand=floor(v.y*31.);
    float time=fract(v.x+T*(.213+.112*hash11(strand+11.4)));
    float side=v.w<.5?-1.:1.;
    float sp=hash11(strand+5.618);
    float clump=hash11(strand+441.);
    float jitter=fract(v.y*31.)-.5;
    float radiant=.0;
    vec3 h;
    if(fin){
       float tip=.67+.304*sp,th=.5+.49*side*tip;
       float u=sp<.237?.98-.03*clump:.17+.661*clump;
       h=whale(vec4(u,th,.713,v.z)).p;
       if(v.z<.36){
         h=whale(vec4(.064+.463*sp,.05+side*(.133+.066*clump),.361,.591)).p;
       }else if(v.z<.51){
         h=whale(vec4(.71+.256*sp,.5+side*.489,.83,.567)).p;
       }
       float wake=3.46*time+T*.721+strand*.431;
       float f=time*(.493+.876*clump);
       h+=vec3(-time*(1.412+.776*sp),.181*sin(wake)+.213*side*time,-.172*side*cos(wake))*vec3(1.,f,f);
       float vortex=8.731*time+.764*T+1.841*side;
       float inward=sp-.643;
       h.z+=f*(.342*cos(vortex)+.251*inward+.091*side);
       h.y+=time*(.384*sin(vortex)+.244*cos(wake)*side+.273*inward);
       h.x+=.146*time*sin(11.831*time+T*.631+1.46*inward);
       radiant=sm(.53,.99,sp)*.86;
    }else{
       float q=(.081+.433*sp)*.51+.636*time;
       q=min(.99,q);
       float phi=1.57+strand*2.399963+.271*sin(T+time*15.+v.w*3.);
       float wing=sin(phi);
       float growth=(.063+.314*sp)*pow(time,.71);
       float radius=girth(q)+growth;
       h=spine(q)+triad(q)*vec3(-.083*time,cos(phi)*radius,sin(phi)*radius);
       h+=vec3(.061,-.097,.0);
       radiant=sat(.54+.414*wing);
    }
    float grain=fract(v.z*8.173);
    float cloud=.004+.31*sq(grain)*sq(time)+.062*sq(time);
    h+=globe(6.28*v.w,2.*fract(v.z*17.1)-1.)*(cloud+.183*sq(jitter)*time);
    float station=fin?61.814:152.474;
    float u=river(station)+(fin?-.285:.219);
    mat3 frame=coordinates(station,u);
    float alt=fin?5.219:5.35;
    vec3 o=locate(frame,station,u,alt+.235*sin(T*.74));
    mat3 twirl=around(yy,fin?.043:.19);
    p=o+frame*twirl*((fin?2.18:2.36)*vec3(-h.x,h.y,-h.z));
    float depth=max(.041,dot(p-eye,cam[2]));
    float drop=R.y*fl*(.0041+.014*grain*grain)/depth;
    gl_PointSize=clamp(.817+.883*drop,1.,10.);
    info=vec4(time,sp,grain,radiant);
    extra=vec4(sat(drop),v.w,clump,fin?1.:0.);
 `,`
    float d=length(gl_PointCoord-.5);
    float t=info.x;
    float pulse=.537+.417*sq(sin(T*1.716+info.z*143.21));
    float glow=sm(.0,.143,t)*sm(1.,.132,t);
    vec3 ice=mix(vec3(.031,.246,.729),vec3(.193,.721,1.723),info.y);
    col=mix(ice,vec3(1.789,.733,.146),sm(.579,.814,info.w))*(.474+.941*info.z);
    alpha=extra.x*glow*pulse*sm(.493,.139,d)*(.396+.366*extra.w);
 `,{v:shapes,name:'星潮 · 鳍迹'});
 return {spirit,castle:u=>castle(u,pos.length/3),creatures:u=>{creatures(u);stream(u)},parts:pos.length/3}
}
return {make,imperialCity};
})();
