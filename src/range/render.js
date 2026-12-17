import * as T from 'three'
import {Batch,flat,paint,surface,texture,glowMap} from '../art.js'
import {letters} from '../letter.js'
import {createFigure} from '../people.js'
import {createActionFX} from '../action/render.js'
import {clamp} from '../world.js'
import {divider} from './index.js'
import {stageInterior} from '../modern/inside/index.js'
import {shootingHall} from '../modern/inside/range.js'

const graphite=0x1d2037,steel=0x414061,ink=0x101327,amber=0xffaf37,teal=0x48f7e4
function gallery(scene){
  const hall=new Batch(),strips=new Batch(),glow=new Batch()
  function lamp(x,y,z,w,h,d,color){
    strips.box(x,y,z,w,h,d,color)
    glow.quad([x-w,y-.55,z],[x+w,y-.55,z],[x+w,y+.55,z],[x-w,y+.55,z],color,.5)
  }
  hall.box(0,-.12,-18,20,.24,56,0x313755)
  hall.box(0,7.3,-18,20,.4,56,0x111628)
  for(let x=-10;x<=10;x+=2)hall.ground(x,.004,-18,.046,56,graphite)
  for(let z=8;z>-46;z-=2)hall.ground(0,.005,z,20,.03,graphite)
  for(let z=5;z>=-45;z-=5){
    hall.box(0,6.75,z,20,.56,.46,steel)
    for(const side of [-1,1]){
      const x=side*9.0
      hall.box(x,3.47,z,1.3,6.95,.6,steel)
      hall.box(x,1.1,z,1.5,2.2,.73,graphite)
      hall.box(x,3.32,z+.33,.18,1.86,.09,teal)
      hall.tube([side*8.7,4.4,z],[side*6.65,6.65,z],.27,.27,steel)
      hall.box(side*4.6,6.38,z,5.5,.24,.77,graphite)
      lamp(side*4.6,6.25,z+.08,4.95,.12,.61,0xffefd2)
      glow.ground(side*4.65,.014,z,8,5,0xb2fff8)
      hall.box(side*9.7,2.4,z-2.48,.6,4.8,4.63,0x314963)
      for(let j=0;j<6;j++)hall.box(side*9.26,2.45,z-j*.68-.85,.35,3.36,.55,j%2?0x333b5e:0x3a466d)
      hall.box(side*9.25,4.82,z-2.45,.72,.22,5,amber)
      strips.box(side*8.93,.61,z-2.45,.58,.1,4.55,teal)
      glow.ground(side*8.5,.013,z-2.5,5.6,7,0x23ffd9)
      for(const y of [1.28,3.92])hall.box(side*8.28,y,z,.27,.21,.58,0x2c3251)
      hall.ground(side*7.46,.012,z,.12,5,amber)
      hall.ground(side*7.06,.012,z,.28,.16,0xffdd6f)
    }
    if(z<0){
      hall.ground(0,.016,z,15.9,.2,0x191d39)
      hall.ground(0,.018,z,15.5,.042,0x767e99)
    }
  }
  for(const side of [-1,1]){
    hall.box(side*9.85,3.6,-18,.36,7.2,56,graphite)
    hall.box(side*3.1,6.89,-18,.19,.36,56,ink)
    hall.box(side*6,.42,-.24,.44,.84,5.5,graphite)
    hall.box(side*6,.86,-.24,.54,.12,5.55,amber)
    hall.ground(side*3,.013,-.15,5.86,4.02,0x22263f)
    hall.ground(side*5.4,.015,-.14,.08,3.8,0xffffff)
    hall.ground(side*3.2,.015,-.16,.064,3.42,0x996c68)
    for(let j=0;j<11;j++)hall.ground(side*5,.016,-1.9+j*.36,.32,.084,0x769399)
  }
  hall.box(0,3.6,-46,20,7.2,.6,0x45517c)
  hall.box(0,2.1,-45.55,18,4.2,.44,graphite)
  for(let x=-8;x<9;x++)hall.box(x,2.1,-45.15,.88,3.8,.48,steel)
  for(let x=-5.85;x<6;x+=.47)hall.ground(x,.022,-2,.19,.42,amber,.42)
  hall.ground(0,.019,-2,12,.48,ink)
  hall.box(0,3.6,9.8,20,7.2,.45,graphite)
  const signs=new Batch()
  const plate=surface(384,174)
  paint(plate,'#131931',0,0,384,128)
  paint(plate,'#ed8753',0,0,384,6)
  letters(plate,'HARBOR',191,17,8,'#f4e0b4',{align:'center',slant:.16})
  letters(plate,'RANGE  /  96',193,87,3.66,'#3af7de',{align:'center',slant:.12})
  signs.quad([-7.7,2,-44.8],[7.7,2,-44.8],[7.7,7.1,-44.8],[-7.7,7.1,-44.8],0xffffff,1,[0,46/174,1,1])
  paint(plate,'#16213f',0,128,384,46)
  for(let i=0;i<4;i++){
    const z=-(i+1)*10
    letters(plate,(i+1)+'0M',i*96+48,136,4.3,'#ffde78',{align:'center',slant:.12})
    for(const side of [-1,1]){
      const x=side*6.78
      hall.box(x,3.91,z,1.98,1.0,.19,0x618397)
      hall.box(x,5.25,z,.07,1.96,.08,steel)
      signs.quad([x-.93,3.48,z+.13],[x+.93,3.48,z+.13],[x+.93,4.34,z+.13],[x-.93,4.34,z+.13],0xffffff,1,[i*.25,0,(i+1)*.25,46/174])
    }
  }
  scene.add(hall.mesh(),strips.mesh(),signs.mesh(flat({map:texture(plate)})),
    glow.mesh(flat({map:glowMap(),blending:T.AdditiveBlending,transparent:true,opacity:.47,depthWrite:false})))
  const b=new Batch(),{x,z,w,h,d}=divider
  b.box(x,h/2,z,w,h,d,0x34304c)
  b.box(x,h/2,z+d/2,w-.23,h-.24,.07,graphite)
  for(const side of [-1,1]){
    b.box((w/2-.08)*side,h/2,z,.12,h,d+.08,amber)
    for(const y of [.44,1.2,1.96]){
      for(const v of [-1,1])b.tube([side*1.03,y,z+d/2+.08],[side*.65,y+.24*v,z+d/2+.08],.065,.065,amber)
    }
  }
  const cover=b.mesh()
  scene.add(cover)
  return cover
}

function bullseye(scene){
  const b=new Batch(),base=new Batch(),track=new Batch()
  base.box(0,.19,-.14,1.1,.18,.48,ink)
  base.box(0,.51,-.13,.2,.72,.18,steel)
  base.box(0,.2,.111,.62,.065,.036,teal)
  track.box(0,.07,0,15.7,.115,.32,0x12142b)
  track.box(0,.109,.157,15.6,.038,.062,0x91a3ba)
  for(const [z,r,color] of [[-.07,1.07,ink],[-.04,1.01,0xfff0ad],[0,.94,0xe23551],[.018,.7,0xfff5e4],[.035,.5,0xff384a],[.05,.26,0xffe76c],[.075,.105,ink]]){
    b.tube([0,0,z-.08],[0,0,z],r,r,color,24,true)
  }
  const disc=b.mesh(),sled=base.mesh(),rail=track.mesh()
  scene.add(disc,sled,rail)
  return {disc,sled,rail}
}

function build(scene,arena,renderer){
  scene.background=new T.Color(0x16172a)
  scene.fog=new T.Fog(0x354262,18,88)
  const actor=createFigure(scene),fx=createActionFX(scene,arena)
  const start=scene.children.length
  const cover=gallery(scene),discs=[bullseye(scene),bullseye(scene)]
  const room={place:{id:'range',width:20},bounds:{x:10,north:-46,south:10}}
  const legacy=scene.children.slice(start)
  const hall=stageInterior(renderer,scene,legacy,room,arena.career.save,
    s=>shootingHall(s,room,divider,cover,discs))
  const shadow=new T.Mesh(new T.CircleGeometry(.69,14).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x111024}))
  shadow.scale.z=.7
  scene.add(shadow)
  legacy.push(shadow)
  return ()=>{
    const {p,life,career,time}=arena,save=career.save
    cover.visible=arena.solids.includes(divider)
    shadow.position.set(p.x,.026,p.z)
    actor.update({...p,id:'range-player',y:0,skin:save.outfit,carried:save.weapon,shells:save.ammo.shotgun},time)
    fx(time)
    for(const [i,{disc,sled,rail}] of discs.entries()){
      const target=life.people[i]
      disc.visible=sled.visible=rail.visible=!!target
      if(!target)continue
      rail.position.z=target.z
      sled.position.set(target.x,0,target.z)
      const fall=target.hp?0:clamp((time-target.hitAt)*3.65)
      disc.rotation.x=-fall*Math.PI*.48
      disc.position.set(target.x,target.centerY-fall*1.03,target.z-.16*fall)
      disc.scale.setScalar(target.radius)
      disc.material.color.setRGB(1+fall*1.9,1+fall*2.7,1+fall*1.3)
    }
    if(hall)hall.render(arena.camera,time,arena)
    else renderer.render(scene,arena.camera)
  }
}

export function createRangeRenderer(renderer,game){
  let update
  const scene=new T.Scene()
  return ()=>{
    const range=game.life.range,{arena}=range,{camera}=arena
    update??=build(scene,arena,renderer)
    const canvas=renderer.domElement
    const width=canvas.clientWidth||canvas.width,height=canvas.clientHeight||canvas.height
    if(camera.aspect!==width/height){camera.aspect=width/height;camera.updateProjectionMatrix()}
    range.camera()
    update()
  }
}
