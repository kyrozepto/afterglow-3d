import * as THREE from 'three'
import {aquarium} from './aquarium.js'
import {particles, swallows} from './atmosphere.js'

function crossbeam(scene){
  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(2,.045,.085),
    [0x292648,0x292648,0x312c4b,0x644f70,0x473859,0x433453]
      .map(color=>new THREE.MeshBasicMaterial({color}))
  )
  beam.position.set(0,.982,-.9)
  beam.add(new THREE.LineSegments(new THREE.EdgesGeometry(beam.geometry),new THREE.LineBasicMaterial({color:0x171d40})))
  scene.add(beam)
}
// Make pixel measurements on an overscanned illustration into local units.
// Z is positive towards the viewer, and Y points up.
function anchor(panel,x,y){
  const group = new THREE.Group()
  group.position.set(x-627,627-y,.15).multiplyScalar(1/531.356)
  group.scale.setScalar(1/531.356)
  panel.add(group)
  return group
}

function pendulum(panel){
  const pivot = anchor(panel,901.4,428)
  const swing = new THREE.Group()
  pivot.add(swing)
  function part(parent,geometry,x,y,z,color){
    const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color}))
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  const disk = radius => new THREE.CircleGeometry(radius,48)
  part(swing,new THREE.BoxGeometry(4,59,.3),0,-82,.5,0x362b48)
  part(swing,new THREE.BoxGeometry(1.8,59,.3),.2,-82,1,0xdba078)
  part(swing,disk(15.7),0,-113,1.35,0x2a2845)
  part(swing,disk(14.5),0,-113,1.48,0xb47b61)
  part(swing,disk(13.8),0,-112.4,1.6,0xe7b685)
  part(swing,disk(13.1),0,-113.2,1.72,0xcf956e)
  for(const angle of [.56,2.56]){
    const shine = new THREE.CircleGeometry(13.3,7,angle,.27)
    part(swing,shine,0,-113.2,1.9,0xf3be92)
  }
  const shadow = part(swing,disk(16),-1,-117,.25,0x192344)
  shadow.material.transparent=true
  shadow.material.opacity=.32
  const minute = new THREE.Group()
  const second = new THREE.Group()
  pivot.add(minute,second)
  part(minute,new THREE.BoxGeometry(2.4,33,.3),0,16,1,0x453044)
  part(second,new THREE.BoxGeometry(1,46,.2),0,14,2,0xa45349)
  part(pivot,disk(3.7),0,0,2.5,0x463247)
  part(pivot,disk(2),0,0,2.65,0xdc9b75)
  return t=>{
    // 1 s from one extreme to the other, with a gentle escapement tick.
    swing.rotation.z=.18*Math.sin(Math.PI*t)
    minute.rotation.z=-2*Math.PI*t/3600
    second.rotation.z=-Math.PI/30*(Math.floor(t)+1-Math.exp(-60*(t%1)))
  }
}

export function addLife(scene,panels) {
  crossbeam(scene)
  const tank = anchor(panels.back,594,719)
  const animations = [
    pendulum(panels.left), aquarium(tank), particles(tank,true),
    swallows(anchor(panels.right,790,560)), particles(scene)
  ]
  return t=>animations.forEach(run=>run(t))
}
