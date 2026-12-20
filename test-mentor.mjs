import {buildTurn} from './src/mentor.js'
import {bank} from './src/bank.js'
import assert from 'node:assert/strict'
const a={...bank[0],ans:(bank[0].i+1)%4},b={...bank[1],ans:bank[1].i}
const common={log:[a,b],bank,goal:88,lang:0}
const turn=buildTurn({...common,exact:a,input:a.q})
assert(turn.payload.task.includes(a.opts[a.ans]))
assert(turn.payload.task.includes(a.opts[a.i]))
assert(turn.backup.includes(a.e))
for(const [lang,input] of ['Что мне повторить?','Нені қайталау керек?','What should I review?'].entries()){
 const t=buildTurn({...common,lang,input})
 assert.equal(t.x.t,a.t)
 assert(t.backup.includes('0/1')&&t.backup.includes('1/1')&&t.backup.includes('88%'))
}
assert(!buildTurn({...common,input:'Сколько планет в Солнечной системе?'}).advice)
assert.equal(buildTurn({...common,input:'Объясни проще',previous:[turn]}).x,a)
import handler from './api/coach.js'
const q=buildTurn({...common,input:'Объясни логарифм 128 по основанию 2'})
assert(q.backup.includes('log₂ 8'))
const realFetch=globalThis.fetch
const live=process.argv.includes('--live')
let rate=false,lastSystem=''
globalThis.fetch=async(url,opts)=>{
 if(url.endsWith('/auth/v1/user'))return Response.json({id:'synthetic-test'})
 assert(url.startsWith('https://api.groq.com/'))
 lastSystem=JSON.parse(opts.body).messages[0].content
 if(rate)return new Response('',{status:429})
 return live?realFetch(url,opts):Response.json({choices:[{message:{content:JSON.parse(opts.body).messages.length===2?'7':'3.5'}}]})
}
if(!live)Object.assign(process.env,{GROQ_API_KEY:'mock',VITE_SUPABASE_URL:'https://example.org',VITE_SUPABASE_PUBLISHABLE_KEY:'mock'})
async function invoke(t,code=200,adult=true,authorization='Bearer synthetic'){
 let value,status
 await handler({headers:{'content-type':'application/json',authorization},method:'POST',body:{...t.payload,adult}},{setHeader(){},status(n){status=n;return this},json(x){value=x}})
 assert.equal(status,code,value.error||'status')
 return value.reply
}
await invoke(q,403,false)
await invoke(q,401,true,'')
q.reply=await invoke(q)
assert(q.reply.includes('7'))
const en=buildTurn({...common,lang:2,input:'How do I solve logarithms?'})
assert(en.backup.includes('Example 1')&&en.payload.lang===2)
await invoke(en)
assert(lastSystem.endsWith('Answer only in English.'))
const follow=buildTurn({...common,input:'А если у того же числа поменять основание на 4? Укажи результат десятичной дробью.',previous:[q]})
assert.deepEqual(follow.payload.history,[q.input,q.reply])
const reply=await invoke(follow)
assert(/3[.,]5/.test(reply))
rate=true
await invoke(q,429)
console.log('PASS',live?'Groq live':'mock','128 log base 2 = 7, follow-up base 4 = 3.5, auth, age, rate limit, RU/KZ/EN')
