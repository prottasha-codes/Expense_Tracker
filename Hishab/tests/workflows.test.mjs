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
let alert={amount:'25000',date:'2026-12-19',wallet:'Bank',id:'example'}
w.HishabPhone={next:()=>alert?JSON.stringify(alert):'',dismiss:id=>{assert.equal(id,alert.id);alert=null}}
const el=id=>document.getElementById(id),click=k=>document.querySelector('[data-a="'+k+'"]').click()
const form=()=>el('edit')
const wait=async fn=>{for(let i=0;i<120;i++){if(fn())return;await new Promise(ok=>setTimeout(ok,20))}throw Error(el('modal').textContent)}
const submit=()=>form().requestSubmit()
await import('../app/js/home.js')
const uid=(await getMeta('localDeviceUser')).id
const rows=()=>getUserTransactions(uid)
test('Android bridge simulation: no automatic posting, No, Yes, double-submit and repeated event',async()=>{
 assert.match(form().textContent,/Salary/)
 assert.equal((await rows()).length,0)
 click('declineSalary');assert.equal(alert,null)
 assert.equal((await rows()).length,0)
 const msg={amount:'25000',date:'2026-12-19',wallet:'Bank',id:'real-test'}
 alert=msg;w.dispatchEvent(new w.Event('salaryalert'))
 submit();submit();await wait(()=>alert===null)
 const data=await rows()
 assert.equal(data.length,1);assert.equal(data[0].amount,25000);assert.equal(data[0].type,'income');assert.equal(data[0].category_name,'Salary')
 alert=msg;w.dispatchEvent(new w.Event('salaryalert'))
 assert.equal(alert,null);assert.equal((await rows()).length,1)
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
 form().elements.cat.value=form().elements.cat.options[1].value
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
