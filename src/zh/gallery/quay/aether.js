'use strict';
/* Analytic sky and archipelago. The reflected and direct cameras sample exactly
   the same motion, and the tidal mirror is finite at the horizon. */
Arcade.sky=`
uniform sampler2D back;
uniform float lower;
const vec3 amethyst=vec3(.517,.213,.657);
vec3 planet(vec3 rd,vec3 p,float r,float night){
   vec3 v=rd-p*dot(rd,p);
   float R=length(v),d=R/r;
   if(d>1.65||dot(rd,p)<0.)return vec3(0.);
   vec3 surf=mix(vec3(.184,.318,.417),vec3(.139,.076,.203),night);
   float z=sqrt(max(.0,1.-d*d));
   vec3 N=normalize(v/r-p*z);
   float field=f3(N*vec3(1.6,7.,2.)+T*.0017);
   float channel=sm(.52,.58,field+.1*noise3(N*27.));
   float daylight=sat(dot(lightDir,N)*1.34+.14);
   float limb=exp(-18.*abs(d-1.));
   vec3 col=(surf+.177*field+.083*channel)*daylight*(.146+.8*field);
   col+=.23*amethyst*field*marine.x*.2;
   return col*sm(1.,.991,d)+(limb+.62*exp(-103.*abs(d-1.)))*vec3(.25,.39,.49)*(.31+1.61*daylight);
}
float starsIn(vec2 p,float freq,float prob){
   p*=freq;float rnd=hash21(floor(p));
   vec2 v=fract(p)-.164-.675*hash33(vec3(floor(p),10.)).xy;
   float hit=smoothstep(1.-prob,1.,rnd);
   return hit*exp(-dot(v,v)*(46.+113.*fract(178.*rnd)))*(1.+.25*sin(T*(.6+fract(137.*rnd))+rnd*198.));
}
vec3 upper(vec3 rd){
   float h=max(.00021,rd.y),dl=max(dot(rd,lightDir),0.);
   vec3 warm=vec3(1.,.652,.311);
   vec3 dawn=mix(vec3(1.12,.554,.35),vec3(.46,.831,.927),.36+.25*rd.x);
   vec3 day=mix(dawn,vec3(.0074,.072,.162),1.-exp(-4.41*h));
   vec3 night=mix(vec3(.102,.123,.229),vec3(.00067,.0021,.0112),1.-exp(-7.47*h));
   float a=atan(rd.z,rd.x);
   vec2 sc=vec2(a*(.891+.18*rd.z),rd.y+rd.x*.174);
   vec3 galaxy=normalize(vec3(-.761,.133,.186));
   float within=1.-pwr(abs(dot(rd,galaxy)),.44);
   float p=vl(rd*10.+1.);
   float n=f3(rd*5.6+.33*p);
   float dust=f3(rd*19.4+n);
   vec3 stars=mix(vec3(.38,.65,1.137),vec3(1.7,1.18,.632),sat(1.76*n-.47));
   vec3 band=mix(vec3(.113,.156,.396),vec3(.466,.109,.292),p);
   night+=band*pow(max(0.,within),3.9)*sq(.29+1.34*n)*(.17+dust);
   vec2 sv=rd.xz/(.5+h);
   night+=stars*(.62*starsIn(sv,312.,.123)+1.64*starsIn(sv,127.,.048)+4.25*starsIn(sv,68.,.012))*sm(.01,.27,h);
   float curtain=.378+.084*rd.x+.104*sin(5.74*a+.218*T)+.129*sin(3.*a-.187*T)+.18*(p-.5);
   float raylet=f2(vec2(a*39.-T*.229,h*.862));
   float lin=(h-curtain-.054*raylet);
   vec3 ion=mix(vec3(.003,.458,.47),vec3(.131,.029,.673),sat(.47+lin*5.+.21*sin(a*2.)));
   night+=ion*sm(-.035,.037,lin)*exp(-abs(lin)*6.3)*sq(raylet)*.847;
   vec3 body=planet(rd,normalize(vec3(-.48,.427,-.655)),.277,marine.x);
   day+=body*.816*sm(.04,.42,h);night+=body*.874;
   vec3 col=mix(day,night,marine.x);
   // A luminous course of dust crossing two fixed points on the celestial sphere.
   float e=dot(rd,normalize(vec3(.531,.821,-.063)));
   float strip=abs(e-.106);
   float layers=f3(rd*vec3(14.,8.,8.)+vec3(0,T*.016,0));
   float track=exp(-strip*19.);
   float w=sin(e*677.+n*1.87);
   float banding=track*(.28+.5*n+.1*w)+.26*exp(-430.*abs(strip-.087))+.07*exp(-220.*abs(strip-.133));
   col+=(mix(vec3(.213,.361,.401),vec3(.401,.267,.176),layers)*banding*(.49+.51*layers));
   float l=pwr(dl,6.);vec3 sun=mix(warm,vec3(.51,.713,1.),marine.x);
   col+=sun*(.217*l+.531*pwr(dl,54.)+.748*pwr(dl,623.)+5.95*pwr(dl,12939.))*(1.-marine.x*.78);
   col+=sun*(11.67-9.6*marine.x)*sm(.99978,.999825,dl);
   // Sweeping high clouds, then dagger-like rock formations layered in haze.
   float below=1./max(.041,h+.162);
   vec2 u=rd.xz*below*2.06+vec2(T*.0127,T*.0045);
   float storm=sat((f2(u+f2(u*.71)*1.63)-.417)*3.29);
   float cloud=pow(max(.001,storm),2.38)*(.148+.827*dust)*sm(.0,.143,h);
   vec3 shade=mix(vec3(.91,.819,.774)+.562*l*warm,vec3(.122,.172,.256),marine.x);
   col=mix(col,shade,cloud*.67);
   for(int k=0;k<3;k++){
     float i=float(k),st=rd.x+rd.z;
     vec2 q=rd.xz*(6.92+2.6*i)+i*61.;
     float base=f2(q),ridge=sq(sat(.5+1.28*(base-.466)));
     float detail=f3(vec3(q*5.66,h*43.));
     float y=pow(ridge,.713)*(.31-.086*i)+.019*detail;
     float layer=sm(y+.0035,y-.0035,h);
     vec3 rock=mix(vec3(.226,.344,.432),vec3(.023,.044,.092),marine.x)*(.77-.309*i);
     rock*=mix(.63,1.12,detail);
     rock+=sun*(.63-.14*i)*pwr(dl,5.)*(.93-.82*marine.x);
     rock+=vec3(.718,.76,.78)*sm(.063,.017,y-h+.052*detail)*(.57-.48*marine.x);
     col=mix(col,rock,layer*.739);
   }
   col+=mix(vec3(.271,.219,.159),vec3(.031,.051,.092),marine.x)*exp(-max(0.,rd.y)*31.);
   return col;
}
float goldLine(float x,float width,float f){
 return 1.-sm(width-.54*f,width+.54*f,abs(x));
}
vec3 compass(vec2 p,vec3 dir,float slope){
 float r=length(p),a=atan(p.x,-p.y);
 float width=min(.31,length(fwidth(p)));
 float sd=fract(a*6./TAU+.5)-.5,theta=abs(sd)*TAU/6.;
 float ax=r*sin(theta),ay=r*cos(theta);
 float fog=pwr(sat(-dir.y),.353);
 float ivory=f2(.17*p+.61*val(p*1.87));
 vec3 c=mix(vec3(.026,.088,.105),vec3(.009,.016,.044),marine.x);
 c*=.46+.73*ivory+.19*val(22.*p);
 float gild=0.,d=0.;
 float rim=abs(r-7.78);
 float level=abs(r-13.7);
 float rays=abs(fract(a*192./TAU+.5)-.5);
 float radial=sm(.81,.01,abs(fract(a*24./TAU+.5)-.5));
 float mark1=goldLine((r-7.36),.026,width)+goldLine((r-8.16),.026,width);
 float mark2=goldLine((r-7.28),.011,width)+goldLine((r-8.39),.056,width);
 gild+=max(mark1,mark2);
 gild+=goldLine(rim-.255,.014,width);
 gild+=goldLine(rays,.056,width*4.5)*sm(.204,.161,rim-.128*pow(radial,6.))*sm(.072,.022,width);
 gild+=goldLine(level-.168,.022,width)+goldLine(level-.283,.038,width);
 float spokes=abs(fract(a*18./TAU+.5)-.5)*r;
 gild+=goldLine(spokes,.0043,width*.08)*sm(15.,13.87,r)*sm(1.62,7.19,r);
 float u=length(vec2(ax,ay-5.22));
 gild+=goldLine(u-4.623,.016,width)*sm(10.,7.79,r);
 float petal=length(vec2(abs(ax-.621),ay-3.86));
 gild+=goldLine(petal-3.517,.029,width)*sm(8.,7.72,r);
 gild+=goldLine(r-1.71,.037,width)+goldLine(r-1.92,.016,width);
 float m=abs(ax)+ay*.126;
 float blade=abs(m-.844);
 gild+=goldLine(blade,.028,width)*sm(7.4,6.94,r)*sm(1.7,1.94,r);
 gild+=goldLine(abs(ax-1.141),.022,width)*sm(7.8,8.65,r)*sm(17.2,15.,r);
 gild+=.28*goldLine(ax,.019,width)*sm(7.89,8.54,r)*sm(14.16,12.97,r);
 vec3 gleam=brass*(.273+.74*ivory)*(.348+.652*fog);
 c+=gleam*min(gild,1.31)*sm(.268,.041,width);
 c+=vec3(.025,.249,.26)*sm(.93,.45,abs(r-8.))*sm(.233,.019,width);
 c+=vec3(.162,.778,.94)*exp(-.62*ax*ax)*sm(8.71,13.2,r)*sm(18.56,15.58,r)*sm(.43,.11,width)*.314;
 float paving=sm(.97,.87,abs(fract(r*.51)*2.-1.));
 c*=.781+.22*paving;
 return c;
}
vec3 ripple(vec2 p,vec4 sp){
 float age=T-sp.z;
 float r=length(p-sp.xy);
 vec2 axis=(p-sp.xy)/max(r,.0001);
 float d=r-age*3.42;
 float envelope=exp(-sq(d/(.276+.284*age)))*sm(6.,.87,age)*sm(.0,.093,age);
 return vec3(axis*cos(d*11.)*envelope,exp(-sq(d*6.))*envelope)*step(.5,sp.w);
}
vec3 water(vec3 rd){
 vec2 f=vec2(R.x/R.y,1.);
 float span=-eye.y/min(-.00001,rd.y);
 vec3 wp=eye+rd*span;vec2 p=wp.xz;
 float distance=length(p);
 vec2 a=p*.672+vec2(.173,-.161)*T;
 vec2 b=p*vec2(2.23,3.2)+vec2(-.173,.551)*T;
 vec2 bend=(four(a)-.5).xy*.461+(four(b)-.5).xy*.31+(four(a*9.7)-.5).xy*.231+(four(b*12.)-.5).xy*.113;
 vec3 waves=ripple(p,tide0)+ripple(p,tide1)+ripple(p,tide2)+ripple(p,tide3);
 float sea=sm(13.,27.,distance);
 float jitter=.008+.031*sea+.025*sm(3.,14.,span);
 float small=sm(167.,78.,span);
 vec2 turn=bend*jitter*max(.272,small)+.053*waves.xy;
 vec2 uv=clamp(vUv+turn*vec2(.359,1.02)*sm(.001,.032,abs(rd.y)),vec2(.002),vec2(.998));
 vec2 blur=vec2(.00032,.00061)*(1.+sea*3.);
 vec3 ref=.64*texture(back,uv).rgb+.18*(texture(back,uv+blur).rgb+texture(back,uv-blur).rgb);
 vec3 N=normalize(vec3(turn.x,1.,turn.y));
 float facing=sat(dot(N,-rd));
 float fresnel=.176+.684*pow(max(0.,1.-facing),3.64);
 vec3 mosaic=compass(p+.092*turn,rd,0.);
 vec3 day=mix(vec3(.042,.183,.211),vec3(.013,.032,.073),marine.x);
 vec3 deep=mix(mosaic,day,sea);
 vec3 spec=mix(vec3(.97,.619,.321),vec3(.22,.29,.67),marine.x);
 float dl=max(0.,dot(lightDir,reflect(rd,N)));
 vec3 col=(1.-fresnel)*deep+fresnel*ref;
 col+=spec*(.162*pwr(dl,97.)+2.34*pwr(dl,2421.));
 col+=waves.b*vec3(.026,.62,.66)*.654;
 for(int j=0;j<5;j++){
   vec4 ke=ship(j);
   vec2 dp=p-ke.xy;
   if(ke.w<.008||dot(dp,dp)>18.6)continue;
   vec2 local=rot(-ke.z)*dp/max(.022,ke.w);
   float len=local.y,side=abs(local.x);
   float r=length(local*vec2(.81,.3));
   float d=abs(side-1.32-.3*len-.17*bend.x);
   float trace=sm(19.,1.83,len)*sm(-3.21,-.64,len);
   float swirl=.61+.34*cos(7.*d-len*.24+T*2.27);
   float wake=trace*exp(-2.*d)*swirl;
   float edge=exp(-sq(3.26*abs(r-.936)));
   col*=1.-.56*sm(2.22,.84,r);
   col+=vec3(.46,.72,.704)*(.31*edge+.45*wake)*(.352+.648*v2(p*8.+T));
   col+=vec3(.33,.091,.023)*exp(-.62*r*r);
 }
 vec3 verge=upper(normalize(vec3(rd.x,.004,rd.z)));
 return mix(col,verge,sm(65.,1420.,span)*.966);
}
void main(){
  vec2 q=(vUv-.5)*vec2(R.x/R.y,1.)+(J+paneShift)/R.y;
  vec3 d=ray(q);
  vec3 col=lower>.5||d.y>-.00031?upper(d):water(d);
  outColor=vec4(max(col,vec3(0.)),1.);
}
`;