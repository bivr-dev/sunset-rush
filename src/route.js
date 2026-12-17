import {LIMITS,point,streetDistance,clamp} from './world.js'

const maps=new WeakMap()
const empty=[]
const step=3
const {west,east,north,south,pier}=LIMITS
const width=(pier-west)/step+1,height=(south-north)/step+1
const size=width*height
const index=(x,z)=>Math.round((z-north)/step)*width+Math.round((x-west)/step)
const at=i=>point(west+(i%width)*step,north+Math.floor(i/width)*step)
const water=[-1,1].map(side=>({
  x:(east+pier)/2,z:side*(south+10.5)/2,w:pier-east,d:south-10.5
}))

// The segment and each inflated rectangle must overlap on X, Z and the segment normal.
function visible(a,b,boxes,pad) {
  const dx=(b.x-a.x)/2,dz=(b.z-a.z)/2
  const x=a.x+dx,z=a.z+dz,ax=Math.abs(dx),az=Math.abs(dz)
  for(const ob of boxes) {
    const u=ob.x-x,w=ob.w/2+pad
    if(Math.abs(u)>w+ax)continue
    const v=ob.z-z,d=ob.d/2+pad
    if(Math.abs(v)<=d+az && Math.abs(u*dz-v*dx)<=w*az+d*ax)return false
  }
  return true
}

function guidance(boxes) {
  const blocked=new Uint8Array(size),cost=new Uint8Array(size)
  const hops=new Int32Array(size),next=new Int32Array(size)
  const penalty=new Int32Array(size),queue=new Int32Array(size)
  const directions=[1,-1,width,-width]
  let target=-1
  for(let i=0;i<size;i++) {
    const {x,z}=at(i)
    if(x===west||x===pier||z===north||z===south)blocked[i]=1
    cost[i]=x>10?Math.min(15,Math.abs(z)):Math.min(15,streetDistance(x,z))
  }
  // Expanding by half a grid step keeps even thin poles between two nodes impassable.
  for(const {x,z,w,d} of boxes) {
    const dx=w/2+step/2,dz=d/2+step/2
    const left=Math.max(0,Math.ceil((x-dx-west)/step))
    const right=Math.min(width-1,Math.floor((x+dx-west)/step))
    const top=Math.max(0,Math.ceil((z-dz-north)/step))
    const bottom=Math.min(height-1,Math.floor((z+dz-north)/step))
    for(let j=top;j<=bottom;j++)blocked.fill(1,j*width+left,j*width+right+1)
  }

  // A fixed destination serves every frame. Among paths of equal length prefer
  // road centres and fewer turns, so nearby car positions get consistent guidance.
  function flood(goal) {
    target=goal
    hops.fill(-1)
    queue[0]=next[goal]=goal
    hops[goal]=penalty[goal]=0
    let tail=1
    for(let head=0;head<tail;head++) {
      const i=queue[head],depth=hops[i]+1
      for(const offset of directions) {
        const j=i+offset
        if(blocked[j] || hops[j]>=0 && hops[j]<depth)continue
        const turn=i===goal||next[i]===i-offset?0:10
        const price=penalty[i]+cost[j]+turn
        if(hops[j]===-1)queue[tail++]=j
        else if(penalty[j]<=price)continue
        hops[j]=depth
        penalty[j]=price
        next[j]=i
      }
    }
  }

  function anchor(p,pad) {
    const base=index(p.x,p.z)
    if(blocked[base]===0&&visible(p,at(base),boxes,pad))return base
    // A car parked flush against a wall may already be inside the safety margin.
    const clearance=visible(p,p,boxes,pad)?pad:.1
    let best=-1,limit=Infinity
    for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++) {
      const i=base+dz*width+dx
      if(blocked[i]!==0)continue
      const q=at(i),d=(q.x-p.x)**2+(q.z-p.z)**2
      if(d<limit&&visible(p,q,boxes,clearance)){best=i;limit=d}
    }
    return best
  }

  return (start,goal,pad)=>{
    const a=anchor(start,pad),b=anchor(goal,pad)
    if(a<0||b<0)return []
    if(b!==target)flood(b)
    if(hops[a]<0)return []

    const turns=[at(a)]
    for(let i=a;i!==b;i=next[i]) {
      const j=next[i]
      if(j===b&&visible(at(i),goal,boxes,pad)) {
        turns.push(at(i))
        break
      }
      if(i===a||j===b||next[j]-j!==j-i)turns.push(at(j))
    }
    // Clip both ends to the true pin position along their first and last grid
    // segments. Rounding a pin past the route end otherwise adds a tiny U-turn.
    function clip(p,a,b) {
      const x=clamp(p.x,Math.min(a.x,b.x),Math.max(a.x,b.x))
      const z=clamp(p.z,Math.min(a.z,b.z),Math.max(a.z,b.z))
      const q=point(x,z)
      return visible(p,q,boxes,pad)?q:a
    }
    const last=turns.length-1
    if(last>0) {
      turns[0]=clip(start,turns[0],turns[1])
      turns[last]=clip(goal,turns[last],turns[last-1])
    }
    turns.push(goal)
    // Only remove a bend when the entire replacement segment is unobstructed.
    const path=[]
    let from=start
    for(let i=0;i<turns.length;i++) {
      let j=turns.length-1
      while(j>i&&!visible(from,turns[j],boxes,pad))j--
      const to=turns[j]
      if(to.x!==from.x||to.z!==from.z)path.push(to)
      from=to
      i=j
    }
    return path
  }
}

export function route(start,goal,solids=empty) {
  if(!goal)return []
  let map=maps.get(solids)
  if(!map||map.count!==solids.length) {
    map={count:solids.length,boxes:[...solids,...water]}
    maps.set(solids,map)
  }
  const pad=start.onFoot?.4:1.25
  if(visible(start,goal,map.boxes,pad))return [goal]
  map.guide??=guidance(map.boxes)
  return map.guide(start,goal,pad)
}
