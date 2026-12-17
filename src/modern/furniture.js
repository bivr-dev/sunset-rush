import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {localCopies} from './street-kit.js'
import {clearRoad,contacts,distribution,streetSites,streetscape} from './shore/street-stock.js'
import {bench,fixture,luminaire,recycle,regulator} from './shore/fittings.js'
import {editions,kiosk,panels} from './shore/press.js'
import {maps} from './terrain.js'
import hydrant from './assets/hydrant.glb'
import hydrantBase from './assets/hydrant-base.webp'
import hydrantNormal from './assets/hydrant-normal.webp'
import hydrantARM from './assets/hydrant-arm.webp'

export async function createFurniture(ctx){
  const {scene,camera}=ctx
  const [{scene:model},textures]=await Promise.all([
    new GLTFLoader().parseAsync(hydrant.buffer.slice(hydrant.byteOffset,hydrant.byteOffset+hydrant.byteLength),''),
    maps(hydrantBase,hydrantNormal,hydrantARM,false)
  ])
  for(const texture of new Set(Object.values(textures))){
    texture.flipY=false
    texture.needsUpdate=true
  }
  let modelGeo
  model.traverse(node=>{if(node.isMesh)modelGeo=node.geometry})
  const {seats,bins,press,hydrants,lamps}=streetSites()
  const utility=streetscape(ctx.probe),sheet=editions(ctx.probe)
  const base=contacts(scene,[[seats,1.46,3.411],[press,1.312,2.211,.309],[lamps,.991,1.009],[bins,1.37,1.37],[hydrants,.797,.817]])
  const pipe=new T.MeshStandardMaterial({...textures,roughness:.76,metalness:.34})
  const bulb=new T.MeshBasicMaterial({vertexColors:true})
  const sightline=clearRoad([utility,pipe,bulb,sheet,base.material],camera)
  const draw=[
    base.show,
    localCopies(scene,'Pressure regulators',regulator(),utility,hydrants,63),
    localCopies(scene,'Blender hydrants',modelGeo,pipe,hydrants,63),
    distribution(scene,'Azure Tribune boxes',kiosk,utility,press,69,30,
      {label:'Azure Tribune covers',geometry:panels(),material:sheet}),
    distribution(scene,'Promenade benches',bench,utility,seats,93,32),
    distribution(scene,'Recycling bins',recycle,utility,bins,68,28),
    distribution(scene,'Beach luminaires',fixture,utility,lamps,185,27,
      {label:'Road lamps',geometry:luminaire(),material:bulb})
  ]
  return frame=>{
    const {p,dusk,low}=frame
    sightline(p)
    utility.userData.bind(frame,ctx.alloy)
    bulb.color.setScalar(.41+dusk*5.7)
    sheet.color.setScalar(.83+.62*dusk)
    for(const show of draw)show(p,low)
  }
}
