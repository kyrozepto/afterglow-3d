import * as THREE from 'three'
import movie from '../1797434966975.mp4?url'
import { addLife } from './life.js'
import lighting from './lighting.glsl?raw'

const PI = Math.PI
export const homePitch = -24.5
export const focal = 884
const angle = -homePitch * PI/180
const faces = [
  ['front', 0, 0], ['right', 0, -PI/2], ['left', 0, PI/2],
  ['back', 0, PI], ['down', -PI/2, 0], ['up', PI/2, 0],
]

// The portable build embeds exactly the same media as the hosted build.
const bundle = JSON.parse(document.querySelector('#media')?.textContent || '{}')
function resource(key, url) {
  if (!bundle[key]) return url
  const bytes = Uint8Array.from(atob(bundle[key]), c => c.charCodeAt(0))
  delete bundle[key]
  return URL.createObjectURL(new Blob([bytes], {type: key === 'movie' ? 'video/mp4' : 'image/webp'}))
}

export async function createRoom(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: false, antialias: true})
  const camera = new THREE.PerspectiveCamera(50, 1, .01, 8)
  const scene = new THREE.Scene()
  const video = document.createElement('video')
  video.muted = video.defaultMuted = video.loop = video.playsInline = true
  video.preload = 'auto'
  const firstFrame = new Promise((resolve, reject) => {
    video.onloadeddata = resolve
    video.onerror = () => reject(new Error('This browser could not decode the kitchen video.'))
  })
  video.src = resource('movie',movie)
  video.load()
  const film = new THREE.VideoTexture(video)
  film.generateMipmaps = true
  film.minFilter = THREE.LinearMipmapLinearFilter
  const loader = new THREE.TextureLoader()
  const time = {value: 0}
  const direction = new THREE.Vector2(Math.cos(angle), Math.sin(angle))
  const plane = new THREE.PlaneGeometry(2,2)
  const panels = {}
  const maps = faces.map(async ([name, rx, ry]) => {
    const paint = await loader.loadAsync(resource(name,'./room/'+name+'.webp'))
    paint.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(),4)
    // Both inputs contain display-referred sRGB. Keep them in that space
    // throughout the projection to preserve the palette of the original cel.
    const material = new THREE.ShaderMaterial({
      uniforms: { paint:{value:paint}, film:{value:film}, axis:{value:direction}, time },
      defines: { [name.toUpperCase()+'_FACE']: 1, FOCAL: focal.toFixed(1) },
      vertexShader: `
        varying vec3 ray;
        varying vec2 st;
        void main(){
          vec4 p = modelMatrix * vec4(position,1.);
          ray = p.xyz * vec3(1.,1.,-1.);
          st = uv;
          gl_Position = projectionMatrix * viewMatrix * p;
        }`,
      fragmentShader: fragment
    })
    const panel = new THREE.Mesh(plane,material)
    panel.rotation.set(rx,ry,0)
    panel.translateZ(-1)
    panels[name] = panel
    scene.add(panel)
  })
  await Promise.all([...maps, firstFrame])
  const updateLife = addLife(scene, panels)
  return {
    video,
    resize(width,height){
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(5200000/(width*height))))
      renderer.setSize(width,height,false)
      camera.aspect = width/height
    },
    draw(yaw,pitch,fov,seconds){
      camera.rotation.set(pitch*PI/180,-yaw*PI/180,0,'YXZ')
      camera.fov = fov
      camera.updateProjectionMatrix()
      time.value = seconds
      updateLife(seconds)
      renderer.render(scene,camera)
    }
  }
}

const fragment = `
uniform sampler2D paint;
uniform sampler2D film;
uniform vec2 axis;
uniform float time;
varying vec3 ray;
varying vec2 st;
${lighting}

void main(){
  vec3 col = lighting(texture2D(paint,st).rgb);
  #if defined(FRONT_FACE) || defined(DOWN_FACE)
    // Project each world ray onto the original tilted pinhole camera.
    // This one continuous frustum intersects both the kitchen and the floor.
    float depth = dot(ray.zy, vec2(axis.x,-axis.y));
    if(depth > 0.0){
      vec2 pixel = vec2(640.,360.) + FOCAL*vec2(ray.x,dot(ray.yz,axis))/depth;
      if(pixel.x>0. && pixel.x<1280. && pixel.y>2. && pixel.y<720.){
        float inset = min(pixel.x,1280.-pixel.x);
        float cat = smoothstep(625.,675.,pixel.x)*(1.-smoothstep(812.,865.,pixel.x));
        float top = 720.-pixel.y-45.*smoothstep(690.,735.,pixel.x);
        float alpha = smoothstep(24.,63.,min(top,inset))*smoothstep(mix(24.,2.,cat),mix(63.,4.,cat),pixel.y);
        col = mix(col,texture2D(film,pixel/vec2(1280.,720.)).rgb,alpha);
      }
    }
  #endif
  gl_FragColor = vec4(col,1.);
}
`
