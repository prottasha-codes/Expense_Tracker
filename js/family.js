import {minor} from './ledger.js'
export function split(title,amount,payer,members,date,id=crypto.randomUUID()){
 const cents=minor(amount)
 if(!title.trim()||title.length>80||!Object.hasOwn(members,payer)||!cents)throw Error('Choose a payer, description and positive amount.')
 const people=Object.keys(members).sort()
 if(people.length<2)throw Error('Add at least two people.')
 return {title:title.trim(),cents,payer,people,date,id}
}
export function balances(entries,names){
 const net=new Map(Object.keys(names).map(id=>[id,0]))
 function add(id,n){
  const amount=(net.get(id)||0)+n
  if(!Number.isSafeInteger(amount))throw Error('Check group totals.')
  net.set(id,amount)
 }
 for(const e of entries){
  if(!Array.isArray(e.people)||!e.people.length||!e.people.includes(e.payer)||!Number.isSafeInteger(e.cents)||e.cents<=0)throw Error('Invalid split.')
  add(e.payer,e.cents)
  const count=e.people.length
  const share=Math.floor(e.cents/count)
  Array.from(e.people).sort().forEach((id,i)=>add(id,-share-(i<e.cents%count?1:0)))
 }
 return [...net].map(([id,cents])=>({id,cents}))
}
export function validFamily(group){
 if(!group||typeof group.title!=='string'||!group.members||!Array.isArray(group.entries))throw Error('Invalid family backup.')
 for(const [id,label] of Object.entries(group.members)){
  if(!/^[a-zA-Z0-9_-]+$/.test(id)||typeof label!=='string'||!label.trim())throw Error('Invalid member.')
 }
 const ids=new Set()
 for(const e of group.entries){
  if(ids.has(e.id)||typeof e.title!=='string'||typeof e.date!=='string'||!e.people.every(p=>Object.hasOwn(group.members,p)))throw Error('Invalid family entry.')
  ids.add(e.id)
 }
 balances(group.entries,group.members)
 return group
}


