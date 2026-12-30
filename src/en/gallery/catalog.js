'use strict';
const bookTabs=[['start','First visit'],['hands','Explore'],['keys','Keys'],['media','Files']];
const moves=['Hold the right mouse button and drag up or down to change the wave height. Tap the water to reverse the falls.','Choose Overhead. Tap the sand on the left for low notes or on the right for high ones. You can also play the nine keys on the panel.','Try Eye and Wingspan. Light up the coral and wingtips, then follow the manta as it leaps out of the sea.','Choose Split bridge. Hold the right mouse button and drag sideways. The two banks tilt and the rails meet in midair.','Tap the flywheel to reverse it. Adjust the orbits in Lattice, then switch to Core and ignite the sun.','Press K for the route map. Pick a stop to find the whale, the dragon or the city in the clouds. Press U for the two-minute tour, click to pause and press H to hide labels.'];
const shortKeys=[
 ['N','Start live screening'],['G','Waterfront'],['U','Slow tour of Gallery 12'],['T / K','Waterfront lighting / overhead view. K also opens the map in Gallery 12.'],['0','Home'],['1 – 6','Enter galleries 07–12'],['← →','Previous or next chapter'],['Space','Pause or resume'],['L','Loop playback'],['M','Mute or unmute'],['F','Toggle fullscreen'],['H','Show or hide controls'],['Esc','Back'],['P','Toggle control panel'],['I','Field notes'],['Enter','Trigger gallery action'],['R','Reset gallery'],['W A S D','Move around'],['Q E','Move down or up'],['Z X','Roll the camera'],[', .','Step by one frame. Hold Shift for half a second per step.'],['C','Take a photo or save a view'],['B','Saved views'],['V','Make a clip'],['J','Record 8 seconds of interaction']
];
const guideEntry=(i,h,p)=>'<section class="entry"><small>'+i+'</small><div><h3>'+h+'</h3><p>'+p+'</p></div></section>';
Object.assign(Exhibition.prototype,{
 guide(section='start'){
   if(!bookTabs.some(([id])=>id===section))section='start';
   const nav='<nav class="pages">'+bookTabs.map(([i,title])=>menuButton('hints',title,i,section===i)).join('')+'</nav>';
   let body='';
   if(section==='start'){
      body='<figure class="guidePic" style="background-image:url('+coverArt(0)+')"><div>The Other Side</div><small>THE END OF MATHEMATICS　Ⅱ</small></figure>'+
         guideEntry('01','Board the red sailboat','Put on headphones or turn up your speakers and choose Live screening. Look up as you set sail. Remember the lighthouse in the distance. The journey takes 5 minutes and 36 seconds.')+
         guideEntry('02','Stop anywhere','During a live screening, press Space, then Enter to take control of the camera. Drag to look around and scroll to move closer. Press Esc to return to the same moment.')+
         guideEntry('03','Change the scene','Choose a gallery. Turn the flywheel, ring the bell or bring two seas together. Click the title at the top left to switch galleries. Press I for field notes on how each scene works.')+
         guideEntry('04','Take the long way back','After the screening, press U to retrace the last stretch in two minutes. Press K for the map. Click the view to pause.')+
         '<div class="bottomBtns">'+pill('show','Live screening','play','',true)+pill('arcade','Waterfront','port')+(this.gpuFail?'':pill('voyage','Slow tour','compass'))+'</div>'
   }else if(section==='hands'){
     body='<p class="preface">Drag to look around, scroll to zoom, or hold Shift and drag to pan. On a touchscreen, use two fingers to zoom and pan. Open Controls at the bottom right for more options.</p><div class="handbook">'+GALLERIES.map((r,i)=>
       '<button data-do="chooseHall" data-key="'+i+'"><img src="'+coverArt(i)+'" alt=""><span><strong><small>'+r.no+'</small>'+r.name+'</strong><em>'+moves[i]+'</em></span>'+svg('right')+'</button>').join('')+'</div>'
   }else if(section==='keys'){
      body='<dl class="keys">'+shortKeys.map(([k,txt])=>'<div><dt><kbd>'+k+'</kbd></dt><dd>'+txt+'</dd></div>').join('')+'</dl><p class="note">Use the arrow keys to browse prints. Press Tab to move between buttons and Enter or Space to select.</p>'
   }else{
     body=guideEntry('Ⅰ','Live screening','Your device draws each frame, so you can pause and explore at any moment. Allow a few seconds for the galleries to load. If playback stutters, open Settings and choose Smooth under Live quality.')+
       guideEntry('Ⅱ','Film','Download the 4K film from the GitHub release. Choose Film → Open local MP4 and select the file on your device. The film runs at 3840 × 2160 and 60 frames per second.')+
       guideEntry('Ⅲ','Take the gallery with you','Download the standalone HTML edition to enjoy the live screening, interactive galleries and sound offline. Film files and full-resolution prints are separate. We recommend Microsoft Edge or Chrome on a desktop.')+
       guideEntry('Ⅳ','Save views and clips','Photos and clips stay on your device. No microphone is needed. Saved views are tied to your browser and file location. Video export requires H.264 support, plus AAC for sound.')+
       '<p class="note">The score and effects mix material generated with Sound and CC0 field recordings from Volume I. See the project credits for sources.</p>'+
       '<div class="bottomBtns">'+pill('film','Film','movie','',true)+'</div>'
   }
   this.popup('guide','Visitor guide',nav+body,{caption:'VOLUME II'})
 },
 prints(){
   this.printList=PRINTS.map((p,i)=>i);
   const items=this.printList.map(i=>'<button data-do="printShow" data-key="'+i+'"><span class="art"><img alt="" src="'+viewImages[i]+'" draggable="false"></span><span class="desc"><small>'+formatNo(PRINTS[i].id)+'</small>'+PRINTS[i].title+'</span></button>').join('');
   this.popup('prints','Prints','<div class="plates">'+items+'</div>',{caption:PRINTS.length+' prints · 3840 × 2160'})
 },
 lightbox(i){
   this.pageIndex=i;this.zoomed=false;
   const p=PRINTS[i];
   const controls=iconButton('printView','lens','Actual size')+(!this.gpuFail?iconButton('printPose','hand','Enter scene',i):'')+iconButton('printSave','download','Save print',i);
   const k=this.popup('lightbox',p.title,
      '<div class="blowup" id="blowup"><img id="artwork" data-do="printView" alt="'+p.title+'" src="'+viewImages[i]+'" draggable="false"></div>'+
      '<div class="lightControls">'+iconButton('printStep','left','Previous print','-1')+'<span>'+pad(this.printList.indexOf(i)+1)+' / '+this.printList.length+'</span>'+iconButton('printStep','right','Next print','1')+
      '<s></s><span id="printSize"></span></div>',{caption:NAMES[p.id],actions:controls,back:'prints'});
   const test=new Image();
   this.originalReady=false;
   const set=available=>{
      if(k!==this.sheetId)return;
      this.originalReady=available;
      if(available)$('artwork').src=test.src;
      $('printSize').textContent=available?'3840 × 2160':'Preview'
   };
   test.onload=()=>set(true);test.onerror=()=>set(false);if(!offlineEdition)test.src=fileFor(i);else set(false);
   let start=null,drag=false;
   const view=$('blowup');
   view.onpointerdown=e=>{if(!this.zoomed)return;drag=false;start=[view.scrollLeft,view.scrollTop,e.clientX,e.clientY];e.target.setPointerCapture(e.pointerId)};
   view.onpointermove=e=>{
      if(!start)return;
      const dx=e.clientX-start[2],dy=e.clientY-start[3];
      if(Math.hypot(dx,dy)>5)drag=true;
      view.scrollTo(start[0]-dx,start[1]-dy)
   };
   view.onpointerup=view.onpointercancel=()=>{start=null};
   view.addEventListener('click',e=>{if(drag){e.stopPropagation();drag=false}},true)
 },
 toggleZoom(){
    const wrap=$('blowup');if(!wrap)return;
    this.zoomed=!this.zoomed;wrap.classList.toggle('zoomed',this.zoomed);
    if(this.zoomed)wrap.scrollTo((wrap.scrollWidth-wrap.clientWidth)/2,(wrap.scrollHeight-wrap.clientHeight)/2)
 },
 pagePrint(dir){const list=this.printList;return this.lightbox(list[(list.indexOf(this.pageIndex)+dir+list.length)%list.length])},
 async savePrint(i){
    const x=PRINTS[i];
    if(this.originalReady){
      const a=document.createElement('a');a.href=fileFor(i);a.download=x.name+'.jpg';a.target='_blank';a.rel='noopener';
      document.body.append(a);a.click();a.remove()
    }else if(this.gpuFail){
      const a=document.createElement('a');a.href=viewImages[i];a.download=x.name+' · Preview.webp';a.click();
      toast('Only the preview is available')
    }else{
      return this.outputPrint?.(i)
    }
 },
 visitPrint(i){
   const x=PRINTS[i],l=new Living(x.id);l.takeOver(x.sec-MARKS[x.id],x.lens);
   return this.enter(x.id,l.snapshot())
 }
});
