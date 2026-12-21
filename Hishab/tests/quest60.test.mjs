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
test('Quest navigation, privacy, voice and shortcuts',async()=>{
 const q=s=>document.querySelector(s)
 await wait(()=>q('.sky60'))
 assert.equal(el('tiles').children.length,6)
 let shown=false,started=0
 el('prompt').scrollIntoView=()=>shown=true
 el('mic').onclick=()=>started++
 q('.voice60').click()
 assert.ok(shown);assert.equal(started,1)
 q('.budget60').click()
 assert.equal(el('tiles').hidden,true)
 q('#nav [data-v=Overview]').click()
 assert.equal(document.querySelectorAll('#tiles').length,1)
 q('.sky60 button').click()
 assert.ok(!q('.budget60'))
 assert.ok(!q('.sky60').textContent.includes('৳'))
})
