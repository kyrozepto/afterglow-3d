import {createRoom,focal,homePitch,roomHeading} from './room.js'
import {lensControls,slider} from './effects.js'
import {ambience} from './ambience.js'
import {Walker} from './walk.js'

const $ = id => document.getElementById(id)
const viewer = $('viewer')
const canvas = document.querySelector('canvas')
const clamp = (x,min,max) => Math.max(min,Math.min(max,x))
const rad = Math.PI / 180
const shortest = x => x-360*Math.round(x/360)
const params = new URLSearchParams(location.search)
function option(name, fallback){
  const value = Number(params.get(name)??fallback)
  return Number.isFinite(value) ? value : fallback
}

createRoom(canvas).then(start).catch(error => {
  console.error(error)
  $('loading').textContent = 'Unable to open the panorama. Try a browser with WebGL 2 support.'
})

function start({audio,resize,draw}) {
  let city = params.has('city'), previousView
  const startOnFoot=!params.has('panorama') && !params.has('tour')
  let walker=startOnFoot?new Walker():null, panorama={yaw:0,pitch:homePitch,zoom:1}, walkFov
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const walking=()=>!!walker && !city
  const harborPitch=-3
  function harborYaw(ratio=canvas.clientWidth/canvas.clientHeight){
    return 83.5+18.5*clamp((ratio-.82)/.54,0,1)
  }
  const walkPitch=-6
  let pitch = clamp(option('pitch',city?harborPitch:walking()?walkPitch:homePitch),-90,90)
  let yaw = shortest(option('yaw',city?harborYaw():0))
  let fov, targetFov, homeFov, autoFov, harborFov, harborLimit, ratio
  let tour = false, returning = false, hidden = params.has('clean')
  let dirty = true, idleTimer, velocityX = 0, velocityY = 0
  let running = true, elapsed = Math.max(0,option('time',city?10:0))
  const pointers = new Map()
  const keys = new Set()
  const {fx,close:closeLens}=lensControls(params.get('fx')!=='0',()=>{dirty=true})

  const room=ambience()
  // Squared, because loudness follows the logarithm of amplitude.
  slider($('mix'),'music','Music',65,value=>{audio.volume=(value/100)**2})
  slider($('mix'),'ambience','Room sounds',80,value=>{room.volume=(value/100)**2*1.5})

  function size() {
    fx.spot=null
    const w = canvas.clientWidth, h = canvas.clientHeight
    if(city && ratio && Math.abs(yaw-harborYaw(ratio))<.01) yaw=harborYaw(w/h)
    ratio = w/h
    const lens = degrees => Math.atan(Math.tan(degrees*rad/2)/ratio)*2/rad
    const original = city ? harborFov : walking()?walkFov:homeFov
    const zoomRatio = original ? Math.tan(targetFov*rad/2)/Math.tan(original*rad/2) : null
    homeFov = Math.min(96, 2*Math.atan(Math.max(360,640/ratio)/focal)/rad)
    autoFov = clamp(lens(88),57,94)
    walkFov = clamp(lens(94),62,86)
    harborFov = Math.min(43,lens(62))
    harborLimit = Math.min(46,lens(70))
    const base = city ? harborFov : walking()?walkFov:homeFov
    const next = zoomRatio ? 2*Math.atan(Math.tan(base*rad/2)*zoomRatio)/rad : option('fov',base)
    fov = targetFov = limitFov(next)
    resize(w,h)
    dirty = true
  }
  size()
  window.addEventListener('resize',size)

  function showControls(){
    clearTimeout(idleTimer)
    viewer.classList.toggle('clean',hidden)
    viewer.classList.toggle('quiet',hidden)
    if(hidden){closeLens(); return}
    idleTimer = setTimeout(() => {
      viewer.classList.add('explored')
      const hovering = matchMedia('(hover:hover)').matches && viewer.querySelector('nav:hover')
      if(!hovering && $('effects').hidden && !viewer.querySelector('nav :focus-visible')){
        viewer.classList.add('quiet')
      }
    }, 3400)
  }
  function activity(){
    viewer.classList.add('explored')
    showControls()
  }
  function state(id,active,label){
    $(id).classList.toggle('active',active)
    $(id).setAttribute('aria-label',label)
  }
  function playback(){
    state('play',!running,running?'Pause':'Play')
    state('sound',!audio.muted,audio.muted?'Unmute':'Mute')
    dirty = true
  }
  function syncAudio() {
    room.enable(running && !audio.muted)
    if(running && !audio.muted){
      audio.currentTime=elapsed%(audio.duration||Infinity)
      audio.play().catch(error=>{
        // A browser may require a gesture before audible playback. Leave
        // music enabled so the next input can start it in sync.
        if(error.name==='NotAllowedError' || error.name==='AbortError')return
        audio.muted=true
        playback()
      })
    }else audio.pause()
    playback()
  }
  function unlockMusic(event){
    if(!running || audio.muted || (!audio.paused && !room.waiting))return
    if(event.target.closest?.('#sound,#play') || ['m','M',' '].includes(event.key))return
    if(audio.paused)syncAudio()
    else room.enable(true)
  }
  for(const type of ['keydown','pointerdown','pointerup','click']){
    document.addEventListener(type,unlockMusic,{capture:true,passive:true})
  }
  function setTour(active){
    if(active)fx.spot=null
    returning = false
    tour = active
    velocityX = velocityY = 0
    $('tour').setAttribute('aria-pressed',String(active))
    state('tour',active,active?'Stop auto tour':'Start auto tour')
  }
  function limitFov(value){
    return city ? clamp(value,Math.min(12,harborFov*.5),harborLimit) : clamp(value,28,100)
  }
  const stick=$('stick')
  let touchId,stickX=0,stickY=0
  function handleStick(e){
    if(touchId!==e.pointerId)return
    const b=stick.getBoundingClientRect(),r=b.width*.32
    const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
    const d=Math.hypot(x,y)
    const scale=clamp((d/r-.11)/.89,0,1)/Math.max(1,d)
    stickX=x*scale
    stickY=-y*scale
    stick.lastElementChild.style.transform='translate('+stickX*r+'px,'+(-stickY*r)+'px)'
    fx.spot=null
  }
  function centerStick(){
    touchId=undefined
    stickX=stickY=0
    stick.lastElementChild.style.transform=''
  }
  stick.onpointerdown=e=>{
    if(touchId!=null)return
    stick.setPointerCapture(e.pointerId)
    touchId=e.pointerId
    handleStick(e)
    activity()
  }
  stick.onpointermove=handleStick
  stick.onlostpointercapture=centerStick

  function resetInput(){
    keys.clear()
    centerStick()
    walker?.stop()
    velocityX=velocityY=0
    dirty=true
  }
  function walkButton(){
    const active=walking()
    viewer.classList.toggle('walking',active)
    $('walk').setAttribute('aria-pressed',String(active))
    $('walk').setAttribute('aria-label',active?'Exit walk mode (V)':'Walk around (V)')
    if(!active && document.pointerLockElement===canvas)document.exitPointerLock()
  }
  function setWalk(active){
    if(city)switchView()
    if(active===!!walker)return
    setTour(false)
    resetInput()
    fx.spot=null
    if(active){
      panorama={yaw,pitch,zoom:fov/homeFov}
      walker=new Walker()
      pitch=walkPitch
      fov=targetFov=walkFov
    }else{
      walker=null
      yaw=panorama.yaw
      pitch=panorama.pitch
      fov=targetFov=limitFov(homeFov*panorama.zoom)
    }
    walkButton()
  }
  $('walk').onclick=()=>setWalk(!walking())
  function cityButton(){
    $('city').setAttribute('aria-pressed',String(city))
    $('city').setAttribute('aria-label',city?'Return inside (C)':'Harbor view (C)')
  }
  function switchView(){
    fx.spot=null
    setTour(false)
    resetInput()
    const base=walker?walkFov:homeFov
    if(!city) previousView={yaw,pitch,zoom:Math.tan(fov*rad/2)/Math.tan(base*rad/2)}
    city=!city
    cityButton()
    walkButton()
    const resume=city?null:previousView
    yaw=resume?.yaw ?? (city?harborYaw():0)
    pitch=resume?.pitch ?? (city?harborPitch:walking()?walkPitch:homePitch)
    fov=targetFov=resume ? limitFov(2*Math.atan(Math.tan(base*rad/2)*resume.zoom)/rad) : (city?harborFov:base)
    dirty=true
  }
  cityButton()
  walkButton()
  $('city').onclick=switchView
  function zoom(factor) {
    fx.spot=null
    setTour(false)
    targetFov = limitFov(2*Math.atan(Math.tan(targetFov*rad/2)*factor)/rad)
  }
  $('play').onclick = () => {
    running = !running
    if(!running) setTour(false)
    syncAudio()
  }
  $('sound').onclick = () => {audio.muted = !audio.muted; syncAudio()}
  $('home').onclick = () => {
    setWalk(startOnFoot)
    fx.spot=null
    setTour(false)
    resetInput()
    if(walker){
      walker=new Walker()
      yaw=0
      pitch=walkPitch
      fov=targetFov=walkFov
    }else returning=true
  }
  $('tour').onclick = () => {
    setWalk(false)
    setTour(!tour)
    if(tour && !running) {running=true; syncAudio()}
  }
  if(!document.fullscreenEnabled) $('fullscreen').hidden = $('divider').hidden = true
  $('fullscreen').onclick = () => {
    if(!document.fullscreenEnabled) return
    const result = document.fullscreenElement ? document.exitFullscreen() : viewer.requestFullscreen()
    result.catch(()=>{})
  }
  document.addEventListener('fullscreenchange',()=>{
    const full = !!document.fullscreenElement
    state('fullscreen',full,full?'Exit fullscreen':'Fullscreen')
  })
  audio.onvolumechange = playback
  const controls = document.querySelector('nav')
  // A swipe can suppress the browser's synthesized click on the very next
  // tap. Activate a touch that ends on its starting button exactly once.
  controls.addEventListener('touchend',event=>{
    if(event.touches.length || !event.cancelable) return
    const touch=event.changedTouches[0]
    const button=event.target.closest('button')
    if(button && button.contains(document.elementFromPoint(touch.clientX,touch.clientY))){
      event.preventDefault()
      button.click()
    }
  },{passive:false})
  controls.addEventListener('click',event=>{
    if(event.detail>0) canvas.focus({preventScroll:true})
    activity()
  })
  document.addEventListener('focusin',showControls)

  // Mouse capture is optional. Dragging and keyboard look also work in
  // embedded viewers where the browser may decline pointer lock.
  canvas.ondblclick=async ()=>{
    if(!walking() || !matchMedia('(pointer: fine)').matches)return
    try{await canvas.requestPointerLock?.()}catch{}
  }
  document.addEventListener('pointerlockchange',()=>{
    resetInput()
    if(document.pointerLockElement===canvas){
      fx.spot=null
      viewer.classList.add('quiet')
    }else activity()
  })
  let lastMove, distance, moved
  function span(){
    const [a,b] = [...pointers.values()]
    return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 || document.pointerLockElement===canvas) return
    setTour(false)
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,e)
    lastMove = performance.now()
    if(pointers.size===2) distance = span()
    moved = pointers.size>1
    viewer.classList.add('drag')
    activity()
  })
  document.addEventListener('pointermove',e=>{
    if(document.pointerLockElement===canvas && walking()){
      yaw+=e.movementX*fov*.0023
      pitch=clamp(pitch-e.movementY*fov*.0023,-90,90)
      dirty=true
      return
    }
    const prev = pointers.get(e.pointerId)
    if(!prev) {if(e.pointerType==='mouse') showControls(); return}
    pointers.set(e.pointerId,e)
    if(pointers.size===2){
      const next = span()
      if(next>1 && distance>1) zoom(distance/next)
      distance = next
    } else if(pointers.size===1) {
      const now = performance.now(), dt = Math.max(8,now-lastMove)
      const deg = 2*Math.tan(fov*rad/2)/canvas.clientHeight/rad
      const dx = (prev.clientX-e.clientX)*deg
      const dy = (e.clientY-prev.clientY)*deg
      yaw += dx
      pitch = clamp(pitch+dy,-90,90)
      velocityX = .65*velocityX+.35*dx*1000/dt
      velocityY = .65*velocityY+.35*dy*1000/dt
      lastMove = now
      if(dx||dy){moved=true; fx.spot=null}
    }
    if(moved) viewer.classList.add('quiet')
    dirty = true
  })
  canvas.addEventListener('pointerup',e=>{
    if(moved || pointers.size!==1 || !fx.enabled || !fx.depth)return
    fx.spot={x:e.clientX/canvas.clientWidth,y:1-e.clientY/canvas.clientHeight}
    dirty=true
    if(hidden || matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const mark=$('focusMark')
    mark.style.left=e.clientX+'px'
    mark.style.top=e.clientY+'px'
    mark.animate([{opacity:1,scale:1.45},{opacity:1,scale:1,offset:.25},{opacity:0}],{duration:720})
  })
  canvas.addEventListener('lostpointercapture',e=>{
    pointers.delete(e.pointerId)
    if(pointers.size) return
    if(walking() || performance.now()-lastMove>65) velocityX=velocityY=0
    viewer.classList.remove('drag')
    if(moved || e.pointerType==='mouse') activity()
    else showControls()
  })
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    zoom(Math.exp(e.deltaY*(e.deltaMode ? .04 : .001)))
    activity()
  }, {passive:false})
  const actions = {Home:'home',r:'home',' ':'play',m:'sound',c:'city',v:'walk',t:'tour',f:'fullscreen',l:'enableFx'}
  const keyName=e=>e.key.length===1 ? e.key.toLowerCase() : e.key
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey) return
    const key = keyName(e)
    if(e.target.type==='range' && (key.startsWith('Arrow') || key==='Home' || key==='End'))return
    if(key===' ' && e.target.tagName==='BUTTON') return
    if(key==='Tab') {hidden=false; showControls(); return}
    if(/^[wasd]$/.test(key) && !city){
      if(e.repeat)return
      if(!walker)setWalk(true)
      keys.add(key)
      fx.spot=null
    }else if(key.startsWith('Arrow')){
      fx.spot=null
      setTour(false)
      keys.add(key)
    } else if(key==='=' || key==='+') zoom(.9)
    else if(key==='-') zoom(1/.9)
    else if(key==='h' && !e.repeat) hidden=!hidden
    else if(actions[key]) {if(!e.repeat) $(actions[key]).click()}
    else return
    e.preventDefault()
    activity()
  })
  window.addEventListener('keyup',e=>keys.delete(keyName(e)))
  window.addEventListener('blur',resetInput)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput()})

  let last = performance.now()
  function frame(now) {
    const delta = Math.max(now-last,0)*.001
    const dt = Math.min(delta,.08)
    last = now
    if(running) elapsed+=delta
    if(tour){
      yaw += dt*7.5
      const kitchen = Math.pow(Math.max(0,Math.cos(yaw*rad)),6)
      pitch+=(-15-8*kitchen-pitch)*(1-Math.exp(-dt*1.5))
      targetFov = autoFov-6*kitchen
      dirty = true
    } else if(returning){
      const k = 1-Math.exp(-dt*6)
      yaw=shortest(yaw)*(1-k)
      pitch+=(homePitch-pitch)*k
      targetFov=homeFov
      if(Math.abs(yaw)+Math.abs(pitch-homePitch)<.01){
        yaw=0; pitch=homePitch; returning=false
      }
      dirty=true
    } else if(keys.size) {
      const speed = fov*dt*1.1
      yaw+=speed*(keys.has('ArrowRight')-keys.has('ArrowLeft'))
      pitch+=speed*(keys.has('ArrowUp')-keys.has('ArrowDown'))
      dirty=true
    } else if(!pointers.size && Math.hypot(velocityX,velocityY)>.05){
      const drag = Math.exp(-11*dt)
      yaw+=clamp(velocityX,-175,175)*(1-drag)/11
      pitch+=clamp(velocityY,-175,175)*(1-drag)/11
      velocityX*=drag
      velocityY*=drag
      dirty=true
    }
    pitch=clamp(pitch,-90,90)
    if(walking()){
      const side=stickX+keys.has('d')-keys.has('a')
      const forward=stickY+keys.has('w')-keys.has('s')
      if(walker.advance(dt,roomHeading(yaw),side,forward,reduced.matches)){
        fx.spot=null
        dirty=true
      }
    }
    if(fov!==targetFov){
      fov+=(targetFov-fov)*(1-Math.exp(-dt*9))
      if(Math.abs(targetFov-fov)<.005) fov=targetFov
      dirty=true
    }
    room.update(elapsed,roomHeading(yaw),city,walking()?walker:null)
    if(dirty||running){
      if(city){
        // Keep the highest and lowest corners inside the painted sky arc.
        const vf=fov/2
        pitch=clamp(pitch,-31+vf,21-vf)
        const angle=Math.abs(pitch)*rad
        const span=Math.atan(ratio*Math.tan(vf*rad)/(Math.cos(angle)-Math.sin(angle)*Math.tan(vf*rad)))/rad
        yaw=clamp(yaw,60.5+span,144.5-span)
      }
      draw(yaw,pitch,fov,elapsed,city,fx,walking()?walker.pose:null)
      $('needle').style.transform = 'rotate('+(-yaw)+'deg)'
      dirty=false
    }
    requestAnimationFrame(frame)
  }
  syncAudio()
  if(!city && params.has('tour'))setTour(true)
  frame(performance.now())
  viewer.classList.add('ready')
  showControls()
}
