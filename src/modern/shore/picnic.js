import * as T from 'three'
import {TAU,random} from '../../world.js'
import {Surface,tint} from './mesh.js'
import {Fabric,cloth,shade,softShadow} from './fabric.js'

const sand=0xefcc84,linen=0xffedce,ruby=0xe54633,seam=0xb16a47,sea=0x3c9cb0

function blanket(){
  const b=new Fabric()
  const at=(u,v)=>{
    const fringe=Math.cos(v*52)*.004
    return [(u-.5)*1.883,.016+.006*Math.sin(v*7+u*19)+fringe,(v-.5)*.922]
  }
  for(let j=0;j<19;j++){
    b.dye=j<4?j%2===1:j>14?j%2===1:true
    b.grid(1,12,(u,v)=>at((u+j)/19,v),(u,v)=>tint(linen,.93+Math.sin(v*13+j*.3)*.09))
  }
  b.dye=false
  for(const k of [-1,1])for(let i=0;i<32;i++){
    const z=(i-15.5)*.0287
    b.quad([k*.929,.012,z],[k*.927,.012,z+.015],[k*(1+.019*Math.cos(i)),.007,z+.019],[k, .008,z+.007],linen)
  }
  b.ellipsoid(-.559,.054,-.12,.222,.022,.218,sand,14,4)
  b.tube([-.559,.051,-.12],[-.559,.164,-.12],.142,.104,sand,15,true)
  b.tube([-.559,.067,-.12],[-.559,.099,-.12],.144,.132,seam,15)
  b.tube([-.769,.012,.343],[-.769,.182,.343],.033,.031,linen,7,true)
  b.tube([-.769,.182,.343],[-.769,.203,.343],.032,.024,ruby,7,true)
  for(const k of [-1,1]){
    const x=.638+k*.083
    b.ellipsoid(x,.023,.604,.057,.022,.147,0x693b29,8,4)
    for(const s of [-1,1])b.tube([x+.054*s,.031,.61],[x,.083,.516],.013,.013,linen,5,true)
  }
  return b.geo()
}

function ball(){
  const b=new Fabric()
  for(let i=0;i<8;i++){
    const col=[0xdf432b,linen,0xf1b231,linen,0x278a99,linen,0x5a93cb,linen][i]
    b.grid(3,9,(u,v)=>{
      const a=(u+i)*TAU/8,t=v*Math.PI
      const h=.236*Math.cos(t),d=.236*Math.sin(t)
      return [d*Math.sin(a)+h*.071,.22+h,d*Math.cos(a)]
    },col)
  }
  b.tube([.016,.444,0],[.016,.461,0],.061,.048,linen,10,true)
  return b.geo()
}

function board(){
  const b=new Fabric()
  const profile=(u,v,k)=>{
    const x=u*2-1,y=v*2-1
    const w=Math.pow(Math.max(0,1-y*y),.57)*.298
    return [x*w,-.035+v*1.996,-.17+.28*v+.173*v**4+.052*k*(1-.183*x*x)]
  }
  for(const k of [-1,1]){
    b.grid(4,18,(u,v)=>profile(u,v,k),linen)
    for(const [u,w,col] of [[.488,.022,seam],[.163,.063,sea],[.251,.023,ruby]]){
      b.grid(1,18,(s,v)=>profile(u+s*w,v,k*1.063),col)
    }
    b.grid(1,18,(u,v)=>profile(k===1?1:0,v,2*u-1),ruby)
  }
  for(const u of [.33,.5,.67]){
    b.tri(profile(u,.065,1),profile(u,.202,1),[(u-.5)*.48,.32,.16],sea)
  }
  const g=b.geo()
  g.setAttribute('occludes',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count).fill(2),1))
  return g
}

export function picnic(parent,rows,canopy,pool,room){
  const mat=cloth({roughness:.758}),r=random(327)
  const towel=pool(parent,blanket(),mat,'towels',rows.length,true)
  const toy=pool(parent,ball(),mat,'beach balls',rows.length,true)
  const rental=pool(parent,board(),canopy,'shortboards',rows.length,true)
  const a=new Surface()
  shade(a,0,0,2.851,1.267,.003)
  const texture=pool(parent,a.geo(),softShadow(),'towel shadow',rows.length,false)
  const items=[],m=new T.Object3D()
  for(const o of rows){
    const entry={id:o.id,color:o.color,x:o.x,z:o.z}
    const transform=(x,z,yaw,radius)=>{
      m.position.set(x,.003,z)
      m.rotation.set(0,yaw,0)
      m.scale.setScalar(.869+r()*.161)
      m.updateMatrix()
      return room.register({id:o.id,color:o.color,matrix:m.matrix.clone().premultiply(o.matrix)},[[0,0,radius]])
    }
    if(r()<.423){
      const offset=(r()-.5)*.879
      entry.mat=transform(2.956,offset,(r()-.5)*.781,1.02)
      if(r()<.494)entry.toy=transform(2.3,offset-1.16,.387,.254)
    }
    if(r()<.267)entry.board=transform(-1.26,-.329,.331+r()*.413,.384)
    items.push(entry)
  }
  const mats=[],balls=[],boards=[]
  return (camera,{low})=>{
    const {x,z}=camera.position
    mats.length=balls.length=boards.length=0
    for(const o of items){
      const d=(x-o.x)**2+(z-o.z)**2
      if(d>(low?27:54)**2)continue
      if(o.board)boards.push(o.board)
      if(d>(low?21:37)**2)continue
      if(o.mat)mats.push(o.mat)
      if(o.toy)balls.push(o.toy)
    }
    towel.set(mats);texture.set(mats)
    toy.set(balls);rental.set(boards)
  }
}
