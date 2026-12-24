// Small static server for reviewing the site: node tools/serve.mjs [port]
import http from 'node:http';import {createReadStream,statSync} from 'node:fs';import {join,extname,normalize,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const root=dirname(dirname(fileURLToPath(import.meta.url))),port=+process.argv[2]||4321;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.ttf':'font/ttf','.woff2':'font/woff2','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
http.createServer((q,r)=>{
 const u=new URL(q.url,'http://x');let p=join(root,normalize(decodeURIComponent(u.pathname)));
 if(!p.startsWith(root)){r.writeHead(403).end();return}
 try{if(statSync(p).isDirectory()){if(!u.pathname.endsWith('/')){r.writeHead(308,{location:u.pathname+'/'+u.search}).end();return}p=join(p,'index.html')}
  const s=statSync(p);r.writeHead(200,{'content-type':types[extname(p)]||'application/octet-stream','content-length':s.size,'cache-control':'no-cache'});createReadStream(p).pipe(r)}
 catch{try{const s=statSync(join(root,'404.html'));r.writeHead(404,{'content-type':types['.html'],'content-length':s.size});createReadStream(join(root,'404.html')).pipe(r)}catch{r.writeHead(404).end('Not found')}}
}).listen(port,'127.0.0.1',()=>console.log('Living Worlds: http://localhost:'+port));
