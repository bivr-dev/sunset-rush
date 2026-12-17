import {distance} from '../world.js'

const moving=c=>c.active&&!c.wreck&&!c.burning
function collision(a,b){
  const x=b.x-a.x,z=b.z-a.z
  const gap=Math.hypot(x,z)
  if(gap>4.55||gap<.01)return 0
  const sinA=Math.sin(a.yaw),cosA=Math.cos(a.yaw)
  const sinB=Math.sin(b.yaw),cosB=Math.cos(b.yaw)
  const kA=(sinA*x-cosA*z)/gap,kB=(sinB*x-cosB*z)/gap
  if(gap>1.92+1.26*(Math.abs(kA)+Math.abs(kB)))return 0
  return a.speed*kA-b.speed*kB
}

export function createIncidents(game,notify){
  let horn=0,bump=0,check=0
  function tick(dt){
    const {life,p,traffic}=game
    if(life.room)return
    horn-=dt;bump-=dt;check-=dt
    if(check>0)return
    check=.045
    const nearby=game.cars.filter(c=>c!==p&&moving(c)&&distance(c,p)<62)
    for(const a of traffic.cars){
      if(!moving(a)||a.hold>0||Math.abs(a.x-p.x)>62||Math.abs(a.z-p.z)>62)continue
      const sin=Math.sin(a.yaw),cos=Math.cos(a.yaw)
      const dx=p.x-a.x,dz=p.z-a.z
      const ahead=sin*dx-cos*dz,side=cos*dx+sin*dz
      if(a.kind!=='patrol'&&horn<=0&&ahead>0&&ahead<12&&Math.abs(side)<2.34&&
        (a.brake||a.speed>7)&&(Math.abs(p.speed)<3||p.onFoot)){
        notify({sound:'horn'})
        horn=3.1
      }
      if(p.onFoot&&p.height<.8&&a.speed>6&&Math.abs(side)<1.5&&ahead>0&&ahead<2.92&&bump<=0){
        life.combat.damage(Math.round(a.speed*1.65),a)
        p.vy=Math.max(p.vy||0,3.85)
        const step={x:p.x+sin*.83,z:p.z-cos*.83}
        if(!game.field.collides(step,.44))Object.assign(p,step)
        a.hold=1.18
        a.speed=0
        bump=1.6
        notify({sound:'hit'})
        continue
      }
      if(a.speed<5)continue
      for(const b of nearby){
        if(a===b||b.hold>0||Math.abs(a.x-b.x)>4.55||Math.abs(a.z-b.z)>4.55)continue
        const force=collision(a,b)
        if(force<8.6)continue
        life.combat.impact(a,force,b)
        a.speed=0
        a.hold=.82
        if(b.id?.startsWith('street-')||b.id?.startsWith('unit-')){b.speed=0;b.hold=1.15}
        if(distance(p,a)<34)notify({sound:'hit'})
        break
      }
    }
  }
  function reset(){horn=bump=check=0}
  return {tick,reset}
}
