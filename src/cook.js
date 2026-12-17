import {group,V,tau} from './model.js'
import {hold,smooth,shadow,blend,duration} from './figure.js'
import {hoodie,arm,leg} from './outfit.js'
import {portrait} from './portrait.js'
import {utensils,garnish} from './recipe.js'
import {walk} from './steps.js'

const up=V(0,1,0)
function floorHeight(x,z){
  const stove=(1-smooth(-88,-84,x))*(1-smooth(-217,-213,z))
  const runner=smooth(-84,-80,x)*(1-smooth(-266,-262,z))
  return .06+.82*Math.max(stove,runner)
}

export function cook(world){
  const root=group(world)
  const body=hoodie(root)
  const {head,expression}=portrait(root)
  body.name='Cook'
  head.name='Cook head'
  const shadowBody=shadow(root,31,36)
  const limbs=[-1,1].map(s=>({s,leg:leg(root,s),arm:arm(root,s)}))
  const stir=utensils(root),season=garnish(root)
  return (t,kitten)=>{
    const cycle=tau*t/duration
    const phase=56*cycle+.73*Math.sin(5*cycle)+.43*Math.sin(13*cycle)
    const {lift,grip,release}=stir(t,phase)
    const {x,z,yaw,plants,chest,look,sway,bob,drive,swing,lag,active}=walk(t)
    const glance=hold(t,6,7.38,9.42,10.84)+hold(t,46,46.83,47.87,48.66)+hold(t,86.4,87.54,88.92,89.7)
    const check=hold(t,49.2,50.84,52.1,53.13)
    const bow=hold(t,21,22.44,22.73,24.03)+hold(t,37.86,39.4,39.89,40.92)
    const down=hold(t,60.87,62.62,68.19,70.17)
    const pet=hold(t,61.7,63.35,67.88,69.18)
    const wave=hold(t,70.46,71.61,73.28,74.54)
    const serve=hold(t,28.12,29.86,32,33.93)
    const relax=hold(t,16.6,17.72,42.6,43.97)+hold(t,57.68,58.63,76.93,78.09)
    const breathe=Math.sin(cycle*23)
    const bearing=yaw+.095*drive+.139*glance
    const forward=V(Math.sin(bearing),0,Math.cos(bearing))
    const side=V(forward.z,0,-forward.x)
    const turn=chest+.47*glance+.08*Math.sin(phase)*(1-relax)-.22*wave-.087*drive
    const f=V(Math.sin(turn),0,Math.cos(turn)), r=V(f.z,0,-f.x)
    const hips=V(x,80.36+.46*breathe-38.46*down-2.8*bow+active*(-2.17+1.79*bob),z)
      .addScaledVector(side,1.73*Math.sin(cycle*13)*(1-active)-1.1*sway)
      .addScaledVector(forward,-8.1*down+1.51*Math.sin(phase*.5)*(1-relax))
    const legs=limbs.map(({s},i)=>{
      const foot=plants[i]
      const floor=floorHeight(foot.x,foot.z)
      const base=V(foot.x,floor+foot.h,foot.z)
      const ankle=V(0,8,0).applyAxisAngle(V(1,0,0),foot.roll).applyAxisAngle(up,foot.yaw).add(base)
      const offset=side.clone().multiplyScalar(s*9.6)
      offset.y=-.87*s*sway
      // Keep the stance leg within reach instead of stretching the shin.
      const horizontal=(hips.x+offset.x-ankle.x)**2+(hips.z+offset.z-ankle.z)**2
      const limit=ankle.y-offset.y+Math.sqrt(Math.max(0,71.4**2-horizontal))
      if(active)hips.y-=active*Math.max(0,hips.y-limit)
      return {offset,base,ankle,floor,foot}
    })
    const angle=.123+.026*breathe+.27*bow+.58*down+.16*serve+.07*lift+.074*check-.097*glance-.165*wave
    body.position.copy(hips)
    body.rotation.set(angle+.047*active-.026*bob,turn,.035*Math.sin(cycle*13)+.047*sway-.017*swing,'YXZ')
    const at=(a,b,c)=>V(a,b,c).applyQuaternion(body.quaternion).add(hips)
    const {p,reach}=season(t,hips,f)
    const smile=glance+wave+pet
    head.position.copy(at(0,68,2.06))
    head.rotation.set(.225+.046*Math.sin(phase)+.2*bow+.41*down+.19*serve-.12*lift+.16*glance-.31*wave,
      turn+(look-chest)*.85+.65*(1-relax)+.60*glance-.36*wave+.082*Math.sin(8*cycle),
      -.063*Math.sin(14*cycle)-.17*smile+.073*check-.035*sway,'YXZ')
    const lid=Math.max(0,Math.sin(cycle*24+.59*Math.cos(cycle*11)-1.86))**130
    expression(Math.max(lid,check*.94),smile+check,Math.sin(phase*.5)+.45*swing+1.82*lag+.36*Math.cos(phase))
    shadowBody(hips,1.06,yaw)
    for(const [i,{s,leg,arm}] of limbs.entries()){
      const {offset,base,ankle,floor,foot}=legs[i]
      leg(hips.clone().add(offset),base,ankle,foot,forward,side,floor)
      const shoulder=at(s*17.6,42,0)
      const rest=at(s*(21.64+1.4*active),2.9+2.8*drive*s,13-s*(swing*7.62+drive*3.4)+3*lag)
      let hand=blend(s===-1?grip:V(-145,91.36,-254.62),rest,release)
      const gripBowl=p.clone().addScaledVector(r,s*9).addScaledVector(up,3.6)
      hand.lerp(gripBowl,reach)
      if(s===1){
        hand.lerp(at(22,15,12),glance)
        hand.lerp(at(19,-7,26),down)
      }else{
        const scratch=kitten.clone().add(V(3,10.55+.65*Math.sin(t*8),2.54*Math.sin(t*4.1)))
        hand.lerp(scratch,pet)
        hand.lerp(at(-31+5.2*Math.sin(t*7.56),69,14),wave)
      }
      arm(shoulder,hand,f,r,s*(.51+.6*reach),s<0?wave:0)
    }
  }
}
