import * as T from 'three'
import {XS,ZS} from '../../world.js'
import {signalPhase} from '../../traffic.js'

// Packed street studs use the game signal phases. Red and green channels
// address north/south and east/west approaches to the same junction.
export function createSignalGrid(){
  const bytes=new Uint8Array(XS.length*ZS.length*4)
  const map=new T.DataTexture(bytes,XS.length,ZS.length)
  const status=(p,a,b)=>p===a?255:p===b?128:0
  let previous=-1
  return {map,update(time){
    const tick=Math.floor(time*12)
    if(previous===tick)return
    previous=tick
    let dirty=false
    for(const [iz,z] of ZS.entries())for(const [ix,x] of XS.entries()){
      const phase=signalPhase(time,x,z)
      const index=4*(ix+XS.length*iz)
      const ns=status(phase,'ns','yellowNS')
      const ew=status(phase,'ew','yellowEW')
      if(bytes[index]!==ns||bytes[index+1]!==ew){
        dirty=true
        bytes[index]=ns
        bytes[index+1]=ew
        bytes[index+3]=255
      }
    }
    if(dirty||!map.version)map.needsUpdate=true
  }}
}
