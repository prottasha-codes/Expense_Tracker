import {minor} from './ledger.js'
export function pattern(rows,today){
 const recent=new Map(),cut=Date.parse(today)-45*86400000
 for(const t of rows){
  if(t.deleted||t.type!=='expense'||!t.wallet||t.date>today||Date.parse(t.date)<cut||!t.title)continue
  const key=JSON.stringify([t.title.trim().toLowerCase(),t.wallet,t.category_id,Number(t.amount)])
  if(!recent.has(key))recent.set(key,{days:new Set(),t})
  const item=recent.get(key)
  item.days.add(t.date)
  if(t.date>item.t.date)item.t=t
 }
 return [...recent.values()].filter(x=>x.days.size>=3&&!x.days.has(today)).sort((a,b)=>b.days.size-a.days.size||b.t.date.localeCompare(a.t.date))[0]
}
export function impact(cap,spent,cost){
 const price=minor(cost)
 if(price<=0)throw Error('Check price')
 const total=minor(spent)+price
 return {pct:cap?Math.round(total*100/minor(cap)):null,left:cap?(minor(cap)-total)/100:null}
}
export function savingsLabel(title,amount){
 const name=title.trim(),cents=minor(amount)
 if(!name||!cents||name.length>32)throw Error('Check name and target')
 return 'HS66|'+cents+'|'+name
}
export function savingsInfo(group){
 const match=/^HS66\|([1-9]\d{0,13})\|(.{1,32})$/u.exec(group.title)
 if(!match)throw Error('Check the savings group ID.')
 let saved=0
 for(const e of group.entries){
  if(e.title!=='HS66 deposit'||!Number.isSafeInteger(e.cents)||e.cents<=0||!Number.isSafeInteger(saved+=e.cents))throw Error('Check group records')
 }
 return {saved:saved/100,target:Number(match[1])/100,title:match[2]}
}
export function safeExtras(x){
 if(!x||!Array.isArray(x.wishes)||!Array.isArray(x.groups)||!x.wishes.every(w=>w&&typeof w.name==='string'&&w.name.trim()&&w.name.length<=60&&typeof w.price==='number'&&minor(w.price)>0&&['wish','need'].includes(w.kind)&&(w.due===undefined||Number.isSafeInteger(w.due)&&[24,72,168].includes(w.hours)))||!x.groups.every(id=>typeof id==='string'&&/^[a-zA-Z0-9-]{12,64}$/.test(id)))throw Error('Check wishlist or group IDs')
 return x
}
