import {kitFor} from '../tuning.js'
import {clamp,distance} from '../world.js'
import {floorAt,alive,clearBlast} from './trace.js'

function engine(car){
  const d=car.kind==='bike'?.3:1.36
  return {x:car.x+d*Math.sin(car.yaw),y:floorAt(car)+.84,z:car.z-d*Math.cos(car.yaw)}
}

export function vehicleDamage(game,notify,emit,damage,shake){
  const {life}=game
  const fault=new WeakMap()
  let burnDelay=0

  function repair(car){
    if(!car)return false
    Object.assign(car,{hp:100,burning:0,wreck:false})
    delete car.wreckAt
    fault.delete(car)
    return true
  }
  function extinguish(car){
    if(!car?.burning||car.wreck)return false
    car.burning=0
    car.hp=16
    emit('steam',engine(car),1.3)
    fault.delete(car)
    return true
  }
  function damageCar(car,amount,source=game.p){
    if(!car||car.wreck||!(amount>0))return 0
    if(car.burning){
      car.burning=Math.max(.05,car.burning-Math.min(.54,amount*.016))
      return 0
    }
    const lost=Math.min(car.hp??100,Math.max(1,Math.round(amount*kitFor(car).damage)))
    car.hp=(car.hp??100)-lost
    if(car.hp<=0){
      car.hp=0
      car.burning=6.5
      fault.set(car,source===game.p)
      life.emergency?.('fire',car)
      if(distance(game.p,car)<35){
        const text=car===game.p?'불이 났어요! 속도를 줄이고 차에서 내리세요':'차량 화재! 폭발에 주의하세요'
        notify({text,tone:'alert',sound:'fireStart',duration:2.1})
      }
    }
    return lost
  }
  function impact(car,force,other){
    if(!car||car.onFoot||car.wreck||force<=7)return
    const amount=(force-7)*.89
    const source=car===game.p||other===game.p?game.p:car
    const lost=damageCar(car,amount,source)
    if(other?.kind){
      damageCar(other,amount*1.08,source)
      if(other!==game.p&&other.speed&&Math.abs(other.speed)>1)other.speed*=.48
    }
    if(force>23&&car===game.p)damage((force-22)*(car.kind==='bike'?1.28:.39),other)
    if(lost>0){
      const event=engine(car)
      if(other?.kind){
        event.x+=(other.x-event.x)*.35
        event.z+=(other.z-event.z)*.35
      }
      emit('impact',{...event,amount:lost,metal:true},.47)
    }
  }
  function explode(car){
    const player=game.p
    const playerCaused=fault.get(car)===true
    fault.delete(car)
    Object.assign(car,{hp:0,burning:0,wreck:true,wreckAt:game.time,speed:0,steer:0,slip:0,boost:false,drifting:false,lights:false,brake:false})
    const center={x:car.x,y:floorAt(car)+1,z:car.z}
    emit('blast',center,3.25)
    const gap=distance(player,center)
    if(gap<68&&!life.room){
      notify({sound:'blast'})
      shake(clamp(1.2-gap*.034,.1,1))
    }
    life.society?.noise(center,65,playerCaused)
    const power=v=>clamp(1-distance(v,center)/9)
    if(!life.room&&gap<9&&clearBlast(game,center,player)){
      const push=power(player)
      if(car===player){
        damage(190,center)
      }else if(player.onFoot){
        damage(126*push,center)
        if(!player.swim&&gap>.001){
          const speed=push*1.85/gap
          const step={x:player.x+(player.x-car.x)*speed,z:player.z+(player.z-car.z)*speed}
          if(!game.field.collides(step,.45)&&clearBlast(game,center,step))Object.assign(player,step)
          player.vy=Math.max(player.vy||0,push*5.2)
        }
      }else{
        damage(30*push,center)
        player.speed*=1-push*.6
        player.slip=(player.slip||0)+(Math.sin(player.yaw)*(player.z-car.z)+Math.cos(player.yaw)*(player.x-car.x)>0?1:-1)*push*.42
      }
    }
    for(const npc of life.people){
      const amount=power(npc)
      if(!amount||!alive(npc)||!clearBlast(game,center,npc))continue
      life.hurtNPC(npc,Math.ceil(128*amount),playerCaused?player:center)
    }
    for(const other of game.cars){
      if(other===car||!other.active||other.wreck||distance(other,center)>9||!clearBlast(game,center,other))continue
      const strength=power(other)
      damageCar(other,145*strength,playerCaused?player:center)
      if(other.burning)other.burning=Math.min(other.burning,1.15)
    }
    life.onBlast?.(car)
  }
  function tick(dt){
    burnDelay=Math.max(0,burnDelay-dt)
    for(const car of game.cars){
      if(!car.active||!car.burning||car.wreck)continue
      car.burning-=dt
      if(car.burning<=0){explode(car);continue}
      if(car===game.p)car.speed*=Math.exp(-dt*2.5)
      if(!life.room&&!burnDelay&&game.p.onFoot&&distance(game.p,car)<2.5){
        burnDelay=.47
        damage(5,car)
      }
    }
  }
  return {repair,extinguish,damageCar,impact,tick}
}
