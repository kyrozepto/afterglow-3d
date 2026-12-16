import * as T from 'three'
import {group,PI,tau,time,compile,ring,rod,cyl,rand,finish} from './model.js'
import {cook} from './cook.js'
import {cat} from './cat.js'
import {glow} from './glow.js'

function soup(world){
  const g=group(world,-168,79,-261)
  const pot=group(g)
  cyl(pot,0,2,0,10,3.6,'282743')
  finish(cyl(pot,0,11,0,11.6,11.7,'44547a',10.9),'steel')
  ring(pot,0,5.66,0,10.99,.21,'595f93')
  ring(pot,0,16.93,0,11.58,.42,'b4b9d6')
  cyl(pot,0,16.91,0,10.7,.17,'8e6258')
  const broth=group(g,0,17.05,0)
  for(let j=0;j<23;j++){
    const r=1.2+rand()*4.5,a=rand()*tau
    const rad=10-rand()*(10-r)-r
    ring(broth,Math.sin(a)*rad,j*.008,Math.cos(a)*rad,r,.118,j%2?'d3a687':'b18d75')
  }
  compile(broth)
  rod(pot,[9,11,0],[27,12,1],1.9,'33304c',true)
  cyl(pot,11.5,11,0,2.6,2,'60679b').rotation.z=PI/2
  compile(pot)
  const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,9,6),new T.MeshBasicMaterial({color:new T.Color(0xf4d1ab).convertLinearToSRGB()}),16)
  const dot=new T.Object3D()
  g.add(bubbles)
  const jets=new T.ShaderMaterial({
    uniforms:{time},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 v;
      uniform float time;
      void main(){
        v=uv;
        vec3 p=position;
        p.xz*=1.+.052*sin(uv.x*100.53+time*18.)*uv.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec2 v;
      uniform float time;
      void main(){
        float jet=abs(fract(v.x*21.+v.y*.054*sin(time*14.))-.5);
        float flame=.81+.1*sin(v.x*62.83+time*21.)+.12*sin(v.x*43.98-time*11.);
        float w=jet+v.y*.39;
        float core=1.-smoothstep(.25,.45,w);
        vec3 rgb=mix(vec3(.09,.29,.9),vec3(.32,1.,1.),core);
        float a=(.21+.77*(1.-smoothstep(.46,.77,w)))*(1.-smoothstep(.44,flame,v.y));
        gl_FragColor=vec4(rgb,a*smoothstep(0.,.24,v.y));
      }`
  })
  const fire=new T.Mesh(new T.CylinderGeometry(12.1,10.3,7,68,3,true),jets)
  fire.position.y=3.2
  g.add(fire)
  glow(g,8,11,15,23,0x409aff,.23,13.1)
  glow(g,0,13,16,12,0x96d7ff,.12,16.72)
  return t=>{
    const a=.945+.136*Math.pow(Math.max(0,Math.sin(t*tau*3/15.084)),2)
    fire.scale.set(a+.026*Math.sin(t*21),.98+.08*Math.sin(t*16),a+.03*Math.cos(t*23))
    broth.rotation.y=.34*Math.sin(t*tau*10/15.084)+.14*Math.sin(t*tau*3/15.084)
    for(let j=0;j<bubbles.count;j++){
      const age=(j*.37+t*(19+j%5)/15.084)%1, a=j*2.4
      const r=7.63+1.25*Math.cos(a*3)
      dot.position.set(Math.cos(a)*r,17.22+age*.39,Math.sin(a)*r)
      dot.scale.setScalar(.41*Math.pow(Math.sin(age*PI),.72))
      dot.updateMatrix()
      bubbles.setMatrixAt(j,dot.matrix)
    }
    bubbles.instanceMatrix.needsUpdate=true
  }
}
function steam(root){
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,uniforms:{time},
    vertexShader:`varying vec2 v;
    void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    uniform float time;
    varying vec2 v;
    void main(){
      float h=1.-v.y;
      float x=v.x-.5;
      float steam=0.;
      // Three ribbons, advected upwards and drawn out by the hood.
      for(int i=0;i<3;i++){
        float j=float(i);
        float phase=h*11.-time*(3.+j*.27)+j*2.09;
        float curl=sin(phase+.58*sin(h*17.-time*3.1))*.094;
        float off=(j-1.)*.096-.12*h*h+curl*(.23+1.5*h)+.04*sin(j+time);
        float d=(x-off)/(.036+.088*h+.021*cos(phase));
        float wave=.75+.25*sin(phase*1.53);
        steam+=(.175*exp(-d*d)+.055*exp(-6.*abs(d-.64)))*wave;
      }
      steam+=.27*exp(-34.*(x*x+pow(abs(h-.13),2.)));
      float fade=smoothstep(.012,.088,h)*(1.-smoothstep(.26,.96,h));
      gl_FragColor=vec4(.84,.887,1.,steam*fade);
    }`
  })
  material.forceSinglePass=true
  const mist=new T.Mesh(new T.PlaneGeometry(156,128),material)
  mist.position.set(536,232,0)
  mist.renderOrder=25
  root.add(mist)
}
export function cast(scene,world){
  // World-anchored cel rig at the stove. The view can orbit without
  // reorienting the characters or moving them relative to the counters.
  const mount=group(scene,0,212,0)
  mount.rotation.x=-25*PI/180
  const root=group(mount,-640*300/950,360*300/950,-300)
  root.scale.set(300/950,-300/950,300/950)
  steam(root)
  const update=[soup(world),cook(root),cat(root)]
  return t=>update.forEach(fn=>fn(t))
}
