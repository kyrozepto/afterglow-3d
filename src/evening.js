import * as T from 'three'
import {group,rod,box,tube,orb,cyl,PI,tau,rand,pick,time,finish,ring,compile} from './model.js'
import {flowerBox} from './garden.js'
import {plant} from './props.js'
import {glow} from './glow.js'
import skyShader from './sky.glsl?raw'

function sky(world){
  const material=new T.ShaderMaterial({
    uniforms:{time},side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:skyShader
  })
  const sphere=new T.Mesh(new T.SphereGeometry(4100,24,24,PI*1.31,PI*.38),material)
  sphere.position.y=212
  world.add(sphere)
}
function skyline(g){
  for(let row=0;row<3;row++){
    for(let i=9;i<=18;i++){
      const x=(i-14)*112+rand()*58
      const y=122-row*32+rand()*70+Math.cos(i*17+row)*29
      const z=-1720+row*422+rand()*110,w=70+rand()*64
      const c=pick(['+192e56','+223861','+263666'])
      finish(box(g,x,y-245,z,w,490,78,c,0,false),'tower')
      finish(box(g,x,y+4,z,19,12,32,c,0,false),'tower')
      finish(box(g,x,y-2,z+39,w+3,4,2,c,0,false),'tower')
      if((i+row)%3===0){
        const aerial=group(g,x+w*.24,y,z+5)
        rod(aerial,[0,0,0],[0,35,0],.74,c)
        for(let j=0;j<3;j++)box(aerial,0,18+j*6,0,19-j*4,1.1,1,c,0,false)
        if(row===1)orb(aerial,0,36,0,1.4,1.6,1.4,'*ff6862',false)
      }else if((i+row)%4===1){
        cyl(g,x-w*.25,y+17,z,12,24,c,12,false,10)
        cyl(g,x-w*.25,y+31,z,1,7,c,14,false,10)
      }
      if(rand()>.6)rod(g,[x,y,z],[x,y+41,z],1.1,'+312b56')
      for(let j=0;j<6;j++)for(let k=0;k<4;k++){
        if(rand()>.49)continue
        const light=pick(['*eea58a','+576294','*738bd0'])
        box(g,x-w*.37+k*w*.225,y-10-20*j,z+40,8,8,1,light,0,false)
      }
    }
  }
  for(let i=0;i<4;i++){
    const a=group(g,-330+i*202,-114,-599+rand()*86)
    box(a,0,63,0,124,126,133,'+303260')
    for(const s of [-1,1])box(a,s*37,143,0,91,6,160,'+29294e').rotation.z=-s*.44
    for(let j=0;j<4;j++)box(a,-44+j*24,96,68,14,22,1,pick(['*db8e77','+73668d','+454672']))
  }
  // Low trees in silhouette, closer to the kitchen window.
  for(let i=0;i<13;i++){
    const tree=finish(group(g,(i-7)*62,23+rand()*39+53*Math.min(1,Math.abs(i-7)*.45),-470-rand()*61),'tree')
    for(let k=0;k<13;k++){
      const s=15+rand()*22
      orb(tree,rand()*82-41,rand()*67,rand()*37,s,s*.94,s,pick(['+142c52','+132749','+1a325c']),false)
    }
  }
}

// Small lit flats close enough to see curtains and balcony rails by the sink.
function neighbourhood(g){
  for(const [i,roof] of [164,119,151,98,135,160].entries()){
    const x=-351+i*137
    const b=group(g,x,roof,-738+(i%3)*42,.07*Math.cos(i*4))
    const c=i%2?'+2a3970':'+222e5a'
    box(b,0,-91,0,121,182,66,c,0,false)
    box(b,0,1,0,125,5,70,'+263359',0,false)
    box(b,-17,7,8,41,13,24,c,0,false)
    rod(b,[23,2,9],[23,33,9],.62,'+233054')
    rod(b,[13,26,9],[33,28,9],.53,'+233054')
    for(let j=0;j<4;j++){
      const y=-15-j*27
      for(let k=-2;k<=2;k++){
        const x=k*23, v=Math.sin(31*i+12*j+41*k)
        const light=v>.44?(k%2?'*f2b377':'*ffdb93'):v>-.2?'+6785bd':'+151f45'
        box(b,x,y,33.5,17,15,2,'+14234a',0,false)
        box(b,x,y,35,14,12,2,light,0,false)
        box(b,x-1,y,36.2,1.15,13,1,c,0,false)
        if(v>.65)box(b,x+4.8,y,36.3,4,13,1,'+b17477',0,false)
      }
      box(b,0,y-11,38,123,3,14,'+182247',0,false)
      box(b,0,y-2,45,123,1,1,'+1d2a53',0,false)
      for(let k=-7;k<=7;k++)box(b,k*8,y-6,45,.76,9,1,'+192549',0,false)
    }
  }
}

function kitchenLights(g,world){
  const nodes=[[-126,180],[-9,170],[121,185]]
  for(let j=0;j<2;j++){
    const [x,y]=nodes[j], [end,top]=nodes[j+1]
    const cord=[]
    for(let i=0;i<=16;i++){
      const t=i/16, u=x+t*(end-x),v=y+t*(top-y)-4*t*(1-t)*(j?31:35)
      cord.push([u,v,-378])
      if(i%2){
        const drop=2.8+1.6*Math.sin(i*9+j)
        rod(g,[u,v,-378],[u,v-drop,-378],.19,'453651')
        cyl(g,u,v-drop,-378,1.14,2.3,'734956',1.34,false)
        orb(g,u,v-drop-2.55,-378,1.76,2.16,1.76,'+ffdc87',false)
        orb(g,u,v-drop-2.3,-376.9,1.13,1.44,.83,'+ffffd7',false)
        glow(world,u,v-drop-2.7,-375,14,0xff9326,.405,.43+i*.03)
      }
    }
    tube(g,cord,.32,'43374f')
  }
}

function windChime(world){
  const bell=group(world,228,272,66,-PI/2)
  rod(bell,[0,0,0],[0,-16,0],.29,'584663')
  orb(bell,0,-16,0,1.32,1.66,1.32,'b26468')
  orb(bell,0,-22,0,5.86,6,5.86,'557e96')
  cyl(bell,0,-25,0,5.68,5,'6a97b2',6.6)
  ring(bell,0,-27.5,0,6.59,.39,'b49b8f')
  for(let j=0;j<7;j++){
    const a=j*tau/7
    orb(bell,6.11*Math.sin(a),-25,6.11*Math.cos(a),.66,.75,.64,'d5b99c',false)
  }
  orb(bell,-2,-20,5.2,.53,1.29,.34,'+b6d9d6',false)
  compile(bell)
  const charm=group(bell,0,-26,0)
  rod(charm,[0,0,0],[0,-15,0],.23,'94465d')
  orb(charm,0,-3,0,1.41,1.61,1.41,'a26865')
  box(charm,0,-24,0,5.45,20,.15,'cda5a1')
  box(charm,0,-32,0,5.48,1.27,.31,'9e5264',0,false)
  for(let i=0;i<4;i++)orb(charm,1.04*Math.sin(i*2.61),-18-i*3.45,.21,1.13,.57,.18,'ab4e5f',false).rotation.z=.6+i*1.56
  compile(charm)
  return t=>{
    const wave=Math.sin(.77*t)*.5+.5
    bell.rotation.order='YXZ'
    bell.rotation.z=.082*Math.sin(1.8*t+.4)*wave
    charm.rotation.z=.19*Math.sin(2.26*t)*wave+.075
    charm.rotation.x=.27*Math.sin(t*.63+.4)
    charm.rotation.y=.36+.89*Math.sin(1.31*t)
  }
}
export function evening(g,world){
  sky(world)
  skyline(g)
  const city=group(g,0,0,0,-PI/2)
  neighbourhood(g)
  kitchenLights(g,world)
  box(city,-40,119,-306,357,5,6,'+343253')
  box(city,-40,62,-306,357,5,6,'+343253')
  for(let i=0;i<23;i++)box(city,-212+i*16,91,-306,2.15,56,2.2,'+333455',0,false)
  for(let i=0;i<6;i++){
    const z=i<3?-199+i*28:36+(i-3)*29
    plant(city,z,61,-294,1.74)
  }
  flowerBox(city,-164,-1)
  flowerBox(city,75,1)
  return windChime(world)
}
