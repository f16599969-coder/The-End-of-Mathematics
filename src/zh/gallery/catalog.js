'use strict';
const bookTabs=[['start','第一次来'],['hands','互动玩法'],['keys','快捷键'],['media','影片与文件']];
const moves=['按住右键上下拖动，改变浪高。轻点水面，瀑布会停下来再反向流动。','前往「俯瞰」，点沙面左侧敲低音、右侧敲高音。也可以直接按面板上的九个琴键。','试试「眼眸」和「展翼」。点亮珊瑚和翼尖，再跟随巨鲼跃出海面。','选「断桥」，按住右键横拖。两岸的城市会翻转，铁轨在半空中接上。','轻点飞轮让它反转。先在「经纬」调轨道，再切换到「熔心」点亮恒星。','按 K 打开航线全图，点地名找到长鲸、游龙和云中城。按 U 开始两分钟慢速环游，单击画面暂停，按 H 隐藏路标。'];
const shortKeys=[
 ['N','从头全屏连映'],['G','漫游大厅'],['U','第 12 厅慢速环游'],['T / K','大厅昼夜或俯瞰，K 也能打开第 12 厅全图'],['0','回到目录'],['1 – 6','进入第 07 至 12 厅'],['← →','上一章或下一章'],['空格','暂停或继续'],['L','循环放映'],['M','开关声音'],['F','切换全屏'],['H','隐藏或显示界面'],['Esc','退出当前页面'],['P','开关调节面板'],['I','展厅手记'],['Enter','触发当前展厅的动作'],['R','重置本厅'],['W A S D','平移与推进'],['Q E','下降与上升'],['Z X','旋转取景框'],[', .','前后微调，按住 Shift 跳半秒'],['C','拍照与收藏'],['B','我的机位'],['V','制作短片'],['J','记录 8 秒操作']
];
const guideEntry=(i,h,p)=>'<section class="entry"><small>'+i+'</small><div><h3>'+h+'</h3><p>'+p+'</p></div></section>';
Object.assign(Exhibition.prototype,{
 guide(section='start'){
   if(!bookTabs.some(([id])=>id===section))section='start';
   const nav='<nav class="pages">'+bookTabs.map(([i,title])=>menuButton('hints',title,i,section===i)).join('')+'</nav>';
   let body='';
   if(section==='start'){
      body='<figure class="guidePic" style="background-image:url('+coverArt(0)+')"><div>世界的另一面</div><small>THE END OF MATHEMATICS　Ⅱ</small></figure>'+
         guideEntry('01','先登上红帆船','戴上耳机或打开音箱，点「全屏连映」。开场时看看头顶，记住远处的灯塔。片长 5 分 36 秒。')+
         guideEntry('02','喜欢哪个画面，就停在那里','在实时连映中按空格，再点「接管镜头」。拖动可以环顾，滚轮可以靠近。按 Esc 回到刚才的放映位置。')+
         guideEntry('03','亲手改变这个世界','点展厅封面，试着转动飞轮、敲响铜钟、让两片海碰在一起。想看原理，点左上角的展厅名换厅，按 I 打开展厅手记。')+
         guideEntry('04','第二次看，慢一点','看完正片，按 U 用两分钟重走最后一段路。途中按 K 打开全图。想让风景停下来，单击画面就好。')+
         '<div class="bottomBtns">'+pill('show','全屏连映','play','',true)+pill('arcade','漫游大厅','port')+(this.gpuFail?'':pill('voyage','慢速环游','compass'))+'</div>'
   }else if(section==='hands'){
     body='<p class="preface">左键拖动旋转，滚轮靠近。按住 Shift 拖动平移。触控屏可以双指缩放和平移。点右下方「调节」能找到每一项控制。</p><div class="handbook">'+GALLERIES.map((r,i)=>
       '<button data-do="chooseHall" data-key="'+i+'"><img src="'+coverArt(i)+'" alt=""><span><strong><small>'+r.no+'</small>'+r.name+'</strong><em>'+moves[i]+'</em></span>'+svg('right')+'</button>').join('')+'</div>'
   }else if(section==='keys'){
      body='<dl class="keys">'+shortKeys.map(([k,txt])=>'<div><dt><kbd>'+k+'</kbd></dt><dd>'+txt+'</dd></div>').join('')+'</dl><p class="note">在壁纸大图中按左右方向键换图。按 Tab 可以在按钮间移动，按 Enter 或空格确认。</p>'
   }else{
     body=guideEntry('Ⅰ','全屏连映','电脑在本地绘制每一帧，可随时停下取景。第一次打开时需要几秒钟准备展厅。如果卡顿，点齿轮，在「实时画质」里选「流畅」。')+
       guideEntry('Ⅱ','观看影片','从 GitHub 下载并合并 4K 影片。点「观看影片」，选择「打开本地 MP4」，再选中合并后的文件。影片为 3840 × 2160，每秒 60 帧。')+
       guideEntry('Ⅲ','带走这座展馆','下载独立 HTML 文件，就能离线使用第二卷的实时连映、互动和声音。4K 影片和壁纸原图单独下载。建议用桌面版 Microsoft Edge 或 Chrome。')+
       guideEntry('Ⅳ','保存机位和短片','拍照和录制都在本机完成，无需麦克风。收藏跟随当前浏览器和文件位置。自制短片使用浏览器的 H.264 编码器，声音导出还需要 AAC 编码支持。')+
       '<p class="note">配乐与音效由本作制作及混音，使用 Sound 生成素材和第一卷收录的 CC0 环境录音。声音来源见项目内的 CREDITS.md。</p>'+
       '<div class="bottomBtns">'+pill('film','观看影片','movie','',true)+'</div>'
   }
   this.popup('guide','观展指南',nav+body,{caption:'VISITOR GUIDE'})
 },
 prints(){
   this.printList=PRINTS.map((p,i)=>i);
   const items=this.printList.map(i=>'<button data-do="printShow" data-key="'+i+'"><span class="art"><img alt="" src="'+viewImages[i]+'" draggable="false"></span><span class="desc"><small>'+formatNo(PRINTS[i].id)+'</small>'+PRINTS[i].title+'</span></button>').join('');
   this.popup('prints','壁纸馆','<div class="plates">'+items+'</div>',{caption:PRINTS.length+' 幅　·　3840 × 2160'})
 },
 lightbox(i){
   this.pageIndex=i;this.zoomed=false;
   const p=PRINTS[i];
   const controls=iconButton('printView','lens','原尺寸')+(!this.gpuFail?iconButton('printPose','hand','进入这幅画面',i):'')+iconButton('printSave','download','保存壁纸',i);
   const k=this.popup('lightbox',p.title,
      '<div class="blowup" id="blowup"><img id="artwork" data-do="printView" alt="'+p.title+'" src="'+viewImages[i]+'" draggable="false"></div>'+
      '<div class="lightControls">'+iconButton('printStep','left','上一幅','-1')+'<span>'+pad(this.printList.indexOf(i)+1)+' / '+this.printList.length+'</span>'+iconButton('printStep','right','下一幅','1')+
      '<s></s><span id="printSize"></span></div>',{caption:NAMES[p.id],actions:controls,back:'prints'});
   const test=new Image();
   this.originalReady=false;
   const set=available=>{
      if(k!==this.sheetId)return;
      this.originalReady=available;
      if(available)$('artwork').src=test.src;
      $('printSize').textContent=available?'3840 × 2160':'内置预览'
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
      const a=document.createElement('a');a.href=viewImages[i];a.download=x.name+' · 预览.webp';a.click();
      toast('当前只有内置预览')
    }else{
      return this.outputPrint?.(i)
    }
 },
 visitPrint(i){
   const x=PRINTS[i],l=new Living(x.id);l.takeOver(x.sec-MARKS[x.id],x.lens);
   return this.enter(x.id,l.snapshot())
 }
});
