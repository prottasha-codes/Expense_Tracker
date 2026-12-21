import {split} from './family.js'
export function groups(db,api,identity){
 const {doc,collection,runTransaction,getDocsFromServer,getDocFromServer}=api
 const ref=id=>{
  if(!/^[a-zA-Z0-9-]{12,64}$/.test(id))throw Error('Check the family ID.')
  return doc(db,'families',id)
 }
 return {
  async create(title,name){
   const group=ref(crypto.randomUUID()),owner=identity()
   await runTransaction(db,t=>{t.set(group,{owner,title,members:{[owner]:name}});return Promise.resolve()})
   return group.id
  },
  async member(id,uid,name){
   const g=ref(id)
   if(!/^[a-zA-Z0-9_-]{1,128}$/.test(uid)||uid===identity()||['constructor','__proto__','prototype'].includes(uid))throw Error('Check the account UID.')
   await runTransaction(db,async t=>{
    const {owner,members,readers}= (await t.get(g)).data()
    if(owner!==identity())throw Error('Only the owner can manage access.')
    if(name){
     if(Object.hasOwn(members,uid))throw Error('Already a member.')
     members[uid]=name
    }else delete members[uid]
    t.update(g,readers?{members,readers:readers.filter(k=>k!==uid)}:{members})
   })
  },
  async role(id,uid,readOnly){
   const g=ref(id)
   await runTransaction(db,async t=>{
    const {owner,members,readers=[]}=(await t.get(g)).data()
    if(identity()!==owner||uid===owner||!Object.hasOwn(members,uid))throw Error('Review membership')
    const next=readers.filter(k=>k!==uid)
    if(readOnly)next.push(uid)
    t.update(g,{readers:next})
   })
  },
  async read(id){
   const g=ref(id),data=(await getDocFromServer(g)).data()
   const entries=(await getDocsFromServer(collection(g,'expenses'))).docs.map(s=>s.data())
   return {...data,entries:entries.sort((a,b)=>b.date.localeCompare(a.date))}
  },
  async spend(id,group,title,amount,date,key){
   const g=ref(id)
   const entry=split(title,amount,identity(),group.members,date,key)
   const dest=doc(g,'expenses',entry.id)
   await runTransaction(db,async t=>{
    const live=(await t.get(g)).data()
    if(JSON.stringify(Object.keys(live.members).sort())!==JSON.stringify(entry.people))throw Error('Group changed. Review again.')
    if((await t.get(dest)).exists())throw Error('Already recorded.')
    t.set(dest,entry)
   })
  }
 }
}
