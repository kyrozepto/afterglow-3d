import * as T from 'three'
import {group,compile,PI,time} from './model.js'
import {kitchen} from './kitchen.js'
import {apartment} from './apartment.js'
import {cast} from './cast.js'
import {loadSurfaces} from './surfaces.js'
import {harbor} from './harbor.js'
import {lens} from './lens.js'
import {bakeLight} from './lighting.js'
import soundtrack from './kitchen.m4a?url'

// View angles are relative to the opening shot. The cel projection in cast.js
// is fixed independently, so changing the lens doesn't shift the characters.
export const homePitch=-21.8, focal=726
const homeYaw=5

export async function createRoom(canvas){
  const renderer=new T.WebGLRenderer({canvas})
  renderer.setClearColor(0x000000,0)
  const optics=lens(renderer)
  const maps=loadSurfaces()
  const camera=new T.PerspectiveCamera(50,1,2,5200)
  camera.position.set(0,212,0)
  const scene=new T.Scene()
  scene.background=new T.Color(0x263665)
  const world=group(scene,0,0,0,-26*PI/180)
  const structure=group(world)
  const fan=kitchen(structure,world)
  const ambient=apartment(structure,world)
  const coast=harbor(world)
  compile(structure,true)
  bakeLight(renderer,structure,camera.position)
  const animate=cast(scene,world)
  await Promise.all([maps,coast.ready])
  const audio=new Audio(soundtrack)
  audio.muted=true
  audio.loop=true
  return {
    audio,
    resize(w,h){
      renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.28),2,Math.sqrt(5500000/(w*h))))
      renderer.setSize(w,h,false)
      camera.aspect=w/h
      optics.resize()
    },
    draw(yaw,pitch,fov,seconds,cityOnly){
      camera.rotation.set(pitch*PI/180,-(yaw+homeYaw)*PI/180,0,'YXZ')
      camera.fov=fov
      camera.updateProjectionMatrix()
      time.value=seconds
      if(!cityOnly){
        fan(seconds)
        ambient(seconds)
        animate(seconds%15.084)
      }
      coast.animate(seconds)
      coast.reflect(renderer,camera)
      optics.draw(cityOnly?coast.view:scene,camera)
    }
  }
}
