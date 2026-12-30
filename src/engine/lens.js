/* Contact lighting & thin-lens plate. Works in HDR before halation. */
'use strict';
const Darkroom=(()=>{
const metering=`
uniform highp sampler2D plateDepth;
uniform sampler2D plateLight;
uniform vec4 diaphragm;
uniform float nearZ,fl;
float distanceAt(vec2 uv){
 return nearZ/max(.0000001,1.0000015-texture(plateDepth,uv).r);
}
vec3 viewAt(vec2 uv){
 float z=distanceAt(uv);
 return vec3((uv-.5)*R/(fl*R.y),1.)*z;
}
vec3 shorter(vec3 a,vec3 b){return dot(a,a)<dot(b,b)?a:b;}
float radiusAt(float z){
 return diaphragm.x*min(1.27,abs(1.-diaphragm.y/z))*R.y;
}
void main(){
 vec3 light=texture(plateLight,vUv).rgb;
 vec2 pix=1./R;
 vec3 center=viewAt(vUv);
 float z=center.z;
 float ang=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))+(J.x+J.y)*17.;
 vec2 tap=vec2(cos(ang),sin(ang));
 const mat2 gold=mat2(-.73737,.67549,-.67549,-.73737);
 float occ=0.;
 if(z<2200.&&diaphragm.z>0.){
    vec3 u=shorter(viewAt(vUv+vec2(pix.x,0))-center,center-viewAt(vUv-vec2(pix.x,0)));
    vec3 v=shorter(viewAt(vUv+vec2(0,pix.y))-center,center-viewAt(vUv-vec2(0,pix.y)));
    vec3 n=normalize(cross(v,u)+vec3(0.,0.,-.00000000001));
    float sizeR=min(diaphragm.w,z*.046);
    float f=fl*R.y*sizeR/z;
    for(int i=0;i<16;++i){
      float r=(float(i)+.67)/16.;
      tap=gold*tap;
      vec3 d=viewAt(vUv+round((1.+f*r*r)*tap)*pix)-center;
      float dd=dot(d,d)+.00000001;
      float h=sat(dot(n,d)*inversesqrt(dd)-.063);
      occ+=h*max(0.,1.-dd/(sizeR*sizeR));
    }
    occ=min(1.,occ*.132);
 }
 float coc=radiusAt(z);
 if(coc>.427){
   float w=1.;
   for(int i=0;i<18;i++){
      float radius=sqrt((float(i)+.21)/18.)*coc;
      vec2 at=vUv+tap*radius*pix;
      float zz=distanceAt(at);
      float q=radiusAt(zz);
      float weight=zz>=z*.986?1.:smoothstep(-.53,.64,q-radius);
      light+=weight*texture(plateLight,at).rgb;
      w+=weight;tap=gold*tap;
   }
   light/=w;
 }
 light*=exp(-vec3(1.,1.06,1.121)*diaphragm.z*occ*mix(1.,.24,smoothstep(0.,4.,coc)));
 outColor=vec4(light,1.);
}`;
function lens(ctx){
 const {gl:g,target,quad,makeFbo}=ctx;
 let plate;const show=quad(metering,'景深与接触影');
 function start(o){
   if(!plate||plate.w!==o.w||plate.h!==o.h){
     if(plate){g.deleteFramebuffer(plate.fb);g.deleteTexture(plate.tex);g.deleteTexture(plate.depth)}
     plate=makeFbo(o.w,o.h);target(plate);
     const depth=plate.depth=g.createTexture();
     g.bindTexture(g.TEXTURE_2D,depth);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,o.w,o.h);
     for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);
     for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);
     g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,depth,0);
     if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Depth capture unavailable');
   }else target(plate);
   g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 }
 function print(o,u,aperture=.006,focus=Bay.len(Bay.sub(u.eye,u.aim)),density=.77,radius=2.44){
   target(o);
   show({plateLight:plate.tex,plateDepth:plate.depth,diaphragm:[aperture,focus,density,radius],fl:u.fl,nearZ:u.nearZ})
 }
 return {start,print}
}
return {lens}
})();
