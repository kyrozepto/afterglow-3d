import * as T from 'three'
import {group,rod,box,patch,orb,compile,time} from './model.js'
import {glow} from './glow.js'

const ink='+282345',cream='+ffce87'
function cabin(g,x,y,z,w,h,d,c){
  box(g,x,y,z,w,h,d,c,0,false)
}

// Thin diverging V waves and a foamy propeller trail. Coordinates are in
// the boat's frame, so the foam can stream aft even while the hull pitches.
function wake(route){
  const foam=new T.Mesh(new T.PlaneGeometry(268,92),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time},
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      uniform float time;
      void main(){
        float aft=1.-v.x,z=abs(v.y-.5);
        float phase=aft*88.-time*7.;
        float r=z-.42*aft;
        float noise=sin(phase+sin(18.*z+time)*1.4)*.012;
        float foam=smoothstep(.0,.18,aft)*(1.-smoothstep(.24,.99,aft));
        float bow=1.-smoothstep(.0,.039,abs(r+noise));
        float crest=1.-smoothstep(.0,.026,abs(r+.076+noise));
        float propeller=(1.-smoothstep(.0,.145,z))*smoothstep(.35,.49,aft);
        float alpha=(bow+crest*.41+propeller*(.65+noise*15.))*foam;
        gl_FragColor=vec4(1.,.77,.61,.65*alpha);
      }`
  }))
  foam.position.set(-81,.53,0)
  foam.rotation.x=-Math.PI/2
  route.add(foam)
}

function liner(g){
  for(const side of [-1,1]){
    const z=side*11
    patch(g,[[-47,-1,z],[39,-1,z],[54,11,z],[-52,9,z]],ink)
    patch(g,[[39,-1,z],[49,-1,0],[59,11,0],[54,11,z]],'+834658')
    rod(g,[-52,9,z],[54,11,z],.76,'+f58151')
  }
  cabin(g,-1,7,0,89,6,20,'+5e354c')
  cabin(g,-3,14,0,78,9,17,'+a47488')
  cabin(g,-2,18,0,84,1.5,20,ink)
  cabin(g,-3,19,0,86,.85,20,cream)
  cabin(g,19,22,0,22,6,15,'+965568')
  cabin(g,19,25,0,25,1.2,16,ink)
  for(let i=0;i<14;i++){
    const x=i*5.36-38
    cabin(g,x,14,8.62,4.13,4.28,1,i%4?cream:'+ff8851')
    if(i<5)cabin(g,11+4*i,22,7.75,3.2,3,1,cream)
  }
  for(let i=0;i<10;i++)orb(g,9*i-42,6,11.2,.95,.92,.5,'+d87a61',false)
  cabin(g,-20,24,0,10,11,8,'+cb524d')
  cabin(g,-20,29,0,10.5,3,8.4,ink)
  rod(g,[18,24,0],[18,37,0],.62,ink)
  rod(g,[14,32,0],[22,32,0],.53,ink)
  orb(g,18,37,0,.98,.95,.95,'+fff1ad',false)
  orb(g,-51,11,9,1.19,1.19,1.19,'+ff6c45',false)
}

function sail(g){
  patch(g,[[-26,6,5],[-21,0,5],[17,0,5],[27,7,5]],ink)
  rod(g,[-24,6,5],[27,7,5],.8,cream)
  rod(g,[0,4,0],[0,62,0],.51,ink)
  patch(g,[[1,10,0],[1,60,0],[13,14,6]],'+ffe3ad')
  patch(g,[[13,14,6],[1,60,0],[22,16,0]],'+dfa6ab')
  patch(g,[[-2,14,0],[-3,48,0],[-21,9,1]],'+ffac78')
}

export function boats(waterfront){
  const voyages=[
    // Depth, starting X, speed, size, model
    [1046,-103,-10.8,.78,liner],
    [2410,-1310,18,1.18,liner],
    [1750,-633,4.5,.74,sail],
    [2840,-500,5.5,.76,sail]
  ].map(([d,x,s,size,build],i)=>{
    const route=group(waterfront,0,0,-d)
    route.scale.set(size*Math.sign(s),size,size)
    const boat=group(route)
    build(boat)
    compile(boat)
    if(build===liner){
      glow(boat,18,37,2,13,0xffaf5e,.62)
      glow(boat,48,12,13,17,0xff8931,.43)
    }
    wake(route)
    return t=>{
      // Wrap off the edge of the whole arc, including the wake.
      const from=-1.32*d-250,length=2.09*d+500
      route.position.x=from+T.MathUtils.euclideanModulo(x+s*t-from,length)
      boat.rotation.z=.016*Math.sin(t*1.67+i)
      boat.position.y=.68*Math.cos(t*1.3+i*3)
    }
  })
  return t=>voyages.forEach(sail=>sail(t))
}
