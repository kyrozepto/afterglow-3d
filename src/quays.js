import {box,group,cyl,rod,ring,orb,compile,PI,tau,patch} from './model.js'
import {glow} from './glow.js'

// Everything on the two headlands can be seen both directly and in reflection.
// Keep the middle of the bay clear for the sun path and the ferry.
const ink='+292449',gold='+ffbf73',rim='+ff8354'
function block(g,x,y,z,w,h,d,color){
  return box(g,x,y,z,w,h,d,color,0,false)
}
function facade(g,x,y,z,w,h,d,color,style){
  const wall=block(g,x,y+h*.5,z,w,h,d,color)
  wall.userData.finish=25+style
  wall.userData.windows=[Math.round(w/(style===1?6:10)),Math.round(h/(style===1?7:11))]
  const top=y+h
  block(g,x,top,z,w+2,2.7,d+2,'+44345b')
  block(g,x,top+1.6,z,w+2,.9,d+2,'+ba686c')
  block(g,x-w*.27,top+4,z,w*.26,7,d*.56,color)
  if(h>84){
    const mast=x-w*.27
    rod(g,[mast,top+6,z],[mast,top+27,z],.66,ink)
    orb(g,mast,top+27,z,1.27,1.27,1.27,'*ff6666',false)
    for(let j=0;j<3;j++)block(g,mast,top+12+4*j,z,11-j*2,1,1,'+53405d')
  }
  if(style===0){
    for(let j=1;j<h/11;j++){
      const floor=y+11*j
      block(g,x,floor,z+d/2+2,w,1.9,6,ink)
      block(g,x,floor+2,z+d/2+4.8,w,.53,.5,'+ba778a')
    }
  }else if(style===1){
    block(g,x-w/2+.44,top-h*.46,z+d/2+.28,1.33,h*.91,1,rim)
    for(const s of [-1,1])block(g,x,top+s*1.27,z+d/2+1,w,.81,.6,gold)
  }
}

// The two banks visible past the kitchen rooftops share the balcony's
// building materials. Leave a channel leading out to the distant shore.
export function canal(g){
  const colors=['+48385c','+60385c','+42335c','+774361']
  for(const s of [-1,1]){
    const edge=s<0?185:233
    const quay=group(g,s*edge,0,-1590,s*.12)
    block(quay,s*195,1,0,390,18,740,ink)
    block(quay,s*195,10,365,390,2,4,rim)
    block(quay,0,10,0,3,2,740,rim)
    for(let j=0;j<10;j++){
      const z=354-76*j
      rod(quay,[s*7,10,z],[s*7,26,z],.92,ink)
      orb(quay,s*7,26,z,2.3,2.1,2.3,gold,false)
      const h=26+29*Math.sin(j*5+s)**2
      facade(quay,s*57,10,z-12,58,h,62,colors[j%4],2)
      const tall=70+97*Math.sin(j*9+s)**2
      facade(quay,s*(132+j*8),10,z-25,65,tall,66,colors[(j+1)%4],j%2)
    }
  }
  compile(g,true)
}

// Four tapered, cross-braced legs and two glass observation decks.
function mast(g){
  const tower=group(g,-960,22,-1470,.27)
  const dark='+6a344f',red='+e6553a'
  function corner(j,s,t){
    const w=6+49*(1-j/10)**2
    return [s*w,j*26,t*w]
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    for(let j=0;j<10;j++){
      const foot=corner(j,s,t),head=corner(j+1,s,t)
      rod(tower,foot,head,j>5?1.61:2.5,s===1?red:dark)
      rod(tower,foot,corner(j+1,-s,t),.78,t===1?red:dark)
      rod(tower,foot,corner(j+1,s,-t),.63,dark)
      rod(tower,[foot[0],foot[1],foot[2]+1.7],[head[0],head[1],head[2]+1.7],.84,gold)
      if(s===1)rod(tower,foot,corner(j,-s,t),1,dark)
    }
  }
  for(const [y,w] of [[154,59],[248,28]]){
    block(tower,0,y,0,w,16,w*.78,dark)
    block(tower,0,y+1,w*.394,w-3,7,1,gold)
    for(let j=-5;j<=5;j++)block(tower,j*w/11,y+1,w*.4+1,w*.035,8,1,ink)
    for(const s of [-1,1])block(tower,0,y+s*7,0,w+4,1.8,w*.86,rim)
  }
  cyl(tower,0,317,0,.82,127,red,5,false)
  for(let j=0;j<7;j++)cyl(tower,0,261+j*16,0,5.22-j*.58,8,j%2?gold:'+fff4b4',5.5-j*.58,false)
  orb(tower,0,380,0,2.4,2.4,2.4,'*ff6951',false)
}

function wheel(g,waterfront){
  const x=147,y=167,z=-1290,turn=.14,radius=125
  const base=group(g,x,y,z,turn)
  for(const s of [-1,1])for(const t of [-1,1]){
    rod(base,[s*59,19-y,t*24],[0,0,t*11],3.8,ink)
    rod(base,[s*58,19-y,t*24+3.6],[0,0,t*11+3.6],.87,gold)
  }
  cyl(base,0,0,0,14,34,ink,14,false).rotation.x=PI/2
  for(const [r,c] of [[11,rim],[8,gold],[5,'+ffe9a2']])
    ring(base,0,0,18,r,1.4,c).rotation.x=0
  const hub=group(waterfront,x,y,z,turn)
  const frame=group(hub)
  const count=32
  function point(i,r,d){
    const a=tau*i/count
    return [r*Math.cos(a),r*Math.sin(a),d]
  }
  for(const s of [-1,1]){
    for(const r of [radius,radius-10])ring(frame,0,0,8*s,r,1.4,'+542d53').rotation.x=0
    for(let j=0;j<count;j++){
      const a=point(j,radius,8*s)
      rod(frame,a,point(j+.5,radius-10,s*8),.81,ink)
      rod(frame,a,point(j-.5,radius-10,s*8),.81,ink)
      rod(frame,a,point(j,radius,-s*8),.89,ink)
      rod(frame,point(j,radius-10,s*8),point(j+3,10,s*4),.53,'+663452')
      rod(frame,point(j,radius-10,s*8),point(j-3,10,s*4),.42,'+9c5169')
    }
  }
  for(let i=0;i<count;i++){
    for(const s of [-1,1])rod(frame,point(i,radius,s*8),point(i,radius+14,0),.97,ink)
    const light=i%4===1?'+ffb36c':i%4===2?'+ff766c':'+ffe296'
    rod(frame,point(i,radius-10,9),point(i+1,radius-10,9),.93,light)
    if(i%2===0)rod(frame,point(i,15,11),point(i,radius-10,9),.83,light)
    for(let j=0;j<4;j++){
      const a=point(i+j/4,radius,9.6)
      orb(frame,...a,1.26,1.26,1.26,light,false)
    }
  }
  compile(frame)
  const cabins=[]
  for(let i=0;i<count;i++){
    const pod=group(frame,...point(i,radius+14,0))
    block(pod,0,-.5,0,1.46,5,2,ink)
    block(pod,0,-6.4,0,11.6,11,13,'+612d50')
    block(pod,0,-5.7,6.65,9,6.6,.7,i%3?'+ffda8b':'+ff9071')
    block(pod,0,-5.7,7,.86,6.6,.66,ink)
    block(pod,0,-.68,0,12.3,2,14,i%2?rim:gold)
    cabins.push(compile(pod))
  }
  glow(waterfront,x,y,z+25,51,0xff7033,.5)
  return t=>{
    frame.rotation.z=-t*tau/132
    for(const pod of cabins)pod.rotation.z=-frame.rotation.z
  }
}

function market(g,x,z,count){
  for(let i=0;i<count;i++){
    const shop=group(g,x+i*30,14,z+2*Math.sin(i*1.7))
    if(i%5===2){
      for(let j=-2;j<=2;j++){
        orb(shop,j*5,11,4,6,9+2*Math.cos(j*3.9),6,j%2?'+362842':'+463354',false)
        orb(shop,j*5,6,12,1,1,1,gold,false)
      }
      continue
    }
    shop.scale.y=.72+.37*Math.sin(i*17)**2
    block(shop,0,8,0,29,16,25,'+43304d')
    block(shop,0,6,13,25,10,.54,['+ff9954','+ffbf65','+97526b','+ab5d52'][i%4])
    for(let k=-2;k<=2;k++){
      block(shop,5*k,6,14,1.48,10,1,ink)
      block(shop,5*k+2.6,3,14,3.7,3+Math.sin(k*i)*3,1,'+653853')
    }
    for(const s of [-1,1]){
      block(shop,7.7*s,18,0,18,2.4,28,ink).rotation.z=-s*.33
      patch(shop,[[0,21,12],[-15,16,12],[15,16,12]],'+a05061')
    }
    for(let j=0;j<9;j++){
      block(shop,3*j-12,12,16,3,1.43,7,j%2?['+b24a42','+354868','+753349'][i%3]:'+ffd698').rotation.x=.24
    }
  }
}
export function quays(waterfront){
  const g=group(waterfront)
  const roofs=['+403563','+744362','+54416c','+39406e','+925472']
  // Stagger the side streets and the skyline to keep the sunset unobstructed.
  for(const s of [-1,1]){
    const left=s<0
    const edge=left?-772:-62
    const depth=left?-1420:-1270
    block(g,edge+s*795,3,depth,1590,19,287,'+37284c')
    block(g,edge+s*795,13,depth+141,1590,3,7,'+b86162')
    for(let i=0;i<24;i++){
      const x=edge+s*(33+68*i)
      const j=left?i+20:i
      const h=(left?i<4: i<6)?34+14*Math.sin(j*27):90+105*Math.sin(j*7.25)**2
      const high=group(g,x,13,depth-51,Math.sin(j*83)*.21)
      facade(high,0,0,0,56,h,62,roofs[j%5],j%2)
      if(i>6 || left){
        const b=group(g,x-s*12,13,depth+29,.12*Math.cos(i*32))
        facade(b,0,0,0,49,28+49*Math.cos(j*3.9)**2,52,roofs[(j+2)%5],i%3===1?2:0)
      }
    }
    for(let j=0;j<77;j++){
      const x=edge+s*21*j
      block(g,x,10,depth+145,3,3,2,j%3?gold:'+ff8662')
      if(j%2===0){
        rod(g,[x,13,depth+132],[x,32,depth+132],.73,ink)
        orb(g,x,33,depth+132,1.83,1.83,1.83,'+fff3a7',false)
      }
    }
    market(g,edge+(left?-585:19),depth+94,20)
    for(let i=0;i<7;i++)glow(waterfront,edge+s*(i*84+31),29,depth+154,74,0xff7a33,.36)
  }
  mast(g)
  const spin=wheel(g,waterfront)
  compile(g,true)
  for(const [x,y,d] of [[-960,401,-1467],[-950,177,-1437],[-946,270,-1451]]){
    glow(waterfront,x,y,d+8,54,0xff5f36,.54,2)
  }
  return spin
}
