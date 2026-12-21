import {budgetRange} from './story.js'
import {sum} from './ledger.js'
import {dailyGuide} from './guide.js'

const shift=(date,n)=>new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10)
const days=(a,b)=>1+(Date.parse(b)-Date.parse(a))/86400000
export function outlook(rows,date,cap,balance,plan,reserve){
 const expenses=rows.filter(r=>!r.deleted&&r.type==='expense'&&r.date<=date)
 const base=dailyGuide(expenses,date,cap,balance,(plan.bills||[]).filter(b=>b.used!==false),reserve||0)
 const periods=[]
 for(const period of ['month','week','fifteen']){
  const ceiling=Number(period==='month'?cap:plan.talk?.[period])
  if(!(ceiling>0))continue
  const {start,end}=budgetRange(date,period,plan.talk?.anchor||date)
  const spent=sum(expenses.filter(r=>r.date>=start))
  const elapsed=days(start,date),remaining=days(date,end)
  const forecast=elapsed>=3?Math.round(spent*days(start,end)/elapsed):null
  const left=Math.round((ceiling-spent)*100)/100
  const limit=Math.max(0,Math.floor(left*100/remaining)/100)
  const risk=left<=0||forecast>ceiling?3:spent>=ceiling*.85||forecast>=ceiling*.9?2:1
  periods.push({period,ceiling,spent,forecast,left,remaining,limit,risk})
 }
 const limit=Math.min(base.limit,...periods.map(p=>p.limit))
 const risk=base.available<=0&&(balance>0||periods.length)?3:Math.max(0,...periods.map(p=>p.risk))
 const recent=expenses.filter(r=>r.date>=shift(date,-6))
 const prior=expenses.filter(r=>r.date>=shift(date,-13)&&r.date<shift(date,-6))
 const totals=new Map()
 for(const t of recent){
  const k=t.category_id||t.category_name
  totals.set(k,(totals.get(k)||0)+Math.round(t.amount*100))
 }
 const largest=[...totals].sort((a,b)=>b[1]-a[1])[0]
 const coach=largest?{key:largest[0],amount:largest[1]/100,previous:sum(prior.filter(t=>(t.category_id||t.category_name)===largest[0])),fourWeeks:Math.floor(largest[1]*.4)/100}:null
 return {...base,limit,risk,periods,coach}
}
