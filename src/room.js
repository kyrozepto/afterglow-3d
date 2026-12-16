import * as T from 'three'
import {group,compile,PI,time} from './model.js'
import {kitchen} from './kitchen.js'
import {apartment} from './apartment.js'
import {cast} from './cast.js'
import soundtrack from './kitchen.m4a?url'

export const homePitch=-25, focal=950

export async function createRoom(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  const camera=new T.PerspectiveCamera(50,1,2,5200)
  camera.position.set(0,212,0)
  const scene=new T.Scene()
  scene.background=new T.Color(0x263665)
  const world=group(scene,0,0,0,-26*PI/180)
  const structure=group(world)
  kitchen(structure)
  const ambient=apartment(structure,world)
  compile(structure)
  const animate=cast(scene,world)
  const audio=new Audio(soundtrack)
  audio.muted=true
  audio.loop=true
  return {
    audio,
    resize(w,h){
      renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.28),2,Math.sqrt(5500000/(w*h))))
      renderer.setSize(w,h,false)
      camera.aspect=w/h
    },
    draw(yaw,pitch,fov,seconds){
      camera.rotation.set(pitch*PI/180,-yaw*PI/180,0,'YXZ')
      camera.fov=fov
      camera.updateProjectionMatrix()
      time.value=seconds
      ambient(seconds)
      animate(seconds%15.084)
      renderer.render(scene,camera)
    }
  }
}
