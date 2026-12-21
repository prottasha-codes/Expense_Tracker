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

import {flow70,validate70,pace,costMinutes} from '../app/js/focus70.js'
import {parse} from '../app/js/understand.js'
const cycle={name:'trip',cap:500,cat:'',start:'2028-02-28',end:'2028-03-01'}
test('cash flow cutoff, inclusive dates, refunds, archived items, currency rounding',()=>{
 const rows=[{date:cycle.start,amount:85.2,type:'expense'},{date:cycle.end,amount:70,type:'expense'},{date:cycle.start,amount:150,type:'income'},{date:cycle.start,deleted:1,amount:50,type:'expense'}]
 assert.deepEqual(pace(cycle,rows,cycle.start),{used:85.2,left:414.8,days:3,daily:138.26})
 assert.deepEqual(flow70(rows,cycle.start,100),{income:150,spent:85.2,net:64.8,count:1,small:85.2})
 assert.equal(costMinutes('1200','200'),360)
 assert.throws(()=>validate70({cycles:[{...cycle,start:'2028-02-30'}]}))
 assert.equal(pace(cycle,rows,'2028-03-03').daily,0)
})
test('custom budget persists, work hours, no posting, colors',async()=>{
 await wait(()=>document.querySelector('.today70'))
 click('focus70');click('cycle70')
 form().elements.label.value='Trip'
 form().elements.cap.value='500'
 submit()
 await wait(()=>!el('modal').open)
 click('focus70');assert.match(form().textContent,/Trip/)
 click('clock70');form().elements.hour.value='100';form().elements.price.value='150';form().oninput()
 assert.match(form().querySelector('output').textContent,/1.*30/)
 el('modal').close();click('hub66');click('skin70');form().elements.tone.value='leaf';submit()
 await wait(()=>document.body.dataset.tone70==='leaf')
})
for(const [when,date] of [['গত শুক্রবার','2026-12-18'],['গত পরশু','2026-12-19'],['গতকাল','2026-12-20'],['আজ','2026-12-21'],['last Monday','2026-12-14']]){
 for(const subject of ['চা','বাস','জুতা','বাজার','কফি','নাস্তা','ফল','ট্রেন','বই','lunch']){
 for(const [spoken,n] of [['৫০',50],['120',120],['৪,০০০',4000],['১,২০,০০০',120000]]){
 const input=[when,subject,spoken].join(' ')
 test('text transcript '+input,()=>{
 const items=parse(input,[],[],'2026-12-21','2026-12-20')
 assert.equal(items.length,1);assert.equal(items[0].date,date);assert.equal(Number(items[0].amount),n)
 })
 }}}

test('optional manual draft recovery and explicit cancel',async()=>{
 click('hub66');click('skin70')
 form().elements.draft.checked=true;submit()
 await wait(()=>!el('modal').open)
 click('add')
 const title=form().elements.namedItem('title')
 title.value='Travel';title.dispatchEvent(new w.Event('input',{bubbles:true}))
 el('modal').close()
 click('hub66');click('skin70');submit()
 await wait(()=>document.querySelector('[data-a=draft70]'))
 click('draft70')
 assert.equal(form().elements.namedItem('title').value,'Travel')
 form().querySelector('[data-a=close]').click()
 assert.ok(!document.querySelector('[data-a=draft70]'))
})
test('carry remaining after end, keep original period',async()=>{
 click('focus70');click('cycle70')
 const f=form().elements
 f.label.value='Past';f.cap.value='250';f.from.value='2020-02-27';f.until.value='2020-02-28'
 submit();await wait(()=>!el('modal').open)
 click('focus70');click('roll70')
 assert.match(form().textContent,/2020-02-29/)
 form().elements.carry.checked=true;submit();await wait(()=>!el('modal').open)
 click('focus70');assert.match(form().textContent,/2020-03-01/);el('modal').close()
})
