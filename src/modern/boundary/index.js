import * as T from 'three'
import {loadBitmap} from '../shore/mesh.js'
import {receive} from '../facades/video.js'
import plate from '../facades/plating.webp'
import {batches} from './sites.js'
import {verge} from './verge.js'
import {billboards} from './boards.js'
import {substation} from './power.js'
import {freight} from './freight.js'
import {cooling} from './cooling.js'
import {pines} from './woods.js'
import {viaduct} from './viaduct.js'
import {rails} from './rail.js'
import {terrain} from './land.js'
import rock from './shale.webp'
import normal from './shale-normal.webp'
import turf from '../shore/turf.webp'
import bark from '../shore/bark.webp'
import concrete from '../shore/concrete.webp'
import pine from './sprig.webp'

export async function createBoundary({scene,camera,game,renderer}){
  const parent=new T.Group()
  parent.name='Boundary'
  const maps={}
  const feed=receive(renderer)
  await Promise.all(Object.entries({rock,normal,turf,bark,concrete,pine,plate}).map(async([id,data])=>{
    maps[id]=await loadBitmap(data,id!=='normal'&&id!=='plate')
  }))
  const {add,update}=batches(parent)
  const grid={value:new T.Vector4()}
  const ctx={scene,parent,camera,game,add,maps,feed:await feed,plate:maps.plate,grid}
  parent.userData.materialMaps=maps
  const land=terrain(ctx)
  const rail=rails(ctx)
  const deck=viaduct(ctx)
  const woods=pines(ctx)
  const traffic=freight(ctx)
  const power=substation(ctx)
  cooling(ctx)
  const signs=billboards(ctx)
  verge(ctx)
  scene.add(parent)
  return frame=>{
    grid.value.set(frame.time,frame.dusk,frame.rain,frame.damp??frame.rain)
    land(frame)
    rail(frame)
    deck(frame)
    woods(frame)
    traffic(frame)
    power(frame)
    signs(frame)
    update(frame)
  }
}
