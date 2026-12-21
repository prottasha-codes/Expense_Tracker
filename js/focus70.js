import {minor,sum} from './ledger.js'
const valid=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
export function validate70(x){
 if(!x||!Array.isArray(x.cycles)||x.cycles.length>40)throw Error('Invalid cycles')
 for(const c of x.cycles){
  if(!c||typeof c.name!=='string'||!c.name.trim()||c.name.length>48||!valid(c.start)||!valid(c.end)||c.end<c.start||typeof c.cap!=='number'||!minor(c.cap)||typeof c.cat!=='string'||c.cat.length>150)throw Error('Invalid budget')
 }
 return x
}
export function pace(c,rows,date){
 const used=sum(rows.filter(t=>!t.deleted&&t.date>=c.start&&t.date<=c.end&&t.date<=date&&(!c.cat||t.category_id===c.cat)))
 const remaining=minor(c.cap)-minor(used)
 const days=Math.max(0,1+(Date.parse(c.end)-Date.parse(date<c.start?c.start:date))/86400000)
 return {used,left:remaining/100,days,daily:days?Math.floor(Math.max(0,remaining)/days)/100:0}
}
export function costMinutes(cost,hour){
 const rate=minor(hour)
 if(!rate)throw Error('Check rate')
 return Math.ceil(minor(cost)*60/rate)
}
export function flow70(rows,date,limit){
 const months=date.slice(0,7)
 const data=rows.filter(t=>!t.deleted&&t.date<=date&&t.date.startsWith(months))
 const tiny=data.filter(t=>t.type==='expense'&&minor(t.amount)<=minor(limit))
 const income=sum(data,'income'),spent=sum(data)
 return {income,spent,count:tiny.length,small:sum(tiny),net:(minor(income)-minor(spent))/100}
}
export function dates70(input,date){
 const week=['sunday','monday','tuesday','wednesday','thursday','friday','saturday']
 const bn=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার']
 const d=new Date(date).getUTCDay()
 return input.replace(/day before yesterday|গত পরশু|গতপরশু|গত\s*(রবিবার|সোমবার|মঙ্গলবার|বুধবার|বৃহস্পতিবার|শুক্রবার|শনিবার)|last\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/gi,(_,b,e)=>{
  const back=b||e?((d-(b?bn.indexOf(b):week.indexOf(e.toLowerCase()))+7)%7||7):2
  return new Date(Date.parse(date)-back*86400000).toISOString().slice(0,10)
 })
}
