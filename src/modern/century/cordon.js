import * as T from 'three'
import {Foundry} from './foundry.js'
import {distance,elevation} from '../../world.js'

const amber=0xff9d13,carbon=0x142238,oxide=0x384554,ice=0x52e6ff
const hot=0xff1937,blue=0x1b6aff

// Uses the actual roadblock pose from the pursuit director. All folds align
// with the gaps between the patrol cars. The old traffic cones stay in 1996.
export function createCordon({scene,alloy,game}){
  const g=new Foundry()
  for(const x of [-5.58,-4,-1.25,0,1.25,4,5.58]){
    g.tag(0,.68,.58)
    g.block(x,1.79,0,.489,.488,.096,oxide,.156,.823,.82)
    g.block(x,1.79,.076,.351,.357,.415,amber,.17,.561,.62)
    g.block(x,1.79,.411,.232,.23,.187,carbon,.234)
    g.tag(1,4.86).block(x,1.79,.338,.272,.266,.072,hot,.135,.95,.94)
    g.tag(1,3.52).block(x,1.79,.569,.226,.226,.097,ice,.23)
  }
  for(const side of [-1,1]){
    const x=4.24*side
    g.tag(0,.57,.414).block(x,1.748,.571,2.808,.292,.627,carbon,.238,.887,.671)
    for(const s of [-1,1]){
      g.tag(0,.292,.68).block(x+s*.968,1.751,.073,.134,.282,1.264,oxide,.2,.968,.846)
      g.tag(1,8.1).block(x+s*.968,1.751,1.286,.137,.188,.206,s<0?blue:hot,.19)
      g.tag(1,3.822).box(x,.654,1.75+s*.152,2.38,.046,.025,hot)
    }
    for(let j=0;j<6;j++){
      const u=x+(j-2.5)*.391
      g.tag(1,1.855)
      for(const s of [-1,1]){
        g.box(u,.887+s*.079,1.907,.299,.118,.03,amber,0,s*side*.681)
        g.box(u,.887+s*.079,1.59,.299,.118,.03,amber,0,-s*side*.681)
      }
    }
    g.tag(0,.336,.63).box(x,1.229,1.75,1.846,.111,.177,oxide)
    g.tag(1,1.277).box(x,1.298,1.749,1.466,.025,.104,ice)
  }
  const body=new T.Mesh(g.geometry(),alloy.material)
  body.name='Interceptor · collapsible roadblock'
  body.castShadow=body.receiveShadow=true
  const signal=new Foundry()
  for(const s of [-1,1]){
    for(const u of [-1,1]){
      const x=4.24*s+.958*u
      signal.tag().block(x,1.748,1.496,.121,.149,.173,u>0?hot:blue,.213)
    }
    for(let i=0;i<4;i++)signal.box(4.24*s+(.42*i-.631),1.123,1.749,.304,.047,.27,hot)
  }
  const lights=new T.Mesh(signal.geometry(),new T.MeshBasicMaterial({vertexColors:true}))
  body.add(lights)
  scene.add(body)
  return ({p,time})=>{
    const line=game.life?.response?.roadblock
    body.visible=!!line&&distance(p,line)<130
    if(!body.visible)return
    body.position.set(line.x,elevation(line.x,line.z),line.z)
    body.rotation.y=-line.yaw
    lights.material.color.setScalar(Math.sin(23.4*time)>.183?11.76:.109)
  }
}
