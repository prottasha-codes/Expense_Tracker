import {norm} from './understand.js'
import {minor} from './ledger.js'

const digits=s=>s.replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c))
function when(s,today){
 const m=digits(s).match(/\b(\d{1,4})[./-](\d{1,2})[./-](\d{2,4})\b/)
 if(!m)return today
 let [,a,b,c]=m
 if(a.length<4)[a,c]=[c,a]
 const date=[a.length===2?'20'+a:a,b.padStart(2,'0'),c.padStart(2,'0')].join('-')
 if(!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error('Check the date in your message.')
 return date
}
function value(s){
 if(!s||!minor(s))throw Error('Check the amount.')
 return s
}
export function payment(input,today){
 const s=norm(input)
 if(/otp|password|passcode|\bpin\b|verification|secret|security code|পিন|কোড|পাসও|ওটিপি|failed|declined|reversed|unsuccessful|pending|ব্যর্থ/.test(s))throw Error('Remove security codes. Use only completed payments.')
 if(/\d,\d/.test(s))throw Error('Check the digit grouping.')
 const main=s.split(/\b(?:bal(?:ance)?|fee|charge|available)\b|ব্যালেন্স/)[0]
 const amounts=[...main.matchAll(/(?:bdt|tk\.?|৳)\s*([\d.]+)|(\d+(?:\.\d+)?)\s*(?:টাকা|bdt|tk)/g)]
 if(amounts.length!==1)throw Error('Use one transaction with a currency and amount.')
 const amount=value((amounts[0][1]||amounts[0][2]).replace(/\.$/,''))
 const debit=/debit|paid|sent|withdraw|cash out|payment to|কেটেছে|পাঠিয়েছেন/.test(main)
 const salary=!debit&&/\bsalary\b|\bpayroll\b|বেতন/.test(main)
 const income=salary||(!debit&&/credited|received|deposit|পেয়েছেন|জমা/.test(main))
 const party=digits(input).match(/(?:\bfrom\b|\bto\b|\bat\b)\s+([^\n,;]+?)(?=\s+(?:on|via|for|ref|trxid|balance|bdt|tk|৳)\b|[.,;\n]|$)/i)?.[1]?.trim().replace(/\d{5,}/g,'••••').slice(0,48)
 return {amount,date:when(s,today),salary,income,party,
  title:salary?'Salary':party||(income?'Money received':'Payment'),
  wallet:/bkash|বিকাশ/.test(s)?'bKash':/nagad|নগদ/.test(s)?'Nagad':'Bank'}
}
export function receipt(input,today){
 const lines=digits(input).split(/\r?\n/).map(l=>l.trim()).filter(Boolean)
 let total='',rank=0
 const items=[]
 for(const line of lines){
  const s=norm(line)
  if(/subtotal|sub total|change|cash tendered|discount|vat|tax|ফেরত|ছাড়/.test(s))continue
  const n=s.match(/(\d+(?:\.\d{1,2})?)(?:\s*(?:tk|bdt|টাকা))?\s*$/)?.[1]
  if(!n||/^\d{1,4}[./-]\d{1,2}[./-]/.test(s))continue
  const priority=/grand total|net payable|amount due|সর্বমোট/.test(s)?2:/\btotal\b|মোট/.test(s)?1:0
  if(priority&&priority>=rank){total=n;rank=priority}
  else if(!priority&&/[a-zঀ-৿]/i.test(line)&&!/(tel|phone|invoice|date|order|receipt|mobile|card|cash)/.test(s))items.push(line)
 }
 let date=today
 try{date=when(input,today)}catch{}
 return {title:(lines[0]||'Receipt').slice(0,100),amount:total,date,items:items.slice(0,40)}
}
let loading
export async function scan(file,lang,status){
 if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>15000000)throw Error('Choose a JPG, PNG or WebP under 15 MB.')
 const base=new URL('./ocr/',document.baseURI).href
 if(!window.Tesseract){
  loading??=new Promise((ok,no)=>{
   const script=document.createElement('script')
   script.src=base+'tesseract.min.js';script.onload=ok;script.onerror=()=>{loading=null;no(Error('Scanner unavailable. Enter text below.'))}
   document.head.append(script)
  })
  await loading
 }
 const worker=await window.Tesseract.createWorker(lang,1,{
  workerPath:base+'worker.min.js',corePath:base+'tesseract-core-lstm.wasm.js',
  workerBlobURL:false,langPath:base.slice(0,-1),cacheMethod:'none',
  logger:e=>status(e.status+' '+Math.round((e.progress||0)*100)+'%')
 })
 try{
  const bitmap=await createImageBitmap(file)
  const canvas=document.createElement('canvas')
  const scale=Math.min(2,2200/Math.max(bitmap.width,bitmap.height))
  canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
  return (await worker.recognize(canvas)).data.text
 }finally{await worker.terminate()}
}

export function sharedPayment(raw,date){
 const text=norm(raw)
 if(/otp|password|passcode|\bpin\b|verification|secret|code|token|পিন|কোড|পাসও|ওটিপি|ব্যর্থ|হয়নি|হয়নি|বাতিল|হবে|অনুরোধ|অফার|declin|fail|pending|revers|unsuccessful|cancel|reject|request|scheduled|will be|\bnot\b|offer|cashback|refund/.test(text))throw Error('Unconfirmed')
 const body=text.split(/\b(?:bal(?:ance)?|available)\b|ব্যালেন্স/)[0]
 const withdraw=/withdrawn|withdrawal|cash out|উত্তোলন|তুলেছেন/.test(body)
 const purchase=/purchase|\bpos\b|payment to|payment of|payment successful|payment completed|পেমেন্ট সফল|paid|কেনাকাটা|পরিশোধ/.test(body)
 const debit=withdraw||purchase||/debited|sent to|কাটা হয়েছে|কাটা হয়েছে|কেটে|কেটেছে|পাঠিয়েছেন|পাঠিয়েছেন/.test(body)
 const credit=/credited|received|deposited|জমা|পেয়েছেন|পেয়েছেন/.test(body)
 if(credit===debit)throw Error('Unclear direction')
 const p=payment(text.replace(/(tk\.?|bdt|৳)\s*:/g,'$1 '),date)
 if(!Number.isFinite(+p.amount)||+p.amount<=0)throw Error('Invalid amount')
 return {amount:p.amount,date:p.date,wallet:p.wallet,kind:credit?(p.salary?'salary':'credit'):withdraw?'withdraw':purchase?'purchase':'debit'}
}
