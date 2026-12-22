import {minor,validWallet,walletNames,balance,prepareEntry} from './ledger.js'
import {annual,billsAhead,plus,remaining,funds,currentFee} from './finance.js'
import {drawCard} from './recap.js'

export function dueNote(plan,today,L,btn){
 const soon=plus(today,6)
 const debt=(plan.tools?.debts||[]).filter(d=>d.due&&d.due<=soon&&remaining(d)>0).length
 const bills=billsAhead(plan.bills||[],today).filter(b=>b.due<=soon).length
 return bills+debt?btn('kit',L('বকেয়া বা ৭ দিনের মধ্যে দিতে বা পেতে হবে · ','Due or overdue within 7 days · ')+(bills+debt)+' ↗','hub','due50'):''
}
export async function toolbox({tx,plan,uid,today,month,L,esc,btn,opt,row,field,modal,money,persist,cats,hidden,toast,render,masked},route,draft){
 const [page,id]=route.split(':')
 const data=structuredClone(plan.tools||{debts:[],moves:[],challenges:[]})
 const val=n=>money(n/100)
 const code=()=>crypto.randomUUID()
 const tile=(name,k,css='')=>btn('kit',name,k,css)
 const box=s=>'<div class="box50">'+s+'</div>'
 const note=s=>'<p>'+s+'</p>'
 const back=()=>tile('← '+L('সব সুবিধা','All tools'),'hub')
 const show=(title,body,submit,label)=>modal(title,'<div class="tools50">'+body+(page==='hub'?'':back())+'</div>',submit,label||L('সেভ করুন','Save'))
 const amt=(name='amount',v='',label=L('টাকা','Amount'))=>field(label,name,v,'number','required min="0.01"')
 const text=(title,name,v='')=>field(title,name,v,'text','required maxlength="80"')
 const pick=(name='wallet',current='Cash',label=L('ওয়ালেট','Wallet'))=>'<label>'+label+'<select name="'+name+'">'+walletNames(plan).map(w=>opt(w,w,current)).join('')+'</select></label>'
 const check=(condition,b,e)=>{if(!condition)throw Error(L(b,e))}
 const amount=(f,k='amount')=>{const n=minor(f.get(k));check(n>0,'শূন্যের বেশি লিখুন','Enter a positive amount');return n}
 const save=async (destination,expense)=>{
  await persist(plan,{...plan,tools:data},expense)
  return {toolsPage:destination,owner:uid}
 }
 const cash=w=>balance(tx,funds(plan),w)
 const expense=(title,n,w,cat)=>prepareEntry(uid,{title,amount:n/100,wallet:w,date:today},cat,null,{id:code(),at:new Date().toISOString()})
 const options=cats.filter(c=>c.type==='expense'&&!hidden(c))
 const choose=preferred=>'<label>'+L('খাত','Category')+'<select required name="cat">'+options.map(c=>opt(c.id,c.name,options.find(x=>x.name===preferred)?.id||options.find(x=>x.name==='Other Expense')?.id)).join('')+'</select></label>'
 const debtTitle=L('ধার দেওয়া ও নেওয়া','Loans & repayments'),transfer=L('টাকা সরান','Transfer'),shop=L('বাজারের তালিকা','Shopping list')
 const subscriptions=L('বিল ও সাবস্ক্রিপশন','Subscriptions'),challenge=L('আমার চ্যালেঞ্জ','My challenges')
 const netDate=d=>d||L('তারিখ নেই','No date')
 if(page==='hub'){
  const items=[['debt','⇄',debtTitle],['transfer','↗',transfer],['shop','🛒',shop],['bills','◷',subscriptions],['future','🌱',L('ভবিষ্যতের সঞ্চয়','Future me')],['challenge','🎯',challenge],['year','✦',L('বছরের গল্প','Year in review')],['privacy','◈',L('গোপনীয়তা','Privacy')]]
  const soon=plus(today,6)
  const upcoming=[...data.debts.filter(d=>remaining(d)>0&&d.due&&d.due<=soon).map(d=>[d.due,d.name,remaining(d),'debt']),...billsAhead(plan.bills||[],today).filter(b=>b.due<=soon).map(b=>[b.due,b.name,minor(b.amount),'bills'])].sort((a,b)=>a[0].localeCompare(b[0]))
  return show(L('আমার সুবিধা','Money tools'),'<div class="kitgrid">'+items.map(([k,icon,name])=>tile('<em>'+icon+'</em>'+name,k)).join('')+btn('extra51','<em>🛍</em>'+L('এখন কিনতে পারব?','Can I afford it?'),'buy')+btn('extra51','<em>↗</em>'+L('বাড়তি খরচ','Spending increases'),'leaks')+btn('extra51','<em>⚙</em>'+L('হোম সাজান','Customize home'),'layout')+btn('calendar','<em>▦</em>'+L('আর্থিক ক্যালেন্ডার','Financial calendar'))+btn('plan52','<em>🛡</em>'+L('জরুরি তহবিল','Emergency fund'),'fund')+btn('plan52','<em>🎁</em>'+L('কেনার পরিকল্পনা','Wishlist'),'wish')+btn('helpStart','<em>?</em>'+L('সহায়তা','Help'))+btn('rules52','<em>§</em>'+L('ব্যবহারের শর্ত','Terms'),'terms')+'</div>'+
   (!masked&&upcoming.length?'<h3>'+L('বকেয়া ও আগামী ৭ দিন','Overdue & next 7 days')+'</h3>'+upcoming.map(([d,n,x,k])=>tile(row(esc(n)+' · '+d,val(x)),k,'line')).join(''):''))
 }
 if(page==='debt'){
  const total=k=>data.debts.filter(d=>d.kind===k).reduce((n,d)=>n+remaining(d),0)
  return show(debtTitle,box(row(L('পাব','To receive'),val(total('lend')))+row(L('দেব','To repay'),val(total('borrow'))))+
   tile(L('＋ ধার দিলাম','＋ I lent'),'newDebt:lend','green')+tile(L('＋ ধার নিলাম','＋ I borrowed'),'newDebt:borrow')+
   data.debts.map(d=>box(row(esc(d.name),d.kind==='lend'?L('পাব','To receive'):L('দেব','To repay'))+
    row(d.date+' · '+esc(d.wallet),val(d.amount))+row(L('বাকি','Left'),val(remaining(d)))+
    '<small>'+L('ফেরতের তারিখ · ','Due · ')+netDate(d.due)+'</small>'+
    d.payments.map(p=>row(p.date+' · '+esc(p.wallet),val(p.amount))).join('')+
    (remaining(d)?tile(d.kind==='lend'?L('ফেরত পেলাম','Received repayment'):L('ফেরত দিলাম','Repay'),'repay:'+d.id,'green'):L(' · পরিশোধিত',' · Settled')))).join(''))
 }
 if(page==='newDebt')return show(id==='lend'?L('ধার দিলাম','I lent'):L('ধার নিলাম','I borrowed'),text(L('নাম','Name'),'person',draft?.person||'')+amt('amount',draft?.amount||'')+pick()+field(L('ফেরতের তারিখ','Due date'),'due','','date')+note(L('ওয়ালেট বদলাবে। আয় বা খরচে যোগ হবে না।','Changes the wallet only. Does not count as income or spending.')),f=>{
  data.debts.unshift({id:code(),date:today,name:f.get('person').trim(),kind:id,amount:amount(f),wallet:f.get('wallet'),due:f.get('due'),payments:[]})
  return save('debt')
 })
 if(page==='repay'){
  const d=data.debts.find(x=>x.id===id)
  if(!d||!remaining(d))return
  return show(d.name,amt('amount',remaining(d)/100)+pick('wallet',d.wallet),f=>{
   const n=amount(f);check(n<=remaining(d),'বাকি টাকার চেয়ে বেশি','Exceeds remaining debt')
   d.payments.push({date:today,amount:n,wallet:f.get('wallet')});return save('debt')
  })
 }
 if(page==='transfer'){
  const body=pick('from',draft?.from||'Bank',L('যেখান থেকে','From'))+pick('to',draft?.to||'bKash',L('যেখানে','To'))+amt('amount',draft?.amount||'')+
   field(L('চার্জ (শুধু এটিই খরচ)','Fee (only this is spending)'),'fee',0,'number','required')+
   '<div id="feeCategory" hidden>'+choose('Other Expense')+'</div><p id="cash50"></p>'+
   data.moves.slice(0,10).map(m=>box(row(esc(m.from)+' → '+esc(m.to),val(m.amount))+'<small>'+m.date+' · '+L('চার্জ ','Fee ')+val(currentFee(m,tx))+'</small>')).join('')
  show(transfer,body,f=>{
   const from=f.get('from'),to=f.get('to'),n=amount(f),fee=minor(f.get('fee'))
   check(from!==to,'আলাদা ওয়ালেট বাছুন','Select two different wallets')
   check(Math.round(cash(from)*100)>=n+fee,'উৎস ওয়ালেটে যথেষ্ট টাকা নেই','Insufficient source balance')
   const cost=fee?expense(L('টাকা সরানোর চার্জ','Transfer fee'),fee,from,options.find(c=>c.id===f.get('cat'))):null
   data.moves.unshift({id:code(),date:today,from,to,amount:n,fee,feeId:cost?.id||''})
   return save('hub',cost)
  },L('টাকা সরান','Transfer'))
  const form=document.getElementById('edit')
  const update=()=>{
   document.getElementById('cash50').textContent=L('উৎসে আছে ','From balance ')+money(cash(form.elements.from.value))
   document.getElementById('feeCategory').hidden=!(+form.elements.fee.value)
  }
  form.oninput=update;update();return
 }
 if(page==='shop'){
  if(!data.list)return show(shop,amt('budget','',L('বাজারের বাজেট','Shopping budget')),f=>{data.list={budget:amount(f,'budget'),items:[]};return save('shop')})
  const list=data.list
  const total=list.items.reduce((n,i)=>n+(i.done?i.price:0),0)
  const items=list.items.map((i,j)=>'<div class="line50">'+tile((i.done?'☑ ':'☐ ')+esc(i.name)+' · '+val(i.price),'toggle:'+j)+tile('✕','remove:'+j)+'</div>').join('')
  return show(shop,box(row(L('বাজেট','Budget'),val(list.budget))+row(L('কেনা হয়েছে','Checked'),val(total))+row(L('বাকি','Left'),val(list.budget-total)))+
   items+tile(L('＋ পণ্য','＋ Item'),'item','green')+tile(L('বাজেট বদলান','Edit budget'),'shopCap')+
   (total?pick()+choose('Groceries')+note(L('শুধু টিক দেওয়া পণ্য একবার খরচে যোগ হবে।','Only checked items become one expense.')):''),total?f=>{
     const entry=expense(shop,total,f.get('wallet'),options.find(c=>c.id===f.get('cat')))
     list.items=list.items.filter(i=>!i.done)
     if(list.items.length)list.budget=Math.max(0,list.budget-total)
     else delete data.list
     return save('hub',entry)
   }:null,L('খরচ সেভ করুন','Save expense'))
 }
 if(page==='item')return show(shop,text(L('পণ্যের নাম','Item'),'item')+amt('price','',L('মোট দাম','Total price')),f=>{
  data.list.items.push({name:f.get('item').trim(),price:amount(f,'price'),done:false});return save('shop')
 })
 if(page==='shopCap')return show(shop,amt('budget',data.list.budget/100),f=>{data.list.budget=amount(f,'budget');return save('shop')})
 if(page==='toggle'||page==='remove'){
  const item=data.list?.items[id];if(!item)return
  if(page==='remove'){if(!confirm(L('পণ্য সরাবেন?','Remove item?')))return;data.list.items.splice(+id,1)}
  else item.done=!item.done
  return save('shop')
 }
 if(page==='bills'){
  const all=plan.bills||[],due=billsAhead(all,today),near=due.filter(b=>b.due<=plus(today,6))
  return show(subscriptions,box(row(L('বকেয়া ও আগামী ৭ দিন','Overdue & next 7 days'),val(near.reduce((n,b)=>n+minor(b.amount),0))))+
   btn('addBill',L('＋ মাসিক বিল','＋ Monthly bill'),'','green')+
   note(L('পরিশোধ চিহ্নিত করলে নিজে থেকে খরচ যোগ হবে না।','Marking paid does not create an expense.'))+
   [...due,...all.map((b,index)=>({...b,index})).filter(b=>b.used===false)].map(b=>box(row(esc(b.name),money(b.amount))+
    row(b.due||L('বিরতিতে','Paused'),btn('addBill',L('সম্পাদনা','Edit'),b.index))+
    btn('markBill',b.paid===month?L('এই মাসের পরিশোধ ফেরান','Undo paid this month'):L('এই মাস পরিশোধিত','Mark paid this month'),b.index))).join(''))
 }
 if(page==='privacy'){
  const p=window.HishabPhone
  return show(L('গোপনীয়তা','Privacy'),btn('mask',L('অঙ্ক আড়াল বা প্রকাশ','Toggle balance visibility'))+btn('privacy43',L('তথ্য ও অ্যাকাউন্ট','Data & account'))+
   (p?.toggleLock?btn('appLock',p.locked()?L('লক বন্ধ','Disable lock'):L('ফোনের লক ব্যবহার করুন','Use device lock'))+note(L('অ্যাপ ছাড়লে সঙ্গে সঙ্গে লক হবে। নিষ্ক্রিয় থাকলে কত মিনিট পর লক হবে বাছুন।','Locks on leaving. Set the idle timeout below.'))+
   '<select name="idle">'+[1,2,5,10].map(i=>opt(String(i),i+L(' মিনিট',' minutes'),String(p.idleMinutes?.()||2))).join('')+'</select>':''),p?.idleMinutesSet?f=>p.idleMinutesSet(Number(f.get('idle'))):null)
 }
 if(page==='future'){
  show(L('ভবিষ্যতের সঞ্চয়','Future me'),amt('daily',50,L('প্রতিদিন কম খরচ','Daily saving'))+'<div id="future50"></div>'+note(L('সুদ ছাড়া সরল অনুমান। হিসাব বদলাবে না।','Simple estimate without interest. No records changed.')))
  const input=document.getElementById('edit').elements.daily
  input.oninput=()=>{
   const n=Math.round(+input.value*100)
   document.getElementById('future50').innerHTML=n>0&&Number.isSafeInteger(n*365)?[30,180,365].map(d=>box(row(d+L(' দিন',' days'),val(n*d))+'<progress max="365" value="'+d+'"></progress>')).join(''):''
  };input.oninput();return
 }
 if(page==='challenge')return show(challenge,tile(L('＋ খরচ এড়িয়ে চলুন','＋ No spend'),'create:skip','green')+tile(L('＋ রোজ সঞ্চয়','＋ Daily saving'),'create:save')+
  data.challenges.map(c=>{
   const days=1+(Date.parse(c.end)-Date.parse(c.date))/86400000
   return box(row(esc(c.name),c.checks.length+'/'+days)+'<progress max="'+days+'" value="'+c.checks.length+'"></progress>'+
    '<small>'+c.date+' → '+c.end+'</small>'+(c.mode==='save'?row(val(c.amount)+L(' প্রতিদিন',' a day'),val(c.amount*c.checks.length)):'')+
    (today>c.end?L(' শেষ',' Ended'):tile(c.checks.includes(today)?L('আজকের টিক সরান','Uncheck today'):L('আজ সফল ✓','Done today'),'check:'+c.id)))
  }).join('')+note(L('নিজে টিক দিন। এটি টাকা সরাবে না।','Track your own progress. No money is moved.')))
 if(page==='create')return show(challenge,text(L('লক্ষ্য','Goal'),'goal')+field(L('দিন','Days'),'days',7,'number','required max="365"')+(id==='save'?amt('daily',50,L('প্রতিদিন','Daily')):''),f=>{
  const days=+f.get('days');check(Number.isInteger(days)&&days>=1&&days<=365,'১ থেকে ৩৬৫ দিন লিখুন','Use 1–365 days')
  data.challenges.unshift({id:code(),name:f.get('goal').trim(),mode:id,date:today,end:plus(today,days-1),checks:[],amount:id==='save'?amount(f,'daily'):0})
  return save('challenge')
 })
 if(page==='check'){
  const c=data.challenges.find(x=>x.id===id)
  if(!c||today>c.end||today<c.date)return
  c.checks=c.checks.includes(today)?c.checks.filter(d=>d!==today):[...c.checks,today]
  return save('challenge')
 }
 if(page==='year'||page==='wrap'){
  const year=id||today.slice(0,4),s=annual(tx,year,today)
  const title=L('বছরের গল্প','Year in review')+' · '+year
  if(page==='wrap'){
   show(title,'<canvas width="1080" height="1080" id="wrap50"></canvas><label><input type="checkbox" id="fig50"> '+L('অঙ্ক দেখান','Include amounts')+'</label><button type="button" id="send50" class="green">'+L('ছবি শেয়ার','Share image')+'</button>')
   const canvas=document.getElementById('wrap50'),check=document.getElementById('fig50')
   const draw=()=>drawCard(canvas,year,L('বছরের গল্প','Year in review'),check.checked?s:null,L,money,L('আমার বছরের গল্প','My annual story'))
   draw();check.onchange=draw
   document.getElementById('send50').onclick=()=>{
    const url=canvas.toDataURL('image/png')
    if(window.HishabPhone?.shareStory)window.HishabPhone.shareStory(url.split(',')[1])
    else {const a=document.createElement('a');a.href=url;a.download='Hishab-'+year+'.png';a.click()}
   };return
  }
  const years=[...new Set([today.slice(0,4),...tx.filter(t=>!t.deleted&&t.date<=today).map(t=>t.date.slice(0,4))])].sort().reverse()
  const max=Math.max(1,...s.months.map(m=>m.spent))
  const monthName=m=>new Date(m.key+'-01T12:00Z').toLocaleDateString(L('bn-BD','en-US'),{month:'short',timeZone:'UTC'})
  return show(title,years.map(y=>tile(y,'year:'+y,y===year?'green':'')).join('')+
   (s.count?box(row(L('আয়','Income'),money(s.income))+row(L('খরচ','Spending'),money(s.expense))+row(L('পার্থক্য','Net'),money(s.left))+
   (s.rate===null?'':row(L('অবশিষ্ট হার','Net rate'),s.rate+'%'))+row(L('সর্বোচ্চ নিট','Highest net'),monthName(s.best)))+
   tile(L('শেয়ার কার্ড','Share card'),'wrap:'+year,'green')+
   s.months.filter(m=>m.count).map(m=>row(monthName(m),money(m.spent))+'<progress value="'+m.spent+'" max="'+max+'"></progress>').join(''):note(L('কোনো হিসাব নেই','No entries'))))
 }
}
