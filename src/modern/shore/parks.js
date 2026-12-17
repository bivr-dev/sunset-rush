import {parks} from '../../world.js'
import {loadBitmap} from './mesh.js'
import {sites} from './site.js'
import {cinema} from './cinema.js'
import {freight} from './freight.js'
import {gardens,plaza} from './gardens.js'
import turfBase from './turf.webp'
import turfNormal from './turf-normal.webp'
import floorBase from './concrete.webp'
import floorNormal from './concrete-normal.webp'

export async function parkMaps(){
  const [turf,turfN,concrete,concreteN]=await Promise.all([
    loadBitmap(turfBase,true),loadBitmap(turfNormal,false),loadBitmap(floorBase,true),loadBitmap(floorNormal,false)
  ])
  return {turf,turfN,concrete,concreteN}
}

export function recreation(root,city,maps){
  const makers={park:gardens,plaza,freight,yard:cinema}
  return sites(root,city,maps,parks.map(p=>[p,makers[p.type]]))
}
