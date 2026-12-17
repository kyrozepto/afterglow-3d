import {V,PI} from './model.js'
import {smooth} from './figure.js'

// Continuous first derivative at each interior mark. Stop at an extremum,
// or when a coordinate is held, so feet and hips never overshoot a mark.
export function curve(keys,t){
  let i=0
  while(i<keys.length-2 && keys[i+1][0]<t)i++
  const a=keys[i-1],b=keys[i],c=keys[i+1],d=keys[i+2]
  const span=c[0]-b[0], u=Math.min(1,Math.max(0,(t-b[0])/span))
  const tangent=(p,q)=>p*q>0?2*p*q/(p+q):0
  return b.slice(1).map((v,k)=>{
    const j=k+1,dy=c[j]-v
    const start=a?tangent((v-a[j])*span/(b[0]-a[0]),dy):0
    const end=d?tangent(dy,(d[j]-c[j])*span/(d[0]-c[0])):0
    return v+u*(start+u*(3*dy-2*start-end+u*(start+end-2*dy)))
  })
}

// Root marks are time, X, Z and pelvis bearing. Footfalls specify liftoff,
// touchdown, side, landing X/Z and bearing. Negative side is the right shoe.
const hob=[-111,-265,-1.34],sink=[-56,-284,-3.12],mat=[-102,-256,.84]
const right=[-113.4,-275.1,-1.52],left=[-108.6,-254.9,-1.16]
const wallR=[-45.6,-284.2,-3.30],wallL=[-66.4,-283.8,-2.94]
const catR=[-108.94,-248.25,.66],catL=[-95.06,-263.75,1.02]
const outward={
  start:[right,left],
  marks:[[0,...hob],[.105,-109,-259,-1.67],[.215,-100,-258,-2.58],
    [.32,-90.7,-261,-3.11],[.45,-85,-256,-3.62],[.55,-76,-260,-3.73],
    [.68,-58,-273,-3.51],[.80,-57,-280,-3.27],[.9,-59,-282.5,-3.08],[1,...sink]],
  steps:[[.075,.26,-1,-79,-272,-3.39],[.282,.431,1,-94,-250,-3.21],
    [.457,.633,-1,-49,-273,-3.64],[.653,.812,1,...wallL],[.837,.961,-1,...wallR]]
}
const homeward={
  start:[wallR,wallL],
  marks:[[0,...sink],[.09,-52,-281,-2.87],[.235,-60,-272,-2.22],
    [.366,-71,-264,-1.87],[.47,-80,-267,-1.74],[.59,-89,-268,-1.53],
    [.733,-102,-261,-1.33],[.85,-108,-261,-1.27],[1,...hob]],
  steps:[[.076,.286,1,-77,-257,-1.74],[.309,.495,-1,-88,-276,-1.66],
    [.525,.724,1,...left],[.75,.931,-1,...right]]
}
const turnOut={
  start:[right,left],
  marks:[[0,...hob],[.13,-112,-269,-1.11],[.365,-105,-263,-.48],
    [.55,-100,-261,.06],[.75,-103,-253,.59],[1,...mat]],
  steps:[[.09,.361,1,-91,-260,.48],[.415,.698,-1,...catR],[.724,.933,1,...catL]]
}
const turnBack={
  start:[catR,catL],
  marks:[[0,...mat],[.14,-99,-260,.61],[.34,-106,-259,.16],
    [.54,-110,-253,-.52],[.81,-112,-265,-1.21],[1,...hob]],
  steps:[[.095,.35,-1,-121,-252,-.55],[.387,.614,1,-100,-252,-.44],
    [.63,.828,-1,...right],[.841,.964,1,...left]]
}
const moves=[
  [17.28,20.86,outward],[24.42,27.58,homeward],[34.26,37.64,outward],
  [40.83,43.28,homeward],[58.54,60.89,turnOut],[74.69,77.14,turnBack]
]

function shoe(route,s,t){
  let [x,z,yaw]=route.start[s<0?0:1]
  for(const [a,b,side,px,pz,heading] of route.steps){
    if(s!==side || t<a-.04)continue
    if(t>b+.046){x=px; z=pz; yaw=heading;continue}
    const u=smooth(a,b,t),arch=Math.sin(PI*u)
    const stride=Math.hypot(px-x,pz-z)
    const power=Math.min(1,stride/31)
    // Toe-off rolls around the front rim. At heel strike the toe comes
    // down last. Both rotations have settled before this leg bears weight.
    const roll=curve([[a-.04,0],[a,.105],[a+(b-a)*.24,.31],
      [b-(b-a)*.15,-.157],[b,-.093],[b+.046,0]],t)[0]*power
    const turn=yaw+(heading-yaw)*smooth(a-.015,b-.019,t)
    const pivot=roll>0?17.5:-9.15
    const shift=(1-Math.cos(roll))*pivot
    const out=s*arch*(1.7+power*1.4)
    return {x:x+(px-x)*u+out*Math.cos(turn)+shift*Math.sin(turn),
      z:z+(pz-z)*u-out*Math.sin(turn)+shift*Math.cos(turn),
      yaw:turn,roll,h:Math.sin(roll)*pivot+arch*(1.61+power*2.48)}
  }
  return {x,z,yaw,h:0,roll:0}
}

// Sample different parts of the same performance at slightly different
// times. The gaze finds a destination first, then shoulders, hips and feet.
export function walk(t){
  const [start,end,route]=moves.find(([,end])=>t<=end+.31)??moves[0]
  const length=end-start
  const u=t>end+.31?-1:(t-start)/length
  const [x,z,yaw]=curve(route.marks,u)
  const chest=curve(route.marks,u+.118/length)[2]
  const look=curve(route.marks,u+.375/length)[2]
  const lag=curve(route.marks,u-.18/length)[2]-yaw
  let sway=0,bob=0,swing=0,drive=0
  for(const [a,b,s] of route.steps){
    const wave=delay=>Math.sin(PI*smooth(a-.048+delay,b+.023+delay,u))
    sway+=s*wave(0)
    bob+=wave(0)**2
    drive+=s*wave(-.052)
    swing+=s*wave(.066)
  }
  const active=smooth(-.08,.16,u)*(1-smooth(.82,1.065,u))
  const plants=[shoe(route,-1,u),shoe(route,1,u)]
  return {x,z,yaw,plants,chest,look,sway,bob,drive,swing,lag,active}
}

// Touchdown times and places, for the sound of the slippers.
export const footfalls=moves.flatMap(([start,end,route])=>
  route.steps.map(([,land,,x,z])=>({t:start+land*(end-start),x,z})))
