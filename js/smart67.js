import {rollingDays} from './understand.js'
import {findRows} from './hishu63.js'
import {sum} from './ledger.js'
const shift=(date,n)=>new Date(Date.parse(date)+86400000*n).toISOString().slice(0,10)
export function search67(rows,input,date,label){
 const windowDays=rollingDays(input)
 if(windowDays&&!windowDays.days)return []
 const query=(windowDays?.rest??input).normalize('NFC').toLowerCase().replace(/[?？।]/g,' ').trim()
 if(windowDays){
  const start=shift(date,1-windowDays.days)
  rows=rows.filter(r=>r.date>=start&&r.date<=date)
 }
 if(!query)return rows.filter(t=>!t.deleted)
 const month=date.slice(0,7),last=shift(month+'-01',-1).slice(0,7)
 let period='',food=false,travel=false
 const wallets=new Set(),types=new Set()
 let words=query.replace(/গত মাসে?র?|last month|এই মাসে?র?|এ মাসে?|this month|গতকাল(?:ের)?|yesterday|আজকে|আজ|today/gu,m=>{
 period=m.startsWith('গতকাল')||m==='yesterday'?shift(date,-1):m.startsWith('গত মাস')||m==='last month'?last:m.startsWith('আজ')||m==='today'?date:month;return ' '
 }).replace(/বিকাশে?র?|\bbkash\b|নগদ\s+টাকা(?:য়|র)?|নগদে?র?|\bnagad\b|ক্যাশে?|\bcash\b|ব্যাংকে?|\bbank\b/gu,m=>{
 wallets.add(/নগদ\s+টাক/.test(m)?'Cash':/বিকাশ|bkash/.test(m)?'bKash':/নগদ|nagad/.test(m)?'Nagad':/ক্যাশ|cash/.test(m)?'Cash':'Bank');return ' '
 }).replace(/খরচের|খরচ|ব্যয়|\b(?:spent|spending|spend|expenses?)\b|আয়|\bincome\b/gu,m=>{
 types.add(/আয়|income/.test(m)?'income':'expense');return ' '
 }).replace(/খাবারে?র?|খাওয়ায়|\bfood\b/gu,()=>{food=true;return ' '})
 .replace(/যাতায়াতে?|\btransport\b/gu,()=>{travel=true;return ' '})
 .replace(/দিয়ে|থেকে|কত টাকা|কত|করেছি|করছি|করলাম|হয়েছে|আমার|আমি|\b(?:how much|did i|have i|the|on|via|with|using|in|from)\b/gu,' ').trim()
 if(wallets.size>1||types.size>1)words=words.replace(/(?:^|\s)(?:আর|এবং|ও|and)(?=\s|$)/g,' ').trim()
 if(!period&&!wallets.size&&!types.size&&!food&&!travel)return findRows(rows,query,label)
 const matches=rows.filter(r=>{
 if(r.deleted||wallets.size&&!wallets.has(r.wallet)||types.size&&!types.has(r.type))return false
 if(period&&(r.date>date||!r.date.startsWith(period)))return false
 const name=[label(r.category_id),r.category_name,r.title].join(' ').normalize('NFC')
 return (!food||/food|dining|restaurant|খাবার|খাদ্য/i.test(name))&&(!travel||/transport|travel|যাতায়াত/i.test(name))
 })
 if(!words)return matches
 const simple=words.replace(/(?:তে|ে|এর|র)$/u,'')
 const exact=matches.filter(r=>[words,simple].includes((r.title||'').normalize('NFC').toLowerCase()))
 return exact.length?exact:findRows(matches,words,label)
}
export function week67(rows,today){
 const a=shift(today,-6),b=shift(today,-13),current=[],previous=[],categories=new Map()
 for(const t of rows){
 if(t.deleted||t.date>today||t.date<b)continue
 if(t.date<a){previous.push(t);continue}
 current.push(t)
 if(t.type==='expense'){
 const k=t.category_id
 categories.set(k,(categories.get(k)||0)+Math.round(t.amount*100))
 }
 }
 const spent=sum(current),income=sum(current,'income'),prior=sum(previous)
 return {start:a,spent,income,prior,count:current.length,previous:previous.length,delta:Math.round((spent-prior)*100)/100,top:[...categories].sort((a,b)=>b[1]-a[1])[0]}
}
export const stages67=[1,10,25,50,100]
export function level67(g){return g.saved>0?Math.max(1,stages67.filter(n=>n<=g.percent).length):0}
export function subs67(bills,date){
 const last=new Date(Date.UTC(+date.slice(0,4),+date.slice(5,7),0)).getUTCDate()
 return bills.map((b,i)=>({...b,i,due:Math.min(b.day,last)})).filter(b=>b.subscription52)
 .sort((a,b)=>Number(a.used===false)-Number(b.used===false)||a.due-b.due)
}
