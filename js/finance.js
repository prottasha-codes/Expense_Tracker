import {minor,validWallet,walletNames,sum} from './ledger.js'
const ok=v=>{if(!v)throw Error('Invalid plan data')}
const label=s=>typeof s==='string'&&s.trim()&&s.length<=80
const cents=n=>Number.isSafeInteger(n)&&n>0&&n<=99999999999999
const day=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
export const plus=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10)
export const remaining=d=>d.amount-d.payments.reduce((v,r)=>v+r.amount,0)
export function validateTools(data){
 if(data===undefined)return
 ok(data&&Array.isArray(data.debts)&&Array.isArray(data.moves)&&Array.isArray(data.challenges))
 const ids=new Set()
 for(const row of [...data.debts,...data.moves,...data.challenges]){
  ok(row&&typeof row.id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(row.id)&&!ids.has(row.id)&&day(row.date));ids.add(row.id)
 }
 for(const d of data.debts){
  ok(label(d.name)&&validWallet(d.wallet)&&['lend','borrow'].includes(d.kind)&&cents(d.amount)&&Array.isArray(d.payments)&&(!d.due||day(d.due)))
  for(const p of d.payments)ok(day(p.date)&&p.date>=d.date&&cents(p.amount)&&validWallet(p.wallet))
  ok(remaining(d)>=0)
 }
 for(const m of data.moves)ok(validWallet(m.from)&&validWallet(m.to)&&m.from!==m.to&&cents(m.amount)&&(m.fee===0||cents(m.fee)))
 if(data.list){
  ok((data.list.budget===0||cents(data.list.budget))&&Array.isArray(data.list.items))
  for(const i of data.list.items)ok(label(i.name)&&cents(i.price)&&typeof i.done==='boolean')
 }
 for(const c of data.challenges)ok(label(c.name)&&day(c.end)&&c.end>=c.date&&['save','skip'].includes(c.mode)&&Array.isArray(c.checks)&&new Set(c.checks).size===c.checks.length&&c.checks.every(k=>day(k)&&k>=c.date&&k<=c.end)&&(c.mode==='skip'||cents(c.amount)))
}
export function currentFee(move,rows){
 if(!move.feeId)return move.fee
 const cost=rows instanceof Map?rows.get(move.feeId):rows.find(t=>t.id===move.feeId)
 return cost&&!cost.deleted&&cost.type==='expense'?Math.round(cost.amount*100):0
}
export function funds(plan){
 const known=walletNames(plan)
 const tools=plan.tools||{}
 for(const m of tools.moves||[])if(!known.includes(m.from)||!known.includes(m.to))throw Error('Unknown transfer wallet')
 for(const d of tools.debts||[])if(!known.includes(d.wallet)||d.payments.some(p=>!known.includes(p.wallet)))throw Error('Unknown loan wallet')
 const a=Object.fromEntries(walletNames(plan).map(w=>[w,minor(plan.opening?.[w]||0)]))
 for(const m of plan.tools?.moves||[]){a[m.from]-=m.amount;a[m.to]+=m.amount}
 for(const d of plan.tools?.debts||[]){
  const direction=d.kind==='lend'?-1:1
  a[d.wallet]+=direction*d.amount
  for(const p of d.payments)a[p.wallet]-=direction*p.amount
 }
 return Object.fromEntries(walletNames(plan).map(w=>[w,a[w]/100]))
}
export function billsAhead(bills,today){
 const key=today.slice(0,7)
 return bills.filter(b=>b.used!==false).map((b,i)=>{
  const date=new Date(today+'T12:00Z')
  date.setUTCDate(1)
  if(b.paid===key)date.setUTCMonth(date.getUTCMonth()+1)
  const end=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate()
  date.setUTCDate(Math.min(b.day,end))
  return {...b,due:date.toISOString().slice(0,10),index:bills.indexOf(b)}
 }).sort((a,b)=>a.due.localeCompare(b.due))
}
export function annual(tx,year,today){
 const rows=tx.filter(r=>!r.deleted&&r.date<=today&&r.date.startsWith(year+'-'))
 const months=Array.from({length:12},(_,i)=>{
  const key=year+'-'+String(i+1).padStart(2,'0')
  const day=rows.filter(r=>r.date.startsWith(key))
  return {key,income:sum(day,'income'),spent:sum(day),count:day.length}
 })
 const income=sum(rows,'income'),expense=sum(rows),left=Math.round((income-expense)*100)/100
 const ranked=months.filter(m=>m.count).sort((a,b)=>(b.income-b.spent)-(a.income-a.spent))
 return {months,income,expense,left,rate:income?Math.round(left*100/income):null,best:ranked[0],count:rows.length}
}
