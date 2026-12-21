// Storage-independent finance operations. Existing major-unit fields remain readable.
export const wallets = ['Cash','bKash','Nagad','Bank']
export const extraWallet=w=>typeof w==='string'&&(/^(Rocket|Credit Card)$/.test(w)||/^↳ [\p{L}\p{M}\p{N} ._-]{1,32}$/u.test(w)&&w.slice(2).trim().length>0)
export const validWallet=w=>wallets.includes(w)||extraWallet(w)
export const walletNames=plan=>[...wallets,...Object.keys(plan?.opening||{}).filter(extraWallet)]
export const wallet = t => t.wallet || 'Unassigned'
export function minor(value) {
  const text = String(value).trim()
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) throw Error('Enter a non-negative amount with at most two decimals.')
  const [whole,part=''] = text.split('.')
  const n = Number(whole)*100 + Number(part.padEnd(2,'0'))
  if (!Number.isSafeInteger(n) || n>99999999999999) throw Error('Amount is too large.')
  return n
}
// Read legacy amounts with the original rounding, without changing stored records.
const cents = x => Math.round(Number(x)*100)
function total(rows,type) {
  const n=rows.reduce((s,r)=>s+(r.type===type && !r.deleted ? cents(r.amount) : 0),0)
  if(!Number.isSafeInteger(n)) throw Error('Check ledger totals.')
  return n
}
export const sum=(rows,type='expense')=>total(rows,type)/100
export function getTransactions(rows,{from='',to='9999-12-31',account,category}={}) {
  return rows.filter(t=>!t.deleted && t.date>=from && t.date<=to &&
    (!account || wallet(t)===account) && (!category || t.category_id===category))
}
export function balance(rows,opening={},account) {
  const items=account?rows.filter(t=>wallet(t)===account):rows
  const initial=account?cents(opening[account]||0):Object.values(opening).reduce((s,v)=>s+cents(v),0)
  const result=initial+total(items,'income')-total(items,'expense')
  if(!Number.isSafeInteger(result)) throw Error('Check opening balances.')
  return result/100
}
export function getSpendingSummary(rows,cap=0) {
  const spent=total(rows,'expense'),income=total(rows,'income')
  return {income:income/100,spent:spent/100,net:(income-spent)/100,remaining:(cents(cap)-spent)/100}
}
export function getDashboard(rows,opening,period) {
  return {...getSpendingSummary(period),balance:balance(rows,opening)}
}
export function prepareEntry(uid,draft,cat,prior,operation,source='manual') {
  if(!uid || (prior?.user_id && prior.user_id!==uid)) throw Error('Account changed. Reopen this entry.')
  if(!cat || !['income','expense'].includes(cat.type) || (cat.user_id && cat.user_id!==uid)) throw Error('Choose a valid category.')
  const date=draft.date
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date) throw Error('Choose a valid date.')
  const title=draft.title.trim(),amountMinor=minor(draft.amount)
  if(!amountMinor || !title || title.length>100) throw Error('Enter a description and a positive amount.')
  if(!validWallet(draft.wallet) && !(prior && !prior.wallet && draft.wallet==='Unassigned')) throw Error('Choose a wallet.')
  return {...prior,id:prior?.id||operation.id,user_id:uid,title,amount:amountMinor/100,amountMinor,
    type:cat.type,category_id:cat.id,category_name:cat.name,wallet:draft.wallet==='Unassigned'?'':draft.wallet,
    date,note:prior?.note||'',deleted:0,updated_at:operation.at,operationId:operation.id,
    source:prior?.source||(prior?'legacy':source),revision:(prior?.revision||0)+1,
    ...(!prior?{createdAt:operation.at,createdBy:uid}:{})}
}
export function same(a,b){
  if(a===b)return true
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
  const keys=Object.keys(a)
  return keys.length===Object.keys(b).length && keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]))
}
export function conflict(){
  throw Error('Changes detected. Close this form, refresh and review the latest values.')
}
// Compare the whole original row, including legacy fields that have no revision number.
export function checkedEntries(uid, current, before, after){
  if(!uid || new Set(after.map(t=>t.id)).size!==after.length) throw Error('Invalid transaction batch.')
  const ids=[...new Set([...before,...after].map(r=>r.id))]
  return ids.flatMap((id,i)=>{
    const old=before.find(t=>t.id===id),next=after.find(t=>t.id===id),actual=current[i]
    if([old,next,actual].some(t=>t?.user_id && t.user_id!==uid))conflict()
    if(same(actual,next))return []
    if(!same(actual,old))conflict()
    return [{id,next}]
  })
}
export function budgetChanges(profile,cats,form){
  const cap=minor(form.get('cap')||0)/100
  const updates=cats.filter(c=>c.type==='expense').map(c=>({
    id:c.id,was:c.monthly_budget,amount:minor(form.get(c.id)||0)/100
  })).filter(c=>c.was!==c.amount)
  return {was:profile.overallBudget,cap,updates}
}
export function checkBudget(profile,cats,request){
  if(!profile)conflict()
  const {was,cap,updates}=request
  if(cap!==was && profile.overallBudget!==was && profile.overallBudget!==cap)conflict()
  updates.forEach((item,i)=>{
    const c=cats[i]
    if(!c||c.type!=='expense'||(c.monthly_budget!==item.was&&c.monthly_budget!==item.amount))conflict()
  })
}
export const emptyPlan=()=>({opening:{},goals:[],regular:[]})
export function checkPlan(current,before,next){
  if(!same(current||emptyPlan(),before)&&!same(current,next))conflict()
}
