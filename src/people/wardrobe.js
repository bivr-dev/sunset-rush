import * as T from 'three'
import { Batch,flat } from '../art.js'

export const outfits = [
  { skin:0xf9a06e, hair:0x221833, top:0x13c6c6, trim:0xff346b, pants:0x36345a, rio:true },
  { skin:0xf5aa73, hair:0x633844, top:0xff6644, trim:0xffdf8c, pants:0x3f5d94, cap:true },
  { skin:0xaa5d41, hair:0x27192b, top:0xffca32, trim:0xf0376e, pants:0x2d3968, shorts:true, long:true },
  { skin:0xf7bc92, hair:0xe08441, top:0x69d7fb, trim:0xf3fada, pants:0x6d43a0, shades:true },
  { skin:0xc7794f, hair:0x241932, top:0xeb6aa1, trim:0xf9b937, pants:0x6b3776, long:true },
  { skin:0xf0a178, hair:0x30253e, top:0x76c575, trim:0xffebc5, pants:0x245b79, shorts:true, cap:true },
  { skin:0x9e5941, hair:0x271431, top:0xe7dfc0, trim:0x21aeb9, pants:0x45527d, shades:true, shorts:true },
]

const ink=0x17152e,sole=0xfff0cc,sky=0x79fff1,denim=0x474469,gold=0xffbf50
const point=[0,0,0,0]
const crop=[1/64,1/64,33/64,33/64]
const shape=[[-.7,-1],[.7,-1],[1,-.57],[1,.57],[.7,1],[-.7,1],[-1,.57],[-1,-.57]]
const shade=[.9,.78,.73,.62,.89,.65,.6,.75]

export function clothing() {
  const data=new Uint8Array(64*64*4).fill(255)
  const set=(x,y,color)=>{
    const i=(x+1+(32-y)*64)*4
    data[i]=color>>16
    data[i+1]=color>>8
    data[i+2]=color
  }
  for(let y=0;y<32;y++) for(let x=0;x<32;x++){
    const radius=(x-15.5)**2+(y-15.5)**2
    let color=0x13c6c6
    if(radius<243)color=sole
    if(radius<207)color=0x26143f
    if(radius<158)color=[0xfff486,0xffbc4e,0xff864c,0xff4982,0x7c55a6,0x368ab2,0x32417b][Math.min(6,(y-2)>>2)]
    if(radius<160 && y>11 && y%4===1)color=0x321b51
    if(radius<160 && y>18 && y%3===0 && Math.abs(x-16)<6-y%5)color=0xffb67d
    set(x,y,color)
    if(radius>240)data[(x+1+(32-y)*64)*4+3]=0
  }
  const palm=[
    '    xx   xx  ',
    '     xxxxxxx ',
    '  xxxxxxx   x',
    ' xx  xxxxx x ',
    'x   xx x xxx ',
    '   xx  xx  x ',
    '  xx   xx  xx',
    '  x    xx   x',
    '      xx     ',
    '      xx     ',
    '     xxx     ',
    '     xx      ',
    '     xx      ',
    '    xxx      ',
    '    xxx      ',
    '   xxxx      ',
    '  xxxxxx     ',
  ]
  palm.forEach((line,j)=>[...line].forEach((ch,i)=>{if(ch==='x')set(i+6,j+7,ink)}))
  const map=new T.DataTexture(data,64,64)
  map.colorSpace=T.SRGBColorSpace
  map.needsUpdate=true
  return flat({map,alphaTest:.5})
}

class Figure extends Batch {
  constructor(){
    super()
    this.joint=0
    this.skin=[]
  }
  vertex(...args){
    super.vertex(...args)
    this.skin.push(this.joint,0,0,0)
  }
  quad(a,b,c,d,color,k=1,uv=point){
    super.quad(a,b,c,d,color,k,uv)
  }
  // Each profile is [height, width, depth, centerX, centerZ] in the joint's local centimeters.
  form(color,...profiles){
    let last
    for(const [y,w,d,x=0,z=0] of profiles){
      const ring=shape.map(([u,v])=>[x+u*w*.5,y,z+v*d*.5])
      if(last){
        for(let k=0;k<8;k++){
          const j=(k+1)%8
          this.quad(last[k],last[j],ring[j],ring[k],color,shade[k])
        }
      }else this.cap(ring,color,.5)
      last=ring
    }
    this.cap(last,color,1.2)
  }
  cap(v,color,k){
    for(let i=1;i<7;i+=2)this.quad(v[0],v[i],v[i+1],v[i+2],color,k)
  }
  geo(){
    const g=super.geo()
    const weights=new Float32Array(this.skin.length)
    for(let x=0;x<weights.length;x+=4) weights[x]=1
    g.setAttribute('skinIndex',new T.Uint8BufferAttribute(this.skin,4))
    g.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
    return g
  }
}

function head(b,{skin,hair,rio,long,shades,cap,trim}){
  b.joint=2
  b.form(skin,[0,15,16,0,-3],[6,24,21,0,-1],[16,25,23],[24,22,21])
  b.form(hair,[17,27,25,0,1],[26,28,25,0,1],[30,19,20,-1,2])
  b.form(hair,[3,20,11,0,8],[12,27,14,0,6],[21,27,14,0,6])
  for(const s of [-1,1]) {
    b.box(s*12.3,9,.7,3.2,5.3,4,skin)
    b.box(s*12,15,-5.6,2.4,10,5.8,hair)
    if(shades)b.box(s*5.6,12,-11.65,10,5.3,1.9,ink)
    else {
      b.quad([s*2,11,-11.61],[s*8,11.4,-11.61],[s*8,14,-11.6],[s*2,13,-11.6],sole)
      b.box(s*4.92,12.26,-11.8,2.78,3.35,.58,ink)
      b.quad([s*1.5,13.7,-11.78],[s*9,15.12,-11.78],[s*8,16.78,-11.8],[s*2,15,-11.8],ink)
    }
  }
  b.form(skin,[7.2,4,3,0,-11],[8,3.3,3.5,0,-12],[13,2,.6,0,-11.48])
  b.box(0,4.68,-11.88,6,.76,.6,0x9d4844)
  b.box(-12.98,6.33,.7,2,2,2.6,gold)
  if(rio){
    b.form(0x251b3f,[19,28,27,0,0],[27,30,28,-1,0],[31,23,22,-2,1],[32,14,16,-3,2])
    b.form(hair,[15,3,3,-6,-12],[25,13,6,-3,-13],[31,11,8,1,-9])
    b.form(0x413455,[23,3,5,-10,-12],[29,9,10,-6,-10],[33,12,9,-1,-6])
    b.form(hair,[16,3,3,10,-10],[22,10,8,8,-11],[30,7,9,9,-7])
    b.form(0x443253,[23,18,7,0,11],[27,23,8,0,10],[29,20,9,0,8])
    b.quad([-10,22,14.8],[-3,24,15.1],[3,28,13.7],[-7,27,14.8],0x523556)
    b.quad([-9,24,14.9],[-3,26,14.8],[0,28,13.7],[-6,27,15.1],0x795062)
    b.form(0x31213e,[23,8,7,-10,-10],[29,12,9,-7,-10],[33,9,8,-2,-10],[34,2,3,2,-11])
    b.form(0x302141,[23,7,8,9,4],[29,10,10,8,5],[32,5,6,4,1])
    b.form(0x1d1732,[1,14,6,1,10],[13,22,7,-1,11],[22,25,8,0,10])
    for(const s of [-1,1]) {
      b.form(hair,[4,2,2,s*11,9],[11,6,6,s*9,11],[22,6,6,s*10,10])
      b.box(s*5,12.82,-12.14,.88,.8,.22,sole)
    }
  }
  if(cap){
    b.form(trim,[21,29,27],[27,29,27],[32,19,19])
    b.box(0,21,-14,22,1.7,12,trim)
  }
  if(long){
    b.form(hair,[-9,15,9,0,17],[3,21,11,0,15],[23,24,12,0,12])
    b.form(hair,[21,11,11,0,16],[30,17,18,0,17],[38,10,12,0,15])
    b.form(trim,[21,12,15,0,13],[25,15,16,0,13])
  }
}
function jacket(b,{skin,top,pants,trim,rio}) {
  b.joint=0
  b.form(pants,[-5,32,20],[3,36,24],[12,33,22])
  b.joint=1
  b.form(skin,[47,16,15],[66,15,15])
  b.form(top,[6,35,24],[17,41,27],[40,46,29],[50,46,26],[55,27,20])
  if(!rio){
    b.form(trim,[44,46.2,29.2],[47,46.3,29])
    return
  }
  b.form(ink,[6,36,26],[11,37,26])
  b.form(trim,[9,37.7,26.5],[10.8,37.7,26.5])
  b.form(ink,[49,30,26],[57,24,21])
  b.form(trim,[54,28,23],[56,25,22])
  b.quad([-7,29,-15.3],[7,29,-15.3],[12,51,-15.2],[-12,51,-15.2],sole)
  b.quad([-7,29,-15.35],[7,29,-15.35],[8.35,35,-15.35],[-8.35,35,-15.35],ink)
  b.quad([-3,45,-15.4],[3,45,-15.4],[3,47,-15.4],[-3,47,-15.4],trim)
  b.quad([-5,11,-14.8],[5,11,-14.8],[8,31,-15.5],[-8,31,-15.5],ink)
  b.box(0,20,-15.62,1.2,21,.8,gold)
  b.box(0,29.2,-16,2,3,1,gold)
  for(const s of [-1,1]){
    b.quad([s*3,11,-14.5],[s*10,11,-14.5],[s*17,52,-14.8],[s*11,52,-14.8],top)
    b.quad([s*5,29,-15.7],[s*17,47,-15.7],[s*13,53,-15.7],[s*10,50,-15.7],trim)
    b.quad([s*8,11,14.5],[s*15,13,14.5],[s*18,28,14.5],[s*4,16,14.5],0x178995)
    b.quad([s*5,36,14.71],[s*22,42,10.5],[s*22,49,10.5],[s*9,49,14.87],trim)
    b.quad([s*15,37,14.85],[s*22,43,10.78],[s*22,44,10.85],[s*14,40,14.86],sole)
    b.quad([s*15,14,-13.53],[s*11,21,-14.8],[s*12,23,-14.8],[s*17,16,-13.53],ink)
  }
  b.quad([-16,15,14.91],[16,15,14.91],[16,47,14.91],[-16,47,14.91],0xffffff,.95,crop)
  b.box(12.5,36,-15.29,6.5,4,.76,ink)
  b.box(12.5,36.4,-15.75,5,1.8,.32,gold)
  b.box(-16,7,-8,13,10,10,0x4e2d4a)
  b.box(-16,9,-13.8,12,4,2,0xda6656)
  b.box(-16,7.5,-15,2,3,1,gold)
}

function limbs(b,s,arm,leg,{pants,top,skin,trim,rio,shorts}){
  b.joint=arm
  b.form(top,[-31,15,15],[-18,18,19],[0,19,19],[5,14.5,16])
  b.form(trim,[-15,18.7,20],[-10,19,20])
  if(rio){
    b.form(ink,[-18,18.3,19.5],[-16,18.7,19.8])
    b.form(sky,[-4,19.5,19.5],[0,19.6,19.6])
  }
  b.joint=arm+1
  b.form(rio?top:skin,[-26,12,12],[-12,15,16],[3,15,15])
  if(rio){
    b.form(ink,[-28,12,12],[-22,13.5,13.8])
    b.form(trim,[-25.5,13.6,13.9],[-24,13.6,13.9])
    if(s===-1)b.box(-6,-23,-1,2,4.5,5,gold)
  }
  b.form(skin,[-39,7,8,0,-.5],[-36,9,11],[-26,9,9])
  b.form(skin,[-36,5,4,-s*2,-4],[-32,5,4,-s*3,-4],[-29,4,4,-s*3,-2])
  b.joint=leg
  b.form(pants,[-44,15,17],[-15,18,22],[4,17,21])
  if(rio){
    b.form(denim,[-36,16.9,19],[-33,17.4,19.1])
    b.quad([s*8,-37,-2],[s*8,-37,2],[s*9.3,-4,2],[s*9.3,-4,-2],ink)
    b.box(s*8.6,-15,2,2.5,11,12,0x292844)
    b.box(s*9.9,-11,2,1,3,12,0x626184)
    b.box(s*6,-9,9.3,4,3,1.2,denim)
  }
  b.joint=leg+1
  b.form(shorts?skin:pants,[-40,10,10],[-16,15,16.5,0,1],[3,14,15])
  b.form(shorts?sole:ink,[-39,12,13],[-32,12.6,13])
  b.joint=leg+2
  b.form(sole,[-11,14,29,0,-6],[-7,14.5,29,0,-6],[-3,13.3,26,0,-5],[2,12,14],[5,11,13])
  b.form(ink,[-11.3,14.5,29.6,0,-6],[-9.6,14.7,29.8,0,-6])
  b.form(trim,[-6.5,14.6,29.1,0,-6],[-4.9,14.4,28,0,-6])
  if(rio){
    b.box(0,-1.5,7,9.7,5.1,2.5,0x109ba8)
    b.box(0,-1.5,8.3,6.5,1.6,.35,sky)
    b.box(0,-.8,-11,8,2.5,6,ink)
  }
}

export function makeFigure(outfit){
  const b=new Figure()
  head(b,outfit)
  jacket(b,outfit)
  limbs(b,-1,3,7,outfit)
  limbs(b,1,5,10,outfit)
  return b.geo()
}
