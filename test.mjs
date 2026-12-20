import {PGlite} from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const db=new PGlite()
const one='00000000-0000-4000-8000-000000000001',two='00000000-0000-4000-8000-000000000002'
const set=async id=>db.exec("reset role;set role authenticated;set app.uid='"+id+"'")
async function send(op,item,extra={}){
 return (await db.query('select public.untify_study($1::jsonb) as d',[JSON.stringify({op,item,...extra})])).rows[0].d
}
try{
await db.exec(`create role anon; create role authenticated;create schema auth;create table auth.users(id uuid primary key);
insert into auth.users values ('${one}'),('${two}');
create function auth.uid() returns uuid language sql as $$select current_setting('app.uid',true)::uuid$$;`)
for(const f of ['01_schema','02_bank'])await db.exec(readFileSync('db/'+f+'.sql','utf8'))
await db.exec('set role anon')
await assert.rejects(send('load'))
await set(one)
await assert.rejects(db.query('select * from untify.students'))
assert((await send('status')).onboarding)
let item={name:'Student',grade:'11',goal:90,role:'admin',avatar:3}
let u=await send('register',item)
assert.equal(u.me.role,'student')
assert.equal(u.bank.length,180)
assert.equal(new Set(u.bank.map(x=>x.t)).size,25)
await assert.rejects(send('save',u.bank[0]))
await assert.rejects(send('role',{role:'admin',id:one}))
let q=u.bank[0]
assert.equal((await send('profile',{...item,name:'Alex'})).me.name,'Alex')
assert.equal((await send('favorite',q.id)).me.favorites[0],q.id)
assert.equal((await send('finish',null,{ids:[q.id,u.bank[1].id],answers:{[q.id]:q.i}})).history[0].score,1)
await set(two)
assert.equal((await send('register',item)).history.length,0)
await db.exec("reset role;update untify.students set role='admin' where id='"+two+"'")
await set(two)
assert.equal((await send('role',{id:one,role:'teacher'})).users.length,2)
let x={...q,id:'sample'}
assert.equal((await send('save',x)).bank.length,181)
assert((await send('save',{...x,q:'question'})).bank.some(q=>q.q==='question'))
assert.equal((await send('delete',x)).bank.length,180)
await set(one)
assert.equal((await send('load')).me.role,'teacher')
await assert.rejects(send('delete',x))
console.log('PASS: schema, seed, profile, favorites, scoring, history isolation, roles, question CRUD')
}catch(e){console.error(e.message,e.where,e.detail,e.stack?.slice(0,350));process.exitCode=1}finally{await db.close()}
