import * as THREE from 'three'

// One continuous body, with a narrow caudal peduncle and a forked,
// rippling fan tail. Fins and body share the same bending wave.
function goldfish(){
  const positions=[], triangles=[], fins=[]
  function vertex(x,y,z,fin=0) {
    positions.push(x,y,z)
    fins.push(fin)
    return fins.length-1
  }
  function quad(a,b,c,d){
    triangles.push(a,b,c,a,c,d)
  }
  const profile = [
    [-15,1.7,1],[-12,2.3,1.4],[-9,4,2.5],[-5,6.6,3.9],
    [0,7.6,4.6],[5,7.4,4.3],[9,6.1,3.6],[12,4.5,2.9],
    [14,2.9,1.9],[15.5,1.25,.9],[16,.05,.05]
  ]
  const sides=20
  profile.forEach(([x,h,r],i)=>{
    for(let j=0;j<sides;j++){
      const angle=j*2*Math.PI/sides
      const a=vertex(x,Math.sin(angle)*h,Math.cos(angle)*r)
      const b=i*sides+(j+1)%sides
      if(i)quad(a-sides,a,b,b-sides)
    }
  })
  for(let j=0;j<=20;j++){
    const v=j*.1-1
    const length=11+5*v*v+1.4*v
    for(let k=0;k<=7;k++){
      const u=k/7
      const i=vertex(-14-u*length,v*(1.6+9*u),Math.sin(v*4)*u,1)
      if(j&&k)quad(i-9,i-8,i,i-1)
    }
  }
  function fin(points) {
    const first=fins.length
    points.forEach(p=>vertex(...p,1))
    for(let j=2;j<points.length;j++)triangles.push(first,first+j-1,first+j)
  }
  fin([[4,7,0],[-1,11,0],[-4,11.5,0],[-10,8.5,0],[-8,4,0]])
  fin([[-1,-6,0],[-8,-10,0],[-7,-5,0]])
  for(const z of [1,-1]){
    fin([[5,-1,z*4],[2,-1,z*6],[-3,-4,z*8],[-4,-7,z*7],[0,-6,z*6]])
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geometry.setAttribute('fin',new THREE.Float32BufferAttribute(fins,1))
  geometry.setIndex(triangles)
  geometry.computeVertexNormals()
  return geometry
}

const vertexShader = `
  attribute float fin;
  varying float isFin;
  varying vec3 pos, n;
  uniform float phase;
  void main(){
    vec3 p = position;
    isFin=fin;
    pos=p;
    float f = clamp((10.-p.x)/40.,0.,1.);
    p.z += 9.*f*f*sin(phase-4.*f);
    p.y += f*.9*cos(phase*.5-4.*f);
    n = normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`
const fragmentShader = `
  varying float isFin;
  varying vec3 pos, n;
  uniform vec3 scaleColor;
  uniform float phase, marking;
  void main(){
    vec3 c=scaleColor;
    float band = sin(pos.x*.52+pos.y*.22+marking)+.32*cos(pos.y*.54);
    if(isFin>.5){
      c=mix(c,vec3(1.,.9,.68),.21);
      if(pos.x<-14.) {
        float stripe=cos(atan(pos.y,1.-pos.x-14.)*37.);
        c+=stripe*.064;
        c=mix(c,vec3(1.,.95,.77),smoothstep(22.,31.,-pos.x));
      }
    } else {
      if(marking>0. && band>.6 && pos.x<7.) c=vec3(1.,.94,.8);
      c=mix(c,vec3(1.,.94,.78),.65*(1.-smoothstep(-5.,-2.,pos.y)));
      if(abs(normalize(n).z)<.26)c*=vec3(.55,.59,.68);
      vec2 eye=pos.xy-vec2(10.,1.4);
      if(length(eye)<2.4)c=vec3(1.,.97,.75);
      if(length(eye)<1.7)c=vec3(.14,.13,.22);
      if(length(eye-vec2(.44,.67))<.58)c=vec3(1.);
    }
    c+=smoothstep(4.,7.,pos.y)*vec3(.05,.13,.15);
    c*=.93+.06*sin(phase*.47+pos.x*.24);
    gl_FragColor=vec4(mix(c,vec3(.18,.68,.72),.13),1.);
  }`
export function aquarium(group){
  const shape=goldfish()
  // Three staggered paths at different depths, with room to turn at both ends.
  const school = [
    [0,.84,1.15,18,103,.45,[1,.45,.19],2],
    [1.8,.68,.2,-11,114,.54,[1,.66,.18],0],
    [4.2,.57,.5,-29,85,.61,[.99,.40,.27],4],
    [3,.45,1.4,35,77,.65,[1,.79,.43],0],
  ].map(([offset,size,phase,y,radius,speed,color,marking])=>{
    const material = new THREE.ShaderMaterial({
      uniforms:{phase:{value:0},scaleColor:{value:new THREE.Vector3(...color)},marking:{value:marking}},
      vertexShader,fragmentShader,side:THREE.DoubleSide
    })
    const fish = new THREE.Mesh(shape,material)
    fish.scale.setScalar(size)
    group.add(fish)
    return t=>{
      const a=offset+t*speed+.16*Math.sin(t*1.11+phase)
      fish.position.set(radius*Math.cos(a),y+8*Math.sin(2*a)+3*Math.sin(1.8*t+offset),18+8*Math.sin(a))
      fish.rotation.set(0,Math.atan2(-.24*Math.cos(a),-Math.sin(a)),.13*Math.cos(a*2),'YXZ')
      material.uniforms.phase.value=t*8.4+offset+.6*Math.sin(t*2.1)
    }
  })
  return t=>school.forEach(swim=>swim(t))
}
