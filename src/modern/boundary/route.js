import {PI} from '../../world.js'

// Centre line / chainage of one road. The bends are tangent to the original
// straight alignments, 14 m outside the west and south guard rails.
const first=39,second=first+PI*9,third=second+790
const fourth=third+PI*12.5,fifth=fourth+503,sixth=fifth+PI*9
export const start=first,end=sixth
export function route(u,v=0){
  let x,z,t
  if(u<first){
    x=-623+u-first;z=-420;t=0
  }else if(u<second){
    t=(u-first)/18
    x=-623+18*Math.sin(t);z=-402-18*Math.cos(t)
  }else if(u<third){
    x=-605;z=-402+u-second;t=PI/2
  }else if(u<fourth){
    const f=(u-third)/25
    x=-580-25*Math.cos(f);z=388+25*Math.sin(f);t=PI/2-f
  }else if(u<fifth){
    x=-580+u-fourth;z=413;t=0
  }else if(u<sixth){
    t=(u-fifth)/18
    x=-77+18*Math.sin(t);z=431-18*Math.cos(t)
  }else{
    x=-59;z=431+u-sixth;t=PI/2
  }
  return {x:x-Math.sin(t)*v,z:z+Math.cos(t)*v,a:-t}
}
export function onRoute(u,y,v=0){
  const {x,z}=route(u,v)
  return [x,y,z]
}
