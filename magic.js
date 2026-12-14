const music=$('music'),sound=$('sound')
music.volume=.32
let muted=false
function reflect(){
 sound.setAttribute('aria-pressed',String(!music.paused))
 sound.title=sound.ariaLabel=music.paused?'Включить музыку':'Выключить музыку'
}
function play(){if(!muted&&music.paused)music.play().catch(reflect)}
sound.onclick=()=>{muted=!music.paused;if(muted)music.pause();else play()}
music.onplaying=music.onpause=reflect
reflect();window.addEventListener("load",play)
for(const event of ['click','keydown','touchend'])document.addEventListener(event,e=>{if(e.target!==sound)play()})
;[[5,24,14],[91,25,18],[10,36,11],[86,17,10],[23,38,17],[77,31,14],[18,63,12],[81,58,17]].forEach(([x,y,size],i)=>{
 const candle=document.createElement('div')
 candle.className='candle'
 candle.style.cssText='left:'+x+'%;top:'+y+'%;font-size:min('+size+'px,3vw);animation-delay:-'+i*1.3+'s'
 $('sky').append(candle)
})
const fly=$('snitch'), wings=fly.querySelectorAll('b'),canvas=$('dust'),ctx=canvas.getContext('2d')
let path,particles=[],clock=0,last=performance.now(),caught=false,x,y
function layout(){
 const w=innerWidth,h=innerHeight
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const bounds=$('balls').getBoundingClientRect(),top=bounds.top+28,bottom=bounds.bottom-14
 const left=Math.max(31,bounds.left),right=w-left
 // duration, two control points, destination
 path=[
 [1.3,.84*w,.24*h,.84*w,.24*h,.84*w,.24*h],
 [1.4,.61*w,-.07*h,.42*w,.38*h,.17*w,.16*h],
 [1.15,.17*w,.16*h,.17*w,.16*h,.17*w,.16*h],
 [1.5,0,.23*h,left-15,top-42,left,top],
 [2,left,bottom+60,right,bottom+60,right,top],
 [1.4,right,top-35,.35*w,top-30,.52*w,top],
 [1.5,.89*w,top+70,.94*w,.19*h,1.12*w,.12*h],
 [1,1.12*w,.12*h,1.12*w,.12*h,1.12*w,.12*h],
 [1,1.08*w,.21*h,.93*w,.25*h,.84*w,.24*h]]
}
addEventListener('resize',layout)
addEventListener('scroll',layout)
document.fonts.ready.then(layout)
layout()
function curve(t,a,b,c,d){const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d}
function sparks(n,speed){
 for(let i=0;i<n;i++){
 const angle=Math.random()*Math.PI*2,v=Math.random()*speed
 particles.push({x,y,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v,age:0,r:Math.random()*1.9+.45})
 }
}
function frame(now){
 const dt=Math.min(.05,(now-last)/1000)
 last=now
 requestAnimationFrame(frame)
 const frozen=document.body.classList.contains('paused')||dialog.open
 if(frozen&&!particles.length)return
 if(!frozen&&!caught)clock+=dt
 let t=clock%12.25,a=innerWidth*.84,b=innerHeight*.24
 for(const [seconds,c,d,e,f,g,h] of path){
  if(t<=seconds){
   x=curve(t/seconds,a,c,e,g)
   y=curve(t/seconds,b,d,f,h)+5*Math.sin(clock*4.6)
   break
  }
  t-=seconds;a=g;b=h
 }
 fly.style.transform='translate('+(x-30)+'px,'+(y-29)+'px)'
 const phase=clock%3.65
 const flap=phase>3.47?0:Math.sin(clock*2*Math.PI/.145)
 wings.forEach((wing,i)=>wing.style.transform='rotate('+(i?1:-1)*flap*32+'deg) scaleX('+(1-.14*Math.abs(flap))+')')
 if(!frozen&&!caught&&x<innerWidth+10)sparks(2,19)
 ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.shadowColor='#ffad12';ctx.shadowBlur=5;ctx.fillStyle='#ffde76'
 particles=particles.filter(p=>{
  p.age+=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*55
  ctx.globalAlpha=Math.max(0,1-p.age/.6)
  ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()
  return p.age<.6
 })
}
requestAnimationFrame(frame)
function catchBall(){
 if(caught||dialog.open)return
 caught=true
 sparks(160,235)
 fly.animate([{filter:'brightness(5)',scale:'1'},{opacity:0}],{duration:350})
 setTimeout(()=>{
 fly.hidden=true
 show('<h2>Сфера удачи поймана!</h2>✦ Тайный шифр активирован ✦<b>Секрет от Морозовой</b><p>Сильный бренд рождается не из шаблонов, а из невидимой нити, которая притягивает «твоих» людей без лишних слов. Твой шифр уже проявлен — пора воплотить его в форме и цвете.</p>'+writeLink)
 dialog.addEventListener('close',()=>{clock=0;fly.hidden=false;caught=false},{once:true})
 },420)
}
fly.onclick=catchBall
fly.onpointerdown=e=>{if(e.button===0)catchBall()}
const castle=document.createElement('div')
castle.className='castle'
castle.ariaHidden='true'
const rider='<svg class="rider" viewBox="0 0 110 60"><path d="M104 31L29 41 4 38 10 42 1 45 8 46 3 51 30 44 104 34ZM54 23Q42 25 34 20L17 16 26 23 16 24Q36 36 40 34L39 41 58 40 55 52 64 55 61 50 67 38 55 34 59 29 65 34 80 34 80 30 68 30 61 23 64 17 73 17 61 11 54 1 53 12 45 17 54 18Z"/></svg>'
castle.innerHTML=[[85,31],[88,33],[92,29],[83,39],[79,43],[90,36],[86,38]].map(([l,t],i)=>'<span class="ember" style="left:'+l+'%;top:'+t+'%;animation-delay:-'+i*.47+'s"></span>').join('')+rider+rider
$('sky').append(castle)
