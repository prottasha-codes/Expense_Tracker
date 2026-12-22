import {norm} from './understand.js'
import {minor,wallet,balance} from './ledger.js'
import {funds} from './finance.js'

export function moneyText(raw){
 const s=String(raw).trim().replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d))
 return /^(?:\d{1,2}(?:,\d{2})+,\d{3}|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(s)?s.replaceAll(',',''):s
}
const price=n=>String(Math.floor(n/100))+'.'+String(n%100).padStart(2,'0')
const validDay=d=>Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
// Resolve units and dates before the general splitter treats numbers as money.
export function specialEntry(input,today){
 let s=norm(input).trim()
 if(/আগামীকাল|আগামিকাল|আগামী পরশু|\btomorrow\b|day after tomorrow/.test(s))return {error:'future'}
 if(/(?:^|[^\d])[-−]\s*৳?\s*\d/.test(s.replace(/\d{4}-\d\d-\d\d/g,'')))return {error:'minus'}
 if(!/কত|how much|\?/.test(s)&&/তুললাম|উত্তোলন|তুলেছি|\b(?:withdrew|withdrawal|withdraw)\b/.test(s)){
  if(/করিনি|না(?:\s|$)|তুলিনি|\bnot\b/.test(s))return {error:'unclear'}
  const amounts=s.match(/\d+(?:\.\d+)?/g)||[]
  const from=/বিকাশ|bkash/.test(s)?'bKash':/nagad|নগদ/.test(s)?'Nagad':'Bank'
  return {transfer:{from,to:'Cash',amount:amounts.length===1?amounts[0]:''}}
 }
 let changed=false
 const dateToken=s.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/)
 if(dateToken){
  const [,d,m,y]=dateToken
  s=s.replace(dateToken[0],y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0'));changed=true
 }
 if(/\d\s*\/\s*\d/.test(s))return {error:'date'}
 const ago=s.match(/(\d+)\s*(?:দিন\s*আগে|days?\s+ago)/)
 if(ago){
  if(+ago[1]>36500)return {error:'date'}
  s=s.replace(ago[0],new Date(Date.parse(today)-Number(ago[1])*86400000).toISOString().slice(0,10));changed=true
 }
 const dates=s.match(/\d{4}-\d\d-\d\d/g)||[]
 if(dates.some(d=>!validDay(d)))return {error:'date'}
 if(dates.some(d=>d>today))return {error:'future'}
 if(/পয়সা|পয়সার|পাইসা|paisa|poisha/.test(s)){
  let invalid=false
  s=s.replace(/(?:(\d+)\s*(?:টাকা|taka)\s*)?(\d+)\s*(?:পয়সার?|পাইসা|paisa|poisha)/g,(_,tk,p)=>{
   if(tk&&+p>=100)invalid=true
   const n=Number(tk||0)*100+Number(p)
   if(!Number.isSafeInteger(n)||n<1||n>99999999999999)invalid=true
   return price(n)+' টাকা'
  })
  if(invalid||/পয়সা|পাইসা|paisa|poisha|\d[.]\d+[.]\d/.test(s))return {error:'amount'}
  changed=true
 }
 if(/প্রতি\s*(?:কেজি|কিলো|লিটার|পিস|কাপ|টি|ডজন)|\bper\s+(?:kg|piece|cup|litre)\b/.test(s)){
  const rate=s.match(/(\d+(?:\.\d+)?)\s*(কেজি|কিলো|লিটার|পিস|কাপ|টি|ডজন|kg|piece|cup|litre)\s+([^\d,;]+?)\s+(?:প্রতি|per)\s*\2\s*(?:দর|দাম|৳)?\s*(\d+(?:\.\d+)?)/)
  if(!rate||/\d/.test(s.replace(rate[0],'')))return {error:'amount'}
  try{
   const n=minor(rate[1])*minor(rate[4])
   if(!Number.isSafeInteger(n)||!n||n%100)return {error:'amount'}
   s=s.replace(rate[0],rate[1]+' '+rate[2]+' '+rate[3]+' '+price(n/100));changed=true
  }catch{return {error:'amount'}}
 }
 const correction=s.match(/^([^\d,;]+?)\s+(\d+(?:\.\d+)?)\s*(?:টাকা)?\s*(?:নয়|না)\s*[,،]?\s*(\d+(?:\.\d+)?)\s*(?:টাকা)?$/)
 if(correction){s=correction[1]+' '+correction[3]+' টাকা';changed=true}
 if(/\d+\s*জন(?:ের)?(?:\s|$)/.test(s))changed=true
 return changed?{entry:s}:{}
}

export function guardFees(plan,rows,before,after){
 for(const next of after){
  const m=plan.tools?.moves?.find(m=>m.feeId&&m.feeId===next.id)
  if(!m)continue
  const last=before.find(t=>t.id===next.id)
  if(next.type!=='expense'||wallet(next)!==m.from)return 'linked'
  const previous=last&&wallet(last)===m.from&&last.type==='expense'?minor(last.amount):0
  const extra=minor(next.amount)-previous
  if(extra>0&&extra>Math.round(balance(rows,funds(plan),m.from)*100))return 'funds'
 }
 return ''
}
export function queryWallets(text,names){
 const s=norm(text)
 const aliases={Cash:/নগদ\s+টাকা|ক্যাশ|\bcash\b/,Bank:/ব্যাংক|\bbank\b/,bKash:/বিকাশ|\bbkash\b/,Nagad:/\bnagad\b|নগদ(?!\s+টাকা)/}
 return names.filter(n=>aliases[n]?aliases[n].test(s):s.includes(norm(n)))
}
export function titleFilter(text,rows){
 const clean=s=>norm(s).trim().replace(/\s+/g,' ')
 const aliases={tea:'চা',coffee:'কফি',চা:'tea',কফি:'coffee'}
 const tokens=clean(text).replace(/[?।!,]/g,' ').split(/\s+/)
 const ignored=/^(?:আজ|গতকাল|দিন|গত|এই|মাস|সপ্তাহ|খরচ|আয়|কত|টাকা|ব্যয়|করেছি|খাবার|বাজার|যাতায়াত|বেতন|income|expenses?|spent|spend|spending|transport|food|groceries|salary|today|yesterday|days?|last|how|much|did|on|in|the|i|have|\d+)$/
 const hits=new Set(),seen=new Set()
 const names=new Set(tokens)
 for(const token of tokens)for(const suffix of ['তে','ে','এর','র','য়'])if(token.endsWith(suffix))names.add(token.slice(0,-suffix.length))
 for(const name of ['চা','কফি','tea','coffee'])if(names.has(name))hits.add(name)
 for(const r of rows){
  const key=clean(r.title||'')
  if(!key||key.length>100||seen.has(key)||ignored.test(key))continue
  seen.add(key)
  for(const name of [key,aliases[key]].filter(Boolean)){
   if(!name.includes(' ')){if(names.has(name))hits.add(key);continue}
   const parts=name.split(' ')
   if(tokens.some((_,i)=>['','ে','তে','র','এর','য়'].some(suf=>tokens.slice(i,i+parts.length).join(' ')===name+suf)))hits.add(key)
  }
 }
 return hits.size?{label:[...hits].join(' + '),match:r=>hits.has(clean(r.title||''))}:null
}
