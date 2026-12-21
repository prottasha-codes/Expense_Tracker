export function allowance(date,cap,spent,balance,reserve=0){
 const [year,month,day]=date.split('-').map(Number)
 const days=new Date(Date.UTC(year,month,0)).getUTCDate()-day+1
 const left=Math.max(0,Math.round(balance*100))
 const room=cap>0?Math.max(0,Math.round(cap*100)-Math.round(spent*100)):left
 return {days,daily:Math.floor(Math.max(0,Math.min(room,left)-Math.round(reserve*100))/days)/100}
}
export function delay(target,saved,price,rate){
 if(!(rate>0&&price>=0&&target>0&&saved>=0))throw Error('Check amounts')
 const days=x=>Math.ceil(Math.max(0,Math.round(target*100)-Math.round(x*100))/Math.round(rate*100))
 return days(saved-price)-days(saved)
}
export function convert(amount,rate){
 if(!Number.isFinite(rate)||rate<=0||!Number.isSafeInteger(Math.round(amount*rate*100)))throw Error('Check rate')
 return Math.round(amount*rate*100)/100
}

export function reserve65(plan,month,owed){
 const bills=(plan.bills||[]).filter(b=>b.used!==false&&b.paid!==month).reduce((s,b)=>s+Math.round(b.amount*100),0)
 const debts=(plan.tools?.debts||[]).filter(d=>d.kind==='borrow'&&d.due&&d.due.slice(0,7)<=month).reduce((s,d)=>s+Math.max(0,owed(d)),0)
 return (bills+debts)/100
}
