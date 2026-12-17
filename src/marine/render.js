import * as T from 'three'
import {clamp,elevation} from '../world.js'
import {glowMap} from '../art.js'
import {createFigure} from '../people.js'
import {launchModel,bikeModel} from './machines.js'
import {seaLevel,wave} from './chart.js'
import {harbor} from './harbor.js'
import {spray} from './water.js'
import {retroSpecial,marineMatrices} from '../modern/cars/retro.js'

function vehicle(scene,car){
  const {kind,paint}=car
  const bike=kind==='bike'
  const root=new T.Group(),rig=new T.Group()
  root.add(rig)
  scene.add(root)
  const model=new T.Group()
  model.matrixAutoUpdate=false
  marineMatrices.set(car,model.matrix)
  retroSpecial(scene).add(model)
  const s=bike?bikeModel(model,paint):launchModel(model,paint,car.coastGuard)
  const panels=[]
  model.traverse(part=>{if(part.isMesh&&part.material?.color)panels.push(part.material)})
  const rider=s.own(createFigure(rig))
  rig.name='Marine rider '+car.id
  rig.userData.marineRider=true
  const shade=new T.Mesh(
    s.own(new T.PlaneGeometry(bike?2:4.64,bike?4.15:8.326).rotateX(-Math.PI/2)),
    s.own(new T.MeshBasicMaterial({color:0x15112e,map:s.own(glowMap()),transparent:true,depthWrite:false,opacity:.78}))
  )
  root.add(shade)
  function pose(t,p,skin,range){
    const occupied=(p===car||car.sailor)&&!car.wreck
    const shown=occupied&&range<110
    const speed=clamp(Math.abs(car.speed)/(bike?25:24))
    root.rotation.y=-car.yaw
    root.position.set(car.x,bike?elevation(car.x,car.z)+(car.rampHeight||0):seaLevel,car.z)
    shade.position.y=.012
    shade.material.opacity=car.height>0?.78/(1+car.height):.78
    if(bike){
      rig.position.y=car.height||0
      rig.rotation.x=car.rampHeight?.164:(car.vy||0)*.018
      rig.rotation.z=car.wreck?1.34:occupied?-car.steer*(.422*speed+.042)*Math.sign(car.speed):-.116
    }else{
      const crest=wave(t,car.x,car.z)
      rig.position.y=.048*crest+.083*speed-(car.wreck?.349:0)
      rig.rotation.x=.025*crest+speed*(.031+.042*Math.sin(t*7.48+car.x))
      rig.rotation.z=(car.heel||0)+.022*Math.cos(t*2.3+car.z)+(car.wreck?.164:0)
    }
    root.updateMatrix()
    rig.updateMatrix()
    model.matrix.multiplyMatrices(root.matrix,rig.matrix)
    model.matrixWorldNeedsUpdate=true
    const damage=car.wreck?.109:car.burning?.42:(car.hp??100)<35?.669:1
    for(const m of panels)m.color.setScalar(damage)
    rider.mesh.visible=!!shown
    if(shown)rider.update({skin:car.sailor?car.skin:skin,ride:kind,y:0,speed:0,yaw:0},t)
    s.tick(t,car)
  }
  function dispose(){
    root.removeFromParent()
    model.removeFromParent()
    marineMatrices.delete(car)
    s.dispose()
  }
  return {root,model,pose,dispose,kind,paint}
}

export function createMarineFX(scene,game){
  const rigs=new Map(),shoreline=harbor(scene,game),wake=spray(scene)
  function update(time,dusk,camera){
    const p=game.p,save=game.career.save
    shoreline(time,dusk,camera)
    wake(time,dusk,p,game.life.marine.boats)
    for(const [car,rig] of rigs){
      if(!game.cars.includes(car)||rig.kind!==car.kind||rig.paint!==car.paint){
        rig.dispose()
        rigs.delete(car)
      }else rig.root.visible=rig.model.visible=false
    }
    for(const car of game.cars){
      if(!car.active||car.kind!=='bike'&&car.kind!=='boat')continue
      const d=Math.hypot(car.x-p.x,car.z-p.z)
      if(d>197)continue
      if(!rigs.has(car))rigs.set(car,vehicle(scene,car))
      const rig=rigs.get(car)
      rig.root.visible=rig.model.visible=true
      rig.pose(time,p,save.outfit||0,d)
    }
  }
  update.dispose=()=>{
    for(const rig of rigs.values())rig.dispose()
    rigs.clear()
    shoreline.dispose()
    wake.dispose()
  }
  return update
}
