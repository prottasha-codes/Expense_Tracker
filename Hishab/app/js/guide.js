import {sum} from './ledger.js'
import {budgetRange,story} from './story.js'
import {norm,amounts} from './understand.js'
import {categoryIntent} from './category-intent.js'

export function dailyGuide(tx,date,cap,balance,bills,reserve){
 const month=date.slice(0,7),day=Number(date.slice(8))
 const days=Number(budgetRange(date,'month').end.slice(8))
 const spent=sum(tx.filter(t=>t.date.startsWith(month)&&t.date<=date))
 const reserved=bills.filter(b=>b.paid!==month).reduce((v,b)=>v+Number(b.amount),0)+reserve
 const available=Math.max(0,Math.min(balance,cap?cap-spent:balance)-reserved)
 const limit=Math.floor(Math.round(available*100)/(days-day+1))/100
 const projected=day>=3?Math.round(spent/day*days):null
 const repeated=new Map()
 for(const r of tx){
  if(r.deleted||r.type!=='expense'||!r.date.startsWith(month)||r.date>date)continue
  const key=norm(r.title.trim())
  const item=repeated.get(key)||{title:r.title,count:0,total:0}
  item.count++;item.total+=r.amount;repeated.set(key,item)
 }
 const frequent=[...repeated.values()].filter(x=>x.count>=3).sort((a,b)=>b.total-a.total)[0]
 return {limit,available,reserved,projected,frequent,spent}
}

export function multiRequest(raw,cats,tx,period){
 const text=norm(raw)
 const split=text.split(/(?:[।;]|,\s+|\s+(?:তারপর|এরপর|আর|এবং|then|and)\s+)/).map(x=>x.trim()).filter(Boolean)
 if(split.length<2||/[?]|কত|বাকি|না |সরি|গতকাল|আগামী|yesterday|tomorrow|salary|বেতন/.test(text))return
 const setting=/বাজেট|রাখ|বরাদ্দ|budget|set aside/.test(text)
 const time=/সপ্তাহ|সাপ্তাহিক|week/.test(text)?'week':/15\s*দিন|পনের|15 days/.test(text)?'fifteen':/মাস|month/.test(text)?'month':period
 let total=0
 if(setting&&split.length>=3){
  const head=story(split[0],time)
  if(head?.cap&&!head.expense&&!categoryIntent(split[0],cats,tx,time)?.category){
   total=head.cap
   split.shift()
  }
 }
 const items=split.map(part=>{
  const action=/খরচ|দিলাম|কিনেছি|spent|paid|budget|বাজেট|রাখ|বরাদ্দ/.test(part)?'':setting?' বাজেট':' খরচ'
  return categoryIntent(part+action,cats,tx,time)
 })
 if(items.some(x=>!x?.category))return
 if(!total&&items.every(x=>!x.budget))return {expenses:items}
 if(items.every(x=>x.budget&&x.period===time)&&new Set(items.map(x=>x.category)).size===items.length)return {budgets:items,period:time,total}
}
export function risk(raw){
 const text=norm(raw)
 if(/খরচ করিনি|কিনি নাই|খরচ হয়নি|রাখিনি|করব না|খরচ করবো না|did not spend|didn't spend|not paid/.test(text))return 'negative'
 if(/কত|\?|বাকি|আয়|বেতন|সরি|আগেরটা|yesterday|গতকাল/.test(text))return
 const n=amounts(text.replace(/(?:15|7|পনেরো?|সাত|fifteen)[ -]*(দিন|days?)/g,'')).match(/\d+(?:\.\d+)?/g)||[]
 if(n.length===1&&/খরচ করব|খরচ হবে|কিনব|কিনবো|will spend|plan to spend/.test(text))return 'future'
 if(n.length===1&&/বাজেট|রাখছি|রাখলাম|budget/.test(text)&&/খরচ করেছ|খরচ করেছি|spent|paid/.test(text))return 'ambiguous'
}
