// Local multinomial Naive Bayes. Labelled examples and corrections stay on this device.
const clean=s=>s.normalize('NFC').toLowerCase().trim()
function features(s){
 const tokens=clean(s).match(/[\p{L}\p{M}]+/gu)||[]
 return tokens.flatMap(t=>{
  const raw='^'+t+'$'
  return ['='+t,'='+t,...Array.from({length:raw.length-2},(_,i)=>raw.slice(i,i+3))]
 })
}
export function train(groups){
 const vocabulary=new Set()
 const model=groups.map(([label,samples])=>{
  const counts=new Map()
  let total=0
  for(const sample of samples)for(const key of features(sample)){
   vocabulary.add(key);counts.set(key,(counts.get(key)||0)+1);total++
  }
  return {label,counts,total}
 })
 return phrase=>{
  const keys=features(phrase).filter(k=>vocabulary.has(k))
  if(keys.length<2)return null
  const scored=model.map(({label,counts,total})=>({
    label,score:keys.reduce((v,key)=>v+Math.log(((counts.get(key)||0)+.25)/(total+.25*vocabulary.size)),0)
  })).sort((a,b)=>b.score-a.score)
  return scored[0]&&scored[0].score-(scored[1]?.score??-Infinity)>1.6?scored[0].label:null
 }
}
const intent=train([
 ['net',['net savings','how much did i save','সঞ্চয়','কত টাকা জমেছে','কত টাকা সেভ করেছি','save korte perechi','income minus expenses']],
 ['balance',['wallet balance','available money','হাতে এখন কত টাকা আছে','হাতে বাকি আছে','amar hate taka ache','ব্যালেন্স']],
 ['top',['biggest category','most spent','top spending','সবচেয়ে বেশি খরচ','beshi khoroch']],
 ['budget',['budget remaining','limits','কত বাজেট বাকি','বাজেট','budget ache']],
 ['income',['total income','earned salary','আয় কত','income','আয় হয়েছে']],
 ['spend',['spent spending expenses','খরচ করেছি','কত খরচ হয়েছে','khoroch','কোন খাতে কত খরচ','how much food']]
])
export function detectIntent(s){
 s=clean(s)
 if(/compare|তুলনা|difference|more than/.test(s))return 'compare'
 if(/বাজেট|budget/.test(s))return 'budget'
 if(/sav(e|ing)|জমে|জমাতে|সঞ্চ|সেভ/.test(s))return 'net'
 if(/হাতে|balance|ব্যালেন্স|hate taka/.test(s))return 'balance'
 if(/সবচে|top |most |highest|beshi/.test(s))return 'top'
 if(/income|earned|আয়|আয়/.test(s))return 'income'
 return intent(s.replace(/this month|গত মাসে|এই মাসে|আজকে|today|last week|এই সপ্তাহে/g,''))||'unknown'
}
export function correctDraft(s){
 const cleanText=clean(s).replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c))
 if(!/আগেরটা|আগেরটির|last (entry|amount)|change (it|amount)|ager(tar|ta)/.test(cleanText))return null
 const numbers=cleanText.match(/\d+(?:\.\d+)?/g)
 return numbers?.length===1?numbers[0]:''
}
export function categoryModel(cats,history,labels,examples){
 const groups=cats.map(c=>{
  const base=examples[labels.findIndex(n=>c.name.startsWith(n))]||''
  const corrected=history.filter(t=>t.category_id===c.id&&!t.deleted).slice(0,35).map(t=>t.title)
  return [c,[...base.split(' '),c.name,...corrected,...corrected]]
 })
 const classify=train(groups)
 return s=>{
  const exact=history.find(t=>!t.deleted&&clean(t.title)===clean(s))
  if(exact)return cats.find(c=>c.id===exact.category_id)
  return classify(s)
 }
}
