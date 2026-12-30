'use strict';
const copyObj=x=>JSON.parse(JSON.stringify(x));
const easeRange=(a,b,x)=>{const t=BOUNDS((x-a)/(b-a));return t*t*(3.-2.*t)};
const decay=(a,b,f)=>Math.abs(b-a)<.00002?b:a+(b-a)*(1-Math.exp(-f));
function frontispiece(d,u=0,v=0,narrow=false){
 const {sin,cos}=Math;
 return {id:4,t:42.58+.173*sin(d*.26),flow:42.58+d*.59,quality:2,mode:1,
    mouse:[d*.437,0,0,0],lens:[-.035+.03*sin(d*.128)+u*.041,.03+.028*sin(d*.192)+v*.025,1.82+.042*sin(d*.155),.022*sin(d*.119)],
    params:[1,1,1,0],exposure:.98};
}
class Living {
 constructor(id,initial){
   this.id=id;
   this.p=[...this.hall.init];this.goal=this.p.slice();
   this.goto(0);
   if(initial)this.restore(initial)
 }
 get hall(){return GALLERIES[this.id]}
 get active(){return this.playing||this.hasMotion()}
 get finish(){return this.hall.part[1]}
 snapshot(){
    const {id,point,tripod,t,flow,water,phase,p,goal,age,life,from,playing,lens,walk,train,wash,seed,impulse,action,follow,pin,aim,scenic,trip}=this;
    return copyObj({id,point,tripod,t,flow,water,phase,p,goal,age,life,from,playing,lens,walk,train,wash,seed,impulse,action,follow,pin,aim,scenic,trip});
 }
 restore(data){
    if(data.id!==this.id)throw Error('This view belongs to another gallery.');
    Object.assign(this,copyObj(data));
    this.look=this.lens.slice();this.move=this.walk.slice();this.damp=0;return this
 }
 reset(){
   this.p=[...this.hall.init];this.goal=this.p.slice();this.goto(0)
 }
 clearCamera(l=lens0){
   this.look=[l[0]||0,l[1]||0,l[2]||1,l[3]||0];
   this.move=[0,0,0];this.walk=this.move.slice();this.lens=this.look.slice();this.damp=0
 }
 stationary(t,l=lens0,k=-1){
   this.activation=false;this.action=false;this.playing=true;
   this.pin=false;this.follow=1;this.from=t;this.scenic=false;this.trip=0;
   this.t=t;this.flow=t;this.water=t;this.life=0;this.phase=this.id===4?phase11(t):t;
   this.tripod=null;this.train=t;this.age=30;this.impulse=0;this.aim=[.5,.5];this.seed=0;
   this.wash=0;this.point=k;this.clearCamera(l)
 }
 goto(k){
   const [title,t,l]=this.hall.points[k];
   this.stationary(t,l,k);
   if(this.id===1){
     const h=[86,0,0,0][k];this.p[2]=this.goal[2]=h
   }
   if(this.id===3){
     const h=[62,80,15,100,100][k];this.p[1]=this.goal[1]=h;
     if(k===2)this.p[0]=this.goal[0]=96
   }
 }
 takeOver(t,l=lens0){
   this.stationary(t,l);
   this.pin=true;this.playing=false
 }
 chooseStation(u){
   const [title,t]=STATIONS[u];
   this.stationary(t);this.seed=u;this.tripod=STATIONS[u][3]?.slice()||null;
   if(u===2)this.clearCamera(this.hall.points[0][2])
 }
 tour(t){
   const diff=t-this.t;
   this.pin=false;this.point=-1;this.tripod=null;this.t=t;this.flow+=diff;this.water+=diff;
   if(this.id===4)this.phase+=this.p[0]/100*(phase11(t)-phase11(t-diff));
   if(this.id===2)this.phase+=diff*this.p[0]/100;
   if(this.id===3)this.train=t
 }
 sail(){
   if(this.id!==5)return;
   this.stationary(ferryTime(0));
   this.scenic=true;this.action=true;
 }
 moor(second){
   if(!this.scenic)return;
   const go=this.playing;
   this.trip=BOUNDS(second,0,VOYAGE);
   this.action=this.trip<VOYAGE;this.activation=false;
   this.t=this.flow=this.water=ferryTime(this.trip);
   this.life=this.t-this.from;this.playing=go
 }
 start(){
   const t=this.hall.part[0];
   this.stationary(t);
   this.action=true;this.playing=true;
   if(this.id===3){this.goal[1]=this.p[1]=0;this.goal[2]=this.p[2]=100}
 }
 halt(){this.action=false;this.playing=false;this.from=this.t}
 set(i,v,now=false){
   const [,min,max]=this.hall.slides[i];
   this.goal[i]=BOUNDS(Number(v),min,max);
   if(now||!this.playing)this.p[i]=this.goal[i];
   this.pin=false;
   if(this.action&&this.id===3&&i===1)this.action=false;
   if(this.id===1&&i===2&&this.point!==0&&v>55){let p=this.p[2];this.goto(0);this.p[2]=p;this.goal[2]=v}
 }
 pulse(x=.5,y=.5){
   this.age=0;this.impulse=1;this.aim=[x,y];this.seed=(this.seed+1)%1024;
   this.pin=false;this.playing=true;
   switch(this.id){
    case 0:this.set(2,this.goal[2]>0?-100:100);break;
    case 1:if(x!=null)this.set(0,Math.round(55*2**(3*BOUNDS(x))),true);break;
    case 2:this.wash=1;break;
    case 3:
     if(![2,3,4].includes(this.point))this.goto(2);
     this.set(1,this.goal[1]>65?4:100);
     break;
    case 4:this.set(0,this.goal[0]!==0?-this.goal[0]:73);break;
    case 5:{
     const index=STATIONS.findIndex(d=>d[1]>this.t+.015);
     this.chooseStation(index<0?0:index);
    }break
   }
 }
 drag(dx,dy,pan=false){
    if(pan){
       const d=this.hall.speed*this.look[2]*(this.id===5&&this.t>20&&this.t<36?12:3.11);
       this.move[0]=BOUNDS(this.move[0]-d*dx,-65,65);this.move[1]=BOUNDS(this.move[1]+d*dy,-50,50)
    }else{
       this.look[0]-=dx*3.06;
       this.look[1]=BOUNDS(this.look[1]+dy*2.72,-2.18,2.18)
    }
 }
 zoom(v){
   this.look[2]=BOUNDS(this.look[2]*Math.exp(v),...this.hall.zoom)
 }
 roll(v){this.look[3]+=v}
 hasMotion(){
   return this.damp>.00021||this.look.some((x,i)=>x!==this.lens[i])||this.move.some((x,i)=>x!==this.walk[i])||this.goal.some((x,i)=>x!==this.p[i])
 }
 update(dt,keys,step=false){
   const d=Math.min(dt,.113),s=this.id===1?13.3:this.id===3?5.9:5.02;
   if(!step){
     if(keys){
       const held=x=>Number(keys.has(x));
       const speed=d*this.hall.speed*(held('shift')?3.21:1)*this.look[2];
       this.move[0]=BOUNDS(this.move[0]+speed*(held('d')-held('a')),-75,75);
       this.move[1]=BOUNDS(this.move[1]+speed*(held('e')-held('q')),-75,75);
       this.move[2]=BOUNDS(this.move[2]+speed*(held('w')-held('s')),-120,120);
       this.look[3]+=(held('x')-held('z'))*.67*d;
     }
     this.damp=0;
     for(const [values,target,k] of [[this.p,this.goal,s],[this.lens,this.look,19],[this.walk,this.move,16]]){
       values.forEach((x,i)=>{
         let y=decay(x,target[i],d*k);
         // Moving the bridge also shunts the train. Give each part of
         // the action time to complete even with a single button press.
         if(values===this.p&&this.id===3&&i===1&&this.t>=36.8&&!this.action){
            const bound=d*(x>65?57:104);
            y=BOUNDS(y,x-bound,x+bound)
         }
         values[i]=y;this.damp=Math.max(this.damp,Math.abs(x-y))
       })
     }
   }
   if(!(this.playing||step))return;
   const delta=step?dt:Math.min(dt,.25);
   let next=this.t,act=this.action;
   if(this.scenic&&(act||step)){
     this.trip=BOUNDS(this.trip+delta,0,VOYAGE);
     if(step&&this.trip<VOYAGE)this.action=act=true;
     next=ferryTime(this.trip)
   }else if(act)next=BOUNDS(this.t+delta*this.follow,this.hall.part[0],this.finish);
   else if(step&&this.pin)next=BOUNDS(this.t+delta,this.t<0?-23:0,this.t<0?-.00001:this.id===5?52.999:this.hall.duration-.0001);
   const timeDelta=act?next-this.t:delta;
   this.age=Math.max(this.age+timeDelta,0);this.life+=timeDelta;
   this.flow+=timeDelta;this.water+=timeDelta*this.p[2]*.01;
   this.wash=Math.exp(-.77*this.age);
   if(this.id===2)this.phase+=timeDelta*this.p[0]*.01;
   if(this.id===3){
     if(act){
       this.train=next;
       this.p[1]=this.goal[1]=100*easeRange(33.35,36.863,next)
     }else if(!this.pin){
       const amp=[.76,.93,.419,.79,1.47][this.point]||0;
       this.train=this.t+amp*Math.sin(this.life*.624)
     }
   }
   if(this.id===4){
     const travel=act?phase11(next)-phase11(this.t):timeDelta*(.7+1.73*easeRange(20,45,this.t));
     this.phase+=travel*this.p[0]*.01
   }
   this.t=next;
   if(act&&(this.scenic?this.trip>=VOYAGE-1e-7:this.t>=this.finish-.00001)){
     if(this.scenic)this.trip=VOYAGE;
     this.action=false;this.point=-1;this.life=0;
     if(this.id===3)this.p[1]=this.goal[1]=100;
     this.activation=true
   }
 }
 frame(){
   const {id,t,p,age,lens,walk,flow,phase,aim}=this;
   const base={id,t,lens:lens.slice(),walk:walk.slice(),clean:true};
   const o={...base,flow,mode:1};
   if(this.scenic){
      // The last eleven seconds arrive on the other shore, in the ocean of 07.
      // Keep the lens registered on the common beacon over the optical join.
      const recenter=easeRange(51.31,52.46,t)*easeRange(53.89,53,t);
      if(recenter>0){
         o.lens=lens.map((x,i)=>x+(lens0[i]-x)*recenter);
         o.walk=walk.map(x=>x*(1-recenter))
      }
      if(t>=53)return {id:0,t:t-76,flow:flow-76,walk:o.walk,lens:o.lens,clean:true};
      if(t>52.46)o.match=260+t;
   }
   if(this.tripod)o.pose=this.tripod.slice();
   if(this.pin){
     if(id===4)o.mouse=[phase-phase11(t),0,0,0];
     if(id===2)o.params=[1,1,1,phase-t];
     return o
   }
   switch(id){
    case 0:{
     const y=p[0]-41,a=p[1]*.01;
     o.params=[y,a,1-easeRange(-30,30,p[2]),0];o.water=this.water;
     if(t>=15.6&&t<22.5)o.walk[1]+=y*.87;
     break;
    }
    case 1:{
     const pitch=Math.log2(p[0]/55)/3;
     o.params=[pitch,p[1]*.01,p[2]*.01,1];o.mouse=[aim[0],aim[1],age,Math.exp(-age*2.28)];
     break;
    }
    case 2:{
     const a=p[0]*.01;
     o.params=[a,p[1]*.01,p[2]*.01,phase-a*t];
     o.mouse=[aim[0],aim[1],age,this.wash];break
    }
    case 3:o.params=[p[0]*.01,p[1]*.01,p[2]*.01,1];o.train=this.train;o.mouse=[0,0,0,this.action?1:0];break;
    case 4:{
      const rate=p[0]*.01;
      o.params=[rate,p[1]*.01,p[2]*.01,0];
      o.mouse=[phase-rate*phase11(t),aim[0],age,Math.exp(-3.02*age)];break
    }
    case 5:o.params=p.map(x=>x*.01).concat([0]);break;
   }
   return o
 }
}
