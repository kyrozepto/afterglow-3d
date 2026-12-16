import {group,box,orb,cyl,rod,ring,tube,dish,patch,pick,PI,tau,rand} from './model.js'
import {bottle,jar,cup,plates,pull,cupboard,fabric,plant,books,enamel} from './props.js'

function fridge(g){
  const f=group(g,129,0,3)
  box(f,0,87,26,68,174,52,'9494b8',5)
  box(f,0,87,52,65,169,2,'41405f')
  box(f,0,61,56.5,68,121,10,'8e9ecd',4.9)
  box(f,0,149,56.5,68,53,10,'9b9dca',4.9)
  for(const y of [104,143]){
    box(f,-27,y,61.4,4.3,24,1.4,'767eaf',.66)
    tube(f,[[-27,y+10,62],[-27,y+7,64],[-27,y+5,66],[-27,y-6,66],[-27,y-9,64],[-27,y-10,62]],1.18,'ded2d5',true)
  }
  function magnet(x,y,r,c){
    cyl(f,x,y,62.63,r,1.26,c).rotation.x=PI/2
    orb(f,x-r*.32,y+r*.38,63.32,r*.26,r*.16,.12,'e4ced4',false)
  }
  function memo(x,y,w,h,a,c){
    const q=group(f,x,y,61.77)
    q.rotation.z=a
    box(q,0,0,0,w,h,.23,c)
    for(let j=0;j<5;j++)box(q,-.55,-j*h*.093+.62,.15,w*(.37+rand()*.41),.21,.12,'858eb8',0,false)
    return q
  }
  const poster=memo(-1,147,32,25,.025,'a1a7d1')
  for(let j=0;j<8;j++)orb(poster,-8+rand()*12,rand()*5+1,.23,1,.54,.08,'9399c6',false)
  for(const x of [-16,10]){
    magnet(x,153,5.5,x<0?'667dc0':'a0a9d2')
    for(const a of [-1,1]){
      orb(f,x+2*a,155,63.36,1,1.46,.14,'515f99',false)
      orb(f,x+1.28*a,152.3,63.53,.39,.63,.11,'273561',false)
    }
    orb(f,x,152.7,63.44,3.4,2.9,.1,'778ebc',false)
  }
  for(const [x,y,c] of [[-13,132,'a58888'],[-4,133,'bf887d'],[10,127,'677ec0']])magnet(x,y,2.3,c)
  const photo=memo(22,141,11,16,-.16,'a5add3')
  box(photo,0,.8,.23,9,11,.17,'7992bd')
  orb(photo,-.8,.4,.65,2.4,3,.21,'536c99',false)
  const label=group(f,22,112,62)
  box(label,0,0,0,15,6,.65,'ad9e75',.32)
  box(label,0,0,.52,8,.73,.5,'494267')
  for(const s of [-1,1])box(f,23+s*2,157-s*1.7,62,5.1,3.7,1.74,s>0?'528664':'ae6579',.8).rotation.z=-.72
  memo(-10,107,12.5,18,.048,'acb6d4')
  magnet(-8.5,113,2,'548671')
  for(const s of [-1,1])orb(f,6+1.55*s,106,63,2.55,3.57,.8,'ba5772',false)
  rod(f,[6,108,63],[5,112,63],.35,'553852')
  orb(f,7,110,63.5,1.76,.72,.36,'638367').rotation.z=.3
  orb(f,-12,88,62.5,2.5,4.7,1,'c3779a').rotation.z=-.39
  const note=memo(13,87,15,17,.11,'b0b7d8')
  box(note,0,1,.34,11,9,.1,'7e8fbd',0,false)
  box(note,0,7,.65,8,2,1,'67998c')
  memo(17,63,13,21,-.065,'a4afd1')
  magnet(17,72,2.1,'b6657c')
  for(let i=0;i<2;i++)box(f,14+i*6,52,62,4.3,8,.35,'91b4c8').rotation.z=(i-1)*.16
  pull(f,-9,76,62,16)
  fabric(f,-9,76,62,15,28,'acb0d2','7c7da6')
  box(f,-3,190,28,56,30,44,'8382a3',3)
  box(f,-3,190,50,55,27,1.8,'564e78',.86)
  box(f,-8,191,51,37,21,1,'353654')
  box(f,-8,191,51.65,33,18,.42,'444875')
  for(const x of [-20,-10,-7,5])box(f,x,191,52,1.7,17,.1,'626597',0,false).rotation.z=-.4
  for(const y of [184,196])cyl(f,17,y,52,3,2.6,'68648c').rotation.x=PI/2
  box(f,-18,179,52,8,1,.5,'76739b')
  plant(f,-26,175,49,.88,3)
  plant(f,13,205,25,1.1,1)

  box(g,55,40,27,78,80,53,'7494b5',1.5)
  box(g,55,80,27,81,3,58,'9eb9cf',1)
  box(g,55,63,54,72,24,1.4,'445779')
  box(g,55,51,59,74,1.5,11,'829ec3')
  for(let i=0;i<6;i++)jar(g,26+i*11,52,56,4.6,13+rand()*6,pick(enamel))
  for(let i=0;i<2;i++)cupboard(g,36+i*38,25,54,36,47,'86a5bf')
  box(g,67,98,33,40,32,36,'df8e9e',4)
  box(g,63,99,51,27,22,1.5,'90557b',.7)
  box(g,63,100,52,22,16,.6,'58456d')
  for(const y of [93,105])cyl(g,82,y,52,3.4,3,'e8ccbc').rotation.x=PI/2
  bottle(g,88,81.6,50,25,4.1,'e7a656','c44864')
  box(g,87,123,32,18,20,24,'dc90ab',5)
  box(g,87,128,44,16,6,.8,'bfa5d1')
}

function stove(g){
  const u=group(g,239,0)
  box(u,0,37,32,150,74,63,'33415f')
  box(u,0,75,33,151,4.2,69,'929abd',1)
  for(let i=0;i<3;i++){
    cupboard(u,-51+i*50,30,64,48,52)
    pull(u,-51+i*50,52,65,16)
  }
  box(u,-6,33,66,62,59,3,'55597b',1)
  box(u,-6,32,67.7,54,39,1,'303451')
  box(u,-6,32,68.27,50,34,.4,'474e72')
  for(let i=0;i<3;i++)box(u,-24+i*11,32,68.55,2.1,32,.14,'545b80',0,false).rotation.z=-.28
  pull(u,-6,57,68,49)
  fabric(u,-5,57,67,19,22,'92a3bf','6b81a2')
  box(u,-2,68,65,88,10,3,'434a6a')
  for(const x of [-35,-24,16,27]){
    cyl(u,x,68,68,3.8,3,'6f7594').rotation.x=PI/2
    box(u,x,68,69.7,.86,5,.35,'424862').rotation.z=-.29
  }
  box(u,-4,68,66.63,19,6,1,'5893a1')
  for(let i=0;i<4;i++)box(u,-10+4*i,68,67.19,1,3,.18,'+d4edab',0,false)
  box(u,16,77.4,34,87,1.2,59,'353751',.56)
  for(const x of [-11,22]){
    box(u,x,78.1,37,29,.45,46,'454560',.2)
    cyl(u,x,78.5,39,10,.7,'272740')
    ring(u,x,79,39,8,1,'353958')
  }
  box(u,-12,81.4,5,77,9,5,'8388a6')
  box(u,-3,81,8,18,7,.45,'475d7b')
  for(const x of [-8,-4,1])box(u,x,81,8.33,.65,4,.23,'abd6c5',0,false)
  jar(u,18,78,10,2.85,10,'a3a9c4')
  jar(u,25,78,11,2.6,9,'898caf')
  cup(u,56,78,12,6.4,'a1a4c1',false)
  for(let i=0;i<6;i++){
    const x=48+i*3.6,y=104+rand()*11
    rod(u,[55,81,12],[x,y,12+i*.75],.79,'b78e8d',true)
    orb(u,x,y,12+i*.75,2.4,4.6,1,i%2?'8d88aa':'bc9b9e').rotation.z=(i-2)*-.09
  }
  const carton=group(u,-50,78,41,.18)
  box(carton,0,8,0,14,16,14,'809aba')
  box(carton,0,18,3.5,14,9,.3,'99a2bc').rotation.x=-.9
  box(carton,0,18,-3.5,14,9,.3,'d6c1a8').rotation.x=.9
  box(carton,0,21,0,14,3,.3,'afafb8')
  orb(carton,0,10,7.2,5,4,.21,'5773a0')
  bottle(u,-50,77.2,58,18,3.76,'7f9ec0','d3bbab')
  // Under-cabinet lighting and hanging implements
  box(u,6,204,20,155,58,40,'394d70')
  for(let i=0;i<4;i++){
    cupboard(u,-51+i*38,204,41,37,56,'455b7b')
    orb(u,-51+i*38+(i%2?-1:1)*12,185,44,1.65,1.65,1.42,'8f95af')
  }
  box(u,9,174,23,96,7,49,'645e81',1.6)
  box(u,9,170,20,91,1.7,31,'+ffeacb')
  rod(u,[-57,162,8],[76,162,8],.85,'d1b6ad',true)
  for(let i=0;i<11;i++){
    const x=-40+i*10
    ring(u,x,161.5,8,2,.5,'cbbea3').rotation.y=PI/2
    const y=122+rand()*11
    if(i===1||i===3){
      rod(u,[x,160,8],[x,y+8,9],1.32,'4f4d6b',true)
      cyl(u,x,y,9,10,4,'444762').rotation.x=PI/2
      cyl(u,x,y,11.3,9,.61,'727b96').rotation.x=PI/2
    }else{
      rod(u,[x,159,8],[x,y,9],.83,i%2?'bd8089':'c9a593',true)
      if(i%3)orb(u,x,y,9,3.1,5,1.87,'a699a5')
      else{
        box(u,x,y,9,7,10,1,'8d86a1',.45)
        for(const a of [-2,0,2])box(u,x+a,y,9.6,.54,6,.25,'473e65',0,false)
      }
    }
  }
}
function sink(g){
  box(g,10,36,-358,300,72,52,'344963')
  box(g,10,74,-353,305,5,61,'65799b',.85)
  for(let i=0;i<6;i++){
    const x=-115+i*50
    if(i===1||i===2){
      box(g,x,30,-331,48,52,1,'2d4257')
      box(g,x,5,-327,50,2,11,'547d83')
      box(g,x,28,-327,50,2,11,'547d83')
      box(g,x+24,28,-327,2,54,11,'527981')
      if(i===1){
        plates(g,x,6,-325,6,12)
        dish(g,x,16,-325,11,8,'869bb8')
        box(g,x,37,-327,27,12,14,'6589a4')
      }else {
        box(g,x,15,-324,26,16,15,'819ac4')
        books(g,x+12,6,-319,9,22)
        for(let j=0;j<4;j++)cup(g,x-16+j*10,29,-325,4,pick(enamel))
      }
    }else{
      cupboard(g,x,29,-331.4,48.6,51)
      pull(g,x,49,-329.7,16)
    }
    cupboard(g,x,63,-331,49,14,'4d7180')
    pull(g,x,63,-329,18)
  }
  box(g,37,77,-351,81,1.4,45,'8390af',.69)
  box(g,37,77.75,-350,71,.5,38,'374667',.24)
  box(g,37,78.12,-350,61,.3,30,'445884',.1)
  cyl(g,45,78.52,-344,3,.41,'7485ad')
  tube(g,[[30,77,-369],[30,86,-369],[30,101,-362],[30,102,-354],[30,95,-349]],1.83,'4e5778',true)
  rod(g,[30,84,-370],[37,88,-370],1.38,'7e8bad')
  for(let i=0;i<3;i++)cyl(g,14+i*3,82,-345+i,8.67,2,pick(enamel)).rotation.x=1.21
  cup(g,57,79,-343,5,'8992b9')
  bottle(g,4,77,-368,24,3.5,'57979a')
  bottle(g,-31,77,-359,29,4.6,'6179a5')
  bottle(g,-41,77,-360,21,3.7,'96647f')
  box(g,-20,88,-351,15,22,11,'495d9a').rotation.y=-.21
  for(const y of [84,90,95])box(g,-20,y,-345,9,.9,.7,'6685c5').rotation.y=-.21
  for(let i=0;i<4;i++){
    const x=-13-i*6,z=-341+rand()*10
    box(g,x,77.56+i*.6,z,12,.76,17,i%2?'7c9fad':'879576').rotation.y=.43-i*.33
    box(g,x,78+i*.6,z,7,.33,9,'6076a1').rotation.y=.43-i*.33
  }
  box(g,-81,77.24,-342,44,.5,33,'7f8ca8').rotation.y=-.23
  box(g,-78,84,-342,24,13,13,'6179a0',1)
  box(g,-78,90.7,-342,15,.6,2,'353859')
  patch(g,[[-85,91,-342],[-80,96,-343],[-73,93,-342],[-72,91,-342]],'a3afc9',true)
  dish(g,-54,76.6,-335,7.7,5,'a19789')
  for(let j=0;j<4;j++)orb(g,-57+j*2,81,-335,2,1.73,2,'9d805f')
  for(let j=0;j<4;j++)jar(g,-88+j*11,76.4,-370,4,10+j,pick(enamel))
  box(g,-48,81,-371,26,9,14,'688aa2')
  for(let j=0;j<5;j++)box(g,-56+j*4,85,-371,2,3,9,pick(enamel)).rotation.z=-.3
  // Dishes on the deep sill
  box(g,3,94,-375,233,4,22,'3b586f')
  for(let i=0;i<6;i++)cyl(g,-103+i*5,105,-372,10,2,pick(enamel)).rotation.z=1.38
  for(let i=0;i<3;i++)dish(g,-62+i*23,96,-374,10,10,pick(enamel))
  for(let i=0;i<5;i++)cup(g,3+i*15,96,-375,5.9,pick(enamel))
  for(let i=0;i<3;i++)cup(g,3+i*15,106,-375,5.1,pick(enamel),false)
  plant(g,87,96,-374,1.32)
  // Open corner shelves
  const rack=group(g,-149,76,-365,.07)
  box(rack,0,66,0,72,132,23,'463e60')
  for(const x of [-36,36])box(rack,x,67,7,3,134,42,'5b5673')
  for(let j=0;j<5;j++){
    const y=j*27
    box(rack,0,y+1.6,10,72,3,40,'675c74')
    if(j%2){
      for(let i=0;i<3;i++)jar(rack,-26+i*10,y+3,21,4,13+rand()*6,pick(enamel))
      books(rack,2,y+3,20,28,22)
    }else{
      for(let i=0;i<5;i++)cyl(rack,-22+i*2.35,y+14,17,10.8,1.9,pick(enamel)).rotation.x=1.3
      plates(rack,16,y+3,17,6,12)
    }
  }
  for(let j=0;j<4;j++){
    ring(rack,38,56+j*20,21,3,.6,'92a2be')
    cyl(rack,40,46+j*20,21,8,4,'485d87').rotation.z=1.36
  }
  cyl(g,-107,20,-300,14,40,'5f5669',11)
  cyl(g,-107,40,-300,15,3,'8398bb')
}

function dining(g){
  const q=group(g,-5,0,-246)
  box(q,73,72,46,146,6,92,'a78c71',1.4)
  for(const x of [4,142])for(const z of [4,88])box(q,x,35,z,5,70,5,'a3876d',.72)
  box(q,72,66,88,141,7,3,'a69072')
  box(q,4,66,46,3,7,86,'a69072')
  function chair(x,z,a){
    const k=group(q,x,0,z,a)
    box(k,0,41,0,43,4,43,'9a8069',1.5)
    for(const side of [-1,1]){
      cyl(k,side*20,20,-19,1.85,40,'887365')
      cyl(k,side*20,45,19,2,90,'917562')
      orb(k,side*20,90,19,2.4,2.3,2.4,'b59977')
    }
    for(let i=-2;i<=2;i++)box(k,i*7,62,19,2.5,40,2.5,'ad9169',.7)
    box(k,0,84,19,41,7,3.4,'a38a6c',1)
  }
  chair(28,102,-.09)
  chair(34,-15,PI+.14)
  const pad=group(q,13,75.4,22,.14)
  box(pad,0,0,0,21,.45,34,'cec0b6')
  ring(pad,0,.36,-6,8.3,.36,'867e9c')
  box(pad,0,.34,-6,16,.18,1,'847da3').rotation.y=-.51
  for(let j=0;j<3;j++)box(pad,-1,.4,6+j*2,12-j*3,.2,.6,'6a9585',0,false)
  const packet=group(q,20,76,37,.41)
  box(packet,0,0,0,16,1,20,'b88068')
  box(packet,0,.55,0,13,.18,14,'c9b293')
  for(let i=0;i<5;i++)box(packet,-4+i*2,1,0,1.6,.3,11-i,'ad654b',0,false)
  const r=group(q,48,75.5,24)
  dish(r,0,0,0,15,6,'b0abb9')
  for(let i=0;i<5;i++)orb(r,-9+i*4,6,0,3.4,4.9,10.5,i%2?'996458':'b18671').rotation.y=-.4
  rod(r,[3,6,0],[20,20,-17],.74,'777d95')
  cup(q,34,75.3,9,4.9,'9bb4c6')
  bottle(q,22,75.1,9,26,4.5,'8db4c6','3e6664')
  plant(q,109,75,22,1.19)
  plates(q,93,75,59,4,12)
  // small floor fan
  const fan=group(q,-11,0,42,-.8)
  cyl(fan,0,2,0,13,4,'aaa9c1')
  cyl(fan,0,22,0,2.3,40,'969bb8')
  const face=group(fan,0,37,0)
  face.rotation.x=-.52
  cyl(face,0,0,0,11,8,'b8afbf').rotation.x=PI/2
  cyl(face,0,0,4.4,9,.6,'697bb0').rotation.x=PI/2
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<=10)orb(face,i*2.4,j*2.4,4.9,.74,.74,.27,'2c385e',false)
  for(const z of [4.84,5.1])ring(face,0,0,z,9.4,.34,'cbc1c9').rotation.x=0
}
export function kitchen(g){
  const left=group(g,-207,0,0,PI/2)
  fridge(left)
  stove(left)
  sink(g)
  dining(g)
  box(g,-108,.4,-260,44,.8,91,'675269',.4)
  const runner=group(g,-42,0,-284)
  box(runner,0,.42,0,79,.8,40,'48809b',.39)
  for(let j=-1;j<=1;j++)box(runner,j*23,.9,0,11,.2,39.64,'87aeb2',0,false)
  const sheet=group(g,-24,1.2,-282,.72)
  box(sheet,0,0,0,20,.27,27,'d6c9c9')
  for(let i=0;i<7;i++)box(sheet,0,.21,-10+i*3,10+rand()*6,.1,.27,'8f8194',0,false)
  patch(sheet,[[4,.24,13],[10,.25,6],[10,3,13]],'a5a9cc',true)
}
