import {Vector3} from 'three'
import {clamp,TAU} from '../world.js'
import {cream,gold,ink,magenta,mint,label,letters} from '../letter.js'
import {floorAt,chest,alive,fireSlope} from './trace.js'

export {createActionFX} from './particles.js'

const v=new Vector3()
function screen(pos,camera,w,h){
  v.set(pos.x,pos.y,pos.z).project(camera)
  if(Math.abs(v.x)>1||Math.abs(v.y)>1||Math.abs(v.z)>1)return null
  return {x:Math.round(w*.5*(1+v.x)),y:Math.round(h*.5*(1-v.y))}
}
function reticle(ctx,x,y,r,spread,color,hit){
  const inner=5+spread
  ctx.save()
  ctx.translate(x,y)
  if(hit)ctx.rotate(Math.PI*.25)
  for(let pass=0;pass<2;pass++){
    const pad=pass?0:1
    ctx.fillStyle=pass?color:ink
    for(let k=0;k<4;k++){
      ctx.fillRect(inner-pad,-1-pad,r+2*pad,2+2*pad)
      ctx.rotate(Math.PI*.5)
    }
    if(!hit)ctx.fillRect(-1-pad,-1-pad,2+2*pad,2+2*pad)
  }
  ctx.restore()
}
function aimHUD(ctx,game,cam,w,h){
  const combat=game.life.combat,player=game.p
  const armed=game.career.save.weapon!=='fists'
  const target=combat.target
  if(!player.onFoot||player.swim||(!armed&&!combat.aim&&!combat.attack))return
  const end=target?chest(target):{
    x:player.x+Math.sin(player.yaw)*18,y:floorAt(player)+(player.crouch?1.01:1.37)+18*fireSlope(game),z:player.z-Math.cos(player.yaw)*18
  }
  const pos=screen(end,cam,w,h)
  if(!pos)return
  const {x,y}=pos
  const ready=combat.aim||combat.attack>0
  const color=!target?cream:target.rangeTarget?mint:target.kind?gold:target.role==='civilian'&&!target.alerted?mint:magenta
  if(player.combatPose?.scope){
    ctx.save()
    const r=Math.min(w*.27,h*.29),g=ctx.createRadialGradient(x,y,r*.42,x,y,r)
    g.addColorStop(0,'#06182900');g.addColorStop(.94,'#08153224');g.addColorStop(.99,'#0713277c')
    ctx.beginPath();ctx.arc(x,y,r,0,TAU)
    ctx.fillStyle=g;ctx.fill()
    ctx.strokeStyle='#ffefcc99';ctx.lineWidth=1.6;ctx.stroke()
    ctx.translate(x,y)
    ctx.fillStyle='#fff4cebd'
    for(let j=0;j<4;j++){
      ctx.fillRect(25,-1,r-25,2)
      for(let k=1;k<=6;k++)ctx.fillRect(25+(r-29)*k/7,-4,1.8,8)
      ctx.rotate(TAU*.25)
    }
    if(target)label(ctx,Math.round(Math.hypot(target.x-player.x,target.z-player.z))+' m',23,25,14,gold,'left',800,3)
    ctx.restore()
  }
  if(combat.reloadTime>0){
    const k=combat.reloadProgress
    ctx.lineWidth=3
    ctx.strokeStyle=ink
    ctx.beginPath()
    ctx.arc(x,y,11,0,TAU)
    ctx.stroke()
    ctx.beginPath()
    ctx.lineWidth=2
    ctx.strokeStyle=gold
    ctx.arc(x,y,11,-TAU/4,TAU*(k-.25))
    ctx.stroke()
    return
  }
  const last=combat.effects.find(e=>e.type==='hit'&&e.age<.106)
  if(!last){
    ctx.globalAlpha=ready?1:.71
    reticle(ctx,x,y,ready?6:3,Math.round(11*combat.recoil),color,false)
    ctx.globalAlpha=1
  }
  if(!target||!ready||(!target.kind&&!alive(target)))return
  if(target.rangeTarget)return
  const top=screen({...end,y:floorAt(target)+(target.kind==='van'?2.75:target.crouch?1.6:2.16)},cam,w,h)
  if(!top||top.y<28)return
  const health=clamp((target.hp??100)/(target.maxHp||100))
  ctx.fillStyle=ink
  ctx.fillRect(top.x-20,top.y-3,40,6)
  ctx.fillStyle=color
  ctx.fillRect(top.x-19,top.y-2,Math.round(38*health),4)
  if(target.burning>0)label(ctx,'폭발 위험',top.x,top.y-14,12,gold,'center',800,3)
}
function hurtHUD(ctx,game,cam,w,h){
  const hits=game.life.combat.effects.filter(e=>e.type==='hurt')
  if(!hits.length)return
  const hit=hits[hits.length-1]
  const radius=Math.hypot(w,h)*.5
  const fade=1-hit.age/hit.life
  const armor=hit.absorbed>hit.harm*.5
  const tint=armor?'#5bcfff':'#f02054'
  const gradient=ctx.createRadialGradient(w/2,h/2,radius*.29,w/2,h/2,radius)
  gradient.addColorStop(0,'transparent')
  gradient.addColorStop(1,tint)
  ctx.globalAlpha=fade*.58
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,w,h)
  const yaw=Math.atan2(-cam.matrixWorld.elements[8],cam.matrixWorld.elements[10])
  ctx.save()
  ctx.translate(w/2,h/2)
  for(const e of hits){
    if(e.yaw===null)continue
    const angle=e.yaw-yaw
    ctx.globalAlpha=clamp((1-e.age/e.life)*1.7)
    ctx.rotate(angle)
    ctx.beginPath()
    const y=-Math.min(w,h)*.26
    ctx.moveTo(-12,y+7)
    ctx.lineTo(0,y-4)
    ctx.lineTo(12,y+7)
    ctx.lineTo(0,y+3)
    ctx.closePath()
    ctx.lineWidth=2
    ctx.strokeStyle=ink
    ctx.stroke()
    ctx.fillStyle=tint
    ctx.fill()
    ctx.rotate(-angle)
  }
  ctx.restore()
  ctx.globalAlpha=1
}

export function drawCombat(ctx,game,camera,width,height){
  const life=game.life
  if(!life?.combat||life.room)return
  ctx.save()
  hurtHUD(ctx,game,camera,width,height)
  aimHUD(ctx,game,camera,width,height)
  for(const e of life.combat.effects){
    if(e.type!=='hit')continue
    const q=screen(e,camera,width,height)
    if(!q)continue
    const u=e.age/e.life
    const color=e.stealth?mint:e.combo===3||e.points?gold:e.fallen?magenta:cream
    if(e.age<.106)reticle(ctx,q.x,q.y,7,Math.round(5*u),color,true)
    ctx.globalAlpha=clamp(3.7*(1-u))
    const x=q.x+23+Math.sin(e.id)*10
    const y=q.y-17-Math.round(Math.sqrt(u)*52)
    if(e.stealth)label(ctx,'기습!',x,y,16,mint,'center',900,3)
    else{
      letters(ctx,e.points?'+'+e.points:e.lost,x,y,e.fallen?2.3:1.85,color,{align:'center',edge:2,slant:.14})
      if(e.combo>1)label(ctx,e.combo+'연타',x,y-10,12,gold,'center',900,3)
    }
    ctx.globalAlpha=1
  }
  ctx.restore()
}
