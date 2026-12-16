import {group,box,orb,cyl,rod,ring,tube,dish,patch,pick,PI,tau,rand} from './model.js'

export const enamel=['889bcc','607fb6','6575a4','9ca8c8','6e99ba','a18db0']
export const covers=['8e6784','637b9d','517c89','d09b89','636285','a99ab8','a9b3cb','7b87ac']
export function pull(g,x,y,z,w,vertical=false){
  const handle=group(g,x,y,z)
  if(vertical)handle.rotation.z=PI/2
  const a=w*.5
  tube(handle,[[-a,0,0],[-a,0,2],[-a+1,0,3],[a-1,0,3],[a,0,2],[a,0,0]],.67,'8290b2',true)
}
export function cupboard(g,x,y,z,w,h,c='476880'){
  box(g,x,y,z,w,h,1.9,c,.85)
  box(g,x,y,z+1,w-4.3,h-4.8,.44,c,.18)
  const ax=w/2-2.15,ay=h/2-2.4
  for(const s of [-1,1]){
    rod(g,[x-ax,y+s*ay,z+1.28],[x+ax,y+s*ay,z+1.28],.12,'324563')
    rod(g,[x+s*ax,y-ay,z+1.28],[x+s*ax,y+ay,z+1.28],.12,'324563')
  }
}
export function bottle(g,x,y,z,h,r,c='7596bc',cap='384975'){
  cyl(g,x,y+.33*h,z,r,h*.66,c)
  cyl(g,x,y+h*.73,z,r*.58,h*.14,c,r)
  cyl(g,x,y+h*.86,z,r*.59,h*.13,c)
  cyl(g,x,y+h*.95,z,r*.67,h*.1,cap)
  cyl(g,x,y+h*.36,z,r+.08,h*.26,'a3b4c9',r+.08,false)
  box(g,x,y+.37*h,z+r+.15,r*1.17,.54,.2,cap,0,false)
  box(g,x-r*.53,y+h*.25,z+r*.85,.57,h*.37,.16,'bccbe2',0,false)
}
export function jar(g,x,y,z,r,h,c,cap='495378'){
  cyl(g,x,y+h*.45,z,r,h*.89,c)
  cyl(g,x,y+h*.944,z,r*1.08,h*.12,cap)
  box(g,x,y+h*.42,z+r*.99,r*1.37,h*.34,.25,'b2adc4',.12,false)
  box(g,x,y+h*.42,z+r*1.04,r*.94,h*.043,.3,'63729b',0,false)
}
export function cup(g,x,y,z,r,c,handle=true){
  cyl(g,x,y+r*1.05,z,r,2.1*r,c,.86*r)
  cyl(g,x,y+r*2.105,z,r*.84,.09,'37466d',r*.84,false)
  ring(g,x,y+r*2.11,z,r*.93,.22,'a9bfe0')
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
export function leaf(g,x,y,z,length,width,azimuth,tilt,c){
  const p=group(g,x,y,z,azimuth)
  p.rotation.order='YXZ'
  p.rotation.x=tilt
  const a=[0,0,0],b=[0,length*.54,.14*length],d=[0,length,.29*length]
  for(const s of [-1,1]){
    const u=[width*s,length*.37,0],v=[width*s*.81,length*.69,.07*length]
    patch(p,[a,u,b],c)
    patch(p,[b,u,v,d],c)
    rod(p,a,u,.11,'323956')
    rod(p,u,v,.11,'323956')
    rod(p,v,d,.11,'323956')
  }
  rod(p,a,b,.12,'739d8e')
}
export function plant(g,x,y,z,size=1,ivy=0){
  const p=group(g,x,y,z)
  p.scale.setScalar(size)
  cyl(p,0,6,0,8,12,'8b7f98',5.9)
  cyl(p,0,11,0,8.44,2.5,'ab97a6')
  cyl(p,0,12.3,0,7.38,.25,'322f48')
  for(let i=0;i<16;i++){
    const a=tau*i/16
    leaf(p,0,12,0,13+rand()*14,3+rand()*2,a,.15+rand()*1.3,pick(['417775','5a8e8a','698c81','365e79','769478']))
  }
  for(let k=0;k<ivy;k++){
    const x=(k-ivy*.5)*6
    const n=7+Math.floor(rand()*5)
    const points=[[0,15,0],[x,16,10]]
    for(let i=1;i<n;i++){
      const pos=[x+2*Math.sin(i*1.5+k),16-i*4.9,13+Math.cos(i+k)]
      points.push(pos)
      leaf(p,...pos,9+rand()*4,3.4,i%2?1.35:-1.35,1.9+rand()*.55,pick(['659480','82ab80','5a8a77','adc28e']))
    }
    tube(p,points,.39,'485d6b')
  }
}
export function fabric(g,x,y,z,w,h,c,band){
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

