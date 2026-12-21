import test from 'node:test'
import assert from 'node:assert/strict'
import {parse} from '../app/js/understand.js'
import {DEFAULT_LOCAL_CATEGORIES as defaults} from '../app/js/api.js'
const cats=defaults.map(c=>({...c,id:c.name}))
for(const [s,n,cat] of [
 ['আমি আজকে তিন হাজার টাকা খরচ করে ফেলছি','3000',''],
 ['আমি আজকে তোমাদেরটা খরচ করে ফেলছি','',''],
 ['আজকে ৩ হাজার ৫০০ টাকা খরচ করেছি','3500',''],
 ['বাজারে আড়াইশো টাকা খরচ করেছি','250','Groceries'],
 ['চা পঞ্চাশ টাকা','50','Food & Dining'],
 ['দুইশো পঞ্চাশ টাকা খরচ করেছি','250',''],
 ['আজ সাড়ে তিন হাজার টাকা খরচ করেছি','3500',''],
 ['পঁচিশ হাজার টাকা বেতন','25000','Salary'],
 ['আমি এক লাখ বিশ হাজার টাকা খরচ করেছি','120000',''],
 ['Coffee 90.50','90.50','Food & Dining']
])test(s,()=>{const rows=parse(s,cats,[],'today','yesterday');assert.equal(rows.length,1);assert.equal(rows[0].amount,n);assert.equal(rows[0].category_id,cat)})
test('Bengali possessive date',()=>{for(const s of ['আজকের খরচ','আজকের খরচ চার হাজার টাকা'])assert.equal(parse(s,cats,[],'today','yesterday')[0].title,'খরচ')})
