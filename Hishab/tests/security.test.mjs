import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {initializeTestEnvironment,assertFails} from '@firebase/rules-unit-testing'
import {doc,setDoc,getDoc,deleteDoc,deleteField,updateDoc,collection,getDocs,runTransaction} from 'firebase/firestore'
import {cloudStore} from '../app/js/cloud-store.js'
const profile={name:'Student',currency:'BDT',overallBudget:0,monthlySalary:0}
const row={id:'tea',user_id:'alice',createdBy:'alice',createdAt:'2026',type:'expense',amount:0.29,amountMinor:29,date:'2024-02-29',category_id:'food',category_name:'Food',wallet:'Cash',title:'Tea < 50'}
const category={id:'food',name:'Food',monthly_budget:200,type:'expense',user_id:'alice'}
test('security: calendar, decimals, wallet, ownership, receipt, legacy edit and access',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-hishab-security',firestore:{host:'127.0.0.1',port:18792,rules:readFileSync('firestore.rules','utf8')}})
 try{
 await env.clearFirestore()
 const db=env.authenticatedContext('alice').firestore()
 const root=doc(db,'wallets/alice'),ref=doc(root,'transactions/tea'),cat=doc(root,'categories/food')
 await setDoc(root,profile);await setDoc(cat,category)
 const plan521={opening:{},goals:[],regular:[],planner52:{pay:28,savings:1500,essential:500}}
 await updateDoc(root,{plan:plan521})
 for(const change of [{pay:32},{pay:1.5},{essential:-1},{savings:-50}]){
  await assertFails(updateDoc(root,{plan:{...plan521,planner52:{...plan521.planner52,...change}}}))
 }
 await setDoc(root,profile)
 for(const patch of [{amount:0,amountMinor:0},{amount:-1,amountMinor:-100},{amount:1.999,amountMinor:200},{amountMinor:30},{user_id:'bob'},{createdBy:'bob'},{id:'other'},{wallet:'Fake'},{wallet:''},{title:'  '},{type:'credit'},...['1900-02-29','2025-02-29','2024-02-30','2026-04-31','0000-01-01','2026-13-01'].map(date=>({date}))]){
  await assertFails(setDoc(ref,{...row,...patch}))
 }
 await setDoc(ref,row)
 await updateDoc(ref,{date:'2000-02-29',amount:19.99,amountMinor:1999,wallet:'bKash'})
 for(const patch of [{createdBy:deleteField()},{createdAt:'changed'},{user_id:'bob'},{wallet:deleteField()},{amountMinor:deleteField()}])await assertFails(updateDoc(ref,patch))
 for(const change of [{user_id:'bob'},{monthly_budget:-9},{type:'income'}])await assertFails(updateDoc(cat,change))
 for(const change of [{user_id:'bob'},{overallBudget:1.345},{plan:{opening:{Cash:-2},goals:[],regular:[]}},{deviceCopy_local:{transactions:1}}])await assertFails(updateDoc(root,change))
 const marker='deviceCopy_local-abc'
 await updateDoc(root,{lastCopyKey:marker,[marker]:{categories:0,transactions:1}})
 await assertFails(updateDoc(root,{[marker]:deleteField()}))
 await assertFails(updateDoc(root,{[marker]:{categories:0,transactions:2}}))
 await updateDoc(root,{overallBudget:10})
 for(const client of [env.unauthenticatedContext(),env.authenticatedContext('bob')]){
  const other=client.firestore()
  for(const [obj,valid] of [[root,profile],[ref,row],[cat,category]]){
   const path=obj.path
   const target=doc(other,path)
   await assertFails(getDoc(target));await assertFails(setDoc(target,valid));await assertFails(deleteDoc(target))
   await assertFails(getDocs(collection(other,path.substring(0,path.lastIndexOf('/')))))
  }
 }
 const legacy={...row};delete legacy.createdBy;delete legacy.amountMinor;delete legacy.wallet
 await env.withSecurityRulesDisabled(async ctx=>setDoc(doc(ctx.firestore(),ref.path),legacy))
 const store=cloudStore(()=>root,doc,f=>runTransaction(db,f))
 const edited={...legacy,wallet:'Cash',amount:10,amountMinor:1000}
 await store.commit('alice',[legacy],[edited]);await store.commit('alice',[edited],[legacy])
 assert.equal((await getDoc(ref)).data().amount,0.29)
 }finally{await env.cleanup()}
})


test('Existing legacy planner stays editable without accepting a new invalid planner',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-hishab-security',firestore:{host:'127.0.0.1',port:18792,rules:readFileSync('firestore.rules','utf8')}})
 try {
  const ref=doc(env.authenticatedContext('legacy').firestore(),'wallets/legacy')
  const plan={opening:{},regular:[],goals:[],planner52:{pay:35}}
  await env.clearFirestore()
  await assertFails(setDoc(ref,{...profile,plan}))
  await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),ref.path),{...profile,plan}))
  await updateDoc(ref,{name:'Updated',overallBudget:1200})
  assert.deepEqual((await getDoc(ref)).data().plan,plan)
  await assertFails(updateDoc(ref,{'plan.planner52.pay':37}))
  await updateDoc(ref,{'plan.planner52':{pay:25,savings:10,essential:20}})
  assert.equal((await getDoc(ref)).data().plan.planner52.pay,25)
 } finally {await env.cleanup()}
})
