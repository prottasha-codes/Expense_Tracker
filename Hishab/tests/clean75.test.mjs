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

const el=id=>document.getElementById(id),click=k=>document.querySelector('[data-a="'+k+'"]').click()
const form=()=>el('edit')
const wait=async fn=>{for(let i=0;i<120;i++){if(fn())return;await new Promise(ok=>setTimeout(ok,20))}throw Error(el('modal').textContent)}
const submit=()=>form().requestSubmit()
await import('../app/js/home.js')



test('Web first visit: practice, skip, reopen tools and switch language without posting',async()=>{
 const first=document.querySelector('.first57')
 assert.ok(first.classList.contains('welcome77'))
 assert.equal(document.body.dataset.mode76,'simple')
 first.querySelector('[data-a=introNext]').click()
 for(let step=1;step<=3;step++){
  assert.equal(document.querySelector('progress').value,step)
  el('modal').querySelector('[data-a=tourTry]').click()
  assert.ok(el('tourResult').textContent)
  el('modal').querySelector(step===3?'[data-a=introDone]':'[data-a=introNext]').click()
 }
 assert.equal(document.querySelector('.first57'),null)
 assert.ok(document.querySelector('#start .recent75'))
 const picture=document.querySelector('.empty77 img')
 assert.ok(readFileSync('app/'+picture.getAttribute('src')).length>0)
 assert.equal(document.querySelectorAll('.welcome65').length,0)
 click('sample77')
 assert.match(el('say').value,/২০|20/)
 assert.equal(el('modal').open,false)
 assert.ok(document.querySelector('.discover63 .gardenRow'))
 click('hub66')
 for(const key of ['garden61','monthlyStory','introNext'])assert.ok(el('modal').querySelector('[data-a='+key+']'))
 click('close')
 el('lang').value='en-US'
 el('lang').dispatchEvent(new w.Event('change'))
 assert.match(document.querySelector('.recent75').textContent,/Recent activity/)
 assert.equal(document.querySelectorAll('.recent75 .line').length,0)
})

test('Voice below balance, mode changes keep drafts, bilingual search, repeat and duplicate protection',async()=>{
 const dock=el('voice76')
 assert.equal(dock.previousElementSibling,document.querySelector('.sky60'))
 assert.ok(dock.contains(el('conversation')))
 assert.ok(document.querySelector('.discover63 [data-a=focus70]'))
 el('say').value='Tea 50'
 for(const style of ['simple','fun','simple']){
  document.querySelector('.switch76 [data-v='+style+']').click()
  assert.equal(dock.previousElementSibling,document.querySelector('.sky60'))
  assert.equal(document.body.dataset.mode76,style)
  assert.equal(el('say').value,'Tea 50')
  assert.equal(document.querySelectorAll('#prompt').length,1)
 }
 click('hub66')
 const search=el('modal').querySelector('input[type=search]')
 for(const term of ['garden','বাগান']){
  search.value=term;search.dispatchEvent(new w.Event('input'))
  assert.equal(el('modal').querySelector('[data-a=garden61]').hidden,false)
  assert.equal(el('modal').querySelector('[data-a=monthlyStory]').hidden,true)
 }
 click('close')
 el('prompt').requestSubmit()
 await wait(()=>el('modal').open)
 submit()
 await wait(()=>document.querySelector('.again76 button'))
 const count=()=>document.querySelectorAll('.recent75 .line').length
 assert.equal(count(),1)
 document.querySelector('.again76 button').click()
 assert.equal(form().elements.amount.value,'50')
 assert.equal(count(),1)
 globalThis.confirm=()=>false
 submit()
 await wait(()=>el('err').textContent)
 assert.equal(count(),1)
 globalThis.confirm=()=>true
 submit()
 await wait(()=>!el('modal').open&&count()===2)
 const slice=document.querySelector('circle[data-a=cat]')
 slice.dispatchEvent(new w.Event('focusin',{bubbles:true}))
 assert.ok(document.querySelector('.split75 .lit76'))
})
