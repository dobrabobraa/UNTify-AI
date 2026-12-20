import React from 'react'
import {logout} from './client'
import {useState} from 'react'
import {Cat, Rabbit, Bird, Dog, Panda, Check, Pencil, LogOut, ShieldCheck, Target, CalendarDays, Trophy, Star, BookOpen, Flame, Sparkles, GraduationCap, Medal, Bookmark, Play, ChartColumn, LockKeyhole} from 'lucide-react'
const pets=[null,Cat,Rabbit,Bird,Dog,Panda]
const bg=['#ffe796','#e5d6ff','#ffd5e4','#bce7ff','#ffcd98','#b2edcd']
const labels=['Лис|Түлкі','Кот|Мысық','Кролик|Қоян','Птица|Құс','Собака|Ит','Панда']
export function Pet({id=0}){
 const Animal=pets[id]
 return <span className="pet" style={{background:bg[id]||bg[0]}}>{Animal?<Animal strokeWidth={1.8} fill="#fffcf1"/>:<img src="/fox.svg" alt=""/>}</span>
}
const grades=['9','10','11','12','grad','other']
const gradeLabel=g=>g==='grad'?'Выпускник|Түлек':g==='other'?'Самоподготовка|Өз бетімше дайындық':g+' класс|'+g+'-сынып'
function Form({l,me={},save,cancel,register,busy}){
 const [avatar,setAvatar]=useState(me.avatar??0),[goal,setGoal]=useState(me.goal??85)
 return <form className="studentForm" onSubmit={e=>{e.preventDefault();save({...Object.fromEntries(new FormData(e.currentTarget)),avatar,goal})}}>
 <fieldset><legend>{l('Выбери аватар|Аватар таңда')}</legend>
 <div className="pets">{pets.map((_,i)=><button type="button" key={i} aria-pressed={avatar===i} aria-label={l(labels[i])} onClick={()=>setAvatar(i)}><Pet id={i}/>{avatar===i&&<Check/>}</button>)}</div></fieldset>
 <label>{l('Имя в профиле|Профильдегі есім')}<input name="name" autoComplete="nickname" placeholder={l('Например, Диас|Мысалы, Диас')} maxLength="35" required pattern=".*\S.*" defaultValue={me.name||''}/></label>
 <div className="fields"><label>{l('Класс|Сынып')}<select name="grade" defaultValue={me.grade||'11'}>{grades.map(g=><option value={g} key={g}>{l(gradeLabel(g))}</option>)}</select></label>
 <label>{l('Дата ЕНТ|ҰБТ күні')}<input type="date" name="exam" defaultValue={me.exam||''}/></label></div>
 <label className="slider">{l('Цель по точности|Дәлдік мақсаты')} <b>{goal}%</b><input type="range" min={1} max={100} value={goal} onChange={e=>setGoal(+e.target.value)}/></label>
 <div className="row"><button className="cta grow" disabled={busy}><Check/>{l(register?'Зарегистрироваться|Тіркелу':'Сохранить изменения|Өзгерістерді сақтау')}</button>{cancel&&<button type="button" onClick={cancel}>{l('Отмена|Бас тарту')}</button>}</div>
 </form>
}
export function Welcome({l,d,api,lang,busy,error}){
 return <div className="welcome">
 <div className="welcomeTop"><div className="brand row"><img src="/fox.svg" alt=""/>UNTify AI</div>{lang}</div>
 <div className="entry">
 <section className="poster"><Sparkles className="spark" fill="#fff" size={46}/><h1>{l('Твой путь к ЕНТ|ҰБТ-ға дайындық')}<br/>{l('начинается здесь|осы жерден басталады')}</h1><p>{l('Выбирай темы, тренируйся и следи за своим прогрессом вместе с Лисом.|Тақырып таңда, жаттық және Түлкімен бірге жетістігіңді бақыла.')}</p><img src="/fox.png" alt=""/></section>
 <section className="entryright">
 <h2>{l('Создай свой профиль|Өз профиліңді жаса')}</h2>
 <p className="muted">{l('Имя будет видно в рейтинге.|Атың рейтингте көрсетіледі.')}</p>
 <Form register busy={busy} l={l} save={item=>api('register',item)}/>
 <button className="exit" onClick={logout}>{l('Сменить аккаунт|Аккаунтты ауыстыру')}</button>
 {error&&<p className="bad">{l(error)}</p>}
 </section></div></div>
}
export function Profile({l,me,api,busy,history,log,progress,correct,faves,days,go,notify}){
 const [editing,setEditing]=useState(false)
 const dates=new Set(history.map(x=>new Date(x.time).toLocaleDateString('sv-SE')))
 let streak=0,date=new Date()
 if(!dates.has(date.toLocaleDateString('sv-SE')))date.setDate(date.getDate()-1)
 while(dates.has(date.toLocaleDateString('sv-SE'))){streak++;date.setDate(date.getDate()-1)}
 const top=Math.max(0,...history.map(h=>Math.round(100*h.score/h.total)))
 const metrics=[[BookOpen,history.length,'Тесты|Тесттер',3],[Check,correct(log),'Верных ответов|Дұрыс жауаптар',3],[Flame,streak,'Дней подряд|Қатарынан күн',4],[Bookmark,faves.length,'В избранном|Таңдаулыда',6]]
 const badges=[[Star,'Первый шаг|Алғашқы қадам','Заверши первый тест|Алғашқы тестті аяқта',history.length>0],[Medal,'Знаток|Білгір','25 верных ответов|25 дұрыс жауап',correct(log)>=25],[Flame,'В ритме|Қарқында','3 дня подряд|3 күн қатарынан',streak>=3],[Trophy,'Без ошибок|Қатесіз','100% в тесте от 5 вопросов|Кемі 5 сұрақтан тұратын тестте 100%',history.some(h=>h.score===h.total&&h.total>=5)]]
 return <div className="profile">
 <section className="identity"><Pet id={me.avatar}/><div className="grow"><h2>{me.name}</h2><div className="row wrap"><GraduationCap/>{l(gradeLabel(me.grade||'other'))} <span className="tag">{l({student:'Ученик|Оқушы',teacher:'Учитель|Мұғалім',admin:'Администратор|Әкімші'}[me.role])}</span></div></div>
 <button className="yellow" onClick={()=>{notify('');setEditing(!editing)}}><Pencil size={18}/>{l(editing?'Закрыть|Жабу':'Изменить профиль|Профильді өзгерту')}</button></section>
 {editing&&<section className="panel editor"><Form l={l} me={me} busy={busy} cancel={()=>setEditing(false)} save={async item=>{if(await api('profile',item)){setEditing(false);notify('Профиль сохранён|Профиль сақталды');window.scrollTo(0,0)}}}/></section>}
 <div className="metrics">{metrics.map(([Icon,n,label,link],i)=><button key={i} onClick={()=>go(link)}><Icon/><strong>{n}</strong><small>{l(label)}</small></button>)}</div>
 <div className="profileGrid"><section className="panel"><div className="row"><Target/><h2>{l('Моя цель|Мақсатым')}</h2></div>
 <div className="row"><strong className="grow">{progress(log)}%</strong><b>{l('Цель|Мақсат')} · {me.goal}%</b></div><progress value={progress(log)} max={me.goal}/>
 <p>{l('Лучший тест|Үздік тест')} · {history.length?top+'%':'—'}</p><hr/>
 <div className="row"><CalendarDays/><b>{l('Дата ЕНТ|ҰБТ күні')}</b></div>
 {me.exam?<p>{me.exam.split('-').reverse().join('.')} · {l('Осталось дней|Қалған күн')} — {days}</p>:<button onClick={()=>{setEditing(true);window.scrollTo(0,0)}}>{l('Указать дату|Күнді белгілеу')}</button>}
 </section>
 <section className="panel"><div className="row"><Trophy fill="#ffda56"/><h2 className="grow">{l('Достижения|Жетістіктер')}</h2><b>{badges.filter(b=>b[3]).length}/4</b></div>
 {badges.map(([Icon,name,hint,on],j)=><div key={j} className={'badge row '+(on?'earned':'')}><Icon/><div className="grow"><b>{l(name)}</b><small>{l(hint)}</small></div>{on?<Check/>:<LockKeyhole/>}</div>)}</section></div>
 <div className="row wrap footer"><small className="grow">{l('Статистика по последним 50 тестам|Соңғы 50 тест статистикасы')}</small><button className="exit" onClick={logout}><LogOut size={18}/>{l('Выйти из аккаунта|Аккаунттан шығу')}</button></div></div>
}
