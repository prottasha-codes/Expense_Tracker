// Keep the legacy database intact. Import only ledger data, never passwords.
import {openOfflineDb,recovered} from './idb.js'
const bridge=!recovered&&globalThis.window?.HishabVault
let state
async function initialize(){
 if(!bridge)return
 const raw=bridge.load()
 if(raw){
  const data=JSON.parse(raw)
  if(!data.meta?.some(r=>r.key==='localDeviceUser'&&r.value?.id)||!Array.isArray(data.categories)||!Array.isArray(data.transactions))throw Error('Invalid wallet')
  if(!Number.isSafeInteger(data.revision)||data.revision<0)throw Error('Invalid wallet revision')
  for(const name of ['transactions','categories']){
   const seen=new Set()
   for(const row of data[name]){
    if(!row?.id||seen.has(row.id))throw Error('Invalid or repeated wallet record')
    seen.add(row.id)
   }
  }
  state=data
  return
 }
 const db=await openOfflineDb()
 try{
  state=await new Promise((ok,bad)=>{
   const names=['meta','categories','transactions']
   const t=db.transaction(names,'readonly')
   const [meta,cats,tx]=names.map(k=>t.objectStore(k).getAll())
   t.onabort=()=>bad(t.error)
   t.oncomplete=()=>ok({revision:0,meta:meta.result.filter(r=>/^(localDeviceUser$|bin70:|plan:|pending:|archive:)/.test(r.key)),categories:cats.result,transactions:tx.result})
  })
  if((state.transactions.length||state.categories.length)&&!state.meta.some(r=>r.key==='localDeviceUser'&&r.value?.id))throw Error('Missing wallet identity')
 }finally{db.close()}
}
export const ready=initialize().catch(err=>{
 state=null
 const view=document.getElementById('view')
 if(view)view.textContent='হিসাব খোলা যায়নি। অ্যাপ মুছবেন না। সংরক্ষিত কপি যাচাই করুন।'
 if(view&&bridge?.previous){
  for(const index of [-1,0,1,2]){
  if(index>=0&&!bridge.backupTime?.(index))continue
  const action=document.createElement('button')
  action.textContent=index>=0?'ব্যাকআপ · '+new Date(Number(bridge.backupTime(index))).toLocaleString():'আগের কপি আলাদা করে খুলুন · Open previous copy'
  action.onclick=async()=>{
   try{
    const data=JSON.parse(index<0?bridge.previous():bridge.backupAt(index))
    const meta=k=>data.meta.find(x=>x.key===k)?.value
    const profile=meta('localDeviceUser'),uid=profile.id
    if(!uid)throw Error()
    if(!confirm('শুধু আগের স্থানীয় হিসাবের কপি খুলবে। সর্বশেষ পরিবর্তন নাও থাকতে পারে। Open a separate previous copy?'))return
    const {backup}=await import('./safety.js')
    const {restoreCopy}=await import('./recovery.js')
    const raw=backup({profile:{...profile,plan:meta('plan:'+uid)},categories:data.categories.filter(c=>c.user_id===uid),transactions:data.transactions.filter(t=>t.user_id===uid&&!t.deleted)},'device')
    location.href='./index.html?copy='+await restoreCopy(JSON.parse(raw))
   }catch{action.textContent='কপি খোলা যায়নি · Keep your files and use a JSON backup'}
  }
  view.append(action)
  }
 }
 throw err
})
export const enabled=!!bridge
export function rows(name){return structuredClone(state[name])}
export function update(fn){
 const next=structuredClone(state)
 const result=fn(next)

 if(JSON.stringify(next)!==JSON.stringify(state)){
  next.revision++
  const encoded=JSON.stringify(next)
  if(!bridge.save(encoded))throw Error('Wallet save failed. Keep the app installed and check storage.')
  state=next
 }
 return result
}
export function atomic(requests,apply){
 return update(data=>{
  const index=(name,id)=>data[name].findIndex(r=>(name==='meta'?r.key:r.id)===id)
  const store=name=>({
   put(row){const i=index(name,name==='meta'?row.key:row.id);if(i<0)data[name].push(row);else data[name][i]=row},
   add(row){if(index(name,name==='meta'?row.key:row.id)>=0)throw Error('Duplicate');data[name].push(row)},
   delete(id){const i=index(name,id);if(i>=0)data[name].splice(i,1)}
  })
  apply(requests.map(([name,id])=>data[name][index(name,id)]),store)
 })
}

