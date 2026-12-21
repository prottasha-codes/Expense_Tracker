import test from 'node:test'
import assert from 'node:assert/strict'
import 'fake-indexeddb/auto'
import {readFileSync} from 'node:fs'
import {JSDOM} from 'jsdom'
import {initializeTestEnvironment,assertFails} from '@firebase/rules-unit-testing'
import {doc,setDoc,getDoc,runTransaction,deleteDoc} from 'firebase/firestore'
import * as L from '../app/js/ledger.js'
import * as D from '../app/js/device-store.js'
import * as I from '../app/js/idb.js'
import {cloudStore} from '../app/js/cloud-store.js'
const legacy={id:'old',user_id:'a',amount:1.01,amountMinor:101,category_id:'food',category_name:'Food',createdBy:'a',wallet:'',source:'legacy',date:'2024-01-01',type:'expense',title:'Tea',note:'keep',extra:'preserved',updated_at:'2024'}
const cat={id:'food',user_id:'a',name:'Food',type:'expense',monthly_budget:70}
const draft={title:'Tea',amount:'0.29',date:'2024-02-29',wallet:'Cash'}
const entry=L.prepareEntry('a',draft,cat,null,{id:'r1',at:'2025'},'text')
const edited=L.prepareEntry('a',draft,cat,legacy,{id:'op',at:'2025'})
const req={was:0,cap:123,updates:[{id:'food',was:70,amount:25}]}
const plan={opening:{Cash:100},goals:[],regular:[]}
test('Decimal, date, category, ownership validation',()=>{
 for(const n of [NaN,Infinity,1.234,-1,'','1e5'])assert.throws(()=>L.minor(n))
 for(const patch of [{amount:0},{date:'2025-02-29'},{wallet:'Unknown'},{title:' '}])assert.throws(()=>L.prepareEntry('a',{...draft,...patch},cat,null,{}))
 assert.throws(()=>L.prepareEntry('b',draft,cat,legacy,{}))
 assert.equal(edited.extra,'preserved');assert.equal(entry.amountMinor,29)
})
test('Legacy balances, opening and selected period',()=>{
 const list=[legacy,entry,{...entry,type:'income',amount:0.1},{...entry,deleted:1}]
 assert.equal(L.balance(list,{Cash:2}),.8)
 assert.equal(L.balance(list,{Cash:2},'Cash'),1.81)
 assert.equal(L.getTransactions(list,{account:'Cash'}).length,2)
 assert.equal(L.getSpendingSummary(list,2).remaining,.7)
 assert.equal(L.getDashboard(list,{Cash:2},[entry]).spent,.29)
})
async function suite(store,read,profile){
 await store.commit('a',[],[legacy])
 await store.commit('a',[legacy],[edited])
 await store.commit('a',[legacy],[edited])
 assert.deepEqual(await read('old'),edited)
 await assert.rejects(store.commit('a',[legacy],[{...edited,title:'stale'},entry]),/Changes detected/)
 assert.equal(await read('r1'),undefined)
 await assert.rejects(store.commit('a',[legacy],[]),/Changes detected/)
 await store.commit('a',[edited],[legacy])
 assert.deepEqual(await read('old'),legacy)
 await store.commit('a',[legacy],[])
 assert.equal(await read('old'),undefined)
 await store.commit('a',[],[legacy])
 const res=await Promise.allSettled(['one','two'].map(title=>store.commit('a',[legacy],[{...edited,title}])))
 assert.equal(res.filter(r=>r.status==='fulfilled').length,1)
 await store.savePlan('a',L.emptyPlan(),plan)
 await assert.rejects(store.savePlan('a',L.emptyPlan(),{...plan,regular:['x']}),/Changes detected/)
 await store.saveBudget('a',req)
 await assert.rejects(store.saveBudget('a',{...req,was:123,cap:120,updates:[{id:'food',was:70,amount:30}]}))
 assert.equal((await profile()).overallBudget,123)
}
test('IndexedDB atomic changes, parallel updates, stale delete, undo and plans',async()=>{
 for(const k of ['localDeviceUser','currentUser'])await I.setMeta(k,{id:'a',overallBudget:0})
 await I.putCategory(cat)
 await suite(D,async id=>(await I.getUserTransactions('a')).find(t=>t.id===id),()=>I.getMeta('localDeviceUser'))
 assert.deepEqual(await I.getMeta('plan:a'),plan)
 assert.equal((await I.getUserCategories('a'))[0].monthly_budget,25)
})
test('Firestore emulator only: concurrency, separation and atomic budgets',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-hishab-security',firestore:{host:'127.0.0.1',port:18792,rules:readFileSync('firestore.rules','utf8')}})
 try{
 await env.clearFirestore()
 const db=env.authenticatedContext('a').firestore()
 const root=id=>doc(db,'wallets',id)
 const store=cloudStore(root,doc,fn=>runTransaction(db,fn))
 await setDoc(root('a'),{name:'Test',monthlySalary:0,currency:'BDT',overallBudget:0})
 const category=doc(root('a'),'categories','food')
 await setDoc(category,cat)
 await suite(store,async id=>(await getDoc(doc(root('a'),'transactions',id))).data(),async ()=>(await getDoc(root('a'))).data())
 assert.equal((await getDoc(category)).data().monthly_budget,25)
 assert.deepEqual((await getDoc(root('a'))).data().plan,plan)
 for(const other of [env.unauthenticatedContext(),env.authenticatedContext('b')]){
  const ref=doc(other.firestore(),'wallets/a/transactions/old')
  await assertFails(getDoc(ref));await assertFails(setDoc(ref,entry));await assertFails(deleteDoc(ref))
 }
 } finally{await env.cleanup()}
})
test('Page: multi-entry, confirm twice, undo, timeline, wallet, plan and trends',async()=>{
 await I.putCategory({...cat,id:'transport',name:'Transport'})
 const dom=new JSDOM(readFileSync('app/index.html','utf8'),{url:'https://localhost/'})
 const w=dom.window
 w.scrollTo=()=>{}
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
 w.HTMLDialogElement.prototype.close=function(){this.open=false}
 Object.assign(globalThis,{window:w,document:w.document,localStorage:w.localStorage,sessionStorage:w.sessionStorage,FormData:w.FormData})
 w.localStorage.uiLang='en-US'
 w.LanguageModel={availability:async()=>'available',create:async()=>({destroy(){},prompt:async(s,opts)=>{
   assert.ok(opts.responseConstraint)
   return JSON.stringify({intent:s.includes('surplus')?'net':'entry',period:'this month',wallet:'unknown',categories:['Food']})
 }})}
 await import('../app/js/home.js')
 const el=id=>document.getElementById(id), click=a=>document.querySelector('[data-a="'+a+'"]').click()
 el('say').value='চা ৩০, bus 50'
 el('prompt').requestSubmit()
 assert.equal(el('edit').querySelectorAll('details').length,2)
 const wait=()=>new Promise(r=>setTimeout(r,100))
 el('edit').requestSubmit();el('edit').requestSubmit();await wait()
 assert.equal(el('err').textContent,'')
 assert.equal((await I.getUserTransactions('a')).length,3)
 click('undo');await wait()
 assert.equal((await I.getUserTransactions('a')).length,1)
 for(const p of ['Timeline','Wallets','Plan','Trends','Overview']){
 document.querySelector('[data-a="page"][data-v="'+p+'"]').click()
 assert.equal(el('heading').textContent,({Overview:'Home',Timeline:'History',Wallets:'Wallets',Plan:'Budget',Trends:'Compare'})[p])
 }
 click('budget');el('edit').elements.cap.value='789';el('edit').requestSubmit();await wait()
 assert.equal((await I.getMeta('localDeviceUser')).overallBudget,789)
 document.querySelector('[data-a="page"][data-v="Wallets"]').click()
 click('opening');el('edit').elements.balance.value='42.29';el('edit').requestSubmit();await wait()
 assert.equal((await I.getMeta('plan:a')).opening.Cash,42.29)
 document.querySelector('[data-a="page"][data-v="Plan"]').click()
 click('goal');el('edit').elements.namedItem('name').value='Laptop';el('edit').elements.target.value='12';el('edit').requestSubmit();await wait()
 assert.equal((await I.getMeta('plan:a')).goals[0].name,'Laptop')

 globalThis.confirm=()=>true
 let blob
 URL.createObjectURL=x=>{blob=x;return 'blob:test'}
 w.HTMLAnchorElement.prototype.click=()=>{}
 click('backup');for(let i=0;i<30&&!blob;i++)await wait()
 const file=JSON.parse(await blob.text())
 assert.equal(file.transactions.length,1)
 assert.equal(file.profile.overallBudget,789)
 assert.equal(file.plan.goals[0].name,'Laptop')
 assert.equal(file.plan.opening.Cash,42.29)
 assert.ok(!JSON.stringify(file).includes('token'))

})


test('Six illustrated shortcuts, draft correction and questions do not auto-save',async()=>{
 const input=document.getElementById('say')
 const form=document.getElementById('prompt')
 const editor=()=>document.getElementById('edit')
 const click=k=>document.querySelector('[data-a="'+k+'"]').click()
 assert.equal(document.querySelectorAll('#tiles img').length,6)
 click('tile')
 assert.equal(editor().elements.amount.value,'')
 click('close')
 input.value='Coffee 50'
 form.requestSubmit()
 click('close')
 input.value='আগেরটার amount ৩০০ করো'
 form.requestSubmit()
 assert.equal(editor().elements.amount.value,'300')
 click('close')
 input.value='এই মাসে কত টাকা save করতে পেরেছি?'
 form.requestSubmit()
 assert.match(document.getElementById('answer').textContent,/Income minus spending/)
 const rows=await I.getUserTransactions('a')
 assert.equal(rows.length,1)
})



test('Gemini UI with simulated model routes questions, requires review and supports cancellation',async()=>{
 const el=id=>document.getElementById(id)
 const wait=()=>new Promise(r=>setTimeout(r,50))
 el('aiSwitch').click();await wait()
 el('say').value='Show my surplus'
 el('prompt').requestSubmit();await wait()
 assert.match(el('answer').textContent,/Gemini Nano .*Income minus spending/)
 el('say').value='mocha 119'
 el('prompt').requestSubmit();await wait()
 assert.equal(el('edit').elements.amount.value,'119')
 assert.match(el('edit').elements.cat.selectedOptions[0].textContent,/Food/)
 document.querySelector('[data-a="close"]').click()
 el('say').value='mocha 121'
 el('prompt').requestSubmit()
 el('aiSwitch').click();await wait()
 assert.equal(el('modal').open,false)
 assert.equal((await I.getUserTransactions('a')).length,1)
})
test('health panel reports local counts only',()=>{
 const click=a=>document.querySelector('[data-a="'+a+'"]').click()
 window.dispatchEvent(new window.Event('offline'))
 click('privacy');click('health')
 const panel=document.getElementById('modal').textContent
 assert.match(panel,/Offline events · 1/)
 assert.doesNotMatch(panel,/mocha|Coffee|@/)
 click('close')
})
test('Five simulated users with separate clients, reconnect and isolation',async()=>{
 const {disableNetwork,enableNetwork,getDocFromServer}=await import('firebase/firestore')
 const env=await initializeTestEnvironment({projectId:'demo-hishab-security',firestore:{host:'127.0.0.1',port:18792,rules:readFileSync('firestore.rules','utf8')}})
 try{
  for(let n=1;n<=5;n++){
   const id='pilot'+n
   const first=env.authenticatedContext(id).firestore(),second=env.authenticatedContext(id).firestore()
   const path='wallets/'+id+'/transactions/demo'
   const ref=doc(second,path)
   await setDoc(doc(first,path),{...entry,id:"demo",user_id:id,createdBy:id,amount:n,amountMinor:n*100})
   assert.equal((await getDocFromServer(ref)).data().amount,n)
   await disableNetwork(second)
   await setDoc(doc(first,path),{...entry,id:"demo",user_id:id,createdBy:id,amount:n+10,amountMinor:(n+10)*100})
   await enableNetwork(second)
   assert.equal((await getDocFromServer(ref)).data().amount,n+10)
   await assertFails(getDocFromServer(doc(second,'wallets/pilot'+(n%5+1)+'/transactions/demo')))
  }
 }finally{await env.cleanup()}
})


test('Two clients, fee and transfer commit together and stale plan writes fail',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-hishab50',firestore:{host:'127.0.0.1',port:18792,rules:readFileSync('firestore.rules','utf8')}})
 try{
  const db=env.authenticatedContext('a').firestore(),other=env.authenticatedContext('a').firestore()
  const root=id=>doc(db,'wallets',id),remote=doc(other,'wallets','a')
  const store=cloudStore(root,doc,fn=>runTransaction(db,fn))
  const before=L.emptyPlan(),next={...before,tools:{debts:[],moves:[{id:'move',from:'Bank',to:'Cash',amount:10000,fee:29,date:'2024-02-29'}],challenges:[]}}
  await setDoc(root('a'),{name:'Test',monthlySalary:0,currency:'BDT',overallBudget:0,plan:before})
  await setDoc(doc(root('a'),'categories','food'),cat)
  const fee=L.prepareEntry('a',draft,cat,null,{id:crypto.randomUUID(),at:new Date().toISOString()})
  await store.savePlan('a',before,next,fee)
  assert.deepEqual((await getDoc(remote)).data().plan,next)
  assert.equal((await getDoc(doc(remote,'transactions',fee.id))).data().amountMinor,29)
  await store.savePlan('a',before,next,fee)
  const stale={...fee,id:crypto.randomUUID()}
  await assert.rejects(store.savePlan('a',before,{...before,regular:['stale']},stale))
  assert.equal((await getDoc(doc(remote,'transactions',stale.id))).exists(),false)
 }finally{await env.cleanup()}
})
