import React,{useState,useRef,useEffect} from 'react'
import {Sparkles,Send,Play,Trash2,BookOpen,Square} from 'lucide-react'
import {buildTurn} from './mentor.js'
import {client} from './client.js'
export function useCoach({guest,lang,bank,log,goal}){
 const [issue,setIssue]=useState(''),[chat,H]=useState([]),[ready,enable]=useState(false),[busy,B]=useState(false)
 const running=useRef(null)
 function stop(){running.current?.abort();running.current=null;B(false)}
 function clear(){stop();setIssue('');H([])}
 useEffect(()=>()=>running.current?.abort(),[])
 async function answer(turn){
  if(!ready||guest||running.current)return
  const controller=new AbortController()
  running.current=controller;B(true);setIssue('')
  const timer=setTimeout(()=>controller.abort(),35000)
  try{
   const {data:{session}}=await client.auth.getSession()
   if(!session)throw Error('401')
   const response=await fetch('/api/coach',{method:'POST',signal:controller.signal,
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},
    body:JSON.stringify({...turn.payload,adult:true})})
   if(!response.ok)throw Error(String(response.status))
   const {reply}=await response.json()
   if(!reply)throw Error('EMPTY')
   if(running.current===controller)H(a=>a.map(t=>t===turn?{...t,reply}:t))
  }catch(e){
   if(running.current===controller)setIssue(e.message==='429'?'Лимит запросов. Попробуй позже. Пока доступна база заданий.|Сұрау шегіне жеттің. Кейін қайтала. Әзірге тапсырмалар қоры қолжетімді.':e.message==='401'?'Войди в аккаунт заново.|Аккаунтқа қайта кір.':'Лис не получил ответ. Повтори запрос или посмотри разбор ниже.|Жауап келмеді. Сұрақты қайтала немесе төмендегі талдауды қара.')
  }finally{clearTimeout(timer);if(running.current===controller){running.current=null;B(false)}}
 }
 function ask(input,exact){
  if(!input.trim())return
  if(running.current)stop()
  const turn=buildTurn({input:input.trim(),exact,lang,bank,log,goal,previous:chat})
  H(a=>[...a.slice(-19),turn])
  if(ready)answer(turn)
 }
 return {issue,chat,guest,ready,busy,ask,stop,clear,answer,toggle(){if(ready)clear();enable(!ready)}}
}
export function Coach({c,l,bank,start}){
 const {chat,ready,busy,ask,stop,clear,answer}=c
 const last=useRef(null)
 useEffect(()=>{if(chat.length)last.current?.scrollIntoView?.({block:'nearest',behavior:'smooth'})},[chat,busy])
 return <div className="coach"><section className="coachHead"><img src="/fox.svg" alt=""/><div className="grow"><h2>{l('Спроси Лиса|Түлкіден сұра')}</h2>
 <p>{l(c.guest?'Гостям доступны уроки и разборы из базы. Для облачного чата войди в аккаунт (18+).|Қонақтарға сабақтар мен талдаулар қолжетімді. AI чатына кіру үшін аккаунтқа кір (18+).':ready?'GPT-OSS 120B · Задай вопрос или попроси объяснить решение по шагам.|GPT-OSS 120B · Сұрақ қой немесе шешімді қадаммен түсіндіруді сұра.':'Сейчас Лис ищет решения в базе. Для диалога включи облачный ИИ.|Түлкі қазір қордан шешім іздейді. Сұхбат үшін AI қос.')}</p>
 {!c.guest&&<small>{l('В режиме ИИ вопросы, последние реплики и данные задания или статистика отправляются в Groq. Не вводи личные данные.|AI режимінде сұрақтар, соңғы хабарлар, тапсырма немесе статистика Groq сервисіне жіберіледі. Жеке деректерді жазба.')}</small>}</div>
 {!c.guest&&<button onClick={c.toggle}><Sparkles/>{l(ready?'Выключить ИИ и очистить чат|AI-ды өшіріп, чатты тазалау':'Мне есть 18 · Включить ИИ|18-ге толдым · AI қосу')}</button>}</section>
 <div className="row wrap prompts">{['Как решать логарифмы?|Логарифмді қалай есептеймін?','Что мне повторить?|Нені қайталау керек?','Как найти процент от числа?|Санның пайызын қалай табамын?','Как работает % в Python?|Python-да % қалай жұмыс істейді?'].map(s=><button key={s} disabled={busy} onClick={()=>ask(l(s))}>{l(s)}</button>)}{chat.length>0&&<button aria-label={l('Очистить диалог|Сұхбатты тазалау')} onClick={clear}><Trash2/></button>}</div>
 {chat.map((t,i)=>{const x=t.x,tail=i===chat.length-1,exercises=x&&bank.filter(q=>q.t===x.t&&q.s===x.s)
 return <article key={i}><div className="bubble">{t.input}</div><div className="panel coachBox">
 {tail&&c.issue&&<div role="alert" className="bad"><p>{l(c.issue)}</p></div>}
 {t.reply?<><b className="row"><Sparkles fill="#ffd542"/>{l('Лис|Түлкі')} · GPT-OSS 120B</b><p className="message">{t.reply}</p><details><summary>{l(t.advice?'Моя статистика|Статистика':'Сверить с базой|Қормен салыстыру')}</summary><p className="message">{t.backup}</p></details></>:!(busy&&tail)&&<><b className="row"><BookOpen/>{l(t.note?'Мини-урок|Қысқа сабақ':t.advice?'Анализ результатов|Нәтижелерді талдау':'База заданий|Тапсырмалар қоры')}</b><p className="message">{t.backup}</p></>}
 {busy&&tail&&<p className="thinking">{l('Лис готовит ответ…|Түлкі жауап дайындап жатыр…')}</p>}
 <div className="row wrap">{!!exercises?.length&&<button className="yellow" onClick={()=>start(exercises,5)}><Play/>{l(x.t)}</button>}
 {t.advice&&!x&&<button className="yellow" onClick={()=>start(bank,5)}>{l('Пройти диагностику|Бастапқы тест')}</button>}
 {ready&&tail&&!busy&&<button onClick={()=>answer(t)}>{l(c.issue?'Повторить запрос|Сұрақты қайталау':t.reply?'Другой вариант|Басқа нұсқа':'Объяснить с ИИ|AI арқылы түсіндіру')}</button>}</div></div></article>})}
 <div ref={last}><form className="row askbox" onSubmit={e=>{e.preventDefault();if(busy)return;ask(e.currentTarget.msg.value);e.currentTarget.reset()}}><input required disabled={busy} name="msg" maxLength={500} placeholder={l('Задай вопрос по подготовке к ЕНТ|ҰБТ туралы сұрақ қой')}/>{busy?<button className="yellow" type="button" onClick={stop}><Square/>{l('Стоп|Тоқта')}</button>:<button className="cta" aria-label={l('Отправить|Жіберу')}><Send/></button>}</form>
 <small>{l('ИИ может ошибаться. Сверяй решение с разбором из базы.|AI қателесуі мүмкін. Жауапты қордағы шешіммен салыстыр.')}</small></div>
 </div>
}
