import * as T from 'three'
import {surfaceMaps,sunSlope} from './surfaces.js'

// The eye stays in one place when panning and zooming. Compute the static
// indirect shade and sun visibility once, in all directions, at scene setup.
// Store ambient occlusion, direct shadow and the lit path length through dust.
export function bakeLight(renderer,structure,eye){
  const size=matchMedia('(pointer: coarse)').matches?512:768
  const project=`
    uniform vec2 sunSlope;
    vec2 shadowUV(vec3 p){
      return (p.zy-sunSlope*p.x+vec2(135.,-81.))/vec2(254.,208.);
    }`
  const shadow=new T.WebGLRenderTarget(1536,1536)
  shadow.depthTexture=new T.DepthTexture(1536,1536)
  const scene=new T.Scene()
  const fromWindow=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{sunSlope},
    vertexShader:project+`
      varying vec3 p;
      void main(){
        p=position;
        gl_Position=vec4(shadowUV(p),-p.x/300.,1.);
      }`,
    fragmentShader:`
      varying vec3 p;
      void main(){
        // Include the actual window frame, fabric and balcony garden.
        if(p.x>296. || p.x< -206. || p.y<.1 || p.y>297. || p.z< -378. || p.z>256.) discard;
        gl_FragColor=vec4(1.);
      }`
  })
  for(const part of structure.children){
    if(!part.userData.bake)continue
    const caster=new T.Mesh(part.geometry,fromWindow)
    caster.frustumCulled=false
    scene.add(caster)
  }
  renderer.setRenderTarget(shadow)
  renderer.render(scene,new T.Camera())
  renderer.setRenderTarget(null)
  fromWindow.dispose()

  // Store distance in two 8-bit channels and a folded unit normal in two.
  const depth=new T.WebGLCubeRenderTarget(size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  const camera=new T.CubeCamera(1,548,depth)
  camera.position.copy(eye)
  const normals=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      varying vec3 p,n;
      void main(){
        p=position-cameraPosition;
        n=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 p,n;
      void main(){
        vec3 N=normalize(n);
        if(dot(N,p)>0.)N=-N;
        N/=dot(abs(N),vec3(1.));
        vec2 q=N.z<0.?(1.-abs(N.yx))*sign(N.xy+.000001):N.xy;
        float d=length(p)*.45;
        gl_FragColor=vec4(floor(d)/255.,fract(d),q*.5+.5);
      }`
  })
  for(const part of scene.children){
    part.material=normals
    part.frustumCulled=true
  }
  camera.update(renderer,scene)
  normals.dispose()
  scene.clear()
  const result=new T.WebGLCubeRenderTarget(size,{
    depthBuffer:false,minFilter:T.LinearMipMapLinearFilter,generateMipmaps:true
  })
  camera.renderTarget=result
  const proxy=new T.Mesh(new T.BoxGeometry(8,8,8),null)
  scene.add(proxy)
  proxy.position.copy(eye)
  proxy.material=new T.ShaderMaterial({
    side:T.BackSide,
    uniforms:{sunSlope,radial:{value:depth.texture},sunDepth:{value:shadow.depthTexture}},
    vertexShader:`
      varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:project+`
      varying vec3 dir;
      uniform samplerCube radial;
      uniform sampler2D sunDepth;
      float unpackD(vec2 v){return dot(v,vec2(255.,1.))/.45;}
      void main(){
        vec3 ray=normalize(dir);
        vec4 info=textureCube(radial,ray);
        vec2 q=info.ba*2.-1.;
        vec3 N=vec3(q,1.-dot(abs(q),vec2(1.)));
        if(N.z<0.)N.xy=(1.-abs(q.yx))*sign(q);
        N=normalize(N);
        vec3 p=ray*unpackD(info.rg);
        vec3 axis=abs(ray.y)>.92?vec3(1,0,0):vec3(0,1,0);
        vec3 u=normalize(cross(ray,axis)),v=cross(ray,u);
        vec3 origin=p+cameraPosition+N*.51;
        vec2 uv=shadowUV(origin)*.5+.5;
        vec2 seed=vec2(.861,.509);
        float contact=0., shade=0.;
        // Golden-angle spiral, with a tight inner ring for small contacts.
        for(int i=0;i<16;i++){
          float t=(float(i)+.5)/16.;
          seed=mat2(-.73737,.67549,-.67549,-.73737)*seed;
          vec3 d=normalize(p+(u*seed.x+v*seed.y)*(.85+21.*t*t));
          vec3 delta=d*unpackD(textureCube(radial,d).rg)-p;
          float r=length(delta);
          contact+=max(0.,(dot(N,delta)-.14)/(r+.035)-.06)*(1.-smoothstep(6.,34.,r));
          // The penumbra widens as the rays cross the room.
          float penumbra=.0011+.000014*max(0.,245.-origin.x);
          float blocker=(.5-texture2D(sunDepth,uv+seed*t*penumbra).r)*600.;
          shade+=smoothstep(.65,1.8,blocker-origin.x);
        }
        // Integrate the illuminated air between the eye and each surface.
        // The static point of view lets us do this just once for the whole tour.
        float air=0.;
        for(int i=0;i<24;i++){
          vec3 samplePoint=cameraPosition+p*((float(i)+.5)/24.);
          vec2 s=shadowUV(samplePoint)*.5+.5;
          float depth=(.5-texture2D(sunDepth,s).r)*600.;
          air+=step(depth,samplePoint.x)*step(samplePoint.x,242.);
        }
        gl_FragColor=vec4(min(.63,contact*.138),shade/16.,air*length(p)/8200.,1.);
      }`
  })
  camera.update(renderer,scene)
  surfaceMaps.shading.value=result.texture
  proxy.material.dispose()
  proxy.geometry.dispose()
  shadow.dispose()
  depth.dispose()
}
