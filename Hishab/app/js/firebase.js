import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getAuth,GoogleAuthProvider,signInWithPopup,reauthenticateWithPopup,signInWithCredential,EmailAuthProvider,reauthenticateWithCredential,setPersistence,browserSessionPersistence,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,serverTimestamp,collection,doc,getDocFromServer,getDocsFromServer,runTransaction,updateDoc,setDoc,deleteDoc} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {config} from './config.js';
const app=initializeApp(config), auth=getAuth(app), db=getFirestore(app);
await setPersistence(auth,browserSessionPersistence);
export async function restore(){await auth.authStateReady();return auth.currentUser?.uid}
export const register=async (email,password)=>(await createUserWithEmailAndPassword(auth,email,password)).user.uid;
export const login=async (email,password)=>(await signInWithEmailAndPassword(auth,email,password)).user.uid;
export const googleOnly=()=>auth.currentUser?.providerData.some(p=>p.providerId==='google.com') && !auth.currentUser.providerData.some(p=>p.providerId==='password')
function nativeGoogle(){
 return new Promise((resolve,reject)=>{
  const done=token=>{
   clearTimeout(timer)
   delete window.hishabGoogleResult
   if(token)resolve(GoogleAuthProvider.credential(token))
   else reject(Object.assign(Error('Google sign-in cancelled'),{code:'auth/popup-closed-by-user'}))
  }
  const timer=setTimeout(()=>done(null),120000)
  window.hishabGoogleResult=done
  if(!window.HishabPhone.googleLogin?.())done(null)
 })
}
export async function googleLogin(){
 const result=window.HishabPhone
  ? await signInWithCredential(auth,await nativeGoogle())
  : await signInWithPopup(auth,new GoogleAuthProvider())
 return result.user.uid
}
export const reset=email=>sendPasswordResetEmail(auth,email);
export const logout=()=>signOut(auth);
function root(uid){
  if(auth.currentUser?.uid!==uid) throw Error('Sign in again.');
  return doc(db,'wallets',uid);
}
export const sortRows=(a,b)=>a.date?String(b.date+b.updated_at).localeCompare(a.date+a.updated_at):String(a.created_at).localeCompare(b.created_at);
export async function open(uid,profile,defaults){
  const ref=root(uid);
  await runTransaction(db,async t=>{
    if((await t.get(ref)).exists()) return;
    t.set(ref,profile||{name:'My Wallet',currency:'BDT',monthlySalary:0,overallBudget:0});
    defaults.forEach((cat,i)=>t.set(doc(ref,'categories','default-'+i),{...cat,created_at:new Date(Date.now()+i).toISOString()}));
  });
  return read(uid);
}
export async function read(uid){
  const ref=root(uid);
  const rows=async kind=>(await getDocsFromServer(collection(ref,kind))).docs.map(d=>({...d.data(),id:d.id})).sort(sortRows);
  const [user,categories,transactions]=await Promise.all([getDocFromServer(ref),rows('categories'),rows('transactions')]);
  if(!user.exists()) throw Error('Wallet unavailable');
  return {profile:user.data(),categories,transactions};
}
export const update=(uid,patch)=>updateDoc(root(uid),patch);
export function change(uid,kind,id,value){
  const ref=doc(root(uid),kind,id);
  return value?setDoc(ref,value):deleteDoc(ref);
}
import {onSnapshot} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {cloudStore} from './cloud-store.js'
export const {commit,saveBudget,savePlan}=cloudStore(root,doc,fn=>runTransaction(db,fn))
export function watch(uid,receive,error){
 const ref=root(uid);
 const subscriptions=[onSnapshot(ref,{includeMetadataChanges:true},s=>{if(s.exists()&&!s.metadata.hasPendingWrites&&!s.metadata.fromCache)receive('profile',s.data())},error)];
 for(const kind of ['categories','transactions'])subscriptions.push(onSnapshot(collection(ref,kind),{includeMetadataChanges:true},s=>{
 if(!s.metadata.hasPendingWrites&&!s.metadata.fromCache)receive(kind,s.docs.map(d=>({...d.data(),id:d.id})).sort(sortRows))
 },error));
 return ()=>subscriptions.forEach(stop=>stop());
}
export const email=()=>auth.currentUser?.email||'';

import {copyWallet} from './safety.js'
export function migrate(proposal){
 const parent=root(proposal.uid)
 return copyWallet(parent,doc,fn=>runTransaction(db,fn),proposal)
}

import {groups} from './group-store.js'
export const family=groups(db,{doc,collection,runTransaction,getDocsFromServer,getDocFromServer},()=>auth.currentUser.uid)


import {same} from './ledger.js'
export function writeCats(uid,items,old){
 const refs=items.map(c=>doc(root(uid),'categories',c.id))
 return runTransaction(db,async t=>{
 const rows=await Promise.all(refs.map(r=>t.get(r)))
 items.forEach((c,i)=>{
 if(old?!rows[i].exists()||!same({...rows[i].data(),id:c.id},old):rows[i].exists())throw Error('Category changed. Refresh first.')
 if(old)t.update(refs[i],{name:c.name,icon:c.icon,color:c.color||'#147860'})
 else t.set(refs[i],c)
 })
 })
}
export async function deletion(uid,action,password){
 const user=auth.currentUser
 if(!user||user.uid!==uid)throw Error('Account changed.')
 const ref=doc(db,'deletionRequests',uid)
 if(action==='request'){
  if(googleOnly()){
   if(window.HishabPhone)await reauthenticateWithCredential(user,await nativeGoogle())
   else await reauthenticateWithPopup(user,new GoogleAuthProvider())
  }else await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,password))
  await user.getIdToken(true)
 }
 return runTransaction(db,async t=>{
  if(auth.currentUser?.uid!==uid)throw Error('Account changed.')
  const item=await t.get(ref)
  if(action==='request'&&!item.exists()){
   t.set(ref,{state:'requested',at:serverTimestamp()})
   return 'requested'
  }
  if(action==='cancel'&&item.data()?.state==='requested'){
   t.delete(ref)
   return 'none'
  }
  return item.data()?.state||'none'
 })
}
