import {remaining} from './finance.js'
import {minor} from './ledger.js'
export function goalMonths(g){
 const due=minor(g.target)-minor(g.saved||0)
 return due<=0?0:g.monthly52?Math.ceil(due/minor(g.monthly52)):null
}
export function runway(savings,essential){
 const a=minor(savings),b=minor(essential)
 if(!b)throw Error('Enter monthly essentials')
 return {months:Math.floor(a*10/b)/10,shortfall:Math.max(0,6*b-a)/100}
}
export function events(plan,month){
 const out=new Map()
 const last=new Date(month+'-01T12:00Z')
 last.setUTCMonth(last.getUTCMonth()+1,0)
 function add(day,icon,name,amount){
  const key=typeof day==='string'?day:month+'-'+String(Math.min(day,last.getUTCDate())).padStart(2,'0')
  if(key.slice(0,7)!==month)return
  const group=out.get(key)||[]
  group.push({icon,name,amount});out.set(key,group)
 }
 const pay=plan.planner52?.pay
 if(pay)add(pay,'🟢','',null)
 for(const bill of plan.bills||[])if(bill.used!==false&&bill.paid!==month)add(bill.day,bill.subscription52?'🟣':'🔴',bill.name,bill.amount)
 for(const d of plan.tools?.debts||[])if(d.due&&remaining(d)>0)add(d.due,'🟡',d.name,remaining(d)/100)
 for(const g of plan.goals||[])if(g.due&&g.target>g.saved)add(g.due,'🔵',g.name,g.target-g.saved)
 return out
}
export function validate52(plan){
 const p=plan.planner52
 if(p!==undefined){
  if(!p||Array.isArray(p)||typeof p!=='object'||!Number.isInteger(p.pay)||p.pay<0||p.pay>31)throw Error('Invalid pay day')
  minor(p.savings);minor(p.essential)
 }
 for(const g of plan.goals)if(g.monthly52!==undefined)minor(g.monthly52)
}
