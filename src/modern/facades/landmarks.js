import {face,finish as mat} from './mesh.js'
import {
  cut,screen,turbine,strut,festoon,conduit,
  steel,silver,carbon,black,nickel,shell,red,pink,ice,milk,gold
} from './industrial.js'

// A bowed display mounted on its own steel frame. The cabinet wraps around
// the eastern corner. The carrying structure and service deck remain visible
// from the crossing, and from the opposite direction on the coastal road.
function mediaWall(f,d,art){
  const x=2.39,w=17.28,y=8.456,h=9.827,segments=24
  const [u0,v0,u1,v1]=art.screen('nova')
  const u=t=>u0+t*(u1-u0)
  const p=(t,k,v)=>[x+(t-.5)*w,y+k,1.34+.68*(1-Math.pow(2*t-1,2))-.71*Math.pow(t,15)+v]
  const screenEnd=x+w*.5
  f.box(x,y-.37,.179,w+.6,h+.87,.731,carbon,mat.shield)
  f.box(x-.25,y+.4,.74,w-1.32,h-.74,.6,nickel,mat.alloy)
  for(let i=0;i<segments;i++){
    const a=i/segments,b=(i+1)/segments
    const strip=(y1,y2,z1,z2,color,kind,power=0,uv)=>{
      f.square(p(a,y1,z1),p(b,y1,z1),p(b,y2,z2),p(a,y2,z2),color,kind,power,uv)
    }
    strip(0,h,0,0,'#ffffff',mat.nova,1.58,[u(a),v0,u(b),v1])
    strip(-.157,0,.024,.024,black,mat.alloy)
    strip(-.202,-.157,-.016,.024,silver,mat.alloy)
    strip(-.268,-.202,-.02,-.016,red,mat.tube,2.61)
    strip(-.371,-.268,-.21,-.02,shell,mat.alloy)
    strip(-.372,-.371,-1.307,-.21,carbon,mat.radiator)
    strip(h,h+.132,.024,.024,black,mat.alloy)
    strip(h+.132,h+.199,.024,-.037,pink,mat.tube,1.71)
    strip(h+.199,h+.431,-.037,-.21,steel,mat.alloy)
    strip(h+.431,h+.431,-.21,-1.066,carbon,mat.shield)
    if(i%3===1)strip(-.385,-.282,-.19,-.003,red,mat.led,1.94)
  }
  for(const t of [0,1]){
    const edge=p(t,0,-.022)
    const dir=t?1:-1
    cut(f,edge[0]+dir*.186,y-.178,edge[2]+.011,.399,h+.38,.639,.17,black,mat.alloy)
    f.panel(edge[0]+dir*.125,y+.1,edge[2]+.046,.054,h-.2,red,mat.led,1.984)
  }
  // A vented catwalk separates the arena and the performance screen.
  f.box(0,6.15,.392,f.length,2.087,.944,carbon,mat.shield)
  f.box(0,6.201,1.023,f.length,.214,2.089,nickel,mat.radiator)
  f.box(0,6.375,.972,f.length*.992,.08,2.032,steel,mat.alloy)
  f.panel(0,6.233,2.078,f.length-.111,.057,pink,mat.led,2.021)
  const c=(screenEnd+.46+(-5.54))*.5
  for(let i=0;i<12;i++){
    const u=c+1.346*(i-5.5)
    const lamp=i<4?pink:i<8?milk:red
    f.panel(u,6.492,.921,1.194,1.482,i%3?'#b6dfef':'#fbc7d0',mat.litRoom,.361+i*.047,art.uv('room'+i))
    d.box(u,7.58,1.014,1.051,.048,.227,lamp,mat.tube,2.331)
    d.panel(u,7.107,1.203,1.277,.056,carbon,mat.metal)
    d.box(u+.636,6.42,1.093,.085,1.672,.509,black,mat.alloy)
    d.box(u+.63,6.409,1.824,.061,1.075,.053,steel,mat.alloy)
    if(i%4===2)d.box(u,6.477,1.431,.833,.576,.471,nickel,mat.radiator)
  }
  d.box(c-.156,6.514,1.917,15.461,.444,.099,black,mat.metal)
  for(let i=0;i<3;i++)d.panel(c-.156+(i-1)*5.091,6.552,1.972,5.036,.374,'#ffffff',mat.crawl,i*.14)
  for(const h of [6.82,7.352,7.47])d.box(c,h,1.843,16.464,h>7.4?.069:.037,.066,steel,mat.alloy)
  for(let i=0;i<6;i++){
    const u=10.427-i*3.07
    f.box(u,6.398,1.365,.224,1.681,.661,carbon,mat.shield)
    strut(d,[u,6.453,1.784],[u-1.317,8.031,1.78],.142,.193,steel)
    strut(d,[u-.064,6.551,1.798],[u-.779,7.41,1.79],.037,0,gold,mat.tube,1.15)
  }
  // Exposed heat exchangers and a protected cable chase.
  cut(f,-8.82,6.28,1.03,5.509,13.19,1.162,.471,nickel)
  for(let i=0;i<4;i++){
    const u=-8.17-(i%2)*2.041,k=7.594+Math.floor(i*.5)*2.246
    cut(f,u,k-1.002,1.231,1.997,2.02,.247,.209,black)
    turbine(d,u,k,1.467,.876,i%2?gold:red,false)
  }
  for(let i=0;i<5;i++){
    const k=10.11+i*1.626
    cut(d,-9.598,k,1.292,3.07,1.501,.398,.184,carbon,mat.radiator)
    d.panel(-10.718,k+.308,1.294,.069,.805,i===1?ice:gold,mat.led,1.94)
    if(i===0||i===2)screen(d,art,'tag'+i,-9.6,k+.42,1.311,2.434,.513,.68,mat.decal)
  }
  for(let i=0;i<3;i++){
    const z=1.643+i*.211,k=11.394+i*.286,u=-7.703+i*.311
    conduit(d,[[-11.72,k,z],[-8.42,k,z],[u-.27,k+.187,z],[u,k+.436,z],[u,17.81,z],[u+.327,18.4,z],[u+.62,18.681,z],[7.4,18.681+.331*i,z]],.113,i===1?shell:steel)
    for(const h of [12.8,14.71,17.579])d.box(u,h,z,.284,.174,.314,black,mat.shield)
  }
  d.box(3.48,18.905,.749,14.721,.938,1.434,carbon,mat.radiator)
  d.box(3.48,19.686,.817,14.823,.277,1.608,steel,mat.alloy)
  for(let i=0;i<7;i++){
    const u=9.639-i*2.037
    d.box(u,18.714,1.822,.133,1.168,.196,nickel,mat.alloy)
    d.box(u+.332,19.513,1.534,.321,.059,.146,i%2?red:gold,mat.tube,2.43)
  }
  festoon(d,[-11.62,18.916,1.9],[-6.62,18.101,2.248],1.172,.063)
  festoon(d,[-11.43,18.533,1.873],[-6.61,17.889,2.202],1.666,.046)
  festoon(d,[4.023,18.824,2.366],[9.522,19.049,1.718],.397,.059)
}

function suiteLevel(f,d,art,level,count,start,step,rand,tint){
  const y=start+level*step
  const n=5,span=(f.length-1.381)/n
  const h=step*.737
  const balcony=level===0||level===3||level===count-1
  const depth=balcony?1.014:.317
  f.box(0,y,-.228,f.length,step,.319,carbon,mat.shield)
  f.box(0,y,.131,f.length+.12,.51,.441,nickel,mat.shield)
  f.box(0,y+.051,.236,f.length+.206,.078,.474,steel,mat.alloy)
  if(balcony){
    f.box(0,y+.183,depth*.5,f.length,.29,depth,'#374556',mat.alloy)
    f.panel(0,y+.219,depth+.006,f.length-.072,.058,tint,mat.tube,1.61)
    d.box(0,y+.524,depth*.962,f.length,.473,.046,steel,mat.fret)
    d.box(0,y+1.012,depth*.962,f.length,.059,.076,silver,mat.alloy)
    d.box(0,y+1.413,depth*.962,f.length,.052,.076,silver,mat.alloy)
  }
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*span
    const seed=rand(),color=seed>.54?'#bfe8ff':'#ecd8f7'
    f.panel(x,y+.578,-.01,span-.108,h,color,seed>.546?mat.litRoom:mat.room,seed,art.uv('room'+Math.floor(rand()*16)))
    f.box(x+.5*span,y+.525,.172,.185,step-.525,.512,black,mat.alloy)
    for(let k=1;k<4;k++)d.box(x+span*(k/4-.5),y+.51,.033,.053,h+.053,.076,nickel,mat.alloy)
    d.panel(x,y+2.637,.072,span-.236,.072,nickel,mat.alloy)
    if(seed>.422)d.panel(x-.38,y+step-.472,.017,span-.934,.044,seed>.68?ice:milk,mat.tube,1.63)
    if(balcony){
      d.box(x+.5*span,y+.441,depth-.062,.071,1.032,.071,nickel,mat.alloy)
      d.box(x,y+.44,depth-.062,.073,1.038,.074,nickel,mat.alloy)
    }
    if(i===0||seed<.19){
      const sign=i===0?1:-1
      cut(d,x,y+.611,.256,span-.433,h-.048,.275,.228,steel,mat.radiator)
      d.panel(x-.419*span*sign,y+.832,.258,.063,1.381,tint,mat.led,1.924)
      if(seed>.43)screen(d,art,'tag'+level,x,y+1.883,.269,2.261,.469,.57,mat.decal)
    }
  }
  for(const dir of [1,-1]){
    const x=dir*(f.length*.5-.413)
    f.box(x,y,.369,.774,step,.869,nickel,mat.shield)
    d.box(x,y+.22,.792,.362,step-.5,.207,steel,mat.alloy)
    d.panel(x,y+.316,.899,.069,step-.792,tint,mat.led,1.881)
  }
}

export function communicationsHub(layers,lot,art,side,start,count,step,rand){
  const f=face(layers.shell,lot,side),d=face(layers.ornament,lot,side)
  const isConcert=lot.games&&side===0
  const tint=lot.games?pink:gold
  if(isConcert)mediaWall(f,d,art)
  for(let i=isConcert?4:0;i<count;i++)suiteLevel(f,d,art,i,count,start,step,rand,tint)
  if(isConcert)return
  const end=f.length*.5
  const left=side===1?-end+2.978:-end+1.698
  const top=start+count*step
  cut(f,left,start,1.07,2.74,count*step,1.292,.443,nickel)
  for(let i=0;i<count;i++){
    const y=start+step*i
    cut(d,left,y+.104,1.266,2.536,step-.24,.32,.174,carbon,mat.radiator)
    turbine(d,left,y+1.677,1.474,.938,i%2?red:gold,false)
    d.panel(left,y+.313,1.283,1.66,.048,ice,mat.led,1.28)
  }
  for(const dir of [-1,1]){
    const u=left+dir*1.441
    d.box(u,start,1.108,.14,count*step,.311,black,mat.shield)
    d.panel(u,start+.2,1.266,.058,count*step-.4,tint,mat.led,2.469)
  }
  const width=(f.length-5.067)*.25
  for(let i=0;i<4;i++){
    const u=end-.913-width*i
    strut(d,[u,start+.154,1.181],[u-width,top-1.636,1.192],.291,.244,nickel)
    strut(d,[u+.039,start+.176,1.191],[u-width+.039,top-1.609,1.202],.057,0,silver)
  }
  for(let i=0;i<3;i++){
    const x=end-3.192-i*.277
    const k=top-1.955-i*.403
    conduit(d,[[end-.372,k,1.34],[x+.725,k,1.382],[x+.238,k-.199,1.382],[x,k-.533,1.382],
      [x,start+3.064,1.318],[x-.264,start+2.523,1.271],[x-.518,start+2.18,1.339],[x-2.841,start+2.18-i*.413,1.384]],.109,i===1?shell:steel)
  }
}

