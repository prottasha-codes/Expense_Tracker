import {test} from 'node:test'
import assert from 'node:assert/strict'
import {voiceText,voiceJoin} from '../app/js/stable.js'
test('Banglish and a pause retain amount, budget and intent',()=>{
 assert.equal(voiceText(voiceJoin('ajker khoroch','char hajar taka')),'আজ খরচ চার হাজার টাকা')
 assert.equal(voiceText('weekly budget ২০০০ rakhsi'),'সাপ্তাহিক budget ২০০০ রাখছি')
})
