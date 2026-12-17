import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {createServer} from 'vite'

// Load the very same modules (including shader imports) without a WebGL
// context, so every pose can be sampled independently of wall-clock time.
export async function checkCast(){
  const vite=await createServer({
    server:{middlewareMode:true,hmr:false,watch:null},
    optimizeDeps:{noDiscovery:true}
  })
  try{
    const {cast}=await vite.ssrLoadModule('/src/cast.js')
    const {duration}=await vite.ssrLoadModule('/src/figure.js')
    const {prowl}=await vite.ssrLoadModule('/src/prowl.js')
    const {walk}=await vite.ssrLoadModule('/src/steps.js')
    assert.equal(duration,96)
    const world=new Group()
    const move=cast(world)
    const nodes=['Cook','Cook head','Cat','Cat head','Yarn','Left hand','Right hand',
      'Left slipper','Right slipper','Scallion bowl','Chopsticks'].map(name=>{
      const node=world.getObjectByName(name)
      assert(node,name+' is missing')
      return node
    })
    function sample(t){
      move(t)
      world.updateMatrixWorld()
      return Object.fromEntries(nodes.map(o=>[o.name,o.getWorldPosition(new Vector3())]))
    }

    const initial=sample(0)
    const contacts=new Map(),up=new Vector3(0,1,0)
    function plant(name,point,grounded,t){
      const last=contacts.get(name)
      if(last && grounded)assert(point.distanceTo(last)<.01,name+' slid at '+t+'s')
      contacts.set(name,grounded?point:null)
    }
    let previous=initial
    for(let i=1;i<=duration*24;i++){
      const t=i/24, pose=sample(t)
      for(const {name} of nodes){
        const delta=pose[name].distanceTo(previous[name])
        assert(delta<9,name+' jumped at '+t+'s')
      }
      for(const [s,name] of [[-1,'Right hand'],[1,'Left hand']]){
        const shoulder=nodes[0].localToWorld(new Vector3(17.6*s,42,0))
        assert(shoulder.distanceTo(pose[name])<57,'Overextended arm at '+t+'s')
      }
      const cat=prowl(t)
      for(const side of [-1,1])for(const front of [false,true]){
        const {p,swing}=cat.paw(side,front)
        const worldPoint=p.applyAxisAngle(up,cat.yaw).add(pose.Cat)
        plant('Paw '+side+' '+front,worldPoint,swing<1e-5,t)
      }
      const {plants}=walk(t)
      for(const [index,name] of ['Right slipper','Left slipper'].entries()){
        plant(name,pose[name],plants[index].h<1e-5,t)
      }
      assert(pose['Right slipper'].distanceTo(pose['Left slipper'])>13,'Slippers crossed at '+t+'s')
      previous=pose
    }
    assert.deepEqual(previous,initial,'The loop did not restore the opening pose')
    const last=sample(duration-.0001)
    for(const {name} of nodes)assert(last[name].distanceTo(initial[name])<.05,name+' popped at the loop seam')
    const carrying=sample(26)
    assert(carrying.Cook.distanceTo(initial.Cook)>20)
    for(const hand of ['Left hand','Right hand']){
      assert(carrying[hand].distanceTo(carrying['Scallion bowl'])<11,'Dropped the bowl')
    }
    assert(sample(5).Chopsticks.y>118,'No noodle lift')
    assert(sample(33).Yarn.distanceTo(initial.Yarn)>20,'The cat missed the yarn')
    const pet=sample(65)
    assert(pet.Cook.y<48 && pet['Right hand'].distanceTo(pet['Cat head'])<13,'Missed the cat')
    assert(sample(72)['Right hand'].y>145,'No wave')
    console.log('Checked the full 96-second character loop at 24 fps, prop contacts and return pose.')
  }finally{
    await vite.close()
  }
}
