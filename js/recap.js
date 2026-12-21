import {profiles,report,previous} from './monthly.js'
const hues=['#18ad8c','#e68a39','#9475ec','#e36589','#4391d0','#8ea942']
const badge={first:'🌱',goal:'🏆',saver:'🌿',balanced:'⚖️',shopper:'🛍️',review:'🔎',tracker:'🧭'}
export function stamp(){
 return '<svg viewBox="0 0 96 72" aria-hidden="true" class="stamp"><path d="M7 62Q16 25 60 40T96 22V72H0" fill="#75d3b8" opacity=".27"/><g transform="rotate(-12 44 36)"><rect x="16" y="12" width="56" height="47" rx="10" fill="#6ec7b2"/><rect x="21" y="17" width="54" height="45" rx="10" fill="#f4ffdf"/><path d="M30 48V37M41 48V31M52 48V25" stroke="#117765" stroke-width="6" stroke-linecap="round"/></g><circle cx="72" cy="47" r="17" fill="#ffb442"/><circle cx="72" cy="44" r="16" fill="#ffe08a"/><text x="72" y="51" text-anchor="middle" fill="#9e5a11" font-size="21" font-weight="bold">৳</text><path d="M79 4l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#fffad5"/></svg>'
}
export function recap({tx,month,today,category,plan,L,btn,esc,money,modal,toast},key,preview=false){
 const masked=sessionStorage.hideMoney==='yes'
 const keys=[...new Set([month,previous(month),...tx.filter(t=>!t.deleted&&t.date<=today).map(t=>t.date.slice(0,7))])].sort().reverse()
 if(!keys.includes(key))key=month
 const s=report(tx,key,today,plan.goals,t=>category(t.category_id)?.name||t.category_name)
 const date=k=>new Date(k+'-01T12:00Z').toLocaleDateString(L('bn-BD','en-US'),{month:'long',year:'numeric',timeZone:'UTC'})
 const profile=profiles[s.personality],title=L(profile[0],profile[1])
 const h=L('মাসের গল্প','Monthly story')
 const action=(text,id)=>'<button type="button" class="storyBtn" id="'+id+'">'+text+'</button>'
 if(masked){modal(h,L('দেখতে হোম থেকে অঙ্ক দেখানো চালু করুন।','Reveal amounts on Home to view your story.'));return}
 if(preview){
  modal(h,'<div class="recap">'+
   '<canvas id="storyPic" width="1080" height="1080" role="img" aria-label="'+h+'"></canvas><p>'+L('ছবিতে নাম, লেনদেন বা ওয়ালেট নেই। মাস ও অভ্যাস দেখা যাবে।','Only the month and profile are shown by default. No names, wallets or entries.')+'</p>'+
   '<label class="reveal"><input type="checkbox" id="withAmounts"> '+L('আয়, খরচ ও পার্থক্য দেখান','Include income, expenses and net')+'</label>'+
   action(L('ছবি শেয়ার করুন','Share image'),'sendPic')+action(L('← গল্পে ফিরুন','← Back to story'),'backStory')+'</div>')
  const canvas=document.getElementById('storyPic'),check=document.getElementById('withAmounts')
  const draw=()=>drawCard(canvas,date(key),title,check.checked?s:null,L,money)
  draw();check.onchange=draw
  document.getElementById('backStory').onclick=()=>recap(argumentsForRecap(),key)
  document.getElementById('sendPic').onclick=async()=>{
   try{
    if(window.HishabPhone?.shareStory){window.HishabPhone.shareStory(canvas.toDataURL('image/png').split(',')[1]);return}
    const file=new File([await new Promise(ok=>canvas.toBlob(ok))],'Hishab.png',{type:'image/png'})
    if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return}
    const a=document.createElement('a');a.download=file.name;a.href=URL.createObjectURL(file);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   }catch(e){if(e.name!=='AbortError')toast(L('শেয়ার করা যায়নি','Sharing unavailable'))}
  }
  return
 }
 function argumentsForRecap(){return {tx,month,today,category,plan,L,btn,esc,money,modal,toast}}
 const selector='<select id="storyMonth" aria-label="'+h+'">'+keys.map(k=>'<option value="'+k+'" '+(k===key?'selected':'')+'>'+date(k)+'</option>').join('')+'</select>'
 let chart='',offset=0
 if(s.expense>0){
  const parts=s.parts.map((p,i)=>{
   const piece='<circle data-slice="'+i+'" cx="60" cy="60" r="46" fill="none" pathLength="100" stroke-width="18" stroke="'+hues[i%6]+'" stroke-dasharray="'+Math.max(.01,p.pct-.55)+' 100" stroke-dashoffset="-'+offset+'"/>'
   offset+=p.pct;return piece
  })
  chart='<div class="storyRing"><svg viewBox="0 0 120 120">'+parts.join('')+'</svg><b id="storyPercent"></b></div><div class="storyLegend">'+s.parts.map((p,i)=>'<button type="button" data-slice="'+i+'"><i style="background:'+hues[i%6]+'"></i><span>'+esc(p.name)+'</span><b>'+money(p.value)+'</b></button>').join('')+'</div>'
 }
 const balance=s.left<0?L('ঘাটতি','Shortfall'):L('আয় থেকে বাকি','Net left')
 const stat=(name,x)=>'<div><small>'+name+'</small><b>'+money(x)+'</b></div>'
 const comparison=s.delta===null?'':'<p>'+L(s.active?'গত মাসের একই সময়ের চেয়ে অবশিষ্টের পরিবর্তন ':'আগের মাসের চেয়ে অবশিষ্টের পরিবর্তন ',s.active?'Net change vs last month to date ':'Net change vs previous month ')+(s.delta>0?'+':'')+money(s.delta)+'</p>'
 modal(h,'<div class="recap">'+selector+(s.count?'<div class="storyHero">'+stamp()+'<small>'+L('টাকা ব্যবহারের ধরন','Money Personality')+'</small><h3>'+badge[s.personality]+' '+title+'</h3><p>'+L(profile[2],profile[3])+'</p></div>'+
 '<div class="storyStats">'+stat(L('আয়','Income'),s.income)+stat(L('খরচ','Expenses'),s.expense)+stat(balance,Math.abs(s.left))+'</div>'+
 (s.rate===null?'':'<p>'+L('আয়ের অবশিষ্ট হার ','Net as a share of income ')+s.rate+'%</p>')+comparison+
 action(L('শেয়ার কার্ড দেখুন','Preview share card'),'previewStory')+chart+
 '<small>'+L('শুধু লেখা হিসাবের ওপর ভিত্তি করে। মাসের সঙ্গে ধরনও বদলাতে পারে।','Based on recorded entries. Your profile can change each month.')+'</small>':
 '<p>'+L('এই মাসে কোনো লেনদেন নেই। অন্য মাস বেছে দেখুন।','No entries yet. Choose another month.')+'</p>')+'</div>')
 document.getElementById('storyMonth').onchange=e=>recap(argumentsForRecap(),e.target.value)
 const share=document.getElementById('previewStory')
 if(share)share.onclick=()=>recap(argumentsForRecap(),key,true)
 if(chart){
  const slices=document.querySelectorAll('.recap [data-slice]')
  const select=i=>{
   for(const el of slices){
    const active=Number(el.dataset.slice)===i
    el.classList.toggle('chosen',active)
    if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(active))
   }
   document.getElementById('storyPercent').textContent=Number(s.parts[i].pct.toFixed(1))+'%'
  }
  for(const el of slices)el.onclick=()=>select(Number(el.dataset.slice))
  select(0)
 }
}

export function drawCard(c,date,title,data,L,money,caption){
 const x=c.getContext('2d')
 const gradient=x.createLinearGradient(0,0,1080,900)
 gradient.addColorStop(0,'#082f38');gradient.addColorStop(1,'#087a63')
 x.fillStyle=gradient;x.fillRect(0,0,1080,1080)
 function line(text,y,size,color='#fff9e9'){
  x.textAlign='center';x.font='bold '+size+'px sans-serif';x.fillStyle=color;x.fillText(text,540,y,955)
 }
 function dot(a,b,r,color){x.fillStyle=color;x.beginPath();x.arc(a,b,r,0,Math.PI*2);x.fill()}
 dot(540,849,196,'#ffda76')
 for(const [y,color,bend] of [[860,'#42b39d',-300],[900,'#117f72',255],[975,'#084d50',-230]]){
  x.fillStyle=color;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(360,y+bend,720,y-bend,1080,y-32);x.lineTo(1080,1080);x.lineTo(0,1080);x.fill()
 }
 for(const [a,b] of [[124,259],[921,617],[188,732],[879,166],[789,763]]){dot(a,b,6,'#ffda76');dot(a+24,b-16,3,'#fff')}
 line('Hishab',102,49,'#b4f7da');line(date,205,53);line(title,358,85)
 if(data){
  line(L('আয়  ','Income  ')+money(data.income),459,45)
  line(L('খরচ  ','Expenses  ')+money(data.expense),533,45)
  line(L('পার্থক্য  ','Net  ')+money(data.left),607,45)
 }else line(caption||L('আমার মাসের গল্প','My monthly story'),483,49,'#b4f7da')
}
