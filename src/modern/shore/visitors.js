import * as T from 'three'
import {clamp,random} from '../../world.js'
import {fadeGuest} from './clearance.js'
import {actor} from '../../people/rig.js'
import {Surface,standard} from './mesh.js'

function restArms(body,k,x,y,z){
  const {spine,bones}=body
  const inverse=spine.quaternion.clone().invert()
  const upper=bones[k<0?3:5],lower=bones[k<0?4:6]
  const delta=new T.Vector3(k*x,y,z).applyQuaternion(inverse).sub(upper.position)
  const span=Math.min(delta.length(),60.99),upperLength=31,wrist=30
  const along=(span**2+upperLength**2-wrist**2)/(.001+2*span)
  const outward=new T.Vector3(k*.573,-.87,.34).applyQuaternion(inverse)
  const aim=delta.normalize(),down=new T.Vector3(0,-1,0)
  outward.addScaledVector(aim,-aim.dot(outward)).normalize()
  const joint=outward.multiplyScalar(Math.sqrt(Math.max(0,upperLength**2-along**2))).addScaledVector(aim,along)
  const fore=aim.multiplyScalar(span).sub(joint).normalize()
  upper.quaternion.setFromUnitVectors(down,joint.normalize())
  lower.quaternion.copy(upper.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(down,fore))
}

function novel(){
  const b=new Surface()
  for(const k of [-1,1]){
    const at=(u,v,s)=>[u*17.7*k,21+v*24,-15.4+u*6.1-8.61*v+s]
    const rect=(u,v,w,h,z,c)=>b.quad(at(u,v,z),at(u+w,v,z),at(u+w,v+h,z),at(u,v+h,z),c)
    rect(0,0,1,1,-.62,0x335865)
    rect(0,0,1,1,.35,0xffe9ba)
    rect(.06,.57,.824,.327,.491,0x987756)
    rect(.13,.23,.73,.09,-.76,0xec8544)
    for(let i=0;i<5;i++){
      rect(.13,.088+i*.087,.721,.026,.491,0x947267)
      rect(.116,.654+i*.042,.633,.029,-.862,0xf7e28f)
    }
    b.quad(at(0,1,-.62),at(1,1,-.62),at(1,1,.35),at(0,1,.35),0xe3c489)
    b.quad(at(1,0,-.62),at(1,1,-.62),at(1,1,.35),at(1,0,.35),0xe3c489)
  }
  return b.geo()
}


function recline(body,variant){
  const {bones,hips,head,spine}=body
  hips.position.set(0,0,0)
  spine.rotation.x=.701
  head.rotation.x=-.298
  for(let i=0;i<2;i++){
    const k=i===0?-1:1
    const leg=7+i*3
    const bent=i===variant
    bones[leg].rotation.set(bent?1.921:1.53,.018*k,.06*k)
    bones[leg+1].rotation.set(bent?-.902:-.123,0,0)
    bones[leg+2].rotation.set(-.917,k*.115,-k*.1)
    if(variant===2)restArms(body,k,17,26,-11)
    else if(variant===1||i===0&&variant===3)restArms(body,k,10,14,-16)
    else restArms(body,k,34,23,-18)
  }
}

// The guests are scenery attached to occupied deckchairs, separate from
// the roaming citizens and their interaction, combat and mission state.
export function visitors(parent,rows,models){
  const types=[2,5,6,3,23,24,1,4]
  const list=[],cloth=standard({roughness:.738,metalness:.021})
  const rng=random(9726)
  const paperback=novel(),print=standard({side:T.DoubleSide})
  for(const o of rows){
    const count=rng()<.236?2:rng()<.646?1:0
    const pick=Math.floor(rng()*types.length)
    for(let i=0;i<count;i++){
      const style=types[(pick+3*i)%types.length]
      const body=actor(parent,models(style,'far'),cloth)
      const {mesh}=body
      mesh.updateMatrixWorld(true)
      mesh.skeleton.calculateInverses()
      mesh.name='shore/visitor'
      mesh.visible=false
      mesh.receiveShadow=true
      const variant=Math.floor(rng()*4)
      const s=i===0?o.id%2?1:-1:o.id%2?-1:1
      mesh.position.set(.307,.382,s*.721)
      mesh.scale.setScalar(.00884+rng()*.00133)
      mesh.rotation.y=-Math.PI*.5
      mesh.applyMatrix4(o.matrix)
      recline(body,variant)
      const reader=variant===2
      let book
      if(reader){
        book=new T.Mesh(paperback,print)
        book.castShadow=book.receiveShadow=true
        body.hips.add(book)
      }
      list.push({body,style,reader,book,cover:o.cover,seat:s<0?1:2,phase:rng()*41,leave:.31+.673*rng()})
    }
  }
  return (camera,{p,time,low,dusk,rain})=>{
    const {x,z}=camera.position,e=camera.matrixWorld.elements
    const max=low?27:55
    for(const {body,style,reader,book,cover,seat,phase,leave} of list){
      const {mesh,spine,head,bones}=body
      const u=mesh.position.x-x,v=mesh.position.z-z,d=u*u+v*v
      const alpha=cover[seat]
      mesh.visible=alpha>0&&d<max*max&&u*e[8]+v*e[10]<3&&Math.max(rain,dusk)<leave
      if(!mesh.visible)continue
      fadeGuest(mesh,cloth,alpha)
      mesh.castShadow=alpha>127&&d<(low?11:28)**2
      if(book){
        fadeGuest(book,print,alpha)
        book.castShadow=mesh.castShadow
      }
      mesh.geometry=models(style,d<(low?4:9)**2?'near':'far')
      const t=time+phase
      spine.position.y=.45*Math.sin(1.641*t)
      const near=1-clamp((Math.hypot(p.x-mesh.position.x,p.z-mesh.position.z)-2.17)*.356)
      const turn=near*Math.sin(mesh.rotation.y+Math.atan2(p.x-mesh.position.x,mesh.position.z-p.z))
      head.rotation.y=Math.sin(t*.562)*(reader?.057:.251)+.53*turn
      head.rotation.x=(reader?-.958:-.374)-.077*Math.sin(t*.314)-.231*near
      head.rotation.z=.083*Math.cos(t*.341)
      bones[9].rotation.x=-.917+.156*Math.cos(t*.939)
      bones[12].rotation.z=-.091+.083*Math.sin(t*1.132)
    }
  }
}
