export function season(rows,key,today){
 const groups=new Map(),months=new Map(),days=new Set()
 let income=0,spent=0,entries=0
 for(const r of rows){
  if(r.deleted||r.date>today||!r.date.startsWith(key))continue
  entries++
  const value=Math.round(100*r.amount),m=r.date.slice(0,7)
  const cost=r.type==='expense'
  months.set(m,(months.get(m)||0)+(cost?-value:value))
  if(cost){
   days.add(r.date);spent+=value
   const cat=r.category_id||''
   groups.set(cat,(groups.get(cat)||0)+value)
  }else income+=value
 }
 const best=map=>[...map].sort((a,b)=>b[1]-a[1])[0]
 const top=best(groups),peak=best(months)
 const style=!entries?0:!income?1:spent>income?2:spent*10<=income*7?3:4
 return {style,entries,top:top?.[0],peak:peak?.[1]>0?peak[0]:'',days:days.size,income,spent}
}
export const avatar65=['🦊','🐼','🐿️','🦁','🐱','🐧']
export function safeStory(label,style,days,bn){
 return (bn?'✨ হিসাব · ফিরে দেখা · ':'✨ Hishab Wrapped · ')+label+'\n'+style+'\n'+(bn?'খরচ লিখেছি '+days+' দিন।':'Days with expenses logged · '+days)
}
