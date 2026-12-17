import * as T from 'three'
import {V,part,compile,tau} from './model.js'

export const duration=96

// The cast lives in the kitchen's centimetre coordinates. All skin, fabric
// and fur share a soft cel ramp with the stove and window as opposing keys.
const painted=new T.ShaderMaterial({
  vertexShader:`
    attribute vec4 tint;
    varying vec3 norm,eye,paint;
    varying float stove;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      vec3 q=(modelMatrix*vec4(position,1.)).xyz;
      eye=cameraPosition-q;
      norm=vec3(normalMatrix*normal)*mat3(viewMatrix);
      paint=tint.rgb;
      vec2 room=vec2(.898794*q.x+.438371*q.z,-.438371*q.x+.898794*q.z);
      stove=1.-smoothstep(46.,146.,distance(room,vec2(-169.,-255.)));
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`
    varying vec3 norm,eye,paint;
    varying float stove;
    void main(){
      vec3 n=normalize(norm);
      float top=dot(n,vec3(.29,.84,-.46));
      float key=dot(n,vec3(-.85,.45,-.27));
      float bounce=dot(n,vec3(.82,.39,.41));
      float edge=1.-clamp(dot(n,normalize(eye)),0.,1.);
      float light=.13*top+.19*smoothstep(-.16,-.04,top)+.09*smoothstep(.32,.44,top);
      vec3 c=paint*(vec3(.69,.68,.78)+light)+vec3(.013,.012,.048);
      c+=stove*vec3(1.,.47,.14)*(.16*max(0.,key)+.11*smoothstep(.36,.52,key))*(.25+paint);
      c+=max(0.,bounce)*vec3(.107,.083,.125)*(.15+paint);
      c+=smoothstep(.57,.98,edge)*(.08+.62*max(0.,key)*stove+.49*max(0.,bounce))
        *mix(vec3(.55,.71,1.),vec3(1.,.58,.23),smoothstep(0.,.4,key));
      gl_FragColor=vec4(c,1.);
    }`
})
const contour=new T.ShaderMaterial({
  side:T.BackSide,
  vertexShader:`
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      p.xyz+=normalize(normalMatrix*normal)*clamp(.00078*abs(p.z),.115,.26);
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:'void main(){gl_FragColor=vec4(.18,.125,.235,1.);}'
})

// Batch rigid details together at their articulated pivot.
export function sculpt(g){
  compile(g)
  for(const m of g.children){
    if(m.isMesh)m.material=m.geometry.attributes.tint?painted:contour
  }
  return g
}

function grid(rows,n){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(rows*n*3),3))
  const ids=[]
  for(let j=1;j<rows;j++)for(let i=0;i<n;i++){
    const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n
    ids.push(k,l,k+n,l,l+n,k+n)
  }
  geo.setIndex(ids)
  return geo
}

// Cubic interpolation between control sections, retaining the endpoints.
export function refine(rows,steps=3){
  const points=[]
  for(let i=0;i<rows.length-1;i++){
    const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)]
    for(let j=0;j<steps;j++){
      const u=j/steps
      points.push(b.map((v,k)=>v+.5*u*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(3*(v-c[k])+d[k]-a[k])))))
    }
  }
  return points.concat([rows.at(-1)])
}

// Shaped horizontal sections, from the bottom up. Sections carry height,
// lateral and sagittal radii, then optional offsets in depth and width.
export function loft(g,sections,color,outline=true,shape=null,n=32){
  const geo=grid(sections.length,n), pos=geo.attributes.position
  sections.forEach(([y,w,d,z=0,x=0],j)=>{
    for(let i=0;i<n;i++){
      const a=tau*i/n
      const p=V(x+w*Math.sin(a),y,z+d*Math.cos(a))
      if(shape)shape(p,a,j)
      pos.setXYZ(j*n+i,p.x,p.y,p.z)
    }
  })
  geo.computeVertexNormals()
  geo.type='LoftGeometry'
  return part(g,geo,0,0,0,color,outline)
}

// Carry a perpendicular frame along a changing centreline to avoid twisting
// the cross sections at elbows, curved tufts, the cat's spine and tail.
function sweep(geo,points,n,guide){
  const pos=geo.attributes.position
  const axis=V(),side=guide.clone(),back=V()
  for(let j=0;j<points.length;j++){
    const [p,r,d=r]=points[j]
    axis.subVectors(points[Math.min(j+1,points.length-1)][0],points[Math.max(0,j-1)][0]).normalize()
    if(Math.abs(side.dot(axis))>.998)side.set(Math.abs(axis.x)<.9?1:0,Math.abs(axis.x)<.9?0:1,0)
    back.crossVectors(side,axis).normalize()
    side.crossVectors(axis,back)
    for(let i=0;i<n;i++){
      const a=tau*i/n,w=Math.sin(a)*r,h=Math.cos(a)*d
      pos.setXYZ(j*n+i,p.x+w*side.x+h*back.x,p.y+w*side.y+h*back.y,p.z+w*side.z+h*back.z)
    }
  }
  pos.needsUpdate=true
  geo.computeVertexNormals()
}
export function lock(g,profile,color,outline=false,guide=V(1,0,0)){
  const rows=refine(profile.map(([x,y,z,r,d=r])=>[x,y,z,r,d]))
  const geo=grid(rows.length,12)
  sweep(geo,rows.map(([x,y,z,r,d])=>[V(x,y,z),r,d]),12,guide)
  geo.type='LockGeometry'
  return part(g,geo,0,0,0,color,outline)
}
export function flexible(parent,color,rows,outline=true,n=16,pattern=null){
  const geo=grid(rows,n)
  const tint=new Float32Array(rows*n*4)
  const rgb=new T.Color()
  for(let i=0;i<rows*n;i++){
    const dye=pattern?.(Math.floor(i/n),tau*(i%n)/n)??color
    rgb.set('#'+dye).convertLinearToSRGB().toArray(tint,4*i)
  }
  geo.setAttribute('tint',new T.BufferAttribute(tint,4))
  geo.attributes.position.setUsage(T.DynamicDrawUsage)
  for(const mat of outline?[painted,contour]:[painted]){
    const m=new T.Mesh(geo,mat)
    m.frustumCulled=false
    parent.add(m)
  }
  return (points,guide=V(1,0,0))=>sweep(geo,points,n,guide)
}

const pool=new T.PlaneGeometry(2,2)
const shade=new T.ShaderMaterial({
  depthWrite:false,transparent:true,
  vertexShader:`varying vec2 p;
    void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;
    void main(){float v=max(0.,1.-dot(p,p));gl_FragColor=vec4(.092,.055,.19,.57*v*v);}`
})
export function shadow(g,w,h){
  const m=new T.Mesh(pool,shade)
  m.rotation.order='YXZ'
  m.rotation.x=-Math.PI/2
  m.scale.set(w,h,1)
  g.add(m)
  return (p,y,angle=0,visible=true)=>{
    m.visible=visible
    m.position.set(p.x,y,p.z)
    m.rotation.y=angle
  }
}

export const blend=(a,b,u)=>a.clone().lerp(b,u)
export const smooth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
export const hold=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))

// Two-bone IK. The pole specifies the side to which the joint bends.
export function joint(start,end,pole,upper,lower){
  const axis=end.clone().sub(start), d=Math.max(.01,axis.length())
  axis.divideScalar(d)
  const along=Math.max(0,Math.min(d,(upper*upper-lower*lower+d*d)/(2*d)))
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  return start.clone().addScaledVector(axis,along)
    .addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)))
}
