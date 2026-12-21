import {sum,getSpendingSummary} from './ledger.js'
export const tiles=[
 ['coffee','Coffee','Food'],['food','Lunch','Food'],['ride','Transport','Transport'],
 ['grocery','Groceries','Groceries'],['bills','Bills','Bills'],['salary','Salary','Salary']
]
export function picture(t){
 if(/coffee|tea\b|কফি|চা$|latte|cappuccino/i.test(t.title))return 'coffee'
 return tiles.slice(1).find(([,label,key])=>t.category_name?.startsWith(key))?.[0]
}
export function pulse(tx,today,day,fmt){
 const period=(from,to)=>tx.filter(t=>t.date>=from&&t.date<=to)
 const recent=period(day(-6),today),previous=period(day(-13),day(-7))
 const daily=period(today,today),week=getSpendingSummary(recent)
 const insights=[['Today',daily.length+' entries · '+fmt(sum(daily))+' spent'],['Last 7 days',fmt(week.spent)+' spent · '+fmt(week.net)+' net']]
 if(previous.length)insights.push(['Week over week',fmt(Math.abs(week.spent-sum(previous)))+(week.spent>sum(previous)?' more':week.spent<sum(previous)?' less':' change')])
 const expenses=period(day(-30),day(-1)).filter(t=>t.type==='expense').map(t=>t.amount).sort((a,b)=>a-b)
 if(expenses.length>=5){
  const median=expenses[Math.floor(expenses.length/2)]
  const large=daily.filter(t=>t.type==='expense'&&t.amount>median*3)
  if(large.length)insights.unshift(['Worth checking',large.length+' above 3× your median expense of '+fmt(median)])
 }
 return insights
}
export function billCalendar(name,date){
 if(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error('Choose a valid due date.')
 const dt=date.replaceAll('-','')
 const label=name.replace(/[\r\n\\;,]/g,' ').trim().slice(0,50)
 if(!label)throw Error('Enter the bill name.')
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Hishab//Bills//EN','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@hishab','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+dt,'SUMMARY:'+label,'RRULE:FREQ=MONTHLY;BYMONTHDAY='+Math.min(28,Number(date.slice(-2))),'BEGIN:VALARM','TRIGGER:-PT12H','ACTION:DISPLAY','DESCRIPTION:Upcoming bill','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}
export function notificationDraft(s){
 const text=s.normalize('NFC').replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c))
 if(/otp|password|pin\b|code|পিন|ওটিপি|পাসওয়ার্ড|verification/i.test(text))throw Error('Remove security codes first.')
 const match=text.match(/(?:BDT|Tk\.?|৳)\s*([0-9][\d,]*(?:\.\d{1,2})?)/i)
 if(!match||/balance|ব্যালেন্স/i.test(text.slice(0,match.index)))throw Error('Type the transaction amount manually.')
 const income=/salary|বেতন/i.test(text)
 return {title:income?'Salary':'',amount:match[1].replaceAll(',',''),wallet:/bkash/i.test(text)?'bKash':/nagad/i.test(text)?'Nagad':'Bank'}
}
