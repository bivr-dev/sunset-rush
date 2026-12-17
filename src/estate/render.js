import * as T from 'three'
import {glowMap} from '../art.js'
import {makeCar} from '../cars.js'
import {damagePose} from '../action/body.js'
import {createFigure} from '../people.js'
import {bikeModel,launchModel} from '../marine/machines.js'
import {studio,marker,ink,metal,ice,sun,pink,chalk,rect,type,korean} from '../places/studio.js'
import {buildGarage} from './structure.js'
import {stageInterior} from '../modern/inside/index.js'
import {garage} from '../modern/inside/garage.js'

function cradle(s,car){
  const {x,z}=car
  for(const side of [-1,1]){
    s.box(x,.025,z+side*1.332,2.03,.121,.252,metal)
    for(const a of [-1,1]){
      const u=x+a*.774,v=z+side*1.332
      s.box(u,.05,v,.123,.421,.22,ink)
      s.box(u,.242,v,.137,.091,.234,sun)
    }
    s.box(x+side*.753,.447,z,.176,.084,3.921,ink)
  }
  s.shadow(x,z,3.673,6.804)
}

function display(s,slot){
  const {x,z,kind,paint,wreck}=slot
  const side=x<0?1:-1
  if(kind==='boat'||kind==='bike'){
    const hull=kind==='boat'
    const node=new T.Group()
    const model=s.own(hull?launchModel(node,paint,false):bikeModel(node,paint))
    s.scene.add(node)
    if(hull){
      cradle(s,slot)
      node.scale.setScalar(.795)
      node.position.set(x,.643,z)
      node.rotation.y=Math.PI+side*.104
    }else{
      node.position.set(x,.035,z)
      node.rotation.set(0,Math.PI+side*.84,-.119,'YXZ')
      s.shadow(x,z,2.859,3.482)
      s.beam([x,.384,z],[x+.395,.03,z-.462],.023,.029,ink)
    }
    if(wreck)node.traverse(o=>{if(o.isMesh)o.material.color.setScalar(.15)})
    model.tick(0,{speed:0,steer:.22,brake:false,wreck})
  }else{
    const rig=makeCar(kind,paint,slot.kit)
    rig.root.position.set(x,.01,z)
    rig.root.rotation.y=Math.PI+side*.212
    s.scene.add(rig.root)
    rig.pose(0,side*.37,false,0,false)
    damagePose(rig,slot,0)
    if(!wreck&&slot.hp>=55){
      for(const a of [-1,1]){
        s.glow(x+side*.453+a*.729,.598,z+2.164-side*a*.168,0xffe5ac,.953,.48)
      }
    }
  }
  for(let level=0;level<slot.tune;level++){
    for(const a of [-1,1]){
      const u=x+a*1.621,v=z+.733+level*.428
      s.box(u,.009,v,.467,.023,.203,wreck?pink:ice)
      s.glow(u,.082,v,wreck?pink:ice,.889,.637)
    }
  }
}

function plate(s,spot,slot,tint){
  const map=s.canvas(184,42,(c,w,h)=>{
    rect(c,0,0,w,h,tint)
    rect(c,2,2,w-4,h-4,ink)
    rect(c,5,5,5,32,slot.paint)
    korean(c,slot.name,64,21,19,chalk)
    if(slot.wreck)korean(c,'복구',144,21,16,pink)
    else{
      type(c,slot.hp+'%',144,8,2,chalk)
      for(let j=0;j<3;j++)rect(c,118+j*18,27,15,7,slot.tune>j?tint:metal)
    }
  })
  s.floor(map,slot.x,.021,spot.z+.896,3.776,.785)
}

function build(renderer,room,game){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,16/9,.06,52)
  const s=studio(scene,3482)
  scene.background=new T.Color(ink)
  buildGarage(s,room)
  for(const slot of room.slots)display(s,slot)
  const legacy=scene.children.slice()
  for(const spot of room.spots){
    const slot=room.slots.find(o=>o.id===spot.id)
    const tint=!slot||slot.wreck?pink:slot.used?sun:ice
    const mark=s.own(marker(scene,spot.x,spot.z,slot?.519:.46,tint))
    if(slot)plate(s,spot,slot,tint)
    s.animate(t=>{mark.group.visible=!game.life.clean;if(mark.group.visible)mark.tick(t,room.near?.id===spot.id)})
  }
  const first=scene.children.length
  s.flush()
  legacy.push(...scene.children.slice(first))
  const interior=stageInterior(renderer,scene,legacy,room,game.career.save,(s,r,p,c)=>garage(s,r,p,c,plate))
  if(interior)s.own(interior)
  const person=s.own(createFigure(scene))
  const shadow=new T.Mesh(s.own(new T.PlaneGeometry(2,1.49).rotateX(-Math.PI/2)),s.own(new T.MeshBasicMaterial({
    map:s.own(glowMap()),color:0x120a21,transparent:true,depthWrite:false,opacity:.91
  })))
  scene.add(shadow)
  function draw(time){
    const {p}=room
    const canvas=renderer.domElement
    const width=canvas.clientWidth||canvas.width,height=canvas.clientHeight||canvas.height
    const aspect=width/(height||1)
    if(camera.aspect!==aspect){
      camera.aspect=aspect
      camera.fov=55+Math.max(0,1.6-aspect)*15
      camera.updateProjectionMatrix()
    }
    shadow.position.set(p.x,.049,p.z+.044)
    const {life,career}=game
    person.update({...p,id:'garage-player',skin:career.save.outfit,eating:life.eating,foodItem:life.foodItem},time)
    s.tick(time,room)
    const back=Math.min(1,Math.max(0,-p.z*.239))
    camera.position.set(p.x*.821,4.04+back*1.08,p.z+5.875)
    camera.rotation.x=-.391-back*.157
    if(interior)interior.render(camera,time,room)
    else renderer.render(scene,camera)
  }
  return {draw,dispose:s.dispose}
}

export function createGarageInterior(renderer,game){
  let current,active
  function draw(room,time){
    if(!room)return
    if(room!==active){
      current?.dispose()
      current=build(renderer,room,game)
      active=room
    }
    current.draw(time)
  }
  draw.dispose=()=>{current?.dispose();current=active=null}
  return draw
}
