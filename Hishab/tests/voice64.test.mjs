import {test} from 'node:test'
import assert from 'node:assert/strict'
import {voiceText} from '../app/js/stable.js'
test('100 generated Bangla transcript combinations',()=>{
 for(const cat of 'চা খাবার বই রিকশা বাজার ভাড়া ওষুধ জামা বাস ফল'.split(' '))
 for(const [n,a] of Object.entries({'দেড় হাজার':1500,'আড়াইশো':250,'সাড়ে তিন হাজার':3500,'সাড়ে চার হাজার':4500,'সাড়ে পাঁচ হাজার':5500}))
 for(const intent of ['খরচ কইরা লাইছি','বরাদ্দ রাখতেছি']){
 const text=voiceText(cat+' '+n+' টাকা '+intent)
 assert.ok(text.includes(String(a))&&text.includes(intent.startsWith('খ')?'খরচ':'রাখছি'),text)
 }
})