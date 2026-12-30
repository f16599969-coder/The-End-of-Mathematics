'use strict';
/* The six apertures each see a live square camera in the main WebGL context.
   A planar reflection is captured from a second camera below the tide line. */
Atelier.portico={name:'天海回廊',grade:[1.,.154,.642,1.056],defaults:[0,0,0,0],build(ctx){
 const {gl,quad,makeFbo,target}=ctx;
 const {glimpse}=Arcade;
 const side=Arcade.side||896;
 const s=Bay.stage(ctx,Arcade.lib,3072);
 const atlas=makeFbo(side*3,side*2);
 target(atlas);gl.clearColor(.024,.031,.041,1);gl.clear(gl.COLOR_BUFFER_BIT);target(null);
 const sky=s.background(Arcade.sky);
 const stone=s.solid(Arcade.stonework(),Arcade.vaultVS,Arcade.stoneFS,{name:'天海回廊 · 拱窗',f:'uniform sampler2D signs,gates;'});
 const signs=Arcade.signs(gl);
 const fixtures=Arcade.fixtures?.(s,ctx);
 const voyage=Arcade.voyage?.(s,ctx);
 let reflector=null;
 const noTide=[0,0,-11,0];
 function mirror(t,w,h){
   const m=Math.min(1,1770/w,1360/h);
   const a=Math.ceil(w*m*.785/8)*8,b=Math.ceil(h*m*.785/8)*8;
   if(!reflector||a!==reflector.w||b!==reflector.h){
      if(reflector){
        gl.deleteFramebuffer(reflector.fb);gl.deleteTexture(reflector.tex);gl.deleteRenderbuffer(reflector.rb)
      }
      reflector=makeFbo(a,b,true)
   }
   return reflector;
 }
 const flip=v=>v.map((x,i)=>i%3===1?-x:x);
 function render(state,base){
   const o=state.opt,t=state.T;
   const pose=o.pose||Arcade.camera(o.p||Arcade.dock(0));
   const night=state.P[0],light=Bay.unit([-1.3,.437+night*.288,-2.27]);
   const u=s.uniforms(state,pose,light,[0,7,0],29,27,53);
   const water=o.tides||[];
   Object.assign(u,{marine:state.P,arrival:state.M,nearZ:.032,gates:atlas.tex,signs,
     tide0:water[0]||noTide,tide1:water[1]||noTide,tide2:water[2]||noTide,tide3:water[3]||noTide});
   const rigid=(v)=>{stone(v,6);fixtures?.body(v);voyage?.body(v,o)};
   if(!state.sharedSun)s.shadow(u,base,rigid);
   const scene=(v,back,lower)=>{
      sky({...v,back,lower});
      s.opaque();rigid(v);
      s.alpha(true);fixtures?.light(v);voyage?.light(v,o);s.reset()
   };
   const fbo=mirror(t,...state.R);
   if(!state.sharedSun){
      target(fbo);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const m={...u,eye:flip(u.eye),cam:flip(u.cam),aim:flip(u.aim)};
      scene(m,u.rnd,1)
   }
   target(base);
   scene(u,fbo.tex,0);
   return [1.012+.037*night,.152+.062*night,.613,1.08+.041*night]
 }
 const times=new Float64Array(6).fill(-100);
 function project(eng,id,t,hq){
    const shot=glimpse(id,t);
    eng.project({...shot,quality:2,samples:hq?3:1},atlas,id,side);
    times[id]=t;
 }
 render.populate=(eng,t=0,hq=false)=>{
    for(let i=0;i<6;i++)project(eng,i,t,hq)
 };
 render.visit=(eng,packet)=>{
    const {t,params,rich}=packet;
    let target0=-1,cost=0;
    const [night,goal,hover]=params;
    for(let i=0;i<6;i++){
       const facing=Math.cos((i-goal)*Arcade.step);
       const focus=packet.mouse?.[2]>.814?1.:i===hover?1.42:facing>.974?1.:facing>-.1?.46:.047;
       const age=Math.abs(t-times[i])*focus;
       if(age>cost){target0=i;cost=age}
    }
    if(cost>.031&&target0>=0)project(eng,target0,t,rich);
    if(packet.mouse?.[0]>.02&&target0!==goal)project(eng,goal,t,rich);
 };
 return render
}};
