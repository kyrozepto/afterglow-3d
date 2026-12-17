import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import sharp from 'sharp'
import {checkCast} from './test-cast.mjs'
import {Walker} from '../src/walk.js'

await checkCast()

for(const fps of [24,60,120]){
  const walk=new Walker()
  const heights=[]
  for(let i=0;i<fps;i++){
    walk.advance(1/fps,90,0,1,false)
    heights.push(walk.pose.y)
  }
  assert(walk.x>98 && walk.x<103 && Math.abs(walk.z)<.01)
  assert(Math.max(...heights)-Math.min(...heights)>2.5,'No walking bob')
  for(let i=0;i<2*fps;i++)walk.advance(1/fps,90,0,1,false)
  assert.equal(walk.pose.x,124,'Camera clipped through the sofa')
  assert.equal(walk.pose.y,164,'Camera still bobbing against a wall')
  for(let i=0;i<fps;i++)walk.advance(1/fps,180,1,1,true)
  assert(walk.x<80 && walk.z>50 && walk.pose.y===164 && !walk.pose.roll)
  for(let i=0;i<fps*2;i++)walk.advance(1/fps,0,0,0,false)
  assert(!walk.advance(1/fps,0,0,0,false),'Walk input never settled')
}
console.log('First-person movement, collisions, reduced motion and stopping passed.')

const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome',args:['--enable-unsafe-swiftshader']})
const url=process.env.PAGE || pathToFileURL('Afterglow.html').href
const errors=[]
// Measure horizontal contrast on the small paper illustrations on the fridge.
async function printDetail(frame){
  const data=await sharp(frame).extract({left:120,top:175,width:80,height:88}).greyscale().raw().toBuffer()
  let sum=0
  for(let i=1;i<data.length;i++)if(i%80)sum+=Math.abs(data[i]-data[i-1])
  return sum
}
async function open(options,query=''){
  const page=await browser.newPage(options)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  await page.addInitScript(()=>{
    const create=document.createElement.bind(document)
    const createNS=document.createElementNS.bind(document)
    window.visualMedia=[]
    function track(element){
      if(['IMG','VIDEO'].includes(element.tagName))window.visualMedia.push(element)
      return element
    }
    document.createElement=(...args)=>track(create(...args))
    document.createElementNS=(...args)=>track(createNS(...args))
    const Sound=window.Audio
    window.Audio=function(src){return window.clip=new Sound(src)}
    // Meter the room sounds without changing what reaches the speakers.
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(target,...rest){
      if(target instanceof AudioDestinationNode){
        window.meter=this.context.createAnalyser()
        meter.fftSize=8192
        connect.call(this,meter)
      }
      return connect.call(this,target,...rest)
    }
    window.loudness=()=>{
      const data=new Float32Array(meter.fftSize)
      meter.getFloatTimeDomainData(data)
      return Math.sqrt(data.reduce((sum,x)=>sum+x*x,0)/data.length)
    }
    window.yaw=()=>-parseFloat(document.querySelector('#needle').style.transform.slice(7))
  })
  if(url.startsWith('file:')) await page.context().setOffline(true)
  await page.goto(url+query)
  await page.waitForSelector('.ready',{timeout:15000})
  await page.waitForFunction(()=>clip.readyState>=1)
  await page.waitForTimeout(500)
  return page
}
try {
  const page=await open({viewport:{width:800,height:450}},'?panorama')
  assert(await page.evaluate(()=>clip.loop && !clip.muted && clip.tagName==='AUDIO' && !document.querySelector('video, img') && clip.duration>15))
  const media=await page.evaluate(()=>window.visualMedia.map(m=>[m.tagName,m.naturalWidth,m.naturalHeight,m.src.slice(0,26)]))
  assert.equal(media.length,2,'Expected the print atlas and harbor horizon')
  assert.equal(await page.locator('#settings input').count(),5)
  assert(media.some(([,w,h])=>w===h && w>=768),'Missing print atlas')
  assert(media.some(([,w,h])=>w===3*h && h>=720),'Missing harbor horizon')
  for(const [tag,,,source] of media){
    assert(tag==='IMG' && /^(data:image\/webp|https?:)/.test(source))
    if(url.startsWith('file:'))assert(source.startsWith('data:image/webp;base64,'))
  }
  const beforeMotion=await page.screenshot({clip:{x:279,y:120,width:237,height:315}})
  await page.waitForTimeout(530)
  assert(!beforeMotion.equals(await page.screenshot({clip:{x:279,y:120,width:237,height:315}})),'No motion before input')
  await page.keyboard.press('Shift')
  await page.waitForFunction(()=>!clip.muted&&!clip.paused)
  await page.waitForFunction(()=>meter.context.state==='running' && loudness()>.002)
  await page.evaluate(()=>{
    const slider=document.getElementById('ambience')
    slider.value=0
    slider.dispatchEvent(new Event('input'))
  })
  await page.waitForFunction(()=>loudness()<1e-4)
  assert(await page.evaluate(()=>!clip.paused && clip.volume>.1),'Room volume changed the music')
  await page.evaluate(()=>{
    const slider=document.getElementById('ambience')
    slider.value=80
    slider.dispatchEvent(new Event('input'))
  })
  await page.waitForFunction(()=>loudness()>.002)
  await page.click('#sound')
  await page.waitForFunction(()=>meter.context.state==='suspended')
  await page.keyboard.press('Shift')
  assert(await page.evaluate(()=>clip.muted && clip.paused),'Input overrode manual mute')
  await page.click('#sound')
  await page.waitForFunction(()=>!clip.muted&&!clip.paused)
  await page.click('#play')
  await page.waitForFunction(()=>clip.paused)
  await page.keyboard.press('h')
  await page.waitForTimeout(650)
  const snap=()=>page.screenshot({clip:{x:0,y:0,width:790,height:445}})
  const paused=await snap()
  await page.waitForTimeout(480)
  assert(paused.equals(await snap()),'Motion continued on pause')
  const stats=await sharp(paused).stats()
  assert(stats.channels[0].stdev>25,'Blank rendering')
  await page.mouse.click(153,215)
  await page.waitForTimeout(230)
  const focused=await snap()
  assert(await printDetail(focused)>1.05*await printDetail(paused),'Spot focus did not sharpen the fridge')
  await page.keyboard.press('l')
  await page.waitForTimeout(230)
  assert.equal(await page.getAttribute('#enableFx','aria-pressed'),'false')
  assert(!focused.equals(await snap()),'Lens bypass did not change the frame')
  await page.keyboard.press('l')
  await page.mouse.move(400,250)
  await page.mouse.wheel(0,460)
  // Wait for zoom easing to settle, including on slower software renderers.
  let zoomed=await snap()
  for(let n=0;n<24;n++){
    await page.waitForTimeout(160)
    const frame=await snap()
    if(frame.equals(zoomed))break
    zoomed=frame
  }
  assert(!paused.equals(zoomed),'Zoom did not change the projection')
  await page.keyboard.press('c')
  await page.waitForFunction(()=>yaw()>98)
  assert.equal(await page.getAttribute('#city','aria-pressed'),'true')
  const bay=await snap()
  assert(!bay.equals(zoomed) && (await sharp(bay).stats()).channels[0].stdev>25,'Missing harbor')
  await page.waitForTimeout(300)
  assert(bay.equals(await snap()),'Harbor kept moving while paused')
  await page.mouse.wheel(0,-2400)
  await page.waitForTimeout(450)
  assert(!bay.equals(await snap()),'Harbor zoom failed')
  await page.keyboard.press('c')
  await page.waitForFunction(()=>yaw()===0)
  assert.equal(await page.getAttribute('#city','aria-pressed'),'false')
  // Re-rendering a paused frame can round a few antialiased pixels differently.
  const pixels=frame=>sharp(frame).removeAlpha().raw().toBuffer()
  const original=await pixels(zoomed), restored=await pixels(await snap())
  const difference=original.reduce((sum,x,i)=>sum+Math.abs(x-restored[i]),0)
  assert(difference/original.length<.05,'Room framing was lost on return')
  await page.mouse.down()
  await page.mouse.move(40,140,{steps:6})
  await page.mouse.up()
  await page.waitForFunction(()=>yaw()>20)
  await page.keyboard.press('h')
  await page.click('#home')
  await page.mouse.move(280,220)
  await page.waitForFunction(()=>yaw()===0)
  await page.keyboard.press('t')
  await page.waitForFunction(()=>yaw()>3 && !clip.paused)
  await page.keyboard.down('ArrowLeft')
  await page.waitForFunction(()=>yaw()<0)
  await page.keyboard.up('ArrowLeft')
  assert.equal(await page.getAttribute('#tour','aria-pressed'),'false')
  await page.keyboard.press('f')
  await page.waitForFunction(()=>!!document.fullscreenElement)
  await page.keyboard.press('f')
  await page.waitForFunction(()=>!document.fullscreenElement)
  await page.evaluate(()=>{clip.currentTime=clip.duration-.35})
  await page.waitForFunction(()=>clip.currentTime<1 && !clip.paused)
  await page.waitForSelector('#viewer.quiet')
  await page.close()
  console.log('Desktop playback, audio, pause, zoom, drag, reset, tour, keys, fullscreen, loop and auto-hide passed.')

  // The bay used to cut through the boards between the runner and side table.
  // Disable lens effects so bloom and film grain cannot tint the sample.
  const floor=await open({viewport:{width:800,height:480}},'?panorama&clean&fx=0&yaw=105&pitch=-68&fov=80')
  const boards=await floor.screenshot({clip:{x:498,y:167,width:17,height:30}})
  const [red,,blue]=(await sharp(boards).stats()).channels
  assert(red.mean>blue.mean,'Blue harbor water is visible through the floor')
  await floor.close()

  const windows=await open({viewport:{width:1000,height:540}},'?panorama&clean&fx=0&yaw=59&pitch=-7&fov=67')
  const panorama=await windows.screenshot()
  // The canal faces away from the sun but still catches warm light on the
  // skyline. The previous night sky and blue buildings had almost none.
  for(const [name,left] of [['kitchen',4],['balcony',600]]){
    const view=await sharp(panorama).extract({left,top:180,width:314,height:89}).removeAlpha().raw().toBuffer()
    let lit=0
    for(let i=0;i<view.length;i+=3)if(view[i]>159 && view[i]-view[i+2]>20)lit++
    assert(lit>view.length/3*.025,'Missing sunset through the '+name+' window')
  }
  await windows.close()
  console.log('Dry floor and sunset visible through both windows passed.')

  const stroll=await open({viewport:{width:800,height:450}},'?clean&fx=0')
  assert(await stroll.evaluate(()=>!clip.muted),'Music disabled on load')
  await stroll.keyboard.press('Space')
  await stroll.waitForFunction(()=>document.querySelector('#play').ariaLabel==='Play')
  const walkActive=async()=>await stroll.getAttribute('#walk','aria-pressed')==='true'
  assert(await walkActive())
  const start=await stroll.screenshot()
  await stroll.keyboard.down('w')
  await stroll.waitForTimeout(720)
  await stroll.keyboard.up('w')
  await stroll.waitForTimeout(1400)
  const stepped=await stroll.screenshot()
  assert(!stepped.equals(start),'W did not move the paused first-person view')
  await stroll.keyboard.press('c')
  assert(!await walkActive())
  await stroll.keyboard.press('c')
  assert(await walkActive())
  const a=await pixels(stepped),b=await pixels(await stroll.screenshot())
  assert(a.reduce((s,x,i)=>s+Math.abs(x-b[i]),0)/a.length<.5,'Lost walking position on return')
  await stroll.keyboard.press('v')
  assert(!await walkActive())
  await stroll.keyboard.press('v')
  assert(await walkActive())
  await stroll.keyboard.press('Home')
  assert(await walkActive())
  await stroll.close()
  console.log('Walk shortcut, movement while paused, harbor round trip and Home passed.')

  const port=await open({viewport:{width:800,height:450}},'?city&clean&time=12')
  assert.equal(await port.getAttribute('#city','aria-pressed'),'true')
  const water=()=>port.screenshot({clip:{x:155,y:220,width:280,height:110}})
  const still=await water()
  await port.waitForTimeout(430)
  assert(!still.equals(await water()),'No movement on the bay')
  await port.keyboard.press('Space')
  await port.waitForFunction(()=>document.querySelector('#play').ariaLabel==='Play')
  const baseline=await port.screenshot()
  // Isolate the result of each slider while the scene and camera are still.
  for(const id of ['depth','aberration','bloom','vignette','grain']){
    await port.evaluate(id=>{
      document.querySelector('#resetFx').click()
      const slider=document.getElementById(id)
      slider.value=0
      slider.dispatchEvent(new Event('input'))
    },id)
    await port.waitForTimeout(140)
    assert(!baseline.equals(await port.screenshot()),id+' has no visible effect')
  }
  await port.keyboard.press('h')
  await port.click('#lens')
  await port.click('#resetFx')
  await port.focus('#depth')
  const initial=await port.inputValue('#depth')
  await port.keyboard.press('ArrowRight')
  assert.equal(Number(await port.inputValue('#depth')),Number(initial)+1)
  await port.keyboard.press('Escape')
  assert(await port.isHidden('#effects'))
  console.log('Spot focus, lens bypass, five effect sliders and keyboard controls passed.')
  await port.keyboard.press('Home')
  await port.waitForFunction(()=>yaw()===0)
  await port.close()
  console.log('Harbor shortcut, direct link, pause, animation, zoom and return passed.')

  const phone=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  assert.equal(await phone.getAttribute('#walk','aria-pressed'),'true')
  const client=await phone.context().newCDPSession(phone)
  const touch=(type,...points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
  await touch('touchStart',[340,380])
  await touch('touchMove',[150,380])
  await touch('touchEnd')
  await phone.waitForFunction(()=>yaw()>20)
  await phone.tap('#play')
  await phone.waitForFunction(()=>document.querySelector('#play').ariaLabel==='Play')
  await phone.waitForTimeout(1200)
  const crop=()=>phone.screenshot({clip:{x:10,y:100,width:365,height:605}})
  const before=await crop()
  await touch('touchStart',[135,340],[255,340])
  await touch('touchMove',[40,340],[350,340])
  await touch('touchEnd')
  await phone.waitForTimeout(550)
  assert(!before.equals(await crop()),'Pinch did not change the projection')
  await phone.tap('#home')
  await phone.waitForFunction(()=>yaw()===0)
  await phone.tap('#play')
  await phone.waitForFunction(()=>document.querySelector('#play').ariaLabel==='Pause')
  await phone.tap('#city')
  await phone.waitForFunction(()=>yaw()>82 && yaw()<85)
  await phone.tap('#lens')
  await phone.tap('#enableFx')
  assert.equal(await phone.getAttribute('#enableFx','aria-pressed'),'false')
  await phone.tap('#resetFx')
  assert.equal(await phone.getAttribute('#enableFx','aria-pressed'),'true')
  await phone.tap('#lens')
  assert(await phone.isHidden('#effects'))
  await phone.setViewportSize({width:844,height:390})
  await phone.waitForFunction(()=>yaw()>98)
  await phone.setViewportSize({width:390,height:844})
  await phone.waitForFunction(()=>yaw()>82 && yaw()<85)
  await phone.tap('#city')
  await phone.waitForFunction(()=>yaw()===0)
  const stick=await phone.locator('#stick').boundingBox()
  assert(stick,'No touch joystick')
  const x=stick.x+stick.width/2,y=stick.y+stick.height/2
  await touch('touchStart',[x,y],[295,300])
  await touch('touchMove',[x,y-33],[237,305])
  await phone.waitForFunction(()=>yaw()>5 && document.querySelector('#stick div').style.transform)
  await touch('touchEnd')
  await phone.waitForFunction(()=>!document.querySelector('#stick div').style.transform)
  await phone.tap('#walk')
  assert(await phone.isHidden('#stick'))
  console.log('Touch drag, pause, pinch, city toggle, orientation and walk controls passed.')
  assert.deepEqual(errors,[])
} finally {
  if(errors.length) console.error(errors)
  await browser.close()
}
