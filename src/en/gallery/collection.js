/* Six chapters and the positions that are safe to leave running as living displays. */
'use strict';
const MARKS=[0,40,85,140,195,260,336];
const LIMIT=MARKS.at(-1),NAMES=['Tides Above','Resonance','Living Islands','Paper Metropolis','Sun Foundry','The Other Side'];
const BEFORE=['The Infinite','Stardust','Beyond Space','Liquid Gold','Strange Attractors','Order & Ruin'];
const BOUNDS=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const formatNo=i=>String(i+7).padStart(2,'0');
const pad=n=>String(n).padStart(2,'0');
const timeCode=t=>pad(Math.floor(Math.max(0,t)/60))+':'+pad(Math.floor(Math.max(0,t)%60));
const inHall=t=>BOUNDS(MARKS.findLastIndex(s=>t>=s),0,5);
const lens0=[0,0,1,0],walk0=[0,0,0],GALLERIES=[
 {
  en:'Tides Above',motif:'Tide',icon:'water',idea:'Overlapping waves',tex:'y = Σ Aᵢ sin(kᵢx − ωᵢt + φᵢ)',
  line:'Look up. A lighthouse beam sweeps across the seabed overhead.',
  note:'When the crests of two waves meet, the water rises higher. Here the same waves travel across two seas, one upside down above the other.',
  try:'Bring the seas closer together and raise the waves. Tap the water to stop the falls, then watch them flow uphill.',
  cue:'Tap the sea to reverse gravity',act:'Raise a wave',pointer:'Flip gravity',accent:'#9fe3dd',
  slides:[['Sea gap',29,56,.1,'m'],['Wave height',0,100,1,'%'],['Gravity',-100,100,1,'g']],
  init:[41,0,100],points:[['Red sail',11.92,[0,.04,1.025]],['Lighthouse',19.24],['Falls',14.98,[.46,.208,.93]],['Crest',33.84,[0,.094,1.16]]],
  part:[26.64,38.7],speed:6.6,zoom:[.35,2.18],page:'One small boat between two seas.'
 },
 {
  en:'Resonance',motif:'Sound',icon:'bell',idea:'Chladni patterns',tex:'ψ = cos(mx) cos(ny) − cos(nx) cos(my)',
  line:'The bell falls silent. The sand keeps the shape of its sound.',
  note:'Scatter sand on a metal plate and make it vibrate. The grains bounce away from the parts that shake most and gather along the lines that barely move. Change the pitch and the pattern can change too.',
  try:'Tap the sand in different places. High and low notes raise different peaks. Switch to Overhead to see the symmetry.',
  cue:'Tap the sand. Low notes left, high notes right.',act:'Ring the bell',pointer:'Tap the sand',accent:'#ffc689',
  slides:[['Pitch',55,440,1,'Hz'],['Amplitude',0,115,1,'%'],['Lift',0,100,1,'%']],
  init:[165,78,86],points:[['Floating sand',37.47,[0,.045,1.12]],['Overhead',18.77,[0,0,1.05]],['Valley',27.62],['Up close',11.52]],
  part:[30.16,43.73],speed:4.8,zoom:[.23,2.5],page:'A sound grows into a mountain.'
 },
 {
  en:'Living Islands',motif:'Wing',icon:'wings',idea:'Traveling waves',tex:'u(s,t) = A(s) sin(ks − ωt)',
  line:'Swim past the forest and you will see its wings.',
  note:'The wing lifts first at the shoulder. Each section rises a little later than the one before. Together, those tiny delays send a wave all the way to the tip.',
  try:'Slow the wingbeats and watch the edge of the wing. Switch to Migration, increase the group size and look for islands rising in the distance.',
  cue:'Tap to light the forest on its back',act:'Breach',pointer:'Glow',accent:'#8ceadd',
  slides:[['Wingbeat',0,210,1,'rate'],['Glow',0,300,1,'%'],['Group size',0,200,1,'%']],
  init:[100,116,100],points:[['Wingspan',25.12,[.077,.068,1.235]],['Forest',3.84],['Eye',19.88,[0,0,1.05]],['Migration',34.61],['Surfacing',47.95]],
  part:[41.02,54.22],speed:4.46,zoom:[.29,2.19],page:'The island wakes and carries the forest with it.'
 },
 {
  en:'Paper Metropolis',motif:'Fold',icon:'paper',idea:'Folding along a crease',tex:'p′ = a + R(θ) (p − a)',
  line:'This city was once as flat as a train ticket.',
  note:'Hold a sheet of paper at both ends. Fold it along a crease and two points a valley apart can touch. The bridges and rooftops in this city turn on hidden folds like that one.',
  try:'Choose Split bridge and drag sideways with the right mouse button to join the rails. Slide Buildings down to zero to fold the clock tower back into the paper.',
  cue:'Right-drag sideways to fold the valley',act:'Send the train',pointer:'Fold valley',accent:'#ffd1a7',
  slides:[['Buildings',0,100,1,'%'],['Bridge',0,100,1,'%'],['Terrain',0,100,1,'%']],
  init:[100,62,100],points:[['Train',13.754,[-.031,.064,1.08]],['Clock tower',24.36,[.028,.03,1.15]],['Split bridge',35.39,[.13,.163,1.18]],['Viaduct',42.03,[.091,.223,1.428]],['City',48.31,[0,.16,1.03]]],
  part:[30.73,44.26],speed:3.4,zoom:[.32,2.09],page:'A sheet of paper carries a train across a ravine.'
 },
 {
  en:'Sun Foundry',motif:'Sun',icon:'sun',idea:'Spinning rings',tex:'p(t) = R₁(t) R₂(t) R₃(t) p₀',
  line:'Weave a sphere of light, then kindle a sun.',
  note:'Set a spinning ring inside another ring that turns on a different axis. A single point of light on the inner ring traces a winding path through space. Thousands of these paths form a glowing sphere.',
  try:'Set the spin speed below zero to reverse the rings. Adjust the orbits in Lattice, then return to Core and ignite the sun.',
  cue:'Tap to reverse the flywheel',act:'Ignite the sun',pointer:'Reverse spin',accent:'#ffc079',
  slides:[['Spin speed',-200,200,1,'rate'],['Orbits',6,246,1,'%'],['Energy',6,205,1,'%']],
  init:[64,100,100],points:[['Core',42.58,[-.035,.03,1.23]],['Gears',21.6],['Lattice',37.05,[.01,0,1.1]],['Prominence',59.2,[0,.013,1.04]]],
  part:[50.9,64.62],speed:3.6,zoom:[.32,2.38],page:'Watch countless orbits weave a star.'
 },
 {
  en:'The Other Side',motif:'Loop',icon:'infinity',idea:'Möbius strip',tex:'r = R + v cos(u/2)     z = v sin(u/2)',
  line:'Follow this path and you can walk into the sky above you.',
  note:'Give a strip of paper a half twist and tape the ends together. Draw along the middle. After one lap your pen is on the other side of the starting mark. After two, it touches the mark again.',
  try:'Follow the gold line. When you reach the white lighthouse, look up. Pause along the way to spot scenes from the first eleven galleries.',
  cue:'U for Slow tour · Tap for the next stop',act:'Fly the twist',pointer:'Follow loop',accent:'#bfcfff',
  slides:[['Route',0,208,1,'%'],['Starlight',0,210,1,'%'],['Clouds',0,174,1,'%']],
  init:[111,100,100],points:[['Panorama',30.644,[0,0,1.113]],['Red sail',9.38],['Coast',17.89],['Lighthouse',51.14]],
  part:[35.3,52.975],speed:5.1,zoom:[.151,2.27],page:'One path through twelve worlds.'
 }
].map((r,id)=>({...r,id,name:NAMES[id],no:formatNo(id),start:MARKS[id],duration:MARKS[id+1]-MARKS[id]}));
const STATIONS=[
 ['New sun',.18,11],['Sailboat',9.27,7],['Panorama',30.644,12],['Eclipse',38.371,1],['Whale',40.625,2],['Liquid gold',41.543,4],
 ['Portal',42.223,3],['Black hole',43.436,5],['Sky city',45.143,6],['Dragon',46.917,2],['Singing sand',47.07,8,[-2.20604,-17.449697,-0.580297,-13.330493,-16.40548,9.56839,54,2.687294]],['Manta',48.044,9],['Paper city',48.962,10],['White tower',51.16,7]
];
/* The slower voyage travels the same continuous 3D path. The first column
   is time in the exhibition, the second is the local film clock. Positive
   harmonic tangents give continuous velocity without passing a landmark twice. */
const FERRY=[
 [0,.031],[7.71,8.02],[11.14,10.63],[28.38,29.938],[32.09,32.21],
 [36.86,36.041],[42.17,38.386],[45.43,39.624],[52.22,40.629],
 [56.05,41.558],[60.8,42.276],[62.48,42.72],[66.96,43.428],
 [71.29,44.101],[76.37,45.156],[79.52,45.804],[83.32,46.777],
 [87.68,47.21],[92.18,48.039],[95.21,48.41],[99.4,48.955],
 [102.62,49.639],[105.87,51.18],[108.12,52.365],[109.03,53.029],
 [115.61,59.33],[120,64.31]
];
const VOYAGE=FERRY.at(-1)[0];
function ferryTime(s){
 const i=BOUNDS(FERRY.findLastIndex(p=>p[0]<=s),0,FERRY.length-2);
 const [x,a]=FERRY[i],[y,b]=FERRY[i+1],h=y-x;
 const speed=j=>{const u=FERRY[j],v=FERRY[j+1];return (v[1]-u[1])/(v[0]-u[0])};
 const tangent=j=>{
   if(j===0)return speed(0);
   if(j===FERRY.length-1)return speed(j-1);
   const p=FERRY[j][0]-FERRY[j-1][0],q=FERRY[j+1][0]-FERRY[j][0];
   return 3*(p+q)/((2*q+p)/speed(j-1)+(2*p+q)/speed(j))
 };
 const u=BOUNDS((s-x)/h),v=1-u;
 return a+(b-a)*u*u*(1+2*v)+h*u*v*(v*tangent(i)-u*tangent(i+1))
}
// Each label belongs to a place, independent of render rate and input method.
// The chapter number is deliberately different from itinerary order.
const LANDINGS=[
 [0,5.4,0,'First light','Whose sail will catch the first ray?'],
 [6.11,14.76,1,'A tiny red sail','Recognize that boat? We were on board at the start.'],
 [15.02,22.94,2,'The horizon bends','Follow the coastline. It curves all the way into the sky.'],
 [23.53,32.42,2,'The Other Side','Give a paper strip a half twist and join the ends.'],
 [32.99,38.43,2,'Follow the gold line','Skim over the water and see where it leads.'],
 [38.93,45.71,3,'Eclipse','Look inside the walls on either bank for a smaller copy of the city.'],
 [46.84,53.56,4,'Whale','Look up. A whale is swimming over the mountains.'],
 [53.66,57.35,5,'Liquid gold','Drops of gold hang over the sea.'],
 [57.54,62.82,6,'Dimensional gate','Look ahead for a gate inside a gate inside a gate.'],
 [63.13,70.61,7,'Black hole','Light from behind bends around the dark center to form a ring.'],
 [71.51,79.83,8,'Sky city','A castle floats above the valley. See the lights underneath?'],
 [80.05,84.66,9,'Dragon','A dragon peeks out of the stardust.'],
 [84.76,88.38,10,'Singing sand','Listen. The dunes are singing again.'],
 [88.51,94.37,11,'Manta','The breathing forest has taken flight.'],
 [94.52,102.89,12,'Paper city','The red train made it here too.'],
 [103.16,111.86,13,'The white lighthouse','We made it. Now look up from the lighthouse.'],
 [112.49,120.48,1,'Where we began','The sea above us and the sea below are one.']
];
function labelValue(v,kind){
 if(kind==='rate')return (v/100).toFixed(2)+'×';
 if(kind==='g')return v===0?'Zero g':(v<0?'↑ ':'↓ ')+(Math.abs(v)/100).toFixed(2)+' g';
 if(kind==='Hz')return Math.round(v)+' Hz';
 if(kind==='m')return v.toFixed(1)+' m';
 return Math.round(v)+'%';
}
function phase11(t){
 const step=(x,y)=>{let d=y-x,z=BOUNDS((t-x)/d);return d*z*z*z*(1-z*.5)+Math.max(0,t-y)};
 if(t>54.036&&t<56.975)t-=step(54.036,54.492)-step(55.022,55.268)-.881*easeRange(55.268,56.975,t);
 return step(1.8,4.1)+.66*step(23,33)+1.92*step(33,43)+2.1*step(43,51)-4.2*step(54,61)
}
