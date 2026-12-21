import test from 'node:test'
import assert from 'node:assert/strict'
import {dailyGuide,risk,multiRequest} from '../app/js/guide.js'
import {DEFAULT_LOCAL_CATEGORIES} from '../app/js/api.js'
const cats=DEFAULT_LOCAL_CATEGORIES.map(x=>({...x,id:x.name}))
test('daily allowance reserves bills, goals and actual expenses without assuming income',()=>{
 const tx=[1,2,3].map(d=>({amount:100,type:'expense',title:'চা',date:'2026-12-0'+d}))
 const g=dailyGuide(tx,'2026-12-22',2000,1400,[{amount:200},{amount:100,paid:'2026-12'}],200)
 assert.equal(g.limit,100)
 assert.equal(g.frequent.total,300)
 assert.equal(dailyGuide(tx,'2026-12-31',200,-50,[],0).limit,0)
})
test('multi-category weekly plan and two expense clauses',()=>{
 const b=multiRequest('সপ্তাহে খাবারে ১০০০ টাকা আর যাতায়াতে ৫০০ টাকা রাখছি',cats,[],'month')
 assert.equal(b?.period,'week')
 assert.deepEqual(b.budgets.map(i=>i.amount),['1000','500'])
 const e=multiRequest('খাবারে ২৫০ টাকা তারপর বাসে ৪০ টাকা দিলাম',cats,[],'week')
 assert.deepEqual(e?.expenses.map(i=>i.category),['Food & Dining','Transport'])
})
test('negated and proposed spending is not treated as paid',()=>{
 assert.equal(risk('বই কিনব ২০০ টাকা'),'future')
 assert.equal(risk('চা খেতে ১০০ টাকা খরচ করিনি'),'negative')
 assert.equal(risk('বাজেট ৫০০ টাকা খরচ করেছি'),'ambiguous')
})
