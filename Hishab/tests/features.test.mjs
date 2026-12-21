import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {receipt,payment} from '../app/js/imports.js'
import {split,balances} from '../app/js/family.js'
import {groups} from '../app/js/group-store.js'
import {initializeTestEnvironment,assertFails} from '@firebase/rules-unit-testing'
import * as api from 'firebase/firestore'

const today='2026-12-19'
test('SMS amount and date, parties, Bangla, credit and debit',()=>{
 const s=payment('Salary credited BDT 25,000.00 from Office on 18/12/2026. Balance BDT 29,000',today)
 assert.equal(s.amount,'25000.00');assert.equal(s.salary,true);assert.equal(s.party,'Office');assert.equal(s.date,'2026-12-18')
 assert.equal(payment('বেতন জমা ৳২৫,০০০',today).salary,true)
 assert.equal(payment('bKash sent Tk 200 to Rahim',today).wallet,'bKash')
 assert.equal(payment('Nagad payment to Cafe BDT 200',today).income,false)
 for(const body of ['OTP 123456 BDT 10','Failed salary BDT 30','Balance Tk 400','BDT 0','Tk 20 and Tk 40'])assert.throws(()=>payment(body,today))
})
test('receipt prioritizes grand total, preserves line items, handles missing or Bengali totals',()=>{
 const r=receipt('Cafe\nTea 20\nLunch 100\nSubtotal 120\nVAT 10\nGrand total 130\nChange 70',today)
 assert.equal(r.amount,'130');assert.deepEqual(r.items,['Tea 20','Lunch 100'])
 assert.equal(receipt('চা ১০\nমোট ১০',today).amount,'10')
 assert.equal(receipt('Cafe\nTea 500',today).amount,'')
})
test('exact equal split including spare cents, old bills do not change on new membership',()=>{
 const m={a:'Ana',b:'Ben',c:'Chi'}
 const r=split('Cafe','100','a',m,today)
 const b=balances([r],{...m,d:'Dev'})
 assert.equal(b.reduce((n,x)=>n+x.cents,0),0);assert.equal(b.at(-1).cents,0)
 assert.equal(b[0].cents,6666)
})
test('shared group owner adds and removes members, another account can pay, private wallet remains inaccessible',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-hishab-security',firestore:{host:'127.0.0.1',port:18792,rules:readFileSync('firestore.rules','utf8')}})
 try{
  const client=id=>env.authenticatedContext(id).firestore()
  const a=client('alice'),b=client('bob'),c=client('eve')
  const owner=groups(a,api,()=> 'alice'),member=groups(b,api,()=> 'bob')
  const {savingsLabel,savingsInfo}=await import('../app/js/plus66.js')
  const pool=await owner.create(savingsLabel('Trip',30000),'Alice')
  await assert.rejects(member.read(pool))
  await owner.member(pool,'bob','Bob')
  const poolData=await member.read(pool)
  await member.spend(pool,poolData,'HS66 deposit',21000,today,'trip1')
  assert.deepEqual(savingsInfo(await owner.read(pool)),{target:30000,saved:21000,title:'Trip'})
  await assert.rejects(member.spend(pool,poolData,'HS66 deposit',21000,today,'trip1'))
  await owner.member(pool,'bob',null)
  await assert.rejects(member.read(pool))
  const id=await owner.create('Home','Alice')
  const ref=db=>api.doc(db,'families',id)
  await assertFails(api.getDoc(ref(b)))
  await owner.member(id,'bob','Bob')
  await owner.role(id,'bob',true)
  const restricted=await member.read(id)
  await assert.rejects(member.role(id,'bob',false))
  await assertFails(member.spend(id,restricted,'Read only',123,today,'blocked'))
  await owner.role(id,'bob',false)
  const g=await member.read(id)
  await member.spend(id,g,'Meal',1200,today,'lunch')
  assert.equal((await owner.read(id)).entries.length,1)
  await assert.rejects(member.spend(id,g,'Meal',1200,today,'lunch'))
  await assertFails(api.getDoc(api.doc(b,'wallets/alice')))
  await assertFails(api.getDocs(api.collection(c,'families/'+id+'/expenses')))
  await assertFails(api.updateDoc(ref(b),{owner:'bob'}))
  await assertFails(api.setDoc(api.doc(ref(b),'expenses/fake'),split('X','20','alice',g.members,today,'fake')))
  await owner.member(id,'bob',null)
  await assertFails(api.getDoc(ref(b)))
  await assertFails(api.getDocs(api.collection(b,'families/'+id+'/expenses')))
 }finally{await env.cleanup()}
})

