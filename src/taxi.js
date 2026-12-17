import {clamp, distance, lerp} from './world.js'

// A stand gives the position of the curb lane and a direction toward the sidewalk.
export const stands=[
  ['솔라나 호텔',7.5,207,1,0], ['스타라이트 부두',7.5,26,1,0],
  ['서프 클럽',7.5,-135,1,0], ['북쪽 전망대',-7.5,-330,-1,0],
  ['라스팔마스 시장',-472.5,45,1,0], ['야외 극장',-487.5,-240,-1,0],
  ['레코드 상점',-295.5,-45,-1,0], ['분수 광장',-184.5,-144,1,0],
  ['견인차 부두',-390,280.5,0,-1], ['코럴 하이츠',-428,-295.5,0,-1],
  ['스케이트 광장',-376.5,-54,1,0], ['방송국',7.5,-260,1,0],
  ['셀룰로이드 거리',-199.5,142,-1,0], ['등대 앞 정류장',7.5,344,1,0],
  ['남쪽 화물 창고',-471,376.5,0,-1], ['야자수 거리',-88.5,65,1,0]
].map(([name,x,z,dx,dz],id)=>({name,id,x,z,dx,dz}))

function outside(car,stand) {
  const a=Math.cos(car.yaw),b=Math.sin(car.yaw)
  const k=((stand.x+stand.dx*4.5-car.x)*a+(stand.z+stand.dz*4.5-car.z)*b<0?-1:1)
  return {x:car.x+k*1.47*a-.55*b,z:car.z+k*1.47*b+.55*a}
}
function sidewalk(stop,field) {
  for(const i of [0,2,-2,4,-4,6,-6]) {
    const x=stop.x+stop.dx*4.65+stop.dz*i,z=stop.z+stop.dz*4.65+stop.dx*i
    if(!field.collides({x,z},.45))return {x,z}
  }
  return {x:stop.x+stop.dx*3.15,z:stop.z+stop.dz*3.15}
}

export function createTaxi(career,field,notify){
  let fare=null,person=null
  function request(p){
    const view={x:Math.sin(p.yaw),z:-Math.cos(p.yaw)}
    const cost=s=>distance(s,p)+Math.max(0,-((s.x-p.x)*view.x+(s.z-p.z)*view.z))*1.7+(distance(s,p)<23?235:0)
    const from=stands.reduce((a,b)=>cost(a)<cost(b)?a:b)
    const jobs=career.save.rides
    const options=stands.filter(s=>distance(s,from)>130&&distance(s,from)<525)
    const to=options[(jobs*7+from.id*3+Math.floor(jobs/3))%options.length]
    const gap=Math.abs(from.x-to.x)+Math.abs(from.z-to.z)
    const price=Math.round(15+gap*.06)*10
    const curb=sidewalk(from,field)
    fare={from,to,stop:from,price,extra:120,elapsed:0,waiting:0,boardTime:1.2,taxi:p,boarded:false,curb,bumps:0}
    person={...curb,id:1+(jobs%6),yaw:Math.atan2(-from.dx,from.dz),wave:true,speed:0}
    career.waypoint=null
    career.clearResult()
    notify({sound:'station',text:from.name+' 앞에 정차하세요'})
  }
  function cancel(){
    fare=person=null
    notify({sound:'menu',text:'택시 영업 종료'})
  }
  function move(from,to,k) {
    person.x=lerp(from.x,to.x,k)
    person.z=lerp(from.z,to.z,k)
    person.yaw=Math.atan2(to.x-from.x,from.z-to.z)
    person.wave=false
    person.speed=k>=1?0:3.3
  }
  function tick(p,dt,impact){
    if(!fare){
      if(person){
        person.age+=dt
        move(person.start,person.end,clamp(person.age/person.walk))
        if(person.age>6||distance(p,person)>65)person=null
      }
      return
    }
    if(p!==fare.taxi||p.onFoot||p.kind!=='taxi'){cancel();return}
    const close=distance(p,fare.stop)<8.5
    const stopped=close&&Math.abs(p.speed)<2.5&&p.height<.15
    if(!fare.boarded){
      const door=outside(p,fare.from)
      if(stopped){
        if(!fare.waiting)fare.boardTime=clamp(distance(fare.curb,door)/3.9,.82,3.2)
        fare.waiting+=dt
      }
      else fare.waiting=Math.max(0,fare.waiting-dt*3)
      if(fare.waiting>0)move(fare.curb,door,clamp(fare.waiting/fare.boardTime))
      else Object.assign(person,fare.curb,{wave:true,speed:0})
      if(fare.waiting<fare.boardTime)return
      Object.assign(fare,{boarded:true,stop:fare.to,waiting:0})
      person=null
      notify({sound:'door',text:'“'+fare.to.name+'까지 부탁해요!”'})
      return
    }
    fare.elapsed+=dt
    if(impact>7)fare.bumps++
    fare.extra=Math.max(0,120-Math.round(fare.elapsed*1.9)-fare.bumps*36)
    fare.waiting=stopped?fare.waiting+dt:0
    if(fare.waiting<.45)return
    const pay=fare.price+fare.extra
    const start=outside(p,fare.to),end=sidewalk(fare.to,field)
    person={...start,start,end,id:1+(career.save.rides%6),yaw:0,speed:0,age:0,walk:clamp(distance(start,end)/3,1,3.8)}
    career.save.rides++
    if(career.save.social)career.save.rank+=2
    career.deposit(pay,'택시 요금과 팁')
    notify({sound:'coin',text:'운행 완료    +$'+pay+'   ·   팁 $'+fare.extra+' 포함',duration:3.5})
    fare=null
  }
  return {request,tick,cancel,get current(){return fare},get person(){return person}}
}
