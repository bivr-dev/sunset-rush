import {clamp} from './world.js'

// Bonuses are settled after a clean stretch. Cancelling a slide or scraping
// through the same car for several frames cannot award repeated passes.
export function createBonus(career,notify) {
  const seen=new Map()
  let slide=0,tier=0,bank=null,display=null
  function reset(){
    bank=display=null
    slide=tier=0
    seen.clear()
  }
  function score(title,base){
    const chain=Math.min(5,(bank?.chain||0)+1)
    bank={title,chain,points:(bank?.points||0)+base*chain,age:0}
    display=bank
  }
  function tick(p,cars,dt,impact,busy){
    if(busy||p.onFoot){reset();return}
    if(impact>6){
      if(bank)display={...bank,age:0,missed:true}
      bank=null
      slide=tier=0
      seen.clear()
    }
    if(!bank&&display&&(display.age+=dt)>1.27)display=null
    if(impact>6)return
    if(p.drifting){
      slide+=Math.abs(p.speed)*clamp(Math.abs(p.slip)*2.8)*dt
      const meters=Math.floor(slide)
      if(meters>=4){
        if(!tier){score('DRIFT',12);tier=4}
        bank.points+=Math.max(0,meters-tier)*bank.chain
        bank.title='DRIFT '+meters+' M'
        bank.age=0
        tier=meters
      }
    }else slide=tier=0
    if(p.speed>14 && !p.drifting&&p.height<.15){
      const a=Math.cos(p.yaw),b=Math.sin(p.yaw)
      for(const car of cars){
        const x=car.x-p.x,z=car.z-p.z
        if(!car.active||car.lights||Math.abs(x)>10||Math.abs(z)>10){
          seen.delete(car)
          continue
        }
        const ahead=x*b-z*a,side=Math.abs(x*a+z*b)
        const relative=p.speed-car.speed*Math.cos(p.yaw-car.yaw)
        if(ahead>3.2)seen.set(car,true)
        if(ahead>0||!seen.delete(car))continue
        if(relative>10&&side>2.1&&side<3.85)score('CLOSE CALL',relative>29?35:20)
      }
    }else seen.clear()
    if(bank){
      bank.age+=dt
      if(bank.age>2.7) {
        display={...bank,paid:true,age:0}
        career.save.combo=Math.max(career.save.combo,bank.points)
        career.deposit(bank.points)
        notify({sound:'coin'})
        bank=null
      }
    }
  }
  return {reset,tick,get display(){return display}}
}
