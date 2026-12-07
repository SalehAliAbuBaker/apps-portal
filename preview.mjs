import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'docs');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
export const server=http.createServer((req,res)=>{
 let pathname;
 try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}
 if(pathname==='/'){res.writeHead(302,{Location:'/apps-portal/ar/'}).end();return;}
 if(!pathname.startsWith('/apps-portal/')){res.writeHead(404).end();return;}
 let file=path.resolve(root,pathname.slice('/apps-portal/'.length));
 if(file!==root && !file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 try{
  if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end(fs.readFileSync(path.join(root,'404.html')));}
});
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 server.listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log(`Preview: http://127.0.0.1:${server.address().port}/apps-portal/ar/`));
 process.on('SIGTERM',()=>server.close());
}
