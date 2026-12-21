import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {JSDOM} from 'jsdom'
import {processRequest} from '../operator/requests.mjs'
import {initializeApp,deleteApp} from '../operator/sdk.mjs'
import {getFirestore} from '../operator/sdk.mjs'
test('Deletion form cannot send credentials via navigation if scripts fail',()=>{
 const d=new JSDOM(readFileSync('app/delete-account.html','utf8')).window.document
 assert.equal(d.querySelector('form').method,'post')
 assert.equal(d.querySelector('fieldset').disabled,true)
 assert.match(d.querySelector('meta[http-equiv]').content,/form-action 'none'/)
})
test('Deletion operator integration, isolated emulator and simulated Auth only',async()=>{
 process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:18792'
 const app=initializeApp({projectId:'demo-hishab-operator521'},'isolated521')
 try{
  const db=getFirestore(app),uid='test_'+Date.now(),ref=db.doc('deletionRequests/'+uid)
  const wallet=db.doc('wallets/'+uid),item=wallet.collection('transactions').doc('sample')
  const other=db.doc('wallets/untouched')
  const deleted=[]
  const auth={updateUser:async()=>{},revokeRefreshTokens:async()=>{},deleteUser:id=>deleted.push(id)}
  const at=Date.now()
  await ref.set({state:'requested',at:new Date(at)})
  await wallet.set({sample:true});await item.set({sample:true});await other.set({sample:true})
  assert.equal((await processRequest(db,auth,uid)).at,at)
  assert.equal(await processRequest(db,auth,uid,at),'waiting-for-token-expiry')
  assert.equal((await item.get()).exists,true)
  await ref.update({resumeAfter:Date.now()-100})
  assert.equal(await processRequest(db,auth,uid,at),'completed')
  assert.equal((await item.get()).exists,false)
  assert.equal((await wallet.get()).exists,false)
  assert.equal((await other.get()).exists,true)
  assert.deepEqual(deleted,[uid])
  assert.equal(await processRequest(db,auth,uid,at),'absent')
 }finally{await deleteApp(app)}
})
