/* Unbounded · the back of this atlas is its front. */
'use strict';
const Moebius=(()=>{
 const {cos,sin,PI,tau,rand,pol,mesh,add,sub,mul,mad,mix,lerp,sat,smooth,ry,unit,cross,dot,basis,ax,X,Y,Z,O}=Bay;
 const {max,min,abs,pow,sqrt,exp,floor,atan2}=Math;
 const radius=34.,width=12.4,depth=.946,period=radius*tau*2.;
 const sun=[43.3,15.613,-106.7], from=unit([21.23,0,-12.56]),right=unit(cross(Y,from)),cosmos=[right,Y,from];
 const inertial=p=>ax(O,cosmos,p);
 const delta=(s,x=0)=>s-x-period*Math.round((s-x)/period);
 const turn=a=>.5*a-.341*sin(a);
 const axis=a=>[48.*cos(a),13.5*pow(sin(a),3),22.*sin(2.*a)];
 const rime=(s)=>.81*sin(s/radius*3.5)+1.037*sin(s/radius*6)+.42*sin(s/radius*13.);
 function basisAt(s,u=0){
   const a=s/radius,f=turn(a),along=unit([-48.*sin(a),40.5*pow(sin(a),2.)*cos(a),44.*cos(2.*a)]);
   const x=unit(cross(Y,along)),up=cross(along,x);
   const sideways=add(mul(x,cos(f)),mul(up,sin(f)));
   const normal=unit(cross(along,sideways));
   return [sideways,normal,along];
 }
 function here(s,h=0,u=0){
   const a=s/radius,[x,y,z]=basisAt(s,u);
   return add(add(axis(a),mul(x,u*.88)),mul(y,depth+h))
 }
 // Inverse chart for the five flotation samples. Find the local coordinates
 // of a point of the hull on the curved, displaced sea. The spectrum below
 // is the same as the one used when tessellating the waves.
 const wakeWaves=[[0.0221,0.729,3.71,1.2],[0.0127,5.4,-1.427,1.88],[0.0116,2.73,5.69,2.19],[0.0061,7.93,4.98,3.15],[0.0033,-14.57,23.94,4.17],[0.0028,17.68,9.57,3.81],[0.0011,24.627,-32.75,5.882]];
 function shipPosition(t,flow=t){
    // A broad turn into the fairway before the land drops out of frame.
    const station=v=>.198*(8.-v)*34/44;
    const fairway=v=>here(station(v),0,rime(station(v)));
    const weightAt=v=>smooth(14.86,32.93,v);
    const travel=v=>lerp([48.+.037*(v-8.),0,.198*(8.-v)],fairway(v),weightAt(v));
    const [x,,z]=travel(t),motion=sub(travel(t+.012),travel(t-.012));
    const angle=atan2(-motion[0],-motion[2]);
    const yaw=angle-.052273+.112*sin(flow*.46)+.019*cos(flow*.817);
    const weight=(side,forward)=>{
       const xp=x+cos(yaw)*side+sin(yaw)*forward;
       const zp=z-sin(yaw)*side+cos(yaw)*forward;
       let s=zp*34/44,u=(xp-48.)/.88;
       let h,y;
       for(let j=0;j<4;j++){
          const v=smooth(width,width-.48,abs(u))*smooth(26.,4.,abs(s));
          h=0.;
          for(const [amp,k,l,w] of wakeWaves)h+=v*amp*sin(s*k+u*l+w*flow);
          const sea=here(s,h,u);
          y=sea[1];u+=(xp-sea[0])/.88;s+=(zp-sea[2])*34/44;
       }
       return y
    };
    const center=weight(0,0),fore=weight(0,-.337),aft=weight(0,.337);
    const port=weight(-.119,0),starboard=weight(.119,0);
    const height=(center*.278+(fore+aft)*.224+(port+starboard)*.137);
    const pitch=.852*atan2(fore-aft,.674)+.008*sin(flow*2.043);
    const bank=.689*atan2(starboard-port,.238)+.017*sin(flow*1.39);
    // Re-project the keel on the chart. Both ends of the light path use
    // this same coordinate, even as the boat sails through the meridian.
    let ss=z*34/44,uu=(x-48.)/.88;
    for(let j=0;j<9;j++){
       const v=here(ss,0,uu);uu+=(x-v[0])/.88;ss+=(z-v[2])*34/44;
    }
    const ds=.008,track=sub(here(ss+ds,0,rime(ss+ds)+uu-rime(ss)),here(ss-ds,0,rime(ss-ds)+uu-rime(ss)));
    const lateral=basisAt(ss)[0];
    const err=-(track[0]*motion[2]-track[2]*motion[0])/(lateral[0]*motion[2]-lateral[2]*motion[0])/(1.76*ds);
    return {eu:[x,height-.011,z,yaw],du:[pitch,bank,fore,aft],keel:[ss,uu,err,angle]}
 }
 function biomes(){
  const seed=rand(3567913),noise=new Float32Array(512*512);
  for(let i=0;i<noise.length;i++)noise[i]=seed();
  function val(x,y){
    let xi=floor(x),yi=floor(y),sx=x-xi,sy=y-yi;
    sx*=sx*(3.-2.*sx);sy*=sy*(3.-2.*sy);
    const a=(xi&511),b=(xi+1)&511,c=(yi&511)*512,d=((yi+1)&511)*512;
    return mix(mix(noise[c+a],noise[c+b],sx),mix(noise[d+a],noise[d+b],sx),sy);
  }
  function plains(u,v){
    return .515*val(u,v)+.253*val(v*2.+12.43,u*2.05)+.127*val(u*4.1,v*4.13)+.064*val(v*8.25,u*8.246)+.041*val(u*16.43,v*16.401)
  }
  function ridge(x,y){
    let d=0.,p=.459,a=.0;
    for(let i=0;i<6;i++){
      let v=1.-abs(2.*val(x,y)-1.);
      d+=v*v*p*(.64+.41*a);
      const xx=x*1.742-y*1.096-47.73;
      y=x*1.096+y*1.742+6.4;x=xx;
      p*=.583;a=v;
    }
    return d;
  }
  // A continuous navigable channel, with bays, ice shelves and nested ridges along its banks.
  function landAt(s,u){
    const x=s*.122,y=u*.182;
    const bend=plains(x*.53,y*.67)-.5;
    const curl=plains(x*.94+1.23,y*.773+28.2)-.5;
    const k=plains(x+.72*curl,y+3.6*bend);
    const side=u-rime(s);
    const wet=plains(x*.36-.119,u*.08+1.47);
    const slope=ridge(x*1.37+1.2*bend,y*1.07+.986*curl);
    let drift=abs(side)-3.727+2.37*(k-.5)+4.18*(wet-.5)+bend*3.9+curl*1.104;
    drift+=.61*cos(3.5*s/radius+1.458)+1.25*sin(6.*s/radius-2.);
    drift+=sin(x*.586+u*.51-.6)*1.4;
    let rise=smooth(-1.8,4.22,drift);
    let roll=smooth(1.,6.86,abs(side));
    const shelf=.821+3.61*pow(max(.005,k),1.68);
    let peak=.57*slope+1.61*pow(slope,1.4);
    let h=rise*(.26+peak*shelf+1.71*max(0.,wet-.52))-.211;
    const steep=smooth(.31,.64,k+.116*bend);
    h+=1.66*rise*roll*steep*pow(slope,.58);
    h-=smooth(10.03,width,abs(u))*5.07;
    h=mix(-.516,h,smooth(1.172,2.44,abs(side)));
    const lane=1.-smooth(0.,27.,abs(s));
    const banks=(.274+.726*smooth(-8.,15.,abs(s)))*(.76+.24*cos(s*.181-.13*u));
    const relief=.157+.889*sat(.48+.63*cos(.133*s+u*.401+.63)+.28*sin(.637*s));
    const rugged=1.-.354*smooth(.29,1.63,h);
    h*=mix(1.,.17+.762*relief,smooth(.01,.43,h));
    h+=.189*smooth(-.04,.413,h)*cos(.58*s-u*.843);
    h*=1.-.43*smooth(.83,3.82,h)*(1.-relief);
    h*=1.-.36*lane;
    h=min(5.1,h);
    h-=smooth(-.016,-.18,h)*(.291+.236*wet);
    const island=exp(-.44*((s+11.1)*(s+11.1)+(u-4.97)*(u-4.97)));
    h=max(h,island*1.053-.564);
    let cap=exp(-1.17*(pow(delta(s,period/2),2)+pow(u-1.07,2)));h=max(h,cap*.982-.52);
    let temp=sin(.0471*s+.707)+.55*cos(s*.08432-.254)+.13*u;
    let grass=sat(.16+1.38*(plains(.415*x-.781,.42*y)-.21));
    return [h,k,wet,temp,grass,slope];
  }
  const nx=2368,ny=176;
  const A=new Float32Array((nx+1)*(ny+1)*6);
  const offset=(i,j)=>6*(i*(ny+1)+j);
  for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
    const x=(i/nx-.5)*period,u=(j/ny*2.-1.)*width;
    let q=landAt(x,u);
    if(i>=nx-32){
     let b=landAt(x-period,u),mixing=smooth(nx-32,nx,i);
     q=q.map((v,n)=>mix(v,b[n],mixing))
    }
    A.set(q,offset(i,j));
  }
  function look(s,u,n=0){
    const fi=(delta(s)/period+.5)*nx,fj=sat(.5*u/width+.5)*ny,i=floor(fi),j=floor(fj);
    const idx=offset(i,j)+n,next=offset(min(nx,i+1),j)+n;
    return mix(mix(A[idx],A[idx+(j<ny?6:0)],fj-j),mix(A[next],A[next+(j<ny?6:0)],fj-j),fi-i)
  }
  // Refine individual flanks above the tree line. The extra two edge
  // vertices belong to both neighbouring faces, even where density changes.
  // Do not perturb the low estuaries where ships and bridges are registered.
  function ground(g){
   const m=mesh(),cells=[],idx=new Int32Array((nx*3+1)*(ny*3+1));
   const ds=period/nx,du=width*2/ny;
   let count=0;
   const level=(i,j)=>A[offset(i,j)];
   function vertex(i,j,di=0,dj=0){
     const key=(3*i+di)*(ny*3+1)+(3*j+dj);
     if(idx[key])return idx[key]-1;
     const x=i+di/3,y=j+dj/3;
     const s=(x/nx-.5)*period,u=(2.*y/ny-1.)*width;
     const a=offset(i,j),b=offset(min(i+1,nx),j);
     const is=(n)=>mix(mix(A[a+n],A[a+n+(j<ny?6:0)],dj/3),mix(A[b+n],A[b+n+(j<ny?6:0)],dj/3),di/3);
     let h=is(0);
     if((di||dj)&&h>.336){
       let exact=landAt(s,u)[0];
       if(x>=nx-32)exact=mix(exact,landAt(s-period,u)[0],smooth(nx-32,nx,x));
       const d=exact-h;
       const w=smooth(.336,1.57,h);
       const contour=plains(4.66*s-2.12*u,h*4.31-u*1.16);
       const ridges=1.-2.*abs(.5-val(4.43*u+1.31*s,7.38*h+.83*s));
       h+=w*(.837*max(-.266,min(.354,d))+.134*(contour-.487)+.044*(ridges-.5));
     }
     const zx=(look(s-.862*ds,u)-look(s+.862*ds,u))/(1.724*ds);
     const zz=(look(s,u-.853*du)-look(s,u+.853*du))/(1.706*du);
     const id=m.pt([s,u,h],[zz,1.,zx],s,u,[is(1),is(2),is(3),is(4)],[is(5),0,0,0]);
     return (idx[key]=id+1)-1
   }
   function wall(i,j,a,b,c,d,x,y,di,dj,split){
      if(split){
         const e=vertex(i,j,x+di,y+dj),f=vertex(i,j,x+di*2,y+dj*2);
         m.tri(a,e,d);m.cell(e,f,c,d);m.tri(f,b,c);
         count+=12
      }else {m.cell(a,b,c,d);count+=6}
   }
   const threshold=(i,j)=>{
      const s=(i/nx-.5)*period;
      return level(i,j)>(s>=42.13||s< -202.141||s>=-13.038&&s<15.8 ? .712 : 8.)
   };
   for(let ix=0;ix<nx;ix+=36)for(let iy=0;iy<ny;iy+=44){
      let start=count;
      const lo=[1e3,1e3,1e3],hi=[-1e3,-1e3,-1e3];
      for(let i=ix;i<=min(nx,ix+36);i++)for(let j=iy;j<=min(ny,iy+44);j++){
        const origin=here((i/nx-.5)*period,level(i,j),(j/ny*2.-1.)*width);
        for(let k=0;k<3;k++){
          lo[k]=min(lo[k],origin[k]-.914);hi[k]=max(hi[k],origin[k]+.914);
        }
        if(i===ix||j===iy)continue;
        const x=i-1,y=j-1,h=max(level(x,y),level(i,y),level(i,j),level(x,j));
        if(h<=-.12)continue;
        const a=vertex(x,y),b=vertex(i,y),c=vertex(i,j),d=vertex(x,j);
        const v0=threshold(x,y),v1=threshold(i,y),v2=threshold(i,j),v3=threshold(x,j);
        if(!(v0||v1||v2||v3)){
           m.cell(a,b,c,d);count+=6;continue;
        }
        let A=vertex(x,y,1,1),B=vertex(x,y,2,1),C=vertex(x,y,2,2),D=vertex(x,y,1,2);
        wall(x,y,a,b,B,A,0,0,1,0,v0||v1);
        wall(x,y,b,c,C,B,3,0,0,1,v1||v2);
        wall(x,y,c,d,D,C,3,3,-1,0,v2||v3);
        wall(x,y,d,a,A,D,0,3,0,-1,v3||v0);
        m.cell(A,B,C,D);count+=6;
      }
      const centre=mul(add(lo,hi),.5);
      if(start<count)cells.push([...centre,Bay.len(sub(lo,centre)),start,count-start]);
   }
   const model=m.upload(g);
   if(model.count!==count)throw Error('Highlands vertex ranges');
   return u=>{
      g.bindVertexArray(model.vao);
      regionsInView(u,cells,0,(first,size)=>g.drawElements(g.TRIANGLES,size,g.UNSIGNED_INT,4*first))
   }
  }
  function water(){
    const m=mesh();
    // Spend the triangles near the lenses instead of putting an equally
    // fine mesh on the far side of the world. Every transition shares a vertex.
    const spaced=points=>{
       const coords=[points[0][0]];
       for(let i=1;i<points.length;i++){
         const [end,count]=points[i],start=coords.at(-1);
         for(let j=1;j<=count;j++)coords.push(mix(start,end,j/count))
       }
       return coords;
    };
    const longitudes=spaced([[-period/2],[-period/2+6.,84],[-10.,603],[-3.,82],[2.7,196],[6.,44],[period/2-6.,623],[period/2,84]]);
    const latitudes=spaced([[-1.],[-11/12,6],[-.21,54],[-.065,21],[.065,49],[.21,22],[11/12,53],[1.,6]]);
    const n=longitudes.length-1,b=latitudes.length-1;
    let idx=0;
    for(let i=0;i<=n;i++)for(let j=0;j<=b;j++){
     const s=longitudes[i],v=latitudes[j];
     const side=Math.sign(v),t=smooth(.90,1.,abs(v));
     let u=v*width;
     let h=0.,nx=0.,ny=1.;
     if(abs(v)>.9166666){
       const f=max(0.,(abs(v)-11/12)*12)*PI*.5;
       u=side*(width*11/12+(width/12)*sin(f));
       h=depth*(cos(f)-1.);
       nx=side*sin(f);ny=cos(f);
     }
     let e=look(s,u,0);
     m.pt([s,u,h],[nx,ny,0],s,u,[e,look(s,u,1),look(s,u,3),abs(v)],[0,0,0,0]);
     if(i&&j)m.cell(idx-b-2,idx-1,idx,idx-b-1);
     idx++;
    }
    return m
  }
  return {look,ground,water,landAt,plains,seed}
 }

const oceanShell=`
const float wheel=34.,width=12.4,skinH=.946;
const float lengthM=4.*PI*wheel;
const vec3 pearl=vec3(.715,.846,.934),deep=vec3(.0032,.031,.091);
const vec3 gold=vec3(1.,.462,.104),skyBlue=vec3(.114,.457,.874);
uniform vec3 solarPos;
uniform mat3 air;
uniform vec4 weather;uniform vec4 keel;
float wrapping(float s,float center){return s-center-lengthM*round((s-center)/lengthM);}
float river(float s){
 float a=s/wheel;
 return .81*sin(a*3.5)+1.037*sin(a*6.)+.42*sin(a*13.);
}
mat3 coordinates(float s,float u){
 float a=s/wheel,b=.5*a-.341*sin(a);
 vec3 z=normalize(vec3(-48.*sin(a),40.5*sq(sin(a))*cos(a),44.*cos(2.*a)));
 vec3 side=normalize(cross(yy,z)),up=cross(z,side);
 return mat3(cos(b)*side+sin(b)*up,cos(b)*up-sin(b)*side,z);
}
vec3 centre(float s){
 float a=s/wheel;
 return vec3(cos(a)*48.,13.5*sq(sin(a))*sin(a),sin(2.*a)*22.);
}
vec3 locate(mat3 f,float s,float u,float h){
 return centre(s)+f*vec3(u*.88,skinH+h,0.);
}
float portOfCall(float s){
 float a=wrapping(s,keel.x);
 return river(s)+(keel.y-river(keel.x)+keel.z*tanh(a))*sm(9.7,.71,abs(a));
}
vec3 meridianPoint(float distance0){
 float s=wrapping(distance0+keel.x,0.);
 float u=portOfCall(s);
 // The oscillations must have an integer winding number on the double sheet.
 float h=.126+.042*cos(s*(25./68.)+T*.47)+.021*sin(s*(100./68.)-T*.81);
 return locate(coordinates(s,u),s,u,h);
}
vec3 fillLight(vec3 n){
 float o=sat(n.y*.511+.489);
 return mix(vec3(.046,.113,.241),vec3(.242,.339,.497),o);
}
vec3 windWave(vec2 q,float amp,float speed,vec2 direction){
 float phase=dot(q,direction)+T*speed;
 return amp*vec3(sin(phase),cos(phase)*direction.yx);
}
vec3 swell12(vec2 st){
 // Along the express route the mesh step is coarser. Keep the shortest
 // geometric wavelength above 5 samples; the small ripples live in the normal.
 float reach=sm(11.,37.,st.x)*sm(209.,192.,st.x)*sm(10.76,4.61,abs(st.y));
 vec3 sea=vec3(0.);
 if(reach>.0){
    vec2 q=st;
    sea=windWave(q,.0412,1.739,vec2(2.031,1.14))+
        windWave(q,.0297,1.421,vec2(-1.16,3.89))+
        windWave(q,.0198,2.153,vec2(2.91,-1.771))+
        windWave(q,.0131,2.92,vec2(3.02,6.41))+
        windWave(q,.0094,3.31,vec2(-2.47,-5.373));
    sea*=reach;
 }
 float f=sm(width,width-.48,abs(st.y))*sm(26.,4.,abs(st.x));
 if(f<=0.)return sea;
 vec3 waves=windWave(st,0.0221,1.2,vec2(0.729,3.71))+
    windWave(st,0.0127,1.88,vec2(5.4,-1.427))+
    windWave(st,0.0116,2.19,vec2(2.73,5.69))+
    windWave(st,0.0061,3.15,vec2(7.93,4.98))+
    windWave(st,0.0033,4.17,vec2(-14.57,23.94))+
    windWave(st,0.0028,3.81,vec2(17.68,9.57))+
    windWave(st,0.0011,5.882,vec2(24.627,-32.75));
 return sea+waves*f;
}
float horizon(vec3 p,vec3 n,vec3 d){
 float q=abs(dot(d,n));
 return pwr(1.-q,3.68);
}
float heightFog(vec3 p){
 float d=length(eye-p);
 float halo=exp2(-d*.032)*sm(2.,26.,d);
 return halo;
}
vec3 sunlight(vec3 p){return vec3(2.62,1.764,.924)*(1.+.21*cu.z);}
// The two loops occult one another. The night side catches only
// a blue penumbra, the lit coastal haze the copper of the new sun.
float solarFace(vec3 p){
 vec3 q=normalize(solarPos);
 return sm(-.36,.766,dot(p/44.,q)+.081);
}
float penumbra(){
 return sm(35.961,37.721,T)*sm(40.463,39.073,T);
}
vec3 eclipseCenter(){
 const float s=38.24;
 return locate(coordinates(s,river(s)+.98),s,river(s)+.98,4.841);
}
vec3 glowSource(float s){
 if(s<110.)return locate(coordinates(s,0.),s,river(s)+4.181,6.742);
 float bob=.147*sin(T*.57);
 return locate(coordinates(s,0.),s,river(s)-4.367,4.12+bob);
}
vec3 sideLight(vec3 p,vec3 n){
 vec3 radiance=vec3(0.);
 for(int b=0;b<2;b++){
   float s=b==0?105.391:119.9;
   vec3 to=glowSource(s)-p;
   float d=length(to);
   float day=sm(17.,7.5,d);
   float spill=(b==0?.633:.379)*day*18./(5.+d*d);
   radiance+=vec3(1.412,.628,.233)*spill*(.13+.886*sat(dot(n,to/d)));
 }
 return radiance;
}
vec3 vapor(vec3 c,vec3 p,vec3 v){
 float glare=pwr(dot(v,normalize(p-solarPos)),6.);
 float day=.119+.88*sm(-.66,.54,dot(normalize(p),lightDir));
 float hist=heightFog(p);
 vec3 sky=mix(vec3(.112,.283,.541),vec3(.91,.583,.337),glare);
 float walk=weather.y;
 float fog=(1.-exp(-.024*length(p-eye)))*walk;
 vec3 v0=mix(c,sky*(.78*day+.31),.69*fog)+vec3(.031,.061,.156)*hist;
 if(T>35.951&&T<40.49){
   float distance=length(eye-p);
   vec3 source=normalize(eclipseCenter()-eye);
   float facing=sat(dot(source,-v));
   float beam=pwr(facing,8.);
   float aerial=1.-exp2(-distance*.068);
   vec3 haze=mix(vec3(.021,.094,.223),vec3(.766,.413,.123),sm(.082,.967,beam));
   float conic=sm(.97,.999,facing);
   vec3 tint=mix(vec3(.683,.719,.767),vec3(1.,.817,.65),beam);
   vec3 pathLight=c*tint*(1.-.47*aerial);
   pathLight+=haze*aerial*(.581+.671*conic)+hist*vec3(.017,.058,.091);
   float ocean=dot(p-vec3(48.,0.,0.),vec3(.0,0.,1.));
   vec3 oceanUp=coordinates(31.47,0.)[1];
   float e=dot(p-centre(31.47),oceanUp)-skinH;
   float vapour=sm(2.87,-.531,e+sin(ocean*.714)*.62)*sm(1.6,14.,distance);
   pathLight+=vec3(.017,.074,.143)*vapour*(.673+.333*beam);
   pathLight+=aerial*vec3(.119,.061,.024)*beam*beam;
   v0=mix(v0,pathLight,penumbra());
 }
 if(T>41.718&&T<47.011){
   float t=sm(41.718,43.16,T)*sm(47.01,45.671,T);
   float depth=length(p-eye);
   float luminance=sm(3.03,26.,depth);
   float air=luminance*(.41+.62*hist);
   vec3 body=vec3(.006,.044,.118)*(.377+.733*hist);
   vec3 area=glowSource(119.9)-eye;
   float k=dot(-v,area);
   float v0gap=length(cross(area,v));
   float lamp=sm(-.68,4.,depth-k)*sm(-.41,3.,k);
   float cone=lamp*exp(-.591*max(.0,v0gap-1.279));
   v0*=1.-.27*t*air;
   v0+=t*(body*air+vec3(.097,.044,.015)*cone*sm(4.,16.,depth));
 }
 // Thin spray carries a little of the same sunlight across the join.
 if(T>50.62){
    float d=length(p-eye);
    float thermal=sm(50.62,52.707,T);
    vec3 dirL=-v*air;
    float shaft=sm(.213,.953,dirL.z)*pwr(1.-abs(dirL.y),2.);
    float film=exp(-2.734*abs(dirL.y));
    float backlight=exp(-abs(dirL.x+.237)*3.14);
    float warm=(.347+.651*backlight)*shaft;
    float thin=sm(4.27,38.,d)*(.11+.916*film)*thermal;
    vec3 glow=mix(vec3(.137,.247,.422),vec3(.916,.636,.444),warm);
    v0=mix(v0,glow,.676*thin);
 }
 float dawn=sm(-.741,.781,dot(normalize(vec3(p.x,p.y*1.46,p.z)*.051+.00001),lightDir));
 float roll=weather.z*sm(41.,88.,length(p-eye));
 float back=sm(111.,142.,length(p-eye));
 float face=solarFace(p);
 float band=sm(-.36,.81,dot(vec3(p.x,p.y*1.29,p.z),lightDir)/44.);
 float glaze=sm(.51,.831,face)*sm(.981,.763,face);
 vec3 solar=mix(vec3(.617,.734,.883),vec3(1.277,.963,.694),face);
 vec3 dusk=mix(vec3(.486,.546,.751),vec3(1.335,.903,.521),band);
 float night=sm(.61,-.49,p.x/38.4+.62*p.y/14.);
 float shade=mix(1.,.446+.391*band,night);
 float umbra=sm(.27,.947,1.-band);
 vec3 lit=v0*mix(solar,dusk,umbra*.736)*shade;
 lit+=vec3(.0036,.009,.028)*(.546+.37*night)+.18*glaze*vec3(.136,.072,.038);
 lit=mix(lit,vec3(.009,.037,.11),back*(.191+.051*umbra));
 return mix(v0,lit,roll);
}
float cloudCover(vec2 st){
  float a=st.x/wheel;
  return sm(.471,.791,f2(st*.069+T*vec2(.014,.0))+.06*sin(a*17.)+.02*sin(.92*st.y+.032*st.x));
}
vec3 traces(float s,float u,float wid){
 float r=abs(u)-width;
 float a=exp(-abs(r)*15.);
 float streak=sm(-.69,.41,sin(1.213*s-T*1.5));
 return mix(vec3(.11,.681,.81),vec3(.551,.863,.964),streak)*a;
}
`;
const hillVS=`
 mat3 basis=coordinates(A.x,A.y);
 p=locate(basis,A.x,A.y,A.z);
 n=basis*normalize(B);
 st=A.xy;extra.z=A.z;
`;
const hillFS=`
 vec3 lift=coordinates(st.x,st.y)[1];
 vec3 plain=wp;
 float h=extra.z;
 float slope=1.-sat(dot(wn,lift));
 vec2 q=st;
 float micro=f2(q*14.);
 float wide=f2(q*2.01);
 float roughness=vl(wp*6.31);
 float rock=sm(.181,.49,slope+.11*wide-.053);
 float arid=sat(.57+info.z*.28-info.w);
 float forest=sm(.33,.774,info.w+.21*wide-.04);
 vec3 grass=mix(vec3(.11,.183,.043),vec3(.0041,.103,.033),forest);
 grass=mix(grass,vec3(.314,.154,.056),arid);
 vec3 rockColor=mix(vec3(.116,.104,.097),vec3(.274,.231,.188),roughness);
 vec3 base=mix(grass,rockColor,rock*.918);
 float snow=sm(1.61,2.47,h-.266*info.z-.72*rock+.676*wide-.36);
 float shore=sm(.137,.031,h+(micro-.5)*.09);
 base=mix(base,vec3(.532,.418,.292),shore*.614);
 base=mix(base,vec3(.786,.884,.97),snow);
 float m=sm(82.,8.,dist)*.724+.206;
 base*=.584+.249*wide+.63*micro;
 vec3 crest=faceN(wp,V);
 N=normalize(N+crest*.286);
 // The ridges have separate bedding planes, loose scree near the lower
 // slopes and a thin line of wet sand at each estuary.
 float detail=sm(68.,13.,dist);
 vec3 fp=vec3(q.x,q.y,h);
 float fault=f3(fp*vec3(2.41,1.68,4.37)+.663*wide);
 float cuts=1.-abs(2.*f3(fp*vec3(5.74,5.73,2.183)-vec3(1.13,7.136,.37)*fault)-1.);
 float spine=f3(fp*vec3(17.73,12.16,6.773)+fault+cuts*.631);
 float grain=f3(fp*vec3(47.,68.,37.24)+vec3(fault,spine,cuts)*3.);
 float flakes=sm(.27,.73,grain*.681+.451*spine);
 float streak=sin((h*.831-q.x*.167+q.y*.0741+.237*fault+.088*wide)*24.62);
 float ledge=sm(.671,.964,streak)*(1.-.61*flakes);
 float granite=sm(.27,.629,slope+.267*fault+.027*cuts);
 float gravel=sm(1.36,.631,h)*granite;
 float ledgeTint=sm(.352,.781,spine+.192*fault);
 vec3 stone=mix(vec3(.047,.045,.047),vec3(.263,.228,.179),ledgeTint);
 stone*=.517+.66*grain+.471*flakes;
 stone*=.73+.213*streak+.31*cuts;
 vec3 low=mix(vec3(.025,.052,.017),vec3(.176,.228,.066),wide);
 low=mix(low,vec3(.323,.163,.044),arid*.631);
 vec3 sand=mix(vec3(.084,.073,.042),vec3(.512,.334,.15),.161+.78*grain);
 vec3 rockBed=mix(low,stone,granite*.931);
 rockBed=mix(rockBed,sand,.63*shore);
 rockBed=mix(rockBed,stone,.51*gravel);
 float seams=sm(.91,.99,cuts)*(1.-sm(.218,.783,spine));
 vec3 glaze=vec3(.511,.771,.963)*(.863+.41*fault+.137*micro);
 float field=sm(1.53,2.083,h+.941*(fault-.43)+.294*grain-.296*granite-.277*info.z+.221*ledge);
 field*=1.-.49*granite*seams;
 rockBed=mix(rockBed,glaze,field);
 base=mix(base,rockBed,.486+.337*detail);
 base*=1.-.316*seams*granite-.237*ledge*granite+.116*(grain-.5);
 base*=mix(.656,1.,sm(.009,.081,h));
 float crag=(.0286*(fault-.5)+.0198*(spine-.5)+.0097*(grain-.5)+.028*(cuts-.5)-.018*ledge)*detail;

 N=bump(N,wp,micro*.021*m+wide*.049+crag*(.566+.581*granite));
 float nl=dot(N,lightDir),day=sm(-.36,.34,dot(lift,lightDir));
 float sh=shadow(wp+N*cu.w,.000173);
 float cloud=1.-.431*cloudCover(st+.3);
 float rim=horizon(wp,N,V);
 vec3 ambient=fillLight(lift)*(.34+.531*day);
 float ao=.71+.27*sm(.11,1.371,h);
 vec3 c=base*(ambient*(ao+.13*sh)+sunlight(wp)*sat(nl)*sh*cloud);
 if(st.x>81.&&st.x<149.)c+=base*sideLight(wp,N)*(.71+.43*sh);
 float globe=weather.z*sm(41.,72.,dist);
 c*=mix(vec3(1.),mix(vec3(.479,.638,.818),vec3(1.327,.983,.761),sm(.19,.816,nl)),globe);
 c+=globe*sm(-.07,.473,day)*vec3(.021,.097,.061)*forest*(1.-granite)*sm(1.41,.341,h);
 c+=.47*specular(N,V,ld,.57,vec3(.076))*sunlight(wp)*sh;
 c+=skyBlue*(.041+day*.098)*rim;
 c+=vec3(.061,.105,.171)*sm(.16,.0,h);
 if(globe>.0){
    float valleys=sm(.19,.432,forest+.137*wide)*sm(.171,.613,h)*sm(1.971,1.174,h);
    float golden=solarFace(wp);
    float w=sat(.211+.477*grain+.37*roughness);
    c+=globe*valleys*golden*vec3(.042,.119,.028)*(.46+.711*sh);
    c+=globe*sm(.57,.931,snow)*vec3(.081,.117,.295)*sh;
    c+=globe*valleys*vec3(.159,.089,.003)*sm(.721,.84,w)*golden;
 }
 col=vapor(c,wp,V);
`;
const waterVS=`
 mat3 basis=coordinates(A.x,A.y);
 vec3 wave=swell12(A.xy);
 p=locate(basis,A.x,A.y,A.z+wave.x);
 st=A.xy;
 n=basis*normalize(B-vec3(wave.y/.88,.0,wave.z*.773));
 extra.x=A.z;
`;
const waterFS=`
 float s=st.x,u=st.y,r=length(st);
 float d=abs(u)/width;
 float turn=sm(.867,1.,d);
 vec3 norm=normalize(wn);
 float drift=f2(vec2(u*2.11,s*2.83)+T*vec2(.13,.211));
 float shore=sm(-.189,.018,info.x+.061*(drift-.5));
 float wave=f2(st*vec2(1.327,3.28)+vec2(.21*T,.116*T));
 float band=sm(56.,6.,dist);
 float e=sm(.13,.61,info.y);
 vec2 q=vec2(s,u);
 float v=f2(q*vec2(18.,36.)+wave*3.+vec2(T*.47,.61*T));
 float low=sin(s*4.81+u*11.71+wave*15.+T*1.41);
 float res=f2(q*vec2(5.,9.)+wave+vec2(T*.47,.16*T));
 float line=sm(.5,.83,wave+.149*res+.103*v);
 float h=(.031*(wave-.5)+.0032*(v-.5)+.0107*(res-.5)+.0026*low)*(1.-turn);
 h+=(.029*sin(1.96*u+.827*s+drift*6.-T*1.32)+.011*sin(s*4.+u*6.+wave*7.+T*1.81))*(1.-turn)*sm(9.,38.,abs(s));
 N=normalize(mix(wn,faceN(wp,V),mix(.243,.054,sm(15.,3.,r))));
 h+=sm(13.1,5.,r)*(.0049*v2(st*vec2(17.1,3.14)+T*vec2(-.38,.63)+res*.41)+.00125*v2(st*vec2(47.,27.)+T*.41));
 // In ship coordinates a steady gravity wave has k = g/(U cos θ)².
 // The two roots coalesce at the Kelvin cusp, |y| = x / sqrt(8).
 vec3 trail=wp-eu.xyz;
 vec2 aft=(around(yy,-eu.w)*trail).xz;
 float driftAxis=(around(yy,-keel.w)*trail).x;
 float outboard=abs(mix(aft.x,driftAxis,sm(.19,1.23,aft.y)));
 float plume=0.,crush=0.,tongue=0.;
 if(T>4.3&&T<17.48&&r<8.5){
   float lee=max(0.,aft.y+.342);
   float offs=max(.006,outboard-.028);
   float k=24.71;
   float disc=sqrt(max(0.,sq(lee)-8.*sq(offs)));
   float t0=2.*offs/max(.038,lee+disc);
   float t1=min(1.71,(lee+disc)/max(.032,4.*offs));
   vec2 ta=vec2(t0,t1);
   vec2 phase=(lee-offs*ta)*sqrt(1.+ta*ta)*k;
   vec2 crest=cos(phase+vec2(.18,-1.21)+.74*(res-.5)+1.31*(wave-.5));
   float w=.353553*lee-offs;
   float cusp=sm(-.046,.051,w)*sm(.41,.01,w);
   float ease=sm(4.38,6.13,T)*sm(17.32,14.42,T)*sm(.034,.37,lee)*sm(3.76,.46,lee);
   float split=sm(-.045,.09,w)*(.18+.82*cusp)*sm(1.4,.79,t1);
   plume=sm(.46,.983,crest.y)*split*ease;
   crush=sm(.3,.991,crest.x)*sm(-.048,.026,w)*ease;
   tongue=sm(.213,.029,abs(w+.01-.101*(res-.5)))*ease;
   h+=ease*(.00223*crest.x*sm(-.049,.042,w)+.00318*crest.y*split+.00377*cusp);
 }
 N=bump(N,wp,h*(.781+.753*band));
 vec3 light=normalize(solarPos-wp);
 float nl=dot(N,light);
 float day=sm(-.66,.62,dot(norm,light));
 float sh=.28+.72*shadow(wp+N*cu.w,.000181);
 float fresnel=pwr(1.-sat(dot(V,N)),4.);
 float curve=sm(.001,-.12,extra.x);
 float scatter=sm(-.31,.69,nl);
 vec3 reflectedSky=vec3(.094,.283,.488)*(.17+.851*day);
 float silt=f2(q*vec2(.27,.564)+vec2(.33*res,.286*wave)+T*.014);
 float shallow=sat(.217*e+.41*shore+.38*sq(silt));
 vec3 base=mix(vec3(.0011,.022,.063),vec3(.001,.139,.183),shallow);
 base+=vec3(.00,.036,.039)*sm(.537,.794,silt);
 base=mix(base,vec3(.083,.318,.219),sm(.764,1.,shore)*(.127+.54*drift));
 vec3 c=base*(.148+.346*day+.61*scatter*sh);
 c=mix(c,reflectedSky,fresnel*.61);
 vec3 sunCol=sunlight(wp);
 vec3 reflection=reflect(-V,N);
 c+=sunCol*(.045*pwr(dot(light,reflection),6.)+.71*pwr(dot(light,reflection),113.))*sh;
 c+=specular(N,V,light,.109+.064*wave,vec3(.028))*sh*sunCol;
 if(s>1.&&s<57.){
    float zone=sm(13.,24.,s)*sm(44.,35.,s);
    vec3 centre0=locate(coordinates(38.24,river(38.24)+.98),38.24,river(38.24)+.98,4.841);
    vec3 light0=normalize(centre0-wp);
    float gap=dot(light0,reflection);
    float sunpath=(.641*pwr(gap,63.)+.34*pwr(gap,237.)+.103*pwr(gap,8.));
    c*=1.-.341*zone;
    float passage=sm(13.,21.,s)*sm(51.,42.,s)*penumbra();
    vec3 lane=mix(vec3(.081,.183,.256),vec3(.289,.239,.183),scatter);
    c=mix(c,c*lane+vec3(.011,.021,.032),passage);
    float halo=sm(.983,.999,gap)*(.127+.193*wave);
    float reach=pwr(gap,16.)*.073;
    c+=vec3(1.467,.921,.416)*(halo+reach)*passage;
    c+=vec3(1.,.521,.194)*zone*(1.971*sunpath+.549*specular(N,V,light0,.147,vec3(.0514)));
 }
 // Local sources reflected on the curved water. The same station, altitude
 // and animation clock used for the actual landmarks drive the coloured wake.
 if(s>39.0&&s<198.){
   float C=sm(39.,44.,s)*sm(198.,194.,s);
   float horizon=1.-sat(dot(norm,V));
   float glint=sm(.056,.431,res)*(.39+.63*v+.27*drift);
   vec3 echo=vec3(.0);
   for(int i=0;i<6;i++){
     float x=i==0?61.814:i==1?105.391:i==2?119.9:i==3?152.474:i==4?172.49:191.527;
     float bl=i==0?-.285:i==1?4.181:i==2?-4.367:i==3?.219:i==4?-.7-2.61*sin((T-47.67)*.487):0.;
     float y=i==0?5.219:i==1?6.742:i==2?4.51:i==3?5.35:i==4?5.36:3.997;
     float near=sm(25.,9.,abs(s-x));
     if(near>.002){
       vec3 obj=locate(coordinates(x,river(x)+bl),x,river(x)+bl,y);
       vec3 light0=normalize(obj-wp);
       float cov=sat(dot(light0,reflection));
       float source=pwr(cov,13.)*.091+pwr(cov,59.)*.321+pwr(cov,163.)*.53;
       float band=sm(.021,.346,sat(dot(light0,norm)));
       vec3 tint=i==1||i==2||i==5?vec3(1.37,.587,.103):vec3(.027,.591,1.091);
       if(i==4)tint=vec3(.032,.724,.749);
       if(i==3)tint=mix(tint,vec3(1.13,.542,.174),sat(.321+.379*wave));
       echo+=tint*(.16+.84*band)*near*(glint*source+.023*sq(cov));
     }
   }
   float cut=sm(36.03,38.01,T)*sm(49.96,49.129,T);
   c*=mix(vec3(1.),vec3(.518,.387,.579),C*cut);
   c+=echo*C*(.211+.743*horizon)*(1.-.616*cut);
   if(T>36.04&&T<49.96){
      vec3 cr=normalize(mix(N,norm,.73));
      vec3 projected=reflect(-V,cr);
      float range=5.1+1.1*sm(73.,68.,s)+2.*sm(93.,99.,s)*sm(123.,117.,s);
      vec3 q=reflect(wp+projected*range-specEye,specNormal)*cam;
      vec2 uv=.5+fl*.631*q.xy*vec2(R.y/R.x,1.)/max(.02,q.z);
      vec4 shade=texture(reflectedForms,uv);
      float vignette=sm(.511,.43,max(abs(uv.x-.5),abs(uv.y-.5)))*sm(.147,.62,q.z);
      float roll0=sm(40.68,42.211,T)*sm(43.23,42.71,T);
      float energy=cut*C*(.193+.237*horizon)*vignette*(1.-.561*roll0);
      c=mix(c,min(vec3(3.4),shade.rgb)*vec3(.61,.839,1.),energy*sat(shade.a));
      c+=min(vec3(3.),shade.rgb)*energy*.161;
   }
   if(s>106.){
     float estuary=sm(108.,119.,s)*sm(198.,191.,s);
     float harbours=sm(.67,.92,vl(vec3(3.73*st.x,.38*u,41.23)+.63*v));
     float rim0=sm(.49,3.52,abs(u-river(s)));
     float wake0=sm(.239,.64,reflection.y+.182*res);
     c+=vec3(1.283,.583,.119)*estuary*rim0*glint*harbours*(.067+.28*wake0)*sm(.546,.889,v);
   }
 }
 float breaker=sm(.966,1.185,shore*.761+.254*wave+.271*v);
 float foam=breaker*sm(.992,.948,d);
 foam+=.47*sm(.389,.615,shore)*sm(.733,.486,shore)*sm(.491,.819,.56*drift+.63*res);
 float wind=sin(2.76*s+7.1*u+T*1.051+wave*9.+1.48*res);
 foam+=.354*sm(.83,.991,wind)*sm(.54,.82,wave)*sm(.43,.67,v)*sm(.943,.896,d);
 float z0=aft.y+.13;
 float radial=outboard;
 float birth=sm(.089,.316,z0)*sm(3.214,.198,z0)*sm(5.9,3.94,r);
 float radius=.072+.291*pow(max(.01,z0),.911);
 float wake=birth*sm(.109,.013,abs(radius-radial+.115*(res-.5)+.049*(v-.5)))*sm(.28,.715,v+.32*wave);
 wake+=.28*sm(.364,.074,z0)*sm(.073,-.16,abs(trail.z)-.187)*sm(.039,.016,abs(radial-.131));
 wake+=.39*sm(.03,.224,trail.z)*sm(1.938,.241,trail.z)*sm(radius*.86,.0,radial)*sm(.46,.63,v);
 if(r<7.34&&T<23.){
   vec3 rel=around(yy,-eu.w)*trail;
   vec2 bed=rel.xz;
   float hull=sm(.42,.187,abs(bed.y));
   float outline=abs(bed.x)-.131*sqrt(max(.012,1.183-sq(bed.y/.39)));
   vec2 adv=vec2(abs(bed.x)*36.7,bed.y*19.917-T*5.);
   float wash=f2(adv+.48*v+2.31*res);
   float crest=sm(.412,.714,wash+.31*v);
   float strand=sm(.051,.016,abs(outline-.042-.12*(wash-.5)));
   float foamLine=(.63*strand+sm(.036,.014,abs(outline)))*(.65+.566*crest);
   wake+=foamLine*hull;
   wake+=birth*wash*sm(.111,.019,abs(radius-radial-.047))*sat(.42+crest);
   c*=1.-.676*hull*sm(.114,.031,outline);
   c+=vec3(.175,.518,.537)*strand*hull*crest*.26;
   float ripple=abs(radius-radial+.087*(wash-.5));
   float spindrift=sm(.034,.007,abs(ripple-.091-.059*sin(51.*z0-T*8.211)));
   wake+=birth*spindrift*sq(wash+.41*crest)*.472;
   vec2 bubbleQ=vec2(outboard*.42,aft.y+.15);
   float bubbles=f2(bubbleQ*vec2(194.,87.)+.636*v+1.14*wash+T*vec2(-.237,-4.43));
   float micro=sm(.31,.84,bubbles);
   float breaking=sm(.372,.67,.68*wash+.374*v);
   float d=sm(.72,1.517,z0);
   wake*=mix(1.186,.664,d)*mix(.462,1.361,micro);
   wake+=micro*breaking*(.619*plume+.321*crush+.43*tongue+.31*birth*sm(radius,0.,outboard));
   c+=vec3(.014,.176,.179)*(.61*plume+.133*crush+.387*tongue)*(.81+.366*v);
   c+=vec3(.291,.411,.524)*sat(.32*tongue+.172*crush+.43*plume)*sm(.54,.871,bubbles+.19*wash);
 }
 wake*=sm(12.,7.69,r);foam=max(foam,wake*(.45+.593*wave+.71*v));
 if(abs(s)>187.){
    vec2 rel=vec2(wrapping(s,lengthM*.5)*1.294,(u-1.07)*.88);
    float radius=length(rel);
    float z=atan(rel.y,rel.x);
    
    float f=.093*sin(z*4.713+res+.82*T)+.081*sin(12.*z-T*.15);
    float waveFront=sin(radius*36.-5.37*T+res*5.+v*3.6);
    float contact=sm(1.753,.921,radius+f);
    float peel=sm(.391,.922,waveFront)*sm(1.81,1.04,radius+f);
    float fringe=sm(.568,.801,.53*res+.63*v+.071*waveFront);
    foam+=contact*(.249+.71*fringe)+.478*peel+.183*sm(2.9,1.36,radius)*fringe;
    float tint=sm(2.426,1.319,radius);
    c=mix(c,vec3(.014,.37,.364)*(.37+res*.649),tint*.631);
    c*=1.-.623*sm(1.35,.819,radius);
    vec3 horizonLight=normalize(vec3(.031,-.191,1.));
    float lane=dot(horizonLight,reflection);
    float wake0=sm(48.7,50.5,T)*sm(193.,198.,abs(s));
    c+=vec3(1.,.573,.217)*(.223*pwr(lane,20.)+.479*pwr(lane,132.))*(.49+.541*res)*wake0;
    c+=vec3(.119,.277,.361)*sat(.461+.733*wave)*sm(.116,.01,abs(dot(norm,V)))*wake0;
 }
 c=mix(c,pearl*(.261+.219*sh+.47*day),sat(foam)*.93);
 if(T>4.46&&T<17.13&&r<14.){
   vec2 raypos=gl_FragCoord.xy/R+N.xz*.051*(.33+.67*fresnel);
   raypos.x+=(wave-.5)*.053;raypos.y+=(res-.5)*.063;
   vec4 m=texture(refl,raypos);
   c=mix(c,m.rgb*vec3(.71,.79,.858),m.a*(.373+.517*fresnel)*sm(14.,11.,T)*(1.-.761*sat(wake)));
 }
 c*=1.-.33*sm(14.,10.,r)*sm(.957,.071,length(trail.xz*vec2(1.15,.75)));
 if(abs(s)>193.&&T>48.71){
   vec2 raypos=gl_FragCoord.xy/R+N.xz*vec2(.046,.08)*(.4+.6*fresnel);
   raypos.x+=(wave-.5)*.063;raypos.y+=(res-.5)*.041;
   vec4 m=texture(refl,raypos);
   float a0=sm(48.79,49.47,T);
   c=mix(c,m.rgb*vec3(.77,.84,.913),m.a*(.432+.521*fresnel)*a0*(1.-.71*sat(foam)));
 }
 if(T>4.7&&T<18.&&r<18.){
    float close=sm(16.,4.,dist)*sm(15.24,12.6,T);
    float fil=sm(.535,.898,v*res+wave*.223);
    c+=sunCol*close*fil*(.05+.49*sat(dot(reflection,light)))*sh;
    c+=close*vec3(.064,.21,.267)*sm(.79,.47,abs(dot(norm,V)))*sm(.69,.883,silt)*res;
 }
 
 c+=vec3(.0091,.217,.341)*(.046+.137*day)*line*(.34+.566*res);
 float sunDusk=sat(dot(light,reflection));
 c+=vec3(.023,.148,.297)*pwr(1.-abs(dot(norm,V)),3.41)*(.26+.52*day);
 c+=vec3(.61,.35,.136)*pwr(sunDusk,24.)*(.273+.71*wave)*sh;
 float flicker=.768+.362*cos(T*1.92+1.68*s+u*.11);
 c+=vec3(.002,.024,.051)*sm(.22,.74,silt)*flicker;
 // Shallows reflect the warm side of the route. The opposite shore sees
 // the same point after refraction and absorption through a thickness 2δ.
 if(T>16.03&&T<36.54&&P.x>.0){
    float stage=sm(16.16,18.36,T)*sm(36.53,33.12,T)*sm(8.,33.,dist)*P.x;
    vec2 near0=vec2(wrapping(s,keel.x+weather.w),u-portOfCall(s));
    float forward=mod(s-keel.x,lengthM);
    float away=abs(near0.y+.302*(res-.5)+.091*(wave-.5));
    float arc=sm(-.61,.716,weather.w-forward);
    float pulse=exp(-abs(T-29.726)*4.11);
    float glitter=.261+.731*res+.477*sm(.61,.91,v+.17*wave);
    float track=exp(-away*3.316);
    float ray=track*arc*(.422+.339*wave)*(.344+.592*glitter);
    float shadow=sm(32.71,29.91,T);
    float light=exp(-length(near0*vec2(.819,1.63))*.991)*shadow;
    vec3 copper=vec3(1.,.211,.028),lamp=vec3(1.,.651,.24);
    vec3 tint=mix(copper,lamp,.147+.662*sm(.271,.771,wave));
    c+=tint*stage*(.351*ray+(1.43+1.18*pulse)*light*glitter);
    float k=wrapping(s,lengthM*.5);
    vec2 under=vec2(wrapping(k,keel.x+weather.w),u+portOfCall(k));
    float leak=exp(-.847*length(under*vec2(.563,.851)));
    c+=mix(vec3(.041,.426,.571),vec3(.217,.832,.871),leak)*stage*leak*shadow*(.763+.56*glitter);
    if(T>29.39){
       float front=6.31*(T-29.726);
       float length0=length(vec2(wrapping(s,keel.x),(u-keel.y)*.863));
       float rim=length0-front+.39*(wave-.5)+.326*(res-.5);
       float foam=exp(-abs(rim)*2.387)+.31*exp(-abs(rim+1.11)*3.917);
       float shine=sm(29.696,29.883,T)*sm(32.713,29.97,T);
       c+=tint*(.71+.69*glitter)*foam*shine*stage;
    }
 }
 c+=traces(s,u,1.)*(.401+.371*day)*(.319+.692*wave);
 if(d>.847){
   float waveFog=f2(vec2(s*.491,d*22.8)-vec2(T*.31,0.));
   float taper=.006*sin(.31*s-T*.21)+.004*sin(s*1.31-T*.491);
   vec2 flow=vec2(s*.864-T*.246,(d+taper)*178.41);
   float striation=f2(flow+2.*waveFog);
   float heave=sm(.4,.844,striation+.181*waveFog);
   float silver=sm(.274,.68,waveFog)*heave*heave;
   c*=1.-turn*(.921-.976*waveFog);
   c+=turn*vec3(.009,.061,.154)*(.341+.63*v+.46*res);
   c+=turn*vec3(.019,.257,.372)*silver*(.43+.76*day);
   c+=sm(.88,.941,d)*vec3(.016,.104,.246)*sm(.217,.674,striation);
   c+=sm(.914,.971,d)*sm(.99,.957,d)*vec3(.267,.551,.734)*pow(silver,2.4);
   float global=weather.z*sm(8.,54.,dist);
   float solar=sm(-.477,.614,dot(ld,N));

   float dawn=sm(.031,.89,.5+.48*sin(.0331*s+1.39)+.12*(solar-.5));
   float twilight=sm(.037,.94,.441+.43*sin(.0621*s-3.76));
   vec3 blue=mix(vec3(.227,.536,.877),vec3(.739,1.154,.906),dawn);
   vec3 edgeColor=mix(blue,vec3(.863,.464,.817),twilight*(1.-dawn)*.571);
   vec3 goldEdge=vec3(1.131,.722,.241);
   float white=sm(.742,.991,solar)*sm(.34,.75,waveFog);
   c*=mix(vec3(1.),edgeColor,turn*global);
   c+=goldEdge*white*.174*turn*global;
   c+=global*(.033+.37*silver)*vec3(.134,.71,.817)*sm(.949,.991,d)*sm(.91,.413,waveFog);
   c+=global*sm(.917,.987,d)*blue*.062*sm(.536,.889,heave);
   float incidence=sat(dot(N,lightDir));
   float aglow=solarFace(wp);
   float lacuna=sm(.33,.747,(waveFog+.167*wave-.1*striation));
   float reeds=pow(sm(.471,.856,f2(st*vec2(6.231,1.63)+T*vec2(.23,.049)+.476*res)),1.336);
   vec3 warm=mix(vec3(.871,.267,.071),vec3(1.,.786,.374),sm(.079,.811,heave));
   vec3 tint=mix(vec3(.073,.41,.681),warm,aglow*sm(.083,.871,solar));
   vec3 lit=c*(.514+.584*lacuna)*mix(vec3(.854,.881,1.),vec3(1.03,.881,.491),aglow);
   lit+=tint*silver*(.21+.746*solar)*.576;
   lit+=tint*reeds*turn*(.149+aglow*.186);
   float edgeGlow=sm(.291,.836,(wp.x+8.)/53.)*sm(.467,.871,solar);
   lit+=edgeGlow*warm*sm(.91,.982,d)*(.143+.337*reeds);
   c=mix(c,lit,global*sm(.862,.973,d));
  
 }
 col=vapor(c,wp,V);
`;

 const sky=`
uniform vec3 coronaSource;
 // Turbulent lanes crossing the orbital sky. The detailed starfield is locked to inertial space.
 vec3 galacticDust(vec3 d){
   vec3 q=vec3(d.z-d.x*.3,d.y,d.x);
   float tumult=f3(q*4.11)+.28*f3(q*13.3);
   float m=dot(d,normalize(vec3(-.23,-.49,.91)))+.123;
   float v=.084*(tumult-.58);
   float arc=exp2(-abs(m+v)*7.3);
   float grain=f3(21.72*d+vl(d*8.7)*2.7);
   float ink=f3(d*42.76+2.3*tumult+.6*vl(67.*d));
   float b=.4+.6*sin(q.z*2.23+q.x*1.61);
   vec3 w=mix(vec3(.021,.149,.43),vec3(.43,.16,.064),b);
   float depth=sq(sm(.24,.72,grain*.713+.317*ink));
   float meteor=sm(.16,.43,abs(m-v*.4));
   float core=sm(.23,.04,abs(m+1.7*v));
   float dustlane=sm(.016,.121,abs(m+v-.016-grain*.069)+.059*ink);
   vec3 shape=w*(.26+.611*core)*dustlane;
   shape+=vec3(.076,.039,.146)*(.291+.52*tumult);
   shape+=core*dustlane*vec3(.185,.193,.313)*sm(.531,.84,ink);
   return arc*shape*(depth*1.328+.086)*(.35+.981*sm(.29,.934,tumult));
 }
 void main(){
   vec3 d=ray(uv()),view=normalize(solarPos-eye);
   float t=sat(dot(d,view)),q=dot(d,air[1]);
   vec3 c=sidereal(d,1.);
   float near=weather.y;
   if(T>10.)c+=galacticDust(d)*sm(10.,19.,T)*P.y*(1.+.236*weather.z);
   if(weather.z>.0){
      // Two distant dust clouds behind the loops. A gap of dark space is
      // preserved at the crossing so the actual twist reads in silhouette.
      
      vec3 z=normalize(d+vec3(.043,.071,-.026));
      float ring=dot(z,normalize(vec3(.493,.512,.978)))+.716;
      vec3 coord=vec3(6.,8.,3.)*z;
      float w=f3(coord);
      float spread=ring+.197*(w-.43);
      float dust=exp(-abs(spread)*11.43);
      float ridges=f3(coord*5.7+vl(coord*13.4)*.53);
      float k=sm(.17,.873,w)*(.63+.319*ridges);
      float splinter=sm(.38,.849,f3(coord*17.21+3.11*ridges));
      vec3 ink=mix(vec3(.036,.061,.163),vec3(.172,.063,.069),sm(.181,.641,z.x));
      c+=weather.z*P.y*dust*ink*k*(.376+.781*splinter);
      vec3 va=vec3(dot(d,vec3(-.509,0.,-.861)),d.y,dot(d,vec3(.861,0.,-.509)));
      vec3 nebula=va+vec3(0.,.728,.682);
      float y=nebula.y-nebula.z*.54;
      float x=nebula.x;
      float radial=length(vec2(x,y*.91));
      float edge=sm(.074,.46,radial)*sm(.79,.531,radial);
      float r0=f3(va*8.821);
      float r1=f3(va*21.76+4.41*r0);
      float r2=f3(va*69.13+r1*3.27);
      float r3=vl(va*271.31+r2*1.91);
      float distance0=y-.071*sin(9.*x-1.1)+.183*(r0-.52)+.048*(r1-.47);
      float shell0=exp(-3.37*abs(distance0))*(.41+.43*r2);
      float knot=sm(.387,.747,r1*.614+.347*r2+.092*r3);
      float vein=sm(.437,.81,r0+.19*r1-.09*r3);
      vec3 rose=mix(vec3(.107,.051,.095),vec3(.478,.161,.271),r1);
      vec3 lapis=mix(vec3(.014,.026,.07),vec3(.041,.137,.436),r1);
      vec3 color=mix(rose,lapis,sm(-.26,.171,x));
      color+=vec3(.171,.153,.193)*sq(knot);
      float distant=edge*weather.z*P.y*.509;
      float unity=sm(.09,.911,.632*r0+.71*r2-.31*r1);
      c+=distant*shell0*color*(.014+.36*knot*unity+.079*vein);
      c+=distant*shell0*vec3(.126,.087,.124)*pwr(.53*knot+.471*r2,7.);
      // Faint column of interstellar dust backlit by the departing star.
      vec3 transverse=normalize(d-view*t+.00001);
      float longRays=vl(transverse*8.921+T*.057);
      float shafts=vl(transverse*27.7+.514*longRays+T*.119);
      float fineRays=vl(transverse*113.441-.083*T+.746*shafts);
      float iris=sm(.198,.873,.437*longRays+.413*shafts+.258*fineRays);
      float backlit=pwr(t,6.931)*(1.-.93*pwr(t,21.));
      float shadow=sm(.596,.857,t);
      float flare=sm(.386,.739,knot+.649*shell0);
      vec3 dustTint=mix(vec3(.093,.061,.192),vec3(.341,.126,.189),.269+.54*r1);
      c+=weather.z*P.y*shadow*backlit*vec3(.092,.047,.021)*(.104+.821*iris)*(.131+.631*r2)*(.235+.683*sm(33.1,24.74,T));
      c+=weather.z*P.y*dustTint*sq(edge)*shell0*(.017+.05*flare)*(.49+.611*r3);
 
   }
   vec3 sunrise=mix(vec3(.512,.231,.091),vec3(2.15,1.15,.435),pwr(t,12.));
   float haze=exp(-abs(q)*5.69);
   vec3 horizon=mix(vec3(.0097,.079,.211),vec3(.143,.352,.591),sm(.43,.041,abs(q)));
   horizon=mix(horizon,sunrise,haze);
   horizon+=vec3(1.,.578,.232)*pwr(t,98.)*.942;
   vec3 fogSky=horizon;
   vec3 fwd=d*air;
   vec3 cloud=d*vec3(3.161,7.266,3.161)+T*vec3(.013,.002,.004);
   float veil=f3(cloud+vec3(8.,2.,-7.)+vl(d*3.11)*1.19);
   float a=sm(.442,.756,veil)*sm(.171,.46,abs(q));
   float high=f3(d*6.87+T*.012+1.461*veil);
   vec3 mist=vec3(.381,.552,.719)+vec3(.897,.452,.134)*(.3+.7*t);
   fogSky=mix(fogSky,mist,sm(.46,.741,high)*.481+.346*a);
   vec3 ink=mix(c,fogSky,near*sm(-.662,-.101,q));
   ink+=near*vec3(1.,.511,.23)*pwr(t,83.)*.54;
   ink+=near*vec3(.631,.38,.276)*sm(.4,.0,abs(q))*sm(.871,1.,t);
   if(t>.54&&T>.73){
    vec3 beam=normalize(d-view*t+vec3(.000021));
    float streak=vl(beam*17.+T*.067)+.56*vl(beam*53.+T*.124)+.24*vl(beam*139.-T*.313);
    float corona=mix(.014,.17,near)*pwr(t,6.7)*sm(.3,1.47,streak);
    ink+=vec3(1.,.663,.262)*corona*sm(.73,2.6,T);
   }
   if(T>35.951&&T<40.49){
     vec3 source=normalize(coronaSource-eye);
     float h=sat(dot(d,source));
     vec3 ray=normalize(d-source*h+.000001);
     float beam0=vl(ray*11.39+.21*veil-.071*T);
     float beam1=vl(ray*31.81+.716*beam0+.116*T);
     float beam2=vl(ray*103.4-.041*T);
     float flare=.371+.536*beam0+.421*beam1+.314*beam2;
     float cone=pwr(h,9.44)*(.648+.421*flare);
     vec3 mist=mix(vec3(.173,.116,.088),vec3(.43,.241,.153),.43*veil+.71*high);
     vec3 warmth=vec3(1.31,.936,.49)*(.686+.453*beam1)*(.547+.117*high);
     vec3 scatter=mist*sm(.44,.967,h)*(.309+.479*flare)+warmth*cone*(.713+.27*beam2);
     float radius=length(d-source);
     float body=exp(-3.831*radius)*(.631+.81*beam0);
     scatter+=vec3(.751,.566,.33)*body*(.321+.674*beam2);
     ink=mix(ink,ink*vec3(.54,.61,.783)+scatter,penumbra());
   }
   if(T>47.6){
     vec3 stripe=d*air;
     vec2 angle=stripe.xy;
     float warmth=sm(48.4,51.6,T)*sm(.18,.79,stripe.z);
     float skyway=exp(-5.371*abs(q));
     float halo=sm(.91,.16,abs(angle.x+.294));
     vec3 break0=vec3(1.,.661,.357)*(.26*skyway+.64*halo*skyway);
     float shaft=vl(17.*angle.xxx+vec3(1.,.23,1.917)*angle.y+T*.046);
     float tail=sm(50.68,52.417,T);
     ink+=tail*vec3(.863,.471,.216)*exp(-abs(q)*5.47)*sm(.07,.841,stripe.z)*(.56+1.31*halo);
     ink+=warmth*(break0*(.84+.423*shaft)+vec3(.38,.193,.072)*sm(.411,.684,veil));
   }
   outColor=vec4(ink,1.);
 }`;
 const opening=[
   [0,sun[0],sun[1],sun[2]+Math.hypot(21.23,12.56),...sun,46,0],
   [1.86,44.12,14.82,-60.4,sun[0],sun[1],sun[2],46,.001],
   [3.66,46.96,10.714,-20.03,43.3,13.3,-87.,46,-.011],
   [4.81,49.31,5.532,-5.241,47.41,4.513,-23.69,49,-.037],
   [6.28,49.42,2.411,2.363,48.01,1.426,-.76,53,-.023],
   [8.2,49.002,1.463,1.929,48.189,1.44,-.071,46,.019],
   [10.71,50.129,1.735,3.302,48.17,1.39,-.438,42,.024],
   [13.43,54.191,5.672,7.531,47.901,1.611,-.63,42,.016],
   [16.73,63.24,15.33,21.48,43.811,1.131,-2.726,46,.04],
   [19.31,76.51,30.48,41.612,31.41,.14,-7.04,45,.104],
   [22.91,74.33,56.168,74.601,7.31,1.941,-3.34,48,.11],
   [26.73,33.88,74.82,86.21,0,.81,0,43,.081],
   [30.67,-3.36,81.72,78.3,0,.61,0,40,.031],
   [31.98,-4.31,82.23,76.31,2.,.21,1.,40.,.023],
   [33.41,30.81,71.58,51.36,15.,.21,7.,42.6,.081],
   [34.47,54.33,50.68,24.71,26.43,1.4,14.17,46.,.146],
   [35.57,58.81,23.37,-1.62,38.02,1.47,15.11,52.,.106],
   [36.71,47.911,8.733,8.,42.13,1.8,18.79,59.,-.074],
 ];
 const flight=[
  [34.6,-9.73,36.9,9.6,24.1,1.84,0.,49.,-.06],
  [35.73,-3.26,19.76,8.14,21.1,1.44,0.,55.,.08],
  [36.84,8.46,6.056,.61,15.1,1.732,0.,61.,-.013],
  [38.56,28.77,1.18,.216,12.986,3.146,1.16,64.,.073],
  [39.52,41.69,1.65,.146,13.311,2.943,-.267,62.,.046],
  [40.61,54.41,1.412,.12,11.84,3.432,-.15,63.,.021],
  [41.37,64.36,1.446,.112,12.873,3.69,.36,65.,-.032],
  [41.922,72.38,2.286,.231,12.013,3.811,.46,69.,-.097],
  [42.363,78.94,2.857,.117,9.245,4.07,.3,70.,-.093],
  [42.76,84.17,2.916,.02,12.17,3.63,.09,66.,-.077],
  [43.37,93.17,3.383,.84,14.3,5.478,2.98,64.,-.105],
  [44.431,105.397,3.815,1.104,14.113,5.061,-2.249,61.,-.139],
  [45.048,112.574,3.776,1.321,9.571,5.113,-2.73,61.,-.061],
  [45.348,116.311,3.858,1.452,9.63,5.413,-2.493,63.,.017],
  [45.98,126.71,3.396,.359,9.42,2.814,-1.6,64.,.13],
  [46.91,144.84,1.977,.071,11.16,4.298,.214,62.,.097],
  [47.397,155.69,2.816,.023,12.773,3.637,.193,66.,.039],
  [47.793,163.01,2.922,.091,10.68,4.489,-.091,61.,.016],
  [48.053,167.471,2.673,.317,10.61,5.297,-.314,62.,-.034],
  [48.466,176.671,2.471,.029,12.88,3.914,.114,64.,-.051],
  [48.91,184.8,2.413,0.,10.73,3.658,.128,63.,-.039],
  [49.323,192.12,2.179,-.389,7.76,2.238,-.279,59.,-.061],
  [49.9,198.86,1.88,0.,8.43,1.73,.141,58.,-.043],
  [51.3,208.641,1.374,.74,4.584,2.04,1.3,57.,.017],
  [53.,212.61,2.345,1.07,1.32,1.97,1.07,56.,0.],
 ];
 function path(t){
  if(t<=35.22)return {pose:Bay.chain(opening,t),up:Y,phase:0};
  let [s,h,u,span,y,x,fov,bank]=Bay.chain(flight,t);
  let side=rime(s)+u,lateral=rime(s+span)+x;
  let e=here(s,h,side),a=here(s+span,y,lateral);
  let [right,up]=basisAt(s,side);
  if(t>42.728&&t<44.177){
     const bend=smooth(42.728,43.282,t)*smooth(44.177,43.417,t);
     const lock=here(105.391,6.742,rime(105.391)+4.181);
     a=lerp(a,lock,bend*.581);
  }
  // One lens and focus in both atlases. The redirection matrix converts
  // chart coordinates from the inverse side back to the coastal lighthouse.
  // At the optical join the two views are coincident at every shutter sample.
  let k=smooth(50.923,52.434,t);
  if(k>0.){
    const o=here(period*.5,0.,1.07),base=basisAt(period*.5,1.07);
    let reverse=Tides.reverse?Bay.shot(Tides.reverse,t-76.):[10.4,21.28,-27.,10.,25.,-38.,56.,PI];
    const warp=i=>ax(o,base,mul([reverse[i]-10.,41.-reverse[i+1],-38.-reverse[i+2]],.1195));
    e=lerp(e,warp(0),k);a=lerp(a,warp(3),k);
    fov=mix(fov,reverse[6],k);bank=mix(bank,reverse[7]-PI,k);
    up=unit(lerp(up,base[1],k))
  }
  const f=unit(sub(a,e)),upright=unit(cross(f,abs(f[1])>.99998?Z:Y)),out=cross(upright,f),x0=unit(cross(f,up));
  // Blend the two banks with short, jerk-limited ramps around the nadir.
  // The crest at the lensing event buys the eye a few frames of stillness.
  function bankFrom(a,b,k){
    const phase=sat((t-a)/(b-a));
    const x=phase+(a<42?.0745:.065)*sin(PI*phase);
    const z=Math.min(x,1.-x);
    const eased=z<k?k*(z/k)**3*(1.-.5*z/k):z-.5*k;
    return x<=.5?eased/(1.-k):1.-eased/(1.-k)
  }
  const flightRoll=PI*(bankFrom(41.023,43.316,.203)+bankFrom(43.113,45.222,.217));
  const roll=atan2(dot(x0,out),dot(x0,upright))+bank+flightRoll;
  const pose=[...e,...a,fov,roll];
  if(t<36.71){
    let z=smooth(35.22,36.71,t);
    return {pose:lerp(Bay.chain(opening,t),pose,z),up:unit(lerp(Y,up,z)),phase:s*z}
  }
  return {pose,up,phase:s}
 }

// Side spray below the gunwale. The crest rolls out from the hull; each droplet
// is given a different launch delay and a ballistic path back to the water.
function cutwater(s){
 const rain=s.points(26340,`
   float i=float(gl_VertexID);
   vec3 h=hash33(vec3(i*.034871,19.87,mod(i,1157.)));
   vec3 v=hash33(vec3(i*.3121,mod(i,353.),311.));
   float side=gl_VertexID%2==0?1.:-1.;
   float phase=h.y;
   float life=fract(h.x+T*(1.48+1.779*v.x));
   float f=phase*2.-1.;
   float width=.127*sqrt(max(.01,1.17-f*f))*(1.-.197*abs(f));
   float launch=sm(.99,.394,phase)*(.72+.23*sin(T*4.16+phase*5.4));
   float group=sm(.76,.28,phase);
   float mist=.0045+.0611*pow(v.y,3.);
   float along=f*.346+life*(.086+.237*v.z);
   float lateral=side*(width+.016*(h.z-.5)+(.021+mist*1.16)*life*(.94+launch));
   float height=life*(1.-life)*(.118+.324*launch)*(.133+.861*v.y)*(.86+.39*sin(8.21*f+T*4.16));
   float rock=.011*sin(T*4.31+f*6.72)+.009*sin(T*3.194+phase*14.1);
   float water=mix(du.z,du.w,sat(.5+.5*f));
   vec3 local=vec3(lateral,height+rock*.481+.0013,along);
   p=vec3(eu.x,water,eu.z)+around(yy,eu.w)*local;
   float d=max(.03,dot(p-eye,cam[2]));
   float w=(.00113+.00327*sq(v.x))*R.y*fl/d;
   gl_PointSize=clamp(w+.691,1.,17.);
   info=vec4(life,w,v.z,launch);
 `,`
   float life=info.x;
   float radius=length(gl_PointCoord-.5);
   float alpha0=sm(.491,.093,radius)*sm(.0,.23,life)*sm(1.,.68,life);
   alpha0*=sm(.11,1.46,info.y)*sm(4.68,6.19,T)*sm(14.73,11.2,T);
   vec3 lit=vec3(.446,.712,.86)*.949+vec3(1.992,1.637,1.013)*pow(info.z,6.);
   col=lit*(.61+.57*info.w);
   alpha=alpha0*(.231+.446*info.z);
 `,{name:'归帆 · 艏波'});
 return (u,t)=>{if(t<=4.68||t>=14.73)return;s.alpha(true);rain(u);s.reset()}
}

// The rock is built with the same survey and the same random seed as in VII.
function island(m){Tides.island(m,0,0,10.,5.6,1,324,1)}

// Windward terns. Each flight is a banked curve, with a travelling pulse in
// the outer primaries. Closed wings have a dark trailing band in silhouette.
function terns(s,ctx){
 const m=mesh(),{grid,tag,tube,orb}=m;
 for(let j of [-1,1]){
   tag(1);
   for(let q of [-1,1]){
     grid(29,8,(u,v)=>{
       let a=u*u;
       let length=.222*(1.-pow(u,1.69))+.021;
       let root=-.081+.127*sin(4.341*u)-.097*a;
       return [j*u*.936,.071*sin(3.55*u)+.024*sin(PI*v)*(1.-u*.807)*q,root+length*(v-.263)]
     },true)
   }
   tag(2);
   for(let i=0;i<8;i++)grid(9,2,(u,v)=>{
      const x=.611+.305*i/7;
      const z=-.071+.128*sin(4.341*x)-.096*x*x;
      const h=.089*(1.-Math.abs(i-4)*.126);
      return [j*(x+.104*u),.067*sin(3.55*(x+.104*u)),z-(.09-.008*i)*u+.042*(1.-u)*v]
   },true);
   tag(1);m.face([j*.032,.014,-.118],[j*.117,.017,-.422],[0,.008,-.293],[0.,0.,0.]);
 }
 tag(1);orb([0,0,.0],.063,.065,.227,14,7);orb([0,.036,.19],.051,.053,.063,10,7);
 tag(2);orb([0,.068,.191],.047,.023,.066,10,5);
 tag(3);tube([0,.032,.223],[0,.026,.367],.026,.003,7);
 const fly=s.solid(m,`
   float i=float(gl_InstanceID);
   vec3 h=hash33(vec3(i,.2173*i,5.815));
   
   float a=.41+.802*(T-51.14)+1.41*i;
   float beat=(T-51.14)*(9.76+3.4*h.x)+4.51*i;
   float kick=(.243+.757*sm(.1,.56,sin(a*2.561+.743*i)));
   float ext=abs(A.x),hand=sign(A.x);
   float w=kick*(.47*sin(beat-.79*ext)+.16*sin(beat*2.13-1.06*ext))+.19;
   p.y+=.57*sm(.033,.739,ext)*w;
   p.x-=hand*(1.-cos(w))*.34*ext;
   p.z+=.073*ext*cos(.5*beat+.6);
   vec3 shift=vec3(9.61*sin(a),2.687+.51*i+.394*cos(a*1.096)+.11*h.z,5.636+3.45*cos(a)+2.61*h.y);
   if(i>5.){
      shift=vec3((i-9.1)*1.477-3.21*(T-51.6),3.391+.876*h.x+.436*sin(a),3.371+4.731*h.z+.661*sin(.61*i));
   }
   vec3 forward=i<=5.?normalize(vec3(9.61*cos(a),-.53*sin(a*1.096),-3.45*sin(a))):normalize(vec3(-3.21,.317*cos(a),1.86));
   vec3 x=normalize(cross(yy,forward));
   mat3 pose=mat3(x,cross(forward,x),forward)*around(zz,i<=5.?.47*sin(a):.226*cos(a));
   float station=lengthM*.5;
   mat3 frame=coordinates(station,1.07);
   vec3 origin=locate(frame,station,1.07,.0);
   float span=(.247+.176*h.z)*(i<=5.?1.31:.86);
   p=origin+frame*(shift+pose*p*span);
   n=frame*pose*n;
   extra.w=kick;
 `,`
   float g=sat(dot(N,normalize(vec3(.32,-.39,-1.))));
   vec3 white=mix(vec3(.051,.079,.124),vec3(.806,.747,.598),g);
   vec3 rim=vec3(.543,.257,.107)*pwr(1.-sat(dot(V,N)),2.671);
   col=(info.x<1.5?white:info.x<2.5?vec3(.024,.031,.041):vec3(.762,.134,.023))+rim;
   col*=.637+.118*extra.w;
   col=vapor(col,wp,V);
 `,{name:'灯塔边的燕鸥'});
 return (u,t)=>{if(t>46.31&&t<53.141)fly(u,13)}
}
function home(s,ctx){
 const dock=new Map();
 const {gl:g}=s;
 const m=mesh();Tides.boat(m);
 const yawl=s.solid(m,`
   vec3 o=eu.xyz,v=p;
   float k=H.x;
   if(k==5.){
     float ripple=(.091*sin(C.y*8.5+T*3.+C.x*7.)+.033*sin(C.y*13.+T*5.+C.x*17.));
     v.x+=(H.y>1.5?1.:sin(C.x*PI)*(.2+.8*sq(C.y)))*ripple;
     if(H.y>1.5)v.y+=.104*C.x*sin(T*5.+C.x*11.);
   }
   mat3 spin=around(yy,eu.w)*around(xx,du.x)*around(zz,du.y);
   p=spin*v*.141+o;n=spin*n;
 `,`
  float k=floor(info.x+.5);
  vec3 sun=normalize(solarPos-wp),base=vec3(.027,.08,.106),spec=vec3(.041);
  float rough=.46,l=dot(sun,N);
  float sh=shadow(wp+N*.00172,.000071);
  float glow=.0;
  if(k==1.){
   base=mix(vec3(.042,.107,.141),vec3(.008,.03,.049),sm(.49,.52,st.y));
   base=mix(base,vec3(.442,.067,.013),1.-sm(.37,.43,st.y));
   base*=1.-.68*lines(st.y*9.,.029);rough=.23;
  }
  if(k==2.){base=vec3(.697,.31,.061);spec=base*.8;rough=.23;}
  if(k==3.||k==4.){
    vec2 q=vec2(st.x*17.,st.y*6.);
    base=mix(vec3(.097,.026,.008),vec3(.483,.17,.034),.75*v2(q)+.214*v2(q*3.));
    rough=.416;
  }
  if(k==5.){
    float seam=lines(st.x*10.,.012);
    float rr=.043*sin(st.x*172.+sin(st.y*6.)+sin(4.*T+12.*st.y)*.82);
    float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
    base=mix(vec3(.427,.004,.013),vec3(.848,.016,.003),sm(.05,.761,st.x));
    N=sideN(mix(N,faceN(wp,N),.32),V);
   l=dot(sun,N);
   base*=.71+rr+.212*v2(st*vec2(24,7))-.45*seam+.118*sin(st.x*63.)+.048*v2(st*vec2(90,16));
    if(info.y<.5){
     float stamp=compassRose(st,length(fwidth(st)));
     base=mix(base,vec3(.82,.55,.206),sat(stamp)*.861);
    }
    base=mix(base,vec3(.298,.004,.017),lines(edge,.012)*sm(.06,.03,edge)*.88);
   base+=vec3(.51,.286,.063)*sm(.004,.001,abs(edge-.021))*.64;
    glow=(.174+.659*sat(-l)+.22*abs(l))*(.79-.34*sm(.09,.017,edge))*(.73+.27*sh);
    base*=1.-.314*sm(.051,.006,edge);
    base*=.736+.387*sm(.014,.233,st.y)+.062*vl(wp*62.);
    spec=vec3(.003);rough=.826;
  }
  if(k>5.)base=vec3(.137,.071,.026);
  if(k==7.){base=vec3(.006,.03,.056);spec=vec3(.36);rough=.123;}
  if(k==8.){base=vec3(.937,.534,.132);glow=4.61;spec=vec3(.194);rough=.15;}
  if(k<4.9)base*=.566+.289*sm(.84,1.22,wp.y);
  vec3 H=normalize(V+sun);
  col=base*(vec3(.303,.353,.401)*(.63+.37*sh)+sat(l)*sunlight(wp)*sh+glow);
  col+=specular(N,V,sun,rough,spec)*sh*sunlight(wp);
  col+=vec3(.96,.489,.162)*.161*pwr(1.-dot(N,V),4.);
  col=vapor(col,wp,V);
 `,{name:'小红帆'});
 const n=mesh();Tides.tower(n);island(n);
 const lamp=s.solid(n,`
   mat3 frame=coordinates(lengthM*.5,1.07);
   vec3 o=locate(frame,lengthM*.5,1.07,.0);
   if(H.x>14.5){
     vec3 root=K.w>.01?K.xyz:A;
     vec3 origin=root+vec3(10.,0.,-38.);
     float dd=vl(origin*.82+14.)-.45;
     if(H.x>16.5)p.x+=sm(.09,2.4,A.y-root.y)*.104*sin(origin.z*1.74+(T-76.)*2.33);
     p.y+=clamp(root.y+.05,.0,1.)*dd*((H.x<15.5||K.w>.01)?.83:.37);
   }
   extra.xyz=p;
   p=o+frame*vec3(p.x,p.y,-p.z)*.1195;
   n=frame*vec3(B.x,B.y,-B.z);
   extra.w=A.y;
 `,`
   float k=info.x,y=extra.w;
   vec3 sand=extra.xyz;
   vec3 base=vec3(.79,.735,.579);
   float time=T-76.;
   float swing=time*.68-.26;
   vec2 az=vec2(sin(swing),cos(swing));
   vec3 spec=vec3(.03),emit=vec3(0.);
   mat3 localBase=coordinates(lengthM*.5,1.07);
   vec3 localV=(V*localBase)*vec3(1,1,-1);
   vec3 localN=(N*localBase)*vec3(1,1,-1);
   if(k<9.9){base=vec3(.427,.205,.034);spec=vec3(.621,.357,.068);}
   else if(k<10.5){
     base=whitewash(sand,vec3(.825,.761,.619));
     base*=(.76+.24*sm(3.8,6.,y))*masonryShadow(sand);
     spec=vec3(.021);
     N=bump(N,wp,.000153*vl(sand*64.)+.00031*vl(sand*17.));
   }else if(k<11.5){base=vec3(.021,.069,.081)*(.67+.59*vl(sand*9.));spec=vec3(.142,.199,.197);}
   else if(k<12.5){
     emit=lantern(sand,localV,az);
     base=vec3(.016,.038,.046);
     spec=vec3(.161);
   }
   else if(k<13.5){
     base=mix(vec3(.027,.212,.163),vec3(.082,.332,.252),sm(.411,.731,vl(sand*4.)))*(.768+.63*vl(sand*35.));
     spec=vec3(.113,.202,.17);
   }else if(k<14.5){
     float gl=sm(.11,.24,abs(reflect(-localV,localN).y));
     base=vec3(.007,.038,.059);
     emit=vec3(.046,.158,.171)*gl+.19*vec3(.761,.237,.05)*pwr(1.-gl,3.);
     spec=vec3(.213);
   }
   else{
     vec3 local=sand+vec3(10.,0.,-38.);
     float layer=f3(local*vec3(2.71,.61,2.71)+13.41);
     float bed=f3(local*vec3(.34,.71,.43)+layer*.23);
     float cuts=f3(local*vec3(7.,2.2,7.));
     float coat=sm(.081,.57,-N.y+(bed-.52)*1.51)*sm(.49,2.28,y);
     float moss=vl(local*3.6)+vl(local*9.)*.54+vl(local*23.)*.25;
     base=mix(vec3(.014,.026,.032),vec3(.192,.148,.118),sm(.38,.73,bed)*.76)*(.34+layer);
     base=mix(base,vec3(.12,.183,.036)*(.54+cuts*1.4),coat);
     base*=.13+cuts*.61+.362*moss;
     base+=vec3(.041,.067,.012)*sm(.52,1.36,moss)*sm(.235,.81,layer)*sm(1.,2.,y);
     base*=.61+.386*sm(.0,1.34,y);
     vec3 old=N;N=bump(old,wp,.0182*layer+.0064*cuts+.0034*moss);
     if(k>16.5){
       base=k<17.5?vec3(.097,.063,.029):mix(vec3(.012,.119,.073),vec3(.318,.382,.052),sq(info.z))*(.44+.64*st.y+.46*cuts);
       emit=base*vec3(.263,.241,.123)*sm(.22,.92,st.y);
       N=mix(N,old,.68);
     }
   }
   vec3 ld2=normalize(vec3(-.231,-.84,-.739));
   float sh=shadow(wp+.0021*N,.000182);
   col=base*(vec3(.233,.359,.51)*(.45+.55*sh)+vec3(.996,.727,.321)*sat(dot(N,ld2)));
   float relief=sm(50.,52.83,T); 
   col*=1.-.51*relief;
   if(k>14.5){
      float beach=sat(.46+.56*sm(.3,3.41,y));
      float penumbra=sm(2.731,4.663,length(sand.xz));
      float canopy=sm(4.19,2.58,abs(sand.x-.441*sand.z))*sm(-.64,2.,sand.z);
      col*=vec3(.716,.766,.751)*(.36+.671*penumbra)*beach*(1.-.56*canopy);
      col+=vec3(.04,.071,.114)*beach*(1.-sm(5.,9.14,T));
      col+=vec3(.026,.044,.082)*base;
   }
   if(k<10.5)col*=.77+.238*sm(3.36,6.14,y);
   if(k==14.)col+=vec3(.068,.117,.181)*(.156+.79*sat(reflect(-V,N).z));
   if(k<11.5||(k>12.5&&k<14.5))emit+=lanternTint(sand,localN,az)+galleryMetal(sand,localN,localV,k);
   col+=specular(N,V,ld2,k<14.5?.29:.38,spec)*1.8+emit;
   if(k<14.5)col+=fres(spec,abs(dot(N,V)))*vec3(.217,.34,.442)*.682;
   col=vapor(col,wp,V);
 `,{name:'白灯塔',f:Tides.fresnelStack});
 // The same shaft that will reappear on the inverted coast. It is clipped
 // by the rebuilt lighthouse and the ridge, with its motion in beacon time.
 const cone=mesh();
 cone.grid(77,3,(u,v)=>[.185+9.763*u,v*2.-1.,0.]);
 const shaft=s.solid(cone,`
    mat3 frame=coordinates(lengthM*.5,1.07);
    vec3 light=locate(frame,lengthM*.5,1.07,.1195*19.54);
    float a=(T-76.)*.68-.26;
    vec3 beam=normalize(frame*vec3(sin(a),.457,-cos(a)));
    vec3 side=normalize(cross(eye-light,beam));
    p=light+beam*A.x+side*A.y*(.077+.083*A.x);
    extra=vec4(A.xy,dot(normalize(eye-p),beam),A.x/.1195);
    n=normalize(eye-p);
 `,`
    float r=extra.y*extra.y;
    float dust=vl(wp*4.137+T*.11);
    float haze=exp(-2.48*r)*sm(.99,.62,r)*(.69+.39*dust);
    float opening=sm(1.46,2.22,extra.w);
    float far0=sm(82.,36.,extra.w)*sm(48.76,50.81,T);
    float v=extra.z*extra.z;
    col=vec3(1.,.614,.192)*(1.019+.77*v*v);
    alpha=haze*far0*opening*(.36+.71*v*v)/(1.+extra.x*.53);
 `,{name:'光柱入海'});
 const mirrored=ctx.makeFbo(1280,720,true);
 const body=(u,t)=>{
   yawl(u);lamp(u)
 };
 const reflect=(u,t)=>{
  const m={...u,eye:[u.eye[0],2*depth-u.eye[1],u.eye[2]],cam:u.cam.map((x,i)=>i%3===1?-x:x)};
  ctx.target(mirrored);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  if(t>4.46&&t<17.13){s.opaque();yawl(m);s.reset()}
  if(t>48.71&&t<53.03){s.opaque();m.eye[1]=-2*depth-u.eye[1];lamp(m);s.reset()}
  u.refl=mirrored.tex;
 };
 return {body,reflect,shaft}
}
const wardLight=`
 float k=floor(info.x+.3);
 float seed=info.y;
 float size=extra.x;
 vec3 lift=normalize(extra.yzw);
 vec3 stone=vec3(.165,.173,.188),spec=vec3(.12,.15,.17),glow=vec3(0.);
 float rough=.46;
 float sunDot=dot(lift,lightDir),night=sm(.49,-.184,sunDot);
 float room=sm(.01,.72,seed);
 if(k==0.||k==1.){
    // Fine glass mullions at the quays, larger cells towards the vanishing
    // point. Window light is integrated below the footprint of a screen pixel.
    float art=sm(.637,.91,seed);
    float aspect=info.z/max(.004,size);
    float glass=sm(.06,.47,seed);
    float brass=sm(.187,.692,seed);
    float prestige=sm(.611,.814,seed);
    float roof=sm(.79,.99,abs(dot(lift,N)));
    float tier=info.w;
    float facade=sm(.11,.31,info.z);
    vec3 r0=reflect(-V,N);
    float refl=dot(r0,lift);
    float day=sm(-.337,.47,sunDot);
    float wall=abs(dot(lift,N));
    float nx=max(3.,floor(size*(17.4+9.6*seed)+.73));
    float ny=max(3.,floor(info.z*(17.+4.32*seed)+.18));
    if(tier==1.){nx=max(4.,floor(size*22.));ny=max(4.,floor(info.z*26.));}
    vec2 tile=st*vec2(nx,ny);
    vec2 ix=floor(tile);
    vec2 uv=abs(fract(tile)-.5);
    vec2 f=clamp(fwidth(tile),vec2(.002),vec2(4.));
    vec2 bar=smoothstep(vec2(.416,.377)-f*.5,vec2(.418,.38)+f*.5,uv);
    vec2 inner=1.-smoothstep(vec2(.319,.342)-f*.5,vec2(.398,.369)+f*.5,uv);
    float close=sm(.67,.12,max(f.x,f.y));
    float window=(1.-bar.x)*(1.-bar.y);
    float trimmed=sm(.15,.337,st.y);
    float part=mod(ix.y+floor(seed*13.),7.);
    float blind=part<1.?sm(.4,.096,abs(fract(tile.y)-.27)):.0;
    float fine=sm(.41,.094,f.x);
    float blinds=lines(tile.y*1.97,.047)*window;
    float glassStrip=lines(tile.x*.5,.029);
    float cornice=lines((tile.y+floor(seed*13.))/7.,.043);
    float pilaster=sm(.071,.056,abs(st.x-.5)-.397);
    float edge=max(lines(st.x,.046),lines(st.y,.019))*sm(.652,.117,length(fwidth(st)));
    float thin=lines(st.x,.013);
    float room=hash21(ix+21.688*seed);
    float unitBlock=hash21(floor(ix/vec2(2.,3.))+vec2(1.,21.*seed));
    float g=hash21(vec2(ix.x,seed*19.));
    float local=sm(.217,.847,room*.817+.187*g+.16*unitBlock);
    float litWindow=sm(.513,.68,.533*room+.35*unitBlock+.134*g);
    float color=hash21(vec2(ix.y+seed,ix.x*4.17));
    float temperature=sm(.21,.908,seed*.74+.53*color);
    vec3 candle=mix(vec3(1.,.517,.141),vec3(.681,.814,1.),sm(.59,.98,temperature));
    float lamp=inner.x*inner.y*litWindow*(.221+.751*local);
    float windows=mix(.077+.076*seed,lamp,close)*(.8+.2*trimmed);
    // Amber-coloured ceramic and blue reflected sky, with narrow bands of
    // brass at the mechanical floors. The roof uses a separate surface.
    vec3 patina=mix(vec3(.023,.069,.077),vec3(.156,.189,.211),seed);
    vec3 panel=mix(vec3(.172,.184,.213),vec3(.69,.374,.098),brass);
    vec3 glazing=mix(vec3(.007,.027,.046),vec3(.021,.081,.127),glass);
    float gleam=sm(.017,.212,refl)*sm(.716,.338,refl);
    float streak=sm(.19,.36,refl)*.321+.16*gleam+.37*sm(.19,.016,abs(refl-.061));
    glazing+=vec3(.027,.093,.198)*streak*(.33+.721*day);
    glazing*=.813+.299*mix(seed,room,close);
    vec3 steel=mix(glazing,panel*.32,sat(.25+close*(.374*bar.x+.347*bar.y+.14*blind)));
    float frame=sat(cornice*.761+thin+.313*edge+.53*glassStrip+.279*blinds);
    if(k==1.){
       float stonework=sm(.52,.844,seed);
       steel=mix(steel,mix(vec3(.611,.476,.342),vec3(.38,.457,.493),stonework),.156+.276*sm(.17,.07,aspect));
       frame=max(frame,lines(st.x*3.,.071)*.381);
    }
    stone=mix(steel,panel,.767*frame);
    spec=mix(vec3(.239,.376,.439),vec3(.702,.451,.186),sat(frame*1.22));
    glow=candle*windows*(.367+1.096*night)*facade;
    glow+=mix(vec3(.093,.256,.407),vec3(.772,.294,.031),seed)*thin*.469*(.3+.715*night);
    if(tier==1.){
      // Echo of the recursively divided canyon.
      float chamfer=lines(st.x,.021)*.464+.426*lines(st.y,.019);
      float inset=sm(.011,.0037,abs(max(abs(st.x-.5),abs(st.y-.5))-.446));
      stone=mix(stone,vec3(.611,.372,.168),sat(chamfer+.26*inset));
      glow+=vec3(.511,.214,.041)*chamfer*.416;
      float inset1=sm(.151,.107,max(abs(fract(st.x*3.)-.5),abs(fract(st.y*3.)-.5)));
      float band1=sm(.07,.054,abs(max(abs(st.x-.5),abs(st.y-.5))-.303));
      float depth=sm(.037,.222,max(abs(st.x-.5),abs(st.y-.5)));
      stone*=.53+.177*seed+.27*depth-.151*band1;
      stone*=1.-.639*inset1*sm(.29,.01,max(f.x,f.y));
      glow*=.917+.514*seed;
      glow*=vec3(1.,.824,.496);
      glow+=vec3(.481,.206,.03)*lines(st.y*3.,.024)*sm(.577,.063,max(f.x,f.y));
      spec*=.71;
    }
    float roofSeam=max(lines(st.x*4.,.033),lines(st.y*5.,.031));
    float rv=sm(.217,.081,length(st-.5));
    rough=.186+.094*frame+.086*bar.y;
    stone=mix(stone,mix(patina,vec3(.043,.053,.068),sat(roofSeam*.794+rv*.36)),roof);
    glow*=1.-.986*roof;
    rough+=.171*roof;
 }else if(k==17.){
    // A metallic face is etched with smaller reproductions of its own void.
    vec2 z=abs(st-.5)*2.;
    float edge=max(z.x,z.y);
    float lip=lines(st.x,.038)+lines(st.y,.038);
    float s0=sm(.076,.012,abs(edge-.824));
    float fil=sm(.016,.004,abs(edge-.866));
    float lane=sm(.039,.021,abs(edge-.516))*.647;
    float cavity=0.;
    float ridge=0.;
    float wire=0.;
    float density=1.;
    vec2 g=clamp(fwidth(st),vec2(.00001),vec2(.41));
    float footprint=max(g.x,g.y);
    vec2 h0=st;
    for(int i=0;i<4;i++){
       vec2 q=abs(fract(h0)-.5)*2.;
       float d=max(q.x,q.y);
       float focus=sm(.371,.027,footprint);
       float shape=sm(.436,.307,d);
       cavity+=shape*focus*density;
       ridge+=sm(.083,.021,abs(d-.413))*focus*density;
       wire+=sm(.041,.014,abs(d-.691))*focus*density;
       density*=.754*(1.-shape);
       h0*=3.;
       footprint*=3.;
    }
    float minnow=sm(.611,.14,length(g));
    float keyway=sm(.042,.016,abs(max(abs(st.x-.5),abs(st.y-.5))-.29));
    vec2 dim=floor(9.+max(vec2(0.),vec2(size,info.z)-vec2(.294))*33.);
    vec2 cell=floor(st*dim);
    vec2 pane=abs(fract(st*dim)-.5);
    vec2 gridwidth=min(vec2(.71),g*dim);
    vec2 lights=1.-smoothstep(.296-.51*gridwidth,.432+.43*gridwidth,pane);
    float lattice=hash21(vec2(seed*131.,7.)+cell);
    vec3 brass=mix(vec3(.271,.143,.041),vec3(.962,.653,.226),seed);
    vec3 crystal=mix(vec3(.009,.012,.017),vec3(.031,.071,.127),sat(.63*seed+.36*lattice));
    float face=sm(.414,.697,seed)*(.414*lattice+.51);
    float collar=sat(.64*lip+.692*s0+.731*ridge+.276*wire+lane);
    float occl=1.-.871*sat(cavity);
    float sheen=sm(.241,.381,abs(dot(N,lift)));
    float hot=sat(.12+.234*sheen+.181*seed+.231*lattice);
    stone=mix(crystal,brass*.391,collar)*occl;
    stone+=.27*crystal*minnow*keyway;
    glow=brass*(.174*collar+.43*fil+.181*wire)*hot;
    float lit=lights.x*lights.y;
    float dots=sm(.761,.944,lattice)*sm(.276,.793,seed);
    glow+=(vec3(1.214,.548,.069)*dots*(lit+.031)+vec3(.003,.007,.01))*occl*.741;
    glow*=.573+.731*face;
    rough=.236+.134*seed;
    spec=mix(vec3(.166,.221,.281),vec3(.441,.311,.149),collar);
    spec*=.512*occl;
    float height=mix(.032,.071,seed)*(.21*s0+.47*lip-.73*sat(cavity)+.27*ridge+.16*wire+.09*fil+.033*lattice-.04*lit);
    N=bump(N,wp,min(size,.36)*height*sm(.19,.016,max(g.x,g.y)));
    glow+=brass*(.093*ridge+.064*wire+.036*fil)*(.177+.716*seed);
    rough+=.129*sat(1.-occl);
 }else if(k==2.){
    stone=mix(vec3(.492,.333,.181),vec3(.952,.85,.669),room);
    spec=vec3(.136,.112,.092);
 }else if(k==3.||k==7.){
   stone=vec3(.42,.189,.034);
   spec=vec3(.89,.561,.176);rough=.237;
   glow=vec3(.101,.032,.004)*(.513+.74*night);
 }else if(k==4.){
   stone=vec3(.03,.124,.186);
   spec=vec3(.166,.414,.633);rough=.29;
 }else if(k==5.){
   stone=vec3(.584,.013,.006);rough=.326;
 }else if(k==6.){
   stone=vec3(.42,.69,.881);rough=.248;
 }else if(k==8.){
   stone=vec3(.025,.048,.052);
   spec=vec3(.24,.213,.166);rough=.289;
 }else if(k==9.){
   stone=vec3(.004,.066,.069);spec=vec3(.071,.331,.436);rough=.163;
 }else if(k==10.){stone=gold*.522;glow=vec3(2.51,.944,.129)*(1.+room*.931);}
 else if(k==11.){stone=skyBlue*.436;glow=vec3(.046,.679,1.46);}
 else if(k==12.){stone=vec3(.101,.151,.184);spec=vec3(.254,.296,.371);}
 else if(k==13.){stone=vec3(.514,.4,.341);}
 else if(k==14.){stone=skyBlue*.167;glow=vec3(.043,.461,.691)*(.23+.71*night);}
 else if(k==15.){stone=gold*.39;glow=vec3(.731,.391,.119)*(.381+.689*night);}
 else if(k==16.){stone=vec3(.043,.189,.172);spec=vec3(.61,.529,.278);}
 vec3 r=reflect(-V,N);
 float nv=sat(dot(N,V));
 float occ=shadow(wp+cu.w*.73*N,.000157);
 float day=sat(dot(N,lightDir));
 vec3 c=stone*(fillLight(lift)*(.537+.18*seed)+day*sunlight(wp)*occ);
 c+=specular(N,V,lightDir,rough,spec)*sunlight(wp)*occ;
 c+=fres(spec,nv)*(.453*sm(-.01,.641,dot(r,lift))+.31*sm(.13,.0,abs(dot(r,lift)+.03)))*vec3(.451,.664,1.);
 c+=glow;
 if(info.w>.999&&info.z>.013&&(k==17.||k==1.||k==0.)){
    vec3 centre0=locate(coordinates(38.24,river(38.24)+.98),38.24,river(38.24)+.98,4.841);
    vec3 fill=normalize(centre0-wp);
    float side=sm(.106,.952,dot(N,fill));
    float fac=sm(.62,.11,seed);
    vec3 goldLight=vec3(1.,.47,.137);
    c*=.456+.094*room+.207*side;
    c+=goldLight*(.147*side*(.18+seed)+.601*specular(N,V,fill,.426,spec).r+.194*pwr(dot(fill,r),11.));
    c+=glow*.373;
    if(k==17.){
      float back=sm(.117,.876,dot(fill,-V));
      float altitude=sm(.76,.1,abs(dot(lift,V)));
      c*=.463+.193*side;
      c+=glow*(.217+.473*side);
      c+=goldLight*(.171*specular(N,V,fill,.242+.13*seed,spec).r+.271*pwr(dot(fill,r),19.));
      c+=vec3(.037,.069,.114)*(.19+.19*altitude)*(.37+.63*seed);
    }
 }
 float orbital=weather.z*sm(28.,63.,dist);
 if(orbital>.0){
   float centre=.24+.71*solarFace(wp);
   float projection=sm(.139,.776,abs(dot(N,lightDir)));
   float window=sm(.693,.899,seed+.079*abs(N.x));
   float warm=sm(-.436,.359,cos(.963*wp.x+wp.z*.831)+.271*sin(wp.z*.618));
   float scatter=sm(.331,.661,.714*seed+.174*abs(N.y));
   vec3 dusk=mix(vec3(.179,.211,.292),vec3(.961,.646,.374),sat(.21+projection*centre));
   vec3 flame=mix(vec3(.341,.623,.846),vec3(1.,.456,.106),.53+.47*warm);
   vec3 light=mix(c*vec3(.47,.81,1.364),c*dusk,.642);
   light+=glow*(.184+.717*centre)*(1.397+.818*warm);
   if(info.w>.99&&(k==17.||k==1.||k==0.||k==3.||k==8.||k==15.)){
      float lens=sm(.639,.14,abs(dot(N,normalize(wp-vec3(41.,4.,15.)))));
      float brass=sm(.941,.179,abs(st.x-.5)*1.324)*sm(.08,.184,size);
      light=.453*light+glow*(.257+.574*window);
      light+=flame*window*brass*(.083+.139*scatter)*(.52+1.11*projection);
      light+=vec3(.008,.039,.071)*(.11+.367*scatter);
      light+=vec3(1.,.446,.089)*(.156+.587*window)*lens*projection*pow(.371+scatter*.54,3.);
      if(k==15.)light+=vec3(1.719,.754,.119)*(.931+window*.441);
      if(k==17.)light*=.62+.331*seed;
   }
   c=mix(c,light,orbital);
 }
 if(k==7.||k==9.)c+=fres(spec,nv)*(.327+1.126*sm(.212,.019,abs(r.y+.21*r.z))+.943*sm(.639,.79,r.z)*pwr(r.y,2.));
 col=vapor(c,wp,V);
`;
function capitals(s,ctx,atlas){
 const m=mesh(),r=rand(4131);
 const foundation=[],pos=[],span=[],colors=[];
 m.box(O,1,1,1);
 let anchor;
 function at(s,u,y,yaw=0){anchor=[s,u,y,yaw]}
 function block(k,x,y,z,w,h,l,seed=r()){
   foundation.push(...anchor);pos.push(x,y,z);span.push(w,h,l);colors.push(k,seed,h,anchor[0]>=22.89&&anchor[0]<41?1:0);
 }
 function vertical(s,u,y,w,h,k=1,crown=false){
   at(s,u,y,r()*.25-.13);
   const rng=r(),v=w*(.66+r()*.48);
   block(k===2&&rng<.739?1:k,0,h*.5-.156,0,w,h+.312,v,rng);
   // A stone or glass drum, roof equipment and independent side fins.
   // Separate the river-facing terraces from the high-rise skyline.
   if(h>.263){
     const yScale=Math.min(h*.28,w*.53);
     const off=(rng-.5)*w*.412;
     const split=Math.max(.17,1-rng);
     const top=k===2&&rng>.47?13:4;
     if(h>.47&&rng<.819){
       let f=rng*.236+.039;
       block(top,off,h*.658,0,w*.808,h*.742,v*(.64+f),rng);
       block(3,off,h*1.027,0,w*.792,.011,v*.758,rng);
       if(k!==0&&rng>.173){
           block(8,off,h+.034,-v*.251,w*.327,.066,v*.204,rng);
           block(12,-off,h+.014,v*.124,w*.646,.021,v*.416,rng);
       }
     }
     if(h>.56&&rng>.3)for(let i of [-1,1]){
       let x=w*(i*.478),z=v*.061;
       let a=(.877+.146*split);
       block(k==0?8:2,x,h*.5-.01,z,w*.129,h*a,v*.316,rng);
       block(3,x,h*.5-.011,-v*.42,w*.107,h*a,v*.088,rng);
       if(h>.91)block(15,x,h*.5,-v*.471,.012,h*a,.007,rng)
     }
     if(k===2&&rng<.69){
       let h0=.057+h*.381;
       block(4,-.041*w,h0*.5,0,w*1.16,h0,v*1.14,rng);
       block(3,-.04*w,h0+.011,0,w*1.19,.014,v*1.162,rng)
     }
   }
   if(h>.37){
     block(k===8?4:3,0,h,0,w*1.09,.042,v*1.09);
     if(rng<.416)block(15,0,h-.026,0,w*1.029,.009,v*1.019);
     if(rng>.73||crown){
       block(2,0,h+.087,0,w*.81,.164,v*.81);
       block(3,0,h+.176,0,w*.74,.04,v*.74);
       block(k===0?14:15,0,h+.212,0,w*.324,.014,v*.317);
     }
   }
   if(crown){
      for(let i=0;i<4;i++){
       let a=1.-i*.158;
       block(i===3?3:1,0,h+.13+.182*i,0,w*a,.284,v*a);
       block(i===3?10:3,0,h+.235+.182*i,0,w*a+.021,.027,v*a+.021);
      }
      block(3,0,h+.871,0,w*.064,.644,v*.064);
      block(10,0,h+1.2,0,.026,.045,.026);
      for(let d of [-1,1])for(let e of [-1,1])block(k===0?3:2,w*d*.475,h*.47,v*e*.475,w*.118,h*1.08,v*.125)
   }
 }
 function sprawl(start,side,nx,ny,gap,length,base,tall){
   for(let i=0;i<nx;i++){
     const f=(i-nx*.5)/nx,x=start+length*f;
     let edge=rime(x)+side*2.16;
     while(atlas.look(x,edge)<.021&&abs(edge)<8.)edge+=side*.1;
     for(let j=0;j<ny;j++){
       const u=edge+j*side*gap*1.137;
       if(abs(u)>10.3)continue;
       let y=atlas.look(x,u);
       if(y>1.334||y<-.017||r()<.143)continue;
       const area=exp(-f*f*16.-sq((j-ny*.47)/ny));
       const high=(.17+r()*.89)*(.41+area*.79)*tall;
       const crown=j===2&&r()>.834&&area>.391;
       vertical(x+.017*r(),u,y,gap*(.641+r()*.369),high,base===0?0:r()<.36?1:2,crown);
     }
   }
 }
 function sq(x){return x*x}
 sprawl(-10.,-1,47,9,.224,10.1,1,1.06);
 sprawl(-5.81,1,21,6,.193,5.84,1,.42);
 sprawl(9.1,-1,27,8,.244,7.76,1,.64);
 sprawl(18.6,1,16,7,.237,4.,0,.71);
 sprawl(78.,1,24,8,.27,7.81,1,.47);
 sprawl(134.,-1,58,10,.221,15.33,0,1.42);
 sprawl(126.,1,37,7,.264,11.41,0,.73);
 sprawl(163.,1,42,8,.267,13.1,0,.892);
 sprawl(184.,-1,46,9,.243,13.6,1,1.09);
 sprawl(186.,1,38,8,.249,13.61,1,.879);
 sprawl(-152.,1,59,9,.226,13.9,0,1.11);
 sprawl(-133.,-1,59,8,.296,17.3,1,.74);
 sprawl(-189.,1,51,9,.298,16.7,1,1.32);
 sprawl(-63.,-1,56,10,.29,15.2,0,1.21);
 sprawl(-87.,1,29,7,.29,9.6,0,1.43);
 // Three actual generations of perforated piers. A core bearing a load is
 // repeated at the eight outer corners of its parent, never in its aperture.
 // Re-use a single box mesh for the glazing, metal and the suspended fragments.
 let lock=rand(85827),stone=rand(18396);
 let bank=1,centreY=0,half=1;
 function sponge(x,y,z,radius,l,loose=false){
   if(!l){
     const charm=lock(),stride=.809+.151*lock();
     const val=lock(),w=radius*stride;
     const angle=bank*x/half;
     let porous=angle<-.77||(!loose&&y>centreY+.76*half)||stone()<.048;
     let scale=loose?.793+.187*stone():1.;
     if(porous&&radius>.273){
        const a=w*.357;
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)if(abs(i)+abs(j)+abs(k)>1){
          let size=a*(.76+.219*stone())*scale;
          let tint=stone();
          block(17,x+a*i,y+a*j,z+a*k,size,size,size,tint);
        }
        if(charm<.38)block(8,x,y,z,w*.283,w*1.13,w*.283,val);
     }else{
        block(17,x,y,z,w*scale,w*scale,w*scale,val);
        if(charm>.661)block(15,x,y+.233*w,z,w*1.036,w*.013,w*1.036,val);
        if(charm>.836)block(8,x,y,z,w*.321,w*1.135,w*.337,val);
        if(charm<.171)block(3,x,y+.421*w,z,w*1.068,w*.031,w*1.045,val);
        if(charm<.063)block(3,x,y-.351*w,z,w*1.079,w*.033,w*1.071,val);
     }
     return;
   }
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++)if(abs(a)+abs(b)+abs(c)>1){
      sponge(x+a*radius/3.,y+b*radius/3.,z+c*radius/3.,radius/3.,l-1,loose)
   }
 }
 for(let i=0;i<5;i++)for(let side of [-1,1]){
   const t=23.+4.407*i+side*.043;
   const height=1.887+.616*cos(i*2.43);
   const size=3.863+.709*sin(1.231*i+.626*side);
   bank=side;centreY=size*.619;half=size*.5;
   const river=rime(t);
   at(t,river+side*(5.397+.391*cos(i*1.16)),0.,[.061,.08,.031,.07,.082][i]);
   sponge(0,size*.619,0,size,2);
   for(let d of [-1,1])for(let e of [-1,1]){
      const x=d*size*.338,z=e*size*.338;
      block(8,x,size*.047,z,size*.185,size*.452,size*.164,lock());
      block(3,x,size*.136,z,size*.217,.046,size*.22,lock());
      block(15,x,size*.081,z,size*.254,.022,size*.26,lock());
      block(17,x,size*.092-.07,z,size*.239,size*.422,size*.238,lock());
      for(let j of [-1,1]){
         block(3,x+j*.095*size,size*.133,z,.026,size*.483,.119,lock());
         block(15,x,size*.061,z+j*.113*size,.024,size*.331,.041,lock());
      }
   }
   for(let j of [-1,1]){
      const at0=size*(.616+j*.326);
      const line=(y,fill,h)=>block(fill,0,y,0,size*1.013,h,size*1.013,lock());
      for(let d of [-1,1]){
        const x=d*size*.494;
        block(8,x,at0,0,.044,.058,size*1.028,lock());
        block(3,x*.983,at0+.041,0,.067,.016,size*1.022,lock());
        block(15,x*1.015,at0-.026,0,.016,.014,size*1.016,lock());
        block(8,0,at0,x,size*1.023,.049,.036,lock());
        block(15,0,at0+.041,x,size*1.036,.013,.021,lock());
      }
   }
   // Smaller floating fragments separate from the upper terraces. Inner
   // courts remain airy, with daylight filtering between the nested locks.
   for(let j=0;j<9;j++){
      let z=(j%3-1)*size*.347,x=(floor(j/3)-1)*size*.347;
      const r0=.396+.729*stone(),h=size*1.147+r0*.751+stone()*1.119;
      if(j!==4&&stone()>.127){
         sponge(x,h,z,r0,1,true);
         if(stone()>.538){
           block(8,x,(h+size*1.091)*.5,z,.058,h-size*1.041,.058,stone());
           block(10,x,h+r0*.616,z,.052,.031,.054,stone());
         }
         if(stone()<.63){
            let x0=x-side*stone()*1.632;
            let a=.341+.327*stone(),b=h+r0*(.85+.88*stone());
            sponge(x0,b,z-.741*stone(),a,1,true);
            if(stone()<.73)sponge(x0-side*.37,b+a*1.12,z-.381,.224,1,true)
         }
      }
   }
   for(let j=0;j<47;j++){
      const theta=tau*j/47;
      const x=size*.513*sin(theta),z=size*.513*cos(theta);
      const base=size*(stone()>.315?1.131:.054);
      const h=.13+stone()*.914;
      const w=.036+.142*stone();
      block(17,x,base+.31*h,z,w,h,w,stone());
      if(stone()>.538)block(15,x,base+.826*h,z,w*.961,.019,w*.971,stone());
   }
   // Detached vaults carry on the same 3 × 3 × 3 rule one step farther.
   let echo=rand(62703+i*216+(side>0?1:3));
   for(let j=0;j<21;j++){
      let layer=echo(),distance=layer*.47+size*.419;
      let x=-side*distance,az=(echo()-.5)*size*1.083;
      let h0=size*(.719+.387*echo())+1.117*layer;
      let unit=.173+.106*echo()+.361*layer;
      const cloud=(x0,y0,z0,v,phase)=>{
          for(let i=-1;i<=1;i++)for(let l=-1;l<=1;l++)for(let k=-1;k<=1;k++)if(abs(i)+abs(l)+abs(k)>1&&echo()>.03){
             const w=v*(.263+.036*echo());
             block(17,x0+i*v*.339,y0+l*v*.339,z0+k*v*.339,w,w,w,echo());
             colors[colors.length-1]=2+phase;
          }
      };
      let phase=echo()*5.631;
      cloud(x,h0,az,unit,phase);
      if(layer>.432){
         let sign=echo()>.5?1:-1;
         const z=az+unit*sign*.879,x0=x-side*.246;
         cloud(x0,h0+.9*unit,z,unit*.473,phase);
         cloud(x0-side*.191,h0+1.66*unit,z+.11*sign,unit*.267,phase);
      }
   }
   // The lower storeys run into the water on bronze piles.
   for(let d of [-1,1])for(let k of [-1,1]){
     const cx=d*size*.338,z=k*size*.338;
     for(let j of [-1,1]){
        block(8,cx+j*.101*size,.093*size,z,.053,.49*size,.241*size,echo());
        block(3,cx+j*.103*size,.117*size,z,.083,.263*size,.209*size,echo());
        for(let r=0;r<7;r++){
           let stride=(r-3)*.0341*size;
           block(17,cx+j*.121*size,.067*size,z+stride,.014,.387*size,.053,echo());
           block(17,cx+stride,.063*size,z+j*.122*size,.057,.412*size,.023,echo());
        }
        if(j===1)for(let v=0;v<4;v++){
           const w=(.224-.018*v)*size;
           block(8,cx,(.129-.036*v)*size,z,w,.114,w,echo());
           block(3,cx,(.125-.036*v)*size,z,w*1.083,.037,w*1.083,echo());
        }
     }
   }
 }
 // A tapering pair by the port.
 for(let j=0;j<3;j++){
   const t=-12.+1.187*j,u=rime(t)-4.34-.513*j;
   vertical(t,u,atlas.look(t,u),.69,j===1?2.716:1.502,1,true)
 }
 const vao=m.upload(s.gl);
 [foundation,pos,span,colors].forEach((v,i)=>ctx.attr(vao.vao,5+i,new Float32Array(v),i===0||i===3?4:3,1));
 const draw=s.solid(vao,`
   float s=foot.x,u=foot.y;
   mat3 f=coordinates(s,u);
   mat3 root=f*around(yy,foot.w);
   p=locate(f,s,u,foot.z)+root*(offsetPoint+A*boxSize);
   if(palette.w>1.8){
      p+=root*vec3(.036*cos(T*.493+palette.w),.139*sin(T*.665+palette.w),.061*cos(T*.394+palette.w));
   }
   n=root*n;info=palette;
   extra=vec4(abs(B.x)>.9?boxSize.z:boxSize.x,f[1]);
   if(abs(B.x)>.9)st=st.yx;
 `,wardLight,{v:`
   layout(location=5) in vec4 foot;
   layout(location=6) in vec3 offsetPoint;
   layout(location=7) in vec3 boxSize;
   layout(location=8) in vec4 palette;
 `,name:'港口与分形城'});
 return u=>draw(u,foundation.length/4)
}

// Wind towers along the harbour. Each rib follows a different family of
// twisted elliptical sections. The long bridges are catenaries in world space.
function marinas(s,ctx,atlas){
 const m=mesh(),{tag,aux,box,grid,tube,face,thread,orb,torus,cyl}=m;
 const rand0=rand(3987931);
 let ornaments=0;
 function landing(x,u,h=0){
    const o=here(x,max(0,atlas.look(x,u))+h,u),f=basisAt(x,u);
    m.transform=(p,n)=>[ax(o,f,p),ax(O,f,n)];
    return p=>ax(o,f,p)
 }
 function tower(x,u,height,width,salt,style=0){
   const location=landing(x,u,-.066);
   const f=basisAt(x,u);
   let radius=width;
   aux(...f[1],salt);
   let sweep=(style?.473:1.23)*(1.11+salt),q=.11+.19*salt;
   const point=(angle,t,reach=1)=>{
      let a=angle+t*sweep;
      let r=(1.-t*.62)*(1.+.071*sin(angle*5.)-.14*sin(5.7*t))*radius*reach;
      let spin=height*.047*sin(t*5.74)*salt*(style?1:-1);
      let apex=style?.193*sq(.5+.5*cos(angle+1.2)):0;
      return [spin+cos(a)*r,(t-apex*t*t*t)*height,sin(a)*r*.966]
   };
   function sq(a){return a*a}
   tag(0,salt,height,0);grid(39,28,(a,t)=>point(a*tau,t),true);
   for(let i=0;i<16;i++){
      let a=i*tau/16.;
      tag(i%4?2:7,salt);
      thread(18,t=>point(a,t,1.02),radius*(i%4?.023:.044),5);
      if(i%4===0){
         tag(15,salt);thread(19,t=>point(a+.09,t,1.019),radius*.016,4);
      }
      if(style&&i%2===0){
        tag(2);tube(point(a,1.,1.02),point(a,1.087,1.01),.014,.004,5,true);
        tag(10);orb(point(a,1.081,1.013),.011,.019,.011,5,4)
      }
   }
   const steps=height>1.?19:9;
   for(let i=1;i<=steps;i++){
     let t=i/steps;
     tag(i===steps||i%4===0?7:8,salt);
     thread(31,a=>point(a*tau,t,1.011),radius*(i===steps?.061:.021),5);
     if(i%5===0||i===steps){
       tag(style?14:15,salt);thread(28,a=>point(a*tau,t-.014,1.034),radius*.018,4)
     }
   }
   if(!style){
     let top=point(0,1.,0.);
     tag(1,salt,.2);cyl(top,radius*.432,.161,radius*.384,16);
     tag(2);cyl(add(top,[0,.124,0]),radius*.364,.136,radius*.041,16);
     tag(3);tube(top,add(top,[0,height*.157,0]),.022,.006,7,true);
     tag(10);orb(add(top,[0,height*.157,0]),.022,.034,.022,7,4);
     for(let i=0;i<3;i++){
       tag(i<2?3:15);torus(add(top,[0,.06+i*.101,0]),radius*(.72-.168*i),.017,32,5)
     }
   }else{
     tag(8);grid(39,1,(a,v)=>point(a*tau,1.,v),true);
   }
   tag(8,salt);cyl([0,-.32,0],radius*1.442,.817,radius*1.231,24);
   tag(3);cyl([0,.103,0],radius*1.27,.107,radius*1.218,24);
   tag(13);cyl([0,.171,0],radius*1.246,.053,radius*1.216,24);
   tag(4);cyl([0,.203,0],radius*1.15,.081,radius*1.063,24);
   tag(15);torus([0,.214,0],radius*1.146,.008,36,4);
   ++ornaments;
   return (t,ang=0,r=.63)=>location(point(ang,t,r))
 }
 function link(A,B,rise=.24,shine=false){
   m.transform=null;
   const d=unit(sub(B,A)),x=unit(cross(Y,d));
   const base=(t,k=0)=>add(lerp(A,B,t),mul(x,k));
   const sag=(t,k=0)=>add(base(t,k),[0,rise*(1.-2.*t)**2,0]);
   aux(0,1,0,0);
   for(let k of [-1,1]){
     const pt=(t,h)=>mad(base(t,k*.046),Y,h);
     tag(8);thread(2,t=>pt(t,.041),.037,6);
     tag(3);thread(2,t=>pt(t,.079),.026,6);
     tag(shine?11:15);thread(2,t=>pt(t,.087),.014,6);
     tag(3);thread(24,t=>sag(t,.069*k),.012,5);
     for(let i=0;i<16;i++){
        let t=(i+.5)/16;
        tag(2);tube(pt(t,.0),sag(t,k*.068),.008,.008,4)
     }
   }
 }
 const pier1=tower(-10.4,-8.64,3.761,.608,.719,1);
 const pier2=tower(-8.629,-7.59,2.81,.529,.444,0);
 const pier3=tower(-9.82,-5.39,2.438,.401,.351,1);
 const pier4=tower(-11.973,-4.37,1.724,.338,.628,0);
 link(pier1(.56),pier2(.661),.276);
 link(pier3(.619),pier4(.756),.346);
 link(pier2(.372),pier3(.491),.37,true);
 for(let j=0;j<8;j++){
   const x=-8.61+j*1.281,u=rime(x)+4.441+.811*cos(j*1.44);
   if(atlas.look(x,u)<-.5)continue;
   tower(x,u,.639+.373*cos(j*2.214)+.64*(j%3===1?1:.34),.192+.111*rand0(),rand0(),j%2);
 }
 for(let side of [1,-1]){
   for(let x of [130.3,136.1,166.46,184.48,187.9]){
      let u=rime(x)+side*(5.3+1.77*rand0());
      let a=tower(x,u,1.63+1.239*rand0(),.39+.156*rand0(),rand0(),+(x>135));
      let b=tower(x+.89,u+1.471*side,1.29+.815*rand0(),.312+.174*rand0(),rand0(),0);
      if(x!==166.46)link(a(.567),b(.624),.348)
   }
 }
 // Lamps follow the contour of the inlet instead of a straight quayside.
 let path=[];
 for(let side of [-1,1]){
   let previous=null;
   for(let j=0;j<98;j++){
     const x=-15.71+.233*j;
     let u=rime(x)+side*1.3;
     while(abs(u)<10.&&atlas.look(x,u)<.0)u+=.041*side;
     if(abs(u)>9.4)continue;
     const f=basisAt(x);
     const w=landing(x,u,-.017);
     aux(...f[1],0.);
     const h=.041+.014*rand0();
     tag(8);cyl([0,-.032+h*.5,0],.021,h+.074,.017,8,false);
     tag(15);orb([0,h,0],.015,.011,.015,7,4);
     if(previous){
       m.transform=null;
       if(Bay.len(sub(previous,w([0,.04,0])))<.73){
          tag(8);tube(previous,w([0,.04,0]),.018,.018,6);tag(3);tube(add(previous,[0,.011,0]),w([0,.051,0]),.005,.005,5)
       }
     }
     previous=w([0,.04,0])
   }
 }
 m.transform=null;
 const draw=s.solid(m,`
    extra=vec4(.314,normalize(K.xyz));if(info.x<1.5)st.x*=4.;
 `,wardLight,{name:'潮汐港与悬索廊'});
 return u=>draw(u)
}

// Broken outcrops and small tidal rocks on exposed shores.
// Contiguous patches of bank. Each instance is tested against a conservative
// 3D bound. The shadow atlas has a separate volume so an off-camera tree can
// still cast its shadow on screen. Entire spans share one draw and one VBO.
function regionsInView(u,cells,limit,draw){
    const lamp=u.depthOnly,cam=lamp?u.sunCam:u.cam;
    const {eye,shadowScale,sunFocus,fieldExtent:f}=u;
    const origin=lamp?sunFocus:eye;
    let a=lamp?1/shadowScale[0]:f[0],b=lamp?1/shadowScale[1]:f[1];
    let az=lamp?1/shadowScale[2]:0,dx=lamp?1:Math.sqrt(1+a*a),dy=lamp?1:Math.sqrt(1+b*b);
    let first=0,size=0;
    const run=()=>{draw(first,size);size=0};
    for(let i=0;i<cells.length;i++){
       const q=cells[i],r=q[3];
       let x=q[0]-eye[0],y=q[1]-eye[1],z=q[2]-eye[2];
       if(limit&&x*x+y*y+z*z>(limit+r)*(limit+r))continue;
       x=q[0]-origin[0];y=q[1]-origin[1];z=q[2]-origin[2];
       const depth=x*cam[6]+y*cam[7]+z*cam[8];
       if(lamp?abs(depth)>az+r:depth<-r)continue;
       const zoom=lamp?1:depth;
       if(abs(x*cam[0]+y*cam[1]+z*cam[2])>a*zoom+r*dx)continue;
       if(abs(x*cam[3]+y*cam[4]+z*cam[5])>b*zoom+r*dy)continue;
       if(size&&first+size!==q[4])run();
       if(!size)first=q[4];
       size+=q[5]
    }
    if(size)run()
}
function bankPatches(s,ctx,m,points,limit){
 const g=s.gl,model=m.upload(g),bins=new Map();
 for(let i=0;i<points.length;i+=4){
    const x=points[i],u=points[i+1],h=points[i+2],w=points[i+3];
    const code=8*floor(x/6.6)+floor(u/7.34);
    let cell=bins.get(code);
    if(!cell){
       cell={data:[],lo:[1e4,1e4,1e4],hi:[-1e4,-1e4,-1e4]};
       bins.set(code,cell)
    }
    const o=here(x,h,u);
    const radius=1.963*w+.08;
    for(let j=0;j<3;j++){
       cell.lo[j]=min(cell.lo[j],o[j]-radius);cell.hi[j]=max(cell.hi[j],o[j]+radius)
    }
    cell.data.push(x,u,h,w)
 }
 const records=new Float32Array(points.length);
 let n=0;const cells=[];
 for(const code of [...bins.keys()].sort((a,b)=>a-b)){
    let {lo,hi,data}=bins.get(code);
    const centre=mul(add(lo,hi),.5),r=Bay.len(sub(lo,centre));
    cells.push([...centre,r,n/4,data.length/4]);
    records.set(data,n);n+=data.length;
 }
 const buffer=ctx.attr(model.vao,5,records,4,1);
 return u=>{
    g.bindVertexArray(model.vao);g.bindBuffer(g.ARRAY_BUFFER,buffer);
    regionsInView(u,cells,limit,(first,size)=>{
       g.vertexAttribPointer(5,4,g.FLOAT,false,0,16*first);
       model(size)
    })
 }
}
function scree(s,ctx,atlas){
 const m=mesh(),r=rand(184311),bag=[];
 for(let i=0;i<17211;i++){
    let x=mix(-13.,206.,r()),u=rime(x)+(r()>.48?1:-1)*(.84+9.784*r());
    if(abs(u)>10.93||x>21.&&x<44.||x>198.&&abs(u)<2.)continue;
    let y=atlas.look(x,u),grade=atlas.look(x,u,5);
    const shore=y>-.098&&y<.163;
    if(!shore&&(y<.49||y>4.16||grade<.171&&r()<.711))continue;
    if(shore&&r()>.52)continue;
    let len=(shore?.038:.053)+pow(r(),3.16)*(shore?.102:.411);
    const cluster=2+floor(r()*3.26);
    for(let j=0;j<cluster;j++){
       const dx=x+(r()-.5)*len*1.42,du=u+(r()-.5)*len*1.37;
       let h=atlas.look(dx,du);
       if(h<-.087||h>4.318)continue;
       bag.push(dx,du,h,len*(.494+.64*r()));
    }
 }
 const rings=10;
 const split=Array.from({length:rings},()=>.712+.294*r());
 const hoop=(y,rad,phi,lean,h)=>{
   let v=[];
   for(let i=0;i<rings;i++){
      const f=split[i]*(.817+.214*r());
      v.push(add(pol(rad*f,phi+i*tau/rings,y+h*r()),[lean,0,0]));
   }
   return v
 };
 const strata=[hoop(-.714,1.18,.031,-.104,.23),hoop(-.121,1.02,.116,-.046,.174),hoop(.181,.869,.161,.042,.214),hoop(.469,.667,.282,.169,.136),hoop(.647,.327,.47,.246,.09)];
 for(let j=0;j<rings;j++){
    const i=(j+1)%rings;
    for(let k=1;k<strata.length;k++){
       const a=strata[k-1],b=strata[k];
       m.face(a[j],b[j],a[i]);m.face(b[j],b[i],a[i]);
    }
    const top=strata.at(-1);
    m.face(top[j],[.327,.714,.091],top[i])
 }
 const rock=bankPatches(s,ctx,m,bag,58.);
 const draw=s.solid(rock,`
    float x=baseRock.x,u=baseRock.y,h=baseRock.z;
    mat3 f=coordinates(x,u);
    float seed=hash21(vec2(x,u)),shore=sm(.194,.02,h);
    vec3 o=locate(f,x,u,h);
    mat3 turn=f*around(yy,seed*TAU)*around(zz,.531*(seed-.47));
    float valley=sm(72.,84.,x)*sm(112.,99.,x);
    float scale=baseRock.w*sm(51.+seed*7.,14.,length(o-eye))*(1.-.47*valley);
    vec3 dim=vec3(.731+.371*seed,.611+.581*hash21(baseRock.xy+61.4),1.087-.331*seed);
    p.y+=.163*p.x*(seed-.48);
    p.x+=.163*p.z*(seed-.213)+.181*sq(p.y)*sin(8.3*seed);
    vec3 radial=normalize(p-vec3(.114,.139,.032));
    if(dot(n,radial)<.0)n*=-1.;
    n=normalize(turn*(mix(n,radial,.511)/dim));
    p=o+turn*(p*dim)*scale;
    extra=vec4(f[1],seed);
    info=vec4(x,u,h,shore);
 `,`
    vec3 up=extra.xyz;
    float seed=extra.w;
    float depth=info.z;
    float diff=f3(wp*41.4+seed*4.);
    float beds=f3(wp*19.67+.647*diff);
    float quartz=vl(wp*147.+beds*2.36);
    float plane=dot(wp,up)+.142*wp.x+.217*wp.z;
    float fault=sm(.638,.931,sin(7.17*beds+plane*117.316+1.36*diff));
    float fissure=sm(.123,.021,abs(beds-.467+.134*(quartz-.5)));
    float grit=.0117*beds+.0053*diff+.0016*quartz-.0031*fissure-.0011*fault;
    N=bump(N,wp,grit*sm(36.,3.,dist));
    float tilt=sat(dot(N,up));
    vec3 basalt=mix(vec3(.021,.027,.03),vec3(.24,.199,.172),.17+diff*.87);
    basalt=mix(basalt,vec3(.056,.117,.09),sm(.56,.91,tilt)*sm(.11,.39,depth)*sm(1.53,.84,depth));
    float snow=sm(1.267,2.141,depth+.571*(diff-.57)-.293*(1.-tilt));
    float winter=sm(72.,84.,info.x)*sm(112.,99.,info.x);
    snow=mix(snow,sm(.914,1.663,depth+.491*(diff-.57)-.216*(1.-tilt)),winter);
    basalt=mix(basalt,vec3(.729,.823,.89),snow);
    basalt*=.463+.451*tilt+.336*seed;
    basalt*=.621+.391*beds+.361*quartz-.357*fissure-.116*fault;
    basalt+=vec3(.039,.037,.024)*sm(.621,.791,quartz)*tilt;
    vec3 light=fillLight(up);
    float day=sm(-.45,.26,dot(ld,up));
    float sh=shadow(wp+N*cu.w*.411,.000163);
    vec3 c=basalt*(light*(.22+.621*day)+sunlight(wp)*sat(dot(N,ld))*.817*sh);
    if(info.x>81.&&info.x<149.)c+=basalt*sideLight(wp,N);
    c+=specular(N,V,ld,.39,vec3(.051))*sh*sunlight(wp);
    col=vapor(c,wp,V);
 `,{v:'layout(location=5) in vec4 baseRock;',name:'岩屑与滩涂'});
 return u=>draw(u,u)
}
function pines(s,ctx,atlas){
 const r=rand(1597),trunks=[],near=[],leaves=[];
 const forest0=rand(76851);
 function fertile(x,u,h){
   const wet=atlas.look(x,u,4);
   const crowd=atlas.plains(x*.851+4.49,u*.837);
   const glade=atlas.plains(x*.353+.743,u*.312);
   const value=.57*crowd+.49*glade+.211*wet;
   return smooth(.017,.107,h)*smooth(1.96,1.237,h)*smooth(.256,.832,value)
 }
 const wetland=(x,u)=>Math.abs(x)>208&&abs(u-1.07)<3.15;
 const close=(x,u)=>abs(x+2.31)<15.33||x>40.9&&x<95.4||x>164.81&&x<207.39;
 for(let i=0;i<135000;i++){
   let phase=(r()-.5)*period,u=(r()-.5)*21.171;
   const h=atlas.look(phase,u);
   if(h<.098||h>1.629||wetland(phase,u))continue;
   if(close(phase,u)){
     if(r()>.23)continue;
   }else if(fertile(phase,u,h)<.092+.61*r())continue;
   const size=.042+(.07+.199*atlas.look(phase,u,4))*pow(r(),.614);
   trunks.push(phase,u,h,size)
 }
 // Several types of woods along the waterfront. Each clump has a shared
 // moisture budget. Smaller saplings grow in the lee of the larger trees.
 for(let [lo,hi,count] of [[-16.,15.,2457],[41.,92.,3261],[164.,207.,1236],[97.,124.,511]]){
   for(let i=0;i<count;i++){
     let x=mix(lo,hi,forest0()),z=(forest0()-.5)*20.2;
     let h=atlas.look(x,z);
     if(h<.044||h>1.94||wetland(x,z))continue;
     let value=fertile(x,z,h),lush=atlas.look(x,z,4);
     if(value<.048+.341*forest0())continue;
     const group=forest0(),wet=lush*value,tall=.116+.172*value+.061*forest0();
     const tier=group>.671+.19*wet+.051*smooth(35.,53.,x)?leaves:near;
     let many=3+floor(11.*value*forest0());
     if(abs(x)<13&&z<0&&x> -7)many+=5;
     for(let j=0;j<many;j++){
       let theta=tau*(forest0()+.7*j),a=.49*sqrt(j/many)*forest0();
       let s=x+a*cos(theta),u=z+a*sin(theta),g=atlas.look(s,u);
       if(g<.049||g>1.826||abs(u)>10.46)continue;
       let size=(.379+.812*forest0())*tall*(1.101-.491*j/many);
       tier.push(s,u,g,size*(tier===leaves?.883:1.));
     }
   }
 }
 const scatter=(m,pts,key)=>{
  const vao=bankPatches(s,ctx,m,pts,key===0?124.:67.);
  const draw=s.solid(vao,`
    float s=trunk.x,u=trunk.y,h=trunk.z;
    mat3 f=coordinates(s,u),q=around(yy,hash11(s+u)*TAU);
    float seed=hash21(vec2(s,u));
    vec3 o=locate(f,s,u,h-.019);
    float d=length(o-eye);
    float gust=.033*sin(T*1.61+s*1.84+u*3.33)+.013*sin(T*3.41+u*.68);
    float scale=trunk.w*sm(${key==0?'88.+seed*36.,53.':'55.+seed*12.,31.'},d);
    p.x+=gust*A.y*A.y;
    if(H.x>.5){
       float l=sin(13.22*A.x+13.851*A.z+14.1*A.y+9.1*seed);
       p.xz*=1.+.12*l;
       p.y+=.042*l-.026;
    }
    p=o+f*(q*p)*scale;
    n=f*q*B;
    info.z=seed;info.w=A.y;
    extra=vec4(f[1],trunk.w);
  `,`
   float w=info.z,green=sm(.164,.91,w);
   float autumn=sm(.922,.978,w);
   float tip=sat(info.w);
   float layer=sm(.091,.77,tip);
   float needles=vl(wp*vec3(66.,87.,44.));
   float cluster=vl(wp*11.45);
   vec3 base=mix(vec3(.0016,.032,.014),vec3(.081,.156,.021),green);
   if(${key}==2)base=mix(vec3(.031,.083,.019),vec3(.113,.196,.032),cluster);
   base=mix(base,vec3(.513,.157,.009),autumn);
   if(info.x<.5)base=vec3(.097,.044,.014);
   float day=sat(dot(extra.xyz,ld)*.473+.61);
   float shade=shadow(wp+N*cu.w*.256,.000187);
   float openSky=sat(.28+.29*dot(N,extra.xyz)+.39*tip+.22*cluster);
   float oc=sm(.062,.847,tip+.137*cluster);
   float fiber=vl(wp*vec3(163.,236.,146.)+1.41*needles);
   float ripple=.417+.427*cluster+.41*needles+.369*fiber;
   if(info.x>.5){
      float tip0=sm(.13,.93,tip);
      ripple*=.661+.641*sm(.231,.786,.273*fiber+.731*needles);
      N=bump(N,wp,(fiber*.00121+needles*.0027)*sm(19.,3.,dist));
      base=mix(base,vec3(.037,.119,.056),.416*sm(.61,.917,tip0)*sm(.783,.417,cluster));
   }
   vec3 fill=fillLight(extra.xyz)*(.367+day*.753)*(openSky*.78+.44);
   vec3 bright=sunlight(wp)*shade*(.121+.89*sat(dot(N,ld)));
   vec3 c=base*(.389+oc*.881)*ripple*(fill+bright);
   float trim=sm(.436,1.11,tip+.243*needles);
   c+=vec3(.267,.168,.027)*pwr(dot(-ld,V),3.)*shade*trim*(.34+.51*w);
   c+=vec3(.013,.034,.018)*tip*day;
   col=vapor(c,wp,V);
  `,{v:'layout(location=5) in vec4 trunk;',name:['远林','柳杉','栎树'][key]});
  return u=>draw(u,u)
 };
 function fir(lod){
   const m=mesh(),{tag,face}=m;
   tag(0);
   for(let i=0;i<3;i++)face(pol(.041,i*tau/3,-.168),pol(.041,(i+1)*tau/3,-.168),[0,.734,0]);
   const n=lod?8:4,k=lod?6:3;
   for(let j=0;j<k;j++){
     const w=(lod?.314:.237)*(1.-.667*j/k);
     const h=.166+.683*j/k,angle=j*1.983;
     const ring=[];
     for(let i=0;i<n;i++){
       let size=w*(1.-.387*(i%2)+.104*r());
       ring.push(pol(size,angle+i*tau/n,h+.134*(i%2)+.074*(r()-.71)))
     }
     let peak=[.019*cos(4.*j),h+.23+.071*(1.-j/k),.029*sin(j*4.16)];
     for(let i=0;i<n;i++){
       tag(1,j/k);
       let a=ring[i],b=ring[(i+1)%n];
       face(a,b,peak);
       if(lod&&i%2===0)face(a,lerp(a,b,.775),pol(w,angle+(i+.642)*tau/n,h-.023+.042*r()))
     }
   }
   return m
 }
 function oak(){
  const m=mesh(),{tag,face}=m;
  tag(0);m.cyl([0,.223,0],.068,.74,.031,5,false);
  for(let j=0;j<5;j++){
     let angle=j*tau*.413;
     let o=j===4?[0,.719,0]:pol(.178,angle,.483+r()*.126);
     tag(1,j/5.);m.orb(o,.225+r()*.119,.281,.26,6,4);
  }
  return m
 }
 const low=scatter(fir(false),trunks,0),high=scatter(fir(true),near,1),oaks=scatter(oak(),leaves,2);
 return u=>{low(u);high(u);oaks(u)}
}
function weatherDeck(s,ctx,atlas){
 const m=mesh(),batch=[],r=rand(7293);
 m.grid(1,1,(u,v)=>[2.*u-1.,2.*v-1.,0]);
 const half=(ps,u,y,w,h,ex)=>{
   batch.push(ps,u,y,r(),w,h,r(),ex);
 };
 for(let i=0;i<283;i++){
   let pos=(r()-.5)*period,phase=pos,side=r()>.5?1:-1;
   let u=(5.11+5.62*r())*side;
   let y=1.84+2.66*r(),spread=.861+1.96*r();
   let n=7+floor(r()*8.);
   if(abs(pos)<17.61||abs(pos)>207.)n=4;
   for(let j=0;j<n;j++){
     let t=r()-.5,sz=.341+.853*r();
     let k=pos+t*2.73*spread;
     let a=u+(r()-.5)*2.12*spread;
     let h=y+(r()-.25)*.9+(.5-abs(t))*.81;
     half(k,a,h,sz*1.49,sz*(.471+.461*r()),.74)
   }
   half(pos,u,y-.164,spread*1.766,.342,.212);
 }
 // Travelling vapor, low on the water and thin on the ridges.
 for(let i=0;i<165;i++){
   let pos=(r()-.5)*period,u=(r()-.5)*22.3;
   let low=r()<.214;
   let h=low?.56+1.07*r():4.68+3.381*r();
   if(abs(pos)<16.1)h+=2.61;
   if(abs(pos)>199||u<2.5&&abs(pos)>35.&&abs(pos)<151.)continue;
   half(pos,u,h,1.329+1.781*r(),.341+.567*r(),low?.341:.284)
 }
 const fog=[],sunset=[];
 for(let i=0;i<batch.length;i+=8){
   fog.push(...batch.slice(i,i+4));sunset.push(...batch.slice(i+4,i+8))
 }
 const a=m.upload(s.gl);ctx.attr(a.vao,5,new Float32Array(fog),4,1);ctx.attr(a.vao,6,new Float32Array(sunset),4,1);
 const layer=s.solid(a,`
   float x=node.x+(.57*node.w+.14)*T*.18;
   float u=node.y+.37*sin(T*.17+shape.z*24.);
   mat3 f=coordinates(x,u);
   vec3 c=locate(f,x,u,node.z+.12*cos(17.*node.x+T*.243));
   float dist=length(c-eye);
   vec3 z=normalize(eye-c);
   vec3 side=normalize(cross(mix(f[1],cam[1],.627),z));
   vec3 up=normalize(cross(z,side));
   p=c+side*(A.x*shape.x)+up*(A.y*shape.y);
   n=f[1];st=A.xy;
   info=vec4(vec3(dot(lightDir,side),dot(lightDir,up),dot(lightDir,z)),shape.w);
   extra=vec4(node.w,shape.z,shape.y,dist);
   if(dist<.171)p=c;
 `,`
   float r=length(st);
   if(r>1.)discard;
   float seed=extra.x;
   vec3 light=info.xyz;
   float day=sm(-.42,.43,dot(wn,lightDir));
   vec2 p=st*vec2(3.16+1.263*extra.z,2.21)+vec2(57.*extra.y,43.*seed)+T*vec2(.113,.031);
   float noise=f2(p);
   float density=.63-r+.81*(noise-.451);
   if(density<=-.135)discard;
   float rim=sm(.29,-.02,density);
   vec3 norm=normalize(vec3(st,sqrt(max(.0,1.-r*r))));
   float occl=f2(p+.496*light.xy);
   float trans=sm(-.421,.667,dot(norm,light)+1.22*(noise-occl)+.17);
   float forward=pwr(dot(ld,-V),3.7);
   vec3 lightColor=mix(vec3(.706,.891,1.),vec3(1.61,.887,.364),.21+.64*forward);
   vec3 shade=mix(vec3(.131,.267,.507),vec3(.45,.553,.681),day);
   vec3 l=shade*(.37+.61*noise)+(.08+.81*day)*trans*(1.+.7*rim)*lightColor;
   l+=vec3(.94,.511,.204)*rim*forward;
   float v=sm(-.087,.41,density)*sm(.679,3.11,extra.w);
   float scatter=sm(.03,.671,noise)*sm(.86,.43,abs(st.y));
   float pearl=weather.z*sm(42.,79.,dist);
   v*=1.-.34*pearl*(1.-scatter);
   float dawn=solarFace(wp);
   float red=sat(.391+dot(lightDir,wn)*.867);
   vec3 hue=mix(vec3(.333,.416,.626),vec3(1.287,.934,.696),dawn);
   hue*=mix(vec3(.31,.479,.779),vec3(1.031,.956,.871),red);
   vec3 lit=l*hue*(.739+.634*trans);
   lit+=vec3(.047,.116,.287)*(.319+.72*rim)*(1.-dawn);
   lit+=vec3(.884,.391,.124)*pow(rim,1.37)*dawn*sm(.134,.744,trans);
   lit+=vec3(.093,.149,.244)*red*rim;
   l=mix(l,lit,pearl);
   v*=1.-.042*pearl;
   v*=.764+.236*sm(.237,.721,noise);
   v*=.51+.36*sm(3.7,48.,extra.w);
   alpha=v*info.w*P.z*(.69+.273*sm(5.,24.,extra.w));
   if(T>35.95&&T<40.49){
     float halo=sat(dot(normalize(wp-eye),normalize(eclipseCenter()-eye)));
     l=mix(l,l*vec3(.941,.743,.519)+vec3(.839,.461,.193)*pwr(halo,4.),penumbra());
     alpha*=1.-.443*penumbra();
   }
   if(T>41.61&&T<45.02){
      vec3 centre=locate(coordinates(105.391,0.),105.391,river(105.391)+4.181,6.742);
      vec3 delta=centre-eye;
      float gap=length(cross(delta,V));
      float feather=sm(6.39,2.61,gap)*sm(41.717,42.873,T)*sm(44.912,44.02,T);
      alpha*=1.-feather;
      l+=vec3(.379,.164,.031)*exp(-length(wp-centre)*.114)*(1.+.85*rim);
   }
   col=l;
 `,{v:'layout(location=5) in vec4 node; layout(location=6) in vec4 shape;',name:'信风带'});
 return u=>layer(u,fog.length/4)
}
// Auroral curtains follow field lines along the night coast. Their local
// normal changes sign after one circuit of the atlas, as does the water.
function auroral(s,ctx){
 const m=mesh();
 for(let i=0;i<8;i++){
    let a=[-169.37,-168.,-128.72,-128.,-61.,-60.,131.,130.61][i];
    let b=[58.,62.,70.,67.,44.,51.,47.,48.][i],side=i<2?-1:i<4?1:i<6?-1:1;
    m.tag(i%2,.219*i,side,a);
    m.grid(298,8,(t,h)=>[a+b*t,h,t]);
 }
 const draw=s.solid(m,`
   float x=A.x+.41*T+sin(T*.43+H.y);
   float g=H.x;
   float w=sin(.26*x+T*.328+H.y);
   float sine=sin(.627*x+.46*w+H.y-T*.319);
   float base=.83*w+.267*sine+.491*g+.143*sin(1.24*x+T*.17);
   float off=H.z*(9.393+base-.67*H.x+2.21*A.y);
   float h=.77+.42*w+(.86+.16*sine+4.627*A.y)*(.92+.247*w+.176*sine);
   mat3 f=coordinates(x,off);
   p=locate(f,x+.6*A.y,off,h);
   n=f[1];
   st=vec2(A.z,A.y);
   extra=vec4(x,g,H.y,base);
 `,`
   float t=extra.x;
   float g=extra.y,q=st.y;
   float w=extra.w;
   float life=sin(.27*t+1.163*extra.z-.414*T);
   float phase=t+.69*T;
   float ray=v2(vec2(phase*5.467,2.27*extra.z+.341*T+.34*q));
   float band=f2(vec2(phase*.539+3.17*w,extra.z*.611+.221*T));
   float base=v2(vec2(phase*.326+w,extra.z+T*.073));
   float leaf=sm(.0,.22,st.x)*sm(1.,.824,st.x);
   float u=q-.064*(band-.53);
   float edge=sm(.0,.122,u)*sm(.98,.187,u);
   float comb=sm(.297,.889,ray)*(.23+.774*band);
   float wave=sm(.09,.932,sin(.094*t+extra.z+.21*T));
   float trail=(.167+.481*comb+.36*base)*(.379+.636*band)*(.748+.341*life)*(.16+wave);
   float line=sm(.116,.013,abs(u-.238+.119*base));
   vec3 hue=mix(vec3(.014,.926,.713),vec3(.041,.349,.934),sm(.129,.49,q));
   hue=mix(hue,vec3(.658,.101,.683),sm(.329,.797,q));
   hue=mix(hue,vec3(.191,.849,.948),.198+.071*g);
   col=hue*(1.+line*.617);
   alpha=sm(46.,83.,dist)*weather.z*leaf*edge*trail*(1.001-.249*g);
 `,{name:'极光帘幕'});
 return u=>{if(u.weather[2]>.01)draw(u)}
}
function lightRibbon(s,ctx,atlas){
 const shell=mesh(),river=mesh(),star=mesh(),r=rand(139);
 for(let i=0;i<6;i++){
   // Thin strata at increasing altitude. Tangent opacity is integrated
   // over all six surfaces for a soft limb against black space.
   const at=(i+.387)/6.;
   shell.tag(at);
   shell.grid(648,42,(f,g)=>{
   const a=period*(f-.5),b=g*2.-1.;
   const q=Math.min(1,(abs(b)-.63)/.37),t=max(0,q)*PI*.5;
   const u=Math.sign(b)*(min(.63,abs(b))*14.724+(3.287+2.71*at)*sin(t));
   const h=(1.462+2.172*at)*cos(t)-depth;
   const [ex,ey]=basisAt(a);
   const n=add(mul(ey,cos(t)),mul(ex,sin(t)*Math.sign(b)));
   return [here(a,h,u),n,a,u]
 });}
 const halo=s.solid(shell,``,`
   float day=sm(-.631,.59,dot(wn,lightDir));
   float co=dot(wn,V);
   float step=sm(.006,.371,co);
   float fall=pwr(1.-abs(co),3.3);
   float d=abs(st.y);
   float rim=sm(15.24,11.65,d);
   float gain=(.036+.87*fall)*(.73+.29*day)*(.941+.116*vl(wp*2.11));
   gain*=sm(15.394,12.827,d);
   gain+=sm(15.2,12.81,d)*.018;
   float strata=f2(st*vec2(.177,1.967)+T*.084);
   gain*=.297+.359*strata+.17*v2(st*.81);
   float scatter=pwr(dot(ld,-V),3.);
   float wrap=sin(st.x*.102+1.46+T*.172);
   float dawn=sm(.14,.89,sin(st.x*.061+.751));
   vec3 umbra=mix(vec3(.064,.106,.267),vec3(.061,.426,.847),.471+.53*wrap);
   vec3 sunrise=mix(vec3(.017,.614,.594),vec3(.879,.471,.141),dawn);
   col=mix(umbra,sunrise,day*.713)*.946+vec3(.881,.611,.317)*scatter;
   float solar=solarFace(wp);
   float dusk=sm(.053,.876,solar);
   float dawn0=sm(-.286,.193,dot(lightDir,wn));
   col=mix(col*vec3(.61,.494,.814),mix(vec3(.173,.432,.614),vec3(1.133,.473,.123),dusk),.763*dawn0);
   float coast=sm(9.08,11.413,d);
   float f=sm(.46,.998,dot(normalize(wp-vec3(0.,.37,0.)),lightDir));
   float halo=sm(.47,.016,abs(co))*sm(-.046,.149,co)*(.386+.931*coast);
   col+=dusk*fall*vec3(.89,.346,.086);
   vec3 pearl=mix(vec3(.022,.326,.637),vec3(.693,.844,1.271),strata);
   vec3 bronze=mix(vec3(.671,.146,.069),vec3(2.093,.917,.343),strata);
   col+=.643*halo*mix(pearl,bronze,sm(.17,.729,solar));
   col+=vec3(1.,.536,.219)*f*scatter;
   gain+=.729*halo*(.18+.37*strata);
   alpha=step*gain*sm(33.,68.,dist)*weather.z*.611*pow(1.-info.x,1.307);
 `,{name:'大气圈'});
 river.grid(4128,1,(x,y)=>[x*period,y*2.-1.,0]);
 const guide=s.solid(river,`
   float s=wrapping(A.x+keel.x,0.);
   float u=portOfCall(s);
   vec3 o=meridianPoint(A.x);
   vec3 d=normalize(meridianPoint(A.x+.048)-meridianPoint(A.x-.048));
   vec3 side=normalize(cross(d,eye-o));
   p=o+side*A.y*.566;
   n=coordinates(s,u)[1];
   st=A.xy;
 `,`
   float s=st.x,w=abs(st.y);
   float age=weather.w-s;
   float length=sm(-1.14,.34,age);
   float flare=exp(-abs(age)*.344)*sm(31.43,29.63,T);
   float head=exp(-abs(age)*2.13)*sm(31.11,30.003,T);
   float line=1./(1.+w*w*152.);
   float fire=max(1.-w,0.);
   float night=sm(.31,-.21,dot(ld,wn));
   float pulses=sm(.884,.998,sin(s*3.-2.43*T));
   float frequency=sm(.4,.91,cos(s*.363-1.211*T));
   vec3 c=mix(vec3(1.,.179,.019),vec3(1.,.613,.126),line+.151*pulses);
   float closure=sm(28.86,29.82,T)*sm(33.74,30.484,T);
   float arc0=pwr(cos(.0294117647*s+.91*T),8.);
   float base=(.797+.373*frequency+.566*night+.37*pulses)*(1.+.251*closure+.513*arc0);
   line+=closure*(.143*fire+.141*arc0);
   col=(c*(line*3.18+sq(fire)*.29)*base+vec3(1.,.614,.191)*(flare*1.824+head*7.7)*sq(fire));
   alpha=length*sm(1.,.72,w)*sm(16.17,17.879,T)*sm(37.1,32.69,T)*sm(16.,44.,dist)*P.x*(1.+.298*sm(26.,29.61,T));
 `,{name:'同一条航迹'});
 // A single spark circles the atlas. The point appears a second time
 // through deep water, as a cooler, refracted patch (see the ocean shader).
 const marker=mesh();
 for(let i=0;i<2;i++){
    marker.tag(i);
    marker.grid(1,1,(a,b)=>[2.*a-1.,2.*b-1.,0.]);
 }
 const gleam=s.solid(marker,`
    bool tower=H.x>.5;
    float meeting=exp(-abs(T-29.726)*4.11);
    float f=weather.w;
    vec3 core=meridianPoint(f);
    float ride=wrapping(f+keel.x,0.);
    vec3 up=coordinates(ride,portOfCall(ride))[1];
    float strength=sm(16.14,17.97,T)*sm(31.233,29.946,T);
    float altitude=.171+.042*sin(f*.731)+.021*cos(f*.311);
    core+=up*(altitude+.097);
    float pulse=.751+.193*sin(T*17.3)+.14*cos(T*7.741);
    if(tower){
      mat3 shore=coordinates(.5*lengthM,1.07);
      up=shore[1];
      core=locate(shore,.5*lengthM,1.07,1.912);
      meeting=exp(-abs((f+keel.x)-.5*lengthM)*.092);
      strength=(.17*weather.z+.82*meeting)*sm(36.,33.,T);
      pulse=1.;
    }
    float incidence=dot(up,normalize(eye-core));
    float spread=(2.437+3.685*meeting)*sm(11.,47.,length(eye-core));
    p=core+(cam[0]*A.x+cam[1]*A.y)*spread;
    st=A.xy;n=up;
    extra=vec4(strength*(.741+.259*pulse)*sm(-.14,.13,incidence),meeting,spread,0.);
 `,`
   float r=length(st);
   float sail=extra.y;
   float blade=exp(-abs(st.y)*182.)*sm(.999,.0,abs(st.x));
   float crown=exp(-abs(st.x)*157.)*sm(.56,.0,abs(st.y));
   float oil=exp(-r*4.83);
   float hot=exp(-r*r*244.)*11.;
   float ink=sm(.913,.441,r);
   vec3 edge=mix(vec3(1.,.254,.008),vec3(.394,.564,1.),info.x);
   vec3 bright=mix(vec3(1.,.766,.313),vec3(.951,.968,1.),info.x);
   col=edge*(.841*oil+exp(-r*13.3)*1.37)*ink;
   col+=bright*(hot+.657*blade+.176*crown);
   alpha=extra.x*(1.21+.913*sail)*P.x;
 `,{name:'同一束光'});
 const embers=s.points(8626,`
    float i=float(gl_VertexID);
    vec3 seed=hash33(vec3(mod(i,117.),floor(i/117.),5.274));
    vec3 gust=hash33(vec3(mod(i,57.),floor(i/57.),1.48));
    float age=fract(seed.x+T*(.716+.383*seed.y));
    float nearHome=sm(28.23,29.82,T);
    float velocity=11.218+11.081*seed.z;
    float x=weather.w-(.021+velocity*age)*mix(1.,.336,nearHome);
    float open=sm(29.428,30.731,T);
    float b=wrapping(x+keel.x,0.);
    mat3 f=coordinates(b,0.);
    float wing=cos(11.6*gust.z+6.41*age);
    float side=gust.z>.5?1.:-1.;
    float flare=sm(.36,.95,seed.z)*sm(.19,.91,gust.x);
    float expansion=(.061+.53*age+.249*nearHome)*(.321+.726*gust.y)+.526*age*flare;
    float swirl=sin(.56*b+T*2.11)*.041;
    float sky=age*(1.-age)*4.*(.134*gust.x+.69*flare+nearHome*(.28+.41*flare));
    p=meridianPoint(x)+f*vec3(side*(.024+expansion)+swirl,sky+.041*sin(T*1.316+b*.773)+.027,.0);
    float a=TAU*seed.x+1.311*open;
    vec3 burst=vec3(sin(a),.56*wing+.493,cos(a))*open*(.73+1.914*gust.z);
    p+=f*burst;
    float z=max(.01,dot(p-eye,cam[2]));
    float r=R.y*fl*(.006+.027*sq(gust.x))/z;
    gl_PointSize=clamp(2.81*r,1.227,7.);
    info=vec4(age,seed);
    extra=vec4(sm(16.16,18.206,T)*sm(31.091,29.871,T)*sm(0.,2.86,x),sat(r*2.8),gust.z,sm(.909,.973,seed.z));
    n=f[1];
 `,`
   float s=info.x;
   float r=length(gl_PointCoord-.5);
   float core=sm(.493,.117,r);
   float pulse=.712+.327*sin(T*6.649+info.z*91.22);
   col=mix(vec3(1.,.166,.019),vec3(1.,.719,.271),info.w)*(1.57+extra.w*3.633);
   alpha=extra.x*extra.y*pulse*core*sm(1.,.349,s)*sm(.0,.077,s)*P.x;
 `,{name:'回航余烬'});
 // Harbour lights are spaced by arc length on the actual shoreline.
 // Tributaries climb short distances into the terrain, branching at junctions.
 // A pair of occluded daylight passes has deliberately sparse settlement.
 {
   const city=rand(82173),deltaU=.083;
   function street(x,u,ds,du,n,depth,tint,power){
      let last=atlas.look(x,u);
      const bend=(city()-.5)*.081;
      let bearing=Math.atan2(du,ds),start=bearing;
      for(let j=0;j<n;j++){
         let t=j/n;
         let angle=bearing+.141*sin(j*.367+start);
         const step=deltaU*(.67+.52*city());
         let ds0=step*cos(angle),du0=step*sin(angle);
         let y=atlas.look(x+ds0,u+du0);
         if(y<=.016||y>.899||abs(last-y)>.17||abs(u)>10.84||abs(x)>192.)return;
         last=y;
         x+=ds0;u+=du0;
         bearing+=(city()-.5)*.191+bend;
         if(city()>.231){
            const strength=power*(1.-t*.248)*(.571+.429*city());
            star.pt(here(x,y+.047,u),basisAt(x)[1],city(),tint,[x,u,strength,2.+city()]);
         }
         if(depth>0&&city()<.044+.019*depth){
            let a=bearing+(city()>.5?-1:1)*(.69+.86*city());
            street(x,u,cos(a),sin(a),floor(7+n*(.19+.381*city())),depth-1,sat(tint+.451*(city()-.5)),power*.862)
         }
      }
   }
   for(let j=0;j<483;j++){
      let x=(city()-.5)*371.,sign=city()<.5?-1:1;
      if(abs(x)<13||x>10&&x<45||x>0&&x<106&&city()>.141)continue;
      let u=rime(x)+sign*1.31;
      let edge=atlas.look(x,u);
      while(edge<.05&&abs(u)<10.4)edge=atlas.look(x,u+=.082*sign);
      if(edge<.019||edge>.631||abs(u)>10.4)continue;
      const length=floor(21+52*city()),tint=city();
      let slope=sign*(.31+city()*.631);
      street(x,u,1,slope,length,2,tint,1.13);
      street(x,u,-1,slope*.49,floor(length*.87),1,tint,.867);
   }
 }
 // Warm windows on the dark coast, with a deliberate break at the white lighthouse.
 for(let j=0;j<1930;j++){
    let phase=(r()-.5)*period,sign=r()<.5?1:-1;
    let off=rime(phase)+sign*(2.41+r()*6.566);
    if(atlas.look(phase,off)>.91||abs(phase)>204||abs(phase)<17)continue;
    const count=floor(32*r()*r()+4);
    for(let k=0;k<count;k++){
     const a=phase+(r()-.5)*4.31,u=off+sign*(r()-.57)*1.87;
     const h=atlas.look(a,u);
     if(h<.061||h>1.07)continue;
     star.pt(here(a,h+.083,u),basisAt(a)[1],r(),r(),[a,u,r(),r()])
    }
 }
 for(let i=0;i<5180;i++){
   let a=r()*period;
   const h=(r()-.46)*.397+.17;
   star.pt(here(a,h,rime(a)+.644*(r()-.5)),basisAt(a)[1],r(),r(),[a,0,r(),-1]);
 }
 const night=s.solid(star.upload(s.gl,s.gl.POINTS),`
    float r=length(p-eye);
    float c=sm(.271,-.383,dot(lightDir,B));
    if(H.w<0.){
       vec2 offset=vec2(C.x-.5,H.z-.5);
       p=meridianPoint(H.x)+coordinates(H.x+keel.x,0.)*vec3(offset.x*.706,.34*offset.y,0.);
    }
    float gain=H.w<0.?sm(-.81,1.3,weather.w-H.x)*P.x:mix(.291,1.,c);
    bool coastal=H.w>1.7;
    float night=sm(.84,.111,solarFace(p));
    float glow=0.;
    if(coastal){
       float d=mod(H.x-keel.x,lengthM);
       float az=weather.w-d;
       float nightfall=sm(-3.613,4.731,az);
       float wave=exp(-.11*abs(az));
       float sun=sat(c*.741+.73*night-.17);
       gain=(.06+.793*sun)*(.314+.691*nightfall+.623*wave)*(.83+.27*P.x);
       glow=nightfall;
    }
    float z=dot(p-eye,cam[2]);
    float scale=H.w<0.?(.027+.061*C.y):(.039+.059*H.w);
    if(coastal)scale=(.04+.038*C.x)*H.z;
    float fz=fl*R.y*scale/max(.1,z);
    float k=max(1.31*R.y/1440.,1.12);
    gl_PointSize=max(k,min(11.,fz*3.1));
    extra=vec4(gain,sat(fz*3.1/k),r,glow);
 `,`
    float r=length(gl_PointCoord*2.-1.);
    if(r>=1.)discard;
    float night=sm(.31,-.02,dot(wn,ld));
    float blink=.716+.314*cos(st.x*78.+T*.77+3.71*info.z);
    float shape=pwr(1.-r*r,3.);
    col=mix(vec3(1.,.236,.024),vec3(1.,.692,.294),st.y)*(2.+3.967*sq(info.z));
    if(info.w<0.)col=mix(col,vec3(4.,2.31,.687),.7);
    if(info.w>1.7){
       blink=.794+.19*sin(T*1.627+st.x*7.631);
       vec3 wire=mix(vec3(1.,.214,.017),vec3(1.,.634,.173),st.y);
       if(st.y>.827)wire=mix(wire,vec3(.423,.761,1.),.714);
       col=wire*(1.84+3.127*info.z)*(.52+.477*extra.w)*(.173+.867*sm(.082,.816,st.x));
       shape=.34*sq(1.-r*r)+.66*shape;
    }
    alpha=blink*shape*extra.x*extra.y*sm(16.,57.,extra.z)*weather.z;
 `,{name:'夜航',mode:s.gl.POINTS});
 const wake=s.points(115600,`
   float i=float(gl_VertexID);
   vec3 a=hash33(vec3(mod(i,113.),floor(i/113.),4.6));
   vec3 b=hash33(vec3(floor(i/63.),mod(i,63.),7.6));
   float phase=(a.x-.5)*lengthM+T*(.31+a.z*.073);
   mat3 f=coordinates(phase,0.);
   float side=i<57800.?-1.:1.;
   float e=sin(phase*.329)*.46+.38*cos(phase*.938);
   float k=.69+.282*cos(phase*.811-.74*T);
   float l=sq(a.y)*(.312+sq(b.x)*2.144)*k;
   float theta=TAU*a.z+T*.573;
   float y=(.23+.931*l)*sin(theta)+.25*sin(phase*1.81+T);
   float x=side*(.88*width+l+.166*sin(theta*1.3));
   p=centre(phase)+f*vec3(x,y,0.);
   float z=max(.03,dot(cam[2],p-eye));
   float radius=(.009+.049*sq(b.y))*(.64+l*.46);
   float v=fl*R.y*radius/z;
   gl_PointSize=clamp(v*3.31,1.26,6.);
   extra=vec4(sat(v*2.4),b.z,l,length(eye-p));
   info=vec4(a,e);
   n=side*f[0];
 `,`
   float r=length(gl_PointCoord-.5);
   float pulse=.42+.627*sq(sin(4.84*info.y+T*2.36*info.x));
   float dust=sm(.967,.74,extra.y);
   vec3 w=mix(vec3(.071,.427,.881),vec3(.476,.882,1.),extra.y);
   w=mix(w,vec3(.541,.338,.081),sat(dot(wn,lightDir))*.671);
   col=w*(.39+1.67*extra.y);
   alpha=sm(.46,.123,r)*extra.x*pulse*weather.z*sm(20.,72.,extra.w)*.517;
 `,{name:'行星潮沫'});
 return u=>{if(u.weather[2]>.0001){halo(u);guide(u);night(u);wake(u);gleam(u);embers(u)}}
}
// A one-parameter family of fibres on S³. π(x,y,z,w) = (x,y,z)/(1-w).
function colonnade(s,ctx,atlas){
 const m=mesh(),rn=rand(90917);
 const {torus,thread,face,box,orb,tube}=m;
 const q=.422,yy=sin(q),xx=cos(q),R=4.54;
 const radius=3.253;
 function fiber(a,b){
   const z=yy*cos(a+b),w=yy*sin(a+b);
   return mul([xx*cos(a),xx*sin(a),z],R/(1.-w))
 }
 m.aux(84.92,rime(84.92),3.106,.042);
 for(let j=0;j<37;j++){
    const t=j*tau/37.,mat=j%7===0?7:j%2===0?4:9;
    m.tag(mat,.81,1,0);
    m.grid(159,5,(u,v)=>fiber(tau*u,t+(v-.5)*.149),'ring');
    for(let k of [-1,1]){
     m.tag(7,.5,1,0);thread(117,u=>fiber(tau*u,t+k*.071),.018,5);
    }
    if(j%3===0){
     m.tag(10,.53,1,0);
     for(let h=0;h<6;h++){
       const a=h*tau/6.+t;
       thread(7,u=>mul(fiber(a+.26*u,t),1.006),.01,4)
     }
    }
 }
 const ring=[X,Z,Y];
 for(let q of [-1,1]){
   let o=[0,0,2.29*q];
   m.tag(7,.86,1,0);torus(o,4.08,.086,130,9,ring);
   m.tag(8,.9,1,0);torus(o,4.01,.164,130,11,ring);
   m.tag(7,.97,1,0);torus(o,3.865,.056,130,8,ring);
   m.tag(10,.61,1,0);torus(o,3.771,.021,130,6,ring);
   for(let j=0;j<83;j++){
      let a=j*tau/83.;
      let x=[cos(a),sin(a),0],y=cross(Z,x);
      m.tag(j%4===0?7:9,rn(),.61,0);
      box(mad(o,x,4.012),.391,.238,.426,[x,y,Z]);
      m.tag(7,.46,.117,0);
      box(mad(o,x,3.94),.281,.051,.439,[x,y,Z]);
      if(j%2===0){
        m.tag(10,.62,.061,0);orb(add(mad(o,x,4.021),[0,0,.213*q]),.049,.049,.047,8,5)
      }
   }
 }
 // A pair of frozen standing waves in liquid gold, each with a necklace of drops.
 for(let [a,sig,h,z,rot] of [[71.36,1,1.74,1.12,.128],[76.47,-1,1.87,1.174,-.04],[80.92,1,1.761,.68,.18]]){
   const u=rime(a)+sig*(a>77?5.37:4.86);
   m.aux(a,u,h,rot);m.tag(12,.7,1.46,0);
   const k=rn()*3.9;
   m.grid(152,57,(u,v)=>{
      const b=tau*u,t=tau*v;
      const radius=z*(1.113+.367*sin(3.*b+k)+.112*sin(4.*b+1.2));
      const section=z*(.439+.121*cos(2.*b-k)+.082*sin(5.*b+2.*k));
      const l=section*(1.+.221*cos(t*2.1-b*2+1.3)+.111*sin(t*3.+b*7.-k));
      const w=radius+l*cos(t);
      return [cos(b)*w,(sin(b)*w)*1.365+.51,sin(b*2.+k)*.53+l*sin(t)]
   },'ring');
   for(let i=0;i<31;i++){
     let theta=tau*rn(),e=z*(1.39+.83*rn()),r=.041+.161*pow(rn(),3);
     let o=[e*cos(theta),.761+e*1.27*sin(theta),(rn()-.5)*z*1.693];
     m.tag(12,rn(),.074,1);orb(o,r,r*(.92+.41*rn()),r,12,8)
   }
   for(let j=0;j<4;j++){
     m.tag(7,.62,1.,0);torus([0,.06-h,0],(1.461+j*.171)*z,.062*(1.-.15*j),80,9);
   }
   m.tag(12,.57,1.49,0);
   m.cyl([0,-.41*h,0],z*.883,h*1.41,z*.272,47,true)
 }
 const gate=s.solid(m,`
   mat3 f=coordinates(K.x,K.y);
   vec3 source=locate(f,K.x,K.y,K.z);
   mat3 twirl=around(yy,K.w);
   if(K.x>82.)twirl*=around(zz,(T-42.)*.266);
   if(H.x>11.){
     float q=sin(p.x*3.+T*.733)+.46*sin(2.14*p.y+p.z+T);
     p+=B*(q*.073*H.z);
     p.y+=.146*H.w*sin(T*2.+H.y*13.);
   }
   p=source+f*twirl*p;n=f*twirl*n;
   extra=vec4(1.,f[1]);
 `,wardLight+`
   if(k>11.){
     vec3 refl=reflect(-V,N);
     float k=dot(lift,refl);
     float h=sm(-.013,.106,k);
     vec3 env=vec3(.042,.017,.006);
     float area=f3(3.84*refl+.3*vec3(.0,.01,T));
     env+=vec3(1.41,.84,.14)*pwr(.5+.5*k,5.)*(.161+1.48*area);
     env+=vec3(1.21,.754,.231)*(.17+1.54*sm(.291,.041,abs(k+.02+.161*area)))*sm(.18,.731,area);
     env+=vec3(.31,.131,.011)*sat(-k)*(.87+area);
     env*=.461+.539*occ;
     env+=vec3(1.37,.752,.112)*3.12*(sm(.147,.097,abs(refl.y+.2*refl.z+.621))+.614*sm(.039,.01,abs(k-.43)));
     env+=specular(N,V,ld,.123,vec3(.966,.573,.126))*sunlight(wp)*occ;
     env+=vec3(1.29,.861,.239)*pwr(1.-nv,4.);
     col=vapor(.821*env,wp,V);
   }
 `,{name:'霍普夫纤维 · 熔金涌泉'});
 return u=>gate(u)
}
// Lensing above the narrows. A velocity-Verlet step recovers the rear image
// of the rotating accretion disk when the ray crosses its plane a second time.
function collapse(s){
 const quad=mesh();
 for(const [a,q,h,r] of [[105.391,4.181,6.742,1.789],[38.24,.98,4.841,1.109]]){
    quad.aux(a,rime(a)+q,h,r);quad.grid(2,2,(u,v)=>[2*u-1,2*v-1,0])
 }
 const singular=s.solid(quad,`
   mat3 f=coordinates(K.x,K.y);
   vec3 center=locate(f,K.x,K.y,K.z);
   vec3 direction=normalize(eye-center);
   vec3 x=normalize(cross(f[1],direction));
   vec3 y=cross(direction,x);
   vec2 v=turn(.137)*A.xy;
   p=center+(x*v.x+y*v.y)*K.w*6.2;n=direction;
   st=A.xy*6.2;info=K;
 `,`
   float r=length(st);
   if(r>5.91)discard;
   if(info.x<50.){
     float q=r-1.061;
     vec2 phi=normalize(st+.000001);
     float veil=.541*vl(vec3(phi*8.6,T*.197))+.459*vl(vec3(phi*27.13,T*.171));
     float lobe=vl(vec3(phi*81.77+1.784*veil,T*.113+r*.117));
     float ray=vl(vec3(phi*316.94-.41*veil,T*.62));
     float w=vl(vec3(normalize(st+.00001)*18.,T*.241));
     col=vec3(.004,.002,.001)+vec3(.83,.326,.052)*(.21*exp(-abs(q)*2.76)+exp(-abs(q)*41.4)*.639);
     if(q>.0){
       float b=vl(vec3(normalize(st)*39.4,T*.287));
       col=vec3(1.,.433,.117)*(.641*w+.587*b+.236)*(4.7*exp(-q*18.)+.532*exp(-q*1.927)+.101*exp(-q*.82));
     }
     col+=vec3(.094,.044,.017)*pwr(r,2.)*sm(1.1,.88,r);
     if(q<.0){
        float opposite=sm(.041,.936,-phi.x)*.536;
        float transit=exp(-abs(q)*61.72);
        float edge=exp(-abs(q)*3.871);
        col=vec3(.001,.003,.008)+vec3(1.,.473,.118)*(transit*.834+.047*edge*(.71+opposite));
     }
     alpha=sm(3.44,1.135,r);
     float glare=sm(1.118,1.241,r)*sm(3.74,1.61,r);
     col+=vec3(1.531,1.311,.663)*(1.07*veil+.74*lobe+.62*ray)*glare*(.213+.813*penumbra());
     float ring=sm(.041,.004,abs(q));
     col+=vec3(1.682,.91,.473)*ring;
     if(q>.0){
       float stream=vl(vec3(normalize(st)*161.7,T*.76)+r*.566);
       col+=vec3(1.,.716,.419)*exp(-q*2.41)*(1.72*sq(stream)*w+.34);
       col+=vec3(.291,.164,.078)*sm(2.7,1.7,r);
       col+=vec3(1.,.872,.53)*exp(-q*4.73)*(.931+.291*veil+1.16*ray+.913*lobe);
       col+=vec3(1.,.774,.361)*(.091+.671*lobe*lobe)*sm(3.41,1.289,r);
       alpha*=mix(sm(3.313,1.28,r),sm(2.59,1.189,r),penumbra());
     }
   }else{
     // Build an inertial tetrad at the lens. The observer moves above and
     // below the orbital plane; only the ray bounds turn towards the observer.
     mat3 basis0=coordinates(info.x,info.y);
     vec3 centre0=locate(basis0,info.x,info.y,info.z);
     vec3 pole=basis0*normalize(vec3(.347,1.,-.286));
     vec3 west=normalize(cross(pole,basis0[2]));
     mat3 disk=mat3(west,pole,cross(west,pole));
     vec3 p=((eye-centre0)*disk)/info.w;
     float mass=.551;
     float observer=max(length(p),1.124*mass);
     vec3 incoming=(-V)*disk;
     vec3 unitP=p/observer;
     float radial=dot(incoming,unitP);
     vec3 rd=radial*unitP+(incoming-radial*unitP)*inversesqrt(max(.011,1.-mass/observer));
     float b=length(cross(p,rd));
     float pressure=-1.5*mass*b*b;
     vec3 g=pressure*p*pwr(dot(p,p),-2.5);
     float passage=1.;
     float radiation=.0;
     vec3 emission=vec3(.0);
     float veil=0.;
     // Velocity Verlet on the orbital equation. Resolve each crossing of
     // the equator separately so even the secondary image rotates with it.
     for(int i=0;i<159;i++){
       float u=length(p);
       if(u<.525||passage<.009){passage=0.;break;}
       if(u>7.24&&dot(p,rd)>0.)break;
       float dt=u*.067;
       vec3 stepDir=rd+g*(.5*dt);
       vec3 q=p+stepDir*dt;
       float d2=max(.00001,dot(q,q));
       vec3 a=pressure*q*inversesqrt(d2)/(d2*d2);
       if((p.y>0.)!=(q.y>0.)){
        vec3 w=mix(p,q,p.y/(p.y-q.y));
        float d=length(w);
        if(d>1.213&&d<6.36){
          float phi=atan(w.z,w.x+.00001);
          float omega=pwr(d+.04,-1.44);
          float rotation=(T-43.611);
          float spin=phi-5.414*log(d)+4.506*rotation*omega;
          vec2 v=polar(spin);
          float bar=f3(vec3(v*2.831,d*1.731)+.16*rotation);
          float curl=f3(vec3(v*6.961,d*23.309)+.681*bar);
          float radial=vl(vec3(d*39.177+bar*.87,rotation*.169,.89));
          float haze=f3(vec3(v*8.3,d*41.312+3.19*bar));
          float fog=f3(w*vec3(3.281,.53,3.631)+vec3(rotation*.284,.119,1.31)+.341*bar);
          vec2 swirl=polar(phi+1.187*rotation*omega)*d;
          float cell=f3(vec3(swirl*11.7+.64*vec2(bar,curl),d*8.44+1.41*haze));
          float grain=f3(vec3(swirl*48.6+2.831*vec2(curl,haze),d*42.37+3.73*cell));
          float streak=.51*sin(174.26*d+8.2*bar+2.31*curl)+.23*sin(d*386.+13.211*bar+4.73*haze+sin(8.412*curl));
          float flow=sm(1.213,1.691,d)*sm(5.976,2.273,d-.797*(bar-.516));
          float shift=dot(normalize(vec3(w.z,0.,-w.x)),normalize(stepDir));
          float beam=pwr(1.-.346*shift,2.747);
          float heat=sq(.61*curl+.53*haze+.12*bar);
          float hot=.054+1.211*sq(bar)+.741*sq(curl)+.446*sq(radial)+.227*streak+.723*sq(heat)+.671*cell*grain+.22*grain;
          hot*=.247+1.291*fog;
          hot*=.671+.697*sm(.264,.717,cell+.132*(grain-.49));
          hot*=.447+.821*sm(.297,.672,fog+.153*(curl-.51));
          float energy=.671*pwr(1.741/d,1.857)*hot;
          vec3 inner=mix(vec3(1.311,.581,.23),vec3(1.361,.872,.537),sat(.08-shift));
          vec3 base=mix(inner,vec3(1.123,.318,.064),sm(1.496,2.731,d));
          base=mix(base,vec3(.367,.181,.669),sm(2.47,3.88,d));
          vec3 fire=base*(.321+2.196*bar)*sq(energy);
          float knot=pwr(sat((grain-.537)*3.63),8.1);
          fire+=vec3(1.316,.983,.781)*knot*1.891*energy;
          fire+=vec3(.827,.377,.217)*energy*energy*.23;
          emission+=passage*fire*flow*beam;
          passage*=1.-flow*.916*sat(.587+.439*hot);
        }
       }
       float above=abs(p.y)/u;
       if(above<.237&&u>1.11&&u<6.2){
          float alpha=exp(-above*15.1)*dt/u*sm(1.1,1.68,u)*sm(6.2,2.21,u);
          float gas=vl(vec3(p.x*4.12+.283*T,p.z*3.67,u*12.171));
          vec3 tint=mix(vec3(.919,.277,.047),vec3(.338,.134,.681),sm(1.94,4.217,u));
          emission+=tint*passage*alpha*sq(1.631/u)*(.139+.532*gas);
          veil+=alpha;
       }
       radiation+=exp(-abs(u/mass-1.53)*11.34)*dt/u;
       p=q;rd=stepDir+a*.5*dt;g=a;
     }
     float rim=b-2.598076*mass;
     if(rim<.0)passage=0.;
     const vec3 goldR=vec3(1.,.517,.188);
     emission+=goldR*(1.181*exp(-abs(rim)*97.712)+.087*exp(-abs(rim)*6.16)+.398*max(.0,radiation-.221));
     vec3 bend=normalize(disk*rd);
     vec3 deep=vec3(dot(bend,vec3(-.50917996,0.,.86066008)),bend.y,dot(bend,vec3(-.86066008,0.,-.50917996)));
     vec3 env=sidereal(deep,1.);
     col=emission+env*passage;
     alpha=max(max(sm(4.917,1.863,r),1.-passage),sat(veil*2.))*sm(5.89,4.133,r);
   }
   float distanceFade=sm(224.,131.,dist);
   float body=info.x<50.?sm(1.179,1.017,r):sm(1.632,1.422,r);
   alpha*=mix(sm(168.,73.,dist),distanceFade,body);
 `,{name:'混沌 · 引力透镜'});
 return u=>singular(u)
}
// A catenary between adjacent outer piers carries wind bells. Its lamps
// remain fixed to the city, while their light and cast-off sparks travel down.
function bells(s){
 const m=mesh(),r=rand(17231),haze=mesh();
 const at=angle=>[2.74*sin(angle),-.479,2.74*cos(angle)];
 for(let j=0;j<12;j++){
    const angle=j*tau/12;
    const a=at(angle),b=at(angle+tau/12);
    function cable(f,h){
       let q=lerp(a,b,f);
       q[1]+=h*(Math.cosh((f-.5)*2.217)-Math.cosh(1.1085));
       return q
    }
    m.tag(0,j);
    m.thread(27,f=>cable(f,.619),.0071,5);
    m.thread(26,f=>cable(f,.208),.0046,5);
    for(let k=1;k<=11;k++){
       const f=k/12,t=cable(f,.619);
       const fall=.063+.057*(k%2)+.231*(k===6)+.028*r();
       const y=mad(t,Y,-fall);
       m.tag(0,j,f);
       if(k%2===0)m.tube(cable(f,.208),t,.0027,.0034,4);
       m.tube(t,y,.0037,.0031,4);
       const w=k===6?.028:.011;
       m.tag(k===6?1:2,j,f,r());
       m.tube(mad(y,Y,w*1.1),y,w*.327,w,7);
       m.tube(y,mad(y,Y,-w*2.681),w,.0011,7);
       m.tag(0,j,f);
       if(k===6){
         m.torus(mad(y,Y,.037),.048,.0041,21,5);
         m.torus(mad(y,Y,.016),.041,.0033,21,5);
         m.torus(mad(y,Y,-.011),.038,.0033,21,5)
       }
    }
    haze.tag(angle,.21+.09*r(),1.94+.537*r(),j);
    haze.grid(1,1,(u,v)=>[(2.*u-1.),v,0.])
 }
 for(let k=0;k<3;k++){
   const d=k===0?.05:k===1?.16:.42;
   haze.tag(.47+k,d,2.61+k*.43,12+k);haze.grid(1,1,(u,v)=>[(2.*u-1.),v,0.]);
 }
 const init=`
   float station=119.9,u=river(station)-4.367;
   float time=T*.19;
   mat3 frame=coordinates(station,u);
   vec3 center=locate(frame,station,u,5.441+.147*sin(time*3.));
   mat3 orient=frame*around(yy,time*.542);
 `;
 const lanterns=s.solid(m,init+`
   p=center+orient*A*1.179;
   n=orient*n;
 `,`
   float h=info.z;
   float temp=.63+.34*vl(wp*3.6+info.y+.436*T);
   float rim=pwr(1.-sat(dot(N,V)),3.1);
   col=vec3(.421,.167,.056)*(.49+rim+.762*temp)+specular(N,V,normalize(vec3(.38,-1.,.512)),.24,vec3(.73,.44,.21));
   if(info.x>.5){
     float glint=sm(.97,.999,sin(T*3.43+info.y*1.718+41.11*info.w));
     col=(info.x==1.?vec3(.081,.782,1.89):vec3(1.1,.55,.073))*(.937+1.43*rim+temp+12.*glint);
   }
   col=vapor(col,wp,V);
 `,{name:'穹城 · 琉璃垂铎'});
 const shafts=s.solid(haze,init+`
    vec3 up=frame[1];
    float angle=H.x;
    float bulb=H.w<12.?2.74:0.;
    float lift=H.w<12.?-.811:(H.w==12.?-2.997:-2.271);
    float width=H.y;
    float len=H.z;
    vec3 source=center+orient*vec3(bulb*sin(angle),lift,bulb*cos(angle))*1.179;
    vec3 right=normalize(cross(eye-source,up));
    float depth=length(source-eye);
    vec3 D=normalize(eye-source);
    float span=H.w==14.?width*(2.31+.76*A.y):width*(.46+1.347*A.y);
    p=source+right*(A.x*span)-up*((A.y-.036)*len);
    info=vec4(H.w,depth,abs(dot(D,up)),angle);
    st=A.xy;
 `,`
    float x=abs(st.x);
    float y=st.y;
    float edge=sm(.97,.26,y)*sm(.0,.071,y)*sm(1.,.02,x);
    float rays=vl(vec3(st.x*7.24+.07*T,info.w,st.y*1.618));
    float turn=vl(vec3(st.x*27.1-.13*T,info.w,1.31));
    float b=.211+.826*sq(.629*rays+.517*turn);
    float centre=exp(-x*9.)*exp(-y*4.37);
    float near=sm(46.,12.,info.y)*sm(.72,1.861,info.y);
    float aura=edge*b*(.181+.931*sq(1.-y));
    float filament=centre*sm(.0,.043,y);
    float lamp=exp(-41.*length(vec2(x*.109,y-.041)));
    float power=info.x<12.?.51:info.x==12.?1.69:info.x==13.?.391:.344;
    col=vec3(.897,.387,.118)*power;
    col+=vec3(.83,.516,.19)*sq(lamp);
    alpha=(.134*aura+.382*filament+1.831*lamp)*near*sm(.97,.662,info.z)*sm(42.31,43.03,T)*sm(46.17,45.91,T);
 `,{name:'穹城 · 灯柱'});
 const cinders=s.points(15728,init+`
    float i=float(gl_VertexID);
    float r=mod(i,12.);
    vec3 q=hash33(vec3(i*.01713,mod(i,157.),781.));
    vec3 h=hash33(vec3(i*.047,mod(i,113.),19.));
    float phase=fract(h.x+T*(.172+.227*q.z));
    float angle=TAU*r/12.;
    float range=(gl_VertexID%5==0?2.74:1.62+.636*h.z);
    float drop=phase*(.369+phase*2.718);
    vec3 start=vec3(range*sin(angle),-.817-.196*q.z,range*cos(angle));
    float k=phase*(.543+.211*h.y);
    vec3 air=(q-.5)*k;
    air.x+=.461*sin(3.713*q.x+T+3.*phase)*k;
    air.y-=drop;
    air.z+=.179*phase+.319*cos(3.817*h.y+T*1.23+5.131*phase)*k;
    p=center+(orient*start+frame*air)*1.179;
    float z=max(.03,dot(p-eye,cam[2]));
    float age=sm(.0,.136,phase)*sm(1.,.677,phase);
    float size=fl*R.y*(.00171+.0083*sq(q.z))/z;
    info=vec4(phase,size,age,h.z);
    gl_PointSize=clamp(size*2.47,1.,14.);
 `,`
    float d=length(gl_PointCoord-.5);
    float spark=sm(.92,1.,sin(51.*info.w+11.538*T));
    float shine=exp(-29.*d*d)*sm(.5,.37,d);
    float linear=sm(.09,.783,info.y);
    col=mix(vec3(1.18,.326,.041),vec3(1.718,1.117,.469),info.w)*(.38+.53*spark);
    alpha=shine*linear*info.z*sm(42.31,43.03,T)*sm(46.17,45.91,T);
 `,{name:'穹城 · 灯雨'});
 return {body:u=>lanterns(u),light:(u,t)=>{
    if(t>42.31&&t<46.17){shafts(u);cinders(u)}
 }}
}
function viaduct(s,ctx){
 const m=mesh(),{tag,box,tube,thread,cyl,orb,torus}=m;
 const h=3.997,bridge=191.527,v=rime(bridge),span=5.383;
 const BS=`
   float bridge=191.527;
   mat3 f=coordinates(bridge,river(bridge));
   vec3 origin=locate(f,bridge,river(bridge),3.997);
   mat3 yaw=f*around(yy,-.116);
 `;
 tag(2,.81);box([0,-.141,0],20.832,.178,.99);
 tag(7,.62);box([0,-.23,0],20.832,.077,.947);
 for(let i=-52;i<=52;i++){
   tag(8);box([i*.192,-.057,0],.101,.039,.779);
 }
 for(let d of [-1,1]){
   for(let r of [span,8.91]){
      tag(2,.74);box([r*d,-h*.54,0],.731,h*1.052,.89);
      for(let i=0;i<6;i++){
       const y=-.37-i*.714;
       tag(i%2?2:3,.91);box([r*d,y,0],.867,.1,1.04)
      }
      tag(10,.91);box([r*d,-.37,0],.876,.032,1.11)
   }
   tag(3);box([0,-.047,.237*d],20.8,.11,.061);
   tag(2,.766);box([0,-.139,d*.47],20.8,.16,.094);
   tag(10,.082);box([0,-.106,d*.517],20.8,.016,.031);
   tag(7);box([0,.139,d*.459],20.8,.039,.043);
   for(let i=-36;i<=36;i++){
     tag(i%3===0?7:2,.716);box([i*.28,.042,d*.461],.031,.214,.044);
     if(i%6===0){
      tag(7);tube([i*.28,0,d*.46],[i*.28,.49,d*.46],.041,.018,9);
      tag(10);orb([i*.28,.521,d*.46],.052,.074,.052,9,6)
     }
   }
   const arc=(x,u)=>[x,-.443-.221*u-2.964*sq(x/span),d*.316];
   function sq(x){return x*x}
   for(let j=0;j<=3;j++){
     tag(j===0?3:j===1?2:j===2?10:7,.813);
     thread(68,t=>arc((t*2.-1.)*span,j*.392),[.101,.076,.021,.065][j],9)
   }
   for(let i=-22;i<=22;i++){
     const x=i*span/22;
     const a=arc(x,0.);
     tag(2,.867);tube(a,[x,-.233,d*.316],.019,.024,7);
     if(i!==22){
       const q=arc(x+span/22,0.);
       tag(3,.471);tube(i%2?a:q,[i%2?x+span/22:x,-.218,d*.316],.019,.016,5)
     }
   }
   for(let j of [-1,1]){
     let x=j*span;
     for(let w of [-1,1]){
       tag(2,.86);tube([x,-.57,.682*w],[x,1.64,.497*w],.181,.117,12);
       tag(7,.88);box([x,1.6,.491*w],.343,.176,.376);
       tag(10,.19);orb([x,1.804,.491*w],.081,.164,.081,9,6)
     }
     tag(2,.84);box([x,1.582,0],.241,.21,1.244);
     tag(5,.748);box([x,1.768,0],.411,.097,1.364);
     tag(7,.718);torus([x,1.575,0],.232,.034,28,7,[Y,X,Z]);
   }
 }
 // Articulated spandrels, an inspection walk beneath the deck, overhead contact wire.
 for(let d of [-1,1]){
    tag(8);box([0.,-.241,d*.439],20.8,.107,.111);
    tag(7);box([0.,-.273,d*.49],20.8,.019,.027);
    tag(3);box([0.,-.214,d*.489],20.8,.022,.032);
    for(let j=-22;j<=22;j++){
       const x=span*j/22,y=-.448-2.964*(x/span)**2;
       tag(8,.336);tube([x,y,d*.366],[x,-.29,d*.366],.013,.016,7);
       for(let h of [y-.093,y-.248,-.226]){
         tag(7);tube([x,h,d*.344],[x,h,d*.431],.047,.039,10,true);
         tag(2);tube([x,h,d*.426],[x,h,d*.445],.026,.024,6,true);
       }
       if(j%2===0){
          tag(8);box([x,-.351,0],.064,.095,.911);
          tag(7);box([x,-.389,0],.092,.013,.954)
       }else if(Math.abs(j)>3){
          tag(3);tube([x,-.245,d*.497],[x,-.403,d*.53],.009,.013,6);
          tag(10);orb([x,-.453,d*.53],.033,.054,.033,8,5);
          tag(8);tube([x,-.387,d*.53],[x,-.432,d*.53],.014,.062,9);
          tag(7);orb([x,-.512,d*.53],.016,.021,.016,6,4)
       }
       if(d>0){
          tag(8);tube([x,y-.151,-.323],[x,y-.151,.323],.017,.021,7);
          const e=x+span/22;
          if(j<22){
             tag(3);tube([x,y-.182,Math.sign(j%2===0?1:-1)*.282],[e,-.63-2.964*(e/span)**2,Math.sign(j%2===0?-1:1)*.282],.018,.016,6);
          }
       }
    }
    for(let j of [-1,1]){
       const x=j*span;
       tag(7);tube([x,1.743,d*.493],[x,2.111,d*.493],.018,.009,7);
       tag(10);orb([x,2.082,d*.493],.017,.031,.017,9,7);
       tag(2);tube([x,1.413,d*.546],[x+.48*j,.413,d*.49],.033,.071,8);
       for(let v=0;v<3;v++){
          let z=d*(.43+.013*v);
          tag(v===0?7:8);tube([x,1.72,z],[x+.309*j,1.892,z],.026,.026,8)
       }
       tag(7);tube([x,1.725,d*.569],[x,1.277,d*.617],.009,.014,6);
       tag(8);tube([x,1.314,d*.621],[x,1.226,d*.625],.017,.14,12);
       tag(10);orb([x,1.14,d*.625],.087,.123,.087,10,7);
       tag(7);orb([x,1.012,d*.625],.036,.062,.036,10,5)
    }
 }
 tag(8);box([0.,1.071,0.],20.82,.012,.011);
 tag(7);thread(68,t=>[(t-.5)*20.8,1.128+.218*Math.cos((t-.5)*6.06)**2,0],.009,6);
 for(let j=-20;j<=20;j++){
   let x=j*.516;
   tag(8);tube([x,1.073,0.],[x,1.128+.218*Math.cos((x/20.8)*6.06)**2,0.],.005,.006,4);
 }
 // Paired observatories anchor the railway at the cliff edge. A rounded roof
 // of individual panes encloses each terminus, leaving the tracks open.
 for(let side of [-1,1]){
   const x=side*9.411;
   tag(8,.41);box([x,-.388,0.],2.471,.423,2.036);
   tag(13,.87);box([x,-2.412,0.],2.24,4.04,1.924);
   tag(7);box([x,-.326,0.],2.492,.086,2.076);
   tag(10,.11);box([x,-.431,0.],2.452,.037,2.036);
   for(let i=0;i<=7;i++){
      const p=x+(i-3.5)*.3211;
      tag(3);thread(20,t=>[p,.613+.814*sin(PI*t),.857*cos(PI*t)],.028,7);
      for(let d of [-1,1]){
         tag(3);box([p,.172,.872*d],.073,.876,.107);
         tag(2);box([p,-2.27,.968*d],.124,3.471,.101);
         tag(7);cyl([p,.598,d*.871],.087,.122,.109,8,true);
         tag(15);box([p,-.034,d*.914],.091,.528,.017);
         if(i<7){
           tag(0,.956,3.671);box([p+.158,-2.327,.963*d],.237,3.471,.031);
           tag(9);box([p+.161,.287,.856*d],.246,.611,.043)
         }
      }
   }
   tag(8);box([x+side*1.164,.23,0.],.11,.971,1.721);
   tag(4);m.grid(23,2,(f,g)=>[x+(g-.5)*2.24,.598+.814*sin(f*PI),.857*cos(f*PI)],true);
   for(let i=0;i<=9;i++){
      const a=i*PI/9;
      tag(i&&i!==9?7:10,.021);
      box([x,.619+.814*sin(a),.877*cos(a)],2.32,.029,.031)
   }
   for(let d of [-1,1]){
      const b=x+d*1.174;
      tag(7);cyl([b,.89,0.],.037,1.431,.013,8,true);
      tag(10);orb([b,1.632,0.],.044,.074,.044,8,7);
      tag(3);box([b,-2.309,0.],.244,3.731,1.61);
      for(let i=0;i<6;i++){
        tag(13);box([b,-.689-.593*i,0.],.274,.531,1.638);
        tag(15);box([b,-.611-.593*i,0.],.282,.071,1.074)
      }
   }
 }
 const crossing=s.solid(m,BS+`
   p=origin+yaw*p;
   n=yaw*n;extra=vec4(1.,f[1]);
 `,wardLight+`
   float grain0=f3(wp*29.31);
   float facet=sm(.09,.037,abs(st.x-.5)-.366);
   vec3 copper=vec3(.763,.614,.485)*(.776+.24*grain0)+.041*facet;
   if(k==2.)col*=copper;
   if(k==3.||k==7.)col*=vec3(.714,.514,.376)*(.86+.252*grain0);
   if(k==10.)col*=.661;
   if(k==8.)col*=vec3(.489,.576,.586);
   col+=.13*stone*vec3(.927,.749,.473)*sat(dot(N,V)*.67+.366);
 `,{name:'归途拱桥'});
 const train=s.solid(AtlasII.express(),BS+`
   float shift=3.473+3.58*(T-48.91);
   shift=mod(shift+10.1,27.1)-10.1;
   float sc=.637;
   if(K.z>.5){
     mat3 roll=around(zz,-shift*11.68);
     vec3 source=vec3(K.x,.229,K.y);
     p=source+roll*(p-source);n=roll*n;
   }
   vec3 j=p*sc+vec3(shift,-.039,0.);
   p=origin+yaw*j;n=yaw*n;
   extra=vec4(j.x,f[1]);car=A;
 `,`
   float k=floor(info.x+.301);
   if(abs(extra.x)>10.23)discard;
   vec3 red=vec3(.337,.007,.002);
   vec3 c=red;
   vec3 sp=vec3(.094,.057,.034);
   float h=dot(N,extra.yzw);
   if(k==2.)c=vec3(.671,.582,.334);
   if(k==3.)c=vec3(.004,.042,.061);
   if(k==4.)c=vec3(.691,.313,.043);
   if(k==5.)c=vec3(.99,.721,.314);
   if(k==6.)c=vec3(.141,.123,.071);
   if(k==7.)c=vec3(.016,.014,.012);
   if(k==3.)sp=vec3(.116,.196,.276);
   if(k==4.)sp=vec3(.899,.426,.031);
   col=c*(vec3(.546,.428,.382)*(.86+.372*h)+vec3(1.243,.741,.341)*sat(dot(N,V)));
   col+=specular(N,V,ld,.26,sp)*sunlight(wp);
   col+=sp*(.027+.736*sm(.184,.04,abs(dot(reflect(-V,N),extra.yzw))));
   if(k==5.)col+=vec3(5.362,2.476,.527);
   if(k==3.){vec3 r=reflect(-V,N);
   col+=vec3(.021,.092,.128)*(.31+.5*v2(r.xy*8.+wp.xy*.54));
   col+=vec3(.12,.14,.13)*sm(.34,.51,r.y+.2*sin(16.*r.x+T*.4));
   float sun=sm(.29,.76,r.y)*sm(.29,-.43,r.x);
   vec3 inside=vec3(.021,.046,.064)*(.57+.48*sun);
   if(abs(car.z)>.42){
      vec2 q=vec2((car.x+1.43+info.z*2.92+(info.z==0.?.102:.0)-(info.y-3.)*.337)/.264+.5,(car.y-.814)/.249+.5);
      float a0=fract(info.y*.3231+info.z*.5831);
      float glint=sm(.12,.65,sin(13.*r.x+11.7*r.y+wp.x*.531));
      float curtain=sm(.063,.012,min(q.x,1.-q.x));
      float blind=sm(.813+.094*a0,.84+.094*a0,q.y);
      float crossbeam=sm(.017,.002,abs(q.x-.5));
      float edge=sm(.188,.0,min(q.x,1.-q.x));
      float light=sm(.36,.663,a0);
      vec3 shade=mix(vec3(.031,.068,.076),vec3(1.073,.432,.087),light*.71);
      inside=mix(inside,shade,.22+.69*sm(.116,.99,q.y));
      inside+=vec3(.813,.49,.16)*light*sm(.063,.016,length(vec2((q.x-.474)*.379,q.y-.723)));
      float seat=sm(.256,.231,q.y+.072*sm(.124,.49,abs(q.x-.543+.163*r.x)));
      inside*=1.-seat*.581;
      inside=mix(inside,vec3(.663,.325,.084),max(curtain,blind)*(.68+.22*cos(q.x*54.)));
      inside*=1.-.29*crossbeam;
      inside+=vec3(.081,.103,.143)*glint*(1.-edge*.53);
      col=mix(col,inside,.691);
   }else{
      float edge=sm(.719,.742,car.y)*sm(.981,.934,car.y);
      float cabin=sm(.21,.02,car.y-.727)*sm(.072,.293,abs(car.z));
      col=mix(col,vec3(.031,.096,.137)*(.33+.67*edge)+vec3(.102,.057,.012)*cabin,.52);
   }
 }
   if(k==1.){col*=.841;col+=vec3(.328,.039,.013)*pwr(1.-sat(dot(N,V)),3.);}
   if(k==2.)col*=vec3(.93,.886,.814);
   if(k==7.||k==6.)col*=.692;
   if(k==4.)col+=vec3(.213,.09,.014)*sm(.094,.0,abs(dot(reflect(-V,N),extra.yzw)));
   col*=.914+.12*sin(car.y*312.)*sm(.042,.0,fwidth(car.y))*.27;
   col=vapor(col,wp,V);
 `,{name:'末班红车',v:'out vec3 car;',f:'in vec3 car;'});
 return u=>{crossing(u);train(u)}
}
function migrate(s,ctx){
 const m=mesh();
 Pelagos.body(m,1);
 // Dorsal fronds of the great traveller, fixed to the model before deformation.
 const green=rand(429);
 for(let i=0;i<611;i++){
    const x=(green()-.5)*7.67,z=-3.49+7.64*green();
    if(x*x*.061+z*z*.066>1.)continue;
    const y=Pelagos.floorAt(x,z)-.136;
    const height=.376+green()**2*1.897;
    const temp=green(),lean=.213+green()*.741;
    for(let j=0;j<3;j++){
       const a=j*2.116+temp*5.71;
       const radius=.216+.213*green();
       m.tag(20,temp,green()**4);
       m.grid(2,4,(s,t)=>{
          let w=radius*(.032+.96*sin(t*PI))*(s-.5),d=t*radius+lean*t*t*.11;
          return [x+w*cos(a)+d*sin(a),y+t*height*(.446+j*.297),z+lean*height*t*t+w*sin(a)-d*cos(a)]
       },true)
    }
 }
 const bend=Pelagos.seaWorld.slice(Pelagos.seaWorld.indexOf('float finAngle('),Pelagos.seaWorld.indexOf('float caustic('));
 const pod=s.solid(m,`
   float i=float(gl_InstanceID);
   float f=i==0.?1.:0.;
   float s=i==0.?172.49:i==1.?174.91:i==2.?173.263:i==3.?-172.711:-139.3+6.2*i;
   float h=i==0.?5.36:5.93+2.7*sin(i*.613+1.74);
   float u=river(s)+(i==0.?-.7:i==1.?5.431:i==2.?-7.961:6.*cos(i*1.46));
   u-=2.61*sin(T*.487-47.67*.487+.361*i);
   h+=.122*cos(T*.84+i);
   mat3 frame=coordinates(s,u);
   vec3 o=locate(frame,s,u,h);
   mat3 orient=frame*around(yy,.347+i*.227)*around(zz,.081+i*.079)*around(xx,-.153);
   float tm=(T-47.61)*1.914+i*.923+.316;
   if(H.x>18.){
      p.x+=.16*C.y*sin(3.12*T+.816*A.z+i);
      p.z+=.22*C.y*cos(T*1.811+A.x*.56);
   }
   if(H.x==9.||H.x==10.)p.y-=.063*sin(tm*3.74+H.y*.359)*sin(C.y*PI);
   float flap=finAngle(abs(p.x),p.z,tm)*sign(p.x);
   p=o+orient*skeleton(p,tm)*(i==0.?.314:i<3.?.121:.181);
   n=orient*around(zz,flap)*n;
   extra=vec4(A,i);
 `,`
   float id=info.x;
   vec3 ref=extra.xyz,base=vec3(.021,.039,.057),emit=vec3(.0);
   float rough=.283,subsurface=.0,dry=.53;
   vec3 cyan=vec3(.031,.653,.966),ivory=vec3(.73,.843,.842),amber=vec3(1.68,.591,.061);
   float ao=shadow(wp+.0012*N,.000147);
   N=normalize(mix(N,faceN(wp,N),.22));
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
      emit+=cyan*(.58*bright+.076*veins+.29*e*marking+.39*pore*marking);
    }else{
      float fade=sm(.03,.19,edge)*(1.-sm(6.,16.,a));
      float black=sm(.61,.762,t)*sm(.5,.84,v)+.37*sm(.34,.76,c)*sm(.45,.67,v);
      base=mix(base,vec3(.041,.124,.269)*(.78+.36*c),fade*(1.-black));
      emit+=cyan*(e+.1)*(.046+.38*marking+.14*veins);
    }
    subsurface=.24*sm(6.,18.,a)*(.31+.69*sat(dot(-N,ld)));
    // Freckles along the pectoral margin. The pulse travels from the
    // shoulder to the tip as the ray raises its wing for the first time.
    float wing=sm(3.41,8.7,a)*sm(18.25,15.8,a);
    float arc=st.y+.021*sin(1.731*a)+.029*cos(3.2*a+4.*st.y);
    float tendon=abs(sin(arc*53.+.73*sin(4.*a)+.21*a));
    float tracer=sm(.29,.06,tendon)*sm(.361,.061,arc)*sm(.013,.054,arc);
    float speck=sm(.623,.79,vl(q*9.2+vec3(t*.71,1.93,4.1)));
    float turn=sm(.302,.65,sin(.78*a+.312*ref.z-T*1.93+.73*bands+.816*c));
    float pulse=exp(-sq((a-(T-46.87)*9.62)/2.7))+.54*exp(-sq((a-(T-47.691)*11.6)/3.12));
    float lace=tracer*.37+sm(.012,.0,abs(arc-.118))*.17+.47*speck*sm(.28,.043,edge);
    float spark=lace*(.47+.76*turn+.96*pulse);
    vec3 glimmer=mix(vec3(.079,1.39,1.66),vec3(1.73,.782,.163),.21+turn*.24+pulse*.37);
    emit+=wing*(spark*glimmer+.13*cyan*pulse*(.12+marking));
    // Very thin, amber scattering through the distal side of the fins.
    float backlit=sm(.57,.96,dot(ld,-V));
    emit+=mix(vec3(.031,.43,.52),vec3(1.42,.61,.21),dry)*wing*backlit*(.12+.27*t+.084*bands)*(.46+e);
    // Pale remodelling line following an old abrasion on the left flank.
    float cut=ref.z+.586*(a-4.2)+3.61+.071*sin(a*3.21)+.052*(t-.462);
    float scarMask=sm(3.69,4.05,a)*sm(5.76,5.26,a)*sm(.15,.96,ref.x);
    float scar=scarMask*(sm(.049,.0,abs(cut))+.6*sm(.028,.0,abs(cut-.116)));
    base=mix(base,vec3(.34,.46,.348),scar*(.49+.37*grain));
    float relief=t*.049+c*.109+grain*.006-.022*scar;
    N=bump(N,wp,relief*.24*sm(27.,9.,dist));
   }else if(id<3.5){
    base+=vec3(.11,.21,.18)*sm(.55,.71,t)*.61;
    emit=cyan*sm(.58,.87,c)*sm(.43,.81,t)*.23;
    N=bump(N,wp,t*.004+grain*.002);
   }else if(id<4.5){
    base=ivory*(.47+.63*t);
    emit=.053*cyan;
   }else if(id<5.87){
    base=vec3(.003,.004,.009)*(id==5. ?1.:5.);rough=.76;
   }else if(id<6.5){
     base=vec3(.018,.063,.042);
     emit=id>6.1?cyan*.023:amber*.32;
   }else if(id<7.5){
     vec3 centre=vec3(info.y*3.35,.398,-4.63);
     vec3 gaze=normalize(vec3(info.y*.69,.165,-.72));
     float r0=length(cross(ref-centre,gaze));
     float iris=sm(.326,.221,r0)*sm(.061,.136,r0);
     base=vec3(.001,.007,.009);rough=.11;
     emit=amber*iris*(.672+.418*vl((ref-centre)*53.));
     emit+=cyan*.37*sm(.016,.004,abs(r0-.239));
   }else if(id==9.){
     base=vec3(.003,.011,.018);
   }else if(id==10.){
     base=ivory*.51;
     float run=T*6.71-info.y*.924;
     emit=mix(cyan,amber,.384)*(.063+.336*sm(.0,.91,cos(run)));
   }else if(id==11.){
     base=ivory*.26;
     emit=cyan*(.516+.361*cos(ref.x*1.821-T*3.11));
   }else if(id>18.){
     float temp=info.y;
     base=mix(vec3(.018,.073,.094),vec3(.116,.371,.168),temp);
     emit=mix(vec3(.043,.543,.396),vec3(.526,.39,.036),temp)*sq(st.y)*(.43+1.6*info.z);
     rough=.65;
   }
   float s=abs(ref.x);
   vec3 gl=normalize(vec3(-.731,-.551,.84));
   float glow=pwr(1.-sat(dot(V,N)),2.31);
   float h=sm(2.1,13.4,s);
   if(id==1.){
      float d=sm(.522,.061,abs(st.y-.43-.123*sin(.61*s+.239*ref.z)));
      float spark=sm(.668,.861,vl(vec3(s*6.72,ref.y*2.44,ref.z*6.72+1.43)));
      float l=st.y+(t-.55)*.31+.041*sin(s*1.91)+.051*sin(.711*s-1.13*ref.z);
      float braid=sm(.136,.039,abs(sin(l*28.61+1.376*ref.z+3.76*a)));
      float silks=sm(.056,.011,abs(sin(31.14*l-7.717*a+1.93*c)));
      emit+=cyan*(spark*(.417+.7*d)+.316*d*h*braid+.126*silks)*(.413+.624*sm(.41,.883,t+.11));
      emit+=cyan*sm(.028,.006,abs(st.y-.109-.033*sin(a*.89)))*h*.476;
      emit+=amber*sm(.58,.973,grain)*sm(3.,.1,a)*.162;
      emit+=vec3(.013,.176,.217)*(.22+.39*d)*(.4+.61*c);
   }
   col=emit+base*(vec3(.397,.612,.69)*(.867+.472*ao)+vec3(1.74,.93,.394)*sat(dot(N,gl))*.91+sunlight(wp)*sat(dot(N,ld))*.431*ao);
   col+=vec3(.024,.293,.673)*(glow*(.417+.71*h)*(.514+.486*c)+subsurface);
   float warmth=sm(.018,.131,abs(st.y-.671+.127*cos(ref.x*.911)));
   float flux=sm(.47,.746,t)*sm(.171,.55,c);
   float tip=sm(11.16,17.,s);
   col+=vec3(1.876,.79,.09)*tip*(.17+.77*flux)*(.29+.481*warmth+.31*glow);
   if(id==1.){
      float dark=sm(.361,.491,sin(3.617*st.y-.349*cos(.98*s)+.19*ref.z+.627*t));
      col*=.47+.46*dark+.163*sm(.27,.877,c);
      float fil=abs(sin(4.193*s+.73*sin(2.217*ref.z)+.947*bands*.41+7.12*st.y));
      col+=vec3(.014,.437,.559)*sm(.061,.0,fil)*h*.638;
      float trim=sm(.006,.0,abs(st.y-.072+.021*cos(s*1.219)));
      col+=vec3(.537,.914,1.736)*(trim*.891+.66*glow*flux*h);
      col+=amber*sm(.611,.691,t)*sm(.33,.06,st.y)*h*.67;
   }
   col+=specular(N,V,gl,rough,vec3(.171,.132,.074))*.36+specular(N,V,ld,.28,vec3(.051,.181,.241))*.74*ao;
   col=vapor(col,wp,V);
 `,{name:'洄游',v:bend});
 // The Chladni contours from the resonating basin become a wave field on both banks.
 const dunes=s.points(216000,`
   uint seed=uint(gl_VertexID)*13u+97323u;
   vec3 zeta=hash33(vec3(float(seed%789u),float(seed/789u),13.4));
   float u=zeta.x,v=zeta.y,r=zeta.z,b=hash11(float(seed%123781u)*.017);
   float side=gl_VertexID<108000?-1.:1.;
   float s=144.16+16.811*u;
   float x=river(s)+side*(2.016+6.46*v);
   float d=sin(13.71*u+.42*T)*sin(5.731*v)+cos(15.321*v)*cos(7.26*u-.32*T);
   float q=exp(-abs(d)*.92);
   float h=.673+q*1.241+.441*sin(11.1*v+T+.73*u)+.384*sq(r);
   h*=sm(0.,.17,u)*sm(1.,.82,u)*sm(.0,.31,v)*sm(1.,.82,v);
   mat3 f=coordinates(s,x);
   p=locate(f,s,x,h);
   float z=max(dot(cam[2],p-eye),.02);
   float scale=fl*R.y*.0197/z;
   gl_PointSize=clamp((.6+.63*b)*scale,1.,7.);
   extra=vec4(q,r,b,scale);
 `,`
   float d=length(gl_PointCoord-.5);
   float w=extra.x;
   col=mix(vec3(.76,.103,.014),vec3(1.,.613,.214),w);
   alpha=(1.-sm(.067,.478,d))*(.38+.51*extra.z)*(.46+.731*w)*sm(.09,.81,extra.w);
 `,{name:'共鸣沙脊'});
 return {pod:u=>pod(u,7),dunes}
}
 
// The corona vanishes into a low, wet atmosphere during the descent. The
// sun is still the same piece of geometry, now seen through a column of mist.
// The camera passes the upper boundary of a sunlit cloud deck as it
// approaches the sail. Integrate extinction in world space so the near
// towers move much faster than those framing the sun.
function anvil(s,ctx){
 const g=s.gl;
 const air=ctx.makeFbo(1328,747,false);
 const media=s.background(`
 float cloudShape(vec3 p0,float tick){
    vec3 p=p0-vec3(45.,8.3,-38.);
    p.xz+=vec2(.214,-.147)*tick;
    // Banks broken by the valley that carries the first sunbeam.
    float a=length((p+vec3(13.72,2.9,6.51))*vec3(.068,.111,.067));
    float b=length((p-vec3(15.77,1.13,.342))*vec3(.074,.117,.063));
    float c=length((p-vec3(-12.1,.47,8.31))*vec3(.116,.121,.126));
    float d=length((p-vec3(12.72,-.93,12.24))*vec3(.137,.126,.152));
    float r=min(min(a,b),min(c,d));
    float cloud=1.041-r;
    cloud-=.198*sin(.651*p.y+.278*p.z+.391*p.x);
    cloud-=.231*sm(12.,24.,abs(p.x));
    float passage=sm(6.148,2.49,abs(p.x-.07*p.z-.696))*sm(-4.1,1.36,p.y+.06*p.z);
    return cloud-.618*passage;
 }
 float weathering(vec3 q){
   float ridges=vl(q);
   q=q.yzx*2.18+vec3(21.,5.,1.);
   ridges+=.524*vl(q);
   q=q.yzx*2.16-vec3(8.,13.,17.);
   ridges+=.238*vl(q);
   q=q.yzx*2.31+8.;
   return ridges-.886+.112*vl(q)+.053*vl(q*2.72);
 }
 float fleecy(vec3 pos,float tick){
    float l=cloudShape(pos,tick);
    if(l<-.637)return 0.;
    vec3 q=pos*.54+vec3(.114*tick,.043*tick,-.092*tick);
    float over=weathering(q*1.116);
    float loft=vl(.421*q.yzx+4.);
    float crinkle=1.-abs(1.-2.*vl(q*5.34+.131*tick));
    float plume=.286*(loft-.47)+.611*over+.128*(crinkle-.64);
    return sm(.114,.373,l+plume)*.817;
 }
 float shadeAhead(vec3 p,float tick){
    float bulk=cloudShape(p,tick);
    vec3 q=(p*.54+vec3(.114*tick,.043*tick,-.092*tick))*1.116;
    return sm(.117,.398,bulk+.577*(vl(q)-.5)+.317*(vl(q.yzx*2.18+vec3(21.,5.,1.))-.5))*.783;
 }
 void main(){
   vec2 film=(vUv-.5)*R/R.y+(paneShift+J)/R.y;
   vec3 d=ray(film),light=normalize(solarPos-eye);
   float tick=T-5.;
   float travel=-d.z;
   if(travel<=.23||eye.z<-59.||T>16.){outColor=vec4(0.);return;}
   float near=max(.024,(eye.z+12.34)/travel);
   float far=(eye.z+58.94)/travel;
   float step0=(far-near)/42.;
   float noise=fract(dot(vec2(.7417,.33568),J)*9.361+fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));
   float t=near+noise*step0;
   float cosine=sat(dot(light,d));
   float forward=pwr(cosine,31.);
   float disc=pwr(cosine,166.);
   float peak=pwr(cosine,366.);
   vec3 beam=vec3(1.,.702,.383);
   vec3 sunshade=vec3(.149,.101,.072);
   vec3 overhead=vec3(.066,.126,.237);
   vec3 rgb=vec3(0.);
   float trans=1.;
   float beta=sm(2.06,2.87,T)*sm(15.87,11.92,T)*sm(.27,.49,travel)*clamp(P.z,.0,1.6);
   for(int j=0;j<42;j++){
      vec3 p=eye+d*t;
      float w=fleecy(p,tick);
      if(w>.001){
        float extinction=1.-exp2(-w*1.096*step0*beta);
        vec3 toSun=normalize(solarPos-p);
        float edge=shadeAhead(p+toSun*.43,tick);
        float bound=shadeAhead(p+toSun*2.93,tick);
        float shadow0=.418*edge+.894*bound+1.367*shadeAhead(p+toSun*6.1,tick);
        float powder=1.-exp(-4.31*w);
        float lighting=sat(.543+2.52*(w-edge));
        float diff=exp2(-2.962*shadow0)*(.178+.339*powder+1.086*lighting);
        float boundary=exp2(-1.696*shadow0);
        float altitude=sm(2.,15.,p.y);
        float bounce=sm(.2,.59,.61*altitude+.21*(.421-w));
        vec3 multiple=mix(vec3(.018,.043,.108),overhead,.284+.734*altitude);
        multiple+=sunshade*(.043+.131*bounce+.581*boundary);
        vec3 lit=mix(vec3(1.,.43,.146),beam,sat(.096+.92*diff));
        float partial=exp(-.643*shadow0)*(.38+.561*bounce);
        multiple*=.813+.51*partial+.171*powder;
        multiple+=vec3(.233,.181,.127)*partial*lighting;
        vec3 scatter=lit*(.449+forward*.453+disc*1.67+peak*1.862)*diff;
        scatter+=vec3(.941,.418,.176)*forward*boundary*.271;
        rgb+=trans*extinction*(multiple+scatter);
        trans*=1.-extinction;
        if(trans<.0053)break;
      }
      t+=step0;
   }
   
   outColor=vec4(rgb,1.-trans);
 }`);
 const composite=s.background(`
    uniform sampler2D skyDepth;
    void main(){
      vec2 u=1./vec2(textureSize(skyDepth,0));
      vec4 colour=texture(skyDepth,vUv)*.4375;
      vec2 o=u*.634;
      colour+=.140625*(texture(skyDepth,vUv+o)+texture(skyDepth,vUv-o)+texture(skyDepth,vUv+vec2(-o.x,o.y))+texture(skyDepth,vUv+vec2(o.x,-o.y)));
      outColor=colour;
    }`);
 return (second,u,t)=>{
   if(t<2.06||t>=15.87)return;
   if(!second){s.reset();ctx.target(air);media(u);return}
   s.alpha(false,false);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
   composite({...u,skyDepth:air.tex});s.reset()
 }
}

function lowSun(s,ctx){
 const halo=s.background(`void main(){
    vec3 dir=ray(uv()),axis=normalize(solarPos-eye);
    float d=dot(dir,axis),alt=weather.y;
    float radius=6.43/length(solarPos-eye);
    float h=length(dir-axis*d),r=h/max(.001,radius);
    if(d<.45){outColor=vec4(.0);return;}
    vec3 normal=normalize(dir-axis*d+vec3(1e-6));
    float f=vl(23.*normal+T*.132)+.361*vl(73.*normal+T*.081);
    float mist=vl(dir*14.+T*.06)*.637+.363*vl(dir*36.+T*.11);
    float light=(.19+.171*f+.174*mist)*exp(-h*4.89)+.137*exp(-h*19.3);
    vec3 c=vec3(1.,.684,.421)*light+vec3(1.,.747,.482)*(.719+f)*exp(-abs(r-1.)*2.2);
    c+=vec3(1.,.857,.672)*sm(1.019,.99,r)*4.944;
    outColor=vec4(c*alt,1.);
 }`);
 const airlight=s.background(`void main(){
    vec3 dir=ray(uv()),axis=normalize(solarPos-eye);
    vec3 crosshair=dir-axis*dot(dir,axis);
    float x=dot(crosshair,cam[0]),y=dot(crosshair,cam[1]);
    float r=length(crosshair),h=dot(dir,air[1]);
    float a=atan(y,x);
    float near=weather.y;
    float seeds=vl(26.*normalize(crosshair+vec3(.0001))+.113*T)+.376*vl(56.*normalize(crosshair+vec3(.0001))+.153*T);
    float streak=sm(.3,.78,seeds)*sm(.0,.27,r)*sm(.63,.081,r);
    float plate=.73+.38*cos(a*3.8+.016*T)+.086*sin(14.6*a-.6*T);
    float flow=exp2(-6.24*r)*(.133*plate+.179);
    float b0=exp(-4.53*abs(h))*(.181+.33*seeds)*exp(-2.471*r);
    vec3 c=vec3(1.,.516,.179)*(b0*.184+.046*streak+flow*.266);
    c+=vec3(1.,.814,.531)*(.121*exp2(-46.*r)+.073*exp2(-8.*r));
    c+=vec3(1.,.741,.391)*.17*exp(-abs(y)*62.-abs(x)*3.419);
    c+=vec3(.72,.442,.232)*.027*exp(-abs(y)*334.-abs(x)*1.812);
    float vis=near*sm(.18,.76,dot(cam[2],axis))*sm(.1,.79,dot(dir,axis));
    outColor=vec4(c*vis,1.);
 }`);
 return (u,t,post)=>{
    if(t<1.91||t>18.5)return;
    s.alpha(true,false);(post?airlight:halo)(u);s.reset()
 }
}
function build(ctx){
  const s=Bay.stage(ctx,Helios.spaceLib+Tides.brassSeal+oceanShell,4096),gl=s.gl,atlas=biomes();
  const clouds=anvil(s,ctx),scatter=lowSun(s,ctx),skybox=s.background(sky),sunshine=Helios.makeSun(s),lens=Darkroom.lens(ctx);
  const land=s.solid(atlas.ground(s.gl),hillVS,hillFS,{name:'流域'});
  const foam=cutwater(s),boat=home(s,ctx),flock=terns(s,ctx),prior=Relics.make(s,ctx),city=capitals(s,ctx,atlas),port=marinas(s,ctx,atlas),stones=scree(s,ctx,atlas),trees=pines(s,ctx,atlas),mist=weatherDeck(s,ctx,atlas);
  const chimes=bells(s),beacon=lightRibbon(s,ctx,atlas),curtain=auroral(s,ctx),gate=colonnade(s,ctx,atlas),hole=collapse(s),tram=viaduct(s,ctx),rays=migrate(s,ctx);
  const sea=s.solid(atlas.water(),waterVS,waterFS,{f:'uniform sampler2D refl, reflectedForms; uniform vec3 specEye,specNormal;',name:'环海'});
  const silver=ctx.makeFbo(1184,666,true);
  // Local tangent mirror. The tangent travels with the camera, including
  // the upside-down part of the route. Reproject from each displaced facet.
  const glints=(u,t)=>{
    u.reflectedForms=silver.tex;u.specEye=O;u.specNormal=Y;
    if(t<=36.04||t>=49.96)return;
    const s0=u.weather[0]+2.311,origin=here(s0,0,rime(s0));
    const normal=basisAt(s0)[1];
    const flip=v=>mad(v,normal,-2.*dot(v,normal));
    const mirrorEye=add(origin,flip(sub(u.eye,origin)));
    const m={...u,eye:mirrorEye,cam:[...flip(u.cam.slice(0,3)),...flip(u.cam.slice(3,6)),...flip(u.cam.slice(6,9))],fl:u.fl*.631};
    u.specEye=mirrorEye;u.specNormal=normal;
    ctx.target(silver);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    s.opaque();
    if(t>37.71&&t<41.67||t>44.49&&t<47.91)prior.spirit(m);
    if(t>39.21&&t<43.26)gate(m);
    if(t>42.318&&t<45.987){prior.castle(m);chimes.body(m)}
    if(t>45.76&&t<48.691)rays.pod(m);
    if(t>47.177&&t<49.938)tram(m);
    s.alpha(true);
    if(t>37.71&&t<41.67||t>44.49&&t<47.91)prior.creatures(m);
    chimes.light(m,t);
    s.alpha(false);
    if(t<39.61||t>40.88&&t<44.916)hole(m);
    s.reset();
  };
  return (state,base)=>{
   const t=state.T,{pose,up,phase}=path(t);
   if(state.opt.view)pose.splice(0,pose.length,...state.opt.view);
   const scale=Bay.chain([[0,32.],[3.8,21.],[7.,9.],[11.,12.],[17.,39.],[22.,68.],[34.,68.],[37.,27.],[50.,27.],[53.,12.]],t)[0];
   let focus=pose.slice(3,6);
   const u=s.uniforms(state,pose,unit(sun),focus,scale,scale,94.);
   let close=smooth(1.91,5.71,t)*smooth(18.5,11.6,t)+smooth(34.,38.,t)*smooth(45.4,40.,t)*.43+smooth(47.,52.18,t);
   u.solarPos=sun;
   const shift=state.paneShift||[0,0];
   u.fieldExtent=state.R.map((w,j)=>(w*.503+abs(shift[j])+3.)/(state.R[1]*u.fl));
   u.weather=[phase,close,smooth(14.6,21.7,t)*smooth(37.7,32.,t),period*smooth(16.16,29.726,t)];u.cu=[0,0,0,scale/1800];
   u.nearZ=t<14.4||t>36?.012:.068;
   u.air=basisAt(phase).flat();
   const deep={...u,eye:inertial(u.eye),cam:[...inertial(u.cam.slice(0,3)),...inertial(u.cam.slice(3,6)),...inertial(u.cam.slice(6,9))],air:basisAt(phase).map(inertial).flat(),
    coronaSource:inertial(here(38.24,4.841,rime(38.24)+.98)),
    solCenter:inertial(sun),solarPos:inertial(sun),solar:[6.48*.995,65+t,1.,1.], radiation:[1.,.789+1.553*close,1.,0.]};
   Object.assign(u,shipPosition(t,state.opt.flow??t));
   const draw=b=>{land(b,b);boat.body(b,t);city(b);port(b);stones(b);trees(b);prior.castle(b);chimes.body(b);prior.spirit(b);gate(b);tram(b);rays.pod(b)};
   s.shadow(u,base,draw);
   boat.reflect(u,t);glints(u,t);clouds(false,u,t);lens.start(base);skybox(deep);sunshine(deep,147);scatter(u,t,false);clouds(true,u,t);
   s.opaque();draw(u);sea(u);flock(u,t);foam(u,t);s.alpha(true);if(t>48.76)boat.shaft(u);prior.creatures(u);chimes.light(u,t);rays.dunes(u);beacon(u);curtain(u);s.alpha(false);hole(u);mist(u);
   s.reset();lens.print(base,u,.00238*(1.-smooth(.1,2.,t))+.00331*smooth(5.17,7.36,t)*smooth(13.3,10.2,t),undefined,.85,1.89);scatter(u,t,true);
   const f=smooth(1.,8.,t);
   const adaptation=smooth(1.864,3.19,t)*smooth(6.36,4.1,t);
   return [mix(1.,.969,f)*(1.-.253*adaptation),mix(.21,.126,f)+.084*u.weather[2]-.032*adaptation,.66,1.097+.06*f+.021*u.weather[2]+.073*adaptation]
  }
 }
 return {build,here,basisAt,path,biomes,rime,delta}
})();
Atelier.rooms[5]={build:Moebius.build,name:'无界之环',defaults:[1,1,1,0],grade:[1,.14,.67,1.1]};

// First and last exposure share the boat, weather, waves and lens. The two lines are
// typeset once in display space to keep fine serifs independent of the shutter angle.
(()=>{
 // One continuous turn around the lantern. Animate direction, not an interpolated
 // look-at point, so the axis cannot vanish as the camera crosses the balcony.
 if(typeof Tides!=='undefined'){
    let g=Tides.reverse[1].slice(-3);
    const d=[
      [-24,9.944,21.353,-25.733,-180.261,17.173,56,0],
      [-23,10.4,21.28,-27.,-177.917,18.674,56,0],
      [-21.91,10.94,21.273,-28.389,-174.42,13.811,56,0],
      [-20.49,12.147,21.21,-31.817,-160.86,5.62,53,-.028],
      [-19.461,13.261,21.16,-34.741,-132.1,1.18,57,-.045],
      [-18.66,13.635,21.114,-37.746,-82.41,-5.74,64,-.051],
      [-17.64,14.691,21.381,-37.441,-29.13,-19.97,63.,.021],
      [-16.71,16.396,21.87,-35.12,-24.42,-25.91,54.,.054],
      [-15.46,18.422,17.021,-28.412,-31.03,-22.84,41.,.036],
      [-13.56,20.624,11.446,-20.6,-45.36,-13.081,36.,.0],
      [-11.72,19.641,8.614,-13.441,-56.96,-8.08,36.,.041],
      [-9.72,16.521,6.741,-9.317,-61.771,-8.786,39.,.417],
      [-7.4,12.699,5.029,-6.012,-65.77,-7.1,43.,1.893],
      [-5.28,10.22,4.35,-2.48,-77.74,-5.86,48.,2.994],
      [-2.6,8.22,2.78,4.33,-123.417,2.21,54,3.049],
      [-.7,4.71,3.39,5.85,-155.455,5.153,44.8,3.148],
      [0.,4.46,3.47,5.56,-154.846,5.163,44.3,Math.PI+.023]
    ];
    for(const z of d.slice(-3)){
       const r=g.shift();z[4]=Math.atan2(r[4]-r[1],r[6]-r[3])*180/Math.PI;
       z[5]=Math.atan2(r[5]-r[2],Math.hypot(r[4]-r[1],r[6]-r[3]))*180/Math.PI;
    }
    const baked=[];
    for(let k=0;k<=24*12;k++){
       const t=(k-24*12)/12;
       let [x,y,z,a,b,f,roll]=Bay.chain(d,t);a*=Math.PI/180;b*=Math.PI/180;
       const e=[x,y,z],u=Bay.add(e,Bay.mul([Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)],11.));
       baked.push([t,...e,...u,f,Math.PI+roll]);
    }
    // Match the velocity as well as the pose. The first shot uses a
    // shorter focus vector, so first express its tangent at unit focus.
    const next=t=>{
       const v=Bay.shot(Tides.shots,t),eye=v.slice(0,3);
       const dir=Bay.unit(Bay.sub(v.slice(3,6),eye));
       return [...eye,...Bay.mad(eye,dir,11.),v[6],v[7]+2*Math.PI]
    };
    const epsilon=.000001;
    const target=Bay.mul(Bay.sub(next(epsilon),next(0.)),1./epsilon);
    const n=baked.length-1,b=n-18;
    const home=baked[n],entry=baked[b];
    // Cubic Bezier controls give the entrance and exit the same tangents
    // as the adjoining takes. Constrain the last secant of the baked path.
    const span=home[0]-entry[0],step=1./(n-b);
    for(let j=1;j<home.length;j++){
       const a=entry[j],d=home[j],c=a+(baked[b+1][j]-baked[b-1][j])*(n-b)/6.;
       const penultimate=d-target[j-1]*span*step;
       const e=(penultimate-a*step**3-3.*c*step*step*(1.-step)-d*(1.-step)**3)/(3.*step*(1.-step)**2);
       for(let i=b+1;i<n;i++){
          const u=(i-b)/(n-b),v=1.-u;
          baked[i][j]=a*v**3+3.*c*v*v*u+3.*e*v*u*u+d*u**3;
       }
    }
    Tides.reverse.splice(0,2,baked);
 }
 const lens=Atelier.create,frame=Atelier.direction.frame;
 Atelier.direction.frame=seconds=>{
   const sec=Math.min(336,seconds);
   if(sec>=313)return {id:0,t:Math.min(-.0000001,sec-336),visibility:1,epilogue:sec};
   if(sec>312.46)return {...frame(sec),match:sec};
   return frame(sec);
 };
 function card(kind){
   const c=document.createElement('canvas'),h=c.height=kind===2?772:382,w=c.width=2736;
   const x=c.getContext('2d');
   x.textBaseline='middle';x.textAlign='center';
   const font='"Noto Serif SC","Songti SC","Source Han Serif SC","SimSun",serif';
   const txt=(words,y,f,space,color,shadow,weight=0)=>{
     x.save();x.font=f;
     if(words.endsWith("。"))x.translate(37,0);
     if('letterSpacing' in x)x.letterSpacing=space+'px';
     x.shadowBlur=shadow;x.shadowColor='rgba(0,5,12,.82)';x.shadowOffsetY=shadow*.19;
     if(weight>0){x.lineWidth=weight;x.strokeStyle='rgba(2,7,17,.72)';x.strokeText(words,w*.5,y)}
     x.fillStyle=color;x.fillText(words,w*.5,y);
     x.restore();
   };
   if(kind<2){
     txt(['我一直向前走，想看看世界的尽头。','直到我从天空，看见了自己的出发点。'][kind],
         120,'600 116px '+font,5.03,'#fffaf1',15,5.1);
     txt(['I kept moving forward, searching for the end of the world.','Until I looked up and saw where I began.'][kind],
         267,'67px Georgia,"Times New Roman",serif',1.38,'#fff4e1',13,3.63);
   }else{
     const style='#f7d9a3';
     x.save();x.translate(w*.5,143);x.scale(1.29,1.29);x.strokeStyle=style;x.lineWidth=2.31;x.lineJoin='round';x.lineCap='round';
     for(let i=0;i<16;i++){x.beginPath();x.ellipse(0,0,80,43,.19634954*i,0,6.2832);x.stroke()}
     x.fillStyle=style;x.beginPath();x.arc(0,0,6.7,0,2*Math.PI);x.fill();x.restore();
     txt('数学的尽头',425,'500 203px '+font,33.1,'#fffaef',31,2.);
     txt('THE END OF MATHEMATICS',649,'58px Georgia,serif',13.9,style,18,1.5);
   }
   return c;
 }
 Atelier.create=(canvas,settings)=>{
   const e=lens(canvas,settings),g=e.gl,render=e.render;
   const cards=[],blend=e.quad(`
    uniform sampler2D matchImage;
    uniform float amount;
    void main(){
      // The opening in the spray starts at the backlit sea horizon. Its
      // optical axis continues to move while the far sea takes over.
      vec3 incoming=texture(matchImage,vUv).rgb;
      vec2 v=vec2((vUv.x-.5)*R.x/R.y,vUv.y-.658);
      float radial=length((v-vec2(.179,.011))*vec2(.71,1.023));
      float elevation=.049*cos(v.x*4.+.37)-.011*sin(14.7*v.x);
      float distance0=abs(v.y-elevation);
      float radius=clamp(.761*radial+.439*distance0,.0,1.);
      float delay=.133+.43*radius;
      float coverage=smoothstep(delay-.11,delay+.417,amount);
      float lantern=1.-smoothstep(.112,.249,abs(v.x));
      coverage=mix(coverage,amount,lantern*.669);
      float haze=4.*coverage*(1.-coverage);
      float halo=.41*exp(-5.87*radial)+.272*exp(-distance0*8.16);
      float corona=exp(-19.1*abs(v.y-.004)-3.*abs(v.x-.18));
      float scatter=haze*(.139+halo+.316*corona)*(1.-.791*lantern);
      vec3 mist=vec3(1.,.953,.876);
      vec3 sky=mix(incoming,mist,scatter);
      outColor=vec4(sky,coverage);
    }
   `,'灯塔叠化');
   const words=e.quad(`
    uniform sampler2D letters;
    uniform vec4 title;
    uniform vec2 ratio;
    void main(){
      float a=title.x;
      float scale=min(R.y,R.x/1.36);
      vec2 q=vec2(vUv.x-.5,title.y-vUv.y)*R/(scale*ratio*title.w)+.5;
      float shade=mix(.003+.654*smoothstep(.607,.903,1.-vUv.y),.638,title.z);
      vec4 type=texture(letters,clamp(q,vec2(.0001),vec2(.9999)));
      float alpha=type.a+shade*(1.-type.a);
      vec3 color=mix(shade*vec3(.011,.023,.061),type.rgb,type.a);
      outColor=vec4(color/max(alpha,.0001),a*alpha);
    }
   `,'题签');
   function texture(){
     const tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);
     for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);
     for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);
     return tex
   }
   function get(i){
     if(cards[i])return cards[i];
     const c=card(i),letters=texture();
     g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);
     g.generateMipmap(g.TEXTURE_2D);
     g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
     return cards[i]={letters,ratio:[c.width/2160,c.height/2160]}
   }
   function overlay(p,o){
     g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
     p(o);g.disable(g.BLEND)
   }
   let matchImage,w=0,h=0;
   e.render=(opt={})=>{
      const t=opt.epilogue,sec=opt.match;
      if(sec){
        const sampleAt=opt.sampleAt?dt=>{
          const q=opt.sampleAt(dt);
          const t=q.epilogue||q.match||260.+q.t;
          return {id:0,t:t-336.}
        }:undefined;
        render({id:0,t:sec-336,quality:opt.quality,samples:opt.samples,sampleAt,offscreen:true});
        if(!matchImage||canvas.width!==w||canvas.height!==h){
          w=canvas.width;h=canvas.height;
          if(matchImage)g.deleteTexture(matchImage);
          matchImage=texture();
          g.texStorage2D(g.TEXTURE_2D,1,e.caps.hdr?g.RGBA16F:g.RGBA8,w,h);
        }
        g.bindTexture(g.TEXTURE_2D,matchImage);
        g.copyTexSubImage2D(g.TEXTURE_2D,0,0,0,0,0,w,h);
      }
      // Hundreds of pixels can pass between two 60 Hz frames when we
      // dive into the loop. Concentrate temporal samples near the centre
      // of the exposure while preserving a short tail on moving highlights.
      // All spatial samples are still taken at full frame size.
      if(opt.id===5&&opt.sampleAt){
         const u=opt.t;
         const voyage=Bay.smooth(1.7,5.93,u)*Bay.smooth(52.337,50.17,u);
         const fly=Bay.smooth(33.341,36.59,u)*Bay.smooth(51.31,49.328,u);
         if(voyage>0.){
           const sample=opt.sampleAt;
           opt={...opt,sampleAt:dt=>{
              const x=2.*dt;
              const near=Bay.mix(.136+.441*x**6,.047+.4*x**8,fly);
              return sample(dt*Bay.mix(1.,near,voyage))
           }}
         }
      }
      const result=render(opt);
      if(sec)overlay(blend,{matchImage,amount:Bay.sat((sec-312.46)/.54)});
      if(t&&!opt.clean){
        const i=t<318?0:t<326?1:2;
        const [a,b,c,d]=[[313.43,314.19,317.24,317.94],[319.27,320.11,324.31,325.13],[326.31,327.94,331.63,333.69]][i];
        const alpha=Bay.smooth(a,b,t)*Bay.smooth(d,c,t);
        if(alpha>.0001)overlay(words,{...get(i),title:[alpha,i===2?.498:.154,+!!(i===2),i===2?.957+.083*Bay.smooth(a,d,t):1.]})
      }
      return result
   };
   return e;
 };
})();
