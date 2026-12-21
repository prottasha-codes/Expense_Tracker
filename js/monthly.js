import {sum} from './ledger.js'

export const profiles={
 first:['হিসাবের শুরু','Getting started','অভ্যাস বুঝতে মাসে অন্তত তিনটি লেনদেন লিখুন।','Add at least three entries this month to see a pattern.'],
 goal:['লক্ষ্যজয়ী','Goal Achiever','একটি সঞ্চয়ের লক্ষ্য পূর্ণ হয়েছে। এটি আপনার বর্তমান লক্ষ্যগুলোর তথ্য।','You have reached a current savings goal.'],
 saver:['স্মার্ট সঞ্চয়ী','Smart Saver','লেখা আয়ের অন্তত ২০% খরচের পরে বাকি আছে।','At least 20% of recorded income remains after spending.'],
 balanced:['ভারসাম্যপূর্ণ','Balanced Spender','লেখা খরচ আয়ের মধ্যে রয়েছে।','Recorded spending stays within income.'],
 shopper:['নিয়মিত ক্রেতা','Frequent Shopper','অন্তত তিনবার কেনাকাটা করেছেন, এতে মোট খরচের অন্তত ৩০% গেছে।','Three or more purchases account for at least 30% of expenses.'],
 review:['খরচ পর্যালোচনা','Time to review','লেখা খরচ আয়ের চেয়ে বেশি। বাদ পড়া আয় আছে কি না দেখুন।','Spending exceeds recorded income. Check for missing income.'],
 tracker:['খরচের খোঁজ রাখেন','Expense Tracker','আয় ও খরচ দুটোই লিখলে আরও ভালো তুলনা পাবেন।','Log both income and expenses for a fuller comparison.']
}
export function previous(key){
 const [y,m]=key.split('-').map(Number)
 return new Date(Date.UTC(y,m-2,1)).toISOString().slice(0,7)
}
export function report(rows,key,today,goals=[],name=t=>t.category_name){
 const past=previous(key),active=key===today.slice(0,7)
 const eligible=rows.filter(t=>!t.deleted&&t.date<=today)
 const now=eligible.filter(t=>t.date.startsWith(key+'-'))
 const last=eligible.filter(t=>t.date.startsWith(past+'-')&&(!active||t.date.slice(8)<=today.slice(8)))
 const net=a=>Math.round((sum(a,'income')-sum(a))*100)/100
 const income=sum(now,'income'),expense=sum(now),left=net(now)
 const rate=income?Math.round(100*left/income):null
 const delta=last.length&&now.length&&income&&sum(last,'income')?Math.round((left-net(last))*100)/100:null
 const by=new Map()
 let shops=0,bought=0
 for(const t of now){
  if(t.type!=='expense')continue
  const k=name(t)||'Other Expense'
  by.set(k,(by.get(k)||0)+Math.round(t.amount*100))
  if(/^(shopping|কেনাকাটা)$/i.test(k)){shops++;bought+=Number(t.amount)}
 }
 const parts=[...by].sort((a,b)=>b[1]-a[1]).map(([name,n])=>({name,value:n/100,pct:expense?n/expense:0}))
 const reached=active&&goals.some(g=>+g.target>0&&+g.saved>=+g.target)
 const personality=now.length<3?'first':reached?'goal':shops>=3&&bought>=expense*.3?'shopper':!income||!expense?'tracker':left>=income*.2?'saver':left>=0?'balanced':'review'
 return {key,active,income,expense,left,rate,delta,parts,personality,count:now.length}
}
