import * as T from 'three'
import {group,orb,tube,ring,rod} from './model.js'
import {sculpt,loft,lock,refine} from './figure.js'

export const cream='f3ded4', gray='8985a2'
const ink='352941',stripe='615c7d'
function ear(parent,s){
  const tip=group(parent,s*7.2,5,-.63)
  loft(tip,[[-1,5.04,4.19],[1.88,4.58,3.65,0,s*.82],[6.35,3.21,2.57,-.61,s*2.7],
    [10.72,.86,.84,-1.29,s*4.31],[10.95,.07,.08,-1.37,s*4.44]],s>0?gray:cream)
  loft(tip,[[2.37,3.04,.73,2.96,1*s],[5.43,2.26,.94,1.97,2.55*s],
    [9.81,.14,.2,.07,4.25*s]],'ed968f',false)
  for(let j=0;j<3;j++){
    const k=s*(j-1)
    lock(tip,[[k+.76*s,1.56,3.57,1.27],[k+1.07*s,3,3.88,.91],[k+1.72*s,j===1?5.31:4.04,3.31,.05]],cream)
  }
  return sculpt(tip)
}
function eye(parent,s){
  const g=group(parent,s*5.42,-.68,9.02,s*.35)
  orb(g,0,0,0,3.09,3.64,.94,ink,false)
  orb(g,0,-.29,.27,2.74,3.13,.98,'66ac9c',false)
  orb(g,0,-1.68,.53,2.05,1.53,.61,'afcc84',false)
  orb(g,0,.43,.74,1.79,2.88,1.03,'251c33',false)
  orb(g,-1.04,1.66,1.59,.85,.92,.33,'fff7eb',false)
  orb(g,.86,-.96,1.63,.32,.37,.15,'faf2d6',false)
  return sculpt(g)
}
export function kittenFace(parent){
  const head=group(parent),face=group(head)
  const skull=group(head)
  const outline=refine([[-9,.21,.24,2],[-8,6,5.91,2.1],[-5,10.7,8.64,.95],[-2,12.7,10.21,0],
    [1.6,12.47,10.38,0],[5,11.5,9.52,0],[8,8.73,7.72,0],[9.72,4.41,4.21,0],[10.37,.08,.1,0]],6)
  loft(skull,outline,cream,true,null,80)
  sculpt(skull)
  // Paint the blaze and tabby stripes continuously around the skull.
  const {position,tint}=skull.children[0].geometry.attributes
  const fur=new T.Color('#'+cream).convertLinearToSRGB()
  const blue=new T.Color('#'+gray).convertLinearToSRGB()
  const band=new T.Color('#'+stripe).convertLinearToSRGB()
  const dye=new T.Color()
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const blaze=7.86-.59*Math.abs(x)+.19*x+.47*Math.sin(x*1.35)
    const mask=Math.max(2.3+.36*y-z,y-blaze,5.32-Math.hypot(x+8,y-1))
    const k=Math.abs(x+.5*Math.sin(z*.7))
    const mark=Math.min(.86-Math.min(k,Math.abs(k-3.83)),y-7.61,5-Math.abs(z))
    dye.copy(fur).lerp(blue,T.MathUtils.smoothstep(mask,-.92,.52))
      .lerp(band,T.MathUtils.smoothstep(mark,-.72,.54))
    tint.setXYZ(i,dye.r,dye.g,dye.b)
  }
  for(const s of [-1,1]){
    orb(face,s*2,-4.04,9.33,3.33,2.52,2.33,'fff1de',false)
    orb(face,s*8.21,-3.57,6.97,2.01,.96,.61,'efaf9c',false).rotation.y=s*.66
    for(let j=-1;j<=1;j++){
      tube(face,[[s*4,-4+j*.61,10.13],[s*9.2,-3.88+j*1.19,9.81],
        [s*(16.64-j),-4.05+j*2.4,9.04]],.103,'694a57')
    }
    tube(face,[[0,-3.43,11.73],[s*1.14,-4.27,11.7],[s*2.23,-3.97,11.69]],.2,ink)
    lock(face,[[s*8,-1,3,2.97],[s*11.4,-2.26,2.16,1.85],[s*14,-3.64,1.81,.09]],cream)
  }
  orb(face,0,-2.87,11.55,1.27,.85,.85,'a64c54',false)
  orb(face,-.37,-2.6,12.18,.39,.22,.18,'ffc4af',false)
  sculpt(face)
  const tongue=group(head,0,-4.12,11.36)
  orb(tongue,0,-.66,0,1,.94,.55,'ea747b',false)
  sculpt(tongue)
  const ears=[ear(head,-1),ear(head,1)]
  const gaze=[eye(head,-1),eye(head,1)]
  return {head,blink(lid,flick,lick){
    for(const [i,iris] of gaze.entries()){
      iris.scale.y=1-.937*lid
      ears[i].rotation.z=(i?1:-1)*(-.09+.28*Math.max(0,i?flick:-flick))
      ears[i].rotation.y=flick*.24
    }
    tongue.visible=lick>.05
    tongue.scale.y=lick*1.79
  }}
}

export function collar(parent){
  const g=group(parent)
  loft(g,[[-2.64,7.31,7.87],[-1.89,8.32,8.36],[1.1,8.61,8.5],[2.19,7.5,7.28]],'c74750')
  ring(g,0,-1.68,0,8.23,.32,'ffb061')
  orb(g,0,-2.49,8.8,1.92,2.08,1.93,'e89742')
  ring(g,0,-2.46,8.74,1.86,.23,'ffee8f')
  orb(g,-.73,-1.64,10.06,.56,.64,.53,'fff5bd',false)
  orb(g,0,-3.3,10.68,.36,.4,.37,ink,false)
  return sculpt(g)
}
export function paw(parent){
  const g=group(parent)
  orb(g,0,0,0,2.95,2.31,3.95,cream)
  for(let i=-1;i<2;i++){
    orb(g,i*1.65,-.26,2.36-.42*Math.abs(i),1.29,1.86,1.79,cream,false)
    orb(g,i*1.54,-1.94,2.19,.62,.36,.79,'e3a094',false)
  }
  return sculpt(g)
}
