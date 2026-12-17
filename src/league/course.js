import {clamp,distance} from '../world.js'

function track({points,...data}){
  const nodes=points.map(([x,z])=>({x,z}))
  const route=[{...nodes[0],s:0}],gates=[]
  let s=0
  function segment(x,z){
    const from=route.at(-1)
    const len=Math.hypot(x-from.x,z-from.z)
    if(len<.001)return
    from.fx=(x-from.x)/len
    from.fz=(z-from.z)/len
    from.length=len
    s+=len
    route.push({x,z,s})
  }
  function gate(turn,fx,fz,finish=false){
    const at=route.at(-1)
    const name=finish?'결승선':turn<0?'좌회전':turn>0?'우회전':'직진'
    gates.push({x:at.x,z:at.z,s,fx,fz,yaw:Math.atan2(fx,-fz),turn,name,finish,index:route.length-1})
  }
  // Straights use the centre line. Quadratic arcs let drivers plan a smooth
  // turn before reaching the intersection, without a shortcut through a lot.
  for(let i=1;i<nodes.length;i++){
    const corner=nodes[i],prev=nodes[i-1],next=nodes[i+1]||nodes[0]
    const incoming=distance(corner,prev),outgoing=distance(corner,next)
    const fx=(corner.x-prev.x)/incoming,fz=(corner.z-prev.z)/incoming
    const tx=(next.x-corner.x)/outgoing,tz=(next.z-corner.z)/outgoing
    const r=18
    const ax=corner.x-r*fx,az=corner.z-r*fz
    const bx=corner.x+r*tx,bz=corner.z+r*tz
    if(incoming>=180){
      segment(prev.x+fx*incoming*.46,prev.z+fz*incoming*.46)
      gate(0,fx,fz)
    }
    segment(ax,az)
    gate(fx*tz-fz*tx,fx,fz)
    for(let k=1;k<=18;k++){
      const t=k/18,u=1-t
      segment(u*u*ax+2*t*u*corner.x+t*t*bx,u*u*az+2*t*u*corner.z+t*t*bz)
    }
  }
  segment(nodes[0].x,nodes[0].z)
  gate(0,route.at(-2).fx,route.at(-2).fz,true)
  return {...data,start:nodes[0],route,gates,length:s,turns:gates.filter(g=>g.turn)}
}

export const courses=[
  track({
    id:'ribbon',name:'오션 리본',clock:1215,rain:false,laps:1,reward:420,loan:'sedan',pace:19.5,
    sky:'20시 15분 · 해안도로',limit:115,
    points:[[0,235],[0,96],[-96,96],[-96,288],[0,288]]
  }),
  track({
    id:'dock',name:'부두의 빗길',clock:1332,rain:true,laps:1,reward:730,loan:'classic',pace:24.5,
    sky:'22시 12분 · 항만 소나기',limit:156,
    points:[[-288,328],[-288,192],[-480,192],[-480,288],[-576,288],[-576,384],[-288,384]]
  }),
  track({
    id:'neon',name:'네온 라인',clock:189,rain:false,laps:2,reward:1380,loan:'comet',pace:28,
    sky:'03시 09분 · 새벽 도심',limit:244,
    points:[[-96,55],[-96,-96],[-288,-96],[-288,-192],[-384,-192],[-384,96],[-96,96]]
  })
]

export function racer(car,name,driver=null){
  return {car,name,driver,passed:0,progress:0,lastX:car.x,lastZ:car.z,finish:0,retired:false,
    stuck:0,reverse:0,cooldown:0,offset:driver?.lane||0,impact:0,lapAt:0,lapTime:0}
}

function locate(course,index,car){
  const last=index===0?0:course.gates[index-1].index
  const end=course.gates[index].index
  let nearest=Infinity,at=0
  for(let i=last;i<end;i++){
    const p=course.route[i]
    const x=car.x-p.x,z=car.z-p.z
    const projection=clamp(x*p.fx+z*p.fz,i===0?-36:0,p.length)
    const gap=(x-projection*p.fx)**2+(z-projection*p.fz)**2
    if(gap<nearest){
      at=p.s+projection
      nearest=gap
    }
  }
  return at
}

export function lineAt(course,at,side=0){
  const {route,length}=course
  const s=at>=length?at%length:at
  let lo=0,hi=route.length-1
  while(hi-lo>1){
    const mid=(hi+lo)>>1
    if(route[mid].s>s)hi=mid
    else lo=mid
  }
  const p=route[lo]
  return {x:p.x+(s-p.s)*p.fx-side*p.fz,z:p.z+(s-p.s)*p.fz+side*p.fx,fx:p.fx,fz:p.fz}
}

export function advance(course,r,elapsed){
  if(r.retired||r.finish)return false
  const c=r.car
  if(c.wreck||c.burning||!c.active){r.retired=true;return false}
  const count=course.gates.length
  const g=course.gates[r.passed%count]
  const prev=(r.lastX-g.x)*g.fx+(r.lastZ-g.z)*g.fz
  const now=(c.x-g.x)*g.fx+(c.z-g.z)*g.fz
  const crossing=prev<=0&&now>=0&&now>prev
  const across=Math.abs((c.z-g.z)*g.fx-(c.x-g.x)*g.fz)
  const forward=c.speed>0&&Math.sin(c.yaw)*g.fx-Math.cos(c.yaw)*g.fz>0
  const through=across<=11.36&&(crossing||forward&&Math.abs(now)<2.2)
  if(through){
    r.passed++
    if(g.finish){
      r.lapTime=elapsed-r.lapAt
      r.lapAt=elapsed
      if(r.passed>=course.laps*count)r.finish=elapsed
    }
  }
  const lap=Math.floor(r.passed/count)
  r.progress=lap*course.length+(r.finish?0:locate(course,r.passed%count,c))
  r.lastX=c.x;r.lastZ=c.z
  return through
}
export function compare(a,b){
  if(a.retired!==b.retired)return a.retired?1:-1
  if(a.finish||b.finish)return (a.finish||Infinity)-(b.finish||Infinity)
  return b.passed-a.passed||b.progress-a.progress
}
