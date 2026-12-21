import test from 'node:test'
import assert from 'node:assert/strict'
import 'fake-indexeddb/auto'
import {favorite,forecast} from '../app/js/journey62.js'
test('100k rows: opening an established Android wallet never writes or reseeds',async()=>{
 const profile={id:'owner',name:'My wallet'}
 const rows=Array.from({length:100000},(_,i)=>({id:String(i),user_id:profile.id,type:'expense',title:'Tea',amount:5,category_id:'tea',wallet:'Cash',date:'2026-12-01'}))
 const raw=JSON.stringify({revision:42,meta:[{key:'localDeviceUser',value:profile},{key:'currentUser',value:profile},{key:'token',value:null}],transactions:rows,categories:[{id:'tea',user_id:profile.id}]})
 let writes=0
 globalThis.window={HishabVault:{load:()=>raw,save:()=>{writes++;return false}}}
 const d=await import('../app/js/device-store.js')
 const pending=await import('../app/js/pending.js')
 const start=performance.now()
 assert.deepEqual(await d.deviceSession({id:'other'}),profile)
 assert.equal((await d.seedIfEmpty(profile.id,[])).length,1)
 assert.deepEqual(await pending.list('other'),[])
 assert.equal(writes,0)
 assert.equal(favorite(rows,'2026-12-21').rank.get('coffee'),100000)
 assert.equal(forecast(rows,'2026-12-21',0).spent,500000)
 console.log('100k lookup and home calculations (ms)',Math.round(performance.now()-start))
})
