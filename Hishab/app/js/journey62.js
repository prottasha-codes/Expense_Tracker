import {sum,minor} from './ledger.js'
import {picture} from './insights.js'

const dayMs=86400000
export function forecast(rows,today,balance){
 const days=+today.slice(-2), month=today.slice(0,7)
 const end=new Date(today+'T12:00Z')
 end.setUTCMonth(end.getUTCMonth()+1,0)
 const current=rows.filter(t=>!t.deleted&&t.date.startsWith(month)&&t.date<=today)
 const spent=minor(sum(current)),left=end.getUTCDate()-days
 const future=Math.round(spent*left/days)
 return {days,left,spent:spent/100,future:future/100,estimate:(Math.round(balance*100)-future)/100}
}
export function favorite(rows,today){
 const counts=new Map(),rank=new Map(),cutoff=new Date(Date.parse(today)-90*dayMs).toISOString().slice(0,10)
 for(const t of rows){
  if(t.deleted||t.date>today||t.date<cutoff)continue
  const id=picture(t)
  if(id)rank.set(id,(rank.get(id)||0)+1)
  if(t.type!=='expense'||typeof t.title!=="string"||!t.title||!t.category_id||!t.wallet||!t.amount)continue
  const key=JSON.stringify([t.title.trim().toLowerCase(),t.category_id,t.wallet,t.amount])
  const item=counts.get(key)||{entry:t,n:0}
  item.n++
  if(t.date>item.entry.date)item.entry=t
  counts.set(key,item)
 }
 const choices=[...counts.values()].filter(x=>x.n>=2).sort((a,b)=>b.n-a.n||b.entry.date.localeCompare(a.entry.date))
 return {rank,entry:choices[0]?.entry}
}
export function repeatDraft(t,date){
 return {title:t.title,amount:t.amount,wallet:t.wallet,date,category_id:t.category_id}
}
export function flowerWeek(start,marks,today,rows){
 const spent=new Set(rows.filter(t=>!t.deleted&&t.type==='expense'&&Number(t.amount)>0).map(t=>t.date))
 if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!Number.isFinite(Date.parse(start)))return []
 return Array.from({length:7},(_,i)=>{
  const date=new Date(Date.parse(start)+i*dayMs).toISOString().slice(0,10)
  return {date,status:date>=today?'pending':spent.has(date)?'spent':marks.includes(date)?'bloom':'open'}
 })
}
export function plant(stage,flowers=0){
 const size=[.28,.54,.83,1,1][stage]||.28
 const bloom=stage===4?'🪙':stage===3?'🌸':''
 return `<svg class="plant62" aria-hidden="true" viewBox="0 0 300 124">
 <defs><linearGradient id="meadow62" x2="0" y2="1"><stop stop-color="#7ce0cb"/><stop offset="1" stop-color="#f5ffda"/></linearGradient></defs>
 <rect width="300" height="124" rx="20" fill="url(#meadow62)"/>
 <circle cx="246" cy="26" r="15" fill="#ffeb93"/><path fill="#fff" opacity=".7" d="M29 36q1-10 13-8 10-24 30-2 13-2 15 10Z"/>
 <path d="M0 86Q54 43 132 91Q217 46 300 78V124H0" fill="#77c996"/>
 <path d="M0 102Q115 75 300 101V124H0" fill="#298e72"/>
 <g transform="translate(150 104) scale(${size})"><g class="tree62">
 <path d="M0 0V-65M0-24L-25-48M0-38L29-62" fill="none" stroke="#8c4f37" stroke-width="9" stroke-linecap="round"/>
 ${[[-26,-58],[28,-66],[0,-81]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="21" fill="${['#138655','#22a359','#58be56'][i]}"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="18">${bloom}</text>`).join('')}
 </g></g>${Array.from({length:flowers},(_,i)=>`<text x="${20+i*36}" y="117" font-size="15">🌼</text>`).join('')}</svg>`
}
