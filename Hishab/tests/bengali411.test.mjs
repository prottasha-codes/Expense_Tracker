import test from 'node:test'
import assert from 'node:assert/strict'
import 'fake-indexeddb/auto'
import {JSDOM} from 'jsdom'
import {readFileSync} from 'node:fs'
import {getMeta,getUserTransactions} from '../app/js/idb.js'
import {snapshot,backup} from '../app/js/safety.js'
import {validateBackup} from '../app/js/recovery.js'
const w=new JSDOM(readFileSync('app/index.html','utf8'),{url:'https://localhost/'}).window
w.scrollTo=()=>{}
w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
w.HTMLDialogElement.prototype.close=function(){this.open=false}
Object.assign(globalThis,{window:w,document:w.document,localStorage:w.localStorage,sessionStorage:w.sessionStorage,FormData:w.FormData})
 w.localStorage.uiLang='bn-BD'
w.HishabPhone={}
const el=id=>document.getElementById(id),click=k=>document.querySelector('[data-a="'+k+'"]').click()
const form=()=>el('edit')
const wait=async fn=>{for(let i=0;i<120;i++){if(fn())return;await new Promise(ok=>setTimeout(ok,20))}throw Error(el('modal').textContent)}
const submit=()=>form().requestSubmit()
await import('../app/js/home.js')
test('Bengali main screens and dialogs', async()=>{
await wait(()=>document.querySelector('[data-a=page]'))
let left=new Set()
function read(n){if(n.nodeType===3&&/[a-z]{2}/i.test(n.data)&&!n.parentElement.closest('script,style,code'))left.add(n.data.trim());else n.childNodes.forEach(read)}
for(let b of [...document.querySelectorAll('[data-a=page]'),...'privacy health feedback family receipt notice restore login add income budget calendar goal student addBill'.split(' ')]){
if(typeof b!=='string')b=document.querySelector('[data-a=page][data-v='+b.dataset.v+']');if(typeof b==='string'){let k=b;b=document.createElement('button');b.dataset.a=k;document.body.append(b)}
b.click();await new Promise(r=>setTimeout(r,35));read(document.body);el('modal').close()
}
assert.deepEqual([...left].filter(x=>!['Hishab','EN','✦ Gemini Nano','bKash','Nagad'].includes(x)&&!x.includes('JSON')),[])
assert.equal(el('say').getAttribute('aria-label'),'হিসাব লিখুন বা প্রশ্ন করুন')
})
