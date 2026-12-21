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
import {search67,week67,subs67,level67} from '../app/js/smart67.js'
const row={date:'2026-12-31',type:'expense',category_name:'Food',wallet:'bKash',title:'Tea',amount:30}
test('Bangla and English money search over year boundary',()=>{
 const rows=[row,{...row,date:'2027-01-01'},{...row,wallet:'Cash'},{...row,deleted:true}]
 for(const query of ['গত মাসে বিকাশ দিয়ে খাবারে কত খরচ করেছি?','Last month food via bKash'])assert.deepEqual(search67(rows,query,'2027-01-01',()=>''),[row])
 assert.equal(search67(rows,'Tea ৩০','2027-01-01',()=>'' ).length,3)
})
test('rolling 7-day letter, stages and short February',()=>{
 const w=week67([row,{...row,date:'2026-12-24',amount:51},{...row,date:'2027-01-10'}],'2027-01-01')
 assert.equal(w.delta,-21)
 assert.equal(subs67([{subscription52:true,day:31}],'2028-02-01')[0].due,29)
 assert.deepEqual([0,1,10,25,50,100].map(percent=>level67({saved:percent,percent})),[0,1,2,3,4,5])
})
test('interactive calendar, letter, adventure, edit and subscription creation',async()=>{
 await wait(()=>document.querySelector('[data-a=hub66]'))
 for(const name of ['map67','letter67','quest67','fix67','subs67']){
 click('hub66');click(name)
 if(name==='map67'){assert.equal(document.querySelectorAll('.map67 button').length,84);click('heat67')}
 if(name==='subs67'){
 click('newSub67')
 assert.equal(form().elements.subscription.checked,true)
 form().elements.name.value='Music';form().elements.amount.value='120'
 submit();await wait(()=>!el('modal').open)
 click('hub66');click('subs67');assert.match(form().textContent,/Music/)
 }
 el('modal').close()
 }
})
