import * as T from 'three'
import {time} from './model.js'

// A soft pool of scattered light around the bulbs and gas jets. The fragment
// falloff is analytic. Use the normal depth test so furniture occludes it.
export function glow(parent,x,y,z,radius,color,strength,flicker=0){
  const material=new T.ShaderMaterial({
    uniforms:{
      time,power:{value:strength},speed:{value:flicker},
      hue:{value:new T.Color(color).convertLinearToSRGB()}
    },
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 q;
      void main(){
        q=uv*2.-1.;
        vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
        center.xy+=position.xy;
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      uniform vec3 hue;
      uniform float time,power,speed;
      varying vec2 q;
      void main(){
        float d=dot(q,q);
        float k=exp(-d*5.)+.48*exp(-d*27.);
        float flash=1.+.125*sin(time*speed)+.07*sin(time*speed*1.78);
        gl_FragColor=vec4(hue,k*power*flash);
      }`
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(radius*2,radius*2),material)
  mesh.position.set(x,y,z)
  parent.add(mesh)
}
