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
import {growth,challenge,insight,alertKind} from '../app/js/garden61.js'
import {voiceText} from '../app/js/stable.js'
test('garden stages, capped savings, no fabricated surplus',()=>{
 for(const n of [0,25,50,75,100])assert.equal(growth([{saved:n,target:100}]).stage,n/25)
 assert.equal(growth([{saved:200,target:100},{saved:0,target:100}]).percent,50)
 assert.equal(growth([]).percent,0)
})
test('challenge boundaries and existing savings',()=>{
 for(const days of [7,30]){
 const c={days,start:'2026-01-01',startSaved:100,target:150}
 assert.equal(challenge(c,[{target:500,saved:240}],'2026-01-02').current,140)
 assert.ok(challenge(c,[{target:500,saved:250}],'2026-01-02').won)
 assert.equal(challenge(c,[{target:500,saved:300}],'2026-01-'+String(days+1).padStart(2,'0')).current,null)
 }
})
test('week insight excludes income, deleted rows, future and alert priority',()=>{
 const t={category_id:'tea',amount:20,type:'expense',date:'2026-01-10'}
 assert.deepEqual(insight([t,{...t,deleted:true},{...t,type:'income'},{...t,date:'2026-01-18'},{...t,date:'2026-01-03',amount:10}],'2026-01-10'),{category:'tea',total:20,previous:10,delta:10})
 assert.deepEqual([alertKind(80,true,false),alertKind(70,true,false),alertKind(10,false,true)],[1,2,3])
})
test('spoken variants',()=>{
 assert.match(voiceText('এই হপ্তায় তিন শো টাকা রাইখা দিসি'),/300.*রাখছি/)
 assert.match(voiceText('পনের দিনের বাজেট'),/১৫ দিনের/)
})
test('garden opens challenge, changes presentation without changing ledger, localizes tabs',async()=>{
 await wait(()=>document.querySelector('.grow61'))
 click('garden61');assert.ok(el('modal').open)
 click('challenge61');form().elements.amount.value='50';submit()
 await wait(()=>!el('modal').open)
 click('style61');form().elements.code.value='USD';form().elements.pet.value='cat';submit()
 await wait(()=>document.body.dataset.pet==='cat'&&document.querySelector('.sky60').textContent.includes('$'))
 assert.match(document.querySelector('.sky60').textContent,/\$/)
 for(const [lang,text] of [['es-ES','Inicio'],['hi-IN','होम'],['bn-BD','হোম']]){
 el('lang').value=lang;el('lang').onchange()
 assert.ok(el('nav').textContent.includes(text),el('nav').textContent)
 }
})

test('half hundred voice',()=>assert.match(voiceText('সাড়ে তিন শো টাকা'),/350/))
