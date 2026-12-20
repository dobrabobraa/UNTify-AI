import {bank} from './bank.js'
// Guest practice stays in this tab and never calls the database.
export function practice(d,op,item,extra,language){
 if(op==='status')return {bank,me:{name:['Гость','Қонақ','Guest'][language]||'Гость',grade:'other',avatar:0,role:'student',favorites:[],goal:85},history:[],users:[],ranking:[]}
 const next={...d,me:{...d.me}}
 if(op==='favorite'){
  const f=d.me.favorites
  next.me.favorites=f.includes(item)?f.filter(id=>id!==item):[...f,item]
 }else if(op==='profile'){
  Object.assign(next.me,item)
 }else if(op==='finish'){
  const data=extra.ids.map(id=>({...bank.find(q=>q.id===id),ans:extra.answers[id]??-1}))
  const score=data.filter(q=>q.ans===q.i).length
  next.history=[{id:crypto.randomUUID(),time:Date.now(),total:data.length,score,data},...d.history].slice(0,50)
 }else throw new Error('Guest operation unavailable')
 if(next.history.length)next.ranking=[{name:next.me.name,points:next.history.reduce((n,h)=>n+h.score,0)}]
 return next
}
