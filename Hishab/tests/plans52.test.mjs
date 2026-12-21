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


test('Emergency, pay day and wishlist survive backup without affecting balance',async()=>{
 await go('hub')
 const menu=k=>document.querySelector('[data-a=plan52][data-v='+k+']').click()
 menu('fund')
 await save({savings:30000,essential:10000})
 await go('hub')
 menu('wish')
 form().querySelector('[data-a=goal]').click()
 await save({name:'Laptop',target:60000,saved:24000,contribution:6000})
 await go('hub')
 form().querySelector('[data-a=calendar]').click()
 menu('pay')
 await save({pay:31})
 assert.match(form().textContent,/🟢/)
 const data=validateBackup(JSON.parse(backup(await snapshot(uid),'device')))
 assert.equal(data.plan.planner52.pay,31)
 assert.equal(data.plan.planner52.savings,30000)
 assert.equal(data.plan.goals[0].monthly52,6000)
 assert.equal((await rows()).length,0)
 assert.equal(balance([],funds(data.plan)),0)
})