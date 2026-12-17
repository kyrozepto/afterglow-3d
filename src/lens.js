import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import focusShader from './focus.glsl?raw'
import bokehShader from './bokeh.glsl?raw'
import lensShader from './lens.glsl?raw'

function pass(uniforms,fragmentShader){
  return new FullScreenQuad(new T.ShaderMaterial({
    depthWrite:false,depthTest:false,uniforms,
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:'varying vec2 v;\n'+fragmentShader
  }))
}

// Perspective depth is affine in inverse distance. Scale by 300 cm so the
// cook is near 1.0 and the far shore is near 0.08.
const optics=`
  uniform sampler2D frame,depthMap;
  uniform vec2 size,clipRange;
  uniform float aperture;
  float inverseDepth(vec2 p){
    float d=textureLod(depthMap,p,0.).x;
    return min(6.,mix(clipRange.x,clipRange.y,d));
  }
  float unpackFocus(vec4 info){
    return dot(info.rg,vec2(256.,1.))*(6./257.);
  }
  float blurRadius(vec2 uv,float focus){
    float delta=inverseDepth(uv)-focus;
    return clamp(sign(delta)*max(0.,abs(delta)-.055)*aperture,-12.,12.);
  }`

export function lens(renderer){
  const scene=new T.WebGLRenderTarget(1,1,{
    depthTexture:new T.DepthTexture(1,1),
    samples:matchMedia('(pointer: coarse)').matches?2:4
  })
  const soft=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const light=new T.WebGLRenderTarget(1,1,{
    depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  })
  // Alternate two one-pixel targets to ease focus entirely on the GPU.
  let current=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  let last=current.clone()
  const size=new T.Vector2(), target=new T.Vector2()
  const uniforms={
    frame:{value:scene.texture},depthMap:{value:scene.depthTexture},
    soft:{value:soft.texture},light:{value:light.texture},
    size:{value:size},clipRange:{value:new T.Vector2()},
    meter:{value:current.texture},history:{value:last.texture},
    target:{value:target},spot:{value:false},response:{value:1},
    aperture:{value:0},aberration:{value:0},bloom:{value:0},
    vignette:{value:0},grain:{value:0},seconds:{value:0}
  }
  const meter=pass(uniforms,optics+focusShader)
  const bokeh=pass(uniforms,optics+bokehShader)
  const extract=pass(uniforms,`
    uniform sampler2D frame;
    void main(){
      vec2 s=1./vec2(textureSize(frame,0));
      vec3 c=(texture2D(frame,v+s).rgb+texture2D(frame,v-s).rgb
             +texture2D(frame,v+vec2(-s.x,s.y)).rgb+texture2D(frame,v+vec2(s.x,-s.y)).rgb)*.25;
      float peak=max(c.r,max(c.g,c.b));
      float k=smoothstep(.65,1.,peak)*smoothstep(.49,.91,dot(c,vec3(.35,.5,.15)));
      gl_FragColor=vec4(c*c*k,1.);
    }`)
  const finish=pass(uniforms,optics+lensShader)
  let previousView
  return {
    resize(){
      renderer.getDrawingBufferSize(size)
      scene.setSize(size.x,size.y)
      soft.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2))
      light.setSize(Math.max(8,size.x>>2),Math.max(8,size.y>>2))
      previousView=null
    },
    draw(room,camera,seconds,fx){
      renderer.setRenderTarget(scene)
      renderer.render(room,camera)
      const amount=fx.enabled ? .01 : 0
      const scale=Math.min(size.x,size.y)/1080
      const magnification=T.MathUtils.clamp(camera.projectionMatrix.elements[5]*.5,.7,2.6)
      uniforms.aperture.value=fx.depth*amount*7.6*scale*magnification
      uniforms.bloom.value=fx.bloom*amount*2
      uniforms.aberration.value=fx.aberration*amount
      uniforms.grain.value=fx.grain*amount
      uniforms.vignette.value=fx.vignette*amount
      if(uniforms.aperture.value){
        const dt=seconds-uniforms.seconds.value
        uniforms.response.value=room===previousView && dt>0 ? 1-Math.exp(-dt*8) : 1
        uniforms.clipRange.value.set(300/camera.near,300/camera.far)
        uniforms.spot.value=!!fx.spot
        if(fx.spot)target.copy(fx.spot)
        uniforms.history.value=last.texture
        uniforms.meter.value=current.texture
        renderer.setRenderTarget(current)
        meter.render(renderer)
        const swap=last
        last=current
        current=swap
        previousView=room
        renderer.setRenderTarget(soft)
        bokeh.render(renderer)
      }else previousView=null
      if(uniforms.bloom.value){
        renderer.setRenderTarget(light)
        extract.render(renderer)
      }
      uniforms.seconds.value=seconds
      renderer.setRenderTarget(null)
      finish.render(renderer)
    }
  }
}
