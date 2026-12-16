import {box,group,patch,orb,rod,cyl,ring,tube,PI,tau,finish} from './model.js'
import {leaf} from './props.js'

// Each flower faces out of its own local XY plane. Two facets meet down the
// middle of a petal, leaving a crease that catches light as the stem sways.
function blossom(g,x,y,z,r,turn,tilt,petals,palette){
  const head=group(g,x,y,z,turn)
  head.rotation.order='YXZ'
  head.rotation.x=-tilt
  head.scale.setScalar(r)
  const large=petals>10
  for(let j=0;j<petals;j++){
    const a=j*tau/petals
    const q=group(head)
    q.rotation.z=a
    const h=.94+.107*Math.sin(j*16), w=(large?.188:.298)*h
    const curl=.16+.139*Math.cos(j*21)
    const tone=palette[j%palette.length]
    for(const s of [-1,1])patch(q,[[0,.13,0],[s*w,.63,curl+.07],[s*w*.59,h-.04,curl],[0,h,curl*.76],[0,.58,-.04]],tone)
  }
  const d=large?.384:.272
  orb(head,0,0,.075,d,d,.202,large?'723422':'e79229',false)
  if(large) for(let j=0;j<13;j++){
    const a=j*tau/13
    orb(head,.29*Math.sin(a),.29*Math.cos(a),.209,.045,.045,.043,'f8a13a',false)
  }
}

export function bouquet(g,x,y,z,scale=1){
  const vase=group(g,x,y,z)
  vase.scale.setScalar(scale)
  const ceramic=finish(group(vase),'glaze')
  cyl(ceramic,0,.76,0,5.2,1.52,'507b81',4.62)
  orb(ceramic,0,7.02,0,6.76,7.31,6.76,'488e93')
  cyl(ceramic,0,14,0,3.1,5.8,'4e99a3',4.09)
  ring(ceramic,0,17,0,3.11,.46,'b3c8c2')
  cyl(ceramic,0,17,0,2.8,.19,'263c52',2.8,false)
  for(const h of [6.7,8])ring(ceramic,0,h,0,6.74,.18,'c4b599')
  const top=finish(group(vase),'foliage')
  for(let j=0;j<7;j++){
    const [x,h,z,r]=[[-6,36,2,6.7],[6,41,-1,6.2],[9,29,6,4.8],[-12,27,-2,3.1],[1,30,9,2.7],[-2,44,-5,2.8],[14,34,-7,2.4]][j]
    tube(top,[[0,16,0],[x*.34,h*.57+6,z*.6],[x,h,z]],.32,'527245')
    leaf(top,x*.21,18+j*1.5,z*.38,10,2.3,j*2.43,1.08,j%2?'4e9164':'87a645')
    const gold=['ffbc2f','ea8121','fda833','ffce3a']
    const ivory=['ffdfba','ffffdc','ffc581']
    blossom(top,x,h,z,r,-.29+.58*Math.sin(17*j),.38+.42*Math.cos(14*j),j<3?15:8,j<3?gold:ivory)
  }
}

export function flowerBox(g,x,side){
  const b=group(g,x,103,-289)
  finish(box(b,0,0,0,53,13,15,'97585a',2),'glaze')
  box(b,0,6,0,55,3.3,17,'c47d68',.92)
  box(b,0,7.68,0,51,.4,14,'4a3039',0,false)
  for(const s of [-1,1]){
    tube(b,[[s*18,2,8],[s*18,-7,7],[s*18,-8,-14],[s*18,19,-15],[s*18,20,-22]],.76,'383550')
  }
  const top=finish(group(b),'foliage')
  for(let j=0;j<14;j++){
    const x=j*3.34-22, h=16+12*Math.sin(j*12.1+side)**2, z=4*Math.cos(j*9.7)
    const p=x+4*Math.cos(j*1.34)
    rod(top,[x,7,z],[p,h,z],.23,'487257')
    for(let k=0;k<3;k++)leaf(top,x,7+k*2.3,z,12+k*2.1,2.76,j*1.71+k*2.45,.93+.63*Math.sin(j*7+k),k?'5f9661':'3b715e')
    const colors=j%5===1?['fff5dd','ffcba7']:j%3===1?['ea4a59','bb3a6a']:['c42e55','fa6577']
    blossom(top,p,h,z,2.1+1.5*Math.sin(j*2.4)**2,.98*Math.cos(j*4),.57+.58*Math.sin(j*7),7,colors)
  }
}
