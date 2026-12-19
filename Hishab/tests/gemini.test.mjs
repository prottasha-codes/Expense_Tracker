import test from 'node:test'
import assert from 'node:assert/strict'
import {assistant,classify,validate} from '../app/js/gemini.js'
const result={intent:'entry',period:'unknown',wallet:'unknown',categories:['Food']}
test('rejects unexpected numbers, instructions and labels',()=>{
 for(const x of [{amount:1},{intent:'save'},{categories:['<script>']},{wallet:'new'}])assert.equal(validate(JSON.stringify({...result,...x})),null)
})
test('preserves original amounts, wallet, date and type',()=>{
 const rows=[{amount:'19',wallet:'Bank',date:'2026-01-02',title:'mocha',category_id:'a'}]
 const cats=[{id:'a',name:'Shopping',type:'expense'},{id:'b',name:'Food',type:'expense'},{id:'c',name:'Salary',type:'income'}]
 assert.deepEqual(classify(rows,cats,result),[{...rows[0],category_id:'b'}])
 for(const categories of [[],['Salary'],['unknown'],['Food','Food']])assert.deepEqual(classify(rows,cats,{...result,categories}),rows)
})
test('unsupported devices, bad output, canceled requests',async()=>{
 let label
 const missing=assistant(undefined,(s,a)=>label=a)
 await missing.check();assert.equal(label,'')
 let count=0
 const a=assistant({availability:async()=>'downloadable',create:async()=>({destroy(){count++},prompt:async()=>'{bad'})},(s,b)=>label=b)
 await a.check();assert.equal(label,'Download')
 await a.toggle();assert.equal(await a.infer('test'),null)
 const p=a.infer('test');await a.toggle();assert.equal(await p,null);assert.equal(count,3)
})
test('maps Nano category labels to the built-in ledger categories',async()=>{
 const {DEFAULT_LOCAL_CATEGORIES:cats}=await import('../app/js/api.js')
 const {matchCategory}=await import('../app/js/gemini.js')
 for(const key of ['Food','Bills','Housing','Gift'])assert.ok(matchCategory(cats,key).name.startsWith(key+' &'))
})

