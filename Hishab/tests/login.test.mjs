import 'fake-indexeddb/auto'
import {registerHooks} from 'node:module'
import {JSDOM} from 'jsdom'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {initializeTestEnvironment} from '@firebase/rules-unit-testing'
import {collection,getDocs,doc,getDoc} from 'firebase/firestore'
import {startLocalOnlySession,loadUserData} from '../app/js/api.js'
import {prepareEntry} from '../app/js/ledger.js'
import {commit} from '../app/js/device-store.js'
import {snapshot} from '../app/js/safety.js'
test('sign in, cancel, consent, retry and stale preview through the UI with emulator and simulated Auth',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-hishab-security',firestore:{host:'127.0.0.1',port:18792,rules:readFileSync('firestore.rules','utf8')}})
 const db=globalThis.testDb=env.authenticatedContext('ui-user').firestore()
 const hooks=registerHooks({
  resolve(spec,ctx,next){
   if(spec.startsWith('https://'))return {shortCircuit:true,url:'fixture:'+spec.split('/').at(-1)}
   return next(spec,ctx)
  },
  load(url,ctx,next){
   if(!url.startsWith('fixture:'))return next(url,ctx)
   const code={
    'firebase-app.js':'export function initializeApp(){}',
    'firebase-auth.js':`export class GoogleAuthProvider {static credential(t){return t}}
    export async function signInWithPopup(){
      if(!globalThis.acceptGoogle)throw Object.assign(Error("cancelled"),{code:"auth/popup-closed-by-user"})
      return {user:{uid:"ui-user"}}
    }
    export const signInWithCredential=async(a,t)=>{if(t!=="fixture")throw Error("Invalid token");return {user:{uid:"ui-user"}}},reauthenticateWithPopup=()=>{},EmailAuthProvider={},reauthenticateWithCredential=async()=>{throw Error('Unexpected reauthentication')},browserSessionPersistence={},getAuth=()=>({currentUser:{uid:"ui-user",email:"example@example.invalid"}}),setPersistence=async()=>{},createUserWithEmailAndPassword=()=>{},signInWithEmailAndPassword=async()=>({user:{uid:"ui-user"}}),signOut=()=>{},sendPasswordResetEmail=()=>{}`,
    'firebase-firestore.js':`export * from '${import.meta.resolve('firebase/firestore')}';export const getFirestore=()=>globalThis.testDb`
   }
   if(!code[url.slice(8)])throw Error('Unexpected network dependency')
   return {shortCircuit:true,format:'module',source:code[url.slice(8)]}
  }
 })
 const w=new JSDOM(readFileSync('app/index.html','utf8'),{url:'https://localhost/'}).window
 try{
  await env.clearFirestore()
  w.scrollTo=()=>{}
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
  w.HTMLDialogElement.prototype.close=function(){this.open=false}
  Object.assign(globalThis,{window:w,document:w.document,localStorage:w.localStorage,sessionStorage:w.sessionStorage,FormData:w.FormData})
 w.localStorage.uiLang='en-US'
  Object.defineProperty(navigator,'onLine',{value:true,configurable:true})
  const user=await startLocalOnlySession(),{categories}=await loadUserData(user.id)
  const item=prepareEntry(user.id,{title:'<b>চা</b>',date:'2026-12-19',amount:'20',wallet:'Cash'},categories[0],null,{id:'entry',at:'2026-12-19'})
  await commit(user.id,[],[item])
  w.HishabPhone={supportsGoogle:()=>true,googleLogin(){queueMicrotask(()=>w.hishabGoogleResult(globalThis.acceptGoogle?'fixture':null));return true}}
  const original=await snapshot(user.id)
  await import('../app/js/home.js')
  const el=id=>document.getElementById(id),click=a=>document.querySelector('[data-a="'+a+'"]').click()
  const wait=async fn=>{for(let n=0;n<150;n++){if(fn())return;await new Promise(r=>setTimeout(r,40))}throw Error(el('err')?.textContent+' '+el('toast')?.textContent+' '+fn)}
  assert.ok(document.querySelector('#start .recent75').textContent.includes(item.title))
  assert.equal(el('deviceCopy').hidden,true)
  el('account').click()
  click('googleAuth')
  await wait(()=>el('err')?.textContent)
  assert.equal(el('deviceCopy').hidden,true)
  assert.ok(el('modal').open)
  if(process.env.HISHAB_TEST_GOOGLE){
   globalThis.acceptGoogle=true
   click('googleAuth')
  }else{
  el('edit').elements.email.value='example@example.invalid'
  el('edit').elements.password.value='fixture-only'
  el('edit').requestSubmit()
  }
  await wait(()=>!el('modal').open&&!el('deviceCopy').hidden)
  const rows=()=>getDocs(collection(db,'wallets/ui-user/transactions'))
  assert.equal((await rows()).size,0)
  const review=async()=>{click('deviceCopy');await wait(()=>el('modal').open&&el('edit').elements.mine)}
  await review()
  assert.ok(el('edit').textContent.includes('example@example.invalid'))
  assert.equal(el('edit').checkValidity(),false)
  click('close')
  assert.equal((await rows()).size,0)
  await review()
  await commit(user.id,[item],[{...item,title:'changed'}])
  el('edit').elements.mine.checked=true;el('edit').requestSubmit()
  await wait(()=>el('err').textContent.includes('changed'))
  assert.equal((await rows()).size,0)
  click('close')
  await commit(user.id,[{...item,title:'changed'}],[item])
  await review()
  el('edit').elements.mine.checked=true;el('edit').requestSubmit();el('edit').requestSubmit()
  await wait(()=>!el('modal').open)
  assert.equal((await rows()).size,1)
  assert.equal((await getDoc(doc(db,'wallets/ui-user/transactions/entry'))).data().title,item.title)
  click('deviceCopy');await wait(()=>el('modal').textContent.includes('Already copied'))
  assert.deepEqual(await snapshot(user.id),original)
  click('close')
  const ask=s=>{el('say').value=s;el('prompt').requestSubmit()}
  ask('আমি কি ৮,০০০ টাকার headphone কিনতে পারব?')
  assert.equal(el('edit').elements.price.value,'8000')
  assert.match(el('estimate').textContent,/Short by/)
  click('close');click('student')
  const form=el('edit')
  form.elements.cap.value='1000';form.elements.cap.dispatchEvent(new w.Event('input'))
  assert.equal(form.elements.namedItem('default-7').value,'400')
  click('close')
  click('goal');el('edit').elements.namedItem('name').value='Laptop';el('edit').elements.target.value='6000';el('edit').elements.due.value='2030-12-31'
  el('edit').requestSubmit();await wait(()=>!el('modal').open)
  assert.equal((await getDoc(doc(db,'wallets/ui-user'))).data().plan.goals[0].due,'2030-12-31')
  Object.defineProperty(navigator,'onLine',{value:false,configurable:true})
  ask('Coffee 91');el('edit').requestSubmit()
  await wait(()=>!el('modal').open&&!el('pending').hidden)
  assert.equal((await rows()).size,1)
  Object.defineProperty(navigator,'onLine',{value:true,configurable:true})
  w.dispatchEvent(new w.Event('online'))
  await wait(()=>el('pending').hidden)
  assert.equal((await rows()).size,2)
  const checkAmount=async()=> (await rows()).docs.find(d=>d.id!=='entry').data().amount
  ask('না, ওটা আসলে ২৫০ ছিল।')
  assert.match(el('modal').textContent,/Confirm correction/)
  assert.equal(await checkAmount(),91)
  click('close');assert.equal(await checkAmount(),91)
  ask('না, ওটা ২৫০ ছিল')
  el('edit').requestSubmit()
  await wait(()=>!el('modal').open)
  assert.equal(await checkAmount(),250)
  assert.equal((await rows()).size,2)
  const enter=async()=>{
   click('notice')
   el('edit').elements.notice.value='Salary received BDT 25,000'
   el('edit').requestSubmit()
   await wait(()=>document.querySelector('[data-a="declineSalary"]'))
  }
  await enter()
  assert.match(el('modal').textContent,/example@example.invalid/)
  click('declineSalary')
  assert.equal((await rows()).size,2)
  await enter()
  el('edit').requestSubmit()
  await wait(()=>!el('modal').open)
  const salary=(await rows()).docs.find(r=>r.data().category_name==='Salary').data()
  assert.equal(salary.amount,25000)
  assert.equal(salary.type,'income')
  assert.equal((await rows()).size,3)
  const service=await import('../app/js/firebase.js')
  const entry={id:'custom-cloud',name:'Cloud test',icon:'⭐',color:'#148060',user_id:'ui-user',type:'expense',monthly_budget:0,created_at:new Date().toISOString()}
  await service.writeCats('ui-user',[entry])
  await service.writeCats('ui-user',[{...entry,name:'Cloud edited'}],entry)
  const profile=(await service.read('ui-user')).profile
  await service.savePlan('ui-user',profile.plan,{...profile.plan,limits:{'2026-04':{'custom-cloud':230}}})
  const other=env.authenticatedContext('ui-user').firestore()
  assert.equal((await getDoc(doc(other,'wallets/ui-user/categories/custom-cloud'))).data().name,'Cloud edited')
  assert.equal((await getDoc(doc(other,'wallets/ui-user'))).data().plan.limits['2026-04']['custom-cloud'],230)
 }finally{hooks.deregister();await env.cleanup()}
})


