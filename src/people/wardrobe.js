import * as T from 'three'
import { Batch,flat } from '../art.js'

export const outfits = [
  rio('palm',0x13c6c6,0xff346b,0x36345a),
  { skin:0xf5aa73, hair:0x633844, top:0xff6644, trim:0xffdf8c, pants:0x3f5d94, cap:true },
  { skin:0xaa5d41, hair:0x27192b, top:0xffca32, trim:0xf0376e, pants:0x2d3968, shorts:true, long:true },
  { skin:0xf7bc92, hair:0xe08441, top:0x69d7fb, trim:0xf3fada, pants:0x6d43a0, shades:true },
  { skin:0xc7794f, hair:0x241932, top:0xeb6aa1, trim:0xf9b937, pants:0x6b3776, long:true },
  { skin:0xf0a178, hair:0x30253e, top:0x76c575, trim:0xffebc5, pants:0x245b79, shorts:true, cap:true },
  { skin:0x9e5941, hair:0x271431, top:0xe7dfc0, trim:0x21aeb9, pants:0x45527d, shades:true, shorts:true },
  rio('baseball',0xdf3255,0xfff5d5,0x29426d,{sleeve:0xffedce}),
  rio('biker',0x2d263f,0xc1d0de,0x292139,{shades:true}),
  rio('aloha',0x2476cf,0x6affa7,0xf1d89a,{shorts:true}),
  rio('rain',0xffbd2a,0xfffcad,0x285775),
  rio('moon',0x984ad3,0xff74c5,0x252856),
  rio('ivory',0xffedcc,0xff6989,0xf9e2be,{shades:true}),
  rio('tactical',0x34635a,0xfca841,0x243e43),
  { style:'cop',skin:0xc57853,hair:0x311e36,top:0x355082,trim:0x293258,pants:0x21294c,cap:true },
  { style:'swat',skin:0xad664b,hair:0x261c35,top:0x37405a,trim:0x1e233a,pants:0x30374f,shades:true },
  { style:'gang',skin:0xb57250,hair:0x2b1534,top:0x5f2959,trim:0xff4567,pants:0x362b4f,shades:true },
  { style:'gang',skin:0xf99f70,hair:0x4d1b41,top:0x45264c,trim:0xff4567,pants:0x62547a,long:true },
  { style:'worker',skin:0xa75339,hair:0x271d33,top:0x3265a4,trim:0xffbd2a,pants:0x244378 },
  { style:'nurse',skin:0xd7815c,hair:0x472840,top:0x42c9c2,trim:0xd8fff4,pants:0x208f9a,long:true },
  { style:'fisher',skin:0xf0a378,hair:0xb46546,top:0x9d7844,trim:0xd5df8c,pants:0x384369 },
  { style:'chef',skin:0xf5a686,hair:0x492547,top:0xffedcc,trim:0xfa4d50,pants:0x37304b },
  { style:'bar',skin:0x9c5542,hair:0x28192b,top:0x382953,trim:0xff595e,pants:0x2c203d,sleeve:0xfff2d6 },
  { style:'dancer',skin:0xbf6e4d,hair:0xff695f,top:0xf6a414,trim:0xffff9a,pants:0x972381,long:true,shorts:true },
  { style:'aloha',skin:0xffb76c,hair:0xf0c07b,top:0x00acb5,trim:0xff6398,pants:0xf2d596,shorts:true,shades:true },
  { style:'suri',skin:0xffaa6c,hair:0xffb144,top:0x5ad6fc,trim:0xf2ffde,pants:0x7952ac },
  { style:'mara',skin:0xe59766,hair:0x221937,top:0x326353,trim:0xe79136,pants:0x243b47,sleeve:0x24243a },
  { style:'ines',skin:0xc16b45,hair:0x42203b,top:0x3160a3,trim:0xffc24e,pants:0x274279,sleeve:0x325782 },
  { style:'boss',skin:0xfab698,hair:0xe3e4f8,top:0x292441,trim:0xf82777,pants:0x241d38 },
  { style:'nova',skin:0xffad7d,hair:0x822c8c,top:0xe62867,trim:0xffb541,pants:0x652273 },
]

function rio(style,top,trim,pants,rest){
  return {skin:0xf9a06e,hair:0x221833,top,trim,pants,style,rio:true,...rest}
}

const ink=0x17152e,sole=0xfff0cc,sky=0x79fff1,denim=0x474469,gold=0xffbf50
const point=[0,0,0,0]
const badges=['palm','baseball','biker','aloha','rain','moon','ivory','tactical','cop','swat','gang','worker','nurse']
function crop(id){
  const n=badges.indexOf(id),x=1+n%4*34,y=1+Math.floor(n/4)*34
  return [x/144,y/144,(x+32)/144,(y+32)/144]
}
const shape=[[-.7,-1],[.7,-1],[1,-.57],[1,.57],[.7,1],[-.7,1],[-1,.57],[-1,-.57]]
const shade=[.9,.78,.73,.62,.89,.65,.6,.75]

export function clothing() {
  const data=new Uint8Array(144*144*4).fill(255)
  let tile=0
  const set=(x,y,color)=>{
    const i=(x+1+tile%4*34+(32-y+Math.floor(tile/4)*34)*144)*4
    data[i]=color>>16
    data[i+1]=color>>8
    data[i+2]=color
    data[i+3]=color?255:0
  }
  for(let y=0;y<32;y++) for(let x=0;x<32;x++){
    const radius=(x-15.5)**2+(y-15.5)**2
    let color=0x13c6c6
    if(radius<243)color=sole
    if(radius<207)color=0x26143f
    if(radius<158)color=[0xfff486,0xffbc4e,0xff864c,0xff4982,0x7c55a6,0x368ab2,0x32417b][Math.min(6,(y-2)>>2)]
    if(radius<160 && y>11 && y%4===1)color=0x321b51
    if(radius<160 && y>18 && y%3===0 && Math.abs(x-16)<6-y%5)color=0xffb67d
    set(x,y,radius>240?0:color)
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
  for(tile=1;tile<badges.length;tile++){
    for(let y=0;y<32;y++)for(let x=0;x<32;x++)set(x,y,0)
    print(set,badges[tile])
  }
  const map=new T.DataTexture(data,144,144)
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

function head(b,{skin,hair,rio,long,shades,cap,trim,style,top}){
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
    if(style==='cop'){
      b.box(0,25,-13.6,6,6,.9,gold)
      b.box(0,26,-14.2,2,2,.4,sole)
    }
  }
  if(long){
    b.form(hair,[-9,15,9,0,17],[3,21,11,0,15],[23,24,12,0,12])
    b.form(hair,[21,11,11,0,16],[30,17,18,0,17],[38,10,12,0,15])
    b.form(trim,[21,12,15,0,13],[25,15,16,0,13])
  }
  if(style==='swat'||style==='worker'){
    b.form(trim,[16,34,31],[24,35,32],[32,24,25],[34,14,14])
    b.form(style==='swat'?ink:gold,[18,35,38,0,-2],[21,35,38,0,-2])
    if(style==='swat'){
      b.form(ink,[0,17,16,0,-6],[10,27,20,0,-4])
      b.box(0,13,-14,24,7,3,0x232043)
      b.box(-4,14.5,-15.6,14,1,.5,sky)
    }else b.box(0,31,0,6,8,22,0xf99828)
  }else if(style==='gang'){
    b.form(trim,[-2,19,16,0,-5],[8,28,25,0,-2])
    b.form(trim,[18,29,28],[22,29,28])
    b.box(-10,19,13,12,7,6,trim)
  }else if(style==='chef'){
    b.form(sole,[20,29,28],[33,32,31],[37,40,36],[43,31,26])
  }else if(style==='fisher'){
    b.form(trim,[20,41,40],[22,31,30],[31,24,23])
    b.form(top,[23,31,31],[26,29,29])
  }else if(style==='rain'){
    b.form(top,[-8,30,21,0,10],[17,37,29,0,6],[32,35,28,0,5],[38,24,22,0,4])
  }else if(style==='nurse'){
    b.box(0,24,-10,22,11,12,sole)
    b.box(0,24,-16,3,8,1,0xfc3459)
    b.box(0,24,-16,8,3,1,0xfc3459)
  }
  if(style==='suri'){
    b.form(hair,[-1,16,10,0,10],[10,28,14,0,8],[26,29,16,0,5])
    b.form(0xffd862,[17,5,5,10,-10],[24,16,9,5,-9],[31,19,11,-3,-6])
    b.form(0xe67936,[2,5,5,-12,3],[16,7,7,-12,-1],[27,8,9,-9,-4])
    b.box(0,24,-14,28,3,3,ink)
    for(const s of [-1,1]){
      b.box(7*s,22.5,-14.6,12,8,2.7,ink)
      b.box(7*s,22.5,-16,10,5,1,0x1969a4)
      b.box(7*s+1,23,-16.7,6,1.2,.55,sky)
      b.box(13*s,4,0,3,5,3,gold)
    }
  }else if(style==='mara'){
    b.form(hair,[-9,8,8,0,24],[7,12,14,0,20],[25,14,13,0,17],[33,9,9,0,14])
    b.form(trim,[23,14,12,0,14],[27,14,12,0,15])
    b.form(0x49385d,[15,3,4,-11,-9],[25,15,7,-7,-10],[31,15,11,1,-5])
    b.box(0,23,-13,28,3,3,ink)
    for(const s of [-1,1]){
      b.box(s*7,22,-14,12,8,3,0x834535)
      b.box(s*7,22,-16,10,6,1,0xff9034)
      b.box(s*7+1,23.5,-16.7,6,1.4,.5,0xffdf7d)
    }
  }else if(style==='ines'){
    for(const s of [-1,1]){
      b.form(hair,[3,10,10,s*10,9],[13,16,19,s*10,8],[27,13,12,s*10,6])
      b.form(0x733449,[14,5,5,s*10,-11],[20,10,10,s*8,-9],[24,7,8,s*7,-8])
    }
    b.form(0xf44e43,[19,34,32],[26,35,32],[32,24,22])
    b.box(-11,31,-9,11,8,14,0xf44e43,.25)
    b.box(-5,31,-11,7,6,10,0xff8570,-.4)
    for(let i=-1;i<=1;i++)b.box(i*8,22,-16.4,2,2,1,sole)
  }else if(style==='boss'){
    b.form(0xbac9eb,[17,18,10,2,-7],[26,30,17,0,-5],[31,28,21,0,-2],[34,19,12,-3,0])
    b.form(0xfff0d8,[22,5,4,6,-11],[31,15,12,4,-8],[34,10,17,1,-5])
    b.box(0,12,-12.5,22,1,2,gold)
    for(const s of [-1,1])b.box(s*6,12,-13,9,3,1,0x682849)
    b.box(0,5,-12,9,1.5,.55,0x884452)
  }else if(style==='nova'){
    b.form(hair,[-9,22,11,0,14],[6,34,15,0,11],[23,31,17,0,9])
    b.form(0xa33e9b,[14,3,3,-12,-10],[23,15,8,-6,-11],[31,21,12,2,-4])
    b.form(0xcc66b5,[19,6,6,11,-9],[28,10,12,6,-7],[32,8,14,1,-3])
    b.box(0,33,2,28,3.5,7,ink)
    b.box(0,34.5,2,22,1,6,sky)
    for(const s of [-1,1]){
      b.box(s*14,22,1,4,22,6,ink)
      b.tube([s*13,14,0],[s*20,14,0],9,9,0x3b2d67,10,true)
      b.tube([s*19,14,0],[s*21,14,0],7.5,7.5,sky,10,true)
      b.tube([s*21,14,0],[s*22,14,0],5,5,0xff3b7c,10,true)
      b.box(s*14,2,0,3,6,3,gold)
    }
  }
}
function uniform(b,{style,trim,top}){
  if(style==='swat'||style==='tactical'||style==='cop'){
    b.form(ink,[6,39,26],[13,40,27])
    b.box(0,9,-14,6,4,1,gold)
    if(style!=='cop'){
      b.form(0x222639,[17,42,30],[42,47,31],[51,32,22])
      for(let i=-1;i<=1;i++)b.box(i*10,25,-17,9,14,6,top)
      for(const side of [-1,1])b.box(12*side,43,-15,7,13,5,top)
    }
    b.box(-10,40,-17.1,7,8,2,style==='cop'?gold:trim)
    b.box(11,40,-17.1,8,3,2,sole)
  }else if(style==='gang'){
    for(const side of [-1,1])b.quad([0,27,-16],[0,30,-16],[side*15,54,-15],[side*17,53,-15],gold)
    b.box(0,27,-17,6,6,2,gold)
  }else if(style==='worker'||style==='fisher'){
    for(const side of [-1,1]){
      b.box(12*side,36,-14,4,34,4,trim)
      b.box(side*10,24,-16,13,13,5,style==='fisher'?0x82442b:0x2f3c65)
      b.box(side*10,29,-18.5,13,4,1.5,top)
      b.box(side*10,28,-19.6,2,2,.8,sole)
    }
  }else if(style==='chef'||style==='bar'){
    b.quad([-9,51,-15],[9,51,-15],[0,29,-16],[0,29,-16],style==='chef'?trim:sole)
    if(style==='bar')b.box(0,49,-16,13,6,4,trim)
    for(let i=0;i<4;i++)b.box(0,18+i*5,-15,2,2,2,style==='chef'?ink:gold)
    b.form(ink,[9,38,27],[14,41,28])
  }else if(style==='suri'){
    b.quad([-20,16,-16],[-15,12,-16],[19,52,-16],[13,53,-16],0xff7851)
    b.quad([-20,16,16],[-15,12,16],[19,52,16],[13,53,16],0xfe6c49)
    b.box(-17,15,3,13,18,28,0x733143)
    b.box(-20,20,3,13,11,26,0xf47d45)
    b.box(-27,19,3,1,7,7,gold)
    b.box(-1,35,-16,8,5,2,ink)
    b.box(-1,35,-17,5,2,1,gold)
  }else if(style==='mara'||style==='ines'){
    const web=style==='ines'?0x1d3262:0x1f3934
    b.form(web,[7,39,27],[13,41,27])
    for(const side of [-1,1]){
      b.box(12*side,43,-14,6,22,4,web)
      b.box(12*side,36,-16,6,5,2,gold)
      b.box(12*side,27,-15,13,13,5,web)
    }
    if(style==='ines'){
      b.box(-11,33,-18,3,15,2,0xb0c6d8)
      b.box(-11,41,-18,8,4,3,0x85a3c2)
      b.box(11,28,-18,10,4,1,0xff7956)
    }else for(let i=0;i<4;i++)b.box(8+i*3,26,-18,2,8,2,gold)
  }else if(style==='boss'||style==='nova'){
    b.quad([-13,52,-15],[13,52,-15],[0,18,-16],[0,18,-16],style==='boss'?trim:ink)
    for(const s of [-1,1])b.quad([s*4,22,-17],[s*16,42,-17],[s*14,52,-17],[s*16,50,-17],style==='boss'?0x5a477c:0xff9396)
    if(style==='boss'){
      b.box(0,40,-16,4,23,2,ink)
      b.box(0,36,-18,7,1.5,1,gold)
    }else{
      b.form(ink,[56,17,16],[60,17,16])
      b.box(0,56,-9,5,5,3,gold)
      b.box(0,37,-17,11,4,2,gold)
    }
  }else if(style==='dancer'||style==='aloha'){
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const x=side*(8+i%2*5),y=18+i*10
      b.box(x,y,-15,5,2,1,trim)
      b.box(x,y,-15,2,5,1,trim)
    }
  }
}
function patch(b,style){
  if(!badges.includes(style)||style==='ivory')return
  const z=style==='swat'||style==='tactical'?15.8:14.91
  b.quad([-16,15,z],[16,15,z],[16,47,z],[-16,47,z],0xffffff,.97,crop(style))
}
function jacket(b,outfit) {
  const {skin,top,pants,trim,rio,style}=outfit
  b.joint=0
  b.form(pants,[-5,32,20],[3,36,24],[12,33,22])
  b.joint=1
  b.form(skin,[47,16,15],[66,15,15])
  b.form(top,[6,35,24],[17,41,27],[40,46,29],[50,46,26],[55,27,20])
  if(!rio){
    b.form(trim,[44,46.2,29.2],[47,46.3,29])
    uniform(b,outfit)
    patch(b,style)
    return
  }
  if(style==='tactical'){
    uniform(b,outfit)
    patch(b,style)
    return
  }
  b.form(ink,[6,36,26],[11,37,26])
  b.form(trim,[9,37.7,26.5],[10.8,37.7,26.5])
  b.form(ink,[49,30,26],[57,24,21])
  b.form(trim,[54,28,23],[56,25,22])
  b.quad([-7,29,-15.3],[7,29,-15.3],[12,51,-15.2],[-12,51,-15.2],style==='ivory'?0xff7c9d:sole)
  b.quad([-7,29,-15.35],[7,29,-15.35],[8.35,35,-15.35],[-8.35,35,-15.35],ink)
  b.quad([-3,45,-15.4],[3,45,-15.4],[3,47,-15.4],[-3,47,-15.4],trim)
  b.quad([-5,11,-14.8],[5,11,-14.8],[8,31,-15.5],[-8,31,-15.5],ink)
  b.box(0,20,-15.62,1.2,21,.8,gold)
  b.box(0,29.2,-16,2,3,1,gold)
  for(const s of [-1,1]){
    b.quad([s*3,11,-14.5],[s*10,11,-14.5],[s*17,52,-14.8],[s*11,52,-14.8],top)
    b.quad([s*5,29,-15.7],[s*17,47,-15.7],[s*13,53,-15.7],[s*10,50,-15.7],trim)
    b.quad([s*8,11,14.5],[s*15,13,14.5],[s*18,28,14.5],[s*4,16,14.5],top,.6)
    b.quad([s*5,36,14.71],[s*22,42,10.5],[s*22,49,10.5],[s*9,49,14.87],trim)
    b.quad([s*15,37,14.85],[s*22,43,10.78],[s*22,44,10.85],[s*14,40,14.86],sole)
    b.quad([s*15,14,-13.53],[s*11,21,-14.8],[s*12,23,-14.8],[s*17,16,-13.53],ink)
  }
  patch(b,style)
  if(style==='rain')b.form(sole,[15,42,29],[20,43,29])
  if(style==='biker')for(let i=-2;i<=2;i++)b.box(i*5,48,14,2,2,2,sole)
  b.box(12.5,36,-15.29,6.5,4,.76,ink)
  b.box(12.5,36.4,-15.75,5,1.8,.32,gold)
  b.box(-16,7,-8,13,10,10,0x4e2d4a)
  b.box(-16,9,-13.8,12,4,2,0xda6656)
  b.box(-16,7.5,-15,2,3,1,gold)
}

function limbs(b,s,arm,leg,{pants,top,skin,trim,rio,shorts,sleeve=top,style}){
  b.joint=arm
  b.form(sleeve,[-31,15,15],[-18,18,19],[0,19,19],[5,14.5,16])
  b.form(trim,[-15,18.7,20],[-10,19,20])
  if(rio){
    b.form(ink,[-18,18.3,19.5],[-16,18.7,19.8])
    b.form(style==='palm'?sky:trim,[-4,19.5,19.5],[0,19.6,19.6])
  }
  b.joint=arm+1
  b.form((rio&&style!=='aloha'||style==='swat')?sleeve:skin,[-26,12,12],[-12,15,16],[3,15,15])
  if(rio&&style!=='aloha'){
    b.form(ink,[-28,12,12],[-22,13.5,13.8])
    b.form(trim,[-25.5,13.6,13.9],[-24,13.6,13.9])
    if(s===-1)b.box(-6,-23,-1,2,4.5,5,gold)
  }
  if(style==='swat'||style==='tactical')skin=ink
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

function print(set,id){
  function rect(x,y,w,h,c){
    for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)set(i,j,c)
  }
  function pixels(pattern,y,color,s=1,x=(32-pattern[0].length*s)>>1){
    pattern.forEach((line,j)=>{
      for(let i=0;i<line.length;i++)if(line[i]==='#')rect(x+i*s,y+j*s,s,s,color)
    })
  }
  if(id==='baseball'){
    const year=['.###...####','#...#.#....','#...#.#....','.####.####.','....#.#...#','...#..#...#','.##....###.']
    pixels(year,10,ink,2,6)
    pixels(year,8,sole,2,5)
    for(const i of [7,23])rect(i,4,2,2,sole)
    rect(11,4,10,2,sole)
  }else if(id==='biker'){
    for(let i=0;i<4;i++){
      const y=7+i*4
      rect(i*2,y,12-i*2,2,i%2?0xbdc2df:sole)
      rect(20,y,12-i*2,2,i%2?0xbdc2df:sole)
    }
    pixels(['..####..','.######.','########','##.##.##','##.##.##','.######.','..#..#..','..####..'],7,0xffb050,2)
  }else if(id==='aloha'){
    for(const [x,y,c] of [[4,1,0xffb253],[18,8,0xff7491],[1,19,0xffedc5],[17,21,0x95ffbf]]){
      pixels(['..#..','#####','.###.','.#.#.','#...#'],y,c,2,x)
      rect(x+4,y+4,2,2,ink)
    }
  }else if(id==='rain'){
    pixels(['....###.','...###..','..###...','.######.','...###..','..###...','.###....','.##.....','.#......'],1,ink,3)
  }else if(id==='moon'){
    for(let i=0;i<32;i++)for(let j=0;j<32;j++)if((i-14)**2+(j-17)**2<155&&(i-21)**2+(j-12)**2>106)set(i,j,j>20?0xff82bf:0xffe19d)
    pixels(['..#..','..#..','#####','..#..','..#..'],3,sky,2,20)
    rect(18,16,3,3,sole)
  }else if(id==='tactical'){
    for(let j=0;j<3;j++)pixels(['....##....','...####...','..##..##..','.##....##.'],3+j*9,j?0xb2cd9c:gold,2)
  }else if(id==='cop'||id==='swat'){
    const word=id==='cop'?['###..###..###.','#..#.#..#.#..#','###..#..#.#..#','#....#..#.#..#','#....###..###.']:['###.#...#.#.###','#...#...#.#..#.','###.#.#.#.##.#.','..#.##.##.#..#.','###.#...#.#..#.']
    rect(0,9,32,14,ink)
    pixels(word,11,sole,2)
  }else if(id==='gang'){
    pixels(['.#..#..#.','##.###.##','.##.#.##.','.#######.','...###...','..##.##..','.##...##.','##.....##'],3,0xff436c,3)
    rect(8,29,16,2,sole)
  }else if(id==='worker'){
    for(let i=0;i<7;i++)rect(3+i*4,3+(i%2)*5,2,9,gold)
  }else if(id==='nurse'){
    rect(4,4,24,24,sole)
    rect(7,13,18,6,0xf83763)
    rect(13,7,6,18,0xf83763)
  }
}
