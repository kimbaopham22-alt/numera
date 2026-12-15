// An empty endpoint keeps standalone copies fully offline.
const counterEndpoint=''
let personalStarted=false,cardOpened=false
function channel(){
 const utm=new URLSearchParams(location.search).get('utm_source')?.toLowerCase()
 const known={tg:'telegram',telegram:'telegram',vk:'vk',max:'max',instagram:'instagram',google:'google',yandex:'yandex'}
 if(Object.hasOwn(known,utm))return known[utm]
 if(!document.referrer)return utm?'other':'direct'
 const host=new URL(document.referrer).hostname
 for(const [domain,key] of Object.entries({'t.me':'telegram','telegram.org':'telegram','vk.ru':'vk','vk.com':'vk','max.ru':'max','instagram.com':'instagram','google.com':'google','yandex.ru':'yandex'})){
  if(host===domain||host.endsWith('.'+domain))return key
 }
 return 'other'
}
function track(event){
 if(!counterEndpoint||location.protocol==='file:')return
 fetch(counterEndpoint,{method:'POST',body:JSON.stringify({event,source:channel()}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{})
}
track('view')
window.addEventListener('pageshow',e=>{if(e.persisted)track('view')})

function attachDownload(after){
 const button=document.createElement('button')
 button.className='download'
 button.textContent='Скачать карту на телефон'
 document.getElementById(after).after(button)
 const number=code[3],demo=example
 const image=new Image()
 const bg=getComputedStyle(document.querySelector('.tarot')).backgroundImage
 image.src=bg.slice(5,-2)
 let url
 button.onclick=async()=>{
  button.disabled=true
  try{
   if(!url){
    await image.decode()
    const canvas=document.createElement('canvas')
    canvas.width=1080;canvas.height=1920
    const ctx=canvas.getContext('2d')
    const gradient=ctx.createLinearGradient(0,0,0,1920)
    gradient.addColorStop(0,'#0e1024');gradient.addColorStop(.6,'#28203f');gradient.addColorStop(1,'#0c0a1d')
    ctx.fillStyle=gradient;ctx.fillRect(0,0,1080,1920)
    ctx.strokeStyle='#cca869';ctx.lineWidth=3
    for(const k of [30,42])ctx.strokeRect(k,k,1080-k*2,1920-k*2)
    const [l,t,w,h]=cardBounds(number-1)
    const width=1340*w/h
    ctx.drawImage(image,l*image.width/600,t*image.height/800,w*image.width/600,h*image.height/800,540-width/2,210,width,1340)
    ctx.textAlign='center';ctx.fillStyle='#f9dba2'
    await document.fonts.ready
    function line(text,size,y){ctx.font=size+'px Magic, Georgia, serif';ctx.fillText(text,540,y,945)}
    line('Н У М Е Р А',62,144)
    line(wishes[number-1][0],62,1654)
    line('Твоя путеводная звезда',78,1800)
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
    url=URL.createObjectURL(blob)
    dialog.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),60000),{once:true})
   }
   const a=document.createElement('a')
   a.download='Numera-'+number+'.png';a.href=url
   document.body.append(a);a.click();a.remove()
   track(demo?'demo_download':'download')
  }catch{button.textContent='Повторить скачивание'}
  finally{button.disabled=false}
 }
}
