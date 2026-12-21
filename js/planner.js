import {sum,minor} from './ledger.js'

// Calendar months include the current month. No income is assumed in the forecast.
export function goalPayment(goal,today){
 const remaining=Math.max(0,minor(goal.target)-minor(goal.saved))
 if(!goal.due||!remaining)return null
 const [y,m]=today.split('-').map(Number),[year,month]=goal.due.split('-').map(Number)
 const months=Math.max(1,12*(year-y)+month-m+1)
 return {overdue:goal.due<today,amount:Math.ceil(remaining/months)/100,months}
}
export function overview(rows,today,cap,goals=[]){
 const [y,m,d]=today.split('-').map(Number)
 const days=new Date(y,m,0).getDate(),left=days-d+1
 const thisMonth=rows.filter(r=>r.date.startsWith(today.slice(0,7)))
 const spent=sum(thisMonth)
 const history=[]
 for(let n=1;n<=3;n++){
  const dt=new Date(y,m-1-n,1)
  const key=dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')
  const value=sum(rows.filter(r=>r.date.startsWith(key)))
  if(value>0)history.push(value)
 }
 const suggested=history.length?Math.round(history.reduce((a,b)=>a+b,0)/history.length):null
 const goalReserve=goals.reduce((a,g)=>a+Math.round((goalPayment(g,today)?.amount||0)*100),0)
 const remaining=cap?Math.round(cap*100)-Math.round(spent*100):null
 const daily=remaining===null?null:Math.max(0,Math.floor(remaining/left))/100
 return {spent,left,daily,remaining:remaining===null?null:remaining/100,
  warning:cap&&spent>=cap?'Limit reached':cap&&spent>=cap*.8?'Near limit':'',
  suggested,months:history.length,goalReserve:goalReserve/100}
}
export function afford(stats,balance,price,bills){
 const cash= Math.round(balance*100)-minor(bills)-minor(stats.goalReserve)
 const budget=stats.remaining===null?Infinity:Math.round(stats.remaining*100)-minor(bills)
 const available=Math.min(cash,budget)
 const after=available-minor(price)
 return {fits:after>=0,after:after/100,daily:Math.max(0,Math.floor(after/stats.left))/100}
}
export function movement(current,previous){
 if(!previous)return current?'New spending':'No activity'
 const change=Math.round((current-previous)*1000/previous)/10
 return change?(change>0?'↑ ':'↓ ')+Math.abs(change)+'%':'No change'
}
