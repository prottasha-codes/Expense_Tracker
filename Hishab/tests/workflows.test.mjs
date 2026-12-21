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
test('Standard has no automatic alerts, manual salary needs approval and submits once',async()=>{
 assert.equal(el('modal').open,false)
 const enter=async()=>{
  click('notice')
  assert.doesNotMatch(form().textContent,/Automatic|Pending alerts/)
  form().elements.notice.value='Salary received BDT 25,000';submit()
  await wait(()=>document.querySelector('[data-a="declineSalary"]'))
 }
 await enter();click('declineSalary')
 assert.equal((await rows()).length,0)
 await enter();submit();submit();await wait(()=>!el('modal').open)
 const data=await rows()
 assert.equal(data.length,1);assert.equal(data[0].amount,25000);assert.equal(data[0].type,'income');assert.equal(data[0].category_name,'Salary')
})
test('device family split survives JSON round trip, personal balances unaffected',async()=>{
 click('family');form().elements.group.value='Flat';form().elements.person.value='Mina';submit()
 await wait(()=>document.querySelector('[data-a="addPerson"]'))
 click('addPerson');form().elements.namedItem('name').value='Rina';submit()
 await wait(()=>form().textContent.includes('Rina')&&document.querySelector('[data-a="shareBill"]'))
 click('shareBill');form().elements.namedItem('title').value='Dinner';form().elements.total.value='1200';submit()
 await wait(()=>form().textContent.includes('Owes'))
 assert.match(form().textContent,/600/)
 assert.equal((await rows()).length,1)
 const copy=validateBackup(JSON.parse(backup(await snapshot(uid),'device')))
 assert.equal(copy.plan.family.entries[0].cents,120000)
 click('close')
})
test('receipt editable items saved only on confirm, salary SMS refusal and monthly subscription',async()=>{
 click('receipt');form().elements.receipt.value='Cafe\nCoffee 50\nTotal 50';submit()
 await wait(()=>form().elements.detailsNote)
 assert.equal((await rows()).length,1)
 form().elements.detailsNote.value='Coffee 50'
 form().elements.cat.value=[...form().elements.cat.options].find(o=>o.textContent.includes('Food')).value
 submit();await wait(()=>!el('modal').open)
 assert.ok((await rows()).some(r=>r.note==='Coffee 50'&&r.amount===50))
 click('notice');form().elements.notice.value='Salary received BDT 30,000';submit()
 await wait(()=>document.querySelector('[data-a="declineSalary"]'));click('declineSalary')
 assert.equal((await rows()).length,2)
 document.querySelector('[data-a="page"][data-v="Plan"]').click()
 click('addBill');form().elements.namedItem('name').value='Wifi';form().elements.amount.value='850';submit()
 await wait(()=>document.querySelector('[data-a="markBill"]'))
 click('afford');assert.equal(form().elements.bills.value,'850')
})

test('language switches immediately and Android voice opens a draft without saving',async()=>{
 if(el('modal').open)click('close')
 document.querySelector('nav [data-v="Overview"]').click()
 const n=(await rows()).length
 el('lang').value='bn-BD';el('lang').onchange()
 assert.equal(el('heading').textContent,'হোম')
 assert.match(document.querySelector('[data-a=receipt]').getAttribute('aria-label'),/রসিদ/)
 localStorage.voiceConsent='yes'
 let voiceLang
 w.HishabPhone.speak=lang=>voiceLang=lang
 el('mic').click()
 assert.equal(voiceLang,'bn-BD')
 el('say').value=''
 w.hishabSpeech('Coffee')
 await new Promise(ok=>setTimeout(ok,3200))
 assert.equal(el('modal').open,false)
 el('mic').click()
 w.hishabSpeech('70')
 assert.equal(el('say').value,'Coffee 70')
 assert.equal(el('modal').open,false)
 el('prompt').requestSubmit()
 await wait(()=>el('modal').open&&form().elements.amount)
 assert.equal(form().elements.amount.value,'70')
 click('close')
 el('lang').value='en-US';el('lang').onchange()
 assert.equal(el('heading').textContent,'Home')
 assert.equal((await rows()).length,n)
})
test('wallet artwork, selected wallet and real monthly budget parts',async()=>{
 document.querySelector('nav [data-v="Wallets"]').click()
 assert.equal(document.querySelectorAll('.purse').length,4)
 document.querySelector('[data-a="pocketOut"][data-v="bKash"]').click()
 assert.equal(form().elements.wallet.value,'bKash')
 click('close')
 document.querySelector('nav [data-v="Plan"]').click()
 assert.match(document.querySelector('.allocation').textContent,/60%/)
 click('budget');form().elements.cap.value='100';submit()
 await wait(()=>!el('modal').open)
 await wait(()=>document.querySelectorAll('.allocation .slice').length===2)
 assert.match(document.querySelector('.allocation').textContent,/50%/)
 document.querySelector('button.slice').click()
 assert.ok(el('modal').open)
})
test('Android share: credit, expense, refusal, repeated submit and sensitive text',async()=>{
 if(el('modal').open)click('close')
 const before=(await rows()).length
 const share=txt=>{
  w.HishabPhone.takeShare=()=>{w.HishabPhone.takeShare=()=>null;return txt}
  w.dispatchEvent(new w.Event('hishabshare'))
 }
 share('Tk. 20000.00 is withdrawn by cash')
 assert.match(form().textContent,/expenses/)
 click('ignoreBank')
 assert.equal((await rows()).length,before)
 let duplicates=0;globalThis.confirm=()=>{duplicates++;return true}
 share('Salary credited BDT 25,000. Available balance Tk 90,000')
 assert.equal(form().elements.cat.selectedOptions[0].textContent,'Salary')
 assert.match(form().textContent,/income/)
 submit();submit();await wait(()=>!el('modal').open)
 assert.equal(duplicates,1)
 share('Tk 575.00 debited for POS purchase')
 assert.equal(form().elements.cat.selectedOptions[0].textContent,'Shopping')
 submit();await wait(()=>!el('modal').open)
 const saved=await rows()
 assert.equal(saved.length,before+2)
 assert.ok(saved.some(x=>x.type==='expense'&&x.amount===575))
 for(const msg of ['OTP 123456 Tk 90 credited','Tk 500 pending','BDT 55','Tk 50 credited BDT 20 debited']){
  share(msg);assert.match(el('modal').textContent,/Nothing added/);click('close')
 }
 assert.equal((await rows()).length,before+2)
})
import {sharedPayment} from '../app/js/imports.js'
test('shared money in Bangla and English',()=>{
 for(const [s,k] of [['৳২৫০ জমা হয়েছে','credit'],['৳২৫০ উত্তোলন','withdraw'],['BDT: 250 credited','credit'],['Tk. 250 debited','debit'],['Payment to cafe Tk 250','purchase']]){
 const v=sharedPayment(s,'2026-12-20');assert.equal(v.kind,k);assert.equal(+v.amount,250)
 }
})

test('Smart Paste reads once on demand, protects private text and confirms both directions',async()=>{
 const count=(await rows()).length
 let reads=0
 w.HishabPhone.pastePayment=()=>{reads++;return 'Salary credited BDT 12,345.00 Ref PRIVATE'}
 assert.equal(reads,0)
 click('smartPaste')
 assert.equal(reads,1)
 assert.match(form().textContent,/income/)
 assert.doesNotMatch(form().textContent,/PRIVATE/)
 click('ignoreBank')
 assert.equal((await rows()).length,count)
 delete w.HishabPhone.pastePayment
 Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=> 'Tk 420.00 debited for POS purchase Ref PRIVATE'}})
 click('smartPaste');await wait(()=>el('modal').open)
 assert.match(form().textContent,/expenses/)
 submit();submit();await wait(()=>!el('modal').open)
 const saved=await rows()
 assert.equal(saved.length,count+1)
 assert.ok(saved.some(x=>x.amount===420&&x.type==='expense'))
 assert.doesNotMatch(JSON.stringify(saved),/PRIVATE/)
 navigator.clipboard.readText=async()=>{throw Error('blocked')}
 click('smartPaste');await wait(()=>el('modal').open)
 form().elements.notice.onpaste({preventDefault(){},clipboardData:{getData:()=> '৳৯৫০ জমা হয়েছে'}})
 assert.match(form().textContent,/income/)
 submit();await wait(()=>!el('modal').open)
 assert.ok((await rows()).some(x=>x.amount===950&&x.type==='income'))
 navigator.clipboard.readText=async()=> 'OTP 1234 BDT 90 credited'
 click('smartPaste');await wait(()=>el('modal').open)
 assert.match(el('modal').textContent,/Nothing added/)
 assert.equal((await rows()).length,count+2)
})
