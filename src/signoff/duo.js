import {layer,TAU} from './pixels.js'
import {rio,rioHead} from './rio.js'
import {nova,novaHead} from './nova.js'

export function duo(){
  const body=layer()
  nova(body)
  rio(body)
  const frames=new Map()
  return ({c},t)=>{
    c.drawImage(body.canvas,0,0)
    const wind=Math.round(2*Math.sin(TAU*t/6)+Math.sin(5*TAU*t/12))
    if(!frames.has(wind)){
      const heads=layer(175,80)
      heads.c.translate(-280,-79)
      rioHead(heads,wind)
      novaHead(heads,wind)
      frames.set(wind,heads.canvas)
    }
    c.drawImage(frames.get(wind),280,79)
  }
}
