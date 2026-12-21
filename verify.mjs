import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {server} from './preview.mjs';
import assert from 'node:assert/strict';
import {meta, release} from './content.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)), docs=path.join(root,'docs');
const files=fs.readdirSync(docs,{recursive:true}).filter(f=>fs.statSync(path.join(docs,f)).isFile());
const pages=files.filter(f=>f.endsWith('.html'));
let links=0;
for(const f of pages){
 const html=fs.readFileSync(path.join(docs,f),'utf8');
 assert.match(html,/<!doctype html>/i, f);
 assert.match(html,/<meta name="viewport"/i,f);
 if(!meta.draft&&f!=='download/index.html'){
  assert.doesNotMatch(html,/مسودة|مسودات|Local review version|Final proposed wording|not been published|noindex/i,f);
  if(/mushaf[\\/]privacy/.test(f))assert.ok(html.includes('2026-11-27'),f);
  if(/mushaf[\\/]terms/.test(f))assert.ok(html.includes(meta.effectiveDate),f);
 }
 assert.doesNotMatch(html,/<iframe\b/i,`Unexpected iframe: ${f}`);for(const [,src] of html.matchAll(/<script[^>]*\bsrc="([^"]+)"/gi))assert.match(src,/^(?:\.\.\/)+(?:assets\/(?:download|portal-sharing|store)\.js)$/,`Unapproved script: ${f}`);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(new Set(ids).size,ids.length,`Duplicate IDs in ${f}`);
 if(f.startsWith('ar')||f.startsWith('en')){
  const lang=f.startsWith('ar')?'ar':'en';
  assert.ok(html.includes(`<html lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}">`),f);
  if(!/[/\\]app[/\\]index\.html$/.test(f)){assert.match(html,/saleho129@gmail\.com/,f);assert.match(html,/hreflang="ar"/,f);assert.match(html,/hreflang="en"/,f);}
  assert.equal((html.match(/<main\b/g)||[]).length,1,f);
  assert.equal((html.match(/<header\b/g)||[]).length,1,f);
  assert.equal((html.match(/<footer\b/g)||[]).length,1,f);
  if(!/[/\\]app[/\\]index\.html$/.test(f))assert.equal((html.match(/<h1\b/g)||[]).length,1,f);
 }
 assert.doesNotMatch(html,/[\u0660-\u0669\u06f0-\u06f9]/,`Non-Latin digits: ${f}`);
 for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(/^(?:https:|mailto:)/.test(ref))continue;
  assert.ok(!/^(?:http:|javascript:|data:)/i.test(ref),ref);
  const url=new URL(ref,`https://local.test/apps-portal/${f.replaceAll('\\','/')}`);
  assert.ok(url.pathname.startsWith('/apps-portal/'),`${f}: ${ref}`);
  let target=path.join(docs,decodeURIComponent(url.pathname.slice('/apps-portal/'.length)));
  if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
  assert.ok(fs.existsSync(target),`Broken local link: ${f} -> ${ref}`);
  if(url.hash){const targetHtml=fs.readFileSync(target,'utf8');assert.ok(targetHtml.includes(`id="${url.hash.slice(1)}"`),`Missing anchor ${f}: ${ref}`);}
  links++;
 }
}
assert.equal(pages.length,15);
const imageNames=['mushaf-icon.png','mushaf-reading.png','mushaf-settings.png','mushaf-recitation.png'];
for(const name of imageNames){
 const source=fs.readFileSync(path.join(root,'images',name));
 const deployed=fs.readFileSync(path.join(docs,'assets','images',name));
 assert.equal(source.subarray(0,8).toString('hex'),'89504e470d0a1a0a',`${name}: invalid PNG`);
 assert.ok(source.equals(deployed),`${name}: image copy changed`);
}
for(const lang of ['ar','en']){
 const html=fs.readFileSync(path.join(docs,lang,'mushaf','index.html'),'utf8');
 assert.ok(html.includes('/download/?id=mushaf'),`${lang}: missing tracked APK URL`);
 assert.ok(html.includes(release.version),`${lang}: missing release version`);
 assert.ok(html.includes(release.updated),`${lang}: missing update date`);
 assert.ok(html.includes((release.sizeBytes/1000000).toFixed(1)+' MB'),`${lang}: missing APK size`);
 for(const name of imageNames)assert.ok(html.includes(`images/${name}`),`${lang}: missing image ${name}`);
}
assert.ok(!files.some(f=>/\.(apk|aab|jks|pdf|zip|mp3|ttf)$/i.test(f)));
const css=fs.readFileSync(path.join(docs,'assets/style.css'),'utf8');
assert.match(css,/@media\(max-width:680px\)/);
assert.match(css,/:focus-visible/);
assert.match(css,/prefers-reduced-motion/);
assert.doesNotMatch(css,/fonts\.googleapis\.com|fonts\.gstatic\.com|@import|font-weight:600|Georgia|Tahoma|Segoe/);
const fontFiles=files.filter(f=>f.endsWith('.woff2'));
assert.equal(fontFiles.length,6);
assert.match(fs.readFileSync(path.join(docs,'assets/fonts/OFL.txt'),'utf8'),/SIL OPEN FONT LICENSE/);
for(const f of fontFiles)assert.equal(fs.readFileSync(path.join(docs,f)).subarray(0,4).toString(),'wOF2');
for(const [,ref] of css.matchAll(/url\(([^)]+)\)/g)){
 assert.ok(!/https?:/.test(ref));
 assert.ok(fs.existsSync(path.join(docs,'assets',ref.replaceAll(/["']/g,''))),`Missing CSS asset ${ref}`);
}
let port;
try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 port=server.address().port;
 for(const f of [...pages,'assets/style.css','assets/favicon.svg',...fontFiles,...imageNames.map(name=>'assets/images/'+name)]){
  const p=f.replaceAll('\\','/').replace(/index\.html$/,'');
  const response=await fetch(`http://127.0.0.1:${port}/apps-portal/${p}`);
  assert.equal(response.status,200,`HTTP check ${p}`);
  const type=f.endsWith('.html')?'text/html':f.endsWith('.css')?'text/css':f.endsWith('.woff2')?'font/woff2':f.endsWith('.png')?'image/png':'image/svg+xml';
  assert.ok(response.headers.get('content-type')?.includes(type),p);
  await response.text();
 }
 assert.equal((await fetch(`http://127.0.0.1:${port}/apps-portal/missing-page`)).status,404);
}finally{await new Promise(resolve=>server.close(resolve));}
const qaFile=path.join(root,'qa','browser-review.json');
const summary={htmlPages:pages.length,localLinksChecked:links,httpChecks:pages.length+2+fontFiles.length+imageNames.length,build:'passed',font:'Tajawal; local WOFF2; weights 400, 500, 700; OFL included',browserVisualQA:fs.existsSync(qaFile)?'See qa/browser-review.json':'See development review record',publication:meta.draft?'local draft':'approved for publication; live deployment verified separately',effectiveDate:meta.effectiveDate};
fs.writeFileSync(path.join(root,'verification.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary,null,2));
