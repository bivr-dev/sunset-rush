import * as T from 'three'
import {Batch,flat} from '../art.js'
import {TAU} from '../world.js'

const graphite=0x211e31,steel=0x625e78,highlight=0xa7abb6,grip=0x412b32,sight=0xf05c4f
const meshes={}
let material

// The trigger hand is the pivot. Models face down the local -Z axis in centimeters.
function handgun(b){
  b.box(0,-1,1,5,16,7,grip)
  b.box(0,-8,1,5.5,2,7.5,graphite)
  b.box(0,5,-9,5.2,5.3,27,graphite)
  b.box(0,8,-10,5.35,4.5,29,steel)
  b.box(0,9,-9,5.5,1.1,27,highlight)
  b.box(0,11,-22,1.3,1.5,2,sight)
  for(let i=0;i<3;i++)b.box(0,7.8,i*2-1,5.6,3,1,graphite)
  b.box(0,7.5,-24.9,3.2,3.2,1.5,graphite)
  b.box(0,0,-8,1.5,6,1.5,steel)
  b.box(0,-3,-5,1.5,1.1,7,steel)
}
function compact(b){
  b.box(0,-4,0,6,22,8,graphite)
  b.box(0,6,-7,8,11,30,steel)
  b.box(0,10,-8,8.2,2,28,highlight)
  b.box(0,3,-8,8.2,4.5,27,graphite)
  b.box(0,7,-30,4.9,5,17,graphite)
  for(let i=0;i<4;i++)b.box(0,7,-23-i*3,6.2,6.2,2,steel)
  b.box(0,7,-38,5.9,5.9,5,graphite)
  b.box(0,-6,-14,6,21,9,graphite)
  b.box(0,-9,-14,6.2,3,9.2,sight)
  b.box(0,13,-17,3,4,4,sight)
  b.box(0,13,4,5,4,4,graphite)
  b.box(0,8,17,4,3,20,steel)
  b.box(0,4,24,6,12,6,graphite)
}
function shotgun(b){
  b.box(0,4,14,7.5,10,30,grip)
  b.box(0,3,26,8,13,8,grip)
  b.box(0,3,30,8.5,13.4,2.3,graphite)
  b.box(0,-3,0,6,10,7,graphite)
  b.box(0,6,-9,8,11,24,steel)
  b.box(0,10,-9,8.2,2,23,highlight)
  b.box(0,8,-40,5,5,40,graphite)
  b.box(0,3,-36,4.5,4.5,31,steel)
  b.box(0,3,-30,8,8,21,grip)
  for(let i=0;i<6;i++)b.box(0,2,-23-i*3,8.3,7.7,1.2,0x774536)
  b.box(0,11,-57,2,2,3,sight)
  for(let i=0;i<4;i++){
    b.box(4.7,6,-4-i*4,2.5,8,3.1,sight)
    b.box(4.7,10,-4-i*4,2.5,2,3.1,0xffca45)
  }
}
function silver(b){
  const nickel=0xdeddea,mahogany=0x91412e,teal=0x4cffe2
  b.box(0,2,15,6.6,9,32,mahogany)
  b.box(0,1,27,7,12,11,grip)
  b.box(0,1,33,7.6,13,2.4,graphite)
  b.box(0,-3,0,6,13,7,grip)
  b.box(0,5,-13,8,9,35,nickel)
  b.box(0,8,-14,8.2,1.3,36,steel)
  b.box(0,-3,-11,6,12,12,graphite)
  b.box(0,3,-33,7.2,5.4,28,mahogany)
  b.tube([0,8,-20],[0,8,-73],2.3,1.84,steel,8,true)
  b.tube([0,8,-73],[0,8,-81],2.67,2.67,graphite,8,true)
  for(const z of [-4,-20])b.box(0,12,z,4,6,4,graphite)
  b.tube([0,16,-29],[0,16,3],3,3,graphite,8,true)
  b.tube([0,16,-24],[0,16,-32],3.5,4.5,nickel,8,true)
  b.tube([0,16,-32],[0,16,-32.5],3.7,3.7,teal,8,true)
  b.tube([0,16,3],[0,16,4],2.6,2.6,teal,8,true)
  b.box(4.9,7,-1,4.7,2.6,3.3,graphite)
}
function umbrella(b,color){
  b.box(0,47,0,1.6,109,1.6,highlight)
  b.box(0,1,0,3.9,22,3.9,graphite)
  b.box(0,107,0,3.6,11,3.6,graphite)
  b.box(0,-10,3,3.9,3.9,9,graphite)
  b.box(0,-6,7,3.9,9,3.9,graphite)
  function pt(i,y,r){
    const a=TAU*i/10
    return [Math.sin(a)*r,y,Math.cos(a)*r]
  }
  for(let i=0;i<10;i++){
    const c=i%2?color:0xffe9bf
    b.quad([0,104,0],pt(i,95,37),pt(i+1,95,37),[0,104,0],c,1.13)
    b.quad(pt(i,95,37),pt(i,73,63),pt(i+1,73,63),pt(i+1,95,37),c,.89)
    b.quad(pt(i,73,63),pt(i+.5,67,60),pt(i+.5,67,60),pt(i+1,73,63),c,.66)
    b.tube([0,78,0],pt(i,73,63),.75,.65,graphite,4)
  }
}
function packageBag(b){
  // The parcel sits on the left hip, leaving the back print visible above it.
  for(const z of [-18,17]){
    b.quad([-20,12,z],[-15,8,z],[20,51,z],[14,54,z],0x332342)
    b.quad([-20,12,z+.26],[-18,10,z+.26],[17,52,z+.26],[15,53,z+.26],0xff6f45)
  }
  b.box(16,52,0,6,4,35,0x332342)
  b.box(-14,13,15,27,24,19,0x972f42)
  b.box(-14,18,15,29,17,21,0xff8750)
  b.box(-14,24,14,29,4,23,0xffbd58)
  b.box(-14,18,25,20,11,2,0xffefca)
  b.box(-15,20,26.3,13,1.5,.8,0x4d3555)
  b.box(-18,17,26.3,7,1.5,.8,0x4d3555)
  b.box(-6,17,26.3,3,3,.8,0x1cb4bc)
  b.box(-15,13,25,4,5,3,graphite)
  b.box(-15,13,27,2,2,1,highlight)
  b.box(-29,18,14,2,14,5,0x702339)
  b.box(-29,21,14,2.7,3,6,0xffdb6b)
}
function snack(b,id){
  const round=(y,h,r1,r2,color)=>b.tube([0,y,0],[0,y+h,0],r1,r2,color,10,true)
  if(id==='soda'){
    round(-9,16,5.4,5.4,0x20c3b8)
    round(7,2,5.4,4.6,0x9ccacb)
    round(9,.7,4.8,4.8,0xf0edcd)
    round(-9,1,5.7,5.7,highlight)
    round(-2,5,5.6,5.6,0xf6fb77)
    b.box(0,1,5.5,3,4,1,0xf49319)
    b.box(0,1,-5.5,3,4,1,0xf49319)
    b.box(0,10,0,3,.7,5,steel)
  }else if(id==='kit'){
    b.box(0,0,0,21,16,8,0xff4863)
    b.box(0,8,0,9,4,4,highlight)
    for(const s of [-1,1]){
      b.box(0,0,s*4,10,4,1,0xffefd7)
      b.box(0,0,s*4,4,10,1,0xffefd7)
    }
  }else if(id==='taco'){
    b.box(0,1,0,18,6,7,0x8d4839)
    for(const z of [-4,4])b.box(0,1,z,20,11,2.4,0xffc548)
    for(let i=0;i<4;i++){
      b.box(i*4-6,6,1,4,i%2?4:5,6,i%2?0xff5539:0x92c647)
    }
  }else if(id==='meal'){
    b.box(0,-2,0,21,6,13,0xea6851)
    b.box(0,1,0,20,2,13,0xffe59c)
    b.box(-3,3,0,11,4,11,0xfffcdd)
    b.box(6,3,2,6,4,6,0x89c543)
    b.box(6,3,-3,6,3,4,0xaf5227)
  }else{
    round(-6,3,7,8,0xd88429)
    round(-3,3,8,8,0x763526)
    b.box(0,.6,0,14,1.5,14,0xffd737,.4)
    round(1,2,8,8,0x79ad3b)
    round(3,1.5,8,8,0xe54d31)
    round(4.5,3,8,6,0xf5a138)
    round(7.5,1,6,4,0xffcb70)
  }
}
function build(id){
  const b=new Batch()
  if(id==='pistol')handgun(b)
  if(id==='smg')compact(b)
  if(id==='shotgun')shotgun(b)
  if(id==='silver')silver(b)
  if(id==='phone'){
    b.box(0,1,0,4.5,18,7,graphite)
    b.box(-1,11,1,1.2,9,1.2,steel)
    b.box(2.2,4,0,1,6,5,0x7efecd)
    b.box(-2.2,5,0,1,4,5,steel)
  }
  if(id==='sunshade')umbrella(b,0xff4f71)
  if(id==='rainshade')umbrella(b,0x15abcc)
  if(id==='parcel')packageBag(b)
  if(['burger','taco','soda','kit','meal'].includes(id))snack(b,id)
  if(id==='camera'){
    b.box(0,1,0,22,13,8,graphite)
    b.box(-6,8,0,8,3,6,steel)
    b.box(8,7,0,5,2,4,sight)
    b.tube([0,0,-4],[0,0,-15],6,6,steel,10,true)
    b.tube([0,0,-15],[0,0,-16],4,4,0x299ab8,10,true)
    b.box(6,2,4,7,4,1,0x39748d)
  }
  if(id==='rod'){
    b.tube([0,-8,15],[0,67,-120],1.8,.76,graphite,6)
    b.tube([0,0,0],[0,13,-23],2,2,grip,6)
    b.tube([0,67,-120],[0,73,-148],.75,.44,sight,6)
    b.tube([0,73,-148],[0,-126,-310],.24,.22,highlight,4)
    b.tube([-4,-3,-10],[4,-3,-10],5,5,steel,8,true)
  }
  return b.geo()
}
export function parcel(body,visible){
  if(!visible){
    if(body.bag)body.bag.visible=false
    return
  }
  if(!body.bag){
    meshes.parcel??=build('parcel')
    material??=flat()
    body.bag=new T.Mesh(meshes.parcel,material)
    body.spine.add(body.bag)
  }
  body.bag.visible=true
}
export function equip(body,id){
  const geometry=meshes[id]??(meshes[id]=build(id))
  material??=flat()
  if(!body.prop){
    body.prop=new T.Mesh(geometry,material)
    body.spine.add(body.prop)
  }
  const m=body.prop
  m.visible=true
  m.geometry=geometry
  return m
}
