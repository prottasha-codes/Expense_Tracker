import test from 'node:test'
import assert from 'node:assert/strict'
import {correction,duplicate,healthScore,voiceJoin} from '../app/js/stable.js'
test('voice overlap does not double a repeated fragment',()=>{
 assert.equal(voiceJoin('আজকের খরচ','আজকের খরচ চার হাজার টাকা'),'আজকের খরচ চার হাজার টাকা')
 assert.equal(voiceJoin('tea 50','tea 50'),'tea 50')
 assert.equal(voiceJoin('tea 50','bus 20'),'tea 50 bus 20')
})
test('amount correction accepts spoken and numeric Bengali',()=>{
 for(const s of ['সরি, ৫০০ না, ৩০০ টাকা।','পাঁচশো না তিনশো টাকা','sorry 500 not 300'])assert.deepEqual(correction(s),[500,300])
 for(const s of ['৫০০ না ৩০০ না ২০০','১০০ টাকা','no','৫০০ না ০'])assert.equal(correction(s),null)
})
test('duplicates require matching day wallet direction and value',()=>{
 const a={id:'a',title:'Tea',amount:50,type:'expense',wallet:'Cash',category_id:'food',date:'2026-01-03'}
 const b={...a,id:'b',title:'চা'}
 assert.ok(duplicate(a,b))
 for(const patch of [{date:'2026-01-04'},{wallet:'Bank'},{amount:100},{type:'income'},{deleted:true},{id:'a'}])assert.ok(!duplicate(a,{...b,...patch}))
})
test('monthly score does not fabricate a score on missing information',()=>{
 assert.equal(healthScore([],'2026-02',100),null)
 const rows=[{date:'2026-02-01',type:'income',amount:1000},{date:'2026-02-02',type:'expense',amount:800}]
 assert.equal(healthScore(rows,'2026-02',800).total,100)
 assert.equal(healthScore(rows,'2026-02',400,{saved:50,target:100}).total,65)
})
