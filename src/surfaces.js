import * as T from 'three'
import printsURL from './prints.webp?inline'

// Four tileable channels shared by all surfaces. The stretched grain follows
// the long axis of the boards. The other channels stay isotropic.
function makeGrain(){
  const n=256, data=new Uint8Array(n*n*4)
  let seed=412
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const field=Float32Array.from({length:n*n},random)
  const ease=t=>t*t*(3-2*t)
  const mix=(a,b,k)=>a+(b-a)*k
  function noise(x,y,sx,sy=sx){
    const u=x*sx,v=y*sy,i=Math.floor(u),j=Math.floor(v)
    const a=ease(u-i),b=ease(v-j)
    const get=(r,c)=>field[(r&(sx-1))+(c&(sy-1))*n]
    return mix(mix(get(i,j),get(i+1,j),a),mix(get(i,j+1),get(i+1,j+1),a),b)
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i/n,y=j/n,k=4*(j*n+i)
    const cloud=noise(x,y,4)*.53+noise(x,y,8)*.27+noise(x,y,16)*.2
    const ripple=noise(x,y,8,16)-.5
    const s=y+cloud*.086+ripple*.023
    const fibre=noise(x,s,8,128)
    const lines=Math.pow(.5+.5*Math.cos(s*Math.PI*64+noise(x,s,4,16)*3),4)
    data[k]=(noise(x,s,4,32)*.42+fibre*.36+(1-lines)*.22)*255
    data[k+1]=cloud*255
    data[k+2]=(noise(x,y,32)*.61+noise(x,y,64)*.39)*255
    data[k+3]=field[j*n+i]*255
  }
  const map=new T.DataTexture(data,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipMapLinearFilter
  map.generateMipmaps=map.needsUpdate=true
  return map
}

// Displacement in z and y per centimetre along x toward the balcony.
export const sunSlope={value:new T.Vector2(.45,.41)}
export const surfaceMaps={paper:{value:null},grain:{value:null},shading:{value:null},sunSlope}
export async function loadSurfaces(){
  const prints=new T.TextureLoader().loadAsync(printsURL)
  surfaceMaps.grain.value=makeGrain()
  surfaceMaps.paper.value=await prints
  surfaceMaps.paper.value.anisotropy=4
}

export const finishes={wood:1,linen:2,glaze:3,foliage:4,curtain:5,pillow:6,glass:7,lampshade:8,tree:9,tower:19,brass:20,tile:21,runner:22,throw:23,steel:24}
export function finish(obj,name){
  obj.userData.finish=finishes[name]
  return obj
}
