import * as T from 'three'
import {PI,time} from './model.js'
import {surfaceMaps} from './surfaces.js'
import water from './water.glsl?raw'
import bayURL from './bay.webp?inline'

// One arc reaches from the kitchen around to the balcony. The same
// bearing hits the same point on the horizon in the sky and on the water.
const start=-3.08,corner=-1.1,end=1.78
const eye=212,farBank=3840
const projection=`
  uniform sampler2D sky;
  uniform float time;
  const float sunBearing=-.422;
  const float shore=${-Math.atan(eye/farBank)};
  vec3 panorama(float bearing,float altitude){
    // The two distant shores meet behind the corner. Feather the overlap
    // for oblique views while walking up to either window.
    float v=.102+(altitude-shore)*2.;
    float left=max(0.,-.55-bearing);
    float u=(bearing+.90)/1.5+.48*left*left;
    if(bearing>0.)u=.60+.298*atan(2.237*bearing);
    float canal=.822+.198*atan(2.5*(bearing+1.570796));
    vec3 color=mix(texture2D(sky,vec2(canal,v)).rgb,texture2D(sky,vec2(u,v)).rgb,
                   smoothstep(-1.22,-1.11,bearing));
    vec3 zenith=mix(vec3(.141,.32,.654),vec3(.069,.11,.315),smoothstep(.38,1.43,altitude));
    return mix(color,zenith,smoothstep(.306,.393,altitude));
  }`

export function bay(city,waterfront,inlet){
  const sky={value:null}
  const ready=new T.TextureLoader().loadAsync(bayURL).then(texture=>{sky.value=texture})
  const dome=new T.Mesh(new T.SphereGeometry(4370,240,64,1.5*PI-end,end-start,0,1.66),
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
          float bearing=atan(d.x,-d.z),altitude=asin(d.y);
          vec3 c=panorama(bearing,altitude);
          // Only the pinpoint lights on the distant shore scintillate.
          float window=smoothstep(.57,.94,c.r)*(1.-smoothstep(.05,.18,c.b-c.g+.15));
          float blink=sin(floor(bearing*914.)*173.+time*1.2+floor(altitude*1024.));
          c+=vec3(.16,.098,.034)*window*blink*(1.-smoothstep(.005,.044,altitude-shore));
          gl_FragColor=vec4(c,1.);
        }`
    }))
  dome.position.y=eye
  city.add(dome)

  const width=matchMedia('(pointer: coarse)').matches?768:1408
  const balcony=waterArc(city,sky,corner,end,width,1.04,.66,-.15)
  const kitchen=waterArc(city,sky,start,corner,Math.round(width*.45),.46,.40,-PI/2)
  function reflect(renderer,camera){
    // The canal buildings are stationary. Reuse their reflection until
    // the eye moves. Moving boats and trains need a live mirror.
    kitchen(renderer,inlet,camera,true)
    balcony(renderer,waterfront,camera)
  }
  return {ready,reflect}
}

// Each stretch of water has an off-axis mirror below sea level.
// Render just its buildings and boats, never the room or the water itself.
function waterArc(city,sky,lo,hi,width,halfWidth,height,bearing){
  const mirror=new T.PerspectiveCamera()
  mirror.projectionMatrix.makePerspective(-halfWidth,halfWidth,height,0,1,5300)
  const transform=new T.Matrix4()
  const reflected=new T.WebGLRenderTarget(width,Math.round(width*height/(2*halfWidth)))
  // The farthest room corner is 457 units away. Keep the entire footprint
  // dry, including the gaps between planks, regardless of depth precision.
  const waterline=new T.RingGeometry(480,farBank,Math.ceil((hi-lo)*72),1,PI/2-hi,hi-lo)
  const sea=new T.Mesh(waterline,new T.ShaderMaterial({
    uniforms:{
      time,sky,grain:surfaceMaps.grain,reflection:{value:reflected.texture},
      reflectedProjection:{value:transform}
    },
    vertexShader:`
      varying vec2 at,observer;
      varying vec4 projected;
      uniform mat4 reflectedProjection;
      void main(){
        at=position.xy;
        observer=vec2(dot(cameraPosition,modelMatrix[0].xyz),dot(cameraPosition,modelMatrix[1].xyz));
        vec4 p=modelMatrix*vec4(position,1.);
        projected=reflectedProjection*p;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:projection+water
  }))
  sea.rotation.x=-PI/2
  city.add(sea)

  const forward=new T.Vector3(),last=new T.Vector3()
  mirror.rotation.y=-bearing
  mirror.quaternion.premultiply(city.getWorldQuaternion(new T.Quaternion()))
  const axis=mirror.getWorldDirection(new T.Vector3())
  return (renderer,shore,camera,stationary=false)=>{
    if(stationary && last.equals(camera.position))return
    const diagonal=Math.atan(Math.hypot(camera.aspect,1)*Math.tan(camera.fov*PI/360))
    if(camera.getWorldDirection(forward).dot(axis)<Math.cos(Math.atan(halfWidth)+.38+diagonal))return
    last.copy(camera.position)
    mirror.position.copy(camera.position)
    mirror.position.y*=-1
    mirror.updateMatrixWorld()
    transform.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    renderer.setRenderTarget(reflected)
    renderer.render(shore,mirror)
    renderer.setRenderTarget(null)
  }
}
