/* Pencil studies. Everything on these plates is constructed by the parameter being demonstrated. */
'use strict';
const studies=[
 ['Phase difference',.21,x=>Math.round(180*x)+'°',x=>x<.1?'Two crests meet. The wave is twice as high.':x>.9?'A crest meets a trough. The surface is almost still.':'The white line shows what happens when the gold and blue waves meet.'],
 ['Vibration mode',.42,x=>Math.floor(x*10)+2,x=>'The bright lines barely move. Sand gathers along them.'],
 ['Wingtip delay',.69,x=>(x*1.34).toFixed(2)+' s',x=>x<.04?'The whole wing rises at once.':'The blue dot marks the tip and the gold dot the base. Which one reaches the top first?'],
 ['Fold angle',.34,x=>Math.round(90*(1-x))+'°',x=>x>.976?'The rails meet in the middle.':'Slide all the way to the right to join the two halves over the river.'],
 ['Ring speed ratio',.43,x=>'1 ∶ '+(1+Math.round(x*16)*.5).toFixed(1),x=>'Watch the bright dot trace a path across the sphere as both rings turn.'],
 ['Distance along the strip',.09,x=>(x*2).toFixed(2)+((x*2).toFixed(2)==='1.00'?' lap':' laps'),x=>x>.99?'After two laps, the flag is upright again.':Math.abs(x-.5)<.032?'After one lap the flag is back at the start, upside down.':'Guide the red flag around the strip once, then take a second lap.']
];
function studyDrawing(canvas,id,progress,sec){
 const g=canvas.getContext('2d'),{sin,cos,PI,sqrt,abs,hypot,pow}=Math;
 const tan='#ffbe71',foam='#99eff4',paper='#fff5de',dark='#17242e',copper='#ca9254',tau=2*PI;
 const w=canvas.width,h=canvas.height,offx=w/2,offy=h/2;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
 g.translate(offx,offy);g.lineCap='round';g.lineJoin='round';g.globalAlpha=1;
 function path(list,stroke=paper,size=1,fill='',alpha=1){
   g.globalAlpha=alpha;g.beginPath();
   for(let i=0;i<list.length;i++)g[i?'lineTo':'moveTo'](list[i][0],list[i][1]);
   if(fill){g.closePath();g.fillStyle=fill;g.fill()}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=size;g.stroke()}
 }
 const points=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n,j));
 const curve=(n,fn,...args)=>path(points(n,fn),...args);
 function dot(p,color=paper,r=4,glow=0){
   g.globalAlpha=1;g.fillStyle=color;g.shadowBlur=glow;g.shadowColor=color;g.beginPath();
   g.arc(p[0],p[1],r,0,tau);g.fill();g.shadowBlur=0
 }
 const rot=([x,y],b)=>[cos(b)*x-sin(b)*y,x*sin(b)+y*cos(b)];
 const frame=(p,a,b,d=1050)=>{
   const [x,z]=rot([p[0],p[2]],a);
   const [y,z1]=rot([p[1],z],b),scale=d/(d+z1);
   return [x*scale,-y*scale,z1]
 };
 const grid=(x,y,r,s,v)=>{
    for(let j=-r;j<=r;j++){path([v([j*x,0,-s*y]),v([j*x,0,s*y])],'#8aabbd',1,'',.19)}
    for(let j=-s;j<=s;j++){path([v([-r*x,0,j*y]),v([r*x,0,j*y])],'#8aabbd',1,'',.18)}
 };
 const a=progress,t=sec;
 if(id===0){
   const f=(u,k)=>55*sin(4*tau*u-t*2.24+k*PI*a),sum=u=>f(u,0)+f(u,1);
   for(let i=0;i<=4;i++)path([[-387,(i-2)*62],[387,(i-2)*62]],'#b9d5dc',1,'',.16);
   for(let j=0;j<=32;j++)path([[(j-16)*24,-148],[(j-16)*24,148]],'#a3b7cc',1,'',.13);
   const x=u=>768*u-384;
   for(let k=0;k<2;k++){
     curve(720,u=>[x(u),f(u,k)],k?tan:foam,2.58,'',.88)
   }
   curve(720,u=>[x(u),sum(u)],paper,4.5);
   g.setLineDash([3,9]);path([[0,-133],[0,133]],paper,1.61,'',.67);g.setLineDash([]);
   dot([0,f(.5,0)],foam,6);dot([0,f(.5,1)],tan,6);dot([0,sum(.5)],paper,7.5,19);
 }else if(id===1){
   const ival=Math.floor(10*a)+2,p=ival,q=[1,1,2,1,3,2,4,3,4,2,5][ival-2],r=178;
   const side=[[-r,-r],[r,-r],[r,r],[-r,r]];
   path(side,tan,2,'#10151b');let seed=1397;
   const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const fun=(x,y)=>cos(p*x)*cos(q*y)-cos(q*x)*cos(p*y);
   for(let i=0;i<18300;i++){
      let x=PI*rng(),y=PI*rng();
      const sign=fun(x,y);
      for(let j=0;j<2;j++){
        const z=fun(x,y),gx=-p*sin(p*x)*cos(q*y)+q*sin(q*x)*cos(p*y),gy=p*cos(q*x)*sin(p*y)-q*cos(p*x)*sin(q*y);
        const k=z/(gx*gx+gy*gy+.16)*.837;x-=k*gx;y-=k*gy
      }
      let jitter=.37+abs(sign)*2.27;
      const xx=(x/PI-.5)*2*r+jitter*sin(i+t*3),yy=(y/PI-.5)*2*r+jitter*cos(i*3.+t*2.56);
      if(Math.max(abs(xx),abs(yy))<r){
        g.globalAlpha=.38+.38*rng();g.fillStyle=i%5?paper:tan;g.fillRect(xx,yy,1.56,1.56)
      }
   }
   for(let [j,k] of [[1,p],[-1,q]]){
     curve(306,u=>[j*(282+41*cos(k*u*PI)),(u-.5)*360],j>0?tan:foam,2.46);
     for(let n=0;n<=k;n++)dot([j*(282+41*cos(n*PI)),(n/k-.5)*360],j>0?tan:foam,4.73,7)
   }
 }else if(id===2){
   const v=p=>frame(p,.23,-.35);
   grid(53,47,7,3,v);
   const wing=(u,b)=>v([646*(u-.5),sin((t-1.34*a*u)*PI)*(.41+u*.95)*84,105*b*(1.-.71*u*u)]);
   for(let i=-8;i<=8;i++)curve(174,u=>wing(u,i/8),i===0?paper:foam,i===0?3.43:1.61,'',i===0?.97:.53);
   for(let i=0;i<=39;i++){
     const u=i/39;path([wing(u,-1),wing(u,1)],foam,1,'',.61);
     dot(wing(u,0),i===0?tan:foam,i%39===0?9:2.49,i%39===0?19:0)
   }
 }else if(id===3){
   const v=p=>frame(p,.236,-.36);
   const slab=(j,l,r,y,z,k,c,d)=>{
     const pt=(s,t)=>v([j*(s-345),y+z*(s-l),t]);
     path([pt(l,-k),pt(l,k),pt(r,k),pt(r,-k)],d,1.71,c);
     for(let i=1;i<=6;i++){let s=l+(r-l)*i/7;path([pt(s,-k),pt(s,k)],d,.72,'',.45)}
     for(let z0 of [-22,22])path([pt(l,z0),pt(r,z0)],tan,4.47);
   };
   for(let r=0;r<12;r++)curve(149,u=>v([201*(u-.5),-87+3*sin(10*tau*u+t),r*16-99]),foam,1.91,'',.41);
   for(const j of [1,-1]){
     const H=156,A=(1-a)*PI*.49995;
     path([v([j*-345,1,-71]),v([j*-345,-86,-71]),v([j*-H,-86,-71]),v([j*-H,1,-71])],copper,1.2,'#392f2c');
     path([v([j*-H,1,71]),v([j*-H,-86,71]),v([j*-H,-86,-71]),v([j*-H,1,-71])],copper,1.31,'#29292d');
     slab(j,0,345-H,0,0,71,'#755438',tan);
     const rise=H*sin(A),run=H*cos(A),end=[j*(-H+run),rise,-71];
     slab(j,345-H,345-H+run,0,rise/run,71,'#7d4930',paper);
     dot(v(end),tan,6,16);
     let hinge=v([j*-H,0,-71]);dot(hinge,foam,6);
     if(a<.985){
       g.setLineDash([6,8]);curve(36,u=>v([j*(-H+H*cos(u*A)),H*sin(u*A),-71]),paper,1.32,'',.67);g.setLineDash([])
     }
   }
 }else if(id===4){
   const r=169,f=1+Math.round(a*16)*.5;
   const v=p=>frame(p,.47,-.44);
   const ride=(w,k)=>v([r*cos(k)*cos(w),r*sin(k),r*cos(k)*sin(w)]);
   const phi=t*.738;
   for(let j=-2;j<=2;j++)curve(164,u=>ride(tau*u,j*.47),foam,1.36,'',.245);
   for(let j=-4;j<=4;j++)curve(164,u=>ride(j*.35,4*PI*u),foam,1,'',.16);
   for(let i=0;i<21;i++){
      curve(109,u=>{let w=phi-2*tau*(1.-(u+i)/21);return ride(w,f*w)},tan,2.38,'',.128+.039*i)
   }
   curve(171,u=>ride(phi,u*tau),paper,3.32);
   dot(ride(phi,phi*f),tan,8.61,24);dot(v([0,0,0]),paper,4);
 }else{
   const r=242,theta=4*PI*a;
   const v=(u,h,w=0)=>{
     let x=(r+h*cos(u*.5))*cos(u)-w*sin(u*.5)*cos(u);
     let y=h*sin(u*.5)+w*cos(u*.5);
     let z=(r+h*cos(u*.5))*sin(u)-w*sin(u*.5)*sin(u);
     return frame([x,y,z],1.079,-.428)
   };
   const faces=points(143,(x,i)=>{
      const u=i*tau/144;
      return [v(u,0)[2],u]
   }).sort((a,b)=>b[0]-a[0]);
   for(const [z,u] of faces){
     const q=u+tau/144;
     path([v(u,-58),v(q,-58),v(q,58),v(u,58)],'#1d303b',1,'#1c2a37');
     for(const k of [-58,0,58])path([v(u,k),v(q,k)],k?foam:tan,k?2:3);
     path([v(u,-58),v(u,58)],foam,.855,'',.33)
   }
   const center=v(theta,0),end=v(theta,0,63);
   path([center,end],paper,3.06);
   path([end,v(theta,0,34),v(theta-.16,0,51)],'#f75434',1,'#f75434');
   dot(center,tan,7,24);dot(v(0,0),paper,3.51);
   g.setLineDash([4,6]);path([v(0,0,-64),v(0,0,64)],paper,1.4,'',.72);g.setLineDash([]);
 }
 g.globalAlpha=1
}
Object.assign(Exhibition.prototype,{
 info(id=this.chapter){
    const r=GALLERIES[id],def=studies[id];
    const note='<div class="noteArt"><div class="figure"><canvas id="diagram" aria-label="'+r.idea+'" width="840" height="426"></canvas><div>'+r.tex+'</div></div>'+
    '<div class="explainer"><div class="label">'+r.idea+'</div><h3>'+r.line+'</h3><p>'+r.note+'</p><p>'+moves[id]+'</p></div></div>';
    const k=this.popup('info',r.no+'　'+r.name,note+
      '<div class="study"><label class="fader"><span>'+def[0]+'</span><output for="figureKnob" id="figRead"></output><input type="range" id="figureKnob" min="0" max="1" step=".001" value="'+def[1]+'"></label>'+
      '<p class="note" id="figNote"></p></div><div class="bottomBtns">'+
      (this.inLab&&this.lab.id===id?pill('close','Back to gallery','back','',true):pill('know','Enter gallery','hand',id,true))+
      pill('inspect','Next note','right',(id+1)%6)+'</div>',{caption:'Field notes'});
    let f=0,start=performance.now(),last=0;
    const el=$('figureKnob'),canvas=$('diagram');
    const paint=ms=>{
       if(k!==this.sheetId)return;
       if(ms-last>50||!last){
          studyDrawing(canvas,id,+el.value,(ms-start)*.001);last=ms
       }
       if(id!==3&&id!==5&&!noMotion.matches)f=requestAnimationFrame(paint)
    };
    function reset(){
       const u=+el.value;outText($('figRead'),def[2](u));outText($('figNote'),def[3](u));
       el.style.setProperty('--at',(u*100)+'%');cancelAnimationFrame(f);last=0;paint(performance.now())
    }
    el.oninput=reset;reset();
    this.killSheet=()=>cancelAnimationFrame(f)
 }
});
