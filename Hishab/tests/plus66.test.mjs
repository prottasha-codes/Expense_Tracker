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

import {pattern,impact,safeExtras} from '../app/js/plus66.js'
test('three distinct days, today exclusion, expense only',()=>{
 const rows=[1,2,3].map(i=>({date:'2026-12-0'+i,title:'Tea',amount:20,wallet:'Cash',type:'expense'}))
 assert.equal(pattern(rows,'2026-12-04').days.size,3)
 assert.equal(pattern(rows,'2026-12-03'),undefined)
 assert.equal(pattern([...rows.slice(1),rows[2]],'2026-12-04'),undefined)
 assert.deepEqual(impact(10000,6000,2500),{pct:85,left:1500})
 assert.throws(()=>safeExtras({groups:['../'],wishes:[]}))
})
test('wish list, no posting until confirmation, navigation and preferences',async()=>{
 await wait(()=>document.querySelector('[data-a=hub66]'))
 click('hub66');click('wish66')
 form().elements.wishName.value='Shoes';form().elements.price.value='2500'
 click('keep66');assert.match(form().textContent,/Shoes/)
 form().querySelector('[data-a=wish66][data-v="0"]').click()
 click('buy66');assert.equal(form().elements.amount.value,'2500')
 el('modal').close()
 click('hub66');click('pool66');assert.ok(form().querySelector('[data-a=login]'))
 el('modal').close()
 click('profile65');form().elements.nick.value='Nila';form().elements.large.checked=true
 submit();await wait(()=>document.body.classList.contains('large66'))
 assert.match(document.querySelector('.strip65').textContent,/Nila/)
})

