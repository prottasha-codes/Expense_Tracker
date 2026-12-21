import 'fake-indexeddb/auto'
import test from 'node:test'
import assert from 'node:assert/strict'
test('Android imports once, retains wallet, goals, pending sync and rejects failed writes',async()=>{
 let disk='',fail=false
 globalThis.window={HishabVault:{load:()=>disk,save:s=>{if(fail)return false;disk=s;return true}}}
 const idb=await import('../app/js/idb.js')
 const uid='local-test'
 await idb.setMeta('localDeviceUser',{id:uid,currency:'BDT'})
 await idb.setMeta('token','not for migration')
 const c={id:'food',user_id:uid,name:'Food',type:'expense',monthly_budget:200}
 await idb.putCategory(c)
 const t={id:'tea',title:'Tea',user_id:uid,date:'2026-01-02',amount:10,type:'expense',category_id:'food'}
 await idb.putTransaction(t)
 const d=await import('../app/js/device-store.js')
 const p=await import('../app/js/pending.js')
 const v=await import('../app/js/vault.js')
 assert.equal((await d.deviceSession({id:'wrong'})).id,uid)
 assert.ok(!disk.includes('not for migration'))
 const blank={goals:[],opening:{},regular:[]}
 await d.savePlan(uid,blank,{...blank,limits:{'2026-01':{food:500}}})
 await p.enqueue('cloud',[],[{...t,user_id:'cloud'}])
 const before=disk
 fail=true
 await assert.rejects(d.writeCats(uid,[{...c,name:'bad'}],c))
 assert.equal(disk,before)
 assert.equal(v.rows('categories')[0].name,'Food')
 await idb.putTransaction({...t,amount:90})
 const reboot=await import('../app/js/vault.js?restart')
 await reboot.ready
 assert.equal(reboot.rows('transactions')[0].amount,10)
 assert.equal(reboot.rows('meta').find(r=>r.key==='plan:'+uid).value.limits['2026-01'].food,500)
 assert.equal(reboot.rows('meta').find(r=>r.key==='pending:cloud').value.length,1)
})
