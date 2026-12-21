import {minor,checkedEntries,checkBudget,checkPlan} from './ledger.js'

// The injected SDK is also used against the local Firestore emulator.
export function cloudStore(root,doc,run) {
  return {
    commit(uid,before,after){
      const parent=root(uid)
      const ids=[...new Set([...before,...after].map(t=>t.id))]
      const refs=ids.map(id=>doc(parent,'transactions',id))
      return run(async t=>{
        const current=await Promise.all(refs.map(ref=>t.get(ref)))
        const rows=current.map(s=>s.exists()?{...s.data(),id:s.id}:undefined)
        for(const {id,next} of checkedEntries(uid,rows,before,after)){
          const ref=refs[ids.indexOf(id)]
          if(next){
            const row={...next,amountMinor:next.amountMinor??minor(next.amount)}
            if(!row.wallet){row.wallet='';row.source='legacy'}
            if(!current[ids.indexOf(id)].exists())row.createdBy??=uid
            t.set(ref,row)
          }
          else t.delete(ref)
        }
      })
    },
    saveBudget(uid,request){
      const parent=root(uid)
      const refs=request.updates.map(c=>doc(parent,'categories',c.id))
      return run(async t=>{
        const [profile,...cats]=await Promise.all([parent,...refs].map(ref=>t.get(ref)))
        checkBudget(profile.data(),cats.map(s=>s.data()),request)
        if(request.cap!==request.was)t.update(parent,{overallBudget:request.cap})
        refs.forEach((ref,i)=>t.update(ref,{monthly_budget:request.updates[i].amount}))
      })
    },
    savePlan(uid,before,next,expense){
      const parent=root(uid)
      return run(async t=>{
        const profile=await t.get(parent)
        checkPlan(profile.data()?.plan,before,next)
        if(expense){
          const ref=doc(parent,'transactions',expense.id)
          const snap=await t.get(ref)
          const existing=snap.exists()?{...snap.data(),id:expense.id}:undefined
          for(const row of checkedEntries(uid,[existing],[],[expense]))t.set(ref,row.next)
        }
        t.update(parent,{plan:next})
      })
    }
  }
}
