import * as T from 'three'
import {places} from '../places/index.js'
import {marker} from '../places/studio.js'
import {createAtmosphere} from './atmosphere.js'
import {createTerrain} from './terrain.js'
import {createBoundary} from './boundary/index.js'
import {createAction} from './action/index.js'
import {createCast} from './people/index.js'
import {createInside} from './inside/index.js'
import {createShore} from './shore/index.js'
import {createCars} from './cars/index.js'
import {reflectionProbe} from './reflections.js'
import {createFinish} from './finish.js'
import {createFacades} from './facades/index.js'
import {createAirlines} from './century/ferry.js'
import {createCordon} from './century/cordon.js'
import {buildSkyrail} from './century/rail.js'
import {createAlloy} from './century/industrial.js'
import {buildDistrict} from './century/district.js'
import {createSkyline} from './skyline.js'
import {createFurniture} from './furniture.js'
import {createPlanar} from './planar.js'
import {createOcean} from './ocean.js'
import {createJunctions} from './junctions.js'

function entries({scene,game}){
  const doors=places.map(place=>({...marker(scene,place.x,place.z,.91,place.color,.159),place}))
  return ({time,p,preview})=>{
    for(const d of doors){
      const dist=Math.hypot(d.place.x-p.x,d.place.z-p.z)
      d.group.visible=!preview&&dist<28&&!game.life.clean
      if(d.group.visible)d.tick(time,dist<3.2)
    }
  }
}

export async function createModern(ctx){
  const {game,camera,renderer,settings,shared,vehicles,legacy,city}=ctx
  const capabilities={
    get quality(){return settings.detail},
    type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
  }
  const scene=new T.Scene()
  const args={...ctx,scene,capabilities}
  const planar=args.planar=createPlanar(args)
  const reflections=reflectionProbe(args)
  args.probe=reflections.probe
  const [sky,terrain,shore,cars,facades,furniture,castUpdate,boundary,alloy]=await Promise.all([
    createAtmosphere(args),createTerrain(args),createShore(args),createCars(args),createFacades(args),createFurniture(args),createCast(args),createBoundary(args),createAlloy(args)
  ])
  await createInside(args)
  const action=createAction(args)
  const ocean=createOcean(args,sky)
  const display=createFinish(args,sky)
  const doors=entries(args)
  args.alloy=alloy
  const flights=createAirlines(args)
  const rail=buildSkyrail(args)
  const cordon=createCordon(args)
  const junctions=createJunctions(args)
  const skyline=createSkyline(args,sky)
  const district=buildDistrict(args,sky)
  legacy.add(vehicles)
  if(shared.userData.retroHarbor)legacy.add(shared.userData.retroHarbor)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  let info,first=true,previousQuality,jetDistance=999,presenting=false
  function render(show=null){
    if(presenting!==!!show){first=true;presenting=!!show}
    camera.updateMatrixWorld()
    const {p,time,cars:list}=show||game
    // A century of artificial light changes the sky, never the clock.
    const sunny=show?0:settings.daylight||0,midnight=show?0:settings.dusk
    const dusk=.52+.48*midnight-.485*sunny
    const rain=show?0:settings.rain
    const frame={time,p,cars:list,dusk,midnight,sunny,rain,preview:presenting,
      damp:.74-.39*sunny+.06*midnight,low:settings.detail===0,focus:p}
    if(previousQuality!==capabilities.quality){
      first=true
      previousQuality=capabilities.quality
    }
    sky.update(frame,camera)
    ocean.update(frame)
    terrain(frame)
    cars(frame)
    action(frame)
    if(!show)castUpdate(frame)
    shore(frame)
    facades(frame)
    furniture(frame)
    alloy.update(frame)
    jetDistance=flights(frame)
    rail(frame)
    cordon(frame)
    junctions(frame)
    skyline(frame)
    district(frame)
    boundary(frame)
    doors(frame)
    reflections.patch()
    if(first)renderer.shadowMap.needsUpdate=true
    planar.mute()
    reflections.collect(frame,first)
    // The reflection and main view use one shadow map for this sun and pose.
    // Refresh on the first of the two draws, after the car rejoins the scene.
    renderer.shadowMap.needsUpdate=true
    planar.update(frame,ocean.sea)
    first=false
    info=display(frame)
  }
  function stats(){
    return {...info,quality:capabilities.quality,shadowSize:sky.direct.shadow.map?.width,
      cubeSize:reflections.probe.texture.image[0].width,mirrorSize:planar.size(),probe:reflections.count(),planar:planar.count(),position:camera.position.toArray(),rotation:camera.rotation.toArray(),fov:camera.fov,
      view:camera.matrixWorld.toArray(),projection:camera.projectionMatrix.toArray(),
      sun:sky.dir.clone().add(camera.position).project(camera).toArray(),type:capabilities.type}
  }
  function restore(){
    // Render targets lost their pixels. Rebuild the radiance cache and
    // require six fresh probe faces before it can be sampled again.
    sky.restore()
    first=true
  }
  return {scene,render,stats,restore,get jetDistance(){return jetDistance},hasCars:true,hasCast:false}
}
