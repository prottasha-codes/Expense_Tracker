import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'
import {initializeAuth,inMemoryPersistence,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'
import {getFirestore,doc,serverTimestamp,runTransaction} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js'
import {config} from './config.js'
const app=initializeApp(config,'privacy'),auth=initializeAuth(app,{persistence:inMemoryPersistence}),db=getFirestore(app)
const form=document.getElementById('access'),state=document.getElementById('state')
form.onsubmit=async e=>{
 e.preventDefault()
 const action=e.submitter?.value||'check'
 if(form.dataset.busy)return
 if(action==='request'&&!confirm('স্থায়ীভাবে মুছতে অনুরোধ করবেন? Request permanent deletion?'))return
 form.dataset.busy='1'
 state.textContent='যাচাই চলছে · Checking…'
 try{
  if(!['request','check','cancel'].includes(action))throw Error()
  const {user}=await signInWithEmailAndPassword(auth,form.elements.email.value.trim(),form.elements.password.value)
  form.reset()
  const ref=doc(db,'deletionRequests',user.uid)
  state.textContent=await runTransaction(db,async t=>{
   const prior=await t.get(ref)
   if(!prior.exists()){
    if(action!=='request')return 'কোনো অনুরোধ নেই · No pending request'
    t.set(ref,{at:serverTimestamp(),state:'requested'})
    return 'অনুরোধ জমা হয়েছে · Awaiting review'
   }
   if(prior.data().state!=='requested')return 'প্রক্রিয়া চলছে · Processing'
   if(action==='cancel'){t.delete(ref);return 'ফিরিয়ে নেওয়া হয়েছে · Withdrawn'}
   return 'পর্যালোচনার অপেক্ষায় · Pending review'
  })
 }catch{state.textContent='যাচাই করা যায়নি। সংযোগ, লগইন বা সেবা দেখুন। Could not verify. Check your login or service availability.'}
 finally{form.reset();await signOut(auth).catch(()=>{});delete form.dataset.busy}
}

if(location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname)){
 form.querySelector('fieldset').disabled=false
 document.getElementById('ready521').hidden=true
}
