import {test} from 'node:test'
import assert from 'node:assert/strict'
import {heat,leaks,possible,afford} from '../app/js/insight51.js'
import {voiceText} from '../app/js/stable.js'
const a={date:'2026-01-03',type:'expense',id:'a',amount:500,title:'Tea',wallet:'Cash',category_id:'x'}
test('Voice and pasted payments still match when wallet and label differ',()=>{
 assert.equal(possible({...a,id:'b',title:'bKash payment',wallet:'Bank'},[a]),a)
 for(const changes of [{deleted:1},{type:'income'},{amount:600},{date:'2025-12-01'}])assert.equal(possible({...a,id:'b'},[{...a,...changes}]),undefined)
})
test('Purchase reserves unpaid bills, savings and due loan, excludes paid bills',()=>{
 const p={opening:{Cash:8000},bills:[{day:3,amount:2000},{day:7,amount:900,paid:'2026-01'}],tools:{debts:[{kind:'borrow',wallet:'Bank',amount:20000,due:'2026-01-31',payments:[]}]},talk:{month:2600}}
 const r=afford([],p,a.date,2000,3000)
 assert.equal(r.left,100000);assert.equal(r.budget,-40000);assert.equal(r.daily,0)
 assert.equal(afford([],p,'2026-01-31',2000,1000).days,1)
})
test('Heat and leak compare matching days across year boundary',()=>{
 assert.deepEqual([0,7,10,15].map(x=>heat(x,10)),['none','low','mid','high'])
 const r=leaks([a,a,{...a,deleted:true},{...a,date:'2025-12-02'},{...a,date:'2025-12-23'}],a.date)
 assert.deepEqual(r.items,[{id:'x',current:100000,prior:50000,count:2}])
})
test('Mixed Bangla speech amounts and periods',()=>{
 assert.equal(voiceText('riksha vara duisho khoroch korsi'),'রিকশা ভাড়া 200 খরচ')
 assert.equal(voiceText('ponero diner budget pachsho rakhsi'),'১৫ দিনের budget 500 রাখছি')
})
