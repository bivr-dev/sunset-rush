import {Batch} from '../art.js'
import {particleBatch} from '../action/batch.js'
import {distance,elevation} from '../world.js'

const gold=0xffdb43,cream=0xfff3d7,ink=0x26153a,mint=0x53fbe5

function sign(scene){
  const b=new Batch()
  b.box(0,.12,0,.54,.24,.54,ink)
  b.box(0,1.27,0,.097,2.44,.1,gold)
  b.box(0,2.42,0,1.69,.84,.16,ink)
  b.box(0,2.54,.087,1.56,.49,.035,gold)
  const text=['1110'+'0100'+'1010'+'111','0100'+'1010'+'1010'+'010','0100'+'1110'+'0100'+'010',
    '0100'+'1010'+'1010'+'010','0100'+'1010'+'1010'+'111']
  for(let i=0;i<5;i++)for(let j=0;j<15;j++)if(text[i][j]==='1')b.box((j-7)*.09,2.71-i*.085,.112,.092,.087,.02,ink)
  for(let i=0;i<13;i++)b.box((i-6)*.114,2.145+(i%2)*.096,.09,.115,.099,.026,cream)
  const post=b.mesh()
  post.visible=false
  scene.add(post)
  return post
}

export function createCabFX(scene,game){
  const post=sign(scene)
  const fx=particleBatch(scene)
  return time=>{
    const c=game.life.cab.current
    post.visible=false
    fx.begin()
    if(c){
      const {car,goal,boarded,ready}=c
      const pulse=.5+.5*Math.sin(time*6)
      const p=game.p
      if(!boarded){
        const x=car.x,z=car.z
        const y=2.46+pulse*.14
        const color=ready?mint:gold
        for(const s of [-1,1]){
          fx.line(x,y,z,x+.49*s*Math.cos(p.yaw),y+.41,z+.49*s*Math.sin(p.yaw),color,.16)
        }
        fx.light(x,.03,z,color,6+pulse)
      }
      if(distance(p,goal)<108){
        const {x,z}=goal,y=elevation(x,z)
        post.visible=true
        post.position.set(x,y,z)
        post.rotation.y=Math.atan2(p.x-x,p.z-z)
        fx.light(x,y,z,gold,5.6)
        for(let i=0;i<14;i++){
          const a=i*Math.PI/7+time*.77,b=a+.28
          const r=1.18+pulse*.12
          fx.line(x+r*Math.sin(a),y+.11,z+r*Math.cos(a),x+r*Math.sin(b),y+.11,z+r*Math.cos(b),i%2?cream:gold,.069)
        }
      }
    }
    fx.flush()
  }
}
