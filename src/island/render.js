import * as T from 'three'
import {clamp,distance} from '../world.js'
import {studio,marker,ice,pink,sun} from '../places/studio.js'
import {radioIsland,booth,channels,grill,rest,bits,initIsland} from './state.js'
import {shore} from './shore.js'
import {broadcast} from './studio.js'
import {tuners} from './tuner.js'

function opacity(p,camera,o,radius,base){
  if(!p.onFoot||!camera||Math.abs(p.x-o.x)>10||Math.abs(p.z-o.z)>10)return 1
  const dx=camera.x-p.x,dz=camera.z-p.z
  const t=clamp(((o.x-p.x)*dx+(o.z-p.z)*dz)/(dx*dx+dz*dz||1))
  if(t<.12)return 1
  const h=1.2+((camera.y||2.3)-1.2)*t
  if(h<base-.51)return 1
  const d=Math.hypot(p.x+t*dx-o.x,p.z+t*dz-o.z)
  return .14+.86*clamp((d-radius)/.54)
}

function content(root,game){
  const s=studio(root,937)
  const save=game.career.save,state=save.island??initIsland(save,save)
  const objects=[]
  // Only geometry between the player and the follow camera should fade.
  function piece(o,r,build,maxDistance=106,minHeight=0){
    const node=new T.Group()
    root.add(node)
    const g=s.own(studio(node,Math.floor((o.x*1931+o.z)*100)))
    build(g,o)
    g.flush()
    const mats=new Set()
    node.traverse(child=>{if(child.isMesh&&!child.isSprite&&child.material)mats.add(child.material)})
    const original=[...mats].map(m=>({m,opacity:m.opacity,transparent:m.transparent,write:m.depthWrite}))
    let last=1
    objects.push((time,dusk,player,camera,range)=>{
      node.visible=range<maxDistance
      if(!node.visible)return
      g.tick(time,dusk)
      const alpha=game.life.postcards?.shooting?1:opacity(player,camera,o,r,minHeight)
      if(last===alpha)return
      last=alpha
      for(const {m,opacity,transparent,write} of original){
        if(transparent&&!write)continue
        m.opacity=alpha*opacity
        m.transparent=alpha<1||transparent
        m.depthWrite=alpha===1&&write
      }
    })
  }
  function ring(x,z,col,eligible,y=.269){
    const m=s.own(marker(root,x,z,.784,col,y))
    s.animate(time=>{
      const d=Math.hypot(x-game.p.x,z-game.p.z)
      m.group.visible=d<41&&!game.life.clean&&!game.life.postcards?.shooting&&eligible()
      if(m.group.visible)m.tick(time,d<2.42)
    })
  }
  shore(s,piece)
  broadcast(s,piece,state)
  tuners(s,piece,state)
  ring(163.46,326.62,sun,()=>!state.online)
  ring(booth.x,booth.z-1.58,pink,()=>true,.319)
  ring(grill.x,grill.z-1.426,sun,()=>state.owned)
  ring(rest.x,rest.z-1.391,ice,()=>state.owned)
  for(const [i,a] of channels.entries()){
    const sign=i===2?-1:1
    ring(a.tape.x+sign*.94,a.tape.z-.929,a.color,()=>!(state.tapes&bits(i)))
    ring(a.dish.x+sign*1.48,a.dish.z-.68,a.color,()=>(state.tapes&bits(i))&&!(state.locked&bits(i)))
  }
  s.flush()
  const seen=new Set()
  const colors=[]
  root.traverse(n=>{
    const m=n.material
    if(n.isMesh&&!n.isSprite&&m?.color&&!seen.has(m)&&!m.transparent){
      seen.add(m)
      colors.push([m,m.color.clone()])
    }
  })
  function draw(time,dusk,camera,range){
    const tint=clamp(dusk||0)
    for(const [m,orig] of colors)m.color.copy(orig).multiplyScalar(1-.38*tint)
    s.tick(time,tint)
    for(const update of objects)update(time,tint,game.p,camera?.position,range)
  }
  draw.dispose=s.dispose
  return draw
}

export function radioShore(scene,game){
  const root=new T.Group()
  scene.add(root)
  let draw=null
  function update(time,dusk,camera){
    const d=distance(game.p,radioIsland)
    root.visible=d<269
    if(!root.visible)return
    draw??=content(root,game)
    draw(time,dusk,camera,d)
  }
  update.dispose=()=>{draw?.dispose();root.removeFromParent()}
  return update
}
