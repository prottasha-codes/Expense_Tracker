export const cards68=['balance','day','garden','shortcuts','mood']
export const offset68=(s,n)=>new Date(Date.parse(s)+n*86400000).toISOString().slice(0,10)
export function simulate68(balance,bills,expenses,income=0){
 const cents=[balance,bills,expenses,income].map(n=>Math.round(Number(n)*100))
 if(cents.some(n=>!Number.isSafeInteger(n))||cents.slice(1).some(n=>n<0))throw Error('Check amount')
 const [b,r,e,i]=cents,net=b-r-e+i
 if(!Number.isSafeInteger(net))throw Error('Check amount')
 return net/100
}
export function mood68(cap,spent,saved,target,date){
 if(target>0&&saved>=target)return 'party'
 if(cap>0&&spent>=cap*.85)return 'think'
 if(+date.slice(-2)<=3)return 'start'
 return 'happy'
}
export function evaluate68(c,rows,today,saved){
 const end=offset68(c.start,c.days-1)
 const entries=rows.filter(t=>t.date>=c.start&&t.date<=end&&t.date<=today&&!t.deleted&&t.type==='expense'&&t.category_id===c.cat)
 if(c.confirmed&&Number.isFinite(c.finish))saved=c.finish
 const met=c.cat?entries.length===0:Math.round((saved-c.base)*100)>=Math.round(c.goal*100)
 return {end,closed:today>end,met,earned:today>end&&met&&c.confirmed===true,amount:c.cat?entries.length:Math.round((saved-c.base)*100)/100}
}
export function validate68(x){
 if(!x||!Array.isArray(x.runs)||!x.runs.every(c=>c&&typeof c.start==='string'&&/^\d{4}-\d\d-\d\d$/.test(c.start)&&offset68(c.start,0)===c.start&&Number.isInteger(c.days)&&c.days>=1&&c.days<=90&&typeof c.cat==='string'&&Number.isFinite(c.base)&&c.base>=0&&Number.isFinite(c.goal)&&c.goal>=0&&(c.cat||c.goal>0)&&typeof c.confirmed==='boolean'))throw Error('Invalid backup')
 return x
}
export const icons68=[
'M10 4a6 6 0 1 0 .1 0M14 14l6 6',
'M4 20l5-1L20 8l-4-4L5 15zM13 7l4 4',
'M3 5h18v14H3zM3 6l9 7 9-7',
'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M9 14h1m4 0h1',
'M4 7h16v12H4zM4 11h16m-13 5h4',
'M12 21V9m0 4Q2 14 3 4q9 0 9 9m0 3q0-9 9-9 0 9-9 9',
'M3 4h7v7H3zm11 0h7v7h-7zM3 15h7v6H3zm11 0h7v6h-7z',
'M3 20l6-8 5 3 7-11M15 4h6v6',
'M12 20a8 8 0 1 0-.01 0M12 8v5l3 2',
'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4',
'M4 4h16v16H4zM9 8l7 4-7 4z',
'M6 4h12l2 16H4zM9 8a3 3 0 0 0 6 0',
'M6 6h14M6 12h14M6 18h14M3 6h.1M3 12h.1M3 18h.1',
'M3 20q0-8 7-8t7 8M10 11a4 4 0 1 0-.01 0M17 6q6 3 0 6m1 2q4 1 4 6',
'M4 12a8 8 0 1 0 2-6L3 9m0-5v5h5M12 8v5l4 2',
'M4 20v-6m7 6V4m7 16V9',
'M4 5h16v14H4zM4 9h16M9 9v10',
'M12 4v12m-5-5 5 5 5-5M4 17v4h16v-4',
'M4 6h16v15H4zM8 3v6m8-6v6M8 15l3 3 5-6',
'M12 21a9 9 0 1 0-.01 0M9 9a3 3 0 1 1 4 3l-1 2m0 3v.1'
]
