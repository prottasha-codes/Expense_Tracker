import {categoryModel} from './intelligence.js'
const examples=[
'food latte cappuccino espresso pasta sandwich snack fish মাছ ডালপুরি ভাত বিরিয়ানি পরোটা নুডলস tea cha chai chicken lunch dinner breakfast coffee burger restaurant biryani rice pizza snacks khabar khabarer dim mach mangsho খাবার খাবারে খাওয়া চা ভাত মুরগি ডিম কফি বিরিয়ানি নাস্তা দুপুরের',
'groceries grocery bazar bajar vegetables বাজার সবজি চাল ডাল',
'transport ride fare ভাড়া রিকশায় ট্রেন মেট্রো metro auto গাড়ি uber pathao bus taxi car train rickshaw riksha ricksha cng fuel petrol ভাড়া রিকশা রিকশায় রিক্সা বাস যাতায়াত পরিবহন গাড়ি',
'internet wifi bill utility gas electricity recharge বিদ্যুৎ বিল ইন্টারনেট রিচার্জ',
'rent housing flat বাসাভাড়া বাসাভাড়া ভাড়া বাড়ি',
'shopping clothes dress shoe shirt কেনাকাটা জামা জুতা',
'medicine doctor health pharmacy hospital চিকিৎসা ওষুধ ডাক্তার',
'education book tuition school course বই পড়াশোনা স্কুল',
'movie entertainment netflix cinema সিনেমা বিনোদন',
'other অন্যান্য','salary beton betan বেতন স্যালারি','freelance freelancing ফ্রিল্যান্স','business ব্যবসা','gift bonus বোনাস উপহার','income received earned আয় আয় পেলাম পেয়েছি'];
const names=['Food','Groceries','Transport','Bills','Housing','Shopping','Health','Education','Entertainment','Other Expense','Salary','Freelance','Business','Gift','Other Income'];
export function norm(s){return s.toLowerCase().normalize('NFC').replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/\b(?:\d{1,2}(?:,\d{2})+,\d{3}|\d{1,3}(?:,\d{3})+)\b/g,n=>n.replaceAll(',',''))}
function grams(w){return new Set(('^'+w+'$').split('').slice(1).map((_,i)=>('^'+w+'$').slice(i,i+2)))}
export function predict(text,cats,history=[]){
 const words=norm(text).split(/[^\p{L}\p{M}]+/u).filter(Boolean), scores=new Map();
 for(const c of cats){
  let samples=(examples[names.findIndex(n=>c.name.startsWith(n))]||'')+' '+c.name;
  samples+=' '+history.filter(t=>t.category_id===c.id).slice(0,40).map(t=>t.title).join(' ');
  let score=0;
  for(const x of norm(samples).split(/[^\p{L}\p{M}]+/u).filter(x=>x.length>1)){
   const a=grams(x);
   for(const word of words){
    if(word===x){score=Math.max(score,1+x.length/100);continue}
    if(word.length<4)continue;
    const b=grams(word), common=[...a].filter(g=>b.has(g)).length;
    score=Math.max(score,2*common/(a.size+b.size));
   }
  }
  scores.set(c,score)
 }
 const best=cats.slice().sort((a,b)=>scores.get(b)-scores.get(a))[0];
 return scores.get(best)>=.64?best:null
}

const spoken=new Map()
const units='শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বাহান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই'.normalize('NFC').split(' ')
units.forEach((word,n)=>spoken.set(word,n))
for(const [word,n] of Object.entries({দু:2,ছয়:6,নয়:9,এগার:11,বার:12,তের:13,পনের:15,ষোল:16,সতের:17,আঠার:18,কুড়ি:20,পচিশ:25,দেড়:1.5,আড়াই:2.5}))spoken.set(word.normalize('NFC'),n)
const scales={লাখ:100000,লক্ষ:100000,হাজার:1000,hajar:1000,thousand:1000,শ:100,শো:100,শত:100}
// Shared by the composer and timeline. Today is day one.
export function rollingDays(input){
 const text=norm(input).replace(/গত\s*(?:এক|1)\s*সপ্তাহ(?:ের|ে)?|last (?:one|1) week\b/g,'গত 7 দিন')
 const match=text.match(/(?:গত|বিগত|শেষ)\s*([^\s?।]+?)\s*দিন(?:ের|ে)?(?=\s|[?।!,]|$)|\b(?:last|past)\s+(\w+)\s+days?\b/u)
 if(!match)return null
 const token=match[1]||match[2]
 const n=/^\d+$/.test(token)?Number(token):spoken.get(token)??new Map([['one',1],['two',2],['three',3],['seven',7],['ten',10],['thirty',30]]).get(token)
 return {days:Number.isInteger(n)&&n>0&&n<=36500?n:0,rest:text.replace(match[0],' ').trim()}
}
export function amounts(input){
 const tokens=input.replace(/([ঀ-৿]+)টাকা/g,(all,w)=>spoken.has(w)?w+" টাকা":all).replace(/([০-৯\d\u0980-\u09ff]+)(শো|শত|শ|হাজার|লাখ)(?=\s|টাকা|$)/gu,(all,w,k)=>spoken.has(w)||/^\d+$/.test(w)?w+' '+k:all)
 .replace(/(\d)(?=টাকা)/g,'$1 ').replace(/(\d+(?:\.\d+)?)\s*(হাজার|hajar|thousand|লাখ)/g,'$1 $2').split(/(\s+|[,;।!?])/).filter(x=>x.trim()||x.includes('\n'))
 const out=[]
 for(let i=0;i<tokens.length;){
  let j=i,total=0,limit=Infinity
  const half=tokens[j]==='সাড়ে'.normalize('NFC')||tokens[j]==='সাড়ে'.normalize('NFC')
  if(half)j++
  while(j<tokens.length){
   const w=tokens[j],n=/^\d+(?:\.\d+)?$/.test(w)?Number(w):spoken.get(w)
   if(n===undefined)break
   const scale=scales[tokens[j+1]];if(j===i&&!scale&&/^\d/.test(w))break
   if(scale&&scale<limit){total+=(n+(half&&j===i+1 ? 0.5 : 0))*scale;limit=scale;j+=2;continue}
   if(n<limit&&(!half||limit!==Infinity)){total+=n;j++}
   break
  }
  const moneyContext=/^[,;।!]$/.test(tokens[j]||'')||/^(টাকা|টাকার|খরচ|taka|tk|bdt)$/.test(tokens[j]||'')||j===tokens.length||limit!==Infinity||input.includes('৳')
  if(j>i+Number(half)&&moneyContext&&!/^(টা|টি|জন|কাপ|কেজি)$/.test(tokens[j]||'')){out.push(String(total));i=j}
  else out.push(tokens[i++])
 }
 return out.join(' ')
}

import {dates70} from './focus70.js'
export function parse(input,cats,history,today,yesterday){
 if(rollingDays(input))return []
 input=dates70(input,today)
 const segments=norm(input).split(/[,;।\n]+|\s+(?:and|আর|ও|এবং|ar)\s+/i)
 const dates=/yesterday|গতকাল|কালকে|gotokal|today|আজ|ajke|\d{4}-\d\d-\d\d/i
 if(segments.filter(p=>dates.test(p)).length>1){
  return norm(input).split(/[,;।\n]+|\s+(?:and|আর|ও|এবং|ar)\s+/i).filter(p=>p.trim()).flatMap(p=>parse(p,cats,history,today,yesterday))
 }
 const model=categoryModel(cats,history,names,examples)
 const raw=amounts(norm(input).trim().replace(/(টাকা|খরচ করেছি|খরচ করে ফেলছি)[।.!]+$/,'$1')), date=raw.match(/\d{4}-\d\d-\d\d/)?.[0]||(/yesterday|গতকাল|কালকে|gotokal|^কাল\s|^kal\s/.test(raw)?yesterday:today);
 let s=raw.replace(/^(কাল|kal)\s+/,'').replace(/\d{4}-\d\d-\d\d|today|yesterday|আজকের|আজকে|আজ|গতকালের|গতকাল|কালকে|ajke|gotokal/g,'').trim();
 const counts=[]
 const parts=s.split(/[,;।\n]+|\s+(?:and|আর|ও|এবং|ar)\s+/).filter(x=>x.trim());
 return parts.flatMap(p=>{
 p=p.replace(/\d+(?:\.\d+)?(?=\s*(?:জনের|জন|কাপ|কেজি|কিলো|গ্রাম|লিটার|পিস|ডজন|টি|টা|cups?|kg|pcs)(?:\s|$))/gi,n=>{counts.push(n);return '◊'})
 p=p.replace(/^\s*\d{1,3}\s+(?=[^\d]+?\s+(?:for|total|মোট)\s*(?:৳|tk|bdt)?\s*\d)/i,'')
 const numbers=[...p.matchAll(/\d+(?:\.\d+)?/g)];
 if(numbers.length>1){
 const first=/^\s*(?:৳|tk|taka|আমি|i spent|spent)?\s*\d/.test(p);
 return numbers.map((m,i)=>first?p.slice(i?m.index:0,numbers[i+1]?.index):p.slice(i?numbers[i-1].index+numbers[i-1][0].length:0,i===numbers.length-1?undefined:m.index+m[0].length))
 }
 return [p]
 }).map(p=>{
 const amount=p.match(/\d+(?:\.\d+)?/)?.[0]||'';
 const wallet=/bkash|বিকাশ/.test(p)?'bKash':/nagad|নগদে/.test(p)?'Nagad':/bank|ব্যাংক/.test(p)?'Bank':'Cash';
 const title=p.replace(/করে ফেলেছি|করে ফেলছি|করে ফেললাম|করেছি|করছি|করলাম|হয়েছে|হয়েছে|হলো|আমার|মোট|টাকাই|টাকার|টাকা|[।!]/gu," ").replace(/\d+(\.\d+)?|৳|টাকার|টাকা|তারপর|খরচ|করেছি|দিলাম|আমি|দিয়ে|বিকাশ|ব্যাংক|\b(i|spent|paid|on|for|taka|tk|bdt|at|in|diye|korsi|khoroch|ami|cash|bkash|bank|nagad)\b/gi,' ').replace(/\s+/g,' ').trim();
 const explicit=/বেতন|salary|beton|betan/.test(title)&&!/paid salary|বেতন দিলাম/.test(p)
 const generic=/খরচ/.test(p)&&!/(বাজার|মুদি|সবজি|চাল|ডাল|grocery|groceries)/.test(title)
 let cat=explicit?cats.find(c=>c.name==='Salary'):title?(model(title)||predict(title,cats,history)):null;
 if(generic&&(!amount||!title||!cat||cat.name==='Groceries'))cat=null
 return {amount,title:(title.replace(/◊/g,()=>counts.shift()||'◊')||(/খরচ/.test(p)?'খরচ':'')).replace(/[.!]+$/,''),date,wallet,category_id:cat?.id||''}
 })
}

