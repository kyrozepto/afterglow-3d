import * as T from 'three'
import {group,rod,box,tube,orb,cyl,PI,tau,rand,pick,time} from './model.js'
import {plant} from './props.js'
import {swallows} from './atmosphere.js'

function sky(world){
  const material=new T.ShaderMaterial({
    uniforms:{time},side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 direction;
      uniform float time;
      float hash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*vec3(.11369,.13787,.10131));
        a+=dot(a,a.yzx+19.19);
        return fract((a.x+a.y)*a.z);
      }
      float noise(vec2 p){
        vec2 a=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(direction);
        vec3 sun=normalize(vec3(1.,.035,-.28));
        float dist=length(d-sun);
        float dusk=exp(-dist*1.96);
        vec3 hue=mix(vec3(.125,.191,.41),vec3(.38,.42,.71),1.-smoothstep(.0,.44,d.y));
        hue=mix(hue,vec3(.97,.53,.62),smoothstep(.0,.9,dusk*1.53));
        hue=mix(hue,vec3(1.,.75,.47),smoothstep(.47,.89,dusk));
        float a=atan(d.x,-d.z);
        vec2 q=vec2(a*6.+time*.014,d.y*37.);
        float f=noise(q)+.45*noise(q*2.16)+.28*noise(q*5.3)+.1*noise(q*10.);
        hue=mix(hue,mix(vec3(.21,.26,.51),vec3(1.,.55,.515),dusk*1.34),.69*smoothstep(.96,.985,f));
        hue+=vec3(.83,.48,.36)*smoothstep(.945,.97,f)*(1.-smoothstep(.97,1.02,f))*dusk*.47;
        hue+=vec3(.16,.131,.067)*exp(-5.6*dist);
        hue=mix(hue,vec3(1.,.959,.719),1.-smoothstep(.045,.047,dist));
        for(int i=0;i<3;i++){
          float k=float(i);
          float ridge=noise(vec2(12.*a+k,31.41))*.06+noise(vec2(51.*a+k,23.71))*.011-.08-k*.033-.04*dusk;
          if(d.y<ridge)hue=mix(vec3(.22,.25,.515),vec3(.126,.17,.36),k*.5)+dusk*vec3(.27,.12,.09);
        }
        gl_FragColor=vec4(hue,1.);
      }`
  })
  const sphere=new T.Mesh(new T.SphereGeometry(4100,48,24),material)
  sphere.position.y=212
  world.add(sphere)
}
function skyline(g,lit){
  for(let row=0;row<3;row++){
    for(let i=0;i<28;i++){
      const x=(i-14)*112+rand()*58,y=(lit?62:127)-row*36+rand()*70
      const z=-1720+row*422+rand()*110,w=70+rand()*64
      const c=pick(lit?['+534776','+454778','+46406e','+33345e']:['+192e56','+223861','+263666'])
      box(g,x,y-245,z,w,490,78,c,0,false)
      box(g,x,y+4,z,19,12,32,c,0,false)
      if(rand()>.6)rod(g,[x,y,z],[x,y+41,z],1.1,'+312b56')
      for(let j=0;j<6;j++)for(let k=0;k<4;k++){
        if(rand()>.49)continue
        const light=pick(lit?['*ffae71','*ffc58d','*cd8884','+837ca1']:['*eea58a','+576294','*738bd0'])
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
  for(let i=0;i<10;i++){
    const tree=group(g,(i-5)*58,lit?4:71+rand()*67,-470-rand()*61)
    for(let k=0;k<13;k++){
      const s=13+rand()*19
      orb(tree,rand()*82-41,rand()*66,rand()*23,s,s*1.14,s,pick(lit?['+35315c','+3b3b67']:['+142c52','+132749','+1a325c']),false)
    }
  }
}
export function evening(g,world){
  sky(world)
  skyline(g,false)
  const city=group(g,0,0,0,-PI/2)
  skyline(city,true)
  // Telegraph poles, cables and balcony railing
  for(const x of [-347,259]){
    cyl(city,x,41,-647,3.2,438,'+302c52')
    for(const y of [222,246])box(city,x,y,-647,47,3,6,'+2c2d52')
  }
  for(let j=0;j<4;j++){
    const y=222+j*6.4
    tube(city,[[-790,y-14,-689],[-347,y,-647],[-21,y-29,-648],[259,y,-647],[600,y-41,-633]],.69,'+393360')
  }
  box(city,-40,119,-306,357,5,6,'+343253')
  box(city,-40,62,-306,357,5,6,'+343253')
  for(let i=0;i<23;i++)box(city,-212+i*16,91,-306,2.15,56,2.2,'+333455',0,false)
  for(let i=0;i<6;i++){
    const z=i<3?-199+i*28:36+(i-3)*29
    plant(city,z,61,-294,1.74)
  }
  const flight=group(world,553,264,-75,-PI/2)
  return swallows(flight)
}
