import {group,box,orb,cyl,rod,ring,tube,dish,patch,pick,PI,tau,rand,finish,ribbon} from './model.js'

export const enamel=['889bcc','607fb6','6575a4','9ca8c8','6e99ba','a18db0']
export const covers=['8e6784','637b9d','517c89','d09b89','636285','a99ab8','a9b3cb','7b87ac']
export function pull(g,x,y,z,w,vertical=false){
  const handle=finish(group(g,x,y,z),'brass')
  if(vertical)handle.rotation.z=PI/2
  const a=w*.5
  tube(handle,[[-a,0,0],[-a,0,2],[-a+1,0,3],[a-1,0,3],[a,0,2],[a,0,0]],.67,'bea174',true)
}
export function cupboard(g,x,y,z,w,h,c='476880'){
  finish(box(g,x,y,z,w,h,1.9,c,.85),'wood')
  finish(box(g,x,y,z+1,w-4.3,h-4.8,.44,c,.18),'wood')
  const ax=w/2-2.15,ay=h/2-2.4
  for(const s of [-1,1]){
    rod(g,[x-ax,y+s*ay,z+1.28],[x+ax,y+s*ay,z+1.28],.12,'324563')
    rod(g,[x+s*ax,y-ay,z+1.28],[x+s*ax,y+ay,z+1.28],.12,'324563')
  }
}
export function bottle(g,x,y,z,h,r,c='7596bc',cap='384975'){
  finish(cyl(g,x,y+.33*h,z,r,h*.66,c),'glaze')
  finish(cyl(g,x,y+h*.73,z,r*.58,h*.14,c,r),'glaze')
  cyl(g,x,y+h*.86,z,r*.59,h*.13,c)
  cyl(g,x,y+h*.95,z,r*.67,h*.1,cap)
  ring(g,x,y+h*.856,z,r*.62,.18,'a8b5c4')
  ring(g,x,y+h*.91,z,r*.66,.12,'c4baca')
  cyl(g,x,y+h*.36,z,r+.08,h*.26,'a3b4c9',r+.08,false)
  for(const s of [-1,1])ring(g,x,y+h*(.36+s*.112),z,r+.086,.13,cap)
  orb(g,x,y+.36*h,z+r+.14,r*.52,r*.5,.24,cap,false)
  for(const s of [-1,1])orb(g,x+s*r*.17,y+.36*h,z+r+.39,r*.19,r*.075,.062,'c9c8ca',false).rotation.z=s*.83
  box(g,x-r*.53,y+h*.25,z+r*.85,.57,h*.37,.16,'bccbe2',0,false)
}
export function jar(g,x,y,z,r,h,c,cap='495378'){
  finish(cyl(g,x,y+h*.45,z,r,h*.89,c),'glaze')
  cyl(g,x,y+h*.944,z,r*1.08,h*.12,cap)
  box(g,x,y+h*.42,z+r*.99,r*1.37,h*.34,.25,'b2adc4',.12,false)
  box(g,x,y+h*.42,z+r*1.04,r*.94,h*.043,.3,'63729b',0,false)
}
export function cup(g,x,y,z,r,c,handle=true){
  finish(cyl(g,x,y+r*1.05,z,r,2.1*r,c,.86*r,true,24,true),'glaze')
  cyl(g,x,y+r*1.49,z,r*.944,.11,'37466d',r*.944,false)
  cyl(g,x,y+.12,z,r*.86,.24,c,r*.86,false)
  ring(g,x,y+r*2.11,z,r*.93,.22,'a9bfe0')
  ring(g,x,y+r*.25,z,r*.872,.14,'53668e')
  if(Math.cos(x+z)>-.1){
    ring(g,x,y+r*1.55,z,r*.962,.21,'a3b7d3')
    for(let j=0;j<8;j++){
      const a=j*PI/4
      orb(g,x+r*.936*Math.sin(a),y+r*1.11,z+r*.936*Math.cos(a),.37,.61,.37,j%2?'b1bfce':'576b91',false)
    }
  }
  if(handle)ring(g,x+r,y+r*1.06,z,r*.63,.59,c).rotation.x=0
}
export function plates(g,x,y,z,count=4,r=9){
  for(let i=0;i<count;i++)dish(g,x+rand()-.5,y+i*1.63,z,r,2.1,pick(enamel))
}
export function books(g,x,y,z,w,h){
  let i=0
  while(i<w-1.2){
    const th=1.5+rand()*2.8,H=h*(.66+.34*rand()),b=pick(covers)
    const spine=group(g,x+i+th/2,y+H/2,z+rand()*2)
    box(spine,0,0,0,th,H,h*.63,b)
    box(spine,0,H*.5+.05,0,th*.74,.12,h*.59,'a8aac1',0,false)
    for(const offset of [H*.33,H*.25,-H*.33])box(spine,0,offset,h*.316,th*.76,.36,.14,'c3b3be',0,false)
    if(rand()<.65)box(spine,0,.6,h*.316,th*.37,H*.32,.15,'485579',0,false)
    i+=th+.24
  }
}
export function leaf(g,x,y,z,length,width,azimuth,tilt,c,heart=false){
  const p=finish(group(g,x,y,z,azimuth),'foliage')
  p.rotation.order='YXZ'
  p.rotation.x=tilt
  // Fold the two halves around a raised midrib and curl the tip down.
  const bend=heart?.22:c.startsWith('+')?.14:.32+.11*Math.sin(azimuth*3)
  const vein=[],stripe=[]
  for(let i=0;i<=10;i++){
    const t=i/10,h=length*(t-bend*t*t*t*.58),z=length*bend*t*t*1.37
    vein.push([0,h,z])
    stripe.push([.28*(1-t),h,z+.045])
  }
  for(const s of [-1,1]){
    const edge=[],inside=[]
    for(let i=0;i<=10;i++){
      const t=i/10
      const a=heart?[0,.62,.92,1,.98,.86,.73,.55,.39,.18,0][i]:Math.pow(Math.sin(t*PI),.76)*(1.09-.17*t)
      const w=width*a*(1+.041*Math.sin(t*12+s*2))
      const h=vein[i][1]-(heart?Math.sin(Math.min(1,t*2)*PI)*2.6:0)
      const z=vein[i][2]-w*(.3+.16*s)+s*.43*Math.sin(t*PI)
      edge.push([w*s,h,z])
      inside.push([w*s*.956,h,z+.016])
    }
    if(s<0)ribbon(p,edge,vein,c)
    else ribbon(p,vein,edge,c)
    ribbon(p,edge,inside,c.startsWith('+')?'+23596b':'343854')
  }
  ribbon(p,vein,stripe,c.startsWith('+')?'+7ab389':'89ab86')
}
export function plant(g,x,y,z,size=1,ivy=0){
  const p=group(g,x,y,z)
  p.scale.setScalar(size)
  const cool=Math.sin(x*35+z*26)>0
  finish(cyl(p,0,6,0,8,12,cool?'8299ad':'a07880',5.9),'glaze')
  cyl(p,0,11,0,8.44,2.5,cool?'a5abc2':'bc9290')
  cyl(p,0,12.3,0,7.38,.25,'322f48')
  ring(p,0,2,0,6.3,.21,cool?'51678d':'84566b')
  ring(p,0,8.3,0,7.4,.28,'c2aec0')
  for(let j=0;j<12;j++){
    const a=j*PI/6
    const dot=orb(p,6.93*Math.cos(a),5.9,6.93*Math.sin(a),.54,1.1,.52,'d4bfbc',false)
    dot.rotation.z=j%2?.38:-.38
  }
  const canopy=finish(group(p),'foliage')
  for(let i=0;i<16;i++){
    const a=tau*i*.382+x+z
    const l=13+rand()*12,w=3.5+rand()*2,tilt=.08+rand()*1.41
    const c=pick(['31746e','438979','58947d','365873','7c9c69','83a877'])
    const v=group(canopy,0,12,0,a)
    if(ivy){
      const h=l*.34
      rod(v,[0,0,0],[0,h,tilt*6],.29,'426568')
      leaf(v,0,h,tilt*6,l*.64,w*1.14,0,tilt+.26,c,true)
    }else leaf(v,0,0,0,l,w*(cool?.85:1.24),0,tilt,c,!cool)
  }
  for(let k=0;k<ivy;k++){
    const x=(k-(ivy-1)*.5)*8
    const n=5+Math.floor(rand()*4)
    const points=[[0,15,0],[x,16,10]]
    for(let i=1;i<n;i++){
      const pos=[x+3.4*Math.sin(i*1.27+k),16-i*5.37,13+Math.cos(i+k)]
      points.push(pos)
      leaf(canopy,...pos,11+rand()*4-i*.39,4.6,(i%2?1.15:-1.15),1.81+rand()*.51,pick(['659480','82ab80','5a8a77','adc28e']),true)
    }
    tube(canopy,points,.31,'425b60')
  }
}
export function fabric(g,x,y,z,w,h,c,band){
  g=finish(group(g),'linen')
  const profiles=[]
  for(let i=0;i<=14;i++){
    const u=i/14,dx=(u-.5)*w
    profiles.push([[x+dx,y,z-2],[x+dx,y+.83,z+2],[x+dx*.95,y-1,z+5],[x+dx*1.13,y-h*.77,z+5.2+Math.sin(i*.9)],[x+dx*1.17,y-h+Math.cos(i*.8)*.5,z+6+Math.sin(i*.9)]])
  }
  for(let i=0;i<14;i++){
    const a=profiles[i],b=profiles[i+1]
    for(let j=0;j<4;j++){
      patch(g,[a[j],a[j+1],b[j+1],b[j]],j===3?band:[2,6,10].includes(i)?band:c)
      if(i===0)rod(g,a[j],a[j+1],.16,'30304f')
      if(i===13)rod(g,b[j],b[j+1],.16,'30304f')
    }
    rod(g,a[4],b[4],.16,'30304f')
  }
}
