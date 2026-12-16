import {group,orb,rod,ring,patch,compile,finish,PI,tau} from './model.js'

// Folded paper silhouettes with raised wing ridges and a pointed, bent neck.
function crane(g,[paper,fold,shade]){
  const tail=[-13,8,0],breast=[5,0,0],back=[0,3,0],belly=[0,-3,0]
  for(const s of [-1,1]){
    const hip=[-5,0,2*s],shoulder=[3,0,2*s],tip=[-6,5,15*s],ridge=[0,.9,4*s]
    patch(g,[tail,hip,back],fold)
    patch(g,[tail,belly,hip],paper)
    patch(g,[hip,belly,breast],shade)
    patch(g,[hip,back,shoulder],paper)
    patch(g,[hip,tip,ridge],fold)
    patch(g,[shoulder,ridge,tip],paper)
    patch(g,[hip,ridge,shoulder],shade)
    const neck=[9,9,.4*s]
    patch(g,[breast,shoulder,back,neck],fold)
    patch(g,[belly,breast,neck],paper)
    patch(g,[neck,[12,6,0],[8,7,.31*s]],shade)
  }
}

function star(parent,x,y,z,r){
  const g=group(parent,x,y,z)
  const tips=Array.from({length:10},(_,i)=>{
    const a=PI*i/5,d=i%2?r*.44:r
    return [d*Math.sin(a),d*Math.cos(a),0]
  })
  for(let i=0;i<10;i++){
    patch(g,[[0,0,r*.24],tips[i],tips[(i+1)%10]],i%2?'+ffc363':'+ffe0a3')
  }
}

export function mobile(world){
  const hanger=group(world,-76,301,32)
  rod(hanger,[0,0,0],[0,-11,0],.26,'a28672')
  orb(hanger,0,-11,0,1.1,1.3,1.1,'cda575')
  compile(hanger)
  const hoop=group(hanger,0,-11,0)
  finish(ring(hoop,0,-16,0,29,.44,'d0a359'),'brass')
  const papers=[
    ['+f69180','+fcb495','+ab525d'],
    ['+ffc762','+ffdc9e','+cf7954'],
    ['+6fbbbc','+b8dbcf','+487597']
  ]
  for(let j=0;j<6;j++){
    const a=j*PI/3,x=29*Math.sin(a),z=29*Math.cos(a)
    const y=-27-(j%2?0:9+j*3)
    if(j%2===0)rod(hoop,[0,0,0],[x,-16,z],.145,'b68c6d')
    rod(hoop,[x,-16,z],[x,y,z],.114,'d5a788')
    orb(hoop,x,-16,z,.94,.94,.94,'c2876d')
    if(j%2)star(hoop,x,y,z,3.56)
    else orb(hoop,x,y,z,.87,1.14,.87,'+ffb05c')
  }
  rod(hoop,[0,0,0],[0,-43,0],.12,'d9ac76')
  star(hoop,0,-43,0,6)
  compile(hoop)
  const birds=papers.map((palette,i)=>{
    const a=i*tau/3
    const pivot=group(hoop,29*Math.sin(a),-36-i*6,29*Math.cos(a),a)
    const bird=group(pivot,0,-4,0)
    bird.scale.setScalar(.74)
    rod(bird,[0,2,0],[0,5,0],.16,'c9957b')
    crane(bird,palette)
    return compile(pivot)
  })
  return t=>{
    hoop.rotation.y=.46*Math.sin(t*.23)+.1*t
    birds.forEach((bird,i)=>{
      bird.rotation.y=i*tau/3+.53*Math.sin(t*.54+i)
      bird.rotation.z=.094*Math.sin(t*1.13+i*2)
    })
  }
}
