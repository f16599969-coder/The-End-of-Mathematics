/* Resonance. Grains follow the nodal sets of a changing membrane. */
'use strict';
Atelier.rooms[1]=(()=>{
const {sin,cos,PI,tau,unit,mesh,mix,mad,add,mul,ry,X,Y,Z,O,pol,sat,rand,smooth}=Bay;
const bells=[3.5,8.5,14,19.5,23.5,26.5,28.5,30,31.5,32.5,33.5,34.5,35.5,36,36.5,37];
// One fundamental per strike in mix.py.
// A fast attack and a longer pressure front are separate responses.
// Four successive fronts can be moving concurrently during the roll.
const overtone=[73.2,97.53,109.721,146.4,97.53,109.82,146.4,73.2,97.53,146.4,109.8,146.47,97.53,146.4,109.8,73.2];
function strikes(t){
 let prev=0,j=0,v=0;
 for(const x of bells)if(t>=x){j++;prev=x;v+=Math.exp(-(t-x)*2.28)*smooth(0,.071,t-x)}
 return [t-prev,j,v,prev]
}
function excite(u,state,t,z){
 const live=state.P[3]>.5;
 const chime=live&&state.M[3]>.001;
 const hz=i=>sat(((overtone[i]||73.2)-73.2)/73.2);
 const pitch=live?state.P[0]:mix(hz(z[1]-2),hz(z[1]-1),smooth(0,.082,z[0]));
 u.cu=chime?[state.M[2],1,state.M[3]*smooth(0,.037,state.M[2]),1]:live?[0,0,0,0]:z;
 const lane=[-48,-48,-48,-48],power=[0,0,0,0];
 for(let i=0;i<4;i++){
    const k=z[1]-1-i;
    if(live&&(!chime||i>0)||!live&&k<0)break;
    const age=live?state.M[2]:t-bells[k];
    if(age<0||age>2.46)continue;
    const p=live?pitch:sat((overtone[k]-73.2)/73.2);
    lane[i]=age*(8.28+1.397*p);
    power[i]=smooth(0,.042,age)*smooth(2.45,1.45,age)*(.985-.176*p);
 }
 u.radials=lane;u.pressure=power;
 return pitch
}
const shared=`
vec3 dice(uint i){
 uvec3 p=uvec3(i,i+521u,i+2027u)*uvec3(1973u,11939u,26699u)+12223u;
 p=p*1664525u+1013904223u;
 p.x+=p.y*p.z;p.y+=p.z*p.x;p.z+=p.x*p.y;p^=p>>16u;
 p.x+=p.y*p.z;p.y+=p.z*p.x;p.z+=p.x*p.y;
 return vec3(p)*2.3283064e-10;
}
float stillness(){return (1.-P.w)*sm(5.35,3.47,T);}
float after(float t,float n){return sm(t,t+n,T);}
float pitch(){
 float a=1.+after(3.5,1.66)*.4+after(8.5,1.56)*1.42+after(14.,1.23)*1.23-after(19.5,1.1)*1.1+after(23.5,1.2)*2.31;
 a+= .43*sin(.98*T)*after(23.,4.);
 return mix(a,1.+P.x*6.,P.w);
}
float strength(){return max(P.w,after(3.5,1.36))*du.z;}
uniform vec4 radials,pressure;
float pulse(vec2 pos){
 float r=length(pos);
 vec4 dx=r-radials;
 vec4 primary=exp(-.647*dx*dx);
 vec4 ring=dx+1.828;
 float force=dot(primary+.26*exp(-2.61*ring*ring),pressure);
 return min(1.38,force)*(1.-sm(12.3,16.29,r));
}
float chladni(vec2 uv){
 float x=uv.x,y=uv.y;
 float m=du.x,n=du.y;
 float f=(cos(m*x)*cos(n*y)-cos(n*x)*cos(m*y));
 // The first two strikes excite weaker, counter-moving modes.
 float decay=(1.-P.w)*sm(14.7,13.62,T);
 float lead=sm(8.41,9.73,T);
 float second=cos(2.52*m*x)*cos(.87*n*y)-cos(.87*n*x)*cos(2.52*m*y);
 float third=cos(2.071*m*x)*cos(1.611*n*y)-cos(1.611*n*x)*cos(2.071*m*y);
 f+=decay*mix(-.126*second,.173*third,lead);
 float a=atan(y,x+.00001),r=length(uv);
 float f1=cos(r*(3.55+.66*n)+.18*sin(T*.52))*.56+cos(8.*a)*sin(r*2.57)*.45+.31*cos(4.*a+.19*sin(T*.47))+.17*sin(r*6.24)*cos(16.*a);
 float f2=cos(r*4.45+cos(12.*a)*1.26)*.68+.54*cos(a*6.)+.37*cos(a*18.+.66*r)+.14*sin(r*8.)*cos(24.*a);
 return mix(mix(f*.77,f1,sm(0.,.99,eu.x)),f2,eu.y);
}
vec3 bed(vec2 p){
 float r=length(p),t=T;
 vec2 normP=p*.251;
 float d=chladni(normP);
 float w=.51+.26*sin(r*2.71-.5*t)+.25*cos(t*.69-.54*p.y);
 float ridge=exp(-8.2*sq(d));
 float base=(.68*val(p*.44)+.32*v2(p*2.11));
 float m=sm(0.,6.,r)*sm(16.9,14.,r);
 float wave=pulse(p);
 float raw=(.64+.3*base+.12*w)*ridge*(1.03+.47*sm(.3,1.,w));
 float up=raw*strength()*2.41*sm(.0,3.,r)*sm(16.8,14.8,r);
 // A windward shoulder broken into thin flutes. The cuts get finer
 // with pitch and close up again when the membrane is at rest.
 float flux=sm(.06,.87,ridge);
 float shoulder=flux*sm(1.2,.693,ridge);
 float bore=2.*abs(v2(p*2.47+3.73*base)-.5);
 float streak=v2(p*5.02+vec2(3.74*base+.67*bore,d*.26));
 float noiseR=(streak-.501)*.074+(bore-.412)*.091+(base-.5)*.19;
 float detail=1.-.67*sm(15.,38.,eye.y);
 up+=strength()*detail*(.071+flux)*m*(noiseR+.042*(v2(p*9.12+streak)-.5));
 up*=1.+shoulder*(.075*sin(.72*r+13.4*d+1.38*base)+.081*noiseR);
 // A cross-shaped new node propagates from the first impact. It
 // cleaves the facing ridge just before we cross its axis.
 float gate=sm(5.11+.133*r,6.26+.211*r,T)*sm(9.68,8.5,T)*(1.-P.w);
 float slot=sin(atan(p.y,p.x+.000012)*2.);
 float valley=exp(-.22*sq(r*slot))*(.974+.041*sin(.7*r));
 up*=1.-gate*valley;
 float around=(.035+.085*wave+.16*strength())*(sin(.56*r+v2(p*.27))+.61*base+.37*v2(p*4.3));
 float windward=p.y*.9+.26*p.x;
 float dune=.5+.5*sin(windward*5.9+1.43*v2(p*vec2(1.6,.18)));
 around+=stillness()*(.071*sq(dune)+.017*sq(dune)*sin(43.1*windward+v2(p*.624)*4.)+
   .148*sq(v2(p*vec2(.76,.28)+7.22)));
 float close=sm(.0,2.37,length(p-eye.xz));
 float a=mix(min(.12,eye.y*.14),1.,max(close,sm(4.,6.,eye.y)));
 return vec3(max(-.02,(up+around+.68*wave*m+.024*base)*a),ridge,d);
}
vec3 glaze(vec3 c,vec3 p){
 float d=length(p-eye),r=length(p.xz);
 vec3 w=normalize(p-eye);
 float key=pwr(dot(w,lightDir),5.);
 float fog=1.-exp(-max(0.,d-3.)*mix(.024,.00082,sm(4.,26.,eye.y)));
 vec3 f=mix(vec3(.027,.034,.054),vec3(.112,.051,.031),eu.z);
 f+=vec3(.63,.36,.16)*key*(.28+.62*cu.z);
 return mix(c,f,sat(fog))*(1.-.81*sm(16.9,30.,r));
}
float scatter(vec2 a){
 float g=dot(a,vec2(.06711056,.00583715));
 return fract(52.982*fract(g));
}
// Single scattering along the world-space ray. The same shadow map that
// resolves the grains cuts the shafts, so they move with the standing wave.
vec3 lightDust(vec3 color,vec3 rayDir,float tMax,vec2 xy){
 float weight=sm(3.38,4.67,T)*sm(34.6,31.7,T)*(1.-sm(7.61,18.61,eye.y));
 if(weight<.001||tMax<.048)return color;
 float span=min(22.,tMax);
 float xi=fract(scatter(xy)+.397+J.x+.62*J.y);
 vec3 base=eye;
 vec3 sp=sunP(base)*.5+.5;
 vec3 slope=(rayDir*sunCam)*shadowScale*.5;
 vec2 sum=vec2(0.);
 float stepD=span/11.;
 vec3 start=sp+slope*(stepD*xi);
 vec3 dd=slope*stepD;
 float a=eye.y+rayDir.y*(xi*stepD);
 for(int i=0;i<11;i++){
   vec3 pos=start+dd*float(i);
   float r=a+rayDir.y*(stepD*float(i));
   float dust=sat(1.-abs(r-2.06)*.274)*sm(.51,.367,vmax(abs(pos-.5)));
   vec3 uv=pos-vec3(.0,.0,.000061);
   float clear=textureLod(shade,uv,.0);
   sum+=vec2(clear,1.-clear)*dust;
 }
 vec2 d=sum*(stepD*weight);
 float cosine=sat(dot(rayDir,lightDir));
 float glow=pwr(cosine,6.);
 vec3 rays=mix(vec3(.201,.311,.622),vec3(.947,.191,.023),eu.z);
 rays=rays*(.00057+.00107*cu.z)+vec3(1.,.483,.141)*(.0013+.009*glow);
 color*=exp(-.0197*d.y-.0071*d.x);
 return color+d.x*rays*(.371+.725*glow);
}
`;
const vista=`void main(){
 vec3 v=ray(uv());vec3 c=vec3(.0017,.0025,.0075);
 float a=dot(v,lightDir),s=sat(a);
 float fog=exp(-4.5*abs(v.y));
 float n=f2(v.xy*vec2(4,9)+.87*v.z+T*.024);
 c+=vec3(.055,.065,.094)*fog*fog*(.56+.88*n);
 vec3 warm=vec3(.94,.44,.171);
 c+=warm*(.29*pwr(s,5.)+.87*pwr(s,77.)+8.*pwr(s,2400.))*n*fog;
 c+=warm*.028*fog*(.16+.84*eu.z);c*=1.-.78*du.w;
 float dusk=stillness();
 float cloud=f2(v.xy*vec2(4.,31.)+vec2(-T*.017,.61));
 c=mix(c,c*(.63+.37*cloud)*vec3(1.13,.79,.86),dusk);
 c+=dusk*vec3(1.14,.459,.102)*(.13+.388*cloud)*pwr(s,24.);
 if(dusk>.0001){
   // Filter the low sun through long layers of ice dust. Each sheet
   // has a separate transit speed, scale and altitude.
   vec3 delta=v-lightDir;
   float ang=length(delta);
   vec2 tangent=vec2(dot(delta,normalize(cross(lightDir,yy))),delta.y);
   vec2 cirrus=v.xy+vec2(.43,.012)*v.z;
   cirrus.x+=.0131*T;
   float layer=f2(cirrus*vec2(2.81,11.));
   float folds=f2(cirrus*vec2(7.12,59.84)+vec2(.184*T,.77*layer));
   float high=f2(cirrus*vec2(18.68,59.72)-.092*T+vec2(.3,2.)*folds);
   float scuds=f2(v.xy*vec2(16.,297.)+vec2(v.z-.166*T,folds*3.5));
   float veil=sm(.436,.66,.31*high+.47*folds+.22*scuds)*sm(.009,.116,v.y);
   float band=sm(.5,.721,.27*layer+.73*folds)*sm(.004,.065,v.y);
   float blade=sm(.23,.026,abs(.584-(.6*high+.4*scuds)))*sm(.4,.71,folds);
   float side=sm(.16,.487,abs(tangent.x));
   float glow=exp(-2.16*ang);
   vec3 haze=vec3(.113,.142,.218)*(.37+.61*high);
   vec3 fire=vec3(1.15,.361,.087);
   c*=mix(vec3(1),vec3(.95,.843,.79),dusk);
   c*=1.-dusk*(.224*band+.191*veil);
   c+=dusk*(.243*veil*mix(haze,fire*.393,glow)+fire*blade*.136*glow);
   c=mix(c,c*vec3(.66,.74,.986)+haze*.12*layer,dusk*side);
   float dist=abs(ang-.318);
   vec3 iris=mix(vec3(.529,.691,1.),vec3(1.14,.429,.164),sm(.387,.263,ang));
   float halo=.022*exp(-dist*33.)+.004*exp(-dist*111.);
   float gleam=sm(.071,.002,abs(tangent.y))*sm(.148,.015,dist);
   float pillar=sm(.053,.002,abs(tangent.x))*exp(-11.*abs(tangent.y))*sm(.007,.059,ang);
   c+=dusk*iris*(halo*sm(.066,.24,side)+gleam*.033+pillar*.298)*(.023+1.63*folds);
   c+=dusk*fire*(.012*sm(.007,.0,abs(tangent.y-.021*high))*exp(-6.*abs(tangent.x)));
   float caustic=.14*exp(-sq((ang-.023)*83.));
   c+=dusk*vec3(2.33,1.121,.471)*sm(.0237,.0207,ang)*(1.-.48*veil)*(.74+.43*sm(.0,.016,ang));
   c+=dusk*vec3(.93,.37,.074)*(caustic+.14*sm(.066,.0,ang));
   // Distant slipfaces vanish in the rising dust when the first bell sounds.
   float farHaze=sm(3.98,3.381,T);
   if(farHaze>.0&&v.y<.108){
      float h=v.y+.43*eye.y/18.;
      float meridian=atan(v.x,-v.z);
      float ridge1=f2(vec2(meridian*8.3,3.27));
      float ridge2=f2(vec2(meridian*16.71+8.23,-7.3));
      float ridge3=f2(vec2(meridian*21.71+9.1,-17.3));
      float shape=.053*ridge1+.014*ridge2-.018;
      vec3 dust=mix(vec3(.038,.029,.052),vec3(.491,.184,.086),pwr(s,18.));
      vec3 valley=vec3(.023,.023,.043)+dust*.117;
      c=mix(c,dust*1.23,farHaze*.474*sm(.003,.001,h-shape-.008*ridge1));
      c=mix(c,dust*.514,farHaze*.653*sm(.002,.0,h+.036-.049*ridge3-.012*ridge1));
      c=mix(c,valley+dust*.23,farHaze*.528*sm(.002,.0,h+.014-.019*ridge2));
      c+=vec3(.81,.41,.226)*farHaze*.026*sm(.078,.013,abs(h))*pow(glow,1.57);
   }
 }
 float grazing=sm(3.49,5.3,T)*sm(8.64,7.859,T)*(1.-P.w);
 if(grazing>.00001){
    float disc=length(v-lightDir);
    float cinder=f2(v.xy*vec2(11.86,58.13)+v.z*.656+vec2(-.021*T,.32));
    vec3 ember=vec3(1.77,.79,.272);
    c+=grazing*ember*(1.64*sm(.021,.017,disc)+.11*sm(.068,.015,disc));
    c+=grazing*vec3(.092,.023,.007)*(cinder+.34)*sm(.161,.0,disc);
    c=mix(c,c*(.593+.68*cinder),grazing*.528);
 }
 if(du.w>.48){
    vec3 center=vec3(0.,8.94,0.)-eye;
    vec3 delta=cross(center,v);
    float r=length(delta);
    float glint=exp(-.071*r*r)*.016+exp(-.41*sq(r-2.116))*.029;
    float attraction=sm(.636,.996,du.w)*sm(0.,4.,dot(v,center));
    if(P.w<.1)attraction*=sm(42.07,41.32,T);
    c*=1.-.419*attraction;
    c+=vec3(.063,.321,.967)*glint*attraction;
 }
 outColor=vec4(lightDust(c,v,25.,gl_FragCoord.xy),1);
}`;
const duneVS=`
 vec3 h=bed(p.xz);
 p.y+=h.x;
 extra.xy=h.xy;extra.z=pulse(p.xz);extra.w=h.z;
`;
const duneFS=`
 float d=length(wp.xz),h=extra.x,line=extra.y,hit=extra.z;
 vec2 q=wp.xz;
 float x=val(q*8.),a=val(q*63.);
 float stepN=length(fwidth(wp)),grain=vl(wp*74.);
 float lightFace=grain*sm(.067,.004,stepN)+.5*sm(.004,.067,stepN);
 float cracks=f3(wp*vec3(6.8,8.6,6.8)+.22*a);
 float harm=sin(atan(q.x,q.y)*9.+d*6.+T*.94);
 // Project granular texture from the side as well, so it never
 // stretches into stripes along a cliff when a crest rises.
 vec3 wall=faceN(wp,yy);
 float cliff=sm(.89,.37,wall.y);
 float resolving=sm(.055,.009,stepN);
 float pebble=vl(wp*32.+vec3(13.41,.26,2.12));
 float strat=vl(wp*vec3(4.73,18.13,4.73)+3.6*cracks);
 float fmineral=sm(.34,.77,pebble*.67+.33*grain);
 float height0=(.64*cracks+.36*strat);
 a=mix(a,.7*pebble+.3*grain,cliff);
 a=mix(.5,a,.27+.73*resolving);
 float b=.032*(height0+.143*x+.192*pebble)*sm(.148,.015,stepN);
 N=sideN(wall,V);
 vec2 rip=(four(q*51.).zw-.5)*.18+(four(q*13.).wy-.5)*.19;
 N=normalize(bump(N,wp,b)+vec3(rip.x,.0,rip.y)*(.27+.59*resolving)*(1.-.62*cliff));
 float sh=shadow(wp+.018*N,.00036),nv=sat(dot(N,V));
 float k=sm(.56,.989,line)*strength();
 vec3 silver=vec3(.412,.554,.762);
 vec3 ink=vec3(.006,.011,.022);
 vec3 orange=vec3(1.,.152,.022);
 vec3 gold=vec3(1.,.673,.282);
 vec3 key=mix(silver,gold,.1+.68*eu.z);
 float lift=(.81+.28*sin(h*19.+k))*(.41+.74*cracks);
 vec3 base=mix(ink,key,.284*sm(.43,.985,k));
 base*=.11+1.31*a*sm(.054,.004,stepN)+.66*sm(.004,.054,stepN);
 base*=mix(1.,.49+.81*strat+.24*fmineral,cliff);
 vec3 H=normalize(ld+V);
 float ns=dot(N,ld);
 float hill=sat(N.y*.5+.5);
 vec3 dif=(.11*vec3(.74,.82,1.)*hill+.04)+vec3(1.,.76,.56)*(2.4*sh*sat(ns)+.085);
 vec3 env=mix(vec3(.038,.05,.077),vec3(.16,.13,.1),sh)*sq(1.-nv)*.49;
 float ridge=sm(.69,.96,line)*strength();
 float spark=sm(.746+.094*sm(.006,.051,stepN),1.,grain)*sm(.43,.86,val(q*49.+eu.y*.43));
 vec3 spec=specular(N,V,ld,.38+.22*a,vec3(.081+.32*k));
 float warm=mix(.055,.94,eu.z);
 float vein=sm(.038,.0,abs(line-.128))*sm(.2,.78,cracks);
 float illum=mix(.65,.99,hill);
 vec3 hot=mix(vec3(1.,.79,.57),vec3(1.,.162,.014),warm);
 float fiss=sm(.35,.87,cracks)*sm(.33,.03,abs(line-.41))*(.39+.61*sm(-.8,.9,harm));
 float wind=sin(12.*h+4.*d+cracks*11.-T*1.5);
 float burn=eu.z*(.001+.012*sm(.55,.29,N.y)+fiss*1.22)*(.27+.67*cu.z);
 burn+=sm(.004,.027,abs(line-.127))*sm(.12,.04,abs(line-.127))*(.12+.19*cu.z)*eu.z*sm(-.7,.62,wind);
 col=(base*dif+env+min(spec*1.9,vec3(18))*sh*key)*lift;
 col+=spark*(.26+.74*sh)*key*(.21+4.6*ridge+.78*max(0.,ns))*(.44+1.56*x);
 col+=hot*(vein*(.12+1.3*eu.z)+fiss*.04)*strength();
 col+=mix(hot,orange,.65)*burn*strength()*(.72+.51*grain);
 col+=key*(.004+.19*sm(.915,.999,line))*strength()*(.24+.91*a);
 col+=hot*hit*(.12+.42*sm(.54,.86,mix(x,height0,cliff)));
 float rim=exp(-125.*abs(d-16.12));
 col+=vec3(1.,.47,.089)*rim*1.17;
 col*=mix(.32+.23*cracks,1.,sm(.32,.9,h+hit));
 col+=vec3(1.,.164,.023)*eu.z*sm(.947,.999,line)*sm(.31,.91,cracks)*.35;
 // A bright, stable cap and a scattering of incandescent inclusions.
 // Both follow the nodal line, independent of projected particle size.
 float crest=sm(.938,.999,line)*sm(.074,.63,h);
 float band=sm(.151,.0,abs(line-.681+.124*(height0-.5)));
 float crease=sm(.031,.0,abs(line-.812+.046*sin(d*7.31+2.76*height0)));
 float age=sm(0.,.69,du.z);
 float rain=sm(41.637,42.56,T)*sm(43.79,42.92,T)*(1.-P.w);
 float spread=sm(2.,.07,abs(d-(T-41.68)*9.716));
 col+=rain*spread*vec3(.336,.214,.117)*(.92*strat+.5*pebble)*(.15+.75*line);
 vec3 under=mix(vec3(.153,.46,.968),vec3(1.53,.132,.012),eu.z);
 vec3 apex=mix(vec3(.81,.981,1.21),vec3(1.46,.73,.124),eu.z);
 float ember=sm(.653,.866,.39*grain+.61*strat);
 float run=sm(.16,.774,sin(8.*d-4.61*T+4.74*cracks));
 col*=1.-.217*age*cliff;
 col+=age*under*(.082*band+.081*crease+ember*(.156+.63*hit))*(.28+.72*run)*(.5+eu.z);
 col+=age*apex*crest*(.056+.16*height0+.23*hit)*(.79+.26*fmineral);
 col+=age*apex*sm(.987,.999,line)*(.054+.04*cos(d*3.-T))*(.43+eu.z)*sm(.2,1.9,h);
 // Silver dust ridges and buried seams are parameterized by signed
 // nodal distance. This fixes them to the sound, even at grazing angles.
 float axial=extra.w;
 float w=abs(axial);
 float steep=sm(.881,.222,wall.y);
 float mantle=sm(.08,.753,h)*age;
 float scuff=mix(.5,.78*strat+.22*pebble,sm(.153,.004,stepN));
 float rift=w+.021*(height0-.5)+.014*sin(2.73*d+2.47*height0);
 float scrape=sat(.18+.63*pebble+.34*cracks);
 float lamina=h*3.99+.37*base.r+.333*scuff+.69*cracks-.33*d;
 float fleck=lines(lamina,.037);
 float ledge=lines(lamina*.43,.136);
 float sheet=lines(rift*13.61+.43*strat,.041);
 float flank=sm(.032,.116,w)*sm(.593,.32,w);
 float field=sm(.34,.023,w);
 float signal=sm(.0,.97,hit);
 float flow=sat(.47+.56*sin(13.31*h+2.84*d+6.26*strat-2.44*T));
 vec3 mineral=mix(vec3(.219,.61,1.34),vec3(1.69,.221,.031),eu.z);
 vec3 core=mix(vec3(.775,1.014,1.54),vec3(1.48,.72,.163),eu.z);
 float aspect=.37+.59*sat(dot(wall,ld))+.31*sm(.16,.67,sh);
 float metal=.24+.76*sm(.232,.821,scuff);
 float canyon=(.071+.195*hit)*mantle*steep;
 vec3 lava=mix(vec3(.095,.411,.961),vec3(1.162,.035,.005),eu.z);
 col*=1.-.31*age*(steep+.23*field);
 col+=canyon*flank*(metal*sheet*.412+fleck+ledge*.47)*lava*(flow+.3*age)*(.371+.81*eu.z);
 float scallop=sm(.226,.73,cracks)*sm(.01,.724,aspect);
 float waterline=sm(.011,.0,abs(rift-.184));
 col+=mantle*mineral*(waterline+.62*sm(.005,.0,abs(rift-.203)))*scallop*(.47+.83*hit)*(.17+.65*eu.z);
 float scar=sm(.038,.003,abs(rift-.121+.033*scuff));
 col+=mantle*core*(.061*scar+.046*ledge*sm(.138,.0,rift))*metal*aspect;
 // The summit is the node itself. Derivatives prevent the narrowest
 // filaments from breaking up into isolated dots in the overhead shot.
 float edgeAA=clamp(fwidth(axial),.00018,.173);
 float crestWidth=.0067+.0082*sm(.24,.68,scuff);
 float width=sqrt(sq(crestWidth)+.36*edgeAA*edgeAA);
 float ribbon=exp(-sq((axial+.0047*(scuff-.54))/width))*crestWidth/width;
 float mica=sm(.356,.645,scuff)*(.39+.76*pebble);
 ribbon*=.637+.68*mica;
 float inlay=sm(.023,.0,abs(w-.042+.013*(strat-.5)));
 float sparkle=sm(.44,.869,.38*scuff+.62*grain);
 float glow=mantle*(.29+1.21*signal+.61*scrape);
 col+=core*glow*((.192+.263*flow)*ribbon+.091*inlay+.059*field);
 col+=mantle*(1.4*hit+.13)*core*(.082*field+.38*flank*sheet)*sparkle;
 // A damped compressional wave catches small flashes in adjacent bands.
 vec4 dr=d-radials;
 float overtone=dot(pressure,exp(-18.*dr*dr))+.269*dot(pressure,exp(-27.*(dr+1.79)*(dr+1.79)));
 float flint=(.39+.52*sm(.28,.815,pebble))*(.44+.77*scrape)*(.38+.74*grain);
 col+=mix(apex,mineral,.42)*flint*overtone*strength()*(.275+.471*field+.19*cliff);
 if(T>4.62&&T<8.52&&P.w<.1){
   // The low sun briefly scatters across the opening between two peaks.
   float gate=sm(4.62,6.96,T)*sm(8.49,7.43,T);
   vec3 reflected=reflect(-V,N);
   float ribbon=sat(dot(normalize(vec3(-V.x,0.,-V.z)),normalize(vec3(ld.x,.0,ld.z))));
   float brine=sm(.94,.12,h)*gate;
   vec3 glint=vec3(1.17,.61,.238);
   float striations=sm(.51,.821,.39*pebble+.61*grain);
   float path=pow(ribbon,13.)*(.216+.89*pow(ribbon,61.));
   float sharp=pwr(dot(reflected,ld),32.)*sm(.24,.79,scuff);
   col+=brine*glint*(.041*path*(.25+5.7*striations)+.16*sharp)*(.387+.84*sh+.87*height0);
   col+=gate*mineral*sm(.67,.87,scuff)*(.041+.081*flank)*(.33+sparkle);
 }
 // At arm's length the shadowed face carries the same kind of chipped
 // foil as the loose grains. Filter before the half-pixel limit.
 float macro=sm(.009,.001,stepN)*sm(3.51,4.17,T);
 if(macro>.015){
   vec3 co=wp*151.61;
   vec3 basis=abs(wall);
   vec2 uv=basis.y>max(basis.x,basis.z)?co.xz:(basis.z>basis.x?co.xy:co.zy);
   uv+=1.124*(four(uv*.283).xz-.5)+.572*(four(uv*.462).yw-.5);
   float spread=max(basis.x,max(basis.y,basis.z))-max(min(basis.x,basis.y),min(basis.z,max(basis.x,basis.y)));
   macro*=sm(.011,.173,spread);
   vec2 uv1=spice*uv;
   vec2 grid=fract(uv1)-.5;
   vec4 cut=four(floor(uv1));
   grid+=(cut.xy-.5)*.42;
   float dens=sm(.17,.78,cut.x);
   vec2 chip=grid*vec2(1.09,.98);
   float weight=sm(.41+.082*cut.z,.397-.194*cut.w,max(max(abs(chip.x),abs(chip.y)),dot(abs(chip),vec2(.714))));
   float slope=chip.x*.54+chip.y;
   float lip=sm(.153,.013,abs(slope-.137));
   float f=sm(-.081,.022,slope)*.71+.39*lip;
   float crystal=weight*dens*(.51+.57*f);
   vec3 light=mix(vec3(.231,.56,.932),vec3(1.32,.497,.127),eu.z);
   col*=1.+macro*(.176*(cut.z-.51)+.31*(crystal-.194));
   float glitter=sm(.68,.963,cut.w)*sm(.146,.639,cut.y);
   col+=light*macro*crystal*(.036+1.33*glitter)*(.103+.88*field+.42*ridge+.31*flank)*(.33+.68*sh);
 }
 float dark=stillness();
 if(dark>.001){
  float turn=wp.z+wp.x*.26;
  float comb=sin(turn*54.+f2(q*2.61)*3.15);
  float facet=sm(.49,.844,grain);
  vec3 night=vec3(.032,.038,.056)*(.06+.719*pebble+.246*facet+.092*comb);
  float glint=sm(.682,.928,val(q*183.))*sm(.68,.83,grain);
  vec3 dust=mix(vec3(.171,.38,.771),vec3(.874,.486,.185),val(q*51.));
  night+=dust*(.17*facet+.591*glint)*(.36+.64*hill);
  night+=vec3(1.205,.719,.381)*min(vec3(7.),specular(N,V,ld,.31,vec3(.074)))*(.31+.48*glint);
  col=mix(col,night,dark*.87);
 }
 // The polished low spots reflect the light from the suspended note.
 if(du.w>.39){
    float hold=sm(.48,.979,du.w)*(1.-sm(41.23,42.377,T)*(1.-P.w));
    vec3 origin=vec3(0.,8.94,0.);
    vec3 to=normalize(origin-wp);
    vec3 plane=normalize(mix(yy,N,.151));
    vec3 ray=reflect(-V,plane);
    float r=sat(dot(ray,to));
    float response=sat(.62*scrape+.44*cracks);
    float glint=pwr(r,14.)*strength()+pwr(r,65.)*.43;
    vec3 lamp=vec3(.081,.327,.917);
    float caustic=sm(.26,.771,grain);
    float water=sm(.582,.0,abs(line-.703));
    float rim=sm(13.,1.4,d);
    col*=1.-hold*.467;
    col+=hold*lamp*rim*(.0047+.116*glint+.017*water)*response*(.45+.79*caustic);
    col+=hold*vec3(.671,.263,.078)*sm(7.83,1.73,abs(8.-d))*response*(.011+.049*sm(.78,.984,line));
 }
 col=lightDust(glaze(col,wp),-V,dist,gl_FragCoord.xy);
`;
const sandVS=`
 bool cord=gl_VertexID>=(Q>1.5?1560000:(Q>.6?1030000:570000));
 vec3 h=dice(uint(gl_VertexID));
 vec3 j=dice(uint(gl_VertexID)+2777777u);
 // Filaments of dust are cut from the same parametric shell, giving
 // the held note a small number of very fine, continuous highlights.
 if(cord){
   vec3 v=dice(uint(gl_VertexID)+6614921u);
   float lane=j.y;
   float u=j.x*2.-1.;
   if(v.z<.53){
      float group=floor(h.y*8.);
      float strand=floor(v.x*4.)-1.5;
      float a=TAU*group/8.-.463*u+.112*cos(6.45*u+group*PI*.5)+strand*.0175*(1.+.62*cos(5.54*u));
      h.x=(a-u*.63)/TAU+(v.y-.5)*.00091;
   }else{
      float group=floor(h.y*7.);
      float strand=floor(v.x*3.)-1.;
      float lat=(group-3.)*.234+.031*sin(h.x*TAU*8.+group*.544);
      j.x=.5+.5*(lat+.0081*strand+.0044*(v.y-.5));
   }
   h.y=.215+.71*lane;
 }
 float phi=TAU*h.x,r=16.18*sqrt(h.y);
 vec2 start=polar(phi)*r;
 vec3 height=bed(start);
 float wave=pulse(start),top=sm(.12,.96,height.y),energy=cu.z;
 float life=fract(T*(.29+.4*j.y)+j.x),v=sin(life*PI);
 p.xz=start;
 float jump=(.038+energy*.58+1.28*wave+top*.12)*sq(j.z)*v;
 // A grain leaves the node, is blown across the face then falls back.
 // Displacement vanishes on contact and at the top of the suspension.
 float flight=jump*(.072+.031*sin(.71*T+.91*r+.82*phi));
 p.xz+=flight*(polar(phi)*(1.34*wave-.26)*v+polar(j.x*TAU+3.71*life));
 p.y=height.x+.018+jump;
 float lit=h.z;
 float flock=du.w;
 float t=min(T,37.)+max(0.,T-41.3);
 float tracer=.0;
 bool released=T>41.21&&P.w<.5;
 if(released)t=37.;
 if(flock>.001||released){
    float u=j.x*2.-1.;
    float sgn=sign(u),latitude=u*PI*.5;
    float angle=phi+u*.63,theta=angle+t*.066;
    float z=cos(latitude);
    float l=cos(angle*8.+u*5.14)*(.65+.21*cos(3.*u))+1.1*cos(4.*angle+u*2.64);
    float h0=sin(latitude)*6.5+z*(l*.17+sin(5.*angle)*.54);
    float d=z*(6.96+l*1.46+1.49*cos(7.4*u))+1.63*sq(sin(latitude*3.));
    vec3 endP=vec3(d*cos(theta),h0+8.87,d*sin(theta));
    if(h.y<.21){
     float a=phi+t*.1+u*.14;
     float band=floor(h.y*24.);
     float b=(band-2.)*.33;
     float h2=2.67*sin(a*6.+b)+b+.27*cos(2.*phi);
     float k=10.42+.93*cos(a*6.+b*2.)+.28*u;
     endP=vec3(k*cos(a),h2+8.78+u*.11,k*sin(a));
    }
    if(h.y>.945){
       float orbit=floor((h.y-.945)*160.);
       float a=angle+orbit+min(T,37.)*.14;
       vec3 k=vec3(cos(a),sin(a),0.)*(2.25+.07*sin(a*27.+3.1*orbit));
       k.yz=turn(.83*orbit)*k.yz;
       endP=k+yy*8.94+(j-.5)*.052;
    }
    if(h.y>.991)endP+=9.*(j-.5);
    endP+=(h.z-.5)*vec3(.115,.047,.115)*z;
    float gather=cord?.041+.012*j.y:.11*j.y;
    float pick=sm(gather,.89+gather,flock);
    if(T>41.21&&P.w<.5){
      // Each point falls from its actual suspended position. Use the
      // elevation under its own landing site and dissipate in two bounces.
      // During the fall the low tones hit first, followed by the bright rim.
      float hold=.041+.237*j.z+.128*sm(.5,16.,endP.y);
      float grav=5.87+2.99*j.y;
      float time=max(.0,T-41.21-hold);
      float approach=sqrt(max(.01,endP.y-.14)/grav);
      float f=sat(time/approach);
      vec2 radial=normalize(endP.xz+vec2(.00004,.0));
      vec2 drift=(.027+.126*sq(j.y))*endP.xz+vec2(-radial.y,radial.x)*(.681*(h.z-.53));
      vec2 bounce=(.232+.481*h.z)*polar(phi+4.*j.z);
      vec2 flight=endP.xz+drift*f*f;
      p.xz=flight+bounce*sm(-.015,.596,time-approach);
      vec3 surface=bed(p.xz);
      float ground=surface.x+.012;
      float interval=sqrt(max(.013,endP.y-ground)/grav);
      float elapsed=max(.0,time-interval);
      float rebound=max(.0,sin(min(1.,elapsed*3.17)*PI))*(.052+.327*sq(h.z));
      rebound+=max(.0,sin(sat((elapsed-.3155)*4.119)*PI))*(.016+.086*sq(h.z));
      p.y=max(ground,endP.y-grav*time*time)+rebound;
      pick=1.-sm(.61,1.,f);
      top=mix(top,sm(.29,.963,surface.y),sm(.46,.86,f));
      float landing=sm(-.317,.0,time-interval)*sm(.217,.0,elapsed);
      float lengthening=sm(.096,.63,time)*sm(.01,-.139,time-interval);
      float special=sm(.86,.99,j.x);
      tracer=lengthening*special;
      wave+=landing*(.091+.169*sq(h.z));
    }else{
      // The grains acquire angular momentum during lift.
      p=mix(p,endP,pick);
      if(h.y>.21&&h.y<.945){
         float a=mix(phi,theta,pick)+.121*sin(PI*pick)*sin(6.13*u);
         vec2 swirl=polar(a)*mix(r,d,pick);
         p.xz=mix(p.xz,swirl,(cord?.978:.12+.611*sq(j.x))*sm(1.,.86,pick)*sm(.0,.064,pick));
      }
      p.xz=rot((cord?.071:.863)*sin(PI*pick)*(j.y-.5))*p.xz;
      p.y+=3.61*sin(PI*pick)*(cord?.33+.018*h.z:h.z);
      // Gather in coherent vertical bands before knitting the suspended wave.
      float spiral=sin(PI*pick)*.22*sm(.12,.49,pick);
      p.xz=rot(spiral*sign(u))*p.xz;
    }
    top=mix(top,.53+.46*cos(8.*angle+5.14*u),pick);
    if(cord)top=mix(top,.98,pick*.711);
    if(h.y<.21)top=mix(top,.96,pick);if(h.y>.945){top=mix(top,1.,pick);lit=mix(h.z,1.14,pick);}
 }
 float depth=dot(p-eye,cam[2]);
 float breaking=sm(41.21,41.63,T)*sm(43.3,42.01,T)*(1.-P.w);
 float size=(.0104+.022*pow(j.z,3.))*(.59+.41*sm(3.5,4.,T)+.09*du.w);
 if(cord)size=.011+.013*sq(j.z);
 size*=1.+.047*breaking;
 size*=mix(1.,1.177,sm(.86,.986,lit)*sm(.72,.94,top));
 float dx=size*R.y*fl/max(depth,.068);
 gl_PointSize=clamp(sqrt(dx*dx+.62)*(1.+5.411*tracer),1.349,19.);
 info=vec4(top,lit,cord?-1.-wave:wave,dx);extra=vec4(j,tracer);
`;
const sandFS=`
 vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);
 if(r>1.)discard;
 float trail=extra.w;
 if(trail>.0001){
    // Screen-space projection of a downward trajectory (including camera roll).
    vec3 clip=(wp-eye)*cam;
    vec2 down=vec2(-cam[0].y,cam[1].y)+vec2(clip.x,-clip.y)*cam[2].y/max(.01,clip.z);
    vec2 along=normalize(down+vec2(.0,.000003));
    float y=dot(q,along);
    float x=dot(q,vec2(-along.y,along.x));
    r=mix(r,sq(y)+sq(5.87*x),trail);
    if(r>1.)discard;
 }
 bool cord=info.z<-.5;
 float h=info.x,wave=cord?-1.-info.z:info.z,f=info.y;
 float a=pow(f,9.);
 float sh=shadow(wp+.022*yy,.00063);
 vec3 cool=vec3(.43,.666,1.),warm=vec3(1.,.521,.166),fire=vec3(1.,.081,.009);
 float glow=du.w;
 vec3 color=mix(cool,warm,sm(.29,.81,extra.y));
 color=mix(color,mix(warm,fire,sm(.4,.89,extra.z)),.93*eu.z);
 float rim=sm(.39,1.,h);
 float g=.11+.89*sh;
 float nv=dot(normalize(vec3(q,sqrt(max(0.,1.-r)))),vec3(-.32,.82,.61));
 float speckle=fract(f*1513.12);
 float gl=sm(.26,.83,nv)*.68+pwr(nv,25.)*5.;
 // Resolved grains catch light on a few flat faces. Subpixel grains
 // retain an analytic circular footprint, with no unstable orientation.
 float resolved=sm(2.37,7.09,info.w)*(1.-.752*glow);
 if(resolved>.002){
   float t=min(T,37.)+max(0.,T-41.3);
   float grainSpin=extra.y*TAU+sin(t*1.78+f*67.3)*.82+t*2.13*extra.x;
   vec2 face=turn(grainSpin)*q;
   vec2 dim=vec2(1.021+.791*extra.z,1.021+.199*extra.x);
   vec2 clip=face*dim;
   clip.x+=.38*clip.y*(extra.z-.37);
   vec2 vec=abs(clip);
   float rho=max(max(vec.x,.93*vec.y),dot(vec,vec2(.661,.725)));
   rho=mix(rho,vec.x+vec.y*.918,sm(.26,.816,extra.x)*.76);
   r=mix(r,rho*rho,resolved);
   float back=face.x+face.y*.73;
   float slope=face.y+.82*(.41-extra.x)*face.x+.427*(extra.z-.5);
   float spec=sm(.37,.55,back)*sm(.62,.117,abs(face.x-.67));
   float facets=sm(-.021,.17,slope)*(.446+.58*extra.z)+spec*.52;
   float seam=sm(.136,.0,abs(.183*face.x+slope-.136))*sm(.27,.74,extra.x);
   float edge=sm(.74,.89,rho)*sm(.918,.84,rho);
   gl=mix(gl,.331+.64*facets+spec*1.38+.623*seam+.872*edge,resolved);
   gl+=1.466*resolved*pwr(nv,21.);
   color*=1.+resolved*(.19*seam+.46*facets-.283);
 }
 float b=(.018+gl*(.15+.26*rim)+a*1.46+.054*speckle)*(g+.15*cu.z)*(.31+.75*rim)+wave*(.42+a*1.54);
 b*=.092+.55*sm(3.4,4.2,T)*(.44+.56*rim);
 b*=.24+.76*sm(.13,.81,h)+.88*wave;
 b=mix(b,.014+.19*sq(rim)+.13*a+.59*sq(rim)*a,glow);
 color=mix(color,mix(vec3(.017,.119,.49),vec3(1.62,.63,.121),sm(.52,1.,h)),glow);
 if(glow>.25&&f>.957)color+=vec3(.414,.17,.04);if(f>1.01){color=vec3(.093,.621,1.69);b=.613;}
 float falling=sm(41.21,41.69,T)*sm(43.31,42.18,T)*(1.-P.w);
 color=mix(color,mix(vec3(.146,.413,.904),vec3(1.53,.766,.181),sm(.36,.71,f)),falling*.41);
 b=mix(b,b*.647+.017+.074*sm(.86,1.,f),falling);
 b+=.079*trail;
 if(f>1.01)color=mix(color,vec3(.082,.58,1.67),falling*.816);
 float gap=sm(5.71,6.831,T)*sm(8.66,7.762,T)*(1.-P.w);
 b+=gap*sm(2.3,.481,wp.y)*(.047+.412*a)*mix(.162,.719,extra.z)*sm(.27,.69,extra.x);
 if(glow>.009){
    vec3 toGrain=wp-vec3(0.,8.86,0.);
    float nearSide=dot(normalize(toGrain),V);
    float face=.596+.501*smoothstep(-.56,.49,nearSide);
    float release=mix(sm(37.29,37.079,T),1.,P.w);
    float force=sm(.24,.0,abs(length(toGrain)*.083-cu.x*1.49));
    float chime=release*cu.z;
    float blue=sm(.34,.916,extra.z);
    if(cord){
      vec3 vein=mix(vec3(.161,.466,.947),vec3(1.24,.671,.181),sm(.17,.75,h));
      color=mix(color,vein,.84*glow);
      float gliss=sm(.83,.96,extra.x)+sm(.08,.04,extra.x);
      vec3 shade=mix(vec3(.217,.498,1.538),vec3(.992,1.27,1.47),.31*blue);
      color=mix(color,shade,gliss*.734);
      b+=glow*(.063+.036*blue+.161*a);
    }
    if(f<1.013){
      b*=mix(1.,face,glow);
      b+=glow*chime*(.019+.083*force+.034*a);
    }
 }
 float dist2=sm(.133,.833,info.w);
 // Continuous footprint through the one-pixel limit. Preserve a few
 // larger beacons along the ridge when projected onto a small screen.
 float area=mix(.38,1.,sm(.0,1.23,info.w));
 float flash=.21+1.7*sat(h*.57+f*.37+extra.y*.15);
 col=glaze(min(vec3(18.),color*b*flash),wp);
 alpha=sm(1.,.19,r)*mix(.039,.571,dist2)*sm(.16,.95,dist)*area;
 alpha*=mix((.38+.77*sm(.0,.96,h)),.846,glow)*mix(.28,1.,sm(.33,1.55,info.w)+du.w*.31);
 alpha*=.978-.184*eu.z+.149*sm(.91,.99,f);
 alpha*=1.-.65*sqrt(trail);
 if(cord)alpha*=.691*sm(.257,.831,glow);
 alpha*=(1.-.81*stillness())*(1.-.364*sm(.16,.46,du.w)*sm(.98,.62,du.w)*sm(41.,39.,T));
`;
function ground(){
 let m=mesh();
 const N=812;
 m.grid(N,N,(u,v)=>{
  const a=2*u-1,b=2*v-1;return [a*Math.sqrt(1.-b*b*.5)*16.23,0,b*Math.sqrt(1.-a*a*.5)*16.23]
 });
 return m;
}
function kettle(){
 const m=mesh();
 m.tag(0);m.cyl([0,-.81,0],16.09,1.28,17.4,320);
 m.tag(1);for(const [r,y,s] of [[17.38,-.16,.091],[16.36,-.04,.101],[16.54,-.11,.03],[17.22,-.13,.027],[16.52,-.81,.06],[16.64,-.62,.031]]){
    m.torus([0,y,0],r,s,392,6)
 }
 const rn=rand(5241);
 for(let i=0;i<384;i++){
    let a=i/384*tau,tip=i%8===0?.56:i%4===0?.34:.145;
    m.tag(i%4===0?1:2);m.box(pol(16.64+tip*.5,a,-.162),tip,.046,.041,-a);
    if(i%16===0){m.orb(pol(17.5,a,-.14),.16,.076,.16,10,5)}
 }
 // The sounding plate is assembled like a large astronomical instrument.
 // Twenty-four ebony shoes, paired tension lugs, and six graduated sectors.
 for(let i=0;i<24;i++){
   let a=(i+.5)*tau/24;
   function pin(t,k){
     m.tag(4,i/24,k);m.cyl(pol(17.32,t,-.073),.109,.12,.107,12);
     m.tag(3);m.cyl(pol(17.32,t,-.006),.067,.045,.065,6);
     m.tag(0);m.cyl(pol(17.32,t,.016),.025,.005,.032,6);
   }
   m.tag(3,i/24);m.box(pol(17.19,a,-.16),1.062,.198,.361,-a);
   m.tag(1);m.box(pol(17.21,a,-.102),1.121,.064,.261,-a);
   m.tag(4,i/24);m.tube(pol(16.81,a,-.034),pol(17.622,a,-.034),.047,.057,12,true);
   m.tag(5,i/24);m.orb(pol(17.71,a,-.035),.119,.094,.119,12,7);
   m.tag(3);m.cyl(pol(17.66,a,-.618),.109,1.13,.111,10);
   for(let d of [-1,1])pin(a+d*.014,d);
   if(i%4===0){
     m.tag(5,i/24);m.tube(pol(16.52,a,-.087),pol(16.95,a,.029),.047,.086,10,true);
     m.tag(1,i/24);
     for(let j=0;j<=3;j++)m.box(pol(17.726,a+(j-1.5)*.015,-.371),.164,.257+.196*((j+1)%2),.12,-a);
   }
 }
 // Engraved interleaved waves, separated from the moving membrane.
 for(let i=0;i<3;i++){
   m.tag(4,i/3);
   m.thread(1344,u=>pol(16.887+.203*sin(u*tau*48+i*tau/3),u*tau,-.123+.013*i),.0133,4);
 }
 m.tag(1);m.torus([0,-.57,0],17.42,.063,512,10);
 return m
}


// Sympathetic resonators. The ribs emerge from the twenty-four existing
// tension lugs, so the mechanism shares its geometry with the instrument.
// One cast section is repeated eight times around the membrane.
function bronzes(){
 const m=mesh(),delta=tau/24;
 const tone=(j,k=0,v=0)=>m.tag(k,j,v);
 const bullion=[[.024,-.61],[.12,-.57],[.203,-.514],[.29,-.531],[.369,-.557],[.596,-.51],[.764,-.431],[.863,-.361],[.951,-.21],[.987,-.097],[.969,-.033],[.934,-.006],[.898,-.037],[.874,-.096],[.83,-.207],[.782,-.263],[.681,-.341],[.502,-.413],[.298,-.424],[.185,-.383],[.141,-.206],[.089,-.093],[.015,-.042],[.0001,-.042]];
 for(let j=0;j<3;j++){
   const big=!j,r=big?22.67:20.79,y=big?-5.54:-4.68,rad=big?1.34:.824;
   const a=(j+.5)*delta,hub=pol(r,a,y),outer=pol(25.87,a,-7.13);
   const axis=[pol(1,a),Y,pol(1,a+PI*.5)];
   const pt=(x,h,z=0)=>Bay.ax(hub,axis,[x,h,z]);
   const mount=pol(17.45,a,-.725);
   const tip=pt(-.437,-.674*rad);
   tone(j,0);m.tube(mount,tip,.174,.118,12);
   tone(j,1);m.tube(mount,Bay.lerp(mount,tip,.19),.192,.206,14);
   m.tube(tip,Bay.lerp(tip,mount,.172),.122,.157,12);
   tone(j,0);m.cyl(pt(0,-.791*rad),rad*.33,.545*rad,rad*.29,24);
   m.cyl(pt(0,-1.04*rad),rad*.412,.104*rad,rad*.422,24);
   // Hammered bronze, turned lip, fretwork, a captive glass bead.
   tone(j,2);
   m.grid(66,bullion.length-1,(u,w,i,k)=>{
     let [radius,height]=bullion[k],b=u*tau;
     let [p,h]=bullion[Math.max(k-1,0)], [q,l]=bullion[Math.min(k+1,bullion.length-1)];
     return [add(hub,pol(radius*rad,b,height*rad)),unit(pol(l-h,b,p-q)),u,w]
   });
   tone(j,3);m.orb(pt(0,.018),.143*rad,.151*rad,.143*rad,18,11);
   for(const [rr,h,s] of [[.942,.0,.023],[.816,-.224,.014],[.591,-.373,.012],[.219,-.408,.018]]){
      tone(j,1,rr);
      m.torus(pt(0,h*rad),rr*rad,s*rad,64,6);
   }
   const lugs=big?16:8;
   for(let q=0;q<lugs;q++){
     let t=tau*q/lugs,axis=pol(1,t);
     tone(j,4,q/lugs);
     m.tube(mad(pt(0,-.417*rad),axis,.316*rad),mad(pt(0,-.361*rad),axis,.59*rad),.011*rad,.024*rad,5);
     m.tube(mad(pt(0,-.352*rad),axis,.637*rad),mad(pt(0,-.252*rad),axis,.787*rad),.013,.009,5);
     m.orb(mad(pt(0,-.019*rad),axis,.973*rad),.039,.039,.039,7,5);
   }
   // Narrow golden harp strings spread in pairs on either side of each rib.
   for(const sgn of [-1,1]){
     for(let q=0;q<5;q++){
       const len=sgn*(.17+.168*q),w=sgn*(.37+.149*q);
       const root=pol(17.389,a+(.36+.158*q)*sgn*.057,-.351);
       let end=pt(len*.21,-.591*rad,len*rad);
       tone(j,5,q/4);
       m.tube(root,end,.011,.019,5);
       if(!q||q===4)m.tube(root,pol(17.549,a+w/17.389,-.598),.038,.017,6);
     }
     tone(j,1);
     m.thread(36,t=>Bay.ax(Bay.lerp(mount,pt(-.1,-.388*rad),t),axis,[0,.41*sin(PI*t),sgn*(.156+t*rad*.677+.265*sin(PI*t))]),.024,6);
     tone(j,5,.63);
     m.thread(36,t=>Bay.ax(Bay.lerp(pt(.066,-.32*rad,sgn*.777*rad),outer,t),axis,
       [0,-.327*sin(PI*t),sgn*(.176+.491*sin(PI*t))]),.021,6);
   }
   // The rim hangs on double wires. Each swaged joint holds a
   // cut stone and a much thinner strand strung to its neighbours.
   for(const [i,fall] of [.081,1.22,2.41].entries()){
      tone(j,6,i*.5);
      m.thread(42,u=>{
         const sag=sin(PI*u);
         return pol(25.87-fall*sag,a+delta*u,-7.13+fall*.417*sag);
      },i===0?.031:.016,5)
   }
   for(let i=1;i<=9;i++){
     let pt=pol(25.87-.084*sin(i*PI*.1),a+i*delta*.1,-7.11); 
     tone(j,i===5?3:6,i*.1);
     m.orb(pt,...Array(3).fill(i===5?.091:.037),7,5)
   }
   tone(j,5,1);
   m.thread(48,u=>pol(19.36+.346*cos(u*tau),a+u*delta,-2.74),.024,5);
   m.thread(48,u=>pol(19.67+.287*cos(u*tau),a+u*delta,-2.79),.015,5);
   tone(j,0);m.tube(pt(.018,-.78*rad),outer,.087,.061,10);
   tone(j,3);m.orb(outer,.123,.124,.126,12,8);
   tone(j,4);m.torus(outer,.191,.034,18,5);
 }
 return m
}

const cameras=[
 [[0,.52,.251,7.67,.15,.061,4.52,38,-.026],[2.48,-.034,.313,6.72,-.28,.047,2.43,38.71,.002],[3.41,-.23,.474,6.25,-.49,.116,1.48,39,.019],[4.674,-.48,3.78,5.94,-.25,1.61,.31,55,.057],[5.531,-.32,3.42,4.657,.17,1.361,-1.74,59,.093],[6.563,.22,1.399,1.702,.316,1.428,-3.84,67,-.038],[7.19,.09,1.657,-.085,.671,1.79,-5.43,67.4,-.112],[7.871,.24,2.863,-1.784,1.716,1.741,-7.57,62,-.134],[8.5,.741,4.142,-3.3,2.81,1.617,-8.8,57,-.052]],
 [[8.5,12.34,4.002,5.64,4.37,1.36,.295,56,-.05],[9.71,10.98,3.54,5.863,2.93,1.91,.134,55,.062],[10.64,9.64,3.081,5.293,2.74,1.52,.843,56,.101],[11.76,7.113,2.61,5.957,1.83,1.684,1.18,64,-.043],[12.586,5.52,3.543,6.912,1.12,1.261,.147,63,-.125],[13.75,3.5,4.976,8.87,.981,1.511,-1.26,57,-.127],[14.18,2.62,7.82,8.313,.57,1.34,-.717,57,-.092],[14.883,1.507,18.23,5.617,.157,.681,0,54,-.047],[15.783,1.24,27.64,3.41,0,.61,.13,52,.041],[17.,1.04,38.81,2.61,0,.57,0,51,.16],[19.4,.46,51.987,.64,0,.18,0,50.8,.4],[22.02,.42,51.818,.71,0,.19,0,50.97,.738],[23.4,.35,46.847,.417,0,.19,0,48.9,.838]],
 [[23.4,-9.36,3.84,5.39,1.4,1.24,1.,52,.117],[26.7,-4.4,5.82,10.61,2.13,2.37,0.,58,-.025],[29.5,.86,8.56,13.98,0,1.19,0,57,-.16],[31.5,6.7,10.4,14.09,0,1.53,0,56,-.17]],
 [[31.5,-16.57,10.,19.46,0,1.42,0,47,-.091],[34.2,-14.5,8.67,21.4,0,5.34,0,43,-.037],[35.12,-11.379,8.473,23.16,0,7.416,0,44.1,.025],[37.18,-4.87,8.71,25.04,0,8.844,0,43.612,.046],[39.15,2.73,10.92,23.98,0,8.963,0,46.88,-.008],[40.87,8.86,13.86,22.64,0,8.86,0,43.85,-.02],[41.78,10.41,17.87,20.68,0,7.59,0,44.41,-.046],[43.4,10.86,24.45,16.3,0,1.,0,48,-.108],[45,10.2,28.8,10.,0,0.,0,47,-.11]]
];
function build(ctx){
 const s=Bay.stage(ctx,shared,2560),lens=Darkroom.lens(ctx);
 const background=s.background(vista),land=s.solid(ground(),duneVS,duneFS);
 const rim=s.solid(kettle(),`
    float beat=cu.z;
    p.y+=.029*beat*cos(atan(p.z,p.x)*12.+T*9.)*sm(16.2,17.6,length(p.xz));
 `,`
 float id=info.x;
 vec3 brass=vec3(.47,.26,.097);
 float rad=length(wp.xz);
 float blob=f2(wp.xz*2.7);
 vec3 metal=id>.5?brass:vec3(.047,.036,.028);
 if(id>2.5&&id<3.5)metal=vec3(.024,.021,.029);
 float fr=pwr(1.-sat(dot(N,V)),4.);
 vec3 f=mix(vec3(.18,.21,.27),vec3(1.,.47,.15),eu.z);
 col=glaze(metal*(sat(dot(N,ld))*.8+.27+fr)*(.41+.7*blob)
 +specular(N,V,ld,.317,metal)*2.+f*(id>1.5&&id<2.5?.19:.03)*(1.+2.*cu.z),wp);
 if(id>3.5){
  float u=atan(wp.z,wp.x);
  float flash=sm(.11,.0,abs(fract(u*3./TAU-.14*T)-.5));
  vec3 wire=mix(vec3(.939,.481,.142),vec3(1.,.243,.04),eu.z);
  col+=wire*(.11+.27*flash+.51*cu.z);
  if(id>4.5)col+=mix(vec3(.046,.591,1.17),vec3(1.39,.117,.019),eu.z)*(.31+1.42*flash+cu.z);
 }
 if(id<.5){
   vec3 scrape=vec3(.038,.031,.011)*lines(rad*13.,.21);
   col+=scrape*sm(16.22,16.612,rad);
 }
 `);
 const choir=s.solid(bronzes(),`
   float k=float(gl_InstanceID);
   float sector=k*3.+info.y;
   float a=k*TAU/8.;
   mat2 spin=rot(a);
   p.xz=spin*p.xz;
   n.xz=spin*n.xz;
   float r=length(p.xz);
   float d=(sector+.5)/24.;
   float response=.47+.53*cos(19.*d+T*.64);
   float fade=sm(17.37,20.9,r);
   float boost=sm(.44,.89,cos((d*TAU+.27)*mix(8.,16.,eu.w)))+cu.z*response;
   float hit=dot(pressure,exp(-.16*(14.61-radials)*(14.61-radials)));
   p.y+=fade*(boost*.059+.041*hit)*sin(31.*T+8.*d);
   extra=vec4(d,boost,hit,response);
 `,`
   float r=length(wp.xz);
   float id=info.x;
   float hammer=f3(wp*11.01);
   float d=extra.x;
   float boost=extra.y,hit=extra.z;
   float fr=sat(dot(N,V));
   vec3 mir=reflect(-V,N);
   vec3 lamp=vec3(1.38,.567,.13);
   vec3 brass=vec3(.41,.208,.068);
   vec3 bronze=vec3(.163,.059,.022);
   vec3 metal=id<.5?vec3(.025,.026,.034):id<1.5?brass:id<2.5?bronze:brass;
   float brush=.08+.38*hammer+.57*hammer*hammer;
   float patina=sm(.67,.21,hammer);
   metal=mix(metal,vec3(.027,.117,.134),.22*patina);
   float nl=sat(dot(N,ld));
   float starlight=sm(.164,.0,abs(mir.y));
   float env=.147+.56*sm(.143,.882,mir.y)+.67*starlight;
   float v=sm(.361,.801,cos(T*2.76-d*TAU*3.));
   float rim=pwr(1.-fr,2.71);
   col=metal*(.053+.43*nl+.31*env+.73*rim)*brush;
   col+=min(vec3(4.),specular(N,V,ld,.248+.26*hammer,metal))*.651;
   col+=lamp*(.041*rim+.022*starlight);
   if(id>1.5&&id<2.5){
     float turn=lines(st.y*42.,.13)*sm(.5,.8,st.y);
     float pulse=sm(.127,.0,abs(fract(st.y*1.5-.145*T)-.52));
     col+=lamp*(.031+.046*turn+.046*pulse)*brush*(.361+.63*boost+hit);
   }
   if(id>2.5&&id<3.5){
     vec3 enamel=mix(vec3(.031,.147,.244),vec3(.5,.021,.007),eu.z);
     col=enamel*(.61+2.3*rim+sat(dot(N,ld)));
     col+=mix(vec3(.117,.527,.936),lamp,.22+.631*eu.z)*(.11+.76*boost+.86*hit+.671*v);
     col+=vec3(2.97,2.33,1.33)*pwr(dot(mir,ld),13.);
   }
   if(id>3.5)col+=lamp*(.036+.149*hit+.113*boost+.113*cu.z+.047*v);
   if(id>4.5)col+=vec3(.763,.603,.371)*(.031+.281*hit+.13*v)*(.23+.94*info.z);
   if(id>.5&&id<1.5)col+=lamp*(.106+.295*hit+.18*boost);
   if(id>5.5)col*=.423+.171*hit;
   col*=.991*mix(1.,.817,sm(22.,26.5,r));
 `);
 const halos=s.points(272000,`
   uint id=uint(gl_VertexID);
   vec3 j=dice(id+29423u),b=dice(id+855007u);
   float time=min(T,37.)+max(0.,T-41.3);
   float a=j.x*TAU;
   float group=floor(j.z*5.);
   float mid=sin(a*12.-PI*.5);
   float hold=sm(16.9,19.4,T)*sm(23.7,22.28,T);
   float r=26.97+1.79*group;
   float wav=sin(time*1.85+group*.934+mid*.721);
   r+=.348*wav+1.3*pow(abs(mid),3.)-.18*sin(a*48.+time*.653);
   r+=(.29+2.41*pow(b.z,4.))*(2.*j.y-1.);
   if(j.z>.61){
     float extent=18.05*pow(j.y,2.3);
     a=floor(192.*j.x)/192.*TAU+.0021*(b.x-.5);
     a+=.023*sin(.47*extent+time*.584)+extent*.01;
     r=18.11+extent;
   }
   float sweep=abs(r-(26.31+8.5*(cu.x-1.66)));
   float lift=sm(3.3,.0,sweep)*step(.01,cu.w);
   float y=-7.79-1.81*sin(2.*a+group*.7+time*.33)+2.36*(b.x-.5)-.221*(r-23.);
   p=vec3(r*cos(a),y+lift*.71,r*sin(a));
   float px=(.023+.137*sq(b.y))*R.y*fl/max(.07,dot(p-eye,cam[2]));
   gl_PointSize=clamp(px,1.,11.);
   info=vec4(b.y,lift,px,j.z);
   extra=vec4(hold,wav,r,mid);
 `,`
   float radiance=sm(.25,.009,dot(gl_PointCoord-.5,gl_PointCoord-.5));
   float sparks=sm(.813,.999,info.x);
   float bright=.041+.095*info.y+.018*extra.y;
   vec3 gold=vec3(1.34,.598,.111),ice=vec3(.223,.579,1.4);
   col=mix(gold,ice,sm(.35,.062,info.w)*.741)*(.279+1.026*sparks);
   alpha=radiance*sm(.094,1.25,info.z)*bright*(.316+.949*extra.x)*sm(38.,25.,extra.z);
   alpha*=sm(12.8,21.,eye.y);
   if(info.w>.61)alpha*=.514*sm(18.,23.,extra.z);
 `);
 // Individual faceted grains in the first, nearly inaudible moment.
 // The normal of the cut determines whether a grain picks up dawn or blue sky.
 const mineral=s.points(384200,`
    uint id=uint(gl_VertexID);
    vec3 a=dice(id+7411u),b=dice(id+2741u);
    vec2 q=vec2((a.x-.5)*9.6,8.77-9.84*a.y);
    vec3 h=bed(q);
    p=vec3(q.x,h.x+.002+.004*a.z,q.y);
    float floatTime=sm(3.5,4.37,T);
    p.y+=floatTime*sq(b.x)*(.72+.13*a.z);
    float rad=(.006+.018*sq(b.x)+.012*sm(.68,.92,a.z))*stillness();
    float px=rad*R.y*fl/max(.023,dot(p-eye,cam[2]));
    gl_PointSize=clamp(px,1.,54.);
    info=vec4(b,px);extra=vec4(a,0.);
 `,`
   vec2 v=turn(info.y*TAU)*(gl_PointCoord*2.-1.);
   v.x*=1.1+extra.x*.44;
   float radius=length(v);
   float sides=4.+floor(info.z*4.);
   float fold=TAU/sides;
   float theta=atan(v.y,v.x);
   float a=floor(theta/fold+.5)*fold;
   float k=radius*cos(a-theta);
   if(k>.843)discard;
   float t=sm(.25,.471,k);
   vec2 edge=polar(a)*(t*.781);
   vec3 n=normalize(cam*vec3(turn(-info.y*TAU)*vec2(edge.x,-edge.y)+.43*(extra.xy-.5),-.96+.36*t));
   float nv=sat(dot(n,V));
   vec3 mirror=reflect(-V,n);
   float sunlit=pwr(dot(mirror,ld),97.);
   vec3 cool=vec3(.132,.231,.421),warm=vec3(.881,.476,.219);
   vec3 base=mix(vec3(.006,.008,.012),vec3(.046,.06,.094),sat(.24+.96*mirror.y));
   float pick=sm(.008,.16,sunlit);
   float metallic=.16+.673*sm(.71,.981,info.z);
   col=base*.296+metallic*((.12+.61*info.x)*.234*cool*sat(dot(mirror,normalize(vec3(-.91,.166,.37))))+
      warm*(2.34*sunlit+.131*pick+.012)+cool*.17*pwr(1.-nv,2.7));
   col+=vec3(.92,.676,.38)*specular(n,V,ld,.147,vec3(.14))*metallic;
   float core=sm(.962,.998,info.x+.03*extra.z);
   float fleck=sm(.73,.96,info.z)*sm(.42,.758,extra.x);
   float path=pwr(dot(normalize(vec3(-V.x,0.,-V.z)),normalize(vec3(ld.x,0.,ld.z))),42.);
   float dusk=pwr(dot(-V,ld),3.);
   float shimmer=sm(.83,1.,.5+.5*cos(11.4*a+info.y*22.+extra.y*61.));
   float sparkling=sm(.512,.962,extra.x)*(.06+1.68*shimmer+.53*core);
   col+=mix(cool*1.47,warm,sm(.27,.76,extra.y))*(.017+.214*fleck+.066*core+.118*sparkling);
   col+=warm*path*dusk*(.048+.123*core+sparkling*.52+.771*fleck);
   col=mix(vec3(.011,.014,.023),min(vec3(5.4),col),sm(.3,1.31,info.w));
   col=glaze(col,wp);
   alpha=sm(.012,1.,info.w)*sm(.22,.51,dist)*sq(stillness())*(.234+.766*sm(1.21,3.47,dist));
 `);
 const gem=mesh();
 // A different cut for every grain. The same indexed cage holds
 // fractured obsidian, the face of a small crystal or a sliver of mica.
 // Recover the actual face normal after the cut, not the template normal.
 const foot=gem.pt([-.117,-.711,.085],Y,0.,-1.);
 for(let j=0;j<5;j++){
    let a=tau*[0,.163,.396,.601,.826][j];
    gem.pt(pol([.913,.69,1.086,.97,.823][j],a,[.037,-.169,.04,-.041,.158][j]),Y,j/5,0);
 }
 for(let j=0;j<5;j++){
    let a=tau*[.006,.147,.431,.595,.829][j];
    gem.pt(pol([.851,.71,1.022,.761,.91][j],a,[.652,.74,.551,.49,.513][j]),Y,j/5,1);
    const a0=j+1,a1=(j+1)%5+1;
    gem.tri(foot,a0,a1);gem.cell(a1,a0,a0+5,a1+5);
    if(j>1)gem.tri(6,a0+5,a0+4);
 }
 const facets=s.solid(gem,`
    vec3 a=dice(uint(gl_InstanceID)+99817u),b=dice(uint(gl_InstanceID)+928187u);
    // Staggered, jittered grains with a long wavelength dislocation.
    // The lowest layer of smaller splinters fills the voids between chips.
    float ix=float(gl_InstanceID);
    float split=step(98592.,ix);
    vec2 cell=vec2(mod(ix,296.),floor(ix/296.));
    vec2 stagger=vec2(.5*mod(cell.y,2.),0.);
    vec2 drift=four(cell*.093).zy-.5;
    vec2 q=vec2(-2.31,7.787)+(cell+stagger+.5+(a.xy-.5)*.326+drift*.64)*vec2(.0156,-.0157);
    q=mix(q,vec2((a.x-.5)*4.62,7.751-5.21*a.y),split);
    vec3 h=bed(q);
    float edge=sm(2.31,1.37,abs(q.x))*sm(2.54,4.83,q.y);
    float size=(.005+.0021*b.z+.00264*sq(a.z))*stillness()*edge*(1.-split*.361);
    float angle=6.28*b.y;
    float fly=sm(3.493,4.34,T);
    mat3 frame=around(yy,angle)*around(vec3(1,0,0),b.x*2.89+fly*(3.+2.*b.x));
    float chip=fract(b.x*67.82),platy=fract(a.y*43.47);
    if(C.y>.1){
      p.xz=mix(p.xz,vec2(.171,-.052),.13+.817*chip);
      p.xz+=vec2(.158,-.179)*(platy-.5);
    }
    p+=vec3(.47*p.y*chip,.143*p.x*platy,.295*p.y*platy);
    p=frame*(p*vec3(.973+.133*chip,.563+.78*platy,.927+.329*b.z))*size;
    p+=vec3(q.x,h.x+.001+.768*size+.006*b.x+fly*sq(a.z)*.862,q.y);
    info=vec4(b,a.z);
    extra=vec4(p.x-q.x,p.y-h.x-.001-.768*size-.006*b.x-fly*sq(a.z)*.862,p.z-q.y,size);
 `,`
    N=faceN(wp,V);
    float a=sat(dot(N,V));
    vec3 sky=reflect(-V,N);
    float sh=shadow(wp+yy*.0122,.00041);
    float path=pwr(dot(sky,ld),27.);
    float sparkle=pwr(dot(sky,ld),463.);
    float albedo=info.z*info.z;
    vec3 graphite=vec3(.0024,.0031,.0063)*(.43+.63*info.x);
    vec3 tint=mix(vec3(.004,.011,.027),vec3(.069,.098,.148),sm(-.06,.58,sky.y));
    vec3 amber=vec3(1.325,.748,.307);
    vec3 gold=(path*.716+sparkle*12.)*amber;
    float rim=sm(.61,.99,pwr(1.-a,1.757));
    float pathToSun=pwr(dot(normalize(vec3(-V.x,0.,-V.z)),normalize(vec3(ld.x,0.,ld.z))),40.);
    vec3 scattered=mix(tint,mix(vec3(.047,.015,.007),amber*.219,sm(.16,.95,sky.y)),pathToSun*.53);
    vec3 local=extra.xyz/max(.0001,extra.w);
    float grainSeed=fract(info.x*67.82),veinSeed=fract(info.y*18.41);
    float auric=sm(.939,.974,grainSeed);
    // Parallel shell fractures and mineral inclusions follow the cut.
    float f=vl(local*vec3(7.81,9.62,3.1)+info.xyz*12.6);
    float g=vl(local*19.+info.zyx*123.8);
    float strata=length(local.xy+vec2(2.,-2.)*(info.x-.5))+.52*local.z+.05*f;
    float comb=lines(strata*6.47, .068);
    float fiss=sm(.21,.38,f)*sm(.13,.0,abs(.54-g));
    float chip=sm(.7,.86,g);
    float carve=sm(3.44,9.62,extra.w*R.y/max(dist,.03));
    
    vec3 vanadium=mix(vec3(.177,.337,.592),vec3(.438,.76,.729),smoothstep(.45,.94,grainSeed));
    float fringe=sm(.39,.82,grainSeed)*sm(.084,.35,sky.y)*sm(.644,.037,sky.y);
    float belt=sm(.171,.013,abs(sky.y-.042))*(.61+.73*veinSeed);
    scattered+=vanadium*(.116*fringe+.079*belt);
    scattered=mix(scattered,amber*(.087+.13*pathToSun+.17*sky.y),.74*auric);
    col=graphite+(scattered+gold*sh+rim*amber*.212)*(.021+.681*albedo+.093*veinSeed);
    col+=amber*pathToSun*sq(albedo)*.041;
    float luster=sm(.14,.85,veinSeed);
    col+=min(vec3(6.),specular(N,V,ld,.132+.167*luster,vec3(.206)))*amber*sh;
    float cut=.47*sm(.961,.993,st.y)+.62*sm(.037,.0,abs(st.y));
    float graze=sm(.59,.969,dot(sky,ld));
    col+=(.12+1.6*graze*sh)*cut*mix(vanadium,amber,info.x)*(.22+.527*albedo+.521*auric);
    col*=mix(1.,.665+.376*f+.269*g-.207*comb+.066*fiss,carve);
    col+=(vanadium*(chip*.058+.025*comb)+amber*graze*(chip+.46*comb))*(.18+.63*albedo)*carve;
    col=glaze(col,wp);
 `);
 const spark=s.points(2080000,sandVS,sandFS);
 // Coherent streamlines inside the lifting grains. The current node
 // controls the curvature, the helix pitch and the moment each string lets go.
 const strings=s.points(162240,`
   uint id=uint(gl_VertexID);
   vec3 k=dice(id),j=dice(id+5171331u);
   float h=k.y,climb=du.w;
   float t=min(T,37.)+max(0.,T-41.3);
   float pressure=sm(.043,.659,climb);
   float chord=mod(float(id),18.);
   float phase=chord*TAU/18.;
   float turn=phase*3.-h;
   float sign0=mod(chord,2.)==.0?1.:-1.;
   float height=sm(.16*h,.61+.39*h,climb)*(.69+.137*sin(4.*phase)+.006*k.x);
   float a=phase+sign0*((1.41+.73*height)*PI*h+.534*cos(3.34*h)+t*.412)+k.z*.028;
   float ridge=sin(a*4.+3.81*h);
   float r=13.06-8.46*height+1.31*ridge+sin(h*TAU*2.+turn)+.063*k.x;
   p=vec3(r*cos(a),1.6+height*(8.35+3.71*h)+.854*ridge+1.16*sin(h*TAU+phase)*pressure,r*sin(a));
   float hold=.047+.061*k.z+.026*climb;
   p+=(j-.5)*vec3(hold*.7,hold*.76,hold);
   float peak=sm(.04,.36,climb)*sm(.993,.694,climb);
   if(T>40.&&P.w<.5)peak=0.;
   float px=(.014+.024*sq(j.z))*R.y*fl/max(.07,dot(p-eye,cam[2]));
   gl_PointSize=clamp(px,1.,9.);
   info=vec4(h,peak,sign0,px);
   extra=vec4(k,phase);
 `,`
   vec2 q=gl_PointCoord-.5;
   float radiance=sm(.25,.026,dot(q,q));
   float echo=.38+.51*sm(.37,.82,sin(info.x*19.-4.62*T+extra.w));
   col=mix(vec3(.91,.19,.034),vec3(1.54,.893,.216),extra.z);
   if(info.z<.0)col=mix(vec3(.056,.312,.814),vec3(.931,1.2,1.623),extra.z);
   alpha=radiance*echo*info.y*sm(.04,.971,info.w)*(.29+.298*extra.x)*sm(.0,.093,min(info.x,1.-info.x));
 `);
 // The zero set always contains both diagonals while the two counter-
 // modes ring. Narrow sheets of airborne filings peel from these seams.
 const peel=s.points(163840,`
   uint idx=uint(gl_VertexID);
   vec3 a=dice(idx+5507u),j=dice(idx+314517u),b=dice(idx+735411u);
   float r=.29+14.91*a.x;
   float azimuth=(floor(a.z*4.)+.5)*PI*.5;
   float side=sign(j.z-.5);
   vec2 dir=polar(azimuth);
   float roll=cos(3.01*r-3.61*T+azimuth*2.);
   float scale=sm(8.51,9.12,T)*sm(14.52,13.75,T)*sm(1.,2.72,r);
   float crest=sm(.846,1.,roll);
   float surge=sm(5.367,.3,abs(r-(T-10.531)*4.73));
   float span=scale*(.093+.526*surge+.291*crest+.034*b.y);
   float life=fract((T-8.5)*(.87+.651*j.x)+j.y);
   vec2 slope=side*vec2(-dir.y,dir.x);
   vec2 seed=dir*r+slope*(.011+.04*b.z);
   vec3 ground=bed(seed);
   float h=.086+span*(.21+1.33*a.y+.22*b.x);
   vec2 horiz=seed+life*(.17*(b.y-.31)*dir+slope*(.12+.68*span)*(.14+1.6*b.z));
   p.xz=horiz;
   p.y=ground.x+.012+(4.21*life*(.87-life))*h-.53*life*life;
   float radius=(.004+.0137*sq(a.y))*R.y*fl/max(.05,dot(p-eye,cam[2]));
   gl_PointSize=clamp(radius,1.267,8.211);
   info=vec4(life,radius,j.y,scale);
   extra=vec4(side,crest,surge,b.z);
 `,`
    vec2 q=gl_PointCoord-.5;
    float glint=sm(.77,.984,info.z);
    vec3 base=mix(vec3(.162,.37,1.09),vec3(1.31,.33,.04),sm(.41,.733,eu.z));
    col=mix(base,vec3(1.67,1.04,.361),sm(.158,.83,extra.w))*(.72+.57*extra.z+3.1*glint);
    alpha=info.w*sm(.25,.017,dot(q,q))*sm(.03,.96,info.y)*sm(.17,.883,dist);
    alpha*=sm(.0,.196,info.x)*sm(.937,.451,info.x)*(.094+.112*extra.y+.24*extra.z);
 `);
 const specks=s.points(11400,`
 float f=float(gl_VertexID);vec3 h=hash33(vec3(f,114.,.435));vec3 j=hash33(h*6.15);
 float moment=min(T,37.)+max(0.,T-41.3);float life=fract(moment*(.079+.112*h.z)+j.y);
 p=vec3(h.x*36.-18.,life*(3.+j.z*4.+h.y*4.),h.y*31.-15.5);
 p.x+=2.4*sin(moment*.8+h.x*21.+h.y*7.)*life;
 info=vec4(life,j.xyz);
 float px=(.011+.054*sq(j.x))*R.y*fl/max(.46,dot(p-eye,cam[2]));
 extra=vec4(j,px);
 gl_PointSize=clamp(px,1.,31.);
 `,`
 vec2 v=gl_PointCoord-.5;
 col=mix(vec3(1.,.63,.27),vec3(1.,.08,.011),eu.z);
 float radius=dot(v,v);
 float close=sm(6.,27.,extra.w);
 float center=sm(.147,.001,radius);
 float bokeh=sm(.234,.121,radius)*(.83+.23*sm(.01,.155,radius));
 float hotSpot=.22*center+.81*bokeh;
 if(extra.z>.541&&extra.w>3.6){
   vec2 q=turn(extra.y*TAU+info.x*7.)*v;
   float trace=abs(q.x*2.7)+abs(q.y)*.32;
   hotSpot=1.614*sm(.479,.0,trace)*sm(.26,.067,radius);
 }
 alpha=sin(PI*info.x)*hotSpot*(.117+.42*info.y+cu.z*.41)*(.54+.713*eu.z)*(1.-.917*stillness())*(1.-.68*close);
 `);
 return (state,base)=>{
  const t=state.T,P=state.P,z=strikes(t),u0=Bay.shot(cameras,t);
  // Work in azimuth instead of interpolating a roll at the near-vertical
  // camera pose. This keeps the pearl frame turning in one continuous arc.
  if(t>13.95&&t<23.4){
     const heading=Math.atan2(u0[0]-u0[3],u0[2]-u0[5]);
     const twist=Bay.chain([[13.95,.119],[14.9,.212],[16.15,.401],[17.71,.68],[19.53,.917],[21.71,1.193],[23.4,1.505]],t)[0];
     u0[7]=mix(u0[7],twist-heading,smooth(13.95,15.36,t))
  }
  const r=smooth(3.5,5,t)+smooth(8.5,10.1,t)*1.34+smooth(14,15.44,t)*.86;
  const morph=smooth(13.75,15.6,t)*smooth(27.,23.4,t);
  const rose=smooth(19.5,21,t)*smooth(24.3,22,t)+smooth(29.44,31.55,t);
  const red=smooth(8.5,11,t)*.74*smooth(18.,14.,t)+smooth(21,28,t)*smooth(41.6,35.5,t);
  const suspended=smooth(31.2,37.278,t)*smooth(43.32,41.21,t);
  const amp=(.94-.82*smooth(32.5,37.24,t))*smooth(45,42.4,t)+smooth(42.5,43.22,t)*smooth(45,43.28,t)*.32;
  const m=3.2+.92*r+Math.sin(t*.26)*.4,n=1.36+.38*r-.56*Math.cos(t*.48);
  const sun=.087+.173*smooth(1.4,5.4,t)+.28*smooth(12,16,t);
  const illuminated=smooth(4.49,7.53,t)*smooth(9.85,7.76,t);
  const u=s.uniforms(state,u0,[-.19+.54*sin(t*.24)-.378*illuminated,sun-.111*illuminated,-1],O,19,19,48);
  const custom=P[3];
  const tone=excite(u,state,t,z);
  u.du=[mix(m,1.2+P[0]*8.66,custom),mix(n,.65+P[0]*2.8,custom),mix(amp,.2+P[1],custom),mix(suspended,P[2],custom)];
  u.eu=[mix(morph,.0,custom),mix(rose,.0,custom),red,tone];
  s.shadow(u,base,u=>land(u));
  const close=t<5.35&&!custom;
  if(close)lens.start(base);
  background(u);s.opaque();land(u);rim(u);if(t>=4.342||state.S===1)choir(u,8);
  if(close){s.alpha();mineral(u);s.opaque();facets(u,118000)}
  s.alpha(true);if(u.eye[1]>=12.8)halos(u);const grains=state.Q>1.5?1560000:state.Q>.6?1030000:570000;
  const filaments=state.Q>1.5?520000:state.Q>.6?315000:153000;
  spark(u,grains+(u.du[3]>.116?filaments:0));if(u.du[3]>.04&&u.du[3]<.994&&(t<40||custom))strings(u);if(!custom&&t>8.51&&t<14.52)peel(u);specks(u);
  s.reset();
  if(close){
    const aperture=.00234*smooth(4.46,3.49,t);
    lens.print(base,u,aperture,1.12+.93*smooth(1.96,3.53,t),1.037*smooth(4.39,3.6,t),.047)
  }
  return [.915,.233,.86,1.14];
 }
}
return {build,name:'万山共鸣',grade:[1,.2,.68,1.08],defaults:[.52,.64,0,0],bells}
})();
