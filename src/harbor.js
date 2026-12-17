import {group,rod,box,tube,orb,cyl,PI,compile,finish} from './model.js'
import {swallows} from './atmosphere.js'
import {quays,canal} from './quays.js'
import {railway} from './local.js'
import {bay} from './bay.js'
import {glow} from './glow.js'
import {boats} from './ferry.js'

const tile='+282448', ink='+191835'
function town(view){
  const ward=group(view)
  // The seawall runs behind the row of homes. A narrow two-lane street
  // is visible between the trees when looking down from the balcony.
  // Keep the street beyond the outer wall at 245. The deep retaining wall
  // closes the bottom of the view when looking down the road in city mode.
  box(ward,-130,-30,-424,1420,64,324,'+282444',0,false)
  box(ward,-130,2.7,-420,1420,1.6,43,'+443051',0,false)
  for(const z of [-397,-345])box(ward,-130,2.8,z,1420,1.33,2,'+89606b',0,false)
  for(let j=-20;j<=12;j++)box(ward,30*j,2.27,-371,14,.18,.81,'+aa7376',0,false)
  for(let j=-8;j<=5;j++){
    const x=j*69+26
    cyl(ward,x,17,-401,.66,30,ink,.95,false,9)
    rod(ward,[x,31,-401],[x,34,-390],.68,ink)
    box(ward,x,34,-388,3,2,6,'+ffa55b',.66,false)
    glow(view,x,34,-384,25,0xff7331,.57)
    glow(view,x,5,-379,38,0xff8549,.17)
  }
  // Let pitched roofs and treetops break up the bottom edge of the viaduct.
  for(let i=-10;i<7;i++){
    const x=i*66
    const h=35+13*Math.sin(i*13.14)+31*Math.min(1,Math.abs(x)/436)**3
    const b=group(ward,x,h,-484+17*Math.cos(i*5),.21*Math.sin(i*4))
    box(b,0,-70,0,64,140,59,i%3?'+343152':'+462c4a',0,false)
    const c=i%3?tile:'+55334b'
    for(const s of [-1,1]){
      const slope=group(b,0,6,s*17)
      slope.rotation.x=s*.4
      box(slope,0,0,0,69,3,38,c,0,false)
      for(let j=-10;j<=10;j++)box(slope,j*3.3,1.43,0,.54,.47,37,'+171932',0,false)
      for(let j=-5;j<=5;j++)box(slope,0,1.62,j*3.36,68,.24,.43,'+252146',0,false)
    }
    rod(b,[-35,14,0],[35,14,0],1.61,'+4f3b5b')
    rod(b,[-35,15.6,0],[35,15.6,0],.38,'+e58065')
    for(let j=0;j<5;j++){
      const a=j*13-26
      box(b,a,-14,29.6,11,12,1,ink,0,false)
      box(b,a,-14,30.5,9,10,1,(i*6+j)%3?'+5b4972':'+ff945d',0,false)
      box(b,a,-14,31.2,.56,11,1,tile,0,false)
      box(b,a,-20,32,12,1,6,ink,0,false)
    }
    if(i%3===0){
      rod(b,[6,9,-4],[6,42,-4],.43,ink)
      for(let k=-2;k<=2;k++)rod(b,[-3+k*.4,36+k*2,0],[16+k*.5,36+k*2,-8],.28,ink)
    }
  }
  for(let i=0;i<23;i++){
    const x=32*i-420
    const h=45+16*Math.sin(i*12)+31*Math.min(1,Math.abs(x+64)/358)**4
    const tree=finish(group(ward,x,h,-423+12*Math.cos(i*4)),'tree')
    cyl(ward,x,h*.5,-423,1.43,h,ink,3,false,9)
    for(let k=0;k<9;k++){
      const r=14+5*Math.sin(i*45+k*2)
      orb(tree,18*Math.cos(k*2.4),15*Math.sin(k*2.4),9*Math.cos(k),r,r*.93,r,k%2?'+1a2040':'+222149',false)
    }
  }
  // A couple of rooftop utility poles carry the local wires out of frame.
  for(const x of [-391,195]){
    cyl(ward,x,41,-519,1.52,206,ink,2.52,false,12)
    for(const y of [119,138]){
      box(ward,x,y,-519,26,2,3,ink,0,false)
      for(const dx of [-11,-6,9])cyl(ward,x+dx,y+1.7,-519,1.08,3.7,ink,1.08,false,8)
    }
  }
  for(let k=0;k<3;k++){
    const y=122+k*8.9
    tube(ward,[[-730,y+8,-390],[-391,y,-519],[-85,y-40,-499],[195,y,-519],[421,y-31,-459]],.21,ink)
  }
  compile(ward,true)

  const cars=Array.from({length:6},(_,i)=>{
    const car=group(view,0,2.5,i%2?-360:-384)
    const s=i%2?1:-1
    const paint=['+964652','+356078','+c58f61','+504773','+a37a82','+57618c'][i]
    box(car,0,4,0,23,5.6,10,paint,1.56,false)
    box(car,-s,7,0,14,5,9,ink,2.2,false)
    box(car,-s,9.2,0,11,.69,8,paint,.33,false)
    for(const end of [-1,1]){
      cyl(car,end*7,2,4.7,2,1.2,ink,2,false,10).rotation.x=PI/2
      box(car,s*11.3,5,end*3,.6,1.57,2.32,'+ffdda0',0,false)
    }
    compile(car)
    glow(car,s*12,5,3,9,0xffb653,.56)
    glow(car,s*-12,4,4,9,0xff4233,.4)
    return t=>{car.position.x=((t*(23+i)+173*i)%930-465)*s-102}
  })
  return t=>cars.forEach(move=>move(t))
}

export function harbor(world){
  const view=group(world,0,0,0,-PI/2)
  const waterfront=group(view)
  const inlet=group(view,0,0,0,PI/2)
  canal(inlet)
  const sea=bay(view,waterfront,inlet)
  const spin=quays(waterfront)
  const train=railway(waterfront)
  const sail=boats(waterfront)
  const traffic=town(view)
  const flock=swallows(group(view,0,269,-724))
  return {view,...sea,animate(t){
    traffic(t)
    spin(t)
    sail(t)
    train(t)
    flock(t)
  }}
}
