import {angleDelta,clamp,distance} from '../world.js'
import {alive,chest,clearBlast} from '../action/trace.js'
import {marks} from './chapters.js'

export const nearby=(p,at,r=2.55)=>!!at&&distance(p,at)<r
const toward=(p,target)=>Math.atan2(target.x-p.x,p.z-target.z)

export function spawnCase(game,story,index,attempt){
  const {life}=game
  const {chapter}=story
  for(const [i,post] of chapter.guards.entries()){
    const guard=life.society.spawn('gang',post.x,post.z,{
      ...post,watch:true,tag:'negative',name:'베넷의 경비원',job:'항만 경비',skin:16+i%2
    })
    story.guards.push(guard)
  }
  if(index===1){
    story.correct=(game.career.save.day+attempt*2)%3
    for(const [i,m] of marks.entries()){
      const person=life.society.spawn('civilian',m.x,m.z,{
        name:'우산을 쓴 행인',job:'산책 중',protected:true,skin:[7,12,9][i],tag:'negative',yaw:Math.PI,
        umbrella:false,route:null
      })
      story.contacts.push(person)
    }
  }
  if(index===2){
    const speaker=chapter.finish
    story.reporter=life.society.spawn('civilian',speaker.x,speaker.z,{
      name:'소라',job:'사진기자',protected:true,skin:5,tag:'negative',yaw:Math.PI,umbrella:false
    })
  }
}

export function ringAlarm(game,c,notify){
  if(c.alarm)return
  c.alarm=true
  c.quiet=false
  c.exposure=1
  if(c.phase==='switch')c.phase='case'
  if(c.lock&&c.lock.kind!=='focus')c.lock=null
  game.life.society.noise(game.p,52,true,0)
  notify({text:'경보 발령  ·  경비가 몰려옵니다',sound:'siren',tone:'alert'})
}

export function sense(game,c,dt,notify){
  const {life,p}=game
  const {scanner}=c.chapter
  let caught=false
  if(scanner&&!c.cut&&!c.alarm&&c.phase!=='finish'){
    const a=c.beam=scanner.yaw+Math.sin(c.elapsed*1.33)*.78
    const inside=distance(p,scanner)<scanner.span&&Math.abs(angleDelta(a,toward(scanner,p)))<.245&&clearBlast(game,scanner,p)
    c.exposure=clamp(c.exposure+dt*(inside?(p.crouch?.74:1.86):-1.2))
    caught=c.exposure>=1
  }
  let watch=c.exposure
  for(const guard of c.guards){
    if(!alive(guard))continue
    watch=Math.max(watch,guard.suspicion||0)
    if(guard.alerted)caught=true
  }
  c.watch=watch
  if(caught||life.shot||game.traffic.heat)ringAlarm(game,c,notify)
}

export function divert(c){
  c.cut=true
  c.exposure=0
  for(const [i,n] of c.guards.entries()){
    if(c.index===0)n.anchor.yaw=i===0?-Math.PI*.5:Math.PI*.5
    else n.anchor={x:-551+i*3,z:-239-i*4,yaw:-Math.PI*.5}
  }
}

export function beginLock(c,kind,at){
  c.lock={at,kind,green:false,position:0,elapsed:0,cooldown:.27,misses:0,hits:0,total:kind==='focus'?1:2}
}
export function updateLock(c,p,dt){
  const lock=c.lock
  if(!lock)return
  if(!nearby(p,lock.at,3.2)){c.lock=null;return}
  lock.elapsed+=dt
  lock.cooldown=Math.max(0,lock.cooldown-dt)
  const phase=lock.elapsed*(lock.kind==='focus'?1.29:1.1)
  lock.position=1-Math.abs(phase%2-1)
  lock.green=lock.cooldown<=0&&Math.abs(lock.position-.5)<.178
}

function leadStep(c,game,dt){
  const {p}=game
  const w=c.witness,trail=c.trail
  // The witness takes the outside shoulder so the trailing camera can see both people.
  if(!c.lastStep||distance(c.lastStep,p)>.45){
    const yaw=c.lastStep?toward(c.lastStep,p):p.faceYaw
    const beside={x:p.x-1.16*Math.cos(yaw),z:p.z-1.16*Math.sin(yaw)}
    c.lastStep={x:p.x,z:p.z}
    trail.push(game.field.collides(beside,.56)?c.lastStep:beside)
  }
  while(trail.length>1&&distance(w,trail[0])<.43)trail.shift()
  const target=trail[0],gap=distance(p,w)
  let speed=0
  if(gap>1.55||trail.length>4||trail.length>1&&Math.abs(p.speed)<.4){
    const yaw=toward(w,target)
    const step=Math.min(distance(w,target),dt*(gap>7?6.5:gap>4?5.1:3.6))
    const x=w.x+step*Math.sin(yaw),z=w.z-step*Math.cos(yaw)
    if(!game.field.collides({x,z},.29)){
      w.x=x;w.z=z;w.yaw=yaw
      speed=step/dt
    }else{
      const another=trail.findIndex(a=>!game.field.collides(a,.36)&&distance(w,a)<1.1)
      if(another>0)trail.splice(0,another)
      else if(!game.field.collides({x,z:w.z},.27))w.x=x
      else if(!game.field.collides({x:w.x,z},.27))w.z=z
    }
  }
  w.speed=speed
  w.activity=speed>0?'따라가는 중':'대기 중'
  c.separation=gap
  c.pressure=c.guards.some(n=>alive(n)&&n.alerted&&nearby(w,n,6.8)&&clearBlast(game,chest(n),w))
  c.danger=clamp(c.danger+dt*(c.pressure?.095:gap>23?.076:-.135))
}

export function follow(c,game,dt){
  if(!c.witness)return
  leadStep(c,game,dt)
  if(!c.guards.some(alive))c.pressure=false
}

export function project(c,dt){
  const at=c.chapter.case
  c.blocked=c.guards.some(n=>alive(n)&&nearby(n,at,4.7))
  if(c.blocked||c.focus)return
  c.screenTime=Math.min(14,c.screenTime+dt)
  if(c.screenTime>=5.5&&!c.focused)c.focus=true
  if(c.screenTime>=14)c.phase='finish'
}
