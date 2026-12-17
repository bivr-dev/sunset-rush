import * as T from 'three'
import { clamp,lerp,damp,angleDelta,TAU } from '../world.js'
import { Batch,flat } from '../art.js'
import {spec} from '../action/weapons.js'
import { clothing,makeFigure,outfits } from './wardrobe.js'
import {equip,parcel} from './equipment.js'

export function actor(scene,geometry,material){
  const mesh=new T.SkinnedMesh(geometry,material)
  const bones=[]
  function joint(parent,x,y,z){
    const bone=new T.Bone()
    bone.position.set(x,y,z)
    bones.push(bone)
    parent.add(bone)
    return bone
  }
  const hips=joint(mesh,0,90,0)
  const spine=joint(hips,0,0,0)
  const head=joint(spine,0,62,-1)
  for(const s of [-1,1]){
    const shoulder=joint(spine,s*25,45,0)
    joint(shoulder,0,-31,0)
  }
  for(const s of [-1,1]){
    const thigh=joint(hips,s*10,0,0)
    const knee=joint(thigh,0,-41.5,0)
    joint(knee,0,-40,0)
  }
  // Geometry is authored directly in local joint space, so no rest-pose inverse is needed.
  mesh.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4())
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,75,0),145)
  scene.add(mesh)
  return {mesh,bones,hips,spine,head}
}

export function pose(actor,speed,phase,time,jump,o={}){
  const {bones,hips,spine,head}=actor
  head.position.set(0,62,-1)
  if(actor.prop)actor.prop.visible=false
  if(actor.round)actor.round.visible=false
  parcel(actor,!!o.parcel&&!o.swim)
  if(o.rollTime>0&&!o.swim&&!o.ride)return tumble(actor,o)
  const crouch=actor.motion?.crouch??Number(!!o.crouch&&!o.swim)
  const lower=crouch*34
  const along=actor.motion?.along??1,across=actor.motion?.across??0
  const gait=clamp(speed/.9),sprint=clamp((speed-1.6)/3.5)*(1-.67*crouch)
  const swing=Math.sin(phase),step=Math.cos(phase)
  const combat=o.combatPose||o
  const strike=o.role?.645:.36
  const progress=combat.swing||0
  const hit=Math.sin(Math.PI*.5*clamp(progress<=strike?progress/strike:(1-progress)/(1-strike)))
  const lead=combat.combo===2?-1:1
  const lunge=hit*(1-.58*gait)*(1-.43*crouch)
  const braced=combat.weapon&&combat.weapon!=='pistol'&&combat.weapon!=='fists'?(actor.motion?.ready||0):0
  const hipY=92.5-lower-8*lunge-braced*1.6-gait*(2.25+4*sprint+(3.5+5.7*sprint)*swing*swing)
  const rest=(1-gait)*(1-jump)
  hips.position.set(step*gait*2+rest*(2+Math.sin(time*1.7))+across*swing*4,hipY,-23*lunge-15*braced)
  hips.rotation.set(0,-swing*gait*.105,0)
  spine.rotation.set(-.035-gait*.05-sprint*.17-jump*.09-crouch*.33,.27*swing*gait-.067*rest,-step*gait*.037-.014*rest-across*.08)
  spine.position.y=Math.sin(time*2.6)*.42*(1-gait)
  head.rotation.set(.045+sprint*.12,-.1*swing*gait+.15*Math.sin(time*.85)*(1-gait),step*gait*.023)
  for(let i=0;i<2;i++){
    const s=i?1:-1,arm=3+i*2,leg=7+i*3
    const reach=s*swing*gait*(1-jump)
    const lift=Math.max(0,step*s)*gait*(1-jump)
    const high=s===1?jump:0
    const back=s===-1?jump:0
    const forward=reach*along*(30+13*sprint)+high*26-back*31-rest*s*5.5-lift*8*sprint+
      crouch*(10+s*10)+lunge*(s===lead?16:-23)-braced*(s===1?12:2)*(1-gait)
    const sideStep=across*reach*(.17+.28*clamp(across*reach*s*4))
    const ankle=11.5+(9+28*sprint)*lift*lift+jump*13+high*15
    const dy=hipY-ankle
    const bend=Math.acos(clamp((forward*forward+dy*dy-41.5**2-40**2)/(83*40),-1,1))
    const pitch=Math.atan2(forward,dy)+Math.atan2(40*Math.sin(bend),41.5+40*Math.cos(bend))
    bones[leg].rotation.set(pitch,across*-.17,s*.06*rest+sideStep)
    bones[leg+1].rotation.set(-bend,0,0)
    bones[leg+2].rotation.set(bend-pitch-(.18+.37*sprint)*lift-.32*jump,s*rest*-.11,-s*.06*rest-sideStep)
    bones[arm].rotation.set(-.18-.14*sprint-reach*along*(.5+.22*sprint)+back*.56-high*.42+rest*s*.063,.08*s,s*(.12+.031*sprint+jump*.79))
    bones[arm+1].rotation.set(.32+1.05*sprint+Math.max(0,-reach)*.27+jump*.16,0,-.05*s)
  }
  head.rotation.x+=crouch*.23
  if(o.ride)return seat(actor,o.ride)
  if(o.swim)return swim(actor,time,speed)
  if(o.down>0)return fall(actor,o)
  if(o.pushing||o.extinguisher)assist(actor,o,swing)
  else if(o.state==='distress'){
    spine.rotation.x-=.3
    head.rotation.x-=.38
    hand(actor,-1,-17,72,-4)
    hand(actor,1,17,72,-4)
    spine.rotation.z=.055*Math.sin(time*4.7)
  }else if(o.eating>0&&!combat.aim&&!combat.swing)consume(actor,o)
  else if(combat.swing>0||combat.weapon==='fists'&&(combat.aim||actor.motion?.guard>0))punch(actor,combat,hit)
  else if(combat.weapon&&combat.weapon!=='fists')armed(actor,combat,crouch)
  else if(o.state==='call'){
    hand(actor,-1,-20,72,-8)
    const phone=equip(actor,'phone')
    phone.position.set(-16,74,-7)
    phone.rotation.set(-.26,.4,.18)
    head.rotation.z=.14
  }else if(o.umbrella){
    const shade=equip(actor,o.skin%2?'sunshade':'rainshade')
    shade.position.set(33,33,-11)
    shade.rotation.set(.11,0,.24)
    hand(actor,1,33,33,-11)
  }else if(o.gesture)leisure(actor,o,time+phase)
  if(o.stagger>0)flinch(actor,o,combat)
}

function flinch(body,o,combat){
  const {spine,head,hips}=body
  const progress=clamp(1-o.stagger/(o.impact?.295:.23))
  const onset=.39+.61*clamp(progress*5)
  const pulse=onset*(1-progress)**1.53*(o.impact??1)
  const from=o.hitYaw??(o.kickX||o.kickZ?Math.atan2(-o.kickX,o.kickZ):o.yaw??0)
  const angle=from+body.mesh.rotation.y
  const bend=Math.cos(angle),twist=Math.sin(angle)
  const brace=combat.aim?.67:1
  spine.rotation.x+=.54*pulse*bend*brace
  spine.rotation.z+=(.45*twist-.12)*pulse*brace
  spine.rotation.y+=.24*pulse*twist
  head.rotation.x+=(.21*bend-.15*progress)*pulse
  head.rotation.y+=.39*pulse*twist
  hips.position.z+=6*pulse*bend
  hips.position.x-=5*pulse*twist
}

let shared
export function closet(){
  if(!shared){
    const material=clothing()
    const rack=[]
    const geometry=(skin=0)=>rack[skin]??(rack[skin]=makeFigure(outfits[skin]||outfits[0]))
    shared={material,geometry}
  }
  return shared
}

export function createFigure(scene,skin=0){
  const {material,geometry}=closet()
  const body=actor(scene,geometry(skin),material)
  const {mesh}=body
  let phase=0,last=-1
  const motion=body.motion={crouch:0,along:1,across:0,ready:0,guard:0,rounds:1,arms:[null,null]}
  let identity,previous,blend,lastReload=0
  function update(o,time=0){
    const {speed=0,x=0,y=0,z=0,scale=1,height=0}=o
    mesh.geometry=geometry(o.skin??skin)
    const dt=clamp(time-last,0,.12)
    const dx=x-mesh.position.x,dz=z-mesh.position.z
    const dist=Math.hypot(dx,dz)
    // Crowd rigs are reused. Never start a transition from a previous occupant.
    const fresh=last<0||time<last||time-last>.18||identity!==o.id||dist>3||dt===0&&o.id==null
    last=time
    identity=o.id
    mesh.position.set(x,y+height,z)
    const combat=o.combatPose||o
    const attacking=combat.aim||combat.swing||combat.recoil
    const rolling=o.rollTime>0
    const activeYaw=o.rollTime>0?o.rollYaw:o.pushing||o.extinguisher?o.yaw:attacking?combat.yaw:undefined
    const yaw=activeYaw??o.faceYaw??o.yaw??0
    const align=fresh||rolling||o.ride||o.pushing||o.extinguisher||combat.recoil||combat.swing
    mesh.rotation.y+=angleDelta(mesh.rotation.y,-yaw)*(align?1:1-Math.exp(-dt*26))
    mesh.scale.setScalar(.01*scale)
    const v=rolling?0:Math.abs(speed)
    const crouch=Number(!!o.crouch&&!o.swim)
    const ready=Number(!!(attacking||combat.reload))
    motion.crouch=fresh?crouch:damp(motion.crouch,crouch,19,dt)
    motion.ready=fresh||combat.recoil?ready:damp(motion.ready,ready,20,dt)
    if(motion.ready<.003)motion.ready=0
    const guarding=combat.swing||combat.weapon==='fists'&&combat.aim
    motion.guard=guarding ? .32 : fresh?0:Math.max(0,motion.guard-dt)
    if(o.swim){
      // Integrate stroke speed. Multiplying the world clock by changing speed
      // makes an accelerating swimmer skip many rotations late in a session.
      if(fresh||previous!=='swim'){
        motion.stroke=0
        motion.arms.fill(null)
      }else motion.stroke=(motion.stroke+dt*(4.2+clamp(v/3.7)*1.7))%TAU
      motion.dt=dt
    }
    if(combat.weapon==='shotgun'&&combat.reload>0&&(!lastReload||fresh)){
      const capacity=spec('shotgun').capacity
      motion.rounds=o.shells?clamp(Math.min(capacity-o.shells.clip,o.shells.reserve),1,capacity):capacity
    }
    lastReload=combat.reload||0
    const strafe=!fresh&&v>.18&&dist>.001&&(attacking||o.alerted)
    const moveX=strafe?dx/dist:0
    const moveZ=strafe?dz/dist:0
    const along=strafe?moveX*Math.sin(yaw)-moveZ*Math.cos(yaw):1
    const across=strafe?moveX*Math.cos(yaw)+moveZ*Math.sin(yaw):0
    motion.along=fresh?along:damp(motion.along,along,21,dt)
    motion.across=fresh?across:damp(motion.across,across,21,dt)
    if(fresh)phase=0
    phase=(phase+dt*TAU*lerp(.72,1.91,clamp(v/6))*clamp(v/.8))%TAU
    const action=rolling?'roll':o.down?'fall':o.swim?'swim':o.ride||o.pushing||o.extinguisher||
      (o.wave?'wave':o.talk?'talk':o.umbrella?'rain':o.gesture||motion.guard&&'guard'||combat.weapon||o.state||'stand')
    if(fresh||rolling||o.down||o.ride||o.swim||combat.swing||combat.recoil){
      if(blend)blend.active=false
    }else if(previous!==action){
      blend??={arms:body.bones.slice(1,7).map(()=>new T.Quaternion())}
      for(let i=0;i<6;i++)blend.arms[i].copy(body.bones[i+1].quaternion)
      blend.start=time-dt
      blend.duration=previous==='roll'?.09:.16
      blend.active=true
    }
    previous=action
    pose(body,v,o.phase??phase,time,clamp(height*3),o)
    if(o.wave&&!o.down){
      const arm=o.umbrella?3:5
      const s=o.umbrella?-1:1
      const wave=Math.sin(time*7+(o.phase||0))
      body.bones[arm].rotation.z=s*(2.34+.15*wave)
      body.bones[arm+1].rotation.set(.34,0,s*(.47+.43*wave))
      body.spine.rotation.z-=s*.065
      body.head.rotation.z+=s*.12
    }
    if(o.talk&&!o.down){
      const t=time+(o.phase||0)
      const explain=.5+.5*Math.sin(t*3.2)
      hand(body,-1,-24+13*explain,13+16*explain,-25-22*explain)
      body.spine.rotation.y+=.1*Math.cos(t*2.6)
      body.head.rotation.x=.13*Math.sin(t*5)*(.66+.34*Math.cos(t*1.8))
      body.head.rotation.y=-body.spine.rotation.y+.056*Math.cos(t*3.5)
    }
    if(blend?.active){
      const t=clamp((time-blend.start)/blend.duration)
      const weight=1-t*t*(3-2*t)
      for(let i=0;i<6;i++)body.bones[i+1].quaternion.slerp(blend.arms[i],weight)
      if(t===1)blend.active=false
    }
    return body
  }
  function dispose(){
    mesh.removeFromParent()
    mesh.skeleton.dispose()
  }
  return {mesh,body,update,dispose}
}

// A shoulder roll transfers weight from shoes to palms, shoulder, back, then feet.
// Each row gives phase, pelvis, spine, chin, thigh, knee, ankle and hand Y/Z.
// Angles run continuously through one turn, rather than taking a quaternion shortcut.
const rollKeys=[
  [0,0,-.06,.06,.12,-.23,.11,-9,-15],
  [.13,-.09,-.81,-.28,1.17,-1.77,.69,7,-39],
  [.235,-.52,-1.02,-.84,1.48,-1.58,.62,26,-56],
  [.33,-1.35,-1.03,-1.36,1.91,-2.06,.48,55,-47],
  [.43,-2.26,-.98,-1.53,2.1,-2.26,.26,60,-18],
  [.55,-3.48,-.99,-1.09,2.08,-2.3,.23,28,-24],
  [.635,-4.79,-.95,-.57,1.41,-2.16,.38,19,-28],
  [.77,-5.63,-.89,-.16,1.47,-2.19,.43,23,-45],
  [.88,-6.19,-.68,.24,1.23,-1.98,.68,11,-37],
  [1,-TAU,-.06,.06,.12,-.23,.11,-9,-15]
]
const partMatrices=Array.from({length:13},()=>new T.Matrix4())
const parents=[-1,0,1,1,3,1,5,0,7,8,0,10,11]
const carriedMatrix=new T.Matrix4()

// The mesh is a rigid skin, one bone per vertex. Use its actual outline so the
// ground contact stays accurate for every outfit, without touching gameplay Y.
function plantBody(body){
  const {bones,hips,mesh}=body
  for(let j=0;j<bones.length;j++){
    bones[j].updateMatrix()
    if(j===0)partMatrices[j].copy(bones[j].matrix)
    else partMatrices[j].multiplyMatrices(partMatrices[parents[j]],bones[j].matrix)
  }
  const vertex=mesh.geometry.attributes.position.array
  const joint=mesh.geometry.attributes.skinIndex.array
  let low=0
  for(let i=0,j=0;i<vertex.length;i+=3,j+=4){
    const v=partMatrices[joint[j]].elements
    low=Math.min(low,vertex[i]*v[1]+vertex[i+1]*v[5]+vertex[i+2]*v[9]+v[13])
  }
  for(const item of [body.bag,body.prop]){
    if(!item?.visible)continue
    item.updateMatrix()
    const v=carriedMatrix.multiplyMatrices(partMatrices[1],item.matrix).elements
    const data=item.geometry.attributes.position.array
    for(let i=0;i<data.length;i+=3){
      low=Math.min(low,data[i]*v[1]+data[i+1]*v[5]+data[i+2]*v[9]+v[13])
    }
  }
  hips.position.y=.4-low
}

function tumble(body,o){
  const {hips,spine,head,bones}=body
  const t=clamp(1-o.rollTime/.58)
  let i=1
  while(i<rollKeys.length-1&&rollKeys[i][0]<t)i++
  const a=rollKeys[i-1],b=rollKeys[i],u=(t-a[0])/(b[0]-a[0])
  const read=k=>lerp(a[k],b[k],u)
  const tuck=Math.sin(t*Math.PI)**2
  const step=Math.sin(t*TAU)
  const crouch=o.crouch?clamp(1-Math.min(t,1-t)*8):0
  const tilt=read(1),curl=read(2)-.29*crouch
  hips.position.set(-7*tuck,0,-23*Math.sin(tilt+curl)*tuck)
  hips.rotation.set(tilt,.15*tuck,-.09*tuck)
  spine.position.y=0
  spine.rotation.set(curl,.22*tuck,-.32*tuck)
  head.position.set(-3*tuck,62-12*tuck,-1-9*tuck)
  head.rotation.set(read(3)+.18*crouch,-.45*tuck,.22*tuck)
  const gun=o.carried&&o.carried!=='fists'&&equip(body,o.carried)
  if(gun){
    gun.position.set(24,18+10*tuck,-21-4*tuck)
    gun.rotation.set(-.26,1.49,-.24)
  }
  for(const s of [-1,1]){
    const leg=s===1?10:7
    bones[leg].rotation.set(read(4)+.25*s*step+.92*crouch,.14*s*tuck,s*(.065+.24*tuck))
    bones[leg+1].rotation.set(read(5)-1.65*crouch-.17*s*step,0,0)
    bones[leg+2].rotation.set(read(6)+.73*crouch,s*.12,-s*.083)
    if(gun&&s===1)hand(body,s,gun.position.x,gun.position.y,gun.position.z)
    else hand(body,s,s*(25-5*tuck),read(7)-s*5*tuck,read(8)+s*4*step)
  }
  plantBody(body)
}

// Both arms use the same two-segment solver so grips stay attached during recoil and reload.
const down=new T.Vector3(0,-1,0),direction=new T.Vector3(),pole=new T.Vector3(),elbow=new T.Vector3()
const forearm=new T.Quaternion(),inverseTorso=new T.Quaternion(),wrist=new T.Vector3()
function hand(body,s,x,y,z){
  const arm=s===1?5:3,upper=body.bones[arm],lower=body.bones[arm+1]
  direction.set(x,y,z).sub(upper.position)
  const reach=clamp(direction.length(),2,62.95)
  direction.normalize()
  pole.set(s*.48,-1,.29)
  pole.addScaledVector(direction,-direction.dot(pole)).normalize()
  const a=(reach*reach+31**2-32**2)/(2*reach)
  const b=Math.sqrt(Math.max(0,31**2-a*a))
  elbow.copy(direction).multiplyScalar(a).addScaledVector(pole,b)
  forearm.setFromUnitVectors(down,direction.multiplyScalar(reach).sub(elbow).normalize())
  upper.quaternion.setFromUnitVectors(down,elbow.normalize())
  lower.quaternion.copy(upper.quaternion).invert().multiply(forearm)
}
const magGeometry={},port=new T.Vector3(),belt=new T.Vector3()
let magMaterial
function ammunition(body,weapon,gun,at){
  const shell=weapon==='shotgun'
  if(!magGeometry[weapon]){
    const b=new Batch()
    if(shell){
      b.tube([0,0,-5],[0,0,4],1.85,1.85,0xee233d,8,true)
      b.tube([0,0,3],[0,0,5],1.95,1.95,0xffcc68,8,true)
    }else{
      const h=weapon==='smg'?17:weapon==='silver'?12:10
      b.box(0,0,0,4.7,h,6,0x32253e)
      b.box(0,-h*.43,0,5.2,2,6.5,0x807591)
      b.box(0,h*.49,0,4.2,1.9,4.8,0xf7cc6d)
      b.box(-2.38,0,0,.24,h*.65,1.3,0xa19caf)
    }
    magGeometry[weapon]=b.geo()
  }
  if(!body.round){
    magMaterial??=flat()
    body.round=new T.Mesh(magGeometry[weapon],magMaterial)
    body.spine.add(body.round)
  }
  body.round.visible=true
  body.round.geometry=magGeometry[weapon]
  body.round.quaternion.copy(gun.quaternion)
  body.round.position.copy(at)
  body.round.position.y+=5
}
function ease(a,b,t){
  const f=clamp((t-a)/(b-a))
  return f*f*(3-2*f)
}
function armed(body,pose,crouch){
  const {weapon,aim,recoil=0,reload=0}=pose
  const {spine,hips,head,motion}=body
  const gun=equip(body,weapon)
  const pistol=weapon==='pistol',shotgun=weapon==='shotgun',sniper=weapon==='silver'
  const check=ease(0,.18,reload)*(1-ease(.81,1,reload))
  const rack=sniper?Math.sin(Math.PI*ease(.68,.96,reload)):0
  const kick=recoil*(pistol?.35:weapon==='smg'?.13:weapon==='silver'?.42:.27)
  const lift=motion?.ready??Number(!!(aim||recoil||reload))
  const high=pistol?lift:.54+.46*lift
  spine.rotation.set(-.1-crouch*.28+kick*.18-(pistol?0:.14*lift*(1-crouch)),-hips.rotation.y-.32*high+.14*check,-.09*lift)
  head.rotation.set(.15+crouch*.23-check*.42,.31*high-.39*check,-.09*lift+check*.14)
  inverseTorso.copy(hips.quaternion).multiply(spine.quaternion).invert()
  const x=lerp(33,26,high)-check*(shotgun?6:12)
  const y=lerp(-10,37,high)-check*(shotgun?9:4)
  const z=lerp(-13,-55,high)+recoil*6+check*(pistol?17:6)-hips.position.z
  // The muzzle is aligned with the same shoulder offset used by the ballistic trace.
  wrist.set(x,y,z).applyQuaternion(inverseTorso)
  hand(body,1,wrist.x,wrist.y,wrist.z)
  gun.position.copy(wrist)
  gun.rotation.set(lerp(-1.32,-.01,high)+kick+check*(shotgun?.27:.55),check*.58,-check*(shotgun?1.12:.45))
  gun.quaternion.premultiply(inverseTorso)
  if(high||reload){
    const pump=shotgun&&recoil?Math.sin(Math.PI*ease(.1,.83,recoil)):0
    if(pistol)wrist.set(x-8,y-4,z).applyQuaternion(inverseTorso)
    else wrist.set(-5,-3,(weapon==='smg'?-15:-21)+pump*10).applyQuaternion(gun.quaternion).add(gun.position)
    if(pistol&&lift<1)wrist.lerp(belt.set(-32,-12,-8),1-lift)
    if(reload){
      // A tube-fed shotgun loads one round at a time. The other weapons
      // exchange a box magazine, followed by a bolt stroke on the rifle.
      const phase=shotgun?(reload*(motion?.rounds||1))%1:reload
      const grab=shotgun?ease(0,.24,phase)*(1-ease(.33,.9,phase)):
        ease(.18,.37,phase)*(1-ease(.47,.71,phase))
      const slot=shotgun?-12:pistol?0:sniper?-11:-14
      port.set(-4,shotgun?-7:pistol?-13:-16,slot)
      port.applyQuaternion(gun.quaternion).add(gun.position)
      belt.set(-24,6,-18)
      port.lerp(belt,grab)
      if(rack)port.lerp(belt.set(8,9,5).applyQuaternion(gun.quaternion).add(gun.position),rack)
      wrist.lerp(port,check)
      if(shotgun?phase>.2&&phase<.9:phase>.21&&phase<.7)ammunition(body,weapon,gun,wrist)
    }
    hand(body,-1,wrist.x,wrist.y,wrist.z)
  }
}
function punch(body,pose,hit){
  const {combo=1}=pose
  const side=combo===2?-1:1
  const uppercut=combo===3
  body.spine.rotation.y=side*(hit*.54-.19)
  body.spine.rotation.x+=uppercut?-.44+.27*hit:-.39*hit
  body.head.rotation.y=-body.spine.rotation.y*.79
  body.head.rotation.x+=.31*hit
  for(const s of [-1,1]){
    const reach=s===side?hit:0
    hand(body,s,s*(16+reach*4),56+reach*(uppercut?13:2),-28-reach*35)
  }
}
function assist(body,o,swing){
  const {spine,hips,head}=body
  if(o.pushing){
    spine.rotation.set(-.39+.043*swing,-hips.rotation.y,.032*swing)
    head.rotation.x=.31
  }else{
    spine.rotation.set(-.13,-hips.rotation.y-.25,-.055)
    head.rotation.set(.12,.23,.04)
  }
  inverseTorso.copy(hips.quaternion).multiply(spine.quaternion).invert()
  for(const s of [-1,1]){
    if(o.pushing)wrist.set(s*22,95-hips.position.y,-58)
    else if(s===1)wrist.set(48,141-hips.position.y,-28)
    else wrist.set(10,126-hips.position.y,-53)
    wrist.applyQuaternion(inverseTorso)
    hand(body,s,wrist.x,wrist.y,wrist.z)
  }
}
function consume(body,o){
  const id=o.foodItem||'burger',item=equip(body,id)
  const elapsed=clamp(1-o.eating/1.1)
  const t=Math.sin(Math.PI*.5*clamp(Math.min(elapsed,1-elapsed)*2.9))
  const drink=id==='soda'
  const kit=id==='kit'
  const x=lerp(18,drink?3:0,t),y=lerp(12,kit?29:drink?61:64,t),z=lerp(-23,kit?-22:drink?-22:-20,t)
  item.position.set(x,y,z)
  item.rotation.set(t*(drink?.96:kit?0:.16),.14*(1-t),drink?-.13*t:0)
  hand(body,1,x+(drink?3:8),y-1,z-2)
  if(!drink)hand(body,-1,x-9,y-1,z-1)
  body.head.rotation.x+=(drink?.36:kit?-.54:-.21)*t+.056*Math.sin(elapsed*32)*t
  body.head.rotation.y=-.12*t
}
function leisure(body,n,t){
  const {spine,head,hips}=body
  const beat=Math.sin(t*6.3)
  switch(n.gesture){
    case 'angler':{
      if(n.x<38)return
      const rod=equip(body,'rod')
      rod.position.set(9,26,-29)
      rod.rotation.set(.08*Math.sin(t*2),.06,0)
      hand(body,1,9,26,-29)
      hand(body,-1,4,30,-39)
      head.rotation.x=-.19
      break
    }
    case 'tourist':
    case 'photographer':{
      const camera=equip(body,'camera')
      camera.position.set(0,72,-24)
      camera.rotation.set(0,0,0)
      hand(body,1,9,71,-26)
      hand(body,-1,-7,69,-31)
      spine.rotation.y=.23*Math.sin(t)
      head.rotation.y=0
      break
    }
    case 'dancer':
      spine.rotation.z=.27*beat
      spine.rotation.y=.23*Math.cos(t*5)
      head.rotation.z=-spine.rotation.z
      hips.position.x+=5*beat
      hand(body,1,43+beat*7,84+14*beat,-8)
      hand(body,-1,-53,-beat*24+51,-17)
      break
    case 'radio':
      hand(body,-1,-17,72,1)
      head.rotation.z=.19
      head.rotation.x=beat*.12
      break
    case 'runner':
      spine.rotation.z=.24*Math.sin(t*1.6)
      hand(body,1,2,101,-3)
      hand(body,-1,-4,101,-3)
      break
    case 'courier':
    case 'driver':
      hand(body,-1,1,34,-32)
      hand(body,1,11,30,-30)
      head.rotation.x=-.45
      break
  }
}
function seat(body,ride){
  const bike=ride==='bike'
  const {hips,spine,head,bones}=body
  hips.position.set(0,bike?84:81,bike?5:0)
  hips.rotation.set(0,0,0)
  spine.rotation.set(bike?-.32:-.15,0,0)
  head.rotation.set(bike?.28:.12,0,0)
  for(const s of [-1,1]){
    const leg=s===1?10:7
    const a=bike?1.13:1.48,b=bike?1.94:1.56
    bones[leg].rotation.set(a,0,s*(bike?.33:.12))
    bones[leg+1].rotation.x=-b
    bones[leg+2].rotation.set(b-a,0,-s*.18)
    wrist.set(s*(bike?28:21),bike?21:24,bike?-63:-50).applyAxisAngle(axis,-spine.rotation.x)
    hand(body,s,wrist.x,wrist.y,wrist.z)
  }
}
const axis=new T.Vector3(1,0,0)
function swim(body,time,speed){
  const {hips,spine,head,bones}=body
  const stroke=clamp(speed/3.7)
  const {motion}=body
  const angle=-(motion?.stroke??time*4.2)
  hips.position.set(0,-42+15*stroke+1.5*Math.sin(time*3),0)
  hips.rotation.set(-.47-stroke*.76,.16*Math.sin(angle),0)
  spine.rotation.set(.19+.11*stroke,0,.32*stroke*Math.cos(angle))
  head.rotation.set(.22+.47*stroke,.31*Math.sin(angle),0)
  for(let i=0;i<2;i++){
    const s=i?1:-1,arm=3+i*2,leg=7+i*3,phase=angle+Math.PI*i
    const tread=1.38+.36*Math.cos(phase)
    // Blend angular velocities, not two wrapped arm angles at opposite poles.
    const current=motion?.arms[i]??(stroke>.45?phase:tread)
    const toward=lerp(angleDelta(current,tread),angleDelta(current,phase),ease(.08,.93,stroke))
    const dt=motion?.dt??1/60
    const next=current+clamp(toward*(1-Math.exp(-22*dt)),-dt*14,dt*14)
    if(motion)motion.arms[i]=next
    bones[arm].rotation.set(next,0,s*(.73+.33*Math.sin(phase)))
    bones[arm+1].rotation.set(.31+.8*Math.max(0,Math.sin(phase)),0,0)
    bones[leg].rotation.set(.19+.39*Math.sin(phase*3),0,s*.17)
    bones[leg+1].rotation.x=-.33-.24*Math.cos(phase*3)
    bones[leg+2].rotation.set(-.68,0,0)
  }
}
function fall(body,o){
  const a=clamp(o.down)
  const t=ease(0,.91,a)
  const brace=Math.sin(Math.PI*t)
  const rise=o.dead===false
  const rebound=rise?0:Math.sin(Math.PI*ease(.88,1,a))
  const side=o.skin%2?-1:1
  const {hips,spine,head,bones}=body
  hips.position.set(0,0,17*brace)
  hips.rotation.set(t*1.53,0,side*.07*t)
  spine.position.y=0
  spine.rotation.set(.083*t-(rise?.7:.16)*brace-.08*rebound,side*.09*t,side*.13*t)
  head.rotation.set(-.24*t-.26*brace-.13*rebound,side*.64*t,0)
  for(const s of [-1,1]){
    const leg=s===1?10:7
    const arm=s===1?5:3
    bones[arm].rotation.set(.06-(rise?.93:.28)*brace,s*.3,s*(t*(s===side?1.22:.51)+brace*.56))
    bones[arm+1].rotation.set(.18+.53*brace,0,s*.27)
    bones[leg].rotation.set(t*(s===side?.38:.15)+brace*(rise?.91:.37),0,s*t*.23)
    bones[leg+1].rotation.x=-t*(s===side?.79:.34)-brace*(rise?1.45:.76)
    bones[leg+2].rotation.set(-.11+.35*brace,s*.34,0)
  }
  if(t===1&&rebound<.001&&body.restingSkin===o.skin&&body.restingY!=null){
    hips.position.y=body.restingY
  }else{
    plantBody(body)
    if(t===1&&rebound<.001){body.restingSkin=o.skin;body.restingY=hips.position.y}
  }
}
