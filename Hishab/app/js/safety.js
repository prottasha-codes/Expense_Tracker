import {openOfflineDb} from './idb.js'
import {emptyPlan,same,minor} from './ledger.js'
import {validateBackup} from './recovery.js'

// Do not seed, clear or switch the active wallet while preparing a copy.
export async function snapshot(uid){
 const db=await openOfflineDb()
 try{
  return await new Promise((resolve,reject)=>{
   const t=db.transaction(['meta','categories','transactions'],'readonly')
   const meta=t.objectStore('meta')
   const profile=meta.get('localDeviceUser'), plan=meta.get('plan:'+uid)
   const all=k=>t.objectStore(k).index('user_id').getAll(uid)
   const cats=all('categories'), rows=all('transactions')
   t.onabort=()=>reject(t.error||Error('Could not read the device wallet.'))
   t.oncomplete=()=>{
    if(!uid||profile.result?.value?.id!==uid)return reject(Error('Device wallet changed. Refresh first.'))
    resolve({profile:{...profile.result.value,plan:plan.result?.value||emptyPlan()},
     categories:cats.result,transactions:rows.result.filter(r=>!r.deleted)})
   }
  })
 }finally{db.close()}
}
export function backup(data,mode){
 const {name,currency,monthlySalary,overallBudget,plan}=data.profile
 const result={format:'hishab-v1',exportedAt:new Date().toISOString(),mode,
  profile:{name:name??'My Wallet',currency:currency??'BDT',monthlySalary,overallBudget},plan:plan||emptyPlan(),
  categories:data.categories.map(c=>({...c,icon:c.icon??'🏷️',color:c.color??'#10b981'})),transactions:data.transactions}
 const text=JSON.stringify(result)
 validateBackup(JSON.parse(text))
 return text
}
export async function stableRead(read){
 const a=await read(), b=await read()
 if(!same(a,b))throw Error('Wallet changed while reading. Retry after sync finishes.')
 return b
}
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const key=r=>JSON.stringify([r.date,r.type,minor(r.amount),r.wallet||'',r.title.trim().normalize().toLowerCase()])
export function preview(local,remote,uid){
 const source=local.profile.id, target=remote.profile
 check(uid&&source?.startsWith('local-')&&/^[-\w]+$/.test(source)&&local.profile.localOnly,'Select your own device wallet.')
 check(local.profile.currency===target.currency,'Different currencies. Keep both wallets separate.')
 const marker='deviceCopy_'+source
 if(Object.hasOwn(target,marker))return {done:true,receipt:target[marker]}
 validateBackup({...local,format:'hishab-v1',plan:local.profile.plan})
 const categories=[],transactions=[],mapping=new Map(),keep=new Set()
 const existing=new Map(remote.transactions.map(t=>[t.id,t]))
 const possible=new Set(remote.transactions.map(key))
 const operations=new Set(remote.transactions.map(t=>t.operationId).filter(Boolean))
 const own=r=>{
  check(r.user_id===source&&(!r.createdBy||r.createdBy===source),'Unexpected owner. No data copied.')
  return {...r,user_id:uid,createdBy:uid}
 }
 for(const c of local.categories){
  const next=own(c)
  const matches=remote.categories.filter(x=>x.type===c.type&&x.name===c.name)
  check(matches.length<=1,'Ambiguous account categories. No data copied.')
  if(matches.length){
   mapping.set(c.id,matches[0].id)
   if(c.monthly_budget!==matches[0].monthly_budget)keep.add('category limits')
  }else{
   check(!remote.categories.some(x=>x.id===c.id),'Category ID conflict. No data copied.')
   categories.push(next);mapping.set(c.id,c.id)
  }
 }
 for(const r of local.transactions){
  check(!existing.has(r.id)&&!possible.has(key(r))&&(!r.operationId||!operations.has(r.operationId)),
   'Possible duplicate in this account. Nothing copied. Compare the two JSON exports first.')
  transactions.push({...own(r),amountMinor:minor(r.amount),...(!r.wallet?{wallet:'',source:'legacy'}:{}),category_id:mapping.get(r.category_id)})
 }
 // A family belongs to the shared ledger, never to the personal account.
 const {family,...personalPlan}=local.profile.plan
 if(family)keep.add('device family ledger')
 const patch={lastCopyKey:marker}
 for(const k of ['overallBudget','monthlySalary']){
  if(local.profile[k]&&target[k]==null)patch[k]=local.profile[k]
  else if(local.profile[k]&&local.profile[k]!==target[k])keep.add(k)
 }
 if(!same(personalPlan,emptyPlan())&&!same(personalPlan,target.plan)){
  if(target.plan==null)patch.plan=personalPlan
  else keep.add('opening balances, goals and reminders')
 }
 check(categories.length+transactions.length<=400,'Over 400 new records. Export JSON and keep the device wallet. No partial import.')
 check(categories.length+transactions.length+(Object.keys(patch).length-1),'No new records or empty settings to fill. Both wallets remain unchanged.')
 patch[marker]={transactions:transactions.length,categories:categories.length}
 return {uid,source,marker,patch,categories,transactions,keep:[...keep],target,reviewed:remote.categories}
}

// Recheck the profile, category mapping and every destination ID in one transaction.
export function copyWallet(parent,doc,run,proposal){
 const {patch,target,reviewed,marker,categories,transactions}=proposal
 const refs=[...categories.map(c=>doc(parent,'categories',c.id)),...transactions.map(r=>doc(parent,'transactions',r.id))]
 return run(async t=>{
  const p=(await t.get(parent)).data()
  check(p,'Account unavailable.')
  if(Object.hasOwn(p,marker))return false
  check(same(target,p),'Account settings changed. Review again.')
  const current=await Promise.all(reviewed.map(c=>t.get(doc(parent,'categories',c.id))))
  current.forEach((s,i)=>check(s.exists()&&same({...s.data(),id:s.id},reviewed[i]),'Categories changed. Review again.'))
  const checks=await Promise.all(refs.map(r=>t.get(r)))
  check(checks.every(s=>!s.exists()),'An entry already exists. No data copied.')
  const rows=categories.concat(transactions)
  refs.forEach((r,i)=>t.set(r,rows[i]))
  t.update(parent,patch)
  return true
 })
}
