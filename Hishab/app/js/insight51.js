import {minor,sum,balance} from './ledger.js'
import {funds,billsAhead,remaining} from './finance.js'

import {budgetRange} from './story.js'
export function possible(a,list){
 let best,score=-1
 const normalize=s=>String(s||'').normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ')
 for(const b of list){
  if(b.deleted||(a.id&&a.id===b.id)||a.type!==b.type||a.date!==b.date||+a.amount!==+b.amount)continue
  const sameTitle=!!a.title&&normalize(a.title)===normalize(b.title)
  const sameWallet=!!a.wallet&&a.wallet===b.wallet
  const elapsed=Math.abs(Date.parse(a.createdAt||a.updated_at)-Date.parse(b.createdAt||b.updated_at))
  const separate=a.source&&a.source===b.source&&a.source!=='sms'&&elapsed>30*60000
  if(separate&&sameWallet&&sameTitle&&a.category_id===b.category_id)continue
  const rank=4*sameTitle+2*sameWallet+3*(elapsed<300000)+Number(a.source!==b.source)
  if(rank>score){best=b;score=rank}
 }
 return best
}
export function heat(amount,mean){
 return !amount?'none':amount<=mean*.75?'low':amount<=mean*1.25?'mid':'high'
}
export function leaks(rows,today){
 const month=today.slice(0,7),prev=new Date(today+'T12:00Z')
 prev.setUTCDate(0)
 const day=Math.min(+today.slice(-2),prev.getUTCDate()),last=prev.toISOString().slice(0,7),groups=new Map()
 for(const t of rows){
  const m=t.date.slice(0,7)
  if(t.deleted||t.type!=='expense'||t.date>today||+t.date.slice(-2)>day||![last,month].includes(m))continue
  const item=groups.get(t.category_id)||{id:t.category_id,current:0,prior:0,count:0}
  if(m===month){item.current+=minor(t.amount);item.count++}else item.prior+=minor(t.amount)
  groups.set(t.category_id,item)
 }
 return {day,items:[...groups.values()].filter(x=>x.count>=2&&x.current>x.prior).sort((a,b)=>(b.current-b.prior)-(a.current-a.prior)).slice(0,5)}
}
export function afford(rows,plan,today,reserve,price){
 const m=today.slice(0,7),d=new Date(today+'T12:00Z')
 d.setUTCMonth(d.getUTCMonth()+1,0)
 const days=d.getUTCDate()-Number(today.slice(-2))+1
 const available=Math.round(balance(rows.filter(x=>x.date<=today),funds(plan))*100)
 const bills=billsAhead(plan.bills||[],today).filter(b=>b.due.startsWith(m)).reduce((n,b)=>n+minor(b.amount),0)
 const loans=(plan.tools?.debts||[]).filter(b=>b.kind==='borrow'&&b.due&&b.due<=d.toISOString().slice(0,10)).reduce((n,b)=>n+remaining(b),0)
 const goals=minor(reserve),left=available-bills-loans-goals-minor(price)
 const period=['week','fifteen'].includes(plan.talk?.period)?plan.talk.period:'month'
 const {start,end}=budgetRange(today,period,plan.talk?.anchor||today)
 const periodDays=1+Math.round((Date.parse(end)-Date.parse(today))/86400000)
 const limit=plan.talk?.[period]
 const periodLeft=limit?minor(limit)-minor(sum(rows.filter(t=>t.date>=start&&t.date<=today)))-minor(price):null
 const cap=plan.talk?.month
 const budget=cap?minor(cap)-minor(sum(rows.filter(t=>t.date.startsWith(m)&&t.date<=today)))-minor(price):null
 const daily=Math.max(0,Math.floor(Math.min(left/days,(budget??Infinity)/days,(periodLeft??Infinity)/periodDays)))
 return {available,bills,loans,goals,left,days,budget,period,periodLeft,start,end,periodDays,daily}
}
