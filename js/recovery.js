import {minor,wallets} from './ledger.js'
const validKey=v=>typeof v==='string'&&/^[\w-]{1,128}$/.test(v)
function requireValue(ok){if(!ok)throw Error('Invalid Hishab backup. Original data is unchanged.')}
function label(value,max=150){
 requireValue(typeof value==='string'&&value.length<=max&&!/[<>\u0000]/.test(value))
 return value
}
export function validateBackup(data){
 requireValue(data?.format==='hishab-v1'&&Array.isArray(data.transactions)&&Array.isArray(data.categories))
 const {transactions,categories,profile,plan}=data
 requireValue(profile&&/^[A-Z]{3}$/.test(profile.currency)&&Array.isArray(plan?.goals)&&Array.isArray(plan?.regular)&&plan.opening&&typeof plan.opening==='object')
 requireValue(categories.length>0&&new Set(categories.map(c=>c.id)).size===categories.length)
 requireValue(new Set(transactions.map(t=>t.id)).size===transactions.length)
 for(const c of categories){
   requireValue(validKey(c.id)&&['income','expense'].includes(c.type)&&/^#[a-fA-F0-9]{6}$/.test(c.color))
   label(c.name);label(c.icon,32);minor(c.monthly_budget||0)
 }
 for(const r of transactions){
   requireValue(validKey(r.id)&&validKey(r.category_id)&&['income','expense'].includes(r.type)&&(!r.wallet||wallets.includes(r.wallet)))
   requireValue(typeof r.amount==='number'&&minor(r.amount)>0&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&Number.isFinite(Date.parse(r.date))&&new Date(r.date).toISOString().slice(0,10)===r.date)
   label(r.title,500);label(r.category_name);label(r.note||'',5000)
 }
 for(const [k,n] of Object.entries(plan.opening)){requireValue(wallets.includes(k));minor(n)}
 for(const g of plan.goals){label(g.name);minor(g.saved);minor(g.target)}
 for(const text of plan.regular)label(text,500)
 label(profile.name);minor(profile.overallBudget||0);minor(profile.monthlySalary||0)
 return data
}
export function restoreCopy(data){
 const {profile,plan,categories,transactions}=validateBackup(data)
 const key=crypto.randomUUID(),id='local-'+crypto.randomUUID()
 const user={id,localOnly:true,email:'device@local',name:profile.name,currency:profile.currency,
  monthlySalary:profile.monthlySalary||0,overallBudget:profile.overallBudget||0}
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('hishab-copy-'+key,1)
 req.onerror=()=>reject(Error('Restore failed. Your active wallet is unchanged.'))
 req.onupgradeneeded=()=>{
   const db=req.result
   const meta=db.createObjectStore('meta',{keyPath:'key'})
   for(const k of ['currentUser','localDeviceUser'])meta.add({key:k,value:user})
   meta.add({key:'plan:'+id,value:plan})
   db.createObjectStore('offlineAuth',{keyPath:'email'})
   db.createObjectStore('syncQueue',{keyPath:'qid'}).createIndex('user_id','user_id')
   for(const [kind,rows] of [['transactions',transactions],['categories',categories]]){
    const store=db.createObjectStore(kind,{keyPath:'id'})
    store.createIndex('user_id','user_id')
    for(const row of rows)store.add({...row,user_id:id,createdBy:id})
   }
 }
 req.onsuccess=()=>{req.result.close();resolve(key)}
 })
}
