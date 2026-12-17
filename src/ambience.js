import {footfalls} from './steps.js'
import {pawfalls} from './prowl.js'
import {duration,hold} from './figure.js'

// Every sound is drawn into a short buffer once, then placed in the room.
// Positions share the room's centimetre coordinates.
const rate=32000
const tau=Math.PI*2

let seed=7
const rand=()=>(seed=seed*16807%2147483647)/2147483647
const noise=()=>rand()*2-1
const between=(a,b)=>a+rand()*(b-a)

function samples(seconds,f){
  const data=new Float32Array(Math.ceil(seconds*rate))
  for(let i=0;i<data.length;i++)data[i]=f(i/rate)
  return data
}
// One-pole filters. Frequencies are in hertz.
function lowpass(data,hz){
  const k=1-Math.exp(-tau*hz/rate)
  let y=0
  return data.map(x=>y+=k*(x-y))
}
function highpass(data,hz){
  const low=lowpass(data,hz)
  return data.map((x,i)=>x-low[i])
}
const band=(data,lo,hi)=>highpass(lowpass(lowpass(data,hi),hi),lo)
const hiss=(seconds,lo,hi)=>band(samples(seconds,noise),lo,hi)

function add(data,at,blip,gain=1){
  const start=Math.floor(at*rate)
  for(let i=0;i<blip.length && start+i<data.length;i++)data[start+i]+=blip[i]*gain
  return data
}
// A bubble rings upwards in pitch as it reaches the surface.
function bubble(hz,length){
  let phase=0
  return samples(length*5,t=>{
    phase+=tau*hz*(1+t/length*.16)/rate
    return Math.sin(phase)*Math.exp(-t/length)*Math.min(1,t*900)
  })
}
function bubbles(data,perSecond,lo,hi,gain){
  const seconds=data.length/rate
  for(let i=0;i<seconds*perSecond;i++){
    const hz=lo*Math.pow(hi/lo,rand())
    add(data,rand()*seconds,bubble(hz,between(6,14)/hz),gain*between(.2,1))
  }
  return data
}
// Partials are [frequency, level, decay in seconds].
const ring=(seconds,partials,attack=1500)=>samples(seconds,t=>
  partials.reduce((sum,[hz,level,decay])=>sum+level*Math.sin(tau*hz*t)*Math.exp(-t/decay),0)*Math.min(1,t*attack))
const puff=(seconds,lo,hi,decay)=>hiss(seconds,lo,hi).map((x,i)=>x*Math.exp(-i/rate/decay)*Math.min(1,i/rate*400))
const mix=(...parts)=>{
  const data=new Float32Array(Math.max(...parts.map(([part])=>part.length)))
  for(const [part,gain] of parts)add(data,0,level(part),gain)
  return data
}
function level(data){
  const peak=data.reduce((m,x)=>Math.max(m,Math.abs(x)),1e-6)
  return data.map(x=>x/peak)
}
// Blend the tail into the opening so that a loop has no seam.
function seamless(data,fade=.5){
  const n=Math.floor(fade*rate),length=data.length-n
  const loop=data.slice(0,length)
  for(let i=0;i<n;i++){
    const u=i/n*Math.PI/2
    loop[i]=data[i]*Math.sin(u)+data[length+i]*Math.cos(u)
  }
  const power=Math.sqrt(loop.reduce((sum,x)=>sum+x*x,0)/length)
  return loop.map(x=>x*.1/power)
}

// Loops are normalized to the same loudness. One-shots peak at 1.
export const loops={
  simmer:()=>seamless(bubbles(hiss(9.5,90,420).map(x=>x*.5),26,210,880,.11)),
  flame:()=>seamless(hiss(6.5,700,2600).map((x,i)=>x*(1+.16*Math.sin(i/rate*tau*3)))),
  fan:()=>seamless(hiss(5.5,60,340)),
  tank:()=>seamless(bubbles(hiss(7.5,300,900).map(x=>x*.05),9,620,1700,.1)),
  harbor:()=>seamless(hiss(19,70,620).map((x,i)=>{
    const t=i/rate
    return x*(.62+.25*Math.sin(t*tau/6.1)+.13*Math.sin(t*tau/3.7+1))
  }),1.5),
  train:()=>{
    const data=hiss(4.3,45,230)
    const clack=puff(.16,160,1100,.022)
    for(let t=.1;t<4.3;t+=.95)for(const gap of [0,.17])add(data,t+gap,clack,gap?1.1:1.6)
    return seamless(data,.5)
  },
  // Breathing in is a little quieter and higher than breathing out.
  purr:()=>seamless(hiss(5.5,60,520).map((x,i)=>{
    const t=i/rate,breath=t/2.5%1,out=breath>.46
    const pulse=Math.max(0,Math.sin(tau*(out?23:26)*t))**2
    const swell=Math.sin(Math.PI*(out?(breath-.46)/.54:breath/.46))
    return x*pulse*Math.sqrt(swell)*(out?1:.6)
  }),.5)
}
export const shots={
  step:()=>mix([puff(.22,50,210,.038),1],[puff(.16,500,1900,.018),.13]),
  slipper:()=>mix([puff(.2,90,420,.026),1],[puff(.24,900,3000,.045),.2]),
  tap:()=>mix([ring(.5,[[1240,1,.05],[2890,.6,.09],[4730,.28,.06]]),1],[puff(.05,900,5000,.006),.45]),
  wood:()=>mix([ring(.15,[[690,1,.016],[1570,.5,.01]]),1],[puff(.05,500,4000,.005),.4]),
  ceramic:()=>mix([ring(.7,[[870,.6,.05],[2210,1,.11],[3640,.4,.08]]),1],[puff(.07,150,900,.014),.7]),
  splash:()=>bubbles(puff(.8,400,2300,.13).map(x=>x*1.4),46,330,1100,.15).map((x,i)=>x*Math.exp(-i/rate/.26)),
  plop:()=>bubble(560,.02),
  sizzle:()=>hiss(2.4,1900,7500).map((x,i)=>{
    const t=i/rate
    return x*Math.min(1,t*7)*Math.exp(-t/.7)*(rand()<.012?2.6:1)
  }),
  chime:()=>ring(2.8,[[2093,1,.75],[2101,.5,.8],[4630,.4,.3],[7480,.16,.12]],500),
  bell:()=>ring(.35,[[3920,1,.07],[5610,.6,.05],[7130,.3,.03]]),
  tick:()=>mix([ring(.06,[[2300,1,.006],[3900,.5,.004]]),1],[puff(.04,900,6000,.003),.5]),
  yarn:()=>puff(.2,110,500,.035)
}

const pot=[-168,97,-261],bowl=[-54,80,-335],clock=[-199,193,-9]
const beds=[
  // Loop, position, gain, bus
  ['simmer',pot,.95,'room'],['flame',[-168,82,-261],.2,'room'],
  ['fan',[-16,36,-204],.16,'room'],['tank',[23,106,220],.22,'room'],
  ['harbor',[660,20,-350],.5,'outside'],
  ['train',[663,29,0],0,'outside'],['purr',[-60,24,-206],0,'room']
]
const repeat=(times,name,at,gain)=>times.map(t=>({t,name,at,gain}))
// Cues follow the cast's 96-second routine.
export const cues=[
  ...repeat([.8,8.6,10.1,47.1,54.9,80.9,88.4],'tap',pot,.1),
  ...repeat([2.9,11.4,49.2,82.4,90.4],'splash',pot,.16),
  ...repeat([6.8,13.8,53.6,86.6,93.3],'splash',pot,.26),
  ...repeat([16.3,44.4,57.55,78.3],'wood',[-177,98,-252],.2),
  ...repeat([22.65],'ceramic',bowl,.14),...repeat([39.5],'ceramic',bowl,.26),
  ...repeat([30.9],'sizzle',pot,.16),
  ...Array.from({length:15},(_,i)=>({t:30.75+i*.091,name:'plop',at:pot,gain:.07+.03*(i%3)})),
  ...repeat([30.35,40.15],'yarn',[-53,5,-219],.2),
  ...footfalls.map(({t,x,z})=>({t,name:'slipper',at:[x,3,z],gain:.24})),
  ...pawfalls.map(({t,x,z})=>({t,name:'bell',at:[x,24,z],gain:.045}))
]
const past=(t,step)=>Math.floor(t/step)
// The chime's weight swings at 2.26 rad/s. It reaches the glass at each end
// of the stronger swings, using the same gust as the model.
const swing=t=>Math.floor(t*2.26/Math.PI+.5)
const gust=t=>Math.sin(.77*t)*.5+.5
const footstep=stride=>Math.floor((2*stride-.36)/tau)

export function ambience(){
  let ctx,master,buses,muffle,volume=1,on=false,sleep
  let last=null,stride=0,view=null
  const sounds={},gains={},places={}

  function place(panner,[x,y,z]){
    if(panner.positionX){
      panner.positionX.value=x
      panner.positionY.value=y
      panner.positionZ.value=z
    }else panner.setPosition(x,y,z)
  }
  function source(name,gain,bus,at){
    const node=ctx.createBufferSource(),amp=ctx.createGain()
    node.buffer=sounds[name]
    amp.gain.value=gain
    let end=node.connect(amp)
    if(at){
      const panner=ctx.createPanner()
      panner.panningModel='equalpower'
      // Outdoor sounds are far away: they turn with the viewer but do not
      // fade as the viewer crosses the room.
      panner.refDistance=bus==='outside'?900:130
      place(panner,at)
      places[name]=panner
      end=amp.connect(panner)
    }
    end.connect(buses[bus])
    return {node,amp}
  }
  function build(){
    const Context=window.AudioContext||window.webkitAudioContext
    if(!Context)return
    ctx=new Context()
    master=ctx.createGain()
    master.gain.value=0
    master.connect(ctx.destination)
    buses={room:ctx.createGain(),outside:ctx.createGain()}
    muffle=ctx.createBiquadFilter()
    muffle.type='lowpass'
    buses.room.connect(master)
    buses.outside.connect(muffle).connect(master)
    for(const [name,draw] of Object.entries({...loops,...shots})){
      const data=name in loops?draw():level(draw())
      sounds[name]=ctx.createBuffer(1,data.length,rate)
      sounds[name].copyToChannel(data,0)
    }
    for(const [name,at,gain,bus] of beds){
      const {node,amp}=source(name,gain,bus,at)
      node.loop=true
      node.start()
      gains[name]=amp.gain
    }
    // Frames stop in a hidden tab. Do not leave a passing train there.
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)for(const name of ['train','purr'])ease(gains[name],0,.3)
    })
  }
  function ease(param,value,seconds){
    param.setTargetAtTime(value,ctx.currentTime,seconds)
  }
  function play(name,gain,at,bus='room'){
    const {node}=source(name,gain*between(.8,1.1),bus,at)
    node.playbackRate.value=between(.95,1.06)
    node.start()
  }
  function hear(x,y,z,heading){
    const ear=ctx.listener,a=heading*Math.PI/180
    place(ear,[x,y,z])
    if(ear.forwardX){
      ear.forwardX.value=Math.sin(a)
      ear.forwardZ.value=-Math.cos(a)
    }else ear.setOrientation(Math.sin(a),0,-Math.cos(a),0,1,0)
  }

  return {
    get waiting(){return on && !!ctx && ctx.state!=='running'},
    set volume(value){
      volume=value
      if(ctx && on)ease(master.gain,volume,.03)
    },
    // Browsers hold the context until a gesture. Calling this again from
    // one wakes it.
    enable(active){
      on=active
      clearTimeout(sleep)
      if(active){
        if(!ctx)build()
        if(!ctx)return
        ctx.resume().catch(()=>{})
        ease(master.gain,volume,.12)
      }else if(ctx){
        ease(master.gain,0,.03)
        sleep=setTimeout(()=>ctx.suspend(),200)
      }
    },
    update(t,heading,city,walker){
      const steps=walker?footstep(walker.stride):0
      const walked=!!walker && steps===stride+1 && walker.weight>.12
      const from=last
      stride=steps
      last=t
      if(!on || ctx?.state!=='running')return
      hear(walker?.x??0,walker?164:212,walker?.z??0,heading)
      if(view!==city){
        view=city
        ease(buses.room.gain,city?.1:1,.15)
        ease(buses.outside.gain,city?1.2:.6,.15)
        ease(muffle.frequency,city?9000:950,.15)
      }
      const x=(t%28-13.2)*76
      place(places.train,[663,29,x-146])
      ease(gains.train,.95*Math.exp(-((x/430)**2)),.05)
      const s=t%duration
      ease(gains.purr,.8*hold(s,62.5,64.2,68.2,69.8),.05)

      if(walked)play('step',.2*Math.min(1,.4+walker.weight))
      // Skip cues after a seek or a long pause between frames.
      if(from===null || t<=from || t-from>.4)return
      const start=from%duration,end=start+t-from
      for(const cue of cues){
        if((cue.t>start && cue.t<=end) || cue.t+duration<=end)play(cue.name,cue.gain,cue.at)
      }
      if(past(t,1)!==past(from,1))play('tick',.05,clock)
      if(swing(t)!==swing(from) && gust(t)>.62)play('chime',.11*gust(t),[228,245,66])
    }
  }
}
