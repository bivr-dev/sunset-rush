// Port Azure Skyrail. Shared by the train bogies, overhead beams, roadside
// vegetation clearance, the moving pools of light, and the street ambience.
export const pathX=z=>7+3.67*Math.sin(.023*z-.21)
export const pathY=z=>13.35+.81*Math.sin(.031*z+.37)
export const lead=(time,j=0)=>((time*21+667+j*240)%1440)-720
export const distToTrain=(z,time)=>Math.abs(((z-21*time+187)%240+240)%240-120)


// Visual clearance only. The pursuit controller keeps its original altitude,
// line-of-sight tests, target and timing in either era.
export function flightLevel(h){
  const width=Math.abs(h.x-pathX(h.z))
  const fade=Math.max(0,Math.min(1,(19-width)/11))
  return h.y+Math.max(0,pathY(h.z)+6.173-h.y)*fade*fade*(3-2*fade)
}
