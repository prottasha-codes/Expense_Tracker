import {openOfflineDb} from './idb.js'
import {same} from './ledger.js'

// Each account has its own FIFO. Acknowledge only the exact head just committed.
async function mutate(uid,edit){
 if(!uid)throw Error('Sign in again.')
 const db=await openOfflineDb()
 try{
  return await new Promise((resolve,reject)=>{
   const key='pending:'+uid
   const t=db.transaction('meta',edit?'readwrite':'readonly'),store=t.objectStore('meta')
   const request=store.get(key)
   let items
   request.onsuccess=()=>{
    items=request.result?.value||[]
    if(edit){edit(items);store.put({key,value:items})}
   }
   t.oncomplete=()=>resolve(items)
   t.onabort=()=>reject(t.error||Error('Could not save pending work on this device.'))
  })
 }finally{db.close()}
}
export const list=uid=>mutate(uid)
export function enqueue(uid,before,after){
 if([...before,...after].some(r=>r.user_id!==uid))throw Error('Account mismatch.')
 return mutate(uid,q=>q.push({id:crypto.randomUUID(),before,after}))
}
export function project(rows,queue){
 const result=new Map(rows.map(r=>[r.id,r]))
 for(const {before,after} of queue){
  for(const old of before)result.delete(old.id)
  for(const next of after)result.set(next.id,next)
 }
 return [...result.values()]
}
export async function drain(uid,commit){
 let q=await list(uid)
 while(q.length){
  const item=q[0]
  await commit(uid,item.before,item.after)
  q=await mutate(uid,items=>{if(same(items[0],item))items.shift()})
 }
}


// Move an entire reviewed queue in one transaction. Retain both versions for manual review.
export async function archive(uid,expected){
 const db=await openOfflineDb()
 try{
  return await new Promise((resolve,reject)=>{
   const t=db.transaction('meta','readwrite'),store=t.objectStore('meta')
   const key='pending:'+uid,history='archive:'+uid
   const q=store.get(key),old=store.get(history)
   let records
   old.onsuccess=()=>{
    if(!same(q.result?.value,expected)){t.abort();return}
    records=[...(old.result?.value||[]),{at:new Date().toISOString(),items:expected}]
    store.put({key:history,value:records})
    store.put({key,value:[]})
   }
   t.oncomplete=()=>resolve(records)
   t.onabort=()=>reject(Error('Queue changed or storage full. Retry sync.'))
  })
 }finally{db.close()}
}
