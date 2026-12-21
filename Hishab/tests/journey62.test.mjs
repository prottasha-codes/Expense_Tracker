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
import {favorite,forecast,repeatDraft,flowerWeek,plant} from '../app/js/journey62.js'
import {voiceText} from '../app/js/stable.js'
const tea={id:'a',wallet:'Cash',type:'expense',amount:150,date:'2024-02-02',title:'Tea',category_id:'food'}
test('forecast rounds once and ignores future, other months and removed rows',()=>{
 const rows=[tea,{...tea,deleted:true},{...tea,date:'2024-02-11'},{...tea,date:'2024-01-31'}]
 assert.deepEqual(forecast(rows,'2024-02-10',1000),{days:10,left:19,spent:150,future:285,estimate:715})
 assert.equal(forecast(rows,'2024-02-29',50).estimate,50)
})
test('seven days cross months, future never awarded, adding an expense revokes bloom',()=>{
 const marks=['2024-01-31','2024-02-02','2024-02-03']
 assert.deepEqual(flowerWeek('2024-01-30',marks,'2024-02-03',[tea]).map(x=>x.status),['open','bloom','open','spent','pending','pending','pending'])
 assert.equal(flowerWeek('2024-01-30',marks,'2024-02-03',[{...tea,deleted:true}])[3].status,'bloom')
 assert.ok(plant(4,2).includes('🪙'))
})
test('quick entries drop identity, notes and receipt information',()=>{
 const today='2024-02-12'
 assert.equal(favorite([tea],today).entry,undefined)
 const t=favorite([tea,{...tea,date:today,note:'private',id:'b'}],today)
 assert.equal(t.rank.get('coffee'),2)
 assert.deepEqual(Object.keys(repeatDraft(t.entry,today)).sort(),['amount','category_id','date','title','wallet'])
})
test('Bangla speech variants',()=>{
 assert.match(voiceText('আড়াইশো টাকা খরচ অইছে'),/250 টাকা খরচ/)
 assert.match(voiceText('হপ্তায় দেড়শ টাকা রাইখা দিছি'),/সাপ্তাহিক 150 টাকা রাখছি/)
})
test('home, no-spend, price question, system theme, no implicit expense',async()=>{
 await wait(()=>document.querySelector('.smart62'))
 click('future62');assert.ok(el('modal').open);el('modal').close()
 click('bloom62');click('start62');assert.equal(document.querySelectorAll('[data-a=mark62]').length,7);el('modal').close()
 el('say').value='৫,০০০ টাকার জুতা কেনা যাবে?'
 el('prompt').requestSubmit();await wait(()=>form()?.elements.price51)
 assert.equal(form().elements.price51.value,'5000')
 assert.ok(el('estimate51').textContent.length>0)
 el('modal').close();click('style61')
 assert.equal(form().elements.mode.value,'auto')
 assert.equal(document.querySelectorAll('[data-a=edit]').length,0)
})
