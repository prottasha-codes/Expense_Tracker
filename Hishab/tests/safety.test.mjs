import 'fake-indexeddb/auto'
import {IDBFactory} from 'fake-indexeddb'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {initializeTestEnvironment} from '@firebase/rules-unit-testing'
import {doc,runTransaction,setDoc,getDoc,getDocs,collection,deleteDoc} from 'firebase/firestore'
import {startLocalOnlySession,loadUserData} from '../app/js/api.js'
import {commit,savePlan} from '../app/js/device-store.js'
import {prepareEntry,emptyPlan} from '../app/js/ledger.js'
import {snapshot,preview,copyWallet,backup,stableRead} from '../app/js/safety.js'
import {restoreCopy,validateBackup} from '../app/js/recovery.js'
const session=await startLocalOnlySession({overallBudget:500})
const uid=session.id,{categories}=await loadUserData(uid)
const title='চা < 50 & "snacks" > 20 ☕'
const row=prepareEntry(uid,{amount:'45.50',title,date:'2026-12-19',wallet:'Cash'},categories[0],null,{id:'one',at:'2026-12-19'})
const plan={opening:{Cash:80},goals:[{name:'ল্যাপটপ',saved:30,target:500}],regular:['Coffee']}
await commit(uid,[],[row])
await savePlan(uid,emptyPlan(),plan)
const local=await snapshot(uid)
const raw=backup(local,'device')
const data=JSON.parse(raw)
const account={profile:{name:'Account',monthlySalary:0,currency:'BDT',overallBudget:700},categories:[{...categories[0],id:'food',user_id:'alpha'}],transactions:[]}
test('local snapshot, valid symbols, legacy JSON, cold recovery and original intact',async()=>{
 assert.equal(data.transactions[0].title,title)
 assert.equal(data.profile.email,undefined)
 const read=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
 const old=globalThis.indexedDB
 try{
  globalThis.indexedDB=new IDBFactory()
  assert.equal((await indexedDB.databases()).length,0)
  for(let i=0;i<2;i++){
   const key=await restoreCopy(JSON.parse(raw))
   const db=await read(indexedDB.open('hishab-copy-'+key))
   const tx=db.transaction(['transactions','meta','categories'])
   const [rows,meta,cats]=await Promise.all(['transactions','meta','categories'].map(k=>read(tx.objectStore(k).getAll())))
   assert.equal(rows.length,1);assert.equal(rows[0].title,title);assert.equal(rows[0].amount,45.5)
   assert.equal(rows[0].user_id,meta.find(m=>m.key==='localDeviceUser').value.id)
   assert.deepEqual(meta.find(m=>m.key.startsWith('plan:')).value,plan)
   assert.equal(cats.length,categories.length);db.close()
  }
 }finally{globalThis.indexedDB=old}
 assert.deepEqual(await snapshot(uid),local)
 await assert.rejects(snapshot('other'))
})
test('reject duplicate ID, duplicate operation, missing or inconsistent category and amount before writes',()=>{
 for(const changes of [{},{id:'other'},{id:'other',operationId:'b',category_id:'missing'},{id:'other',operationId:'b',type:'income'},{id:'other',operationId:'b',amountMinor:1}]){
  assert.throws(()=>validateBackup({...data,transactions:[row,{...row,...changes}]}))
 }
 assert.throws(()=>backup({...local,transactions:[{...row,category_id:'missing'}]},'device'))
 assert.equal(validateBackup({...data,transactions:[row,{...row,id:'two',operationId:'two'}]}).transactions.length,2)
})
test('export detects moving cloud data',async()=>{
 let n=0
 await assert.rejects(stableRead(async()=>({n:n++})),/changed/)
 assert.deepEqual(await stableRead(async()=>account),account)
})
test('preview blocks mismatched source, currency, probable duplicates and oversized imports',()=>{
 assert.throws(()=>preview({...local,transactions:[{...row,user_id:'other'}]},account,'alpha'),/owner/)
 assert.throws(()=>preview(local,{...account,profile:{currency:'EUR'}},'alpha'),/currencies/)
 assert.throws(()=>preview(local,{...account,transactions:[{...row,id:'other',operationId:'different'}]},'alpha'),/duplicate/)
 assert.throws(()=>preview({...local,transactions:Array.from({length:401},(_,i)=>({...row,id:'t'+i,operationId:'o'+i}))},account,'alpha'),/400/)
 const p=preview(local,{...account,profile:{...account.profile,plan:{...plan,regular:['Bills']}}},'alpha')
 assert.equal(p.patch.plan,undefined);assert.equal(p.patch.overallBudget,undefined)
})
test('Firestore concurrent copy, existing category remap, repeat, delete, stale profile and atomic conflict',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-hishab-security',firestore:{host:'127.0.0.1',port:18792,rules:readFileSync('firestore.rules','utf8')}})
 try{
  await env.clearFirestore()
  const client=()=>env.authenticatedContext('alpha').firestore()
  const a=client(),b=client(),root=db=>doc(db,'wallets/alpha'),ref=root(a),first=doc(ref,'transactions','one')
  const p=preview(local,account,'alpha')
  const copy=db=>copyWallet(root(db),doc,fn=>runTransaction(db,fn),p)
  await setDoc(ref,{...account.profile,overallBudget:900})
  await setDoc(doc(ref,'categories','food'),account.categories[0])
  await assert.rejects(copy(a),/settings changed/)
  await setDoc(ref,account.profile)
  const original={...row,category_id:'food',user_id:'alpha',createdBy:'alpha'};await setDoc(first,original)
  await assert.rejects(copy(a),/already exists/)
  assert.deepEqual((await getDoc(first)).data(),original)
  assert.equal((await getDocs(collection(ref,'categories'))).size,1)
  assert.deepEqual((await getDoc(ref)).data(),account.profile)
  await deleteDoc(first)
  const results=await Promise.all([copy(a),copy(b)])
  assert.deepEqual(results.sort(),[false,true])
  assert.equal((await getDocs(collection(ref,'transactions'))).size,1)
  assert.equal((await getDocs(collection(ref,'categories'))).size,categories.length)
  assert.deepEqual((await getDoc(first)).data(),{...row,user_id:'alpha',createdBy:'alpha',category_id:'food'})
  const profile=(await getDoc(ref)).data()
  assert.equal(profile.overallBudget,700);assert.deepEqual(profile.plan,plan)
  assert.equal(preview(local,{...account,profile},'alpha').done,true)
  await deleteDoc(first)
  assert.equal(await copy(b),false)
  assert.equal((await getDoc(first)).exists(),false)
  assert.deepEqual(await snapshot(uid),local)
 }finally{await env.cleanup()}
})

