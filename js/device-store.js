import {openOfflineDb} from './idb.js'
import {checkedEntries,checkBudget,checkPlan,conflict} from './ledger.js'

// All reads and writes share a single transaction. Never await outside IndexedDB here.
async function atomic(requests,apply){
  const db=await openOfflineDb()
  try{
    await new Promise((resolve,reject)=>{
      const t=db.transaction([...new Set(requests.map(([name])=>name))],'readwrite')
      let failure
      t.oncomplete=()=>resolve()
      t.onabort=()=>reject(failure||t.error||Error('Storage unavailable.'))
      const reads=requests.map(([name,id])=>t.objectStore(name).get(id))
      reads.at(-1).onsuccess=()=>{
        try{apply(reads.map(r=>r.result),name=>t.objectStore(name))}
        catch(e){failure=e;t.abort()}
      }
    })
  }finally{db.close()}
}
export function commit(uid,before,after){
  const ids=[...new Set([...before,...after].map(t=>t.id))]
  if(!ids.length)return Promise.resolve()
  return atomic(ids.map(id=>['transactions',id]),(rows,store)=>{
    for(const {id,next} of checkedEntries(uid,rows,before,after)){
      if(next)store('transactions').put(next)
      else store('transactions').delete(id)
    }
  })
}
export function savePlan(uid,before,next){
  const key='plan:'+uid
  return atomic([['meta',key]],([record],store)=>{
    checkPlan(record?.value,before,next)
    store('meta').put({key,value:next})
  })
}
export function saveBudget(uid,request){
  return atomic([['meta','localDeviceUser'],['meta','currentUser'],...request.updates.map(c=>['categories',c.id])],
    ([local,current,...cats],store)=>{
      if(local?.value?.id!==uid||current?.value?.id!==uid||cats.some(c=>c?.user_id!==uid))conflict()
      checkBudget(local.value,cats,request)
      if(request.cap!==request.was){
        for(const r of [local,current])store('meta').put({...r,value:{...r.value,overallBudget:request.cap}})
      }
      cats.forEach((cat,i)=>store('categories').put({...cat,monthly_budget:request.updates[i].amount}))
    })
}

export async function deviceSession(candidate){
  let profile
  await atomic([['meta','localDeviceUser']],([record],store)=>{
    profile=record?.value||candidate
    if(!record)store('meta').add({key:'localDeviceUser',value:profile})
    store('meta').put({key:'currentUser',value:profile})
    store('meta').put({key:'token',value:null})
  })
  return profile
}
export async function seedIfEmpty(uid,defaults){
 const db=await openOfflineDb()
 try{
   return await new Promise((resolve,reject)=>{
     const t=db.transaction('categories','readwrite')
     const store=t.objectStore('categories')
     const query=store.index('user_id').getAll(uid)
     query.onsuccess=()=>{if(!query.result.length)for(const cat of defaults)store.add(cat)}
     t.oncomplete=()=>resolve(query.result.length?query.result:defaults)
     t.onabort=()=>reject(t.error)
   })
 }finally{db.close()}
}
