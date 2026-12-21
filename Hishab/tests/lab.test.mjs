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
test('create edit budget copy remove archive restore',async()=>{
 click('categories');click('catEdit')
 form().elements.name.value='Kitten'
 form().querySelectorAll('[name=icon]')[2].checked=true
 submit();await wait(()=>el('modal').textContent.includes('Kitten'))
 const cat=document.querySelector('[data-a=catEdit][data-v^=custom-]'),id=cat.dataset.v
 cat.click();form().elements.name.value='Pet';submit();await wait(()=>el('modal').textContent.includes('Pet'))
 el('modal').close()
 const pick=(a,v)=>document.querySelector('[data-a="'+a+'"][data-v="'+v+'"]').click()
 pick('page','Plan')
 const set=async(k,n)=>{pick('limit',k);form().elements.limit.value=n;submit();await wait(()=>!el('modal').open)}
 const other=Array.from(document.querySelectorAll('[data-a=limit]')).find(x=>x.dataset.v!==id).dataset.v
 await set(id,500);await set(other,600)
 pick('moveLimit','1');await set(other,300)
 click('copyLimits');submit();await wait(()=>!el('modal').open)
 const maps=Object.values((await getMeta('plan:'+uid)).limits)
 assert.deepEqual(maps,[{[id]:500,[other]:600},{[other]:300,[id]:500}])
 pick('limit',id);click('clearLimit');await wait(()=>!el('modal').open)
 click('categories');pick('catEdit',id);click('archiveCat');submit();await wait(()=>!el('modal').open)
 assert.deepEqual((await getMeta('plan:'+uid)).archivedCats,[id])
 click('categories');pick('catEdit',id);submit();await wait(()=>!el('modal').open)
 assert.deepEqual((await getMeta('plan:'+uid)).archivedCats,[])
 pick('page','Overview')
})
test('camera denied and granted',async()=>{
 click('receipt')
 const video=el('cam')
 Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{throw Error()}}})
 click('useCam');await wait(()=>el('scanState').textContent.includes('denied'))
 video.play=async()=>{}
 navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[]})
 click('useCam');await wait(()=>!document.querySelector('[data-a=snap]').hidden)
 el('modal').close()
})
test('native suggestion requires explicit decision and cannot repeat',async()=>{
 let raw=JSON.stringify({kind:'purchase',date:'2026-03-03',id:'bill',amount:'250',sender:'App',wallet:'Bank'})
 const original=raw
 Object.assign(w.HishabPhone,{next:()=>raw,dismiss:()=>raw=''})
 const trigger=()=>w.dispatchEvent(new w.Event('salaryalert'))
 trigger();click('ignoreBank');assert.equal(raw,'');assert.equal((await rows()).length,0)
 raw=original;trigger();form().elements.amount.value='245';submit();await wait(()=>!el('modal').open)
 assert.equal((await rows())[0].amount,245)
 raw=original;trigger();assert.equal(raw,'');assert.equal((await rows()).length,1)
})


test('review by ID, wallet and account isolation',async()=>{
 const data=[{kind:'credit',amount:'223',wallet:'Nagad',id:'a',owner:uid},{kind:'purchase',amount:'344',id:'b',owner:uid},{kind:'credit',amount:'678',id:'x',owner:'another'}]
 Object.assign(w.HishabPhone,{next:()=>JSON.stringify(data[0]),pendingAlerts:()=>JSON.stringify(data),dismiss:()=>{}})
 w.dispatchEvent(new w.Event('salaryalert'))
 assert.equal(document.querySelectorAll('[data-a=openAlert]').length,2)
 assert.equal(document.querySelector('[data-v="x"]'),null)
 click('openAlert')
 assert.equal(form().elements.wallet.value,'Nagad')
 assert.equal(form().elements.cat.selectedOptions[0].textContent,'Other Income')
 el('modal').close()
 delete w.HishabPhone.next
})
