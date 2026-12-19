import {recovered} from './idb.js'
import {restoreCopy,validateBackup} from './recovery.js'
import {detectIntent,correctDraft} from './intelligence.js'
import {tiles,picture,pulse,notificationDraft,billCalendar} from './insights.js'
const art=(id)=>'<img class="illustration" alt="" src="./art/'+id+'.svg">'
const download=(text,mime,name)=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:mime}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
import * as device from './device-store.js'
import {minor,prepareEntry,budgetChanges,sum,wallet,wallets,balance as walletBalance,getDashboard,getSpendingSummary} from './ledger.js'
import {startLocalOnlySession,loadUserData} from './api.js'
import {getMeta} from './idb.js'
import {parse,predict,norm} from './understand.js'
const $=id=>document.getElementById(id), esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
let now=new Date(),today=iso(now),day=n=>iso(new Date(now.getFullYear(),now.getMonth(),now.getDate()+n)),month=today.slice(0,7),prev=iso(new Date(now.getFullYear(),now.getMonth()-1,1)).slice(0,7),week=day(-now.getDay())
import {DEFAULT_LOCAL_CATEGORIES} from './api.js'
let cloud=null, remote=null, stopWatch
const blankPlan=()=>({opening:{},goals:[],regular:[]})
async function connect(){
 if(!navigator.onLine)throw Error('Reconnect to access your account.')
 return import('./firebase.js')
}
let user,uid
async function openAccount(service,id,profile){
 const data=await service.open(id,profile,DEFAULT_LOCAL_CATEGORIES)
 stopWatch?.()
 cloud=service;remote=data;uid=id;user={...data.profile,id}
 sessionStorage.hishab='cloud'
 $('account').textContent='Sign out'
 $('mode').textContent='Cloud account · '+service.email()
 $('classic').hidden=true
 stopWatch=service.watch(uid,(key,val)=>{
 if(uid!==id)return;remote[key]=val; $('answer').textContent=''
 if(key==='profile'){Object.assign(user,val);plan=user.plan||blankPlan()}
 if(key==='categories')cats=val
 if(key==='transactions')tx=val
 render()
 },()=>{$('mode').textContent='Sync stopped · Sign in again';toast('Could not sync. Please sign in again.')})
}
function resetView(){
 lastDraft=null;undo=null;filter='';page='Overview';$('toast').hidden=true;$('answer').textContent='';$('say').value=''
}
function guard(){
 if(cloud&&!navigator.onLine)throw Error('Reconnect before saving to your account.')
}
function signIn(register=false){
 modal(register?'Create account':'Sign in',`<p>Sync across devices. Local entries stay separate.</p>${field('Email','email','','email','required autocomplete="email"')}${field('Password','password','','password','required minlength="8" autocomplete="'+(register?'new-password':'current-password')+'"')}<div class="row">${btn(register?'login':'register',register?'Sign in':'Create account')}${register?'':btn('reset','Reset password')}</div>`,async f=>{
 const service=await connect(),email=f.get('email').trim(),password=f.get('password')
 const id=await (register?service.register:service.login)(email,password)
 await openAccount(service,id,{name:'My Wallet',currency:'BDT',monthlySalary:0,overallBudget:0})
 plan=user.plan||blankPlan();resetView()
 },register?'Create account':'Sign in')
}
$('account').onclick=async()=>{
 if(!cloud)return signIn()
 stopWatch?.()
 $('view').textContent='Signing out…';$('answer').textContent='';$('toast').hidden=true;await cloud.logout()
 sessionStorage.removeItem('hishab')
 location.reload()
}

user=await startLocalOnlySession();uid=user.id
let cats,tx,plan=await getMeta('plan:'+uid)||{opening:{},goals:[],regular:[]},page='Overview',filter='',timer,undo,viewMonth=month
const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:user.currency||'BDT',maximumFractionDigits:2,minimumFractionDigits:0}).format(n).replace('BDT','৳').replace(/\s/g,'')
const byMonth=m=>tx.filter(t=>t.date.startsWith(m)),category=id=>cats.find(c=>c.id===id)
const group=(list,key)=>{let map=new Map;for(let t of list){const k=key(t);if(!map.has(k))map.set(k,[]);map.get(k).push(t)}return [...map]}
const ranked=a=>group(a.filter(t=>t.type==='expense'),t=>category(t.category_id)?.name||t.category_name||'Other').map(([k,v])=>[k,sum(v),v]).sort((a,b)=>b[1]-a[1])
const btn=(a,label,v='',css='')=>`<button type="button" class="${css}" data-a="${a}" data-v="${esc(v)}">${label}</button>`
const row=(l,r)=>`<div class="row"><span>${l}</span><b>${r}</b></div>`,card=s=>`<section class="card">${s}</section>`, bar=(a,b)=>`<progress max="${b||1}" value="${b?a:0}"></progress>`
const opt=(v,t,sel)=>`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(t)}</option>`
const field=(label,name,value='',type='text',extra='')=>`<label>${esc(label)}<input type="${type}" name="${name}" value="${esc(value)}" ${type==='number'?'min="0" step=".01"':''} ${extra}></label>`
function toast(msg,restore){clearTimeout(timer);undo=restore;$('toast').hidden=false;$('toast').innerHTML=esc(msg)+(restore?btn('undo','↶ Undo'):'');timer=setTimeout(()=>$('toast').hidden=true,9000)}
$('modal').addEventListener('cancel',e=>{if($('edit')?.dataset.busy)e.preventDefault()})
$('modal').addEventListener('close',()=>{for(const f of $('modal').querySelectorAll('input[type=password],input[name=notice]'))f.value=''})
function modal(title,content,submit,label='Save'){
 $('modal').innerHTML=`<div class="row"><h2>${esc(title)}</h2><button style="flex:none" data-a="close">✕</button></div><form id="edit">${content}<div class="row">${btn('close','Cancel')}${submit?`<button class="green">${label}</button>`:''}</div><p id="err" role="alert"></p></form>`
 $('edit').onsubmit=async e=>{e.preventDefault();if(!submit||e.target.dataset.busy)return;e.target.dataset.busy='1';const b=e.submitter;if(b)b.disabled=true;try{guard();await submit(new FormData(e.target));$('modal').close();await reload()}catch(error){health.failedActions++;$('err').textContent=readableError(error)}finally{delete e.target.dataset.busy;if(b)b.disabled=false}}
 $('edit').addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open=true},true);$('modal').showModal();$('modal').scrollTop=0
}
async function reload(){const data=remote||await loadUserData(uid);cats=data.categories;tx=data.transactions;render()}
function range(i=$('period').selectedIndex){return tx.filter(t=>[t.date===today,t.date>=week&&t.date<=today,t.date.startsWith(month),t.date.startsWith(month.slice(0,4))][i])}
function timeline(list){
 return group(list,t=>t.date).map(([date,items])=>`<h3>${row(date===today?'Today':date===day(-1)?'Yesterday':date,items.length+' · '+money(sum(items))+' spent')}</h3>`+items.map(t=>btn('edit',`${picture(t)?art(picture(t)):'<i>'+esc(category(t.category_id)?.icon||'◌')+'</i>'}<span>${esc(t.title)}<br><small>${esc(t.category_name)} · ${esc(wallet(t))}</small></span><b class="${t.type==='income'?'positive':''}">${t.type==='income'?'+':'−'}${money(t.amount)}</b>`,t.id,'row line')).join('')).join('')||'<p>No entries here yet.</p>'+btn('add','＋ Add transaction','','green')
}
function chart(a){
 const colors=['#18a879','#ffad5c','#8981df','#ef8095','#57aada','#c8ca50','#df8060','#388989','#efbd36','#997780'],total=sum(a),rows=ranked(a);let offset=0
 const rings=rows.map(([name,val],i)=>{const pct=100*val/total;let s=`<circle cx="60" cy="60" r="48" pathLength="100" fill="none" stroke="${colors[i%10]}" stroke-width="16" stroke-dasharray="${Math.max(.03,pct-(rows.length>1?Math.min(1,pct/4):0))} 100" stroke-dashoffset="-${offset}" data-a="cat" data-v="${esc(name)}"><title>${esc(name)} · ${money(val)}</title></circle>`;offset+=pct;return s}).join('')
 return card(`<h2>Spending breakdown</h2><div class="row"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="48" fill="none" stroke="var(--soft)" stroke-width="16"/>${rings}</svg><div class="center"><small>Spent</small><b>${money(total)}</b></div></div><div class="legend">${rows.map(([n,v,items],i)=>btn('cat',`<div class="dot" style="background:${colors[i%10]}"></div><span>${esc(category(items[0].category_id)?.icon)} ${esc(n.split(' &')[0])}</span><b>${Math.round(v/total*100)}%</b>`,n,'row line')).join('')||'<h2>Where does it go?</h2><small>Add a purchase to see your categories here.</small><br>'+btn('example','Try an example ↗')}</div></div>`)
}
function budget(){
 const a=byMonth(month),cap=+user.overallBudget,{spent,remaining}=getSpendingSummary(a,cap)
 return `<h2>${row('Monthly budget',btn('budget',cap?'Edit':'Set budget ↗'))}</h2>`+(cap?row(money(Math.abs(remaining))+(cap>=spent?' left':' over'),money(cap))+bar(spent,cap):'<small>Set a spending limit for the month.</small>')+cats.filter(c=>c.type==='expense'&&c.monthly_budget).map(c=>{let n=sum(a.filter(t=>t.category_id===c.id)),p=Math.round(100*n/c.monthly_budget);return n&& (page==='Plan'||p>=80)?`<p>${row(esc(c.icon+' '+c.name),p+'% '+(p>=100?' · Limit reached':p>=80?' · Near limit':''))}${bar(n,c.monthly_budget)}</p>`:''}).join('')
}
function goals(){return `<h2>${row('Savings goals',btn('goal','＋ Goal'))}</h2>`+(plan.goals.map((g,i)=>btn('goal',row(esc(g.name),money(g.saved)+' / '+money(g.target))+bar(g.saved,g.target)+'<small>'+money(Math.max(0,g.target-g.saved))+' to go</small>',i,'line')).join('')||'<small>Track a target, like a new laptop.</small>')}
function briefing(){
 const lines=pulse(tx,today,day,money)
 const monthRows=byMonth(month),lastRows=byMonth(prev)
 const high=ranked(monthRows)[0]
 if(high){
  const old=ranked(lastRows).find(r=>r[0]===high[0])?.[1]
  lines.push([high[0],old?Math.round(100*(high[1]-old)/old)+'% vs last month':money(high[1])+' · largest category'])
 }
 if(plan.goals.length){
  const g=plan.goals[0]
  lines.push([g.name,Math.round(g.saved/g.target*100)+'% of your goal'])
 }
 if(!tx.length)return ''
 return '<div class="pulse">'+lines.slice(0,4).map(([title,value])=>'<div><small>'+esc(title)+'</small><b>'+esc(value)+'</b></div>').join('')+'</div>'
}
function render(){
 const a=range(),m=byMonth(month),last=byMonth(prev),daily=range(0),walletList=[...wallets,...(tx.some(t=>!t.wallet)?['Unassigned']:[])],balance=getDashboard(tx,plan.opening,a).balance
 $('heading').textContent=page;$('account').title=cloud?'Sign out of '+cloud.email():'Sign in or create account';$('nav').innerHTML=['Overview','Timeline','Wallets','Plan','Trends'].map(p=>btn('page',p,p,page===p?'active':'')).join('')
 $('period').hidden=!['Overview','Timeline'].includes(page)
 $('tiles').hidden=page!=='Overview';$('tiles').innerHTML=tiles.map(([id,name])=>btn('tile',art(id)+'<span>'+name+'</span>',id,'tile')).join('')
 $('chips').innerHTML=btn('notice','Paste payment')+btn('ask','আজ কত খরচ করেছি?')+btn('ask','Top expense last week?')+btn('ask','Compare months')
 let html=''
 if(page==='Overview'){
 const hero=`<section class="hero card"><div class="row"><small>Available balance · All wallets</small>${btn('page','Wallets ↗','Wallets')}</div><div class="big">${money(balance)}</div><hr><div class="row"><div><small>↙ Income</small><b>${money(sum(a,'income'))}</b></div><div><small>↗ Expenses</small><b>${money(sum(a))}</b></div><div><small>Today · ${daily.length} entries</small><b>${money(sum(daily))}</b></div></div></section>`
 html=`<div class="grid">${hero}${chart(a)}</div>${briefing()}<div class="grid">${card(row('<h2>Recent activity</h2>',btn('page','See all →','Timeline'))+timeline(a.slice(0,5)))}<div>${card(budget())}<br>${card(goals())}</div></div>`
 }
 if(page==='Timeline'){
 const list=filter?tx.filter(t=>t.date===filter):a
 html=card(row(btn('calendar','▦ Calendar'),btn('csv','↓ CSV'))+(filter?btn('clear',filter+' ✕'):'')+timeline(list))
 }
 if(page==='Wallets')html=`<div class="grid">${walletList.map(w=>{const items=tx.filter(t=>wallet(t)===w);return card(row('<h2>'+w+'</h2>',w==='Unassigned'?'':btn('opening','Opening balance',w))+'<strong>'+money(walletBalance(items,plan.opening,w))+'</strong>'+timeline(items.slice(0,4))+btn('wallet','All entries →',w))}).join('')}</div>`
 if(page==='Plan'){
 const recurring=group(m.filter(t=>t.type==='expense'),t=>norm(t.title)+' · '+money(t.amount)).filter(([k])=>last.some(t=>t.type==='expense'&&norm(t.title)+' · '+money(t.amount)===k)).map(([k])=>k)
 html=`<div class="grid">${card(budget())}<div>${card(goals())}<br>${card(row('<h2>Monthly repeats</h2>',btn('reminder','＋ Reminder'))+([...new Set([...plan.regular,...recurring])].map(k=>row(esc(k),btn('repeat',plan.regular.includes(k)?'✓ Tracked':'Track monthly?',k))).join('')||'<small>Matching expenses in consecutive months appear here.</small>'))}</div></div>`
 }
 if(page==='Trends'){
 const pairs=[['Income',sum(m,'income'),sum(last,'income')],['Expenses',sum(m),sum(last)],...[...new Set([...ranked(m),...ranked(last)].map(r=>r[0]))].map(k=>[k,...[m,last].map(x=>ranked(x).find(r=>r[0]===k)?.[1]||0)])]
 html=card(row('<h2>Monthly comparison</h2>',btn('csv','↓ This month'))+'<small>🟢 '+month+' · 🟣 '+prev+'</small>'+pairs.map(([k,x,y])=>`<p>${row(esc(k),money(x)+' / '+money(y))}${[x,y].map((n,i)=>`<div class="bar" style="background:${i?'#8981df':'#18a879'};width:${100*n/Math.max(1,x,y)}%"></div>`).join('')}</p>`).join('')+btn('print','Print / PDF'))
 }
 $('view').innerHTML=html
}
let editing,lastDraft=null
function readableError(error){
 if(error?.code?.startsWith?.('auth/')){
  if(error.code==='auth/weak-password')return 'Choose a stronger password.'
  if(error.code==='auth/too-many-requests')return 'Please wait before trying again.'
  return 'Sign-in failed. Check your email, password and network, or reset your password.'
 }
 if(error?.code||error instanceof TypeError)return 'Could not finish. Check your connection and try again.'
 return error.message
}
async function change(before,after,allow=true){
 guard()
 const owner=uid
 await (cloud||device).commit(owner,before,after)
 if(owner!==uid)return
 lastDraft=null
 $('answer').textContent='';$('say').value=''
 if(cloud){
   const ids=new Set([...before,...after].map(t=>t.id))
   remote.transactions=[...remote.transactions.filter(t=>!ids.has(t.id)),...after].sort(cloud.sortRows)
 }
 await reload()
 if(allow)toast(after.length?'Saved · '+after.length+' entries':'Entry removed',async()=>{
   if(owner!==uid)return
   try{await change(after,before,false)}catch(e){toast(e.message)}
 })
}
function review(items,source='manual'){
 if(!items[0]?.id)lastDraft={items,source,owner:uid,at:Date.now()}
 const owner=uid
 const operations=items.map(()=>({id:crypto.randomUUID(),at:new Date().toISOString()}))
 editing=items.find(t=>t.id)

 modal(items[0]?.id?'Edit transaction':'Review before saving',items.map((t,i)=>`<details ${!t.category_id||!t.amount||!t.title||items.length===1?'open':''}><summary>${esc(t.title||'Description needed')} · ${esc(category(t.category_id)?.name||'Choose category')} · ${t.amount?money(+t.amount):'Enter amount'} ✎</summary><fieldset><legend>${i+1} ${!t.amount?'· How much?':!t.category_id?'· Choose a category':''}</legend><div class="row">${field('Description','title',t.title,'text','required maxlength="100"')}${field('Amount','amount',t.amount,'number','required')}</div><div class="row"><label>Category<select required name="cat"><option value="">Choose…</option>${cats.map(c=>opt(c.id,(c.type==='income'?'+ ':'− ')+c.name,t.category_id)).join('')}</select></label><label>Wallet<select name="wallet">${[...wallets,...(t.id&&!t.wallet?['Unassigned']:[])].map(w=>opt(w,w,t.id?wallet(t):t.wallet)).join('')}</select></label></div>${field('Date','date',t.date,'date','required')}${t.id?btn('delete','Delete entry',t.id):''}</fieldset></details>`).join(''),async f=>{
 if(owner!==uid)throw Error('Account changed. Reopen this entry.')
 const rows=items.map((t,i)=>{
   const val=k=>f.getAll(k)[i]
   return prepareEntry(uid,{title:val('title'),amount:val('amount'),wallet:val('wallet'),date:val('date')},
     category(val('cat')),t.id?t:null,operations[i],source)
 })
 const matches=(a,b)=>a.id!==b.id&&a.type===b.type&&a.date===b.date&&a.amount===b.amount&&norm(a.title)===norm(b.title)&&wallet(a)===wallet(b)
 if(rows.some((r,i)=>!items[i].id&&(tx.some(x=>matches(r,x))||rows.slice(0,i).some(x=>matches(r,x))))&&!confirm('A similar entry exists. Save another copy?'))throw Error('Check this possible duplicate.')
 await change(items.filter(t=>t.id),rows)
 },items.length>1?'Confirm all':'Confirm')
}
function ask(s,ai){
 const intent=ai?.intent||(/surplus|left over after expenses/.test(s)?'net':detectIntent(s))
 const original=s
 if(ai&&ai.period!=='unknown')s+=' '+ai.period
 let list=byMonth(month),period='This month'
 if(/last week|গত সপ্তাহ|goto week/.test(s)){list=tx.filter(t=>t.date>=day(-now.getDay()-7)&&t.date<week);period='Last week'}
 else if(/today|আজ|ajke/.test(s)){list=range(0);period='Today'}
 else if(/yesterday|গতকাল/.test(s)){list=tx.filter(t=>t.date===day(-1));period='Yesterday'}
 else if(/week|সপ্তাহ/.test(s)){list=range(1);period='This week'}
 else if(/last month|গত মাস/.test(s)){list=byMonth(prev);period='Last month'}
 const income=intent==='income'||/income|আয়|আয়|earned/.test(s),type=income?'income':'expense'
 const c=(ai&&matchCategory(cats,ai.categories[0]))||predict(original.replace(/খাবারে|খাবার/g,'food').replace(/income|আয়|আয়|expense|খরচ|this month|today|last week|গত সপ্তাহে|এই মাসে|গত মাসের/g,''),cats,[])
 if(c&&!['net','balance','budget'].includes(intent))list=list.filter(t=>t.category_id===c.id)
 const w=wallets.find(k=>k===ai?.wallet)||wallets.find(k=>s.includes(k.toLowerCase())||s.includes(({bKash:'বিকাশ',Cash:'ক্যাশ',Bank:'ব্যাংক',Nagad:'নগদ'})[k]))
 if(w)list=list.filter(t=>wallet(t)===w)
 if(intent==='net')return period+' · Income minus spending · '+money(getSpendingSummary(list).net)
 if(intent==='budget'){
  if(!user.overallBudget)return 'Set a monthly budget in Plan.'
  const amount=getSpendingSummary(byMonth(month),user.overallBudget).remaining
  return 'This month · '+money(Math.abs(amount))+(amount<0?' over budget':' left')
 }
 if(intent==='balance')return (w||'All wallets')+' · '+money(walletBalance(tx,plan.opening,w))
 const top=ranked(list)[0]
 if(intent==="compare"||/compare|তুলনা|তুলনায়|তুলনায়|difference|more than/.test(s)){
 const amount=m=>sum(byMonth(m).filter(t=>(!c||t.category_id===c.id)&&(!w||wallet(t)===w)),type)
 const diff=amount(month)-amount(prev)
 return (c?.name||type)+' · '+money(amount(month))+' this month vs '+money(amount(prev))+' last month · '+money(Math.abs(diff))+(diff<0?' less':diff?' more':' change')
 }
 if(/balance|ব্যালেন্স/.test(s))return (w||'All wallets')+' · '+money(walletBalance(tx,plan.opening,w))
 if(intent==='top'||/top|most|বেশি|highest/.test(s))return period+' · '+(top?top[0]+' · '+money(top[1]):'No spending')
 if(!c&&!w&&intent==='unknown'&&!/খরচ|spent|spend|income|expense|khoroch|খাবার|আয়|আয়/.test(s))return 'Try “Food this month?” or “আজ কত খরচ করেছি?”'
 return [period,w,c?.name||type,money(sum(list,c?.type||type)),list.filter(t=>t.type===(c?.type||type)).length+' entries'].filter(Boolean).join(' · ')+(!c&&!income?'\n'+ranked(list).slice(0,4).map(([k,n])=>k+' '+money(n)).join(' · '):'')
}
import {assistant,classify,matchCategory} from './gemini.js'
const health={errors:0,failedActions:0,modelFallbacks:0,offlineEvents:0}
window.addEventListener('error',()=>health.errors++)
window.addEventListener('unhandledrejection',()=>health.errors++)
window.addEventListener('offline',()=>health.offlineEvents++)
function diagnostics(){
 return {version:9,...health,online:navigator.onLine,model:$('aiState').textContent}
}
const nano=assistant(window.LanguageModel,(state,action)=>{
 if(/fallback|Could not start/.test(state))health.modelFallbacks++
 $('aiState').textContent=state
 $('aiSwitch').hidden=!action
 $('aiSwitch').textContent=action
})
let sequence=0
$('aiSwitch').onclick=()=>{sequence++;nano.toggle()}
$('say').addEventListener('input',()=>sequence++)
nano.check()
async function submit(s,source='text'){
 const request=++sequence, owner=uid
 const text=norm(s)
 if(/\b(otp|pin|password)\b|ওটিপি|পাসওয়ার্ড/i.test(text)){
  $('say').value='';toast('Do not enter passwords or codes.');return
 }
 const correction=correctDraft(text)
 if(correction!==null){
  if(!correction||lastDraft?.owner!==uid||Date.now()-lastDraft.at>300000){toast('Open a recent unsaved draft first.');return}
  const rows=lastDraft.items.map(x=>({...x}));rows.at(-1).amount=correction
  review(rows,lastDraft.source);return
 }
 $('answer').textContent=''
 const ai=nano.enabled&&!/[\u0980-\u09ff]/.test(s)?await nano.infer(text):null
 if(request!==sequence||owner!==uid||!tx||$('modal').open)return
 const query=ai&&ai.intent!=='entry'&&!/\d/.test(text)
 if(query||(!/\d/.test(text)&&/surplus|show me|how (did|much)|spending|savings|budget left|সঞ্চয়|জমেছে/.test(text))||/\?|কত|তুলনা|সবচেয়ে|সবচেয়ে|compare|balance|how much|where|top |koto|most |total |ব্যালেন্স/.test(text)){
 $('answer').innerHTML=esc(query?'Gemini Nano · '+ask(text,ai):ask(text))+btn('dismiss','✕');return
 }
 const items=parse(s,cats,tx,today,day(-1))
 if(items.length){
  const suggestions=classify(items,cats,ai)
  review(suggestions,source)
  if(suggestions!==items)$('modal').querySelector('h2').textContent='Gemini Nano · Review before saving'
 }
}
function calendar(){
 const d=new Date(viewMonth+'-01T12:00:00'),dates=Array.from({length:new Date(d.getFullYear(),d.getMonth()+1,0).getDate()},(_,i)=>viewMonth+'-'+String(i+1).padStart(2,'0')),values=dates.map(k=>sum(tx.filter(t=>t.date===k)))
 modal('Spending calendar',row(btn('shift','‹',-1)+viewMonth,btn('shift','›',1))+'<div class="cal">'+[...'SMTWTFS'].map(k=>'<b>'+k+'</b>').join('')+'<i></i>'.repeat(d.getDay())+dates.map((k,i)=>`<button type="button" data-a="date" data-v="${k}" style="background:rgba(19,169,121,${values[i]?0.1+0.48*values[i]/Math.max(...values):0})">${i+1}<small>${values[i]?money(values[i]):'·'}</small></button>`).join('')+'</div>')
}
async function persist(before,next){
 guard()
 await (cloud||device).savePlan(uid,before,next)
 plan=next
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return
 const {a,v}=b.dataset
 if($('modal').open&&$('edit')?.dataset.busy)return
 if(!tx&&!['register','login','reset','close','privacy'].includes(a))return toast('Sign in again or reload your wallet.')
 switch(a){
 case 'tile':{
 const [,title,key]=tiles.find(t=>t[0]===v)
 review([{title,date:today,wallet:key==='Salary'?'Bank':'Cash',category_id:cats.find(c=>c.name.startsWith(key))?.id}])
 break}
case 'privacy':
 modal('Privacy & help','<p>Hishab 9 · '+(navigator.onLine?'Online':'Offline')+' · '+(cloud?'Cloud wallet':'Device wallet')+'</p>'+ (sessionStorage.hishabLastIssue?'<small>'+esc(sessionStorage.hishabLastIssue)+'</small>':'')+'<p>Device mode stores records in this browser. Accounts sync with Firebase. These wallets are separate.</p><p>Optional Gemini Nano runs locally for English commands in supported desktop browsers. Enable for this tab only. The model may require a large download. Bengali uses the local parser. Only your command goes into the model. Totals are computed from your records. Categories and question types are estimated on this device. Check the amount and category before saving. Your browser may send voice to its speech provider.</p><p>Export JSON saves an unencrypted file. Restore copy opens a separate local wallet. Bookmark that copy to return to it.</p>'+btn('revoke','Ask again before voice entry')+btn('health','App health')+btn('feedback','Save feedback file'))
 break
case 'revoke':localStorage.removeItem('voiceConsent');$('modal').close();toast('Voice prompt reset.');break
case 'health':{
 const h=diagnostics()
 modal('App health','<p>This tab only · no data sent</p><p>'+esc(h.model)+'</p><p>Unexpected errors · '+h.errors+'<br>Failed form actions · '+h.failedActions+'<br>Model fallbacks · '+h.modelFallbacks+'<br>Offline events · '+h.offlineEvents+'</p>'+btn('report','Save diagnostics'))
 break
}
case 'report':download(JSON.stringify(diagnostics(),null,2),'application/json','Hishab-health.json');break
case 'feedback':
 modal('Pilot feedback','<p>No account or transaction details are included. Leave out private information.</p>'+field('What worked or needs improvement?','comment','','text','required maxlength="500"'),f=>download(JSON.stringify({version:9,comment:f.get('comment')}),'application/json','Hishab-feedback.json'),'Download')
 break
case 'notice':{
 modal('Review a payment notice','<p>Paste only the amount and payment description. Never paste a PIN or OTP. No inbox access.</p><label>Amount with currency<input name="notice" autocomplete="off" placeholder="BDT 120.00 at cafe" maxlength="400" required></label>',f=>{
 const draft=notificationDraft(f.get('notice'))
 $('edit').elements.notice.value=''
 setTimeout(()=>review([{...draft,date:today,category_id:draft.title?cats.find(c=>c.name==='Salary')?.id:''}],'paste'),0)
 },'Review')
 break}
case 'reminder':
 modal('Monthly bill reminder','<p>Import the calendar file on your phone. Choose days 1–28 so it repeats every month. No payment is made.</p>'+field('Bill','bill','','text','required maxlength="48"')+field('First due date','due',today,'date','required'),f=>{
 const date=f.get('due')
 if(date<today||+date.slice(-2)>28)throw Error('Choose an upcoming date on day 1–28.')
 download(billCalendar(f.get('bill'),date),'text/calendar','Hishab-reminder.ics')
 },'Get calendar file')
 break
case 'restore':{
 modal('Restore a separate copy','<p>Only choose your own Hishab JSON export. This creates a separate device wallet. Your current accounts stay unchanged.</p><input type="file" name="file" accept=".json,application/json" required>',async()=>{
 const file=$('edit').elements.file.files[0]
 if(!file||file.size>12000000)throw Error('Select a Hishab backup up to 12 MB.')
 let data
 try{data=validateBackup(JSON.parse(await file.text()))}catch{throw Error('Invalid backup. No changes made.')}
 if(!confirm('Restore '+data.transactions.length+' transactions and '+data.plan.goals.length+' goals to a separate device copy?'))return
 const key=await restoreCopy(data)
 location.assign('./?copy='+key)
 },'Review file')
 break}

 case 'register':signIn(true);break
 case 'login':signIn();break
 case 'reset':{
 const email=$('edit').elements.email
 if(!email.reportValidity())break
 try{await (await connect()).reset(email.value.trim());$('err').textContent='Check your email if your account exists.'}catch(e){$('err').textContent=readableError(e)}
 break}
 case 'close':$('modal').close();break
 case 'page':page=v;filter='';render();window.scrollTo(0,0);break
 case 'dismiss':$('answer').textContent='';break
 case 'ask':$('say').value=b.textContent;submit(b.textContent);break
 case 'example':$('say').value='Lunch 200';submit('Lunch 200');break
 case 'cat':modal(v,timeline(ranked(range()).find(r=>r[0]===v)[2]));break
 case 'wallet':modal(v,timeline(tx.filter(t=>wallet(t)===v)));break
 case 'edit':review([tx.find(t=>t.id===v)]);break
 case 'add':case 'income':review([{date:today,category_id:a==='income'?cats.find(c=>c.type==='income')?.id:''}]);break
 case 'delete':if(editing?.id===v&&confirm('Delete this transaction?')){
   try{await change([editing],[]);$('modal').close()}catch(e){$('err').textContent=readableError(e)}
 }break
 case 'undo':clearTimeout(timer);$('toast').hidden=true;await undo?.();break
 case 'budget':{const previous={...user},original=cats.slice();modal('Monthly limits',field('Total budget','cap',user.overallBudget,'number')+cats.filter(c=>c.type==='expense').map(c=>field(c.name,c.id,c.monthly_budget,'number')).join(''),async f=>{
 const change=budgetChanges(previous,original,f)
 await (cloud||device).saveBudget(uid,change)
 if(change.cap!==change.was)user.overallBudget=change.cap
 if(remote)remote.categories=remote.categories.map(c=>{
  const patch=change.updates.find(p=>p.id===c.id)
  return patch?{...c,monthly_budget:patch.amount}:c
 })
 });break}
 case 'opening':{const before=plan;modal(v,field('Opening balance','balance',plan.opening[v]||0,'number','required'),async f=>{await persist(before,{...before,opening:{...before.opening,[v]:minor(f.get('balance'))/100}})});break}
 case 'goal':{
 const before=plan,g=before.goals[v]||{}
 modal('Savings goal',field('Name','name',g.name,'text','required')+field('Target','target',g.target,'number','required')+field('Already saved','saved',g.saved||0,'number','required'),async f=>{
 if(+f.get('target')<=0)throw Error('Choose a positive target')
 const name=f.get('name').trim()
 if(!name)throw Error('Name your goal.')
 const goals=before.goals.slice()
 goals[v===''?goals.length:+v]={...g,name,target:minor(f.get('target'))/100,saved:minor(f.get('saved'))/100}
 await persist(before,{...before,goals})
 });break}
 case 'repeat':try{
 await persist(plan,{...plan,regular:plan.regular.includes(v)?plan.regular.filter(k=>k!==v):[...plan.regular,v]})
 render()
 }catch(e){toast(e.message)}break
 case 'calendar':calendar();break
 case 'shift':{const d=new Date(viewMonth+'-01T12:00:00');d.setMonth(d.getMonth()+Number(v));viewMonth=iso(d).slice(0,7);calendar();break}
 case 'date':filter=v;$('modal').close();render();break
 case 'clear':filter='';render();break
 case 'print':window.print();break
 case 'backup':{
 if(!uid||!tx||!cats||(!recovered&&!cloud&&sessionStorage.hishab==='cloud'))return toast('Wait for the wallet to load.')
 if(!confirm('Download an unencrypted JSON copy of this wallet? Store it privately.'))return
 try{
   const data=cloud?await cloud.read(uid):await loadUserData(uid)
   const p=cloud?data.profile:await getMeta('localDeviceUser')
   if(!p||(!cloud&&p.id!==uid))throw Error('Refresh before exporting.')
   const {name,currency,monthlySalary,overallBudget}=p
   const backup={format:'hishab-v1',exportedAt:new Date().toISOString(),mode:cloud?'cloud':'device',
     profile:{name,currency,monthlySalary,overallBudget},plan:cloud?p.plan||blankPlan():await getMeta('plan:'+uid)||blankPlan(),
     categories:data.categories,transactions:data.transactions}
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}))
   link.download='Hishab-'+backup.mode+'-'+today+'.json';link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 }catch(e){toast('Export failed. Check the connection and retry.')}
 break
}
 case 'csv':{
 const items=page==='Trends'?byMonth(month):filter?tx.filter(t=>t.date===filter):range()
 const lines=[['Date','Description','Amount','Type','Category','Wallet'],...items.map(t=>[t.date,t.title,t.amount,t.type,t.category_name,wallet(t)])]
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(r=>r.map(x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));link.download='Hishab-'+today+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);break}
 case 'voice':case 'text':$('modal').close();$('say').focus();if(a==='voice')$('mic').click();break
 }
})
$('plus').onclick=()=>modal('Quick entry',['add','income','voice','text'].map((k,i)=>btn(k,['− Expense','＋ Income','Voice entry','Type or ask'][i],'','line')).join(''))
$('period').onchange=()=>{filter='';render()}
$('prompt').onsubmit=e=>{e.preventDefault();submit($('say').value)}
$('theme').onclick=()=>localStorage.setItem('hishab-dark',document.body.classList.toggle('dark'))
document.body.classList.toggle('dark',localStorage.getItem('hishab-dark')==='true')
$('mic').onclick=()=>{
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech)return toast('Voice unavailable here. Type your entry instead.')
 if(!localStorage.voiceConsent){if(!confirm('Your browser may send audio to its speech service. Continue?'))return;localStorage.voiceConsent='yes'}
 const voiceOwner=uid;const r=new Speech();r.lang=$('lang').value;r.onstart=()=>{$('mic').disabled=true;$('say').placeholder='Listening…'}
 r.onend=()=>{$('mic').disabled=false;$('say').placeholder='Record or ask…'}
 r.onerror=()=>toast('Could not hear you. Check microphone access or type instead.')
 r.onresult=e=>{if(uid!==voiceOwner||$('modal').open)return;$('say').value=e.results[0][0].transcript;submit($('say').value,'voice')}
 r.start()
}
window.addEventListener('offline',()=>toast(cloud?'Offline · Reconnect to save':'Offline · Device mode'))
window.addEventListener('online',()=>toast('Back online'))
window.addEventListener('unhandledrejection',()=>{toast('Could not complete that action. Please retry.');sessionStorage.hishabLastIssue='Request failed · '+new Date().toISOString()})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today!==iso(new Date())&&!$('modal').open)location.reload()});if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
if(recovered){
 $('mode').textContent='Recovered copy · Device only'
 $('account').textContent='Exit copy'
 $('account').onclick=()=>location.assign('./')
 $('classic').hidden=true
}
if(!recovered&&sessionStorage.hishab==='cloud'){
 try{
 const service=await connect(),id=await service.restore()
 if(!id)throw Error('Sign in again.')
 await openAccount(service,id);plan=user.plan||blankPlan()
 }catch(e){$('view').textContent='Account unavailable. Reconnect and sign in again.';signIn();$('err').textContent=readableError(e)}
}
if(recovered||cloud||sessionStorage.hishab!=='cloud')await reload()