import {minor} from './ledger.js'
import {events} from './plans52.js'
export function pace72(today,cap,spent){
 const days=new Date(Date.UTC(+today.slice(0,4),+today.slice(5,7),0)).getUTCDate()
 const time=Math.round(100*Number(today.slice(8))/days)
 const used=cap>0?Math.round(minor(spent)*100/minor(cap)):null
 return {time,used,fast:used!==null&&used>time+5}
}
export function schedule72(plan,month,rows,today){
 const out=events(plan,month)
 const history=new Map()
 const base=Date.parse(today.slice(0,7)+'-01')
 for(const t of rows){
  if(t.deleted||t.date>today||!t.title||!['income','expense'].includes(t.type))continue
  const key=JSON.stringify([t.type,t.title.normalize().trim().toLowerCase(),minor(t.amount)])
  const item=history.get(key)||new Map()
  const m=t.date.slice(0,7)
  item.set(m,item.has(m)?null:t)
  history.set(key,item)
 }
 const start=new Date(base)
 const prior=i=>new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()-i,1)).toISOString().slice(0,7)
 if(month<prior(0)||month>prior(-2))return out
 const last=new Date(Date.UTC(+month.slice(0,4),+month.slice(5),0)).getUTCDate()
 let shown=0
 for(const matches of history.values()){
  const a=matches.get(prior(1)),b=matches.get(prior(2))
  if(!a||!b||matches.has(month)||Math.abs(+a.date.slice(8)- +b.date.slice(8))>3)continue
  const date=month+'-'+String(Math.min(last,+a.date.slice(8))).padStart(2,'0')
  if(date<today||[...out.values()].some(xs=>xs.some(x=>x.name?.toLowerCase()===a.title.toLowerCase()||(x.icon==='🟢'&&a.type==='income'&&/salary|বেতন/i.test(a.title)))))continue
  const xs=out.get(date)||[]
  xs.push({icon:'◇',predicted:true,name:a.title,amount:Number(a.amount),type:a.type})
  out.set(date,xs)
  if(++shown>=30)break
 }
 return out
}
export function pie72(values){
 const total=values.reduce((a,v)=>a+v,0)
 if(!total)return ''
 const point=f=>[50+46*Math.sin(f*2*Math.PI),50-46*Math.cos(f*2*Math.PI)].join(' ')
 let pos=0
 return '<svg viewBox="0 0 100 100" width="126" height="126" aria-hidden="true">'+values.map((n,i)=>{
 const start=pos;pos+=n/total
 const color='hsl('+(160+i*71)%360+',59%,44%)'
 return n===total?'<circle cx="50" cy="50" r="46" fill="'+color+'"/>':'<path fill="'+color+'" d="M50 50 L'+point(start)+' A46 46 0 '+(n*2>total?1:0)+' 1 '+point(pos)+' Z"/>'
 }).join('')+'<circle cx="50" cy="50" r="27" fill="white"/></svg>'
}
