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
export function parse(input,cats,history,today,yesterday){
 const segments=norm(input).split(/[,;।\n]+|\s+(?:and|আর|ও|এবং|ar)\s+/i)
 const dates=/yesterday|গতকাল|কালকে|gotokal|today|আজ|ajke|\d{4}-\d\d-\d\d/i
 if(segments.filter(p=>dates.test(p)).length>1){
  return norm(input).split(/[,;।\n]+|\s+(?:and|আর|ও|এবং|ar)\s+/i).filter(p=>p.trim()).flatMap(p=>parse(p,cats,history,today,yesterday))
 }
 const model=categoryModel(cats,history,names,examples)
 const raw=norm(input).trim().replace(/(\d+)\s*(?:হাজার|hajar|thousand)/g,(_,n)=>String(+n*1000)).replace(/(?:দুইশো|দুইশ|দুই শত)/g,'200').replace(/পঞ্চাশ/g,'50').replace(/ত্রিশ/g,'30'), date=raw.match(/\d{4}-\d\d-\d\d/)?.[0]||(/yesterday|গতকাল|কালকে|gotokal|^কাল\s|^kal\s/.test(raw)?yesterday:today);
 let s=raw.replace(/^(কাল|kal)\s+/,'').replace(/\d{4}-\d\d-\d\d|today|yesterday|আজকে|আজ|গতকাল|কালকে|ajke|gotokal/g,'').trim();
 const parts=s.split(/[,;।\n]+|\s+(?:and|আর|ও|এবং|ar)\s+/).filter(x=>x.trim());
 return parts.flatMap(p=>{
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
 const title=p.replace(/\d+(\.\d+)?|৳|টাকার|টাকা|তারপর|খরচ|করেছি|দিলাম|আমি|দিয়ে|বিকাশ|ব্যাংক|\b(i|spent|paid|on|for|taka|tk|bdt|at|in|diye|korsi|khoroch|ami|cash|bkash|bank|nagad)\b/gi,' ').replace(/\s+/g,' ').trim();
 const explicit=/বেতন|salary|beton|betan/.test(title)&&!/paid salary|বেতন দিলাম/.test(p)
 const cat=explicit?cats.find(c=>c.name==='Salary'):title?(model(title)||predict(title,cats,history)):null;
 return {amount,title:title.replace(/[.!]+$/,''),date,wallet,category_id:cat?.id||''}
 })
}
