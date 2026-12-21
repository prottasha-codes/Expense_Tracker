import 'fake-indexeddb/auto'
import test from 'node:test'
import assert from 'node:assert/strict'
import {enqueue,list,drain,project,archive} from '../app/js/pending.js'
import {initializeTestEnvironment} from '@firebase/rules-unit-testing'
import {doc,runTransaction,getDoc,updateDoc} from 'firebase/firestore'
import {readFileSync} from 'node:fs'
import {cloudStore} from '../app/js/cloud-store.js'
test('offline add, edit, delete, interrupted acknowledgement, account isolation and conflict',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-hishab-security',firestore:{host:'127.0.0.1',port:18792,rules:readFileSync('firestore.rules','utf8')}})
 try{
 const uid='offline', db=env.authenticatedContext(uid).firestore()
 const root=id=>doc(db,'wallets',id)
 const ref=doc(root(uid),'transactions','milk')
 const store=cloudStore(root,doc,f=>runTransaction(db,f))
 const r={user_id:uid,createdBy:uid,id:'milk',title:'Milk',date:'2026-12-19',amount:5,amountMinor:500,type:'expense',wallet:'Cash',category_id:'food',category_name:'Food'}
 const edit={...r,title:'Coffee'}
 await enqueue(uid,[],[r]);await enqueue(uid,[r],[edit])
 assert.deepEqual(await list('other'),[])
 assert.deepEqual(project([],await list(uid)),[edit])
 await assert.rejects(drain(uid,async(...args)=>{await store.commit(...args);throw Error('ack lost')}))
 assert.equal((await list(uid)).length,2)
 await drain(uid,store.commit)
 assert.deepEqual((await getDoc(ref)).data(),edit)
 await enqueue(uid,[edit],[]);await drain(uid,store.commit)
 assert.equal((await getDoc(ref)).exists(),false)
 await store.commit(uid,[],[r])
 await enqueue(uid,[r],[edit]);await updateDoc(ref,{title:'Device B'})
 await assert.rejects(drain(uid,store.commit),/Changes detected/)
 assert.equal((await list(uid)).length,1)
 assert.equal((await getDoc(ref)).data().title,'Device B')
 await assert.rejects(archive(uid,[]))
 const q=await list(uid)
 assert.deepEqual((await archive(uid,q))[0].items,q)
 assert.equal((await list(uid)).length,0)
 }finally{await env.cleanup()}
})


test('weak signal: repeated interrupted acknowledgements keep ordered edits isolated',async()=>{
 const id='signal67'
 for(let n=1;n<=20;n++)await enqueue(id,[],[{id:String(n),user_id:id,title:'Tea',amount:n}])
 const sent=new Map()
 for(let n=1;n<=10;n++){
 await assert.rejects(drain(id,async(owner,before,after)=>{sent.set(after[0].id,after[0]);throw Error('offline')}))
 assert.equal((await list(id)).length,20)
 }
 await drain(id,async(owner,before,after)=>sent.set(after[0].id,after[0]))
 assert.equal(sent.size,20)
 assert.equal((await list(id)).length,0)
})
