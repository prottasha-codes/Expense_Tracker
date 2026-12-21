// Build the public site in a new directory. No Firebase admin credentials required.
import {cpSync,readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
const root=fileURLToPath(new URL('.',import.meta.url))
const name='Hishab-7.2-Public-Beta.apk'
const release=join(root,'..','release',name)
const checksum=createHash('sha256').update(readFileSync(release)).digest('hex')
if(checksum!=='080eaf6ebf3f6d79baae57728c7fbfb6acc4a7a1e9137f9ed3382c57e81b2e75')throw Error('The APK does not match the approved 7.2 build')
const out=resolve(process.argv[2]||'')
if(existsSync(out)||out.startsWith(resolve(root)))throw Error('Choose a new output directory outside Hishab')
mkdirSync(out)
cpSync(join(root,'app'),out,{recursive:true})
cpSync(join(root,'help'),join(out,'help'),{recursive:true})
cpSync(release,join(out,name))
writeFileSync(join(out,'SHA256SUMS.txt'),checksum+'  '+name+'\n')
function update(file,original,replacement){
 const path=join(out,file),source=readFileSync(path,'utf8')
 if(!source.includes(original))throw Error(file)
 writeFileSync(path,source.replace(original,()=>replacement))
}
const install='<aside class="install72"><a href="./'+name+'" download><span lang="bn">↓ অ্যান্ড্রয়েড অ্যাপ ডাউনলোড</span><span lang="en">↓ Download Android app</span></a><small>7.2 Public Beta · Android 8+ · 9.9 MB</small></aside>'
update('index.html','<main class="wrap">','<main class="wrap">'+install)
update('index.html','</footer>','<div class="links72"><a href="./help/privacy.html">Privacy</a> · <a href="./help/terms.html">Terms</a> · <a href="./help/support.html">Support</a> · <a href="./help/account-deletion.html">Account deletion</a></div></footer>')
writeFileSync(join(out,'home.css'),'\n.install72{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px 14px;margin:12px auto}.install72 a{font-weight:700;text-decoration:none;background:#07675d;color:white;border-radius:26px;padding:10px 18px}.install72 small{color:var(--muted)}html[lang=bn] .install72 [lang=en],html:not([lang=bn]) .install72 [lang=bn],body.masked .install72{display:none}.links72 a{display:inline-block;text-decoration:underline;padding:8px 4px}\n',{flag:'a'})
update('sw.js','72beta77a','72public77b')
update('sw.js','if (request.method', "if (url.pathname.endsWith('.apk') || url.pathname.endsWith('SHA256SUMS.txt')) return;\n  if (request.method")
console.log(name,checksum)
