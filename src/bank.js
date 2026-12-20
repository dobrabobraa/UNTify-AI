// Every text is 'Russian|Kazakh|English'. A text without '|' is the same in every language.
export const titles=['Математика|Математика|Mathematics','Информатика|Информатика|Computer Science','История Казахстана|Қазақстан тарихы|History of Kazakhstan','Физика|Физика|Physics','География|География|Geography']
export const bank=[]
function add(s,t,q,a,e){
let id='q'+bank.length, i=(bank.length*7+Math.floor(bank.length/3))%4
let opts=a.map(String);opts.splice(i,0,opts.shift())
bank.push({id,s,t,q,opts,i,e})}
// Same text in Russian and Kazakh, different in English
const two=(ru,en)=>ru+'|'+ru+'|'+en
const unit=(ru,en)=>n=>two(n+' '+ru,n+' '+en)
for(let x=2;x<=11;x++){
let a=x+1,b=x+3
add(0,'Уравнения|Теңдеулер|Equations',a+'x + '+b+' = '+(a*x+b)+'.  x = ?',[x,a,x+2,x-1],a+'x = '+(a*x+b)+' − '+b+' = '+a*x+'.  x = '+a*x+' / '+a+' = '+x)
add(0,'Проценты|Пайыздар|Percentages',x*5+'% × '+a*20+' = ?',[x*a,x*a+5,x*a-2,x*a*2],x*5+' / 100 × '+a*20+' = '+x*a)
add(0,two('Геометрия','Geometry'),'Площадь прямоугольника '+x+' × '+b+' см?|Тіктөртбұрыштың ауданы '+x+' × '+b+' см болса неге тең?|Area of a rectangle '+x+' × '+b+' cm?',[x*b,x*b+1,x*b-1,x+b].map(unit('см²','cm²')),two('S = a × b = '+x+' × '+b+' = '+x*b+' см²','S = a × b = '+x+' × '+b+' = '+x*b+' cm²'))
add(1,'Системы счисления|Санау жүйелері|Number systems',(x+9).toString(2)+'₂ = ?₁₀',[x+9,x+8,x+10,2*x+12],Array.from((x+9).toString(2)).reverse().map((v,j)=>+v*2**j).reverse().join(' + ')+' = '+(x+9))
add(1,'Python','Python • print('+ (x*3+1)+' % 3 + '+x+')',[a,x,b,x-1],(x*3+1)+' % 3 = 1.  1 + '+x+' = '+a)
add(1,'Информация|Ақпарат|Information',two(x+' КБ = ? байт (1 КБ = 1024 байт)',x+' KB = ? bytes (1 KB = 1024 bytes)'),[1024*x,x*1000,x*8,x*512],two(x+' × 1024 = '+x*1024+' байт',x+' × 1024 = '+x*1024+' bytes'))
add(3,two('Механика','Mechanics'),two('m = '+a+' кг, a = '+x+' м/с². F = ?','m = '+a+' kg, a = '+x+' m/s². F = ?'),[a*x,a*x+1,a*x-1,a*x*2].map(unit('Н','N')),two('F = ma = '+a+' × '+x+' = '+a*x+' Н','F = ma = '+a+' × '+x+' = '+a*x+' N'))
add(3,'Электричество|Электр тогы|Electricity',two('U = '+x*b+' В, R = '+b+' Ом. I = ?','U = '+x*b+' V, R = '+b+' Ω. I = ?'),[x,b,x+1,x-1].map(unit('А','A')),two('I = U / R = '+x*b+' / '+b+' = '+x+' А','I = U / R = '+x*b+' / '+b+' = '+x+' A'))
add(3,'Скорость|Жылдамдық|Speed',two('s = '+x*60+' м, t = 60 с. v = ?','s = '+x*60+' m, t = 60 s. v = ?'),[x,x+2,x+3,x*10].map(unit('м/с','m/s')),two('v = s / t = '+x*60+' / 60 = '+x+' м/с','v = s / t = '+x*60+' / 60 = '+x+' m/s'))
add(4,two('Масштаб','Scale'),two('1 : '+x*100000+' • 3 см = ? км','1 : '+x*100000+' • 3 cm = ? km'),[3*x,x,30*x,3*x+1],two('3 × '+x*100000+' см = '+3*x+' км','3 × '+x*100000+' cm = '+3*x+' km'))
}
;[
['Независимость Казахстана|Қазақстан тәуелсіздігі|Independence of Kazakhstan',1991],
['Принятие действующей Конституции РК|Қазіргі ҚР Конституциясының қабылдануы|Adoption of the current Constitution of Kazakhstan',1995],
['Введение тенге|Теңгенің енгізілуі|Introduction of the tenge',1993],
['Закрытие Семипалатинского полигона|Семей полигонының жабылуы|Closure of the Semipalatinsk test site',1991],
['Вступление Казахстана в ООН|Қазақстанның БҰҰ-ға кіруі|Kazakhstan joins the UN',1992],
['Перенос столицы в Акмолу|Астананың Ақмолаға көшірілуі|Capital moved to Akmola',1997],
['Декабрьские события в Алматы|Алматыдағы Желтоқсан оқиғасы|December events in Almaty',1986],
['Первый полёт человека в космос с Байконура|Байқоңырдан адамның ғарышқа алғаш ұшуы|First human spaceflight from Baikonur',1961],
['Начало освоения целины в СССР|КСРО-да тың игерудің басталуы|Start of the Virgin Lands campaign in the USSR',1954],
['Образование Казахской ССР|Қазақ КСР-інің құрылуы|Formation of the Kazakh SSR',1936]
].forEach(([v,n])=>add(2,n>1990?'Независимость|Тәуелсіздік|Independence':'XX век|XX ғасыр|20th century',v.split('|').map((z,k)=>z+[' • в каком году?',' • қай жылы?',' • in what year?'][k]).join('|'),[n,n-2,n+1,n+3],v.split('|').map(z=>z+' — '+n).join('|')))
const capitals={Астана:'Astana',Париж:'Paris',Рим:'Rome',Берлин:'Berlin',Мадрид:'Madrid',Оттава:'Ottawa',Лиссабон:'Lisbon',Вена:'Vienna',Варшава:'Warsaw',Анкара:'Ankara'}
;[['Қазақстан','Астана','Kazakhstan'],['Франция','Париж','France'],['Италия','Рим','Italy'],['Германия','Берлин','Germany'],['Испания','Мадрид','Spain'],['Канада','Оттава','Canada'],['Португалия','Лиссабон','Portugal'],['Австрия','Вена','Austria'],['Польша','Варшава','Poland'],['Түркия','Анкара','Türkiye']].forEach(([c,n,en])=>{let r=c.replace('Қазақстан','Казахстан').replace('Түркия','Турция');add(4,'Столицы|Астаналар|Capitals',r+' • столица?|'+c+' • астанасы?|What is the capital of '+en+'?',[n,...['Рим','Париж','Берлин','Вена'].filter(z=>z!=n).slice(0,3)].map(z=>two(z,capitals[z])),r+' — '+n+'|'+c+' — '+n+'|'+en+' — '+capitals[n])})
// Extra practice groups are appended so existing question IDs remain stable.
for(let n=2;n<=6;n++){
 const nums=v=>[v,v+1,v+2,v-1]
 add(0,'Арифметическая прогрессия|Арифметикалық прогрессия|Arithmetic progression','a₁ = '+n+', d = 3.  a₆ = ?',nums(n+15),'a₆ = a₁ + 5d = '+n+' + 5 × 3 = '+(n+15))
 add(0,'Степени|Дәрежелер|Powers','2ⁿ = '+2**n+'.  n = ?',nums(n),'2'.repeat(n).split('').join(' × ')+' = '+2**n+' ⇒ n = '+n)
 add(1,two('Логика','Logic'),'A = '+n+', B = '+(n+1)+'. (A < B) AND (B > 4) = ?',n>=4?['True','False','None','Error']:['False','True','None','Error'],'True AND '+(n>=4?'True = True':'False = False'))
 add(1,'Алгоритмы|Алгоритмдер|Algorithms','Python • len(range(0, '+2*n+', 2)) = ?',nums(n),'['+Array.from({length:n},(_,j)=>2*j).join(', ')+'] → '+n)
 add(3,'Работа и энергия|Жұмыс және энергия|Work and energy',two('m = '+n+' кг, h = 5 м, g = 10 м/с². Eₚ = ?','m = '+n+' kg, h = 5 m, g = 10 m/s². Eₚ = ?'),nums(n*50).map(unit('Дж','J')),two('Eₚ = mgh = '+n+' × 10 × 5 = '+n*50+' Дж','Eₚ = mgh = '+n+' × 10 × 5 = '+n*50+' J'))
 add(3,'Плотность|Тығыздық|Density',two('m = '+n*300+' г, V = 300 см³. ρ = ?','m = '+n*300+' g, V = 300 cm³. ρ = ?'),nums(n).map(unit('г/см³','g/cm³')),two('ρ = m / V = '+n*300+' / 300 = '+n+' г/см³','ρ = m / V = '+n*300+' / 300 = '+n+' g/cm³'))
 add(4,'Население|Халық|Population','Плотность населения • '+n*3000+' жителей, 300 км². Человек на км²?|Халық тығыздығы • '+n*3000+' тұрғын, 300 км². Бір км²-де қанша адам бар?|Population density • '+n*3000+' people, 300 km². People per km²?',nums(n*10),n*3000+' / 300 = '+n*10)
}
function quiz(s,t,options,lines){
 lines.forEach(([q,i,e])=>add(s,t,q,[options[i],...options.filter((_,j)=>j!==i).slice(0,3)],e))
}
quiz(4,'Океаны|Мұхиттар|Oceans',['Тихий|Тынық|Pacific','Атлантический|Атлант|Atlantic','Индийский|Үнді|Indian','Северный Ледовитый|Солтүстік Мұзды|Arctic'],[
 ['Самый большой океан?|Ең үлкен мұхит?|What is the largest ocean?',0,'Тихий океан занимает около трети поверхности Земли.|Тынық мұхит Жер бетінің шамамен үштен бірін алып жатыр.|The Pacific Ocean covers about a third of the Earth’s surface.'],
 ['В каком океане расположен Северный полюс?|Солтүстік полюс қай мұхитта?|Which ocean is the North Pole in?',3,'Северный Ледовитый океан окружает полюс.|Солтүстік Мұзды мұхит полюсті қоршайды.|The Arctic Ocean surrounds the pole.'],
 ['Какой океан разделяет Европу и Северную Америку?|Еуропа мен Солтүстік Американы қай мұхит бөліп тұр?|Which ocean separates Europe and North America?',1,'Между ними лежит Северная Атлантика.|Олардың арасында Солтүстік Атлант жатыр.|The North Atlantic lies between them.'],
 ['Какой океан омывает Индию с юга?|Үндістанның оңтүстігінде қай мұхит бар?|Which ocean lies south of India?',2,'Индостан выступает в Индийский океан.|Үндістан түбегі Үнді мұхитына сұғына орналасқан.|The Indian subcontinent juts into the Indian Ocean.'],
 ['В каком океане находится Марианская впадина?|Мариана шұңғымасы қай мұхитта?|Which ocean contains the Mariana Trench?',0,'В западной части Тихого океана.|Тынық мұхитының батыс бөлігінде.|It is in the western Pacific Ocean.']
])
quiz(4,'Материки|Материктер|Continents',['Евразия|Еуразия|Eurasia',two('Африка','Africa'),'Южная Америка|Оңтүстік Америка|South America','Австралия|Аустралия|Australia',two('Антарктида','Antarctica')],[
 ['Самый большой материк?|Ең үлкен материк?|What is the largest continent?',0,'Евразия включает Европу и Азию.|Еуразия Еуропа мен Азияны қамтиды.|Eurasia includes Europe and Asia.'],
 ['Где расположена Сахара?|Сахара қайда орналасқан?|Where is the Sahara?',1,'Сахара лежит на севере Африки.|Сахара Африканың солтүстігінде.|The Sahara lies in northern Africa.'],
 ['Где находятся Анды?|Анд таулары қайда?|Where are the Andes?',2,'Анды тянутся вдоль западного побережья Южной Америки.|Анд Оңтүстік Американың батыс жағалауында.|The Andes run along the west coast of South America.'],
 ['Самый маленький материк?|Ең кіші материк?|What is the smallest continent?',3,'Площадь Австралии около 7,7 млн км².|Аустралияның ауданы шамамен 7,7 млн км².|Australia covers about 7.7 million km².'],
 ['Самый холодный материк?|Ең суық материк?|What is the coldest continent?',4,'Южный полюс находится в Антарктиде.|Оңтүстік полюс Антарктидада.|The South Pole is in Antarctica.']
])
quiz(2,'Казахское ханство|Қазақ хандығы|Kazakh Khanate',['Керей и Жанибек|Керей мен Жәнібек|Kerey and Janibek','Тауке|Тәуке|Tauke','Касым|Қасым|Kasym','Есим|Есім|Yesim',two('Абылай','Ablai')],[
 ['Основатели Казахского ханства?|Қазақ хандығының негізін қалағандар?|Who founded the Kazakh Khanate?',0,'Керей и Жанибек переселились в Жетысу.|Керей мен Жәнібек Жетісуға көшті.|Kerey and Janibek moved to Zhetysu.'],
 ['С кем связан свод законов «Жеті жарғы»?|«Жеті жарғы» қай ханмен байланысты?|Which khan is linked to the law code “Zheti Zhargy”?',1,'Свод составлен при Тауке-хане.|Тәуке хан тұсында жасалды.|The code was compiled under Tauke Khan.'],
 ['Чей свод законов называли «Қасқа жол»?|«Қасқа жол» кімнің заңдар жинағы?|Whose law code was called “Kaska Zhol”?',2,two('«Қасым ханның қасқа жолы».','“The bright road of Kasym Khan”.')],
 ['С чьим именем связан «Ескі жол»?|«Ескі жол» кімнің есімімен байланысты?|Whose name is linked to “Eski Zhol”?',3,two('«Есім ханның ескі жолы».','“The old road of Yesim Khan”.')],
 ['Кто был избран ханом в 1771 году?|1771 жылы кім хан болып сайланды?|Who was elected khan in 1771?',4,'Абылай был избран в Туркестане.|Абылай Түркістанда сайланды.|Ablai was elected in Turkestan.']
])
quiz(2,'Культура и литература|Мәдениет және әдебиет|Culture and literature',[two('Абай','Abai'),'Мухтар Ауэзов|Мұхтар Әуезов|Mukhtar Auezov','Курмангазы|Құрманғазы|Kurmangazy','Ибрай Алтынсарин|Ыбырай Алтынсарин|Ibrai Altynsarin','Шокан Уалиханов|Шоқан Уәлиханов|Shokan Ualikhanov'],[
 ['Автор «Слов назидания»?|«Қара сөздердің» авторы?|Who wrote the “Words of Edification”?',0,'Абай оставил 45 слов назидания.|Абай 45 қара сөз жазды.|Abai wrote 45 Words of Edification.'],
 ['Автор романа «Путь Абая»?|«Абай жолы» романының авторы?|Who wrote the novel “The Path of Abai”?',1,'Роман-эпопея Мухтара Ауэзова.|Мұхтар Әуезовтің роман-эпопеясы.|It is an epic novel by Mukhtar Auezov.'],
 ['Кто создал кюй «Сарыарқа»?|«Сарыарқа» күйін кім шығарды?|Who composed the kui “Saryarka”?',2,'«Сарыарқа» — кюй Курмангазы.|«Сарыарқа» — Құрманғазының күйі.|“Saryarka” is a kui by Kurmangazy.'],
 ['Кто открыл школу в Тургае в 1864 году?|1864 жылы Торғайда мектеп ашқан кім?|Who opened a school in Turgai in 1864?',3,'Ибрай Алтынсарин был педагогом и просветителем.|Ыбырай Алтынсарин ұстаз әрі ағартушы болған.|Ibrai Altynsarin was a teacher and educator.'],
 ['Кто исследовал Кашгарию в 1858–1859 годах?|1858–1859 жылдары Қашғарияны кім зерттеді?|Who explored Kashgaria in 1858–1859?',4,'Шокан Уалиханов описал этот регион.|Шоқан Уәлиханов осы аймақты сипаттады.|Shokan Ualikhanov described this region.']
])
quiz(2,'Археология|Археология|Archaeology',['Иссык|Есік|Issyk',two('Ботай','Botai'),'Тамгалы|Таңбалы|Tamgaly','Отырар|Отырар|Otrar','Туркестан|Түркістан|Turkestan'],[
 ['Где в 1969 году нашли Золотого человека?|1969 жылы Алтын адам қайдан табылды?|Where was the Golden Man found in 1969?',0,'В кургане Иссык в Жетысу.|Жетісудағы Есік қорғанынан.|In the Issyk burial mound in Zhetysu.'],
 ['Какое поселение известно следами раннего коневодства?|Ертедегі жылқы шаруашылығымен танымал қоныс?|Which settlement is known for traces of early horse breeding?',1,'Ботай находится в Северном Казахстане.|Ботай Солтүстік Қазақстанда орналасқан.|Botai is in Northern Kazakhstan.'],
 ['Где находятся знаменитые петроглифы с солнцеголовыми фигурами?|Күнбасты бейнелері бар әйгілі петроглифтер қайда?|Where are the famous petroglyphs of sun-headed figures?',2,'В урочище Тамгалы.|Таңбалы шатқалында.|In the Tamgaly gorge.'],
 ['Какой город также назывался Фараб?|Фараб деп те аталған қала?|Which city was also called Farab?',3,'Фараб — историческое название Отырара.|Фараб — Отырардың тарихи атауы.|Farab is the historical name of Otrar.'],
 ['Где находится мавзолей Ходжи Ахмеда Ясави?|Қожа Ахмет Ясауи кесенесі қайда?|Where is the Mausoleum of Khoja Ahmed Yasawi?',4,'В городе Туркестан.|Түркістан қаласында.|In the city of Turkestan.']
])
