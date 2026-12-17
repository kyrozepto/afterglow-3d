import {group,orb,tube,rod,ring,tau} from './model.js'
import {lock,loft,sculpt} from './figure.js'

export const skin='f3b49e'
const hair='6a4050', dark='432d48', ink='331f38'
function eye(head,s){
  const socket=group(head,5.85*s,-2.04,11.54,s*.355)
  const open=group(socket)
  orb(open,0,0,0,3.68,3.09,1.03,'fff1dc',false)
  orb(open,-.15*s,0,.71,2.28,3,.67,ink,false)
  orb(open,-.15*s,-.43,1.03,1.82,2.38,.5,'8b493f',false)
  orb(open,-.15*s,-1.61,1.23,1.36,.97,.38,'db8852',false)
  orb(open,-.15*s,.22,1.34,1.16,1.82,.43,'362039',false)
  orb(open,-.75,1.14,1.73,.69,.74,.23,'fff6e1',false)
  orb(open,.86,-1.42,1.67,.31,.3,.16,'fff8de',false)
  lock(open,[[-s*3.63,.3,.2,.09],[-s*2,2.22,.96,.45],[0,2.83,1.02,.68],
    [s*2.42,2.45,.85,.71],[s*3.77,1.56,.18,.63],[s*4.89,2.41,.05,.06]],ink)
  rod(open,[s*3.12,1.8,.65],[s*4.26,2.94,.36],.22,ink)
  tube(open,[[s*3.57,.32,.5],[s*3.1,-1.61,.4],[s*2.26,-2.38,.35]],.21,dark)
  sculpt(open)
  const brow=group(socket,0,4.7,-.17)
  tube(brow,[[-3*s,0,.5],[0,.52,.76],[3.33*s,.11,.16]],.38,dark)
  sculpt(brow)
  return (blink,smile)=>{
    open.scale.y=1-.947*blink
    open.position.y=.18*smile-.32*blink
    brow.position.y=4.7+.68*smile-.34*blink
    brow.rotation.z=-s*.11*smile
  }
}

function hairstyle(g){
  // A layered cap with a swept fringe and tapered locks around the ears.
  loft(g,[[-10,2,1,-8],[-8,11,7,-6],[-3,16.6,10,-5],[3,18,13,-3],
    [7,18,16,-1],[12,16,15,-1],[16,12,12,-1],[18.5,6,7,-1],[19.1,.2,.2,-1]],hair)
  for(let i=-4;i<=4;i++){
    const a=i*.305,x=Math.sin(a),z=Math.cos(a)
    const h=[0,-1.5,2.5,1,-.5,3,1.1,0,-2][i+4]
    const reach=i===0?2.7:i<0?-1.8:2.3
    lock(g,[[x*7-2,17.7,z*7,2.4,1.8],[x*13-1,13.6,z*12.3,4.98,3.31],
      [x*15,8.8,z*14.1,4.35,2.57],[x*15+.7*reach,5.5,z*14.4,2.69,1.82],
      [x*14+reach,h,z*15,.09,.12]],i%3===0?'724354':hair,true)
  }
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const a=i*.48+1.19,x=s*Math.sin(a),z=Math.cos(a)
      lock(g,[[x*8,17.1,z*9,2.31],[x*15,10,z*15,4.26],[x*16,4,z*15.5,3.7],
        [x*15,-3,z*15.2,2.87],[x*12+s*(i%2?1:3),-8-i%3*2,z*14-3,.12]],i%2?hair:'623a50',true)
      if(i===1 || i===3)lock(g,[[x*12,15,z*13,.17],[x*16.4,9,z*17,.83],[x*18.4,5,z*18,.26]],'915569')
    }
    lock(g,[[s*10,13,8,4],[s*13,6,9,3.3],[s*13.65,0,8.76,2.53],
      [s*13.42,-6,7.91,1.62],[s*11.3,-12,9.1,.14]],hair,true)
    // Little enamel star clips above the temples.
    const pin=group(g,s*16.47,6.3,7.75,s*1.1)
    rod(pin,[-2.5,-.2,.32],[3.5,1.38,.32],.44,'edac66')
    for(let i=0;i<5;i++){
      const a=i*tau/5
      orb(pin,Math.sin(a)*1.28,Math.cos(a)*1.28,.65,.8,1.22,.48,'ffdf9d',false).rotation.z=-a
    }
    orb(pin,0,0,1.17,1,1,.47,'eb7342',false)
  }
  lock(g,[[1,16,1,1.8],[4,20,-1,1.46],[5.1,22.1,1,1.09],[4,23,5,.7],[2,22.5,7,.12]],hair,true)
  lock(g,[[-2,16,0,1.3],[-3,19,-1,1.3],[-4,21,-4,.66],[-4,21.4,-7,.12]],hair)
}

export function portrait(parent){
  const head=group(parent), face=group(head)
  loft(face,[[-14,.7,.6,6.8],[-13,5.22,5.6,4.6],[-10,10.18,9.86,2.21],
    [-6,13.2,12.22,1.13],[-3,14.4,13.1,.43],[1,15.4,13.44],[6,15.4,13.58],
    [11,13.1,11.71],[15,6.2,5.2],[16,.4,.4]],skin)
  for(const s of [-1,1]){
    const ear=group(face,s*14.35,-3.8,3,s*.86)
    orb(ear,0,0,0,2.7,3.9,1.64,skin)
    orb(ear,0,.36,1.32,1.62,2.4,.57,'c57872',false)
    orb(ear,s*.33,-2.61,1.53,.88,.91,.72,'ffe2a4',false)
    const cheek=group(face,s*8.42,-5.92,10.43,s*.54)
    orb(cheek,0,0,-.12,2.58,.97,.5,'ee8a83',false)
    for(let i=-1;i<=1;i++)rod(cheek,[i*1.09-.34,-.49,.51],[i*1.09+.29,.65,.52],.109,'b96469')
  }
  loft(face,[[-6.15,.14,.12,13.24],[-5.61,.86,.62,13.67],[-4.74,.56,.66,13.52],
    [-3.41,.09,.1,13.34]],'e59d87',false)
  hairstyle(face)
  sculpt(face)
  const lips=group(head,0,-8.25,12.97)
  tube(lips,[[-1.8,.35,-.22],[-.64,-.02,0],[.74,.01,0],[1.82,.33,-.22]],.22,'8b484f')
  sculpt(lips)
  const gaze=[eye(head,1),eye(head,-1)]
  const braid=group(head,0,-1.5,-14)
  orb(braid,0,0,-2,6.5,5.84,6.4,dark)
  for(let i=0;i<4;i++){
    const x=(i%2?1:-1)*1.53
    orb(braid,x,-i*4.9,-6-i*1.59,5.4-i*.44,5.4,5.25-i*.31,hair).rotation.z=x*.35
    lock(braid,[[x*2,-i*4.9+3,-8-i*1.59,.18],[x*3,-i*4.9+1,-9-i*1.59,.6],
      [x*2,-i*4.9-2,-9.5-i*1.59,.07]],'94596a')
  }
  orb(braid,0,-19.2,-12,4.08,2.85,4.2,'b34d4c')
  ring(braid,0,-19.4,-12,4.13,.62,'ffbd65')
  for(const s of [-1,1]){
    lock(braid,[[0,-20,-12,2.9],[s*1.56,-24,-13,3.63],[s*2.56,-28,-13,2.5],[s*5,-31,-15,.13]],hair,true)
    orb(braid,s*3.94,-19,-15,3.2,2.41,1.85,'ed795e').rotation.z=s*.37
  }
  sculpt(braid)
  return {head,expression(blink,smile,swing){
    for(const move of gaze)move(blink,smile)
    lips.scale.set(.72+.62*smile,.85+smile,1)
    braid.rotation.x=.32-head.rotation.x*.85+.09*swing
    braid.rotation.z=.17*swing
  }}
}
