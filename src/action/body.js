import {clamp} from '../world.js'

// Cars of the same model and paint share one shell. Cache variants per shell,
// and always swap the geometry back on repair without changing the source mesh.
const variants=new WeakMap()
const rigs=new WeakMap()

function crumple(source,level){
  if(level===0)return source
  if(!variants.has(source))variants.set(source,[])
  const cache=variants.get(source)
  if(cache[level])return cache[level]
  const shell=source.clone()
  const {position,color}=shell.attributes
  const k=[0,.3,.56,.8,1][level]
  const wreck=level===4
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const front=clamp((-z-1.03)*.78)
    const rear=clamp(z-1.48)
    const roof=Math.max(0,y-.85)
    const fold=Math.sin(7.65*x-1.4*z+2.7*y)
    const pinch=front*(.59+.25*x+.12*fold)
    const dent=clamp(1.04-Math.abs(z+.3))*clamp(1.25-Math.abs(y-.75))*(x<0?.09:.24)
    const bend=y+k*(front*(.16*fold-.057)+rear*.088*fold)
    position.setXYZ(i,
      x*(1-k*dent)+k*(front*.12-rear*.18),
      Math.max(.11,bend-roof*(wreck?.754:.28*k)-k*rear*.041),
      z+k*(pinch-.35*rear))
    const soot=clamp(front*.72+rear*.17+dent*1.5+.15+.08*fold)
    const light=wreck?.044:1-k*soot
    const ash=wreck?.014+.008*fold:.002*k
    color.setXYZ(i,color.getX(i)*light+ash,color.getY(i)*light+ash*.7,color.getZ(i)*light+ash*1.36)
  }
  shell.computeBoundingSphere()
  cache[level]=shell
  return shell
}

export function damagePose(rig,car,time){
  const hp=car.hp??100
  const stage=car.wreck?4:car.burning||hp<27?3:hp<55?2:hp<85?1:0
  let state=rigs.get(rig)
  if(!state){
    if(stage===0||car.kind==='bike'||car.kind==='boat')return
    const body=rig.root.children[1]
    if(!body?.geometry?.attributes.color)return
    const tires=rig.root.children.slice(2)
    state={body,tires,source:body.geometry,stage:0,heights:tires.map(t=>t.position.y)}
    rigs.set(rig,state)
  }
  const {body,tires}=state
  if(stage!==state.stage){
    body.geometry=crumple(state.source,stage)
    for(const part of body.children)if(part.isSprite)part.visible=stage<2
    if(stage===0){
      body.position.y=0
      for(let i=0;i<tires.length;i++){
        tires[i].position.y=state.heights[i]
        tires[i].rotation.z=0
      }
    }
    state.stage=stage
  }
  if(!stage)return
  if(stage>=2)for(const part of body.children)part.visible=false
  const t=clamp((time-(car.wreckAt??-1))/.72)
  const jump=car.wreck?4*t*(1-t):0
  body.position.y=jump*1.56-(car.wreck?.074:0)
  if(jump>0){
    body.rotation.x=jump*.18
    body.rotation.z=-jump*.28
  }
  for(let i=0;i<tires.length;i++){
    const tire=tires[i]
    tire.position.y=state.heights[i]+jump*(1.5-.28*tire.position.x-.18*tire.position.z)
    tire.rotation.z=(i%2===0?.06:-.034)*stage*(i<2?-1:1)-jump*.28
  }
}
