/* Daylight, carved stone, enamel, glass and live portal imagery. */
'use strict';
Arcade.lib=`
uniform vec4 marine;      // night, selected, pointer, glow
uniform vec4 arrival;     // lens transition, clock, upper camera, wind
uniform vec4 tide0,tide1,tide2,tide3;
uniform float farGate;
// One small red yawl keeps her own watch. Four visitors may follow her at once.
vec4 ship(int id){  // centre, yaw, scale per model unit
 if(id==0){
  float a=-1.36+.067*T+.031*sin(T*.22);
  float r=4.06+.48*sin(T*.17);
  return vec4(r*vec2(sin(a),-cos(a)),a+PI*.5+.074*sin(T*.73),.254);
 }
 vec4 src=id==1?tide0:id==2?tide1:id==3?tide2:tide3;
 float t=max(0.,T-src.z);
 if(src.w<.5||t>19.)return vec4(0.);
 float course=(src.w-1.)*(PI/3.);
 vec2 dir=vec2(sin(course),-cos(course));
 vec2 goal=dir*15.8;
 float dist=length(goal-src.xy);
 float f=min(1.,t/max(4.75,.64*dist));
 vec2 go=(goal-src.xy)/(dist+.0001);
 vec2 side=vec2(-go.y,go.x);
 float c=(float(id)-2.5)*.72;
 vec2 p=mix(src.xy,goal,f)+side*c*sin(f*PI);
 float yaw=atan(go.x,-go.y)+atan(c*PI*cos(PI*f),max(.74,dist));
 float scale=sm(0.,.48,t)*sm(1.,.783,f)*sm(14.8,12.66,length(p));
 return vec4(p,yaw,(.146+.013*float(id))*scale);
}

vec3 pigment(float i){
 if(i<.5)return vec3(.041,.818,1.);
 if(i<1.5)return vec3(1.,.361,.052);
 if(i<2.5)return vec3(.034,1.,.706);
 if(i<3.5)return vec3(1.,.248,.102);
 if(i<4.5)return vec3(1.,.553,.082);
 return vec3(.29,.642,1.);
}
const vec3 brass=vec3(.947,.569,.197),amber=vec3(1.,.692,.319);
const float ring=${Arcade.ring.toFixed(3)};
float door(float i){
 float x=abs(i-marine.y);
 return (1.-sm(.46,1.34,min(x,6.-x)))*.56+marine.w*(1.-step(.33,abs(marine.z-i)));
}
vec3 atmos(vec3 col,vec3 dir,float m){
 float strength=1.-exp(-.000165*m*m);
 float cosA=sat(dot(lightDir,dir));
 vec3 mist=mix(vec3(.318,.452,.51),vec3(.034,.063,.154),marine.x);
 vec3 tint=mix(vec3(1.365,.824,.367),vec3(.155,.367,.64),marine.x);
 return mix(col,mist*.66,.25*strength)+tint*(.027*strength+.107*min(1.,m*.054)*pwr(cosA,22.));
}
vec3 inverseFilm(vec3 x){
 vec3 v=pow(sat(x),vec3(2.2));
 vec3 a=2.51-2.43*v,b=.03-.59*v;
 return (-b+sqrt(max(vec3(.0001),b*b+.56*a*v)))/(2.*a);
}
`;
Arcade.signs=gl=>{
 const c=globalThis.document?document.createElement('canvas'):new OffscreenCanvas(1,1);
 c.width=1792;c.height=192*6;
 const ctx=c.getContext('2d');
 ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#fff';
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3.5;ctx.strokeStyle='#fff';
 for(let [i,s] of Arcade.titles.entries()){
   ctx.save();ctx.translate(0,192*i+100);
   ctx.font='italic 132px Georgia,serif';ctx.fillText(String(7+i).padStart(2,'0'),383,0);
   ctx.fillRect(529,-3,141,5.2);
   ctx.font='500 119px "Noto Serif SC","Songti SC","Source Han Serif SC",SimSun,serif';
   if(s.length===4)for(let j=0;j<4;j++)ctx.fillText(s[j],819+j*184,-1);
   else{ctx.font='500 111px Georgia,serif';ctx.fillText(s,1095,-1,858)}
   ctx.restore()
 }
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
 gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 return tex;
};
Arcade.vaultVS=`
   float di=float(gl_InstanceID);extra.w=di;
   mat2 r=rot(di*PI/3.);
   p.xz=r*(p.xz-vec2(0,ring));n.xz=r*n.xz;
`;
Arcade.stoneFS=`
   float id=floor(extra.w+.5),focus=door(id);
   vec3 hue=pigment(id);
   vec3 day=mix(vec3(2.683,1.825,.974),vec3(.508,.726,1.17),marine.x);
   vec3 skyI=mix(vec3(.18,.312,.447),vec3(.067,.098,.196),marine.x);
   float k=floor(info.x+.5);
   if(k==8.){
      vec2 cell=vec2(mod(id,3.),floor(id*.333334));
      vec2 uv0=vec2(.5+(st.x-.5)*.911,st.y);
      vec2 u=(cell+clamp(uv0,vec2(.0015),vec2(.9985)))/vec2(3.,2.);
      vec2 dd=max(1./vec2(textureSize(gates,0)),fwidth(u))*.163;
      vec3 view=texture(gates,u).rgb*.4+.15*(texture(gates,u+dd).rgb+texture(gates,u-dd).rgb+texture(gates,u+vec2(dd.x,-dd.y)).rgb+texture(gates,u+vec2(-dd.x,dd.y)).rgb);
      vec3 source=inverseFilm(view);
      float border=min(1.-st.x,st.x);
      float reflection=pwr(1.-sat(dot(N,V)),3.);
      col=source*(.846+.527*focus+.431*arrival.x);
      col+=hue*(.003+.012*focus+.031*reflection);
      col+=vec3(.968,.84,.61)*(.079+.176*focus)*exp(-border*67.);
      col+=hue*.027*(.71+.69*focus)*smoothstep(.33,.883,st.y)*sq(v2(st*vec2(42.,2.)+T*.02));
      col=mix(atmos(col,-V,.39*dist),source,arrival.x);
   }else if(k==7.){
      vec2 uv=vec2(st.x,(id+1.-st.y)/6.);
      float ink=texture(signs,uv).r;
      float stripe=1.-sm(.001,.005,abs(abs(st.y-.5)-.433));
      vec3 plate=vec3(.014,.033,.067)*(.79+.31*vl(wp*3.3))+.063*hue*focus;
      col=mix(plate,amber*(1.341+.918*focus),ink);
      col+=brass*.417*stripe;
   }else{
      float f=vl(wp*.75+.19),g=v2(wp.xy*8.31),detail=v2((wp.xz+wp.y*vec2(1.02,.41))*182.1);
      float ndl=sat(dot(N,ld)),ndv=sat(dot(V,N));
      float sh=shadow(wp+N*.011,.00023);
      float rough=.25,metal=0.;
      vec3 albedo=vec3(1.),emission=vec3(0.);
      if(k==0.){
         float vein=abs(f2(wp.xy*vec2(.56,.31)+wp.z*.47+f*.615)-.529);
         float line=1.-sm(.003,.026,vein);
         albedo=mix(vec3(.408,.476,.517),vec3(.941,.852,.662),.34+.642*f);
         albedo*=mix(.863,.449+.17*f,line*.59)+.077*detail;
         albedo=mix(albedo,brass,.25*line);
         rough=.397;
      }else if(k==1.){
         albedo=mix(vec3(.013,.039,.062),vec3(.049,.128,.191),f);
         rough=.227;metal=.38;
      }else if(k==2.||k==3.){
         albedo=k==2.?mix(vec3(.55,.215,.041),vec3(1.,.684,.278),.22+.78*detail):mix(vec3(.129,.258,.338),vec3(.472,.697,.816),f);
         metal=.882;rough=.128+.089*g;
      }else if(k==4.||k==5.){
         emission=(k==4.?amber:hue)*info.y*(1.617+1.24*focus+.83*marine.x);
         albedo=emission*.101;rough=.4;
      }else if(k==6.){
         albedo=vec3(.016,.041,.065);rough=.33;
      }else if(k==9.){
         albedo=mix(vec3(.92,.342,.057),vec3(.91,.05,.024),st.y);
         emission=albedo*(.051+1.21*max(0.,dot(V,-ld)));
         rough=.53;
      }else if(k==10.){
         albedo=vec3(.19,.492,.645);rough=.181;metal=.43;
      }
      albedo*=info.y*(.928+.12*info.z+.038*(detail-.5));
      vec3 ref=reflect(-V,N);
      float glisten=abs(ref.y);
      vec3 top=skyI*(.169+.496*max(N.y,0.)+.063*f);
      top+=mix(vec3(.356,.239,.15),vec3(.046,.073,.124),marine.x)*(.36+.55*max(-N.y,0.));
      float rim=.5+.5*dot(N,normalize(vec3(-.4,.42,.9)));
      vec3 diffuse=top+.22*skyI*rim+mix(vec3(.038,.13,.153),vec3(.031,.049,.089),marine.x)*.57;
      vec3 beam=mix(vec3(.94,.471,.118),vec3(.362,.604,1.),marine.x);
      float arc=exp(-glisten*9.);
      vec3 env=skyI*(.21+.62*sat(ref.y))+.872*beam*arc;
      float along=sat(dot(ld,ref));
      env+=day*(2.94*pwr(along,18.)+4.52*pwr(along,84.));
      vec3 normalF=mix(vec3(.042),albedo,metal);
      vec3 F=fres(normalF,ndv);
      vec3 light=diffuse+ndl*day*(.094+.906*sh);
      if(k==2.||k==3.)light+=amber*.097;
      float vary=.571+.28*f+.21*g;
      col=(1.-.817*metal)*albedo*light* vary;
      col+=env*F*(.785+.432*metal)*(.773+.227*sh)*vary;
      col+=min(vec3(9.),specular(N,V,ld,rough,normalF)*day)*sh;
      col+=pow(max(0.,1.-ndv),4.)*.037*skyI;
      if(info.w==0.){
        vec3 to=vec3(0.,6.64,-ring)-vec3((rot(-id*PI/3.)*wp.xz).x,wp.y,(rot(-id*PI/3.)*wp.xz).y);
        float bounce=sat(dot(rot(-id*PI/3.)*N.xz,to.xz/(length(to.xz)+.17)));
        col+=hue*(.086+.154*focus)*(.25+bounce)*sat(1.-abs(wp.y-5.)*.136);
      }
      col=atmos(col+emission,-V,dist);
   }
`;
