import {outfits} from './wardrobe.js'
import {portrait} from './portraits.js'

const ink=0x140f2c,paper=0xfff4d3,white=0xfffefd,pearl=0xffddad
const gold=0xffb33c,sun=0xffe872,copper=0x9d463b,coral=0xff5765
const violet=0x6e438b,sky=0x8affef,sea=0x19aac9,plum=0x52204c
const cache=new Map()
const stars={0:'rio',25:'suri',26:'mara',27:'ines',28:'boss',29:'nova'}

function mix(a,b,t){
  const channel=k=>Math.round((a>>k&255)*(1-t)+(b>>k&255)*t)<<k
  return channel(0)|channel(8)|channel(16)
}

// Opaque pixel spans and a one-pixel silhouette keep the same edge weight as the story cast.
function plate(){
  const size=80,pixels=new Uint32Array(size*size)
  function d(color,...points){
    for(let i=0;i<points.length;i+=2)pixels[points[i+1]*size+points[i]]=color
  }
  function l(color,...path){
    for(let i=2;i<path.length;i+=2){
      const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y
      const steps=Math.max(1,Math.abs(dx),Math.abs(dy))
      for(let j=0;j<=steps;j++)d(color,Math.round(x+dx*j/steps),Math.round(y+dy*j/steps))
    }
  }
  function f(color,...path){
    const ys=path.filter((_,i)=>i%2)
    for(let y=Math.min(...ys);y<Math.max(...ys);y++){
      const edges=[]
      for(let i=0,j=path.length-2;i<path.length;j=i,i+=2){
        const a=path[i+1],b=path[j+1]
        if((a>y)!==(b>y))edges.push(path[i]+(y-a)*(path[j]-path[i])/(b-a))
      }
      edges.sort((a,b)=>a-b)
      for(let j=0;j<edges.length;j+=2){
        const at=y*size
        pixels.fill(color,at+Math.ceil(edges[j]),at+Math.floor(edges[j+1])+1)
      }
    }
    l(color,...path,...path.slice(0,2))
  }
  function o(c,x,y,w,h){
    for(let j=-h;j<=h;j++){
      const dx=Math.round(w*Math.sqrt(1-j*j/(h*h)))
      pixels.fill(c,(y+j)*size+x-dx,(y+j)*size+x+dx+1)
    }
  }
  function finish(mirror){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=size
    const ctx=canvas.getContext('2d')
    const data=ctx.createImageData(size,size)
    for(let i=0;i<pixels.length;i++){
      const rgb=pixels[i]||((pixels[i-size]||pixels[i+size]||pixels[i-1]||pixels[i+1])?ink:0)
      if(!rgb)continue
      const addr=mirror?i+size-1-(i%size)*2:i
      data.data.set([rgb>>16,rgb>>8&255,rgb&255,255],4*addr)
    }
    ctx.putImageData(data,0,0)
    return canvas
  }
  return {f,l,d,o,finish}
}

function person(skin,seed,frame){
  const colors=outfits[skin]||outfits[1]
  const {hair,top,trim}=colors
  const face=colors.skin
  const heavy=[3,6,14,15,16,18,20,21,22].includes(skin)
  const lashes=!!colors.long||skin===5
  const iris=[0x1da7c0,0xd57532,0x428365,0x8470ab][seed&3]
  return {...colors,skin,face,heavy,lashes,seed,frame,iris,
    edge:mix(hair,ink,.58),lock:mix(hair,hair>0x9fffff?gold:violet,.43),
    shine:mix(hair,paper,hair>0xafffff?.56:.28),rim:mix(hair,sky,.41),
    dim:mix(face,0x671734,.52),mid:mix(face,0xb4344a,.33),
    lit:mix(face,pearl,.41),hot:mix(face,0xffecbd,.67),blush:mix(face,coral,.55),
    seam:mix(top,ink,.58),cloth:mix(top,0x212755,.3),bright:mix(top,paper,.62),
    band:mix(trim,ink,.48),lip:mix(face,0xee2151,lashes?.65:.33),
    eyesY:35+(seed>>3&1)+(heavy?1:0),chin:59+(heavy?2:0)+(seed>>4&1)}
}

function pony({f,l,d,o},p){
  const {hair,lock,edge,rim,shine,trim,band,skin}=p
  const high=skin===23||skin===4
  if(high){
    f(edge,45,16,56,6,65,5,73,10,76,21,73,32,75,43,72,39,71,54,66,49,65,62,53,58,50,42)
    f(hair,51,16,60,8,67,9,72,14,74,27,71,22,72,35,69,30,69,46,65,42,62,54,55,56)
    f(lock,56,11,62,7,68,9,72,14,71,19,67,13,60,13)
    l(shine,58,10,63,8,67,9,70,12)
    f(band,45,18,50,9,56,13,61,21,57,25)
    l(trim,49,13,53,14,58,21)
    l(rim,73,15,75,23,74,30)
  }else{
    f(edge,46,20,56,18,65,24,67,34,66,44,72,53,70,60,74,67,55,62,49,54)
    f(hair,54,24,63,26,65,39,63,46,68,54,66,60,57,56)
    f(lock,63,52,64,49,67,53,68,58)
    l(rim,65,28,66,33,65,38)
    if(skin===19){
      o(edge,56,18,13,13)
      o(hair,56,17,11,11)
      f(lock,49,11,56,7,62,9,63,12,55,11,49,15)
      d(shine,56,8,57,8,60,9)
    }
  }
  if(skin===2){
    f(edge,16,23,13,36,14,46,11,55,15,53,14,62,26,63,26,24)
    f(hair,17,34,15,45,14,51,18,48,16,58,23,56,23,39)
    l(lock,17,36,16,46)
  }
}

function clothing(a,p){
  const {f,l,d,o}=a
  const {top,trim,bright,cloth,seam,band,face,lit,dim,mid,skin}=p
  f(seam,2,78,4,69,9,64,23,60,29,55,50,52,56,57,66,61,72,65,76,72,77,78)
  f(top,4,78,6,69,13,64,25,61,30,59,51,55,57,59,69,64,74,70,75,78)
  f(bright,5,73,7,67,12,64,23,61,18,64,11,67)
  f(cloth,5,78,14,73,17,69,20,75,22,78)
  f(cloth,53,58,65,63,72,67,76,77,49,77)
  f(seam,62,69,66,74,68,69,75,77,61,77)
  l(bright,58,60,68,64,73,68)
  l(ink,20,62,23,68,29,78)
  f(dim,26,61,31,43,53,40,52,56,56,61,39,74,31,70)
  f(mid,28,60,31,53,35,57,46,57,51,51,50,58,53,62,37,71,30,66)
  f(face,31,61,39,61,48,55,46,62,37,68)
  l(lit,44,60,39,63,36,63)
  if(skin===22||skin===21||skin===14){
    const knot=skin===14?ink:trim
    f(seam,21,61,27,56,31,63,36,69,41,66,51,56,59,61,48,78,28,78)
    f(paper,23,61,28,58,36,66,51,56,57,60,43,78,30,78)
    f(0xc9ced2,26,62,31,69,36,66,42,69,51,58,45,72,37,69,30,73)
    if(skin===22){
      f(band,25,65,36,69,46,64,45,74,36,71,26,74)
      f(trim,27,66,35,69,27,72)
      f(trim,38,69,44,66,44,71)
      o(band,36,70,3,3)
      o(trim,36,69,2,2)
      d(paper,36,68,43,67,28,67)
    }else{
      f(band,28,58,37,64,51,57,42,67,39,68,43,78,34,78,35,68,29,64)
      f(knot,28,59,36,65,35,67,31,64)
      f(knot,37,65,48,59,40,67,37,68,40,76,35,76,36,67)
    }
    for(const x of [20,54]){
      o(ink,x,73,2,2);d(gold,x,72,x-1,73)
    }
  }else if(skin===18||skin===20){
    f(seam,24,58,32,66,39,68,52,57,52,63,39,76,32,74,23,63)
    f(paper,26,59,34,67,37,68,50,59,39,73,32,71)
    for (const x of [14,53]){
      f(band,x,62,x+7,59,x+10,78,x+2,78)
      f(trim,x+1,63,x+6,61,x+8,77,x+4,77)
      l(bright,x+2,63,x+4,72)
      f(seam,x+2,72,x+9,72,x+9,77,x+2,77)
      l(gold,x+3,73,x+8,73,x+8,75,x+3,75,x+3,73)
    }
  }else if(skin===6||skin===5||skin===19){
    f(seam,23,60,26,57,31,64,36,67,52,56,58,60,50,71,40,78,30,74)
    f(trim,24,61,26,58,30,65,36,68,52,57,56,59,48,68,36,75,29,70)
    f(top,28,64,35,69,39,68,36,72,30,68)
    l(bright,50,59,38,69)
    if(skin===19){
      f(seam,51,72,59,71,61,77,52,78)
      f(paper,52,73,58,72,59,76,53,77)
      l(ink,54,74,57,74)
    }
  }else{
    f(seam,22,62,26,55,32,70,36,75,53,54,61,59,64,68,53,70,49,78,32,78)
    f(trim,23,62,26,57,32,71,29,70)
    f(trim,38,75,53,56,59,59,62,66,52,66,47,73)
    f(band,42,73,53,65,62,66,53,67,49,72)
    l(paper,41,70,53,56,58,59)
    if([23,24].includes(skin)){
      for(const [x,y] of [[13,70],[25,76],[60,73],[68,68]]){
        l(trim,x-2,y,x+2,y)
        l(trim,x,y-2,x,y+2)
        d(sun,x,y)
      }
    }else{
      l(gold,27,62,36,71,50,59)
      o(copper,36,72,2,2)
      d(sun,36,71,35,72,36,72)
    }
  }
  d(paper,11,66,12,65,69,65,70,65)
}


function eye(a,p,x,side){
  const {frame,iris,eyesY,heavy,lashes,dim,lit,blush}=p
  const narrow=heavy||p.skin===24
  const far=side<0
  const y=eyesY+(far?0:1)
  const put=(pen,c,...path)=>pen(c,...path.map((k,i)=>
    i%2?y+Math.round(k*(narrow?.8:1)):x+Math.round(k*side*(far?.8:1))))
  const f=(...q)=>put(a.f,...q),l=(...q)=>put(a.l,...q),d=(...q)=>put(a.d,...q)
  const warm=[1,2,5,19,21,22,23].includes(p.skin)
  const arch=(p.seed>>5&1)+(frame==='talk'&&!far?1:0)
  const lift=warm?2:(p.seed>>6&1)
  f(dim,-7,-4-lift,0,-8-arch,7,-7-arch,9,-4,4,-4,2,-5,-5,-2-lift)
  f(ink,-7,-6-arch-lift,1,-9-arch,7,-8-arch,9,-6-arch,3,-7-arch,-5,-3-arch-lift)
  l(p.lock,1,-9-arch,6,-8-arch)
  l(lit,-4,-4-lift,2,-6-arch)
  l(blush,3,5,7,4)
  if(frame==='blink'){
    f(ink,-7,0,-2,2,3,2,9,0,6,3,1,4,-3,3)
    if(lashes)l(ink,5,2,8,3)
    d(p.hot,0,5,4,4)
    return
  }
  f(ink,-7,0,-3,-3,3,-4,7,-3,10,-5,8,-1,4,2,1,3,-4,3,-7,2)
  f(paper,-6,1,-3,-1,1,-2,5,-2,4,1,2,2,-4,2)
  f(ink,-4,-1,-2,-3,1,-3,3,-1,2,2,0,3,-3,2)
  f(iris,-3,-1,1,-2,2,1,0,2,-2,2)
  l(mix(iris,paper,.4),-3,1,-1,2,1,1)
  f(ink,-2,-2,0,-2,0,0,-1,1,-2,0)
  d(white,0,-2,1,-2,0,-1,-3,1)
  if(lashes){
    l(ink,7,-2,9,-6)
    l(ink,4,-2,7,-5)
    d(ink,7,0,8,0)
  }else{
    l(dim,0,4,4,3)
    d(dim,7,2,8,3)
  }
}

function glasses({f,l,d},p){
  const {skin,eyesY:y,frame}=p
  const glass=skin===3?0x424381:skin===24?0xa02b59:0x25335a
  const tint=skin===24?coral:sea,light=skin===24?sun:sky
  const offset=frame==='blink'?3:0
  const metal=skin===6?0x75667a:gold
  l(ink,45,y-3,60,y-6,63,y-5)
  l(metal,48,y-3,60,y-5)
  for (const [x,w] of [[15,15],[34,21]]){
    const u=x+w
    f(p.dim,x,y-3,u,y-5,u-1,y+3,u-5,y+7,x+5,y+7,x+1,y+3)
    f(ink,x,y-5,u-3,y-6,u+1,y-5,u-1,y+2,u-5,y+6,x+4,y+6,x+1,y+3)
    f(glass,x+2,y-3,u-2,y-4,u-3,y+1,u-6,y+4,x+5,y+4,x+3,y+2)
    f(mix(glass,ink,.58),x+3,y+2,x+7,y-2,u-2,y-3,u-5,y+1,u-7,y+3,x+5,y+4)
    f(tint,x+3,y+1,x+6+offset,y-3,x+11+offset,y-3,x+6+offset,y+2,x+4,y+2)
    l(light,x+4,y,x+7+offset,y-3)
    l(metal,x+1,y-5,u-2,y-6)
    d(paper,x+9,y-6,x+10,y-6,x+5,y-2)
    if(w>15){
      l(tint,x+10+offset,y+1,x+15+offset,y-3)
      d(light,x+15+offset,y-3)
    }
  }
  f(ink,28,y-3,34,y-3,36,y,34,y+1,32,y-1,30,y+1)
  l(metal,30,y-2,33,y-2)
  d(white,34,y-4,35,y-4,53,y-5)
}

function expression({f,l,d},p){
  const {seed,frame,dim,lip,mid,lit,lashes}=p
  const x=32+(seed>>3&1),y=49+(p.heavy?2:0)
  const smile=(seed>>2&1)||lashes
  if(frame==='talk'){
    f(dim,x-6,y-1,x+5,y-1,x+8,y-2,x+5,y+3,x+2,y+5,x-3,y+5,x-5,y+2)
    f(ink,x-5,y,x+6,y-1,x+3,y+3,x-3,y+3)
    l(paper,x-4,y,x+3,y,x+5,y-1)
    l(lip,x-2,y+4,x+2,y+4,x+3,y+3)
    d(pearl,x,y+4,x-1,y+4)
    l(mid,x-2,y+6,x+2,y+6)
  }else if(smile){
    f(lip,x-6,y,x-3,y-1,x,y,x+7,y-2,x+4,y+1,x,y+3,x-3,y+2)
    l(dim,x-6,y,x+1,y+1,x+7,y-2)
    l(paper,x-4,y,x+1,y,x+3,y-1)
    d(pearl,x-1,y+2,x,y+2)
    l(mid,x-1,y+4,x+2,y+4)
    d(dim,x+7,y,x+8,y-2)
  }else{
    f(lip,x-5,y-1,x+1,y,x+6,y-1,x+4,y+1,x,y+2,x-3,y+1)
    l(dim,x-6,y-1,x-3,y,x+5,y,x+7,y-1)
    l(lit,x-2,y+1,x+2,y+1)
    l(mid,x-2,y+3,x+3,y+3)
    d(dim,x+7,y)
  }
}

function features(a,p){
  const {f,l,d,o}=a
  const {skin,seed,face,lit,hot,mid,dim,blush,heavy,chin,lashes,hair}=p
  const low=heavy?26:30
  f(ink,17,25,27,14,49,12,60,23,61,41,52,51,45,chin-3,37,chin+1,low,chin,19,50,17,41)
  f(dim,18,25,34,17,53,20,59,31,57,43,48,54,38,chin,low,chin-1,20,49,18,41)
  f(mid,19,26,32,18,53,22,57,32,54,44,46,52,36,chin-1,low+1,chin-2,21,49,18,40)
  f(face,22,23,37,19,52,26,54,36,49,44,50,46,40,55,36,chin-3,low+1,chin-3,21,47,18,39)
  f(lit,21,28,32,21,39,23,48,29,40,31,36,32,31,36,27,31,19,36)
  f(lit,19,39,26,40,23,44,20,42)
  f(lit,30,41,37,38,50,39,41,47,37,46,40,48,30,50,24,47)
  f(lit,26,53,37,53,41,51,36,56,31,57)
  l(hot,36,41,41,42,45,40)
  l(hot,29,54,34,54)
  f(mid,19,25,37,18,54,20,55,31,45,29,42,25,39,28,30,25,25,29,21,30)
  f(mid,48,42,54,37,52,43,48,47,43,49,45,46)
  f(blush,39,42,48,40,45,44,39,45)
  l(blush,20,41,23,42)
  d(hot,20,39,40,42,41,42,45,41)
  if(seed&2){
    d(dim,21,43,23,41,24,44,40,43,43,42,46,44,44,45)
  }else if(seed&4)d(dim,48,45,47,45)
  f(mid,31,33,33,40,36,44,33,45,27,44,30,41)
  f(lit,30,37,32,39,32,43,28,43)
  l(dim,30,40,27,43,30,45)
  d(dim,33,44,34,44)
  l(hot,30,41,29,42,31,42)
  if(heavy){
    l(mid,40,46,43,49,43,52)
    l(mid,24,46,23,49)
    if(skin===20||skin===18||skin===22){
      const scruff=mix(hair,face,.44)
      f(scruff,56,39,53,48,45,55,37,chin,low,chin-1,21,51,25,53,28,56,36,57,44,52,51,45)
      d(scruff,23,52,26,54,28,55,31,55,38,57,40,54,45,50,48,49,47,52,49,46,52,43)
    }
    if(skin===20||skin===21||skin===22){
      f(p.edge,24,49,27,46,32,47,38,46,43,49,43,51,39,49,32,50,27,49,24,51)
      l(hair,25,48,29,47,32,48,37,47,41,49)
      d(p.shine,30,47,35,47)
    }
    if(skin===20){
      const salt=0xf4ca98
      l(p.edge,23,47,21,45)
      l(salt,25,49,27,47)
      l(salt,37,47,41,49)
      l(mid,44,48,46,51,45,53)
      l(hot,47,49,47,51)
      l(dim,48,41,52,40)
      d(salt,28,57,32,58,34,59,38,57,42,55)
    }
  }
  eye(a,p,24,-1)
  eye(a,p,43,1)
  expression(a,p)
  o(dim,58,40,7,8)
  o(face,59,39,5,6)
  f(dim,55,40,57,35,61,35,63,39,61,42,58,43,60,39,58,38)
  l(hot,56,35,59,33,62,35,63,37)
  l(mid,59,36,61,38,60,40)
  if(p.shades)glasses(a,p)
  if(lashes||skin===3){
    const dy=skin===23?1:0
    o(ink,60,49+dy,4,5)
    o(gold,60,49+dy,3,4)
    o(copper,60,49+dy,2,3)
    o(ink,60,49+dy,1,3)
    l(sun,62,47+dy,63,49+dy,62,52+dy)
    d(white,62,47+dy,63,49+dy)
  }else{
    o(ink,60,46,3,3)
    o(gold,60,46,2,2)
    d(sun,60,47,61,46)
    d(white,59,45,60,45,59,46)
  }
}


function hairline({f,l,d,o},p){
  const {skin,seed,hair,edge,lock,shine,rim,trim}=p
  f(edge,13,32,12,21,16,13,25,7,41,4,55,8,63,16,66,24,64,34,58,32,54,42,50,39,51,33,47,30,44,24,37,24,29,21,19,29,18,36)
  f(hair,14,31,13,22,16,15,25,9,43,5,56,11,63,17,65,24,63,32,59,30,54,35,53,29,49,30,46,22,33,20,19,27,16,33)
  l(rim,53,9,61,16,64,24,63,28)
  f(lock,53,17,58,18,62,24,61,29,58,25,55,23)
  l(shine,54,18,58,21,59,23)
  if([1,5,14,15,18,20,21].includes(skin)){
    f(edge,14,28,17,24,35,20,25,26,20,26,18,29)
    l(lock,16,27,20,23,34,21)
    if(skin===20){
      f(0x9f695b,56,23,61,24,59,30,55,33,54,39,53,32)
      l(0xecc9a9,56,26,55,33)
      d(paper,57,27,55,32)
    }
    return
  }
  if(skin===22||skin===6){
    const tall=skin===6
    const crown=tall?[[16,18,6],[19,12,6],[25,9,6],[33,8,6],[41,8,6],[49,9,6],[56,11,5],[61,16,5]]:
      [[15,20,6],[18,14,6],[24,11,7],[31,8,6],[37,11,7],[44,9,6],[50,11,6],[57,14,6],[60,20,6]]
    for(const [x,y,w] of crown){
      o(edge,x,y,w+1,w+1)
      o(hair,x,y,w,w)
      l(lock,x-w+2,y,x-2,y-w+2,x+1,y-w+1)
      d(shine,x-3,y-w+2,x-2,y-w+2)
    }
    for(let j=0;j<5;j++){
      l(lock,15+j*8,20-j%3,17+j*8,17-j%3,19+j*8,18-j%3)
    }
    if(!tall){
      f(edge,16,24,28,18,32,22,31,26,27,28,24,27,26,24,21,23)
      l(lock,22,24,27,22,29,24,28,26)
      d(shine,28,22)
    }else{
      l(p.rim,56,24,61,27)
      l(ink,55,26,60,29)
    }
    return
  }
  if(skin===24||skin===3){
    f(edge,8,26,14,18,10,19,21,9,17,8,31,3,42,3,51,8,59,14,50,18,46,25,39,24,33,20,25,26,14,30)
    f(hair,11,25,21,15,15,17,24,10,22,8,32,4,43,5,52,10,56,15,48,17,43,23,36,18,30,19,20,26,14,28)
    f(lock,15,24,29,11,40,10,48,14,38,13,31,15,23,21)
    l(shine,20,17,28,9,34,7,41,7,47,10)
    l(paper,28,11,34,8,38,8)
    l(paper,17,24,26,16)
    l(edge,32,20,38,16,46,18)
    f(hair,30,19,38,14,32,24,26,28)
    d(shine,36,13,39,13,40,13,53,11,54,13)
    return
  }
  // Swept locks, loose temple curls and a colored hair tie on the high ponytail.
  f(edge,11,31,13,17,25,9,36,5,49,8,57,10,56,20,50,26,38,20,30,26,21,27,17,31)
  f(hair,12,29,14,18,25,11,36,6,48,10,54,14,50,23,38,18,29,24,20,26)
  f(lock,14,24,17,15,26,10,38,8,46,10,35,11,24,16,20,20)
  f(lock,24,22,34,15,42,14,49,17,41,16,36,18,39,19,33,20)
  l(shine,19,16,25,12,37,9)
  l(shine,25,22,32,17)
  d(paper,24,13,26,12,31,11)
  f(edge,47,19,52,24,55,35,52,42,52,34,47,28)
  f(hair,46,17,51,23,53,32,49,30)
  l(shine,46,19,50,24)
  if(skin===4||skin===23){
    f(edge,16,23,22,24,17,31,15,43,13,38,12,32)
    l(lock,17,26,14,33,15,38)
    l(trim,45,13,51,17)
    l(trim,44,15,50,19)
    d(paper,46,14,48,18)
  }else if(skin===2||seed%2){
    f(edge,20,21,26,18,24,25,18,30,15,31)
    l(lock,18,25,24,21,20,26)
  }
}

function cap({f,l,d,o},p){
  const {skin,trim,band,top}=p
  const light=mix(trim,paper,.57)
  const bright=skin===14?0x4c6bac:trim
  f(ink,13,24,15,15,21,8,31,4,48,5,60,10,65,18,66,27,60,29,48,25,31,22)
  f(band,14,23,16,15,22,9,32,5,48,6,59,11,64,18,65,26,60,28,49,23,31,21)
  f(bright,15,21,17,15,23,9,33,6,45,7,55,10,60,15,62,24,43,20,27,19)
  f(light,16,19,20,12,27,8,36,7,31,12,30,18)
  f(band,37,6,45,10,50,19,47,18,43,11)
  l(white,20,13,26,9,34,7)
  o(ink,39,5,4,2)
  o(top,39,5,3,1)
  f(ink,5,25,8,22,23,18,39,18,50,23,29,23,13,28,7,28)
  f(band,7,25,11,23,34,19,45,22,27,22,12,27)
  l(light,6,24,14,21,26,19,38,19,46,22)
  if(skin===1){
    o(ink,27,13,5,4)
    o(top,27,13,3,2)
    l(0xad9cc6,23,12,25,10)
    d(white,27,13)
  }else if(skin===5){
    f(top,31,10,32,13,28,17,25,16,22,12,26,13,27,15,28,11)
    d(paper,29,12,30,11,24,14)
  }else{
    f(gold,23,14,27,10,32,12,31,16,26,18)
    l(paper,25,13,27,15,30,12)
  }
  d(white,16,20,17,20,33,18,34,18)
}

function hardhat({f,l,d},p){
  const base=p.skin===15?0x3b4b6b:0xffb628
  const light=p.skin===15?0x728eaa:0xffe970
  const shade=p.skin===15?0x1c2341:0xd46127
  f(ink,11,25,13,15,21,8,32,4,45,4,57,8,64,15,67,23,68,28,57,29,46,26)
  f(shade,12,24,15,15,22,9,33,5,45,5,56,9,63,16,66,23,66,27,56,27,46,24)
  f(base,14,22,16,15,22,10,36,6,49,8,56,13,61,23,45,21)
  f(light,16,20,18,14,23,11,35,7,30,12,27,20)
  f(shade,28,20,31,8,35,2,44,3,47,8,46,21)
  f(base,31,20,32,10,36,3,42,4,45,8,43,20)
  l(light,33,18,35,8,38,5,42,5)
  l(paper,19,16,22,12,28,10)
  f(ink,6,23,14,20,35,18,54,21,68,24,67,29,52,27,33,24,15,27,6,26)
  f(shade,7,24,16,21,34,20,54,22,67,25,66,27,51,25,32,23,15,26,8,25)
  l(light,8,23,21,20,34,19,51,21,64,24)
  d(white,19,20,20,20,32,19,33,19,34,19)
}

function bucket({f,l,d},p){
  const {top,trim,band}=p
  f(ink,8,27,15,19,19,8,30,5,50,6,59,10,63,19,70,29,68,32,51,28,27,24,15,27)
  f(band,9,26,16,19,20,9,30,6,50,7,58,11,62,19,69,29,68,31,51,27,27,23,15,26)
  f(trim,17,18,21,9,32,7,47,8,55,12,56,19,36,15,23,16)
  l(paper,22,11,31,8,43,8)
  f(top,15,21,17,16,31,14,52,16,62,19,64,23,42,20,26,19)
  f(trim,10,25,15,21,27,18,42,18,62,23,67,29,51,24,28,21)
  l(paper,10,25,17,21,29,19,39,19)
  l(paper,46,20,54,22)
  d(ink,47,12,48,12,52,13,53,13)
}

function nurse({f,l,d}){
  f(ink,14,15,18,7,32,4,49,6,55,10,51,22,33,17,18,21)
  f(0x9cb7ce,15,14,19,8,32,5,48,7,54,11,50,20,33,16,19,20)
  f(paper,16,13,20,8,32,5,44,7,49,10,45,17,32,15,18,18)
  f(coral,28,7,31,7,31,9,35,9,35,12,31,12,31,15,28,15,28,12,25,12,25,10,28,10)
  l(white,19,12,21,9,27,7)
  d(paper,49,10,49,11)
}

function chef({f,l,d,o}){
  const shade=0x97728d
  f(ink,14,16,15,24,33,20,58,24,65,16)
  for(const [x,y,w,h] of [[17,12,9,7],[28,10,11,8],[42,10,10,9],[54,11,10,7],[62,15,6,6]]){
    o(ink,x,y,w,h)
    o(paper,x,y,w-1,h-1)
  }
  f(paper,14,11,25,6,44,7,61,11,64,18,57,21,45,19,34,18,17,21)
  f(shade,17,20,18,14,31,16,47,14,60,16,66,13,64,19,59,21,57,24,44,21,30,20)
  f(paper,17,19,30,16,51,17,56,22,34,19,17,23)
  l(white,11,12,14,8,21,7)
  l(white,25,6,30,4,37,5)
  l(white,36,7,43,4,48,7)
  l(0xcaa9a7,25,14,23,11,24,8)
  l(0xcaa9a7,44,15,46,11,46,8)
  d(shade,35,13,35,14)
}
function mask({f,l,d},p){
  const trim=p.skin===15?0x293553:p.trim
  f(ink,15,42,27,39,48,44,56,42,58,53,43,66,33,64,20,54)
  f(p.band,16,43,27,40,48,45,56,43,56,52,42,64,33,62,21,53)
  f(trim,17,43,27,40,44,45,34,49,39,57,26,52)
  l(p.bright,18,44,26,42,32,43)
  d(paper,25,42,26,42)
}

export function neighborPortrait(skin,id,frame='idle'){
  if(stars[skin])return portrait(stars[skin],frame)
  let seed=0
  for (const ch of String(id))seed=(Math.imul(seed,33)^ch.charCodeAt(0))>>>0
  seed=(seed^(seed>>>6)^(seed>>>13))&255
  const key=skin+'-'+seed+'-'+frame
  if(cache.has(key))return cache.get(key)
  const p=person(skin,seed,frame),art=plate()
  if(p.long)pony(art,p)
  clothing(art,p)
  features(art,p)
  hairline(art,p)
  if(p.cap)cap(art,p)
  if(skin===18||skin===15)hardhat(art,p)
  if(skin===19)nurse(art)
  if(skin===20)bucket(art,p)
  if(skin===21)chef(art)
  if(skin===15||skin===16||skin===17)mask(art,p)
  const sprite=art.finish(!!(seed&128))
  if(cache.size>=96)cache.delete(cache.keys().next().value)
  cache.set(key,sprite)
  return sprite
}
