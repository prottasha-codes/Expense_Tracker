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


import {pace72,schedule72,pie72} from '../app/js/rc72.js'
test('pace handles leap year, zero cap, repeated expenses and predictions without posting',()=>{
 assert.deepEqual(pace72('2024-02-10',100,70),{time:34,used:70,fast:true})
 assert.equal(pace72('2026-02-10',0,300).used,null)
 const rows=['2025-12-31','2026-01-31'].map(date=>({date,type:'expense',amount:50,title:'Coffee'}))
 const pred=schedule72({},'2026-02',rows,'2026-02-01')
 assert.equal(pred.get('2026-02-28')[0].predicted,true)
 assert.equal(rows.length,2)
 assert.equal(schedule72({},'2026-02',[...rows,{...rows[0],date:'2026-02-12'}],'2026-02-13').size,0)
 assert.match(pie72([40,60]),/path/)
})
test('stale PDF selection updates before export and student shortcuts require confirmation',async()=>{
 await wait(()=>document.querySelector('.today70'))
 click('focus70');click('print')
 let out=''
 w.HishabPhone.report71=s=>{out=s;return true}
 form().elements.start.value='2020-01-01';click('pdf71')
 assert.equal(out,'');click('pdf71')
 assert.match(out,/2020-01-01/);assert.match(out,/<table>/)
 el('modal').close();click('hub66');click('student72');click('toggle72')
 await wait(()=>document.querySelector('#start [data-a=student72]'))
 click('student72');click('campus72')
 assert.equal(form().elements.namedItem('amount').value,'')
})
