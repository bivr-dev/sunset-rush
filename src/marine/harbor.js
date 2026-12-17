import * as T from 'three'
import {studio,ink,night,ice,sun,chalk,rect,gradient,fade,type,korean} from '../places/studio.js'
import {islands,jetties,marks,seaLimits} from './chart.js'
import {island} from './keys.js'
import {radioShore} from '../island/render.js'

const timber=0xa85e56,orange=0xff7c28,teal=0x259690

function jetty(s,{x,y,z,w,d},i){
  const {box,post}=s
  box(x,y-.149,z,w,.116,d,timber)
  const strips=Math.ceil(w/.291)
  for(let j=0;j<strips;j++){
    const px=x+w*((j+.5)/strips-.5)
    box(px,y-.074,z,w/strips-.013,.074,d,[0xd38361,0xdb926f,0xf3ae77,0xd3725c][Math.floor(s.rnd()*4)])
    for(const sd of [-1,1])box(px,y,z+sd*(d*.5-.136),.032,.007,.037,0x794254)
  }
  for(const sd of [-1,1])for(const dir of [-1,1]){
    const px=x+sd*(w/2-.143),pz=z+dir*(d/2-.148)
    post(px,-.48,pz,.113,1.026,0x82475b)
    post(px,.521,pz,.124,.106,white)
    post(px,.61,pz,.124,.047,sd>0?teal:orange)
    if(i===2||i===0)post(px,.671,pz,.103,.09,sun)
  }
  if(i===1)for(let j=0;j<4;j++){
    const u=x+.95+j*.769
    post(u,.217,z-.777,.257,.14,ink,.257,12)
    post(u,.357,z-.777,.167,.003,timber,.167,12)
  }
}

const white=0xffefcd
function marina(s){
  const {box,beam,panel}=s
  const wood=0x834654
  for(const side of [-1,1]){
    const z=195+side*1.571
    box(50.41,.19,z,.164,3.528,.189,wood)
    box(50.41,.546,z,.184,.188,.209,chalk)
    box(50.41,3.705,z,.191,.193,.239,ice)
    beam([50.42,2.43,z],[50.42,3.044,z-side*.645],.064,.066,wood)
  }
  box(50.44,2.921,195,.28,1.128,4.762,night)
  const billboard=s.canvas(208,56,(c,w,h)=>{
    gradient(c,w,h,0x14577b,ink)
    fade(c,104,26,117,49,ice,.29)
    for(const y of [1,53])rect(c,1,y,206,2,ice)
    type(c,'AZURE BAY',104,5,3.26,chalk,{slant:.18})
    korean(c,'애저만 선착장',104,41,18,sun)
  })
  for(const sd of [-1,1])panel(billboard,50.44+sd*.154,2.942,195,4.695,1.08,-sd*Math.PI/2)
  for(const y of [2.876,4.008])box(50.444,y,195,.351,.061,4.932,0x25c4cd)
  s.glow(50.23,3.113,195,ice,3.46,.44)
  for(const side of [-1,1]){
    const z=195+side*1.457
    for(let i=0;i<3;i++)box(52.123+i*.326,.248,z-side*.42,.169,.01,.831,orange)
  }
}
function limits(s){
  const buoy=(x,z)=>{
    s.post(x,-.06,z,.56,.593,0xce354e,.366,6)
    s.post(x,.522,z,.309,.399,chalk,.259,6)
    s.post(x,.919,z,.246,.259,0xd84643,.109,6)
  }
  for(let i=-22;i<=22;i++)buoy(seaLimits.east,i*18)
  for(const z of [seaLimits.north,seaLimits.south])for(let i=0;i<12;i++)buoy(70+i*18,z)
}
export function gate(s,mark,i,game){
  for(const side of [-1,1]){
    const x=mark.x+side*6.48,z=mark.z+side*(i?1.25:3.1)
    s.post(x,-.021,z,.48,.423,ink,.52,8)
    s.post(x,.407,z,.429,.21,white,.389)
    s.post(x,.617,z,.361,1.13,orange,.21)
    s.post(x,1.07,z,.33,.174,white,.281)
    s.post(x,1.75,z,.219,.153,sun)
    const light=s.glow(x,1.858,z,orange,2.188,1)
    s.animate(t=>{
      const pulse=game.career.save.stage===6&&game.life.story?.leg===i
      light.scale.setScalar(pulse?3.76+1.46*Math.sin(t*5.76):1.931)
    })
  }
}

export function harbor(scene,game){
  const root=new T.Group(),s=studio(root)
  const retro=new T.Group()
  retro.name='1996 harbor'
  scene.userData.retroHarbor=retro
  scene.add(retro)
  retro.add(root)
  jetties.forEach((o,i)=>jetty(s,o,i))
  marina(s)
  const offshore=islands.map((o,i)=>o.studio?radioShore(retro,game):island(retro,o,i,game))
  marks.forEach((mark,i)=>gate(s,mark,i,game))
  limits(s)
  s.flush()
  function update(time,dusk,camera){
    root.visible=game.p.x>-164
    if(root.visible)s.tick(time,dusk)
    for(const draw of offshore)draw(time,dusk,camera)
  }
  update.dispose=()=>{
    for(const draw of offshore)draw.dispose()
    s.dispose()
    root.removeFromParent()
    retro.removeFromParent()
    if(scene.userData.retroHarbor===retro)delete scene.userData.retroHarbor
  }
  return update
}
