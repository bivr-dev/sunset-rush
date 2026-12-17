import {booth,channels,grill,mast,pier,radioBoard,radioIsland,rest} from './state.js'

export const palms=[
  [159.65,338.56],[166.6,332],[171.01,322.42],[178.8,321.52],
  [188.71,325.84],[190.69,329.48],[196.7,341.5],[192.1,353.33],
  [185.72,358.52],[172.94,361.6],[164.08,350.6],[157.46,345.71],
  [171.42,349.21],[185.57,340.41],[169.54,341.31],[188.12,348.1]
].map(([x,z])=>({x,z,r:.5}))
export const rocks=[
  [158.04,333.1,.62],[171.86,326.33,.73],[173.36,326.09,.48],[185.6,323.56,1.26],
  [197.93,339.7,.82],[195.17,350.84,1.03],[188.53,357.68,.61],[173.63,359.78,.85],
  [162.74,354.65,.97],[158.15,349.5,.63],[156.86,342.86,.74],[165.1,345.61,.59]
].map(([x,z,r])=>({x,z,r}))
export const obstructions=[
  ...palms,...rocks,{...mast,r:1.87},
  ...channels.map(({dish})=>({...dish,r:.89})),
  {...channels[0].tape,r:.84},{...channels[1].tape,r:.64},{...channels[2].tape,r:.77},
  {...radioBoard,w:2.82,d:.29},
  {x:161.58,z:333.82,w:3.07,d:1.4},
  {x:169.58,z:354.46,w:2.16,d:2},
  {x:193.41,z:349.98,w:2.25,d:1.2},
  {x:booth.x,z:booth.z+.13,w:4.14,d:1.17},
  ...[-3.14,3.14].map(dx=>({x:booth.x+dx,z:booth.z+.22,w:1.13,d:1.22})),
  ...[-3.92,3.92].flatMap(dx=>[-1.59,3.42].map(dz=>({x:booth.x+dx,z:booth.z+dz,r:.16}))),
  {x:grill.x,z:grill.z,w:1.99,d:1.31},
  {x:rest.x,z:rest.z,w:3.29,d:1.32}
]
export function onRadioIsland(p){
  return (Math.abs(p.x-pier.x)<pier.w*.5+.12&&Math.abs(p.z-pier.z)<pier.d*.5+.12)||
    Math.hypot(p.x-radioIsland.x,p.z-radioIsland.z)<radioIsland.r-.18
}
