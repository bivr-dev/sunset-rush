import * as T from 'three'
import bark from './bark.webp'
import barkNormal from './bark-normal.webp'
import {loadBitmap} from './mesh.js'
import planks from './planks.webp'
import planksNormal from './planks-normal.webp'
import {sailboats,gulls} from './marine.js'
import {lighthouse,lifesavers} from './rescue.js'
import {beach} from './beach.js'
import {pier} from './pier.js'
import {parkMaps,recreation} from './parks.js'
import sand from '../assets/sand-base.webp'
import sandNormal from '../assets/sand-normal.webp'
import {marina} from './marina.js'
import {islets} from './islands.js'
import {palms} from './palms.js'
import {wake} from './wake.js'
import {characterModels} from '../people/outfits.js'

export async function createShore({scene,city,camera,game,shared,planar}){
  const [barkMap,barkN,plankMap,plankN,grounds,sandMap,sandN,models]=await Promise.all([
    loadBitmap(bark,true),loadBitmap(barkNormal,false),loadBitmap(planks,true),loadBitmap(planksNormal,false),parkMaps(),
    loadBitmap(sand,true),loadBitmap(sandNormal,false),characterModels()
  ])
  const root=new T.Group()
  root.name='shore'
  scene.add(root)
  const maps={...grounds,sand:sandMap,sandN,plankMap,plankN}
  const spray=wake(root,shared?.userData.retroHarbor?.userData.spray)
  const slips=marina(root,maps,game)
  const reefs=islets(root,maps,game)
  const landmarks=recreation(root,city,grounds)
  const trees=palms(root,city.solids,barkMap,barkN)
  const marine=sailboats(root)
  const flock=gulls(root)
  const stations=lifesavers(root)
  const lookout=lighthouse(root)
  const club=beach(root,city,maps,models)
  const market=pier(root,plankMap,plankN,grounds.concrete,planar?.uniforms)
  return frame=>{
    landmarks(camera,frame)
    market(camera,frame)
    spray(frame)
    slips(camera,frame)
    reefs(camera,frame)
    club(camera,frame)
    stations(camera,frame)
    lookout(camera,frame)
    marine(camera,frame)
    flock(camera,frame)
    trees(camera,frame)
  }
}
