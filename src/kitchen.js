import {bouquet} from './garden.js'
import {group,box,orb,cyl,rod,ring,tube,dish,patch,pick,PI,tau,rand,print,finish,compile} from './model.js'
import {bottle,jar,cup,plates,pull,cupboard,fabric,plant,books,enamel} from './props.js'

function fridge(g){
  const f=group(g,129,0,3)
  box(f,0,87,26,68,174,52,'9494b8',5)
  box(f,0,87,52,65,169,2,'41405f')
  box(f,0,61,56.5,68,121,10,'8599b9',4.9)
  box(f,0,149,56.5,68,53,10,'9095bf',4.9)
  for(const y of [104,143]){
    box(f,-27,y,61.4,4.3,24,1.4,'767eaf',.66)
    tube(f,[[-27,y+10,62],[-27,y+7,64],[-27,y+5,66],[-27,y-6,66],[-27,y-9,64],[-27,y-10,62]],1.18,'ded2d5',true)
  }
  function magnet(x,y,r,c){
    finish(cyl(f,x,y,62.63,r,1.26,c),'glaze').rotation.x=PI/2
    orb(f,x-r*.32,y+r*.38,63.32,r*.26,r*.16,.12,'e4ced4',false)
  }
  function memo(x,y,w,h,a,c){
    const q=group(f,x,y,61.77)
    q.rotation.z=a
    box(q,0,0,0,w,h,.23,c)
    for(let j=0;j<5;j++){
      const length=w*(.44+rand()*.38)
      box(q,length*.5-w*.39,-j*h*.093+.62,.15,length,.18,.09,'7d88b0',0,false)
    }
    box(q,-w*.163,h*.136,.15,w*.47,.52,.09,'8c90b1',0,false)
    return q
  }
  const poster=memo(-2,147,33,25,.025,'a7b0ce')
  print(poster,0,1.87,.28,30,19,3,'9aaadd')
  for(const x of [-16,10]){
    magnet(x,153,5.5,x<0?'667dc0':'a0a9d2')
    for(const a of [-1,1]){
      orb(f,x+2*a,155,63.36,1,1.46,.14,'515f99',false)
      orb(f,x+1.28*a,152.3,63.53,.39,.63,.11,'273561',false)
    }
    orb(f,x,152.7,63.44,3.4,2.9,.1,'879eca',false)
    orb(f,x,151.6,63.64,.58,.38,.1,'3c4168',false)
    for(const a of [-1,1])
      rod(f,[x+1.7*a,151.6,63.6],[x+3*a,151.2,63.6],.1,'565982')
  }
  for(const [x,y,c] of [[-13,132,'a58888'],[-4,133,'bf887d'],[10,127,'677ec0']])magnet(x,y,2.3,c)
  const photo=memo(22,141,11,16,-.16,'a5add3')
  box(photo,0,.8,.23,9,11,.17,'7992bd')
  print(photo,0,.8,.36,8.66,10.6,4,'9eafcf')
  box(photo,0,7.6,.51,5,1.8,.38,'9ba8c0',0,false).rotation.z=.12
  const label=group(f,22,112,62)
  box(label,0,0,0,15,6,.65,'ad9e75',.32)
  box(label,0,0,.52,8,.73,.5,'494267')
  for(const s of [-1,1])box(f,23+s*2,157-s*1.7,62,5.1,3.7,1.74,s>0?'528664':'ae6579',.8).rotation.z=-.72
  const list=memo(-10,107,12.5,18,.048,'acb6d4')
  for(let i=0;i<3;i++)box(list,-4+i*2.7,5,.2,1.8,1.8,.12,i===2?'719bab':'8a90b0',0,false)
  magnet(-8.5,113,2,'548671')
  for(const s of [-1,1])orb(f,6+1.55*s,106,63,2.55,3.57,.8,'ba5772',false)
  rod(f,[6,108,63],[5,112,63],.35,'553852')
  orb(f,7,110,63.5,1.76,.72,.36,'638367').rotation.z=.3
  orb(f,-12,88,62.5,2.5,4.7,1,'c3779a').rotation.z=-.39
  for(let i=0;i<2;i++)orb(f,-10+i*1.5,93-i,62.6,1.9,.72,.38,'578993').rotation.z=.26-i*.65
  const bear=group(f,17,104,62.5)
  for(const s of [-1,1])orb(bear,s*1.6,2.2,0,1.54,1.6,.57,'7186b4')
  orb(bear,0,0,.1,3,3,.64,'809ac6')
  for(const s of [-1,1])orb(bear,s,.4,.9,.29,.47,.12,'414971',false)
  orb(bear,0,-.84,.93,.56,.38,.12,'3e486e',false)
  const note=memo(13,87,15,17,.11,'b0b7d8')
  print(note,0,.5,.34,12,11.4,2,'bfc6df')
  box(note,0,7,.65,8,2,1,'67998c')
  const slip=memo(4,74,7.5,10,-.56,'98a8d1')
  box(slip,0,3.4,.45,6,1.5,.24,'939ac2',0,false).rotation.z=.15
  memo(17,63,13,21,-.065,'a4afd1')
  magnet(17,72,2.1,'b6657c')
  for(let i=0;i<2;i++)box(f,14+i*6,52,62,4.3,8,.35,'91b4c8').rotation.z=(i-1)*.16
  pull(f,-9,76,62,16)
  fabric(f,-9,76,62,15,28,'acb0d2','7c7da6')
  box(f,-3,190,28,56,30,44,'8382a3',3)
  box(f,-3,190,50,55,27,1.8,'564e78',.86)
  box(f,-8,191,51,37,21,1,'353654')
  finish(box(f,-8,191,51.65,33,18,.42,'323356'),'glass')
  for(const y of [184,196]){
    const dial=group(f,17,y,52)
    finish(cyl(dial,0,0,0,3,2.6,'7f7391'),'steel').rotation.x=PI/2
    dial.rotation.z=y===184?-.55:.31
    box(dial,0,1.26,1.41,.5,2.4,.3,'e2b79a',0,false)
    for(let i=-4;i<=4;i++){
      const a=i*.556
      box(f,17+4.16*Math.sin(a),y+4.16*Math.cos(a),51.11,.26,1.09,.23,'c6aeaa',0,false).rotation.z=-a
    }
  }
  for(let j=0;j<6;j++)box(f,-31.03,183.4+j*2.38,23,.4,.67,17,'393454',0,false)
  pull(f,9.8,191,52,15,true)
  box(f,-18,179,52,8,1,.5,'a1a6c7')
  orb(f,17,179,51.23,.63,.59,.37,'+f29b59',false)
  plant(f,-30,175,43,.72,3)
  plant(f,13,205,40,1.1,1)

  box(g,55,40,27,78,80,53,'7494b5',1.5)
  box(g,55,80,27,81,3,58,'9eb9cf',1)
  box(g,55,63,54,72,24,1.4,'445779')
  box(g,55,51,59,74,1.5,11,'829ec3')
  for(let i=0;i<6;i++)jar(g,26+i*11,52,56,4.6,13+rand()*6,pick(enamel))
  for(let i=0;i<2;i++)cupboard(g,36+i*38,25,54,36,47,'86a5bf')
  box(g,67,98,33,40,32,36,'df8e9e',4)
  box(g,63,99,51,27,22,1.5,'90557b',.7)
  finish(box(g,63,100,52,22,16,.6,'58456d'),'glass')
  pull(g,63,112,51,24)
  for(const y of [93,105]){
    cyl(g,82,y,52,3.4,3,'e8ccbc').rotation.x=PI/2
    box(g,82,y+.92,53.65,.55,2.6,.31,'90537b',0,false).rotation.z=.3
    for(let j=-3;j<=3;j++)box(g,82+4.3*Math.sin(.56*j),y+4.3*Math.cos(.56*j),51.1,.25,1,.27,'854e6d',0,false).rotation.z=-j*.56
  }
  bottle(g,88,81.6,50,25,4.1,'e7a656','c44864')
  box(g,84,122,32,25,16,28,'dd88a2',4.1)
  box(g,84,129,32,26,3,29,'966388',1)
  box(g,84,136,32,25,13,28,'aa91bf',3)
  for(let j=0;j<4;j++)orb(g,77+j*4.1,135+(j%2)*2.5,46.1,.97,.97,.27,'c3acd2',false)
  pictureCard(g,59,185,3,35,41,5)
  pictureCard(g,84,157,3,19,21,8)
}

function pictureCard(parent,x,y,z,w,h,tile){
  const g=group(parent,x,y,z)
  box(g,0,0,0,w,h,.32,'b4acc9')
  print(g,0,.6,.22,w-3,h-5,tile,'ded5e8')
  for(const s of [-1,1])box(g,s*w*.34,h*.48,.42,w*.29,2.9,.2,'b6a492',0,false).rotation.z=s*-.27
}

function stove(g){
  const u=group(g,239,0)
  finish(box(u,0,126,3,151,98,1.85,'679298',.53),'tile')
  finish(rod(u,[-74,80,4],[75,80,4],.7,'b68047'),'brass')
  box(u,0,37,32,150,74,63,'33415f')
  box(u,0,75,33,151,4.2,69,'929abd',1)
  for(let i=0;i<3;i++){
    cupboard(u,-51+i*50,30,64,48,52)
    pull(u,-51+i*50,52,65,16)
  }
  box(u,-6,33,66,62,59,3,'55597b',1)
  box(u,-6,32,67.7,54,39,1,'303451')
  finish(box(u,-6,32,68.27,50,34,.4,'474e72'),'glass')
  for(const y of [20,30,40])box(u,-6,y,68.54,48,.42,.14,'958698',0,false)
  pull(u,-6,57,68,49)
  fabric(u,-5,57,67,19,22,'92a3bf','6b81a2')
  box(u,-2,68,65,88,10,3,'434a6a')
  for(const x of [-35,-24,16,27]){
    cyl(u,x,68,68,3.8,3,'6f7594').rotation.x=PI/2
    box(u,x,68,69.7,.86,5,.35,'424862').rotation.z=-.29
  }
  box(u,-4,68,66.63,19,6,1,'213850')
  // Seven-segment clock on the oven.
  const display=group(u,-4,68,67.22)
  for(const [i,segments] of ['bc','abc','abdeg','abcdefg'].entries()){
    const x=[-6,-2.66,2.66,6][i]
    for(const [label,u,v] of [['a',0,2],['b',1.12,1],['c',1.12,-1],['d',0,-2],['e',-1.12,-1],['f',-1.12,1],['g',0,0]]){
      if(segments.includes(label))box(display,x+u,v,0,u?.34:2,u?1.74:.34,.12,'+99f9d9',0,false)
    }
  }
  for(const y of [-.87,.87])box(display,0,y,0,.41,.41,.13,'+99f9d9',0,false)
  box(u,16,77.4,34,87,1.2,59,'353751',.56)
  for(const x of [-11,22]){
    box(u,x,78.1,37,29,.45,46,'454560',.2)
    cyl(u,x,78.5,39,10,.7,'272740')
    ring(u,x,79,39,8,1,'353958')
    for(let j=0;j<4;j++){
      const grate=group(u,x,79,39,PI*j/2+.27)
      box(grate,10,1,0,6,2,1.52,'2b2b45',.54)
    }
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
  print(carton,0,8,7.16,13.6,14,7,'aabdda')
  bottle(u,-50,77.2,58,18,3.76,'7f9ec0','d3bbab')
  // Under-cabinet lighting and hanging implements
  box(u,6,204,20,155,58,40,'394d70')
  for(let i=0;i<4;i++){
    cupboard(u,-51+i*38,204,41,37,56,'455b7b')
    orb(u,-51+i*38+(i%2?-1:1)*12,185,44,1.65,1.65,1.42,'8f95af')
  }
  box(u,9,174,23,96,7,49,'645e81',1.6)
  box(u,9,170,20,91,1.7,31,'+ffeacb')
  rod(u,[-57,162,10],[76,162,10],.85,'d1b6ad',true)
  for(let i=0;i<11;i++){
    const x=-42+i*10.8
    ring(u,x,161.5,10,2,.5,'cbbea3').rotation.y=PI/2
    const y=119+rand()*15
    const hanger=finish(group(u,x,159,11),i%3?'steel':'brass')
    hanger.rotation.z=[-.1,.14,-.08,.02,.12,.08,-.12,-.025,.18,-.13,-.09][i]
    const d=y-159
    if(i===1||i===3){
      rod(hanger,[0,0,0],[0,d+8,0],1.65,'4f4d6b',true)
      cyl(hanger,0,d,0,12,6,'444762').rotation.x=PI/2
      cyl(hanger,0,d,3.2,10,.61,'727b96').rotation.x=PI/2
      ring(hanger,0,d,3.62,8,.24,'555475').rotation.x=0
    }else{
      const tool=group(hanger,0,0,0,i%2?.46:-.52)
      rod(tool,[0,0,0],[0,d,0],.87,'646785',true)
      cyl(tool,0,-7,0,1.45,13,['a38680','9e6a76','425378','a4986e'][i%4],1.34)
      if(i===5 || i===8){
        orb(tool,0,d,0,5.4,5.4,3.85,'4c5678')
        orb(tool,0,d+1,.44,4.4,3.66,3.62,'717791',false)
      }else if(i%3===1){
        orb(tool,0,d,0,3.4,5.8,1.87,'a699a5')
      }else{
        box(tool,0,d,0,8,11,1,'797793',.45)
        for(const a of [-2,0,2])box(tool,a,d,.6,.61,6,.25,'473e65',0,false)
      }
    }
  }
}
function sink(g){
  box(g,10,36,-358,300,72,52,'344963')
  // Leave an actual opening between the counter slabs for the wash basin.
  box(g,-73,74,-353,139,5,61,'65799b',0,false)
  box(g,120,74,-353,85,5,61,'65799b',0,false)
  for(const z of [-378,-328])box(g,37,74,z,81,5,11,'65799b',0,false)
  rod(g,[-142,76.48,-322.5],[162,76.48,-322.5],.29,'363a63')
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
  for(const s of [-1,1]){
    box(g,37+s*38.5,77,-353,5,1.5,43,'8390af',.63)
    box(g,37,77,-353+s*20,78,1.5,4,'8598bc',.63)
    box(g,37+s*36,74,-353,2,6,37,'445d82')
    box(g,37,74,-353+s*18,72,6,2,'465980')
  }
  finish(box(g,37,72,-353,73,.6,38,'3d537a'),'glass')
  cyl(g,42,72.46,-345,3.6,.25,'7385ae')
  ring(g,42,72.68,-345,2.2,.48,'394064')
  finish(tube(g,[[30,77,-373],[30,86,-372],[30,103,-365],[30,103,-354],[30,95,-349]],1.83,'657197',true),'steel')
  cyl(g,30,96,-349,2.43,3.6,'495375')
  ring(g,30,94.37,-349,2.22,.32,'8fa3c4')
  rod(g,[30,84,-370],[37,88,-370],1.38,'7e8bad')
  for(let i=0;i<3;i++){
    const plate=group(g,13+i*3,80,-346+i,.06*i)
    plate.rotation.x=1.21
    cyl(plate,0,0,0,8.67,2,pick(enamel))
    cyl(plate,0,1.2,0,4.7,.45,'647da1')
    ring(plate,0,1.1,0,7.6,.16,'a5afd2')
  }
  const tipped=group(g,58,76,-343,.41)
  tipped.rotation.z=-PI/2
  cup(tipped,0,0,0,5,'8992b9')
  box(g,59,79.4,-371,10,3,6,'668e91',1.45)
  box(g,59,81,-371,10,2,6,'afa67f',.93)
  bottle(g,4,77,-368,24,3.5,'57979a')
  bottle(g,-31,77,-359,29,4.6,'6179a5')
  bottle(g,-41,77,-360,21,3.7,'96647f')
  const tea=group(g,-20,88,-351,-.21)
  box(tea,0,0,0,15,22,11,'495d9a')
  print(tea,0,1.7,5.66,13,14,8,'aebce3')
  for(const y of [-7,-9])box(tea,0,y,5.66,9,.57,.21,'8091ba',0,false)
  for(let i=0;i<4;i++){
    const x=-13-i*6,z=-341+rand()*10
    box(g,x,77.56+i*.6,z,12,.76,17,i%2?'7c9fad':'879576').rotation.y=.43-i*.33
    const label=group(g,x,78+i*.6,z,.43-i*.33)
    print(label,0,0,0,9,10,i%2?6:5,'899dc0').rotation.x=-PI/2
    for(const s of [-1,1])box(label,0,0,s*7.3,11,.23,1,'67799b',0,false)
  }
  // Draining board, towel and a small kettle at the end of the counter.
  const end=group(g,120,76.5,-351,-.33)
  finish(box(end,0,.4,0,49,.7,36,'8b98b5',.33),'linen')
  for(const i of [-1,1])box(end,21*i,.82,0,1,.2,36,'69869c',0,false)
  finish(orb(end,0,10,0,13,10,13,'428b97'),'glaze')
  ring(end,0,18,0,8,.65,'96acbf')
  cyl(end,0,18,0,8,1.4,'7694ac')
  orb(end,0,20,0,2.38,2.5,2.38,'414768')
  tube(end,[[-11,12,0],[-14,25,0],[0,31,0],[14,25,0],[11,12,0]],1.74,'384969',true)
  tube(end,[[-10,7,0],[-18,11,0],[-21,18,0]],3.26,'618597',true)
  cyl(end,-21,18,0,3,1.2,'454661')
  cup(end,16,1,7,4.46,'889bc0')
  fabric(g,87,64,-330,16,26,'8f97be','596791')
  box(g,-81,77.24,-342,44,.5,33,'7f8ca8').rotation.y=-.23
  box(g,-78,84,-342,24,13,13,'6179a0',1)
  box(g,-78,90.7,-342,15,.6,2,'353859')
  patch(g,[[-85,91,-342],[-80,96,-343],[-73,93,-342],[-72,91,-342]],'a3afc9',true)
  for(let i=0;i<5;i++){
    const x=-86+i*4
    for(const s of [-1,1])orb(g,x+s,84+Math.sin(i)*2,-335.38,1,.66,.18,'8294b3',false).rotation.z=s*.44
  }
  dish(g,-54,76.6,-335,7.7,5,'a19789')
  for(let j=0;j<4;j++)orb(g,-57+j*2,81,-335,2,1.73,2,'9d805f')
  for(let j=0;j<4;j++)jar(g,-88+j*11,76.4,-370,4,10+j,pick(enamel))
  box(g,-48,81,-371,26,9,14,'688aa2')
  for(let j=0;j<5;j++)box(g,-56+j*4,85,-371,2,3,9,pick(enamel)).rotation.z=-.3
  // Dishes on the deep sill
  box(g,3,94,-375,233,4,22,'3b586f')
  box(g,-90,97,-371,34,2,16,'555e7d')
  for(let i=0;i<6;i++){
    cyl(g,-103+i*5,106,-372,10,2,pick(enamel)).rotation.z=1.38
    rod(g,[-104+i*5,98,-365],[-106+i*5,108,-365],.7,'6d809c',true)
  }
  for(let i=0;i<3;i++)dish(g,-62+i*23,96,-374,10,10,pick(enamel))
  for(let i=0;i<2;i++){
    const inset=group(g,-39+i*23,100,-374,.35+i*.6)
    inset.rotation.z=-.45
    cup(inset,0,0,0,5.61,i?'899ac9':'976f8c')
  }
  for(let i=0;i<5;i++)cup(g,3+i*15,96,-375,5.9,pick(enamel))
  for(let i=0;i<3;i++)cup(g,3+i*15,106,-375,5.1,pick(enamel),false)
  for(let i=0;i<5;i++)rod(g,[47+i*.67,98,-375],[40+i*4,117+3*Math.sin(i),-373],.59,i%2?'53698d':'8297b2',true)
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

function ramen(q,x,y,z){
  const r=group(q,x,y,z,-.23)
  dish(r,0,0,0,15,8,'88a6ca')
  ring(r,0,8,0,13.84,.42,'355581')
  ring(r,0,8.24,0,14.56,.18,'eac897')
  cyl(r,0,6.1,0,12.99,.26,'993d1b',12.99,false)
  // Fine noodles breaking the surface and a pair of soft-boiled egg halves.
  for(let j=0;j<7;j++){
    const strand=[]
    for(let k=0;k<=17;k++){
      const a=k*.47+j*1.71, u=4.9+j*.61+.89*Math.sin(a*4+j)
      strand.push([Math.cos(a)*u-1,6.43+.32*Math.sin(3*a+j),u*Math.sin(a)+1.46])
    }
    tube(r,strand,.27,j%2?'ffcf76':'e19449')
  }
  for(const s of [-1,1]){
    const egg=group(r,5,6.4,1+s*3.29,-.4+s*.34)
    egg.rotation.x=.31
    orb(egg,0,0,0,3.67,1.7,2.88,'ffeccc')
    orb(egg,-.19,1.48,0,1.82,.68,1.76,'ef741c',false)
    orb(egg,-.74,2.07,.61,.56,.16,.31,'ffde82',false)
    box(r,-3+s*3.3,9,-8,6,10,.42,'244841',.18).rotation.set(-.44,.23,s*-.29)
  }
  for(let i=0;i<20;i++){
    const a=i*2.4, k=.8*Math.sqrt(i)
    ring(r,-4.6+k*Math.sin(a),6.9+i*.046,-.66+k*Math.cos(a),.73,.29,i%2?'5a9d51':'9ec34d').rotation.z=Math.sin(i)*.61
  }
  for(const s of [-1,1]){
    const stick=group(r,0,0,s*.95)
    rod(stick,[-15,9,4],[13,9,12],.37,'702c29')
    rod(stick,[9,9,10.86],[10.6,9,11.32],.41,'e9ac5e')
  }
}
function dining(g){
  const q=group(g,-5,0,-246)
  finish(box(q,73,72,46,146,6,92,'ac956e',1.4),'wood')
  for(const x of [4,142])for(const z of [4,88])finish(box(q,x,35,z,5,70,5,'a3876d',.72),'wood')
  box(q,72,66,88,141,7,3,'a69072')
  box(q,4,66,46,3,7,86,'a69072')
  function chair(x,z,a,top){
    const k=finish(group(q,x,0,z,a),'wood')
    box(k,0,41,0,39,4,43,'9a8069',1.5)
    for(const side of [-1,1]){
      cyl(k,side*18,20,-19,1.85,40,'887365')
      cyl(k,side*18,top/2,19,1.67,top,'9d7b58')
      ring(k,side*18,top-3.3,19,1.76,.3,'69505a')
      orb(k,side*18,top,19,2,2.4,2,'a88461')
    }
    for(let i=-2;i<=2;i++)box(k,i*6,(top+35)*.5,19,2.16,top-49,2.25,'a78963',.71)
    box(k,0,top-5,19,36,5,3.4,'9f7f5a',1)
    box(k,0,54,19,36,3,3,'916e5a',.62)
  }
  chair(36,82,.05,111)
  chair(34,-15,PI+.14,83)
  bouquet(q,9,75.25,17)
  const cloth=finish(group(q,45,75.19,28,.04),'linen')
  box(cloth,0,0,0,50,.31,42,'c4856e',.15,false)
  for(const s of [-1,1]) for(let j=0;j<3;j++){
    const line=s*(23-j*1.46)
    box(cloth,line,.18,0,.66,.1,42,'ffce99',0,false)
    box(cloth,0,.19,s*(19-j*1.46),50,.1,.57,'ffce99',0,false)
  }
  const packet=group(q,15,76.14,36,.55)
  box(packet,0,0,0,17,1.4,21,'b77558',.65)
  print(packet,0,.78,0,16,16.7,6,'f2d4a4').rotation.x=-PI/2
  for(const s of [-1,1])for(let i=-6;i<=6;i++)box(packet,i*1.23,.63,s*9.56,.93,.28,1.8,'d09565',0,false)
  ramen(q,42,75.4,28)
  cup(q,35,75.45,10,4.9,'9bb4c6')
  bottle(q,22,75.45,10,26,4.5,'8db4c6','3e6664')
  // An open letter and a bowl of mandarins.
  const letter=group(q,68,75.68,54,-.21)
  box(letter,0,0,0,21,.35,28,'bab4b1')
  for(let j=0;j<7;j++)box(letter,-1,.23,j*2.3-6,14+Math.sin(j)*3,.1,.24,'807998',0,false)
  rod(letter,[11,.52,10],[7,.58,-11],.41,'994e51',true)
  const citrus=group(q,75,75,19)
  dish(citrus,0,0,0,13,4.5,'8e91a5')
  for(const [x,z,y] of [[-5,3,4.5],[5,3,4.5],[0,-4,5.72]]){
    orb(citrus,x,y,z,5,4.4,5,'d68545')
    orb(citrus,x+.86,y+4.32,z,1.94,.44,.92,'58735b',false).rotation.z=.31
  }
  plant(q,109,75,22,1.19)
  plates(q,98,75,59,4,12)
}
function floorFan(g,world){
  const fan=group(g,-16,0,-204,-.8)
  cyl(fan,0,2,0,13,4,'aaa9c1')
  ring(fan,0,3.72,0,11.7,.32,'e2cfd3')
  for(let i=-1;i<2;i++)cyl(fan,i*3,4.57,7,1.17,i?1.15:.76,i?'607baa':'a2677a')
  cyl(fan,0,17,0,2.3,27,'969bb8')
  cyl(fan,0,31,0,1.75,10,'737e9a')
  const swivel=group(world,-16,37,-204)
  const face=group(swivel)
  face.rotation.x=-.57
  // Curved wire guard with the propeller set behind it.
  finish(cyl(face,0,0,-1,11.42,5.3,'99a8ae',11.22,true,44,true),'glaze').rotation.x=PI/2
  cyl(face,0,0,-3.78,10.84,.41,'2f3856').rotation.x=PI/2
  finish(cyl(face,0,0,4.42,2.51,1.4,'c59860'),'brass').rotation.x=PI/2
  cyl(face,0,0,5.2,1.83,.32,'568080').rotation.x=PI/2
  for(let i=0;i<30;i++){
    const a=i*tau/30
    const wire=group(face)
    wire.rotation.z=a
    rod(wire,[0,2.22,4.92],[0,9.3,4.1],.115,'e0cdc7')
    rod(wire,[0,9.3,4.1],[0,11.4,1.39],.115,'e0cdc7')
  }
  for(const [z,r] of [[1.46,11.42],[4.1,9.35],[4.43,6.4],[4.66,3.85]])
    ring(face,0,0,z,r,r>11?.44:.18,'e5c9ad').rotation.x=0
  for(const s of [-1,1])cyl(face,s*11.42,0,0,2.3,1.8,'9292b3').rotation.z=PI/2
  tube(face,[[-12,0,0],[-10,-11,0],[0,-13,0],[10,-11,0],[12,0,0]],.93,'b7b1c8',true)
  compile(swivel)
  const blades=group(swivel)
  blades.rotation.order='XYZ'
  blades.rotation.x=face.rotation.x
  for(let i=0;i<4;i++){
    const b=group(blades)
    b.rotation.z=PI*.5*i
    orb(b,1.36,5.47,0,3.06,5.12,1.05,'569299',false).rotation.z=-.35
  }
  compile(blades)
  return t=>{
    swivel.rotation.y=-.81+.18*Math.sin(t*tau/7.542)
    blades.rotation.z=t*tau*2.12
  }
}
export function kitchen(g,world){
  const left=group(g,-207,0,0,PI/2)
  fridge(left)
  stove(left)
  sink(g)
  dining(g)
  finish(box(g,-108,.4,-260,44,.8,91,'68546c',.4),'linen')
  const runner=finish(group(g,-42,0,-284),'runner')
  box(runner,0,.42,0,79,.8,40,'347082',.39)
  for(let j=-1;j<=1;j++)box(runner,j*23,.9,0,11,.2,39.64,'69949e',0,false)
  for(const s of [-1,1])for(let j=-9;j<10;j++)
    rod(runner,[s*39,.5,j*2],[s*(41+.45*Math.sin(j)),.23,j*2+.37],.32,'86a0aa')
  const sheet=group(g,-24,1.2,-282,.72)
  box(sheet,0,0,0,20,.27,27,'d6c9c9')
  for(let i=0;i<7;i++)box(sheet,0,.21,-10+i*3,10+rand()*6,.1,.27,'8f8194',0,false)
  patch(sheet,[[4,.24,13],[10,.25,6],[10,3,13]],'a5a9cc',true)
  return floorFan(g,world)
}
