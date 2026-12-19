import {sharedPayment} from './imports.js'
import {language} from './language.js'
const translate=language()
const bn=()=>document.getElementById('lang').value==='bn-BD'
const L=(b,e)=>bn()?b:e
import {overview,goalPayment,afford,movement} from './planner.js'
import * as queue from './pending.js'
import {snapshot,backup,stableRead,preview} from './safety.js'
import {same} from './ledger.js'
import {recovered} from './idb.js'
import {restoreCopy,validateBackup} from './recovery.js'
import {detectIntent,correctDraft} from './intelligence.js'
import {tiles,picture,pulse,billCalendar} from './insights.js'
const art=(id)=>'<img class="illustration" alt="" src="./art/'+id+'.svg">'
const download=(text,mime,name)=>{
 if(window.HishabPhone)return window.HishabPhone.save(name,text)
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
let user,uid,pending=[],flushing=false,blocked=false,archived=[]
function showQueue(){
 const box=$('pending')
 box.hidden=!pending.length&&!archived.length
 box.innerHTML=(pending.length?pending.length+' changes on this device · '+(blocked?'Sync stopped. Review before continuing.':'Waiting for sync. Keep browser data.')+' '+btn('retry','Retry')+btn('savePending','Save pending JSON')+(blocked?' '+btn('keepServer','Keep server version'):''):'')+(archived.length?' '+btn('readArchive','Download archived changes'):'')
}
function visibleRows(){
 return (blocked?remote.transactions.slice():queue.project(remote.transactions,pending)).sort(cloud.sortRows)
}
async function flush(){
 if(!cloud||flushing||!navigator.onLine)return
 const id=uid,service=cloud
 flushing=true
 try{
  await queue.drain(id,service.commit)
  const latest=await service.read(id)
  if(id===uid){remote.transactions=latest.transactions;blocked=false}
 }catch(e){if(id===uid){blocked=true;toast(readableError(e))}}
 finally{
  flushing=false
  if(id===uid){
   pending=await queue.list(id)
   if(!pending.length)blocked=false
   showQueue()
   if(tx){tx=visibleRows();render()}
  }
 }
}
window.addEventListener('online',()=>{if(pending.length)flush()})
async function openAccount(service,id,profile){
 const data=await service.open(id,profile,DEFAULT_LOCAL_CATEGORIES)
 pending=await queue.list(id)
 archived=await getMeta('archive:'+id)||[]
 showQueue()
 stopWatch?.()
 cloud=service;remote=data;uid=id;user={...data.profile,id}
 sessionStorage.hishab='cloud'
 if(window.HishabPhone)localStorage.phoneCloud='yes'
 $('account').textContent='Sign out'
 $('mode').textContent='Cloud account · '+service.email()
 $('classic').hidden=true
 $('deviceCopy').hidden=false
 $('copyNote').textContent='Your local wallet stays on this device. Review before clearing browser data.'
 if(Object.hasOwn(data.profile,'deviceCopy_'+deviceId))$('copyNote').textContent='One-time copy completed. Later device changes stay local.'
 stopWatch=service.watch(uid,(key,val)=>{
 if(uid!==id)return;remote[key]=val; $('answer').textContent=''
 if(key==='profile'){Object.assign(user,val);plan=user.plan||blankPlan()}
 if(key==='categories')cats=val
 if(key==='transactions')tx=visibleRows()
 render()
 },()=>{$('mode').textContent='Sync stopped · Sign in again';toast('Could not sync. Please sign in again.')})
 if(pending.length)await flush()
}
function resetView(){
 lastDraft=null;recent=null;undo=null;filter='';page='Overview';$('toast').hidden=true;$('answer').textContent='';$('say').value=''
}
function guard(){
 if(cloud&&!navigator.onLine)throw Error('Reconnect before saving to your account.')
}
function signIn(register=false){
 modal(register?'Create account':'Sign in',`<p>Sync across devices. Local entries stay on this device. After sign-in, choose Review device copy to transfer them once.</p>${field('Email','email','','email','required autocomplete="email"')}${field('Password','password','','password','required minlength="8" autocomplete="'+(register?'new-password':'current-password')+'"')}<div class="row">${btn(register?'login':'register',register?'Sign in':'Create account')}${register?'':btn('reset','Reset password')}</div>`,async f=>{
 const service=await connect(),email=f.get('email').trim(),password=f.get('password')
 const id=await (register?service.register:service.login)(email,password)
 await openAccount(service,id,{name:'My Wallet',currency:'BDT',monthlySalary:0,overallBudget:0})
 plan=user.plan||blankPlan();resetView();if(window.HishabPhone)setTimeout(checkSalary,400)
 },register?'Create account':'Sign in')
}
$('account').onclick=async()=>{
 if(!cloud)return signIn()
 if(pending.length&&!confirm('Pending work stays on this device. Sign in to the same account to sync. Sign out?'))return
 stopWatch?.()
 $('view').textContent='Signing out…';$('answer').textContent='';$('toast').hidden=true;await cloud.logout()
 localStorage.removeItem('phoneCloud')
 sessionStorage.removeItem('hishab')
 location.reload()
}

user=await startLocalOnlySession();uid=user.id
const deviceId=uid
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
function modal(title,content,submit,label='Save',allowOffline=false){
 $('modal').innerHTML=`<div class="row"><h2>${esc(title)}</h2><button style="flex:none" data-a="close">✕</button></div><form id="edit">${content}<div class="row">${btn('close','Cancel')}${submit?`<button class="green">${label}</button>`:''}</div><p id="err" role="alert"></p></form>`
 $('edit').onsubmit=async e=>{e.preventDefault();if(!submit||e.target.dataset.busy)return;e.target.dataset.busy='1';const b=e.submitter;if(b)b.disabled=true;try{if(!allowOffline)guard();await submit(new FormData(e.target));$('modal').close();await reload()}catch(error){health.failedActions++;$('err').textContent=readableError(error)}finally{delete e.target.dataset.busy;if(b)b.disabled=false}}
 $('edit').addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open=true},true);$('modal').showModal();$('modal').scrollTop=0
}
async function reload(){const data=remote||await loadUserData(uid);cats=data.categories;tx=cloud?visibleRows():data.transactions;render()}
function range(i=$('period').selectedIndex){return tx.filter(t=>[t.date===today,t.date>=week&&t.date<=today,t.date.startsWith(month),t.date.startsWith(month.slice(0,4))][i])}
function timeline(list){
 return group(list,t=>t.date).map(([date,items])=>`<h3>${row(date===today?'Today':date===day(-1)?'Yesterday':date,items.length+' · '+money(sum(items))+' spent')}</h3>`+items.map(t=>btn('edit',`${picture(t)?art(picture(t)):'<i>'+esc(category(t.category_id)?.icon||'◌')+'</i>'}<span><span data-user>${esc(t.title)}</span><br><small>${esc(t.category_name)} · ${esc(wallet(t))}</small></span><b class="${t.type==='income'?'positive':''}">${t.type==='income'?'+':'−'}${money(t.amount)}</b>`,t.id,'row line')).join('')).join('')||'<p>No entries here yet.</p>'+btn('add','＋ Add transaction','','green')
}
const paths=[
'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
'M5 3h14v18l-3-2-4 2-4-2-3 2ZM9 8h6M9 12h4',
'M20 8V6H5a2 2 0 0 1 0-4h12v4M3 4v15q0 2 2 2h16V8H5M21 12h-6v5h6',
'M10 3a9 9 0 1 0 11 11H10ZM14 2v8h8a9 9 0 0 0-8-8Z',
'M3 3v18h18M7 16v-4m5 4V6m5 10V9',
'M3 5h18v14H3ZM3 6l9 7 9-7',
'M12 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8ZM5 21a7 7 0 0 1 14 0M19 5q5 4 0 7M5 5q-5 4 0 7',
'M4 8V4h4m8 0h4v4M4 16v4h4m8 0h4v-4M7 12h10M9 8h6M9 16h6']
function glyph(i){return `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[i]}"/></svg>`}
function purse(w){
 const [light,dark]=({Cash:['#29c8a0','#006451'],Bank:['#87aaff','#4147b1'],bKash:['#ff86b1','#bc155f'],Nagad:['#ffb14a','#c34411']})[w]||['#a8aab9','#53556b']
 return `<svg class="purse" viewBox="0 0 128 98" aria-hidden="true">
 <ellipse cx="65" cy="88" rx="48" ry="6" fill="${dark}" opacity=".14"/>
 <rect x="12" y="21" width="99" height="62" rx="12" fill="${dark}"/>
 <g transform="rotate(-14 63 33)"><rect x="31" y="9" width="68" height="44" rx="5" fill="#a6e9b7" stroke="#347b62" stroke-width="2"/><path d="M39 16h52v26H39Z" stroke="#55a67c" fill="none"/><circle cx="65" cy="28" r="11" fill="#52af80"/></g>
 <rect x="12" y="32" width="102" height="54" rx="11" fill="${light}"/><path d="M12 47q65 24 102-8v36q0 11-11 11H23q-11 0-11-11" fill="${dark}" opacity=".49"/>
 <rect x="81" y="46" width="39" height="25" rx="10" fill="${dark}"/><circle cx="94" cy="58" r="5" fill="#ffe292"/>
 <circle cx="35" cy="64" r="16" fill="#ffce55" stroke="#fff1b3" stroke-width="3"/><text x="35" y="71" text-anchor="middle" fill="#884a16" font-size="19" font-weight="bold">৳</text></svg>`
}
function walletPanel(w){
 const items=tx.filter(t=>wallet(t)===w)
 return `<details class="pocket card"><summary>${purse(w)}<div><span>${esc(w)}</span><strong>${money(walletBalance(items,plan.opening,w))}</strong></div><b>⌄</b></summary>
 <div class="actions">${btn('pocketOut','− Expense',w)}${btn('pocketIn','＋ Income',w)}</div>
 ${w==='Unassigned'?'':btn('opening','Opening balance',w,'line')}${items.length?timeline(items.slice(0,4))+btn('wallet','All entries →',w):''}</details>`
}
function allocation(rows,limit,example=false){
 const spent=example?4000:sum(rows),left=Math.max(0,limit-spent),base=Math.max(limit,spent)
 const parts=example?[[L('খরচ','Spent'),spent,[]]]:ranked(rows)
 const colors=['#7762d8','#f39938','#df5181','#2184cc','#cc6349','#56833f']
 if(left)parts.push([L('বাকি','Left'),left,null])
 let offset=0
 const pieces=[],keys=[]
 for(const [i,[name,value,items]] of parts.entries()){
  const pct=value/base*100,color=items?colors[i%colors.length]:'#14b592'
  const active=items&&!example
  const key=active?' data-a="budgetPart" data-v="'+esc(name)+'"':''
  pieces.push(`<circle ${key} cx="60" cy="60" r="46" fill="none" stroke="${color}" stroke-width="19" pathLength="100" stroke-dasharray="${pct} 100" stroke-dashoffset="-${offset}"/>`)
  offset+=pct
  const tag=active?'button':'div'
  keys.push(`<${tag} class="slice"${key}><i style="background:${color}"></i><span>${items?.length?esc(category(items[0].category_id)?.icon||'')+' ':''}<span>${esc(name)}</span><small>${money(value)}</small></span><b>${+pct.toFixed(1)}%</b></${tag}>`)
 }
 return `<div class="allocation"><div class="wheel"><svg viewBox="0 0 120 120">${pieces.join('')}</svg><div><small>${L('খরচ','Spent')}</small><strong>${money(spent)}</strong></div></div><div>${keys.join('')}</div></div>
 ${spent>limit?'<b style="color:#d55539">'+L('বাজেট ছাড়িয়েছে ','Over budget ')+money(spent-limit)+'</b> · '+L('শতাংশ মোট খরচের','Shares of spending'):L('মাসের বাজেট','Monthly budget')+' · '+money(limit)}`
}

function chart(a){
 const colors=['#18a879','#ffad5c','#8981df','#ef8095','#57aada','#c8ca50','#df8060','#388989','#efbd36','#997780'],total=sum(a),rows=ranked(a);let offset=0
 const rings=rows.map(([name,val],i)=>{const pct=100*val/total;let s=`<circle cx="60" cy="60" r="48" pathLength="100" fill="none" stroke="${colors[i%10]}" stroke-width="16" stroke-dasharray="${Math.max(.03,pct-(rows.length>1?Math.min(1,pct/4):0))} 100" stroke-dashoffset="-${offset}" data-a="cat" data-v="${esc(name)}"><title>${esc(name)} · ${money(val)}</title></circle>`;offset+=pct;return s}).join('')
 return card(`<h2>Spending breakdown</h2><div class="row"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="48" fill="none" stroke="var(--soft)" stroke-width="16"/>${rings}</svg><div class="center"><small>Spent</small><b>${money(total)}</b></div></div><div class="legend">${rows.map(([n,v,items],i)=>btn('cat',`<div class="dot" style="background:${colors[i%10]}"></div><span>${esc(category(items[0].category_id)?.icon)} ${esc(n.split(' &')[0])}</span><b>${Math.round(v/total*100)}%</b>`,n,'row line')).join('')||'<h2>Where does it go?</h2><small>Add a purchase to see your categories here.</small><br>'+btn('example','Try an example ↗')}</div></div>`)
}
function stats(){return overview(tx,today,user.overallBudget,plan.goals)}
function goalHint(goal){
 const p=goalPayment(goal,today)
 if(!p)return ''
 return '<br><small>'+esc(goal.due)+' · '+(p.overdue?'Past due · remaining ':'Set aside ')+money(p.amount)+(p.overdue?'':' / month')+'</small>'
}
function billsDue(){
 return (plan.bills||[]).filter(b=>b.paid!==month)
}
function plannerExtras(){
 const list=plan.bills||[]
 const alerts=billsDue().filter(b=>b.day<=now.getDate()+3)
 if(page!=='Plan')return alerts.length?'<p>'+btn('page',alerts.length+' bills due soon or overdue','Plan')+'</p>':''
 return '<p>'+btn('addBill','＋ Monthly bill')+' '+btn('projection','Forecast & what-if')+'</p>'+
 list.map((b,i)=>row(esc(b.name)+' · '+money(b.amount)+'<br><small>Due '+Math.min(b.day,new Date(now.getFullYear(),now.getMonth()+1,0).getDate())+' each month'+(b.used?'':' · Review unused subscription')+'</small>',btn('markBill',b.paid===month?'Paid ✓':'Mark paid',i)+btn('addBill','Edit',String(i)))).join('')
}
function guidance(){
 const info=stats()
 let text=info.daily===null?'Set a monthly limit to see your daily allowance.':
  (info.warning?info.warning+' · ':'')+money(info.daily)+' per day for '+info.left+' days including today'
 if(page==='Plan'){
  text+='<br>'+(info.suggested!==null?'Suggested budget '+money(info.suggested)+' · average of '+info.months+' recent months with expenses '+btn('suggest','Review'):'A budget estimate appears after a month with expenses.')
  text+='<br>'+btn('student','Student template')+' '+btn('afford','Can I afford this?')
 }
 return '<p>'+text+'</p>'+plannerExtras()
}
function budget(){
 const a=byMonth(month),cap=+user.overallBudget,{spent,remaining}=getSpendingSummary(a,cap)
 return `<h2>${row('Monthly budget',btn('budget',cap?'Edit':'Set budget ↗'))}</h2>${guidance()}`+(cap?allocation(a,cap):'<small>Set a spending limit for the month.</small>')+cats.filter(c=>c.type==='expense'&&c.monthly_budget).map(c=>{let n=sum(a.filter(t=>t.category_id===c.id)),p=Math.round(100*n/c.monthly_budget);return n&& (page==='Plan'||p>=80)?`<p>${row(esc(c.icon+' '+c.name),p+'% '+(p>=100?' · Limit reached':p>=80?' · Near limit':''))}${bar(n,c.monthly_budget)}</p>`:''}).join('')
}
function goals(){return `<h2>${row('Savings goals',btn('goal','＋ Goal'))}</h2>`+(plan.goals.map((g,i)=>btn('goal',row(esc(g.name),money(g.saved)+' / '+money(g.target))+bar(g.saved,g.target)+'<small>'+money(Math.max(0,g.target-g.saved))+' to go</small>'+goalHint(g),i,'line')).join('')||'<small>Track a target, like a new laptop.</small>')}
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
 const home=page==='Overview'
 for(const id of ['chips','prompt','aiMore','tiles'])$(id).hidden=!home
 $('heading').textContent=({Overview:'Home',Timeline:'History',Plan:'Budget',Trends:'Compare'})[page]||page
 const tabs=['Home','History','Wallets','Budget','Compare']
 Array.from($('nav').children).forEach((b,i)=>{b.innerHTML=glyph(i)+'<span>'+tabs[i]+'</span>';b.title=L(['হোম','লেনদেন','ওয়ালেট','বাজেট','তুলনা'][i],tabs[i]);b.setAttribute('aria-label',b.title)})
 const guides={
 Timeline:L('তারিখ ধরে আয় ও খরচ দেখুন। বদলাতে লেনদেনে চাপুন।','Tap an entry to edit it, or open Calendar to pick a day.'),
 Wallets:L('হিসাব শুরুর আগে কোথায় কত ছিল? শুরুর টাকা দিন। একই টাকা আবার আয় হিসেবে দেবেন না।','Set the money you started with in each wallet. Don’t count it again as income.'),
 Plan:L('মাসে কত খরচ করবেন ঠিক করুন। সঞ্চয়ের লক্ষ্য আলাদা করে রাখুন। এতে ওয়ালেট থেকে টাকা কাটবে না।','Set a monthly spending limit and track savings. These targets do not move money.'),
 Trends:L('সবুজ বার এই মাসের, বেগুনি গত মাসের। লম্বা বার মানে বেশি টাকা।','Green shows this month, purple shows last month. Longer bars mean larger amounts.')}
 $('start').innerHTML=home?'':'<p class="guide">'+guides[page]+'</p>'
 $('say').placeholder=L('যেমন, বাস ভাড়া ৫০','Try Coffee 90 or ask a question')
 $('mic').title=L('মুখে বলুন','Speak')
 $('mic').setAttribute('aria-label',$('mic').title)
 $('aiMore').querySelector('summary').textContent=L('সহকারী ও AI সেটিংস','Assistant & AI settings')
 $('chips').innerHTML=btn('receipt',L('▤ রসিদ','▤ Receipt'))+btn('notice',L('✉ মেসেজ','✉ SMS'))+btn('family',L('♧ পরিবার','♧ Family'))+
 btn('ask',L('আজ কত খরচ করেছি?','How much did I spend today?'))+btn('ask',L('গত সপ্তাহে সবচেয়ে বেশি খরচ কোথায়?','Top expense last week?'))+btn('ask',L('দুই মাসের তুলনা','Compare months'))
 Array.from($('chips').children).slice(0,3).forEach((b,i)=>{const title=b.textContent.slice(2);b.innerHTML=glyph([7,5,6][i]);b.title=title;b.setAttribute('aria-label',title)})
 $('chips').insertAdjacentHTML('afterbegin',btn('smartPaste','📋 Smart Paste · '+L('কপি করা SMS পড়ুন','Read copied SMS'),'','smartPaste'))
 if(window.HishabPhone?.settings)$('chips').insertAdjacentHTML('beforeend','<div class="creditSetup">'+btn('phoneSetup',L('টাকা আসার নোটিফিকেশন চালু করুন','Set up credit alerts'))+btn('phoneReview',L('বাকি প্রস্তাব','Pending alerts'))+'</div>')
 let html=''
 if(page==='Overview'){
 const hero=`<section class="hero card"><div class="row"><small>Available balance · All wallets</small>${btn('page','Wallets ↗','Wallets')}</div><div class="big">${money(balance)}</div><hr><div class="row"><div><small>↙ Income</small><b>${money(sum(a,'income'))}</b></div><div><small>↗ Expenses</small><b>${money(sum(a))}</b></div><div><small>Today · ${daily.length} entries</small><b>${money(sum(daily))}</b></div></div></section>`
 $('start').innerHTML=hero+'<div class="actions">'+btn('add',L('− খরচ যোগ করুন','− Add expense'))+btn('income',L('＋ আয় যোগ করুন','＋ Add income'))+'</div>'
 html=`<div class="grid">${chart(a)}${briefing()}</div><div class="grid">${card(row('<h2>Recent activity</h2>',btn('page','See all →','Timeline'))+timeline(a.slice(0,5)))}<div>${card(budget())}<br>${card(goals())}</div></div>`
 }
 if(page==='Timeline'){
 const list=filter?tx.filter(t=>t.date===filter):a
 html=card(row(btn('calendar','▦ Calendar'),btn('csv','↓ CSV'))+(filter?btn('clear',filter+' ✕'):'')+timeline(list))
 }
 if(page==='Wallets')html='<div class="pockets">'+walletList.map(walletPanel).join('')+'</div>'
 if(page==='Plan'){
 const recurring=group(m.filter(t=>t.type==='expense'),t=>norm(t.title)+' · '+money(t.amount)).filter(([k])=>last.some(t=>t.type==='expense'&&norm(t.title)+' · '+money(t.amount)===k)).map(([k])=>k)
 html=`<div class="grid">${card(budget())}<div>${card(goals())}<br>${card(row('<h2>Monthly repeats</h2>',btn('reminder','＋ Reminder'))+([...new Set([...plan.regular,...recurring])].map(k=>row(esc(k),btn('repeat',plan.regular.includes(k)?'✓ Tracked':'Track monthly?',k))).join('')||'<small>Matching expenses in consecutive months appear here.</small>'))}</div></div>`
 }
 if(page==='Trends'){
 const pairs=[['Income',sum(m,'income'),sum(last,'income')],['Expenses',sum(m),sum(last)],...[...new Set([...ranked(m),...ranked(last)].map(r=>r[0]))].map(k=>[k,...[m,last].map(x=>ranked(x).find(r=>r[0]===k)?.[1]||0)])]
 html=chart(m)+card(row('<h2>Monthly comparison</h2>',btn('csv','↓ This month'))+'<small>🟢 '+month+' · 🟣 '+prev+'</small>'+pairs.map(([k,x,y])=>`<p>${row(esc(k),money(x)+' / '+money(y)+' · '+movement(x,y))}${[x,y].map((n,i)=>`<div class="bar" style="background:${i?'#8981df':'#18a879'};width:${100*n/Math.max(1,x,y)}%"></div>`).join('')}</p>`).join('')+btn('print','Print / PDF'))
 }
 if(page==='Trends'&&!m.length&&!last.length)html=card(L('এই মাসে বা গত মাসে কোনো হিসাব নেই। আয় বা খরচ যোগ করলে এখানে তুলনা দেখবেন।','Add an entry for this or last month to see the comparison.')+btn('add','＋ Add transaction'))+html
 if(page==='Plan'&&!user.overallBudget)html=card('<small>'+L('উদাহরণ · আপনার হিসাব নয়','Example only')+'</small>'+allocation([],10000,true))+html
 $('view').innerHTML=html
 $('plus').hidden=home
 translate()
}
let editing,lastDraft=null,recent=null
function readableError(error){
 if(error?.code?.startsWith?.('auth/')){
  if(error.code==='auth/weak-password')return 'Choose a stronger password.'
  if(error.code==='auth/too-many-requests')return 'Please wait before trying again.'
  return 'Sign-in failed. Check your email, password and network, or reset your password.'
 }
 if(error?.code==='permission-denied')return 'Account or record validation failed. Nothing was saved.'
 if(error?.code||error instanceof TypeError)return 'Could not finish. Check your connection and try again.'
 return error.message
}
async function change(before,after,allow=true){
 const owner=uid
 if(cloud&&(blocked||flushing))throw Error('Review pending changes or wait for sync.')
 let queued=false
 try{
  if(cloud&&(!navigator.onLine||pending.length))queued=true
  else await (cloud||device).commit(owner,before,after)
 }catch(err){
  if(!cloud||!['unavailable','deadline-exceeded'].includes(err.code))throw err
  queued=true
 }
 if(queued){
  pending=await queue.enqueue(owner,before,after)
  showQueue()
 }
 if(owner!==uid)return
 recent=allow&&after.length===1?{owner,at:Date.now(),row:after[0]}:null
 lastDraft=null
 $('answer').textContent='';$('say').value=''
 if(cloud&&!queued){
   const ids=new Set([...before,...after].map(t=>t.id))
   remote.transactions=[...remote.transactions.filter(t=>!ids.has(t.id)),...after].sort(cloud.sortRows)
 }
 await reload()
 if(queued&&navigator.onLine)flush()
 if(allow)toast(queued?'Pending on this device':after.length?'Saved · '+after.length+' entries':'Entry removed',async()=>{
   if(owner!==uid)return
   try{await change(after,before,false)}catch(e){toast(e.message)}
 })
}
import {payment,receipt,scan} from './imports.js'
import {split,balances} from './family.js'
const later=fn=>setTimeout(fn,0)
function salaryOffer(d,native=false){
 const owner=uid
 const done=()=>{if(native){window.HishabPhone.dismiss(d.id);setTimeout(checkSalary,350)}}
 const salary=d.salary!==false
 const category=cats.find(c=>c.type==='income'&&c.name===(salary?'Salary':'Other Income'))
 if(!category){toast(L('আয়ের খাত খুঁজে পাওয়া যায়নি।','Income category unavailable.'));return}
 const id=native?'salary-'+d.id:crypto.randomUUID()
 if(tx.some(t=>t.id===id)){done();return}
 const op={id,at:new Date().toISOString()}
 modal(salary?L('বেতন যোগ করবেন?','Add salary?'):L('টাকা এসেছে। যোগ করবেন?','Add this credit?'),`<h2>${money(+d.amount)} · ${salary?L("বেতন","Salary"):L("অন্যান্য আয়","Other Income")}</h2><p>${esc(d.date)} · ${esc(d.wallet)} ${d.party?' · '+esc(d.party):''}</p>
 <p>${cloud?esc(cloud.email()):"This device only"}</p><p>${L("এই টাকা আয়ে যোগ করতে চান?","Add this amount to income?")}</p>${btn('declineSalary',L('না','No'))}`,async()=>{
  if(owner!==uid)throw Error('Account changed.')
  if(tx.some(t=>t.date===d.date&&t.category_id===category.id&&t.amount===+d.amount)&&!confirm(L('একই রকম আয় আছে। আবার যোগ করবেন?','Similar income found. Add another?')))throw Error('Not added.')
  await change([],[prepareEntry(uid,{...d,title:salary?'Salary':'Money received'},category,null,op,salary?'salary':'sms')])
  done()
 },L('হ্যাঁ','Yes'),true)
 $('edit').querySelector('[data-a="declineSalary"]').onclick=()=>{done();$('modal').close();toast('Not added.')}
}
function bankOffer(d){
 const account=uid,id='bank-'+d.id
 if(tx.some(t=>t.id===id)){return}
 const income=['credit','salary'].includes(d.kind)
 const label=({credit:L('টাকা এসেছে','Money received'),salary:L('বেতন এসেছে','Salary received'),withdraw:L('টাকা তোলা হয়েছে','Withdrawal'),purchase:L('কেনাকাটা','Purchase'),debit:L('টাকা কেটেছে','Debit')})[d.kind]
 const preferred=({salary:'Salary',credit:'Other Income',purchase:'Shopping',withdraw:'Other Expense',debit:'Other Expense'})[d.kind]
 const choices=cats.filter(c=>c.type===(income?'income':'expense'))
 const op={id,at:new Date().toISOString()}
 modal(label,`<div style="text-align:center"><small>${esc(d.sender)} · ${esc(d.date)}</small><h2 style="font-size:30px">${income?'↙ +':'↗ −'}${money(+d.amount)}</h2>
 <p>${income?L('আয় হিসেবে যোগ করবেন?','Add to income?'):L('খরচ হিসেবে যোগ করবেন?','Add to expenses?')}</p>
 ${d.kind==='withdraw'?L('নিজের হাতে নগদ নিলে খরচ নয়। সে ক্ষেত্রে না চাপুন।','If you kept the cash, choose No to avoid counting it as spending.') :''}
 <p>${cloud?esc(cloud.email()):L('শুধু এই ফোনে','This phone only')}</p></div>
 <label>Category<select name="cat" required>${choices.map(c=>opt(c.id,c.name,c.name===preferred)).join('')}</select></label>
 <label>Wallet<select name="wallet">${wallets.map(w=>opt(w,w,w===d.wallet)).join('')}</select></label>
 <p>${L('ব্যাংকের অঙ্ক মিলিয়ে নিন।','Verify the amount with your bank.')}</p>
 ${btn('ignoreBank',L('না','No'))}`,async f=>{
  if(uid!==account)throw Error('Account changed.')
  const cat=choices.find(c=>c.id===f.get('cat'))
  if(!cat)throw Error('Choose a category')
  if(tx.some(t=>t.date===d.date&&t.amount===+d.amount&&t.type===cat.type)&&!confirm(L('একই অঙ্কের হিসাব আছে। আবার যোগ করবেন?','Similar amount already recorded. Add another?')))throw Error('Not added.')
  await change([],[prepareEntry(uid,{date:d.date,wallet:f.get('wallet'),amount:d.amount,title:d.kind==='withdraw'?'Withdrawal':cat.name},cat,null,op,'sms')])
 },L('হ্যাঁ','Yes'),true)
 $('edit').elements.cat.value=choices.find(c=>c.name===preferred)?.id||''
 const no=$('edit').querySelector('[data-a=ignoreBank]')
 no.onclick=()=>{if($('edit').dataset.busy)return;$('modal').close()}
 const cancel=$('edit').querySelector('[data-a=close]')
 cancel.hidden=true
 cancel.before(no)
}

let pasteBusy=false
async function smartPaste(){
 if(pasteBusy||$('modal').open||!tx||(!cloud&&sessionStorage.hishab==='cloud'))return
 const owner=uid
 pasteBusy=true
 try{
  const raw=window.HishabPhone?.pastePayment?window.HishabPhone.pastePayment():await navigator.clipboard.readText()
  if(uid!==owner||$('modal').open)return
  if(!raw?.trim())throw Error('Empty')
  reviewMessage(raw,true)
 }catch{
  if(owner!==uid||$('modal').open)return
  modal('Smart Paste',L('কপি করা SMS পাওয়া যায়নি। নিচে চেপে ধরে Paste করুন। পিন বা ওটিপি দেবেন না।','Clipboard unavailable. Paste one payment SMS below. Never paste PINs or codes.')+'<textarea autocomplete="off" name="notice" rows="3" maxlength="2000" required></textarea>',f=>{
   const text=f.get('notice')
   later(()=>{if(owner===uid&&!$('modal').open)reviewMessage(text,true)})
  },L('দেখুন','Review'),true)
  const field=$('edit').elements.notice
  field.onpaste=e=>{
   const text=e.clipboardData?.getData('text/plain')
   if(!text)return
   e.preventDefault();$('modal').close()
   if(owner===uid)reviewMessage(text,true)
  }
  field.focus()
 }finally{pasteBusy=false}
}

function receiveShare(){
 if(!window.HishabPhone?.takeShare||$('modal').open||recovered||!tx||(!cloud&&sessionStorage.hishab==='cloud'))return
 const raw=window.HishabPhone.takeShare()
 if(!raw)return
 reviewMessage(raw,false)
}
function reviewMessage(raw,pasted){
 try{
  if(raw.length>2000)throw Error()
  const proposal=sharedPayment(raw,iso(new Date()))
  bankOffer({...proposal,id:crypto.randomUUID(),sender:pasted?'Smart Paste':L('শেয়ার করা মেসেজ','Shared message')})
 }catch{
  modal(L('হিসাব যোগ হয়নি','Nothing added'),L('একটি সম্পন্ন লেনদেনের মেসেজ শেয়ার করুন। অঙ্ক ও আয় বা খরচ স্পষ্ট থাকতে হবে। পিন বা ওটিপি শেয়ার করবেন না।','Share one completed transaction with a clear amount and direction. Never share PINs or verification codes.'))
 }
}
function checkSalary(manual=false){
 if(!window.HishabPhone?.next||(!cloud&&sessionStorage.hishab==='cloud')||recovered||!tx||$('modal').open)return
 const raw=window.HishabPhone.next()
 if(raw)salaryOffer(JSON.parse(raw),true);else if(manual===true)toast(L('কোনো প্রস্তাব বাকি নেই','No pending alerts'))
}
function receiptDialog(){
 modal('Scan a receipt',`<p>Read on this device. No photo upload.</p>
 <label>Receipt photo<input type="file" accept="image/jpeg,image/png,image/webp" name="photo"></label>
 <label>Language<select name="language"><option value="eng">English</option><option value="ben+eng">বাংলা + English</option></select></label>
 ${btn('readPhoto','Scan photo')} ${btn('samplePhoto','Try sample')}<p id="scanState" role="status"></p>
 <label>Check the text or paste it here<textarea name="receipt" rows="7" required placeholder="Cafe&#10;Coffee 120&#10;Total 120"></textarea></label>`,f=>{
  const bill=receipt(f.get('receipt'),today)
  const cat=predict(bill.items.join(' ')+' '+bill.title,cats,tx)
  later(()=>review([{title:bill.title,amount:bill.amount,date:bill.date,wallet:'Cash',category_id:cat?.type==='expense'?cat.id:'',receiptItems:bill.items}],'receipt'))
 },'Review total',true)
 const form=$('edit'),b=form.querySelector('[data-a="readPhoto"]'),state=$('scanState')
 const sample=form.querySelector('[data-a="samplePhoto"]')
 sample.onclick=()=>read(true)
 b.onclick=()=>read(false)
 async function read(example){
  if(b.disabled)return
  b.disabled=true;sample.disabled=true;form.querySelector('[type="submit"]')?.setAttribute('disabled','')
  state.textContent='Starting scanner…'
  try{
   let file=form.elements.photo.files[0]
   if(example){
    const c=document.createElement('canvas');c.width=720;c.height=420
    const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,720,420);ctx.fillStyle='black';ctx.font='38px monospace'
    ;['Campus Cafe','Coffee       120','Sandwich     180','TOTAL        300'].forEach((v,i)=>ctx.fillText(v,60,80+i*85))
    file=await new Promise(ok=>c.toBlob(ok,'image/png'))
   }
   const text=await scan(file,form.elements.language.value,s=>state.textContent=s)
   form.elements.receipt.value=text
   state.textContent=text.trim()?'Check every line and the total before saving.':'No text found. Try a clearer photo.'
  }catch{state.textContent='Could not scan. Try a clear JPG or paste the text.'}
  finally{b.disabled=false;sample.disabled=false;form.querySelector('[type="submit"]')?.removeAttribute('disabled')}
 }
}
function smsDialog(){
 modal('Import SMS',`<p>Paste a completed payment. Remove account numbers and codes. Only reviewed fields are saved.</p>
 <textarea aria-label="Payment SMS" name="notice" rows="5" maxlength="1000" required placeholder="Salary credited BDT 25,000 on 19/12/2026"></textarea>
 ${window.HishabPhone?.settings?btn('phoneSetup','Credit alerts')+btn('phoneReview','Pending alerts'):L('কাউকে পিন বা ওটিপি দেবেন না।','Never paste a PIN or OTP.')}`,f=>{
  const d=payment(f.get('notice'),today)
  $('edit').elements.notice.value=''
  const cat=d.income?cats.find(c=>c.name==='Other Income'):predict(d.title,cats,tx)
  later(()=>d.income?salaryOffer(d):review([{...d,category_id:cat?.type===(d.income?'income':'expense')?cat.id:''}],'sms'))
 },'Review SMS',true)
}
let shownFamily=null
const groupKey=()=> 'group-'+uid
async function familyDialog(){
 const account=uid,groupId=cloud?localStorage.getItem(groupKey()):null
 const identity=cloud?'<p>Your UID · <code>'+esc(uid)+'</code></p>':'<p>Device only · split costs without changing your personal wallet.</p>'
 const join=cloud?btn('openGroup','Open by ID'):''
 let group=plan.family
 if(cloud)group=groupId?await cloud.family.read(groupId):null
 if(account!==uid)return
 if(!group){
  modal('Family Wallet',identity+field('Group name','group','','text','required maxlength="60"')+field('Your name','person','','text','required maxlength="32"')+join,async f=>{
   const title=f.get('group').trim(),name=f.get('person').trim()
   if(!title||!name)throw Error('Enter both names.')
   if(cloud)localStorage.setItem(groupKey(),await cloud.family.create(title,name))
   else await persist(plan,{...plan,family:{title,members:{me:name},entries:[]}})
   later(showFamily)
  },'Create family')
  return
 }
 shownFamily={group,groupId,account,before:plan}
 const owner=!cloud||group.owner===uid
 const label=id=>esc(group.members[id]||'Former member')
 const entries=group.entries.map(e=>row(esc(e.title)+'<br><small>'+esc(e.date)+' · '+label(e.payer)+' paid · '+e.people.length+' people</small>',money(e.cents/100))).join('')
 modal(group.title,identity+(cloud?'<p>Group ID · <code>'+esc(groupId)+'</code></p>'+join+btn('family','Refresh'):'')+
 (owner?btn('addPerson','＋ Member'):'')+btn('shareBill','Split expense')+btn('familyFile','Export group')+
 '<h3>Who owes what</h3>'+balances(group.entries,group.members).map(({id,cents})=>row(label(id)+(cloud&&owner&&id!==uid&&group.members[id]?btn('removePerson','Remove',id):''),cents?(cents>0?'Gets ':'Owes ')+money(Math.abs(cents)/100):'Settled')).join('')+
 '<h3>Shared expenses</h3>'+(entries||'<p>Add a bill to split equally among current members.</p>'))
}
async function showFamily(){
 try{await familyDialog()}catch{modal('Family unavailable','<p>Check your connection and membership.</p>'+btn('openGroup','Open by ID')+btn('clearGroup','Forget ID'))}
}
function manageFamily(a,v){
 if(a==='clearGroup'){localStorage.removeItem(groupKey());return showFamily()}
 if(a==='openGroup')return modal('Open a family','<p>Ask the owner to add your UID first. '+esc(uid)+'</p>'+field('Group ID','group','','text','required'),async f=>{
  const key=f.get('group').trim()
  await cloud.family.read(key);localStorage.setItem(groupKey(),key);later(showFamily)
 },'Open')
 const {group,groupId,account,before}=shownFamily
 if(account!==uid)return
 if(a==='familyFile')return download(JSON.stringify(group,null,2),'application/json','Family.json')
 if(a==='removePerson')return modal('Remove member?',esc(group.members[v])+' will lose access. Existing splits remain.',async()=>{
  await cloud.family.member(groupId,v,null);later(showFamily)
 },'Remove access')
 if(a==='addPerson')return modal('Add member',field('Name','name','','text','required maxlength="32"')+(cloud?field('Their account UID','person','','text','required')+'<p>This UID will see the whole group history. Verify it first.</p>':''),async f=>{
  const name=f.get('name').trim()
  if(!name||Object.values(group.members).includes(name))throw Error('Choose a unique name.')
  if(cloud)await cloud.family.member(groupId,f.get('person').trim(),name)
  else await persist(before,{...before,family:{...group,members:{...group.members,[crypto.randomUUID()]:name}}})
  later(showFamily)
 },'Add member')
 const people=Object.entries(group.members)
 if(people.length<2)return toast('Add another member first.')
 const key=crypto.randomUUID()
 modal('Split equally',field('Expense','title','','text','required maxlength="80"')+field('Total','total','','number','required')+(cloud?'<p>Paid by you</p>':'<label>Paid by<select name="payer">'+people.map(([id,name])=>opt(id,name)).join('')+'</select></label>')+'<p>Shared with '+people.map(([,n])=>esc(n)).join(', ')+'. This does not change personal balances.</p>',async f=>{
  const title=f.get('title'),amount=f.get('total')
  if(cloud)await cloud.family.spend(groupId,group,title,amount,today,key)
  else{
   const entry=split(title,amount,f.get('payer'),group.members,today,key)
   await persist(before,{...before,family:{...group,entries:[entry,...group.entries]}})
  }
  later(showFamily)
 },'Confirm split')
}

function review(items,source='manual'){
 if(!items[0]?.id)lastDraft={items,source,owner:uid,at:Date.now()}
 const owner=uid
 const operations=items.map(()=>({id:crypto.randomUUID(),at:new Date().toISOString()}))
 editing=items.find(t=>t.id)

 modal(items[0]?.id?'Edit transaction':'Review before saving',items.map((t,i)=>`<details ${!t.category_id||!t.amount||!t.title||items.length===1?'open':''}><summary>${esc(t.title||'Description needed')} · ${esc(category(t.category_id)?.name||'Choose category')} · ${t.amount?money(+t.amount):'Enter amount'} ✎</summary><fieldset><legend>${i+1} ${!t.amount?'· How much?':!t.category_id?'· Choose a category':''}</legend><div class="row">${field('Description','title',t.title,'text','required maxlength="100"')}${field('Amount','amount',t.amount,'number','required')}</div><div class="row"><label>Category<select required name="cat"><option value="">Choose…</option>${cats.map(c=>opt(c.id,(c.type==='income'?'+ ':'− ')+c.name,t.category_id)).join('')}</select></label><label>Wallet<select name="wallet">${[...wallets,...(t.id&&!t.wallet?['Unassigned']:[])].map(w=>opt(w,w,t.id?wallet(t):t.wallet)).join('')}</select></label></div>${field('Date','date',t.date,'date','required')}${t.receiptItems?.length||t.note?'<label>Items / notes<textarea name="detailsNote" rows="4">'+esc(t.receiptItems?.join('\n')||t.note)+'</textarea></label>':''}${t.id?btn('delete','Delete entry',t.id):''}</fieldset></details>`).join(''),async f=>{
 if(owner!==uid)throw Error('Account changed. Reopen this entry.')
 const rows=items.map((t,i)=>{
   const val=k=>f.getAll(k)[i]
   const prepared=prepareEntry(uid,{title:val('title'),amount:val('amount'),wallet:val('wallet'),date:val('date')},
     category(val('cat')),t.id?t:null,operations[i],source)
   const note=$('edit').querySelectorAll('fieldset')[i].querySelector('textarea')
   if(note)prepared.note=note.value
   return prepared
 })
 const matches=(a,b)=>a.id!==b.id&&a.type===b.type&&a.date===b.date&&a.amount===b.amount&&norm(a.title)===norm(b.title)&&wallet(a)===wallet(b)
 if(rows.some((r,i)=>!items[i].id&&(tx.some(x=>matches(r,x))||rows.slice(0,i).some(x=>matches(r,x))))&&!confirm('A similar entry exists. Save another copy?'))throw Error('Check this possible duplicate.')
 await change(items.filter(t=>t.id),rows)
 },items.length>1?'Confirm all':'Confirm',true)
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
 if(!tx||!cats)return toast('Wait for the wallet to load.')
 const text=norm(s)
 if(/\b(otp|pin|password)\b|ওটিপি|পাসওয়ার্ড/i.test(text)){
  $('say').value='';toast('Do not enter passwords or codes.');return
 }
 if(/(daily (budget|limit)|how much can i spend today|আজ কত খরচ করতে পারি|আজ কত টাকা খরচ করতে পারি)/i.test(text)){
  const n=stats().daily
  $('answer').innerHTML=esc(n===null?'Set a monthly limit in Plan.':'Daily allowance · '+money(n))+btn('dismiss','✕');return
 }
 const question=text.match(/\d+(?:\.\d+)?/g)
 if(/can i afford|কিনতে পারব|কিনতে পারবো/.test(text)&&question?.length===1){
  document.querySelector('[data-a="page"][data-v="Plan"]').click()
  document.querySelector('[data-a="afford"]').click()
  $('edit').elements.price.value=question[0]
  $('edit').oninput()
  return
 }
 if(/^(?:না[, ]+)?(?:ওটা|সেটা|আগেরটা)\s+(?:আসলে\s+)?\d+(?:\.\d+)?\s*(?:টাকা)?\s*ছিল[।.!]?$|^no,? (?:it|that) was (?:actually )?\d+(?:\.\d+)?[.!]?$/i.test(text.trim())){
  const amount=question?.[0]
  if(lastDraft?.owner===uid&&Date.now()-lastDraft.at<300000){
   if(lastDraft.items.length!==1)return toast('Select the exact entry to edit.')
   review([{...lastDraft.items[0],amount}],lastDraft.source);return
  }
  const old=recent?.row
  if(!old||recent.owner!==uid||Date.now()-recent.at>300000||!same(tx.find(r=>r.id===old.id),old))return toast('Select the entry in Timeline to edit safely.')
  modal('Confirm correction',row(esc(old.title),esc(old.date)+' · '+esc(wallet(old)))+row('Amount',money(old.amount)+' → '+money(amount)),async()=>{
   if(uid!==owner||!same(tx.find(r=>r.id===old.id),old))throw Error('Entry changed. Open it again.')
   const next=prepareEntry(uid,{...old,amount,wallet:wallet(old)},category(old.category_id),old,{id:crypto.randomUUID(),at:new Date().toISOString()})
   await change([old],[next])
  },'Confirm update',true)
  return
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
 if(source==='voice'&&/খরচ/.test(s))for(const item of items)if(!item.category_id)item.category_id=cats.find(c=>c.name==='Other Expense')?.id||''
 if(items.length){
  const suggestions=classify(items,cats,ai)
  review(suggestions,source)
  if(source==='voice'||items.some(i=>!i.amount&&/খরচ/.test(s))){
   const note=document.createElement('p')
   note.textContent=(source==='voice'?L('যা শুনেছি: ','Heard: ')+s+' · ':'')+(items.some(i=>!i.amount)?L('কত টাকা খরচ হয়েছে? নিচে অঙ্কটি লিখুন।','How much? Enter the missing amount below.'):L('অঙ্কটি মিলিয়ে নিন।','Check the amount.'))
   $('edit').prepend(note)
   const missing=Array.from($('edit').querySelectorAll('input[name=amount]')).find(el=>!el.value)
   if(missing)missing.focus()
  }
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
case 'keepServer':
 if(cloud&&blocked&&!flushing&&pending.length&&confirm('Stop retrying ALL pending changes? Keep server records and archive these changes on this device for manual review.')){
  try{
   archived=await queue.archive(uid,pending)
   pending=[];blocked=false;showQueue();await reload()
  }catch(e){toast(readableError(e))}
 }
 break
case 'readArchive':
 if(cloud&&archived.length&&confirm('Export unencrypted archived changes for manual review?'))download(JSON.stringify({format:'archived-review',archived}),'application/json','Hishab-archive.json')
 break
case 'retry':if(navigator.onLine)await flush();else toast('Reconnect to sync.');break
case 'savePending':
 if(cloud&&pending.length&&confirm('Download unencrypted pending changes for manual review?'))download(JSON.stringify({format:'pending-review',pending}),'application/json','Hishab-pending.json')
 break
case 'deviceCopy':{
 if(pending.length)return toast('Sync pending changes first.')
 if(!cloud||recovered)return
 const account=uid,service=cloud
 try{
  guard()
  const local=await snapshot(deviceId)
  const remoteData=await service.read(account)
  if(account!==uid||service!==cloud||$('modal').open)return
  const proposal=preview(local,remoteData,account)
  if(proposal.done){
   modal('Already copied','<p>This account already received a one-time copy. New device changes are separate. Sign out to access the original.</p>')
   return
  }
  const changes=Object.keys(proposal.patch).filter(k=>k!==proposal.marker&&k!=="lastCopyKey")
  modal('Copy device wallet once',
   '<p>Only continue if this device wallet is yours. Copy to <b>'+esc(service.email())+'</b>?</p>'+
   '<p>'+proposal.transactions.length+' transactions · '+proposal.categories.length+' new categories</p>'+
   '<p>Income '+money(sum(local.transactions,'income'))+' · Expenses '+money(sum(local.transactions))+'</p>'+
   (changes.length?'<p>Fill empty account settings · '+esc(changes.join(', '))+'</p>':'')+
   (proposal.keep.length?'<p>Keep current cloud values · '+esc(proposal.keep.join(', '))+'</p>':'')+
   '<p>Account identity and existing records stay unchanged. Keep the original on this device. Later local changes will not sync.</p>'+
   '<label><input type="checkbox" required name="mine"> I own both wallets and checked the destination.</label>',async f=>{
    if(!f.get('mine')||uid!==account||service!==cloud)throw Error('Review the destination account again.')
    const fresh=await snapshot(deviceId)
    if(!same(fresh,local)||!same(remoteData,await service.read(account)))throw Error('Wallet changed. Cancel and review again.')
    const copied=await service.migrate(proposal)
    $('copyNote').textContent='One-time copy completed. Later device changes stay local.'
    toast(copied?'Copied. The device wallet is unchanged.':'Already copied.')
   },'Copy to account')
 }catch(error){toast(readableError(error))}
 break
}
case 'privacy':
 modal('Privacy & help','<p>Hishab 2.9 · '+(navigator.onLine?'Online':'Offline')+' · '+(cloud?'Cloud wallet':'Device wallet')+'</p>'+ (sessionStorage.hishabLastIssue?'<small>'+esc(sessionStorage.hishabLastIssue)+'</small>':'')+'<p>Device mode stores records in this browser. After sign-in, use Review device copy to copy your own device wallet once. Sign out to access the original. Accounts sync with Firebase. These wallets are separate.</p><p>Optional Gemini Nano runs locally for English commands in supported desktop browsers. Enable for this tab only. The model may require a large download. Bengali uses the local parser. Only your command goes into the model. Totals are computed from your records. Categories and question types are estimated on this device. Check the amount and category before saving. Your browser may send voice to its speech provider.</p><p>Export JSON saves an unencrypted file. Restore copy opens a separate local wallet. Bookmark that copy to return to it.</p>'+btn('revoke','Ask again before voice entry')+btn('health','App health')+btn('feedback','Save feedback file'))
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
case 'receipt':receiptDialog();break
case 'smartPaste':await smartPaste();break
case 'notice':smsDialog();break
case 'phoneSetup':$('modal').close();window.HishabPhone?.settings();break
case 'phoneReview':$('modal').close();checkSalary(true);break
case 'family':await showFamily();break
case 'clearGroup':case 'openGroup':case 'addPerson':case 'shareBill':case 'familyFile':case 'removePerson':manageFamily(a,v);break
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
 if(!file||!file.size)throw Error('Select a non-empty Hishab JSON backup.')
 if(file.size>12000000&&!confirm('Large file. Restore only a trusted export if you have enough free memory. Continue?'))return
 let data
 try{data=validateBackup(JSON.parse((await file.text()).replace(/^\uFEFF/,'')))}catch{throw Error('Invalid backup. No changes made.')}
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
 case 'budgetPart':{const group=ranked(byMonth(month)).find(r=>r[0]===v);if(group)modal(v,timeline(group[2]));break}
 case 'pocketOut':case 'pocketIn':review([{date:today,wallet:v==='Unassigned'?'Cash':v,category_id:a==='pocketIn'?cats.find(c=>c.type==='income')?.id:''}]);break
 case 'cat':modal(v,timeline(ranked(page==='Trends'?byMonth(month):range()).find(r=>r[0]===v)[2]));break
 case 'wallet':modal(v,purse(v)+timeline(tx.filter(t=>wallet(t)===v)));break
 case 'edit':review([tx.find(t=>t.id===v)]);break
 case 'add':case 'income':review([{date:today,category_id:a==='income'?cats.find(c=>c.type==='income')?.id:''}]);break
 case 'delete':if(editing?.id===v&&confirm('Delete this transaction?')){
   try{await change([editing],[]);$('modal').close()}catch(e){$('err').textContent=readableError(e)}
 }break
 case 'undo':clearTimeout(timer);$('toast').hidden=true;await undo?.();break
 case 'addBill':{
 const before=plan,bills=(before.bills||[]).slice(),i=v===''?bills.length:+v,b=bills[i]||{}
 modal('Monthly bill',field('Name','name',b.name,'text','required maxlength="60"')+field('Amount','amount',b.amount,'number','required')+field('Due day (1–31)','day',b.day||1,'number','required max="31"')+'<label><input type="checkbox" name="used" '+(b.used===false?'':'checked')+'> Still using this service</label><p>Tracking a bill does not post a transaction.</p>',async f=>{
  const day=+f.get('day'),amount=minor(f.get('amount'))/100,name=f.get('name').trim()
  if(!name||!amount||!Number.isInteger(day)||day<1||day>31)throw Error('Check the name, amount and day.')
  bills[i]={...b,name,amount,day,used:!!f.get('used')}
  await persist(before,{...before,bills})
 })
 break
}
case 'markBill':{
 const before=plan,bills=before.bills.slice(),b=bills[v]
 try{bills[v]={...b,paid:b.paid===month?'':month};await persist(before,{...before,bills});render()}catch(e){toast(readableError(e))}
 break
}
case 'projection':{
 const info=stats(),avg=info.spent/now.getDate(),available=walletBalance(tx,plan.opening),future=info.left-1
 const spent=info.spent+avg*future,inc=sum(byMonth(month),'income'),cap=user.overallBudget
 const score=inc&&cap?Math.round(50*Math.min(1,cap/Math.max(spent,1))+50*Math.max(0,Math.min(1,(inc-spent)/(inc*.2)))):null
 modal('Forecast & what-if',row('Month-end spending',money(spent))+row('Estimated balance',money(available-avg*future))+row('Budget & savings score',score===null?'Set budget and record income':score+'/100')+'<p>Uses this month’s daily average, no future income. Half the score is budget coverage, half is progress toward a 20% saving rate. A planning example only.</p>'+field('Spend less each day','cut',100,'number')+'<p id="whatIf"></p>')
 const form=$('edit')
 form.oninput=()=>{$('whatIf').textContent='Over '+future+' days you could keep '+money(Math.min(avg,Math.max(0,+form.elements.cut.value||0))*future)+' more.'}
 form.oninput();break
}
case 'afford':{
 const info=stats(),available=walletBalance(tx,plan.opening)
 modal('Can I afford this?',row('Balance',money(available))+row('Budget left',info.remaining===null?'No limit set':money(info.remaining))+row('Monthly goal reserve',money(info.goalReserve))+
 field('Purchase price','price','','number','required')+field('Bills still due this month','bills',billsDue().reduce((n,b)=>n+minor(b.amount),0)/100,'number','required')+
 '<p>Include unpaid bills only. Dated goals reserve one full monthly payment. Future income and other costs are excluded.</p><p id="estimate" role="status"></p>')
 const form=$('edit')
 form.oninput=()=>{
  const {price,bills}=form.elements
  const out=$('estimate')
  try{
   const result=afford(info,available,price.value,bills.value)
   out.textContent=minor(price.value)>0?(result.fits?'Fits these limits · '+money(result.after)+' left · '+money(result.daily)+' per day':'Short by '+money(-result.after)+' after bills or goal reserves'):'Enter a price.'
  }catch{out.textContent='Enter non-negative amounts.'}
 }
 break
}
case 'suggest':
case 'student':
case 'budget':{const previous={...user},original=cats.slice();modal('Monthly limits',field('Total budget','cap',user.overallBudget,'number')+cats.filter(c=>c.type==='expense').map(c=>field(c.name,c.id,c.monthly_budget,'number')).join(''),async f=>{
 const change=budgetChanges(previous,original,f)
 await (cloud||device).saveBudget(uid,change)
 if(change.cap!==change.was)user.overallBudget=change.cap
 if(remote)remote.categories=remote.categories.map(c=>{
  const patch=change.updates.find(p=>p.id===c.id)
  return patch?{...c,monthly_budget:patch.amount}:c
 })
 });
 if(a==='suggest')$('edit').elements.cap.value=stats().suggested
 if(a==='student'){
  const form=$('edit'),cap=form.elements.cap
  const parts=[['Education',40],['Food',30],['Transport',15],['Shopping',10],['Other Expense',5]]
  const groups=parts.map(([key,pct])=>[cats.find(c=>c.type==='expense'&&c.name.startsWith(key)),pct])
  const hint=document.createElement('p')
  hint.textContent='Tuition & semester fees 40% · Food 30% · Transport 15% · Shopping 10% · Other 5%. Other limits stay unchanged. Review before saving.'
  form.prepend(hint)
  cap.value=user.overallBudget||stats().suggested||''
  const fill=()=>{if(cap.valueAsNumber>0)for(const [c,pct] of groups)if(c)form.elements.namedItem(c.id).value=Math.floor(cap.valueAsNumber*pct)/100}
  cap.oninput=fill;fill()
 }
 break}
 case 'opening':{const before=plan;modal(v,field('Opening balance','balance',plan.opening[v]||0,'number','required'),async f=>{await persist(before,{...before,opening:{...before.opening,[v]:minor(f.get('balance'))/100}})});break}
 case 'goal':{
 const before=plan,g=before.goals[v]||{}
 modal('Savings goal',field('Name','name',g.name,'text','required')+field('Target','target',g.target,'number','required')+field('Already saved','saved',g.saved||0,'number','required')+field('Target date (optional)','due',g.due||'','date'),async f=>{
 if(+f.get('target')<=0)throw Error('Choose a positive target')
 const name=f.get('name').trim()
 if(!name)throw Error('Name your goal.')
 const goals=before.goals.slice()
 goals[v===''?goals.length:+v]={...g,name,due:f.get('due')||'',target:minor(f.get('target'))/100,saved:minor(f.get('saved'))/100}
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
 if(cloud&&pending.length&&!confirm('This backup includes server records only. Save pending JSON separately. Continue?'))return
 if(!uid||!tx||!cats||(!recovered&&!cloud&&sessionStorage.hishab==='cloud'))return toast('Wait for the wallet to load.')
 if(!confirm('Download an unencrypted JSON copy of this wallet? Store it privately.'))return
 try{
   const owner=uid,service=cloud
   const data=service?await stableRead(()=>service.read(owner)):await snapshot(owner)
   if(owner!==uid||service!==cloud)throw Error('Account changed. Export again.')
   const mode=service?'cloud':'device'
   const raw=backup(data,mode)
   if(window.HishabPhone)return window.HishabPhone.save('Hishab-'+today+'.json',raw)
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
   link.download='Hishab-'+mode+'-'+today+'.json';link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 }catch(e){toast('Export failed. '+readableError(e))}
 break
}
 case 'csv':{
 const items=page==='Trends'?byMonth(month):filter?tx.filter(t=>t.date===filter):range()
 const lines=[['Date','Description','Amount','Type','Category','Wallet'],...items.map(t=>[t.date,t.title,t.amount,t.type,t.category_name,wallet(t)])]
 download('\ufeff'+lines.map(r=>r.map(x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv','Hishab-'+today+'.csv');break}
 case 'voice':case 'text':$('modal').close();page='Overview';render();$('say').focus();if(a==='voice')$('mic').click();break
 }
})
$('plus').onclick=()=>modal('Quick entry',['add','income','voice','text'].map((k,i)=>btn(k,['− Expense','＋ Income','Voice entry','Type or ask'][i],'','line')).join(''))
$('period').onchange=()=>{filter='';render()}
$('prompt').onsubmit=e=>{e.preventDefault();submit($('say').value)}
$('theme').onclick=()=>localStorage.setItem('hishab-dark',document.body.classList.toggle('dark'))
document.body.classList.toggle('dark',localStorage.getItem('hishab-dark')==='true')
$('mic').onclick=()=>{
 if(window.HishabPhone?.speak){
  if(!localStorage.voiceConsent){if(!confirm(L('ফোনের ভয়েস সেবা অডিও প্রক্রিয়া করতে পারে। চালু করবেন?','Your phone’s speech service may process audio. Continue?')))return;localStorage.voiceConsent='yes'}
  const owner=uid
  window.hishabSpeech=text=>{
   window.hishabSpeech=null
   if(owner!==uid||$('modal').open)return
   if(!text)return toast(L('ভয়েস পাওয়া যায়নি। ফোনের ভয়েস সেবা ও ভাষা দেখুন।','No speech received. Check your phone’s voice service and language.'))
   $('say').value=text;submit(text,'voice')
  }
  window.HishabPhone.speak($('lang').value);return
 }
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech)return toast(L('এই ব্রাউজারে ভয়েস নেই। কিবোর্ডের মাইক ব্যবহার করুন।','Use your keyboard microphone here.'))
 if(!localStorage.voiceConsent){if(!confirm(L('ব্রাউজার ভয়েস সেবায় অডিও পাঠাতে পারে। চালু করবেন?','Your browser may send audio to its speech service. Continue?')))return;localStorage.voiceConsent='yes'}
 const voiceOwner=uid;const r=new Speech();r.lang=$('lang').value;r.onstart=()=>{$('mic').disabled=true;$('say').placeholder=L('শুনছি…','Listening…')}
 r.onend=()=>{$('mic').disabled=false;$('say').placeholder=L('যেমন, বাস ভাড়া ৫০','Record or ask…')}
 r.onerror=()=>toast(L('মাইক চালু আছে কি না দেখুন। আবার বলুন।','Check your microphone access and try again.'))
 r.onresult=e=>{if(uid!==voiceOwner||$('modal').open)return;$('say').value=e.results[0][0].transcript;submit($('say').value,'voice')}
 try{r.start()}catch{toast(L('আবার চেষ্টা করুন','Try again'))}
}
window.addEventListener('offline',()=>toast(cloud?'Offline · Reconnect to save':'Offline · Device mode'))
window.addEventListener('online',()=>toast('Back online'))
window.addEventListener('unhandledrejection',()=>{toast('Could not complete that action. Please retry.');sessionStorage.hishabLastIssue='Request failed · '+new Date().toISOString()})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today!==iso(new Date())&&!$('modal').open)location.reload()});if(!window.HishabPhone&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
if(recovered){
 $('mode').textContent='Recovered copy · Device only'
 $('account').textContent='Exit copy'
 $('account').onclick=()=>location.assign('./')
 $('classic').hidden=true
}
if(window.HishabPhone&&localStorage.phoneCloud==='yes')sessionStorage.hishab='cloud'
if(!recovered&&sessionStorage.hishab==='cloud'){
 try{
 const service=await connect(),id=await service.restore()
 if(!id)throw Error('Sign in again.')
 await openAccount(service,id);plan=user.plan||blankPlan()
 }catch(e){$('view').textContent='Account unavailable. Reconnect and sign in again.';signIn();$('err').textContent=readableError(e)}
}
function changeLanguage(){
 localStorage.uiLang=$('lang').value
 document.documentElement.lang=bn()?'bn':'en'
 if(tx&&cats)render()
 translate()
}
$('lang').onchange=changeLanguage
document.documentElement.lang=bn()?'bn':'en'
if(recovered||cloud||sessionStorage.hishab!=='cloud')await reload()
if(window.HishabPhone){
 window.addEventListener('hishabshare',receiveShare)
 $('modal').addEventListener('close',()=>setTimeout(receiveShare,150))
 receiveShare()
 $('account').hidden=false
 $('classic').hidden=true
 let waiting=false
 window.addEventListener('salaryalert',()=>{
  if($('modal').open)waiting=true
  else checkSalary()
 })
 $('modal').addEventListener('close',()=>{
  if(waiting){waiting=false;setTimeout(checkSalary,300)}
 })
 checkSalary()
}
