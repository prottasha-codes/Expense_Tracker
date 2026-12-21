// Server-side only. No credentials or entry point are shipped with the APK.
// Call only after an operator has reviewed the named request and family records.
export async function processRequest(db,auth,uid,approvedMillis=null){
 if(!/^[a-zA-Z0-9_-]{1,128}$/.test(uid))throw Error('Invalid account ID')
 const request=db.doc('deletionRequests/'+uid)
 const record=await request.get()
 if(!record.exists)return 'absent'
 const at=record.data().at.toMillis()
 if(approvedMillis===null)return {uid,at,state:record.data().state}
 if(approvedMillis!==at||!Number.isSafeInteger(at))throw Error('Request changed')
 const original=record.data()
 if(original.state==='requested'&&original.resumeAfter!==undefined)throw Error('Unexpected request fields')
 if(original.resumeAfter!==undefined&&(!Number.isSafeInteger(original.resumeAfter)||original.resumeAfter<=0))throw Error('Invalid waiting period')
 // Explicit human review is required for shared balances and historical expenses.
 const families=await db.collection('families').get()
 for(const family of families.docs){
  if(family.data().owner===uid||Object.hasOwn(family.data().members,uid))return 'shared-review'
  const rows=await family.ref.collection('expenses').where('people','array-contains',uid).limit(1).get()
  if(!rows.empty)return 'shared-review'
 }
 await db.runTransaction(async t=>{
  const latest=await t.get(request)
  if(!latest.exists||latest.data().at.toMillis()!==at||!['requested','processing'].includes(latest.data().state))throw Error('Withdrawn or changed')
  t.update(request,{state:'processing'})
 })
 // Leave time for previously issued ID tokens to expire before removing records.
 try{
  await auth.updateUser(uid,{disabled:true})
  await auth.revokeRefreshTokens(uid)
 }catch(e){if(e.code!=='auth/user-not-found')throw e}
 const until=record.data().resumeAfter
 if(!until){
  await request.update({resumeAfter:Date.now()+75*60000})
  return 'waiting-for-token-expiry'
 }
 if(Date.now()<until)return 'waiting-for-token-expiry'
 const final=await request.get()
 if(!final.exists||final.data().state!=='processing'||final.data().at.toMillis()!==at||final.data().resumeAfter!==until)throw Error('Request changed before completion')
 await db.recursiveDelete(db.doc('wallets/'+uid))
 try{await auth.deleteUser(uid)}catch(e){if(e.code!=='auth/user-not-found')throw e}
 await request.delete()
 return 'completed'
}
