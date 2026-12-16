import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Keep all passes in the display palette the room and cels share. A quarter-
// size image of the brightest details supplies two soft radii of light spill.
function pass(uniforms,fragmentShader){
  return new FullScreenQuad(new T.ShaderMaterial({
    depthWrite:false,depthTest:false,uniforms,
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader:'varying vec2 v;\n'+fragmentShader
  }))
}

export function lens(renderer){
  const scene=new T.WebGLRenderTarget(1,1,{samples:matchMedia('(pointer: coarse)').matches?2:4})
  const light=new T.WebGLRenderTarget(1,1,{
    depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  })
  const frame={value:scene.texture}
  const extract=pass({frame},`
    uniform sampler2D frame;
    void main(){
      vec2 s=1./vec2(textureSize(frame,0));
      vec3 c=(texture2D(frame,v+s).rgb+texture2D(frame,v-s).rgb
             +texture2D(frame,v+vec2(-s.x,s.y)).rgb+texture2D(frame,v+vec2(s.x,-s.y)).rgb)*.25;
      float peak=max(c.r,max(c.g,c.b));
      float k=smoothstep(.65,1.,peak)*smoothstep(.49,.91,dot(c,vec3(.35,.5,.15)));
      gl_FragColor=vec4(c*c*k,1.);
    }`)
  const finish=pass({frame,light:{value:light.texture}},`
    uniform sampler2D frame,light;
    vec3 halo(float lod){
      vec2 h=vec2(.8,.31)/vec2(textureSize(light,int(lod)));
      vec2 k=vec2(-h.y,h.x);
      return .25*(textureLod(light,v+h,lod).rgb+textureLod(light,v-h,lod).rgb
                  +textureLod(light,v+k,lod).rgb+textureLod(light,v-k,lod).rgb);
    }
    void main(){
      vec3 c=texture2D(frame,v).rgb;
      vec3 bloom=.31*halo(1.)+.43*halo(3.);
      c+=bloom*(1.-c)*vec3(1.,.81,.69);
      // A soft shoulder on sunlit colors and richer indigo in the shade.
      c=mix(c,c*c*(3.-2.*c),vec3(.34,.29,.23));
      vec2 q=v*2.-1.;
      c*=1.-.071*dot(q,q);
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
      gl_FragColor=vec4(c+.018*grain,1.);
    }`)
  const size=new T.Vector2()
  return {
    resize(){
      renderer.getDrawingBufferSize(size)
      scene.setSize(size.x,size.y)
      light.setSize(Math.max(8,size.x>>2),Math.max(8,size.y>>2))
    },
    draw(room,camera){
      renderer.setRenderTarget(scene)
      renderer.render(room,camera)
      renderer.setRenderTarget(light)
      extract.render(renderer)
      renderer.setRenderTarget(null)
      finish.render(renderer)
    }
  }
}
