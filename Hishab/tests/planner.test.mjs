import test from 'node:test'
import assert from 'node:assert/strict'
import {overview,afford,goalPayment,movement} from '../app/js/planner.js'
const expense=(date,amount)=>({date,amount,type:'expense'})
test('budget suggestions span year boundaries, ignore income and respect leap days',()=>{
 const rows=[expense('2025-12-05',1000),expense('2025-11-05',1200),expense('2026-01-10',800),{type:'income',date:'2025-10-01',amount:9000}]
 const s=overview(rows,'2026-01-22',1000)
 assert.equal(s.suggested,1100);assert.equal(s.daily,20);assert.equal(s.warning,'Near limit')
 assert.equal(overview([],'2024-02-28',100).left,2)
 assert.equal(overview([],'2025-02-28',0).daily,null)
 assert.equal(overview(rows,'2026-01-31',500).daily,0)
 assert.equal(movement(130,100),'↑ 30%')
 assert.equal(movement(1,0),'New spending')
})
test('goal deadlines and affordability use budget, balance, bills and reserves',()=>{
 const g={target:1000,saved:100,due:'2027-02-28'}
 assert.equal(goalPayment(g,'2026-12-10').amount,300)
 assert.equal(goalPayment(g,'2027-03-01').overdue,true)
 const info=overview([],'2026-12-22',1500,[g])
 assert.deepEqual(afford(info,1200,400,100),{fits:true,after:400,daily:40})
 assert.equal(afford(info,2500,1401,100).fits,false)
 assert.throws(()=>afford(info,2500,-1,0))
})


import {parse} from '../app/js/understand.js'
import {DEFAULT_LOCAL_CATEGORIES} from '../app/js/api.js'
test('South Asian digits, quantities and dates stay attached to the right entry',()=>{
 const read=s=>parse(s,DEFAULT_LOCAL_CATEGORIES.map((c,id)=>({...c,id:String(id)})),[],'2026-12-19','2026-12-18')
 assert.deepEqual(read('2 coffees for 150').map(x=>x.amount),['150'])
 assert.deepEqual(read('1,20,000 salary').map(x=>x.amount),['120000'])
 assert.deepEqual(read('বেতন ১,২০,০০০').map(x=>x.amount),['120000'])
 assert.deepEqual(read('Lunch 200 yesterday, bus 50 today').map(x=>x.date),['2026-12-18','2026-12-19'])
})

