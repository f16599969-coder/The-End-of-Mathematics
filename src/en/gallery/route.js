/* Every point (including the far shore) is projected through the lens of
   print 17. See studio/chart.cjs for a repeatable geometry check. */
'use strict';
const CHART_SPOTS=[[1547.7,535],[1516.5,497.9],[958,402.2],[1306.5,575.3],[844.8,271.2],[638,268.8],[500,308.6],[265.3,496.2],[306.4,760.2],[858,804.5],[871.1,712],[1151.8,564.6],[1368.3,454.6],[1520.8,570.9]];
const SEA_LINE='1546.8,537 1562.2,557.7 1574.9,579.1 1583.4,600.5 1587.2,621.3 1587,641 1583.8,659.2 1578.9,675.8 1572.8,690.7 1565.2,703.7 1555,714.2 1541.2,721.1 1523.7,723.6 1503.6,721.5 1482.2,715.5 1460.5,707.2 1438.2,697.7 1414.3,687.7 1387.7,676.6 1358.1,663.3 1325.7,646.9 1291.5,627 1256.5,603.9 1221.2,578.5 1185.7,552.2 1149.8,525.9 1113.2,500.3 1076.2,475.5 1039.3,451.5 1003.5,428.6 969.5,406.9 937.7,386.9 907.6,369.1 878.5,353.6 849.3,340.4 819.3,329.1 788.5,319.6 757.5,311.6 727.3,305.2 698.7,300.6 672.5,298.1 648.5,297.7 626.3,299.2 605.1,302.5 584.5,307.1 564.2,313.1 544.9,320.3 526.9,329 510.3,339.2 494.7,351.4 479.3,365.7 463.9,382.3 448.5,400.4 433.5,419.1 419.1,437.6 405.6,455.3 392.8,472.7 381,490.3 370.1,509 360.6,529 352.5,550 345.8,571.4 340.3,592.3 335.7,612.5 332.3,632.3 330.7,652.6 332.1,673.9 337.7,696.3 347.9,719.1 362.3,741.1 379.8,760.9 399,778.1 419.5,792.7 441.7,805.1 466.3,815.3 493.6,823 523.1,827.9 554,829.8 585.7,828.9 617.9,825.3 650.8,819.3 684.6,811.1 719.1,801 753.8,789 787.9,775.2 820.3,759.7 850.3,742.2 878,723.1 903.8,702.7 928.9,681.3 954,659.6 979.6,638 1005.9,616.8 1032.2,595.9 1058.2,575.5 1083.2,555.3 1107.5,535.6 1131.4,516.7 1155.5,499.2 1180.3,483.6 1205.8,470.3 1231.3,459.5 1255.9,450.8 1278.8,443.6 1299.4,437.2 1318.1,431.1 1335.7,425.7 1353,421.5 1370.5,419.3 1387.7,419.6 1404.4,422.6 1420.4,427.8 1436.1,434.9 1452.1,443.9 1468.8,454.6 1485.7,467.2 1501.9,481.8 1515.9,498.4 1526.8,516.6 1534.1,535.9 1538.5,556';
const GUIDE_LINES=[
 // label centre, elbow and the floating end of the rule
 [1452,87,1352,130,1552],
 [1770,281,1678,325,1864],
 [1103,200,1017,244,1189],
 [1346,865,1292,811,1439],
 [887,101,810,145,972],
 [628,101,669,145,556],
 [222,238,344,282,115],
 [132,401,169,445,54],
 [141,885,218,825,58],
 [666,954,756,899,577],
 [651,556,734,600,572],
 [1019,883,1072,828,930],
 [1373,227,1431,271,1282],
 [1770,747,1705,687,1862]
];
function chartInk(pick=-1,live=true){
 const travel=live&&!noMotion.matches;
 const link=([[x,y],i])=>{
    const [a,b,e,f,m]=GUIDE_LINES[i];
    const [,t,j]=STATIONS[i],name=['New sun','Red sail','The loop','Eclipse','Whale','Gold','Portal','Black hole','Sky city','Dragon','Dunes','Manta','Paper city','Beacon'][i];
    const mark=timeCode(260+t)+'.'+pad(Math.round(t*100)%100);
    const title=pad(j)+' '+name+', film time '+mark;
    const upper=i===0,back=i>=8,chosen=pick===i;
    const dots=upper?'<g transform="translate(1305 61)">'+
      Array.from({length:32},(_,k)=>'<path transform="rotate('+k*11.25+')" d="M0 -16V-'+(k%4===0?30:k%2?20:24)+'" stroke-width="1.4"/>').join('')+
      '<circle r="11" fill="#ffcf7c"/><circle r="37" stroke-opacity=".37"/></g>':
       '<circle cx="'+x+'" cy="'+y+'" r="9.46" stroke-width="1.65" fill="#0a101bd6"/><circle cx="'+x+'" cy="'+y+'" r="3.6" stroke="none" fill="currentColor"/>';
    const path='M'+(upper?'1308 101':x+' '+y)+'L'+e+' '+f+'H'+m;
    
    const props=live?' role="button" aria-label="'+title+'" tabindex="0" data-do="station" data-key="'+i+'"':'';
    return '<g class="jetty'+(back?' far':'')+(chosen?' active':'')+'"'+props+'>'+
       '<title>'+title+'</title><g fill="none" stroke="currentColor" class="pen">'+
       '<path d="'+path+'" stroke="#010615" stroke-width="3" opacity=".48"/>'+
       '<path d="'+path+'" stroke-width="1.47" opacity=".89" '+(back?'stroke-dasharray="6 4"':'')+' />'+
       '<circle cx="'+m+'" cy="'+f+'" r="2.6" fill="currentColor" stroke="none"/>'+dots+'</g>'+
       '<g transform="translate('+a+' '+b+')">'+
       '<rect x="-100" y="-52" width="200" height="99" rx="13" class="hit"/>'+
       '<text y="-8" text-anchor="middle" class="jetName" style="font-size:28px;letter-spacing:.2px"><tspan class="jetNo" style="font-size:24px">'+pad(j)+'</tspan><tspan dx="12">'+name+'</tspan></text>'+
       '<text class="placeTime" text-anchor="middle" y="33">'+mark+'</text></g>'+
       '<circle cx="'+(upper?1305:x)+'" cy="'+(upper?61:y)+'" r="25" class="target" fill="transparent" stroke="none"/></g>'
 };
 const boat='<path id="wakeGuide" d="M'+SEA_LINE.split(' ').join('L')+'" fill="none"/>';
 const points=SEA_LINE.split(' ');
 const segment=(a,b,shadow=false)=>{
   const line='M'+points.slice(a,b+1).join('L'),d=shadow?' stroke-dasharray="6 8"':'';
   return '<path d="'+line+'" stroke="#1b100c" opacity=".52" stroke-width="4.91"'+d+'/>'+
   '<path d="'+line+'" stroke="#ffdb87" opacity="'+(shadow?.82:1)+'" stroke-width="2.16"'+d+'/>'
 };
 const rise=travel?'<g class="drifter" pointer-events="none">'+[0,1,2,3,4,5].map(i=>'<circle r="'+(6.8-i*.83)+'" fill="#fffbd8" opacity="'+(1-i*.15)+'"><animateMotion begin="'+i*.056+'s" dur="33s" repeatCount="indefinite"><mpath href="#wakeGuide"/></animateMotion></circle>').join('')+'</g>':'';
 const marks=[13,27,48,64,79,92,109].map(i=>{
   const p=SEA_LINE.split(' '),[x,y]=p[i].split(',').map(Number),[a,b]=p[i+1].split(',').map(Number);
   return '<path transform="translate('+x+' '+y+') rotate('+(Math.atan2(b-y,a-x)*180/Math.PI)+')" d="M-12 -7L11 0L-12 7L-6 0Z" fill="#fff3be" stroke="#573715" stroke-width="1"/>'
 }).join('');
 return '<svg class="plateMap" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" aria-label="Route map of the twelve worlds">'+
    '<defs><linearGradient id="topInk" x2="0" y2="1"><stop stop-color="#02040b" stop-opacity=".83"/><stop offset=".31" stop-color="#020414" stop-opacity=".03"/><stop offset=".7" stop-color="#020414" stop-opacity=".08"/><stop offset="1" stop-color="#020610" stop-opacity=".91"/></linearGradient>'+
    '<radialGradient id="inkEdge"><stop offset=".49" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#01040c" stop-opacity=".34"/></radialGradient></defs>'+
    '<rect width="1920" height="1080" fill="url(#topInk)"/><rect width="1920" height="1080" fill="url(#inkEdge)"/>'+
    '<g class="lettering"><path stroke="#efc986" d="M61 57H121" stroke-width="2"/><text x="140" y="64" class="rubric" style="font-size:19px;letter-spacing:2.2px">THE END OF MATHEMATICS II</text>'+
    '<text x="54" y="129" class="seaTitle">Twelve Worlds</text>'+
    '<g class="smallLegend" style="font-size:19px"><text text-anchor="end" x="1860" y="61" class="chartLatin">THE OTHER SIDE</text>'+
    '<text text-anchor="end" x="1860" y="96">04:20  —  05:36</text></g>'+
    '<g class="smallLegend" style="font-size:19px"><path d="M59 964h49" stroke="#faddab" stroke-width="2"/><text x="123" y="971" style="letter-spacing:.4px">Outward</text>'+
    '<path d="M239 964h49" stroke="#bee4ff" stroke-width="2" stroke-dasharray="6 4"/><text x="303" y="971" style="letter-spacing:.4px">Return</text>'+
    '<text x="57" y="1016" style="letter-spacing:.1px">Gallery numbers and film times</text></g>'+
    '<text x="1860" y="973" text-anchor="end" class="chartEnd" style="letter-spacing:.35px">Start at the red sail. Follow the gold line.</text>'+
    '<text x="1860" y="1016" text-anchor="end" class="chartEnd" style="letter-spacing:.35px">At the lighthouse, look up.</text></g>'+
    '<g opacity=".87" pointer-events="none">'+boat+segment(101,120)+segment(93,101,true)+segment(0,93)+marks+'</g>'+rise+
    CHART_SPOTS.map((d,i)=>link([d,i])).join('')+'</svg>'
}
function seaChart(ex){
 const t=ex.lab.t;
 const index=STATIONS.findIndex(x=>Math.abs(x[1]-t)<.012);
 const html='<div class="atlasField" style="background-image:url('+viewImages[16]+')">'+chartInk(index)+'</div>';
 ex.popup('chart','Route map',html,{caption:'Choose a stop',actions:pill('map','Stops','gallery')+pill('voyage','Slow tour <small>02:00</small>','play','',true)});
 $$('#inside [data-do=station]').forEach(b=>b.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){
       e.preventDefault();e.stopPropagation();if(!e.repeat)ex.chosen(+b.dataset.key)
    }
 }))
}
