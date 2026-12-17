import {PerspectiveCamera} from 'three'
import {createCombat} from '../action/index.js'
import {spec} from '../action/weapons.js'
import {followCamera} from '../camera.js'
import {listPanel,row} from '../life/shop.js'
import {clamp} from '../world.js'
import {courses,initRange,medals} from './state.js'
import {drawRange,controls} from './hud.js'

const walls=[{x:0,z:-46,w:20,d:.6,h:7},...[-10,10].map(x=>({x,z:-18,w:.4,d:56,h:7}))]
export const divider={x:0,z:-5.55,w:3.4,h:2.55,d:4.9}
const practice=[[0,8],[-2.7,11],[2,16],[-.9,26],[4.7,18],[-5,24],[5.1,36],[-.8,42]]
const activeTarget=n=>n.hp>0
const accuracy=a=>Math.round(a.successful*100/Math.max(1,a.shots))

function launch(a,targets){
  function disc(x,meters,speed=0){
    targets.push({rangeTarget:true,hp:100,x,z:-meters,speed,centerY:1.29,radius:meters>30?1.1:.86})
  }
  targets.length=0
  const i=a.hits
  if(a.course===0)disc(...practice[i])
  else if(a.course===1){
    const side=i%2?1:-1
    disc(side*(i%4<2?5.4:3.8),[14,18,11,25,16,32,23][i%7],-side*(2.6+i*.27))
  }else{
    const side=i%4?1:-1
    disc(side*2.5,10+i*.5)
    disc(side*5.75,14+i*.5)
  }
}

export function createRange(game,notify){
  const {life,career}=game,s=career.save,history=s.range??initRange(s,s)
  const active=()=>life.activity?.type==='range'
  const targets=[],pointers=new Map()
  const camera=new PerspectiveCamera(54,16/9,.035,82)
  const arena={time:0,camera,cars:[],solids:walls,traffic:{heat:0},
    life:{people:targets,settings:life.settings,hurtNPC:hit},career:{save:{hp:100,armor:0,ammo:{},weapon:'pistol'}}}
  const loan=arena.career.save
  const combat=arena.life.combat=createCombat(arena,event=>{
    if(event.sound===loan.weapon)life.activity.shots++
    if(event.sound)notify({sound:event.sound})
  })
  let follow,tap=false
  function hit(target){
    const a=life.activity
    if(!active()||a.phase!=='play'||!activeTarget(target))return
    target.hp=0
    target.hitAt=a.time
    a.hits++
    if(a.lastHit!==a.shots)a.successful++
    a.lastHit=a.shots
    a.streak++
    a.longest=Math.max(a.longest,a.streak)
    target.points=100+Math.min(5,a.streak-1)*10
    a.score+=target.points
    if(!targets.some(activeTarget))a.gap=.38
  }
  function open(){
    if(life.room?.place.id!=='arms'||life.activity)return
    if(game.traffic.heat||game.taxi.current||career.active||life.story.running||life.story.job||life.league.active||life.events.active||life.side.active||life.vault.active||life.cab.active){
      return life.say('진행 중인 일을 마치고 돌아오세요')
    }
    const items=courses.map((c,i)=>{
      const medal=history.medals[i]
      const prize=medal?medals[medal]+' · '+history.scores[i]+'점':'첫 메달 $'+c.prize
      return {gun:c.gun,...row(c.name+'   ·   '+spec(c.gun).name,()=>start(i),prize,
        c.seconds+'초 · '+c.size+'개 중 '+c.bronze+'개 명중   '+c.hint,c.gun)}
    })
    items.push(row('무기점으로 돌아가기',life.close))
    life.open(listPanel('하버 사격장','총과 탄약은 무료 대여   ·   개인 장비와 탄약은 보관해 드려요.',items))
  }
  function release(id,buttons,type){
    if(id===undefined){pointers.clear();tap=false;return}
    const pt=pointers.get(id)
    if(type==='lostpointercapture'&&pt?.mouse&&buttons===2){
      pt.aim=true;pt.fire=false
    }else pointers.delete(id)
  }
  function start(course){
    life.close()
    release()
    life.onPanel?.(true)
    const c=courses[course],w=spec(c.gun)
    const a=life.activity={type:'range',course,time:0,phase:'ready',remaining:c.seconds,gap:0,
      hits:0,shots:0,successful:0,lastHit:0,streak:0,longest:0,score:0,accuracy:0}
    arena.p={onFoot:true,x:course===2?-3.65:0,z:0,yaw:0,faceYaw:0,speed:0,vy:0,height:0}
    arena.view={snap:true,orbit:0,tilt:0,shake:0}
    arena.solids=course===2?[...walls,divider]:walls
    arena.time=0
    follow=followCamera(camera,{cameraRoom:(_p,_yaw,dist)=>dist})
    loan.outfit=s.outfit
    loan.weapon=c.gun
    loan.ammo={[c.gun]:{clip:course?w.capacity:4,reserve:w.capacity*8}}
    combat.reset()
    launch(a,targets)
    combat.tick(0)
    follow.step(1/60,arena.p,[],arena.view)
    notify({sound:'menu'})
  }
  function stop(){
    life.activity=null
    release()
    life.onPanel?.(false)
    notify({sound:'menu'})
  }
  function finish(a){
    const i=a.course,c=courses[i]
    a.phase='result'
    release()
    const complete=a.hits===c.size
    const gold=complete&&c.seconds-a.remaining<=c.gold&&a.accuracy>=c.accuracy
    a.medal=gold?3:complete?2:a.hits>=c.bronze?1:0
    a.bonus=complete?Math.floor(a.remaining*8)+a.accuracy*2:0
    a.score+=a.bonus
    a.prize=a.medal&&!history.medals[i]?c.prize:0
    a.record=history.scores[i]<a.score
    history.attempts++
    history.scores[i]=Math.max(history.scores[i],a.score)
    history.medals[i]=Math.max(history.medals[i],a.medal)
    if(a.prize)life.money.earn(a.prize,'하버 사격장 첫 메달',1)
    else{
      career.persist()
      notify({sound:a.medal?'win':'lose'})
    }
  }
  function key(k){
    if(!active())return
    const a=life.activity
    if(k==='Escape'){stop();return}
    if(k==='KeyQ'){stop();open();return}
    if(a.phase==='result'){
      if(k==='Enter'||k==='KeyE'||k==='Space')start(a.course)
      return
    }
    if(k==='KeyR'&&a.phase==='play')combat.reload()
    if(k==='KeyC')arena.p.crouch=!arena.p.crouch
  }
  function pointer(x,y,w,h,down,id,button=0,type='mouse'){
    if(!active()||!down)return
    const a=life.activity
    const zone=controls(w,h,a.phase,life.settings.touch).find(b=>x>=b.x&&y>=b.y&&x<=b.x+b.w&&y<=b.y+b.h)
    if(zone&&!['fire','move'].includes(zone.key))return key(zone.key)
    if(a.phase==='result')return
    const mouse=type==='mouse',move=zone?.key==='move',fire=zone?.key==='fire'||(mouse&&button===0)
    pointers.set(id,{x,y,fire,mouse,move,turn:0,gas:0,aim:!move&&(!mouse||button===2)})
    if(fire)tap=true
  }
  function drag(x,y,w,h,id,buttons){
    const pt=pointers.get(id)
    if(!pt||!active())return
    if(pt.move){
      pt.turn=clamp((x-pt.x)/42,-1,1);pt.gas=clamp((pt.y-y)/42,-1,1)
      return
    }
    if(pt.mouse&&buttons!==undefined){
      if(buttons&1&&!pt.fire)tap=true
      pt.fire=!!(buttons&1);pt.aim=!!(buttons&2)
    }
    const k=(life.settings.sensitivity||1)*(pt.aim?.72:1)
    arena.p.yaw+=(x-pt.x)/Math.min(925,w)*3.9*k
    arena.view.tilt=clamp(arena.view.tilt-(y-pt.y)/Math.min(860,h)*k,-.32,.23)
    pt.x=x;pt.y=y
  }
  function tick(dt,input={}){
    if(!active())return
    const a=life.activity,c=courses[a.course],p=arena.p,view=arena.view
    a.time+=dt;arena.time=a.time
    if(a.phase==='result')return
    const cmd={turn:input.turn||0,gas:input.gas||0,boost:input.boost,look:input.look,aim:input.aim,fire:input.fire||tap}
    tap=false
    for(const ptr of pointers.values()){
      cmd.fire||=ptr.fire;cmd.aim||=ptr.aim
      if(ptr.move){cmd.turn=ptr.turn;cmd.gas=ptr.gas}
    }
    if(a.phase==='ready'&&a.time>=1.5){a.phase='play';notify({sound:'station'})}
    if(a.phase!=='play')cmd.fire=false
    else{
      a.remaining=Math.max(0,a.remaining-dt)
      if(!a.remaining)cmd.fire=false
      if(a.gap>0){
        a.gap=Math.max(0,a.gap-dt)
        if(!a.gap&&a.remaining&&a.hits<c.size)launch(a,targets)
      }
      for(const t of targets)if(t.speed&&t.hp){
        t.x+=dt*t.speed
        if(Math.abs(t.x)>6.2){t.x=clamp(t.x,-6.2,6.2);t.speed=-t.speed}
      }
    }
    view.padLook=!!input.pitch||!!input.look
    view.looking=pointers.size>0
    view.tilt=clamp(view.tilt+(input.pitch||0)*dt,-.32,.23)
    game.walk(dt,p,cmd)
    p.x=clamp(p.x,-5.15,5.15)
    p.z=clamp(p.z,-1.7,1.5)
    p.yaw=clamp(p.yaw,-1.18,1.18)
    combat.tick(dt,cmd)
    if(a.lastHit!==a.shots)a.streak=0
    a.accuracy=accuracy(a)
    if(life.settings.shake===false)view.shake=0
    follow.step(dt,p,[],view)
    view.shake=0;view.snap=false
    const ammo=loan.ammo[loan.weapon]
    if(!a.gap&&(!a.remaining||a.hits===c.size||!ammo.clip&&!ammo.reserve))finish(a)
  }
  function describe(){
    if(!active())return null
    const p=arena.p,a=life.activity
    return {...a,gun:loan.weapon,...loan.ammo[loan.weapon],reloading:combat.reloadTime,aim:combat.aim,
      x:p.x,z:p.z,yaw:p.yaw,pitch:arena.view.tilt,crouch:!!p.crouch,
      targets:targets.filter(activeTarget).map(t=>({x:t.x,z:t.z,v:t.speed,locked:combat.target===t}))}
  }
  return {open,key,tick,pointer,drag,release,describe,arena,get active(){return active()},
    camera:()=>follow.apply(arena.p,arena.view),
    draw:(ctx,w,h)=>drawRange(ctx,w,h,life.activity,arena,history,life.settings)}
}
