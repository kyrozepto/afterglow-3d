import * as T from 'three'
import {box,group,rand,PI,tau,pick,rod,cyl,ring,tube,orb,patch,compile,time} from './model.js'
import {plant,books,pull,cupboard,jar,cup,leaf} from './props.js'
import {evening} from './evening.js'
import {particles} from './atmosphere.js'
import {aquarium} from './aquarium.js'
import {glow} from './glow.js'

function curtain(g,edge,bottom,top,sign){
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
      const col=[2,11,12].includes(j)?'7b668a':Math.cos(a)>.05?'a1a5ce':'848ab6'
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
  for(const x of [l+38,r-48]){
    const y=(lower+upper)/2
    const gleam=group(g,x,y,3)
    gleam.rotation.z=-.23
    // Small reflected glints on the glass edges.
    for(const j of [0,6])box(gleam,j,68,0,j?1:3,35,.15,right?'+d49aa8':'+606999',0,false)
  }
  rod(g,[l-17,upper+7,17],[r+17,upper+7,17],1.21,'a28b99',true)
  for(const s of [-1,1]){
    orb(g,center+s*(w*.5+17),upper+7,17,2.6,2.6,2.6,'8c7390')
    curtain(g,center+s*w*.5,lower+7,upper+4,-s)
  }
}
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
      box(g,(from+to)/2,-1,z,to-from-.08,2,15.96,pick(['69586d','64556e','675568','635169']),0,false)
      box(g,(from+to)/2,.035,z-7.9,to-from,.05,.27,'423751',0,false)
      box(g,from,.035,z,.28,.05,16,'493d54',0,false)
      if(rand()<.57)box(g,from+(to-from)*.6,.03,z+rand()*11-5,(to-from)*.4,.04,.175,'766176',0,false)
    }
  }
  box(g,18,327,-63,459,4,653,'343d69')
  for(let x=-203;x<245;x+=14)box(g,x,324.7,-63,.38,1,646,'1e2345',0,false)
  for(let x=-180;x<245;x+=98)box(g,x,319,-63,11,13,646,'5f4c6b')
  for(let z=-370;z<262;z+=134)box(g,18,307,z,456,12,12,'564460')
  // Braided rug and knitting on the floor
  const rug=group(g,4,0,-11)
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
  for(const [x,z] of [[-57,-211],[105,102]]){
    cyl(g,x,300,z,4,4,'52485e')
    cyl(g,x,274,z,.58,53,'3f3449')
    cyl(g,x,246,z,2.8,9,'8f6c73')
    cyl(g,x,237,z,4,13,'b18981',18,true,42)
    ring(g,x,230.6,z,17.8,.53,'e6b9a1')
    cyl(g,x,230.5,z,17,.41,'+ffce90')
    orb(g,x,230,z,5,6,5,'+fff6d7')
  }
  const hanging=group(g,-62,174,-348)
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
function picture(g,x,y,z,w,h){
  const f=group(g,x,y,z)
  box(f,0,0,0,w,h,2,'6d5268')
  box(f,0,0,1.16,w-3,h-3,.7,'b9adbb')
  const a=w*.4,b=h*.37
  box(f,0,0,1.6,2*a,2*b,.31,'8379a3')
  cyl(f,a*.52,b*.37,1.82,b*.24,.08,'+ffbc93').rotation.x=PI/2
  for(let j=0;j<3;j++){
    const top=b*(.75-j*.35)
    const c=['67659a','545684','393f69'][j]
    const dx=(rand()-.5)*1.3*a
    patch(f,[[-a,-b,2+j*.11],[a,-b,2+j*.11],[a,top-b*.5,2+j*.11],[dx,top,2+j*.11],[-a,top-b*.68,2+j*.11]],c)
  }
}
function lamp(g,x,y,z){
  cyl(g,x,y+1,z,10,2,'94676b')
  orb(g,x,y+11,z,9,12,9,'b78a89')
  cyl(g,x,y+24,z,1.3,17,'be988b')
  cyl(g,x,y+34,z,9,21,'+ffbd79',17)
  ring(g,x,y+23.6,z,16.7,.62,'+ffdb99')
}
function sofa(g){
  const r=group(g,187,0,-51,-PI/2)
  for(const x of [-81,81])for(const z of [-31,31])cyl(r,x,8,z,4,16,'624c59',3)
  box(r,0,22,0,192,24,85,'3c4877',6)
  box(r,0,62,-33,182,81,25,'485588',9)
  for(const x of [-40,40]){
    box(r,x,40,10,79,19,65,'58699c',8)
    box(r,x,73,-22,79,59,18,'52608f',8).rotation.x=-.14
    tube(r,[[x-38,37,39],[x-31,37,42],[x+33,37,42],[x+38,37,39]],.37,'8990ab')
  }
  for(const x of [-88,88])box(r,x,45,2,20,46,83,'485684',8)
  const pillow=group(r,-57,66,8,.35)
  pillow.rotation.z=.22
  box(pillow,0,0,0,41,39,18,'d29361',8).rotation.x=-.32
  const throwRug=group(r,39,104,-18)
  for(let j=0;j<13;j++){
    const x=j*3.8-24,c=(j%5===0?'bd9c9b':'986f86')
    box(throwRug,x,-28,6,3.82,61,4,c,.82,false).rotation.x=-.165
    box(throwRug,x,-53,27,3.82,4,65,c,.82,false)
    box(throwRug,x,-72,62,3.82,36,3,c,.78,false)
    rod(throwRug,[x,-90,62],[x+rand()*2,-96,63],.67,'c9b4b3')
  }
  const table=group(r,128,0,5)
  for(const x of [-14,14])for(const z of [-14,14])rod(table,[x,1,z],[x*.77,46,z*.77],2,'8f6b64',true)
  cyl(table,0,46,0,25,5,'9d766c')
  lamp(table,3,48.5,-5)
  cup(table,-12,48.5,9,4.7,'b492a0')
  const plantTable=group(r,-128,0,0)
  box(plantTable,0,21,0,42,42,57,'67516a',2)
  plant(plantTable,0,43,0,2.4,1)
  box(r,0,.65,72,236,1.24,74,'837290',.62)
  for(const s of [-1,1])for(let j=0;j<2;j++)box(r,0,1.32,72+s*(31-3*j),233,.2,1.22,'c79d93',0,false)
}
function shelving(g,x,z,w,h,angle=0){
  const q=group(g,x,0,z,angle)
  box(q,0,h/2,-15,w,h,2,'3d395e')
  for(const s of [-1,1])box(q,s*w/2,h/2,0,3,h,36,'795b70')
  for(let i=0;i<=5;i++){
    const y=4+(h-6)*i/5
    box(q,0,y,0,w+3,3,37,'835f73',.38)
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
      for(let j=-2;j<=2;j++)cyl(q,j*4,y+5,15,1.37,2,'484369').rotation.x=PI/2
    } else if(i===3){
      for(let j=0;j<3;j++)jar(q,j*16-22,y+2,6,6,14+rand()*13,'8e96b5','664e6a')
    } else if(i===4){
      books(q,-w*.45,y+2,5,w*.45,27)
      picture(q,w*.245,y+15,3,25,26)
    } else books(q,-w*.45,y+2,5,w*.86,h*.157)
  }
  plant(q,-w*.29,h,11,1.33,2)
  box(q,w*.18,h+8,0,31,16,24,'89738a',1.4)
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
  box(stand,0,70,0,190,5,60,'986e71',1.4)
  box(stand,0,106,-19,123,64,3,'+175a74')
  for(const y of [75,138])box(stand,0,y,1,128,5,45,'303554',1)
  for(const x of [-61,61])for(const z of [-19,22])box(stand,x,106,z,2,61,2,'486483')
  box(stand,0,135,8,117,.54,22,'+abffdf')
  box(stand,0,130,22,120,.5,.45,'+8bdad3')
  for(let j=0;j<120;j++)orb(stand,rand()*114-57,77+rand()*2,rand()*36-17,2.5,1.5,2.3,pick(['+83b3a0','+c0cb97','+667881']),false)
  for(let j=0;j<55;j++){
    const x=rand()*110-55
    leaf(stand,x,77,-6-rand()*9,10+Math.abs(x)*.68,2+rand()*2.6,rand()*tau,rand()*.56,pick(['+76b658','+579e76','+368e74']))
  }
  const glass=new T.Mesh(new T.PlaneGeometry(120,56),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time},
    vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; uniform float time;
      void main(){
        float x=v.x+.1*v.y;
        float lines=sin(x*64.+sin(2.*time)+4.*v.y)+sin(x*41.-time);
        float ripple=sin(sin(52.*x+time)*2.+157.*v.y+2.*time);
        float strength=.15+.14*v.y+.054*lines+.13*ripple*pow(v.y,5.);
        gl_FragColor=vec4(.35,.93,.94,strength);
      }`
  }))
  glass.position.z=21
  aqua.add(glass)
  const fish=group(aqua,0,-2,1)
  fish.scale.setScalar(.38)
  plant(stand,76,72,5,.96)
  books(stand,-88,72,8,19,26)
  picture(stand,4,199,-33,83,64)
  picture(stand,76,185,-33,37,48)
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
  box(hall,0,140,-161,46,54,3,'232747')
  for(const x of [-10,10])for(const y of [128,152])box(hall,x,y,-159,16,20,2,'+ffa978')
  orb(hall,-32,92,-158,4,4,4,'bb876e')
  box(hall,0,-2,-82,105,4,170,'4c445b')
  box(hall,0,.58,-53,68,1,100,'765b71')
  for(const i of [-1,1])for(const j of [-1,1])orb(hall,i*17+j*6,3,-117,5,4,12,'978199')
  cyl(hall,0,216,-95,2,25,'514056')
  cyl(hall,0,199,-95,4,11,'b5897d',13)
  orb(hall,0,193,-95,6,5,6,'+ffce8e')
  // Writing desk
  const desk=group(left,-194,0,29)
  box(desk,0,77,0,111,5,58,'8f6c76',.88)
  for(const x of [-49,49])box(desk,x,38,0,6,77,48,'655271')
  for(const y of [141,185]){
    box(desk,0,y,-13,104,3,29,'896c75')
    books(desk,-41,y+1.5,-12,54,31)
    plant(desk,29,y+2,-7,.89,1)
  }
  lamp(desk,29,79,1)
  book(desk)
  cyl(desk,0,42,48,20,6,'7a7794')
  for(let j=0;j<4;j++)rod(desk,[Math.sin(j*PI/2)*17,0,48+Math.cos(j*PI/2)*17],[Math.sin(j*PI/2)*13,42,48+Math.cos(j*PI/2)*13],2,'836267',true)
  const clock=group(left,9,193,8)
  cyl(clock,0,0,0,22,8,'735565').rotation.x=PI/2
  cyl(clock,0,0,4,19.6,1,'c4a5aa').rotation.x=PI/2
  for(let j=0;j<12;j++){
    const a=j*PI/6
    box(clock,Math.sin(a)*16,Math.cos(a)*16,5,1,3,.7,'40364c',0,false).rotation.z=-a
  }
  rod(clock,[0,0,5],[-10,-6,5],.85,'382944')
  rod(clock,[0,0,5],[4,14,5],.69,'382944')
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
  const animations=[...tank(g,world),hallway(g,world),evening(g,world)]
  for(const [x,z] of [[-57,-211],[105,102]])glow(world,x,227,z,90,0xffc57b,.203)
  glow(world,69,108,210,95,0x51eaea,.061,.73)
  glow(world,169,82,80,79,0xffae59,.21)
  glow(world,-164,114,157,89,0xffb86a,.198)
  glow(world,-154,164,-235,77,0xffbb99,.105)
  glow(world,238,220,-66,116,0xff9064,.16,.41)
  const light=group(world,0,156,-90)
  light.scale.setScalar(234)
  animations.push(particles(light))
  return t=>animations.forEach(run=>run(t))
}
