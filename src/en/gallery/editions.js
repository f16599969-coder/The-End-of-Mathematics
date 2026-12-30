/* Print negatives, encoded as camera instructions so the gallery stays portable. */
const PRINTS=[
 ['Wind from Above',11.231],['Light Against the Tide',18.631],['Where Tides Meet',35.19],
 ['Above the Black Sand',61.28],['Valley of Molten Gold',69.473],['The Shape of an Echo',76.882],
 ['A Forest on Its Back',87.45],['Migration',114.34],['Daybreak',134.725],
 ['Paper City Express',153.758,[-.017,.045,1.024]],['The Clock Tower and the Station',164.53,[.023,.047,1.174]],['Across the Ravine',182.16,[.104,.226,1.394]],
 ['The Silent Engine',216.93],['A Sphere of Light',227.55],['Stellar Nursery',250.89,[0,.017,1.093]],
 ['Where the Horizon Bends',277.97],['The Other Side',290.644,[0,0,1.067]],['A Whale in the Clouds',300.625]
].map(([title,sec,view],i)=>{
 const id=Math.floor(i/3),name=String(id+7).padStart(2,'0')+' · '+title;
 return {title,sec,id,name,...(view?{lens:[...view,0]}:{})};
});
const CURATED=[0,5,7,9,14,16];
