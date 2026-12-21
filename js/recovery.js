import {validateTools} from './finance.js'
import {validFamily} from './family.js'
import {funds} from './finance.js'
import {minor,validWallet,walletNames} from './ledger.js'
const validKey=v=>typeof v==='string'&&/^[\w-]{1,128}$/.test(v)
function requireValue(ok){if(!ok)throw Error('Invalid Hishab backup. Original data is unchanged.')}
function label(value){
 requireValue(typeof value==='string')
 return value
}
import {validate52} from './plans52.js'
import {safeExtras} from './plus66.js'
import {validate68} from './experience68.js'
import {validate70} from './focus70.js'
export function validateBackup(data){
 if(data?.extra70!==undefined)validate70(data.extra70)
 if(data?.extra68!==undefined)validate68(data.extra68)
 if(data?.extra66!==undefined)safeExtras(data.extra66)
 requireValue(data?.format==='hishab-v1'&&Array.isArray(data.transactions)&&Array.isArray(data.categories))
 const {transactions,categories,profile,plan}=data
 if(plan?.bills!==undefined){
  requireValue(Array.isArray(plan.bills))
  for(const b of plan.bills)requireValue(label(b.name)&&Number.isInteger(b.day)&&b.day>=1&&b.day<=31&&minor(b.amount)>0)
 }
 validateTools(plan?.tools);funds(plan)
 if(plan?.family)validFamily(plan.family)
 requireValue(profile&&/^[A-Z]{3}$/.test(profile.currency)&&Array.isArray(plan?.goals)&&Array.isArray(plan?.regular)&&plan.opening&&typeof plan.opening==='object'&&!Array.isArray(plan.opening))
 requireValue(categories.length>0&&new Set(categories.map(c=>c.id)).size===categories.length)
 requireValue(new Set(transactions.map(t=>t.id)).size===transactions.length)
 for(const c of categories){
   requireValue(validKey(c.id)&&['income','expense'].includes(c.type)&&/^#[a-fA-F0-9]{6}$/.test(c.color??'#10b981'))
   label(c.name);label(c.icon??"🏷️");minor(c.monthly_budget||0)
 }
 const byId=new Map(categories.map(c=>[c.id,c]))
 if(data.photos64!==undefined)requireValue(Array.isArray(data.photos64)&&data.photos64.length<=categories.length&&data.photos64.every(pair=>Array.isArray(pair)&&pair.length===2&&byId.has(pair[0])&&typeof pair[1]==='string'&&pair[1].length<=100000&&/^data:image\/jpeg;base64,\/9j\/[a-z0-9+/]+=*$/i.test(pair[1])))
 if(data.dreams65!==undefined)requireValue(Array.isArray(data.dreams65)&&data.dreams65.length<=plan.goals.length&&data.dreams65.every(pair=>Array.isArray(pair)&&pair.length===2&&plan.goals.some(g=>g.name===pair[0])&&typeof pair[1]==='string'&&pair[1].length<=100000&&/^data:image\/jpeg;base64,\/9j\/[a-z0-9+/]+=*$/i.test(pair[1])))
 const operations=new Set()
 for(const r of transactions){
   requireValue(byId.get(r.category_id)?.type===r.type&&!r.deleted)
   if(r.operationId!=null){
    requireValue(validKey(r.operationId)&&!operations.has(r.operationId))
    operations.add(r.operationId)
   }
   if(r.amountMinor!=null)requireValue(r.amountMinor===minor(r.amount))
   requireValue(validKey(r.id)&&validKey(r.category_id)&&['income','expense'].includes(r.type)&&(!r.wallet||walletNames(plan).includes(r.wallet)))
   requireValue(typeof r.amount==='number'&&minor(r.amount)>0&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&Number.isFinite(Date.parse(r.date))&&new Date(r.date).toISOString().slice(0,10)===r.date)
   requireValue(label(r.title).trim().length>0);label(r.category_name);label(r.note??'')
 }
 for(const [k,n] of Object.entries(plan.opening)){requireValue(validWallet(k));minor(n)}
 validate52(plan)
 for(const g of plan.goals){
   if(g.due)requireValue(/^\d{4}-\d\d-\d\d$/.test(g.due)&&Number.isFinite(Date.parse(g.due))&&new Date(g.due).toISOString().slice(0,10)===g.due)
   label(g.name);minor(g.saved);requireValue(minor(g.target)>0)}
 if(plan.archivedCats!==undefined)requireValue(Array.isArray(plan.archivedCats)&&plan.archivedCats.every(k=>byId.has(k)))
 if(plan.limits!==undefined){
 requireValue(plan.limits&&typeof plan.limits==='object'&&!Array.isArray(plan.limits))
 for(const [m,b] of Object.entries(plan.limits)){
 requireValue(/^[0-9]{4}-(0[1-9]|1[012])$/.test(m)&&b&&typeof b==='object'&&!Array.isArray(b))
 for(const [k,v] of Object.entries(b))requireValue(byId.get(k)?.type==='expense'&&typeof v==='number'&&minor(v)>0)
 }}
 const validDay=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
 if(plan.challenge!==undefined)requireValue(validDay(plan.challenge?.start)&&minor(plan.challenge.limit)>0)
 if(plan.talk!==undefined){
  const t=plan.talk
  requireValue(t&&typeof t==='object'&&!Array.isArray(t)&&['week','month','fifteen',undefined].includes(t.period))
  for(const p of ['week','month','fifteen'])if(t[p]!=null)requireValue(typeof t[p]==='number'&&minor(t[p])>=0)
  if(t.anchor!=null)requireValue(validDay(t.anchor))
 }
 if(plan.rangeLimits!==undefined){
  requireValue(plan.rangeLimits&&typeof plan.rangeLimits==='object'&&!Array.isArray(plan.rangeLimits))
  for(const [key,limits] of Object.entries(plan.rangeLimits)){
   requireValue(/^(week|fifteen)-/.test(key)&&validDay(key.slice(key.indexOf('-')+1)))
   requireValue(limits&&typeof limits==='object'&&!Array.isArray(limits))
   for(const [id,n] of Object.entries(limits))requireValue(byId.get(id)?.type==='expense'&&typeof n==='number'&&minor(n)>0)
  }
 }
 for(const text of plan.regular)label(text)
 label(profile.name);minor(profile.overallBudget||0);minor(profile.monthlySalary||0)
 return data
}
export function restoreCopy(data,onReady){
 const {profile,plan,categories,transactions}=validateBackup(structuredClone(data))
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
 req.onsuccess=()=>{
   const db=req.result
   const t=db.transaction(['meta','transactions','categories'],'readonly')
   const meta=t.objectStore('meta').get('plan:'+id)
   const person=t.objectStore('meta').get('localDeviceUser')
   const checks=[['transactions',transactions],['categories',categories]].map(([name,rows])=>[t.objectStore(name).getAll(),rows])
   const fail=()=>{db.close();reject(Error('Could not verify restored copy. Active wallet unchanged.'))}
   t.onabort=fail
   t.oncomplete=()=>{
    const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
    if(!equal(person.result?.value,user)||!equal(meta.result?.value,plan))return fail()
    for(const [query,rows] of checks){
     const saved=new Map(query.result.map(r=>[r.id,r]))
     if(saved.size!==rows.length||rows.some(r=>!equal(saved.get(r.id),{...r,user_id:id,createdBy:id})))return fail()
    }
    db.close();onReady?.(id);resolve(key)
   }
  }
 })
}
