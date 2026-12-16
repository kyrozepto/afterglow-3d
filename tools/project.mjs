import sharp from 'sharp'
import {existsSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
mkdirSync('review',{recursive:true})
mkdirSync('public/room',{recursive:true})
if(!existsSync('review/start.png')) {
  execFileSync('ffmpeg',['-loglevel','error','-i','1797434966975.mp4','-frames:v','1','review/start.png'])
}
const names = ['front','right','left','back','down','up']
const views = [
  (x,y,z)=>[x,y,z], (x,y,z)=>[-z,y,x], (x,y,z)=>[z,y,-x],
  (x,y,z)=>[-x,y,-z],(x,y,z)=>[x,z,-y],(x,y,z)=>[x,-z,y],
]
const inverse = [0,2,1,3,5,4]
const scale = 1.18
const pitch = 24.5 * Math.PI/180
const co=Math.cos(pitch), si=Math.sin(pitch)
async function bitmap(path) {
  const {data,info:{width:w,height:h}}=await sharp(path).removeAlpha().raw().toBuffer({resolveWithObject:true})
  return (u,v)=>{
    const x=Math.max(0,Math.min(w-1.001,u*w-.5)), y=Math.max(0,Math.min(h-1.001,v*h-.5))
    const i=(Math.floor(x)+w*Math.floor(y))*3, a=x%1, b=y%1
    return [0,1,2].map(c=> (data[i+c]*(1-a)+data[i+c+3]*a)*(1-b)+(data[i+c+w*3]*(1-a)+data[i+c+3+w*3]*a)*b)
  }
}
const source = await bitmap('review/start.png')
const maps=await Promise.all(names.map(name=>existsSync('art/'+name+'.png')?bitmap('art/'+name+'.png'):null))
function reference(x,y,z){
  const d=co*z-si*y
  const u=884*x/d/1280+.5,v=.5-884*(co*y+si*z)/d/720
  if(d>0 && u>=0 && u<=1 && v>=0 && v<718/720)return source(u,v)
}
function template(face,x,y,z){
  if(face===0)return reference(x,y,z)
  let best=-1, color
  for(let i=0;i<face;i++){
    if(!maps[i])continue
    const [a,b,c]=views[i](x,y,z)
    if(c<=best||c<=0||Math.max(Math.abs(a),Math.abs(b))>c*(i===0?1.155:1.115))continue
    best=c
    color=maps[i](.5+a/c/scale/2,.5-b/c/scale/2)
  }
  return color
}
// The painted margins overlap. Reproject them onto common rays before
// cutting the six 90 degree faces, so no transition follows a cube edge.
function fade(a,b,v) {
  const t=Math.min(1,Math.max(0,(v-a)/(b-a)))
  return t*t*(3-2*t)
}
function interpolate(x,anchors){
  let i=0
  while(i<anchors.length-2 && anchors[i+1][0]<x)i++
  const a=anchors[i],b=anchors[i+1]
  const t=Math.min(1,Math.max(0,(x-a[0])/(b[0]-a[0])))
  return a[1]+t*(b[1]-a[1])
}
// Measured offsets in the 1254px painting at the boundaries of the
// reference projection. Only the UVs of the surround are corrected.
const topX=[[270,-25],[408,-26],[449,-22],[517,-2],[700,0],[867,0],[984,3]]
const topY=[[270,-1],[371,0],[402,3],[440,1],[515,0],[664,0],[766,3],[851,3],[950,-1]]
const bottomX=[[125,-1],[238,-2],[370,-2],[488,0],[667,0],[765,2],[838,5],[1070,7],[1150,8]]
const leftX=[[648,-25],[713,-22],[749,-21],[789,-14],[869,-10],[957,-10],[1013,-7],[1087,-5],[1154,-1]]
function register(x,y,z){
  if(z<.62 || y>0.4) return [x,y,z]
  const a=627+531.36*x/z,b=627-531.36*y/z
  const l=270-.3*(b-648),r=1254-l
  const u=fade(l,r,a),v=fade(648,1188,b)
  let dx=interpolate(a,topX)*(1-v)+interpolate(a,bottomX)*v
  dx+=(interpolate(b,leftX)-dx)*fade(l+125,l,a)
  dx+=(3+v*5-dx)*fade(r-125,r,a)
  const dy=interpolate(a,topY)*(1-v)+v*(.5+u)+fade(l+120,l,a)*Math.sin(Math.PI*v)*2
  const k=fade(-160,0,Math.min(a-l,r-a,b-648,1188-b))*z/531.36
  return [x+k*dx,y-k*dy,z]
}
function surround(x,y,z){
  let color
  for(const i of [y>0?5:4,3,x>0?1:2,0]){
    const [a,b,c]=views[i](x,y,z)
    if(c<=0)continue
    const edge=Math.max(Math.abs(a),Math.abs(b))/c
    if(edge>=1.16)continue
    const blend=i===0 ? fade(1.14,1.073,edge):fade(1.094,1.012,edge)
    if(blend===0 && color)continue
    let u=a/c, v=b/c
    if(i===5){
      v+=.044*fade(-.4,-.87,v)
    }
    const next=maps[i](.5+u/scale/2,.5-v/scale/2)
    color=(!color||blend===1)?next:next.map((n,j)=>color[j]+(n-color[j])*blend)
  }
  return color
}
// Sample the low-frequency colour difference across the four edges in
// lens space. Carry it into the painted continuation, fading outwards.
const edges = [
  (u,h)=>[u,h],(u,h)=>[u,718-h],
  (v,h)=>[h,v],(v,h)=>[1280-h,v]
]
function calibrate(edge,index){
  const length=index<2?1280:718
  const values=[]
  for(let t=0;t<length+8;t+=8){
    const samples=[[],[],[]]
    for(let j=-19;j<=19;j+=2)for(let h=2;h<32;h+=2){
      if(t+j<0||t+j>=length)continue
      const [u,v]=edge(t+j,h)
      const y=(360-v)/884
      const rgb=surround(...register((u-640)/884,y*co-si,co+si*y))
      const ref=source(u/1280,v/720)
      rgb.forEach((x,i)=>samples[i].push(ref[i]-x))
    }
    values.push(samples.map(a=>{
      a.sort((a,b)=>a-b)
      return Math.min(26,Math.max(-26,a[Math.floor(a.length/2)]))
    }))
  }
  return (t,i)=>{
    const p=Math.min(length-.01,Math.max(0,t))/8
    const a=Math.floor(p)
    return values[a][i]*(1-p%1)+values[a+1][i]*(p%1)
  }
}
let corrections
function bake(face,x,y,z){
  const rgb=surround(...register(x,y,z))
  const d=co*z-si*y
  if(d<.4)return rgb
  const u=640+884*x/d, v=360-884*(co*y+si*z)/d
  const bottom=718-v, right=1280-u
  if(Math.min(bottom,v,u,right)<-178)return rgb
  const h=fade(178,0,Math.abs(Math.min(v,bottom)))*fade(-105,0,Math.min(u,right))
  const w=fade(155,0,Math.abs(Math.min(u,right)))*fade(-105,0,Math.min(v,bottom))
  const vertical=corrections[v<bottom?0:1], horizontal=corrections[u<right?2:3]
  const tint=rgb.map((c,i)=>c+(h*vertical(u,i)+w*horizontal(v,i))/Math.max(1,h+w))
  const movie=reference(x,y,z)
  if(!movie)return tint
  // Let the curtain, plant and sky from the wider view finish on natural
  // outlines. Keep the lower edge tight only under the moving cat.
  const window=fade(695,740,u)
  const corner=fade(1225,1245,u)
  const cat=fade(625,675,u)*fade(865,812,u)
  const amount=fade(5,37,Math.min(u,right))*fade(0,45-43*cat,bottom)
    *fade(5+window*22+corner*48,50+window*38+corner*16,v)
  return tint.map((c,i)=>c+(movie[i]-c)*amount)
}
async function render(face, size, range, sample, path){
  const pix=Buffer.alloc(size*size*3)
  for(let j=0;j<size;j++) for(let i=0;i<size;i++){
    const ray=views[inverse[face]](((i+.5)*2/size-1)*range,(1-(j+.5)*2/size)*range,1)
    const rgb=sample(face,...ray) || [237,237,237]
    for(let k=0;k<3;k++)pix[(j*size+i)*3+k]=Math.max(0,Math.min(255,Math.round(rgb[k])))
  }
  let out=sharp(pix,{raw:{width:size,height:size,channels:3}})
  if (path.endsWith('.webp'))out=out.sharpen({sigma:1.1,m1:.45,m2:.95}).webp({quality:97,smartSubsample:true,effort:5})
  await out.toFile(path)
}
for(const name of process.argv.slice(2)){
  if(name==='bake'){
    corrections=edges.map(calibrate)
    for(const [i,side] of names.entries()){
      await render(i,[2048,1344,1344,1344,1792,1280][i],1,bake,'public/room/'+side+'.webp')
    }
    continue
  }
  await render(names.indexOf(name),2048,scale,template,'review/'+name+'-guide.png')
  await sharp('review/'+name+'-guide.png').resize(768).toFile('review/'+name+'-small.png')
}
