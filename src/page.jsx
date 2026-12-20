import {practice} from './guest.js'
import React from 'react'
import {client} from './client'
import {useEffect,useState,useRef} from 'react'
import {House,ClipboardList,BookOpen,ChartColumn,CalendarDays,Sparkles,Bookmark,Trophy,Shield,User,Search,Play,Calculator,Monitor,Landmark,Atom,Globe2,Flame,Target,X,Check,Clock3,Menu,Plus,Trash2,Pencil,Send,GraduationCap,Heart,Star} from 'lucide-react'
import {Welcome,Profile,Pet} from './account'
import {titles} from './bank'
import {Coach,useCoach} from './Coach'
import {plan} from './tutor'
const nav=['Главная|Басты бет','Тесты|Тесттер','Предметы|Пәндер','Прогресс|Үлгерім','Мой план|Жоспарым','AI-помощник|AI-көмекші','Избранное|Таңдаулылар','Рейтинг','Управление|Басқару','Профиль','Поиск|Іздеу','Тренировка|Жаттығу','Результат|Нәтиже']
const icons=[House,ClipboardList,BookOpen,ChartColumn,CalendarDays,Sparkles,Bookmark,Trophy,Shield,User]
const subjects=[Calculator,Monitor,Landmark,Atom,Globe2],colors=['#e9deff','#d9f7e7','#ffdfeb','#dbedff','#ffe6c9'],inks=['#8952db','#189767','#df497a','#298ad1','#e6791b']
function shuffle(a){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const pct=(n,d)=>d?Math.round(n/d*100):0
const today=()=>new Date().toLocaleDateString('sv-SE')
export default function App({guest=false}){
const [d,D]=useState(),[k,K]=useState(0),[p,P]=useState(0),[menu,M]=useState(false),[query,Q]=useState(''),[sub,S]=useState(-1),[count,C]=useState(5),[test,T]=useState([]),[pos,I]=useState(0),[ans,A]=useState({}),[sec,B]=useState(0),[result,R]=useState(),[edit,E]=useState(),[error,F]=useState(''),[busy,W]=useState(false),[notice,N]=useState(''),[only,O]=useState(false)
const c=useCoach({guest,lang:k,bank:d?.bank||[],log:d?.history?.flatMap(h=>h.data)||[],goal:d?.me?.goal||85})
const stop=useRef(0),lock=useRef(false)
const l=s=>String(s??'').split('|')[k]||String(s??'').split('|')[0]
async function api(op,item,extra={}){
 if(lock.current)return
 lock.current=true;W(true);F('')
 try{
 if(guest){const v=practice(d,op,item,extra,+localStorage.langUNT||0);D(v);return v}
 const {data:v,error}=await client.rpc('untify_study',{payload:{op,item,...extra}})
 if(error)throw error
 D(v);return v
 }catch{F('Не удалось сохранить или загрузить данные. Повтори попытку.|Деректер жүктелмеді. Қайталап көр.')}
 finally{W(false);lock.current=false}
}
useEffect(()=>{K(+localStorage.langUNT||0);api('status')},[])
useEffect(()=>{if(p!==11)return;let timer=setInterval(()=>B(Math.max(0,Math.ceil((stop.current-Date.now())/1000))),500);return()=>clearInterval(timer)},[p])
useEffect(()=>{if(p===11&&sec===0&&!error)finish()},[sec,p])
function go(n){if(p===11&&busy&&n!==12)return;if(p===11&&n!==12&&!confirm(l('Выйти без сохранения теста?|Тестті сақтамай шығу керек пе?')))return
 P(n);M(false);Q('');E(null);N('');O(false);window.scrollTo(0,0)}
function start(pool,n=count){if(!pool?.length)return;let arr=shuffle(pool).slice(0,Math.min(120,n));T(arr);A({});I(0);B(arr.length*60);stop.current=Date.now()+arr.length*60000;go(11)}
async function finish(){let v=await api('finish',null,{ids:test.map(x=>x.id),answers:ans});if(v){R(v.history[0]);go(12)}}
if(!d)return <center style={{marginTop:'25vh'}}><img width="100" src="/fox.svg"/><h1>UNTify AI</h1>{error?<button onClick={()=>api('status')}>{l(error)} ↻</button>:'•••'}</center>
const lang=<button className="lang" onClick={()=>{K(1-k);localStorage.langUNT=1-k;c.clear()}}>{k?'ҚАЗ':'РУС'}</button>
if(!d.me)return <Welcome l={l} d={d} lang={lang} api={api} busy={busy} error={error}/>
const {me,history,bank,ranking,users}=d,admin=me.role==='admin',staff=me.role!=='student'
const log=history.flatMap(h=>h.data),correct=a=>a.filter(x=>x.i===x.ans).length,progress=a=>pct(correct(a),a.length)
const tasks=plan(bank,log),daily=log.length?tasks[0]?.items:bank
const faves=bank.filter(q=>me.favorites.includes(q.id)),matches=s=>l(s).toLowerCase().includes(query.trim().toLowerCase())
const found=bank.filter(x=>matches(x.q)||matches(x.t)||matches(titles[x.s]))
const SubjectIcon=subjects[sub]
const topics=[...new Set(bank.filter(x=>x.s===sub).map(x=>x.t))]
const pool=bank.filter(x=>sub<0||x.s===sub),cur=test[pos]
const days=me.exam?Math.max(0,Math.round((Date.parse(me.exam)-Date.parse(today()))/86400000)):null
const runs=history.slice(0,7).reverse(),played=history.filter(x=>new Date(x.time).toLocaleDateString('sv-SE')===today()).reduce((a,x)=>a+x.total,0)
const fav=x=><button className="icon" aria-label={l(nav[6])} onClick={()=>api('favorite',x.id)}><Bookmark fill={me.favorites.includes(x.id)?'#ffd844':'none'}/></button>
function cards(){return <div className="cards">{titles.map((s,j)=>{let Icon=subjects[j],a=log.filter(x=>x.s===j);return <button key={s} className="subject" style={{background:colors[j],'--ink':inks[j]}} onClick={()=>{S(j);go(13)}}><Icon/><b>{l(s)}</b><small>{progress(a)}%</small><progress max="100" value={progress(a)}/></button>})}</div>}
function list(a){return a.map(x=><article className="row panel" key={x.id}><button className="grow left" onClick={()=>start([x])}><small>{l(titles[x.s])} · {l(x.t)}</small><br/>{l(x.q)}</button>{fav(x)}{p===8&&admin&&<><button className="icon" onClick={()=>{E(x);window.scrollTo(0,0)}}><Pencil/></button><button className="icon" onClick={()=>confirm(l('Удалить вопрос?|Сұрақ жойылсын ба?'))&&api('delete',x)}><Trash2/></button></>}</article>)}
function search(){return <label className="search"><Search/><input autoFocus placeholder={l('Предмет, тема или вопрос|Пән, тақырып немесе сұрақ')} value={query} onChange={e=>Q(e.target.value)}/></label>}
function stats(){return <div className="stats"><section className="panel chart"><div><b>{l('Общая точность|Жалпы дәлдік')}</b><strong>{progress(log)}%</strong><small>{l('Верно|Дұрыс')} · {correct(log)} / {log.length}</small></div><div className="bars">{Array.from({length:7},(_,i)=><div key={i} title={runs[i]?pct(runs[i].score,runs[i].total)+'%':''}><span style={{height:runs[i]?Math.max(4,pct(runs[i].score,runs[i].total))+'%':'0%'}}/><small>{i+1}</small></div>)}<em>{l('Последние тесты|Соңғы тесттер')}</em></div></section><button className="panel target left" onClick={()=>go(9)}><Target color="#9b67ef" size={44}/><b>{l('До ЕНТ|ҰБТ-ға дейін')}</b><strong>{days===null?'—':days} <small>{l('дн.|күн')}</small></strong><progress max="100" value={progress(log)}/><small>{days===null?l('Указать дату экзамена|Емтихан күнін таңдау'):l('Цель|Мақсат')+' · '+me.goal+'%'}</small></button></div>}
return <><aside className={menu?'open':''}><button className="brand" onClick={()=>go(0)}><img src="/fox.svg"/> UNTify AI</button>
{icons.map((Icon,j)=>j===8&&!staff?null:<button key={j} className={(p===j||p===13&&j===2)?'active':''} onClick={()=>{if(j===1)S(-1);go(j)}}><Icon/>{l(nav[j])}</button>)}
<div className="mission"><Flame fill="#ff973d"/><b>{l('Цель на день|Күндік мақсат')}</b><progress value={played} max="10"/><small>{Math.min(10,played)} / 10 {l('вопросов|сұрақ')}</small></div></aside>
{menu&&<button className="veil" onClick={()=>M(false)}/>}
<main>{guest&&<div className="row wrap" style={{padding:'8px 15px',marginBottom:16,borderRadius:14,background:'#fff0bf'}}><small className="grow">{l('Гостевой режим · результаты сохраняются до перезагрузки страницы.|Қонақ режимі · нәтижелер бет жаңарғанша сақталады.')}</small><button onClick={()=>location.replace('/')}>{l('Выйти|Шығу')}</button></div>}<header><button className="mobile icon" onClick={()=>M(true)}><Menu/></button><div className="grow"><h1>{p===0?l('Привет, |Сәлем, ')+me.name+'!':p===13?l(titles[sub]):l(nav[p])}</h1>{p===0&&<p>{l('Давай вместе подготовимся к ЕНТ!|ҰБТ-ға бірге дайындалайық!')}</p>}</div><button aria-label={l(nav[10])} className="icon" onClick={()=>go(10)}><Search/></button>{lang}<button className="userButton" aria-label={l('Открыть профиль|Профильді ашу')} onClick={()=>go(9)}><Pet id={me.avatar}/></button></header>
{error&&<p className="bad">{l(error)}</p>}{notice&&<p className="good">{l(notice)}</p>}
{p===0&&<><section className="hero"><div><h2>{l('Готовься к ЕНТ|ҰБТ-ға дайындал')}<br/>{l('с UNTify AI|UNTify AI-мен')}</h2><p>{l('Тренировки, разбор ошибок и личный план подготовки.|Жаттығулар, қателерді талдау және жеке дайындық жоспары.')}</p><button className="cta" onClick={()=>start(bank,5)}><Play size={19} fill="white"/>{l('Начать тест|Тестті бастау')}</button></div><img src="/fox.png" alt=""/></section>{stats()}<div className="row"><h2 className="grow">{l('Мои предметы|Менің пәндерім')}</h2><button onClick={()=>go(2)}>{l('Все предметы|Барлық пәндер')}</button></div>{cards()}
<div className="row panel daily"><Sparkles fill="#ffd85c"/><div className="grow"><b>{l('Задание дня|Күн тапсырмасы')}</b><p>{log.length?l(tasks[0]?.t):l('Смешанный тест|Аралас тест')} · 5 {l('минут|минут')}</p></div><button className="yellow" onClick={()=>start(daily,5)}>{l('Начать|Бастау')}</button></div></>}
{p===1&&<section className="panel"><h2>{l('Настрой тренировку|Жаттығуды бапта')}</h2><p>{l('Авторские задания для практики. На каждый вопрос даётся минута общего времени.|Жаттығуға арналған авторлық тапсырмалар. Әр сұраққа жалпы уақыттан бір минут беріледі.')}</p>
<label>{l(nav[2])}<select value={sub} onChange={e=>S(+e.target.value)}>{['Смешанный тест|Аралас тест',...titles].map((s,i)=><option value={i-1} key={s}>{l(s)}</option>)}</select></label>
<label>{l('Количество вопросов|Сұрақ саны')}<select value={Math.min(count,pool.length)} onChange={e=>C(+e.target.value)}>{[...new Set([5,10,20,40,120,pool.length].filter(n=>n<=pool.length&&n<=120))].map(n=><option key={n}>{n}</option>)}</select></label>
<button className="cta" disabled={!pool.length} onClick={()=>start(pool)}>{l('Начать тест|Тестті бастау')}</button></section>}
{p===2&&<><p className="subintro">{l('Открой предмет, чтобы выбрать тему для тренировки.|Жаттығу тақырыбын таңдау үшін пәнді аш.')}</p>{cards()}
 <h2>{l('Все темы|Барлық тақырыптар')}</h2><div className="catalog">{titles.map((s,i)=><section key={s} className="panel"><button className="subjectTitle" style={{background:colors[i]}} onClick={()=>{S(i);go(13)}}>{l(s)}</button>{tasks.filter(a=>a.items[0].s===i).map(a=><button className="row wide" key={a.t} onClick={()=>start(a.items,a.items.length)}><span className="grow left">{l(a.t)}</span><small>{a.items.length}</small><Play size={16}/></button>)}</section>)}</div></>}
{p===3&&<>{stats()}<h2>{l('История тестов|Тест тарихы')}</h2>{!history.length&&<button className="yellow" onClick={()=>go(1)}>{l('Пройти первый тест|Алғашқы тестті тапсыру')}</button>}{history.map(h=><button className="row panel wide" key={h.id} onClick={()=>{R(h);go(12)}}><CalendarDays/><span className="grow left">{new Date(h.time).toLocaleString('ru-RU')}</span>{h.score}/{h.total} <b>{pct(h.score,h.total)}%</b></button>)}</>}
{p===4&&<><button className="yellow" onClick={()=>{go(5);c.ask(l('Что мне повторить?|Нені қайталау керек?'))}}><Sparkles/>{l('Рекомендации по моим результатам|Нәтижелерім бойынша ұсыныстар')}</button><p>{l('План на 7 дней обновляется после каждого теста. Сначала темы с наибольшей вероятностью ошибки.|7 күндік жоспар әр тесттен кейін жаңарады. Алдымен қате ықтималдығы жоғары тақырыптар.')}</p>{tasks.slice(0,7).map((a,j)=><article key={a.t} className="row panel"><b>{new Date(Date.now()+86400000*j).toLocaleDateString('ru-RU',{day:'numeric',month:'numeric'})}</b><div className="grow"><b>{l(a.t)}</b><p>{l(titles[a.items[0].s])} · {Math.min(5,a.items.length)} мин</p></div><button className="yellow" onClick={()=>start(a.items,5)}><Play size={18}/></button></article>)}</>}
{p===5&&<Coach c={c} l={l} bank={bank} start={start}/>}
{p===6&&<>{faves.length?<button className="yellow" onClick={()=>start(faves,Math.min(120,faves.length))}>{l('Повторить избранное|Таңдаулыларды қайталау')}</button>:<p>{l('Нажми на закладку рядом с вопросом, чтобы сохранить его.|Сұрақты сақтау үшін бетбелгіні бас.')}</p>}{list(faves)}</>}
{p===7&&<><p>{l('За каждый верный ответ начисляется 1 балл. Рейтинг появится после первой тренировки.|Әр дұрыс жауапқа 1 ұпай беріледі. Рейтинг алғашқы жаттығудан кейін пайда болады.')}</p>{ranking.map((u,i)=><article className="row panel" key={i}><Trophy fill="#ffd64b"/>{i+1}<b className="grow">{u.name}</b>{u.points} ★</article>)}</>}
{p===8&&staff&&<>{admin&&<><details className="panel"><summary>{l('Пользователи|Пайдаланушылар')} · {users.length}</summary>{users.map(u=><div key={u.id} className="row">{u.name}{u.role==='admin'?l('Администратор|Әкімші'):<select value={u.role} onChange={e=>api('role',{id:u.id,role:e.target.value})}><option value="student">{l('Ученик|Оқушы')}</option><option value="teacher">{l('Учитель|Мұғалім')}</option></select>}</div>)}</details>
{edit?<form className="panel" key={edit.id||'new'} onSubmit={async e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));if(await api('save',{id:edit.id,t:f.t,s:+f.s,q:f.q,opts:[f.a,f.b,f.c,f.d],i:+f.i,e:f.e})){E(null);Q('');N('Сохранено|Сақталды')}}}>
<p>{l('Для двух языков раздели переводы знаком | (русский|Екі тіл үшін аударманы тік сызықпен бөл (орысша')+' / '+l('казахский)|қазақша)')}</p>
<select name="s" defaultValue={edit.s}>{titles.map((v,i)=><option key={i} value={i}>{l(v)}</option>)}</select>
{['t','q','a','b','c','d','e'].map((v,i)=><label key={v}>{l(['Тема|Тақырып','Вопрос|Сұрақ','A','B','C','D','Объяснение|Түсіндірме'][i])}<input required maxLength={800} name={v} defaultValue={edit[v]??edit.opts?.[i-2]}/></label>)}
<label>{l('Верный ответ|Дұрыс жауап')}<select name="i" defaultValue={edit.i}>{['A','B','C','D'].map((z,j)=><option value={j} key={z}>{z}</option>)}</select></label><button className="yellow">{l('Сохранить|Сақтау')}</button><button type="button" onClick={()=>E(null)}>{l('Отмена|Бас тарту')}</button></form>:<button className="yellow" onClick={()=>E({})}><Plus/>{l('Добавить вопрос|Сұрақ қосу')}</button>}</>}{!edit&&search()}<h2>{l('Банк заданий|Тапсырмалар қоры')} · {found.length}</h2>{list(found)}</>}
{p===9&&<Profile l={l} me={me} api={api} busy={busy} history={history} log={log} progress={progress} correct={correct} faves={faves} days={days} go={go} notify={N}/>}
{p===13&&<div className="subjectPage" style={{'--accent':inks[sub],'--tint':colors[sub]}}>
 <section className="subjectHero"><SubjectIcon/><div className="grow"><h2>{l('Все темы предмета|Пәннің барлық тақырыптары')}</h2><p>{l('Темы|Тақырыптар')} · {topics.length}　{l('Задания|Тапсырмалар')} · {pool.length}</p></div><button className="yellow" disabled={!pool.length} onClick={()=>go(1)}><ClipboardList/>{l('Тест по предмету|Пән бойынша тест')}</button></section>
 <div className="row wrap"><h2 className="grow">{l('Выбери тему|Тақырыпты таңда')}</h2><button onClick={()=>go(2)}><BookOpen/>{l('Все предметы|Барлық пәндер')}</button></div>
 {topics.map((t,i)=>{
 const items=pool.filter(x=>x.t===t),past=log.filter(x=>x.s===sub&&x.t===t),missed=items.filter(x=>{let last=past.find(y=>y.id===x.id);return last&&last.ans!==last.i})
 const completed=new Set(past.map(x=>x.id).filter(id=>items.some(x=>x.id===id))).size
 return <section className="topic panel" key={t}><span className="num">{String(i+1).padStart(2,'0')}</span>
 <div className="grow"><h3>{l(t)}</h3><small>{l('Пройдено|Орындалды')} · {completed} / {items.length}</small></div>
 <div className="topicScore"><small>{past.length?l('Точность|Дәлдік')+' · '+progress(past)+'%':l('Нет попыток|Әлі басталмады')}</small><progress value={progress(past)} max={100}/></div>
 <div className="topicActions">{!!missed.length&&<button className="repeat" onClick={()=>start(missed,missed.length)}>{l('Ошибки|Қателер')} · {missed.length}</button>}
 <button className="yellow" onClick={()=>start(items,items.length)}><Play fill="#211c16" size={16}/>{l(past.length?'Повторить|Қайталау':'Начать|Бастау')}</button></div>
 </section>
 })}
 {!topics.length&&<p>{l('Пока нет заданий|Әзірге тапсырма жоқ')}</p>}
 </div>}
{p===10&&<>{search()}<div className="row wrap">{titles.map((s,i)=>matches(s)&&<button key={s} className="yellow" onClick={()=>{S(i);go(13)}}>{l(s)}</button>)}</div>{query.trim()&&<div className="row wrap">{tasks.filter(a=>matches(a.t)).map(a=><button key={a.items[0].s+a.t} className="panel" onClick={()=>start(a.items,a.items.length)}><Play/>{l(a.t)} · {l(titles[a.items[0].s])}</button>)}</div>}<h2>{l('Вопросы|Сұрақтар')} · {found.length}</h2>{list(found)}</>}
{p===11&&cur&&<section className="panel"><div className="row"><b className="grow">{pos+1} / {test.length} · {l(cur.t)}</b><Clock3/> {Math.floor(sec/60)}:{String(sec%60).padStart(2,'0')}{fav(cur)}</div><progress value={Object.keys(ans).length} max={test.length}/><h2>{l(cur.q)}</h2>{cur.opts.map((o,i)=><button key={i} disabled={!sec} className={'wide row answer '+(ans[cur.id]===i?'chosen':'')} onClick={()=>A({...ans,[cur.id]:i})}><b>{'ABCD'[i]}</b>{l(o)}</button>)}<div className="row wrap"><button disabled={!pos} onClick={()=>I(pos-1)}>{l('Назад|Артқа')}</button><div className="grow"/>{pos<test.length-1&&sec>0?<button className="yellow" onClick={()=>I(pos+1)}>{l('Далее|Келесі')}</button>:<button className="cta" disabled={busy} onClick={()=>{if(sec&&Object.keys(ans).length<test.length&&!confirm(l('Есть пропущенные вопросы. Завершить?|Жауапсыз сұрақтар бар. Аяқтау керек пе?')))return;finish()}}>{l('Завершить|Аяқтау')}</button>}</div></section>}
{p===12&&result&&<><section className="panel"><h1>{result.score} / {result.total} · {pct(result.score,result.total)}%</h1><p>{l('Правильных ответов|Дұрыс жауаптар')}</p><div className="row wrap"><button className="yellow" onClick={()=>{go(5);c.ask(l('Что мне повторить?|Нені қайталау керек?'))}}><Sparkles/>{l('Что повторить?|Нені қайталау керек?')}</button><button onClick={()=>go(4)}>{l(nav[4])}</button><button onClick={()=>O(!only)}>{l(only?'Все ответы|Барлық жауаптар':'Только ошибки|Тек қателер')}</button><button onClick={()=>go(1)}>{l('Новый тест|Жаңа тест')}</button></div></section>
{result.data.map((x,j)=>only&&x.ans===x.i?null:<article key={j} className="panel"><div className="row"><b className="grow">{j+1}. {l(x.q)}</b>{fav(x)}</div>{x.ans!==x.i&&<p className="bad">✕ {l(x.opts[x.ans]||'Без ответа|Жауап жоқ')}</p>}<p className="good">✓ {l(x.opts[x.i])}</p><p>{l(x.e)}</p><button onClick={()=>{go(5);c.ask(l(x.q),x)}}><Sparkles size={18}/>{l('Разобрать с AI|AI көмегімен талдау')}</button></article>)}</>}
</main></>}
