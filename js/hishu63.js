import {minor} from './ledger.js'
export const levels=[10,25,50,75,100]
export function island(percent){
 const stage=levels.filter(n=>percent>=n).length
 return '<div aria-hidden="true" class="island63"><div class="land63"><i class="base63"></i>'+
 (stage===1?'<b class="bud63">🌱</b>':'')+
 (stage>=2?'<i class="tree63"></i>':'')+(stage>=3?'<i class="hut63"></i>':'')+
 (stage>=4?'<i class="flowers63"></i>':'')+
 (stage===5?'<i class="flowers63 more63"></i><b class="crown63">✨👑✨</b>':'')+
 '</div></div>'
}
export function monthFacts(rows,date){
 const key=date.slice(0,7),days=new Map(),cats=new Map(),week=new Map(),start=new Date(key+'-01T12:00Z')
 start.setUTCMonth(start.getUTCMonth()-1)
 const last=start.toISOString().slice(0,7)
 let now=0,before=0,count=0,priorCount=0
 for(const t of rows){
  if(t.deleted||t.date>date)continue
  const month=t.date.slice(0,7),d=Number(t.date.slice(-2))
  if(month===last&&d<=Number(date.slice(-2))&&t.type==='expense'){before+=minor(t.amount);priorCount++}
  if(month!==key)continue
  const value=minor(t.amount),w=Math.ceil(d/7)
  week.set(w,(week.get(w)||0)+(t.type==='income'?value:-value))
  if(t.type!=='expense')continue
  count++;now+=value
  days.set(t.date,(days.get(t.date)||0)+value)
  cats.set(t.category_id,(cats.get(t.category_id)||0)+value)
 }
 const top=map=>[...map].sort((a,b)=>b[1]-a[1])[0]
 return {count,now:now/100,before:before/100,priorCount,peak:top(days),category:top(cats),best:top(week)}
}
export function findRows(rows,query,label){
 const clean=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[০-৯]/g,v=>'০১২৩৪৫৬৭৮৯'.indexOf(v)).replace(/(\d),(?=\d)/g,'$1')
 const words=clean(query).trim().split(/\s+/)
 return rows.filter(t=>{
  if(t.deleted)return false
  const all=clean([t.title,t.note,t.date,t.wallet,t.amount,t.type,t.type==='expense'?'খরচ':'আয়',t.category_name,label(t.category_id),...(Array.isArray(t.receiptItems)?t.receiptItems:[])].join(' '))
  return words.every(w=>all.includes(w))
 })
}
export async function thumbnail(file){
 if(!file?.size)return ''
 if(file.size>5000000||!/^image\/(png|jpeg|webp)$/i.test(file.type))throw Error('Use a PNG, JPG or WebP under 5 MB.')
 const url=URL.createObjectURL(file)
 try{
  const img=new Image()
  img.src=url
  await img.decode()
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=96
  const side=Math.min(img.naturalWidth,img.naturalHeight)
  canvas.getContext('2d').drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,96,96)
  return canvas.toDataURL('image/jpeg',.79)
 }finally{URL.revokeObjectURL(url)}
}
