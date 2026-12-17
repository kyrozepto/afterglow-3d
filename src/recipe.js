import {group,cyl,dish,rod,ring,orb,V,tau} from './model.js'
import {flexible,sculpt,hold,blend} from './figure.js'

export function utensils(parent){
  const sticks=group(parent)
  sticks.name='Chopsticks'
  for(const s of [-1,1]){
    rod(sticks,[s*.45,0,0],[s*1.32,29,0],.52,'733533',true)
    for(const j of [23,24.3,27])rod(sticks,[s*1.2,j,0],[s*1.2,j+.62,0],.63,'eab062')
  }
  sculpt(sticks)
  const strings=Array.from({length:4},(_,i)=>flexible(parent,i%2?'ffd880':'efaa52',13,false,7))
  const rest=V(-176.6,97.64,-252.2)
  const across=V(.74,0,-.673).normalize()
  return (t,phase)=>{
    const lift=hold(t,2.5,4.4,5.4,7.2)+hold(t,11,12.3,13,14.2)*.61+
      hold(t,48.8,50.3,52.7,54)*.93+hold(t,82,84,85.6,87)+hold(t,90,91.4,92.1,93.7)*.71
    const park=hold(t,14.2,16.37,44.2,46.1)+hold(t,55.4,57.62,78.1,80.3)
    const release=hold(t,16.38,17.43,43.21,44.2)+hold(t,57.64,58.6,77.2,78.1)
    const radius=5.73-4.17*lift
    const tip=blend(V(-168+radius*Math.cos(phase),92.2+lift*28.5,
      -261+radius*Math.sin(phase)),rest,park)
    tip.y+=13*Math.sin(park*Math.PI)
    const axis=blend(V(.35+.13*Math.cos(phase),.92-.38*lift,-.25+.11*Math.sin(phase)),across,park).normalize()
    sticks.position.copy(tip)
    sticks.quaternion.setFromUnitVectors(V(0,1,0),axis)
    sticks.rotateY(.41)
    strings.forEach((strand,i)=>{
      const height=Math.max(0,tip.y-95.54)
      const line=[]
      for(let j=0;j<=12;j++){
        const v=j/12,k=i*1.74+v*4.4+phase*.49
        line.push([V(tip.x+Math.sin(k)*v*2.2+.34*i,tip.y+.14-height*v,tip.z+v*.88*Math.cos(k*2.2)+.28*i),
          lift>.12 ? .29 : 0])
      }
      strand(line)
    })
    return {grip:tip.clone().addScaledVector(axis,21.5),release,lift}
  }
}

// Keep bowl, fingers and falling scallions on a shared timeline.
export function garnish(parent){
  const dishware=group(parent)
  dishware.name='Scallion bowl'
  dish(dishware,0,0,0,8.42,5.73,'77b6c6')
  ring(dishware,0,5.7,0,8.2,.42,'fff0cb')
  for(let i=0;i<14;i++)orb(dishware,7.15*Math.cos(tau*i/14),4.01,7.15*Math.sin(tau*i/14),.7,.67,.67,'39698e',false)
  sculpt(dishware)
  const herbs=group(dishware)
  for(let i=0;i<36;i++){
    const r=Math.sqrt(i)*1.07
    ring(herbs,Math.cos(2.4*i)*r,4.1+1.26*Math.sin(i),Math.sin(2.4*i)*r,.96,.4,i%2?'8eb842':'518a51')
  }
  sculpt(herbs)
  const bits=Array.from({length:15},(_,i)=>{
    const bit=group(parent)
    cyl(bit,0,0,0,.9,1.43,i%2?'abc659':'67993c',.98,false,7)
    return sculpt(bit)
  })
  const place=V(-54,76.6,-335)
  return (t,pivot,forward)=>{
    const pick=hold(t,22.5,24,37.85,39.6)
    const reach=hold(t,21.16,22.5,39.6,40.92)
    const pour=hold(t,28,29.6,32.46,34.12)
    const tip=hold(t,29.7,30.54,31.86,32.4)
    const carry=pivot.clone().addScaledVector(forward,39)
    carry.y+=21
    const p=blend(blend(place,carry,pick),V(-156,112+2*Math.cos(t*8),-260),pour)
    p.y+=8*Math.sin(pick*Math.PI)
    dishware.position.copy(p)
    dishware.rotation.z=tip*1.42
    herbs.scale.y=1-.82*hold(t,30.1,31.82,42,45)
    for(const [i,bit] of bits.entries()){
      const w=(t-30.18-i*.091)/.57
      bit.visible=w>=0 && w<1
      if(bit.visible){
        bit.position.set(-159.5-w*9+Math.cos(i)*3,108-13*w*w,-261+4*Math.sin(i*12))
        bit.rotation.set(i+t*9,0,w*5)
      }
    }
    return {p,reach}
  }
}
