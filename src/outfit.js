import * as T from 'three'
import {group,orb,rod,tube,V,tau} from './model.js'
import {loft,sculpt,flexible,joint,blend,shadow} from './figure.js'
import {skin} from './portrait.js'

const cloth='88a4dc', hem='617cba', fleece='b9d2ee', piping='ecdac7'
const dark='414367', denim='535c90'

export function hoodie(parent){
  const g=group(parent)
  loft(g,[[37,4,4],[46,6.36,6.37],[56,5.44,5.7,1],[61,7,6.7,1]],skin)
  loft(g,[[-5,17.7,12.45],[-3,19.11,13],[2,19,13.43],[3,20.2,14.54],
    [6,20.7,14.5],[10,19.8,14.62],[13,19.3,14.1],[14.56,19.65,14.31],
    [19,18.43,13.56],[24,18,13.12],[33,19.6,14,.54],[40,20.22,12.42],
    [45,19.2,10.81],[48,15.5,9],[50,8,7]],cloth,true,(p,a,j)=>{
    p.x+=.48*Math.sin(4*a+j*.54)
    p.y+=1.5*Math.sin(a+j*.19)+.58*Math.cos(3*a-.62*j)
    p.z+=.44*Math.cos(a*7+j*.32)
  })
  loft(g,[[-6,18,12.9],[-5.52,19.42,13.71],[.38,19.3,13.5],[1.1,18.2,12.7]],hem)
  loft(g,[[-4.38,19.52,13.91],[-3.68,19.52,13.91]],'b5c1eb',false)
  // Folded hood and contrasting piping at the nape.
  loft(g,[[26,3,2,-15],[27,9,4,-14],[31,15,6,-12],[38,18,8,-12],
    [43,19,7.3,-10],[48,15.4,5,-8],[51,9,4,-7]],hem)
  for(const s of [-1,1]){
    tube(g,[[0,29,-18],[s*8,32,-18.5],[s*15,38,-16.71],[s*17,44,-11]],.33,'92abe0')
    tube(g,[[0,46,10.39],[s*8,50,6.74],[s*12,49,-4],[s*13,46,-12],[s*8,44,-17],[0,43,-18]],4.06,cloth,true)
    tube(g,[[s*3,47,12.47],[s*9,52,7.45],[s*14,52,-4],[s*13,48,-13],[s*9,46,-18],[0,45,-20.9]],.58,fleece)
    orb(g,4*s,44,12.71,1.3,1.31,.93,dark,false)
    tube(g,[[s*4,44,13],[s*4.36,40,15],[s*4.7,32,15.88],[s*4.18,26+s*2,14.52]],.47,piping)
    rod(g,[s*4.18,26+s*2,14.52],[s*4.2,23+s*2,14.22],.67,'c3875d')
    const seam=[[s*8,16,13.49],[s*10,13,13.57],[s*14,9,10.98],[s*15,5,10.46]]
    tube(g,seam,1.14,hem)
    tube(g,seam.map(([x,y,z])=>[x,y+.25,z+.68]),.52,fleece)
    for(let i=0;i<3;i++)tube(g,[[s*16,6+i*7,-8],[s*19.45,4+i*7,-3],[s*19.58,5+i*7,0]],.32,hem)
  }
  // Tiny sleeping cat embroidery on the pocket.
  orb(g,-1.2,10,14.65,4.4,2.13,.68,piping,false)
  orb(g,2,11,14.91,2.61,2.38,.61,piping,false)
  for(const s of [-1,1]){
    orb(g,2+s*1.76,12.72,15.06,.65,1.55,.42,piping,false).rotation.z=s*-.38
    rod(g,[2+s*.65,11.11,15.55],[2+s*1.36,11.08,15.55],.18,dark)
  }
  return sculpt(g)
}

function slipper(parent){
  const foot=group(parent)
  loft(foot,[[.05,.25,.25,4],[.42,6.6,13.48,4.2],[2,6.95,13.92,4.1],[3.3,6.7,13.61,4.2],[3.6,.25,.32]],'9c6474')
  loft(foot,[[2.7,6.64,13.38,4.16],[3.72,6.83,13.61,4.16],[4.31,6.37,13.14,4.16]],piping)
  orb(foot,0,6,4,6.11,3.7,12.84,'e4c9be')
  for(let i=0;i<22;i++){
    const a=tau*i/22
    orb(foot,6.09*Math.sin(a),5.82,4.22+12.34*Math.cos(a),1.55,1.79,2,'9ab5df',false)
  }
  orb(foot,0,8.24,10,7.14,4.77,7.85,fleece)
  for(const s of [-1,1]){
    orb(foot,4.13*s,12.18,7.84,1.48,2.8,1.87,fleece).rotation.z=-.48*s
    orb(foot,2.66*s,11.11,15.06,.57,.56,.59,dark,false)
  }
  orb(foot,0,10.57,16.6,.68,.48,.59,'c67579',false)
  return sculpt(foot)
}

export function leg(parent,s){
  const shoe=slipper(parent), stand=shadow(parent,11,19)
  shoe.name=s===1?'Left slipper':'Right slipper'
  const pants=flexible(parent,denim,8)
  const trim=flexible(parent,'8391c4',4,false)
  const shin=flexible(parent,skin,11)
  const sock=flexible(parent,'f1ddd5',5)
  const stripe=flexible(parent,hem,3,false)
  return (hip,base,ankle,foot,forward,right,ground)=>{
    shoe.position.copy(base)
    shoe.rotation.set(foot.roll,foot.yaw,0,'YXZ')
    stand(base,ground+.05,foot.yaw)
    const pole=forward.clone().lerp(V(Math.sin(foot.yaw),0,Math.cos(foot.yaw)),.46)
    const knee=joint(hip,ankle,pole.addScaledVector(right,s*.14),36,35.4)
    const thigh=u=>blend(hip,knee,u), calf=u=>blend(knee,ankle,u)
    const bend=blend(thigh(.91),calf(.1),.5)
    pants([[thigh(-.2),6],[thigh(-.07),10.37,11],[thigh(.12),10.73,11.74],[thigh(.36),10.34,10.63],
      [thigh(.59),10.57,10.3],[thigh(.77),11.3,10.41],[thigh(.84),11.14,10.38],[thigh(.85),6.51]],right)
    trim([[thigh(.743),11.21,10.45],[thigh(.75),11.49,10.6],[thigh(.794),11.52,10.59],[thigh(.8),11.2,10.42]],right)
    shin([[thigh(.62),7.62],[thigh(.83),6.57],[thigh(.94),5.9],[bend,5.7],[calf(.08),5.58],
      [calf(.2),5.64],[calf(.33),5.89],[calf(.5),5.33],[calf(.77),4.15],[ankle,3.76],[calf(1.08),3]],right)
    sock([[calf(.68),4.75],[calf(.7),5.06],[calf(.84),4.65],[calf(.92),4.93],[calf(1.06),4.31]],right)
    stripe([[calf(.728),5.09],[calf(.744),5.12],[calf(.76),5.08]],right)
  }
}

function palm(parent,s){
  const g=group(parent)
  g.name=s===1?'Left hand':'Right hand'
  orb(g,0,0,0,4.06,2.46,4.78,skin)
  sculpt(g)
  const thumb=group(g,-2.84*s,-.26,.08)
  orb(thumb,0,0,2.45,1.53,1.51,3.53,skin)
  sculpt(thumb)
  const fingers=Array.from({length:4},()=>flexible(g,skin,6,false,9))
  const facing=new T.Quaternion().setFromEuler(new T.Euler(-1.53,.39,0,'YXZ'))
  return (end,axis,angle,wave)=>{
    g.position.copy(end)
    g.quaternion.setFromUnitVectors(V(0,0,1),axis)
    g.rotateZ(angle)
    g.quaternion.slerp(facing,wave)
    thumb.rotation.set(.43*(1-wave),-s*(.29+.74*wave),0)
    fingers.forEach((finger,i)=>{
      const x=s*(i-1.5)*1.73, curl=1-wave
      const length=7.15-.89*Math.abs(i-1)
      const p=V(x,-.31,2.61)
      const q=V(x*(1+.19*wave),-.88*curl,3.69+length*.25)
      const r=V(x*(1+.32*wave),-2.56*curl,4.6+length*.38*wave)
      const tip=V(x*(1+.5*wave),-3.16*curl,3.24+wave*length)
      finger([[p,1.13],[q,1.01],[r,.95],[blend(r,tip,.76),.89],[tip,.69],[blend(r,tip,1.23),.11]])
    })
  }
}
export function arm(parent,s){
  const hand=palm(parent,s)
  const sleeve=flexible(parent,cloth,16,true,20)
  const cuff=flexible(parent,hem,5)
  const welt=flexible(parent,fleece,3,false)
  const wrist=flexible(parent,skin,3)
  return (start,end,forward,right,palmAngle,wave)=>{
    const elbow=joint(start,end,V(0,-1,0).addScaledVector(right,s*.58).addScaledVector(forward,-.39),26.7,28.3)
    const front=blend(elbow,end,.81)
    const a=u=>blend(start,elbow,u),b=u=>blend(elbow,end,u)
    const arc=u=>blend(blend(a(.68),elbow,u),blend(elbow,b(.33),u),u)
    const guide=right.clone().addScaledVector(forward,.36*s).normalize()
    sleeve([[a(-.27),2.1],[a(-.16),7.5],[a(.05),9.85],[a(.23),9.53],[a(.49),8.61],[a(.59),9.1],
      [arc(0),8.25],[arc(.26),8.65],[arc(.52),9.04],[arc(.8),9.37],[arc(1),9.21],
      [b(.46),8.54],[b(.51),8.95],[b(.61),8.49],[b(.69),6.23],[b(.7),4.11]],guide)
    cuff([[b(.65),5.9],[b(.68),6.24],[b(.805),5.47],[b(.847),5.11],[b(.85),3]],guide)
    welt([[b(.777),5.73],[b(.8),5.65],[b(.815),5.54]],guide)
    wrist([[b(.78),3.76],[b(.9),3.21],[end,3]],guide)
    hand(end,end.clone().sub(front).normalize(),palmAngle,wave)
  }
}
