import {lerp,angleDelta,clamp} from './world.js'
import {fleet} from './driving.js'
import nova from './nova.json' with {type:'json'}

// Compact 10 Hz poses. Laps live outside traffic so they never collide or affect police.
const pose=p=>[Math.round(p.x*20),Math.round(p.z*20),
  Math.round(Math.atan2(Math.sin(p.yaw),Math.cos(p.yaw))*1000),Math.round((p.height||0)*50)]
export function savedLap(raw,record) {
  if(!raw||!record||record>89||typeof raw.car!=='string'||!Object.prototype.hasOwnProperty.call(fleet,raw.car))return null
  const {samples,splits,car}=raw
  if(!Array.isArray(samples)||samples.length!==4*(Math.ceil(record*10-1e-6)+1))return null
  if(!Array.isArray(splits)||splits.length!==7||Math.abs(splits[6]-record)>.001)return null
  if(!splits.every((n,i)=>Number.isFinite(n)&&n>(splits[i-1]||0)))return null
  for(const [i,n] of samples.entries()){
    if(!Number.isInteger(n)||Math.abs(n)>[12000,8000,3142,900][i%4])return null
  }
  return {samples,splits,car}
}
export function tracePoint(lap,t,out={}){
  const count=lap.samples.length/4
  const at=t>=lap.splits?.[6]?count-1:clamp(t*10,0,count-1)
  const a=Math.min(count-2,Math.floor(at))*4,b=a+4
  const n=lap.samples
  const dx=(n[b]-n[a])/20,dz=(n[b+1]-n[a+1])/20
  const k=Math.hypot(dx,dz)>9&&at<count-1?0:at-a/4
  out.x=lerp(n[a],n[b],k)/20
  out.z=lerp(n[a+1],n[b+1],k)/20
  out.yaw=n[a+2]/1000+angleDelta(n[a+2]/1000,n[b+2]/1000)*k
  out.height=lerp(n[a+3],n[b+3],k)/50
  out.speed=Math.min(Math.hypot(dx,dz)*10,55)
  out.kind=lap.car
  return out
}
export function startLap(start,car,personal) {
  const rival=personal||nova
  const name=personal?'BEST':'NOVA'
  const lead=personal?0:1.15
  const target=personal?rival.splits[6]:53.4
  const rate=rival.splits?(rival.splits[6]-lead)/target:1
  const recorded={car:car||'comet',samples:pose(start),splits:[]}
  let next=1,delta,ghost=null
  const step=(p,elapsed)=>{
    if(rival.samples&&elapsed<=target)ghost=tracePoint(rival,lead+rate*elapsed,ghost||{})
    else ghost=null
    if(elapsed*10>=next-1e-6){
      recorded.samples.push(...pose(p))
      next++
    }
  }
  function gate(p,index,elapsed){
    recorded.splits.push(elapsed)
    if(rival.splits)delta={at:elapsed,value:elapsed-(rival.splits[index]-lead)/rate}
    if(index===6&&elapsed*10>next-1+1e-6)recorded.samples.push(...pose(p))
  }
  step(start,0)
  return {name,target,step,gate,recorded,get ghost(){return ghost},get delta(){return delta}}
}
