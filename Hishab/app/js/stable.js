import {norm,amounts} from './understand.js'
import {sum,wallet} from './ledger.js'

export function correction(raw){
 const text=norm(raw).trim().replace(/[।!?.]+$/,'')
 const parts=text.replace(/^(?:সরি|sorry|আসলে)[,\s]+/,'').split(/[,\s]+(?:না|নয়|নয়|not)[,\s]+/)
 if(parts.length!==2)return null
 const pair=parts.map(x=>amounts(x.replace(/[,।]/g,' ').trim()).replace(/টাকা|৳|taka|tk|ছিল|হবে|আসলে|actually/g,'').trim())
 return pair.every(x=>/^\d+(?:\.\d{1,2})?$/.test(x)&&+x>0)?pair.map(Number):null
}
const tidy=t=>norm(t||'').replace(/[^\p{L}\p{M}\d]/gu,'')
export function duplicate(a,b){
 return !b.deleted&&a.id!==b.id&&a.type===b.type&&a.date===b.date&&a.amount===b.amount&&wallet(a)===wallet(b)&&
 (tidy(a.title)===tidy(b.title)||a.category_id===b.category_id&&!!a.category_id)
}
// A budget-habit indicator, not a credit score. No points for missing data.
export function healthScore(rows,month,cap,goal){
 const current=rows.filter(r=>!r.deleted&&r.date.startsWith(month))
 const income=sum(current,'income'),spent=sum(current)
 if(!current.length||!cap||!income)return null
 const budget=Math.round(50*Math.min(1,cap/Math.max(spent,1)))
 const cash=Math.round(30*Math.min(1,Math.max(0,(income-spent)/income)/0.2))
 const progress=goal?.target>0?Math.round(20*Math.min(1,Math.max(0,goal.saved/goal.target))):null
 return {budget,cash,progress,total:Math.round((budget+cash+(progress||0))*100/(progress===null?80:100))}
}
export function voiceJoin(prefix,fragment){
 const a=prefix.trim(),b=fragment.trim()
 if(!a)return b
 if(!b||norm(a)===norm(b))return a
 if(norm(b).startsWith(norm(a)+' '))return b
 // Some recognizers repeat the last several words when listening resumes.
 const left=a.split(/\s+/),right=b.split(/\s+/)
 for(let n=Math.min(left.length,right.length,12);n>=2;n--){
  if(norm(left.slice(-n).join(' '))===norm(right.slice(0,n).join(' ')))
   return [...left,...right.slice(n)].join(' ')
 }
 return a+' '+b
}

export function voiceText(input){
 input=input.normalize('NFC')
  .replace(/সাড়ে\s*(দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়)\s*হাজার/gu,(_,n)=>String(('এক দুই তিন চার পাঁচ ছয় সাত আট নয়'.split(' ').indexOf(n)+1)*1000+500)+' ')
  .replace(/খরচ হইছে গা|খরচ হইলো গা|খরচ কইরা লাইছি|খরচ করলাম রে/gu,'খরচ')
  .replace(/বরাদ্দ রাখতেছি|বাজেট রাইখা দিমু/gu,'বাজেট রাখছি')
  .replace(/খরচ অইয়া গেছে|খরচ হইয়া গেছে|খরচ হইলো|খরচ করলাম গা|খরচ কইরা দিছি|খরচ কইরা ফেলছি/gu,'খরচ')
  .replace(/রাখতে চাই|বাজেট রাখমু|বরাদ্দ করলাম/gu,'রাখছি')
  .replace(/পনেরো দিনের লাইগা|পনের দিনের লাইগা/gu,'১৫ দিনের')
  .replace(/দেড়\s*হাজার/gu,'1500 ').replace(/আড়াই\s*হাজার/gu,'2500 ')
  .replace(/\b(ara[iy]|arai) (hajar|hazar)\b/gi,'2500')
  .replace(/\b(khoros|khoroch) (hoilo|hoyeche|hoyechhe|korlam|korechi)\b/gi,'খরচ')
  .replace(/খরচ হইছে গা|খরচ অইছে|খরচ অইসে|খরচ কইরা ফেলসি|খরচ করসিলাম|খরচ কইলাম/gu,'খরচ')
  .replace(/রাখতেছি গা|রাইখা দিছি|রাইখা দিমু|বরাদ্দ রাখলাম/gu,'রাখছি')
  .replace(/হপ্তায়|হপ্তার জন্য|সপ্তার লাইগা/gu,'সাপ্তাহিক')
  .replace(/দেড়\s*শ(?:ো|ত)?(?=\s|টাকা|$)/gu,'150 ').replace(/আড়াই\s*শ(?:ো|ত)?(?=\s|টাকা|$)/gu,'250 ')
  .replace(/\b(der|deir) (hajar|hazar)\b/gi,'1500')
  .replace(/\b(araisho|araish|arai-sho)\b/gi,'250')
  .replace(/সাড়ে\s*(এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়)\s*(শো|শত|শ)(?=\s|টাকা|$)/gu,(_,word)=>String(('এক দুই তিন চার পাঁচ ছয় সাত আট নয়'.split(' ').indexOf(word)+1)*100+50)+' ')
  .replace(/খরচ হইসে|খরছ|খরচ করছিঃ|খরচ কইরছি|খরচ কইরা ফালাইছি|খরচ কইরসি/gu,'খরচ')
  .replace(/রাইখা দিসি|রাখতাসি|রাখতাছি|রাখমু|রাইখা দিমু/gu,'রাখছি')
  .replace(/সপ্তার জন্য|হপ্তার জন্য|এই হপ্তায়|হপ্তায়|সাপ্তাহের জন্য/gu,'সাপ্তাহিক')
  .replace(/পনের[ো]?[\s-]*দিনের|পনের[ো]?[\s-]*দিনের জন্য/gu,'১৫ দিনের')
  .replace(/(এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়)\s*শো?(?=\s*টাকা|\s*রাখছি|\s*খরচ|$)/gu,(_,n)=>String(('এক দুই তিন চার পাঁচ ছয় সাত আট নয়'.split(' ').indexOf(n)+1)*100)+' ')
  .replace(/\b(bajet er|bajet)\b/gi,'বাজেট')
  .replace(/\b(korchi)\b/gi,'করেছি')

 return input.trim().replace(/\s+/g,' ')
  .replace(/খরচা|খরচ করছি|খরচ করসি|খরচ কইরা ফেলছি|খরচ হইছে/gu,'খরচ')
  .replace(/রাখতেছি|রাখসি|রাইখা দিছি|রেখেছি/gu,'রাখছি')
  .replace(/\b(khorso|khorcha|khorose|khoros|khoroch) (korsi|hoyse|korlam|hoise)\b/gi,'খরচ')
  .replace(/\b(ponero|ponoro|penero) (din|diner)\b/gi,'১৫ দিনের')
  .replace(/\b(duisho|duish|tinsho|pachsho|eksho|charsho|atsho)\b/gi,x=>({duisho:200,duish:200,tinsho:300,pachsho:500,eksho:100,charsho:400,atsho:800})[x.toLowerCase()])
  .replace(/\b(ricksha|riksha|rickshaw) (vara|bhara|bhada)\b/gi,'রিকশা ভাড়া')
  .replace(/\b(khoroch|khoros|khoroc|khorch|khoroj)\b/gi,'খরচ')
  .replace(/\b(ajke|ajker|aj)\b/gi,'আজ')
  .replace(/\b(taka|tk)\b/gi,'টাকা')
  .replace(/\b(rakhchi|rakhsi|rakhbo)\b/gi,'রাখছি')
  .replace(/\b(hajar|hazar)\b/gi,'হাজার')
  .replace(/\b(weekly|saptahik)\b/gi,'সাপ্তাহিক')
  .replace(/\b(mashik|masik|monthly)\b/gi,'মাসিক')
  .replace(/\b(char|tin|dui|pach|ek) (?=হাজার)/gi,x=>({char:'চার ',tin:'তিন ',dui:'দুই ',pach:'পাঁচ ',ek:'এক '})[x.trim().toLowerCase()])
}



