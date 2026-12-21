import test from 'node:test'
import assert from 'node:assert/strict'
import 'fake-indexeddb/auto'
import {commit,bin70,restore70} from '../app/js/device-store.js'
import {getUserTransactions,setMeta} from '../app/js/idb.js'
test('bin: owner, stale restore, undo, expiration and atomic collision',async()=>{
 const t={user_id:'a',id:'a1',type:'expense',amount:500,date:'2026-12-01',title:'tea'}
 await commit('a',[],[t])
 await commit('a',[t],[])
 const [item]=await bin70('a')
 assert.deepEqual(item.row,t)
 await assert.rejects(restore70('b',item))
 await restore70('a',item)
 assert.deepEqual(await getUserTransactions('a'),[t])
 await assert.rejects(restore70('a',item))
 await commit('a',[t],[])
 await commit('a',[],[t])
 assert.deepEqual(await bin70('a'),[])
 await setMeta('bin70:a',[item])
 await assert.rejects(restore70('a',item))
 await setMeta('bin70:a',[{...item,at:Date.now()-2592000001}])
 assert.deepEqual(await bin70('a'),[])
})
