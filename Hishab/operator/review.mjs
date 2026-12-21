// This console command belongs only on a trusted operator computer.
import {applicationDefault,initializeApp,deleteApp} from 'firebase-admin/app'
import {getFirestore} from 'firebase-admin/firestore'
import {getAuth} from 'firebase-admin/auth'
import {processRequest} from './requests.mjs'
const projectId='hishab-expense-tracker'
const [mode,uid,stamp,confirm,...extra]=process.argv.slice(2)
if(!['status','process'].includes(mode)||!uid||extra.length||!/^[-a-zA-Z0-9_]{1,128}$/.test(uid))throw Error('Expected status UID or process UID REQUEST_MILLIS CONFIRMATION')
if(process.env.FIRESTORE_EMULATOR_HOST||process.env.FIREBASE_AUTH_EMULATOR_HOST)throw Error('Do not mix emulator data with live accounts')
if(process.env.HISHAB_PROJECT!==projectId)throw Error('Set HISHAB_PROJECT explicitly after checking your authorized project.')
if(mode==='process'&&(!/^[1-9][0-9]{12}$/.test(stamp)||confirm!=='APPROVE-'+uid+'-'+stamp))throw Error('Confirm the exact reviewed UID and timestamp')
const app=initializeApp({projectId,credential:applicationDefault()})
try{
 const db=getFirestore(app),auth=getAuth(app)
 console.log(await processRequest(db,auth,uid,mode==='status'?null:Number(stamp)))
}finally{await deleteApp(app)}
