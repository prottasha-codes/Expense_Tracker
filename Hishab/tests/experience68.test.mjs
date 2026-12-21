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
import {simulate68,evaluate68,validate68,mood68} from '../app/js/experience68.js'
test('projection, moods, challenge boundaries and claim eligibility',()=>{
 assert.equal(simulate68(16500,3000,6500),7000)
 assert.equal(simulate68(300,500,0,10),-190)
 assert.equal(mood68(500,450,0,0,'2026-12-03'),'think')
 assert.equal(mood68(500,450,400,400,'2026-12-03'),'party')
 const c={start:'2026-12-30',days:3,cat:'food',base:0,confirmed:true,goal:0}
 assert.ok(validate68({runs:[c]}))
 assert.equal(evaluate68(c,[],'2027-01-01',0).earned,false)
 assert.equal(evaluate68(c,[],'2027-01-02',0).earned,true)
 assert.equal(evaluate68(c,[{date:'2027-01-01',type:'expense',category_id:'food'}],'2027-01-02',0).earned,false)
 const s={...c,cat:'',goal:1000,days:30}
 assert.equal(evaluate68(s,[],'2027-02-01',999).earned,false)
 assert.equal(evaluate68(s,[],'2027-02-01',1000).earned,true)
})
test('demo does not post, simulator and dashboard controls, challenge start',async()=>{
 await wait(()=>document.querySelector('.mood68'))
 const balance=document.querySelector('.sky60 strong').textContent
 click('hub66');click('demo68');click('demo68');click('demo68')
 assert.match(form().textContent,/950/);el('modal').close()
 assert.equal(document.querySelector('.sky60 strong').textContent,balance)
 click('sim68');form().elements.earn.value='500';form().elements.cost.value='200';form().oninput()
 assert.match(form().querySelector('output').textContent,/300/);el('modal').close()
 click('hub66');click('layout68')
 form().querySelector('[value=garden]').checked=false
 click('down68');submit()
 await wait(()=>document.querySelector('.gardenRow')?.hidden)
 click('hub66');click('run68');click('new68');submit()
 await wait(()=>document.querySelector('.run68'))
})
