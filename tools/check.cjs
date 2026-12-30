/* Run after node tools/build.cjs. Requires only Node.js. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const bytes=p=>fs.readFileSync(path.join(root,p));
const text=p=>bytes(p).toString('utf8');
const digest=p=>crypto.createHash('sha256').update(bytes(p)).digest('hex');
const prints=fs.readdirSync(path.join(root,'prints'));
assert.equal(prints.length,20);
for(const file of prints)assert.equal(digest('prints/'+file),digest('site/prints/'+file));
const contact='/issues/new?template=commercial.md';
for(const file of ['LICENSE','README.md','README.en.md'])assert(text(file).includes(contact),file);
for(const locale of ['en','zh-CN']){
  const page='site/'+(locale==='en'?'en':'index')+'.html',portable='dist/The-Other-Side-'+locale+'.html';
  const html=text(page),single=text(portable);
  for(const data of [html,single]){
    assert(data.includes('<html lang="'+locale+'"'));
    assert(data.includes(contact));
    assert(!data.includes('@@STAGE@@'));
    assert(data.includes('data-do="licensing"'));
    assert(!data.includes('data-do="diptych"'));
    assert(!/<script [^>]*src\s*=/i.test(data));
  }
  const tag=(body,id)=>body.split('id="'+id+'">')[1].split('</script>')[0];
  assert.equal(tag(single,'program'),tag(html,'program'));
  for(const [key,file] of [['track','exhibition.m4a'],['effects','visit.ogg']]){
    assert.equal(tag(html,key),'');
    assert(Buffer.from(tag(single,key),'base64').equals(bytes('site/media/'+file)));
  }
  for(const [key,count] of [['atlases',3],['stills',18]]){
    const files=JSON.parse(tag(html,key)),items=JSON.parse(tag(single,key));
    assert.equal(files.length,count);assert.equal(items.length,count);
    files.forEach((p,i)=>assert(bytes('site/'+p).equals(Buffer.from(items[i].split(',')[1],'base64')),p));
  }
  console.log(locale,'OK',digest(portable));
}
