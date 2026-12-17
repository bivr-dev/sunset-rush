export const XS = [-576,-480,-384,-288,-192,-96,0]
export const ZS = [-384,-288,-192,-96,0,96,192,288,384]
export const SPAWN = { x:2.5, z:249, yaw:0 }
export const LIMITS = { west:-591, east:54, pier:117, north:-399, south:399 }
export const PI = Math.PI, TAU = PI * 2
export const clamp = (x,a=0,b=1) => Math.max(a,Math.min(b,x))
export const lerp = (a,b,t) => a + (b-a)*t
export const damp = (a,b,s,dt) => lerp(a,b,1-Math.exp(-s*dt))
export const angleDelta = (a,b) => Math.atan2(Math.sin(b-a),Math.cos(b-a))
export const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
export function random(seed) {
  let n = seed | 0
  return () => {
    n = Math.imul(1664525,n) + 1013904223 | 0
    return (n >>> 0) / 4294967296
  }
}
export function district(x,z) {
  if (x >= -76) return 'ocean'
  if (z > 205 && x < -186) return 'harbor'
  if (z < -202 && x < -290) return 'heights'
  if (x < -385) return 'market'
  if (z < 86 && x < -148) return 'downtown'
  return 'midtown'
}
export const NAMES = {
  ocean:'Ocean Drive', harbor:'Port Indigo', heights:'Coral Heights',
  downtown:'Downtown', midtown:'Midtown', market:'Las Palmas',
  pier:'Starlight Pier', beach:'Sunset Beach'
}
export function location(x,z) {
  if (x>=16) return NAMES[Math.abs(z)<22?'pier':'beach']
  return NAMES[district(x,z)]
}
export const parks = [
  {x:-144,z:-144,type:'park'}, {x:-432,z:336,type:'freight'},
  {x:-336,z:-48,type:'plaza'}, {x:-528,z:-240,type:'yard'},
]
export const blocks = []
for (const a of XS.slice(0,-1)) for (const b of ZS.slice(0,-1)) {
  const x=a+48,z=b+48
  if (!parks.some(p => p.x===x && p.z===z))
    blocks.push({ x,z,w:64,d:64,district:district(x,z),seed:1927+blocks.length*3527 })
}
export const streetDistance = (x,z) => Math.min(Math.abs(x-96*Math.round(x/96)), Math.abs(z-96*Math.round(z/96)))
export const isRoad = (x,z) => x<=10 && x>=-586 && Math.abs(z)<=394 && streetDistance(x,z)<=10
export const elevation = (x,z) => isRoad(x,z)?0:x>18 && Math.abs(z)>11?.035:.12
export const point = (x,z) => ({x,z})
export function snapToRoad(x, z) {
  const sx = clamp(Math.round(x/96)*96,XS[0],0)
  const sz = clamp(Math.round(z/96)*96,ZS[0],384)
  if (Math.abs(x-sx) <= Math.abs(z-sz)) {
    const north = z > -300
    return { x:sx+(north?2.5:-2.5),z:clamp(z,-382,382),yaw:north?0:PI }
  }
  const east = x < -96
  return { x:clamp(x,-574,-2),z:sz+(east?2.5:-2.5),yaw:east?PI/2:-PI/2 }
}
