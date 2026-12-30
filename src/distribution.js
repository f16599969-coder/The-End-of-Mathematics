/* Public screenings use a visitor-selected MP4 or a Blob made of the eight
   original byte ranges. The browser keeps the selected files on this device. */
(() => {
 const en=document.documentElement.lang==='en';
 const t=(cn,us)=>en?us:cn;
 const base='The-Other-Side-4K60.mp4';
 const stride=820302348, total=6562418783;
 const names=Array.from({length:8},(_,j)=>base+'.00'+(j+1));
 const release='https://github.com/f16599969-coder/The-End-of-Mathematics/releases';
 const tag='v1.0.0';
 const repo='https://github.com/f16599969-coder/The-End-of-Mathematics';
 const offlineLink=release+'/download/'+tag+'/The-Other-Side-'+(en?'en':'zh-CN')+'.html';
 const anchor=(href,label,cls='')=>'<a class="'+cls+'" href="'+href+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
 const acceptFiles=files=>{
    if(files.length===1&&/\.mp4$/i.test(files[0].name)){
       if(!files[0].size)throw Error(t('文件为空。','This file is empty.'));
       return files[0]
    }
    if(files.length!==8)throw Error(t('请一次选中 001 到 008 共八个分卷，或选择一个完整 MP4。','Select all eight parts together, or choose a single complete MP4.'));
    const parts=names.map((name,i)=>{
      const file=files.find(f=>f.name===name);
      if(!file||file.size!==(i===7?total-7*stride:stride))throw Error(t('请检查文件的名称和大小。','Check the file name and size. ')+name);
      return file
    });
    return new Blob(parts,{type:'video/mp4'})
 };
 Object.assign(Exhibition.prototype,{
   forgetFilm(){
     const video=this.features[1];
     if(video.dataset.film)URL.revokeObjectURL(video.dataset.film);
     video.dataset.film='';
     video.removeAttribute('src');video.load();
     this.joined=false
   },
   offerFilm(start=0,full=true,play=true,bad=false){
     const loaded=this.features[1].dataset.film;
     const links=names.map((name,i)=>anchor(release+'/download/'+tag+'/'+name,'00'+(i+1),'part')).join('');
     const playNow=this.gpuFail?'':pill('watchNow',t('直接看实时版','Watch live'),'play','',true);
     const replay=loaded?pill('reopen',t('播放已选影片','Play selected film'),'play'):'';
     const open=pill('selectFilm',t('打开本地 MP4','Open local MP4'),'movie','',!!this.gpuFail);
     const save=loaded&&this.joined?'<a class="pill" download="'+base+'" href="'+loaded+'">'+svg('download')+t('保存完整 MP4','Save MP4')+'</a>':'';
     const msg=t('全屏连映直接由显卡生成，无需下载影片。','Your GPU can render the entire live screening without a film download.');
     const info=t('下载下面八个分卷，保留文件名。点「打开本地 MP4」，一次选中全部八个文件即可播放。也可以选已合并的 MP4。','Download all eight parts and keep their names. Choose Open local MP4 and select the eight files together, or pick an assembled MP4.');
     const how=t('文件只在本机打开。播完回到这里可以另存完整影片。','Files stay on your device. Return here after playback to save the assembled film.');
     const author=t('非商业使用免费。商业用途请先取得书面授权。','Free for noncommercial use. Obtain written permission before any commercial use.');
     this.popup('filmFiles',t('观看影片','Film'),'<p class="preface">'+(this.gpuFail?escaped(this.gpuFail):msg)+'</p>'+
        '<div class="bottomBtns">'+playNow+open+replay+save+'<input type="file" id="localMovie" multiple hidden></div>'+
        '<p class="note" id="fileTrouble" role="status">'+(bad?t('无法播放这个文件。请检查分卷是否完整，或使用支持 H.264 的本地播放器。','Playback failed. Check the files or use a local player that supports H.264.'):'')+'</p>'+
        '<div class="takeHome"><h3>'+t('下载 4K 原片','Download the 4K master')+' <small>6.56 GB</small></h3><p>'+info+'</p><div class="parts">'+links+'</div>'+
        '<p class="note">'+how+'</p></div>'+
        '<div class="filmLinks">'+anchor(offlineLink,t('离线展馆','Offline gallery'))+anchor(release+'/tag/'+tag,t('全部下载','All downloads'))+anchor(repo+'/blob/main/LICENSE',t('使用许可','License'))+anchor(repo+'/issues/new?template=commercial.md',t('联系作者','Contact author'))+anchor(repo+'/blob/main/CREDITS.md',t('鸣谢','Credits'))+'</div><p class="note">'+author+'</p>',
        {caption:'3840 × 2160　/　60 FPS　/　05:36'});
     const picker=$('localMovie');
     this.handlers.watchNow=()=>this.projection(start,full,play);
     this.handlers.selectFilm=()=>picker.click();
     this.handlers.reopen=()=>this.cinema(1,start,full,play);
     picker.addEventListener('change',()=>{
        if(!picker.files.length)return;
        try{
          const movie=acceptFiles([...picker.files]);
          const url=URL.createObjectURL(movie);
          this.forgetFilm();this.joined=picker.files.length===8;
          this.features[1].dataset.film=url;
          this.cinema(1,start,full,play)
        }catch(e){$('fileTrouble').textContent=e.message;picker.value=''}
     })
   }
 });
 window.addEventListener('DOMContentLoaded',()=>{
    const a=window.gallery;
    if(!a)return;
    a.handlers.licensing=()=>{
       const blurb=t('欢迎个人欣赏、学习和非商业分享。分享时请保留作者署名、项目链接、许可及第三方声明，修改版请标注改动。','You are welcome to explore, study and share the work for noncommercial purposes. Keep the author credit, project link, license and third-party notices. Mark any changes.');
       const terms=t('收费展映、商业展览、广告、变现视频及其他商业用途，请先联系作者并取得明确书面授权。','For ticketed screenings, commercial exhibitions, advertising, monetized videos or any other commercial use, contact the author for written permission first.');
       const notice=t('申请将公开显示。请勿填写个人联系方式、报价和保密资料。提交申请不等于获得许可。','Requests are public. Omit private contact details, prices and confidential information. A request does not grant permission.');
       a.popup('filmFiles',t('使用与商业授权','Use and licensing'),'<p class="preface">'+blurb+'</p><div class="takeHome"><p>'+terms+'</p><div class="bottomBtns">'+anchor(repo+'/issues/new?template=commercial.md',t('联系作者','Contact author'),'pill bright')+anchor(repo+'/blob/main/LICENSE',t('许可全文','Read the license'),'pill')+'</div><p class="note">'+notice+'</p></div><div class="filmLinks">'+anchor(repo,'GitHub')+anchor(repo+'/blob/main/CREDITS.md',t('制作与素材来源','Credits'))+anchor(offlineLink,t('下载离线展馆','Download offline gallery'))+'</div>',{caption:'© 2026 f16599969-coder'});
    };
    a.handlers.film=()=>a.offerFilm(a.mode==='home'?0:a.relative);
 },{once:true});
})();