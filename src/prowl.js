import {tau,PI,V} from './model.js'
import {smooth} from './figure.js'
import {curve} from './steps.js'

// X, Z and bearing through each continuous walk. Curved approaches let the
// front quarters turn into the next step before the haunches come around.
const watch=[-66,-217,.49], shoes=[-79,-235,-2.32], wash=[-70,-225,.98]
const yarn=[-47,-244,-.24], crouch=[-64,-222,-.12], wait=[-79,-222,-2.81]
const rub=[-60,-206,-2.32], stretch=[-79,-205,.14]
const walks=[
  [[3.53,...watch],[4.13,-64,-211,-.3],[4.82,-71,-207,-1.79],
    [5.46,-80,-218,-2.91],[6.48,...shoes]],
  [[11.68,...shoes],[12.27,-84,-234,-1.04],[12.92,-82,-225,.33],[13.62,...wash]],
  [[18.83,...wash],[19.54,-59,-226,2.13],[20.43,-41,-241,2.63],[21.28,-36,-248,3.58],
    [22.03,-43,-251,5.02],[22.95,-47,-244,tau-.24]],
  [[31.46,...yarn],[32.07,-50,-235,-.62],[32.76,-61,-225,-.67],[33.28,...crouch]],
  [[42.58,...crouch],[43.32,-68,-211,-.87],[44.08,-80,-206,-1.78],[44.81,-83,-211,-3.31],
    [45.49,-80,-218,-3.37],[46.22,...wait]],
  [[53.03,...wait],[53.8,-79,-234,-3.88],[54.61,-66,-235,-4.96],[55.48,-52,-220,-5.89],
    [56.36,-48,-206,-6.6],[57.26,-53,-200,-7.72],[58.14,-60,-206,-tau-2.32]],
  [[70.58,...rub],[71.31,-71,-216,-1.96],[72.07,-82,-216,-1.06],[73.18,...stretch]],
  [[82.21,...stretch],[83.18,-72,-197,1.38],[84.29,-52,-207,2.52],[85.54,-50,-232,3.49],
    [86.31,-61,-239,4.84],[87.13,-70,-231,5.96],[88.1,-66,-217,tau+.49]]
]

const up=V(0,1,0)
function anchor(pose,side,front,bend=0){
  const [x,z,yaw]=pose
  return {at:V(side*((front?4.46:5)+bend*2.71),0,front?11:-10).applyAxisAngle(up,yaw).add(V(x,0,z)),yaw}
}

// Tabulate travelled distance, including the outside paws' arc through
// turns. This keeps the stride tied to speed and still allows random seeks.
function prepare(keys){
  const start=keys[0][0],end=keys.at(-1)[0]
  let distance=0
  const samples=[],count=Math.ceil((end-start)*48)
  for(let i=0;i<=count;i++){
    const t=start+(end-start)*i/count
    const [x,z,yaw]=curve(keys,t)
    if(i){
      const prev=samples[i-1]
      distance+=Math.hypot(x-prev.x,z-prev.z,(yaw-prev.yaw)*12)
    }
    samples.push({x,z,yaw,d:distance,t})
  }
  const cycles=Math.max(2,Math.round(distance/17.5))
  const span=cycles+.12
  function when(phase){
    const d=distance*Math.min(1,Math.max(0,phase/span))
    const i=samples.findIndex(p=>p.d>=d)
    if(i<1)return i<0?end:start
    const a=samples[i-1],b=samples[i]
    return a.t+(b.t-a.t)*(d-a.d)/(b.d-a.d)
  }
  // Lateral four-beat walk. Each hind paw leads the forepaw on that side.
  const legs=[]
  for(const side of [-1,1])for(const front of [false,true]){
    const offset=(side>0 ? .5:0)+(front ? .22:0)
    const steps=[]
    let from=anchor(curve(keys,start),side,front)
    for(let i=0;i<cycles;i++){
      const phase=i+offset
      const target=i===cycles-1?end:when(phase+.614)
      const bend=Math.min(1,Math.abs(curve(keys,target+.23)[2]-curve(keys,target-.23)[2]))
      const to=anchor(curve(keys,target),side,front,i===cycles-1?0:bend)
      const stride=from.at.distanceTo(to.at)
      steps.push({from,to,lift:when(phase),land:when(phase+.396),height:Math.min(4.22,stride*.25)})
      from=to
    }
    legs.push(steps)
  }
  // In a tight pivot the inside paw can occupy the next footprint. Resolve
  // these once in the plan, never by moving a planted paw during playback.
  const contacts=legs.flatMap(steps=>[
    {p:steps[0].from.at,start,end:steps[0].lift,fixed:true},
    ...steps.map(({to,land},i)=>({p:to.at,start:land,end:steps[i+1]?.lift??end,fixed:i===steps.length-1}))
  ])
  for(const foot of contacts)for(const other of contacts){
    if(foot===other || foot.fixed || foot.start>other.end || other.start>foot.end)continue
    const d=foot.p.distanceTo(other.p)
    if(d<8)foot.p.addScaledVector(foot.p.clone().sub(other.p).normalize(),(8-d)*(other.fixed?1:.78))
  }
  return {start,end,samples,legs,keys,span,distance}
}
const routes=walks.map(prepare)

export function prowl(t){
  const route=routes.find(w=>w.end+.42>=t)??routes.at(-1)
  const {start,end,keys,samples,span,distance,legs}=route
  const [x,z,yaw]=curve(keys,t)
  const index=Math.min(samples.length-1,Math.max(0,(t-start)/(end-start)*(samples.length-1)))
  const i=Math.floor(index),a=samples[i],b=samples[Math.min(i+1,samples.length-1)]
  const phase=(a.d+(b.d-a.d)*(index-i))/distance*span*tau
  const active=smooth(start-.15,start+.32,t)*(1-smooth(end-.28,end+.17,t))
  const look=curve(keys,t+.34)[2]-yaw
  const trail=curve(keys,t-.31)[2]-yaw
  const twist=curve(keys,t+.16)[2]-curve(keys,t-.16)[2]
  const feet=legs.map((steps,i)=>{
    const side=i<2?-1:1
    const {from,to,lift,land,height}=steps.find(step=>t<step.land)??steps.at(-1)
    const u=smooth(lift,land,t),air=Math.sin(PI*u)
    const p=from.at.clone().lerp(to.at,u).sub(V(x,0,z)).applyAxisAngle(up,-yaw)
    p.x+=side*air*1.12
    p.y=2.38+air*height*(1.2-.4*u)
    const heading=from.yaw+(to.yaw-from.yaw)*u-yaw
    return {p,heading,roll:air*(.81-1.26*u),swing:air}
  })
  // A swinging paw clears the toes of its supporting neighbour as it passes.
  for(const foot of feet)for(const other of feet){
    if(foot.swing<=other.swing)continue
    const gap=Math.hypot(foot.p.x-other.p.x,foot.p.z-other.p.z)
    const lift=1-smooth(2,8,gap)
    foot.p.y=Math.max(foot.p.y,2.38+lift*5.77*smooth(0,.4,foot.swing))
  }
  const paw=(side,front)=>feet[(side>0?2:0)+(front?1:0)]
  return {x,z,yaw,phase,active,look,trail,twist,paw}
}

// Forepaw landings, for the bell on the cat's collar.
export const pawfalls=routes.flatMap(({legs})=>[legs[1],legs[3]].flatMap(steps=>
  steps.map(({land,to})=>({t:land,x:to.at.x,z:to.at.z}))))
