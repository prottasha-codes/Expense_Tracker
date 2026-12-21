// Local device wallet only. The demo cannot load the live Firebase adapter.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const types={html:'text/html',gz:'application/octet-stream',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json'}
createServer(async(req,res)=>{
 const path=req.url.split('?')[0].slice(1)||'index.html'
 const type=types[path.split('.').pop()]
 if(!type||!/^((js|icons|art|ocr)\/)?[a-z0-9_.-]+\.[a-z0-9]+$/.test(path)||path==='js/config.js'){
  res.writeHead(404).end();return
 }
 try{
  const file=path==='js/firebase.js'?'throw Error("Device preview only. Cloud access disabled.")':
   path==='sw.js'?'// Local preview does not cache the cloud client.':
   await readFile(new URL('./app/'+path,import.meta.url))
  res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','Content-Security-Policy':"connect-src 'self'; object-src 'none'"})
  res.end(file)
 }catch{res.writeHead(404).end()}
}).listen(18334,'127.0.0.1',()=>console.log('Device preview at http://127.0.0.1:18334/'))



