const fs = require('node:fs');
const assert = require('node:assert/strict');
const root = 'https://builtnotconsumed.com';
const read = path => fs.readFileSync('_site'+path,'utf8');
const sitemap = [...read('/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const published = process.env.CONTEXT==='production';
assert(sitemap.includes(root+'/lessons/reps-vs-shortcuts/'));
assert.equal(sitemap.length,new Set(sitemap).size);
assert.equal(read('/robots.txt').includes('Allow: /'),published);
const titles = new Set();
for(const name of fs.readdirSync('_site',{recursive:true})){
  if(!name.endsWith('.html'))continue;
  const path='/'+name.replace(/index\.html$/,'');
  const doc=read('/'+name),hidden=['/404.html','/thanks/'].includes(path);
  assert.equal(sitemap.includes(root+path),!hidden,path);
  assert.equal(/noindex/.test(doc),!published||hidden,path);
  assert.equal(doc.match(/<h1\b/g)?.length,1,path);
  const title=doc.match(/<title>(.*?)<\/title>/)[1];
  assert(!titles.has(title),title);titles.add(title);
  assert(doc.includes('rel="canonical" href="'+root+path+'"'),path);
  assert(JSON.parse(doc.match(/application\/ld\+json">(.*?)<\/script>/)[1]).description,path);
  assert(!/review2|parent-handbook\.pdf|Private draft|sample email|undefined/.test(doc),path);
  for(const [,url] of doc.matchAll(/(?:href|src|action)="([^"]+)"/g)){
    const u=new URL(url,root+path);
    if(u.origin!==root)continue;
    const target=u.pathname+(u.pathname.endsWith('/')?'index.html':'');
    assert(fs.existsSync('_site'+target),path+' -> '+url);
    if(u.hash)assert(read(target).includes('id="'+u.hash.slice(1)+'"'),url)
  }
}
assert(!fs.existsSync('_site/assets/parent-handbook.pdf'));
for(const path of ['/parents/','/parents/guide/']){
 const html=read(path+'index.html');
 assert(html.includes('name="parent-handbook" method="POST"'));
 assert(html.includes('href="/assets/parent-quick-reference.pdf"'));
 assert(!html.match(/<input[^>]+name="parent-updates"[^>]*(checked|required)/));
}
console.log(titles.size+' HTML pages, '+sitemap.length+' sitemap entries, all checks passed');
for (const path of ['/parents/','/parents/guide/','/contact/','/challenge/']){
 const html=read(path+'index.html')
 assert(html.includes('data-netlify="true"'))
 assert(html.includes('class="capture-unavailable"'))
}
