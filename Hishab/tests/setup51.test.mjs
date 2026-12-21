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

test('First run, cash, budget, cancel expense, dashboard and purchase preview',async()=>{
 click('setup51')
 await save({setupValue:8000})
 await save({setupValue:4000})
 assert.equal((await plan()).opening.Cash,8000)
 assert.equal((await plan()).talk.month,4000)
 assert.ok(form().elements.amount)
 el('modal').close()
 await go('hub')
 document.querySelector('[data-a=extra51][data-v=buy]').click()
 const price=form().elements.price51
 price.value=3000;price.oninput()
 assert.match(el('estimate51').textContent,/5,000/)
 assert.equal((await rows()).length,0)
 el('modal').close()
 click('extra51')
 form().querySelector('[value=spent]').checked=true
 await save({})
 assert.equal(document.querySelectorAll('.cards51 b').length,4)
})