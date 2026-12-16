import * as T from 'three'

// A cel is an ordered set of filled curves and stroked contours, triangulated
// directly into a mesh. All control points are authored in camera coordinates.
const palette = new Map()
function rgb(hex){
  if(!palette.has(hex))palette.set(hex,new T.Color('#'+hex).toArray())
  return palette.get(hex)
}
export const ink='302748'
export const S=(a,b,v)=>T.MathUtils.smoothstep(v,a,b)
export function spline(data){
  const tokens=data.match(/[MLCQZ]|-?(?:\d*\.)?\d+/g)
  let i=0, op='M'
  const path=new T.Path()
  const num=()=>Number(tokens[i++])
  while(i<tokens.length){
    if(/[MLCQZ]/.test(tokens[i]))op=tokens[i++]
    switch(op){
      case 'M':path.moveTo(num(),num());op='L';break
      case 'L':path.lineTo(num(),num());break
      case 'Q':path.quadraticCurveTo(num(),num(),num(),num());break
      case 'C':path.bezierCurveTo(num(),num(),num(),num(),num(),num());break
      case 'Z':path.closePath();op='M';break
    }
  }
  return path.getPoints(9)
}
export function cel(parent,order,ox=0,oy=0){
  const points=[],colors=[],ids=[]
  const geo=new T.BufferGeometry()
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true,forceSinglePass:true})
  const mesh=new T.Mesh(geo,mat)
  mesh.position.set(ox,oy,0)
  mesh.renderOrder=order
  mesh.frustumCulled=false
  parent.add(mesh)
  function vertex(x,y,color){
    points.push(x-ox,y-oy,0)
    colors.push(...color)
  }
  function stroke(p,c=ink,w=1){
    if(typeof p==='string'){
      const paths=p.split(/(?=M)/)
      if(paths.length>1)return paths.forEach(d=>stroke(d,c,w))
      p=spline(p)
    }
    const start=points.length/3,color=rgb(c)
    for(let i=0;i<p.length;i++){
      const a=p[Math.max(i-1,0)],b=p[Math.min(i+1,p.length-1)]
      const dx=b.x-a.x,dy=b.y-a.y
      const scale=(typeof w==='function'?w(i/(p.length-1)):w)*.5/(Math.hypot(dx,dy)||1)
      vertex(p[i].x+dy*scale,p[i].y-dx*scale,color)
      vertex(p[i].x-dy*scale,p[i].y+dx*scale,color)
      const j=start+2*i
      if(i)ids.push(j-2,j-1,j,j,j-1,j+1)
    }
  }
  function shape(c,p,line=ink,w=1){
    if(typeof p==='string')p=spline(p)
    if(p[0].equals(p[p.length-1]))p.pop()
    const tris=T.ShapeUtils.triangulateShape(p,[])
    const start=points.length/3,color=rgb(c)
    for(const v of p)vertex(v.x,v.y,color)
    for(const t of tris)ids.push(start+t[0],start+t[1],start+t[2])
    if(line)stroke([...p,p[0]],line,w)
  }
  function oval(x,y,rx,ry,c,line=null,a=0){
    const path=new T.EllipseCurve(x,y,rx,ry,0,Math.PI*2,false,a)
    shape(c,path.getPoints(30),line)
  }
  function finish(){
    // A limb may be hidden or exposed as the pose changes. Retain the
    // high-water capacity instead of replacing GL buffers every frame.
    if((geo.index && geo.index.count<ids.length) ||
       (geo.attributes.position && geo.attributes.position.array.length<points.length)){
      geo.dispose()
    }
    const update=(name,data)=>{
      let attr=geo.getAttribute(name)
      if(!attr||attr.array.length<data.length){
        attr=new T.Float32BufferAttribute(new Float32Array(data.length),3)
        geo.setAttribute(name,attr)
      }
      attr.array.set(data)
      attr.needsUpdate=true
    }
    update('position',points)
    update('color',colors)
    if(!geo.index||geo.index.count<ids.length)geo.setIndex(ids)
    else {
      geo.index.array.set(ids)
      geo.index.needsUpdate=true
    }
    geo.setDrawRange(0,ids.length)
    points.length=colors.length=ids.length=0
    return mesh
  }
  return {mesh,shape,stroke,oval,finish}
}
