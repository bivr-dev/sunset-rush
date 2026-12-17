import {angleDelta,clamp,distance,XS,ZS} from '../world.js'
import {streetGuide} from '../traffic/navigation.js'
import {clearBlast,floorAt} from '../action/trace.js'

const isFire=unit=>unit.kind==='firetruck'
const needed=job=>job?.pt?.active!==false&&(job?.type==='fire'?job.pt.burning>0:job?.pt?.dead)
const approach=(to,from)=>Math.atan2(to.x-from.x,from.z-to.z)

export function responseVehicle(game,id,kind){
  const car={id,kind,locked:true,active:false,x:0,z:0,yaw:0,speed:0,steer:0,hp:100,brake:false,lights:false}
  if(game.addPark)game.addPark(car)
  else{
    game.cars.push(car)
    game.parking?.push(car)
  }
  return car
}

function origin(map,game,target){
  let best=Infinity,start=null
  function trySpot(x,z){
    if(!map.inside(x,z)||!map.clear({x,z},x,z,2.2))return
    const d=Math.hypot(x-target.x,z-target.z)
    if(d<32||d>78||Math.hypot(x-game.p.x,z-game.p.z)<25)return
    if(game.cars.some(c=>c.active&&Math.hypot(c.x-x,c.z-z)<7.5))return
    let penalty=Math.abs(d-43)
    if(game.p.onFoot){
      const dx=game.p.x-target.x,dz=game.p.z-target.z
      const forward=((x-target.x)*dx+(z-target.z)*dz)/d
      const side=((x-target.x)*dz-(z-target.z)*dx)/d
      if(forward>1.5&&forward<d&&Math.abs(side)<4.2)penalty+=34
    }
    if(!map.clear({x,z},target.x,target.z,1.6))penalty+=52
    if(penalty>=best)return
    best=penalty
    start={x,z,yaw:approach(target,{x,z})}
  }
  for(const direction of [-1,1]){
    for(const lane of [2.5,7.5]){
      for(const x of XS){
        if(Math.abs(target.x-x)>76)continue
        for(const step of [43,29,54])trySpot(x+lane*direction,clamp(target.z+direction*step,ZS[0],ZS.at(-1)))
      }
      for(const z of ZS){
        if(Math.abs(target.z-z)>76)continue
        for(const step of [43,29,54])trySpot(clamp(target.x-direction*step,XS[0],XS.at(-1)),z+direction*lane)
      }
    }
  }
  return start
}

function navigate(unit,dest,dt,game,map,stop){
  const d=distance(unit,dest)
  const goal=map.clear(unit,dest.x,dest.z,1.8)?dest:map.via(unit,dest,game.time)
  let turn=angleDelta(unit.yaw,approach(goal,unit))
  let pace=Math.min(18/(1+Math.abs(turn)*1.16),Math.sqrt(34*Math.max(0,d-stop)))
  const fx=Math.sin(unit.yaw),fz=-Math.cos(unit.yaw)
  function steerClear(car){
    const dx=car.x-unit.x,dz=car.z-unit.z
    const along=dx*fx+dz*fz,side=dz*fx-dx*fz
    if(along<0||along>11||Math.abs(side)>2.5)return
    const steer=side<0?1:-1
    const dodge=Math.atan2(3.45-Math.abs(side),along)
    if(Math.abs(turn)<dodge)turn=steer*dodge
    if(along<5.4)pace=Math.min(pace,4)
  }
  if(game.p.onFoot)steerClear(game.p)
  for(const car of game.cars)if(car.active&&car!==unit&&car!==dest)steerClear(car)
  unit.yaw+=clamp(turn,-dt*2.7,dt*2.7)
  unit.steer=clamp(turn*2,-1,1)
  unit.brake=pace+.25<unit.speed
  unit.speed+=clamp(pace-unit.speed,-17*dt,9.4*dt)
  const step=clamp(unit.speed*dt,0,Math.max(0,d-stop))
  const x=unit.x+Math.sin(unit.yaw)*step,z=unit.z-Math.cos(unit.yaw)*step
  if(map.inside(x,z)&&map.clear(unit,x,z,1.73)){
    unit.x=x;unit.z=z
  }else unit.speed=0
}

export function createDispatch(game,notify,map){
  const {life}=game
  const units=['firetruck','ambulance','firetruck','ambulance'].map((kind,i)=>responseVehicle(game,'rescue-'+i,kind))
  const jobs=[]
  const guides=new WeakMap()
  let siren=0,check=0
  function dispatch(type,pt){
    if(!pt||(type!=='medic'&&type!=='fire')||jobs.some(j=>j.pt===pt)||units.some(u=>u.job?.pt===pt))return false
    jobs.push({type,pt})
    check=0
    return true
  }
  function send(){
    for(let i=0;i<jobs.length;){
      const job=jobs[i]
      if(!needed(job)){jobs.splice(i,1);continue}
      const unit=units.find(u=>!u.active&&isFire(u)===(job.type==='fire'))
      const start=unit&&origin(map,game,job.pt)
      if(!start){i++;continue}
      jobs.splice(i,1)
      Object.assign(unit,start,{job,start,active:true,lights:true,brake:false,stage:'enroute',
        hp:100,wreck:false,burning:0,steer:0,elapsed:0,speed:13,crew:0,hold:0,working:false})
    }
  }
  function stage(unit,next){
    unit.stage=next
    unit.elapsed=0
    unit.speed=unit.steer=0
    unit.brake=next==='treat'
    if(next==='leave'){
      unit.working=false
      unit.lights=false
      unit.job=null
    }
  }
  function retire(unit){
    unit.active=unit.lights=unit.working=false
    unit.job=null
    unit.crew=0
    unit.wreck=false
    unit.burning=0
    unit.stage='idle'
  }
  function step(unit,dt){
    if(!unit.active)return
    unit.elapsed+=dt
    const range=distance(unit,game.p)
    if(unit.wreck||unit.burning){
      unit.lights=unit.working=false
      unit.speed=unit.crew=0
      if(unit.job){
        const job=unit.job
        unit.job=null
        unit.elapsed=0
        if(needed(job))dispatch(job.type,job.pt)
      }
      if(unit.wreck&&unit.elapsed>12&&range>66)retire(unit)
      return
    }
    if(!guides.has(unit))guides.set(unit,streetGuide(XS,ZS,game.solids||[]))
    const guide=guides.get(unit)
    if(unit.stage==='leave'){
      unit.crew=clamp(unit.crew-dt*1.5)
      if(unit.crew>0)return
      navigate(unit,unit.start,dt,game,guide,2.5)
      if(unit.elapsed>14||distance(unit,unit.start)<4||range>92)retire(unit)
      return
    }
    const job=unit.job
    const target=job.pt
    if(!needed(job)){stage(unit,'leave');return}
    const fire=isFire(unit)
    const gap=distance(unit,target)
    const sight=()=>clearBlast(game,{x:unit.x,y:floorAt(unit)+1.44,z:unit.z},target)
    if(unit.stage==='enroute'){
      if(unit.elapsed>19){stage(unit,'leave');return}
      if(range<64&&siren<=0){siren=1.62;notify({sound:'siren'})}
      const stop=fire?7.1:4.3
      navigate(unit,target,dt,game,guide,stop)
      if((gap<stop+.7||gap<stop+3&&unit.speed<1)&&sight())stage(unit,'treat')
      return
    }
    if(gap>(fire?12.6:9.5)||!sight()){stage(unit,'enroute');unit.working=false;unit.crew=0;return}
    unit.crew=clamp(unit.elapsed/(fire?.54:1.46))
    if(unit.crew>=1&&!unit.working){
      unit.working=true
      if(fire&&range<48)notify({sound:'spray'})
    }
    if(unit.elapsed<(fire?2.86:4.18))return
    const rescued=fire?life.combat.extinguish(target):life.society.rescue(target)
    if(rescued&&range<42)notify({text:fire?'소방대가 불을 껐습니다':'구급대가 시민을 구조했습니다',duration:1.6})
    stage(unit,'leave')
  }
  function tick(dt){
    check-=dt
    siren-=dt
    if(jobs.length&&check<=0){send();check=.48}
    for(const unit of units)step(unit,dt)
  }
  function reset(){
    jobs.length=0
    for(const unit of units)retire(unit)
    siren=check=0
  }
  return {units,dispatch,tick,reset}
}
