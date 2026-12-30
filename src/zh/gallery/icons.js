'use strict';
const icons={
 port:'M4 21v-9C4 6 10 3 12 2c2 1 8 4 8 10v9M7.5 21v-9c0-3.3 3-5.5 4.5-6.4 1.5.9 4.5 3.1 4.5 6.4v9M2 21h20M12 10v5m-2.2-2.5h4.4',
 moon:'M20.9 14.6A9.3 9.3 0 0 1 9 2.7a9.57 9.57 0 1 0 11.9 11.9ZM16.8 2.8v5.8M14 5.7h5.6M21 9.5v2.6M19.7 10.8h2.6',
 chart:'<path d="M3 7 12 2l9 5v10l-9 5-9-5Zm0 0 9 5 9-5M12 12v10M7.5 4.5l9 5m-9 0 9-5"/>',
 left:'M14.8 5.5 8 12l6.8 6.5',
 sound:'<path d="M2.5 10v4m4.75-8v12M12 2v20m4.75-15v10m4.75-7v4" stroke-width="1.9"/>',
 silent:'<path d="M2 10v4M6.5 6v12M11 3v18M16 9l6 6m0-6-6 6"/>',
 guide:'<circle cx="12" cy="12" r="9"/><path d="M12 10.7v6.2m0-10v.6" stroke-width="2"/>',
 full:'M3.3 9V3.6H9m6 0h5.7V9m0 6v5.4H15m-6 0H3.3V15',
 fit:'M8.5 3v5.5H3m18 0h-5.5V3m0 18v-5.5H21m-18 0h5.5V21',
 close:'M5 5l14 14m0-14L5 19',plus:'M3 12h18M12 3v18',minus:'M4 12h16',
 gallery:'<rect x="2.6" y="4.5" width="18.8" height="15" rx="2"/><circle cx="15.7" cy="9.1" r="1.8"/><path d="M3.1 16.3 8.5 11l8.7 8.3M15 17l2.7-2.9 3.5 3.2"/>',
 movie:'<rect x="2.3" y="4.5" width="19.4" height="15" rx="2.4"/><path d="M10 9l4.8 3-4.8 3Z" fill="currentColor"/>',
 play:'<path d="M6 4.9Q6 3.3 7.8 4.1L19 11.3Q20 12 19 12.7L7.8 19.9Q6 20.7 6 19.1Z" fill="currentColor" stroke-width=".6"/>',
 pause:'<path stroke-width="3.6" d="M8 5v14M16 5v14"/>',
 replay:'<path d="M4 12a8 8 0 1 0 2.5-5.8L4 9M3.4 3v6H9"/><path d="M11 9l4.6 3-4.6 3Z" fill="currentColor"/>',
 double:'<rect x="2.7" y="6.7" width="15.5" height="12.6" rx="1.9"/><path d="M6.2 3.4h13.1c1.4 0 2 .6 2 2V16M9.1 10.8 13 13l-3.9 2.2Z"/>',
 bookmark:'M6.7 3.5h10.6q1.4 0 1.4 1.4V21L12 16.7 5.3 21V4.9q0-1.4 1.4-1.4Z',
 lens:'M9 3.5H3V9m12-5.5h6V9m0 6v5.5h-6m-6 0H3V15m5-3a4 4 0 1 0 8 0 4 4 0 0 0-8 0',
 camera:'<path d="M4 6.6h3.3l1.8-2.7h5.8l1.9 2.7H20q1.8 0 1.8 2v9.3q0 1.9-1.8 1.9H4q-1.9 0-1.9-1.9V8.6q0-2 1.9-2Z"/><circle cx="12" cy="13" r="4"/>',
 clip:'<rect x="2.4" y="5.4" width="13.6" height="13.2" rx="2.6"/><path d="M16 10l5.5-3v10L16 14"/>',
 right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',
 back:'M20 12H4m7-7-7 7 7 7',forward:'M4 12h16m-7-7 7 7-7 7',
 check:'M4 12l5 5L20 6',
 next:'<path d="M5.5 5l10 7-10 7Z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5v14" stroke-width="2.1"/>',
 prev:'<path d="M18.5 5l-10 7 10 7Z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5v14" stroke-width="2.1"/>',
 reset:'M4.6 12a7.5 7.5 0 1 0 2-5.4L4 9M3.4 3v6H9',
 tune:'<path d="M3 5h3m4 0h11M3 12h10m4 0h4M3 19h5m4 0h9"/><circle cx="8" cy="5" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="19" r="2"/>',
 repeat:'M3 11v-1q0-4 4-4h13M16.8 3l3.5 3-3.5 3M21 13v1q0 4-4 4H4M7.2 21l-3.5-3 3.5-3',
 gear:'<circle cx="12" cy="12" r="3.3"/><path d="M10 2.4h4l.5 2 2.3 1.3 2-.5 2 3.4-1.4 1.7v3.3l1.4 1.8-2 3.4-2-.5-2.3 1.3-.5 2h-4l-.5-2-2.3-1.3-2 .5-2-3.4 1.4-1.8v-3.3L3.2 8.6l2-3.4 2 .5 2.3-1.3Z"/>',
 hand:'M8 13V4.2a1.55 1.55 0 0 1 3.1 0v6.3-3.9a1.55 1.55 0 0 1 3.1 0v4.1-2.5a1.55 1.55 0 0 1 3.1 0v3.2-1a1.55 1.55 0 0 1 3.1 0v4.8q0 6.3-6.5 6.3h-.6q-3.7 0-6-2.9l-3.7-5a1.7 1.7 0 0 1 2.5-2.2L8 13',
 download:'M12 3v12m-5-5 5 5 5-5M3.5 15v3q0 2.5 2.5 2.5h12q2.5 0 2.5-2.5v-3',
 clear:'M3 3l18 18M9.4 5.5Q17 3.4 22 12l-2 2.6M16.3 17.3Q8.2 21.6 2 12q1.7-2.7 4.2-4.4M9 10.6a3.4 3.4 0 0 0 4.4 4.4',
 book:'M2.7 4.6q4.7-1.6 9.3 1.6 4.6-3.2 9.3-1.6v14q-4.7-1.6-9.3 1.6-4.6-3.2-9.3-1.6Zm9.3 1.6v14',
 infinity:'M12 12Q6.5 3.5 3.5 9A5 5 0 0 0 4 16Q7 19.7 12 12T20.3 9A5 5 0 0 1 20 16Q17 19.7 12 12',
 water:'M2 11q2 3 5 0t5 0 5 0 5 0M2 17q2 3 5 0t5 0 5 0 5 0M2 5q2 3 5 0t5 0 5 0 5 0',
 sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1.8v2.6m0 15.2v2.6m-10.2-10.2h2.6m15.2 0h2.6M4.8 4.8l1.8 1.8m10.8 10.8 1.8 1.8m0-14.4-1.8 1.8M6.6 17.4l-1.8 1.8"/>',
 wings:'M12 11Q9 6 2 6q4 4 5 8 2 3 5 3 3 0 5-3 1-4 5-8-7 0-10 5Zm0 6v5',
 bell:'M10.2 4a5.5 5.5 0 0 0-4 5l-.5 4-2.5 3.5h17.6L18.3 13l-.5-4a5.5 5.5 0 0 0-4-5L13 2h-2ZM10 20q2 2 4 0',
 paper:'M2 11l20-8-6.5 18-4.3-7-5.2 2.3L9 12Zm7 1L22 3l-10.8 11',
 compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.4 7.6-2.9 5.9-5.9 2.9 2.9-5.9Z"/>',
 spark:'M12 1l2.3 8.7L23 12l-8.7 2.3L12 23l-2.3-8.7L1 12l8.7-2.3ZM5.4 1.2v4.6M3.1 3.5h4.6'
};
function svg(t){
 const d=icons[t]||icons.spark;
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.62" stroke-linecap="round" stroke-linejoin="round">'+(d.startsWith('<')?d:'<path d="'+d+'"/>')+'</svg>'
}
function rosette(){
 return '<svg viewBox="-46 -46 92 92" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.08">'+
 Array.from({length:16},(_,i)=>'<ellipse rx="41.5" ry="21.4" transform="rotate('+i*11.25+')"/>').join('')+
 '<circle r="3.2" fill="currentColor" stroke="none"/></svg>'
}