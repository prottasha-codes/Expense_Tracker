import test from 'node:test'
import assert from 'node:assert/strict'
import 'fake-indexeddb/auto'
import {parse} from '../app/js/understand.js'
import {detectIntent,correctDraft,train} from '../app/js/intelligence.js'
import {notificationDraft,pulse,billCalendar} from '../app/js/insights.js'
import {validateBackup,restoreCopy} from '../app/js/recovery.js'
import {DEFAULT_LOCAL_CATEGORIES} from '../app/js/api.js'
const categories=DEFAULT_LOCAL_CATEGORIES.map((c,i)=>({...c,id:'cat-'+i}))
const entries=s=>parse(s,categories,[],'2026-12-19','2026-12-18')
test('Bangla, Banglish, multi-entry and income',()=>{
 const x=entries('গতকাল ভার্সিটি থেকে ফেরার সময় ৮০ টাকা রিকশা ভাড়া দিয়েছি, তারপর ১৫০ টাকার নাস্তা করেছি।')
 assert.deepEqual(x.map(t=>[t.amount,t.category_id,t.date]),[['80','cat-2','2026-12-18'],['150','cat-0','2026-12-18']])
 assert.equal(entries('কাল ৫০০ টাকা পেয়েছি')[0].date,'2026-12-18')
 assert.equal(entries('বেতন পেয়েছি ৩০ হাজার')[0].category_id,'cat-10')
 assert.equal(entries('বেতন পেয়েছি ৩০ হাজার')[0].amount,'30000')
 assert.equal(entries('১০০ টাকা খরচ করেছি')[0].category_id,'')
 assert.deepEqual(entries('cha 30, bus 50').map(x=>x.category_id),['cat-0','cat-2'])
 assert.equal(entries('coffee')[0].amount,'')
 assert.equal(correctDraft('আগেরটার amount ৩০০ করো'),'300')
})
test('Model learns previous descriptions and routes questions',()=>{
 const model=train([['a',['biryani','chicken']],['b',['train','bus']]])
 assert.equal(model('biryanis'),'a')
 assert.equal(model('???'),null)
 assert.equal(detectIntent('এই মাসে কত টাকা save করতে পেরেছি?'),'net')
 assert.equal(detectIntent('আমার হাতে এখন কত টাকা আছে?'),'balance')
 assert.equal(detectIntent('গত মাসের তুলনায় এই মাসে কত বেশি খরচ?'),'compare')
 assert.equal(detectIntent('আজ কত খরচ করেছি?'),'spend')
 assert.equal(detectIntent('গত সপ্তাহে সবচেয়ে বেশি কোথায় খরচ করেছি?'),'top')
})
test('Manual notice and reminders never auto-post',()=>{
 assert.throws(()=>notificationDraft('OTP 123456 BDT 120'))
 assert.throws(()=>notificationDraft('balance BDT 123'))
 assert.equal(notificationDraft('bKash received Tk 2,500').title,'')
 assert.equal(notificationDraft('salary BDT 8,000').amount,'8000')
 assert.match(billCalendar('WiFi','2027-01-10'),/RRULE:FREQ=MONTHLY;BYMONTHDAY=10/)
 const tx=Array.from({length:6},(_,i)=>({date:i?'2026-12-18':'2026-12-19',amount:i?10:80,type:'expense'}))
 assert.equal(pulse(tx,'2026-12-19',n=>new Date(Date.UTC(2026,11,19+n)).toISOString().slice(0,10),String)[0][0],'Worth checking')
})
test('JSON restore writes an isolated wallet and rejects invalid files',async()=>{
 const data={format:'hishab-v1',profile:{name:'Test',currency:'BDT'},plan:{opening:{Cash:12},goals:[],regular:[]},categories,transactions:[{title:'Tea',category_id:'cat-0',id:'tx-1',type:'expense',amount:10,date:'2026-12-19',category_name:'Food',wallet:'Cash'}]}
 assert.throws(()=>validateBackup({...data,transactions:[...data.transactions,...data.transactions]}))
 const key=await restoreCopy(data)
 const db=await new Promise(resolve=>{const req=indexedDB.open('hishab-copy-'+key);req.onsuccess=()=>resolve(req.result)})
 const t=db.transaction(['meta','transactions','syncQueue'])
 assert.ok(t.objectStore('syncQueue').index('user_id'))
 const read=r=>new Promise(resolve=>r.onsuccess=()=>resolve(r.result))
 const [u,r]=await Promise.all([read(t.objectStore('meta').get('localDeviceUser')),read(t.objectStore('transactions').get('tx-1'))])
 assert.equal(r.user_id,u.value.id)
 assert.equal(r.amount,10)
 assert.equal((await indexedDB.databases()).length,1)
 db.close()
})


