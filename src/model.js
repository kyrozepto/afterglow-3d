import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import {finish,surfaceMaps} from './surfaces.js'
import facade from './facade.glsl?raw'
import surfaces from './surfaces.glsl?raw'
import interior from './interior.glsl?raw'
export {finish}

export const PI=Math.PI, tau=PI*2
let seed=123479
export const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
export const pick=a=>a[Math.floor(rand()*a.length)]
export const time={value:0}
export const V=(x,y,z)=>new T.Vector3(x,y,z)

export function group(parent,x=0,y=0,z=0,ry=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  g.rotation.y=ry
  parent.add(g)
  return g
}
const shapes=new Map()
function cache(key,make){
  if(!shapes.has(key))shapes.set(key,make())
  return shapes.get(key)
}
export function part(g,geo,x,y,z,c,outline=true){
  if(typeof c!=='string')throw Error('Invalid palette colour at '+[x,y,z,c])
  const obj=new T.Object3D()
  obj.position.set(x,y,z)
  obj.userData={geo,c,outline}
  g.add(obj)
  return obj
}
export function box(g,x,y,z,w,h,d,c,r=0,outline=true){
  const geo=r?cache([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,r>2?4:1,r)):cache('cube',()=>new T.BoxGeometry())
  const o=part(g,geo,x,y,z,c,outline)
  if(!r)o.scale.set(w,h,d)
  return o
}
// An illustration is a thin insert in a frame, an appliance label or a note.
export function print(g,x,y,z,w,h,tile,tint='e8e1ea'){
  const o=part(g,cache('print',()=>new T.PlaneGeometry()),x,y,z,tint,false)
  o.scale.set(w,h,1)
  o.userData.finish=10+tile
  return o
}
export function orb(g,x,y,z,w,h,d,c,outline=true){
  const o=part(g,cache('sphere',()=>new T.SphereGeometry(1,16,10)),x,y,z,c,outline)
  o.scale.set(w,h,d)
  return o
}
export function cyl(g,x,y,z,r,h,c,b=r,outline=true,sides=24,open=false){
  const geo=cache(['c',b/r,sides,open].join(),()=>new T.CylinderGeometry(1,b/r,1,sides,1,open))
  const o=part(g,geo,x,y,z,c,outline)
  o.scale.set(r,h,r)
  return o
}
export function dish(g,x,y,z,r,height,c){
  const profile=[[0,0],[.51,0],[.76,.23],[.94,.62],[1,1],[.93,1],[.87,.68],[.7,.33],[.47,.18],[0,.18]]
  const geo=cache('bowl',()=>new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),32))
  const bowl=part(g,geo,x,y,z,c)
  bowl.scale.set(r,height,r)
  ring(g,x,y+height,z,r*.967,.25,'939ec3')
  return finish(bowl,'glaze')
}
export function ring(g,x,y,z,r,t,c){
  const o=part(g,cache(['t',r,t].join(),()=>new T.TorusGeometry(r,t,6,32)),x,y,z,c,false)
  o.rotation.x=PI/2
  return o
}
export function rod(g,a,b,r,c,out=false){
  const p=V(...a), q=V(...b), m=p.clone().lerp(q,.5)
  const o=cyl(g,...m.toArray(),r,p.distanceTo(q),c,r,out,9)
  o.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize())
  return o
}
export function tube(g,points,r,c,out=false){
  const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)))
  return part(g,new T.TubeGeometry(curve,points.length*4,r,7),0,0,0,c,out)
}
export function patch(g,verts,c,out=false){
  const geo=new T.BufferGeometry().setFromPoints(verts.map(a=>V(...a)))
  const ids=[]
  for(let i=2;i<verts.length;i++) ids.push(0,i-1,i)
  geo.setIndex(ids)
  geo.computeVertexNormals()
  return part(g,geo,0,0,0,c,out)
}
// Sample a draped piece of fabric in cloth coordinates so the pattern can
// follow every fold without breaking where the fabric bends over an edge.
export function cloth(g,cols,rows,point,c){
  const grid=new T.PlaneGeometry(1,1,cols,rows)
  const {position,uv}=grid.attributes
  for(let i=0;i<position.count;i++){
    position.setXYZ(i,...point(uv.getX(i),1-uv.getY(i)))
  }
  grid.computeVertexNormals()
  return finish(part(g,grid,0,0,0,c,false),'throw')
}

export function ribbon(g,a,b,c){
  const vertices=[],indices=[]
  for(let i=0;i<a.length;i++){
    const j=i*2
    vertices.push(...a[i],...b[i])
    if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return part(g,geo,0,0,0,c,false)
}

// Each fitted piece carries a palette colour in display space. The + prefix
// denotes self-lit surfaces such as distant windows and the luminous burners.
const breeze=`
  attribute vec3 decor;
  uniform float time;
  vec3 bend(vec3 vertex) {
    if(decor.z==4.){
      float wind=.61*sin(1.63*time+vertex.z*.068+vertex.y*.051)+.39*sin(.72*time+vertex.x*.06);
      vertex.x+=wind*.52;
      vertex.z+=wind*.33;
    }
    if(decor.z==5.){
      float lift=1.-smoothstep(70.,143.,vertex.y);
      float wind=lift*sin(1.33*time+vertex.z*.056+vertex.x*.086+vertex.y*.062);
      vertex.xz-=wind*vec2(3.4,1.6);
      vertex.y+=lift*.66*wind;
    }
    return vertex;
  }`
const vertexShader=breeze+`
  attribute vec4 tint;
  varying vec3 p,n;
  varying vec3 detail;
  varying vec4 dye;
  void main(){
    vec3 point=bend(position);
    vec3 q=(modelMatrix*vec4(point,1.)).xyz;
    p=vec3(.898794*q.x+.438371*q.z,q.y,-.438371*q.x+.898794*q.z);
    vec3 w=mat3(modelMatrix)*normal;
    n=vec3(.898794*w.x+.438371*w.z,w.y,-.438371*w.x+.898794*w.z);
    detail=decor;
    dye=tint;
    gl_Position=projectionMatrix * modelViewMatrix * vec4(point,1.);
  }`
const fragmentShader=`
  varying vec3 p,n;
  varying vec4 dye;
  uniform float time;
  ${surfaces}
  ${interior}
  ${facade}
  void main(){
    vec3 view=vec3(.898794*cameraPosition.x+.438371*cameraPosition.z,cameraPosition.y,
                    -.438371*cameraPosition.x+.898794*cameraPosition.z);
    vec3 eye=normalize(view-p);
    if(dye.a>.5){
      vec3 glow=dye.rgb;
      if(abs(detail.z-9.)<.5)glow=canopy(glow,eye);
      if(detail.z>24.5)glow=waterfront(glow);
      if(dye.a>1.5)glow*=.87+.13*sin(time*1.29+floor(p.x*.1)+floor(p.y*.05));
      gl_FragColor=vec4(glow,1.);
      return;
    }
    vec3 N=normalize(n);
    if(dot(N,eye)<0.)N=-N;
    vec3 c=surfaceColor(dye.rgb,N);
    gl_FragColor=vec4(illuminate(c,N,eye),1.);
  }`
const ink=new T.LineBasicMaterial({color:new T.Color(0x201d42).convertLinearToSRGB(),transparent:true,opacity:.55,depthWrite:false})
const skin=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms:{time,...surfaceMaps},polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})
const rim=new T.ShaderMaterial({
  side:T.BackSide,uniforms:{time},
  vertexShader:breeze+`
    void main(){
      vec4 mv=modelViewMatrix*vec4(bend(position),1.);
      vec3 vn=normalize(normalMatrix*normal);
      mv.xyz+=vn*(.00089*abs(mv.z));
      gl_Position=projectionMatrix*mv;
    }`,
  fragmentShader:'void main(){gl_FragColor=vec4(.135,.125,.253,1.);}'
})
// Split the static room into sectors so hidden furniture and buildings
// can be culled. Animated objects retain a single batch and local pivot.
function sector(geo,m,center){
  if(!geo.boundingSphere)geo.computeBoundingSphere()
  center.copy(geo.boundingSphere.center).applyMatrix4(m)
  const {x,y,z}=center
  const angle=Math.floor((Math.atan2(z,x)+PI)*12/tau)%12
  if(Math.hypot(x,z)>435)return 100+angle
  if(geo.boundingSphere.radius*m.getMaxScaleOnAxis()>96)return 99
  return angle+(y>115?12:0)
}
export function compile(root,split=false){
  const batches=new Map()
  const m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3()
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert()
  root.traverse(o=>{
    o.userData.finish??=o.parent?.userData.finish??0
    const {geo,c,outline}=o.userData
    if(!geo)return
    m.multiplyMatrices(inv,o.matrixWorld)
    nm.getNormalMatrix(m)
    const key=split?sector(geo,m,v):0
    if(!batches.has(key))batches.set(key,{positions:[],normals:[],colors:[],decor:[],index:[],hull:[],edges:[]})
    const {positions,normals,colors,decor,index,hull,edges}=batches.get(key)
    const {position,normal,uv}=geo.attributes
    const kind=o.userData.finish
    const windows=o.userData.windows
    const mapped=windows || (kind>=10 && kind<=18) || kind===23
    const k=positions.length/3
    const rgb=parseInt(c.slice(-6),16)
    const light=c.startsWith('*')?2:c.startsWith('+')?1:0
    for(let j=0;j<position.count;j++){
      v.fromBufferAttribute(position,j).applyMatrix4(m)
      positions.push(v.x,v.y,v.z)
      v.fromBufferAttribute(normal,j).applyMatrix3(nm).normalize()
      normals.push(v.x,v.y,v.z)
      decor.push(mapped?uv.getX(j)*(windows?.[0]??1):0,mapped?uv.getY(j)*(windows?.[1]??1):0,kind)
      colors.push((rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255,light)
    }
    const round=geo.type!=='BoxGeometry' && geo.type!=='BufferGeometry'
    const ids=geo.index?.array
    for(let j=0;j<(ids?.length??position.count);j++){
      const id=k+(ids?ids[j]:j)
      index.push(id)
      if(outline&&round)hull.push(id)
    }
    if(outline&&(!round||geo.type==='CylinderGeometry')){
      const e=geo.userData.edges??=new T.EdgesGeometry(geo,42).attributes.position
      for(let i=0;i<e.count;i++){
        v.fromBufferAttribute(e,i).applyMatrix4(m)
        edges.push(v.x,v.y,v.z)
      }
    }
  })
  root.clear()
  for(const [key,batch] of batches)addBatch(root,batch,key<100)
  return root
}
function addBatch(root,{positions,normals,colors,decor,index,hull,edges},indoor){
  const b=new T.BufferGeometry()
  b.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  b.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  b.setAttribute('tint',new T.Float32BufferAttribute(colors,4))
  b.setAttribute('decor',new T.Float32BufferAttribute(decor,3))
  b.setIndex(index)
  const surface=new T.Mesh(b,skin)
  surface.userData.bake=indoor
  root.add(surface)
  if(hull.length){
    const h=new T.BufferGeometry()
    h.setAttribute('position',b.attributes.position)
    h.setAttribute('normal',b.attributes.normal)
    h.setAttribute('decor',b.attributes.decor)
    h.setIndex(hull)
    root.add(new T.Mesh(h,rim))
  }
  if(edges.length){
    const lines=new T.BufferGeometry()
    lines.setAttribute('position',new T.Float32BufferAttribute(edges,3))
    root.add(new T.LineSegments(lines,ink))
  }
}
