const $=id=>document.getElementById(id), input=$('date'), dialog=document.querySelector('dialog')
const titles=['Визуальный код','Реализация','Магнетизм','Теневая сторона','Письмо от Морозовой']
const sum=n=>[...String(n)].reduce((a,b)=>a+Number(b),0)
const reduce=n=>n>22?reduce(sum(n)):n
let code=[],seen=new Set(),complete=false,example=false
function render(){
 const [d,m,y]=input.value.split(' / ')
 const valid= d?.length===2 && +d>=1 && +d<=31
 const month=m?.length===2 && +m>=1 && +m<=12
 const birth=new Date(+y,+m-1,+d)
 complete=!!(valid&&month&&y?.length===4&&+y>=1000&&birth.getDate()===+d&&birth<=new Date())
 const a=valid?reduce(+d):0,b=month?+m:0,c=complete?reduce(sum(y)):0,t=reduce(a+b+c)
 code=[a,b,c,t,reduce(a+b+c+t)]
 const full=y?.length===4
 $('hint').textContent=complete?(example?'Пример · ':'')+'Нажми на сферу для расшифровки':full?'Проверь дату рождения':input.value?'Продолжи ввод даты':'Дата остаётся на твоём устройстве'
 const math=[a?(+d>22?d.split('').join(' + '):d):'День',b?m:'Месяц',c?y.split('').join('+')+(sum(y)>22?' → '+sum(y):''):'Год']
 $('balls').innerHTML=titles.slice(0,3).map((name,i)=>'<button class="ball" data-id="'+i+'"><small>'+math[i]+'</small><span class="orb">'+(code[i]||'✧')+'<em></em></span>'+name+'</button>').join('')
 const count=[0,1,2].filter(i=>seen.has(i)).length
 $('next').textContent=!complete?'Посмотреть пример':count<3?'Открыть следующую сферу · '+(count+1)+'/3':!seen.has(3)?'✦　Открыть карту Таро':'✉　Послание от Морозовой'
 $('actions').hidden=!seen.has(4)
}
function change(){
 personalStarted=false;cardOpened=false
 const digits=input.value.replace(/\D/g,'').slice(0,8)
 input.value=[digits.slice(0,2),digits.slice(2,4),digits.slice(4)].filter(Boolean).join(' / ')
 seen.clear();example=false;$('notice').textContent='';render()
}
input.oninput=change
input.onfocus=()=>{if(example)input.select()}
$('clear').onclick=()=>{input.value='';change();input.focus()}
function content(i){
 const [name,style,palette,niche,skill,client,pitch,risk,task,letter]=profiles[code[i]-1]
 return [
 '<b>Цвет и композиция</b>'+style+'.<div class="palette">'+palette.split(' ').map(x=>'<span style="--c:#'+x+'">#'+x+'</span>').join('')+'</div><b>Попробуй</b>Собери обложку из двух оттенков палитры. Третий оставь для одной важной детали.',
 '<b>Присмотрись к направлениям</b>'+niche+'.<b>Навык, который стоит усилить</b>Учись '+skill+'. Проверь это на одном небольшом заказе.',
 '<b>Твой возможный клиент</b>Тот, кто '+client+'.<b>Как привлечь внимание</b>'+pitch+'.<b>Что может оттолкнуть</b>'+risk+'.',
 reading()+'<b>Персональный антитренд</b>'+risk+'.<b>Как подчеркнуть индивидуальность</b>'+task+'.<b>Усиль свой почерк</b>Попробуй '+skill+'.',
 '<p>В новом 2027 году…</p><p>'+letter+'</p><p>'+profiles[code[2]-1][6]+'. Возможно, именно с этого начнётся знакомство с твоим следующим клиентом.</p><p>С теплом,<br>Морозова</p>'
 ][i]
}
function show(html){
 document.querySelector('article').innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function openSphere(i){
 if(!complete){input.focus();$('hint').textContent='Введи полную дату или открой пример';return}
 if(!example&&!personalStarted){track('start');personalStarted=true}
 if(i===3&&!cardOpened){track(example?'demo_card':'card');cardOpened=true}
 if(i!==3)seen.add(i)
 render()
 show((i===3?tarotCard():i<4?'<div class="ball '+(i===3?'shadow':'')+'" style="width:100%;--h:'+ [0,152,320,240][i]+'deg"><div class="orb">'+code[i]+'</div></div>':'✧')+'<h2>'+titles[i]+'</h2>'+(i===3?'':profiles[code[i]-1][0])+(i===4?' · '+code[i]:'')+'<div>'+content(i)+(i===4?writeLink:'')+'</div><br><button id="go">'+(i===3?'Далее':i===4?'К результатам':$('next').textContent)+'</button>')
 if(i===3)attachDownload('go')
 $('go').onclick=()=>i===3?turnCard():i===4?dialog.close():advance()
}
function advance(){
 if(!complete){input.value='24081995';change();example=true;track('demo');render();return}
 const i=[0,1,2,3].find(n=>!seen.has(n))
 if(i!==undefined)return openSphere(i)
 show('<h2>Твоё послание от Морозовой</h2><p style="text-align:center">Нажми на печать, чтобы открыть письмо</p><button class="seal" aria-label="Открыть письмо">М</button>')
 document.querySelector('.seal').onclick=()=>openSphere(4)
}
$('balls').onclick=e=>{const b=e.target.closest('button');if(b)openSphere(+b.dataset.id)}
$('next').onclick=advance
$('close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('info').onclick=()=>show('<h2>О методе</h2><p>НУМЕРА — новогодний подарок от Морозовой для тех, кто создаёт свой бренд.</p><p>В основе — 22 энергии «Матрицы судьбы». День задаёт визуальный код, месяц — реализацию, сумма цифр года — магнетизм. Значения выше 22 сокращаем сложением цифр.</p><p>Сумма трёх чисел определяет карту Таро теневой стороны (от 1 до 22, Шут — 22), сумма четырёх — тему письма. Открой все сферы по очереди или в своём порядке.</p><p>Это творческая интерпретация. Нумерология не имеет научного подтверждения. Проверяй идеи на своей аудитории.</p><p>Дата обрабатывается только в браузере.</p>')
$('save').onclick=()=>{
 const a=document.createElement('a')
 const result=titles.map((t,i)=>'<h2>'+t+' · '+code[i]+' · '+profiles[code[i]-1][0]+'</h2>'+content(i)+(i===3?'<p>'+wishes[code[3]-1][1]+'</p>':'')).join('')
 a.href=URL.createObjectURL(new Blob(['<!doctype html><meta charset=utf-8><meta name="viewport" content="width=device-width"><title>НУМЕРА</title><style>body{margin:5% auto;text-align:center;padding:1em;max-width:640px;font:18px/1.6 Georgia;color:#432718;background:#fff8eb}b{display:block}span{display:inline-block;border-top:24px solid var(--c);margin:5px;font-size:14px}</style><h1>НУМЕРА</h1>'+result],{type:'text/html'}))
 a.download='Нумера.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('share').onclick=async()=>{
 const url=location.href.split(/[?#]/)[0]
 if(!url.startsWith('http'))return $('notice').textContent='Ссылка появится после публикации сайта'
 try{if(navigator.share)await navigator.share({title:'НУМЕРА',url})
 else{await navigator.clipboard.writeText(url);$('notice').textContent='Ссылка скопирована'}}catch(e){if(e.name!=='AbortError')$('notice').textContent=url}
}
function toggle(){
 const paused=document.body.classList.toggle('paused')
 $('motion').textContent=paused?'▷':'❚❚'
 $('motion').ariaLabel=paused?'Включить анимацию':'Остановить анимацию'
}
$('motion').onclick=toggle
if(matchMedia('(prefers-reduced-motion: reduce)').matches)toggle()
for(let i=0;i<95;i++){
 const flake=document.createElement('i'),size=Math.random()*3+1
 flake.style.cssText='left:'+Math.random()*100+'%;width:'+size+'px;height:'+size+'px;opacity:'+Math.random()*.75+';animation-duration:'+(8+Math.random()*18)+'s;animation-delay:-'+Math.random()*25+'s'
 $('sky').append(flake)
}
render()

const writeLink='<a class="write" href="https://vk.ru/designbymorozova" target="_blank" rel="noopener noreferrer">Написать ↗</a>'
$('contacts').innerHTML=writeLink+`
<a href="https://max.ru/channel_desmor" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="blue" x2="1" y2="1"><stop stop-color="#05dfff"/><stop offset="1" stop-color="#9341ff"/></linearGradient></defs><rect width="24" height="24" rx="7" fill="url(#blue)"/><path fill="white" fill-rule="evenodd" d="M4 20Q5 18 4 13A8 8 0 1 1 8 19Q6 20 4 20M8 16Q9 15 11 16A4.5 4.5 0 1 0 8 14Z"/></svg>MAX</a>
<a href="https://t.me/ann_mo77" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#219ed9"/><path fill="white" d="M4 11.5L19 5.5 16.6 18.5 10 14 16 8.5 8 13.1Z"/></svg>Telegram</a>
<button id="phone" aria-label="Скопировать номер телефона +79608088897">+7 960 808-88-97　⧉</button><output id="copied"></output>`
$('phone').onclick=async()=>{
 const number='+79608088897'
 try{await navigator.clipboard.writeText(number);$('copied').textContent='Номер скопирован'}
 catch{window.prompt('Скопируй номер',number)}
 setTimeout(()=>$('copied').textContent='',2600)
}
const messages=[
'Маг соединяет замысел и действие. Покажи, как из одного наброска рождается готовая вещь.',
'Жрица замечает скрытые желания. Начни встречу с вопроса о том, какое чувство хочется сохранить.',
'Императрица говорит о щедрости. Вырази её в заботе об упаковке и деталях заказа.',
'Император создаёт опору. Покажи клиенту, какие решения ты берёшь на себя.',
'Иерофант передаёт опыт. Сделай небольшой урок из вопроса, который тебе часто задают.',
'Влюблённые напоминают о выборе. Назови принцип, который помогает отказываться от чужих трендов.',
'Колесница задаёт курс. Выбери одну цель для следующей серии публикаций.',
'Справедливость ищет равновесие. Объясни, что стоит за ценой твоей работы.',
'Отшельник освещает путь. Покажи одно открытие, к которому тебя привела долгая практика.',
'Колесо Фортуны напоминает о циклах. Верни любимую рубрику в новом сезоне.',
'Сила проявляется в выдержке. Расскажи, как удалось решить сложную задачу бережно.',
'Повешенный меняет угол зрения. Посмотри на свою услугу глазами новичка.',
'Смерть символизирует завершение этапа. Освободи место для нового, убрав устаревшую услугу.',
'Умеренность соединяет разные начала. Найди общий мотив между личными историями и работой.',
'Дьявол говорит о притяжении. Покажи удовольствие от продукта, сохраняя свободу выбора клиента.',
'Башня вскрывает слабое место. Проверь, где клиенту приходится гадать, что делать дальше.',
'Звезда даёт ориентир. Расскажи, к какой мечте приближает твой продукт.',
'Луна обостряет воображение. Подкрепи атмосферный образ конкретным примером работы.',
'Солнце раскрывает радость. Покажи момент, когда работа впервые оживает в руках клиента.',
'Суд зовёт вернуться к истокам. Вспомни, ради чего ты начинала, и сделай это частью истории бренда.',
'Мир собирает целое. Свяжи сайт, упаковку и переписку одной узнаваемой деталью.',
'Шут приглашает в новое. Испытай необычный формат на небольшом проекте.'
]
function reading(){
 const n=code[3],total=code[0]+code[1]+code[2]
 return '<p>Карта Таро · '+code.slice(0,3).join(' + ')+' = '+total+(total>22?' → '+n:'')+'</p><p>'+messages[n-1]+'</p>'
}
// Frame boundaries in the 600 x 800 reference grid.
const rows=[
 [16,198,[[5,103],[108,201],[205,298],[302,394],[399,492],[497,595]]],
 [207,385,[[5,103],[108,201],[205,298],[302,394],[399,493],[498,595]]],
 [394,572,[[9,122],[128,239],[245,355],[361,472],[478,590]]],
 [580,778,[[9,122],[128,239],[245,355],[361,472],[478,590]]]
]
function tarotCard(){
 const index=code[3]-1
 const [left,top,w,h]=cardBounds(index)
 const [num,name]=wishes[index][0].split(' · ')
 return `<div class="tarot" style="--ratio:${w}/${h};background-size:${60000/w}% ${80000/h}%;background-position:${100*left/(600-w)}% ${100*top/(800-h)}%"><div>${num}</div><div>${name}</div></div>`
}
function cardBounds(index){
 const row=index<6?0:index<12?1:index<17?2:3
 const [top,bottom,cards]=rows[row]
 const [left,right]=cards[index-[0,6,12,17][row]]
 const w=right-left,h=bottom-top
 return [left,top,w,h]
}

function turnCard(){
 const [title,wish]=wishes[code[3]-1]
 const front=document.querySelector('.tarot')
 seen.add(3)
 render()
 show(`<div class="deck"><div class="turn">
 <div class="face" aria-hidden="true"></div>
 <div class="wish"><strong>${title}</strong><div>✧ ── ✦ ── ✧</div>
 <p>${wish}</p><footer>Морозова</footer></div></div></div>
 <button id="letter">Открыть письмо</button><button id="again">К расшифровке</button>`)
 document.querySelector('.face').append(front)
 attachDownload('letter')
 $('again').onclick=()=>openSphere(3)
 $('letter').onclick=advance
 $('letter').focus({preventScroll:true})
}
input.addEventListener('keydown',event=>{if(event.key==='Enter') input.blur()})
input.addEventListener('input',()=>{if(complete)input.blur()})
