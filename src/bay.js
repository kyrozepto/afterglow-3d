import * as T from 'three'
import {PI,time} from './model.js'
import {surfaceMaps} from './surfaces.js'
import water from './water.glsl?raw'
import bayURL from './bay.webp?inline'

// In harbor coordinates the camera looks along -Z. The far bank is a
// circular arc 3840 units away with its waterline 212 units below the eye.
const projection=`
  uniform sampler2D sky;
  uniform float time;
  const float sunBearing=-.422;
  const float shore=-.05515;
  vec2 panorama(float bearing,float altitude){
    return vec2((bearing+.90)/1.5,.102+(altitude-shore)*2.);
  }`

export function bay(city,waterfront){
  const sky={value:null}
  const ready=new T.TextureLoader().loadAsync(bayURL).then(texture=>{sky.value=texture})
  const dome=new T.Mesh(new T.SphereGeometry(4370,96,40,1.5*PI-.60,1.5,1.08,.57),
    new T.ShaderMaterial({
      side:T.BackSide,uniforms:{time,sky},
      vertexShader:`
        varying vec3 ray;
        void main(){
          ray=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:projection+`
        varying vec3 ray;
        void main(){
          vec3 d=normalize(ray);
          vec2 uv=panorama(atan(d.x,-d.z),asin(d.y));
          vec3 c=texture2D(sky,uv).rgb;
          // Only the pinpoint lights on the distant shore scintillate.
          float window=smoothstep(.57,.94,c.r)*(1.-smoothstep(.05,.18,c.b-c.g+.15));
          float blink=sin(floor(uv.x*1378.)*173.+time*1.2+floor(uv.y*512.));
          c+=vec3(.16,.098,.034)*window*blink*(1.-smoothstep(.11,.19,uv.y));
          gl_FragColor=vec4(c,1.);
        }`
    }))
  dome.position.y=212
  city.add(dome)

  // One fixed off-axis camera below sea level sees the quays, wheel, boats
  // and lights in reflection. Only draw that group, never the water itself.
  const mirror=new T.PerspectiveCamera()
  mirror.position.y=-212
  mirror.projectionMatrix.makePerspective(-1.04,1.04,.66,0,1,5300)
  const transform=new T.Matrix4()
  const width=matchMedia('(pointer: coarse)').matches?768:1408
  const reflected=new T.WebGLRenderTarget(width,Math.round(width*.36))
  const sea=new T.Mesh(new T.PlaneGeometry(6800,3940),new T.ShaderMaterial({
    uniforms:{
      time,sky,grain:surfaceMaps.grain,reflection:{value:reflected.texture},
      reflectedProjection:{value:transform}
    },
    vertexShader:`
      varying vec2 at;
      varying vec4 projected;
      uniform mat4 reflectedProjection;
      void main(){
        at=vec2(position.x,1970.+position.y);
        vec4 p=modelMatrix*vec4(position,1.);
        projected=reflectedProjection*p;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:projection+water
  }))
  sea.rotation.x=-PI/2
  sea.position.z=-1970
  city.add(sea)

  const axis=new T.Vector3(),forward=new T.Vector3(),orientation=new T.Quaternion()
  function reflect(renderer,camera){
    city.updateWorldMatrix(true,false)
    mirror.quaternion.setFromAxisAngle(axis.set(0,1,0),.15).premultiply(city.getWorldQuaternion(orientation))
    axis.set(0,0,-1).applyQuaternion(mirror.quaternion)
    // Outside the balcony's field of view there is no reflection pass.
    const diagonal=Math.atan(Math.hypot(camera.aspect,1)*Math.tan(camera.fov*PI/360))
    if(camera.getWorldDirection(forward).dot(axis)<Math.cos(.96+diagonal))return
    mirror.updateMatrixWorld()
    transform.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    renderer.setRenderTarget(reflected)
    renderer.render(waterfront,mirror)
    renderer.setRenderTarget(null)
  }
  return {ready,reflect}
}
