import {clamp,distance,XS,ZS} from '../world.js'
import {places} from '../places/index.js'

export const stops=[
  ...places,
  {id:'slip',name:'애저만 선착장',x:51,z:195},
  {id:'pier',name:'스타라이트 부두',x:99,z:5},
  {id:'beach',name:'선셋 비치',x:33,z:307},
  {id:'dock',name:'포트 인디고 · 서부 항구',x:-432,z:307}
]

const xs=[0,1,0,-1],zs=[-1,0,1,0]
const bend=14,lane=5.1
const right=(from,to)=>(to-from+4)%4
const road=k=>clamp(Math.round(k/96)*96,-576,0)
const street=k=>clamp(Math.round(k/96)*96,-384,384)
const strip=(v,min,max)=>clamp(v,clamp(Math.floor(v/96)*96,min,max-96)+25,clamp(Math.floor(v/96)*96,min,max-96)+71)
const turnCost=(from,to)=>[0,3,15,5][right(from,to)]
export const bearing=d=>d*Math.PI/2
export function offset(p,d,ahead,side=0){
  return {x:p.x+xs[d]*ahead-zs[d]*side,z:p.z+zs[d]*ahead+xs[d]*side}
}

function free(game,p,r,ignore){
  return !game.field.collides(p,r*.4)&&!game.cars.some(c=>c!==ignore&&c.active&&distance(c,p)<r)
}

function candidate(pt,ns,delta,flip){
  const x=road(pt.x),z=street(pt.z)
  const dir=(ns?pt.x<x:pt.z<z)!==flip
  const d=ns?dir?2:0:dir?3:1
  const axis=ns?{x,z:strip(pt.z+delta,-384,384)}:{x:strip(pt.x+delta,-576,0),z}
  const before=offset(axis,d,-48)
  before.x=road(before.x);before.z=street(before.z)
  const after=offset(before,d,96)
  const point=offset(axis,d,0,7.78)
  const curb=offset(axis,d,0,11.86)
  return {...point,d,before,after,axis,curb,yaw:bearing(d)}
}

export function nearestStop(game,pt,ignore){
  let score=Infinity,best=null
  for(const ns of [true,false])for(const flip of [false,true])for(const delta of [0,-5,5,-10,10,-16,16,-23,23,-33,33]){
    const stop=candidate(pt,ns,delta,flip)
    const cost=distance(stop.curb,pt)+Math.abs(delta)*.08
    if(cost>=score||!free(game,stop,4.4,ignore)||!free(game,stop.curb,2.5,ignore))continue
    score=cost;best=stop
  }
  return best
}

export function walkOff(game,car,d,target){
  const door=target?.brand?clamp((target.x-car.x)*xs[d]+(target.z-car.z)*zs[d],-5,5):0
  for(const side of [13.23,12.7,11.95,11.1])for(const delta of [door,0,-2,2,-4,4,-7,7,-10,10]){
    const base={x:d%2?car.x:road(car.x),z:d%2?street(car.z):car.z}
    const p=offset(base,d,delta,side)
    // Roadside lamps, hydrants and newspaper boxes have no solid mesh.
    // Leave a clear strip for the passenger and the first walking step.
    const along=(p.z+384)%96
    if(d%2===0&&side<12.7&&[26,28,37,39,43,51,59,60,69].some(z=>Math.abs(z-along)<1.55))continue
    if(distance(p,car)>17||distance(p,car)<2.65||Math.abs(p.z)>397.7||p.x< -590||!free(game,p,3.15,car))continue
    return {...p,yaw:bearing(d)}
  }
  return game.life.shop.parkSpot(car,car)
}

// Every state includes the arrival heading so left turns and U-turns can
// carry a cost. The two endpoints must both be on the passenger's curb.
function junctions(from,to){
  const first=from.after,end=to.before
  if(from.d===to.d&&distance(first,to.after)<.01&&distance(from,first)>distance(to,first))return []
  const queue=[{...first,d:from.d,cost:0,points:[]}],best=new Map()
  let winner=null,price=Infinity
  while(queue.length){
    queue.sort((a,b)=>b.cost-a.cost)
    const node=queue.pop()
    if(node.cost>=price)break
    const key=[node.x,node.z,node.d].join(',')
    if(best.has(key))continue
    best.set(key,node.cost)
    const {x,z,d}=node
    const leg=next=>[...node.points,{x,z,d,next}]
    if(distance(node,end)<.01){
      const cost=node.cost+turnCost(d,to.d)
      if(cost<price){winner=leg(to.d);price=cost}
      continue
    }
    for(let next=0;next<4;next++){
      const p=offset(node,next,96)
      if(!XS.includes(p.x)||!ZS.includes(p.z))continue
      queue.push({...p,d:next,cost:node.cost+96+turnCost(d,next),points:leg(next)})
    }
  }
  return winner
}

export function plan(from,to){
  const points=[{x:from.x,z:from.z,s:0}],lights=[]
  let length=0
  function add(p){
    const a=points.at(-1),span=distance(p,a)
    if(span<.01)return
    a.fx=(p.x-a.x)/span;a.fz=(p.z-a.z)/span;a.len=span
    length+=span
    points.push({x:p.x,z:p.z,s:length})
  }
  for(const node of junctions(from,to)){
    const {d,next}=node,turn=right(d,next)
    const a=offset(node,d,-bend,lane),b=offset(node,next,bend,lane)
    add(a)
    const light={...node,turn,s:length-2.6,entered:false,speed:[17,8.2,5.1,10.8][turn]}
    lights.push(light)
    if(turn===2){
      for(let i=1;i<=24;i++){
        const t=i*Math.PI/24
        add(offset(node,d,-bend+lane*Math.sin(t),lane*Math.cos(t)))
      }
    }else if(turn){
      const corner=offset(a,d,bend+(turn===1?-lane:lane))
      for(let i=1;i<=16;i++){
        const t=i/16,u=1-t
        add({x:u*u*a.x+2*t*u*corner.x+t*t*b.x,z:u*u*a.z+2*t*u*corner.z+t*t*b.z})
      }
    }else add(b)
    light.end=length
  }
  add(to)
  return {points,lights,length,from,to}
}

export function approach(game,stop){
  const d=stop.d
  const behind=distance(stop,stop.before)-14.5
  for(const gap of [36,29,21,15,9,42,49,55]){
    const n=Math.min(behind,gap)
    for(const side of [-.2,-2.78,-5.26]){
      const p=offset(stop,d,-n,side)
      if(!free(game,p,5.2)||distance(p,game.p)<4.3)continue
      return {...p,d,after:stop.after,before:stop.before,yaw:bearing(d)}
    }
  }
  return null
}

export function sample(path,s,side=0){
  const {points,length}=path
  let lo=0,hi=points.length-1
  while(hi-lo>1){
    const mid=(hi+lo)>>1
    if(points[mid].s<s)lo=mid
    else hi=mid
  }
  const p=points[lo],n=clamp(s,0,length)-p.s
  return {x:p.x+p.fx*n-p.fz*side,z:p.z+p.fz*n+p.fx*side,fx:p.fx,fz:p.fz}
}

export function progress(path,car,last){
  let gap=Infinity,best=last
  for(const p of path.points){
    if(p.s>last+18||!p.len)break
    if(p.s+p.len<last-3)continue
    const x=car.x-p.x,z=car.z-p.z
    const at=clamp(x*p.fx+z*p.fz,0,p.len)
    const d=(x-at*p.fx)**2+(z-at*p.fz)**2
    if(d<gap){gap=d;best=p.s+at}
  }
  return Math.max(last,best)
}
