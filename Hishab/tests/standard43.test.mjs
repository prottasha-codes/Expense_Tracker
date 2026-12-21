import test from 'node:test'
import assert from 'node:assert/strict'
import {outlook} from '../app/js/coach.js'
import {voiceJoin} from '../app/js/stable.js'
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing'
import {doc,setDoc,getDoc,deleteDoc,serverTimestamp} from 'firebase/firestore'
import {readFileSync} from 'node:fs'
const date='2026-04-16'
const tea=(amount,when=date)=>({title:'Tea',category_id:'food',type:'expense',amount,date:when})
test('Daily cap includes bills, goals and active 15 day allowance',()=>{
 const g=outlook([tea(100)],date,10000,8000,{bills:[{amount:1000}],talk:{fifteen:1600,anchor:date}},1000)
 assert.equal(g.available,6000)
 assert.equal(g.limit,100)
 assert.equal(g.periods[1].remaining,15)
 assert.equal(outlook([],date,10000,6000,{},0).limit,400)
})
test('Traffic levels and weekly savings use only recorded expenses',()=>{
 const g=outlook([tea(1200),tea(450,'2026-04-08'),tea(200,'2026-04-17'),{...tea(20),deleted:true}],date,1800,5000,{},0)
 assert.equal(g.risk,3);assert.equal(g.coach.amount,1200);assert.equal(g.coach.previous,450);assert.equal(g.coach.fourWeeks,480)
 assert.equal(outlook([tea(100)],date,10000,5000,{},0).risk,1)
 assert.equal(outlook([tea(500)],date,1000,5000,{},0).risk,2)
 assert.equal(outlook([],date,0,0,{},0).risk,0)
})
test('Bangla voice overlap after pause',()=>{
 assert.equal(voiceJoin('আমি আজকে চা খেয়ে','চা খেয়ে ৫০ টাকা'),'আমি আজকে চা খেয়ে ৫০ টাকা')
})
test('Only recently authenticated owner may request deletion and withdraw',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-standard43',firestore:{host:'127.0.0.1',port:18792,rules:readFileSync('firestore.rules','utf8')}})
 try{
 const ref=(who,auth_time=Math.floor(Date.now()/1000))=>doc(env.authenticatedContext(who,{auth_time}).firestore(),'deletionRequests','a')
 const data={state:'requested',at:serverTimestamp()}
 await assertFails(setDoc(ref('b'),data))
 await assertFails(setDoc(ref('a',100),data))
 await assertFails(setDoc(ref('a'),{...data,admin:true}))
 await assertSucceeds(setDoc(ref('a'),data))
 await assertFails(getDoc(ref('b')))
 await assertFails(deleteDoc(ref('b')))
 await assertSucceeds(deleteDoc(ref('a')))
 }finally{await env.cleanup()}
})
