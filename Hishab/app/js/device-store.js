import * as vault from './vault.js'
import {openOfflineDb} from './idb.js'
import {checkedEntries,checkBudget,checkPlan,conflict} from './ledger.js'

// All reads and writes share a single transaction. Never await outside IndexedDB here.
async function atomic(requests,apply){
  if(vault.enabled){await vault.ready;return vault.atomic(requests,apply)}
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
const keep70=(record,uid)=> (record?.value||[]).filter(x=>x.row.user_id===uid&&Date.now()-x.at<2592000000)
export async function bin70(uid){
 const key='bin70:'+uid
 let list=[]
 await atomic([['meta',key]],([record],store)=>{
  list=keep70(record,uid)
  if(record&&list.length!==record.value.length)store('meta').put({key,value:list})
 })
 return list
}
export function restore70(uid,item){
 const key='bin70:'+uid
 return atomic([['meta',key],['transactions',item.row.id]],([record,current],store)=>{
  const list=keep70(record,uid)
  const found=list.find(x=>x.at===item.at&&x.row.id===item.row.id)
  if(current||!found)conflict()
  store('transactions').add(found.row)
  store('meta').put({key,value:list.filter(x=>x!==found)})
 })
}
export function commit(uid,before,after){
  const ids=[...new Set([...before,...after].map(t=>t.id))]
  if(!ids.length)return Promise.resolve()
  const key='bin70:'+uid
  return atomic([...ids.map(id=>['transactions',id]),['meta',key]],(rows,store)=>{
    const record=rows.pop()
    let list=keep70(record,uid)
    let dirty=false
    for(const {id,next} of checkedEntries(uid,rows,before,after)){
      if(next)store('transactions').put(next)
      else store('transactions').delete(id)
      if(record||!next){
        list=list.filter(x=>x.row.id!==id)
        if(!next)list.unshift({at:Date.now(),row:rows[ids.indexOf(id)]})
        dirty=true
      }
    }
    if(dirty){
      store('meta').put({key,value:list})
    }
  })
}
export function savePlan(uid,before,next,expense){
  const key='plan:'+uid
  return atomic([['meta',key],...(expense?[['transactions',expense.id]]:[])],([record,current],store)=>{
    checkPlan(record?.value,before,next)
    if(expense)for(const row of checkedEntries(uid,[current],[],[expense]))store('transactions').put(row.next)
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
  if(vault.enabled){
    await vault.ready
    const meta=vault.rows('meta')
    const find=k=>meta.find(r=>r.key===k)?.value
    const saved=find('localDeviceUser')
    if(saved&&find('token')===null&&JSON.stringify(saved)===JSON.stringify(find('currentUser')))return saved
  }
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
 if(vault.enabled){
  await vault.ready
  const existing=vault.rows('categories').filter(c=>c.user_id===uid)
  if(existing.length)return existing
 }
 if(vault.enabled)return vault.update(db=>{
  const cats=db.categories.filter(c=>c.user_id===uid)
  if(cats.length)return cats
  db.categories.push(...structuredClone(defaults));return defaults
 })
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


import {same} from './ledger.js'
export function writeCats(uid,items,old){
 return atomic(items.map(c=>['categories',c.id]),(rows,store)=>{
 items.forEach((c,i)=>{
 if(c.user_id!==uid||(old?!same(old,rows[i]):!!rows[i]))conflict()
 store('categories').put(c)
 })
 })
}