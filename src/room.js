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

// View angles are relative to the opening shot.
export const homePitch=-21.8, focal=726
const homeYaw=5,roomYaw=-26
export const roomHeading=yaw=>yaw+homeYaw+roomYaw

export async function createRoom(canvas){
  const renderer=new T.WebGLRenderer({canvas})
  renderer.setClearColor(0x000000,0)
  const optics=lens(renderer)
  const maps=loadSurfaces()
  const camera=new T.PerspectiveCamera(50,1,2,5200)
  camera.position.set(0,212,0)
  const scene=new T.Scene()
  scene.background=new T.Color(0x263665)
  const world=group(scene,0,0,0,roomYaw*PI/180)
  const structure=group(world)
  const fan=kitchen(structure,world)
  const ambient=apartment(structure,world)
  const coast=harbor(world)
  compile(structure,true)
  bakeLight(renderer,structure,camera.position)
  const animate=cast(world)
  await Promise.all([maps,coast.ready])
  const audio=new Audio(soundtrack)
  audio.loop=true
  return {
    audio,
    resize(w,h){
      renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.28),2,Math.sqrt(5500000/(w*h))))
      renderer.setSize(w,h,false)
      camera.aspect=w/h
      optics.resize()
    },
    draw(yaw,pitch,fov,seconds,cityOnly,fx,pose){
      if(pose){
        camera.position.set(pose.x,pose.y,pose.z).applyQuaternion(world.quaternion)
        yaw+=pose.yaw
        pitch+=pose.pitch
      }else camera.position.set(0,212,0)
      camera.rotation.set(pitch*PI/180,-(yaw+homeYaw)*PI/180,(pose?.roll||0)*PI/180,'YXZ')
      camera.fov=fov
      camera.updateProjectionMatrix()
      time.value=seconds
      if(!cityOnly){
        fan(seconds)
        ambient(seconds)
        animate(seconds)
      }
      coast.animate(seconds)
      coast.reflect(renderer,camera)
      optics.draw(cityOnly?coast.view:scene,camera,seconds,fx)
    }
  }
}
