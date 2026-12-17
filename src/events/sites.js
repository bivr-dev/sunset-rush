import {XS,ZS,PI,distance} from '../world.js'
import {places} from '../places/index.js'

function pavement(x,z,yaw){
  const fx=Math.round(Math.sin(yaw)),fz=-Math.round(Math.cos(yaw))
  return {x,z,yaw,at(along,side=0){
    return {x:x+fx*along-fz*side,z:z+fz*along+fx*side}
  }}
}

// The shoulder is wide enough for a car but outside both live traffic lanes.
// Forward is along the block, and right always points towards the sidewalk.
const sites=[]
for(const x of XS)for(const z of ZS){
  for(const d of [29,48,68])for(const side of [-1,1]){
    if(z!==ZS.at(-1))sites.push(pavement(x+side*11.64,z+d,side>0?0:PI))
    if(x!==XS.at(-1))sites.push(pavement(x+d,z+side*11.64,side*PI/2))
  }
}

export function siteFor(game,rng,ambient){
  const walker=game.p.onFoot
  const near=ambient?18:walker?23:48
  const far=ambient?walker?61:98:walker?115:195
  const preferred=ambient?near*1.55:walker?43:95
  const candidates=[]
  for(const site of sites){
    const d=distance(game.p,site)
    if(d<near||d>far)continue
    candidates.push({site,score:Math.abs(preferred-d)+rng()*56})
  }
  candidates.sort((a,b)=>a.score-b.score)
  for(const {site} of candidates){
    if(places.some(place=>distance(place,site)<12))continue
    if(game.life.story?.goal&&distance(game.life.story.goal,site)<21)continue
    let valid=true
    for(const delta of [-9,-6,-3,0,3,6,9,12]){
      const pos=site.at(delta)
      if(game.field.collides(pos,1.35)||game.field.collides(site.at(delta,1.32),.57)||
        game.cars.some(c=>c.active&&Math.abs(c.speed)<1.5&&distance(c,pos)<4.32)){
        valid=false;break
      }
    }
    if(valid)return site
  }
  return null
}
