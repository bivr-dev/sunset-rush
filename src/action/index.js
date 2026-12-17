import {clamp,distance,random} from '../world.js'
import {spec,initCombat,weapons} from './weapons.js'
import {aimAt,fireSlope,trace,floorAt,chest,alive} from './trace.js'
import {vehicleDamage} from './vehicles.js'

export {weapons,initCombat}

function shoulder(p){
  return {x:p.x,y:floorAt(p)+(p.crouch?1.01:1.37)*(p.scale||1),z:p.z}
}
function muzzle(p,yaw,length){
  const x=Math.sin(yaw),z=-Math.cos(yaw)
  return {x:p.x+length*x-.27*z,y:p.y,z:p.z+length*z+.27*x}
}
function behind(npc,player){
  return Math.sin(npc.yaw)*(player.x-npc.x)-Math.cos(npc.yaw)*(player.z-npc.z)<-.2
}
export function createCombat(game,notify=()=>{}){
  const {save}=game.career
  if(!save.ammo)initCombat(save,save)
  const {life}=game
  const effects=[]
  const rng=random(963034)
  const pose={weapon:save.weapon,yaw:0,recoil:0,reload:0,swing:0,combo:1,aim:false}
  let serial=0,wait=0,empty=0,hitDelay=0,active=0,armedTime=0,saveDelay=0
  let clip=null,swing=null,comboDelay=0,combo=0,focus=null
  const canAttack=()=>game.p.onFoot&&!game.p.swim&&!(game.p.rollTime>0)&&!life.room&&save.hp>0
  const sounded=name=>notify({sound:name})
  const shake=n=>game.view.shake=Math.max(game.view.shake||0,n)
  const changed=()=>{if(!saveDelay)saveDelay=.44}
  function emit(type,detail,life){
    if(effects.length>=170)effects.shift()
    effects.push({...detail,type,age:0,life,id:++serial})
  }
  function damage(amount,from){
    const player=game.p
    if(!(amount>0)||save.hp<=0||life.room)return 0
    const harm=Math.max(1,Math.round(amount))
    const absorbed=Math.min(save.armor,Math.ceil(harm*.8))
    save.armor-=absorbed
    save.hp=Math.max(0,save.hp-harm+absorbed)
    shake(clamp(.035+harm*.005,.06,.44))
    const yaw=from&&Number.isFinite(from.z)?Math.atan2(from.x-player.x,player.z-from.z):null
    emit('hurt',{yaw,absorbed,harm},.48)
    if(hitDelay<=0){sounded('hurt');hitDelay=.19}
    changed()
    return harm-absorbed
  }
  const vehicles=vehicleDamage(game,notify,emit,damage,shake)

  function endAction(){
    active=armedTime=empty=combo=comboDelay=0
    focus=clip=swing=null
    Object.assign(pose,{aim:false,scope:false,recoil:0,reload:0,swing:0,weapon:save.weapon,combo:1})
  }
  function reset(){
    effects.length=0
    hitDelay=wait=0
    endAction()
  }
  function equip(id,silent=false){
    const w=spec(id)
    if(!w||w.capacity&&!save.ammo[id])return false
    if(save.weapon===id)return true
    save.weapon=id
    endAction()
    if(!silent)notify({text:w.name,sound:'menu',duration:.85})
    changed()
    return true
  }
  function cycle(){
    const available=weapons.filter(w=>!w.capacity||save.ammo[w.id])
    if(available.length===1){
      notify({text:'무기점에서 장비를 구입하세요',sound:'menu'})
      return false
    }
    return equip(available[(available.findIndex(w=>w.id===save.weapon)+1)%available.length].id)
  }
  function buy(id){
    const w=spec(id)
    if(!w?.capacity||save.ammo[id])return false
    save.ammo[id]={clip:w.capacity,reserve:w.capacity*2}
    return equip(id,true)
  }
  function refill(id=save.weapon){
    const w=spec(id),item=save.ammo[id]
    if(!w?.capacity||!item||item.reserve>=w.capacity*8)return false
    item.reserve=Math.min(w.capacity*8,item.reserve+w.capacity*2)
    changed()
    return true
  }
  function reload(){
    const weapon=spec(save.weapon),item=save.ammo[save.weapon]
    if(!canAttack()||clip||swing||!item||item.clip>=weapon.capacity)return false
    if(!item.reserve){
      if(empty<=0)notify({text:'예비 탄약이 없습니다',sound:'empty'})
      empty=1
      return false
    }
    const count=Math.min(weapon.capacity-item.clip,item.reserve)
    const duration=weapon.id==='shotgun'?weapon.reload*count/weapon.capacity:weapon.reload
    clip={weapon,item,left:duration,duration,count,moved:0}
    sounded('reload')
    return true
  }
  function load(dt){
    const stage=clip
    stage.left=Math.max(0,stage.left-dt)
    const fraction=1-stage.left/stage.duration
    const target=stage.weapon.id==='shotgun'?Math.floor(fraction*stage.count+.00001):stage.left>0?0:stage.count
    const n=target-stage.moved
    if(n>0){
      stage.item.clip+=n
      stage.item.reserve-=n
      stage.moved=target
      changed()
    }
    if(!stage.left)clip=null
  }
  function hit(entity,value,point,melee=false,stealth=false){
    const car=!!entity.kind
    const hp=entity.hp??100
    if(car){
      if(entity.wreck)return
      vehicles.damageCar(entity,melee?7:value*.61)
      life.crime?.(entity.kind==='patrol'?3:1,game.p)
    }else{
      if(!alive(entity))return
      life.hurtNPC(entity,stealth?hp:Math.round(value),game.p)
    }
    const lost=hp-entity.hp
    if(!(lost>0))return
    const fallen=entity.hp<=0
    emit('hit',{x:point.x,y:point.y,z:point.z,lost,points:entity.rangeTarget&&entity.points,fallen,stealth,car,combo:melee?combo:0},.62)
    sounded(melee?'punchHit':car?'ricochet':'bulletHit')
    if(melee)shake(combo===3?.22:.11)
  }
  function startSwing(origin){
    const w=weapons[0]
    focus=aimAt(game,origin,w,false,focus?.target)
    combo=comboDelay>0?combo%3+1:1
    const span=combo===3?.51:w.interval
    swing={t:0,span,yaw:focus?.yaw??game.p.yaw}
    wait=span
    active=span
    comboDelay=span+.62
    sounded('punch')
  }
  function punch(){
    const p=game.p,origin=shoulder(p)
    const w=weapons[0]
    focus=aimAt(game,origin,w,false,focus?.target)
    const target=focus?.target
    if(target)swing.yaw=focus.yaw
    emit('swing',{...origin,yaw:swing.yaw,combo},.145)
    if(!target)return
    const point=trace(game,origin,focus.yaw,focus.slope,w.range)
    if(point.entity!==target)return
    const sneak=target.role==='gang'&&!target.alerted&&(p.crouch||life.sneaking)&&behind(target,p)
    hit(target,[0,w.damage,28,46][combo],point,true,sneak)
  }
  function fire(w,origin,aim){
    const p=game.p,item=save.ammo[w.id]
    if(!item.clip){
      if(item.reserve)reload()
      else if(empty<=0){
        empty=1.15
        notify({text:'탄약 소진 · 맨손으로 싸우거나 무기를 바꾸세요',tone:'alert',sound:'empty'})
      }
      return
    }
    item.clip--
    wait=w.interval
    active=Math.min(.22,w.interval)
    armedTime=.74
    changed()
    const yaw=focus?.yaw??p.yaw
    const slope=focus?.slope??fireSlope(game)
    const tip=muzzle(origin,yaw,w.muzzle)
    const heat=pose.recoil
    const moving=clamp(Math.abs(p.speed||0)/6)
    const scatter=(w.id==='silver'&&!aim?.045:w.spread)*(aim?.5:1)*(p.crouch?.76:1)*(1+moving*.42)
    const bloom=(w.id==='smg'?.066:.038)*(aim?.52:1)*(p.crouch?.68:1)
    const kick=(rng()-.5)*2*bloom*heat
    pose.recoil=clamp(heat+w.kick)
    shake(w.kick*(aim?.17:.27))
    sounded(w.id)
    life.society?.noise(p,w.noise,true)
    emit('flash',{...tip,yaw,gun:w.id},.85)
    const hits=new Map()
    for(let i=0;i<(w.pellets||1);i++){
      const fan=w.pellets?(i-3)/3:(rng()-.5)*2
      const direction=yaw+scatter*fan+kick
      const rise=slope+heat*bloom*.25+(rng()-.5)*scatter*.52
      const point=trace(game,origin,direction,rise,w.range)
      const {x,y,z,entity}=point
      emit('tracer',{x,y,z,tip,hit:entity?.rangeTarget?'wall':point.kind,scatter:!!w.pellets},.33)
      if(!entity)continue
      const scale=w.pellets?1-clamp((point.dist-5)/w.range)*.53:1
      let info=hits.get(entity)
      if(!info){info={point,amount:0};hits.set(entity,info)}
      info.amount+=w.damage*scale
    }
    for(const [entity,h] of hits)hit(entity,h.amount,h.point)
  }
  function enemyAttack(npc,weaponId='pistol',amount){
    const w=spec(weaponId)
    const p=game.p
    if(!w||life.room||life.hidden||save.hp<=0||npc.hp<=0||npc.active===false)return false
    const d=distance(npc,p)
    if(d>w.range+(p.onFoot?0:2.45))return false
    const origin=shoulder(npc),end=chest(p)
    const yaw=Math.atan2(end.x-origin.x,origin.z-end.z)
    const run=clamp(Math.abs(p.speed||0)/11)
    const scatter=w.capacity?(run*.052+(npc.role==='swat'?.018:.037)):0
    const slope=(end.y-origin.y)/Math.max(.01,d)
    const point=trace(game,origin,yaw+(rng()-.5)*2*scatter,slope,w.range,true)
    if(w.capacity){
      const tip=muzzle(origin,yaw,w.muzzle)
      emit('flash',{...tip,yaw,gun:w.id,enemy:true},.58)
      emit('tracer',{tip,x:point.x,y:point.y,z:point.z,hit:point.kind,enemy:true},.33)
      sounded('enemyShot')
      life.society?.noise(npc,w.noise,false)
    }else{
      emit('swing',{...origin,yaw,combo:1,enemy:true},.145)
      sounded('punch')
    }
    const power=amount??w.enemy
    if(point.kind==='player'){
      if(p.rollTime>.105&&p.rollTime<.485)return false
      damage(power,npc)
      if(!w.capacity)sounded('punchHit')
      return true
    }
    if(point.kind==='car'){
      vehicles.damageCar(point.entity,power*.66,npc)
      sounded('ricochet')
      if(point.entity===p){
        if(p.kind==='bike'||p.kind==='boat')damage(power*.75,npc)
        return true
      }
    }
    return false
  }
  function tick(dt,input={}){
    for(let i=effects.length-1;i>=0;i--){
      const a=effects[i]
      a.age+=dt
      if(a.age>=a.life)effects.splice(i,1)
    }
    hitDelay-=dt
    if(saveDelay>0){
      saveDelay=Math.max(0,saveDelay-dt)
      if(!saveDelay&&save.hp>0)game.career.persist?.()
    }
    vehicles.tick(dt)
    const p=game.p
    wait=Math.max(0,wait-dt)
    if(!canAttack()){
      endAction()
      if(p.onFoot)p.combatPose=null
      return
    }
    p.combatPose=pose
    empty=Math.max(0,empty-dt)
    armedTime=Math.max(0,armedTime-dt)
    active=Math.max(0,active-dt)
    comboDelay=Math.max(0,comboDelay-dt)
    pose.recoil=Math.max(0,pose.recoil-dt*2.19)
    const wantsPunch=input.melee||(input.fire&&save.weapon==='fists')
    if(clip){
      load(dt)
      if(wantsPunch||(input.fire&&clip?.weapon.id==='shotgun'&&clip.moved))clip=null
    }
    if(swing){
      const t=swing.t
      swing.t+=dt
      if(t<swing.span*.36&&swing.t>=swing.span*.36)punch()
      if(swing.t>=swing.span)swing=null
    }
    const w=spec(save.weapon)
    const origin=shoulder(p)
    const aiming=!!input.aim
    if(!swing){
      focus=aimAt(game,origin,wantsPunch?weapons[0]:w,aiming,focus?.target)
      if(!wait&&!clip){
        if(wantsPunch)startSwing(origin)
        else if(input.fire)fire(w,origin,aiming)
      }
    }
    pose.scope=aiming&&w.id==='silver'&&!swing&&!clip
    pose.aim=!swing&&!clip&&(aiming||armedTime>0)
    pose.weapon=swing?'fists':save.weapon
    pose.swing=swing?swing.t/swing.span:0
    pose.combo=combo||1
    pose.yaw=swing?.yaw??focus?.yaw??p.yaw
    pose.reload=clip?1-clip.left/clip.duration:0
    if(pose.aim||swing)p.faceYaw=pose.yaw
  }
  return {
    tick,equip,cycle,reload,buy,refill,damage,enemyAttack,reset,effects,
    impact:vehicles.impact,repair:vehicles.repair,extinguish:vehicles.extinguish,damageCar:vehicles.damageCar,
    get reloadTime(){return clip?.left||0},
    get reloadProgress(){return clip?1-clip.left/clip.duration:0},
    get aim(){return pose.aim},
    get attack(){return swing?Math.sin(Math.PI*pose.swing):clamp(active/.155)},
    get recoil(){return pose.recoil},
    get target(){return focus?.target??null}
  }
}
