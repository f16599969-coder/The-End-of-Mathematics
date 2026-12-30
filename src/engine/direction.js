'use strict';
Atelier.rooms.length=6;
Atelier.direction=(()=>{
const marks=[0,40,85,140,195,260,336],names=['天海倒悬','万山共鸣','浮生巨境','折纸文明','造日之机','无界之环'];
function frame(sec) {
 const a=Atelier.sat, t=Math.max(0,Math.min(335.99999999,sec)),i=marks.findLastIndex(x=>x<=t);
 const start=marks[i],end=marks[i+1],fadeIn=[0,.56,.84,.68,.8,0][i], fadeOut=[.45,.78,.74,.72,0,0][i];
 const v=(fadeIn?a((t-start)/fadeIn):1)*(fadeOut?a((end-t)/fadeOut):1);
 return {id:i,t:t-start,visibility:v*v*(3-2*v)}
}
return {marks,names,frame};
})();