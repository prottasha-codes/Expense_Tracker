import {test} from 'node:test'
import assert from 'node:assert/strict'
import {processRequest} from '../operator/requests.mjs'
test('review, cancellation, shared holds, expiring sessions and deletion scope',async()=>{
 const log=[]
 const data={at:{toMillis:()=>100},state:'requested'}
 const snapshot={exists:true,data:()=>data}
 const req={get:async()=>snapshot,update:update=>Object.assign(data,update),delete:()=>log.push('finish')}
 const docs=[]
 const db={doc:p=>p==='deletionRequests/test'?req:p,collection:()=>({get:()=>({docs})}),recursiveDelete:p=>log.push(p),
  runTransaction:f=>f({get:()=>snapshot,update:(_,d)=>req.update(d)})}
 const auth={updateUser:()=>{},revokeRefreshTokens:()=>{},deleteUser:id=>log.push('delete '+id)}
 assert.equal((await processRequest(db,auth,'test')).at,100)
 await assert.rejects(processRequest(db,auth,'test',90))
 docs.push({data:()=>({owner:'test'})})
 assert.equal(await processRequest(db,auth,'test',100),'shared-review')
 docs.pop()
 snapshot.exists=false
 assert.equal(await processRequest(db,auth,'test',100),'absent')
 snapshot.exists=true
 assert.equal(await processRequest(db,auth,'test',100),'waiting-for-token-expiry')
 assert.deepEqual(log,[])
 data.resumeAfter=1
 assert.equal(await processRequest(db,auth,'test',100),'completed')
 assert.deepEqual(log,['wallets/test','delete test','finish'])
})
