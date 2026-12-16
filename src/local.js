import {group,rod,box,tube,orb,cyl,PI,compile} from './model.js'
import {glow} from './glow.js'

const iron='+211c3d', steel='+39305a', gold='+ffab60'
function beam(g,x,y,z,w,h,d,c){
  return box(g,x,y,z,w,h,d,c,0,false)
}

function carriage(train,index){
  const car=group(train,108*index,0,0)
  box(car,0,11,0,105,20,20,'+942e47',2.3,false)
  box(car,0,20.4,0,102,3.3,19,'+df8372',1.43,false)
  beam(car,0,12,10,103,10,.4,'+ed905e')
  beam(car,0,5.9,10,104,1.2,.83,'+ffb45e')
  beam(car,0,1,0,101,3,17,iron)
  for(const s of [-1,1]){
    const bogie=group(car,s*35,0,0)
    beam(bogie,0,0,0,17,4,16,iron)
    for(const x of [-5,5])cyl(bogie,x,-1,8,2.3,1,steel,2.3,false,12).rotation.x=PI/2
    beam(car,24*s,22,0,18,2.7,13,'+815269')
    for(let j=-3;j<=3;j++)beam(car,24*s+2*j,23.44,0,1.28,.25,9,'+4c3650')
  }
  if(index!==1)beam(car,54,10,0,4,17,15,iron)
  // Door pairs, narrow windscreen, lit windows and passengers.
  for(const s of [-1,1]){
    const door=group(car,s*31,10,10.2)
    beam(door,0,0,0,12.5,17,.5,'+7e344d')
    for(const k of [-1,1]){
      beam(door,k*3,0,.39,5.6,16,.4,'+b54f52')
      beam(door,k*3,2,.68,4.1,7,.24,'+ffb15c')
    }
    beam(door,0,-8.3,1,12,.7,.28,'+ffc976')
    beam(car,s*51,14,0,1.6,8,17,'+472948')
    beam(car,s*52.4,20,0,.76,1,16,gold)
    for(const y of [6,12])beam(car,51.8*s,y,9.9,1,3,.4,iron)
  }
  for(const [i,x] of [-44,-18,-6,6,18,44].entries()){
    beam(car,x,12,10.4,11,8.8,.68,'+602945')
    beam(car,x,12,10.82,9.8,7.42,.32,i%2?'+ffdf88':'+ffbe5b')
    beam(car,x,14.9,11.04,9.8,.65,.1,'+fff6c5')
    beam(car,x,12,11.16,.49,7.3,.22,'+aa554c')
    if((i+index)%3!==0){
      const person=group(car,x+1.9*Math.sin(i*9),8.45,11.14)
      orb(person,0,1,0,1.65,1.95,.43,'+844154',false)
      orb(person,.18,3.27,0,1.11,1.19,.49,'+74394a',false)
    }
  }
  if(index===1){
    beam(car,51.7,9,10.25,2,1.15,.3,'+ffffae')
    orb(car,52.4,9,7,1.22,1.29,1.7,'+ffffd8',false)
  }
}

export function railway(view){
  const route=group(view,-146,29,-663,-.083)
  const track=group(route)
  beam(track,0,-11,0,1940,13,27,iron)
  beam(track,0,-6,12,1940,2,6,'+91526a')
  beam(track,0,-12,13,1940,4,2,steel)
  for(const z of [-7,7])beam(track,0,-3.44,z,1940,1.31,1.29,'+bc7170')
  for(let i=-10;i<=10;i++){
    const x=i*94
    beam(track,x,-31,0,12,34,19,steel)
    beam(track,x,-20,0,32,7,21,iron)
    for(const s of [-1,1]){
      beam(track,x+6*s,-31,10,1.56,31,1.5,iron)
      for(let j=0;j<4;j++){
        const b=x+s*(5.88+j*11.75)
        beam(track,b,-11.6,14,.89,11,1.47,iron)
        rod(track,[b-5.83,-16.7,14],[b+5.83,-6,14],.64,iron)
      }
    }
    if(i%2===0){
      beam(track,x,13,-11,1.9,49,2.1,iron)
      beam(track,x,33,1,1.7,1.47,27,iron)
      rod(track,[x,26,-11],[x,33,3],.57,iron)
      for(const h of [32.4,31,29.6])cyl(track,x,h,2,1.06,.94,steel,1,false,10)
      tube(track,[[x,35,-10],[x+94,30.5,-10],[x+188,35,-10]],.31,iron)
      beam(track,x+94,29,1,188,.53,.57,iron)
      for(let j=1;j<6;j++){
        const pt=x+j*188/6
        rod(track,[pt,30.46+4.5*(1-j/3)**2,-10],[pt,29,1],.13,iron)
      }
    }
  }
  compile(track)
  const train=group(route)
  for(let i=-1;i<=1;i++)carriage(train,i)
  for(const s of [-1,1]){
    rod(train,[s*7,22,0],[0,25,0],.55,iron)
    rod(train,[0,25,0],[s*6,29,0],.55,iron)
  }
  compile(train)
  glow(train,161,9,12,30,0xff8b32,.72)
  glow(train,-159,7,11,17,0xff3644,.48)
  return t=>{train.position.x=(t%28-13.2)*76}
}
