import {norm,amounts} from './understand.js'
import {sum,minor} from './ledger.js'

export function story(text,last=''){
 const raw=norm(text)
 const fifteen=/(?:15|পনেরো|পনের|fifteen)[ -]*(?:দিন|days?)/i
 const half=fifteen.test(raw)
 const s=amounts(raw.replace(fifteen,' ').replace(/৳/g,' ').replace(/([^\d])\./g,'$1 ।').replace(/(\d)\.(?!\d)/g,'$1 ।'))
 const week=/সাপ্তাহিক|সপ্তাহ|weekly|this week/.test(s), month=/মাস|month/.test(s)
 const period=half?'fifteen':week?'week':month?'month':last
 const numbers=(s.match(/\d+(?:\.\d+)?/g)||[]).map(Number)
 if(!period||/salary|income|বেতন|আয়|আয়|আগেরটা|ছিল|গত মাস|গত সপ্তাহ/.test(s))return
 const setting=(half||week||month)&&/বাজেট|হাত\s*খরচ|খরচের সীমা|মাসিক খরচ|সাপ্তাহিক খরচ|budget|allowance/.test(s)
 const ask=/বাকি|অবশিষ্ট|বেঁচে|remaining|left/.test(s)
 if(!setting&&!ask&&(!last||!/খরচ|spent|দিলাম/.test(s)))return
 if(half&&(week||month)||week&&month||/আগামীকাল|tomorrow|গতকাল|yesterday|করব|করি নাই|করিনি|হয়নি|হয়নি|সরি|sorry/.test(s))return {clarify:true}
 if(ask&&!numbers.length)return {period}
 if(numbers.length>(setting?2:1)||!numbers.length||numbers.some(x=>x<=0)||setting&&/খরচ হয়ে|খরচ হয়ে|খরচ করেছি|spent/.test(s.split(/\d/)[0]))return {clarify:true}
 const cap=setting?numbers.shift():0
 const expense=numbers[0]||0
 if(expense&&!/খরচ|spent|দিলাম/.test(s))return {clarify:true}
 return {period,cap,expense,category:/যাত|বাস ভা|রিকশা|bus|transport/.test(s)?'Transport':/খাবার|চা |কফি|food|coffee/.test(s)?'Food & Dining':/বাজার|groceries/.test(s)?'Groceries':'Other Expense'}
}
export function budgetRange(date,period,anchor=date){
 const d=new Date(date+'T12:00:00Z')
 if(period==='week')d.setUTCDate(d.getUTCDate()-d.getUTCDay())
 else if(period==='fifteen'){
  const delta=Math.floor((d-new Date(anchor+'T12:00:00Z'))/86400000)
  d.setUTCDate(d.getUTCDate()-((delta%15+15)%15))
 }else d.setUTCDate(1)
 const start=d.toISOString().slice(0,10)
 if(period==='month')d.setUTCMonth(d.getUTCMonth()+1,0)
 else d.setUTCDate(d.getUTCDate()+(period==='week'?6:14))
 return {start,end:d.toISOString().slice(0,10)}
}
export function remaining(rows,date,period,cap,extra=0,anchor){
 const {start}=budgetRange(date,period,anchor)
 const spent=sum(rows.filter(r=>r.date>=start&&r.date<=date))
 return {spent,left:(minor(cap)-minor(spent)-minor(extra))/100}
}
export function datedExpenses(input,today){
 const s=norm(input)
 if(!/খরচ|spent|paid|দিলাম/.test(s)||/বাজেট|মাসিক|সাপ্তাহিক|budget|হাতখরচ|বেতন|salary|income|আগামী|করব|tomorrow|কত|[?]|করিনি|না |সরি|ছিলাম না/.test(s))return
 const marks=[...s.matchAll(/গতকালকে|গতকাল|কালকে|আজকে|আজ|yesterday|today|(?:^|\s)কাল(?=\s)/g)]
 if(!marks.length||marks.length===1&&!/কাল|yesterday/.test(marks[0][0]))return
 const yesterday=new Date(today+'T12:00:00Z')
 yesterday.setUTCDate(yesterday.getUTCDate()-1)
 const rows=[]
 if(/\d/.test(amounts(s.slice(0,marks[0].index))))return
 for(const [i,m] of marks.entries()){
  const part=amounts(s.slice(m.index+m[0].length,marks[i+1]?.index).trim().replace(/\.(?!\d)/g,' ।'))
  const nums=part.match(/\d+(?:\.\d+)?/g)||[]
  if(nums.length!==1||Number(nums[0])<=0)return
  const date=/কাল|yesterday/.test(m[0])?yesterday.toISOString().slice(0,10):today
  const category=/যাত|বাস |রিকশা|bus|transport/.test(part)?'Transport':/খাবার|চা |কফি|food|coffee/.test(part)?'Food & Dining':/বাজার|groceries/.test(part)?'Groceries':'Other Expense'
  rows.push({date,amount:Number(nums[0]),category})
 }
 return rows
}
