import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const root=new URL('./docs/',import.meta.url);const read=p=>fs.readFileSync(new URL(p,root),'utf8');
for(const lang of ['ar','en'])for(const p of ['index.html','app/index.html','mushaf/index.html']){const html=read(lang+'/'+p);assert.ok(html.includes('/download/?id='),lang+'/'+p);assert.ok(html.includes('portal-sharing.js'));assert.doesNotMatch(html,/event\(a,'download'\)|send\('download'\)/);}
const landing=read('download/index.html');assert.ok(landing.includes('download-now'));assert.ok(landing.includes('assets/download.js'));for(const p of ['assets/download.js','assets/portal-sharing.js'])new vm.Script(read(p),{filename:p});console.log('Tracked-link static checks passed; live API/dashboard still requires smoke testing.');
