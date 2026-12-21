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


import {walletNames,extraWallet,prepareEntry} from '../app/js/ledger.js'
import {funds} from '../app/js/finance.js'
import {validate68,evaluate68} from '../app/js/experience68.js'
import {preview} from '../app/js/safety.js'
test('new wallet, transfer balances, backup validation and no partial cloud import',()=>{
 const plan={opening:{Cash:100,Rocket:50,'Credit Card':0,'↳ উপহার':10},goals:[],regular:[]}
 assert.equal(walletNames(plan).length,7)
 assert.equal(extraWallet('↳ <img>'),false)
 assert.equal(funds({...plan,tools:{moves:[{from:'Cash',to:'Rocket',amount:1200}]}}).Rocket,62)
 const cat={id:'coffee',type:'expense',name:'Coffee'}
 const t=prepareEntry('local-a',{wallet:'Rocket',category_id:'coffee',title:'Coffee',date:'2026-01-01',amount:10},cat,null,{id:'a',at:'2026'})
 const data={profile:{localOnly:true,id:'local-a',plan,currency:'BDT',monthlySalary:0,overallBudget:0},categories:[cat],transactions:[t]}
 assert.ok(validateBackup(JSON.parse(backup(data,'device'))))
 assert.throws(()=>preview(data,{profile:{currency:'BDT'}},'demo'),/Device-only/)
})
test('range report and PDF payload, add Rocket, start 14 day challenge',async()=>{
 await wait(()=>document.querySelector('.today70'))
 click('focus70');click('print')
 let out=''
 w.HishabPhone.report71=s=>{out=s;return true}
 click('pdf71');assert.match(out,/→/);el('modal').close()
 click('hub66');click('run68');click('new68')
 form().elements.days.value='save';form().onchange();submit()
 await wait(()=>document.querySelector('.run68'))
 el('modal').close()
 document.querySelector('nav [data-v="Wallets"]').click()
 click('addPocket71');form().elements.initial.value='350';submit()
 await wait(()=>document.querySelector('[data-pocket=Rocket]'))
 assert.match(document.querySelector('[data-pocket=Rocket]').textContent,/350/)
})
test('challenge end date and strict duration',()=>{
 const c={start:'2026-02-28',days:14,cat:'',goal:100,base:5,confirmed:false}
 assert.ok(validate68({runs:[c]}))
 assert.equal(evaluate68(c,[],'2026-03-12',105).end,'2026-03-13')
 for(const days of [0,1.5,91])assert.throws(()=>validate68({runs:[{...c,days}]}))
})
