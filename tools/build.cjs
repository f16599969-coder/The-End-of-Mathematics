/* Node.js 18+ | Builds two self-contained files and a static site. No packages. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const repo='https://github.com/f16599969-coder/The-End-of-Mathematics';
const base='https://f16599969-coder.github.io/The-End-of-Mathematics/';
const src=(...a)=>path.join(root,...a);
const read=f=>fs.readFileSync(src(f));
const load=f=>read(f).toString('utf8').replace(/\r\n/g,'\n');
const save=(file,data)=>{fs.mkdirSync(path.dirname(src(file)),{recursive:true});fs.writeFileSync(src(file),data)};
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const js=(s,n)=>{new vm.Script(s,{filename:n});return s};
const seal=(s,key,v)=>{assert.equal(s.split(key).length,2,'Missing or duplicated '+key);return s.replace(key,()=>v)};
const gallery=(lang,name)=>{
   const pick='src/'+lang+'/gallery/'+name;
   return load(fs.existsSync(src(pick))?pick:'src/zh/gallery/'+name)
};
const sequence=(lang,list)=>list.map(n=>js(n.startsWith('gallery/')?gallery(lang,n.slice(8)+'.js'):load('src/'+n+'.js'),n)).join('\n;\n');
function stage(lang){
 const code=a=>sequence(lang,a);
 let src=code(['engine/atelier','engine/bay','engine/direction','engine/lens','worlds/heirlooms',...Array.from({length:6},(_,k)=>'worlds/'+(7+k)),'gallery/movie','gallery/motion']);
 src=seal(src,"const c=document.createElement('canvas'),h=c.height=","const c=globalThis.document?document.createElement('canvas'):new OffscreenCanvas(1,1),h=c.height=");
 src=seal(src,'eye=[x,y,z],focus=[a,b,c],L=state.L;','eye=[x,y,z],focus=[a,b,c],L=state.L;r+=L[3]||0;');
 src=seal(src,'...camera(cam,state,cam[8]??1)','...camera(state.opt.pose||cam,state,cam[8]??1)');
 src=seal(src,'T:o.t??0,J:j','T:o.time??o.t??0,J:j');
 src=seal(src,'grade=draw(state,layers[0])||room.grade;', 'grade=draw(o.time==null?state:{...state,T:o.t},layers[0])||room.grade;');
 src=require('./optics.cjs')(src,seal);
 const prog=src+'\n;\n'+code(['plans','masonry','glass','aether','fixtures','voyage','port'].map(n=>'gallery/quay/'+n).concat('gallery/booth'));
 if(lang==='zh')return js(prog,'projection.js');
 const ui={'无法启动 WebGL 2，请使用开启硬件加速的 Edge 或 Chrome':'Please enable graphics acceleration in Edge or Chrome for WebGL 2.','着色器':'Shader','离屏渲染尺寸过大':'Offscreen image is too large','帆布材质不可用':'Sail material unavailable','天海回廊':'Waterfront','天海倒悬':'Tides Above','万山共鸣':'Resonance','浮生巨境':'Living Islands','折纸文明':'Paper Metropolis','造日之机':'Sun Foundry','无界之环':'The Other Side'};
 return js(Object.entries(ui).reduce((s,[k,v])=>s.replaceAll(k,v),prog),'projection.en.js');
}
const order=['quay/plans','editions','icons','collection','motion','living','spots','sound','player','main','playback','halls','sheets','route','catalog','notes','camera','record','arcade','keys','control'].map(n=>'gallery/'+n).concat('distribution');
function build(lang,offline){
 const en=lang==='en';
 const sources=stage(lang);
 const runtime=js("'use strict';\nconst offlineEdition="+offline+";\n"+sequence(lang,order),'gallery.js');
 const data=(name,mime)=>offline?'data:'+mime+';base64,'+read(name).toString('base64'):name;
 const items={
    REPOSITORY:repo,
    CONTACT:repo+'/issues/new?template=commercial.md',
    LANG:(offline?base:'')+(en?'index.html':'en.html'),
    VERSION:sha(sources).slice(0,12),
    CSS:gallery(lang,'garden.css')+'\n'+load('src/distribution.css'),
    STAGE:sources,PLAYER:runtime,
    FOYER:data('media/foyer.jpg','image/jpeg'),
    SCORE:offline?read('media/exhibition.m4a').toString('base64'):'',
    EFFECTS:offline?read('media/visit.ogg').toString('base64'):'',
    ATLASES:JSON.stringify(['reel0','reel1','route'].map(n=>data('media/'+n+'.webp','image/webp'))),
    IMAGES:JSON.stringify(Array.from({length:18},(_,i)=>data('media/previews/'+String(i+1).padStart(2,'0')+'.webp','image/webp')))
 };
 let html=gallery(lang,'gallery.html');
 for(const [k,v] of Object.entries(items))html=seal(html,'@@'+k+'@@',v);
 assert(!/@@\w+@@/.test(html)&&!/<\/script/i.test(sources+runtime));
 assert(!/file:\/\/\/|[A-Z]:\\Users\\|localhost:\d+|127\.0\.0\.1/.test(html));
 const file=offline?'dist/The-Other-Side-'+(en?'en':'zh-CN')+'.html':'site/'+(en?'en':'index')+'.html';
 save(file,html);
 console.log(file,Buffer.byteLength(html),sha(html));
}
for(const dir of ['media','prints'])fs.cpSync(src(dir),src('site',dir),{recursive:true});
for(const file of ['LICENSE','CREDITS.md','tools/join-film.py'])save('site/'+path.basename(file),read(file));
save('site/.nojekyll','');
save('dist/join-film.py',read('tools/join-film.py'));
for(const lang of ['zh','en'])for(const offline of [false,true])build(lang,offline);
