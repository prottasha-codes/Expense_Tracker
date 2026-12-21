import {norm,amounts,predict} from './understand.js'

const aliases=[
 ['Housing',/বাসা\s*ভা|বাড়ি\s*ভা|ঘরভা|house rent|flat rent|housing/],
 ['Transport',/রিকশ|রিক্স|রিখশ|যাতায়াত|পরিবহন|বাসে|বাসভা|বাস ভা|অটো|সিএনজি|উবার|ট্রেন|মেট্রো|ricksh|transport/],
 ['Groceries',/বাজার|সবজি|মুদি|গ্রোসারি|grocer/],
 ['Bills',/বিল|বিদ্যুৎ|রিচার্জ|ইন্টারনেট|ওয়াইফাই|utilities/],
 ['Food',/খাবার|খাওয়া|নাস্তা|কফি|রেস্টুরেন্ট|খাদ্য|খেতে|লাঞ্চ|ডিনার|food/],
 ['Health',/ওষুধ|ঔষধ|ডাক্তার|স্বাস্থ্য|চিকিৎসা|হাসপাতাল|ফার্মেসি|health/],
 ['Education',/পড়া|বই|স্কুল|কলেজ|শিক্ষা|টিউশন|কোচিং|education/],
 ['Shopping',/কেনাকাটা|শপিং|জামা|জুতা|কাপড়|shopping/],
 ['Entertainment',/বিনোদন|সিনেমা|মুভি|ঘুরতে|entertainment/],
 ['Other Expense',/অন্যান্য|other expense/]
]
export function categoryIntent(raw,cats,history=[],fallback='month'){
 const text=norm(raw)
 if(/কত|\?|বাকি|অবশিষ্ট|বেতন|আয়|salary|income|remaining|\bleft\b|সরি|করিনি|রাখিনি|না |গত মাস|গত সপ্তাহ|আগামীকাল|tomorrow|last week|last month/.test(text))return
 const periods=[
  ['fifteen',/(?:15|পনেরো?|fifteen)[ -]*(?:দিন|days?)\S*/],
  ['week',/সপ্তাহ\S*|সাপ্তাহিক|(?:7|সাত)\s*দিন\S*|\b(?:weekly|week|7 days?)\b/],
  ['month',/মাস\S*|\b(?:monthly|month)\b/]
 ]
 const hits=periods.filter(([,r])=>r.test(text))
 if(hits.length>1)return
 const [period,pattern]=hits[0]||[fallback,null]
 const clean=pattern?text.replace(pattern,' '):text
 const budget=/রাখ|রেখে|রাখা|বরাদ্দ|বাজেট|সীমা|আলাদা কর|budget|allocate|set aside|limit/.test(clean)
 const spent=/খরচ|ব্যয়|খরচা|কিনেছি|কিনলাম|দিয়েছি|দিলাম|গেল|paid|spent|expense|bought/.test(clean)
 if(!budget&&!spent)return
 const values=amounts(clean).match(/\d+(?:\.\d+)?/g)||[]
 if(values.length!==1||Number(values[0])<=0)return
 const list=cats.filter(c=>c.type==='expense')
 const words=amounts(clean).replace(/\d+|আমার|আমি|আজকের|আজকে|আজ|এই|টাকা|জন্য|খরচ\S*|বাজেট\S*|রাখ\S*|বরাদ্দ|\b(?:my|this|i|for|spent|budget|set aside|paid|on|today|taka|tk)\b/g,' ').trim()
 const exact=list.filter(c=>norm(c.name).length>1&&clean.includes(norm(c.name))).sort((a,b)=>b.name.length-a.name.length)[0]
 const alias=aliases.find(([,pattern])=>pattern.test(clean))
 const cat=exact||alias&&list.find(c=>c.name.startsWith(alias[0]))||(words?predict(words,list,history):null)
 if(!cat&&(!budget||!words||/হাত\s*খরচ|allowance/.test(clean)))return
 if(budget&&/গতকাল|yesterday/.test(clean))return
 return {period,category:cat?.id||'',amount:values[0],clean,budget:budget&&!/খরচ কর|খরচ হয়ে|spent|paid/.test(clean)}
}

