import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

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
function part(g,geo,x,y,z,c,outline=true){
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
  return bowl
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

// Each fitted piece carries a palette colour in display space. The + prefix
// denotes self-lit surfaces such as distant windows and the luminous burners.
const vertexShader=`
  attribute vec4 tint;
  varying vec3 p,n;
  varying vec4 dye;
  void main(){
    vec3 q=(modelMatrix*vec4(position,1.)).xyz;
    p=vec3(.898794*q.x+.438371*q.z,q.y,-.438371*q.x+.898794*q.z);
    n=normal;
    dye=tint;
    gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
  }`
const fragmentShader=`
  varying vec3 p,n;
  varying vec4 dye;
  uniform float time;
  float spot(vec3 at,vec3 size){vec3 d=(p-at)/size;return exp(-dot(d,d));}
  float slit(float x,float a,float b){return smoothstep(a-.8,a,x)*(1.-smoothstep(b,b+.8,x));}
  void main(){
    vec3 N=normalize(n);
    vec3 c=dye.rgb;
    float direct=dot(N,vec3(.48,.79,.37));
    float light=.74+.16*smoothstep(-.3,.2,direct)+.13*smoothstep(.66,.72,direct);
    c*=vec3(light*.99,light,light*1.035);
    // Cool moonlight in the recess over the sink and the warm hood light.
    float windowLight=spot(vec3(0.,144.,-363.),vec3(143.,85.,94.));
    c*=1.-vec3(.29,.14,.012)*windowLight;
    c+=vec3(.01,.026,.083)*windowLight;
    float hood=spot(vec3(-199.,168.,-253.),vec3(47.,78.,59.));
    c+=vec3(.34,.227,.10)*hood;
    c+=vec3(.36,.323,.22)*spot(vec3(-202.,159.,-224.),vec3(33.,37.,60.));
    float lamp=spot(vec3(175.,97.,98.),vec3(69.,90.,84.))
              +spot(vec3(-141.,114.,180.),vec3(61.,81.,67.));
    c+=vec3(.24,.128,.04)*lamp;
    c+=vec3(.16,.052,.019)*spot(vec3(166.,144.,-59.),vec3(84.,115.,148.));
    c+=vec3(.07,.042,.015)*spot(vec3(132.,229.,98.),vec3(80.,76.,96.));
    float shore=spot(vec3(28.,112.,248.),vec3(121.,65.,84.));
    c+=vec3(.0,.115,.11)*shore;

    // Analytic window projections keep broad, cel-like stripes on the
    // furniture even at oblique angles. Coordinates here are in centimetres.
    float v=p.z+.31*p.x-.52*p.y;
    float s=p.x-.53*p.z+1.64*p.y;
    float sun=slit(v,-325.,-134.)*slit(s,22.,307.);
    sun*=1.-.68*slit(v,-270.,-262.);
    sun*=1.-.84*slit(v,-186.,-179.);
    sun*=1.-.84*slit(s,117.,126.);
    sun*=1.-slit(p.x,-153.,-80.)*slit(p.z,-330.,-226.);
    sun*=1.-slit(p.z,-395.,-324.);
    sun*=1.-slit(p.x,-220.,-137.)*slit(p.z,-376.,-160.);
    float second=slit(v,-36.,134.)*slit(s,-49.,282.);
    second*=1.-.82*slit(v,12.,18.)-.82*slit(v,70.,76.);
    second*=1.-.81*slit(s,112.,121.);
    float warm=max(sun,second*.93);
    // The plaster is at x = -207. Keep the material boundary clear of
    // that surface to avoid classifying neighbouring fragments differently.
    if(p.x< -130. && p.x> -206.35 && p.z> -166. && p.z< -7.){
      warm=1.-smoothstep(-155.,-144.,p.x+min(0.,p.y-125.)*-.03);
      warm*=.41+.59*slit(p.y+.92*p.z,-19.,99.);
      if(p.y>177.)warm*=.62;
      if(p.z> -97.)warm*=.72;
      c+=vec3(.056,.042,.07)*spot(vec3(-150.,105.,-112.),vec3(34.,80.,49.));
    }
    if(p.x<=-206.35 && p.z< -10.)warm=slit(p.y-.38*p.z,114.,193.)*(1.-slit(p.y-.38*p.z,142.,148.))*.82;
    if(p.x< -145. && p.y>260.) warm*=1.-smoothstep(260.,296.,p.y);
    if(p.x< -206.35 && p.z>28.)warm*=.38;
    if(p.y<3. && p.z< -109.) {
      c*=.73+.16*smoothstep(-149.,-56.,p.x);
      warm*=1.-slit(p.x+.34*p.z,-300.,-160.);
    }
    warm*=1.-smoothstep(268.,304.,p.y);
    if(p.z< -140. && p.x<145.)warm*=.79;
    if(p.z< -320.)c*=.94;
    warm*=.84+.16*max(0.,direct);
    warm*=.985+.015*sin(time*.8+p.x*.12+p.z*.1);
    c+=vec3(.333,.216,.091)*warm;
    c+=warm*vec3(.09,.09,.045)*sin(min(1.,dye.r)*3.);
    c+=vec3(.07,.045,.054)*spot(vec3(40.,48.,-127.),vec3(145.,113.,120.));
    c*=1.-.16*exp(-max(p.y,0.)*.082)*(1.-max(0.,N.y));
    if(p.y<.5) {
      float edge=min(min(p.x+207.,244.-p.x),min(p.z+384.,258.-p.z));
      c*=1.-.24*exp(-abs(edge)*.022);
    }
    if(p.y<3.5){
      float occlusion=spot(vec3(187.,0.,-49.),vec3(64.,10.,134.))*.54
          +spot(vec3(24.,0.,220.),vec3(112.,10.,50.))*.56
          +spot(vec3(59.,0.,-188.),vec3(91.,10.,78.))*.52
          +spot(vec3(-111.,0.,-262.),vec3(29.,10.,51.))*.42
          +spot(vec3(-67.,0.,-209.),vec3(18.,10.,12.))*.45
          +spot(vec3(-158.,0.,-155.),vec3(32.,10.,98.))*.43
          +spot(vec3(-9.,0.,-204.),vec3(19.,10.,13.))*.44
          +spot(vec3(-6.,0.,-332.),vec3(174.,10.,34.))*.39
          +spot(vec3(37.,0.,-25.),vec3(10.,10.,8.))*.58;
      c*=1.-min(.66,occlusion);
    }
    if(p.y>74. && p.y<78.){
      float ao=.66*spot(vec3(41.,75.,-221.),vec3(19.,7.,14.))
        +.4*spot(vec3(17.,75.,-234.),vec3(19.,9.,8.))
        +.48*spot(vec3(102.,75.,-223.),vec3(14.,9.,12.));
      c*=1.-ao;
    }
    if(p.y>279.)c*=.82+.18*smoothstep(0.,118.,min(245.-abs(p.x),310.-abs(p.z+60.)));
    if(dye.a>.5)c=dye.rgb;
    if(dye.a>1.5)c*=.87+.13*sin(time*1.29+floor(p.x*.1)+floor(p.y*.05));
    gl_FragColor=vec4(c,1.);
  }`
const ink=new T.LineBasicMaterial({color:0x201d42,transparent:true,opacity:.68,depthWrite:false})
const skin=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms:{time},polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})
const rim=new T.ShaderMaterial({
  side:T.BackSide,
  vertexShader:`
    void main(){
      vec4 mv=modelViewMatrix*vec4(position,1.);
      vec3 vn=normalize(normalMatrix*normal);
      mv.xyz+=vn*(.00106*abs(mv.z));
      gl_Position=projectionMatrix*mv;
    }`,
  fragmentShader:'void main(){gl_FragColor=vec4(.135,.125,.253,1.);}'
})
// Bake transforms and colours into indexed vertex buffers, not textures.
// Independent limbs and props can be batched under their own local pivot.
export function compile(root){
  const positions=[],normals=[],colors=[],index=[],hull=[],edges=[]
  const m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3()
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert()
  root.traverse(o=>{
    const {geo,c,outline}=o.userData
    if(!geo)return
    m.multiplyMatrices(inv,o.matrixWorld)
    nm.getNormalMatrix(m)
    const {position,normal}=geo.attributes
    const k=positions.length/3
    const rgb=parseInt(c.slice(-6),16)
    for(let j=0;j<position.count;j++){
      v.fromBufferAttribute(position,j).applyMatrix4(m)
      positions.push(v.x,v.y,v.z)
      v.fromBufferAttribute(normal,j).applyMatrix3(nm).normalize()
      normals.push(v.x,v.y,v.z)
      colors.push((rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255,c.startsWith('*')?2:c.startsWith('+')?1:0)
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
  const b=new T.BufferGeometry()
  b.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  b.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  b.setAttribute('tint',new T.Float32BufferAttribute(colors,4))
  b.setIndex(index)
  root.add(new T.Mesh(b,skin))
  if(hull.length){
    const h=new T.BufferGeometry()
    h.setAttribute('position',b.attributes.position)
    h.setAttribute('normal',b.attributes.normal)
    h.setIndex(hull)
    root.add(new T.Mesh(h,rim))
  }
  if(edges.length){
    const lines=new T.BufferGeometry()
    lines.setAttribute('position',new T.Float32BufferAttribute(edges,3))
    root.add(new T.LineSegments(lines,ink))
  }
  return root
}
