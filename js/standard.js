import {outlook} from './coach.js'
export function standard({tx,today,cap,balance,plan,reserve,L,money,esc,category,btn,row,masked}){
 const g=outlook(tx,today,cap,balance,plan,reserve)
 const label=[L('বাজেট দিলে রং দেখাবে','Set a budget for a signal'),L('বাজেটের মধ্যে','On track'),L('খরচ লক্ষ করুন','Watch spending'),L('সীমা শেষ বা ছাড়ানোর ঝুঁকি','At risk or out of room')][g.risk]
 const period={month:L('মাস','Month'),week:L('সপ্তাহ','Week'),fifteen:L('১৫ দিন','15 days')}
 const signal=masked?'':btn('estimateDay','<i></i>'+label+' ↗','','signal level'+g.risk)
 function details(){
  const c=g.coach
  const coach=c?'<section class="advice"><b>'+esc(category(c.key)?.name||tx.find(r=>r.category_id===c.key)?.category_name||c.key||L('অন্যান্য','Other'))+'</b>'+
   row(L('গত ৭ দিন','Last 7 days'),money(c.amount))+row(L('তার আগের ৭ দিন','Previous 7 days'),money(c.previous))+
   '<p>'+L('এই খাতে প্রতি সপ্তাহে ১০% কমালে চার সপ্তাহে প্রায় '+money(c.fourWeeks)+' বাঁচতে পারে।','At this pace, spending 10% less here could save '+money(c.fourWeeks)+' in four weeks.')+'</p></section>':
   '<p>'+L('গত ৭ দিনের খরচ যোগ করলে পরামর্শ পাবেন।','Record spending to get a weekly tip.')+'</p>'
  return '<section class="advice">'+row(L('আজকের প্রস্তাবিত সীমা','Suggested daily limit'),'<b>'+money(g.limit)+'</b>')+
   row(L('ব্যালেন্স','Balance'),money(balance))+row(L('বাকি বিল, ঋণ ও সঞ্চয়','Bills, debts and savings'),money(g.reserved))+
   row(L('মাসে ব্যবহারযোগ্য','Available this month'),money(g.available))+
   row(L('আজসহ বাকি দিন','Days including today'),Number(new Date(Date.UTC(+today.slice(0,4),+today.slice(5,7),0)).getUTCDate())-Number(today.slice(8))+1)+
   '<p>'+L('মাসের বাজেট ও ব্যালেন্সের কম অঙ্ক থেকে বিল, ঋণ ও সঞ্চয় বাদ দিয়ে বাকি দিনে ভাগ করা হয়। ছোট সময়ের দৈনিক সীমা আরও কম হলে সেটি দেখাই।','We reserve bills, debts and savings from the smaller of your balance and remaining monthly budget, then divide across remaining days. Shorter budgets may lower this limit.')+'</p></section>'+
   g.periods.map(p=>'<section class="advice">'+row('<b>'+period[p.period]+'</b>',money(p.spent)+' / '+money(p.ceiling))+
    '<progress max="100" value="'+Math.min(100,p.spent/p.ceiling*100)+'"></progress>'+
    row(L('বাকি','Left'),money(p.left))+row(L('বাকি দিন','Days left'),p.remaining)+
    (p.forecast===null?'<small>'+L('৩ দিন পর পূর্বাভাস','Forecast after day 3')+'</small>':row(L('এই গতিতে মোট','Projected total'),money(p.forecast)))+'</section>').join('')+coach
 }
 return {g,signal,details}
}
