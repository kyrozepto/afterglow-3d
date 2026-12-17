import {group,orb,tube,ring,PI,tau,V} from './model.js'
import {blend,hold,flexible,sculpt,shadow,smooth,duration} from './figure.js'
import {kittenFace,collar,paw,cream,gray} from './kitten.js'

import {prowl} from './prowl.js'
const up=V(0,1,0)


function yarn(world){
  const g=group(world)
  g.name='Yarn'
  orb(g,0,0,0,4,4,4,'cb4948')
  for(let i=0;i<11;i++){
    const loop=ring(g,0,0,0,3.96,.26,i%2?'f88d69':'e56656')
    loop.rotation.set(i*.59,i*.75,i*.34)
  }
  tube(g,[[2,-2.5,0],[5.3,-1.38,0],[6,1,.78],[7,.78,1.86]],.38,'d06261')
  sculpt(g)
  const shade=shadow(world,7,6)
  return t=>{
    const a=smooth(30.32,32.22,t),b=smooth(40.12,42.41,t)
    const roll=a-b
    g.position.set(-53-14*roll,4.14+2.45*Math.sin(a*PI*3)**2+1.37*Math.sin(b*PI*2)**2,-219+21*roll)
    g.rotation.set(5.25*roll,.27,3.5*roll)
    shade(g.position,.061)
    return g.position
  }
}
function tail(root){
  const fur=flexible(root,gray,21,true,13,j=>j>=18?cream:j===14 || j===15 || j===9?'625e80':null)
  return (rump,sit,a,trail,walk)=>{
    const points=[]
    for(let i=0;i<=20;i++){
      const u=i/20
      const sway=Math.sin(a*51-u*2.91)+.47*Math.cos(a*83-u*4.7)
      const curl=u*2.78
      const p=rump.clone().add(V(
        -8.2*u*u*sway-9*trail*u+3*walk*u,
        -1.7+32.1*u*u*(1.78-.97*u)+3*u*Math.sin(a*15+u*5),
        -4-13*Math.sin(curl)+6*u*u*Math.cos(a*37-u*3)
      ))
      const floor=rump.clone().add(V(-10.2*(1-Math.cos(curl))+3*sway*u,
        -7.11+1.92*Math.sin(a*36-4*u)*u,-5-11.7*Math.sin(curl*1.47)+3*u*sway))
      floor.y=Math.max(2.9,floor.y)
      points.push([p.lerp(floor,sit),i===20 ? .14:3.51-.88*u-(i===19 ? .46:0)])
    }
    fur(points)
  }
}

export function cat(world){
  const root=group(world)
  const {head,blink}=kittenFace(root)
  root.name='Cat'
  head.name='Cat head'
  const bell=collar(root)
  const swish=tail(root)
  const toy=yarn(world)
  const shade=shadow(root,16,29)
  const fur=flexible(root,cream,19,true,36,(j,a)=>{
    const patch=Math.cos(a-.48)+.057*(j-6)**2
    if(patch<-.29)return j===6?'797994':gray
    if(Math.cos(a+1.5)+.093*(j-10)**2<-.57)return gray
  })
  const limbs=[]
  for(const s of [-1,1])for(const front of [false,true]){
    limbs.push({s,front,footpad:paw(root),shade:shadow(root,5,7),
      leg:flexible(root,cream,8,true,13)})
  }
  return t=>{
    const a=tau*t/duration
    const {x,z,yaw,phase,active,look,trail,twist,paw:step}=prowl(t)
    const hind=Math.sin(phase-.64)*active
    const fore=Math.sin(phase-2.05)*active
    root.position.set(x,.11,z)
    root.rotation.y=yaw
    const rest=(b,c,d,e)=>hold(t,b,c,d,e)
    const sit=1-rest(2.38,3.54,13.57,14.58)-rest(17.35,18.6,46.45,47.61)-
      rest(51.3,52.36,58.46,59.95)-rest(69.15,70.49,88.46,89.83)
    const stretch=rest(8.9,10.14,10.83,11.73)+rest(77.83,79.14,80.16,81.47)
    const wash=rest(13.96,14.72,16.85,17.65)+rest(92,92.66,94.4,95.46)
    const lick=wash*(.5+.5*Math.sin(a*151))
    const rub=rest(62.57,63.58,67.63,69)
    const bat=rest(29.38,30,30.42,31.46)+rest(39.32,39.91,40.27,41.38)
    const sniff=rest(25.91,27.52,28.4,29.27)+rest(36.82,37.79,38.58,39.32)
    const glance=rest(1.09,2.7,4.89,6.92)+rest(47.99,49.23,51,52)
    const spring=.48*Math.sin(a*36)
    const rump=V(.41*Math.sin(a*39)+1.11*hind+2.52*twist,
      21.1-11.1*sit+4*stretch+spring+.72*active*Math.sin(phase*2-.73),-10+5.2*sit+.62*hind)
    const chest=V(.88*fore+2.57*twist,
      22.5+5.2*sit-11*stretch-6*sniff+spring+.75*active*Math.sin(phase*2-3.26),9-4*sit+5*stretch)
    const neck=chest.clone().add(V(0,5.14,3))
    const spine=[]
    const axis=chest.clone().sub(rump).normalize()
    for(let j=0;j<5;j++){
      const angle=j*PI/10
      const radius=Math.max(.09,9.86*Math.sin(angle))
      spine.push([rump.clone().addScaledVector(axis,-8.68*Math.cos(angle)),radius])
    }
    for(let j=0;j<=9;j++){
      const u=j/9,p=blend(rump,chest,u)
      p.y+=Math.sin(PI*u)*(.27+1.18*sit)
      p.z-=2.31*sit*Math.sin(PI*u)
      p.x-=Math.sin(PI*u)*(twist*2.9+.53*fore)
      const w=9.86-1.47*smooth(.1,.7,u)
      spine.push([p,w,w+.91*Math.sin(PI*u)])
    }
    for(let j=1;j<=5;j++){
      const angle=j*PI/10
      spine.push([chest.clone().addScaledVector(axis,9*Math.sin(angle)),Math.max(.1,8.39*Math.cos(angle))])
    }
    fur(spine)
    swish(rump,sit,a,trail,fore)
    bell.position.copy(neck)
    bell.rotation.x=.58-.31*sit
    shade(V(0,0,0),.016)
    head.position.copy(neck).add(V(.41*Math.sin(a*42)+3.12*look,5.91-2*sniff+1.24*rub-2.71*wash-1.56*active+.42*fore,5.45-2.11*sit+sniff))
    head.rotation.set(-.37-.13*sit-.2*glance-.36*rub+.75*sniff+.78*wash+.17*lick+.087*Math.sin(a*31),
      look*.91+(-.17+.37*Math.sin(a*14)+.15*Math.sin(a*39)-.66*glance+.36*wash)*(1-.81*active),
      .084*Math.sin(a*21)+.24*rub*Math.cos(a*43)-.19*glance,'YXZ')
    blink(Math.max(Math.max(0,Math.sin(a*23+.63*Math.cos(a*15)))**86,rub*.98,lick),Math.sin(a*76)**13,lick)
    const ball=toy(t).clone().sub(root.position).applyAxisAngle(up,-yaw)
    for(const {s,front,leg,footpad,shade} of limbs){
      const {p,heading,roll,swing}=step(s,front)
      const base=front?chest:rump
      const top=base.clone().add(V(s*(front?5.28:6.21),1.17*swing,
        s*(front?1.52*fore:1.23*hind)+(front?1.5:-1.5)*s*twist))
      if(front){
        p.z+=10.3*stretch
        if(s===1)p.lerp(head.position.clone().add(V(4,-9.64-1.42*lick,7.7)),wash)
        if(s===-1)p.lerp(V(ball.x,5.34+3.5*Math.sin(t*6),Math.min(27,ball.z-4.21)),bat)
      }else{
        p.z+=10.71*sit-2.69*stretch
        p.x+=s*2.21*sit
      }
      footpad.position.copy(p)
      footpad.rotation.set(roll-(front && s===1?wash*.83:0),heading+.09*s,0,'YXZ')
      shade(p,.026,0,p.y<7)
      const bend=blend(top,p,.46).add(V(s*.37,0,front?-3.1-2.21*swing:5.67+1.46*swing))
      const heel=blend(top,p,.73).add(V(0,0,front?-.93-2.9*swing:-3.35-4.84*sit-1.48*swing))
      leg([[top.clone().add(V(0,4,0)),1.52],[top,front?3.56:5.06],[blend(top,bend,.46),front?3.59:5.74],
        [bend,front?3.11:5.37],[blend(bend,heel,.54),front?2.58:4.18],[heel,front?2.64:3.2],
        [blend(heel,p,.77),2.51],[p,1.97]])
    }
    return head.position.clone().applyAxisAngle(up,yaw).add(root.position)
  }
}
