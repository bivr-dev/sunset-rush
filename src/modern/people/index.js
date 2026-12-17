import * as T from 'three'
import {closet} from '../../people/rig.js'
import {equip} from '../../people/equipment.js'
import {outfits} from '../../people/wardrobe.js'
import {characterModels} from './outfits.js'
import {fabric} from './textiles.js'
import {palette,express} from './expression.js'
import {footsteps} from './footing.js'

// Rest coordinates from actor() in people/rig.js. Positions are centimetres.
const bind=[
  [0,90,0],[0,90,0],[0,152,-1],
  [-25,135,0],[-25,104,0],[25,135,0],[25,104,0],
  [-10,90,0],[-10,48.5,0],[-10,8.5,0],
  [10,90,0],[10,48.5,0],[10,8.5,0]
].map(([x,y,z])=>new T.Matrix4().makeTranslation(-x,-y,-z))
const at=new T.Vector3()
let wardrobe

const rigs=new WeakMap()
function applyBind(mesh,id,time,near,focus,target){
  // Share animated joints, but keep a separate GPU palette. The renderer caches the shadow
  // pass by skeleton identity and can reuse it in the first frame of the other era.
  let skeleton=rigs.get(mesh.skeleton)
  if(!skeleton){
    skeleton=palette(mesh.skeleton,bind)
    const original=mesh.skeleton
    rigs.set(original,skeleton)
    function release(){
      skeleton.dispose()
      rigs.delete(original)
      mesh.removeEventListener('removed',release)
    }
    mesh.addEventListener('removed',release)
  }
  let glance=0
  if(target&&near&&!focus){
    const x=target.x-at.x,z=target.z-at.z
    const d2=x*x+z*z
    if(d2>.42&&d2<52){
      const s=Math.sin(mesh.rotation.y),c=Math.cos(mesh.rotation.y)
      const a=Math.atan2(s*z-c*x,-s*x-c*z)
      glance=Math.max(-.59,Math.min(.59,a))*T.MathUtils.smoothstep(2.02-Math.abs(a),.43,1.271)*
        (1-T.MathUtils.smoothstep(d2,18,52))
    }
  }
  express(skeleton,bind,id,time,near,focus,glance)
  mesh.skeleton=skeleton
  mesh.updateWorldMatrix(true,true)
  mesh.skeleton.update()
}

async function prepare(){
  const source=await characterModels()
  const clothes=fabric()
  const {geometry,material}=closet()
  const ids=new Map(outfits.map((_,i)=>[geometry(i),i]))
  // Equipment is attached to the original spine in local coordinates. Keep every pivot.
  const props=new Map()
  const actor={spine:new T.Group()}
  for(const id of ['pistol','smg','shotgun','silver','sunshade','rainshade','parcel']){
    props.set(equip(actor,id).geometry,source.prop(id))
  }
  return function dress(scene,camera,low=false,time=0,player=null,dusk=0,rain=0){
    clothes.userData.tailorTime.value.set(time,dusk,rain)
    const swaps=[]
    scene.traverseVisible(mesh=>{
      if(!mesh.isMesh)return
      if(!mesh.isSkinnedMesh){
        const prop=props.get(mesh.geometry)
        if(prop){
          swaps.push([mesh,mesh.geometry,null,mesh.castShadow,mesh.receiveShadow,mesh.material])
          mesh.geometry=prop
          mesh.material=clothes
          mesh.castShadow=mesh.receiveShadow=true
        }
        return
      }
      if(mesh.material!==material||mesh.skeleton.bones.length!==bind.length)return
      swaps.push([mesh,mesh.geometry,mesh.skeleton,mesh.castShadow,mesh.receiveShadow])
      const id=ids.get(mesh.geometry)??0
      const distance=mesh.getWorldPosition(at).distanceTo(camera.position)
      const near=distance<(low?7.3:16.4)
      const focus=!!(outfits[id].rio&&player?.combatPose?.aim)
      mesh.geometry=source(id,near?'near':'far')
      const target=player&&outfits[id].rio?camera.position:player
      applyBind(mesh,id,time,near,focus,target)
      mesh.material=clothes
      mesh.castShadow=distance<(low?10:32)
      mesh.receiveShadow=true
    })
    return ()=>{
      for(const [mesh,g,bones,cast,receive,mat=material] of swaps){
        mesh.geometry=g
        if(bones)mesh.skeleton=bones
        mesh.material=mat
        mesh.castShadow=cast
        mesh.receiveShadow=receive
      }
      swaps.length=0
    }
  }
}

export async function loadWardrobe(){
  return wardrobe??=prepare()
}

export async function createCast({shared,cast,camera}){
  const dress=await loadWardrobe()
  const feet=footsteps(cast,camera)
  let restore,release
  cast.userData.restoreCast=()=>{
    restore?.()
    release?.()
    restore=release=null
  }
  return function update({low,time,p,dusk,rain}){
    cast.userData.restoreCast()
    restore=dress(shared,camera,low,time,p,dusk,rain)
    release=feet(low)
  }
}
