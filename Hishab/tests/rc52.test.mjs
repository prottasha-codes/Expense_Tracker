import test from 'node:test'
import assert from 'node:assert/strict'
import {possible,afford} from '../app/js/insight51.js'
const t={id:'x',date:'2026-02-01',amount:100,type:'expense',source:'manual',title:'tea',wallet:'Cash',createdAt:'2026-02-01T09:00:00Z'}
test('Spending windows, cross-month limits and 15-day anchor',()=>{
 const plan={opening:{Cash:2000},talk:{month:1000,week:120,period:'week'}}
 assert.equal(afford([t],plan,t.date,0,50).periodLeft,-3000)
 plan.talk={month:1000,period:'fifteen',fifteen:200,anchor:'2026-01-29'}
 const a=afford([t,{...t,date:'2026-01-30'}],plan,t.date,0,10)
 assert.equal(a.periodLeft,-1000);assert.equal(a.daily,0);assert.equal(a.budget,89000)
})
test('Separate morning and evening purchases, close retry and pasted cross-source',()=>{
 const next={...t,id:'new',createdAt:'2026-02-01T17:00:00Z'}
 assert.equal(possible(next,[t]),undefined)
 assert.equal(possible({...next,source:'sms'},[t]),t)
 assert.equal(possible({...next,createdAt:t.createdAt},[t]),t)
})
test('10k entry calculation excludes deleted entries',()=>{
 const start=performance.now()
 const r=afford(Array.from({length:10000},(_,i)=>({...t,deleted:i%2})),{opening:{Cash:600000}},t.date,0,500)
 assert.equal(r.left,9950000)
 console.log('10k calculation ms',Math.round(performance.now()-start))
})

import {events,goalMonths,runway} from '../app/js/plans52.js'
test('Pay day clamps to leap month and events never create payments',()=>{
 const plan={planner52:{pay:31},goals:[{name:'Laptop',target:60000,saved:24000,monthly52:6000,due:'2028-02-29'}],bills:[{day:31,name:'Internet',amount:1000,subscription52:true},{day:10,paid:'2028-02'}]}
 const snapshot=JSON.stringify(plan)
 assert.equal(goalMonths(plan.goals[0]),6)
 assert.deepEqual(events(plan,'2028-02').get('2028-02-29').map(x=>x.icon),['🟢','🟣','🔵'])
 assert.equal(events(plan,'2028-02').size,1)
 assert.equal(JSON.stringify(plan),snapshot)
 assert.deepEqual(runway(30000,10000),{months:3,shortfall:30000})
 assert.throws(()=>runway(1000,0))
})