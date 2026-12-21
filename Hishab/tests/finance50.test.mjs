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
test('Borrow, partially repay, transfer, checkout once and recover the data',async()=>{
 await go('hub');await go('debt');await go('newDebt:borrow')
 await save({person:'Test',amount:5000,wallet:'Bank'})
 const id=(await plan()).tools.debts[0].id
 await go('repay:'+id);await save({amount:200,wallet:'Bank'})
 assert.equal(remaining((await plan()).tools.debts[0]),480000)
 assert.equal((await rows()).length,0)
 await go('hub');await go('transfer');await save({amount:1500,fee:15})
 assert.equal(balance(await rows(),funds(await plan()),'Bank'),3285)
 assert.equal(balance(await rows(),funds(await plan()),'bKash'),1500)
 assert.equal(balance(await rows(),funds(await plan())),4785)
 await go('shop');await save({budget:1000})
 await go('item');await save({item:'rice',price:550})
 await go('toggle:0');await save({wallet:'bKash'})
 assert.equal((await rows()).length,2)
 assert.equal(balance(await rows(),funds(await plan())),4235)
 const data=validateBackup(JSON.parse(backup(await snapshot(uid),'device')))
 assert.equal(data.plan.tools.moves.length,1)
 const {restoreCopy}=await import('../app/js/recovery.js')
 assert.ok(await restoreCopy(data))
 assert.equal(balance(await rows(),funds(await plan())),4235)
 assert.equal(data.plan.tools.list,undefined)
 assert.equal(data.plan.tools.debts[0].payments.length,1)
 assert.throws(()=>validateTools({...data.plan.tools,moves:[{...data.plan.tools.moves[0],to:'Bank'}]}))
 await go('challenge');await go('create:skip');await save({goal:'No tea',days:7})
 const c=(await plan()).tools.challenges[0]
 await go('check:'+c.id);assert.equal((await plan()).tools.challenges[0].checks.length,1)
 await go('hub');await go('future');assert.match(form().textContent,/18,250/)
 await go('hub');await go('year');assert.match(form().textContent,/565/)
})
test('Due dates clamp to the month, annual summary excludes future and deleted',()=>{
 const b={day:31,name:'Data',amount:100}
 assert.equal(billsAhead([b],'2028-02-12')[0].due,'2028-02-29')
 assert.equal(billsAhead([{...b,paid:'2028-02'}],'2028-02-28')[0].due,'2028-03-31')
 const r={type:'expense',date:'2026-02-11',amount:200}
 assert.equal(annual([r,{...r,deleted:true},{...r,date:'2026-12-02'}],'2026','2026-03-01').expense,200)
})
