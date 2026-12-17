import * as T from 'three'
import {Batch} from './mesh.js'
import {artwork} from './atlas.js'
import {showroom} from './displays.js'
import {createMaterials} from './materials.js'
import {lotsFor,renderLot} from './architecture.js'

export async function createFacades({scene,city,camera,renderer,probe}){
  const art=artwork()
  const materials=await createMaterials(art,probe,renderer)
  const blocks=new Map()
  const root=new T.Group()
  root.name='Port Azure, 2096'
  const lotsList=lotsFor(city)
  const dealer=lotsList.find(lot=>lot.front?.id==='dealer')
  for(const lot of lotsList){
    if(!blocks.has(lot.block))blocks.set(lot.block,[])
    blocks.get(lot.block).push(lot)
  }
  const visible=[]
  for(const [id,lots] of blocks){
    const group=new T.Group()
    group.name='Block '+id
    const layers={shell:new Batch(true),ornament:new Batch(),glass:new Batch()}
    for(const lot of lots)renderLot(layers,lot,art)
    const shell=layers.shell.mesh(materials.wall,'Masonry and shopfronts')
    if(!shell)continue
    const detail=layers.ornament.mesh(materials.wall,'Ledges and metalwork',false)
    const glass=layers.glass.mesh(materials.glass,'Reflective storefronts',false)
    group.add(shell)
    if(detail){detail.receiveShadow=true;group.add(detail)}
    if(glass)group.add(glass)
    root.add(group)
    const sphere=shell.geometry.boundingSphere
    visible.push({group,shell,detail,glass,x:sphere.center.x,z:sphere.center.z})
  }
  scene.add(root)
  let exhibits
  return function update(state){
    materials.sync(state)
    const {x,z}=camera.position
    if(exhibits===undefined){
      exhibits=showroom(dealer,scene)||null
      if(exhibits)root.add(exhibits)
    }
    if(exhibits){
      exhibits.visible=(x-dealer.front.wall)*dealer.front.side>-1.1&&(x-dealer.x)**2+(z-dealer.z)**2<86*86
      if(exhibits.visible)exhibits.userData.update(camera.position,state.low)
    }
    for(const b of visible){
      const dx=b.x-x,dz=b.z-z,d2=dx*dx+dz*dz
      b.group.visible=d2<(state.low?290*290:482*482)
      if(b.detail)b.detail.visible=d2<(state.low?86*86:134*134)
      if(b.glass)b.glass.visible=d2<(state.low?102*102:142*142)
      b.shell.castShadow=d2<136*136
      const distance=state.low?d2*1.58:d2
      const level=distance>312*312?3:distance>207*207?2:distance>127*127?1:0
      const geometry=b.shell.geometry
      geometry.setDrawRange(0,geometry.userData.distances[level])
    }
  }
}
