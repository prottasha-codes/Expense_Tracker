import {mappedCopy72} from './safety.js'
import {rollingDays,amounts as spokenNumbers} from './understand.js'
import {privacy as privacy52,terms as terms52} from './policy52.js'
import {possible,heat,leaks,afford as purchase51} from './insight51.js'
import {funds,validateTools,billsAhead,remaining as owed51} from './finance.js'
import {toolbox,dueNote} from './tools.js'
import {recap,stamp} from './recap.js'
import {standard} from './standard.js'
import {correction as spokenCorrection,healthScore,voiceJoin,voiceText} from './stable.js'
import {dailyGuide,multiRequest,risk} from './guide.js'
import {categoryIntent} from './category-intent.js'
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
import {minor,prepareEntry,budgetChanges,sum,wallet,walletNames,extraWallet,balance as walletBalance,getSpendingSummary} from './ledger.js'
import {startLocalOnlySession,loadUserData} from './api.js'
import {getMeta} from './idb.js'
import {parse,predict,norm} from './understand.js'
const $=id=>document.getElementById(id), esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
let now=new Date(),today=iso(now),day=n=>iso(new Date(now.getFullYear(),now.getMonth(),now.getDate()+n)),month=today.slice(0,7),prev=iso(new Date(now.getFullYear(),now.getMonth()-1,1)).slice(0,7),week=day(-now.getDay())
import {DEFAULT_LOCAL_CATEGORIES} from './api.js'
let syncGeneration=0,syncFailed=false,cloud=null, remote=null, stopWatch
const blankPlan=()=>({opening:{},goals:[],regular:[]})
async function connect(){
 if(!navigator.onLine)throw Error('Reconnect to access your account.')
 return import('./firebase.js')
}
let user,uid,pending=[],flushing=false,blocked=false,archived=[]
function showQueue(){
 const status=document.querySelector('[data-a=copies]');if(status)status.textContent=statusText()
 const box=$('pending')
 box.hidden=!pending.length&&!archived.length
 box.innerHTML=(pending.length?pending.length+' changes on this device · '+(blocked?'Sync stopped. Review before continuing.':'Waiting for sync. Keep browser data.')+' '+btn('retry','Retry')+btn('savePending','Save pending JSON')+(blocked?' '+btn('keepServer','Keep server version'):''):'')+(archived.length?' '+btn('readArchive','Download archived changes'):'')
}
function visibleRows(){
 return (blocked?remote.transactions.slice():queue.project(remote.transactions,pending)).sort(cloud.sortRows)
}
let reconnectTimer,retries=0
function reconnect(){
 if(!cloud||!navigator.onLine||blocked||reconnectTimer||document.visibilityState==="hidden")return
 const owner=uid,session=cloud
 reconnectTimer=setTimeout(()=>{
  reconnectTimer=null
  if(owner===uid&&cloud===session&&!blocked&&document.visibilityState!=='hidden'&&(syncFailed||pending.length))flush()
 },Math.min(120000,2000*2**Math.min(6,retries++)))
 reconnectTimer.unref?.()
}
async function flush(){
 if(!cloud||flushing||!navigator.onLine)return
 const id=uid,service=cloud
 flushing=true
 try{
  await queue.drain(id,async(...args)=>{if(id!==uid||cloud!==service)throw Error("Account changed.");await service.commit(...args);confirmed52(id,service)})
  if(id!==uid||service!==cloud)return
  const latest=await service.read(id)
  if(id===uid&&cloud===service){
   remote.transactions=latest.transactions
   blocked=false;retries=0
   if(syncFailed){
    $('mode').textContent=L('ক্লাউড অ্যাকাউন্ট · ','Cloud account · ')+service.email()
    watchCloud(service,id)
   }
  }
 }catch(e){if(id===uid&&cloud===service){const retryable=/unavailable|timeout|network|deadline|offline/i.test(String(e.code)+' '+e.message)||!navigator.onLine;blocked=!retryable;syncFailed=true;if(retryable)reconnect();toast(readableError(e))}}
 finally{
  flushing=false
  if(id===uid&&service===cloud){
   const remaining=await queue.list(id)
   if(id!==uid||cloud!==service)return
   pending=remaining
   if(!pending.length)blocked=false
   showQueue()
   if(tx){tx=visibleRows();render()}
  }
 }
}
function resume67(){
 if(!blocked&&cloud&&navigator.onLine&&document.visibilityState!=='hidden'&&(pending.length||syncFailed)){
 clearTimeout(reconnectTimer);reconnectTimer=null;retries=0;flush()
 }
}
window.addEventListener('online',resume67)
document.addEventListener('visibilitychange',resume67)
async function openAccount(service,id,profile){
 const data=await service.open(id,profile,DEFAULT_LOCAL_CATEGORIES)
 pending=await queue.list(id)
 archived=await getMeta('archive:'+id)||[]
 showQueue()
 clearTimeout(reconnectTimer);reconnectTimer=null;retries=0
 syncFailed=false;blocked=false;cloud=service;remote=data;uid=id;user={...data.profile,id}
 sessionStorage.hishab='cloud'
 if(window.HishabPhone)localStorage.phoneCloud='yes'
 $('account').textContent='Sign out'
 $('mode').textContent='Cloud account · '+service.email()
 $('classic').hidden=true
 $('deviceCopy').hidden=false
 $('copyNote').textContent='Your local wallet stays on this device. Review before clearing browser data.'
 if(Object.hasOwn(data.profile,'deviceCopy_'+deviceId))$('copyNote').textContent='One-time copy completed. Later device changes stay local.'
 watchCloud(service,id)
 if(pending.length)await flush()
}
let checkedAt=0
function confirmed52(owner,service){
 if(!service||service!==cloud||owner!==uid)return
 try{localStorage['ack52:'+owner]=String(Date.now())}catch{}
}
function lastWrite52(){
 if(!cloud)return ''
 const time=Number(localStorage['ack52:'+uid])
 return '<p>'+L('এই ডিভাইসের সর্বশেষ নিশ্চিত সেভ · ','Last confirmed save from this device · ')+(time?new Date(time).toLocaleString(bn()?'bn-BD':'en-GB'):L('এখনো নেই','None yet'))+'</p>'
}
function watchCloud(service,id){
 checkedAt=0
 const seen=new Set()
 const generation=++syncGeneration
 stopWatch?.()
 syncFailed=false
 stopWatch=service.watch(uid,(key,val)=>{
 if(uid!==id||cloud!==service||generation!==syncGeneration)return;seen.add(key)
 if(seen.size===3)checkedAt=Date.now()
 remote[key]=val; $('answer').textContent=''
 if(key==='profile'){Object.assign(user,val);plan=user.plan||blankPlan()}
 if(key==='categories')cats=val
 if(key==='transactions')tx=visibleRows()
 scheduleRender()
 },()=>{if(uid!==id||service!==cloud||generation!==syncGeneration)return;syncFailed=true;reconnect();showQueue();$('mode').textContent=L('সিঙ্ক থেমেছে','Sync stopped');toast(L('সিঙ্ক থেমেছে। আবার চেষ্টা করুন।','Sync stopped. Retry.'))})
}
function resetView(){
 clearSpeech()
 lastDraft=null;recent=null;undo=null;filter='';page='Overview';$('toast').hidden=true;$('answer').textContent='';$('say').value=''
}
function guard(){
 if(cloud&&!navigator.onLine)throw Error('Reconnect before saving to your account.')
}
function signIn(register=false){
 const canGoogle=!window.HishabPhone||window.HishabPhone.supportsGoogle?.()
 const googleButton=canGoogle?'<button type="button" name="provider" value="google" data-a="googleAuth" class="google77" style="width:100%;background:#fff;color:#202124;border:1px solid #747775;border-radius:24px;padding:12px"><span aria-hidden="true"><img src="icons/google.png" alt=""></span>'+L('Google দিয়ে চালিয়ে যান','Continue with Google')+'</button><p style="text-align:center">'+L('অথবা ইমেইল দিয়ে','Or use email')+'</p>':''
 if(canGoogle&&navigator.onLine)connect().catch(()=>{})
 modal(register?'Create account':'Sign in',`${googleButton}<p>Sync across devices. Local entries stay on this device. After sign-in, choose Review device copy to transfer them once.</p>${field('Email','email','','email','required autocomplete="email"')}${field('Password','password','','password','required minlength="8" autocomplete="'+(register?'new-password':'current-password')+'"')}<div class="row">${btn(register?'login':'register',register?'Sign in':'Create account')}${register?'':btn('reset','Reset password')}</div>`,async f=>{
 const service=await connect(),email=f.get('email').trim(),password=f.get('password')
 const id=f.get('provider')==='google'?await service.googleLogin():await (register?service.register:service.login)(email,password)
 await openAccount(service,id,{name:'My Wallet',currency:'BDT',monthlySalary:0,overallBudget:0})
 plan=user.plan||blankPlan();resetView();if(window.HishabPhone)setTimeout(checkSalary,400)
 },register?'Create account':'Sign in')
}
$('account').onclick=async()=>{
 if(!cloud)return signIn()
 if(flushing)return toast(L('সিঙ্ক শেষ হলে আবার চেষ্টা করুন।','Wait for sync before signing out.'))
 if(pending.length&&!confirm(L('অপেক্ষায় থাকা কাজ এই ফোনে থাকবে। সিঙ্ক করতে একই অ্যাকাউন্টে ফিরতে হবে। লগআউট করবেন?','Pending work stays on this device. Sign in to the same account to sync. Sign out?')))return
 window.HishabPhone?.widget64?.('');stopWatch?.()
 $('view').textContent='Signing out…';$('answer').textContent='';$('toast').hidden=true;await cloud.logout()
 localStorage.removeItem('phoneCloud')
 sessionStorage.removeItem('hishab')
 location.reload()
}

user=await startLocalOnlySession();uid=user.id
const deviceId=uid
let cats,tx,plan=await getMeta('plan:'+uid)||{opening:{},goals:[],regular:[]},page='Overview',filter='',timer,undo,viewMonth=month
const formats61=new Map()
function format61(n){const code=localStorage.getItem('display61:'+uid);const currency=currencies.includes(code)?code:user.currency||'BDT';if(!formats61.has(currency))formats61.set(currency,new Intl.NumberFormat('en-IN',{style:'currency',currency,maximumFractionDigits:2,minimumFractionDigits:0}));return formats61.get(currency).format(n)}
const money=n=>format61(n).replace('BDT','৳').replace(/\s/g,'')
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
function decimalInput(input){
 input.type='text';input.inputMode='decimal'
 input.pattern='[0-9]+([.][0-9]{1,2})?'
 input.addEventListener('input',()=>{
  if(!/[০-৯,\s]/.test(input.value))return
  const caret=input.selectionStart
  input.value=moneyText(input.value)
  input.setSelectionRange(caret,caret)
 })
}
function modal(title,content,submit,label='Save',allowOffline=false){
 if(sessionStorage.hideMoney==='yes'&&tx&&document.body.classList.contains('masked'))return
 document.querySelector('.alternatives')?.replaceChildren()
 if(activeSpeech)stopSpeech()
 $('modal').oncancel=null
 $('modal').innerHTML=`<div class="row"><h2>${esc(title)}</h2><button style="flex:none" data-a="close">✕</button></div><form id="edit">${content}<div class="row">${btn('close','Cancel')}${submit?`<button class="green">${label}</button>`:''}</div><p id="err" role="alert"></p></form>`
 const form=$('edit')
 for(const input of form.querySelectorAll('input[type=number]')){
  if(['limit','fee','balance'].includes(input.name)||input.name==='amount'&&form.elements.fee)decimalInput(input)
 }
 $('modal').querySelector('h2').id='heading66'
 $('modal').setAttribute('aria-labelledby','heading66')
 $('modal').querySelector('[data-a="close"]')?.setAttribute('aria-label',L('বন্ধ করুন','Close'))
 $('edit').onsubmit=async e=>{e.preventDefault();if(!submit||e.target.dataset.busy)return;e.target.dataset.busy='1';const b=e.submitter;if(b)b.disabled=true;try{if(!allowOffline)guard();const fields=new FormData(e.target);if(b?.name==='provider')fields.set('provider',b.value);const after=await submit(fields);$('modal').close();await reload();if(after?.open68&&after.owner===uid)run68();if(after?.calendar52&&after.owner===uid)calendar();if(after?.step51&&uid===after.owner)setup51(after.step51);if(after?.toolsPage&&after.owner===uid)await openKit(after.toolsPage);if(after?.fare&&after.owner===uid)review([after.fare],after.source);if(after===categories&&!$('modal').open)categories();if(after==='budgetReport'&&!$('modal').open)document.querySelector('[data-a=monthReport]')?.click()}catch(error){health.failedActions++;$('err').textContent=readableError(error)}finally{delete e.target.dataset.busy;if(b)b.disabled=false}}
 $('edit').addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open=true},true);$('modal').showModal();$('modal').scrollTop=0
}
async function reload(){const owner=uid,service=cloud;const data=remote||await loadUserData(owner);if(owner!==uid||service!==cloud)return;cats=data.categories;tx=cloud?visibleRows():data.transactions;render()}
function range(i=$('period').selectedIndex){if(i===0)return tx.filter(t=>t.date===today);if(i===1)return tx.filter(t=>t.date>=week&&t.date<=today);const prefix=i===3?month.slice(0,4):month;return tx.filter(t=>t.date.startsWith(prefix))}
const pages66=new Map()
function timeline(list,offset=0,key=''){
 if(list.length>80){
  if(!key){
   key=crypto.randomUUID()
   if(pages66.size>=12)pages66.delete(pages66.keys().next().value)
   pages66.set(key,{list,days:new Map(group(list,t=>t.date)),owner:uid})
  }
  const nav=(p,label)=>btn('page66',label,key+'|'+p)
  return '<div class="page66">'+row(offset?nav(offset-80,'‹ '+L('আগের','Previous')):'', (offset+1)+'–'+Math.min(list.length,offset+80)+' / '+list.length)+draw66(list.slice(offset,offset+80),pages66.get(key).days)+(offset+80<list.length?nav(offset+80,L('আরও দেখুন','Next')+' ›'):'')+'</div>'
 }
 return draw66(list)
}
function draw66(list,days){
 return group(list,t=>t.date).map(([date,items])=>`<h3>${row(date===today?'Today':date===day(-1)?'Yesterday':date,(days?.get(date)||items).length+' · '+money(sum(days?.get(date)||items))+L(' খরচ',' spent'))}</h3>`+items.map(t=>btn('edit',`${icon63(category(t.category_id),t)}<span><span data-user>${esc(t.title)}</span><br><small>${esc(label72(category(t.category_id),t.category_name))} · ${esc(wallet(t))}</small></span><b class="${t.type==='income'?'positive':''}">${t.type==='income'?'+':'−'}${money(t.amount)}</b>`,t.id,'row line')).join('')).join('')||'<p>No entries here yet.</p>'+btn('add','＋ Add transaction','','green')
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
 const [light,dark]=({Rocket:['#d891ff','#722693'],'Credit Card':['#86a6ca','#173251'],Cash:['#29c8a0','#006451'],Bank:['#87aaff','#4147b1'],bKash:['#ff86b1','#bc155f'],Nagad:['#ffb14a','#c34411']})[w]||['#a8aab9','#53556b']
 const shell='<svg class="purse" viewBox="0 0 128 98" aria-hidden="true"><ellipse cx="64" cy="88" rx="49" ry="6" fill="'+dark+'" opacity=".12"/>'
 const coin='<circle cx="91" cy="65" r="21" fill="#e38d28"/><circle cx="91" cy="62" r="20" fill="#ffda76" stroke="#ffefae" stroke-width="3"/><text x="91" y="70" font-size="24" font-weight="bold" text-anchor="middle" fill="#9c5909">৳</text>'
 if(w==='Bank')return shell+'<rect x="23" y="29" width="82" height="48" rx="5" fill="#dae2ff"/><path d="M34 35v36m18-36v36m18-36v36m18-36v36" stroke="#778ce5" stroke-width="10"/><path fill="#394389" d="M11 30L62 5l52 25v7H11Z"/><circle cx="62" cy="22" r="6" fill="#ffc85b"/><rect x="18" y="70" width="86" height="8" rx="4" fill="#7587de"/><rect x="10" y="77" width="104" height="8" rx="4" fill="#394389"/>'+coin+'</svg>'
 if(w==='bKash'||w==='Nagad')return shell+'<g transform="rotate(-10 49 44)"><rect x="23" y="4" width="54" height="82" rx="10" fill="'+dark+'"/><rect x="27" y="9" width="46" height="71" rx="7" fill="'+light+'"/><path d="M43 14h13M46 75h8" stroke="white" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="43" r="16" fill="white" opacity=".9"/><path d="M42 43l6 6 10-12" stroke="'+dark+'" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>'+coin+'</svg>'
 return `<svg class="purse" viewBox="0 0 128 98" aria-hidden="true">
 <ellipse cx="65" cy="88" rx="48" ry="6" fill="${dark}" opacity=".14"/>
 <rect x="12" y="21" width="99" height="62" rx="12" fill="${dark}"/>
 <g transform="rotate(-14 63 33)"><rect x="31" y="9" width="68" height="44" rx="5" fill="#a6e9b7" stroke="#347b62" stroke-width="2"/><path d="M39 16h52v26H39Z" stroke="#55a67c" fill="none"/><circle cx="65" cy="28" r="11" fill="#52af80"/></g>
 <rect x="12" y="32" width="102" height="54" rx="11" fill="${light}"/><path d="M12 47q65 24 102-8v36q0 11-11 11H23q-11 0-11-11" fill="${dark}" opacity=".49"/>
 <rect x="81" y="46" width="39" height="25" rx="10" fill="${dark}"/><circle cx="94" cy="58" r="5" fill="#ffe292"/>
 <circle cx="35" cy="64" r="16" fill="#ffce55" stroke="#fff1b3" stroke-width="3"/><text x="35" y="71" text-anchor="middle" fill="#884a16" font-size="19" font-weight="bold">৳</text></svg>`
}
function addPocket71(){
 const owner=uid,before=plan
 if(cloud)return
 modal(L('নতুন স্থানীয় ওয়ালেট','New device wallet'),
 '<p>'+L('শুধু ডিভাইস ও JSON কপিতে থাকবে। ক্লাউডে কপি করলে অন্য ওয়ালেটের সঙ্গে মিশবে। কার্ডের নম্বর দেবেন না।','Device and JSON only. To copy to cloud, choose a standard destination wallet. Never enter card numbers.')+'</p>'+
 choices64('kind',L('ধরন','Type'),[['Rocket','Rocket'],['Credit Card',L('ক্রেডিট কার্ড','Credit Card')],['other',L('নিজের নাম','Custom')]],'Rocket')+
 field(L('নিজের ওয়ালেটের নাম','Custom name'),'nickname','','text','maxlength="32"')+
 field(L('শুরুর টাকা','Opening amount'),'initial',0,'number','required')+
 '<p>'+L('কার্ড শূন্য থেকে শুরু হয়। কেনাকাটা খরচ, কার্ড পরিশোধ ট্রান্সফার।','Cards start at zero. Record purchases as expenses and payments as transfers.')+'</p>',
 async f=>{
 const name=f.get('kind')==='other'?'↳ '+f.get('nickname').trim().normalize():f.get('kind')
 const list=walletNames(before)
 if(owner!==uid||cloud||!extraWallet(name)||list.some(x=>x.replace(/^↳ /,'').toLowerCase()===name.replace(/^↳ /,'').toLowerCase())||list.length>=24)throw Error(L('আলাদা নাম দিন। সর্বোচ্চ ২০টি অতিরিক্ত ওয়ালেট।','Choose a unique name. Up to 20 additional wallets.'))
 const amount=minor(f.get('initial'))/100
 if(name==='Credit Card'&&amount)throw Error(L('কার্ডে শূন্য দিন','Start card at zero'))
 await persist(before,{...before,opening:{...before.opening,[name]:amount}})
 },L('তৈরি করুন','Create'))
}
function walletPanel(w){
 const transfers=(plan.tools?.moves||[]).some(m=>m.from===w||m.to===w)
 const items=tx.filter(t=>wallet(t)===w)
 return `<details class="pocket card" data-pocket="${esc(w)}"><summary>${purse(w)}<div><span>${esc(w)}</span><strong>${money(walletBalance(items,funds(plan),w))}</strong></div><b>⌄</b></summary>
 ${transfers?btn('kit',L('টাকা সরানোর ইতিহাস','Transfer history'),'transfer'):''}
 <div class="actions">${btn('pocketOut','− Expense',w)}${btn('pocketIn','＋ Income',w)}</div>
 ${w==='Unassigned'||w==='Credit Card'?'':btn('opening','Opening balance',w,'line')}${items.length?timeline(items.slice(0,4))+btn('wallet','All entries →',w):''}</details>`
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

document.addEventListener('keydown',e=>{
 if(['Enter',' '].includes(e.key)&&e.target.matches?.('circle[data-a=cat]')){
  e.preventDefault();e.target.dispatchEvent(new window.MouseEvent('click',{bubbles:true}))
 }
})
function chart(a){
 const colors=['#18a879','#ffad5c','#8981df','#ef8095','#57aada','#c8ca50','#df8060','#388989','#efbd36','#997780'],total=sum(a),rows=ranked(a);let offset=0
 const rings=rows.map(([name,val],i)=>{const pct=100*val/total;let s=`<circle cx="60" cy="60" r="48" pathLength="100" fill="none" stroke="${colors[i%10]}" stroke-width="16" stroke-dasharray="${Math.max(.03,pct-(rows.length>1?Math.min(1,pct/4):0))} 100" stroke-dashoffset="-${offset}" role="button" tabindex="0" aria-label="${esc(name)} ${Math.round(pct)}%" data-a="cat" data-v="${esc(name)}"><title>${esc(name)} · ${money(val)}</title></circle>`;offset+=pct;return s}).join('')
 return card(`<h2>Spending breakdown</h2>${rows.length?'<small>'+L('খাতে চাপলে লেনদেন দেখবেন','Tap a slice to see transactions')+'</small>':''}<div class="row"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="48" fill="none" stroke="var(--soft)" stroke-width="16"/>${rings}</svg><div class="center"><small>Spent</small><b>${money(total)}</b></div></div><div class="legend split75">${rows.map(([n,v,items],i)=>btn('cat',`<div class="dot" style="background:${colors[i%10]}"></div><span>${esc(category(items[0].category_id)?.icon)} ${esc(n.split(' &')[0])}</span><b>${money(v)} <small>· ${v/total<.005?'&lt;1':Math.round(v/total*100)}%</small></b><i aria-hidden="true" style="--part:${100*v/total}%;--shade:${colors[i%10]}"></i>`,n,'row line')).join('')||'<h2>Where does it go?</h2><small>Add a purchase to see your categories here.</small><br>'+btn('example','Try an example ↗')}</div></div>`)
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
let selectedBudget=month
const extras='👶Baby 💄Beauty 🚗Car 👕Clothing 📱Electronics 🛡️Insurance 🤝Social 🏀Sports 🧾Tax ☎️Telephone ✈️Travel 🧴Personal_Care 🎁Gifts 📊Investment 🎓Scholarship'.split(' ').map((s,i)=>{
 const name=s.match(/[A-Z].*/)[0]
 return {icon:s.slice(0,-name.length),name:name.replace('_',' '),type:i<13?'expense':'income'}
})
const keyName=s=>s.trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' ')
const missing=()=>extras.filter(e=>!cats.some(c=>c.type===e.type&&keyName(c.name)===keyName(e.name)))
const hidden=c=>plan.archivedCats?.includes(c.id)
function rangeKey(p,date,anchor){
 return p==='month'?date.slice(0,7):p+'-'+budgetRange(date,p,anchor).start
}
function rangeCaps(p,date){
 const key=rangeKey(p,date,plan.talk?.anchor||date)
 return p==='month'?limits(key):plan.rangeLimits?.[key]||{}
}
function categoryProgress(p,start,end){
 const caps=rangeCaps(p,today)
 return cats.filter(c=>c.type==='expense'&&caps[c.id]>0).map(c=>{
  const spent=sum(tx.filter(t=>t.category_id===c.id&&t.date>=start&&t.date<=end&&t.date<=today))
  const left=(minor(caps[c.id])-minor(spent))/100
  return '<section class="limit">'+row(esc(c.icon+' '+label72(c)),money(spent)+' / '+money(caps[c.id]))+bar(spent,caps[c.id])+'<small>'+(left<0?L('বেশি ','Over '):L('বাকি ','Left '))+money(Math.abs(left))+'</small></section>'
 }).join('')
}
function limits(m){return plan.limits?.[m]||{}}
function shiftBudget(m,d){
 const [y,n]=m.split('-').map(Number)
 return new Date(Date.UTC(y,n-1+d,1)).toISOString().slice(0,7)
}
function budgetBoard(){
 const m=selectedBudget,list=byMonth(m).filter(t=>t.type==='expense'),caps=limits(m)
 const expenses=cats.filter(c=>c.type==='expense'&&(!hidden(c)||caps[c.id]||list.some(t=>t.category_id===c.id)))
 const total=expenses.reduce((s,c)=>s+minor(caps[c.id]||0),0)/100
 const item=c=>{
  const cap=caps[c.id],spent=sum(list.filter(t=>t.category_id===c.id)),pct=cap?Math.round(spent/cap*100):0
  return `<div class="limit">${row(esc(c.icon+' '+label72(c)),btn('limit',cap?money(cap)+' ✎':L('বাজেট দিন','Set budget'),c.id))}
  ${cap?`<progress style="accent-color:${spent>cap?'#cc4242':pct>=80?'#ce8400':'#147860'}" max="100" value="${Math.min(pct,100)}"></progress>${row(money(spent)+' · '+pct+'%',(spent>cap?L('বেশি ','Over '):L('বাকি ','Left '))+money(Math.abs(cap-spent)))}`:spent?money(spent):''}</div>`
 }
 const set=expenses.filter(c=>caps[c.id]),free=expenses.filter(c=>!caps[c.id])
 const prev=limits(shiftBudget(m,-1))
 return card(`${row('<h2>'+L('খাতের বাজেট','Category budgets')+'</h2><small>'+L('এখানে বরাদ্দ বদলালে নিয়মিত মাসিক সীমা বদলাবে না।','These allocations leave recurring limits unchanged.')+'</small>',btn('categories','🏷 '+L('খাত','Categories')))}
 ${row(btn('moveLimit','‹',-1)+ ' '+m,btn('moveLimit','›',1))}
 ${row(L('এই মাসে খাতভিত্তিক বরাদ্দ','Category allocations'),money(total))}${row(L('মোট খরচ','Total spent'),money(sum(list)))}
 ${set.length?bar(sum(list),total):''}
 ${free.some(c=>prev[c.id])?btn('copyLimits',L('গত মাস থেকে খালি খাতে কপি','Copy missing limits from last month')):''}
 ${set.map(item).join('')}
 <details ${set.length?'':'open'}><summary>${L('বাজেট নেই','Not budgeted')} · ${free.length}</summary>${free.map(item).join('')}</details>
 ${missing().length?btn('presets',L('আরও খাত যোগ করুন','Add more categories')):''}`)
}
function categories(){
 const group=type=>cats.filter(c=>c.type===type).map(c=>row(icon63(c)+' '+esc(c.name),c.id.startsWith('custom-')?btn('catEdit',hidden(c)?L('ফেরান','Restore'):'✎',c.id):'')).join('')
 modal(L('খাত','Categories'),btn('catEdit',L('＋ নতুন খাত','＋ Add new category'))+
 (missing().length?btn('presets',L('আরও খাত','More categories')):'')+'<h3>− '+L('খরচ','Expenses')+'</h3>'+group('expense')+'<h3>＋ '+L('আয়','Income')+'</h3>'+group('income'))
}
async function saveCats(items,old){
 const id=uid
 const data=items.map(c=>old?{...old,...c}:{...c,id:'custom-'+crypto.randomUUID(),user_id:id,created_at:new Date().toISOString(),monthly_budget:0,color:c.color||'#147860'})
 if(data.some(c=>!c.name.trim()||cats.some(x=>x.id!==c.id&&x.type===c.type&&keyName(x.name)===keyName(c.name))))throw Error('Choose a unique category name.')
 const target52=cloud||device;await target52.writeCats(id,data,old);confirmed52(id,target52)
 if(id===uid)cats=[...cats.filter(c=>!data.some(d=>d.id===c.id)),...data]
 if(remote&&id===uid)remote.categories=[...remote.categories.filter(c=>!data.some(d=>d.id===c.id)),...data]
 return data
}
function catEdit(old){
 const owner=uid
 const icons=[...new Set([old?.icon||'🏷️',...extras.map(c=>c.icon),...cats.map(c=>c.icon),'🐈','☕','🌱','📚','🎧','💳'])]
 modal(L('খাত','Category'),field(L('নাম','Name'),'name',old?.name||'','text','required maxlength="40"')+
 (old?'':'<select name="type"><option value="expense">− '+L('খরচ','Expense')+'</option><option value="income">＋ '+L('আয়','Income')+'</option></select>')+
 '<div class="iconPick">'+icons.map((v,i)=>`<label><input type="radio" name="icon" value="${esc(v)}" ${i?'':'checked'}><span>${esc(v)}</span></label>`).join('')+'</div>'+
 '<label>'+L('রং','Color')+'<input name="tint63" type="color" value="'+esc(old?.color||'#147860')+'"></label><label>'+L('নিজের ছবি · শুধু এই ডিভাইসে','Photo · on this device only')+'<input type="file" name="image63" accept="image/png,image/jpeg,image/webp"></label>'+
 (old&&localStorage.getItem(photoKey63(uid,old.id))?'<label><input type="checkbox" name="remove63">'+L('ছবি সরান','Remove photo')+'</label>':'')+
 (old?btn('archiveCat',L('তালিকা থেকে সরান · হিসাব থাকবে','Remove from list · keep records'),old.id):''),async f=>{
 const photo=await thumbnail(f.get('image63'))
 if(owner!==uid)throw Error('Account changed')
 const [saved]=await saveCats([{name:f.get('name').trim(),color:f.get('tint63')||'#147860',icon:f.get('icon'),type:old?.type||f.get('type')}],old)
 if(owner!==uid)return
 try{
  if(photo)localStorage.setItem(photoKey63(owner,saved.id),photo)
  else if(f.has('remove63'))localStorage.removeItem(photoKey63(owner,saved.id))
 }catch{toast(L('খাত সেভ হয়েছে, ছবি রাখার জায়গা নেই','Category saved. No room for photo.'));return categories}
 toast(L('খাত সেভ হয়েছে','Category saved'));return categories
 })
}
function editLimits(id){
 const m=selectedBudget,before=plan,cap={...limits(m)},previous=limits(shiftBudget(m,-1))
 const c=category(id)
 modal(c?c.icon+' '+label72(c):m,c?field(m,'limit',cap[id]||'','number','required')+(cap[id]?btn('clearLimit',L('মুছুন','Remove limit')):''):L('আগের মাসের সীমা শুধু খালি খাতে বসবে।','Only missing limits will be copied.'),async f=>{
 if(c){
 const amount=minor(f.get('limit'))/100
 if(amount)cap[id]=amount;else delete cap[id]
 }else for(const x of cats)if(!hidden(x)&&x.type==='expense'&&previous[x.id]&&!cap[x.id])cap[x.id]=previous[x.id]
 await persist(before,{...before,limits:{...before.limits,[m]:cap}})
 toast(L('বাজেট সেভ হয়েছে','Limits saved'))
 })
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
  (info.warning?L(info.warning==='Limit reached'?'সীমা শেষ':'সীমার কাছাকাছি',info.warning)+' · ':'')+money(info.daily)+L(' প্রতিদিন · আজসহ '+info.left+' দিন',' per day for '+info.left+' days including today')
 if(page==='Plan'){
  text+='<br>'+(info.suggested!==null?'Suggested budget '+money(info.suggested)+' · average of '+info.months+' recent months with expenses '+btn('suggest','Review'):'A budget estimate appears after a month with expenses.')
  text+='<br>'+btn('student','Student template')+' '+btn('afford','Can I afford this?')
 }
 return '<p>'+text+'</p>'+plannerExtras()
}
function budget(){
 const a=byMonth(month),cap=+user.overallBudget,{spent,remaining}=getSpendingSummary(a,cap)
 return `<h2>${row(L('সামগ্রিক ও নিয়মিত সীমা','Overall & recurring limits'),btn('budget',cap?'Edit':'Set budget ↗'))}</h2>${guidance()}`+(cap?allocation(a,cap):'<small>Set a spending limit for the month.</small>')+cats.filter(c=>c.type==='expense'&&c.monthly_budget).map(c=>{let n=sum(a.filter(t=>t.category_id===c.id)),p=Math.round(100*n/c.monthly_budget);return n&& (page==='Plan'||p>=80)?`<p>${row(esc(c.icon+' '+label72(c)),p+'% '+(p>=100?L(' · সীমা শেষ',' · Limit reached'):p>=80?L(' · সীমার কাছাকাছি',' · Near limit'):''))}${bar(n,c.monthly_budget)}</p>`:''}).join('')
}
function goals(){return `<h2>${row('Savings goals',btn('goal','＋ Goal'))}</h2>`+(plan.goals.map((g,i)=>btn('goal',dream65(g)+row(esc(g.name),money(g.saved)+' / '+money(g.target))+bar(g.saved,g.target)+'<small>'+money(Math.max(0,g.target-g.saved))+' to go</small>'+goalHint(g),i,'line')).join('')||'<small>Track a target, like a new laptop.</small>')}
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
function statusText(){
 if(recovered)return L('আলাদা কপি','Recovered copy')
 if(!cloud)return L('শুধু এই ডিভাইসে','Device only')
 if(syncFailed||blocked||archived.length)return L('সিঙ্ক যাচাই করুন','Review sync')
 if(!navigator.onLine)return L('অফলাইন','Offline')
 if(flushing||pending.length)return L('অপেক্ষায় ','Pending ')+pending.length
 return checkedAt?L('সার্ভার যাচাই · ','Server checked · ')+new Date(checkedAt).toLocaleString(bn()?'bn-BD':'en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):L('সার্ভার যাচাই হচ্ছে','Checking server')
}
function backupList(){
 const vault=window.HishabVault
 if(!vault?.backupTime||cloud||recovered)return []
 return [0,1,2].map(n=>({n,time:Number(vault.backupTime(n))})).filter(x=>x.time>0).sort((a,b)=>b.time-a.time)
}
import {goalMonths,events,runway,validate52} from './plans52.js'
function help52(){
 const faq=[
 ['হিসাব যোগ করব কীভাবে?','How do I add an entry?','হোমে আয় বা খরচ চাপুন। অঙ্ক, খাত ও ওয়ালেট মিলিয়ে সেভ করুন।','Choose income or expense on Home, check amount, category and wallet, then save.'],
 ['বাজেট রাখব কীভাবে?','How do budgets work?','আমার বাজেট থেকে সপ্তাহ, ১৫ দিন বা মাস বেছে সীমা দিন। বাজেট রাখলে টাকা কাটে না।','Select a week, 15 days or month in My budget. Setting a cap does not spend cash.'],
 ['কথা বলব কীভাবে?','How do I use voice?','মাইক চাপুন। বলুন “আজ চা ৫০ টাকা”। কথা শেষ হলে ➜ চাপুন। ভুল হলে সংশোধন করুন।','Tap the mic, say “Tea 50 today”, then press ➜ and review.'],
 ['ফোন বদলাব কীভাবে?','How do I change phones?','আগে JSON ব্যাকআপ নিন। নতুন ফোনে একই অ্যাকাউন্টে লগইন করে মিলিয়ে নিন। ডিভাইসের হিসাব হলে কপি খুলুন। সব যাচাইয়ের আগে পুরোনো ফোন থেকে মুছবেন না।','Export JSON first. Sign in with the same account for cloud records. Restore device records as a separate copy. Verify before clearing the old phone.'],
 ['ভুল ঠিক করব কীভাবে?','How do I correct a mistake?','লেনদেন খুলে তারিখ ও অঙ্ক মিলিয়ে রেকর্ড চাপুন। সংশোধন করে সেভ করুন।','In History, tap the matching entry, edit and save.']
 ]
 return '<div class="faq52">'+faq.map(([b,e,x,y])=>'<details><summary>'+L(b,e)+'</summary><p>'+L(x,y)+'</p></details>').join('')+'</div>'+btn('feedback52',L('মতামত লিখুন','Feedback'))+btn('privacy43',L('তথ্য ও অ্যাকাউন্ট','Data & account'))
}
function eventList52(date){
 const items=schedule72(plan,date.slice(0,7),tx,today).get(date)||[]
 return items.map(x=>row(x.icon+' '+(x.predicted?L('সম্ভাব্য ','Estimated ')+(x.type==='income'?'+ ':'− '):'')+esc(x.name||L('বেতন পাওয়ার দিন','Pay day')),x.amount==null?'':money(x.amount))).join('')
}
function planner52(v){
 if(sessionStorage.hideMoney==='yes')return toast(L('আগে অঙ্ক দেখান','Reveal balances first'))
 const back=btn('kit',L('সব সুবিধা','All tools'),'hub')
 const owner=uid,before=plan,p=plan.planner52||{pay:0,savings:0,essential:0}
 if(v==='wish'){
  const list=plan.goals.map((g,i)=>{
   const m=goalMonths(g),left=Math.max(0,minor(g.target)-minor(g.saved||0))/100
   return '<section class="box51">'+row(esc(g.name),money(g.saved)+' / '+money(g.target))+
    '<progress value="'+Math.min(g.saved,g.target)+'" max="'+g.target+'"></progress>'+
    row(L('বাকি','Remaining'),money(left))+
    (m===null?L('মাসে কত রাখবেন ঠিক করুন','Set a monthly contribution'):m?money(g.monthly52)+L(' করে মাসে · ',' per month · ')+m+L(' মাস',' months'):L('লক্ষ্য পূর্ণ','Reached'))+
    btn('goal',L('বদলান','Edit'),i)+'</section>'
  }).join('')
  return modal(L('কেনার পরিকল্পনা','Wishlist'),'<p>'+L('সঞ্চয়ের লক্ষ্য থেকে হিসাব। টাকা নিজে থেকে কাটবে না।','Uses your savings goals. No automatic deductions.')+'</p>'+list+btn('goal',L('＋ নতুন লক্ষ্য','＋ New goal'),'','green')+back)
 }
 const fund=v==='fund'
 const body=fund?field(L('জরুরি তহবিলে আছে','Emergency savings'),'savings',p.savings||'','number','required')+
  field(L('মাসে প্রয়োজনীয় খরচ','Monthly essentials'),'essential',p.essential||'','number','required')+
  '<div id="runway52" aria-live="polite"></div><small>'+L('শুধু পরিকল্পনা। ওয়ালেটের ব্যালেন্স বদলাবে না।','Projection only. Wallet balances will not change.')+'</small>':
  field(L('বেতন পাওয়ার দিন (১–৩১), বন্ধ করতে ০','Pay day (1–31), 0 to disable'),'pay',p.pay,'number','required max="31"')+'<p>'+L('ছোট মাসে শেষ দিনে দেখাবে। আয় সেভ হবে না।','Short months use their last day. This does not record income.')+'</p>'
 modal(fund?L('জরুরি তহবিল','Emergency fund'):L('বেতন পাওয়ার দিন','Pay day'),body+back,async f=>{
  if(owner!==uid||before!==plan)throw Error('Reopen this plan')
  const next={...p}
  if(fund){
   runway(f.get('savings'),f.get('essential'))
   next.savings=minor(f.get('savings'))/100
   next.essential=minor(f.get('essential'))/100
  }else next.pay=Number(f.get('pay'))
  const updated={...plan,planner52:next}
  validate52(updated)
  await persist(before,updated)
  return {owner,calendar52:!fund}
 },L('সেভ করুন','Save'))
 if(fund){
  const form=$('edit')
  form.oninput=()=>{
   const out=$('runway52')
   try{
    const {months,shortfall}=runway(form.elements.savings.value,form.elements.essential.value)
    out.innerHTML='<section class="box51"><h2>'+months+L(' মাস',' months')+'</h2><progress value="'+Math.min(months,6)+'" max="6"></progress>'+row(L('৬ মাসের জন্য বাকি','Gap to 6 months'),money(shortfall))+'</section>'
   }catch{out.textContent=L('সঞ্চয় ও মাসিক খরচ লিখুন','Enter savings and monthly expenses')}
  }
  form.oninput()
 }
}

function homeOptions(){
 return {balance:L('ব্যালেন্স','Balance'),today:L('আজ খরচ','Today'),spent:L('মাসের খরচ','Month spent'),budget:L('বাজেট বাকি','Budget left'),goals:L('সঞ্চয়ের লক্ষ্য','Savings goals'),bills:L('বিল ও বকেয়া','Bills due'),debts:L('দেনা','I owe')}
}
function chosen51(){
 const set=(localStorage['layout51:'+uid]||'balance,today,budget').split(',')
 return Object.keys(homeOptions()).filter(k=>set.includes(k))
}
function cards51(balance,daily,g,cap,show){
 const opts=homeOptions(),selected=chosen51()
 const values={balance,today:sum(daily),spent:g.spent,budget:cap?cap-g.spent:null,
 goals:plan.goals.reduce((s,x)=>s+Number(x.saved||0),0),
 bills:billsAhead(plan.bills||[],today).filter(x=>x.due.startsWith(month)).reduce((s,x)=>s+Number(x.amount),0),
 debts:(plan.tools?.debts||[]).filter(x=>x.kind==='borrow').reduce((s,x)=>s+owed51(x),0)/100}
 const period=plan.talk?.period
 if(['week','fifteen'].includes(period)&&plan.talk[period]){
  opts.budget=period==='week'?L('সপ্তাহ বাকি','Week left'):L('১৫ দিনে বাকি','15-day left')
  values.budget=remaining(tx,today,period,plan.talk[period],0,plan.talk.anchor||today).left
 }
 opts.goals=L('লক্ষ্যে জমা','Saved for goals')
 return '<div class="cards51">'+selected.map(k=>'<div><small>'+opts[k]+'</small><b>'+(values[k]==null?'—':show(values[k]))+'</b></div>').join('')+'</div>'
}
function setup51(step){
 const owner=uid,before=plan
 if(step===3){localStorage.intro41='done';render();review([{date:today,category_id:''}]);$('edit')?.insertAdjacentHTML('afterbegin','<div class="walk63">3/3 · '+L('প্রথম খরচ','First expense')+'</div>');return}
 const first=step===1,existing=first?plan.opening?.Cash:(plan.talk?.month||user.overallBudget)
 modal(step+'/3 · '+(first?L('হাতে কত নগদ আছে?','Cash on hand?'):L('মাসে কত খরচ করতে চান?','Monthly spending limit?')),
 '<div class="walk63">'+(first?'💵':'🎯')+' '+L('নগদ → বাজেট → প্রথম খরচ','Cash → Budget → First expense')+'</div><progress max="3" value="'+step+'"></progress><p>'+ (first?L('এটি শুরুর টাকা, আয় নয়।','Opening cash, excluded from income.'):L('এটি শুধু সীমা। কোনো টাকা কাটবে না।','A limit only. No money deducted.'))+'</p>'+
 field(L('টাকা','Amount'),'setupValue',existing||'','number','required')+btn('setup51',L('এটি বাদ দিন','Skip this step'),step+1),
 async f=>{
  if(owner!==uid||before!==plan||tx.length)throw Error(L('হিসাব বদলেছে। আবার খুলুন।','Wallet changed. Reopen.'))
  const n=minor(f.get('setupValue'))/100
  if(!first&&!n)throw Error(L('শূন্যের বেশি দিন','Enter a positive limit'))
  await persist(before,first?{...before,opening:{...before.opening,Cash:n}}:{...before,talk:{...before.talk,month:n,period:'month'}})
  return {step51:step+1,owner}
 },L('সেভ ও পরবর্তী','Save and continue'))
}
function extra51(v){
 const key='layout51:'+uid
 if(v==='layout'){
  const selected=chosen51()
  return modal(L('হোম সাজান','Customize home'),'<div class="checks51">'+Object.entries(homeOptions()).map(([k,name])=>'<label><input type="checkbox" name="card" value="'+k+'" '+(selected.includes(k)?'checked':'')+'>'+name+'</label>').join('')+'</div>'+
  (window.HishabPhone?.pinWidget?btn('pin51',L('＋ ফোনের হোমে উইজেট','＋ Add phone widget')):''),
   async f=>{if(!f.getAll('card').length)throw Error(L('একটি বাছুন','Pick one'));localStorage[key]=f.getAll('card').join(',')},L('সেভ করুন','Save'),true)
 }
 if(sessionStorage.hideMoney==='yes')return toast(L('আগে অঙ্ক দেখান','Reveal balances first'))
 const cash=n=>money(n/100)
 if(v==='leaks'){
  const {day,items}=leaks(tx,today)
  return modal(L('কোথায় খরচ বেড়েছে?','Spending increases'),'<p>'+L('গত মাস ও এই মাসের ১–','Last month vs this month, days 1–')+day+L(' তারিখ। অন্তত দুবার খরচ হয়েছে এমন খাত।','. Categories used at least twice.')+'</p>'+
   (items.map(x=>'<section class="box51">'+row(esc(category(x.id)?.name||L('অন্যান্য','Other')),x.prior?'+'+Math.round(100*(x.current-x.prior)/x.prior)+'%':L('নতুন','New'))+
    '<p>'+cash(x.prior)+' → '+cash(x.current)+'</p><progress value="'+x.prior+'" max="'+x.current+'"></progress><p>'+L('২৫% কমালে এই সময়ে সাশ্রয় ','25% less would save ')+cash(Math.round(x.current/4))+'</p></section>').join('')||L('এখনো বাড়তি খরচ পাওয়া যায়নি।','No increases found.')))
 }
 modal(L('এখন কিনতে পারব?','Can I afford this?'),field(L('দাম','Price'),'price51','','number','placeholder="3000"')+'<div id="estimate51" aria-live="polite"></div><small>'+L('মাসের বিল, সঞ্চয় ও নির্বাচিত বাজেট ধরে অনুমান। নতুন আয় ধরা হয়নি। কিছু সেভ হবে না।','Includes monthly bills, reserves and selected budget. No future income or saved transaction.')+'</small>')
 const input=$('edit').elements.price51
 input.oninput=()=>{
  const out=$('estimate51')
  if(!input.value||!input.validity.valid)return out.textContent=''
  try{
   const a=purchase51(tx,{...plan,talk:{...plan.talk,month:plan.talk?.month||user.overallBudget}},today,stats().goalReserve,input.value)
   out.innerHTML=(a.period==='month'?'':row(a.start+' → '+a.end,a.periodLeft===null?L('সীমা নেই','No cap'):cash(a.periodLeft)))+row(L('ব্যালেন্স','Balance'),cash(a.available))+row(L('বিল ও দেনা','Bills and debt'),cash(a.bills+a.loans))+row(L('সঞ্চয়ের জন্য','Goal reserve'),cash(a.goals))+
   '<section class="box51">'+row(L('কেনার পরে বাকি','Left after purchase'),cash(a.left))+(a.budget==null?'':row(L('মাসিক বাজেট বাকি','Month left'),cash(a.budget)))+
   '<b>'+(a.left<0?L('টাকা কম পড়বে','Insufficient funds'):a.budget<0||a.periodLeft<0?L('বাজেট ছাড়াবে','Over budget'):L('দৈনিক সীমা · ','Per day · ')+cash(a.daily))+'</b></section>'
  }catch{out.textContent=L('দাম যাচাই করুন','Check price')}
 }
}
function warn51(t){
 if(sessionStorage.hideMoney==='yes')return confirm(L('মিল পাওয়া গেছে। আলাদা লেনদেন হিসেবে যোগ করবেন?','Possible duplicate. Add as a separate transaction?'))
 return confirm(L('মিল পাওয়া গেছে। আগের হিসাব দেখুন','Possible duplicate. Existing entry')+'\n'+[t.date,t.title,wallet(t),money(t.amount)].join(' · ')+'\n'+L('আলাদা লেনদেন হিসেবে যোগ করবেন?','Add as a separate transaction?'))
}

function summaryTools(){
 const copies=backupList()
 const help=''
 return '<div class="status41">'+btn('copies',statusText()+(copies.length?' ✓':''))+btn('health41',L('আমার স্কোর','My score'))+(window.HishabPhone?.reminder?btn('reminder41',L('স্মরণ','Reminder')):'')+'</div>'+help
}
function showIntro(step){
 const pages=[
  [L('শুরুর টাকা','Starting balance'),L('ওয়ালেটে নগদ বা ব্যাংকের শুরুর টাকা দিন। এটি নতুন আয় নয়।','Enter existing cash or bank balances in Wallets. This is not new income.')],
  [L('খরচ নাকি বাজেট?', 'Spending or budget?'),L('“খাবারে ১০০ খরচ করেছি” ব্যালেন্স কমায়। “খাবারে ৫০০ রাখছি” শুধু বাজেট ঠিক করে।','“Spent 100 on food” reduces balance. “Food budget 500” just sets a limit.')],
  [L('নিরাপদে রাখুন','Keep a copy'),L('সিঙ্ক অবস্থা দেখুন। ফোন বদলানোর আগে JSON ব্যাকআপ নিন।','Check sync status. Export JSON before changing phones.')]
 ]
 modal((step+1)+'/3 · '+pages[step][0],'<div class="lesson75"><span aria-hidden="true">'+['👛','☕','🛡️'][step]+'</span>'+L('অনুশীলন · আসল হিসাব বদলাবে না','Practice only · your records stay unchanged')+'</div><progress max="3" value="'+(step+1)+'"></progress><p>'+pages[step][1]+'</p>'+(
  step===0?btn('tourTry',L('অনুশীলন · শুরুতে ৫০০ টাকা','Practice · start with 500'),0):
  step===1?btn('tourTry',L('চা ৫০ টাকা খেলে বাকি কত?','Spend 50 on tea. What remains?'),1):
  btn('tourTry',L('ব্যাকআপ কোথায়?','Find backups'),2))+'<p id="tourResult" role="status"></p>'+(step<2?btn('introNext',L('পরবর্তী','Next'),step+1,'green'):btn('introDone',L('শুরু করুন','Get started'),'','green')))
}
function showCopies(){
 const copies=backupList()
 modal(L('ব্যাকআপ ও সিঙ্ক','Backup & sync'),'<b>'+statusText()+'</b>'+lastWrite52()+'<p>'+L('এই ফোনের কপি অ্যাপ মুছে ফেললে হারাবে। আলাদা জায়গায় JSON রাখুন।','Device copies are lost on uninstall. Store a private JSON export separately.')+'</p>'+
 (copies.length?'<p>'+L('কপি খুললে বর্তমান হিসাব বদলাবে না।','Open a separate copy without changing this wallet.')+'</p>'+copies.map(({n,time})=>btn('openSnapshot',new Date(time).toLocaleString(bn()?'bn-BD':'en-GB'),n,'line')).join(''):'')+
 (window.HishabVault?.previous&&!cloud&&!recovered?btn('openSnapshot',L('আগের সেভের কপি দেখুন','Open previous save'),-1):'')+
 (cloud?btn('retry',L('আবার সিঙ্ক করুন','Sync again')):'')+
 btn('backup',L('JSON নিন','Export JSON'))+btn('restore',L('ফাইল খুলুন','Restore file'))+(pending.length?btn('savePending',L('অপেক্ষায় থাকা হিসাব নিন','Export pending changes')):''))
}
function showScore(){
 const cap=Number(plan.talk?.month||user.overallBudget||0)
 const score=healthScore(tx.filter(r=>r.date<=today),month,cap,plan.goals[0])
 modal(L('এই মাসের অভ্যাস','This month’s habits'),score?
 '<div class="score41" style="--score:'+score.total+'%"><b>'+score.total+'/100</b></div>'+
 row(L('বাজেট মানা','Budget'),score.budget+'/50')+row(L('আয়ের উদ্বৃত্ত','Income left'),score.cash+'/30')+
 (score.progress===null?'':row(L('প্রথম সঞ্চয় লক্ষ্য','First savings goal'),score.progress+'/20'))+
 '<p>'+L('বাজেটের মধ্যে থাকলে ৫০। আয়ের অন্তত ২০% থাকলে ৩০। প্রথম সঞ্চয় লক্ষ্যের অগ্রগতিতে ২০। লক্ষ্য না থাকলে ৮০ থেকে ১০০-তে রূপান্তর। এটি ক্রেডিট স্কোর নয়।','50 for staying in budget, 30 for retaining 20% of income and 20 for first goal progress. Without a goal, 80 scales to 100. This is not a credit score.')+'</p>':
 '<p>'+L('স্কোর দেখতে এই মাসের আয় যোগ করুন এবং মাসিক বাজেট দিন।','Record income and set a monthly budget to see a score.')+'</p>'+btn('monthReport',L('আমার বাজেট','My budget')))
}
function reminderSettings(){
 const h=window.HishabPhone.reminderHour()
 modal(L('দৈনিক স্মরণ','Daily reminder'),'<p>'+L('আজ কোনো খরচ লেখা না থাকলে মনে করাবে। ফোনের ব্যাটারি সেটিংসে দেরি হতে পারে।','A reminder if no expense is recorded today. Android may delay delivery.')+'</p><label>'+L('ঘণ্টা (২৪ ঘণ্টা)','Hour (24-hour)')+'<select name="hour">'+opt('-1',L('বন্ধ','Off'),String(h))+Array.from({length:24},(_,i)=>opt(String(i),String(i).padStart(2,'0'),String(h))).join('')+'</select></label><label>'+L('মিনিট','Minute')+'<input name="minute" type="number" min="0" max="59" required value="'+(window.HishabPhone.reminderMinute?.()||0)+'"></label><label><input type="checkbox" name="smart61" style="width:auto" '+(window.HishabPhone.gardenOn?.()?'checked':'')+'> '+L('খরচ লিখলেও বাজেট ও সঞ্চয়ের স্মরণ চাই','Include budget and savings reminders even after logging')+'</label>',async f=>{window.HishabPhone.gardenEnable?.(f.has('smart61'));window.HishabPhone.reminderAt?window.HishabPhone.reminderAt(Number(f.get('hour')),Number(f.get('minute'))):window.HishabPhone.reminder(Number(f.get('hour')))},L('ঠিক করুন','Apply'),true)
}
window.addEventListener('reminderchange',()=>toast(window.HishabPhone.reminderHour()<0?L('স্মরণ বন্ধ আছে','Reminders off'):L('স্মরণ চালু হয়েছে','Reminder enabled')))


function budgetTools(balance){
 return standard({tx,today,cap:Number(plan.talk?.month||user.overallBudget||0),balance,plan,reserve:(stats().goalReserve||0)+reserve65({tools:plan.tools},month,owed51),L,money,esc,category,btn,row,masked:sessionStorage.hideMoney==='yes'})
}
function storyButton(){
 return btn('monthlyStory',stamp()+'<span><b>'+L('মাসের গল্প','Monthly story')+'</b><small>'+L('আমার ধরন ও সঞ্চয়','My profile & savings')+'</small></span><strong>↗</strong>','','storyLaunch')
}
import {growth,challenge,insight,alertKind,currencies} from './garden61.js'
const gardenKey=()=> 'challenge61:'+uid
function active61(){
 let c
 try{c=JSON.parse(localStorage.getItem(gardenKey()))}catch{}
 const state=challenge(c,plan.goals,today)
 if(state?.won&&!c.done&&!recovered){
  try{localStorage.setItem(gardenKey(),JSON.stringify({...c,done:true}))}catch{}
 }
 return state?{...state,target:c.target}:null
}
function local61(b,e,h,s){
 return $('lang').value==='hi-IN'?h:$('lang').value==='es-ES'?s:L(b,e)
}
function garden61(){
 const g=growth(plan.goals),c=active61(),hidden=sessionStorage.hideMoney==='yes'
 const title=local61('সঞ্চয়ের বাগান','Money Garden','बचत बगीचा','Jardín de ahorro')
 const stage=['🌱','🪴','🌳','🌸','🌳🪙'][g.stage]
 const summary=hidden?'••••':!g.target?L('প্রথম লক্ষ্য তৈরি করুন','Plant your first goal'):g.percent+'% · '+money(g.saved)+' / '+money(g.target)
 const badge=hidden?'':c?.won?L('🏆 চ্যালেঞ্জ সফল','🏆 Challenge complete'):c?.expired?L('সময় শেষ','Ended'):c?c.days+L(' দিন বাকি',' days left'):''
 return '<div class="gardenRow">'+btn('garden61','<span aria-hidden="true">'+(hidden?'🌿':stage)+'</span><div><b>'+title+'</b><small>'+summary+'</small><small>'+badge+'</small></div>','','grow61')+btn('style61','🎨 <span>'+local61('সাজান','Style','शैली','Estilo')+'</span>','','tune61')+'</div>'
}
import {forecast,favorite,repeatDraft,flowerWeek,plant} from './journey62.js'
const system62=window.matchMedia?.('(prefers-color-scheme: dark)')
function theme62(){
 const native=window.HishabPhone?.displayChoice?.('theme')
 const manual=native==='auto'?null:native||localStorage.getItem('hishab-dark')
 document.body.classList.toggle('dark',manual===null?!!system62?.matches:manual==='true')
}
function week62(){
 let data
 try{data=JSON.parse(localStorage.getItem('week62:'+uid))}catch{}
 if(!data||!Array.isArray(data.marks))return []
 return flowerWeek(data.start,data.marks,today,tx)
}
function badges62(){
 const wins=week62().filter(d=>d.status==='bloom').length
 const progress=growth(plan.goals)
 const regular=new Set(tx.filter(t=>!t.deleted&&t.date<=today).map(t=>t.date)).size
 return '<div class="badges62">'+[
  [regular>0,'✍️',L('প্রথম হিসাব','First entry')],[regular>=7,'📆',L('৭ দিন লিখেছি','7 days logged')],
  [progress.percent>=50,'🌳',L('অর্ধেক পথ','Halfway')],[progress.percent===100,'🏆',L('লক্ষ্য পূরণ','Goal reached')],
  [tx.filter(t=>!t.deleted&&t.date<=today).length>=100,'💎',L('১০০টি হিসাব','100 entries')],[wins>=1,'🌼',L('সাশ্রয়ী দিন','No spend')],[wins===7,'💐',L('সাত ফুল','7 flowers')]
 ].map(([earned,icon,name])=>'<span class="'+(earned?'earned':'')+'"><b>'+(earned?icon:'🔒')+'</b>'+name+'</span>').join('')+'</div>'
}
function bloom62(){
 if(sessionStorage.hideMoney==='yes')return toast(L('আগে অঙ্ক দেখান','Reveal balances first'))
 const days=week62()
 const count=days.filter(x=>x.status==='bloom').length
 const legend={spent:L('খরচ হয়েছে','Spent'),open:L('খরচ হয়নি?','No spend?'),bloom:L('ফুল ফুটেছে','Confirmed'),pending:L('দিন শেষ হয়নি','Pending')}
 modal(L('সাত দিনের ফুলবাগান','No Spend Challenge'),plant(growth(plan.goals).stage,count)+
 '<h3>'+count+' / 7 '+L('ফুল','flowers')+'</h3><p>'+L('দিন শেষ হলে খরচ হয়নি বলে নিশ্চিত করুন। পরে ওই দিনে খরচ যোগ করলে ফুল সরে যাবে। প্রয়োজনীয় খরচ বাদ দেবেন না। এই চ্যালেঞ্জ শুধু এই ডিভাইসে।','Confirm a day only after it ends. A later expense removes that flower. Keep essential spending. This challenge is local to this device.')+'</p>'+
 days.map(d=>btn('mark62',d.date+' · '+(d.status==='bloom'?'🌼 ':'')+legend[d.status],d.date,'line')).join('')+
 btn('start62',days.length?L('নতুন সপ্তাহ শুরু','Restart week'):L('আজ শুরু করুন','Start today'),'','green')+badges62())
}
function updateWeek62(date){
 if(recovered||sessionStorage.hideMoney==='yes')return
 refreshClock()
 const days=week62()
 let data={start:today,marks:[]}
 if(!date){
  if(days.length&&!confirm(L('পুরোনো ফুলের বদলে নতুন সপ্তাহ শুরু করবেন?','Replace this flower week?')))return
 }else{
  const item=days.find(d=>d.date===date)
  if(!item||!['open','bloom'].includes(item.status))return toast(L('শেষ হওয়া খরচহীন দিন বাছুন','Choose a completed day with no spending'))
  if(!confirm(date+' · '+(item.status==='open'?L('এই দিনে খরচ হয়নি?','Confirm no expenses?'):L('নিশ্চিতকরণ সরাবেন?','Undo confirmation?'))))return
  data={start:days[0].date,marks:days.filter(d=>d.date!==date&&d.status==='bloom').map(d=>d.date)}
  if(item.status==='open')data.marks.push(date)
 }
 localStorage.setItem('week62:'+uid,JSON.stringify(data))
 bloom62()
}
function future62(){
 if(sessionStorage.hideMoney==='yes')return toast(L('আগে অঙ্ক দেখান','Reveal balances first'))
 const balance=walletBalance(tx.filter(t=>!t.deleted&&t.date<=today),funds(plan))
 const x=forecast(tx,today,balance)
 const cap=Number(plan.talk?.month||user.overallBudget||0)
 modal(L('মাস শেষে কী থাকবে?','Future Me'),
 '<div class="stage61"><small>'+L('সম্ভাব্য ব্যালেন্স','Estimated balance')+'</small><h2>'+money(x.estimate)+'</h2>'+
 row(L('এখন আছে','Current balance'),money(balance))+row(L('এই মাসে খরচ','Spent so far'),money(x.spent))+
 row(L('বাকি দিনগুলোর সম্ভাব্য খরচ','Expected additional spending'),money(x.future))+
 (cap?row(L('বাজেটের তুলনায় অবশিষ্ট','Projected budget left'),money(cap-x.spent-x.future)):'')+'</div>'+
 '<p>'+L('এই মাসের '+x.days+' দিনের গড় ধরে পরের '+x.left+' দিনের অনুমান। নতুন আয় বা ভবিষ্যৎ বিল আলাদা করে ধরা হয়নি।','Projects the next '+x.left+' days from the first '+x.days+' days. No future income or separate bill adjustments.')+'</p>'+
 btn('extra51',L('এখন কিনতে পারব?','Can I afford this?'),'purchase','green'))
}
let recent63
function favorites63(){
 if(recent63?.source!==tx||recent63.day!==today||recent63.owner!==uid)recent63={source:tx,day:today,owner:uid,...favorite(tx,today)}
 return recent63
}
function smartHome62(){
 const hidden=sessionStorage.hideMoney==='yes'
 const {rank,entry}=hidden?{rank:new Map()}:favorites63()
 const tilesEl=$('tiles')
 const scores=[...tilesEl.children].map(b=>rank.get(b.dataset.v)||0)
 const ranked=[...tilesEl.children].map((b,i)=>({b,score:scores[i]})).sort((a,b)=>b.score-a.score||tiles.findIndex(t=>t[0]===a.b.dataset.v)-tiles.findIndex(t=>t[0]===b.b.dataset.v))
 ranked.forEach(({b},i)=>{if(tilesEl.children[i]!==b)tilesEl.insertBefore(b,tilesEl.children[i])})
 const repeat=entry&&category(entry.category_id)?.type==='expense'&&walletNames(plan).includes(entry.wallet)?btn('repeat62','↻ '+esc(entry.title)+' · '+money(entry.amount),'','repeat62'):''
 const controls=btn('future62',L('মাস শেষে','Future Me'))+btn('buy62',L('কিনতে পারব?','Afford it?'))+btn('calendar',L('ক্যালেন্ডার','Heatmap'))+btn('bloom62',L('ফুলবাগান','No spend'))
 const place=$('start').querySelector('.gardenRow')
 place.insertAdjacentHTML('afterend',repeat+'<div class="smart62">'+controls+'</div>')
}
function ask62(text){
 if(!/(কিনতে পার|কিনতে পারব|কেনা যাবে|কিনলে|afford|can i buy|kinte par)/iu.test(text))return false
 if(sessionStorage.hideMoney==='yes'){toast(L('আগে অঙ্ক দেখান','Reveal balances first'));return true}
 if(/can i afford|কিনতে পারব/.test(text)&&text.match(/\d+(?:\.\d+)?/g)?.length===1)return false
 extra51('purchase')
 const amount=spokenNumbers(text).match(/\d+(?:\.\d+)?/g)||[]
 if(amount.length===1){
  const input=$('edit').elements.price51
  input.value=amount[0];input.oninput()
 }
 return true
}

import {island,levels,findRows,monthFacts,thumbnail} from './hishu63.js'
const photoKey63=(owner,id)=>'photo63:'+owner+':'+id
function icon63(c,t){
 const photo=c&&localStorage.getItem(photoKey63(uid,c.id))
 const color=/^#[0-9a-f]{6}$/i.test(c?.color)?c.color:'#3858da'
 if(photo?.startsWith('data:image/jpeg;base64,'))return '<img class="custom63" alt="" style="border-color:'+color+'" src="'+esc(photo)+'">'
 if(t&&!c?.id?.startsWith('custom-')&&picture(t))return art(picture(t))
 return '<i class="custom63" style="border-color:'+color+'">'+esc(c?.icon||'◌')+'</i>'
}
function search63(saved){
 const owner=uid
 modal(L('সব লেনদেন খুঁজুন','Search all entries'),'<input type="search" id="find63" autocomplete="off" aria-label="'+L('খুঁজুন','Search')+'" placeholder="'+L('গত মাসে বিকাশ দিয়ে খাবারে কত খরচ?','Last month food via bKash')+'"><div id="matches63"></div>')
 const field=$('find63'),out=$('matches63')
 field.value=saved?.query||''
 const exact=document.createElement('input')
 exact.type='checkbox';exact.checked=!!saved?.exact
 const label=document.createElement('label')
 label.append(exact,L('ঠিক এই পরিমাণ','Exact amount'))
 out.before(label)
 let max=saved?.max||25
 field.capture=()=>{const state={query:field.value,exact:exact.checked,max,scroll:$('modal').scrollTop};return ()=>{if(owner===uid)search63(state)}}
 function draw(){
  if(owner!==uid||sessionStorage.hideMoney==='yes')return
  const labels=new Map(cats.map(c=>[c.id,c.name+' '+label72(c)]))
  const q=norm(field.value).trim()
  if(rollingDays(q)?.days===0){out.textContent=L('দিনের সংখ্যা স্পষ্ট করে লিখুন।','Enter a valid day count.');return}
  if(/নগদ/.test(q)&&!/নগদ\s+টাকা|নগদে|নগদের|nagad/.test(q)){
   out.textContent=L('নগদ টাকা (Cash) নাকি Nagad? পুরো নাম লিখুন।','Cash or Nagad? Enter the full name.')
   return
  }
  const rows=exact.checked?tx.filter(t=>!t.deleted&&/^৳?\s*\d+(\.\d{1,2})?$/.test(q)&&Number(q.replace('৳',''))===Number(t.amount)):search67(tx,q.replace(/^৳\s*/,''),today,k=>labels.get(k))
  out.innerHTML=(field.value.trim()?row(L('খরচ ','Spent ')+money(sum(rows)),L('আয় ','Income ')+money(sum(rows,'income'))):'')+'<small>'+rows.length+L('টি ফলাফল',' results')+'</small>'+(rows.length?timeline(rows.slice(0,max)):'')+(rows.length>max?'<button type="button" id="more63">'+L('আরও','More')+'</button>':'')
  if($('more63'))$('more63').onclick=()=>{max+=25;draw()}
 }
 field.oninput=()=>{max=25;draw()}
 exact.onchange=draw;draw();field.focus();$('modal').scrollTop=saved?.scroll||0
}
function hishu63(){
 const g=growth(plan.goals),yesterday=sum(tx.filter(t=>t.date===day(-1))),spent=sum(range(0))
 if(g.target&&g.percent===100)return L('লক্ষ্য পূর্ণ! আপনার দ্বীপ তৈরি।','Goal reached! Your island is complete.')
 if(g.target&&g.percent>=75)return money((Math.round(g.target*100)-Math.round(g.saved*100))/100)+L(' জমালেই লক্ষ্য পূর্ণ।',' to reach your savings goal.')
 if(yesterday&&spent&&spent<yesterday)return L('কালকের চেয়ে আজ এখন পর্যন্ত ','So far today, ')+money(Math.round((yesterday-spent)*100)/100)+L(' কম খরচ।',' less than yesterday.')
 if(spent)return L('আজকের খরচ ','Spent today ')+money(spent)
 return L('প্রথম খরচ লিখতে নিচে খরচ চাপুন।','Tap Expense to log a purchase.')
}
function journey63(key){
 const date=key===prev?new Date(month+'-01T12:00Z'):null
 if(date)date.setUTCDate(0)
 const cut=date?date.toISOString().slice(0,10):today
 const info=monthFacts(tx,cut)
 const fmt=n=>money(n/100), missing=L('তথ্য নেই','No entries')
 const g=growth(plan.goals)
 const panel=(a,b)=>'<div><small>'+a+'</small><b>'+esc(b)+'</b></div>'
 const diff=info.now-info.before
 modal(L('আমার মাসের গল্প','My Financial Journey'),
 '<div class="row">'+btn('journey63','‹',prev)+'<b>'+cut.slice(0,7)+'</b>'+btn('journey63','›',month)+'</div>'+
 '<div class="facts63">'+panel(L('সবচেয়ে বেশি খরচ','Highest spend'),info.peak?info.peak[0]+' · '+fmt(info.peak[1]):missing)+
 panel(L('শীর্ষ খাত','Top category'),info.category?(category(info.category[0])?.name||'—')+' · '+fmt(info.category[1]):missing)+
 panel(L('সেরা সপ্তাহ · আয় − খরচ','Best week · net'),info.best?L('সপ্তাহ ','Week ')+info.best[0]+' · '+fmt(info.best[1]):missing)+
 panel(L('আগের মাসের তুলনায় খরচ','Spending vs prior month'),info.priorCount?(diff>0?'↑ ':diff<0?'↓ ':'= ')+money(Math.abs(diff)):missing)+'</div>'+
 '<p>'+L('মাসের ১ তারিখ থেকে ৭ দিন করে সপ্তাহ। শুধু লেখা হিসাব থেকে একই তারিখ পর্যন্ত তুলনা।','Weeks start on day 1. Compares logged entries through the same day of each month.')+'</p>'+
 '<h3>'+L('বর্তমান অর্জন','Current achievements')+'</h3>'+badges62()+btn('garden61',L('দ্বীপ দেখুন','View island')+' · '+g.percent+'%','','green')+btn('monthlyStory',L('বিস্তারিত গল্প','Detailed story')))
}
function island63(g){
 const next=levels.find(x=>x>g.percent)
 return '<div class="isle63">'+island(g.percent)+'<div class="rewards68">'+prizes68()+'</div><strong>'+L('সঞ্চয়ের দ্বীপ','Savings Island')+' · '+g.percent+'%</strong><div class="steps63">'+levels.map((n,i)=>'<span class="'+(g.percent>=n?'won':'')+'">'+['🌱','🌳','🏡','🌷','🏝️'][i]+' '+n+'%</span>').join('')+'</div><small>'+(!g.target?L('শুরু করতে নিচে একটি লক্ষ্য দিন।','Add a goal below to begin.'):next?L('পরের ধাপের জন্য আরও ','Next unlock in ')+money(Math.ceil((Math.round(g.target*100)*next/100-Math.round(g.saved*100)))/100):L('অভিনন্দন! দ্বীপ পূর্ণ।','Your island is complete!'))+'</small><div class="preview63">'+btn('preview63',L('দ্বীপের নমুনা','Preview island'),100)+btn('goal',L('＋ লক্ষ্য','＋ Goal'),'','green')+'</div></div>'
}
import {reserve65,allowance,delay,convert} from './life64.js'
function today64(rows=byMonth(month),dayRows=range(0),total){
 const spent=sum(dayRows)
 const used=sum(rows.filter(t=>t.date<=today))
 const balance=total!==undefined&&!tx.some(t=>t.date>today)?total:walletBalance(tx.filter(t=>!t.deleted&&t.date<=today),funds(plan))
 const cap=Number(plan.talk?.month||user.overallBudget||0)
 const g=budgetTools(balance).g
 return {days:allowance(today,cap,used,balance).days,daily:g.limit,cap,spent,reserve:g.reserved}
}
function choices64(name,label,list,value){
 return '<label>'+label+'<select name="'+name+'">'+list.map(([k,t])=>opt(String(k),t,String(value))).join('')+'</select></label>'
}
function dashboard64(){
 const {days,daily,cap,reserve}=today64(),phone=window.HishabPhone
 
 const head=L('আজকের পরিকল্পনা','Plan today')
 modal(head,'<section class="day64"><small>'+L('আজ থেকে প্রতিদিনের আনুমানিক সীমা','Estimated per day from today')+'</small><strong>'+money(daily)+'</strong>'+
 L('বাকি '+days+' দিন · '+(cap?'মাসের বাজেট ও ব্যালেন্স অনুযায়ী':'শুধু ব্যালেন্স অনুযায়ী'),days+' days · '+(cap?'monthly budget and balance':'balance only'))+'<small>'+L('বিল, ঋণ ও সঞ্চয়ের জন্য রাখা · ','Bills, debts and savings reserved · ')+money(reserve)+'</small></section>'+
 '<div class="grid64">'+btn('time64','⏳ '+L('কেনাকাটার প্রভাব','Time machine'))+btn('fx64','⇄ '+L('মুদ্রা বদল','Convert'))+btn('challenge64','🌼 '+L('আজকের চ্যালেঞ্জ','Daily challenge'))+btn('style61','🎨 '+L('থিম','Theme'))+
 (phone?.reminder?btn('reminder41','⏰ '+L('স্মরণ','Reminder')):'')+(phone?.pinWidget?btn('pin51','▦ '+L('উইজেট','Widget')):'')+
 (phone?.toggleLock?btn('appLock','🔐 '+(phone.locked()?L('লক সরান','Disable lock'):L('ফিঙ্গারপ্রিন্ট / পিন','Biometric / PIN'))):'')+btn('backup','↓ '+L('ব্যাকআপ','Backup'))+'</div>'+
 choices64('first',L('হোমে আগে দেখান','Show first on Home'),[['balance',L('ব্যালেন্স','Balance')],['garden',L('বাগান','Garden')],['actions',L('আয় ও খরচ','Add entry')],['day',head]],localStorage['first64:'+uid]||'balance')+
 (phone?.widget64?'<label><input type="checkbox" name="widget" style="width:auto" '+(localStorage['widget64:'+uid]==='1'?'checked':'')+'>'+L('ফোনের উইজেটে আজকের খরচ প্রকাশ করুন। অ্যাপ লক থাকলে লুকানো থাকবে।','Show spending publicly on home widget. Hidden with app lock.')+'</label>':''),f=>{
 localStorage['first64:'+uid]=f.get('first')
 localStorage['widget64:'+uid]=f.has('widget')?'1':'0'
 },L('সাজিয়ে রাখুন','Save layout'),true)
}
function mount64(home,m,dayRows,total){
 const phone=window.HishabPhone,hide=sessionStorage.hideMoney==='yes'
 if(!home&&!phone?.widget64)return
 const {daily,spent}=home?today64(m,dayRows,total):{spent:sum(dayRows)}
 phone?.widget64?.(!recovered&&!hide&&localStorage['widget64:'+uid]==='1'?money(spent):'')
 if(!home||hide)return
 const root=$('start'),actions=root.querySelector('.actions')
 const limit=Number(localStorage['limit64:'+uid+':'+today]||0)
 const last=tx.find(t=>!t.deleted&&t.type==='expense'&&t.date<=today&&t.wallet&&category(t.category_id)&&!hidden(category(t.category_id)))
 actions.insertAdjacentHTML('afterend','<div class="panel64">'+btn('dash64','☀ '+L('আজকের প্রস্তাবিত সীমা','Suggested today')+' · '+money(daily)+' ›')+
 (last?btn('repeat64','↻ '+esc(last.title)+' · '+money(last.amount),last.id):'')+
 (limit?btn('challenge64',(spent<=limit?'🌼 ':'🍂 ')+money(spent)+' / '+money(limit)):'')+'</div>')
 const pick={garden:root.querySelector('.gardenRow'),actions,day:root.querySelector('.panel64')}[localStorage['first64:'+uid]]
 if(pick instanceof window.Element)root.prepend(pick)
}
function simulate64(fx){
 const base=user.currency||'BDT'
 const amount=field(L('পরিমাণ','Amount'),'amount','','number','required')
 const select=fx?choices64('currency',L('যে মুদ্রায় দেখবেন','Convert to'),currencies.filter(k=>k!==base).map(k=>[k,k]),'USD'):
 choices64('goal',L('লক্ষ্য','Goal'),plan.goals.map((g,i)=>[i,g.name]),0)
 if(!fx&&!plan.goals.length){modal(L('আগে সঞ্চয়ের লক্ষ্য দিন','Set a savings goal first'),btn('goal',L('＋ লক্ষ্য','＋ Goal')));return}
 modal(fx?L('মুদ্রা রূপান্তর','Currency calculator'):L('কেনাকাটার প্রভাব','Money Time Machine'),
 '<p>'+esc(base)+' · '+L('এটি নমুনা হিসাব। টাকা কাটবে না।','Preview only. No entries will change.')+'</p>'+select+amount+
 '<label>'+(fx?L('নিজের দেওয়া হার · ১ ','Manual rate per 1 ')+esc(base):L('প্রতিদিন কত জমাবেন','Daily saving'))+'<input type="number" name="rate" min="'+(fx?'0.00000001':'0.01')+'" step="'+(fx?'any':'0.01')+'"></label><output class="day64" aria-live="polite"></output>')
 const form=$('edit')
 form.oninput=()=>{
 const f=new FormData(form),price=Number(f.get('amount')),rate=Number(f.get('rate')),out=form.querySelector('output')
 out.textContent=''
 if(!(price>0&&rate>0&&form.checkValidity()))return
 try{
 if(fx)out.textContent=f.get('currency')+' '+convert(price,rate).toLocaleString()
 else{const g=plan.goals[Number(f.get('goal'))],n=delay(g.target,g.saved,price,rate)
 out.textContent=L('সঞ্চয়ের টাকা থেকে কিনলে আনুমানিক '+n+' দিন পিছোবে।','Using savings adds about '+n+' days.')}
 }catch{out.textContent=L('অঙ্ক দেখুন','Check amounts')}
 }
}
function daily64(){
 const {spent,daily}=today64(),key='limit64:'+uid+':'+today
 modal(L('হিশুর দৈনিক চ্যালেঞ্জ','Hishu daily challenge'),'<section class="day64">🦊 '+L('আজকের খরচ','Spent today')+' '+money(spent)+'</section><p>'+L('সীমার মধ্যে থাকলে হোমে ফুল ফুটবে। রাত শেষে চ্যালেঞ্জ শেষ। শূন্য দিলে বন্ধ।','Stay under your limit to keep a flower until midnight. Set zero to stop.')+'</p>'+field(L('আজকের মোট সীমা','Total limit today'),'limit',localStorage[key]||((minor(spent)+minor(daily))/100),'number','required'),f=>{localStorage[key]=String(minor(f.get('limit'))/100)},L('ঠিক করুন','Apply'),true)
}

import {season,avatar65,safeStory} from './wrapped65.js'
const pref65=k=>'h65:'+uid+':'+k
function face65(){return avatar65[Number(localStorage[pref65('avatar')])]||avatar65[0]}
import {pattern,impact,savingsInfo,savingsLabel,safeExtras} from './plus66.js'
const extraKey66=id=>'extras66:'+id
const extras66=()=>safeExtras(JSON.parse(localStorage.getItem(extraKey66(uid))||'{"wishes":[],"groups":[]}'))
function update66(fn){
 const data=extras66()
 fn(data)
 localStorage.setItem(extraKey66(uid),JSON.stringify(safeExtras(data)))
}
import {search67,week67,level67,subs67,stages67} from './smart67.js'
function backup67(){
 const copy=backupList()[0],stamp=copy?new Date(copy.time).toLocaleString(bn()?'bn-BD':'en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''
 return cloud||recovered?statusText():stamp?L('ফোনের কপি · ','Phone snapshot · ')+stamp:L('ব্যাকআপ যাচাই করুন','Check backup')
}

function letter67(){
 const w=week67(tx,today),g=growth(plan.goals)
 const diff=w.delta===0?L('আগের ৭ দিনের সমান খরচ।','Spending was unchanged.'):L('আগের ৭ দিনের তুলনায় ','Compared with the prior 7 days · ')+money(Math.abs(w.delta))+(w.delta<0?L(' কম খরচ।',' less spent.'):L(' বেশি খরচ।',' more spent.'))
 modal(L('হিশুর সাপ্তাহিক চিঠি','Hishu’s weekly letter'),'<section class="letter67"><small>'+w.start+' — '+today+'</small><h3>'+face65()+' '+esc(localStorage[pref65('nick')]||L('বন্ধু','Friend'))+',</h3>'+
 (w.count?'<p>'+L('গত ৭ দিনে আয় ','Last 7 days · income ')+money(w.income)+L(', খরচ ',', expenses ')+money(w.spent)+'.</p><p>'+(w.previous?diff:L('আগের ৭ দিনের হিসাব নেই।','No earlier week to compare.'))+'</p>':L('এই সাত দিনে হিসাব নেই।','No entries this week.'))+
 (w.top?row(esc(category(w.top[0])?.name||L('সর্বাধিক খরচ','Top category')),money(w.top[1]/100)):'')+
 (g.target?'<p>'+L('লক্ষ্য পূরণ ','Savings progress ')+g.percent+'%</p>'+bar(g.saved,g.target):'')+'</section>'+btn('map67',L('দিন ধরে দেখুন','View by day')))
}
function map67(){
 const dates=[],d=new Date(today+'T12:00Z'),totals=new Map()
 for(let n=0;n<84;n++){dates.unshift(d.toISOString().slice(0,10));d.setUTCDate(d.getUTCDate()-1)}
 for(const t of tx)if(!t.deleted&&t.type==='expense'&&t.date>=dates[0]&&t.date<=today)totals.set(t.date,(totals.get(t.date)||0)+minor(t.amount))
 const mean=[...totals.values()].reduce((a,b)=>a+b,0)/Math.max(1,totals.size)
 const cells=dates.map((k,i)=>{
 const n=totals.get(k)||0
 return '<button type="button" data-a="heat67" data-v="'+k+'" aria-label="'+k+' · '+money(n/100)+'" data-heat="'+heat(n,mean)+'">'+(i===0||k.endsWith('-01')?'<small>'+new Date(k+'T12:00Z').toLocaleDateString(bn()?'bn-BD':'en-GB',{month:'short'})+'</small>':'')+Number(k.slice(-2))+'</button>'
 }).join('')
 modal(L('১২ সপ্তাহের খরচ','12 weeks of spending'),'<section class="report65"><small>'+dates[0]+' → '+today+'</small><div class="map67">'+cells+'</div><p>'+L('🟩 কম · 🟨 মাঝারি · 🟥 বেশি। খরচের দিনগুলোর গড়ের তুলনায়। তারিখ চাপুন।','🟩 Low · 🟨 Medium · 🟥 High relative to spending-day average. Tap a date.')+'</p>'+btn('calendar',L('মাসের ক্যালেন্ডার','Monthly calendar'))+'</section>')
}
function quest67(){
 const g=growth(plan.goals),level=level67(g)
 const names=bn()?['প্রথম সঞ্চয়','টাকার বাগান','স্বপ্নের বাড়ি','সঞ্চয়ের দ্বীপ','সঞ্চয়ের রাজ্য']:['First savings','Money Garden','Dream house','Savings Island','Financial kingdom']
 const symbols=['🌱','🌳','🏡','🏝️','🏰']
 modal(L('সঞ্চয় অভিযান','Savings Adventure'),'<section class="report65"><div class="wrap65"><strong>'+(symbols[level-1]||'🌰')+' '+L('ধাপ ','Level ')+level+' / 5 · '+g.percent+'%</strong>'+bar(g.saved,g.target||1)+'</div>'+
 names.map((name,i)=>row(symbols[i]+' '+name,(level>i?'✓ ':'🔒 ')+(i?stages67[i]+'%':L('শুরু','Start')))).join('')+
 '<p>'+L('লক্ষ্যে জমানো টাকার সঙ্গে ধাপ বদলায়। কোনো ফি নেই।','Levels follow current goal progress. Always free.')+'</p>'+btn('page',L('লক্ষ্য দেখুন','View goals'),'Plan')+btn('garden61',L('বাগান','Garden'))+'</section>')
}
function subsDialog67(){
 const list=subs67(plan.bills||[],today)
 const monthly=list.filter(b=>b.used!==false).reduce((s,b)=>s+minor(b.amount),0)
 modal(L('সাবস্ক্রিপশন','Subscriptions'),'<section class="report65"><div class="day64">'+row(L('মাসে','Monthly'),money(monthly/100))+row(L('বছরে আনুমানিক','Annual estimate'),money(monthly*12/100))+'</div>'+
 btn('newSub67',L('＋ সাবস্ক্রিপশন','＋ Subscription'))+
 list.map(b=>btn('addBill',row(esc(b.name),money(b.amount))+'<small>'+(b.used===false?L('নিষ্ক্রিয়','Inactive'):b.paid===month?L('পরিশোধিত','Paid'):L('তারিখ ','Due day ')+b.due)+'</small>',b.i,'line')).join('')+
 '<p>'+L('মাসিক বিলের তালিকা থেকে। নিজে থেকে টাকা কাটে না।','Uses your monthly bills. No automatic charges.')+'</p>'+btn('page',L('বিল দেখুন','Manage bills'),'Plan')+'</section>')
}
function widgetDialog67(){
 const phone=window.HishabPhone
 if(!phone?.layout67)return
 const style=phone.style67(),owner=uid
 const choices=tx.filter(t=>t.type==='expense'&&!t.deleted&&category(t.category_id)&&!hidden(category(t.category_id))&&walletNames(plan).includes(t.wallet)).slice(0,30).map(t=>[t.id,t.title+' · '+money(t.amount)])
 const prev=localStorage[pref65('fav72')]
 if(prev&&!choices.some(x=>x[0]===prev))choices.push([prev,L('আগের নির্বাচন','Previous selection')])
 modal(L('উইজেট সাজান','Widget layout'),choices64('mode',L('বোতাম','Shortcuts'),[['0',L('সব','All')],['1',L('আয় ও খরচ','Income and expense')],['2',L('মাইক ও বাগান','Voice and garden')]],style%3)+
 choices64('tone',L('রং','Theme'),[['0',L('নীল','Navy')],['1',L('সবুজ','Green')],['2',L('বেগুনি','Purple')]],Math.floor(style/3))+
 choices64('fav',L('খরচ বোতাম · সেভের আগে দেখুন','Expense shortcut · review first'),[['',L('খালি ফর্ম','Empty form')],...choices],prev||'')+btn('pin51',L('ফোনে যোগ করুন','Pin widget'))+'<small>'+L('এই ফোনের সব হিসাব উইজেটে প্রযোজ্য।','Applies to all Hishab widgets here.')+'</small>',f=>{if(uid!==owner)return;localStorage[pref65('fav72')]=f.get('fav');phone.layout67(Number(f.get('mode'))+3*Number(f.get('tone')))},L('সেভ','Save'),true)
}

import {icons68,cards68,evaluate68,mood68,simulate68,validate68} from './experience68.js'
function menu68(){
 return [
 ['find63','স্মার্ট খোঁজ','Search'],['fix67','দ্রুত সংশোধন','Quick edit'],['letter67','হিশুর চিঠি','Weekly letter'],['map67','খরচের মানচিত্র','Heatmap'],
 ['subs67','সাবস্ক্রিপশন','Subscriptions'],['quest67','সঞ্চয় অভিযান','Adventure'],['widgets67','উইজেট সাজান','Widgets'],['sim68','মাস শেষে','Simulator'],
 ['run68','চ্যালেঞ্জ','Challenges'],['layout68','কার্ড সাজান','Layout'],['demo68','শিখে দেখুন','Try demo'],['wish66','ইচ্ছা ও প্রয়োজন','Wish or need'],
 ['list66','ইচ্ছের তালিকা','Wishlist'],['pool66','যৌথ সঞ্চয়','Save together'],['memory66','নিয়মিত খরচ','Money memory'],['wrap65','ফিরে দেখা','Wrapped'],
 ['profile65','আমার হোম','My home'],['copies','ব্যাকআপ','Backup'],['dash64','আজকের পরিকল্পনা','Plan today'],['introNext','ব্যবহার শিখুন','Quick tour']]
}
function choice68(i){
 const [a,b,e]=menu68()[i]
 return btn(a,'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons68[i]+'"/></svg><span>'+L(b,e)+(i===12?' · '+extras66().wishes.length:'')+'</span>','','tool68')
}
function hub66(){
 const section=(b,e,ids)=>'<h3>'+L(b,e)+'</h3><div class="grid68">'+ids.map(choice68).join('')+'</div>'
 modal(L('আরও সুবিধা','Explore'),'<section class="report65 hub68">'+
 '<div class="pair75">'+btn('garden61',L('🌱 সঞ্চয়ের বাগান','🌱 Money Garden'))+btn('monthlyStory',L('📖 মাসের গল্প','📖 Monthly story'))+'</div>'+btn('student72','🎓 '+L('শিক্ষার্থী','Student'))+btn('focus70',L('নিজের বাজেট ও মাসের হিসাব','Budgets & cash flow'))+btn('skin70',L('রং ও লেখা','Colors & text'))+section('প্রতিদিন','Daily',[0,1,14,18])+section('পরিকল্পনা','Plan',[7,8,4,5,11,12,13])+
 section('রিপোর্ট','Reports',[2,3,15])+section('সাজান ও শিখুন','Settings and help',[9,16,10,19,17,...(window.HishabPhone?.layout67?[6]:[])])+
 (!cloud?btn('bin70',L('মুছে ফেলা হিসাব · ৩০ দিন','Recycle bin · 30 days')):'')+btn('copies','↓ '+esc(backup67()),'','stamp67')+'</section>')
}
function local68(k,def){
 try{return JSON.parse(localStorage[pref65(k)]||'null')??def}catch{return def}
}
const runKey68=id=>'runs68:'+id
const runs68=()=>validate68(JSON.parse(localStorage.getItem(runKey68(uid))||'{"runs":[]}')).runs
function prizes68(){
 const saved=growth(plan.goals).saved
 return esc(localStorage[pref65('skin70')+'island']||['🌼','🌞','🌧️','🍂','🌾','🌨️'][Math.floor((Number(month.slice(5))-1)/2)])+runs68().filter(c=>evaluate68(c,tx,today,saved).earned).map(c=>c.cat?(c.days===3?'🌷':'🌳'):'⛲').join('')
}
function run68(){
 const runs=runs68(),saved=growth(plan.goals).saved
 const list=runs.map((c,i)=>{
 const s=evaluate68(c,tx,today,saved)
 const name=c.cat?esc(category(c.cat)?.name||L('নির্বাচিত খাত','Selected category')):money(c.goal)
 const status=s.earned?L('পুরস্কার পেয়েছেন','Reward earned'):s.closed?(s.met?L('যাচাই করুন','Review'):L('শেষ হয়েছে','Ended')):L('চলছে','Active')
 return '<section class="run68">'+row(name,status)+'<small>'+c.start+' → '+s.end+'</small><p>'+(c.cat?L('খরচের সংখ্যা ','Expenses ')+s.amount:L('সঞ্চয়ের পরিবর্তন ','Savings change ')+money(s.amount))+'</p>'+
 (s.closed&&s.met&&!c.confirmed?btn('claim68',L('হিসাব সম্পূর্ণ · পুরস্কার নিন','All entries logged · claim'),i,'green'):'')+'</section>'
 }).reverse().join('')
 modal(L('আমার চ্যালেঞ্জ','Challenges'),'<section class="report65">'+btn('new68',L('＋ শুরু করুন','＋ Start'),'','green')+
 '<p>'+L('১–৯০ দিন ঐচ্ছিক খরচ বন্ধ রাখুন বা নির্দিষ্ট অঙ্ক জমিয়ে রাখুন। এই ফোনে লেখা হিসাব ও লক্ষ্যের সঞ্চয় দিয়ে ফল দেখা হয়।','Choose 1–90 days to skip optional spending or grow savings. Based on recorded entries and saved goals here.')+'</p>'+list+btn('garden61',L('বাগানে যান','Garden'))+'</section>')
}
function new68(){
 const owner=uid
 const options=cats.filter(c=>c.type==='expense'&&!hidden(c)&&!/health|medicine|medical|স্বাস্থ্য|চিকিৎসা|ওষুধ/i.test(c.name)).sort((a,b)=>Number(/shopping|কেনাকাটা/i.test(b.name))-Number(/shopping|কেনাকাটা/i.test(a.name)))
 modal(L('নতুন চ্যালেঞ্জ','Start challenge'),choices64('days',L('সময়','Period'),[[3,L('৩ দিন','3 days')],[7,L('৭ দিন','7 days')],[30,L('৩০ দিনের সঞ্চয়','30-day savings')],['skip',L('নিজের সময় · খরচ বিরতি','Custom spending break')],['save',L('নিজের সময় · সঞ্চয়','Custom savings')]],3)+
 field(L('দিন · ১–৯০','Days · 1–90'),'span',14,'number','required max="90"')+choices64('cat',L('এই খাতে খরচ করব না','Skip spending on'),options.map(c=>[c.id,c.name]),'')+
 field(L('সঞ্চয় বাড়াব','Increase savings by'),'goal',1000,'number')+'<p>'+L('শুধু ঐচ্ছিক খরচ বাছুন। আজ থেকে শুরু। শেষে হিসাব মিলিয়ে পুরস্কার নিন।','Choose optional spending only. Starts today. Review at the end to claim.')+'</p>',f=>{
 if(owner!==uid)throw Error('Account changed')
 const mode=f.get('days'),save=mode==='30'||mode==='save',days=Number(f.get('span')||mode),cat=save?'':f.get('cat'),goal=cat?0:minor(f.get('goal'))/100
 const runs=runs68()
 if(!save&&!options.some(c=>c.id===cat))throw Error(L('ঐচ্ছিক খাত বাছুন','Choose a category'))
 if(!cat&&!goal)throw Error('Check amount')
 if(runs.some(c=>c.cat===cat&&!evaluate68(c,tx,today,0).closed))throw Error(L('এটি ইতিমধ্যে চলছে','Already active'))
 runs.push({days,cat,goal,start:today,base:growth(plan.goals).saved,confirmed:false})
 localStorage.setItem(runKey68(owner),JSON.stringify(validate68({runs})))
 return {open68:true,owner}
 },L('শুরু','Start'),true)
 const f=$('edit')
 f.onchange=()=>{const mode=f.elements.days.value,save=['30','save'].includes(mode);for(const [n,off] of [['span',!['skip','save'].includes(mode)],['goal',!save],['cat',save]]){f.elements[n].disabled=off;f.elements[n].closest('label').hidden=off}}
 f.onchange()
}
function claim68(i){
 const runs=runs68(),c=runs[i],s=evaluate68(c,tx,today,growth(plan.goals).saved)
 if(!s.met||!s.closed||c.confirmed)return
 c.confirmed=true;c.finish=growth(plan.goals).saved
 localStorage.setItem(runKey68(uid),JSON.stringify({runs}))
 gardenOpen()
}
function sim68(){
 const balance=walletBalance(tx.filter(t=>!t.deleted&&t.date<=today),funds(plan))
 const bills=reserve65(plan,month,owed51),x=forecast(tx,today,balance)
 modal(L('মাস শেষে কী থাকবে?','Month-end simulator'),'<section class="report65">'+row(L('বর্তমান ব্যালেন্স','Balance'),money(balance))+
 field(L('বকেয়া বিল ও ঋণ','Unpaid bills and debt'),'bills',bills,'number')+
 field(L('আরও খরচ হতে পারে','Other expected expenses'),'cost',x.future,'number')+
 field(L('আরও আয় হতে পারে','Expected extra income'),'earn',0,'number')+
 '<output class="day64" aria-live="polite"></output><small>'+L('এ মাসের দৈনিক গড় × বাকি দিন। গড়ে আগে দেওয়া বিলও থাকতে পারে। একই খরচ যেন দুবার না ধরে তা মিলিয়ে নিন। এই অনুমান সেভ হয় না।','Based on this month’s daily average × days left. Adjust for bills already in the average. Preview only.')+'</small></section>')
 const f=$('edit')
 f.oninput=()=>{
 const out=f.querySelector('output')
 try{const n=['bills','cost','earn'].map(k=>minor(f.elements[k].value||0)/100);out.textContent=L('সম্ভাব্য ব্যালেন্স ','Estimated balance ')+money(simulate68(balance,...n))}
 catch{out.textContent=L('অঙ্ক মিলিয়ে নিন','Check amounts')}
 }
 f.oninput()
}
function demo68(step=0){
 const n=Number(step)||0
 const line=[L('ধরুন আপনার কাছে ১,০০০ টাকা আছে।','Start with 1,000.'),L('চায়ের খরচ ৫০ টাকা। এখনো যোগ হয়নি।','Tea costs 50. Review it.'),L('বাকি ৯৫০। আপনার নিজের হিসাব বদলায়নি।','950 left. Your wallet is unchanged.')][n]
 modal(L('শেখার খাতা · নমুনা','Demo · sample only'),'<section class="report65"><div class="wrap65"><small>'+(n+1)+' / 3</small><strong>৳'+(n===2?'950':'1,000')+'</strong>'+line+'</div>'+
 btn('demo68',n===0?L('চা যোগ করুন','Add tea'):n===1?L('নমুনায় নিশ্চিত করুন','Confirm sample'):L('আবার দেখুন','Replay'),(n+1)%3,'green')+btn('close',L('বের হোন','Exit'))+'</section>')
}

const layoutNames68=()=>bn()?['ব্যালেন্স','আজকের পরিকল্পনা','সঞ্চয়ের বাগান','দ্রুত কাজ','হিশুর খবর']:['Balance','Plan today','Garden','Shortcuts','Hishu mood']
function layout68(draft){
 const order=draft||local68('layout68',cards68)
 const off=local68('hide68',[])
 modal(L('কার্ড সাজান','Arrange home'),'<section class="report65"><p>'+L('টিক তুলে লুকান। তীর দিয়ে ক্রম বদলান।','Uncheck to hide. Use arrows to reorder.')+'</p>'+order.map((k,i)=>'<div class="arr68"><label><input type="checkbox" name="card" value="'+k+'" '+(off.includes(k)?'':'checked')+'>'+layoutNames68()[cards68.indexOf(k)]+'</label>'+btn('up68','↑',k)+btn('down68','↓',k)+'</div>').join('')+
 '<label class="toggle66"><input type="checkbox" name="personal" '+(localStorage[pref65('personal68')]==='off'?'':'checked')+'>'+L('এই ফোনে বেশি ব্যবহৃত কাজ দেখান','Show frequent tools on this device')+'</label></section>',f=>{
 const all=[...$('edit').querySelectorAll('[name=card]')].map(n=>n.value)
 localStorage[pref65('layout68')]=JSON.stringify(all)
 localStorage[pref65('hide68')]=JSON.stringify(all.filter(k=>!f.getAll('card').includes(k)))
 localStorage[pref65('personal68')]=f.has('personal')?'on':'off'
 },L('সেভ','Save'),true)
}
function move68(b,up){
 const item=b.closest('.arr68'),sibling=up?item.previousElementSibling:item.nextElementSibling
 if(!sibling?.classList.contains('arr68'))return
 if(up)sibling.before(item);else sibling.after(item)
 b.focus()
}
function remember68(action){
 if(!uid||localStorage[pref65('personal68')]==='off'||sessionStorage.hideMoney==='yes')return
 if(!menu68().some(([a])=>a===action))return
 try{const counts=local68('freq68',{});counts[action]=(counts[action]||0)+1;localStorage[pref65('freq68')]=JSON.stringify(counts)}catch{}
}
import {validate70,pace,flow70,costMinutes,dates70} from './focus70.js'
const cycleKey70=id=>'cycles70:'+id
const cycles70=()=>validate70(JSON.parse(localStorage.getItem(cycleKey70(uid))||'{"cycles":[]}')).cycles
function write70(owner,list,next){
 const data=validate70({cycles:next})
 if(owner!==uid||JSON.stringify(cycles70())!==JSON.stringify(list))throw Error(L('আবার খুলুন','Please reopen'))
 localStorage.setItem(cycleKey70(owner),JSON.stringify(data))
}
function roll70(i){
 const owner=uid,list=cycles70(),c=list[i]
 if(!c||c.end>=today||list.length>=40)return
 const left=Math.max(0,pace(c,tx,today).left)
 const start=new Date(Date.parse(c.end)+86400000).toISOString().slice(0,10)
 const end=new Date(Date.parse(start)+Date.parse(c.end)-Date.parse(c.start)).toISOString().slice(0,10)
 modal(L('পরের সময়','Next period'),'<p>'+esc(c.name)+' · '+start+' → '+end+'</p>'+field(L('নতুন সীমা','New limit'),'cap',c.cap,'number','required')+
 '<label><input style="width:auto" type="checkbox" name="carry">'+L('আগের অবশিষ্ট যোগ করুন','Add unused amount')+' '+money(left)+'</label>',f=>{
 if(list.some(x=>x.start===start&&x.cat===c.cat&&x.name===c.name))throw Error(L('এই সময়ের বাজেট আছে','Period already exists'))
 write70(owner,list,[...list,{...c,start,end,cap:Math.round((Number(f.get('cap'))+(f.has('carry')?left:0))*100)/100}])
 },L('তৈরি করুন','Create'),true)
}
function cycle70(i){
 const owner=uid,list=cycles70(),c=list[i]||{name:'',start:today,end:today,cap:'',cat:''}
 const choices=[['',L('সব খরচ','All spending')],...cats.filter(x=>x.type==='expense').map(x=>[x.id,x.name])]
 if(!choices.some(([id])=>id===c.cat))choices.push([c.cat,L('পুরোনো খাত','Archived category')])
 modal(L('নিজের সময়ের বাজেট','Custom budget'),
 field(L('নাম','Name'),'label',c.name,'text','required maxlength="48"')+
 field(L('সীমা','Limit'),'cap',c.cap,'number','required')+
 field(L('শুরু','Start'),'from',c.start,'date','required')+field(L('শেষ দিনসহ','Through'),'until',c.end,'date','required')+
 choices64('cat',L('খাত','Category'),choices,c.cat)+
 '<p>'+L('শুধু এই ডিভাইস ও JSON ব্যাকআপে। মূল বাজেট বদলাবে না।','Device and JSON backup only. Does not change the main budget.')+'</p>'+
 (list[i]?'<label><input type="checkbox" name="drop">'+L('এই সীমা সরান, হিসাব থাকবে','Remove this limit only')+'</label>':''),
 f=>{
  const v={name:f.get('label').trim(),cap:Number(f.get('cap')),start:f.get('from'),end:f.get('until'),cat:f.get('cat')}
  const next=list.slice()
  if(f.has('drop'))next.splice(Number(i),1)
  else{
   if(!v.name||v.cap<=0||v.start>v.end||(!list[i]&&list.length>=40))throw Error(L('নাম, সীমা ও তারিখ দেখুন। সর্বোচ্চ ৪০টি।','Check dates, name and amount. Up to 40 budgets.'))
   next[list[i]?Number(i):next.length]=v
  }
  write70(owner,list,next)
 },L('সংরক্ষণ','Save'),true)
}
import {pace72,schedule72,pie72} from './rc72.js'
import {DEFAULT_LOCAL_CATEGORIES as defaults72} from './api.js'
const names72=['খাবার','বাজার','যাতায়াত','বিল','বাসাভাড়া','কেনাকাটা','স্বাস্থ্য','শিক্ষা','বিনোদন','অন্যান্য খরচ','বেতন','ফ্রিল্যান্স','ব্যবসা','উপহার ও বোনাস','অন্যান্য আয়']
function label72(c,name=c?.name){
 const i=defaults72.findIndex(x=>x.name===name&&x.type===c?.type&&x.icon===c.icon)
 return bn()&&i>=0?names72[i]||name:name
}
function speed72(){
 const cap=Number(plan.talk?.month||user.overallBudget||0)
 const spent=sum(byMonth(month).filter(t=>t.date<=today))
 const p=pace72(today,cap,spent),fund=plan.planner52
 const days=fund?.essential>0?Math.floor(minor(fund.savings)*30/minor(fund.essential)):null
 const meter=(name,n,color)=>'<div>'+row(name,n+'%')+'<div class="track71"><i style="width:'+Math.min(100,n)+'%;background:'+color+'"></i></div></div>'
 return '<div class="pace72">'+(p.used===null?'':'<div class="ring72" style="--pct:'+Math.min(p.used,100)+'%"><b>'+p.used+'%</b></div>')+meter(L('মাস পার হয়েছে','Month elapsed'),p.time,'#6082ed')+
 (p.used===null?btn('page',L('মাসিক বাজেট দিন','Set monthly budget'),'Plan'):meter(L('বাজেট খরচ','Budget used'),p.used,p.fast?'#d76527':'#12836d')+
 '<small>'+ (p.used>100?L('বাজেট ছাড়িয়েছে','Over budget'):p.fast?L('সময়ের তুলনায় খরচ দ্রুত হচ্ছে','Spending ahead of pace'):L('খরচের গতি সীমার মধ্যে','Within pace'))+'</small>')+
 btn('plan52','🛟 '+L('জরুরি তহবিল','Emergency fund')+(days===null?' ›':' · ≈ '+days+L(' দিন',' days')),'fund')+
 (days!==null?bar(fund.savings,fund.essential*6)+'<small>'+L('৬ মাসের লক্ষ্যে অগ্রগতি · মাস ৩০ দিন ধরে','Progress to six months · 30 days per month')+'</small>':'')+
 btn('calendar',L('ক্যালেন্ডার ও সম্ভাব্য হিসাব','Calendar & predictions'))+'</div>'
}
function student72(){
 const on=localStorage[pref65('student72')]==='1'
 modal(L('শিক্ষার্থী মোড','Student mode'),'<p>'+L('হাতখরচ, মেস ও পড়াশোনার হিসাব এক জায়গায়।','Pocket money, shared meals and study expenses.')+'</p><div class="grid68">'+
 btn('cycle70',L('হাতখরচের সীমা','Pocket budget'))+btn('campus72',L('হাতখরচ পেলাম','Allowance received'),'Other Income')+
 btn('campus72',L('টিউশন ফি','Tuition'),'Education')+btn('campus72',L('মেসের খাবার','Meals'),'Food & Dining')+
 btn('campus72',L('বাস ভাড়া','Bus fare'),'Transport')+btn('family',L('বিল ভাগ','Split bill'))+'</div>'+
 btn('toggle72',on?L('হোম থেকে সরান','Unpin from home'):L('হোমে রাখুন','Pin to home'),'','green'))
}
function campus72(kind){
 const item={'Other Income':L('হাতখরচ','Allowance'),Education:L('টিউশন ফি','Tuition'),'Food & Dining':L('মেসের খাবার','Meals'),Transport:L('বাস ভাড়া','Bus fare')}[kind]
 const c=cats.find(x=>x.name===kind&&!hidden(x)&&x.type===(kind==='Other Income'?'income':'expense'))
 review([{title:item,date:today,category_id:c?.id||'',wallet:'Cash'}])
}
function repeat72(){
 const t=tx.find(t=>t.id===localStorage[pref65('fav72')]&&t.type==='expense'&&!t.deleted&&category(t.category_id)&&!hidden(category(t.category_id))&&walletNames(plan).includes(t.wallet))
 if(t)review([repeatDraft(t,today)])
 else document.querySelector('#start [data-a="add"]')?.click()
}

function report71(from=month+'-01',to=today,filter=''){
 const owner=uid,rows=tx.filter(t=>!t.deleted&&t.date>=from&&t.date<=to&&(!filter||wallet(t)===filter))
 const income=sum(rows,'income'),spent=sum(rows),groups=new Map()
 for(const t of rows)if(t.type==='expense'){
 const k=label72(category(t.category_id))||t.category_name||'—'
 groups.set(k,(groups.get(k)||0)+minor(t.amount))
 }
 const list=[...groups].sort((a,b)=>b[1]-a[1])
 const totals=[L('আয়','Income')+'  '+money(income),L('খরচ','Expenses')+'  '+money(spent),L('পার্থক্য','Net')+'  '+money((minor(income)-minor(spent))/100)]
 const details=list.map(([k,n])=>k+' · '+money(n/100)+' · '+Math.round(n/Math.max(1,spent))+'%')
 const title=from+' → '+to+' · '+(filter||L('সব ওয়ালেট','All wallets'))
 const draw=list.map(([k,n],i)=>'<div>'+row(esc(k),money(n/100))+'<div class="track71"><i style="width:'+Math.min(100,n/Math.max(.01,spent))+'%;background:hsl('+(160+i*71)%360+',59%,44%)"></i></div></div>').join('')
 modal(L('টাকার প্রবাহ','Cash flow'),'<section class="sheet71"><div class="range71">'+field(L('শুরু','From'),'start',from,'date','required')+field(L('শেষ','Through'),'end',to,'date','required')+'</div>'+
 choices64('account',L('ওয়ালেট','Account'),[['',L('সব','All')],...walletNames(plan).map(w=>[w,w])],filter)+
 btn('range71',L('প্রয়োগ','Apply'))+
 '<h3>'+esc(title)+'</h3><div class="net71">'+totals.map(t=>'<div>'+esc(t).replace('  ','<b>')+'</b></div>').join('')+'</div><p>'+L('খরচের ভাগ','Expense shares')+'</p>'+pie72(list.map(x=>x[1]))+draw+
 '<p>'+L('শুধু আয় ও খরচ। নিজের ওয়ালেটের মধ্যে স্থানান্তর বাদ।','Income and expenses only. Internal transfers excluded.')+'</p>'+
 btn('pdf71',L('প্রিন্ট / PDF','Print / PDF'),'','green')+'</section>')
 const form=$('edit')
 form.querySelector('[data-a=range71]').onclick=()=>{
 const a=form.elements.start.value,b=form.elements.end.value
 if(!a||!b||b<a){$('err').textContent=L('তারিখ দেখুন','Check dates');return}
 if(owner===uid)report71(a,b,form.elements.account.value)
 }
 form.querySelector('[data-a=pdf71]').onclick=()=>{
 if(owner!==uid||sessionStorage.hideMoney==='yes')return
 const a=form.elements.start.value,b=form.elements.end.value,w=form.elements.account.value
 if(a!==from||b!==to||w!==filter){
  if(!a||!b||b<a){$('err').textContent=L('তারিখ দেখুন','Check dates');return}
  report71(a,b,w)
  $('err').textContent=L('নতুন রিপোর্ট দেখুন। PDF পেতে আবার চাপুন।','Review updated report and tap PDF again.')
  return
 }
 const cell=x=>'<td>'+esc(x)+'</td>'
 const stats=totals.map(x=>'<div>'+esc(x)+'</div>').join('')
 const lines=rows.map(t=>'<tr>'+[t.date,wallet(t),t.title,label72(category(t.category_id),t.category_name)||'—',(t.type==='expense'?'−':'+')+money(t.amount)].map(cell).join('')+'</tr>').join('')
 const high=Math.max(income,spent,.01)
 const compare=[income,spent].map((v,i)=>'<div style="margin:8px 0;height:10px;width:'+v/high*100+'%;background:'+(i?'#e55c34':'#148c78')+'"></div>').join('')
 const plain='<style>.rep72{font:13px/1.6 sans-serif;color:#14234c;background:white;print-color-adjust:exact;-webkit-print-color-adjust:exact}.rep72 h1{color:#137664}.rep72 table{border-collapse:collapse;width:100%;table-layout:fixed}.rep72 td,.rep72 th{padding:7px;text-align:left;overflow-wrap:anywhere;border-bottom:1px solid #dadde8}.rep72 th{background:#e7f6f2}.rep72 tr{break-inside:avoid}.rep72 .data72{display:flex;align-items:center;gap:24px;font-size:15px;font-weight:bold;break-inside:avoid}</style><div class="rep72"><h1>Hishab</h1>'+esc(title)+'<br>'+L('তৈরির তারিখ','Generated')+' · '+esc(today)+
 '<div class="data72">'+pie72(list.map(x=>x[1]))+'<div style="flex:1">'+stats+compare+'</div></div>'+
 details.map((x,i)=>'<div><span style="color:hsl('+(160+i*71)%360+',59%,38%)">● </span>'+esc(x)+'</div>').join('')+
 '<h3>'+L('লেনদেন','Transactions')+'</h3><table><thead><tr>'+[L('তারিখ','Date'),L('ওয়ালেট','Wallet'),L('বিবরণ','Details'),L('খাত','Category'),L('টাকা','Amount')].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+lines+'</tbody></table></div>'
 if(window.HishabPhone&&!window.HishabPhone.report71){$('err').textContent=L('এই সংস্করণে প্রিন্ট নেই','Printing not available');return}
 if(window.HishabPhone?.report71){
 if(!window.HishabPhone.report71(plain))$('err').textContent=L('আবার চেষ্টা করুন বা সময় কমিয়ে নিন','Retry or choose a shorter period')
 }else{
 const print=document.createElement('section');print.id='paper71';print.innerHTML=plain;document.body.append(print)
 try{window.print()}finally{print.remove()}
 }
 }
}
function focus70(){
 const data=flow70(tx,today,100),a=today64()
 const share=Math.round(data.spent/Math.max(1,data.income+data.spent)*100)
 modal(L('আমার টাকার হিসাব','My money'),'<section class="focus70">'+
 row(L('আজ আরও খরচের আনুমানিক সীমা','Estimated room today'),money(a.daily))+
 btn('dash64',L('হিসাব দেখুন','Show calculation'))+speed72()+
 '<h3>'+L('এই মাসের আয় ও খরচ','Income and spending this month')+'</h3>'+
 row('↗ '+money(data.income),'↘ '+money(data.spent))+
 (data.spent+data.income?'<div class="flow70" style="--spent:'+share+'%"></div>':'')+
 row(L('আয় থেকে খরচ বাদে','Net'),money(data.net))+
 row(L('প্রতিটি ','Each ≤ ')+money(100)+L(' বা কম · ',' · ')+data.count,money(data.small))+
 btn('print',L('প্রবাহ ও PDF','Cash flow & PDF'))+btn('clock70',L('কত ঘণ্টার কাজ?','Hours of work'))+btn('sim68',L('মাস শেষে','Forecast'))+
 '<h3>'+L('নিজের সময়ের বাজেট','Custom budgets')+'</h3>'+
 btn('cycle70',L('＋ বেতন থেকে বেতন, ভ্রমণ বা অন্য সময়','＋ Pay cycle, trip or other dates'),'','green')+
 cycles70().map((c,i)=>{
 const p=pace(c,tx,today)
 return '<article>'+btn('cycle70',esc(c.name)+' ✎',i)+'<small>'+esc(c.start+' → '+c.end)+'</small>'+
 row(money(p.used)+' / '+money(c.cap),money(p.left)+' '+L('বাকি','left'))+bar(p.used,c.cap)+
 (p.days?row(L('প্রতি দিন','Per day'),money(p.daily)):(cycles70().length<40?btn('roll70',L('পরের সময় তৈরি','Start next period'),i):L('শেষ','Ended')))+'</article>'
 }).join('')+'</section>')
}
function clock70(){
 modal(L('সময় দিয়ে দাম মাপুন','Time is money'),field(L('প্রতি ঘণ্টায় আয়','Hourly income'),'hour','','number')+field(L('জিনিসের দাম','Price'),'price','','number')+'<output class="time70" aria-live="polite"></output>')
 const f=$('edit')
 f.oninput=()=>{
 const out=f.querySelector('output')
 try{const n=costMinutes(f.elements.price.value,f.elements.hour.value)
 out.textContent=Math.floor(n/60)+L(' ঘণ্টা ',' h ')+n%60+L(' মিনিট',' min')}
 catch{out.textContent=L('দাম ও ঘণ্টাপ্রতি আয় দিন','Enter price and hourly income')}
 }
}
function recoverDraft70(){
 const key=pref65('draft70')
 try{
  const d=JSON.parse(localStorage.getItem(key))
  if(d&&d.at>Date.now()-86400000&&d.owner===uid&&d.row&&typeof d.row.title==='string'&&typeof d.row.amount==='string'){
   const {title,amount,date,wallet,category_id}=d.row
   return {title,amount,date,wallet,category_id}
  }
  if(d)localStorage.removeItem(key)
 }catch{}
}
function skin70(){
 const key=pref65('skin70'),owner=uid
 modal(L('রং ও লেখা','Colors & text'),choices64('tone',L('রং','Palette'),[['auto',L('আগের রং','Original')],['ocean','🌊 '+L('সমুদ্র','Ocean')],['leaf','🌿 '+L('সবুজ','Emerald')],['dusk','🌇 '+L('গোধূলি','Sunset')],['lilac','🪻 '+L('ল্যাভেন্ডার','Lavender')],['black','AMOLED']],localStorage[key]||'auto')+
 choices64('size',L('লেখা','Text'),[['auto',L('স্বাভাবিক','Normal')],['large',L('বড়','Large')]],localStorage[key+'size']||'auto')+
 choices64('island',L('দ্বীপের সাজ','Island decor'),[['','—'],['🌴🐦','🌴🐦'],['🌸🏡','🌸🏡'],['🏕️🦋','🏕️🦋'],['🌲⛄','🌲⛄']],localStorage[key+'island']||'')+
 (!cloud?'<label><input type="checkbox" style="width:auto" name="draft" '+(localStorage[key+'draft']==='yes'?'checked':'')+'>'+L('নতুন হাতে লেখা হিসাবের শেষ খসড়া এই ডিভাইসে রাখুন। ২৪ ঘণ্টার মধ্যে ফেরানো যায়।','Keep last unfinished manual entry on this device. Recover within 24 hours.')+'</label>':''),
 f=>{if(owner!==uid)return;localStorage[key]=f.get('tone');localStorage[key+'size']=f.get('size');localStorage[key+'island']=f.get('island')
 if(!cloud){localStorage[key+'draft']=f.has('draft')?'yes':'no';if(!f.has('draft'))localStorage.removeItem(pref65('draft70'))}},L('প্রয়োগ','Apply'),true)
}
function home70(home){
 document.body.dataset.tone70=localStorage[pref65('skin70')]||'auto'
 document.body.dataset.size70=localStorage[pref65('skin70size')]||'auto'
 if(!home||sessionStorage.hideMoney==='yes')return
 const root=$('start'),sky=root.querySelector('.sky60'),actions=root.querySelector('.actions'),panel=root.querySelector('.panel64')
 if(sky&&actions&&!localStorage[pref65('layout68')]&&localStorage.hand63!=='1'&&!localStorage['first64:'+uid]){
  sky.after(actions)
  if(panel)actions.after(panel)
 }
 const host=$('start').querySelector('.panel64')||$('start').querySelector('.actions')
 if(!host)return
 if(!cloud&&localStorage[pref65('skin70')+'draft']==='yes'&&recoverDraft70())host.insertAdjacentHTML('afterend',btn('draft70',L('অসম্পূর্ণ হিসাব দেখুন','Review unfinished entry'),'','today70'))
 const yesterday72=sum(tx.filter(t=>t.date===day(-1))),now72=sum(range(0))
 if(yesterday72>0&&now72>0&&!root.querySelector('.compare72')){
 const mood=root.querySelector('.mood68 button')
 if(mood&&mood.textContent.includes('😊'))mood.textContent='🦊 '+(now72===yesterday72?L('গতকালের সমান','Same as yesterday'):L('গতকালের চেয়ে ','vs yesterday ')+money(Math.abs(now72-yesterday72))+(now72>yesterday72?L(' বেশি',' more'):L(' কম',' less')))
 }
 if(localStorage[pref65('student72')]==='1')host.insertAdjacentHTML('afterend',btn('student72','🎓 '+L('শিক্ষার্থী · হাতখরচ ও মেস','Student · pocket money'),'','today70'))
 const count=extras66().wishes.filter(x=>x.due&&x.due<=Date.now()).length
 if(count)host.insertAdjacentHTML('afterend',btn('list66',L('ইচ্ছের তালিকা আবার দেখুন','Review wishlist')+' · '+count,'','today70'))
 host.insertAdjacentHTML('afterend',btn('focus70','<span>◷ '+L('বাজেট ও রিপোর্ট','Budget & reports')+'</span><strong>'+L('আজ','Today')+' · '+money(sum(range(0)))+' ›</strong>','','today70'))
}

function home68(){
 if(sessionStorage.hideMoney==='yes')return
 const root=$('start'),sky=root.querySelector('.sky60')
 if(!sky)return
 const counts=localStorage[pref65('personal68')]==='off'?{}:local68('freq68',{})
 const fav=menu68().map(([a],i)=>({i,n:counts[a]||0})).filter(x=>x.n>=2&&x.i!==9&&x.i!==16).sort((a,b)=>b.n-a.n).slice(0,2)
 const g=growth(plan.goals),spent=sum(byMonth(month).filter(t=>t.date<=today))
 const mood=mood68(Number(plan.talk?.month||user.overallBudget||0),spent,g.saved,g.target,today)
 const note={party:L('🥳 লক্ষ্য পূর্ণ!','🥳 Goal reached!'),think:L('🤔 বাজেটটা দেখে নিই','🤔 Check your budget'),start:L('🌱 নতুন মাস, নতুন শুরু','🌱 A fresh month'),happy:L('😊 আজকের হিসাব দেখি','😊 Review today')}[mood]
 const strip=root.querySelector('.strip65')
 sky.insertAdjacentHTML('afterend','<div class="mood68">'+btn('letter67',note)+btn('sim68',L('মাস শেষে ↗','Month end ↗'))+'</div>')
 if(fav.length)root.querySelector('.mood68').insertAdjacentHTML('afterend','<div class="grid68 fav68">'+fav.map(x=>choice68(x.i)).join('')+'</div>')
 const nodes={balance:sky,garden:root.querySelector('.gardenRow'),day:root.querySelector('.panel64'),shortcuts:root.querySelector('.tools63'),mood:root.querySelector('.mood68')}
 for(const k of local68('hide68',[]))if(nodes[k])nodes[k].hidden=true
 if(localStorage[pref65('layout68')]){
 let anchor=strip
 for(const k of local68('layout68',cards68)){
 const node=nodes[k]
 if(!node)continue
 anchor.after(node);anchor=node
 if(k==='balance'&&localStorage.hand63!=='1'){const actions=root.querySelector('.actions');node.after(actions);anchor=actions}
 }
 }
}

function wish66(i){
 const w=i===''?null:extras66().wishes[Number(i)]
 const cap=Number(plan.talk?.month||user.overallBudget||0),spent=sum(byMonth(month).filter(t=>!t.deleted&&t.date<=today))
 modal(L('ইচ্ছা নাকি প্রয়োজন?','Wish or need?'),
 field(L('কী কিনবেন','Item'),'wishName',w?.name||'','text','required maxlength="60"')+
 field(L('দাম','Price'),'price',w?.price||'','number','required')+
 choices64('kind',L('ধরন','Type'),[['wish',L('ইচ্ছা','Wish')],['need',L('প্রয়োজন','Need')]],w?.kind||'wish')+
 choices64('cool',L('হোমে মনে করান','Remind on home'),[['0',L('বন্ধ','Off')],['24',L('২৪ ঘণ্টা পরে','After 24 hours')],['72',L('৩ দিন পরে','After 3 days')],['168',L('৭ দিন পরে','After 7 days')]],String(w?.hours||0))+
 '<output class="day64" aria-live="polite"></output><div class="grid64">'+btn('buy66',L('এখন কিনব','Buy now'))+
 btn('keep66',L('পরে কিনব','Save for later'),i)+(w?btn('drop66',L('তালিকা থেকে সরান','Remove from list'),i):'')+'</div>'+
 '<small>'+L('এই ফোনে তালিকা থাকে। কেনার আগে অঙ্ক দেখুন।','List stays on this device. Review before recording.')+'</small>')
 const f=$('edit')
 f.oninput=()=>{
 const out=f.querySelector('output')
 try{
 const r=impact(cap,spent,f.elements.price.value)
 out.textContent=r.pct===null?L('আগে মাসিক বাজেট দিন','Set a monthly budget for a comparison'):
 L('কিনলে বাজেটের ','After purchase · ')+r.pct+'% · '+(r.left<0?L('বেশি ','over '):L('বাকি ','left '))+money(Math.abs(r.left))
 }catch{out.textContent=''}
 }
 f.oninput()
}
function decide66(a,v){
 const f=$('edit'),name=f.elements.wishName.value.trim(),price=Number(f.elements.price.value),kind=f.elements.kind.value
 if(a!=='drop66'&&(!f.reportValidity()||!name||!(price>0))){$('err').textContent=L('নাম ও দাম দিন','Enter name and price');return}
 if(a==='buy66'){
 const c=cats.find(c=>c.type==='expense'&&!hidden(c)&&/shopping|কেনাকাটা/i.test(c.name))
 return review([{title:name,amount:price,category_id:c?.id||'',date:today,wallet:'Cash'}])
 }
 if(a==='drop66'&&!confirm(L('তালিকা থেকে সরাবেন?','Remove this wish?')))return
 const hours=Number(f.elements.cool.value)
 update66(d=>{if(a==='drop66')d.wishes.splice(Number(v),1);else d.wishes[v===''?d.wishes.length:Number(v)]={name,price,kind,...(hours?{hours,due:Date.now()+hours*3600000}:{})}})
 render();list66()
}
function list66(){
 modal(L('ইচ্ছের তালিকা','Wishlist'),btn('wish66',L('＋ নতুন','＋ Add'))+extras66().wishes.map((w,i)=>btn('wish66',row((w.kind==='need'?'★ ':'♡ ')+esc(w.name),money(w.price)),i,'line')).join(''))
}
function memory66(){
 const p=pattern(tx,today)
 modal(L('নিয়মিত খরচ','Money memory'),p?'<p>'+esc(p.t.title)+' · '+money(p.t.amount)+' · '+esc(p.t.wallet)+'</p><p>'+p.days.size+L(' দিন একই খরচ হয়েছে। আজও কি হয়েছে?',' matching days. Again today?')+'</p>'+btn('repeat64',L('হ্যাঁ · দেখে নিন','Yes · review'),p.t.id,'green')+btn('close',L('না','No')):
 L('গত ৪৫ দিনে ৩ দিন একই খরচ হলে এখানে দেখাবে। আজ লেখা থাকলে আবার দেখাবে না।','Suggestions appear after three matching days in 45 days. Today’s entries are excluded.'))
}
let poolState66
const remember66=id=>update66(d=>{if(!d.groups.includes(id))d.groups.push(id)})
function pool66(){
 if(!cloud)return modal(L('যৌথ সঞ্চয়','Save together'),'<p>'+L('বন্ধুদের সঙ্গে লক্ষ্য রাখতে লগইন করুন। ব্যক্তিগত হিসাব আলাদা থাকবে।','Sign in to share goals. Your ledger stays separate.')+'</p>'+btn('login',L('লগইন','Sign in')))
 modal(L('যৌথ সঞ্চয়','Save together'),'<p>'+L('আপনার আইডি','Your ID')+' <code>'+esc(uid)+'</code></p><p>'+L('অংশ নিতে মালিককে আপনার আইডি দিন। সদস্যরা নাম, আইডি ও জমার হিসাব দেখবেন। টাকা পাঠানো হয় না।','Give the owner your ID to join. Members see names, IDs and deposits. No money moves.')+'</p>'+
 btn('create66',L('＋ লক্ষ্য','＋ Goal'))+btn('join66',L('আইডি দিয়ে খুলুন','Open by ID'))+
 extras66().groups.map(id=>btn('group66','🌱 '+esc(localStorage[pref65(id)]||id),id,'line')).join(''))
}
async function group66(id){
 const owner=uid,service=cloud,group=await service.family.read(id)
 if(owner!==uid||service!==cloud)return
 const info=savingsInfo(group)
 remember66(id);localStorage[pref65(id)]=info.title
 poolState66={id,owner,service,group}
 modal(info.title,'<section class="day64">'+money(info.saved)+' / '+money(info.target)+bar(info.saved,info.target)+'</section><p>'+L('লক্ষ্যের আইডি','Goal ID')+' <code>'+esc(id)+'</code></p>'+
 btn('group66',L('↻ আপডেট','↻ Refresh'),id)+
 (group.owner===uid?btn('invite66',L('＋ সদস্য','＋ Member')):'')+
 (Object.keys(group.members).length>=2?btn('deposit66',L('＋ জমা লিখুন','＋ Log deposit'),'','green'):L(' আগে সদস্য যোগ করুন',' Add a member first'))+
 Object.entries(group.members).map(([k,n])=>row(esc(n),money(group.entries.filter(e=>e.payer===k).reduce((s,e)=>s+e.cents,0)/100)+(group.owner===uid&&k!==uid?btn('remove66',L('সরান','Remove'),k):''))).join('')+
 group.entries.map(e=>row(esc(e.date)+' · '+esc(group.members[e.payer]||L('সাবেক সদস্য','Former member')),money(e.cents/100))).join(''))
}
function poolAction66(a,v){
 const owner=uid,service=cloud,ctx=poolState66,op=crypto.randomUUID()
 const name=field(L('নাম','Name'),'name','','text','required maxlength="32"')
 const amount=field(L('পরিমাণ','Amount'),'amount','','number','required')
 const id=field(L('আইডি','ID'),'id','','text','required')
 const forms={create66:[L('নতুন লক্ষ্য','Create goal'),field(L('লক্ষ্যের নাম','Goal'),'title','','text','required maxlength="32"')+amount+name],
 join66:[L('লক্ষ্যে যোগ দিন','Join goal'),id],invite66:[L('সম্মতি পাওয়া সদস্য যোগ করুন','Add consenting member'),id+name],
 deposit66:[L('জমা নিশ্চিত করুন','Confirm deposit'),amount+L('শুধু এই লক্ষ্যেই রেকর্ড হবে। সবার কাছে দৃশ্যমান। পরে সম্পাদনা করা যাবে না।','Group only. Visible to members. Cannot be edited.')],
 remove66:[L('সদস্যের অ্যাক্সেস সরাবেন?','Revoke access?'),L('আগের জমা থাকবে।','Previous deposits remain.')]}
 modal(...forms[a],async f=>{
 if(!service||owner!==uid||service!==cloud)throw Error('Reopen group')
 let key=f.get('id')?.trim()
 const n=f.get('name')?.trim()
 if(f.has('name')&&!n)throw Error('Check name')
 if(a==='create66')key=await service.family.create(savingsLabel(f.get('title'),f.get('amount')),n)
 else if(a!=='join66'){
 if(ctx?.owner!==owner||ctx.service!==service)throw Error('Reopen goal')
 if(a==='deposit66')await service.family.spend(ctx.id,ctx.group,'HS66 deposit',f.get('amount'),today,op)
 else await service.family.member(ctx.id,a==='remove66'?v:key,a==='remove66'?null:n)
 key=ctx.id
 }
 if(a==='create66'&&owner===uid&&service===cloud)remember66(key)
 if(owner===uid&&service===cloud)later(()=>{if(service===cloud)group66(key).catch(()=>toast(L('আইডি বা অনুমতি যাচাই করুন','Check ID and access')))})
 },L('নিশ্চিত করুন','Confirm'))
}

function profile65(){
 const k=pref65('layout')
 const choices=field(L('ডাকনাম · এই ফোনে','Nickname · this device'),'nick',localStorage[pref65('nick')]||'','text','maxlength="24"')+
 ['large','contrast','tips'].map((key,i)=>'<label class="toggle66"><input type="checkbox" name="'+key+'" style="width:auto" '+(localStorage[pref65(key)]==='1'?'checked':'')+'>'+L(['বড় লেখা','বেশি কনট্রাস্ট','সহায়ক টিপস'][i],['Large text','High contrast','Guided tips'][i])+'</label>').join('')
 modal(L('আমার হোম','My home'),'<div class="faces65">'+avatar65.map((v,i)=>btn('face65',v+'<span class="sr62">'+L(['শিয়াল','পান্ডা','কাঠবিড়ালি','সিংহ','বিড়াল','পেঙ্গুইন'][i],['Fox','Panda','Squirrel','Lion','Cat','Penguin'][i])+'</span>',i,v===face65()?'green':'')).join('')+'</div>'+
 choices+choices64('layout',L('হোমের ধরন','Home layout'),[['minimal',L('সহজ','Minimal')],['full',L('বিস্তারিত','Full')]],localStorage[k]||'minimal')+
 '<label><input type="checkbox" style="width:auto" name="touch" '+(localStorage[pref65('touch')]==='off'?'':'checked')+'>'+L('ট্যাপে হালকা কম্পন','Touch feedback')+'</label>'+
 btn('layout68',L('কার্ড সাজান','Arrange cards'))+btn('wrap65',L('✨ ফিরে দেখা','✨ Hishab Wrapped'))+btn('dash64',L('আরও সেটিংস','More settings')),f=>{
 localStorage[pref65('nick')]=f.get('nick').trim()
 for(const k of ['large','contrast','tips'])localStorage[pref65(k)]=f.has(k)?'1':'0'
 localStorage[k]=f.get('layout');localStorage[pref65('touch')]=f.has('touch')?'on':'off'
 },L('সেভ','Save'),true)
}
function story65(key){
 const year=month.slice(0,4)
 if(![year,month,prev].includes(key))key=month
 const info=season(tx,key,today),prior=season(tx,prev,today)
 const names=[L('🌱 শুরু করুন','🌱 Start here'),L('📔 খরচের খাতা','📔 Expense logger'),L('🐼 আয়ের চেয়ে বেশি খরচ','🐼 Spending above income'),L('🐿️ সঞ্চয়ী','🐿️ Smart saver'),L('🦊 ভারসাম্যপূর্ণ','🦊 Balanced planner')]
 const style=names[info.style]
 const share=safeStory(key,style,info.days,bn())
 const goalsDone=plan.goals.filter(g=>g.saved>=g.target).length
 const daily=new Map()
 for(const t of tx)if(!t.deleted&&t.date.startsWith(key)&&t.date<=today&&t.type==='expense')daily.set(t.date,(daily.get(t.date)||0)+Math.round(t.amount*100))
 let tracked=0,met=0
 const date=new Date(key+(key.length===4?'-01-01':'-01')+'T12:00Z')
 for(let i=0;i<366;i++,date.setUTCDate(date.getUTCDate()+1)){
  const d=date.toISOString().slice(0,10)
  if(!d.startsWith(key)||d>=today)break
  const limit=Number(localStorage['limit64:'+uid+':'+d])
  if(limit>0){tracked++;if((daily.get(d)||0)<=Math.round(limit*100))met++}
 }
 modal(L('ফিরে দেখা','Hishab Wrapped'),'<section class="report65"><div class="faces65">'+[prev,month,year].map(m=>btn('wrap65',m,m,key===m?'green':'')).join('')+
 '<div class="wrap65"><small>'+key+'</small><strong>'+style+'</strong><small>'+L('লেখা আয় ও খরচের ভিত্তিতে','Based on recorded income and expenses')+'</small>'+
 (key===month&&prior.entries?'<div>'+L('গত মাসে ','Last month · ')+names[prior.style]+'</div>':'')+'</div>'+
 row(L('বেশি খরচ','Top expense'),esc(category(info.top)?.name||'—'))+
 row(L('খরচ লিখেছেন','Days with spending'),info.days)+
 (key===year?row(L('সর্বোচ্চ নিট সঞ্চয়','Best positive net month'),info.peak||'—'):'')+
 (tracked?row(L('চ্যালেঞ্জের সীমায় থাকা দিন · এই ফোনে','Days within challenge · this device'),met+' / '+tracked):'')+
 row(L('এখন পূর্ণ লক্ষ্য','Goals completed now'),(goalsDone?'🦁 '+L('লক্ষ্যজয়ী','Goal achiever')+' · ':'')+goalsDone)+
 row(L('নিট পরিবর্তন','Net change'),money((info.income-info.spent)/100))+
 '<h3>'+L('শেয়ার করার আগে দেখুন','Share preview')+'</h3><pre style="white-space:pre-wrap">'+esc(share)+'</pre>'+
 btn('share65',L('টাকার অঙ্ক ছাড়া শেয়ার','Share without amounts'),key,'green')+'</section>')
}
function dreamKey65(name,owner=uid){return 'dream65:'+owner+':'+name}
function dream65(g){
 const pct=Math.max(0,Math.min(100,Math.floor(g.saved/g.target*100)))
 const pic=localStorage.getItem(dreamKey65(g.name))
 const tile=pic?.startsWith('data:image/jpeg;base64,')?'<img alt="" src="'+esc(pic)+'">':'🎁'
 return '<span class="dream65"><span>'+tile+'</span><span style="clip-path:inset('+(100-pct)+'% 0 0)">'+tile+'</span></span> '+pct+'%'
}
let previous65
function polish65(home,balance){
 for(const k of ['large','contrast'])document.body.classList.toggle(k+'66',localStorage[pref65(k)]==='1')
 for(const [id,b,e] of [['plus','হিসাব যোগ করুন','Add entry'],['theme','রং বদলান','Toggle theme'],['lang','ভাষা','Language']])$(id)?.setAttribute('aria-label',L(b,e))
 if(!home&&localStorage[pref65('tips')]==='1')$('start').insertAdjacentHTML('afterbegin','<div class="tip66">'+L('পরামর্শ · নিচের হোম বোতামে ফিরতে পারবেন।','Tip · Tap Home below to return.')+'</div>')
 if(sessionStorage.hideMoney==='yes'){previous65=undefined;return}
 if(!home)return
 const root=$('start'),sky=root.querySelector('.sky60'),value=sky.querySelector('strong')
 sky.insertAdjacentHTML('beforebegin','<div class="strip65">'+btn('profile65',face65()+' '+L('আমার হোম','My home'))+btn('hub66',L('⊞ আরও','⊞ Explore'))+'</div>')
 const nick=localStorage[pref65('nick')]||''
 const greeting=new Date().getHours()<12?L('শুভ সকাল','Good morning'):new Date().getHours()<17?L('শুভ অপরাহ্ণ','Good afternoon'):L('শুভ সন্ধ্যা','Good evening')
 if(nick)root.querySelector('.strip65 [data-a=profile65]').textContent=face65()+' '+greeting+', '+nick
 const simple=localStorage[pref65('layout')]!=='full'
 root.querySelector('.discover63')?.insertAdjacentHTML('beforeend',btn('wrap65',L('✨ ফিরে দেখা','✨ Wrapped')))
 if(simple){
 const tools=root.querySelector('.discover63')
 if(tools){
 const tiles=$('tiles')
 if(tiles)tools.append(tiles)
 const panel=root.querySelector('.panel64')
 const repeat=panel?.querySelector('[data-a="repeat64"]')
 if(repeat)tools.append(repeat)
 }
 }
 const match=pattern(tx,today)
 if(match&&category(match.t.category_id)&&!hidden(category(match.t.category_id)))root.querySelector('.actions').insertAdjacentHTML('afterend',btn('memory66','↻ '+esc(match.t.title)+' · '+money(match.t.amount)+' '+L('আজও?','again?'),'','line'))
 if(localStorage[pref65('tips')]==='1'||(!tx.length&&!localStorage[pref65('seen')]))root.querySelector('.actions').insertAdjacentHTML('afterend','<div class="tip66">'+L('মাইকে বলে ➜ চাপুন। দেখে নিশ্চিত করলে তবেই সেভ হবে।','Speak, tap ➜ and confirm to save.')+btn('tip66',L('বুঝেছি','Got it'))+'</div>')
 const before=previous65
 previous65={uid,balance}
 if(before?.uid===uid&&before.balance!==balance&&window.requestAnimationFrame&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
  const start=performance.now()
  function tick(t){
   if(!value.isConnected)return
   const p=Math.min(1,Math.max(0,(t-start)/380))
   value.textContent=money(p===1?balance:balance+(before.balance-balance)*(1-p)**3)
   if(p<1)window.requestAnimationFrame(tick)
  }
  window.requestAnimationFrame(tick)
 }
 if(localStorage[pref65('layout')]!=='full'){
 const fold=root.querySelector('.discover63')
 if(fold){
  for(const selector of ['.daily60','.nav50','.hishu63']){
   const node=root.querySelector(selector)
   if(node&&!node.contains(fold))fold.append(node)
  }
 }
 }
}

function controls63(home){
 const masked=sessionStorage.hideMoney==='yes'
 document.body.classList.toggle('masked',masked)
 document.body.classList.toggle('hand63',localStorage.hand63==='1')
 let curtain=$('curtain63')
 if(!curtain){
  curtain=document.createElement('div');curtain.id='curtain63'
  document.body.append(curtain)
 }
 curtain.innerHTML='<strong>Hishab</strong>••••••'+btn('mask',L('হিসাব দেখান','Reveal balances'),'','green')
 if(masked){$('modal').close();return}
 const tools='<div class="tools63">'+btn('find63','⌕ '+L('খুঁজুন','Search'))+btn('hand63','☝ '+L('এক হাত','One hand'),' ',localStorage.hand63==='1'?'green':'')+btn('mask','◉ '+L('আড়াল','Hide'))+'</div>'
 if(!home){$('start').insertAdjacentHTML('afterbegin',tools);return}
 const sky=$('start').querySelector('.sky60')
 sky.insertAdjacentHTML('afterend','<div class="hishu63">'+btn('journey63','<b>🦊 '+L('হিশু','Hishu')+'</b> '+esc(hishu63())+' ›')+'</div>')
 const tray=$('start').querySelector('.smart62')
 tray.insertAdjacentHTML('beforebegin','<details class="discover63" '+(localStorage.more63==='1'?'open':'')+'><summary>'+L('আরও · ক্যালেন্ডার, পূর্বাভাস ও গল্প','Explore · calendar, forecast & story')+'</summary></details>')
 const fold=tray.previousElementSibling
 fold.append(tray)
 fold.insertAdjacentHTML('beforeend',btn('journey63','✦ '+L('আমার মাসের গল্প','My Financial Journey'))+btn('categories',L('খাত সাজান','Categories')))
 fold.ontoggle=()=>{if(fold.isConnected)localStorage.more63=fold.open?'1':'0'}
 $('start').querySelector('.gardenRow').insertAdjacentHTML('afterend',tools)
 if(localStorage.hand63==='1'){
  const actions=$('start').querySelector('.actions')
  actions.classList.add('thumb63')
 }
}


function gardenOpen(){
 if(sessionStorage.hideMoney==='yes')return toast(L('প্রথমে ব্যালেন্স দেখান','Reveal balances first'))
 const g=growth(plan.goals),c=active61(),tip=insight(tx,today)
 const status=c?.won?L('🏆 লক্ষ্য পূর্ণ!','🏆 Target reached!'):c?.expired?L('সময় শেষ। নতুন চ্যালেঞ্জ শুরু করুন।','Ended. Start a new challenge.'):c?money(c.current)+' / '+money(c.target)+' · '+c.days+L(' দিন বাকি',' days remaining'):''
 const insightText=tip?esc(category(tip.category)?.name||L('অন্যান্য','Other'))+' · '+money(tip.total)+(tip.previous?' · '+(tip.delta>0?'↑ ':tip.delta<0?'↓ ':'= ')+money(Math.abs(tip.delta))+L(' আগের সপ্তাহের তুলনায়',' vs prior 7 days'):''):L('খরচ লিখলে এখানে দেখাবে।','Add an expense for insights.')
 modal(L('সঞ্চয়ের বাগান','Money Garden'),
 island63(g)+btn('run68',L('চ্যালেঞ্জ ও পুরস্কার','Challenges and rewards'))+(localStorage.pet61&&localStorage.pet61!=='fox'?'':'<svg aria-hidden="true" class="face62" width="44" height="44" viewBox="0 0 64 64"><path fill="#ff892f" d="M6 37L4 5 22 15Q32 11 42 15L60 5 58 37Q56 56 32 60Q8 56 6 37"/><path fill="#fff2df" d="M5 33Q18 31 32 43Q46 31 59 33Q56 56 32 60Q8 56 5 33"/><g class="eyes62" fill="#322046"><ellipse cx="20" cy="30" rx="4" ry="6"/><ellipse cx="44" cy="30" rx="4" ry="6"/></g><path d="M27 39Q32 36 37 39L32 44Z" fill="#402537"/><path d="M24 46Q32 56 40 46" fill="none" stroke="#592550" stroke-width="3" stroke-linecap="round"/></svg>')+btn('bloom62',L('🌼 সাত দিনের ফুলবাগান','🌼 No Spend Challenge'))+badges62()+'<div class="stage61"><div>'+['🌱','🪴','🌳','🌸','🌳🪙'].map((v,i)=>'<span class="'+(i===g.stage?'now':'')+'">'+v+'</span>').join('')+'</div><strong>'+g.percent+'%</strong><progress max="100" value="'+g.percent+'"></progress>'+money(g.saved)+' / '+money(g.target)+'</div>'+
 '<p>'+L('লক্ষ্যে জমা বাড়লে গাছ বড় হবে। প্রতিটি লক্ষ্যে সর্বোচ্চ তার লক্ষ্যমাত্রা পর্যন্ত গণনা হয়।','Grow your tree by updating saved amounts. Each goal counts up to its target.')+'</p>'+goals()+
 '<h3>'+L('সঞ্চয় চ্যালেঞ্জ','Savings challenge')+'</h3><b>'+status+'</b><p>'+L('এই ফোনে শুরুর পর লক্ষ্যে মোট জমা যতটা বাড়বে তা গণনা হবে। সময় শেষের আগে এখানে অগ্রগতি দেখুন। টাকা কাটা হবে না।','Tracks net growth across goals on this device. Open before the deadline to register success. No money moves.')+'</p>'+
 btn('challenge61',c?L('নতুন করে শুরু','Start over'):L('শুরু করুন','Start'),'','green')+
 '<h3>'+L('গত ৭ দিনে সবচেয়ে বেশি খরচ','Top spending · last 7 days')+'</h3><p>'+insightText+'</p>'+
 (window.HishabPhone?.pinWidget?btn('pin51',L('ফোনে উইজেট যোগ করুন','Pin widget')):'')+
 (window.HishabPhone?.reminder?btn('reminder41',L('স্মরণ করান','Reminder')):'')+btn('feedback52',L('মতামত দিন','Give feedback')))
}
function challengeOpen(){
 const owner=uid
 modal(L('সঞ্চয় চ্যালেঞ্জ','Savings challenge'),'<label>'+L('সময়','Duration')+'<select name="days">'+[7,30].map(n=>opt(String(n),n+L(' দিন',' days'),'7')).join('')+'</select></label>'+field(L('আরও কত জমাবেন','Additional savings'),'amount','','number','required')+'<p>'+L('চালু করলে আগের চ্যালেঞ্জ বদলাবে। সঞ্চয় অক্ষত থাকবে।','Replaces the previous challenge only. Your savings stay intact.')+'</p>',async f=>{
 if(owner!==uid||recovered)throw Error('Read only')
 const target=minor(f.get('amount'))/100
 if(!(target>0))throw Error(L('ধনাত্মক অঙ্ক দিন','Enter a positive amount'))
 localStorage.setItem(gardenKey(),JSON.stringify({start:today,days:Number(f.get('days')),target,startSaved:growth(plan.goals).saved}))
 },L('শুরু','Start'),true)
}
function look61(){
 document.body.dataset.palette=localStorage.palette61||'sky'
 document.body.dataset.pet=localStorage.pet61||'fox'
}
function settings61(){
 const owner=uid
 const menu=(name,label,list,value)=>'<label>'+label+'<select name="'+name+'">'+list.map(([k,t])=>opt(k,t,value)).join('')+'</select></label>'
 modal(L('আমার পছন্দ','Personalize'),menu('palette',L('রং','Theme'),[['sky','🩵 Sky'],['berry','💜 Berry'],['mint','💚 Mint']],localStorage.palette61)+
 menu('mode',L('আলো','Appearance'),[['auto',L('ফোন অনুযায়ী','System')],['true',L('গাঢ়','Dark')],['false',L('হালকা','Light')]],window.HishabPhone?.displayChoice?.('theme')||localStorage.getItem('hishab-dark')||'auto')+
 menu('pet',L('সঙ্গী','Companion'),[['fox','🦊'],['panda','🐼'],['cat','🐱']],localStorage.pet61)+
 menu('code',L('প্রদর্শনের মুদ্রা','Display currency'),currencies.map(k=>[k,k]),localStorage.getItem('display61:'+uid)||user.currency||'BDT')+
 '<p>'+L('এই ডিভাইসে শুধু প্রদর্শনের চিহ্ন বদলাবে। পুরোনো অঙ্ক, রিপোর্টের মূল মুদ্রা বা বিনিময় হার বদলাবে না।','Display labels on this device only. No exchange conversion or change to stored values or export currency.')+'</p>',async f=>{
 if(owner!==uid)throw Error('Account changed')
 const code=f.get('code')
 if(!currencies.includes(code))throw Error('Currency')
 localStorage.setItem('display61:'+uid,code)
 window.HishabPhone?.setDisplayChoice?.('theme',f.get('mode'))
 if(f.get('mode')==='auto')localStorage.removeItem('hishab-dark');else localStorage.setItem('hishab-dark',f.get('mode'))
 theme62()
 localStorage.palette61=f.get('palette');localStorage.pet61=f.get('pet');look61()
 },L('প্রয়োগ','Apply'),true)
}
function smart61(){
 if(recovered||!window.HishabPhone?.gardenHint)return
 const period=plan.talk?.period
 const cap=Number(plan.talk?.[period]||plan.talk?.month||user.overallBudget||0)
 const spent=period==='week'||period==='fifteen'?remaining(tx,today,period,cap,0,plan.talk.anchor||today).spent:sum(byMonth(month))
 const state=active61()
 const kind=alertKind(cap?100*spent/cap:0,!!plan.goals.length||!!state,state?.won)
 if(kind!==smart61.last){window.HishabPhone.gardenHint(kind);smart61.last=kind}
}


function dashboardTop(balance,a,daily){
 const cap=Number(plan.talk?.month||user.overallBudget||0)
 const {g,signal}=budgetTools(balance)
 const masked=sessionStorage.hideMoney==='yes'
 const show=n=>masked?'••••':money(n)
 const simple=localStorage.homeStyle!=='advanced'
 document.body.classList.toggle('easy',simple)
 document.body.classList.toggle('masked',masked)
 const period=plan.talk?.period
 const short=['week','fifteen'].includes(period)&&plan.talk[period]
 const limit=Number(short||cap)
 const left=short?remaining(tx,today,period,limit,0,plan.talk.anchor||today).left:limit-g.spent
 const pct=limit?Math.round((limit-left)*100/limit):0
 const title=short?(period==='week'?L('সাপ্তাহিক বাজেট','Weekly budget'):L('১৫ দিনের বাজেট','15-day budget')):L('মাসিক বাজেট','Monthly budget')
 const ring=masked?'':btn('page','<span><b>'+title+'</b><strong>'+(limit?show(Math.abs(left))+' '+(left<0?L('বেশি','over'):L('বাকি','left')):L('বাজেট ঠিক করুন','Set a budget'))+'</strong><small>'+(limit?L('খরচ ','Spent ')+show(limit-left)+' / '+show(limit):L('৭ দিন · ১৫ দিন · মাস','7 days · 15 days · Month'))+'</small></span><i style="--used:'+Math.max(0,Math.min(100,pct))+'%"><b>'+(limit?pct+'%':'+')+'</b></i>','Plan','budget60'+(!limit?' unset60':left<0?' over60':''))
 const line72=Array.from({length:7},(_,i)=>day(i-6))
 const points72=new Map(line72.map(d=>[d,0]))
 if(!masked)for(const t of tx)if(!t.deleted&&t.type==='expense'&&points72.has(t.date))points72.set(t.date,points72.get(t.date)+minor(t.amount))
 const max72=Math.max(1,...points72.values())
 const spark72=masked?'':btn('letter67','<svg width="104" height="24" viewBox="0 0 104 24" aria-hidden="true">'+line72.map((d,i)=>{
  const height=points72.get(d)?Math.max(4,Math.round(points72.get(d)*22/max72)):2
  return '<rect x="'+(i*15)+'" y="'+(23-height)+'" width="10" height="'+height+'" rx="3" fill="currentColor" opacity="'+(points72.get(d)?1:.32)+'"/>'
 }).join('')+'</svg><span>'+L('৭ দিনের খরচ','7-day spending')+' ↗</span>','','trend73')
 const lead='<section class="sky60">'+'<div>'+L('মোট ব্যালেন্স','Balance')+btn('mask',masked?L('দেখুন','Show'):L('আড়াল','Hide'))+'</div><strong>'+show(balance)+'</strong>'+spark72+'<div class="totals60"><span>↗ '+L('আয়','Income')+'<b>'+show(sum(a,'income'))+'</b></span><span>↘ '+L('খরচ','Expenses')+'<b>'+show(sum(a))+'</b></span></div>'+btn('garden61','<span aria-hidden="true">✦</span><span class="sr62">'+L('সঞ্চয়ের বাগান','Money Garden')+'</span>','','pet62')+'</section>'
 const top='<section class="hero card guideHero"><svg aria-hidden="true" class="sunset" viewBox="0 0 180 95"><circle cx="110" cy="44" r="32" fill="#ffdc8b"/><path fill="#4cc4a1" d="M0 80Q44 12 102 54T180 32V96H0Z"/><path fill="#118073" d="M0 92Q58 70 95 75T180 43V98H0Z"/><path fill="#c3f7dd" d="M48 8l3 8 7 3-7 3-3 8-3-8-7-3 7-3Z"/></svg><div class="row"><small>'+L('আজকের খরচের প্রস্তাবিত সীমা','Suggested daily limit')+'</small>'+btn('mask',masked?L('দেখুন','Show'):L('আড়াল','Hide'))+'</div><div class="big">'+show(g.limit)+'</div>'+
  (signal||btn('estimateDay',L('হিসাব দেখুন ↗','See calculation ↗')))+
 '<hr>'+cards51(balance,daily,g,cap,show)+'</section>'
 const dailyStory='<div class="dailyNote">'+row(L('আজ · ','Today · ')+daily.length+L('টি লেনদেন',' entries'),show(sum(daily)))+
 (g.projected!==null?'<p>'+L('এই গতিতে মাস শেষে আনুমানিক খরচ ','Projected month spending ')+show(g.projected)+'</p>':'')+
 (g.frequent&&!masked?'<p>'+esc(g.frequent.title)+' × '+g.frequent.count+' · '+show(g.frequent.total)+'</p>':'')+'</div>'
 const controls='<div class="miniTools">'+btn('extra51',L('হোম সাজান','Customize'),'layout')+btn('page',L('ওয়ালেট','Wallets'),'Wallets')+btn('style',simple?L('আরও সুবিধা','More tools'):L('সহজ মোড','Simple mode'))+btn('helpStart',L('সহায়তা','Help'))+'</div>'
 return lead+garden61()+ring+'<details class="daily60"><summary>'+L('আজকের প্রস্তাবিত সীমা','Suggested daily limit')+' · '+show(g.limit)+'</summary>'+top+'</details><div class="nav50">'+storyButton()+btn('kit','<b>'+L('সব সুবিধা','All tools')+'</b><small>'+L('ধার · বাজার · আরও','Loans · Lists · More')+'</small>','hub','kitOpen')+'</div>'+(masked?'':dueNote(plan,today,L,btn))+(simple?'<details class="monthFold"><summary>'+L('ক্যালেন্ডার ও বাজেট','Calendar & budget')+'</summary>'+monthHome()+'</details>':monthHome())+'<div class="actions">'+btn('add',L('− খরচ যোগ করুন','− Add expense'))+btn('income',L('＋ আয় যোগ করুন','＋ Add income'))+'</div>'+controls+
 (simple?'':'<div class="dailyNote">'+row(L('নির্বাচিত সময়ে আয়','Period income'),show(sum(a,'income')))+row(L('খরচ','Expenses'),show(sum(a)))+'</div>')+
 (simple?'':dailyStory)
}


let scheduled=false
function scheduleRender(){
 if(scheduled)return
 scheduled=true
 queueMicrotask(()=>{scheduled=false;if(tx)render()})
}
let reminderState521=''
function syncReminders521(daily){
 if(recovered||!window.HishabPhone)return
 let due=''
 for(const debt of plan.tools?.debts||[]){
  if(debt.due&&(!due||debt.due<due)&&owed51(debt)>0)due=debt.due
 }
 const spent=daily.some(t=>!t.deleted&&t.type==='expense'),language=bn()
 const next=[today,uid,due,spent,language].join('|')
 if(next===reminderState521)return
 window.HishabPhone.debtDue?.(due)
 window.HishabPhone.dailyState?.(spent,language)
 reminderState521=next
}
// Keep custom card order and one-handed layouts intact.
// Keep the live voice form mounted when the dashboard refreshes.
function polish76(home){
 const savedMode=window.HishabPhone?.displayChoice?.('mode:'+uid)||localStorage[pref65('mode76')]
 // A new ledger keeps Simple after its first save. Existing layouts retain Fun.
 const simple=savedMode?savedMode==='simple':!tx.length&&!localStorage.intro41
 if(!savedMode&&home&&!recovered&&uid){
  try{
   localStorage[pref65('mode76')]=simple?'simple':'fun'
   window.HishabPhone?.setDisplayChoice?.('mode:'+uid,simple?'simple':'fun')
  }catch{}
 }
 document.body.dataset.mode76=simple?'simple':'fun'
 const root=$('start'), strip=root.querySelector('.strip65')
 let dock=$('voice76')
 if(!dock){
  dock=document.createElement('section')
  dock.id='voice76'
  root.before(dock)
  dock.append(talk,$('prompt'),speechHint,alternatives,$('answer'))
 }
 dock.querySelector('.strip65')?.remove()
 dock.hidden=!home||!strip||sessionStorage.hideMoney==='yes'
 if(dock.hidden)return
 const balanceCard=root.querySelector('.sky60')
 balanceCard.after(dock)
 const period=$('period')
 const picker=period.cloneNode(true)
 Array.from(picker.options).forEach((o,i)=>{o.textContent=L(['আজ','এই সপ্তাহ','এই মাস','এই বছর'][i],['Today','This week','This month','This year'][i])})
 picker.id='homePeriod';picker.hidden=false;picker.selectedIndex=period.selectedIndex
 picker.onchange=()=>{period.selectedIndex=picker.selectedIndex;sessionStorage[pref65('period80')]=String(period.selectedIndex);render();$('homePeriod')?.focus()}
 period.hidden=true
 balanceCard.querySelector('.totals60').before(picker)
 if(!range().length)balanceCard.insertAdjacentHTML('beforeend','<small>'+L('এই সময়ে কোনো লেনদেন নেই','No entries in this period')+'</small>')
 const first=root.querySelector('.first57')
 if(!tx.length&&!first&&localStorage[pref65('tips')]!=='1')root.querySelector('.tip66')?.remove()
 if(first){
  root.querySelector('.actions')?.after(first)
  first.classList.add('welcome77')
 }
 if(simple&&!localStorage[pref65('nick')])strip.querySelector('[data-a=profile65]').textContent=L('আমার হোম','My home')
 const switches=document.createElement('div')
 switches.className='switch76'
 switches.setAttribute('role','group')
 switches.setAttribute('aria-label',L('হোমের ধরন','Home style'))
 switches.innerHTML=btn('mode76',L('সহজ','Simple'),'simple')+btn('mode76',L('মজার','Fun'),'fun')
 for(const b of switches.children)b.setAttribute('aria-pressed',String(b.dataset.v===document.body.dataset.mode76))
 strip.firstElementChild.after(switches)
 const fold=root.querySelector('.discover63')
 const actions=root.querySelector('.actions')
 if(!fold||!actions)return
 const panel=root.querySelector('.panel64')
 const custom=localStorage[pref65('layout68')]||localStorage['first64:'+uid]
 for(const node of root.querySelectorAll('.budget60,.today70[data-a=focus70]'))fold.append(node)
 if(!custom&&panel&&!panel.hidden)fold.append(panel)
 // Only offer a repeat that still has a usable category and wallet.
 const wallets=walletNames(plan)
 const picks=[],seen=new Set()
 for(const t of tx.slice(0,80)){
  if(t.deleted||t.type!=='expense'||t.date>today||!wallets.includes(t.wallet)||!category(t.category_id)||hidden(category(t.category_id)))continue
  const key=JSON.stringify([t.title,t.category_id,t.wallet,t.amount])
  if(seen.has(key))continue
  seen.add(key)
  picks.push(btn('repeat64','<span data-user>'+esc(t.title)+'</span><b>'+money(t.amount)+'</b>',t.id))
  if(picks.length===2)break
 }
 if(picks.length)actions.insertAdjacentHTML('afterend','<div class="again76"><small>'+L('আবার যোগ','Repeat')+'</small>'+picks.join('')+'</div>')
}
// Highlight the matching slice and legend together, including keyboard focus.
function chartFocus76(event){
 const target=event.target.closest?.('[data-a=cat]')
 const chart=target?.closest('.ring,.split75')?.parentElement
 if(!chart)return
 const active=event.type==='pointerover'||event.type==='focusin'
 for(const el of chart.querySelectorAll('[data-a=cat]')){
  el.classList.toggle('lit76',active&&el.dataset.v===target.dataset.v)
 }
}
for(const type of ['pointerover','pointerout','focusin','focusout'])document.addEventListener(type,chartFocus76)
function searchTools76(){
 const hub=$('modal').querySelector('.hub68')
 if(!hub)return
 const search=document.createElement('input')
 search.type='search';search.placeholder=L('সুবিধা খুঁজুন','Find a tool')
 search.setAttribute('aria-label',search.placeholder)
 const empty=document.createElement('p')
 empty.hidden=true;empty.setAttribute('role','status')
 empty.textContent=L('কিছু পাওয়া যায়নি','No matching tools')
 hub.prepend(search,empty)
 empty.insertAdjacentHTML('afterend','<div class="auditTools" hidden>'+btn('kit',L('ওয়ালেট → টাকা সরান','Wallets → Transfer'),'transfer')+btn('kit',L('ওয়ালেট → ধার','Wallets → Loans'),'debt')+btn('calendar',L('লেনদেন → ক্যালেন্ডার','History → Calendar'))+btn('showBalance',L('হোম → মোট ব্যালেন্স','Home → Balance'))+'</div>')
 const names=new Map(menu68().map(([key,bn,en])=>[key,bn+' '+en]))
 names.set('showBalance','balance ব্যালেন্স ব্যালান্স')
 names.set('garden61','money garden সঞ্চয়ের বাগান')
 names.set('monthlyStory','monthly story মাসের গল্প')
 search.oninput=()=>{
  const q=search.value.trim().toLowerCase().normalize('NFC')
  let count=0
  for(const b of hub.querySelectorAll('button')){
   b.hidden=!(b.textContent+' '+(names.get(b.dataset.a)||'')).toLowerCase().normalize('NFC').includes(q)
   if(!b.hidden)count++
  }
  for(const g of hub.querySelectorAll('.grid68,.pair75')){
   g.hidden=!g.querySelector('button:not([hidden])')
   if(g.previousElementSibling?.tagName==='H3')g.previousElementSibling.hidden=g.hidden
  }
  hub.querySelector('.auditTools').hidden=!q
  empty.hidden=count>0
 }
 search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();hub.querySelector('button:not([hidden])')?.focus()}}
}
function empty77(){
 return '<div class="empty77"><img src="art/coffee.svg" width="64" height="64" alt=""><div><b>'+
  L('এখনও কোনো লেনদেন নেই','No entries yet')+'</b><p>'+
  L('মুখে বলুন বা লিখুন “চা ২০ টাকা”। দেখে সেভ করুন।','Say or type “Tea 20”. Review before saving.')+
  '</p>'+btn('sample77',L('উদাহরণ চেষ্টা করুন →','Try the example →'))+'</div></div>'
}
function cleanHome75(){
 const root=$('start'), fold=root.querySelector('.discover63')
 if(!fold||sessionStorage.hideMoney==='yes')return
 const custom=localStorage[pref65('layout')]==='full'||localStorage[pref65('layout68')]||localStorage['first64:'+uid]||localStorage.hand63==='1'
 const recent=$('view').querySelector('.recent75')
 if(!custom){
  const actions=root.querySelector('.actions')
  const first=root.querySelector('.first57')
  if(first){
   actions.after(first)
   root.querySelector('.tip66')?.remove()
  }else if(recent){
   actions.after(recent)
  }
  for(const sel of ['.gardenRow','.mood68','.tools63']){
   const part=root.querySelector(sel)
   if(part&&!part.contains(fold))fold.append(part)
  }
  fold.querySelector('summary').textContent=L('বাগান, মাসের গল্প ও আরও টুল','Garden, monthly story & tools')
  fold.querySelector('summary').insertAdjacentHTML('afterend',storyButton())
 }
}
function render(){
 // Rescue the composer before replacing the dashboard. Never recreate a voice session.
 const dock=$('voice76')
 if(dock&&$('start').contains(dock))$('start').before(dock)
 if(!$('modal').open)pages66.clear()
 if($('start').contains($('tiles')))$('chips').after($('tiles'))
 refreshClock()
 const savedPeriod=sessionStorage[pref65('period80')]
 if(/^[0-3]$/.test(savedPeriod||''))$('period').selectedIndex=Number(savedPeriod)
 const index=$('period').selectedIndex,m=byMonth(month),daily=m.filter(t=>t.date===today)
 const a=index===0?daily:index===2?m:range(),last=byMonth(prev),walletList=[...walletNames(plan),...(tx.some(t=>!t.wallet)?['Unassigned']:[])],balance=walletBalance(tx,funds(plan))
 $('heading').textContent=page;$('account').title=cloud?'Sign out of '+cloud.email():'Sign in or create account';$('nav').innerHTML=['Overview','Timeline','Wallets','Plan','Trends'].map(p=>btn('page',p,p,page===p?'active':'')).join('')
 $('period').hidden=!['Overview','Timeline'].includes(page)
 $('tiles').hidden=page!=='Overview';if(!$('tiles').children.length||$('tiles').lang!==(localStorage.uiLang||''))$('tiles').lang=localStorage.uiLang||'',$('tiles').innerHTML=tiles.map(([id,name])=>btn('tile',art(id)+'<span>'+name+'</span>',id,'tile')).join('')
 look61();smart61();syncReminders521(daily)
 const home=page==='Overview'
 document.body.classList.toggle('atHome',home)
 $('period').hidden=home?localStorage.homeStyle!=='advanced':page!=='Timeline'
 for(const id of ['conversation','chips','prompt','aiMore','tiles'])$(id).hidden=!home
 $('heading').textContent=({Overview:'Home',Timeline:'History',Plan:'Budget',Trends:'Compare'})[page]||page
 const tabs=['Home','History','Wallets','Budget','Compare']
 Array.from($('nav').children).forEach((b,i)=>{b.innerHTML=glyph(i)+'<span>'+tabs[i]+'</span>';b.title=L(['হোম','লেনদেন','ওয়ালেট','বাজেট','তুলনা'][i],tabs[i]);b.setAttribute('aria-label',b.title);if(b.dataset.v===page)b.setAttribute('aria-current','page')})
 const guides={
 Timeline:L('তারিখ ধরে আয় ও খরচ দেখুন। বদলাতে লেনদেনে চাপুন।','Tap an entry to edit it, or open Calendar to pick a day.'),
 Wallets:L('হিসাব শুরুর আগে কোথায় কত ছিল? শুরুর টাকা দিন। একই টাকা আবার আয় হিসেবে দেবেন না।','Set the money you started with in each wallet. Don’t count it again as income.'),
 Plan:L('মাসে কত খরচ করবেন ঠিক করুন। সঞ্চয়ের লক্ষ্য আলাদা করে রাখুন। এতে ওয়ালেট থেকে টাকা কাটবে না।','Set a monthly spending limit and track savings. These targets do not move money.'),
 Trends:L('সবুজ বার এই মাসের, বেগুনি গত মাসের। লম্বা বার মানে বেশি টাকা।','Green shows this month, purple shows last month. Longer bars mean larger amounts.')}
 $('start').innerHTML=home?'':'<p class="guide">'+guides[page]+'</p>'
 $('say').placeholder=L('বলুন বা লিখুন · চা ৫০','Say or type · Tea 50')
 $('mic').title=L('মুখে বলুন','Speak')
 $('mic').setAttribute('aria-label',$('mic').title)
 $('aiMore').querySelector('summary').textContent=L('সহকারীর সেটিংস','Assistant & AI settings')
 $('chips').innerHTML=btn('receipt',L('▤ রসিদ','▤ Receipt'))+btn('notice',L('✉ মেসেজ','✉ SMS'))+btn('family',L('♧ পরিবার','♧ Family'))+btn('categories','🏷 '+L('খাত','Categories'))+
 btn('ask',L('আজ কত খরচ করেছি?','How much did I spend today?'))+btn('ask',L('গত সপ্তাহে সবচেয়ে বেশি খরচ কোথায়?','Top expense last week?'))+btn('ask',L('দুই মাসের তুলনা','Compare months'))
 Array.from($('chips').children).slice(0,3).forEach((b,i)=>{const title=b.textContent.slice(2);b.innerHTML=glyph([7,5,6][i])+'<span>'+esc(title)+'</span>';b.title=title;b.setAttribute('aria-label',title)})
 $('chips').insertAdjacentHTML('afterbegin',btn('pasteMode','⚙ '+(pasteAuto()?L('অটো সেভ','Auto Save'):L('অনুমতি নিয়ে সেভ','Confirmation')))+btn('smartPaste',L('📋 স্মার্ট পেস্ট · কপি করা বার্তা পড়ুন','📋 Smart Paste · Read copied SMS'),'','smartPaste'))
 if(window.HishabPhone?.status)$('chips').insertAdjacentHTML('beforeend',notificationPanel())
 const tools=$('chips')
 const shortcuts=document.createElement('details')
 shortcuts.className='examples'
 shortcuts.innerHTML='<summary>✦ '+L('হিসাব নিয়ে প্রশ্ন করুন','Ask about your spending')+'</summary>'
 tools.querySelectorAll('[data-a=ask]').forEach(b=>shortcuts.append(b))
 tools.append(shortcuts)
 const tag=tools.querySelector('[data-a=categories]')
 tag.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 4h9l10 10-8 8L3 11Z"/><circle cx="8" cy="8" r="1.4"/></svg><span>'+L('খাত','Categories')+'</span>'
 let html=''
 if(page==='Overview'){
 $('start').innerHTML=dashboardTop(balance,a,daily)
 const sky=$('start').querySelector('.sky60')
 sky.after($('start').querySelector('.actions'))
 $('start').querySelector('.actions').after($('tiles'))
 smartHome62()
 if(localStorage.homeStyle!=='advanced'){
  const root=$('start')
  const fold=root.querySelector('.monthFold')
  if(fold){
   fold.querySelector('summary').textContent=L('ক্যালেন্ডার, বাজেট ও সেটিংস','Calendar, budget & settings')
   fold.append(root.querySelector('.miniTools'))
  }
 }
 if(!tx.length&&!recovered&&!localStorage.intro41&&$('start').querySelector('.guideHero')){
  const blank=!Object.values(plan.opening||{}).some(Number)&&!plan.talk?.month&&!user.overallBudget
  const setup=blank?btn('setup51',L('৩ ধাপে শুরু','Set up in 3 steps'),1):''
  $('start').insertAdjacentHTML('afterbegin','<section class="first57"><div><img src="icons/icon-192.png" alt="" width="46" height="46"><h2>'+L('হিসাবে স্বাগতম','Welcome to Hishab')+'</h2></div>'+
   '<p>'+L('মুখে বলুন, আয়-খরচ লিখুন আর সঞ্চয়ের লক্ষ্য ঠিক করুন।','Speak an entry, track spending and set a savings goal.')+'</p>'+
   '<footer>'+btn('introDone',L('শুরু করুন →','Get started →'),'','green')+btn('introNext',L('৩ ধাপে শিখুন','Quick tour'),'0')+'</footer>'+
   '<details><summary>'+L('সরাসরি হিসাব খুলুন','Set up a wallet or entry')+'</summary>'+btn('add',L('খরচ লিখুন','Add expense'))+setup+'</details></section>')
 }
 html='<section class="recent75">'+card(row('<h2>Recent activity</h2>',btn('page','See all →','Timeline'))+(a.length?draw66(a.slice(0,3),new Map(group(a,t=>t.date))):empty77()))+'</section>'+
  '<details class="reports76"><summary>'+L('বাজেট ও রিপোর্ট দেখুন','View budget & reports')+'</summary><div class="grid">'+chart(a)+briefing()+'</div><div class="grid">'+card(budget())+card(goals())+'</div></details>'
 }
 if(page==='Timeline'){
 const list=filter?tx.filter(t=>t.date===filter):a
 html=card(row(btn('calendar','▦ Calendar'),btn('csv','↓ CSV'))+(filter?btn('clear',filter+' ✕'):'')+timeline(list))
 }
 if(page==='Wallets')html=(!cloud?btn('addPocket71',L('＋ স্থানীয় ওয়ালেট','＋ Device wallet'),'','green'):'')+'<div class="pockets">'+walletList.map(walletPanel).join('')+'</div>'
 if(page==='Plan'){
 const key63=t=>norm(t.title)+' · '+money(t.amount),prior63=new Set(last.filter(t=>t.type==='expense').map(key63));const recurring=group(m.filter(t=>t.type==='expense'),key63).filter(([k])=>prior63.has(k)).map(([k])=>k)
 html=`<div class="grid"><div>${budgetBoard()}<br>${card(budget())}</div><div>${card(goals())}<br>${card(row('<h2>Monthly repeats</h2>',btn('reminder','＋ Reminder'))+([...new Set([...plan.regular,...recurring])].map(k=>row(esc(k),btn('repeat',plan.regular.includes(k)?'✓ Tracked':'Track monthly?',k))).join('')||'<small>Matching expenses in consecutive months appear here.</small>'))}</div></div>`
 }
 if(page==='Trends'){
 const pairs=[['Income',sum(m,'income'),sum(last,'income')],['Expenses',sum(m),sum(last)],...[...new Set([...ranked(m),...ranked(last)].map(r=>r[0]))].map(k=>[k,...[m,last].map(x=>ranked(x).find(r=>r[0]===k)?.[1]||0)])]
 html=chart(m)+card(row('<h2>Monthly comparison</h2>',btn('csv','↓ This month'))+'<small>🟢 '+month+' · 🟣 '+prev+'</small>'+pairs.map(([k,x,y])=>`<p>${row(esc(k),money(x)+' / '+money(y)+' · '+(!y&&x?L(k==='Income'?'নতুন আয়':'নতুন খরচ',k==='Income'?'New income':'New spending'):movement(x,y)))}${[x,y].map((n,i)=>`<div class="bar" style="background:${i?'#8981df':'#18a879'};width:${100*n/Math.max(1,x,y)}%"></div>`).join('')}</p>`).join('')+btn('print','Print / PDF'))
 }
 if(page==='Trends'&&!m.length&&!last.length)html=card(L('এই মাসে বা গত মাসে কোনো হিসাব নেই। আয় বা খরচ যোগ করলে এখানে তুলনা দেখবেন।','Add an entry for this or last month to see the comparison.')+btn('add','＋ Add transaction'))+html
 if(page==='Plan'&&!user.overallBudget)html=card('<small>'+L('উদাহরণ · আপনার হিসাব নয়','Example only')+'</small>'+allocation([],10000,true))+html
 if(page==='Trends')html=storyButton()+btn('kit',L('✦ বছরের গল্প','✦ Year in review'),'year','line')+html
 if(page==='Wallets')html='<div class="actions">'+btn('kit',L('⇄ টাকা সরান','⇄ Transfer'),'transfer')+btn('kit',L('ধার দেওয়া ও নেওয়া','Loans'),'debt')+'</div>'+html
 if(page==='Plan')html=btn('budget',L('মাসের সীমা ঠিক করুন','Set monthly limit'),'','green')+garden61()+btn('kit',L('বাজার · বিল · চ্যালেঞ্জ · আরও','Lists · Bills · Challenges · More'),'hub','line')+html
 $('view').innerHTML=html
 $('splash52')?.remove();$('quickStatus')?.remove()
 if(home){const strip=document.createElement('div');strip.id='quickStatus';strip.innerHTML=summaryTools();$('start').after(strip)}
 controls63(home)
 mount64(home,m,daily,balance)
 polish65(home,balance)
 if(home)home68()
 home70(home)
 $('plus').hidden=home
 if(home&&sessionStorage.hideMoney!=='yes'){
 const fold=$('start').querySelector('.discover63')
 
 fold?.insertAdjacentHTML('beforeend',btn('letter67',L('✉ হিশুর চিঠি','✉ Weekly letter'))+btn('quest67',L('🏰 সঞ্চয় অভিযান','🏰 Adventure')))
 }
 if(home)cleanHome75()
 polish76(home)
 if(home&&!tx.length&&$('start').querySelector('.actions'))$('voice76')?.after($('start').querySelector('.actions'))
 translate()
}
let editing,lastDraft=null,recent=null
function readableError(error){
 if(bn()){
  const msg=String(error?.code||'')+' '+String(error?.message||'')
  if(/auth\//i.test(msg))return L('লগইন হয়নি। ইমেইল, পাসওয়ার্ড ও সংযোগ যাচাই করুন।','Sign-in failed.')
  if(/permission-denied|Account changed/i.test(msg))return 'সেভ হয়নি। সঠিক অ্যাকাউন্টে আছেন কি না দেখুন।'
  if(/offline|timeout|network|connection|unavailable|reconnect/i.test(msg))return 'সংযোগ পাওয়া যাচ্ছে না। ইন্টারনেট ফিরলে সিঙ্কের অবস্থা দেখুন। আবার লেখার আগে তালিকা মিলিয়ে নিন।'
  if(/quota|storage full/i.test(msg))return 'জায়গা কম। অ্যাপের ডেটা মুছবেন না। অন্য ফাইল সরিয়ে আবার চেষ্টা করুন।'
  if(/invalid backup|non-empty Hishab/i.test(msg))return 'ব্যাকআপ খোলা যায়নি। আগের হিসাব অক্ষত আছে। সঠিক হিসাবের JSON ফাইল বাছুন।'
  if(/amount|decimal|price/i.test(msg))return 'টাকার অঙ্ক মিলিয়ে নিন। দশমিকের পর সর্বোচ্চ দুই ঘর লিখুন।'
  if(/pending changes|wait for sync/i.test(msg))return 'সিঙ্ক শেষ হওয়া পর্যন্ত অপেক্ষা করুন। ব্যাকআপ ও সিঙ্ক মেনুতে অবস্থা দেখুন।'
 }
 if(error?.code?.startsWith?.('auth/')){
  if(['auth/popup-closed-by-user','auth/cancelled-popup-request'].includes(error.code))return L('Google লগইন বাতিল হয়েছে অথবা অ্যাকাউন্ট পাওয়া যায়নি।','Google sign-in cancelled or unavailable.')
  if(error.code==='auth/popup-blocked')return L('Google লগইনের জন্য পপআপ অনুমতি দিন।','Allow popups for Google sign-in.')
  if(['auth/operation-not-allowed','auth/unauthorized-domain','auth/invalid-credential'].includes(error.code)&&!error.message?.includes('password'))return L('লগইন হয়নি। আবার চেষ্টা করুন অথবা ইমেইল ব্যবহার করুন।','Sign-in failed. Retry or use email.')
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
 if(after.some(r=>r.date>iso(new Date())&&!before.some(t=>t.id===r.id&&t.date===r.date)))throw Error(L('ভবিষ্যতের লেনদেন এখন সেভ হবে না।','Future entries cannot be posted.'))
 const violation=guardFees(plan,tx,before,after)
 if(violation)throw Error(violation==='funds'?L('উৎস ওয়ালেটে যথেষ্ট টাকা নেই','Insufficient source balance'):L('চার্জের উৎস ও খরচের ধরন বদলানো যাবে না।','Transfer fees must remain expenses in the source wallet.'))
 if(cloud&&(blocked||flushing))throw Error('Review pending changes or wait for sync.')
 let queued=false
 try{
  if(cloud&&(!navigator.onLine||pending.length))queued=true
  else {const target=cloud||device;await target.commit(owner,before,after);confirmed52(owner,target)}
 }catch(err){
  if(!cloud||!['unavailable','deadline-exceeded'].includes(err.code))throw err
  queued=true
 }
 if(queued){
  const queuedRows=await queue.enqueue(owner,before,after);if(owner!==uid)return;pending=queuedRows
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
 if(localStorage[pref65('touch')]!=='off')window.HishabPhone?.feedback65?.()
 if(allow)toast(queued?'Pending on this device':after.length?'Saved · '+after.length+' entries':L('লেনদেন মুছে ফেলা হয়েছে','Entry removed'),async()=>{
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
  const prior=possible({date:d.date,amount:d.amount,type:'income'},tx)
  if(prior&&!warn51(prior))throw Error(L('যোগ করা হয়নি','Not added.'))
  await change([],[prepareEntry(uid,{...d,title:salary?'Salary':'Money received'},category,null,op,salary?'salary':'sms')])
  done()
 },L('হ্যাঁ','Yes'),true)
 $('edit').querySelector('[data-a="declineSalary"]').onclick=()=>{done();$('modal').close();toast('Not added.')}
}
function bankOffer(d,native=false){
 const done=()=>{if(native){window.HishabPhone.dismiss(account,d.id);setTimeout(()=>{if(account===uid){render();checkSalary()}},350)}}
 const account=uid,id='bank-'+d.id
 if(tx.some(t=>t.id===id)){done();return}
 const income=['credit','salary'].includes(d.kind)
 const label=({credit:L('টাকা এসেছে','Money received'),salary:L('বেতন এসেছে','Salary received'),withdraw:L('টাকা তোলা হয়েছে','Withdrawal'),purchase:L('কেনাকাটা','Purchase'),debit:L('টাকা কেটেছে','Debit')})[d.kind]
 const preferred=({salary:'Salary',credit:'Other Income',purchase:'Shopping',withdraw:'Other Expense',debit:'Other Expense'})[d.kind]
 const choices=cats.filter(c=>!hidden(c)&&c.type===(income?'income':'expense'))
 const op={id,at:new Date().toISOString()}
 modal(label,`<div style="text-align:center"><small>${esc(d.sender)} · ${esc(d.date)}</small><h2 style="font-size:30px">${income?'↙ +':'↗ −'}${money(+d.amount)}</h2>
 <p>${income?L('আয় হিসেবে যোগ করবেন?','Add to income?'):L('খরচ হিসেবে যোগ করবেন?','Add to expenses?')}</p>
 ${d.kind==='withdraw'?L('নিজের হাতে নগদ নিলে খরচ নয়। সে ক্ষেত্রে না চাপুন।','If you kept the cash, choose No to avoid counting it as spending.') :''}
 <p>${cloud?esc(cloud.email()):L('শুধু এই ফোনে','This phone only')}</p></div>
  ${native?'<details><summary>✎ '+L("অঙ্ক, তারিখ ও বিবরণ","Amount, date & description")+" </summary>"+field("Amount","amount",d.amount,"number","required")+field("Date","date",d.date,"date","required")+field("Description","title",label,"text","required maxlength=100")+"</details>":""}<label>Category<select name="cat" required>${choices.map(c=>opt(c.id,c.name,choices.find(x=>x.name===preferred)?.id)).join('')}</select></label>
 <label>Wallet<select name="wallet">${walletNames(plan).map(w=>opt(w,w,d.wallet)).join('')}</select></label>
 <p>${L('ব্যাংকের অঙ্ক মিলিয়ে নিন।','Verify the amount with your bank.')}</p>
 ${btn('ignoreBank',L('না','No'))}`,async f=>{
  if(uid!==account)throw Error('Account changed.')
  const cat=choices.find(c=>c.id===f.get('cat'))
  if(!cat)throw Error('Choose a category')
  if(native)d={...d,date:f.get('date'),amount:f.get('amount')}
  const prior=possible({date:d.date,amount:d.amount,type:cat.type},tx)
  if(prior&&!warn51(prior))throw Error(L('যোগ করা হয়নি','Not added.'))
  await change([],[prepareEntry(uid,{date:d.date,wallet:f.get('wallet'),amount:d.amount,title:native?f.get('title'):d.kind==='withdraw'?'Withdrawal':cat.name},cat,null,op,'sms')]);done()
 },L('হ্যাঁ','Yes'),true)
 $('edit').elements.cat.value=choices.find(c=>c.name===preferred)?.id||''
 const no=$('edit').querySelector('[data-a=ignoreBank]')
 no.onclick=()=>{if($('edit').dataset.busy)return;done();$('modal').close()}
 const cancel=$('edit').querySelector('[data-a=close]')
 cancel.hidden=true
 cancel.before(no)
}

let pasteBusy=false
function pasteAuto(){return localStorage.getItem('pasteAuto:'+uid)==='yes'}
async function smartPaste(){
 if(pasteBusy||$('modal').open||!tx||(!cloud&&sessionStorage.hishab==='cloud'))return
 const owner=uid
 pasteBusy=true
 try{
  const raw=window.HishabPhone?.pastePayment?window.HishabPhone.pastePayment():await navigator.clipboard.readText()
  if(uid!==owner||$('modal').open)return
  if(!raw?.trim())throw Error('Empty')
  await reviewMessage(raw,true)
 }catch{
  if(owner!==uid||$('modal').open)return
  modal('Smart Paste',L('কপি করা বার্তা পাওয়া যায়নি। নিচে চেপে ধরে পেস্ট করুন। পিন বা ওটিপি দেবেন না।','Clipboard unavailable. Paste one payment SMS below. Never paste PINs or codes.')+'<textarea autocomplete="off" name="notice" rows="3" maxlength="2000" required></textarea>',f=>{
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
 if(sessionStorage.hideMoney==='yes')return
 if(!window.HishabPhone?.takeShare||$('modal').open||recovered||!tx||(!cloud&&sessionStorage.hishab==='cloud'))return
 const raw=window.HishabPhone.takeShare()
 if(!raw)return
 reviewMessage(raw,false)
}
async function reviewMessage(raw,pasted){
 try{
  if(raw.length>2000)throw Error()
  const proposal=sharedPayment(raw,iso(new Date()))
  if(pasted&&pasteAuto()&&!recovered&&proposal.kind!=='withdraw'){
   const type=['credit','salary'].includes(proposal.kind)?'income':'expense'
   const title=({salary:'Salary',credit:'Other Income',purchase:'Shopping',debit:'Other Expense'})[proposal.kind]
   const cat=cats.find(c=>!hidden(c)&&c.type===type&&c.name===title)
   if(cat&&!tx.some(t=>t.type===type&&t.date===proposal.date&&+t.amount===+proposal.amount)){
    const op={id:'bank-'+crypto.randomUUID(),at:new Date().toISOString()}
    await change([],[prepareEntry(uid,{...proposal,title},cat,null,op,'sms')])
    return
   }
  }
  bankOffer({...proposal,id:crypto.randomUUID(),sender:pasted?'Smart Paste':L('শেয়ার করা মেসেজ','Shared message')})
 }catch{
  modal(L('হিসাব যোগ হয়নি','Nothing added'),L('একটি সম্পন্ন লেনদেনের মেসেজ শেয়ার করুন। অঙ্ক ও আয় বা খরচ স্পষ্ট থাকতে হবে। পিন বা ওটিপি শেয়ার করবেন না।','Share one completed transaction with a clear amount and direction. Never share PINs or verification codes.'))
 }
}
function alertList(){
 const phone=window.HishabPhone
 if(!phone?.pendingAlerts)return []
 try{return JSON.parse(phone.pendingAlerts(uid)).filter(a=>a.owner===uid&&a.id&&+a.amount>0)}catch{return []}
}
function inbox(){
 const items=alertList()
 modal(L('যাচাই বাকি','To review')+' · '+items.length,
 '<p>'+L('হ্যাঁ বলার আগে হিসাবে যোগ হবে না।','Nothing counts until you confirm.')+'</p>'+
 (items.length?items.map(a=>{
 const incoming=['salary','credit'].includes(a.kind)
 const label=({salary:L('বেতন','Salary'),credit:L('আয়','Income'),withdraw:L('উত্তোলন','Withdrawal'),purchase:L('কেনাকাটা','Shopping'),debit:L('খরচ','Expense')})[a.kind]
 return btn('openAlert',row((incoming?'↙ +':'↗ −')+money(+a.amount),esc(label)+' ›')+'<small>'+esc(a.sender)+' · '+esc(a.date)+'</small>',a.id,'line')
 }).join(''):'<p>'+L('কোনো প্রস্তাব বাকি নেই','No pending alerts')+'</p>')+btn('phoneSetup','⚙ '+L('উৎস ও অনুমতি','Sources & access')))
}
function notificationPanel(){
 const phone=window.HishabPhone
 if(!phone?.status||!uid)return ''
 const status=phone.status(uid),on=status==='on'
 const title=on?L('সংযুক্ত','Connected'):status==='waiting'?L('সংযোগের অপেক্ষায়','Waiting for connection'):status==='denied'?L('অনুমতি দেওয়া নেই','Access not granted'):L('বন্ধ','Off')
 return '<div class="creditSetup">'+btn('phoneSetup','🔔 '+L('লেনদেন শনাক্তকরণ','Transaction alerts')+' · '+title)+btn('phoneReview',L('যাচাই বাকি','To review')+' · '+alertList().length,'',alertList().length?'attention':'')+'</div>'
}
function notificationSetup(){
 const enabled=window.HishabPhone.status(uid)!=='off'
 modal(L('লেনদেন শনাক্ত করবেন?','Detect transactions?'),
 '<p>'+L('নির্বাচিত ব্যাংক ও পেমেন্ট অ্যাপের নতুন নোটিফিকেশন দেখে আয় বা খরচ প্রস্তাব করবে। অনুমতি দিলে Android অন্য অ্যাপের ব্যক্তিগত নোটিফিকেশনও দেখার সুযোগ দেয়।','Suggest income and spending from selected payment notifications. Android Notification Access can expose private notifications from other apps.')+'</p><p>'+L('পূর্ণ মেসেজ রাখা হয় না। আপনার সম্মতি পেলে তবেই লেনদেন সেভ হবে।','Full messages are not stored. Only confirmed transactions enter your wallet.')+'</p>'+
 btn('allowAlert',enabled?L('উৎস ও অনুমতি','Sources & access'):L('চালু করুন','Enable notification detection'),'','green')+
 (enabled?btn('stopAlert',L('বন্ধ করুন','Disable detection')):'')+btn('close',L('এখন নয়','Not now')))
 localStorage.alertIntro='seen'
}


function checkSalary(manual=false){
 if(!window.HishabPhone?.next||(!cloud&&sessionStorage.hishab==='cloud')||recovered||!tx||$('modal').open)return
 const raw=window.HishabPhone.next(uid)
 if(raw&&alertList().length>1)inbox();else if(raw)bankOffer(JSON.parse(raw),true);else if(manual===true)toast(L('কোনো প্রস্তাব বাকি নেই','No pending alerts'))
}
function receiptDialog(){
 modal('Scan a receipt',`<p>Read on this device. No photo upload.</p>
 <p>${L("ক্যামেরা শুধু রসিদের ছবি তুলবে।","Camera access is only for taking a receipt photo.")}</p>${btn("useCam",L("📷 ছবি তুলুন","📷 Use camera"))}<video id="cam" muted playsinline hidden></video><button type="button" data-a="snap" hidden>${L("ছবি নিয়ে পড়ুন","Capture and scan")}</button><label>Receipt photo<input type="file" accept="image/jpeg,image/png,image/webp" name="photo"></label>
 <label>Language<select name="language"><option value="eng">${L('ইংরেজি','English')}</option><option value="ben+eng">বাংলা + English</option></select></label>
 ${btn('readPhoto','Scan photo')} ${btn('samplePhoto','Try sample')}<p id="scanState" role="status"></p>
 <label>Check the text or paste it here<textarea name="receipt" rows="7" required placeholder="${L('কফি ১২০&#10;মোট ১২০','Cafe&#10;Coffee 120&#10;Total 120')}"></textarea></label>`,f=>{
  const bill=receipt(f.get('receipt'),today)
  const cat=predict(bill.items.join(' ')+' '+bill.title,cats,tx)
  later(()=>review([{title:bill.title,amount:bill.amount,date:bill.date,wallet:'Cash',category_id:cat?.type==='expense'?cat.id:'',receiptItems:bill.items}],'receipt'))
 },'Review total',true)
 const form=$('edit'),b=form.querySelector('[data-a="readPhoto"]'),state=$('scanState')
 const sample=form.querySelector('[data-a="samplePhoto"]')
 sample.onclick=()=>read(true)
 b.onclick=()=>read(false)
 const video=$('cam'),start=form.querySelector('[data-a="useCam"]'),snap=form.querySelector('[data-a="snap"]')
 let stream
 function stop(){stream?.getTracks().forEach(t=>t.stop());video.srcObject=null;video.hidden=snap.hidden=true;start.disabled=false}
 $('modal').addEventListener('close',stop,{once:true})
 start.onclick=async()=>{
  start.disabled=true;state.textContent=L('অনুমতির অপেক্ষায়…','Waiting for permission…')
  try{
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
   if(!form.isConnected||!$('modal').open){stop();return}
   video.srcObject=stream;video.hidden=false;await video.play();snap.hidden=false;state.textContent=L('রসিদটি ফ্রেমে আনুন','Frame the receipt')
  }catch{stop();state.textContent=L('ক্যামেরা চালু হয়নি। ছবি বাছুন বা হাতে লিখুন।','Camera unavailable or denied. Choose a photo or type instead.')}
 }
 snap.onclick=()=>{
  if(!video.videoWidth)return
  const c=document.createElement('canvas');c.width=video.videoWidth;c.height=video.videoHeight
  c.getContext('2d').drawImage(video,0,0);stop()
  c.toBlob(file=>{if(file&&form.isConnected&&$('modal').open)read(false,file)},'image/jpeg',.94)
 }

 async function read(example,captured){
  if(b.disabled)return
  b.disabled=true;sample.disabled=true;form.querySelector('[type="submit"]')?.setAttribute('disabled','')
  state.textContent='Starting scanner…'
  try{
   let file=captured||form.elements.photo.files[0]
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
 <textarea aria-label="Payment SMS" name="notice" rows="5" maxlength="1000" required placeholder="${L('বেতন জমা ২৫,০০০ টাকা','Salary credited BDT 25,000 on 19/12/2026')}"></textarea>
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
 (owner?btn('addPerson','＋ Member'):'')+(group.readers?.includes(uid)?L('শুধু দেখা','Read only'):btn('shareBill','Split expense'))+btn('familyFile','Export group')+
 '<h3>Who owes what</h3>'+balances(group.entries,group.members).map(({id,cents})=>row(label(id)+(cloud&&owner&&id!==uid&&group.members[id]?btn('role71',group.readers?.includes(id)?L('লিখতে দিন','Allow entry'):L('শুধু দেখা','Set read only'),id)+btn('removePerson','Remove',id):''),cents?(cents>0?'Gets ':'Owes ')+money(Math.abs(cents)/100):'Settled')).join('')+
 '<h3>Shared expenses</h3>'+(entries||'<p>Add a bill to split equally among current members.</p>'))
}
async function showFamily(){
 try{await familyDialog()}catch{modal('Family unavailable','<p>Check your connection and membership.</p>'+btn('openGroup','Open by ID')+btn('clearGroup','Forget ID'))}
}
function manageFamily(a,v){
 if(a==='clearGroup'){localStorage.removeItem(groupKey());return showFamily()}
 if(a==='openGroup')return modal('Open a family','<p>'+L('প্রথমে মালিককে আপনার আইডি যোগ করতে বলুন। ','Ask the owner to add your UID first. ')+esc(uid)+'</p>'+field('Group ID','group','','text','required'),async f=>{
  const key=f.get('group').trim()
  const data=await cloud.family.read(key);if(/^HS66\|[0-9]+\|/.test(data.title)){savingsInfo(data);return later(()=>group66(key))}localStorage.setItem(groupKey(),key);later(showFamily)
 },'Open')
 const {group,groupId,account,before}=shownFamily
 if(account!==uid)return
 if(a==='familyFile')return download(JSON.stringify(group,null,2),'application/json','Family.json')
 if(a==='role71'&&cloud&&group.owner===uid){
 const readOnly=!group.readers?.includes(v),service=cloud
 return modal(readOnly?L('শুধু দেখার অনুমতি দিন','Set read only'):L('হিসাব লেখার অনুমতি দিন','Allow entries'),esc(group.members[v])+' · '+L('আগের সব হিসাব দেখতে পারবেন। অনুমতি বদলাতে সার্ভারে নতুন নিয়ম চালু থাকতে হবে।','Full history stays visible. Requires updated server rules.'),async()=>{
 if(account!==uid||cloud!==service)throw Error('Account changed')
 await service.family.role(groupId,v,readOnly);later(showFamily)
 },L('নিশ্চিত করুন','Confirm'))
 }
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
 const feeFor=t=>t.id&&plan.tools?.moves?.find(m=>m.feeId===t.id)

 if(!items[0]?.id)lastDraft={items,source,owner:uid,at:Date.now()}
 const owner=uid
 const operations=items.map(()=>({id:crypto.randomUUID(),at:new Date().toISOString()}))
 editing=items.find(t=>t.id)

 const key70=pref65('draft70')
 const keep70=!cloud&&source==='manual'&&items.length===1&&!items[0].id&&localStorage[pref65('skin70')+'draft']==='yes'
 const overview=''
 modal(items[0]?.id?'Edit transaction':source==='voice'?L('হিসাবের সারাংশ','Entry summary'):'Review before saving',overview+items.map((t,i)=>`<details ${!t.category_id||!t.amount||!t.title||items.length===1?'open':''}><summary>${items.length>1?esc(t.date)+" · ":""}${esc(t.title||'Description needed')} · ${esc(category(t.category_id)?.name||'Choose category')} · ${t.amount?money(+t.amount):'Enter amount'} ✎</summary><fieldset><legend>${i+1} ${!t.amount?'· How much?':!t.category_id?L('· খাত বাছুন','· Choose a category'):''}</legend><div class="row">${field('Description','title',t.title,'text','required maxlength="100"')}${field('Amount','amount',t.amount,'number','required')}</div><div class="row"><label>Category<select required name="cat"><option value="">Choose…</option>${cats.filter(c=>(feeFor(t)?c.type==='expense':!['income','expense'].includes(t.kind)||c.type===t.kind)&&(!hidden(c)||c.id===t.category_id)).map(c=>opt(c.id,(c.type==='income'?'+ ':'− ')+c.icon+' '+label72(c),t.category_id)).join('')}</select></label><label>Wallet<select name="wallet">${(feeFor(t)?[feeFor(t).from]:[...walletNames(plan),...(t.id&&!t.wallet?['Unassigned']:[])]).map(w=>opt(w,w,t.id?wallet(t):t.wallet)).join('')}</select></label></div>${field('Date','date',t.date,'date','required')}${t.receiptItems?.length||t.note?'<label>Items / notes<textarea name="detailsNote" rows="4">'+esc(t.receiptItems?.join('\n')||t.note)+'</textarea></label>':''}${t.id?btn('delete','Delete entry',t.id):''}</fieldset></details>`).join(''),async f=>{
 if(owner!==uid)throw Error('Account changed. Reopen this entry.')
 for(const amount of $('edit').querySelectorAll('[name=amount]')){
  amount.dispatchEvent(new window.Event('input',{bubbles:true}))
  if(!amount.checkValidity())throw Error(amount.validationMessage)
 }
 const rows=items.map((t,i)=>{
   const val=k=>f.getAll(k)[i]
   const prepared=prepareEntry(uid,{title:val('title'),amount:moneyText(val('amount')),wallet:val('wallet'),date:val('date')},
     category(val('cat')),t.id?t:null,operations[i],source)
   const note=$('edit').querySelectorAll('fieldset')[i].querySelector('textarea')
   if(note)prepared.note=note.value
   return prepared
 })
 const previous=rows.map((r,i)=>items[i].id?null:possible(r,tx)||possible(r,rows.slice(0,i))).find(Boolean)
 if(previous&&!warn51(previous))throw Error(L('সম্ভাব্য ডুপ্লিকেট। কিছু সেভ হয়নি।','Check this possible duplicate.'))
 const stored=keep70?$('edit').draft70:null
 await change(items.filter(t=>t.id),rows)
 if(stored&&stored===localStorage.getItem(key70)){localStorage.removeItem(key70);document.querySelector('#start [data-a=draft70]')?.remove()}
 if(uid===owner&&source==='voice'){$('say').value='';$('answer').textContent=''}
 },source==='voice'?L('সেভ করুন','Save'):items.length>1?'Confirm all':'Confirm',true)
 if(!$('modal').open)return
 for(const group of $('edit').querySelectorAll('fieldset')){
  const get=name=>group.querySelector('[name='+name+']')
  const amount=get('amount'),error=document.createElement('small')
  amount.type='text';amount.inputMode='decimal';amount.removeAttribute('min');amount.removeAttribute('step')
  error.id='amountError'+Array.from($('edit').querySelectorAll('fieldset')).indexOf(group)
  error.className='amountError';error.setAttribute('role','alert')
  amount.after(error);amount.setAttribute('aria-describedby',error.id)
  const update=(event)=>{
   if(/[০-৯]/.test(amount.value))amount.value=amount.value.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d))
   const value=moneyText(amount.value),cat=category(get('cat').value)
   const problem=!value?L('টাকার পরিমাণ লিখুন','Enter amount'):
    value.includes(',')?L('কমার অবস্থান মিলিয়ে নিন অথবা কমা সরান','Check or remove the commas'):
    Number(value)<=0?L('শূন্যের চেয়ে বেশি টাকা লিখুন','Enter a positive amount'):
    !/^\d+(\.\d{1,2})?$/.test(value)?L('দশমিকের পর সর্বোচ্চ দুই ঘর লিখুন','Use at most two decimal places'):
    Number(value)>999999999999.99?L('অঙ্কটি খুব বড়','Amount too large'):''
   amount.setCustomValidity(event?problem:'')
   error.textContent=event&&problem?problem:''
   amount.setAttribute('aria-invalid',String(!!error.textContent))
   group.parentElement.querySelector('summary').textContent=[
    items.length>1?get('date').value:'',
    get('title').value||L('বিবরণ দিন','Description needed'),
    cat?label72(cat):L('খাত বাছুন','Choose a category'),
    cat?(cat.type==='income'?L('আয়','Income'):L('খরচ','Expense')):'',
    problem?value||L('অঙ্ক দিন','Enter amount'):money(+value)
   ].filter(Boolean).join(' · ')+' ✎'
  }
  const dateField=get('date')
  dateField.max=items[Array.from($('edit').querySelectorAll('fieldset')).indexOf(group)]?.date>today?dateField.value:today
  amount.addEventListener('blur',()=>{amount.value=moneyText(amount.value);update(true)})
  group.addEventListener('input',update)
  group.addEventListener('change',update)
  amount.addEventListener('invalid',()=>{group.parentElement.open=true;update(true);amount.focus()})
  update()
 }
 if(keep70&&$('modal').open){
 const form=$('edit')
 if(JSON.stringify(items[0])===JSON.stringify(recoverDraft70()))form.draft70=localStorage.getItem(key70)
 form.addEventListener('input',()=>{
 if(owner!==uid||form.dataset.busy)return
 const f=new FormData(form)
 const draft=JSON.stringify({owner,at:Date.now(),row:{title:f.get('title'),amount:f.get('amount'),date:f.get('date'),wallet:f.get('wallet'),category_id:f.get('cat')}})
 try{localStorage.setItem(key70,draft);form.draft70=draft}catch{form.querySelector('#err').textContent=L('খসড়া রাখা যায়নি','Could not keep draft')}
 })
 form.addEventListener('click',event=>{
 if(!event.target.closest('[data-a=close]')||!form.draft70||form.draft70!==localStorage.getItem(key70))return
 localStorage.removeItem(key70);document.querySelector('#start [data-a=draft70]')?.remove()
 })
 }
}
import {moneyText,specialEntry,guardFees,queryWallets,titleFilter} from './entry80.js'
function ask(s,ai){
 const explicitNet=/খরচ\s*বাদ|ব্যয়\s*বাদ|নিট আয়|income minus|after expenses|net income/.test(s)
 const both=/আয়|income|earned/.test(s)&&/খরচ|ব্যয়|spen[dt]|expense/.test(s)
 const expense=/\b(?:spend|spent|spending|expenses?)\b/.test(s)&&!/top |most|biggest|highest|compare|saving|balance|budget|surplus|left over|where/.test(s)

 const intent=explicitNet?'net':expense?'expense':ai?.intent||(/surplus|left over after expenses/.test(s)?'net':detectIntent(s))
 const original=s
 if(ai&&ai.period!=='unknown')s+=' '+ai.period
 let list=byMonth(month),period='This month'
 const rolling=rollingDays(original)
 if(rolling){
  if(!rolling.days)return L('দিনের সংখ্যা স্পষ্ট করে লিখুন।','Enter a valid day count.')
  const start=day(1-rolling.days)
  list=tx.filter(t=>t.date>=start&&t.date<=today)
  period=start+' – '+today
 }
 else if(/last week|গত সপ্তাহ|goto week/.test(s)){list=tx.filter(t=>t.date>=day(-now.getDay()-7)&&t.date<week);period='Last week'}
 else if(/today|আজ|ajke/.test(s)){list=range(0);period='Today'}
 else if(/yesterday|গতকাল/.test(s)){list=tx.filter(t=>t.date===day(-1));period='Yesterday'}
 else if(/week|সপ্তাহ/.test(s)){list=range(1);period='This week'}
 else if(/last month|গত মাস/.test(s)){list=byMonth(prev);period='Last month'}
 const income=intent==='income'||/income|আয়|আয়|earned/.test(s),type=income?'income':'expense'
 const title=titleFilter(rolling?.rest??original,tx)
 const c=title||both?null:(ai&&matchCategory(cats,ai.categories[0]))||predict((rolling?.rest??original).replace(/খাবারে|খাবার/g,'food').replace(/income|আয়|আয়|expense|খরচ|this month|today|last week|গত সপ্তাহে|এই মাসে|গত মাসের/g,''),cats,[])
 if(!['net','balance','budget'].includes(intent)&&!both){
  if(title)list=list.filter(title.match)
  else if(c)list=list.filter(t=>t.category_id===c.id)
 }
 if(/নগদ/.test(original)&&!/নগদ\s+টাকা|নগদে|নগদের|nagad/i.test(original))return L('নগদ টাকা (Cash) নাকি Nagad? ওয়ালেটের নাম দিয়ে আবার জিজ্ঞেস করুন।','Cash or Nagad? Include the wallet name.')
 const selected=queryWallets(original,walletNames(plan))
 if(!selected.length&&walletNames(plan).includes(ai?.wallet))selected.push(ai.wallet)
 const w=selected.join(' + '),inWallet=t=>!selected.length||selected.includes(wallet(t))
 if(w)list=list.filter(inWallet)
 const scope=[period,w].filter(Boolean).join(' · ')
 if(explicitNet||intent==='net'&&!both)return scope+L(' · আয় থেকে খরচ বাদে · ',' · Income minus spending · ')+money(getSpendingSummary(list).net)
 if(both)return scope+L(' · আয় ',' · Income ')+money(sum(list,'income'))+L(' · খরচ ',' · Expenses ')+money(sum(list))
 const walletTotal=()=>money(!w?walletBalance(tx,funds(plan)):selected.reduce((n,key)=>n+Math.round(walletBalance(tx,funds(plan),key)*100),0)/100)
 if(intent==='budget'){
  if(!user.overallBudget)return 'Set a monthly budget in Plan.'
  const amount=getSpendingSummary(byMonth(month),user.overallBudget).remaining
  return 'This month · '+money(Math.abs(amount))+(amount<0?' over budget':' left')
 }
 if(intent==='balance')return (w||L('সব ওয়ালেট','All wallets'))+' · '+walletTotal()
 const rankedName=([name,,entries])=>label72(category(entries[0].category_id),name)
 const top=ranked(list)[0]
 if(intent==="compare"||/compare|তুলনা|তুলনায়|তুলনায়|difference|more than/.test(s)){
 const amount=m=>sum(byMonth(m).filter(t=>(!c||t.category_id===c.id)&&(!title||title.match(t))&&inWallet(t)),type)
 const diff=amount(month)-amount(prev)
 return (c?label72(c):type)+' · '+money(amount(month))+' this month vs '+money(amount(prev))+' last month · '+money(Math.abs(diff))+(diff<0?' less':diff?' more':' change')
 }
 if(/balance|ব্যালেন্স/.test(s))return (w||L('সব ওয়ালেট','All wallets'))+' · '+walletTotal()
 if(intent==='top'||/top|most|বেশি|highest/.test(s))return period+' · '+(top?rankedName(top)+' · '+money(top[1]):'No spending')
 if(!c&&!w&&!title&&intent==='unknown'&&!/খরচ|spent|spend|income|expense|khoroch|খাবার|আয়|আয়/.test(s))return 'Try “Food this month?” or “আজ কত খরচ করেছি?”'
 return [period,w,title?.label,c?label72(c):type,money(sum(list,c?.type||type)),list.filter(t=>t.type===(c?.type||type)).length+' entries'].filter(Boolean).join(' · ')+(!c&&!title&&!income?'\n'+ranked(list).slice(0,4).map(entry=>rankedName(entry)+' '+money(entry[1])).join(' · '):'')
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
import {story,budgetRange,remaining,datedExpenses} from './story.js'
function storyReply(s,voice=false){
 const input=story(s,plan.talk?.period)
 if(!input)return false
 if(voice&&input?.expense&&!input.cap)return false
 const answer=msg=>{const box=$('answer');box.setAttribute('aria-live','polite');box.innerHTML=esc(msg)+(window.speechSynthesis?btn('readTalk','🔊 '+L('শুনুন','Listen')):'')+btn('dismiss','✕');const speak=box.querySelector('[data-a=readTalk]');if(speak)speak.onclick=()=>{const line=new window.SpeechSynthesisUtterance(msg.replace('৳','')+L(' টাকা',' taka'));line.lang=$('lang').value;window.speechSynthesis.cancel();window.speechSynthesis.speak(line)}}
 if(input.clarify){answer(L('একবারে এক সময়ের হিসাব বলো। যেমন, মাসিক বাজেট ৪০০০, আজ খরচ ১০০।','Try one period. Monthly budget 4000, spent 100 today.'));return true}
 const {period,expense=0,cap=0,category}=input
 const half=period==='fifteen',weekly=period==='week',owner=uid,original=plan
 const limit=cap||plan.talk?.[period]||(period==='month'&&user.overallBudget)
 if(!limit&&expense)return false
 const when=half?L('এই ১৫ দিনে','These 15 days'):weekly?L('এই সপ্তাহে','This week'):L('এই মাসে','This month')
 if(!limit){answer(L('আগে বলো, তোমার বাজেট কত?','Tell me your budget first.'));return true}
 const date=iso(new Date())
 const reply=(n)=>when+(n<0?L(' বাজেট ছাড়িয়েছে ',' over budget by '):L(' তোমার বাকি আছে ',' you have left '))+money(Math.abs(n))
 const anchor=plan.talk?.anchor||date
 const calc=remaining(tx,date,period,limit,expense,anchor)
 if(!expense&&!cap){$('say').value='';answer(reply(calc.left));$('say').value='';return true}
 const list=cats.filter(c=>c.type==='expense'&&!hidden(c))
 const op={id:crypto.randomUUID(),at:new Date().toISOString()}
 const budgetLabel=half?L('১৫ দিনের হাতখরচ','15-day allowance'):weekly?L('সাপ্তাহিক হাতখরচ · রবি–শনি','Weekly allowance · Sun–Sat'):L('মাসিক হাতখরচ','Monthly allowance')
 const repeated=expense&&tx.some(r=>r.type==='expense'&&r.date===date&&r.amount===expense)
 let saved=false
 modal(L('হিসাবের সারাংশ','Summary'),row(budgetLabel,money(limit))+(voice?'':row(L('আগে খরচ','Already spent'),money(calc.spent)))+
 (expense?row(L('নতুন খরচ','New expense'),money(expense))+
 '<label>Category<select required name="cat">'+list.map(c=>opt(c.id,c.icon+' '+label72(c),list.find(x=>x.name===category)?.id)).join('')+'</select></label><label>Wallet<select name="wallet">'+walletNames(plan).map(w=>opt(w,w,'Cash')).join('')+'</select></label>':'')+
 (voice?'':'<h3>'+esc(reply(calc.left))+'</h3>')+(cap?'<small>'+L('হাতখরচের সীমা মনে রাখব। প্ল্যানের বাজেট বদলাবে না।','I’ll remember this allowance separately from Plan.')+'</small>':'')+
 (repeated?'<label><input type="checkbox" required> '+L('একই অঙ্কের হিসাব আছে। এটি নতুন খরচ।','Same amount recorded. This is a new expense.')+'</label>':''),
 async f=>{
 if(uid!==owner||date!==iso(new Date()))throw Error('Please review again.')
 const cat=list.find(c=>c.id===f.get('cat'))
 const entry=expense?prepareEntry(uid,{date,amount:expense,title:cat.name,wallet:f.get('wallet')},cat,null,op,'manual'):null
 if(!saved&&(cap||original.talk?.period!==period)){
 await persist(original,{...original,talk:{...original.talk,period,[period]:limit,...(half?{anchor}:{})}})
 saved=true
 }
 if(entry)await change([],[entry])
 if(uid===owner){$('say').value='';if(!voice)answer(reply(remaining(tx,date,period,limit,0,anchor).left))}
 },L('সেভ করুন','Save'),true)
 return true
}
async function submit(s,source='text'){
 if(source==='voice'&&bn())s=voiceText(s)
 clearSpeech()
 const request=++sequence, owner=uid
 if(!tx||!cats)return toast('Wait for the wallet to load.')
 const text=norm(s)
 if(/\b(otp|pin|password)\b|ওটিপি|পাসওয়ার্ড/i.test(text)){
  $('say').value='';toast('Do not enter passwords or codes.');return
 }
 refreshClock()
 if(ask62(text))return
 const special=specialEntry(text,today)
 if(special.error){
  const msg={
   future:L('আগামী দিনের লেনদেন এখন সেভ হবে না। নির্ধারিত দিনে যোগ করুন।','Future entries are not posted. Add it on the transaction date.'),
   minus:L('ঋণাত্মক অঙ্ক নয়। খরচ বা ফেরত বেছে সঠিক অঙ্ক দিন।','Choose expense or refund and enter a positive amount.'),
   date:L('দিন/মাস/বছর মিলিয়ে লিখুন।','Check the date in DD/MM/YYYY format.'),
   amount:L('মোট দাম টাকায় লিখুন। যেমন ৫০.২৫ টাকা।','Enter the total in taka, for example 50.25.')
  }
  return modal(L('একবার মিলিয়ে নিন','Check entry'),'<p>'+esc(msg[special.error]||L('কিছু সেভ হয়নি। আবার লিখুন।','Nothing saved. Please rephrase.'))+'</p>')
 }
 if(special.transfer)return openKit('transfer',special.transfer)
 if(special.entry&&!/কত|how much|\?/.test(text)){
  const entries=parse(special.entry,cats,tx,today,day(-1))
  if(entries.length===1)return review(entries,source)
  return modal(L('একবার মিলিয়ে নিন','Check entry'),L('একবারে একটি দাম ও তারিখ লিখুন। কিছু সেভ হয়নি।','Enter one total and date at a time. Nothing saved.'))
 }
 const rolling=rollingDays(text)
 if(rolling){
  if(sessionStorage.hideMoney==='yes')return toast(L('আগে অঙ্ক দেখান','Reveal balances first'))
  const unclear=!rolling.days||/\d|আজ|গতকাল|এই মাস|গত মাস|today|yesterday/.test(spokenNumbers(rolling.rest))
  const answer=unclear?L('সময় বা অঙ্ক স্পষ্ট নয়। খরচ যোগ করতে তারিখ ও টাকা আলাদা করে লিখুন। হিসাব জানতে লিখুন “গত ৭ দিনে কত খরচ করেছি?” কিছু সেভ হয়নি।','Check the period or amount. Use a specific date to add an entry, or ask “Last 7 days spending?” Nothing saved.'):ask(text)
  $('answer').innerHTML=esc(answer)+btn('dismiss','✕')
  return
 }
 if(/(?:^|\s)পরশু(?:\s|$)/.test(text)&&!text.includes('গত পরশু')&&!text.includes('আগামী পরশু')){
  if(/করেছি|দিয়েছি|ছিল|কিনেছি|খেয়েছি|করলাম|গেছে/.test(text))s=s.replace('পরশু','গত পরশু')
  else return modal(L('তারিখ নিশ্চিত করুন','Check date'),L('গত পরশু হলে “গত পরশু” বলুন। কিছু সেভ হয়নি।','Say day before yesterday for a past entry. Nothing saved.'))
 }
 if(/আগামী পরশু|day after tomorrow/.test(text))return modal(L('ভবিষ্যতের হিসাব','Future spending'),btn('sim68',L('আগাম হিসাব দেখুন','Preview only')))
 if(/(?:^|\s)ধার(?:\s|$)|\blent\b|\bborrowed\b/.test(text)&&!/ফেরত|না\s|নেই|করিনি|দিইনি|নিইনি|\bnot\b/.test(text)){
  const borrow=/নিলাম|নিয়েছি|নিয়েছি|নিলেম|borrowed/.test(text)
  const nums=spokenNumbers(text).match(/\d+(?:\.\d+)?/g)||[]
  const person=s.split(/[০-৯0-9]|ধার/)[0].replace(/^(আমি|আজ|আজকে|I lent|I borrowed)\s+/i,'').replace(/কে$/,'').trim()
  return openKit(borrow?'newDebt:borrow':'newDebt:lend',{person,amount:nums.length===1?nums[0]:''})
 }
 const available=cats.filter(c=>c.type==='expense'&&!hidden(c))
 const splitCorrection=s.split(/(?:সরি|sorry)[,\s]*/i)
 if(splitCorrection.length===2&&splitCorrection[0].trim().replace(/^[,।\s]+$/,'')){
  const corrected=spokenCorrection(splitCorrection[1])
  const parsed=parse(splitCorrection[0],cats,tx,today,day(-1))
  if(corrected&&parsed.length===1&&Number(parsed[0].amount)===corrected[0]&&!/বাজেট|budget|রাখ/.test(splitCorrection[0])){
   review([{...parsed[0],amount:String(corrected[1])}],source)
   return
  }
  return toast(L('সংশোধন মেলেনি। অঙ্কটি যাচাই করুন।','Correction unclear. Check the amount.'))
 }
 const pair=spokenCorrection(s)
 if(pair){
  const draft=lastDraft?.owner===owner&&Date.now()-lastDraft.at<300000?lastDraft:null
  const row=draft?draft.items.length===1?draft.items[0]:null:recent?.owner===owner&&Date.now()-recent.at<300000?recent.row:null
  if(!row||Number(row.amount)!==pair[0])return toast(L('আগের অঙ্ক মেলেনি। লেনদেন থেকে বেছে নিন।','Previous amount does not match. Select the transaction in History.'))
  return submit('ওটা আসলে '+pair[1]+' টাকা ছিল',source)
 }
 const flag=risk(s)
 if(flag){
  modal(L('একবার মিলিয়ে নিন','Check the wording'),'<p>'+esc(s)+'</p><p>'+L('কিছু সেভ হয়নি। খরচ হলে “খাবারে ৩০০ টাকা খরচ করেছি”, বাজেট হলে “খাবারে ৩০০ টাকা রাখছি” বলুন।','Nothing saved. Use “Food budget 300” or “Spent 300 on food”.')+'</p>')
  return
 }
 const multi=multiRequest(s,available,tx,plan.talk?.period||'month')
 if(multi?.expenses){
  review(multi.expenses.map(i=>{
   const entry=parse(i.clean,cats,tx,today,day(-1))[0]
   return {...entry,title:entry?.title||category(i.category).name,category_id:i.category,type:'expense',amount:i.amount,date:today,wallet:entry?.wallet||'Cash'}
  }),source)
  return
 }
 if(multi?.budgets){
  const before=plan,p=multi.period,date=today,anchor=plan.talk?.anchor||date
  const key=rangeKey(p,date,anchor),{start,end}=budgetRange(date,p,anchor)
  const caps=rangeCaps(p,date)
  modal(L('খাতের বাজেট','Category budgets'),'<p>'+start+' → '+end+'</p>'+(multi.total?field(L('মোট বাজেট','Total budget'),'total',multi.total,'number','required'):'')+multi.budgets.map((i,n)=>{
   const c=category(i.category)
   return field(c.icon+' '+label72(c)+(caps[c.id]?' · '+L('আগে ','Was ')+money(caps[c.id]):''),'cap'+n,i.amount,'number','required')
  }).join('')+'<small>'+L('শুধু এই সীমাগুলো বদলাবে। ব্যালেন্স কমবে না।','Only these limits change. No money is deducted.')+'</small>',async f=>{
   if(before!==plan||owner!==uid||date!==iso(new Date()))throw Error('Please review again.')
   const values={...caps}
   multi.budgets.forEach((i,n)=>{
    const amount=minor(f.get('cap'+n))/100
    if(!amount)throw Error('Check amount.')
    values[i.category]=amount
   })
   const total=multi.total?minor(f.get('total'))/100:0
   if(multi.total&&(!total||Object.values(values).reduce((a,b)=>a+minor(b),0)>minor(total)))throw Error(L('খাতগুলোর বরাদ্দ মোট বাজেট ছাড়িয়েছে।','Category limits exceed total.'))
   const k=p==='month'?'limits':'rangeLimits'
   await persist(before,{...before,[k]:{...before[k],[key]:values},talk:{...before.talk,period:p,...(total?{[p]:total}:{}),...(p==='fifteen'?{anchor}:{})}})
   $('say').value=''
   return 'budgetReport'
  },L('সীমা সেভ করুন','Save budgets'))
  return
 }

 if(/বাজেট|রাখছি|বরাদ্দ|budget|set aside/.test(text)&&/(?:আর |তারপর|[;।]| and | then )/.test(text)&&/খরচ কর|spent|paid/.test(text)&&!story(s,plan.talk?.period)?.cap){
  modal(L('আলাদা করে বলুন','Separate the entries'),'<p>'+esc(s)+'</p><p>'+L('খাতের বাজেট আর খরচ আলাদা করে দিন। কিছু সেভ হয়নি।','Enter category budgets and expenses separately. Nothing saved.')+'</p>')
  return
 }
 if(!multi&&/বাজেট|রাখছি|বরাদ্দ|budget|set aside/.test(text)&&/(?:আর |তারপর|;| and | then )/.test(text)&&!story(s,plan.talk?.period)?.cap&&/\d/.test(text)){
  modal(L('বাজেট যাচাই করুন','Check budgets'),'<p>'+esc(s)+'</p><p>'+L('প্রতিটি খাত এবং টাকার পরিমাণ আলাদা করে বলুন। কিছু সেভ হয়নি।','Please give each category and amount separately. Nothing saved.')+'</p>')
  return
 }
 const intent=categoryIntent(dates70(s,today),available,tx,plan.talk?.period||'month')
 if(intent){
  const before=plan,date=today
  const periods={week:L('সপ্তাহ','Week'),fifteen:L('১৫ দিন','15 days'),month:L('মাস','Month')}
  const entry=parse(intent.clean,cats,tx,today,day(-1))[0]||{}
  const expense=(id,value)=>({...entry,title:entry.title||category(id)?.name||L('খরচ','Expense'),amount:value,date:entry.date||date,category_id:id,wallet:entry.wallet||'Cash',type:'expense'})
  if(!intent.budget){
   review([expense(intent.category,intent.amount)],source)
   return
  }
  modal(L('খাতের বাজেট','Category budget'),'<p>'+esc(s)+'</p>'+
   field(L('টাকার পরিমাণ','Amount'),'limit',intent.amount,'number','required')+
   '<label>'+L('খাত','Category')+'<select required name="cat">'+opt('',L('খাত বাছুন','Select category'),intent.category)+available.map(c=>opt(c.id,c.icon+' '+label72(c),intent.category)).join('')+'</select></label>'+
   '<label>'+L('কী হিসেবে রাখবেন?','Record as')+'<select name="kind">'+opt('budget',L('বাজেট','Budget'),'budget')+opt('expense',L('আজকের খরচ','Expense today'),'budget')+'</select></label>'+
   '<label>'+L('সময়','Period')+'<select name="period">'+Object.entries(periods).map(([k,name])=>opt(k,name,intent.period)).join('')+'</select></label><p id="rangeInfo"></p>',
   async f=>{
    const value=minor(f.get('limit'))/100,id=f.get('cat'),p=f.get('period')
    if(uid!==owner||before!==plan||!(value>0)||!available.some(c=>c.id===id)||!Object.hasOwn(periods,p)||date!==iso(new Date()))throw Error('Check amount and reopen.')
    if(f.get('kind')==='expense')return {fare:expense(id,value),owner,source}
    const anchor=before.talk?.anchor||date
    const key=rangeKey(p,date,anchor)
    const next={...before,talk:{...before.talk,period:p,...(p==='fifteen'?{anchor}:{})}}
    if(p==='month')next.limits={...before.limits,[key]:{...limits(key),[id]:value}}
    else next.rangeLimits={...before.rangeLimits,[key]:{...before.rangeLimits?.[key],[id]:value}}
    await persist(before,next)
    $('say').value=''
    toast(L('বাজেট সেভ হয়েছে','Budget saved'))
   },L('বাজেট সেভ করুন','Save budget'))
  const form=$('edit')
  const update=()=>{
   const p=form.elements.period.value,id=form.elements.cat.value,asExpense=form.elements.kind.value==='expense'
   const {start,end}=budgetRange(date,p,before.talk?.anchor||date)
   const old=rangeCaps(p,date)[id]
   form.elements.period.parentElement.hidden=asExpense
   $('rangeInfo').textContent=asExpense?'':start+' → '+end+' · '+(old?L('বর্তমান সীমা বদলাবে ','Replaces ')+money(old)+' · ':'')+L('ব্যালেন্স কমবে না।','Balance unchanged.')
   form.querySelector('button.green').textContent=asExpense?L('খরচ দেখে নিন','Review expense'):L('বাজেট সেভ করুন','Save budget')
  }
  for(const name of ['kind','cat','period'])form.elements[name].onchange=update
  update()
  return
 }

 const dated=datedExpenses(s,today)
 if(dated){
  review(dated.map(r=>{
   const c=cats.find(c=>c.type==='expense'&&c.name===r.category&&!hidden(c))||cats.find(c=>c.name==='Other Expense')
   return {title:r.category==='Other Expense'?L('খরচ','Expense'):r.category,date:r.date,amount:r.amount,category_id:c?.id,wallet:'Cash',type:'expense'}
  }),source)
  return
 }
 if(source==='voice')$('answer').textContent=''
 if(storyReply(s,source==='voice'))return
 if(/(daily (budget|limit)|how much can i spend today|আজ কত খরচ করতে পারি|আজ কত টাকা খরচ করতে পারি)/i.test(text)){
  const n=budgetTools(walletBalance(tx,funds(plan))).g.limit
  $('answer').innerHTML=esc(n===null?'Set a monthly limit in Plan.':L('আজকের সীমা · ','Daily allowance · ')+money(n))+btn('dismiss','✕');return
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
function refreshClock(){
 const next=new Date()
 if(iso(next)===today)return false
 now=next;today=iso(now);month=today.slice(0,7);prev=iso(new Date(now.getFullYear(),now.getMonth()-1,1)).slice(0,7)
 week=day(-now.getDay());viewMonth=month;selectedBudget=month
 return true
}
function monthSummary(m,extra=[]){
 const spent=sum([...byMonth(m),...extra.filter(r=>r.date.startsWith(m))])
 const cap=Number(plan.talk?.month||user.overallBudget||0)
 const left=(minor(cap)-minor(spent))/100
 const line=cap?(left<0?L('বেশি ','Over '):L('বাকি ','Left '))+money(Math.abs(left)):L('বাজেট দিন','Set budget')
 return '<div class="monthNote">'+row(L('খরচ ','Spent ')+money(spent),line)+(cap?bar(spent,cap):'')+'</div>'
}
function monthHome(){
 return '<div class="monthBox">'+row(btn('calendar',L('▦ ক্যালেন্ডার','▦ Calendar'),month),btn('monthReport',L('◕ আমার বাজেট','◕ My budget')))+'</div>'
}
function dayView(date){
 const list=tx.filter(r=>r.date===date)
 modal(date,eventList52(date)+row(L('মোট খরচ','Total spent'),money(sum(list)))+row(L('মোট আয়','Total income'),money(sum(list,'income')))+timeline(list)+btn('addDate',L('＋ লেনদেন','＋ Entry'),date)+btn('calendar',L('▦ ক্যালেন্ডার','▦ Calendar'),date.slice(0,7)))
}
function calendar(){
 const entries52=schedule72(plan,viewMonth,tx,today)
 const d=new Date(viewMonth+'-01T12:00:00'),dates=Array.from({length:new Date(d.getFullYear(),d.getMonth()+1,0).getDate()},(_,i)=>viewMonth+'-'+String(i+1).padStart(2,'0')),totals=new Map()
 for(const t of tx)if(!t.deleted&&t.type==='expense'&&t.date.startsWith(viewMonth))totals.set(t.date,(totals.get(t.date)||0)+minor(t.amount))
 const values=dates.map(k=>(totals.get(k)||0)/100),avg=values.reduce((a,b)=>a+b,0)/Math.max(1,totals.size)
 const name=d.toLocaleDateString(bn()?'bn-BD':'en-US',{month:'long',year:'numeric'})
 modal(L('আর্থিক ক্যালেন্ডার','Financial calendar'),'<div class="row">'+btn('shift','‹',-1)+'<b>'+name+'</b>'+btn('shift','›',1)+'</div>'+monthSummary(viewMonth)+'<p>'+L('◇ সম্ভাব্য লেনদেন · আগের দুই মাসের মিল থেকে। সেভ হয়নি।','◇ Estimated from the prior two months. Not recorded.')+'</p>'+btn('plan52',L('🟢 বেতনের দিন','🟢 Pay day'),'pay')+'<small>'+L('🔴 বিল · 🟣 সাবস্ক্রিপশন · 🟡 ধার · 🔵 লক্ষ্য','🔴 Bill · 🟣 Subscription · 🟡 Debt · 🔵 Goal')+'</small><div class="cal book">'+L('রবি সোম মঙ্গল বুধ বৃহ শুক শনি','Su Mo Tu We Th Fr Sa').split(' ').map(k=>'<b>'+k+'</b>').join('')+'<i></i>'.repeat(d.getDay())+dates.map((k,i)=>'<button type="button" data-a="date" data-v="'+k+'" class="'+(k===today?'nowDay':'')+'" data-heat="'+heat(values[i],avg)+'">'+(i+1)+'<small>'+(values[i]?money(values[i]):'·')+'</small>'+(entries52.has(k)?'<span class="dots52">'+[...new Set(entries52.get(k).map(x=>x.icon))].join('')+'</span>':'')+'</button>').join('')+'</div><small>'+L('দিনে চাপলে লেনদেন দেখবে। খরচের দিনের গড়ের তুলনায় 🟩 কম · 🟨 মাঝারি · 🟥 বেশি (±২৫%)।','Tap a date for details. Compared to spending-day average (±25%) 🟩 Low · 🟨 Medium · 🟥 High.')+'</small>')
}
let kitBusy=false
async function openKit(route,draft){
 if(kitBusy)return
 if(sessionStorage.hideMoney==='yes'&&!['hub','privacy'].includes(route)){
  toast(L('আগে হোম থেকে অঙ্ক দেখান','Reveal balances first'));return
 }
 kitBusy=true
 try{
  const owner=uid
  const result=await toolbox({tx,plan,uid,today,month,L,esc,btn,opt,row,field,modal,money,persist:async(...args)=>{
   if(owner!==uid)throw Error('Account changed.')
   return persist(...args)
  },cats,hidden,toast,render,masked:sessionStorage.hideMoney==='yes'},route,draft)
  if(result?.toolsPage&&uid===owner){await reload();kitBusy=false;return openKit(result.toolsPage)}
 }catch(err){toast(readableError(err))}finally{kitBusy=false}
}
async function persist(before,next,expense){
 guard()
 const owner=uid,service=cloud||device
 validateTools(next.tools)
 if(expense&&cloud&&(pending.length||blocked||flushing||syncFailed))throw Error('Review pending changes or wait for sync.')
 await service.savePlan(owner,before,next,expense);confirmed52(owner,service)
 if(owner!==uid||service!==(cloud||device))return
 if(cloud){
  if(expense&&!remote.transactions.some(t=>t.id===expense.id))remote.transactions.unshift(expense)
  remote.profile.plan=next
 }
 plan=next
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return
 const {a,v}=b.dataset
 remember68(a)
 if(a==='login'&&$('modal').open)$('modal').close()
 if(['add','income','profile65','wrap65','dash64','cat','goal'].includes(a)&&localStorage[pref65('touch')]!=='off')window.HishabPhone?.feedback65?.()
 if($('modal').open&&$('edit')?.dataset.busy)return
 if(!tx&&!['googleAuth','register','login','reset','close','privacy','rules52','feedback52','support521','mail57'].includes(a))return toast('Sign in again or reload your wallet.')
 switch(a){
 case 'page66':{
 const [key,pos]=v.split('|'),cache=pages66.get(key),host=b.closest('.page66')
 if(!cache||cache.owner!==uid||!host)return toast(L('আবার খুলুন','Reopen list'))
 const tmp=document.createElement('div');tmp.innerHTML=timeline(cache.list,Number(pos),key);const next=tmp.firstElementChild;host.replaceWith(next);translate();next.scrollIntoView?.({block:'start'})
 break}
 case 'buy62':extra51('buy');break
 case 'tip66':localStorage[pref65('seen')]='1';localStorage[pref65('tips')]='0';b.closest('.tip66')?.remove();break
 case 'map67':map67();break
 case 'heat67':viewMonth=v.slice(0,7);dayView(v);break
 case 'letter67':letter67();break
 case 'quest67':quest67();break
 case 'subs67':subsDialog67();break
 case 'widgets67':widgetDialog67();break
 case 'fix67':modal(L('সম্প্রতি লেখা হিসাব','Recent entries'),'<small>'+L('বদলাতে চাপুন। সেভের আগে সব মিলিয়ে নিন।','Tap to edit, then review and save.')+'</small>'+timeline(tx.slice(0,8))+btn('find63',L('সব খুঁজুন','Search all')));break
 case 'sim68':sim68();break
 case 'draft70':{const draft=recoverDraft70();if(!cloud&&draft)review([draft]);break}
 case 'pdf71':case 'range71':break
 case 'student72':student72();break
 case 'toggle72':{const key=pref65('student72');localStorage[key]=localStorage[key]==='1'?'0':'1';$('modal').close();render();break}
 case 'campus72':campus72(v);break
 case 'focus70':focus70();break
 case 'skin70':skin70();break
 case 'cycle70':cycle70(v);break
 case 'roll70':roll70(v);break
 case 'clock70':clock70();break
 case 'bin70':{
 const owner=uid
 if(cloud)break
 const list=await device.bin70(owner)
 if(owner!==uid||cloud)break
 modal(L('ফোনের মুছে ফেলা হিসাব','Deleted on this device'),'<p>'+L('৩০ দিনের মধ্যে ফেরাতে পারবেন।','Recover within 30 days.')+'</p>'+(list.map(({row:t},i)=>row(esc(t.date+' · '+t.title),money(t.amount)+btn('recover70',L('ফেরান','Restore'),i))).join('')||L('খালি','Empty')))
 $('edit').dataset.owner70=owner
 $('edit').bin70=list
 break
}
case 'recover70':{
 const f=$('edit'),item=f.bin70?.[Number(v)],owner=uid
 if(!item||cloud||owner!==f.dataset.owner70||!confirm(L('এই হিসাব ফেরাবেন?','Restore this transaction?')))break
 try{await device.restore70(owner,item);if(uid===owner){$('modal').close();await reload()}}catch(err){$('err').textContent=readableError(err)}
 break
}
case 'demo68':demo68(v);break
 case 'layout68':layout68();break
 case 'up68':case 'down68':move68(b,a==='up68');break
 case 'run68':run68();break
 case 'new68':new68();break
 case 'claim68':claim68(Number(v));break
 case 'showBalance':{
  $('modal').close()
  $('nav').querySelector('[data-v=Overview]').click()
  const card=$('start').querySelector('.sky60')
  if(card){card.tabIndex=-1;card.focus();card.scrollIntoView?.({block:'center'})}
  break
 }
 case 'hub66':hub66();searchTools76();break
 case 'mode76':if(['simple','fun'].includes(v)){window.HishabPhone?.setDisplayChoice?.('mode:'+uid,v);localStorage[pref65('mode76')]=v;render();$('start').querySelector('.switch76 [aria-pressed=true]')?.focus({preventScroll:true})}break
 case 'memory66':memory66();break
 case 'wish66':wish66(v);break
 case 'list66':list66();break
 case 'drop66':case 'buy66':case 'keep66':try{decide66(a,v)}catch{$('err').textContent=L('দাম বা জায়গা যাচাই করুন','Check price and storage')}break
 case 'pool66':pool66();break
 case 'group66':try{await group66(v)}catch{toast(L('অনুমতি বা সংযোগ যাচাই করুন','Check access and connection'))}break
 case 'create66':case 'join66':case 'invite66':case 'remove66':case 'deposit66':poolAction66(a,v);break
 case 'profile65':profile65();break
 case 'face65':{
 localStorage[pref65('avatar')]=v
 const face=document.querySelector('.strip65 button')
 if(face)face.textContent=face65()+' '+L('আমার হোম','My home')
 for(const b of $('edit').querySelectorAll('[data-a="face65"]'))b.classList.toggle('green',b.dataset.v===v)
 break}
 case 'wrap65':story65(v);break
 case 'share65':{
 const text=$('edit').querySelector('pre').textContent
 if(window.HishabPhone?.share65)window.HishabPhone.share65(text)
 else if(navigator.share)await navigator.share({text}).catch(()=>{})
 else if(navigator.clipboard)await navigator.clipboard.writeText(text).then(()=>toast(L('কপি হয়েছে','Copied'))).catch(()=>toast('Copy the preview'))
 else toast(L('লেখাটি কপি করুন','Copy the preview'))
 break}
 case 'dash64':dashboard64();break
 case 'challenge64':daily64();break
 case 'time64':simulate64(false);break
 case 'fx64':simulate64(true);break
 case 'repeat64':{
 const t=tx.find(t=>t.id===v&&!t.deleted)
 if(t)review([{title:t.title,date:today,category_id:t.category_id,wallet:t.wallet,amount:t.amount}])
 break}
 case 'find63':search63();break
 case 'preview63':{
  const n=levels.includes(+v)?+v:100
  modal(L('দ্বীপের নমুনা','Island preview'),island(n)+'<p>'+L('নমুনা মাত্র। আপনার সঞ্চয় বদলাবে না।','Preview only. Your savings stay unchanged.')+'</p><div class="steps63">'+levels.map(k=>btn('preview63',k+'%',k,k===n?'green':'')).join('')+'</div>'+btn('garden61',L('আমার বাগান','My garden')))
  break}
 case 'journey63':journey63(v);break
 case 'hand63':localStorage.hand63=localStorage.hand63==='1'?'0':'1';render();break
 case 'future62':future62();break
 case 'bloom62':bloom62();break
 case 'start62':updateWeek62();break
 case 'mark62':updateWeek62(v);break
 case 'repeat62':{
  if(sessionStorage.hideMoney==='yes')break
  const {entry}=favorites63()
  if(entry&&category(entry.category_id)?.type==='expense'&&walletNames(plan).includes(entry.wallet))review([repeatDraft(entry,today)])
  break}
 case 'garden61':gardenOpen();break
 case 'style61':settings61();break
 case 'challenge61':challengeOpen();break
 case 'plan52':planner52(v);break
 case 'setup51':setup51(+v);break
 case 'pin51':window.HishabPhone?.pinWidget?.();toast(L('অনুরোধ না এলে হোম স্ক্রিন চেপে ধরে উইজেট থেকে Hishab বাছুন','If no prompt, hold the home screen and select Widgets → Hishab'));break
 case 'extra51':extra51(v);break
 case 'kit':await openKit(v);break
 case 'monthlyStory':
 recap({tx,month,today,category,plan,L,btn,esc,money,modal,toast},month);break
case 'pasteMode':
 modal('Smart Paste', '<p>'+L('কপি করে স্মার্ট পেস্ট চাপলে কী হবে? অটো সেভে স্পষ্ট লেনদেন সরাসরি যোগ হবে। লগইন থাকলে সিঙ্ক হবে। উত্তোলন বা একই অঙ্ক আবার এলে যাচাই করুন।','Choose how to save after tapping Smart Paste. Auto Save syncs if signed in. Review withdrawals and possible duplicates.')+'</p>'+btn('pasteAsk','Confirmation','',pasteAuto()?'':'green')+btn('pasteSave','Auto Save','',pasteAuto()?'green':''));break
 case 'pasteAsk':case 'pasteSave':
 localStorage.setItem('pasteAuto:'+uid,a==='pasteSave'?'yes':'no');$('modal').close();render();break
 
 case 'categories':categories();break
 case 'presets':{const items=missing();modal(L('খাত যোগ করুন','Add categories'),items.map(c=>row(c.icon+' '+label72(c),c.type==='income'?'+':'−')).join(''),async()=>{await saveCats(items);return categories});break}
 case 'catEdit':if(v&&hidden(category(v))){modal(L('ফেরান','Restore'),esc(category(v).name),()=>persist(plan,{...plan,archivedCats:plan.archivedCats.filter(x=>x!==v)}))}else catEdit(category(v));break
 case 'archiveCat':modal(L('খাত সরাবেন?','Remove category?'),L('আগের হিসাব ও বাজেট থাকবে।','Existing entries and budgets stay intact.'),()=>persist(plan,{...plan,archivedCats:[...new Set([...(plan.archivedCats||[]),v])]}));break
 case 'moveLimit':selectedBudget=shiftBudget(selectedBudget,+v);render();break
 case 'limit':editLimits(v);break
 case 'clearLimit':$('edit').elements.limit.value=0;$('edit').requestSubmit();break
 case 'copyLimits':editLimits();break
 case 'tile':{
 const [,title,key]=tiles.find(t=>t[0]===v)
 review([{title,date:today,wallet:key==='Salary'?'Bank':'Cash',category_id:cats.find(c=>c.name.startsWith(key))?.id}])
 break}
case 'keepServer':
 if(cloud&&blocked&&!flushing&&pending.length&&confirm(L('সব অপেক্ষমাণ কাজের চেষ্টা বন্ধ করবেন? সার্ভারের তথ্য থাকবে। ফোনে পরিবর্তনগুলো পরে দেখার জন্য রাখা হবে।','Stop retrying ALL pending changes? Keep server records and archive these changes on this device for manual review.'))){
  try{
   archived=await queue.archive(uid,pending)
   pending=[];blocked=false;showQueue();await reload()
  }catch(e){toast(readableError(e))}
 }
 break
case 'readArchive':
 if(cloud&&archived.length&&confirm(L('আগের পরিবর্তনগুলোর কপি নামাবেন? এতে পাসওয়ার্ড নেই।','Export unencrypted archived changes for manual review?')))download(JSON.stringify({format:'archived-review',archived}),'application/json','Hishab-archive.json')
 break
case 'retry':if(navigator.onLine)await flush();else toast('Reconnect to sync.');break
case 'savePending':
 if(cloud&&pending.length&&confirm(L('অপেক্ষায় থাকা হিসাবের কপি নামাবেন? এতে পাসওয়ার্ড নেই।','Download unencrypted pending changes for manual review?')))download(JSON.stringify({format:'pending-review',pending}),'application/json','Hishab-pending.json')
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

  const extra=walletNames(local.profile.plan).filter(extraWallet)
  const reviewCopy=(mapped,mapping='')=>{
  if(uid!==account||service!==cloud)return
  const proposal=preview(mapped,remoteData,account)
  if(proposal.done){
   modal('Already copied','<p>This account already received a one-time copy. New device changes are separate. Sign out to access the original.</p>')
   return
  }
  const changes=Object.keys(proposal.patch).filter(k=>k!==proposal.marker&&k!=="lastCopyKey")
  modal(L('একবার কপি করুন','Copy device wallet once'),mapping+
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
    if(uid!==account||service!==cloud)throw Error('Account changed')
    const copied=await service.migrate(proposal)
    $('copyNote').textContent='One-time copy completed. Later device changes stay local.'
    toast(copied?'Copied. The device wallet is unchanged.':'Already copied.')
   },'Copy to account')

  }
  if(Object.hasOwn(remoteData.profile,'deviceCopy_'+local.profile.id))modal(L('আগে কপি হয়েছে','Already copied'),L('মূল খাতা ফোনে আছে।','The original stays on your device.'))
  else if(!extra.length)reviewCopy(local)
  else{
   modal(L('ক্লাউডের ওয়ালেট বাছুন','Choose destination wallets'),'<p>'+L('অতিরিক্ত ওয়ালেটের হিসাব নির্বাচিত ওয়ালেটে মিশবে। আলাদা নাম শুধু ফোনে থাকবে। মূল খাতা অপরিবর্তিত থাকবে।','Extra wallets merge into the selected cloud wallets. Their separate names stay on this device. The original is unchanged.')+'</p>'+
    extra.map((w,i)=>choices64('w'+i,w,[['',L('বাছুন','Choose')],...walletNames({}).map(k=>[k,k])],'')).join('')+
    btn('map72',L('আগে দেখে নিন','Review copy'),'','green'))
   const f=$('edit')
   f.querySelector('[data-a=map72]').onclick=()=>{
    try{
     const targets=Object.fromEntries(extra.map((w,i)=>[w,f.elements['w'+i].value]))
     const mapped=mappedCopy72(local,targets)
     const candidate=preview(mapped,remoteData,account)
     if(candidate.keep.includes('opening balances, goals and reminders')&&(Object.values(mapped.profile.plan.opening).some(Number)||mapped.profile.plan.tools?.moves?.length||mapped.profile.plan.tools?.debts?.length))throw Error(L('ক্লাউডের পরিকল্পনা আলাদা। আংশিক কপি বন্ধ রাখা হয়েছে।','Different cloud plan. Partial copy blocked.'))
     reviewCopy(mapped,extra.map(w=>row(esc(w),' → '+esc(targets[w]))).join(''))
    }catch(err){$('err').textContent=readableError(err)}
   }
  }
 }catch(error){toast(readableError(error))}
 break
}
case 'rules52':{
 const legal=v==='terms'
 modal(legal?L('ব্যবহারের শর্ত','Terms of use'):L('গোপনীয়তা নীতি','Privacy policy'),
 (legal?terms52:privacy52).map(([b,e,bn,en])=>'<h3>'+L(b,e)+'</h3><p>'+L(bn,en)+'</p>').join('')+btn('privacy43',L('তথ্য ও অ্যাকাউন্ট','Data & account'))+btn('feedback52',L('মতামত','Feedback')))
 break
}
case 'mail57':{
 if(window.HishabPhone?.mail57)window.HishabPhone.mail57()
 else if(!window.HishabPhone)location.href='mailto:prottashasaha0@gmail.com?subject=Hishab%206.3%20Standard'
 else toast('prottashasaha0@gmail.com')
 break
}
case 'support521':{
 if(window.HishabPhone?.support521)window.HishabPhone.support521()
 else window.open('https://github.com/prottasha-codes/Expense_Tracker/issues/new','_blank','noopener,noreferrer')
 break
}
case 'feedback52':{
 modal(L('সহায়তা ও মতামত','Help & feedback'),'<section class="box51"><b>'+L('ব্যক্তিগত সহায়তা','Private support')+'</b><p style="overflow-wrap:anywhere">prottashasaha0@gmail.com</p><small>'+L('শুধু সমস্যাটি লিখুন। পাসওয়ার্ড, কোড বা হিসাব পাঠাবেন না।','Describe the issue only. Never send passwords, codes or financial records.')+'</small><p>'+btn('mail57',L('ইমেইল লিখুন ↗','Compose email ↗'),'','green')+'</p></section><section class="box51"><b>'+L('সাধারণ সমস্যা জানাতে','Report an app issue')+'</b><p>'+L('GitHub-এ লেখা সবার জন্য প্রকাশ্য। এখানে ইমেইল, ফোন, লেনদেন, স্ক্রিনশট, ব্যাকআপ বা পাসওয়ার্ড দেবেন না।','GitHub issues are public. Never include contact details, transactions, screenshots, backups or passwords.')+'</p>'+btn('support521',L('GitHub খুলুন ↗','Open GitHub ↗'),'','green')+'</section><b>'+L('ব্যক্তিগত খসড়া','Private draft')+'</b><p>'+L('লেখাটি নিজের ডিভাইসে রাখা যাবে। নিজে থেকে কোথাও পাঠানো হয় না।','Save a copy on your device. Nothing is sent automatically.')+'</p><textarea maxlength="1200" name="feedback" required rows="5" style="width:100%"></textarea>',async f=>{
  const text=String(f.get('feedback')).trim()
  if(!text)throw Error(L('মতামত লিখুন','Enter feedback'))
  const raw=JSON.stringify({app:'Hishab 6.3 Standard',feedback:text})
  if(window.HishabPhone?.save)return window.HishabPhone.save('Hishab-feedback.json',raw)
  const a=document.createElement('a')
  a.download='Hishab-feedback.json';a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 },L('রিপোর্ট রাখুন','Save report'),true);break
}
case 'privacy43':{
 const owner=uid
 const notice='<p>'+L('ফোনের কপি ও ক্লাউডের হিসাব আলাদা। লগআউট করলে ক্লাউডের তথ্য মুছবে না। রপ্তানি করা ফাইল আপনার কাছে থাকে।','Local and cloud copies are separate. Signing out does not erase cloud records or exported files.')+'</p>'
 const controls=btn('rules52',L('গোপনীয়তা নীতি','Privacy policy'))+btn('rules52',L('শর্ত','Terms'),'terms')+btn('feedback52',L('মতামত','Feedback'))+btn('backup',L('আগে ব্যাকআপ নিন','Back up first'))+btn('revoke',L('ভয়েসের সম্মতি সরান','Reset voice consent'))
 if(!cloud){modal(L('আপনার তথ্য','Your data'),notice+controls+'<p>'+L('অ্যাকাউন্ট মুছতে সেই অ্যাকাউন্টে লগইন করে এখানে ফিরুন।','Sign in to the account you want to delete, then return here.')+'</p>');break}
 if(pending.length||flushing||archived.length||syncFailed){
  modal(L('আগে সিঙ্ক যাচাই করুন','Review sync first'),notice+btn('copies',L('ব্যাকআপ ও সিঙ্ক','Backup & sync')));break
 }
 const service=cloud
 let state
 try{state=await service.deletion(owner,'status')}catch{
  if(uid===owner)modal(L('সেবা চালু হয়নি','Service unavailable'),notice+controls+'<p>'+L('মুছে ফেলার সেবা এখন পাওয়া যাচ্ছে না। কোনো অনুরোধ জমা হয়নি।','Deletion service unavailable. No request submitted.')+'</p>')
  break
 }
 if(uid!==owner||cloud!==service)break
 if(state!=='none'){
  modal(L('অনুরোধ পর্যালোচনায়','Request under review'),notice+(state==='requested'?btn('cancelDeletion',L('অনুরোধ প্রত্যাহার','Withdraw request')):''));break
 }
 modal(L('অ্যাকাউন্ট মুছতে অনুরোধ','Request account deletion'),notice+controls+'<p>'+esc(service.email())+'</p><p>'+L('পর্যালোচনার পর লগইন ও ব্যক্তিগত ক্লাউড হিসাব স্থায়ীভাবে মুছে যেতে পারে। পারিবারিক হিসাব আলাদা পর্যালোচনা হবে।','After review your login and private cloud wallet may be permanently removed. Shared records need separate review.')+'</p>'+
 (service.googleOnly?.()?L('Google দিয়ে আবার পরিচয় নিশ্চিত করুন','Verify again with Google'):'<label>'+L('পাসওয়ার্ড','Password')+'<input type="password" name="password" autocomplete="current-password" required></label>')+'<label><input type="checkbox" required> '+L('আমি ঝুঁকি বুঝেছি','I understand the risk')+'</label>',async f=>{
  if(uid!==owner||cloud!==service||pending.length||flushing||syncFailed)throw Error('Please review again.')
  await service.deletion(owner,'request',f.get('password'))
  toast(L('অনুরোধ জমা হয়েছে। পর্যালোচনা বাকি।','Request submitted for review.'))
 },L('অনুরোধ পাঠান','Send request'))
 break
}
case 'cancelDeletion':
 if(cloud&&confirm(L('অনুরোধ ফিরিয়ে নেবেন?','Withdraw request?'))){
  const state=await cloud.deletion(uid,'cancel')
  $('modal').close();toast(state==='none'?L('অনুরোধ প্রত্যাহার হয়েছে','Request withdrawn'):L('পর্যালোচনা চলছে','Under review'))
 }
 break
case 'privacy':
 modal(L('গোপনীয়তা ও সহায়তা','Privacy & help'),btn('rules52',L('গোপনীয়তা নীতি','Privacy policy'))+btn('rules52',L('শর্ত','Terms'),'terms')+btn('feedback52',L('মতামত','Feedback'))+'<p>Hishab 6.3 Standard · '+(navigator.onLine?'Online':'Offline')+' · '+(cloud?'Cloud wallet':'Device wallet')+'</p>'+ (sessionStorage.hishabLastIssue?'<small>'+esc(sessionStorage.hishabLastIssue)+'</small>':'')+'<p>Device mode stores records in this browser. After sign-in, use Review device copy to copy your own device wallet once. Sign out to access the original. Accounts sync with Firebase. These wallets are separate.</p><p>Optional Gemini Nano runs locally for English commands in supported desktop browsers. Enable for this tab only. The model may require a large download. Bengali uses the local parser. Only your command goes into the model. Totals are computed from your records. Categories and question types are estimated on this device. Check the amount and category before saving. Your browser may send voice to its speech provider.</p><p>Export JSON saves an unencrypted file. Restore copy opens a separate local wallet. Bookmark that copy to return to it.</p>'+btn('revoke','Ask again before voice entry')+btn('health','App health')+btn('feedback','Save feedback file')+btn('privacy43',L('গোপনীয়তা ও অ্যাকাউন্ট মুছুন','Privacy & account deletion')))
 break
case 'allowVoice':localStorage.voiceConsent='yes';$('modal').close();$('mic').click();break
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
case 'phoneSetup':notificationSetup();break
case 'allowAlert':$('modal').close();window.HishabPhone.settings(uid);break
case 'stopAlert':$('modal').close();window.HishabPhone.disable();render();break
case 'phoneReview':if(window.HishabPhone.pendingAlerts)inbox();else{$('modal').close();checkSalary(true)}break
 case 'openAlert':{const entry=alertList().find(a=>a.id===v);if(entry)bankOffer(entry,true);else inbox();break}
case 'family':await showFamily();break
case 'clearGroup':case 'openGroup':case 'addPerson':case 'shareBill':case 'familyFile':case 'role71':case 'removePerson':manageFamily(a,v);break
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
 if(file.size>12000000&&!confirm(L('ফাইলটি বড়। বিশ্বস্ত ব্যাকআপ ও পর্যাপ্ত জায়গা থাকলে এগোন। চালিয়ে যাবেন?','Large file. Restore only a trusted export if you have enough free memory. Continue?')))return
 let data
 try{data=validateBackup(JSON.parse((await file.text()).replace(/^\uFEFF/,'')))}catch{throw Error('Invalid backup. No changes made.')}
 if(!confirm(L(data.transactions.length+'টি লেনদেন ও '+data.plan.goals.length+'টি লক্ষ্য আলাদা কপিতে ফেরাবেন?', 'Restore '+data.transactions.length+' transactions and '+data.plan.goals.length+' goals to a separate device copy?')))return
 const key=await restoreCopy(data,id=>{
   try{if(data.extra70)localStorage.setItem(cycleKey70(id),JSON.stringify(data.extra70));if(data.extra68)localStorage.setItem(runKey68(id),JSON.stringify(data.extra68));if(data.extra66)localStorage.setItem(extraKey66(id),JSON.stringify(data.extra66));for(const [cat,src] of data.photos64||[])localStorage.setItem(photoKey63(id,cat),src);for(const [name,src] of data.dreams65||[])localStorage.setItem(dreamKey65(name,id),src)}
   catch{window.alert(L('হিসাব ফিরেছে। জায়গার অভাবে কিছু ছবি ফেরেনি।','Ledger restored. Some photos did not fit.'))}
 })
 location.assign('./?copy='+key)
 },'Review file')
 break}

 case 'googleAuth':{
  await $('edit').onsubmit({target:$('edit'),submitter:b,preventDefault(){}})
  break
 }
 case 'register':signIn(true);break
 case 'login':signIn();break
 case 'reset':{
 const email=$('edit').elements.email
 if(!email.reportValidity())break
 try{await (await connect()).reset(email.value.trim());$('err').textContent='Check your email if your account exists.'}catch(e){$('err').textContent=readableError(e)}
 break}
 case 'close':if($('edit')?.restoreSearch)$('edit').restoreSearch();else $('modal').close();break
 case 'tourTry':
  $('tourResult').textContent=[L('শুরুতে ৫০০, আয় ০। আসল হিসাবে কিছু বদলায়নি।','Opening balance 500, income 0. No real changes.'),L('৫০০ − ৫০ = ৪৫০। বাজেট রাখলে টাকা কাটে না।','500 − 50 = 450. Setting a budget does not spend money.'),L('হোমে সিঙ্ক অবস্থা চাপুন, তারপর JSON নিন।','Tap your sync status on Home, then Export JSON.')][Number(v)];break
 case 'sample77':
  if(!$('say').value.trim()&&!activeSpeech)$('say').value=L('চা ২০ টাকা','Tea 20')
  $('prompt').scrollIntoView?.({block:'center'})
  $('say').focus()
  break
 case 'introNext':showIntro(Number(v)||0);break
 case 'introDone':localStorage.intro41='done';$('modal').close();render();break
 case 'health41':showScore();break
 case 'reminder41':reminderSettings();break
 case 'copies':showCopies();break
 case 'openSnapshot':{
  if(cloud||recovered||!confirm(L('আলাদা কপি খুলবেন?','Open as separate copy?')))break
  const data=JSON.parse(v==='-1'?(window.HishabVault.previous()||'null'):window.HishabVault.backupAt(Number(v)))
  if(!data){toast(L('কপি পাওয়া যায়নি','No copy available'));break}
  const meta=k=>data.meta.find(r=>r.key===k)?.value
  const profile=meta('localDeviceUser')
  if(profile?.id!==uid)throw Error('Different wallet')
  const raw=backup({profile:{...profile,plan:meta('plan:'+uid)},categories:data.categories.filter(c=>c.user_id===uid),transactions:data.transactions.filter(t=>t.user_id===uid&&!t.deleted)},'device')
  const key=await restoreCopy(JSON.parse(raw))
  location.assign('./index.html?copy='+key)
  break
 }

 case 'style':localStorage.homeStyle=localStorage.homeStyle==='advanced'?'simple':'advanced';render();break
 case 'mask':$('modal').close();stopSpeech();sessionStorage.hideMoney=sessionStorage.hideMoney==='yes'?'no':'yes';render();if(sessionStorage.hideMoney!=='yes'){receiveShare();openQuick()}break
 case 'helpStart':{
  modal(L('সহায়তা','Help center'),help52()+btn('introNext',L('প্রথমবারের গাইড','Quick tour'))+'<p>'+L('১ · ওয়ালেটে শুরুর টাকা দিন।','1 · Add your opening balance in Wallets.')+'</p><p>'+L('২ · মাইক চেপে বলুন “চা ৫০ টাকা”। ➜ চাপলে দেখে সেভ করতে পারবেন।','2 · Say “Tea 50” and tap ➜ to review.')+'</p><p>'+L('৩ · “সপ্তাহে খাবারের জন্য ৫০০ টাকা রাখছি” বললে শুধু বাজেট হবে।','3 · “Weekly food budget 500” sets a limit without spending.')+'</p>'+btn('afford',L('কিনতে পারব?','Can I afford it?'))+btn('challenge',L('৭ দিনের চ্যালেঞ্জ','7-day challenge'))+btn('backup',L('ব্যাকআপ নিন','Export JSON'))+btn('restore',L('কপি খুলুন','Restore copy'))+(window.HishabPhone?.toggleLock?btn('appLock',window.HishabPhone.locked()?L('অ্যাপ লক সরান','Disable app lock'):L('অ্যাপ লক চালু করুন','Enable app lock')):''))
  break
 }
 case 'appLock':window.HishabPhone?.toggleLock();$('modal').close();break
 case 'estimateDay':{
  modal(L('আজকের হিসাব','Today’s estimate'),budgetTools(walletBalance(tx,funds(plan))).details())
  break
 }
 case 'challenge':{
  const before=plan,c=plan.challenge
  const ends=c?new Date(Date.parse(c.start)+6*86400000).toISOString().slice(0,10):null
  const spent=c?sum(tx.filter(t=>t.date>=c.start&&t.date<=ends&&t.date<=today)):0
  modal(L('৭ দিনের খরচ চ্যালেঞ্জ','7-day spending challenge'),(c?'<p>'+c.start+' → '+ends+'</p>'+row(money(spent),money(c.limit))+bar(spent,c.limit)+(today>ends&&spent<=c.limit?'🏆':''):'')+field(L('আজ থেকে ৭ দিনের নতুন সীমা','New 7-day cap from today'),'limit',c?.limit||'','number','required'),async f=>{
   const limit=minor(f.get('limit'))/100
   if(!limit)throw Error('Enter a limit.')
   await persist(before,{...before,challenge:{start:today,limit}})
  },L('আজ থেকে শুরু','Start today'))
  break
 }

 case 'page':stopSpeech();speechHint.hidden=true;page=v;filter='';render();$('nav').querySelector('[aria-current]')?.focus();window.scrollTo(0,0);break
 case 'dismiss':$('answer').textContent='';break
 case 'ask':$('say').value=b.textContent;submit(b.textContent);break
 case 'example':$('say').value='Lunch 200';submit('Lunch 200');break
 case 'budgetPart':{const group=ranked(byMonth(month)).find(r=>r[0]===v);if(group)modal(v,timeline(group[2]));break}
 case 'pocketOut':case 'pocketIn':review([{date:today,wallet:v==='Unassigned'?'Cash':v,kind:a==='pocketIn'?'income':'expense',category_id:a==='pocketIn'?cats.find(c=>c.type==='income')?.id:''}]);break
 case 'cat':{
  const all=page==='Trends'?byMonth(month):range(),group=ranked(all).find(r=>r[0]===v)
  if(group)modal(v,row(money(group[1]),Math.round(group[1]/sum(all)*100)+'%')+bar(group[1],sum(all))+timeline(group[2]))
  break
 }
 case 'wallet':modal(v,purse(v)+timeline(tx.filter(t=>wallet(t)===v)));break
 case 'edit':{const item=tx.find(t=>t.id===v);if(item){
 const restore=$('modal').open&&$('find63')?.capture?.()
 review([item])
 if(restore){
  $('edit').restoreSearch=restore
  $('modal').oncancel=e=>{if($('edit')?.restoreSearch){e.preventDefault();restore()}}
 }
 }else toast(L('আবার খুলুন','Reopen this list'));break}
 case 'add':case 'income':review([{date:today,kind:a==='income'?'income':'expense',category_id:a==='income'?cats.find(c=>c.type==='income')?.id:''}]);break
 case 'delete':if(editing?.id===v&&confirm(L('এই লেনদেন মুছবেন?','Delete this transaction?'))){
   try{await change([editing],[]);$('modal').close()}catch(e){$('err').textContent=readableError(e)}
 }break
 case 'undo':clearTimeout(timer);$('toast').hidden=true;await undo?.();break
 case 'newSub67':case 'addBill':{
 const before=plan,bills=(before.bills||[]).slice(),i=v===''?bills.length:+v,b=bills[i]||{}
 modal('Monthly bill',field('Name','name',b.name,'text','required maxlength="60"')+field('Amount','amount',b.amount,'number','required')+field('Due day (1–31)','day',b.day||1,'number','required max="31"')+'<label><input type="checkbox" name="used" '+(b.used===false?'':'checked')+'> Still using this service</label><label><input type="checkbox" name="subscription" '+(a==='newSub67'||b.subscription52?'checked':'')+'>'+L('সাবস্ক্রিপশন','Subscription')+'</label><p>Tracking a bill does not post a transaction.</p>',async f=>{
  const day=+f.get('day'),amount=minor(f.get('amount'))/100,name=f.get('name').trim()
  if(!name||!amount||!Number.isInteger(day)||day<1||day>31)throw Error('Check the name, amount and day.')
  bills[i]={...b,name,amount,day,subscription52:!!f.get("subscription"),used:!!f.get('used')}
  await persist(before,{...before,bills})
 })
 break
}
case 'markBill':{
 const before=plan,bills=before.bills.slice(),b=bills[v]
 try{bills[v]={...b,paid:b.paid===month?'':month};await persist(before,{...before,bills});render();if(document.querySelector('dialog[open] .tools50'))await openKit('bills')}catch(e){toast(readableError(e))}
 break
}
case 'projection':{
 const info=stats(),avg=info.spent/now.getDate(),available=walletBalance(tx,funds(plan)),future=info.left-1
 const spent=info.spent+avg*future,inc=sum(byMonth(month),'income'),cap=user.overallBudget
 const score=inc&&cap?Math.round(50*Math.min(1,cap/Math.max(spent,1))+50*Math.max(0,Math.min(1,(inc-spent)/(inc*.2)))):null
 modal('Forecast & what-if',row('Month-end spending',money(spent))+row('Estimated balance',money(available-avg*future))+row('Budget & savings score',score===null?'Set budget and record income':score+'/100')+'<p>Uses this month’s daily average, no future income. Half the score is budget coverage, half is progress toward a 20% saving rate. A planning example only.</p>'+field('Spend less each day','cut',100,'number')+'<p id="whatIf"></p>')
 const form=$('edit')
 form.oninput=()=>{$('whatIf').textContent='Over '+future+' days you could keep '+money(Math.min(avg,Math.max(0,+form.elements.cut.value||0))*future)+' more.'}
 form.oninput();break
}
case 'afford':{
 const info=overview(tx,today,plan.talk?.month||user.overallBudget,plan.goals),available=walletBalance(tx,funds(plan))
 modal('Can I afford this?',row('Balance',money(available))+row('Budget left',info.remaining===null?'No limit set':money(info.remaining))+row('Monthly goal reserve',money(info.goalReserve))+
 field('Purchase price','price','','number','required')+field('Bills still due this month','bills',billsDue().reduce((n,b)=>n+minor(b.amount),0)/100,'number','required')+
 '<p>Include unpaid bills only. Dated goals reserve one full monthly payment. Future income and other costs are excluded.</p><p id="estimate" role="status"></p>')
 const form=$('edit')
 form.oninput=()=>{
  const {price,bills}=form.elements
  const out=$('estimate')
  try{
   const calc=purchase51(tx,{...plan,talk:{...plan.talk,month:plan.talk?.month||user.overallBudget},bills:[{day:1,amount:bills.value}]},today,info.goalReserve,price.value)
   const after=Math.min(calc.left,calc.budget??Infinity,calc.periodLeft??Infinity)/100
   const result={fits:after>=0,after,daily:calc.daily/100}
   out.textContent=minor(price.value)>0?(result.fits?'Fits these limits · '+money(result.after)+' left · '+money(result.daily)+' per day':'Short by '+money(-result.after)+' after bills or goal reserves'):'Enter a price.'
  }catch{out.textContent='Enter non-negative amounts.'}
 }
 break
}
case 'suggest':
case 'student':
case 'budget':{const previous={...user},original=cats.slice();modal(L('প্রতি মাসের নিয়মিত সীমা','Recurring monthly limits'),field('Total budget','cap',user.overallBudget,'number')+'<details><summary>'+L('নিয়মিত খাতভিত্তিক সীমা (ঐচ্ছিক)','Recurring category limits (optional)')+'</summary>'+cats.filter(c=>c.type==='expense').map(c=>field(label72(c),c.id,c.monthly_budget,'number')).join('')+'</details>',async f=>{
 const change=budgetChanges(previous,original,f)
 const target52=cloud||device,owner52=uid;await target52.saveBudget(owner52,change);confirmed52(owner52,target52)
 if(owner52!==uid||target52!==(cloud||device))return
 if(change.cap!==change.was)user.overallBudget=change.cap
 cats=cats.map(c=>{
  const patch=change.updates.find(p=>p.id===c.id)
  return patch?{...c,monthly_budget:patch.amount}:c
 })
 if(remote)remote.categories=cats
 render()
 });
 for(const input of $('edit').querySelectorAll('input[type=number]'))decimalInput(input)
 if(a==='suggest')$('edit').elements.cap.value=stats().suggested
 if(a==='student'){
  const form=$('edit'),cap=form.elements.cap
  form.querySelector('details').open=true
  const parts=[['Education',40],['Food',30],['Transport',15],['Shopping',10],['Other Expense',5]]
  const groups=parts.map(([key,pct])=>[cats.find(c=>c.type==='expense'&&c.name.startsWith(key)),pct])
  const hint=document.createElement('p')
  hint.textContent='Tuition & semester fees 40% · Food 30% · Transport 15% · Shopping 10% · Other 5%. Other limits stay unchanged. Review before saving.'
  form.prepend(hint)
  cap.value=user.overallBudget||stats().suggested||''
  const fill=()=>{if(Number(cap.value)>0)for(const [c,pct] of groups)if(c)form.elements.namedItem(c.id).value=Math.floor(Number(cap.value)*pct)/100}
  cap.oninput=fill;fill()
 }
 break}
 case 'addPocket71':addPocket71();break
 case 'opening':{const before=plan;modal(v,field('Opening balance','balance',plan.opening[v]||0,'number','required'),async f=>{await persist(before,{...before,opening:{...before.opening,[v]:minor(f.get('balance'))/100}})});break}
 case 'goal':{
 const owner65=uid,before=plan,g=before.goals[v]||{}
 modal('Savings goal',field('Name','name',g.name,'text','required')+field('Target','target',g.target,'number','required')+field('Already saved','saved',g.saved||0,'number','required')+field('Target date (optional)','due',g.due||'','date')+field(L('মাসে জমাব (ঐচ্ছিক)','Monthly contribution (optional)'),'contribution',g.monthly52||'','number')+
 (g.name?dream65(g):'')+'<label>'+L('স্বপ্নের ছবি · ঐচ্ছিক','Dream photo · optional')+'<input type="file" name="dream" accept="image/jpeg,image/png,image/webp"></label>',async f=>{
 if(+f.get('target')<=0)throw Error('Choose a positive target')
 const name=f.get('name').trim()
 if(!name)throw Error('Name your goal.')
 const goals=before.goals.slice()
 goals[v===''?goals.length:+v]={...g,monthly52:minor(f.get('contribution')||0)/100,name,due:f.get('due')||'',target:minor(f.get('target'))/100,saved:minor(f.get('saved'))/100}
 const picture=await thumbnail(f.get('dream'))
 if(uid!==owner65||plan!==before)throw Error('Reopen your goal')
 await persist(before,{...before,goals})
 const image=picture||(g.name&&localStorage.getItem(dreamKey65(g.name,owner65)))
 if(image)try{localStorage.setItem(dreamKey65(name,owner65),image)}catch{toast(L('লক্ষ্য সেভ হয়েছে, ছবি রাখার জায়গা নেই','Goal saved without photo'))}
 });break}
 case 'repeat':try{
 await persist(plan,{...plan,regular:plan.regular.includes(v)?plan.regular.filter(k=>k!==v):[...plan.regular,v]})
 render()
 }catch(e){toast(e.message)}break
 case 'calendar':if(sessionStorage.hideMoney==='yes'){toast(L('আগে অঙ্ক দেখান','Reveal balances first'));break}viewMonth=v||month;calendar();break
 case 'shift':{const d=new Date(viewMonth+'-01T12:00:00');d.setMonth(d.getMonth()+Number(v));viewMonth=iso(d).slice(0,7);calendar();break}
 case 'date':dayView(v);break
 case 'addDate':review([{date:v,wallet:'Cash'}]);break
 case 'monthReport':case 'chooseRange':{
  refreshClock()
  const periods={week:L('সপ্তাহ','Week'),fifteen:L('১৫ দিন','15 days'),month:L('মাস','Month')}
  const p=(a==='chooseRange'?v:plan.talk?.period)||'month'
  const anchor=plan.talk?.anchor||today
  const {start,end}=budgetRange(today,p,anchor)
  const cap=Number(plan.talk?.[p]||(p==='month'&&user.overallBudget)||0)
  const {spent,left}=remaining(tx,today,p,cap,0,anchor)
  const pct=cap?Math.round(100*spent/cap):0
  const chart='<div style="margin:1rem auto;width:146px;height:146px;border-radius:50%;background:conic-gradient(#ed8949 '+Math.min(100,pct)+'%,#39bc99 0);display:grid;place-items:center"><strong style="background:white;color:#173f39;border-radius:50%;line-height:108px;width:108px;text-align:center">'+pct+'%</strong></div>'
  const tabs='<div class="row">'+Object.entries(periods).map(([k,name])=>btn('chooseRange',name,k,k===p?'green':'')).join('')+'</div>'
  modal(L('আমার বাজেট','My budget'),tabs+'<p>'+start+' → '+end+'</p>'+(cap?chart+row(L('বাজেট','Budget'),money(cap)):'')+
   row(L('🟠 মোট খরচ','🟠 Spent'),money(spent))+row(L('আজকের খরচ','Spent today'),money(sum(tx.filter(t=>t.date===today))))+
   (cap?row(left<0?L('বেশি','Over'):L('🟢 বাকি','🟢 Left'),money(Math.abs(left))):'')+
   categoryProgress(p,start,end)+btn('talkCap',periods[p]+' · '+L('বাজেট ঠিক করুন ✎','Set budget ✎'),p,'green'))
  break
 }
 case 'talkCap':{
  const original=plan,p=v||'month'
  const cap=plan.talk?.[p]||(p==='month'?user.overallBudget:'')
  modal(p==='week'?L('সপ্তাহ · রবি–শনি','Week · Sun–Sat'):p==='fifteen'?L('প্রতি ১৫ দিন','Every 15 days'):L('প্রতি মাস','Monthly'),
   field(L('বাজেট','Budget'),'cap',cap||'','number','required')+(p==='fifteen'?field(L('শুরুর তারিখ','Start date'),'anchor',plan.talk?.anchor||today,'date','required max="'+today+'"'):''),
   async f=>{
    const amount=minor(f.get('cap'))/100
    if(!(amount>0))throw Error('Enter a positive amount')
    await persist(original,{...original,talk:{...original.talk,period:p,[p]:amount,...(p==='fifteen'?{anchor:f.get('anchor')}:{})}})
    return 'budgetReport'
   })
  break
 }
 case 'clear':filter='';render();break
 case 'print':report71();break
 case 'backup':{
 if(cloud&&pending.length&&!confirm(L('এই কপিতে শুধু সার্ভারের হিসাব থাকবে। অপেক্ষমাণ কাজ আলাদা JSON ফাইলে রাখুন। এগোবেন?','This backup includes server records only. Save pending JSON separately. Continue?')))return
 if(!uid||!tx||!cats||(!recovered&&!cloud&&sessionStorage.hishab==='cloud'))return toast('Wait for the wallet to load.')
 if(!confirm(L('এই ওয়ালেটের JSON কপি নামাবেন? এতে পাসওয়ার্ড নেই। নিরাপদে রাখুন।','Download an unencrypted JSON copy of this wallet? Store it privately.')))return
 try{
   const owner=uid,service=cloud
   const data=service?await stableRead(()=>service.read(owner)):await snapshot(owner)
   if(owner!==uid||service!==cloud)throw Error('Account changed. Export again.')
   const mode=service?'cloud':'device'
   const contents=JSON.parse(backup(data,mode))
   contents.photos64=data.categories.flatMap(c=>{const src=localStorage.getItem(photoKey63(owner,c.id));return src?[[c.id,src]]:[]})
   contents.dreams65=contents.plan.goals.flatMap(g=>{const src=localStorage.getItem(dreamKey65(g.name,owner));return src?[[g.name,src]]:[]})
   contents.extra66=extras66()
   contents.extra68={runs:runs68()};contents.extra70={cycles:cycles70()}
   const raw=JSON.stringify(validateBackup(contents))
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
$('period').onchange=()=>{sessionStorage[pref65('period80')]=String($('period').selectedIndex);filter='';render()}
let voiceDraft=false,activeSpeech=null,serial=Date.now()%1000000000
const talk=document.createElement('button'),speechHint=document.createElement('small')
talk.type='button';talk.id='conversation'
speechHint.setAttribute('role','status')
$('prompt').after(speechHint,talk)
function talkLabel(){
 talk.setAttribute('aria-pressed',String(!!activeSpeech))
 talk.textContent=activeSpeech?L('■ থামান','■ Pause'):L('🎙 মুখে বলুন','🎙 Speak')
 $('mic').setAttribute('aria-pressed',String(!!activeSpeech))
}
function hint(bn,en){speechHint.hidden=false;speechHint.textContent=L(bn,en)}
function stopSpeech(){
 const a=activeSpeech;activeSpeech=null
 if(a){
  clearTimeout(a.retry);clearTimeout(a.timeout)
  if(a.native)window.HishabPhone.endVoice(a.id,false)
  a.web?.abort()
 }
 window.hishabSpeech=null
 talkLabel()
 speechHint.hidden=true
}
function clearSpeech(){alternatives.replaceChildren();stopSpeech();voiceDraft=false}
function current(a){return activeSpeech===a&&uid===a.owner&&!$('modal').open}
function finish(a,error=false){
 if(activeSpeech!==a)return
 const send=a.send&&current(a)&&!error
 stopSpeech()
 if(error)hint('মাইক অনুমতি ও ফোনের ভয়েস সেবা দেখুন। লেখা থাকলে তা রাখা হয়েছে।','Check microphone access and speech service. Draft retained.')
 else if(send&&$('say').value.trim())submit($('say').value,'voice')
 else if(send)hint('কথা পাওয়া যায়নি। আবার বলুন বা লিখুন।','No speech captured. Retry or type.')
 else if(voiceDraft)hint('লেখা মিলিয়ে ➜ চাপুন।','Check the draft and tap ➜.')
}
function finishDictation(send){
 const a=activeSpeech
 if(!a)return
 if(a.ending){if(send)a.send=true;return}
 a.send=send;a.ending=true
 clearTimeout(a.retry)
 a.timeout=setTimeout(()=>finish(a),5500)
 if(a.native)window.HishabPhone.endVoice(a.id,true)
 else if(a.web)a.web.stop()
 else finish(a)
}
const alternatives=document.createElement('div')
alternatives.className='alternatives'
$('prompt').after(alternatives)
function offerChoices(a,items){
 if(!current(a))return
 const prefix=a.prefix
 alternatives.replaceChildren()
 const options=[...new Set(items.filter(x=>typeof x==='string'&&x.trim()))].slice(0,3)
 if(options.length<2)return
 for(const option of options){
  const b=document.createElement('button')
  b.type='button';b.dataset.user='';b.textContent=option
  b.onclick=()=>{
   if(uid!==a.owner||$('modal').open)return
   stopSpeech();$('say').value=voiceJoin(prefix,option);voiceDraft=true
   alternatives.replaceChildren();hint('মিলিয়ে ➜ চাপুন।','Check and tap ➜.')
  }
  alternatives.append(b)
 }
}
function heard(a,text,final){
 if(!current(a))return
 if(text.trim()){
  if(!a.hasChoices)alternatives.replaceChildren()
  a.hasChoices=false
  $('say').value=voiceJoin(a.prefix,text)
  $('say').scrollLeft=$('say').scrollWidth
  voiceDraft=true
 }
 if(final)a.prefix=$('say').value.trim()
}
function listening(){hint('শুনছি… বিরতি নিতে পারেন। শেষ হলে ➜ চাপুন।','Listening… Take your time. Tap ➜ when done.')}
window.onDictation=(id,state,text)=>{
 const a=activeSpeech
 if(!a||a.id!==id||!a.native)return
 if(!current(a))return stopSpeech()
 if(state==='choices'){try{offerChoices(a,JSON.parse(text));a.hasChoices=true}catch{}return}
 if(state==='fallback'){a.native=false;return legacy(a)}
 if(state==='partial'||state==='final')heard(a,text,state==='final')
 if(state==='gap'&&!a.ending)hint('আবার মাইক চালু হচ্ছে…','Resuming…')
 if(state==='ready'&&!a.ending)listening()
 if(['done','error','paused'].includes(state))finish(a,state!=='done')
}
function legacy(a){
 window.hishabSpeech=text=>{if(current(a)){heard(a,text,true);finish(a,!text)}}
 window.HishabPhone.speak($('lang').value)
}
function browserVoice(a){
 if(!current(a)||document.visibilityState==='hidden')return stopSpeech()
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech)return finish(a,true)
 const r=a.web=new Speech()
 r.lang=$('lang').value;r.maxAlternatives=3;r.continuous=true;r.interimResults=true
 r.onstart=()=>{if(current(a))listening()}
 r.onresult=e=>{
  if(a.web!==r||!current(a))return
  const results=Array.from(e.results),last=results.at(-1)
  heard(a,results.map(x=>x[0].transcript).join(' '),false)
  if(last?.length>1)offerChoices(a,Array.from(last,item=>[...results.slice(0,-1).map(x=>x[0].transcript),item.transcript].join(' ')))
 }
 r.onerror=e=>{if(a.web===r&&e.error!=='no-speech')finish(a,true)}
 r.onend=()=>{
  if(!current(a)||a.web!==r)return
  a.web=null
  if(a.ending)return finish(a)
  a.prefix=$('say').value.trim()
  a.retry=setTimeout(()=>browserVoice(a),300)
 }
 try{r.start()}catch{finish(a,true)}
}
$('say').addEventListener('input',()=>{alternatives.replaceChildren();if(activeSpeech)stopSpeech();if(!$('say').value.trim())clearSpeech()})
$('prompt').after($('answer'))
$('prompt').noValidate=true
$('prompt').onsubmit=e=>{
 e.preventDefault()
 if(activeSpeech){hint('শেষ কথা মিলিয়ে নিচ্ছি…','Finishing speech…');return finishDictation(true)}
 if(!$('say').value.trim())return hint('আগে বলুন বা লিখুন।','Speak or type first.')
 submit($('say').value,voiceDraft?'voice':'text')
}
talk.className='voice60'
talk.onclick=()=>{$('prompt').scrollIntoView?.({block:'nearest'});$('mic').click()}
$('mic').onclick=()=>{
 if(activeSpeech)return finishDictation(false)
 if(!localStorage.voiceConsent){
  modal(L('ভয়েস মোড','Voice mode'),'<p>'+L('ফোন বা ব্রাউজারের ভয়েস সেবা অডিও প্রক্রিয়া করতে পারে। থামানো পর্যন্ত মাইক আবার চালু হবে।','Your speech service may process audio. Listening resumes until stopped.')+'</p>'+btn('allowVoice',L('মাইক চালু করুন','Start microphone'),'','green'))
  return
 }
 $('say').blur()
 const a=activeSpeech={id:++serial,owner:uid,prefix:$('say').value.trim(),native:!!window.HishabPhone?.startVoice}
 talkLabel();hint('মাইক চালু হচ্ছে…','Starting microphone…')
 if(a.native)window.HishabPhone.startVoice(a.id,$('lang').value)
 else if(window.HishabPhone?.speak)legacy(a)
 else browserVoice(a)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(activeSpeech?.native||activeSpeech?.web||activeSpeech?.retry))stopSpeech()})
talkLabel()

$('theme').onclick=()=>{
 const value=String(document.body.classList.toggle('dark'))
 window.HishabPhone?.setDisplayChoice?.('theme',value)
 localStorage.setItem('hishab-dark',value)
}
theme62();system62?.addEventListener?.('change',theme62)
for(const event of ['online','offline'])window.addEventListener(event,()=>{if(tx)showQueue()})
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
 talkLabel()
 localStorage.uiLang=$('lang').value
 document.documentElement.lang=$('lang').value.split('-')[0]
 if(tx&&cats)render()
 translate()
}
$('lang').onchange=changeLanguage
document.documentElement.lang=$('lang').value.split('-')[0]
window.addEventListener('focus',()=>{if(tx&&refreshClock())render()})
 setInterval(()=>{if(tx&&refreshClock())render()},30000).unref?.()
 if(recovered||cloud||sessionStorage.hishab!=='cloud')await reload()
if(window.HishabPhone){
 window.addEventListener('hishabshare',receiveShare)
 $('modal').addEventListener('close',()=>setTimeout(receiveShare,150))
 receiveShare()
 $('account').hidden=false
 $('classic').hidden=true
 let waiting=false
 if(window.HishabPhone.status&&!localStorage.alertIntro&&tx&&!$('modal').open&&!recovered)notificationSetup()
 window.addEventListener('salaryalert',()=>{
  if(tx&&window.HishabPhone.status)render()
  if($('modal').open)waiting=true
  else checkSalary()
 })
 $('modal').addEventListener('close',()=>{
  if(waiting){waiting=false;setTimeout(checkSalary,300)}
 })
 checkSalary()
}

function openQuick(){
 if(sessionStorage.hideMoney==='yes')return
 if(!tx||$('modal').open)return
 const key=window.HishabPhone?.quick?.()
 if(key==='garden'){gardenOpen();return}
 if(key==='voice'){
  page='Overview';render();$('say').scrollIntoView?.({block:'center'})
  // A widget intent can be sent by other apps. Never start recording from an intent.
  $('mic').focus();hint('শুরু করতে মাইক চাপুন।','Tap the mic to start.');return
 }
 if(key==='home'){page='Overview';render();return}
 if(['income','add'].includes(key)){
  if(key==='add'&&localStorage[pref65('fav72')])return repeat72()
  if(page!=='Overview'){page='Overview';render()}
  document.querySelector('#start [data-a="'+key+'"]')?.click()
 }
}
window.addEventListener('quickentry',openQuick)
openQuick()





