/* Motion sampler is pure so a recording in the browser can be exposed again at any resolution. */
'use strict';
function planRoute(spec){
 const {path,seconds=8,style}=spec;
 if(!path?.length)throw Error('Missing camera path');
 const at=p=>{
    const tm=Math.min(seconds,Math.max(0,p*seconds));
    let i=0,j=path.length-1;
    while(i+1<j){
       const k=(i+j)>>1;
       if(path[k][0]>tm)j=k;else i=k
    }
    const [t,a]=path[i],[t1,b]=path[j],u=t1>t?Math.max(0,Math.min(1,(tm-t)/(t1-t))):0;
    if(i===j||t1-t>.55||a.id!==b.id||Math.abs(a.t-b.t)>1.3||Math.abs(a.sec-b.sec)>1.3)return u<.999?a:b;
    const blend=(x,y)=>x+(y-x)*u;
    const out={...a};
    for(const k of ['sec','t','flow','water','train','exposure','bloom'])if(Number.isFinite(a[k])&&Number.isFinite(b[k]))out[k]=blend(a[k],b[k]);
    for(const k of ['lens','walk','params','mouse','pose']){
      if(a[k]&&b[k]){
        out[k]=a[k].map((x,i)=>blend(x,b[k][i]));
        if(k==='mouse'&&(a.id===1||a.id===2)&&Math.abs(a[k][2]-b[k][2])>1.)out[k]=u<.5?a[k]:b[k]
      }
    }
    return out
 };
 return phase=>{
   const u=Math.min(1,Math.max(0,phase)),w=2*Math.PI*phase,s=Math.sin(w),c=.5-.5*Math.cos(w);
   if(style==='loop'||style==='orbit'){
     const shot=path[0][1];
     const lens=[...(shot.lens||[0,0,1,0])];
     const radius=[.109,.312,.423,.135,.261,.41][shot.id]||.22;
     const rise=[.054,.183,.118,.073,.116,.154][shot.id]||.1;
     const reach=lens[2]*(style==='orbit'?1.5:1);
     lens[0]+=s*radius*reach;lens[1]+=c*rise*reach;
     lens[2]*=1.-.072*c;lens[3]+=.018*s;
     return {...shot,lens,clean:true}
   }
   const f=at(u);
   if(style==='glide'&&f.lens){
     const lens=[...f.lens];
     const a=u*u*(3.-2.*u);
     lens[0]+=[.1,.241,.32,.098,.18,.3][f.id]*a;lens[1]+=.048*a;lens[2]*=1.-.107*a;lens[3]+=.022*s;
     return {...f,lens}
   }
   return f
 }
}
