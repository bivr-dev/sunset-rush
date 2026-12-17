import * as T from 'three'
import {glowMap} from '../art.js'
import {createFigure} from '../people.js'
import {studio,marker,ice,sun,pink} from './studio.js'
import {buildShell} from './architecture.js'
import {furnish} from './fixtures.js'
import {createRoom} from './room.js'
import {stageInterior} from '../modern/inside/index.js'

export {addEntrances} from './entrances.js'

const staff={store:25,diner:21,arms:26,wear:2,arcade:6,club:22,bank:22,shop:27,police:14,dealer:24,clinic:19}
const spotTint={exit:pink,game:sun,hockey:ice,atm:ice,dj:ice,garage:ice,bed:sun,wardrobe:pink,
  decor:0x8cdfff,fridge:0x76ff91,bench:0xff9e42,stereo:0xba88ff}

function cast(s,room){
  const {own,scene,animate}=s
  const shade=own(new T.MeshBasicMaterial({
    map:own(glowMap()),color:0x120426,transparent:true,depthWrite:false,opacity:.93
  }))
  const base=own(new T.PlaneGeometry(2,1.42).rotateX(-Math.PI/2))
  function actor(skin){
    const actor=own(createFigure(scene,skin))
    const shadow=new T.Mesh(base,shade)
    scene.add(shadow)
    return function move(actorPose,time){
      shadow.position.set(actorPose.x,(actorPose.y||0)+.038,actorPose.z+.05)
      return actor.update({...actorPose,id:actorPose.id??'room-occupant'},time)
    }
  }
  for(const o of room.fixtures){
    const {type,x,z,variant}=o
    if(type==='staff'||type==='dj'){
      const atDoor=type==='staff',person=actor(atDoor?staff[room.place.id]:29)
      const point=atDoor?'counter':'dj'
      animate((t,{p,near})=>{
        const active=near?.id===point
        const yaw=Math.PI-Math.atan2(p.x-x,Math.max(2,p.z-z))*.62
        person({x,z,yaw,talk:active,wave:!active&&atDoor&&t%12<1.2},t)
      })
    }
    if(type==='mannequin')actor(variant<0?7:9)({x,z,y:.16,yaw:Math.PI+variant*.38},0)
    if(type==='dancer'){
      const person=actor([4,1,6,24][variant])
      animate(t=>{
        const phase=t*Math.PI*4+variant*3,step=Math.cos(phase)
        const yaw=Math.PI+(variant%2?1:-1)*1.12+step*.21
        const body=person({x:x+.11*Math.sin(phase*.5),z,y:.06-.056*step,yaw},t)
        body.bones[3].rotation.z=-1.65-step*.82
        body.bones[4].rotation.x=1.12
        body.bones[5].rotation.z=1.84+Math.sin(phase)*.77
        body.bones[6].rotation.x=.92
      })
    }
  }
  return actor(0)
}

function buildRoom(renderer,room,save,preview){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,16/9,.06,45)
  scene.background=new T.Color(0x18142c)
  const s=studio(scene,room.place.id.charCodeAt(0)*1023)
  buildShell(s,room,save)
  furnish(s,room,save)
  const legacy=scene.children.slice()
  const hero=preview?null:cast(s,room)
  const markers=(preview?[]:room.spots).map(o=>{
    const mark=s.own(marker(scene,o.x,o.z,o.id==='exit'?.48:.57,spotTint[o.id]||room.place.color))
    return {mark,o}
  })
  const first=scene.children.length
  s.flush()
  legacy.push(...scene.children.slice(first))
  const interior=stageInterior(renderer,scene,legacy,room,save)
  if(interior)s.own(interior)
  function draw(r,t,save,life){
    const render=()=>interior?interior.render(camera,t,r):renderer.render(scene,camera)
    const {p,near}=r
    hero?.({...p,skin:save.outfit||0,eating:life?.eating||0,foodItem:life?.foodItem,parcel:!!(save.pickup||life?.story?.job)},t)
    s.tick(t,r)
    for(const {mark,o} of markers){
      mark.group.visible=!life?.clean
      if(mark.group.visible)mark.tick(t,near?.x===o.x&&near?.z===o.z)
    }
    const canvas=renderer.domElement
    const width=canvas.clientWidth||canvas.width,height=canvas.clientHeight||canvas.height
    const aspect=width/(height||1)
    if(aspect!==camera.aspect){
      camera.aspect=aspect
      camera.fov=54+Math.max(0,1.6-aspect)*15
      camera.updateProjectionMatrix()
    }
    if(preview){
      // Show the selected product to the left of the purchase window. The
      // simulation keeps the original furniture until the sale is confirmed.
      const target=room.fixtures.find(o=>o.type===(preview.key==='stereo'?'hiFi':preview.key))
      if(target){
        const side=target.type==='hiFi'||room.place.id==='flat'
        camera.position.set(target.x-(side?3.52:.65)*Math.sign(target.x),2.19,target.z+(side?.535:3.84))
        camera.lookAt(target.x,1.16,target.z)
      }else{
        const k=room.place.width*.758
        camera.position.set(0,6.27+k*.084,k)
        camera.lookAt(0,.81,-.68)
      }
      camera.setViewOffset(width,height,Math.round(width*.238),0,width,height)
      render()
      return
    }
    // Raise the angle as Rio walks behind tall cabinets along the rear wall.
    const back=Math.min(1,Math.max(0,-(p.z+1.25)/3.36))
    const wide=r.place.id==='villa'?1.14:0
    camera.position.set(p.x*.75,4.8+back*2.56+wide*.51,7.1+p.z*.46+wide)
    camera.rotation.x=-.48-back*.151
    render()
  }
  return {draw,dispose:s.dispose}
}

export function createInteriors(renderer,game){
  let current,key
  function draw(room,time){
    if(!room)return
    const save=game.career.save
    const h=(save.clock??1080)/60
    const light=h<5||h>19?'night':h>16||h<8?'sunset':'day'
    const d=room.decor
    const panel=game.life?.panel
    const preview=d&&(panel?.decorPreview||panel?.items?.[panel.selected]?.decorPreview)
    const extras=d?[d.theme,d.fridge,d.stereo,d.bench,d.mealDay===save.day,d.gearDay===save.day].join('/'):''
    const state=room.place.id+light+!!save.rain+extras+(preview?'preview'+(preview.key??preview.theme):'')
    if(key!==state){
      current?.dispose()
      let plan=room
      if(preview){
        const proposal=preview.key?{[preview.key]:true}:{theme:preview.theme}
        plan=createRoom(room.place,{decor:{[room.place.id]:{...d,...proposal}}})
      }
      current=buildRoom(renderer,plan,save,preview)
      key=state
    }
    current.draw(room,time,save,game.life)
  }
  draw.dispose=()=>{current?.dispose();current=key=null}
  return draw
}
