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
import {island,findRows,monthFacts,thumbnail} from '../app/js/hishu63.js'
import {voiceText} from '../app/js/stable.js'
test('Bangla regional voice and Banglish variants',()=>{
 for(const [s,x] of [['দেড় হাজার টাকা খরচ অইয়া গেছে','1500'],['আড়াই হাজার টাকা হইলো','2500'],['der hajar khoroch hoilo','1500'],['arai hazar','2500']])assert.ok(voiceText(s).includes(x))
})
test('island has five progressive milestones',()=>{
 for(const [n,k] of [[10,'bud63'],[25,'tree63'],[50,'hut63'],[75,'flowers63'],[100,'crown63']]){
  assert.ok(island(n).includes(k));assert.ok(!island(n-1).includes(k))
 }
})
const a={date:'2026-01-01',title:'Tea',amount:1250,wallet:'Cash',type:'expense',category_id:'coffee'}
test('search includes receipts without showing removed items',()=>{
 const rows=[a,{...a,deleted:true},{...a,title:'Bus',receiptItems:['Dhaka fare']}]
 assert.deepEqual(findRows(rows,'tea ১,২৫০ খরচ',()=>''),[a])
 assert.equal(findRows(rows,'ঢাকা',()=>'ঢাকা').length,2)
 assert.equal(findRows(rows,'fare',()=>null).length,1)
})
test('monthly story handles year boundary and ignores future and deleted',()=>{
 const m=monthFacts([a,{...a,amount:3,date:'2025-12-02'},{...a,amount:5,date:'2025-12-23'},{...a,deleted:true},{...a,date:'2026-01-22'},{...a,date:'2026-01-09',type:'income',amount:900}],'2026-01-10')
 assert.deepEqual(m.peak,['2026-01-01',125000]);assert.equal(m.before,3);assert.equal(m.now,1250);assert.deepEqual(m.best,[2,90000])
})
test('local thumbnail rejects script files and large inputs',async()=>{
 await assert.rejects(thumbnail({type:'image/svg+xml',size:50}))
 await assert.rejects(thumbnail({type:'image/png',size:5000001}))
})
test('history, masking outside home, thumb layout, category custom color, story and search',async()=>{
 const q=s=>document.querySelector(s)
 await wait(()=>q('.tools63'))
 click('hand63');assert.ok(q('.thumb63'))
 click('find63');assert.ok(el('find63'));el('modal').close()
 click('journey63');assert.ok(q('.facts63'));el('modal').close()
 click('garden61');assert.ok(q('.island63'));click('preview63');assert.ok(q('.crown63'));el('modal').close()
 q('#nav [data-v=Timeline]').click();click('mask')
 assert.ok(document.body.classList.contains('masked'))
 q('#curtain63 button').click();assert.ok(!document.body.classList.contains('masked'))
 q('#nav [data-v=Overview]').click()
 click('categories');click('catEdit')
 const f=form().elements
 f.name.value='Hishu fun';f.tint63.value='#de3344';submit()
 await wait(()=>el('modal').textContent.includes('Hishu fun'))
 assert.match(el('modal').innerHTML,/222, 51, 68|de3344/i)
})

