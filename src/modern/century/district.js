import * as T from 'three'
import {random} from '../../world.js'
import {Foundry,highVertex} from './foundry.js'
import tower from './towers.glsl'

const light=[0x36faff,0xff9551,0x59beff,0xff2856,0xff6542,0x857bff,0xffb75a]
const graphite=0x28354a,pearl=0xb0b6c9,alloy=0x697485,edge=0x191e29,carbon=0x131826
const signs=[-1,1]

function populate(g,plots,r){
  for(const [x,z,w,d,height,type,id] of plots){
    const col=light[id%light.length],aux=light[(id+1)%light.length],stamp=r()
    const cladding=[0x58729a,0x476c7d,0x5b5e76,0x324362][type%4]
    const mass=(dx,dz,y,a,b,h,c=cladding,profile=.087,crown=1,shift=0)=>{
      g.tag(c===cladding?1:0,1,stamp).block(x+dx,z+dz,y,a,b,h,c,profile,crown,crown,shift)
    }
    function rail(dx,dz,y,a,b,h,color,strength=2.9,variant=2){
      g.tag(variant,strength,stamp).box(x+dx,y+h*.5,z+dz,a,h,b,color)
    }
    const h=height,e=w*.5,f=d*.5
    const setback=h*(.49+.08*r())
    const small=h<102
    mass(0,0,0,w,d,h*.72,cladding,.146)
    const base=h*(.34+r()*.24)
    mass(0,0,base,w+1.36,d+1.3,4.41,graphite,.13)
    mass(0,0,base+.31,w+1.78,d+1.56,.66,alloy,.13)
    for(const s of signs){
      mass(s*w*.412,0,0,w*.09,d+.74,h*.72,graphite,.161)
      for(const t of signs){
        const u=s*w*.413,v=t*(f+.52)
        if(!small)rail(u,v,h*.43,.36,.293,h*.23,col,3.68,4)
        rail(u,v,base-.8,1.08,.29,1.09,aux,2.6)
      }
    }
    const cabin=(a,b,level,variant)=>{
      mass(a,b,level,w*.383,d*.69,3.42,graphite,.072)
      mass(a,b,level+3.35,w*.322,d*.67,1.76,edge)
      for(let j=0;j<3;j++){
        const rod=(j===0?12.55:3.8)+r()*7.8
        if(small&&j>0)break
        const x1=a+w*.09*(j-1),z1=b+.48*j
        g.tag().bar([x+x1,level+3,z+z1],[x+x1,level+rod,z+z1],.26,graphite,.118,5)
        rail(x1,z1,level+rod,.66,.67,1.24,variant?0xff2b23:0xff8528,13.4,3)
      }
    }
    if(type===0){
      // Split crowns with a visible air gap and two connecting transfer decks.
      mass(-.197*w,0,setback,.583*w,d-.42,h-setback,cladding,.118)
      mass(.329*w,0,setback,.299*w,d+.36,h*.866-setback,cladding,.079)
      for(const t of [.728,.814]){
        mass(.157*w,0,h*t,.58*w,d*.43,3.76,edge)
        mass(.157*w,0,h*t+3.75,.49*w,d*.409,1.83,pearl)
        rail(w*.144,.215*d,h*t+3.1,w*.39,.14,.553,col,5.26)
      }
      for(const s of signs){
        const front=f*s
        mass(-w*.417,front,h*.229,w*.148,1.73,h*.746,alloy,.125)
        rail(-w*.417,front+1.01*s,h*.425,w*.077,.53,h*.55,col,3.87,4)
        rail(w*.275,front+.64*s,h*.701,1.12,.713,h*.168,col,3.7)
        mass(-.205*w,front,h*.946,w*.48,3,h*.052,graphite,.04)
        rail(-.205*w,front+1.578*s,h*.976,w*.414,.379,.588,aux,5.4)
        rail(-.205*w,front+1.658*s,h*.95,w*.297,.396,3.66,aux,2.58,5)
      }
      cabin(-w*.21,0,h)
      cabin(w*.33,0,h*.865,1)
    }else if(type===1){
      // Cantilevered research decks. Actual setbacks read from every bearing.
      mass(-w*.21,0,setback,w*.47,d*.94,h-setback,graphite,.179)
      mass(.1*w,.15,setback,w*.743,d,h*.916-setback,cladding,.24,.85,-.053*w)
      for(let j=0;j<4;j++){
        const level=h*(.52+j*.099),width=w*(1.084-.099*j)
        mass(.082*w,-.19,level,width,d+1.15,4.8,alloy,.117)
        mass(.088*w,-.19,level+2,width+.82,d+2.1,2.4,edge,.117)
        for(const s of signs){
          rail(.172*w,s*(f+1.22)-.18,level+2.1,width*.536,.33,.67,j===3?aux:col,j===3?4.3:1.1)
        }
      }
      mass(-w*.131,0,h*.875,w*.683,d*.79,h*.126,cladding,.157,.812,-2)
      cabin(-w*.176,-.25,h)
      rail(-w*.428,0,h*.51,.54,d*.71,h*.38,col,1.26,5)
    }else if(type===2){
      mass(0,0,setback,w*.939,d*.98,h*.788-setback,cladding,.212)
      mass(0,0,h*.763,w*1.07,d*1.13,h*.165,cladding,.202,1.123)
      for(const k of [.75,.764,.924,.944]){
        const sc=k>.9?1.267:1.086
        mass(0,0,h*k,w*sc,d*sc,1.56,graphite,.193)
        g.tag(2,k>.8?4.81:1.57,stamp).block(x,z,h*k+.039,w*sc+.24,d*sc+.19,.64,col,.191)
      }
      mass(0,0,h*.917,w*.591,d*.656,h*.083,alloy,.163)
      cabin(.026*w,-1,h,1)
    }else{
      mass(0,0,setback,w*.85,d*.79,h-setback,cladding,.09,.85)
      mass(0,0,h*.887,w*.874,d*.874,h*.114,graphite,.098,.412)
      for(const s of signs){
        mass(.296*w,s*.395*d,h*.54,.165*w,2.19,h*.38,alloy,.128)
        rail(.281*w,s*(.395*d+1.115),h*.648,.073*w,.33,h*.251,col,4.63)
        rail(-.106*w,s*(.395*d+.04),h*.733,.233*w,.31,h*.142,aux,1.92,5)
      }
      cabin(0,0,h)
    }
    if(small)continue
    const side=r()>.5?1:-1
    mass(side*e*.91,0,h*.246,w*.221,d*.55,h*.334,graphite,.128)
    rail(side*e*1.141,0,h*.283,.51,d*.216,h*.244,col,3.81,4)
    for(const s of signs){
      mass(.117*w,(f+.5)*s,base+2.8,w*.44,1.84,8.2,edge,.126)
      rail(.113*w,(f+1.535)*s,base+3.55,w*.401,.41,6.1,col,3.8,5)
      for(let j=0;j<3;j++){
        const offset=-.24*w+j*1.627
        mass(offset,(f+.016)*s,h*.245,1.36,1.42,h*.288,j===1?alloy:edge,.14)
      }
    }
  }
}

export function buildDistrict({scene},sky){
  const r=random(31590)
  const season=new T.Vector4()
  const shader=new T.ShaderMaterial({uniforms:{season:{value:season},sun:{value:sky.dir},skyGlass:sky.sky.material.uniforms.dayMap},
    vertexColors:true,vertexShader:highVertex,fragmentShader:tower})
  // Port Azure rose inland first. The eastern edge remains a navigable ocean.
  const north=[
    [9,-455,23,20,109,1,5],[39,-472,31,32,192,0,0],[71,-482,22,23,144,2,3],
    [98,-452,20,17,82,2,2],[122,-479,24,24,74,3,0],
    [192,-468,39,28,105,1,4],[234,-474,33,34,177,3,2],[287,-460,43,37,151,2,0],
    [321,-481,26,22,87,0,4],[177,-524,23,24,84,0,1],
    [52,-513,27,23,135,3,1],[-24,-451,31,23,87,2,0]
  ]
  const south=[],west=[]
  for(let i=0;i<14;i++){
    const x=141-i*56,z=-385+55*i
    const lot=(a,b,cap)=>[a,b,21+r()*21,19+r()*25,75+cap*r()**1.48,i%4,r()*light.length|0]
    south.push(lot(x,485+r()*46,147))
    west.push(lot(-683-r()*51,z,197))
    if(x< -55)north.push(lot(x,-493-r()*36,159))
  }
  for(const row of [north,south,west]){
    const g=new Foundry()
    populate(g,row,r)
    const m=new T.Mesh(g.geometry(),shader)
    m.name='Sea Wall · upper city'
    m.frustumCulled=false
    scene.add(m)
  }
  return ({time,sunny,midnight,rain})=>season.set(sunny,midnight,rain,time)
}
