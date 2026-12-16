import * as THREE from 'three'

// Fly in world space behind the balcony, so the window and curtains occlude the flock.
export function swallows(windowPane) {
  const body = new THREE.BufferGeometry()
  const points = [
    -5,0,0, 0,1,0, 5,.2,0, 0,-.9,0,
    -2,0,0, -8,.6,1, -7,-.5,-1,
  ]
  const indices=[0,1,2, 0,2,3, 4,5,6]
  for(const side of [-1,1]){
    const first=points.length/3
    points.push(2,.5,0, 1,1,side*5, -3,1.6,side*11, -1,.45,side*5, -3,0,0)
    for(let i=1;i<4;i++) indices.push(first,first+i,first+i+1)
  }
  body.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
  body.setIndex(indices)
  const wingbeats = [[0,0,.9],[-35,15,.79],[-58,-21,.8],[-78,24,.62],[-97,-32,.68]]
    .map(([dx,dy,s],i)=>{
      const material = new THREE.ShaderMaterial({
        side:THREE.DoubleSide, uniforms:{beat:{value:0}},
        vertexShader:`
          uniform float beat;
          void main(){
            vec3 p=position;
            float f=abs(p.z)/11.;
            float w=beat-.48*f;
            p.y+=sin(w)*abs(p.z);
            p.z*=cos(w);
            vec4 world=modelMatrix*vec4(p,1.);
            gl_Position=projectionMatrix * viewMatrix * world;
          }`,
        fragmentShader:`
          void main(){
            gl_FragColor=vec4(.24,.18,.32,1.);
          }`
      })
      const bird=new THREE.Mesh(body,material)
      bird.scale.setScalar(s)
      bird.rotation.y=.58
      windowPane.add(bird)
      return t=>{
        const flight=(t+4)%24
        bird.visible=flight<22
        const x=-1020+flight*78+dx
        const y=dy+9*Math.sin(t*.86+i*.42)+14*Math.sin(x*.009)
        bird.position.set(x,y,10)
        const glide=THREE.MathUtils.smoothstep(Math.sin(2*t+i),-.83,-.19)
        material.uniforms.beat.value=.48+glide*(.73*Math.sin(t*14+i*3)-.24)
      }
    })
  return t=>wingbeats.forEach(flap=>flap(t))
}

// All dust and air bubbles share one small point buffer. Work in world
// space to keep their size and position stable while the camera rotates.
export function particles(parent,bubbles=false) {
  let seed=53
  function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
  }
  const geometry=new THREE.BufferGeometry()
  const positions=[],seeds=[]
  const count=bubbles?22:295
  for(let i=0;i<count;i++){
    if(bubbles)positions.push((i%3?70:-88)+random()*9,0,4+random()*12)
    else positions.push(random()*1.74-.87,random()*1.65-.9,random()*1.17-.34)
    seeds.push(random(),random(),random())
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geometry.setAttribute('seed',new THREE.Float32BufferAttribute(seeds,3))
  const material = new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{time:{value:0},height:{value:1}},
    defines:bubbles?{BUBBLE:1}:{},
    vertexShader:`
      attribute vec3 seed;
      uniform float time, height;
      varying float alpha;
      void main(){
        float t = time*(.36+.5*seed.y)+seed.z*42.;
        vec3 p = position;
        float size;
        #ifdef BUBBLE
          float age = fract(seed.z+time*(.19+.14*seed.x));
          p.x+=sin(t*6.)*1.9+9.*age;
          p.y=-51.+age*109.;
          size = 1.9+2.9*seed.y;
          alpha=.62*smoothstep(0.,.17,age)*(1.-smoothstep(.90,1.,age));
        #else
          p.x+=.042*sin(t)+.019*sin(1.8*t);
          p.y+=.082*cos(.62*t)+.037*sin(1.6*t);
          p.z+=.051*cos(t*.65);
          float light=smoothstep(-.79,.56,p.x)+.4*(1.-smoothstep(.0,.5,abs(p.z+.27)));
          size=.00136+.0025*seed.x;
          alpha=(.16+.59*light)*pow(.5+.5*sin(t*1.6),1.5);
        #endif
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        #ifdef BUBBLE
          size*=length(modelMatrix[0].xyz);
        #else
          size*=230.;
          alpha*=smoothstep(34.,115.,-mv.z);
        #endif
        gl_PointSize=clamp(size*height*projectionMatrix[1][1]*.5/max(.1,-mv.z),1.4,18.);
      }`,
    fragmentShader:`
      varying float alpha;
      void main(){
        vec2 q = 2.*gl_PointCoord-1.;
        float r=length(q);
        #ifdef BUBBLE
          float edge = 1.-smoothstep(.0,.31,abs(.70-r));
          float spot = 1.-smoothstep(.0,.48,length(q+vec2(.36,.4)));
          gl_FragColor=vec4(.79,1.,.98,alpha*(edge*.67+spot));
        #else
          gl_FragColor=vec4(1.,.77,.49,alpha*(1.-smoothstep(.18,1.,r)));
        #endif
      }`
  })
  const points=new THREE.Points(geometry,material)
  points.frustumCulled=false
  points.onBeforeRender=renderer=>{material.uniforms.height.value=renderer.domElement.height}
  parent.add(points)
  return t=>{material.uniforms.time.value=t}
}
