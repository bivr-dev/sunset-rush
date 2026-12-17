import * as T from 'three'
import {attachEffects} from './link.js'
import {opponent} from './ghost.js'
import {shards} from './shards.js'
import {recordings} from './tapes.js'
import {stuntRamps} from './ramps.js'
import {waterSpray} from './spray.js'
import {drivingEffects} from './drift.js'
import {volumes,SOOT,STEAM,SMOKE,FIRE,BLAST,ASH} from './volumes.js'
import {clamp} from '../../world.js'

// The original emitters decide when and where every plume, projectile and
// piece of debris is born. This sink only changes the shape of each sample.
export function createAction({scene,camera,shared,game,settings}){
  const group=new T.Group()
  group.name='Road effects'
  scene.add(group)
  const vehicles=scene.getObjectByName('Modern road vehicles')
  const ghost=opponent(group,vehicles)
  const vapor=volumes(group,camera)
  const metal=shards(group)
  const lights=scene.userData.actionLights=[]
  const spray=waterSpray(group)
  const roads=drivingEffects(group,vehicles,vapor,metal,light)
  const initialBatches=group.children.slice()
  const ramps=stuntRamps(group)
  const tapes=recordings(group,game,light)
  let cloud=[],rubber=[],source,kind,fireIndex,smokeIndex,beamIndex,hot,ready=false
  function light(x,y,z,radius,color,intensity){
    if(radius>0&&intensity>0)lights.push({x,y,z,radius,color,intensity})
  }
  function event(e){
    source=e
    kind=e.kind?'engine':e.type
    fireIndex=smokeIndex=beamIndex=0
    hot=0
  }
  function shine(x,y,z,color,width){
    if(kind==='flash'){
      const k=source.gun==='silver'?1.73:source.gun==='shotgun'?1.45:source.gun==='smg'?.79:1
      hot=clamp(1-source.age/(.079*k))
      light(x,source.y,z,width,0xffbc68,2.74*k*hot)
    }
    if(kind==='blast'){
      hot=clamp(1-source.age/.81)
      light(x,y+1.46,z,width*.87,0xff7c1b,4.53*hot)
      const r=clamp(source.age*7)**.48*(1-(1-hot)**2)*2.77
      vapor.add(x,y+1.42+(1-hot)*2.3,z,r*.94,r*.87,r,BLAST,source.id,hot*.78,1.17)
    }
    if(kind==='engine'){
      hot=1
      light(x,y+1.27,z,width,0xff7e18,2.69+.44*Math.cos(source.x+width*7))
    }
  }
  function box(x,y,z,color,w,h,d,spin,smoke,part){
    if(Math.min(w,h,d)<.002)return
    if(smoke){
      const i=smokeIndex++
      if(kind==='engine'){
        const flame=source.burning>0
        const strength=flame?clamp((3.6-y)*.19):0
        vapor.add(x,y,z,w*1.03,h*1.56,d*1.08,SOOT,i*.216,strength,flame?1.68:.96)
      }else if(kind==='blast'){
        if(i%2||settings.detail===0&&i%4)return
        vapor.add(x,y,z,w*1.14,h*1.23,d*1.14,ASH,i*.714,hot*hot*.53,1.46)
      }else if(kind==='steam'){
        vapor.add(x,y,z,w*1.4,h*1.72,d*1.4,STEAM,i*.23,0,1.18)
      }else{
        const f=clamp(1-source.age/(kind==='flash'?.42:.24))
        vapor.add(x,y,z,w*1.58,h*1.75,d*1.58,SMOKE,source.id,0,1.24*f)
      }
      return
    }
    if(kind==='flash'){
      if(part==='case')metal.solid(source.gun,x,y,z,w,h,d,spin)
      else vapor.add(x,y,z,w,h,d,FIRE,source.id,hot,1.87)
      return
    }
    if(kind==='engine'){
      if(part==='ember'){
        metal.streak(x,y,z,x+.014,y+h,z+.018,.014,6.57,.96,.026)
        return
      }
      const i=fireIndex++
      if(settings.detail===0&&i%2)return
      vapor.add(x,y-.08,z,w*1.03,h*1.46,d,FIRE,i*.41,clamp((2.28-y)*.57),1.51)
      return
    }
    if(kind==='blast'){
      if(part!=='shard'){
        // One dense core and a handful of billows replace the overlapping
        // fill cubes. Keep every ejected fragment and its ballistic bounce.
        const i=fireIndex++
        if(i%(settings.detail===0?16:8))return
        vapor.add(x,Math.max(y+.1,h*1.03),z,w*1.17,h*1.42,d*1.19,BLAST,i*.52,hot*.69,1.55)
      }else{
        metal.solid(false,x,y,z,w,h,d,spin)
        if(color===0xff561d){
          const dy=h*.81
          metal.streak(x,y,z,x+Math.sin(spin)*dy,y+dy,z+Math.cos(spin)*dy,w*.88,3.76,.366,.027)
        }
      }
    }
  }
  function line(x,y,z,ax,ay,az,color,width,part){
    const e=source,t=e.age
    if(part==='shock'){
      beamIndex++
      // Dust swept up by the leading edge of the shock front, just above the pavement.
      if(width>.016&&beamIndex%2){
        const s=width*3.7
        vapor.add(ax,ay,az,s,s*.45,s,SMOKE,beamIndex*.27,.31,s*.72)
      }
      return
    }
    if(kind==='swing'){
      metal.streak(x,y,z,ax,ay,az,width*1.31,1,1,.93,.23*(1-t/e.life))
      return
    }
    if(kind==='tracer'&&!beamIndex++&&t<(e.scatter?.079:.114)){
      metal.streak(x,y,z,ax,ay,az,width*.66,4.37,e.enemy?.79:2.56,.74)
      return
    }
    if(kind==='flash'){
      metal.streak(x,y,z,ax,ay,az,width*1.37,8.72,3.21,.57,hot)
      return
    }
    if(kind==='hit'&&!e.car){
      metal.streak(x,y,z,ax,ay,az,width,.79,.68,.52,.63)
      return
    }
    const k=clamp(1-t/e.life)
    metal.streak(x,y,z,ax,ay,az,width*(kind==='blast'?.49:.56),10.1,color===0xff561d?1.24:3.6,.44,k)
  }
  function begin(){
    lights.length=0
    ghost.hide()
    vapor.begin()
    metal.begin()
    ready=false
  }
  function road(a,b){cloud=a;rubber=b}
  function flush(){ready=true}
  attachEffects(shared,settings,{begin,event,box,line,light:shine,flush,road,rival:ghost.show})
  return function draw(frame){
    if(!ready)begin()
    roads(frame,cloud,rubber)
    spray(frame)
    ramps(frame)
    tapes(frame)
    metal.draw()
    vapor.draw(frame)
    // The startup render submits zero-instance batches once so a first shot,
    // skid or explosion never has to wait for its shader program.
    if(initialBatches.length){
      for(const part of initialBatches)part.visible=true
      initialBatches.length=0
    }
    ready=false
  }
}
