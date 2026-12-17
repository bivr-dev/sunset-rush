import {damagePose} from './action/body.js'
import {makeCar} from './cars.js'
import {elevation} from './world.js'

export function motorpool(scene) {
  const rigs=new Map()
  return function paintCars(cars,focus,time) {
    for(const val of rigs.values())val.root.visible=false
    for(const car of cars){
      const dx=car.x-focus.x,dz=car.z-focus.z
      if(!car.active||car.kind==='bike'||car.kind==='boat'||car.kind==='firetruck'||car.kind==='ambulance'||dx*dx+dz*dz>220*220)continue
      const key=car.id
      let rig=rigs.get(key)
      if(!rig||rig.kind!==car.kind||rig.paint!==car.paint||rig.kit!==car.kit){
        if(rig)scene.remove(rig.root)
        rig=makeCar(car.kind,car.paint,car.kit)
        rig.kit=car.kit
        rig.paint=car.paint
        rig.kind=car.kind
        rigs.set(key,rig)
        scene.add(rig.root)
      }
      const root=rig.root
      root.visible=true
      root.position.set(car.x,elevation(car.x,car.z)+(car.height||0)+(car.rampHeight||0),car.z)
      const pitch=car.rampHeight?.165:(car.vy||0)*.016
      root.rotation.set(pitch,-car.yaw,0,'YXZ')
      rig.shadow.rotation.x=-pitch
      rig.shadow.position.y=.019-(car.height||0)/Math.cos(pitch)
      rig.shadow.scale.x=1+(car.height||0)*.06
      rig.pose(car.speed,car.steer,car.brake,time,car.lights)
      damagePose(rig,car,time)
    }
  }
}
