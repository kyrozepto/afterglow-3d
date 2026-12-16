import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import sharp from 'sharp'

const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome',args:['--enable-unsafe-swiftshader']})
const url=process.env.PAGE || pathToFileURL('Afterglow.html').href
const errors=[]
async function open(options,query=''){
  const page=await browser.newPage(options)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  await page.addInitScript(()=>{
    const create=document.createElement.bind(document)
    window.visualMedia=[]
    document.createElement=(name,...args)=>{
      if(['img','video'].includes(name))window.visualMedia.push(name)
      return create(name,...args)
    }
    const Sound=window.Audio
    window.Audio=function(src){return window.clip=new Sound(src)}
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
  const page=await open({viewport:{width:800,height:450}})
  assert(await page.evaluate(()=>clip.loop && clip.muted && clip.tagName==='AUDIO' && !document.querySelector('video, img') && clip.duration>15))
  assert.deepEqual(await page.evaluate(()=>window.visualMedia),[])
  const beforeMotion=await page.screenshot({clip:{x:279,y:120,width:237,height:315}})
  await page.waitForTimeout(530)
  assert(!beforeMotion.equals(await page.screenshot({clip:{x:279,y:120,width:237,height:315}})),'No motion before unmuting')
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
  await page.mouse.move(400,250)
  await page.mouse.wheel(0,460)
  await page.waitForTimeout(550)
  assert(!paused.equals(await snap()),'Zoom did not change the projection')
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

  const phone=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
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
  console.log('Portrait touch drag, pause, pinch, return and resume passed.')
  assert.deepEqual(errors,[])
} finally {
  if(errors.length) console.error(errors)
  await browser.close()
}

