export const currencies=['BDT','USD','INR','EUR','GBP','CAD','AUD','SGD','AED','SAR']
export function growth(goals){
 let saved=0,target=0
 for(const g of goals){
  if(!(g.target>0))continue
  target+=Math.round(g.target*100)
  saved+=Math.min(Math.round(g.target*100),Math.max(0,Math.round(g.saved*100)||0))
 }
 const percent=target?Math.floor(saved*100/target):0
 return {saved:saved/100,target:target/100,percent,stage:Math.floor(percent/25)}
}
export function challenge(c,goals,today){
 if(!c||![7,30].includes(c.days)||!(c.target>0)||!Number.isFinite(c.startSaved))return null
 const day=Math.floor((Date.parse(today)-Date.parse(c.start))/86400000)
 if(!Number.isFinite(day)||day<0)return null
 const expired=day>=c.days
 const delta=Math.max(0,Math.round((growth(goals).saved-c.startSaved)*100)/100)
 const current=c.done?c.target:expired?null:delta
 return {current,days:Math.max(0,c.days-day),won:current>=c.target,expired}
}
export function insight(rows,today){
 const stats=new Map()
 for(const t of rows){
  if(t.deleted||t.type!=='expense'||!(t.amount>0))continue
  const d=(Date.parse(today)-Date.parse(t.date))/86400000
  if(!(d>=0&&d<14))continue
  const pair=stats.get(t.category_id)||[0,0]
  pair[d<7?0:1]+=Math.round(t.amount*100)
  stats.set(t.category_id,pair)
 }
 const best=[...stats].sort((a,b)=>b[1][0]-a[1][0])[0]
 if(!best?.[1][0])return null
 return {category:best[0],total:best[1][0]/100,delta:(best[1][0]-best[1][1])/100,previous:best[1][1]/100}
}
export function alertKind(used,hasGoal,done){
 return done?3:used>=80?1:hasGoal?2:0
}
