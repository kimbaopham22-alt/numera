(() => {
 const music = document.getElementById('music')
 const toggle = document.getElementById('sound')
 const gestures = ['pointerdown','pointerup','touchstart','touchend','mousedown','keydown','click','input']
 let disabled = false
 let started = false
 let blocked = false
 music.volume = .4

 function update() {
  const on = !music.paused && !disabled
  toggle.setAttribute('aria-pressed', String(on))
  toggle.title = toggle.ariaLabel = on ? 'Выключить музыку' : 'Включить музыку'
  toggle.classList.toggle('invite', blocked && !disabled && !on)
 }
 function attempt() {
  if (disabled || (!music.paused && started)) return
  music.play().catch(error => {
   if (error.name === 'NotAllowedError') blocked = true
   update()
  })
 }
 function unlock(event) {
  if (disabled || started || toggle.contains(event.target)) return
  attempt()
 }
 music.addEventListener('playing', () => {
  started = true
  blocked = false
  update()
 })
 music.addEventListener('pause', update)
 music.addEventListener('error', () => {
  toggle.title = toggle.ariaLabel = 'Не удалось загрузить музыку'
 })
 toggle.addEventListener('click', () => {
  if (!music.paused) {
   disabled = true
   music.autoplay = false
   music.pause()
  } else {
   disabled = false
   attempt()
  }
  update()
 })
 for (const type of gestures) window.addEventListener(type, unlock, {capture:true, passive:true})
 document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !started) attempt()
 })
 update()
 attempt()
})();
