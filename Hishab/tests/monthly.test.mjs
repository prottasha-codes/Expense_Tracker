import {test} from 'node:test'
import assert from 'node:assert/strict'
import {report,previous} from '../app/js/monthly.js'
import {recap} from '../app/js/recap.js'
import {JSDOM} from 'jsdom'
const today='2026-01-20'
const t=(amount,type='expense',date=today,category_name='Shopping')=>({amount,type,date,category_name})
const calc=(rows,goals=[])=>report(rows,'2026-01',today,goals)
test('Story compares elapsed periods, excludes future and deleted records, preserves source',()=>{
 const rows=[t(100,'income'),t(10.02),t(15.08),t(100,'income','2025-12-10'),t(90,'expense','2025-12-20'),t(50,'expense','2025-12-21'),t(79,'expense','2026-01-21'),{...t(500),deleted:true}]
 const copy=structuredClone(rows),s=calc(rows)
 assert.equal(previous('2026-01'),'2025-12')
 assert.equal(s.count,3);assert.equal(s.left,74.9);assert.equal(s.delta,64.9)
 assert.equal(s.expense,25.1);assert.equal(s.rate,75)
 assert.equal(s.parts.length,1);assert.deepEqual(rows,copy)
})
test('Profiles distinguish sparse history, zero income, purchases, goals and shortfalls',()=>{
 const pay=t(100,'income')
 assert.equal(calc([]).personality,'first')
 assert.equal(calc([pay,t(1)]).personality,'first')
 assert.equal(calc([pay,t(35),t(45)]).personality,'saver')
 assert.equal(calc([pay,t(35),t(46)]).personality,'balanced')
 assert.equal(calc([pay,t(90),t(20)]).personality,'review')
 assert.equal(calc([pay,t(20),t(20),t(20)]).personality,'shopper')
 assert.equal(calc([pay,t(20),t(20)],[{saved:100,target:100}]).personality,'goal')
 const s=calc([t(3),t(5),t(4,'expense',today,'Food')])
 assert.equal(s.rate,null);assert.equal(s.delta,null);assert.equal(s.personality,'tracker')
})
test('Month navigation, slice focus and masked sharing',()=>{
 const dom=new JSDOM('<body></body>',{url:'https://localhost'})
 globalThis.document=dom.window.document;globalThis.sessionStorage=dom.window.sessionStorage
 const strings=[]
 dom.window.HTMLCanvasElement.prototype.getContext=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),fillText:t=>strings.push(t)},{get:(o,k)=>o[k]||(()=>{})})
 const config={tx:[t(35000,'income'),t(100),t(400,'expense',today,'Food')],month:'2026-01',today,category:()=>null,plan:{goals:[]},L:(a,b)=>b,esc:s=>s,money:n=>'BDT '+n,modal:(h,text)=>document.body.innerHTML=text}
 recap(config)
 const q=x=>document.querySelector(x)
 q('button[data-slice="1"]').click();assert.equal(q('#storyPercent').textContent,'20%')
 q('#previewStory').click()
 assert.ok(!strings.join().includes('BDT'));q('#withAmounts').click()
 assert.ok(strings.includes('Income  BDT 35000'));assert.ok(!strings.join().includes('Shopping'))
 q('#backStory').click();q('#storyMonth').value='2025-12';q('#storyMonth').onchange({target:q('#storyMonth')})
 assert.match(document.body.textContent,/No entries/)
 sessionStorage.hideMoney='yes';recap(config);assert.equal(q('#previewStory'),null)
})
