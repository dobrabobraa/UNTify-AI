import {studyNote} from './lessons.js'
import {nearest,plan} from './tutor.js'
import {titles} from './bank.js'
export const loco=(lang,s)=>String(s??'').split('|')[lang]||String(s??'').split('|')[0]
export function buildTurn({input,exact,lang,bank,log,goal,previous=[]}){
 const L=s=>loco(lang,s)
 const advice=!exact&&/(?:^|\s)(?:план(?:а|у|ом|ы)?(?![а-яё])|подготовк|посоветуй|рекомендац|прогресс|мои ошибки|повторить|статистик|результат|жоспар|ұсыныс|қателерім|үлгерім|қайтала|дайынд|нәтиже)/i.test(input)||!exact&&/\b(?:study plan|plan|recommend\w*|advice|progress|my mistakes|review|revise|statistics|stats|results?|prepare|preparation)\b/i.test(input)
 const recent=plan(bank,log).filter(t=>t.n).sort((a,b)=>b.risk-a.risk)
 const data=recent.slice(0,4).map(t=>{
   const s=t.items[0].s
   const past=log.filter(x=>x.s===s&&x.t===t.t).slice(0,12)
   return {topic:L(t.t),subject:L(titles[s]),correct:past.filter(x=>x.ans===x.i).length,total:past.length}
 })
 const summary=data.map(t=>t.subject+' · '+t.topic+' — '+t.correct+'/'+t.total).join('\n')
 const follow=/а если|а как|ещё пример|еще пример|не понял|почему|проще|подробнее|по другому|ещё раз|почему так|тағы|түсінбедім|оңайырақ|what if|another example|one more example|don'?t understand|don'?t get|\bwhy\b|simpler|more detail|explain again|once more/i.test(input)
 const same=bank.find(q=>L(q.q)===input)
 const tokens=input.toLowerCase().split(/[^\p{L}\d]+/u).filter(w=>w.length>=4).map(w=>w.slice(0,4))
 const candidates=bank.filter(x=>tokens.some(t=>(x.q+' '+x.t+' '+titles[x.s]).toLowerCase().includes(t)))
 const ref=advice?recent[0]?.items[0]:exact||same||(follow?previous.at(-1)?.x:null)||nearest(input,candidates.map(x=>({text:x.t+' '+x.q+' '+titles[x.s],x})))?.x
 const sample=ref&&{subject:L(titles[ref.s]),topic:L(ref.t),question:L(ref.q),answer:L(ref.opts[ref.i]),explanation:L(ref.e)}
 if(sample&&ref.ans!=null)sample.selected=L(ref.opts[ref.ans]||'Пропущено|Өткізілді|Skipped')
 const stats=log.length?Math.round(100*log.filter(x=>x.ans===x.i).length/log.length):0
 let backup
 if(advice){
  backup=data.length?[L('Точность|Дәлдік|Accuracy')+' '+stats+'% · '+L('Цель|Мақсат|Goal')+' '+goal+'%',summary,
  data[0].correct<data[0].total?L('Начни с темы «|Алдымен «|Start with “')+data[0].topic+L('». Разбери ошибки и реши ещё 5 заданий. Завтра проверь себя без подсказок.|» тақырыбын қайтала. Қателерді талдап, тағы 5 тапсырма орында. Ертең өзіңді тексер.|”. Review your mistakes and solve 5 more tasks. Tomorrow, test yourself without hints.'):L('Ошибок в последних ответах нет. Перейди к новой теме.|Соңғы жауаптарда қате жоқ. Жаңа тақырыпқа көш.|No mistakes in your recent answers. Move on to a new topic.')].join('\n\n'):
   L('Пройди первый смешанный тест. Тогда я смогу подобрать темы по твоим ошибкам.|Бірінші аралас тестті тапсыр. Сонда қателерің бойынша тақырыптарды таңдай аламын.|Take your first mixed test. Then I can pick topics based on your mistakes.')
 }else backup=sample?[(exact||same?'':L('Похожее задание · |Ұқсас тапсырма · |Similar task · '))+sample.topic,sample.question,
 sample.selected?L('Твой ответ · |Жауабың · |Your answer · ')+sample.selected:null,L('Верно · |Дұрыс · |Correct · ')+sample.answer,sample.explanation].filter(Boolean).join('\n'):
 L('Нет совпадений в базе. Выбери тему или уточни вопрос.|Қорда сәйкес тапсырма жоқ. Тақырып таңда немесе сұрақты нақтыла.|No match in the bank. Choose a topic or rephrase your question.')
 const note=!exact&&!advice&&!same&&studyNote(input,lang)
 if(note)backup=note
 const instruction=advice?L('Предложи конкретный план на сегодня и завтра на основе статистики. Не считай незнакомые темы ошибками. Если тестов нет, предложи диагностику.|Статистика бойынша бүгін мен ертеңге жоспар құр. Тест болмаса, бастапқы тестті ұсын.|Suggest a concrete plan for today and tomorrow based on the statistics. Do not count unseen topics as mistakes. If there are no tests yet, suggest a diagnostic test.'):
 exact?L('Разбери именно это задание. Объясни, почему выбранный ответ верен или где ошибка. Используй проверенное решение.|Осы тапсырманы талда. Таңдалған жауаптың дұрыстығын немесе қатесін түсіндір. Берілген шешімді пайдалан.|Analyse exactly this task. Explain why the chosen answer is right or where the mistake is. Use the verified solution.'):
 L('Ответь именно на вопрос ученика. Пример из базы используй только если он подходит. Не подменяй числа.|Оқушы сұрағына жауап бер. Мысал сәйкес келсе ғана қолдан. Сандарды өзгертпе.|Answer exactly the student’s question. Use the bank example only if it fits. Do not change the numbers.')
 const context=advice?{accuracy:log.length?stats:null,goal,topics:data}:exact||same||follow?sample:undefined
 const reference=note|| (context?JSON.stringify(context).slice(0,1000):'')
 const task=instruction+'\n'+(reference?L('Справка, используй только по теме вопроса|Сұраққа сәйкес деректер|Reference, use only if relevant to the question')+' — '+reference+'\n':'')+L('Вопрос|Сұрақ|Question')+' — '+input.slice(0,500)
 const history=previous.filter(t=>t.reply).slice(-3).flatMap(t=>[t.input.slice(0,500),t.reply.slice(0,1100)])
 return {input,advice,backup,note,x:note?null:ref,payload:{lang:[0,1,2].includes(lang)?lang:0,task:task.slice(0,2400),history}}
}
