// Room coordinates are centimetres. Each rectangle is [left, right, back, front].
// Reserve space for the cook to turn and carry the bowl between hob and sink.
const solids=[
  [-410,-207,-390,35],[-410,-207,134,270], // walls flanking the passage
  [-350,-243,112,135],                    // umbrella stand
  [-207,-148,138,252],[-207,-185,-35,28], // desk and clock
  [-207,-141,-322,-15],[-207,165,-390,-322], // appliances and sink
  [-141,-86,-322,-239],[-86,-43,-322,-266],
  [-5,141,-246,-154],[9,53,-283,-143],[-29,-4,-216,-191], // table, chairs and fan
  [144,245,-147,45],[155,245,-205,-147],[157,245,45,103], // sofa and side tables
  [170,245,-350,-244],[166,245,136,225],[-69,116,194,260] // shelves and fish tank
]
const radius=20
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
const rad=Math.PI/180

// Project the body out along the closest normal. Rounded corners let the
// player slide naturally past a chair instead of snagging on its edge.
function collide(body){
  body.x=clamp(body.x,-345,245-radius)
  body.z=clamp(body.z,-386+radius,258-radius)
  for(const [l,r,b,f] of solids){
    const dx=body.x-clamp(body.x,l,r),dz=body.z-clamp(body.z,b,f)
    const d2=dx*dx+dz*dz
    if(d2>=radius*radius || !d2)continue
    const push=radius/Math.sqrt(d2)-1
    body.x+=push*dx
    body.z+=push*dz
  }
}

export class Walker {
  x=0
  z=0
  vx=0
  vz=0
  stride=0
  weight=0
  lean=0
  pose={x:0,y:164,z:0,roll:0,pitch:0,yaw:0}

  stop(){
    this.vx=this.vz=this.weight=this.lean=0
    Object.assign(this.pose,{x:this.x,y:164,z:this.z,roll:0,pitch:0,yaw:0})
  }

  advance(dt,heading,side,forward,reduced){
    if(!dt || !(side||forward||this.vx||this.vz||this.weight||this.lean))return false
    const a=heading*rad, sin=Math.sin(a), cos=Math.cos(a)
    const speed=(forward<0?84:112)/Math.max(1,Math.hypot(side,forward))
    const tx=(sin*forward+cos*side*.86)*speed
    const tz=(-cos*forward+sin*side*.86)*speed
    const steps=Math.ceil(dt*120), h=dt/steps
    const response=1-Math.exp(-(tx||tz?9:13)*h)
    let travelled=0,lateral=0
    for(let i=0;i<steps;i++){
      this.vx+=(tx-this.vx)*response
      this.vz+=(tz-this.vz)*response
      const x=this.x,z=this.z
      this.x+=this.vx*h
      this.z+=this.vz*h
      collide(this)
      const dx=this.x-x,dz=this.z-z
      travelled+=Math.hypot(dx,dz)
      lateral+=dx*cos+dz*sin
      this.vx=dx/h
      this.vz=dz/h
    }
    if(Math.hypot(this.vx,this.vz)<.05)this.vx=this.vz=0
    // A full stride contains two steps. The head rises over the planted
    // foot, dips on heel strike and sways once from left to right.
    const drive=clamp(travelled/(dt*109),0,1)
    this.stride+=Math.PI*travelled/(43+14*drive)
    const blend=1-Math.exp(-dt*12)
    this.weight+=(drive-this.weight)*blend
    this.lean+=(lateral/(dt*112)-this.lean)*blend
    if(this.weight<.001)this.weight=0
    if(Math.abs(this.lean)<.001)this.lean=0
    const t=this.stride, w=reduced?0:this.weight
    const sway=w*1.65*Math.sin(t-.25)
    const lift=-Math.cos(2*t-.36)-.16*Math.cos(4*t-.17)
    const pose=this.pose
    pose.x=this.x+cos*sway
    pose.z=this.z+sin*sway
    pose.y=164+w*(1.72*lift+.13*Math.sin(t))
    pose.roll=w*.41*Math.sin(t-.62)-(reduced?0:.61*this.lean)
    pose.pitch=w*(.31*Math.cos(2*t-.81)+.065*Math.sin(4*t))
    pose.yaw=w*.22*Math.sin(t+.23)
    return true
  }
}
