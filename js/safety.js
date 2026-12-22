import {currentFee} from './finance.js'
import * as vault from './vault.js'
import {openOfflineDb} from './idb.js'
import {emptyPlan,same,minor,extraWallet,wallets} from './ledger.js'
import {validateBackup} from './recovery.js'

// Do not seed, clear or switch the active wallet while preparing a copy.
export async function snapshot(uid){
 if(vault.enabled){
  await vault.ready
  const meta=vault.rows('meta'),profile=meta.find(x=>x.key==='localDeviceUser')?.value
  if(!uid||profile?.id!==uid)throw Error('Device wallet changed')
  return {profile:{...profile,plan:meta.find(x=>x.key==='plan:'+uid)?.value||emptyPlan()},categories:vault.rows('categories').filter(c=>c.user_id===uid),transactions:vault.rows('transactions').filter(t=>t.user_id===uid&&!t.deleted)}
 }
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
 // Preserve the source snapshot and reconcile the exported fee with its ledger entry.
 if(plan?.tools?.moves?.length){
  const index=new Map(data.transactions.map(t=>[t.id,t]))
  const moves=plan.tools.moves.map(m=>({...m,fee:currentFee(m,index)}))
  result.plan={...plan,tools:{...plan.tools,moves}}
 }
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
export function mappedCopy72(source,targets){
 const copy=structuredClone(source),plan=copy.profile.plan
 const map=w=>{
  if(!extraWallet(w))return w
  check(Object.hasOwn(targets,w)&&wallets.includes(targets[w]),'Choose every destination wallet.')
  return targets[w]
 }
 const opening={}
 for(const [name,amount] of Object.entries(plan.opening)){
  const dest=map(name)
  check(wallets.includes(dest),'Unknown wallet.')
  opening[dest]=(minor(opening[dest]||0)+minor(amount))/100
 }
 plan.opening=opening
 for(const row of copy.transactions)if(row.wallet)row.wallet=map(row.wallet)
 for(const debt of plan.tools?.debts||[]){
  debt.wallet=map(debt.wallet)
  for(const payment of debt.payments)payment.wallet=map(payment.wallet)
 }
 for(const move of plan.tools?.moves||[]){
  move.from=map(move.from);move.to=map(move.to)
  check(move.from!==move.to,'Choose separate wallets for transfer endpoints.')
 }
 return copy
}
export function preview(local,remote,uid){
 const source=local.profile.id, target=remote.profile
 check(uid&&source?.startsWith('local-')&&/^[-\w]+$/.test(source)&&local.profile.localOnly,'Select your own device wallet.')
 check(!Object.keys(local.profile.plan?.opening||{}).some(extraWallet)&&!local.transactions.some(t=>extraWallet(t.wallet)),'Device-only wallets cannot be imported to cloud. Keep your local copy.')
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
 const remap=id=>mapping.get(id)||id
 for(const field of ['limits','rangeLimits']){
  const groups=personalPlan[field]
  if(!groups)continue
  personalPlan[field]=Object.fromEntries(Object.entries(groups).map(([period,entries])=>{
   const mapped=Object.entries(entries).map(([id,v])=>[remap(id),v])
   check(new Set(mapped.map(([k])=>k)).size===mapped.length,'Two budget categories overlap. No data copied.')
   return [period,Object.fromEntries(mapped)]
  }))
 }
 if(personalPlan.archivedCats)personalPlan.archivedCats=personalPlan.archivedCats.map(remap)
 if(family)keep.add('device family ledger')
 const patch={lastCopyKey:marker}
 for(const k of ['overallBudget','monthlySalary']){
  if(local.profile[k]&&target[k]==null)patch[k]=local.profile[k]
  else if(local.profile[k]&&local.profile[k]!==target[k])keep.add(k)
 }
 if(!same(personalPlan,emptyPlan())&&!same(personalPlan,target.plan)){
  if(target.plan==null||same(target.plan,emptyPlan()))patch.plan=personalPlan
  else keep.add('opening balances, goals and reminders')
 }
 check(categories.length+transactions.length<=400,'Over 400 new records. Export JSON and keep the device wallet. No partial import.')
 check(categories.length+transactions.length+(Object.keys(patch).length-1),'No new records or empty settings to fill. Both wallets remain unchanged.')
 patch[marker]={transactions:transactions.length,categories:categories.length}
 return {uid,source,marker,patch,categories,transactions,keep:[...keep],target,reviewed:remote.categories}
}

// Recheck the profile, category mapping and every destination ID in one transaction.
export async function copyWallet(parent,doc,run,proposal){
 const {patch,target,reviewed,marker,categories,transactions}=proposal
 const refs=[...categories.map(c=>doc(parent,'categories',c.id)),...transactions.map(r=>doc(parent,'transactions',r.id))]
 const collision=new Error('An entry already exists. No data copied.')
 try{return await run(async t=>{
  const p=(await t.get(parent)).data()
  check(p,'Account unavailable.')
  if(Object.hasOwn(p,marker))return false
  check(same(target,p),'Account settings changed. Review again.')
  const current=await Promise.all(reviewed.map(c=>t.get(doc(parent,'categories',c.id))))
  current.forEach((s,i)=>check(s.exists()&&same({...s.data(),id:s.id},reviewed[i]),'Categories changed. Review again.'))
  const checks=await Promise.all(refs.map(r=>t.get(r)))
  if(checks.some(s=>s.exists()))throw collision
  const rows=categories.concat(transactions)
  refs.forEach((r,i)=>t.set(r,rows[i]))
  t.update(parent,patch)
  return true
 })}catch(error){
  if(error!==collision)throw error
  // A concurrent import may have completed between the parent and row reads.
  // Only a committed receipt for this source counts. Never overwrite a collision.
  const done=await run(async t=>Object.hasOwn((await t.get(parent)).data()||{},marker))
  if(done)return false
  throw error
 }
}
