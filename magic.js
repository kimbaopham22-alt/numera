const fly=$('snitch'), wings=fly.querySelectorAll('b'),canvas=$('dust'),ctx=canvas.getContext('2d')
let path,particles=[],clock=0,last=performance.now(),caught=false,x,y
let needsLayout=true
function layout(){
 needsLayout=true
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
function sparks(n,speed,sx=x,sy=y){
 for(let i=0;i<n;i++){
 const angle=Math.random()*Math.PI*2,v=Math.random()*speed
 particles.push({x:sx,y:sy,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v,age:0,r:Math.random()*1.9+.45})
 }
}
function frame(now){
 const dt=Math.min(.05,(now-last)/1000)
 last=now
 requestAnimationFrame(frame)
 const frozen=document.body.classList.contains('paused')||dialog.open
 if(frozen&&!particles.length&&x!==undefined&&!needsLayout)return
 needsLayout=false
 if(!frozen&&!caught)clock+=dt
 // Idle flight continues between encounters. The snitch returns to the
 // same point at both ends of its independent tour.
 const cycle=Math.floor(clock/26), beat=clock%26
 const target=chase(beat,cycle,!frozen&&!caught)
 x=target.x;y=target.y
 if(beat>9&&target.visible){
  const u=(beat-9)/17
  let t=u*12.25,a=innerWidth*.84,b=innerHeight*.24
  const blend=Math.sin(Math.min(1,u*4,(1-u)*4)*Math.PI/2)**2
  for(const [seconds,c,d,e,f,g,h] of path){
   if(t<=seconds){
    x+=(curve(t/seconds,a,c,e,g)-x)*blend
    y+=(curve(t/seconds,b,d,f,h)-y)*blend
    break
   }
   t-=seconds;a=g;b=h
  }
 }
 if(!target.visible){x=innerWidth*.86;y=innerHeight*.22}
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
 dialog.addEventListener('close',()=>{fly.hidden=false;caught=false},{once:true})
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

// Only one gesture per encounter. A missed catch is followed by recovery.
const witch=$('witch')
function chase(beat,cycle,active){
 const box=$('flight').getBoundingClientRect(),size=witch.offsetWidth
 const gesture=cycle%3
 const wave=Math.sin(clock*.47)
 const approach=beat<10?Math.sin(Math.PI*beat/10)**2:0
 const reach=beat>4&&beat<8?Math.sin(Math.PI*(beat-4)/4)**2:0
 const fall=gesture===2?reach:0
 const cx=size*.54+(box.width-size)*(.16+.12*wave+.37*approach)
 const cy=box.height*.48+Math.sin(clock*.88)*box.height*.05+fall*size*.11
 let pose=0
 if(gesture===0&&approach>.45)pose=5
 if(gesture===1&&reach>.25)pose=1
 if(gesture===2&&beat>4&&beat<8.7){
  pose=beat<4.8?1:beat<5.25?2:beat<6.8?3:beat<7.8?4:5
 }
 witch.style.transform='translate('+cx+'px,'+cy+'px) rotate('+(3*Math.sin(clock*.57)-4*approach+fall*6)+'deg)'
 witch.style.backgroundPosition=(pose%3)*50+'% '+Math.floor(pose/3)*100+'%'
 const visible=box.bottom>0
 if(active&&visible&&pose!==3&&Math.random()<.15+approach*.3)
  sparks(1,13,box.left+cx-size*.4,box.top+cy+size*.24)
 return {
  x:box.left+Math.min(box.width-32,cx+size*(.98-.32*reach)+10*Math.cos(clock*.94)),
  y:box.top+box.height*(.44+.09*Math.sin(clock*1.42)-fall*.14),
  visible
 }
}
function pulseCount(){
 const node=$('count'),value=Number(node.textContent)
 if(!document.hidden&&!document.body.classList.contains('paused')){
  node.textContent=value+(value===3?1:value===17?-1:Math.random()<.5?-1:1)
  node.animate([{opacity:.3,transform:'translateY(2px)'},{opacity:1,transform:'translateY(0)'}],{duration:650})
 }
 setTimeout(pulseCount,4200+Math.random()*8700)
}
setTimeout(pulseCount,5400)
