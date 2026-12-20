import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
const App=React.lazy(()=>import('./page'))
import {client} from './client'
import './globals.css'
import {LANGS,saveLang,savedLang,nextLang} from './lang'
saveLang(savedLang())
const startRecovery=location.hash.includes('type=recovery')||location.search.includes('reset=1')
function Root(){
 const [guest,G]=useState(false)
 const [session,S]=useState(undefined),[reset,R]=useState(startRecovery),[mode,M]=useState('login'),[k,K]=useState(savedLang),[msg,N]=useState(''),[busy,B]=useState(false)
 useEffect(()=>{
 if(!client)return
 const {data}=client.auth.onAuthStateChange((event,s)=>{
 if(event==='PASSWORD_RECOVERY')R(true)
 if(event==='SIGNED_OUT'){R(false);N('');M('login')}
 S(s)
 })
 return ()=>data.subscription.unsubscribe()
 },[])
 const l=v=>v.split('|')[k]||v.split('|')[0]
 if(!client)return <center style={{paddingTop:'18vh'}}><img width="90" src="/fox.svg"/><h1>UNTify AI</h1><p>{l('Подключи Supabase по инструкции в README.md|README.md нұсқаулығы бойынша Supabase қосыңыз|Connect Supabase as described in README.md')}</p></center>
 if(session===undefined)return <center style={{paddingTop:'18vh'}}>UNTify AI …</center>
 if((session&&!reset)||(guest&&!session))return <React.Suspense fallback={<center>UNTify AI …</center>}><App guest={!session} key={session?.user.id||"guest"}/></React.Suspense>
 const changing=reset&&session
 const title=changing?'Новый пароль|Жаңа құпиясөз|New password':mode==='signup'?'Регистрация|Тіркелу|Sign up':mode==='forgot'?'Сброс пароля|Құпиясөзді қалпына келтіру|Reset password':'Вход|Кіру|Log in'
 async function submit(e){
 e.preventDefault()
 const {email,password}=Object.fromEntries(new FormData(e.currentTarget))
 const origin=location.origin+'/'
 B(true);N('')
 try{
 let response
 if(changing)response=await client.auth.updateUser({password})
 else if(mode==='signup')response=await client.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:origin}})
 else if(mode==='forgot')response=await client.auth.resetPasswordForEmail(email.trim(),{redirectTo:origin+'?reset=1'})
 else response=await client.auth.signInWithPassword({email:email.trim(),password})
 if(response.error)throw response.error
 if(changing){history.replaceState(null,'','/');R(false)}
 else if(mode!=='login'&&!response.data.session)N('Проверь почту и перейди по ссылке из письма.|Поштаңды тексеріп, хаттағы сілтемені аш.|Check your inbox and open the link in the email.')
 }catch(e){if(e.status===429)N('Лимит писем исчерпан. Попробуй позже.|Хат жіберу шегіне жеттің. Кейін қайтала.|Email limit reached. Try again later.')
 else if(e.code==='email_not_confirmed')N('Подтверди адрес по ссылке в письме.|Поштаңды хаттағы сілтеме арқылы раста.|Confirm your address with the link in the email.')
 else if(e.code==='email_address_not_authorized'||e.code==='unexpected_failure')N('Не удалось отправить письмо. Проверь адрес или попробуй гостевой режим.|Хат жіберілмеді. Мекенжайды тексер немесе қонақ режимін таңда.|Could not send the email. Check the address or try guest mode.')
 else N('Проверь почту и пароль или повтори попытку позже.|Пошта мен құпиясөзді тексер немесе кейінірек қайтала.|Check your email and password or try again later.')}
 finally{B(false)}
 }
 return <div className="welcome"><div className="welcomeTop"><div className="brand row"><img src="/fox.svg"/>UNTify AI</div><button className="lang" onClick={()=>{const n=nextLang(k);K(n);saveLang(n)}}>{LANGS[k]}</button></div>
 <div className="entry"><section className="poster"><h1>{l('Твой путь к ЕНТ начинается здесь|ҰБТ-ға дайындық осы жерден басталады|Your path to the UNT starts here')}</h1><p>{l('Выбирай темы и следи за прогрессом вместе с Лисом.|Тақырып таңда және Түлкімен бірге жетістігіңді бақыла.|Pick topics and track your progress with the Fox.')}</p><img src="/fox.png"/></section>
 <section className="entryright">{!changing&&<div className="tabs">{['login','signup'].map((t,i)=><button disabled={busy} key={t} aria-pressed={mode===t} onClick={()=>{M(t);N('');R(false);history.replaceState(null,'','/')}}>{l(i?'Регистрация|Тіркелу|Sign up':'Вход|Кіру|Log in')}</button>)}</div>}
 <h2>{l(title)}</h2><form key={mode} onSubmit={submit}>
 {!changing&&<label>{l('Почта|Электрондық пошта|Email')}<input type="email" required name="email" autoComplete="email" placeholder="name@example.com"/></label>}
 {(changing||mode!=='forgot')&&<label>{l('Пароль|Құпиясөз|Password')}<input type="password" required minLength={mode==='login'&&!changing?1:8} name="password" autoComplete={mode==='login'&&!changing?'current-password':'new-password'} placeholder={l('Минимум 8 символов|Кемінде 8 таңба|At least 8 characters')}/></label>}
 <button className="cta wide" disabled={busy}>{busy?'…':l(changing?'Сохранить|Сақтау|Save':mode==='forgot'?'Отправить ссылку|Сілтемені жіберу|Send link':mode==='login'?'Войти|Кіру|Log in':'Создать аккаунт|Аккаунт ашу|Create account')}</button></form>
 {!changing&&mode==='login'&&<button style={{marginTop:16}} onClick={()=>{M('forgot');N('')}}>{l('Забыли пароль?|Құпиясөзді ұмыттыңыз ба?|Forgot password?')}</button>}
 {!changing&&mode==='login'&&<button disabled={busy} className="yellow wide" onClick={()=>G(true)}>{l('Попробовать без регистрации|Тіркелмей көру|Try without signing up')}</button>}<p role="status">{l(msg)}</p></section></div></div>
}
createRoot(document.getElementById('root')).render(<Root/>)
