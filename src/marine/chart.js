import {random} from '../world.js'
import {radioIsland,pier} from '../island/state.js'

export const seaLevel=.058
export const slipway={x:51,z:195,yaw:Math.PI*.5}
export const berth={x:57.2,z:194,yaw:.66}
export const seaLimits={east:280,north:-398,south:398}
export const marks=[{x:93,z:148},{x:141,z:45},{x:155,z:-63}]
export const islands=[
  {name:'수평선 열쇠섬',x:220,z:119,r:15,cache:{x:222,z:115,amount:420}},
  {name:'인디고 암초',x:122,z:-311,r:11,cache:{x:121,z:-314,amount:620}},
  {name:'폐등대',x:190,z:-193,r:10},
  radioIsland
]
export const jetties=[
  {x:52.24,z:195,w:5.62,d:3.62,y:.241},
  {x:57.85,z:197.98,w:8.5,d:2.36,y:.241},
  {x:182.6,z:-185,w:7.42,d:2.82,y:.248},
  pier
]
export const promenade={x:68,z:0,w:100,d:22,y:.13}
export const wheel={x:83,z:-19,w:50,d:17}
export const islandProps=[
  {x:214,z:115,r:.64,palm:true},{x:226,z:122,r:.55,palm:true},
  {x:221,z:125,r:.52,palm:true},{x:214,z:124,r:1.23},
  {x:119,z:-308,r:.58,palm:true},{x:127,z:-314,r:1.15},
  {x:116,z:-313,r:1.31},{x:126,z:-308,r:.52,palm:true},
  {x:188,z:-196,r:.61,palm:true},{x:192,z:-194,r:3.76,tower:true},
  {x:186,z:-190,r:1.15},{x:195,z:-189,r:1.32}
]

// Retain the original town's random sequence so simulation and art agree on hulls.
function survey(){
  const parasols=[],yachts=[],r=random(4002)
  for(let i=0;i<52;i++){
    const z=i*15-385+r()*5
    if(Math.abs(z)<16||Math.abs(z-370)<12)continue
    const x=24+r()*21
    if(Math.abs(x-32)<3||Math.abs(z%137)<9)continue
    // Keep the lifeguard's sightline to the rescue path clear.
    parasols.push({x,z:i===46?z-6:z,i})
    if(i%3===0&&Math.abs(x+4.45-32)>=3)parasols.push({x:x+4.45,z:z+4.44,i:i+1})
  }
  for(let i=0;i<24;i++){
    const z=-389+32*i+r()*12
    if(Math.abs(z)>36)yachts.push({x:71+r()*77,z,i,k:.58+r()*.75})
  }
  return {parasols,yachts}
}
export const {parasols,yachts}=survey()
export function wave(time,x,z){
  return Math.sin(time*2.8+x*.3+z*.28)
}
export function onDeck(p,box,margin=0){
  return Math.abs(p.x-box.x)<box.w*.5+margin&&Math.abs(p.z-box.z)<box.d*.5+margin
}
export const islandAt=p=>islands.find(isle=>Math.hypot(p.x-isle.x,p.z-isle.z)<isle.r-.19)
