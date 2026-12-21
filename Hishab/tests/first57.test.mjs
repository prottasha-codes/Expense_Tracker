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
 w.localStorage.uiLang='en-US'
w.HishabPhone={}
const el=id=>document.getElementById(id),click=k=>document.querySelector('[data-a="'+k+'"]').click()
const form=()=>el('edit')
const wait=async fn=>{for(let i=0;i<120;i++){if(fn())return;await new Promise(ok=>setTimeout(ok,20))}throw Error(el('modal').textContent)}
const submit=()=>form().requestSubmit()
await import('../app/js/home.js')
const uid=(await getMeta('localDeviceUser')).id
const rows=()=>getUserTransactions(uid)
import {funds,billsAhead,annual,remaining,validateTools} from '../app/js/finance.js'
import {balance} from '../app/js/ledger.js'
const pause=()=>new Promise(done=>setTimeout(done,25))
async function go(key){
 const f=form()
 const b=document.querySelector('[data-a=kit][data-v="'+key+'"]')
 assert.ok(b,key)
 b.click()
 await wait(()=>f!==form())
 await pause()
}
async function save(values){
 const f=form()
 for(const [k,v] of Object.entries(values))f.elements.namedItem(k).value=v
 f.requestSubmit()
 await wait(()=>form()!==f||!el('modal').open||el('err').textContent)
 if(f===form())assert.equal(el('err').textContent,'')
 await pause()
}
const plan=()=>getMeta('plan:'+uid)


test('First visit opens one expense form, cancellation writes nothing and a saved entry survives',async()=>{
 const first=document.querySelector('.first57 [data-a=add]')
 assert.ok(first)
 first.click()
 assert.ok(form().elements.amount)
 form().querySelector('input[name=title]').value='Tea'
 el('modal').close()
 assert.equal((await rows()).length,0)
 first.click()
 const cat=Array.from(form().elements.cat.options).find(o=>o.textContent.includes('Food'))
 assert.ok(cat)
 await save({title:'Tea',amount:50,cat:cat.value})
 assert.equal((await rows()).length,1)
 assert.equal((await rows())[0].amount,50)
 assert.equal(document.querySelector('.first57'),null)
})
test('Email is opt-in and receives no ledger or draft data',async()=>{
 let opened=null
 w.HishabPhone.mail57=(...args)=>{opened=args}
 click('privacy')
 click('feedback52')
 assert.ok(form().textContent.includes('prottashasaha0@gmail.com'))
 assert.equal(opened,null)
 form().elements.feedback.value='not for auto-send'
 click('mail57')
 assert.deepEqual(opened,[])
 assert.equal((await rows()).length,1)
})