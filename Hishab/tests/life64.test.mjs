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
import {allowance,convert,delay} from '../app/js/life64.js'
test('calendar safety, remaining balance, projection and manual FX',()=>{
 assert.equal(allowance('2024-02-15',10000,4000,7000).daily,400)
 assert.equal(allowance('2024-02-29',10000,4000,-100).daily,0)
 assert.equal(delay(6000,4000,2000,200),10)
 assert.equal(convert(25,1.5),37.5)
 assert.throws(()=>convert(25,0))
})
test('plan sheet, calculator and daily limit do not post entries',async()=>{
 await wait(()=>document.querySelector('.panel64'))
 click('dash64');click('fx64')
 const f=form().elements
 f.amount.value='25';f.rate.value='1.5';form().oninput()
 assert.ok(form().querySelector('output').textContent.includes('37.5'))
 el('modal').close();click('dash64');click('challenge64')
 form().elements.limit.value='400';submit()
 await wait(()=>document.querySelector('.panel64 [data-a=challenge64]'))
 assert.ok(!document.querySelector('[data-a=repeat64]'))
})

import {reserve65} from '../app/js/life64.js'
test('unpaid bills, due debts, paid bills, cap and zero floor',()=>{
 const plan={bills:[{amount:5500},{paid:'2026-12',amount:300}],tools:{debts:[{kind:'borrow',due:'2027-01-01'},{kind:'lend',due:'2026-12-01'}]}}
 assert.equal(reserve65(plan,'2026-12',()=>300),5500)
 assert.equal(allowance('2026-12-21',0,0,16500,5500).daily,1000)
 plan.tools.debts.push({kind:'borrow',due:'2026-12-31'})
 assert.equal(reserve65(plan,'2026-12',()=>300),5503)
 assert.equal(allowance('2026-12-21',6000,500,16500,5503).daily,0)
})

import {season,safeStory} from '../app/js/wrapped65.js'
test('wrapped separates months, excludes future and deleted, doesn’t share private amounts',()=>{
 const r={amount:12345,date:'2026-12-20',type:'income',title:'private',category_id:'secret'}
 const s=season([r,{...r,deleted:1},{...r,date:'2026-12-29'},{...r,type:'expense',amount:200}], '2026','2026-12-21')
 assert.equal(s.style,3);assert.equal(s.days,1);assert.equal(s.entries,2)
 assert.equal(s.peak,'2026-12')
 assert.doesNotMatch(safeStory('2026','Saver',s.days,false),/private|12345|secret/)
})
test('profile, wrapped and goal flow',async()=>{
 click('profile65');click('face65')
 el('modal').close();click('wrap65')
 assert.ok(form().querySelector('pre'))
 el('modal').close()
 document.querySelector('#nav [data-v=Plan]').click()
 click('goal')
 form().elements.name.value='Dream bike'
 form().elements.target.value='1000'
 form().elements.saved.value='700'
 submit()
 await wait(()=>document.querySelector('.dream65'))
 assert.match(document.querySelector('.dream65').parentElement.textContent,/70%/)
})
