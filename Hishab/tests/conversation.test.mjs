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
test('month to weekly conversation',async()=>{
 const say=async text=>{el('say').value=text;el('prompt').requestSubmit();await wait(()=>el('modal').open)}
 await say('আমার মাসিক খরচ চার হাজার টাকা। তার মধ্যে যাতায়াতে আজকে একশো টাকা খরচ হয়ে গেছে')
 assert.equal((await rows()).length,0)
 submit();await wait(()=>!el('modal').open)
 assert.match(el('answer').textContent,/3,900/)
 await say('আজকে খরচ হয়েছে আশি টাকা')
 submit();await wait(()=>!el('modal').open)
 assert.match(el('answer').textContent,/3,820/)
 await say('আমার সাপ্তাহিক হাত খরচ দুই হাজার টাকা')
 submit();await wait(()=>!el('modal').open)
 assert.match(el('answer').textContent,/1,820/)
 assert.equal((await rows()).length,2)
 el('say').value='এই মাসে কত বাকি';el('prompt').requestSubmit()
 assert.match(el('answer').textContent,/3,820/)
})
test('calendar and story dates',async()=>{
 const {datedExpenses}=await import('../app/js/story.js')
 const phrase='গতকাল চারশো টাকা খরচ করছিলাম আজকে তিনশো টাকা খরচ করছি'
 assert.deepEqual(datedExpenses(phrase,'2026-03-01').map(x=>x.date),['2026-02-28','2026-03-01'])
 el('say').value=phrase;el('prompt').requestSubmit()
 await wait(()=>el('modal').open)
 const fields=form().elements
 assert.equal(fields.amount[0].value,'400')
 assert.equal(fields.amount[1].value,'300')
 const date=fields.date[1].value
 assert.notEqual(date,fields.date[0].value)
 submit();await wait(()=>!el('modal').open)
 assert.equal((await rows()).length,4)
 click('calendar')
 document.querySelector('[data-a="date"][data-v="'+date+'"]').click()
 assert.match(form().textContent,/480/)
 form().querySelector('[data-a="edit"]').click()
 assert.ok(form().elements.amount)
 click('close')
})
test('voice pause, partial replacement, cancel, save and separate report',async()=>{
 let id
 w.localStorage.voiceConsent='yes'
 w.HishabPhone.startVoice=n=>id=n
 w.HishabPhone.endVoice=(n,send)=>{if(send)w.onDictation(n,'done','')}
 const before=(await rows()).length
 el('say').value=''
 el('mic').click()
 assert.ok(id)
 w.onDictation(id,'final','আজকের খরচ')
 w.onDictation(id,'gap','')
 await new Promise(ok=>setTimeout(ok,10100))
 assert.equal(el('mic').getAttribute('aria-pressed'),'true')
 w.onDictation(id,'ready','')
 w.onDictation(id,'partial','চার')
 w.onDictation(id,'final','চার হাজার টাকা')
 assert.equal(el('say').value,'আজকের খরচ চার হাজার টাকা')
 assert.equal(el('modal').open,false)
 const review=async()=>{
 el('prompt').requestSubmit()
 await wait(()=>el('modal').open)
 assert.equal(form().elements.amount.value,'4000')
 assert.doesNotMatch(form().textContent,/Calendar|Already spent|This month|Left /i)
 }
 await review()
 click('close')
 assert.equal((await rows()).length,before)
 el('mic').click()
 await review()
 submit();await wait(()=>!el('modal').open)
 assert.equal((await rows()).length,before+1)
 click('monthReport')
 assert.match(form().innerHTML,/conic-gradient/)
 click('close')
})
test('user changes allowance periods across months',async()=>{
 const {budgetRange,remaining,story}=await import('../app/js/story.js')
 assert.deepEqual(budgetRange('2026-03-01','fifteen','2026-02-20'),{start:'2026-02-20',end:'2026-03-06'})
 assert.equal(budgetRange('2026-03-07','fifteen','2026-02-20').start,'2026-03-07')
 assert.equal(budgetRange('2026-03-07','week').start,'2026-03-01')
 assert.equal(story('পনেরো দিনের বাজেট চার হাজার টাকা').cap,4000)
 assert.equal(remaining([{date:'2026-02-19',amount:600,type:'expense'},{date:'2026-02-21',amount:300,type:'expense'}],'2026-03-01','fifteen',4000,0,'2026-02-20').left,3700)
 click('monthReport')
 form().querySelector('[data-v=fifteen]').click()
 click('talkCap')
 form().elements.cap.value=5000
 submit()
 await wait(()=>!!form().querySelector('[data-v=fifteen]'))
 assert.match(form().textContent,/5,000/)
 form().querySelector('[data-v=week]').click()
 assert.match(form().textContent,/2,000/)
 form().querySelector('[data-v=month]').click()
 assert.match(form().textContent,/4,000/)
 click('close')
})
test('silence restarts and delayed final after arrow keep both parts',async()=>{
 let id,stop
 const before=(await rows()).length
 w.HishabPhone.startVoice=n=>id=n
 w.HishabPhone.endVoice=(n,send)=>{if(send)stop=n}
 el('say').value=''
 el('mic').click()
 const event=(kind,text='')=>w.onDictation(id,kind,text)
 event('ready');event('partial','আজকের');event('final','আজকের খরচ')
 for(let i=0;i<2;i++){
  event('gap');event('ready');event('final')
 }
 assert.equal(el('say').value,'আজকের খরচ')
 event('partial','চার হাজার')
 assert.equal(el('modal').open,false)
 el('prompt').requestSubmit()
 assert.equal(stop,id)
 event('final','চার হাজার টাকা');event('done')
 await wait(()=>el('modal').open)
 assert.equal(form().elements.amount.value,'4000')
 assert.equal(form().elements.title.value,'খরচ')
 click('close')
 assert.equal((await rows()).length,before)
})
test('arrow opens fare budget and expense review without deducting budget',async()=>{
 const before=(await rows()).length
 const open=async()=>{
  el('say').value='রিকশাভাড়ার জন্য ৩ হাজার টাকা রাখছে'
  el('prompt').querySelector('button.green').click()
  await wait(()=>el('modal').open)
  assert.equal(form().elements.limit.value,'3000')
 }
 await open()
 form().elements.kind.value='expense'
 form().elements.kind.onchange()
 submit()
 await wait(()=>form().elements.amount)
 assert.equal(form().elements.amount.value,'3000')
 click('close')
 await open()
 submit()
 await wait(()=>!el('modal').open)
 assert.equal((await rows()).length,before)
 await open()
 assert.match(form().textContent,/3,000/)
 click('close')
})
test('category budgets and spending across all periods',async()=>{
 const {categoryIntent}=await import('../app/js/category-intent.js')
 const {DEFAULT_LOCAL_CATEGORIES}=await import('../app/js/api.js')
 const categories=[...DEFAULT_LOCAL_CATEGORIES,{name:'পোষা প্রাণী',type:'expense'}].map(c=>({...c,id:c.name}))
 for(const [name,word] of Object.entries({'Food & Dining':'খাবার','Transport':'যাতায়াত','Bills & Utilities':'বিদ্যুৎ','Groceries':'বাজার','Shopping':'কেনাকাটা','Entertainment':'সিনেমা','Education':'বই','Housing & Rent':'বাসা ভাড়া','Health':'ওষুধ','Other Expense':'অন্যান্য','পোষা প্রাণী':'পোষা প্রাণী'})){
  for(const [period,duration] of Object.entries({week:'সাপ্তাহিক',fifteen:'১৫ দিনের',month:'মাসিক'})){
   for(const [verb,budget] of [['রাখছি',true],['খরচ করেছি',false]]){
    const s=duration+' '+word+' জন্য তিন হাজার টাকা '+verb
    const result=categoryIntent(s,categories)
    assert.deepEqual([result?.category,result?.period,result?.amount,result?.budget],[name,period,'3000',budget],s)
   }
  }
 }
 assert.equal(categoryIntent('আজকের খরচ চার হাজার টাকা',categories),undefined)
 const before=(await rows()).length
 for(const [duration,p,amount] of [['সপ্তাহে','week','500'],['১৫ দিনের','fifteen','800'],['মাসে','month','1200']]){
  el('say').value=duration+' ওষুধের জন্য '+amount+' টাকা রাখছি'
  el('prompt').requestSubmit()
  await wait(()=>el('modal').open)
  assert.equal(form().elements.period.value,p)
  assert.equal(form().elements.limit.value,amount)
  submit();await wait(()=>!el('modal').open)
 }
 assert.equal((await rows()).length,before)
 el('say').value='১৫ দিনে ওষুধে ২০০ টাকা খরচ করেছি'
 el('prompt').requestSubmit()
 await wait(()=>el('modal').open)
 assert.equal(form().elements.amount.value,'200')
 submit();await wait(()=>!el('modal').open)
 assert.equal((await rows()).length,before+1)
 click('monthReport')
 for(const [p,left] of [['week','300'],['fifteen','600'],['month','1,000']]){
  form().querySelector('[data-v='+p+']').click()
  const card=[...form().querySelectorAll('.limit')].find(c=>c.textContent.includes('Health'))
  assert.ok(card?.textContent.includes(left),card?.textContent||form().textContent)
 }
 click('close')
})
test('overall cap and multiple categories save in one review, no money deducted',async()=>{
 const before=(await rows()).length
 el('say').value='মাসিক বাজেট দশ হাজার টাকা। বাসাভাড়া তিন হাজার টাকা, খাবারে তিন হাজার টাকা, যাতায়াতে এক হাজার টাকা রাখছি'
 el('prompt').requestSubmit()
 await wait(()=>el('modal').open)
 assert.equal(form().elements.total.value,'10000')
 assert.equal(form().elements.cap2.value,'1000')
 submit()
 await wait(()=>form().querySelector('[data-v=month]'))
 assert.match(form().textContent,/10,000/)
 assert.equal(before,(await rows()).length)
 click('close')
 click('style')
 assert.equal(document.body.classList.contains('easy'),false)
 click('style')
 assert.ok(document.body.classList.contains('easy'))
 click('mask')
 assert.ok(document.body.classList.contains('masked'))
 click('mask')
 click('estimateDay')
 assert.match(form().textContent,/Available/)
 click('close')
})
test('natural correction requires a matching recent row and confirmation',async()=>{
 el('say').value='আজকের খরচ ৫০০ টাকা'
 el('prompt').requestSubmit()
 await wait(()=>el('modal').open)
 if(!form().elements.cat.value)form().elements.cat.value=Array.from(form().elements.cat.options).find(o=>o.value).value
 submit();await wait(()=>!el('modal').open)
 const before=await rows()
 el('say').value='সরি, ৫০০ না, ৩০০ টাকা'
 el('prompt').requestSubmit()
 await wait(()=>el('modal').open)
 assert.match(form().textContent,/300/)
 assert.deepEqual(await rows(),before)
 submit();await wait(()=>!el('modal').open)
 const now=await rows()
 assert.equal(now.length,before.length)
 assert.equal(now.filter(r=>r.amount===500).length,before.filter(r=>r.amount===500).length-1)
 click('health41')
 assert.ok(form().textContent.length)
 click('close')
 click('copies')
 assert.ok(form().querySelector('[data-a=backup]'))
 click('close')
})
test('inline correction, guide, chart and opt-in reminder', async()=>{
 const n=(await rows()).length
 el('say').value='খাবারে ৫০০ টাকা খরচ করেছি সরি ৫০০ না ৩০০ টাকা'
 el('prompt').requestSubmit()
 await wait(()=>el('modal').open)
 assert.equal(form().elements.amount.value,'300')
 click('close')
 assert.equal((await rows()).length,n)
 const segment=document.querySelector('circle[data-a=cat]')
 assert.ok(segment)
 segment.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))
 assert.match(form().textContent,/%/)
 click('close')
 let hour=-1
 w.HishabPhone.reminderHour=()=>hour
 w.HishabPhone.reminder=n=>hour=n
 click('style')
 click('reminder41')
 assert.equal(form().elements.hour.value,'-1')
 form().elements.hour.value='21'
 submit()
 await wait(()=>!el('modal').open)
 assert.equal(hour,21)
 click('helpStart')
 click('introNext')
 click('introNext')
 click('introNext')
 click('introDone')
 assert.equal(localStorage.intro41,'done')
})
