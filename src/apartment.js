import * as T from 'three'
import {dish,cloth,box,group,rand,PI,tau,pick,rod,cyl,ring,tube,orb,patch,compile,time,print,finish} from './model.js'
import {plant,books,pull,cupboard,jar,cup,leaf} from './props.js'
import {evening} from './evening.js'
import {particles} from './atmosphere.js'
import {aquarium} from './aquarium.js'
import {surfaceMaps} from './surfaces.js'
import {mobile} from './mobile.js'
import {glow} from './glow.js'

function curtain(g,edge,bottom,top,sign){
  g=finish(group(g),'curtain')
  const sides=[]
  for(let i=0;i<=28;i++){
    const t=i/28,a=t*PI*10
    const pts=[]
    for(let j=0;j<=14;j++){
      const k=j/14, y=top-(top-bottom)*k
      const f=Math.abs(k-.62)*1.61
      const w=12+32*f*f
      const x=edge+sign*(t*w-9+f*4.+.44*Math.sin(a))
      pts.push([x,y+Math.cos(a)*1.07,17+Math.sin(a)*(2+3*f)+4*f])
    }
    sides.push(pts)
    if(i%5===1)ring(g,pts[0][0],top+3,17,2.4,.41,'9287a3').rotation.y=PI/2
    if(i)for(let j=0;j<14;j++){
      const col=[2,11,12].includes(j)?'896d89':Math.cos(a)>.05?'b4b7d4':'8d8fb4'
      const prev=sides[i-1]
      patch(g,[prev[j],prev[j+1],pts[j+1],pts[j]],col)
      if(i===28||i===1||i%6===0)rod(g,pts[j],pts[j+1],.14,'494068')
    }
  }
  box(g,edge-sign*3,bottom+(top-bottom)*.38,18,16,6,12,'796583',2.45)
}

function windowWall(g,lo,hi,center,w,lower,upper,right){
  const l=center-w/2,r=center+w/2,c=right?'636c99':'545881'
  box(g,(lo+l)*.5,163,0,l-lo,326,4,c)
  box(g,(hi+r)*.5,163,0,hi-r,326,4,c)
  box(g,center,lower*.5,0,w,lower,4,c)
  box(g,center,(upper+326)*.5,0,w,326-upper,4,c)
  for(let x=lo+11;x<hi;x+=18){
    const full=x<l||x>r
    box(g,x,full?163:lower/2,2.05,.22,full?326:lower,.15,'494d78',0,false)
    if(!full)box(g,x,(upper+326)*.5,2.05,.22,326-upper,.15,'494d78',0,false)
  }
  for(const y of [lower,upper]){
    box(g,center,y,4,w+8,6,13,'353b61')
    box(g,center,y+1,11,w+8,.73,1,'797a9d',0,false)
  }
  for(const x of [l,r,center+w*.09]){
    box(g,x,(upper+lower)/2,4,5,upper-lower,11,'303754')
    box(g,x+1.6,(upper+lower)/2,9.7,.67,upper-lower,.4,'676d91',0,false)
  }
  if(!right)box(g,center,172,3,w,3,6,'3d4868')
  rod(g,[l-17,upper+7,17],[r+17,upper+7,17],1.21,'a28b99',true)
  for(const s of [-1,1]){
    orb(g,center+s*(w*.5+17),upper+7,17,2.6,2.6,2.6,'8c7390')
    curtain(g,center+s*w*.5,lower+7,upper+4,-s)
  }
}
const pendants=[[-57,-211,242],[105,102,230]]
function shell(g){
  windowWall(group(g,0,0,-386),-210,246,-3,237,94,251,false)
  windowWall(group(g,245,0,0,-PI/2),-386,258,-49,316,73,268,true)
  const left=group(g,-209,0,0,PI/2)
  for(const [a,b] of [[-258,-135],[-34,386]]){
    box(left,(a+b)/2,163,0,b-a,326,4,'70739a')
    for(let x=a+16;x<b;x+=17)box(left,x,163,2.12,.26,326,.3,'50547b',0,false)
  }
  box(left,-84.5,277,0,101,98,4,'70749b')
  const rear=group(g,0,0,260,PI)
  box(rear,-18,163,0,454,326,4,'515b8b')
  for(let x=-232;x<203;x+=18)box(rear,x,163,2.17,.25,326,.2,'3c496e',0,false)
  for(const [side,x,w] of [[rear,-18,450],[left,177,416],[left,-194,120],[group(g,245,0,0,-PI/2),-63,642]]){
    box(side,x,6,3,w,12,4,'454c6d')
    box(side,x,11,5,w,2,3,'666782')
    box(side,x,311,5,w,14,9,'403d61')
  }
  for(let i=0;i<41;i++){
    const z=-377+i*16
    const x=-175+rand()*130
    for(const [from,to] of [[-207,x],[x,x+196],[x+196,244]]){
      finish(box(g,(from+to)/2,-1,z,to-from-.08,2,15.96,pick(['68556b','61516b','655366','604d63']),0,false),'wood')
      box(g,(from+to)/2,.035,z-7.9,to-from,.05,.27,'423751',0,false)
      box(g,from,.035,z,.28,.05,16,'493d54',0,false)
      if(rand()<.57)box(g,from+(to-from)*.6,.03,z+rand()*11-5,(to-from)*.4,.04,.175,'766176',0,false)
    }
  }
  finish(box(g,18,327,-63,459,4,653,'343d69'),'wood')
  for(let x=-203;x<245;x+=14)box(g,x,324.7,-63,.38,1,646,'1e2345',0,false)
  for(let x=-180;x<245;x+=98)finish(box(g,x,319,-63,11,13,646,'5f4c6b'),'wood')
  for(let z=-370;z<262;z+=134)finish(box(g,18,307,z,456,12,12,'564460'),'wood')
  // Braided rug and knitting on the floor
  const rug=finish(group(g,4,0,-11),'linen')
  cyl(rug,0,.4,0,67,.8,'9c7185',67,true,80)
  for(let i=0;i<30;i++){
    const color=i%9<2?'b7a5a0':i%9<5?'6b678b':'9f6c80'
    ring(rug,0,.86,0,1.7+2.16*i,1.15,color)
  }
  orb(rug,41,10,-16,8.3,8.3,8.3,'ab445c')
  for(let j=0;j<6;j++){
    const loop=ring(rug,41,10,-16,8.23,.34,'c96982')
    loop.rotation.set(rand()*PI,rand()*PI,rand()*PI)
  }
  tube(rug,[[43,8,-15],[51,2.6,-7],[40,2.6,1],[48,2.6,7],[52,2.6,0],[38,2.6,1],[27,2.6,-3]],.59,'ba536a')
  for(const [x,z,y] of pendants){
    cyl(g,x,323,z,4,4,'52485e')
    cyl(g,x,(y+341)*.5,z,.58,301-y,'3f3449')
    finish(cyl(g,x,y+16,z,2.8,9,'b68665'),'brass')
    finish(cyl(g,x,y+7,z,4,13,'568489',18,true,42),'glaze')
    for(const h of [11,12])ring(g,x,y+h,z,11.54-(h-6)*1.08,.38,'e8bb74')
    ring(g,x,y+.6,z,17.8,.53,'ebbb7c')
    cyl(g,x,y+.5,z,17,.41,'+ffce90')
    orb(g,x,y,z,5,6,5,'+fff6d7')
  }
  const hanging=group(g,-13,174,-358)
  for(let i=0;i<3;i++){
    const a=i*tau/3
    rod(hanging,[Math.sin(a)*11,12,Math.cos(a)*11],[0,150,0],.54,'9d8b9f')
  }
  plant(hanging,0,0,0,1.25,2)
  for(let j=0;j<4;j++){
    const x=-96+10*j
    rod(g,[x,172,-374],[x,150,-374],.6,'7a83ad')
    if(j===1)for(let k=0;k<6;k++){
      const whisk=group(g,x,150,-374,k*PI/6)
      tube(whisk,[[0,0,0],[-4,-12,0],[0,-17,0],[4,-12,0],[0,0,0]],.22,'7584b8')
    }else cyl(g,x,143,-374,2.3,13,j===2?'6379a7':'434f7b')
  }
}
function picture(g,x,y,z,w,h,tile){
  const f=group(g,x,y,z)
  const rail=Math.min(w,h)*.049
  finish(box(f,0,0,0,w,h,2.2,'946e6b'),'wood')
  box(f,0,0,1.16,w-rail*2,h-rail*2,.7,'d6c9c4')
  box(f,0,0,1.61,w-rail*4.2,h-rail*4.2,.23,'71637e',0,false)
  print(f,0,0,1.75,w-rail*4.5,h-rail*4.5,tile,'eee2e2')
  rod(f,[-w/2+rail,rail-h/2,1.58],[w/2-rail,rail-h/2,1.58],.34,'ba9180')
}
function lamp(g,x,y,z){
  cyl(g,x,y+1,z,10,2,'94676b')
  orb(g,x,y+11,z,9,12,9,'b78a89')
  cyl(g,x,y+24,z,1.3,17,'be988b')
  finish(cyl(g,x,y+34,z,9,21,'eaa36e',17,true,48),'lampshade')
  ring(g,x,y+23.6,z,16.7,.62,'+ffdb99')
  ring(g,x,y+44.63,z,8.8,.42,'+ffd797')
  cyl(g,x,y+44.58,z,8.73,.25,'+ffcf86')
  rod(g,[x+9,y+25,z],[x+9,y+15,z],.19,'7b5450')
  orb(g,x+9,y+15,z,1.28,1.28,1.28,'b68b69')
}
function sofa(g){
  const r=finish(group(g,187,0,-51,-PI/2),'linen')
  for(const x of [-81,81])for(const z of [-31,31])cyl(r,x,8,z,4,16,'624c59',3)
  box(r,0,22,0,192,24,85,'3c4877',6)
  box(r,0,62,-33,182,81,25,'485588',9)
  for(const x of [-40,40]){
    box(r,x,40,10,79,19,65,'58699c',8)
    box(r,x,73,-22,79,59,18,'52608f',8).rotation.x=-.14
    tube(r,[[x-38,37,39],[x-31,37,42],[x+33,37,42],[x+38,37,39]],.37,'8990ab')
    for(const s of [-1,1]){
      orb(r,x+s*19,79,-13.8,1.92,1.91,.83,'3e4e7c')
      orb(r,x+s*19,79,-13.24,1.4,1.46,.7,'64719d')
    }
  }
  for(const x of [-88,88])box(r,x,45,2,20,46,83,'485684',8)
  const pillow=group(r,-57,66,8,.35)
  pillow.rotation.z=.22
  finish(box(pillow,0,0,0,41,39,18,'cf885b',8),'pillow').rotation.x=-.32
  const pillow2=group(r,-29,62,5,-.22)
  pillow2.rotation.z=-.21
  box(pillow2,0,0,0,32,32,15,'608985',7.46).rotation.x=-.28
  // A loose woven throw, rolled over the back and falling over the seat.
  const profile=new T.CatmullRomCurve3([
    [81,-47],[98,-45],[107,-34],[107,-23],[105,-14],[94,-8],
    [71,-8],[56,-5],[53,1],[53,17],[53,34],[51,42],[43,47],[14,47]
  ].map(([y,z])=>new T.Vector3(0,y,z)))
  const folds=Array.from({length:57},(_,i)=>{
    const p=profile.getPointAt(i/56),t=profile.getTangentAt(i/56)
    return [p.y,p.z,t.z,-t.y]
  })
  function drape(u,v){
    const [y,z,dy,dz]=folds[Math.round(v*56)]
    const w=.87*Math.sin(u*28+v*5)+.46*Math.cos(u*45-v*9)+.74*Math.sin(u*14-v*12)
    const x=41+(u-.5)*(53+3*Math.sin(v*8))-v*8
    return [x,y+dy*w+v*v*(u*4+Math.sin(21*u)),z+dz*w]
  }
  cloth(r,42,56,drape,'bd6f66')
  for(let j=0;j<13;j++){
    const [x,y,z]=drape((j+.5)/13,1)
    for(const s of [-1,1])rod(r,[x,y,z],[x+s*.81+Math.sin(j),y-6,z+1.4],.43,'e9b783')
  }
  const novel=group(r,-12,50.65,24,-.38)
  box(novel,0,0,0,17,2.24,21,'52394a',.46)
  box(novel,0,0,.31,16.6,1.64,20.6,'ebd3ac',.21,false)
  print(novel,0,1.17,0,16.8,20.5,5).rotation.x=-PI/2
  box(novel,-4,.55,11.23,1.17,.09,3,'c55346',0,false)
  const table=finish(group(r,128,0,5),'wood')
  for(const x of [-14,14])for(const z of [-14,14])rod(table,[x,1,z],[x*.77,46,z*.77],2,'8f6b64',true)
  cyl(table,0,46,0,25,5,'9d766c')
  lamp(table,3,48.5,-5)
  dish(table,-12,48.5,9,8.2,1.03,'c7ab95')
  cup(table,-12,48.82,9,4.7,'a86a60')
  const plantTable=finish(group(r,-128,0,0),'wood')
  box(plantTable,0,21,0,42,42,57,'67516a',2)
  plant(plantTable,0,43,0,2.4,1)
  box(r,0,.65,72,236,1.24,74,'837290',.62)
  for(const s of [-1,1])for(let j=0;j<2;j++)box(r,0,1.32,72+s*(31-3*j),233,.2,1.22,'c79d93',0,false)
  for(const s of [-1,1])for(let i=-12;i<=12;i++)
    rod(r,[s*117,.86,72+2.7*i],[s*(122+Math.sin(i)),.34,72+2.7*i+.51],.39,'baa1a6')
}
function shelving(g,x,z,w,h,angle=0){
  const q=group(g,x,0,z,angle)
  box(q,0,h/2,-15,w,h,2,'3d395e')
  for(const s of [-1,1])finish(box(q,s*w/2,h/2,0,3,h,36,'795b70'),'wood')
  for(let i=0;i<=5;i++){
    const y=4+(h-6)*i/5
    finish(box(q,0,y,0,w+3,3,37,'835f73',.38),'wood')
    if(i===5)break
    if(i===0)for(let j=0;j<2;j++){
      cupboard(q,(j-.5)*w*.49,y+h*.092,18,w*.48,h*.163,'7e5e72')
      pull(q,(j-.5)*w*.49,y+h*.12,19,10)
    }
    else if(i===3 && z<0){
      for(const s of [-1,1]){
        box(q,s*w*.34,y+14,3,w*.24,25,22,'3f3857')
        for(let k=0;k<2;k++)cyl(q,s*w*.34,y+9+k*11,15,k?3:6,2,'292a46').rotation.x=PI/2
      }
      box(q,0,y+10,3,w*.39,17,23,'8984a3',1)
      box(q,0,y+13,15,w*.32,5,.5,'333554')
      for(let j=0;j<6;j++)box(q,j*2-10,y+13,15.34,1.24,1.8+.8*Math.cos(j),.24,'+74c6b9',0,false)
      orb(q,9,y+13,15.4,.87,.87,.38,'+ff9d63',false)
      for(let j=-2;j<=2;j++)cyl(q,j*4,y+5,15,1.37,2,'484369').rotation.x=PI/2
    } else if(i===3){
      for(let j=0;j<3;j++)jar(q,j*16-22,y+2,6,6,14+rand()*13,'8e96b5','664e6a')
    } else if(i===4){
      books(q,-w*.45,y+2,5,w*.45,27)
      picture(q,w*.245,y+15,10,25,26,z<0?2:3)
    } else books(q,-w*.45,y+2,5,w*.86,h*.157)
  }
  plant(q,-w*.29,h,11,1.33,2)
  box(q,w*.18,h+8,0,31,16,24,'89738a',1.4)
  box(q,w*.18,h+14,0,32,3.2,25,'73576e',1.1)
  box(q,w*.18,h+7,12.13,11,5,.49,'bdacaf')
  for(let i=0;i<2;i++)box(q,w*.18,h+7.7-i*1.6,12.46,6+i,.39,.2,'6e6887',0,false)
}

function tank(g,world){
  const stand=group(g,23,0,223,PI)
  const aqua=group(world,23,106,220,PI)
  box(stand,0,37,0,183,63,55,'674f68',2)
  for(let i=-1;i<=1;i++){
    cupboard(stand,i*57,37,28,55,53,'725669')
    pull(stand,i*57,56,29,13)
  }
  for(const x of [-77,77])box(stand,x,4,0,6,9,44,'503853')
  finish(box(stand,0,70,0,190,5,60,'986e71',1.4),'wood')
  box(stand,0,106,-19,123,64,3,'+0b4566')
  box(stand,0,77,0,120,3,41,'+365267')
  for(let i=0;i<16;i++){
    const x=39*Math.sin(i*3.5)
    orb(stand,x,79,-8+Math.cos(i*84)*5,7,2+8*Math.sin(i*8)**2,4,i%2?'+173359':'+275264',false)
  }
  for(const s of [-1,1]){
    const root=group(stand,s*35,78,-7)
    root.scale.x=s
    tube(root,[[12,0,0],[3,12,3],[-11,16,3],[-19,25,0]],2.63,'+2c304b')
    tube(root,[[-8,16,3],[-1,20,2],[0,25,1]],1.17,'+2c304b')
  }
  for(const y of [75,138])box(stand,0,y,1,128,5,45,'303554',1)
  for(const x of [-61,61])for(const z of [-19,22])box(stand,x,106,z,2,61,2,'486483')
  box(stand,0,135,8,117,.54,22,'+abffdf')
  box(stand,0,130,22,120,.5,.45,'+8bdad3')
  for(let j=0;j<120;j++)orb(stand,rand()*113-56,78+rand()*1.17,rand()*37-17,2.4,1.14,1.89,pick(['+437078','+898075','+445673']),false)
  for(let j=0;j<55;j++){
    const x=rand()*91-45.5
    leaf(stand,x,77,-6-rand()*9,10+Math.abs(x)*.75,1.27+rand()*2.32,rand()*tau,rand()*.29,pick(['+92be56','+309775','+14645f']))
  }
  for(let i=0;i<34;i++){
    const x=46*Math.cos(i*2.37)
    leaf(stand,x,78,12+4*Math.cos(x),5+10*Math.sin(i*2.1)**2,2.04,i*8,.47,i%2?'+418552':'+468b79')
  }
  const glass=new T.Mesh(new T.PlaneGeometry(120,56),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time,grain:surfaceMaps.grain},
    vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 v;
      uniform float time;
      uniform sampler2D grain;
      void main(){
        float x=v.x-.16*v.y;
        vec2 uv=vec2(1.9*v.x,v.y);
        vec2 drift=vec2(.013,-.009)*time;
        float caustic=texture2D(grain,uv+drift).g+texture2D(grain,uv*1.78-drift).g;
        float line=1.-smoothstep(.015,.087,abs(caustic-.99));
        float shafts=texture2D(grain,vec2(3.*x,.16*v.y)+drift).g;
        float sun=smoothstep(.48,.83,shafts)*(.09+.41*v.y);
        float shimmer=.78+.21*sin(x*32.+sin(2.*time)+5.*v.y);
        float waterline=smoothstep(.69,1.,v.y)*shimmer;
        float surface=waterline*(.38+.62*line);
        vec3 light=mix(vec3(.015,.285,.418),vec3(.43,1.,.95),min(1.,sun+surface+v.y*.41));
        float ripple=line*(1.-smoothstep(.02,.34,v.y));
        vec2 edge=min(v,1.-v);
        float shine=.18*(1.-smoothstep(.004,.015,edge.x));
        gl_FragColor=vec4(light+shine+vec3(.43,.66,.51)*ripple,.16+sun*.7+surface*.57+ripple*.34+shine);
      }`
  }))
  glass.position.z=21
  aqua.add(glass)
  const fish=group(aqua,0,-2,1)
  fish.scale.setScalar(.38)
  plant(stand,76,72,5,.96)
  books(stand,-88,72,8,19,26)
  picture(stand,4,199,-33,82,74,0)
  picture(stand,72,184,-33,38,48,1)
  // A small ledge for the propagation jar, spare pots and trailing ivy.
  const ledge=group(stand,-92,174,-23)
  finish(box(ledge,0,0,0,76,3,22,'926b69',.62),'wood')
  for(const s of [-1,1])rod(ledge,[s*24,-15,-9],[s*24,-1,8],.94,'67465d')
  plant(ledge,-17,1.57,3,1.32,3)
  for(let j=0;j<3;j++){
    const x=6+j*9
    cyl(ledge,x,3.6,0,4,4,'724353',3.4)
    ring(ledge,x,6,0,3.7,.51,'b97a72')
    for(let k=0;k<8;k++)leaf(ledge,x,5.8,0,6+3*Math.sin(j+k),2.3,2.42*k,.74+.53*Math.cos(k),k%2?'71aa92':'437571')
  }
  return [aquarium(fish),particles(fish,true)]
}
function hallway(g,world){
  const left=group(g,-207,0,0,PI/2)
  const hall=group(left,-84.5,0,0)
  for(const x of [-52,52]){
    box(hall,x,115,3,7,230,9,'745a74',.7)
    box(hall,x,114,-83,4,228,168,'52537b')
  }
  box(hall,0,228,3,110,8,9,'795f79')
  box(hall,0,228,-81,105,4,169,'333853')
  box(hall,0,114,-167,104,228,5,'343b64')
  box(hall,0,107,-164,90,210,4,'394775')
  for(const s of [-1,1]){
    finish(box(hall,43*s,107,-161,4,210,3,'67475b',.47),'wood')
    finish(box(hall,s*49,8,-83,4.5,16,162,'534257',.72),'wood')
    box(hall,48*s,17,-83,3,2,162,'a08283')
    for(const y of [34,178])box(hall,13*s,y,-161,22,28,1.7,'4d5673',.7)
  }
  box(hall,0,76,-161,68,42,1.52,'273756')
  box(hall,0,76,-159,64,38,2,'455281')
  finish(box(hall,0,88,-157,32,5,2,'b3885b',.72),'brass')
  box(hall,0,88,-155.8,28,1.9,.6,'533949')
  box(hall,0,140,-161,46,54,3,'232747')
  for(const x of [-10,10])for(const y of [128,152])box(hall,x,y,-159,16,20,2,'+ffa978')
  orb(hall,-32,92,-158,4,4,4,'bb876e')
  box(hall,0,-2,-82,105,4,170,'4c445b')
  finish(box(hall,0,.58,-53,68,1,100,'86445c'),'linen')
  for(const s of [-1,1])for(const n of [0,3]){
    box(hall,(30-n)*s,1.18,-53,1,.18,94-2*n,'e09860',0,false)
    box(hall,0,1.18,-53+(46-n)*s,60-n*2,.18,1,'e09860',0,false)
  }
  for(let j=-3;j<=3;j++){
    const stitch=group(hall,0,1.24,-53+j*11,.785)
    box(stitch,0,0,0,7,.11,7,'db976e',0,false)
    box(stitch,0,.14,0,4,.1,4,'683958',0,false)
  }
  for(const i of [-1,1])for(const j of [-1,1]){
    const shoe=group(hall,i*17+j*6,1.4,-119,j*.1-.14*i)
    orb(shoe,0,0,0,5.37,1.33,12.6,'553147')
    orb(shoe,0,.8,0,5.02,1.31,12,'cf9b88')
    orb(shoe,0,2.3,-5.4,5.16,3.48,6.44,i===1?'8d5764':'527d89')
    orb(shoe,0,2.65,-1,4.57,1.85,2.45,'493850')
  }
  const stand=group(hall,-40,0,-70)
  for(const h of [3,35])ring(stand,0,h,0,7,.93,'c48a64')
  cyl(stand,0,2,0,7.2,4,'623e58')
  for(let j=0;j<8;j++){
    const a=j*PI/4
    cyl(stand,6.86*Math.sin(a),19,6.86*Math.cos(a),.53,33,'9e675d')
  }
  const umbrella=group(stand)
  umbrella.rotation.z=-.068
  cyl(umbrella,0,37,0,6.18,59,'508c97',1.21,true,10)
  for(const y of [36,60])ring(umbrella,0,y,0,y===36?3.63:5.68,.58,'e6b684')
  tube(umbrella,[[0,65,0],[0,76,0],[4,79,0],[8,76,0],[8,73,0]],1.48,'ba784e',true)
  cyl(hall,0,216,-95,2,25,'514056')
  cyl(hall,0,199,-95,4,11,'b5897d',13)
  orb(hall,0,193,-95,6,5,6,'+ffce8e')
  // Writing desk
  const desk=group(left,-194,0,29)
  finish(box(desk,0,77,0,111,5,58,'8f6c76',.88),'wood')
  for(const x of [-49,49])box(desk,x,38,0,6,77,48,'655271')
  for(const y of [141,185]){
    box(desk,0,y,-13,104,3,29,'896c75')
    books(desk,-41,y+1.5,-12,54,31)
    plant(desk,29,y+2,-7,.89,1)
  }
  // Postcards and notes pinned up above the open journal.
  const board=group(desk,-12,111,-25)
  finish(box(board,0,0,0,68,41,1.7,'915958',.7),'wood')
  box(board,0,0,.96,65,38,.61,'ad7b61')
  for(const [x,y,a,tile] of [[-19,2,-.08,2],[3,-4,.13,4],[18,5,-.06,8]]){
    const postcard=group(board,x,y,1.68+tile*.06)
    postcard.rotation.z=a
    box(postcard,0,0,0,18,22,.35,'d3c8b9',0,false)
    print(postcard,0,.84,.23,16,16,tile)
    orb(postcard,0,10,.55,1.04,1.04,.86,'d75157')
  }
  lamp(desk,29,79,1)
  book(desk)
  const pot=group(desk,-32,79.5,-8)
  cup(pot,0,0,0,5.7,'697e9f')
  for(let i=0;i<6;i++){
    const pen=group(pot,0,5,0,i*2.4)
    pen.rotation.z=.16+.21*Math.cos(i)
    cyl(pen,0,8.3,0,.51,17,i%2?'ce8b79':'537485')
    cyl(pen,0,17.7,0,.09,2,'dbc7ab',.52)
  }
  const booklet=group(desk,-35,80.65,11,-.21)
  box(booklet,0,0,0,15,2,20,'575873')
  print(booklet,0,1.09,0,14.5,18.93,4).rotation.x=-PI/2
  cyl(desk,0,42,48,20,6,'7a7794')
  for(let j=0;j<4;j++)rod(desk,[Math.sin(j*PI/2)*17,0,48+Math.cos(j*PI/2)*17],[Math.sin(j*PI/2)*13,42,48+Math.cos(j*PI/2)*13],2,'836267',true)
  const clock=group(left,9,193,8)
  cyl(clock,0,0,0,22,8,'735565').rotation.x=PI/2
  cyl(clock,0,0,4,19.6,1,'c4a5aa').rotation.x=PI/2
  ring(clock,0,0,4.6,18.1,.27,'946d71').rotation.x=0
  for(let j=0;j<60;j++){
    const a=j*PI/30
    if(j%5)box(clock,Math.sin(a)*17,Math.cos(a)*17,5,.34,1,.21,'6d545c',0,false).rotation.z=-a
  }
  for(let j=0;j<12;j++){
    const a=j*PI/6
    box(clock,Math.sin(a)*16,Math.cos(a)*16,5,1,3,.7,'40364c',0,false).rotation.z=-a
  }
  rod(clock,[0,0,5],[-10,-6,5],.85,'382944')
  rod(clock,[0,0,5],[4,14,5],.69,'382944')
  orb(clock,0,0,5.68,1.77,1.77,.52,'be916f')
  finish(box(left,9,163,4,25,57,3,'6a4759',1.4),'wood')
  box(left,9,154,5.56,19,33,1,'34334e')
  ring(left,9,193,12.23,20.8,.73,'b88c6a').rotation.x=0
  const swing=group(world,-198,193,-9,PI/2)
  rod(swing,[0,-22,1],[0,-46,1],.8,'bb866c',true)
  cyl(swing,0,-46,1,7,2,'c3976c').rotation.x=PI/2
  compile(swing)
  box(left,7,99,5,65,6,4,'6e596a')
  for(const x of [-13,4,21])orb(left,x,99,9,1.6,1.6,2,'b18679')
  box(left,-6,66,12,24,29,9,'a89596',3)
  tube(left,[[-15,78,12],[-12,100,12],[-8,98,12],[1,79,12]],1,'a89596')
  return t=>{swing.rotation.order='YXZ';swing.rotation.z=.19*Math.sin(PI*t)}
}
function book(g){
  const q=group(g,-8,80,9,.21)
  for(const s of [-1,1]){
    box(q,s*8,0,0,16,1.1,23,'b9afb8')
    for(let i=0;i<8;i++)box(q,s*8,.61,-8+i*2,9+rand()*3,.1,.22,'746887',0,false)
  }
  rod(q,[9,1,3],[18,1,-11],.47,'cc926a')
}
export function apartment(g,world){
  shell(g)
  sofa(g)
  shelving(g,197,-287,82,198,-PI/2)
  shelving(g,192,179,85,174,-PI/2)
  plant(g,175,0,-345,2)
  const animations=[...tank(g,world),hallway(g,world),evening(g,world),mobile(world)]
  for(const [x,z,y] of pendants)glow(world,x,y-7,z,79,0xffc57b,.19)
  glow(world,22,113,185,96,0x47e7ed,.128,.73)
  glow(world,169,82,80,79,0xffae59,.21)
  glow(world,-164,114,157,89,0xffb86a,.198)
  glow(world,-154,164,-235,77,0xffbb99,.105)
  glow(world,238,220,-66,116,0xff9064,.16,.41)
  const light=group(world,0,156,-90)
  light.scale.setScalar(234)
  animations.push(particles(light))
  return t=>animations.forEach(run=>run(t))
}
