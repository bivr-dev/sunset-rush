import {promo,horizon} from './prints.js'

// The lit rim, doors and counter accents deliberately stay on the existing
// perimeter. They never own collision, mission state or interaction hotspots.
const steel=0x526985,black=0x111728,silver=0xb8c8ce,ice=0x2cffe4,pink=0xfa2863,gold=0xff884b
const messages={
  store:['ad0','ad0'],diner:['ad0','ad0'],arms:['tag2','tag0'],wear:['ad1','ad2'],
  arcade:['ad2','ad1'],club:['ad2','ad2'],dealer:['ad1','ad1'],shop:['tag1','tag0'],
  bank:['tag6','tag7'],police:['tag7','tag2'],clinic:['tag3','tag7']
}

function hardware(s,px,n,lean,dir,tint,fill){
  const end=px-dir*.12
  const z=n+.095
  s.slab(px,.143,z,.42,4.257,.511,black,'plate')
  s.slab(end,.177,z+.111,.192,4.13,.392,steel,'metal')
  for(const y of [.422,1.231,3.739,4.111]){
    s.slab(end,y,z+.077,.297,.096,.559,silver,'metal')
    s.slab(end,y+.013,z+.367,.093,.063,.014,tint,'lamp')
  }
  const a=[end,.941,z+.273],b=[end-dir*.248,1.913,z+lean]
  const c=[end-dir*.248,3.211,z+lean],d=[end,3.858,z+.298]
  for(const [start,stop] of [[a,b],[b,c],[c,d]]){
    s.beam(start,stop,.103,.103,black,8,'plate')
    s.beam([start[0]-dir*.047,start[1],start[2]+.094],[stop[0]-dir*.047,stop[1],stop[2]+.094],.028,.028,fill,8,'led')
  }
}

function displays(s,room,pal,ctx){
  const {x,north:n}=room.bounds
  const {fill,accent,bulb,id}=pal
  if(!messages[id])return
  const {map,screen}=ctx.feed
  for(const dir of [-1,1]){
    const upright=messages[id][dir===1?1:0]
    const ad=upright.startsWith('ad')
    const width=ad?1.16:1.99
    const height=ad?2.243:.417
    const u=dir*(x-(ad?.517:.403))
    const z=n+(id==='club'?4.092:id==='diner'?3.763:3.281)
    const angle=dir*(ad?1.053:1.321)
    const y=ad?1.421:2.681
    const tint=dir>0?fill:bulb
    const vx=-Math.sin(angle),vz=Math.cos(angle)
    s.slab(u,y-.129,z,width+.147,height+.258,.146,black,'plate',angle)
    s.slab(u+.082*vx,y-.037,z+.082*vz,width+.076,height+.081,.031,tint,'led',angle)
    const custom=id==='dealer'||(id==='diner'||id==='store')&&dir<0
    s.panel(custom?promo(s,id,dir):map,u+.109*vx,y,z+.109*vz,width,height,angle,0xffffff,custom?undefined:screen(upright))
    s.glow(u+.146*vx,y+height+.09,z+.115*vz,tint,width*1.417,.47)
    const xEdge=u-dir*.098
    for(const yy of [y-.171,y+height+.111])s.box(xEdge,yy,z,width+.21,.083,.176,silver,angle,'metal')
    if(!ad){
      const p=dir*(x-.213)
      for(let j=0;j<5;j++){
        s.slab(p,1.263+.231*j,z,.086,.179,1.97,steel,'plate')
        s.slab(p-dir*.063,1.322+.231*j,z+.676,.045,.047,.392,j===3?accent:fill,'led')
      }
    }
  }
}

function header(s,room,pal,ctx){
  const {x,north:n}=room.bounds
  const {id,home,trim,accent,fill,workshop}=pal
  if(home){
    const w=id==='flat'?2.536:2.841
    const z=n+.33
    s.box(0,2.021,z,w+.207,(w+.189)*.561,.131,black,0,'metal')
    s.slab(0,2.068,z+.067,w+.041,w*.566,.025,trim,'gloss')
    if(id==='flat')s.panel(ctx.feed.map,0,2.099,z+.089,w,w*.563,0,0xffffff,ctx.feed.screen('nova'))
    else s.panel(horizon(s,id),0,2.099,z+.089,w,w*.563)
    s.slab(0,2.033,z+.106,w-.195,.023,.038,accent,'led')
    s.glow(0,2.069,z+.137,id==='villa'?ice:pink,w*.989,.339)
    return
  }
  for(const dir of [-1,1]){
    const k=dir*(x*.5+1.261)
    const span=x-2.983
    s.slab(k,3.927,n+.268,span,.241,.368,black,'plate')
    s.slab(k,3.942,n+.453,span-.142,.043,.046,dir>0?fill:accent,'led')
    const count=Math.max(3,Math.ceil(span/.643))
    for(let i=0;i<count;i++){
      const u=k+(i+.5-count*.5)*(span-.216)/count
      s.slab(u,4.024,n+.46,.234,.081,.057,i===count-1?accent:silver,i===count-1?'led':'metal')
    }
    const end=dir*2.431
    s.slab(end,2.513,n+.184,.112,1.331,.27,steel,'plate')
    s.slab(end,2.573,n+.333,.047,1.171,.047,accent,'led')
    const q=end-dir*.376
    for(let i=0;i<2;i++){
      const k=3.721+i*.111
      s.beam([q,k,n+.275],[end+dir*.342,k+.397,n+.297],.063,.063,i?steel:black,8,'metal')
      s.beam([end+dir*.342,k+.397,n+.297],[x*dir,k+.397,n+.297],.063,.063,i?steel:black,8,'metal')
    }
    if(workshop)continue
    const u=(x-.367)*dir
    s.slab(u,.281,n+.27,.113,3.764,.123,black,'plate')
    s.slab(u,.412,n+.34,.043,3.528,.057,fill,'lamp')
  }
  s.slab(0,2.412,n+.297,4.526,.051,.059,accent,'led')
  s.slab(0,3.797,n+.246,4.584,.049,.053,silver,'metal')
  if(id==='club'){
    s.slab(0,1.046,n+.137,2.522,1.397,.203,black,'plate')
    s.panel(ctx.feed.map,0,1.029,n+.249,2.483,1.391,0,0xffffff,ctx.feed.screen('nova'))
  }
}

export function habitat(s,room,pal,ctx){
  const {x,north:n,south}=room.bounds
  const {accent,home,dark,bulb,fill,id}=pal
  const v=n+(south-n)*.5
  const len=south-n
  for(const dir of [-1,1]){
    const tint=dir<0?bulb:fill
    const edge=(x-.19)*dir
    const warm=home?accent:tint
    if(!home)for(let j=0;j<3;j++)hardware(s,edge,n+.537+j*3.987,j===0?.341:.537,dir,tint,accent)
    s.slab(edge,.157,v,.133,.106,len-.1,black,'plate')
    s.slab(edge-dir*.073,.171,v,.024,.039,len-.172,warm,'led')
    s.slab(edge-dir*.043,3.946,v,.139,.04,len-.236,warm,'led')
    if(home)continue
    for(let j=0;j<2;j++){
      const floor=x-.611-j*.143
      s.slab(dir*floor,.012,v,j?.063:.091,.004,len-.424,j?warm:black,j?'led':'plate')
    }
    // Recessed wayfinding inlays leave all floor markers readable.
    for(let j=0;j<4;j++){
      const a=south-1.748-j*.411
      const floor=id==='store'?1.219:1.43
      s.slab(dir*floor,.01,a,.044,.006,.278,j===0?warm:silver,j===0?'led':'metal')
    }
    if(dark){
      const a=dir*1.624
      s.slab(a,.012,n+4.871,.024,.005,4.461,tint,'lamp')
    }
  }
  s.slab(0,.314,n+.154,x*2-.257,.058,.062,accent,'led')
  s.slab(0,.013,south-.163,2.693,.012,.042,accent,'led')
  header(s,room,pal,ctx)
  displays(s,room,pal,ctx)
  for(const o of room.fixtures){
    const {x,z,w,d,type}=o
    if(type==='counter'){
      s.slab(x,.811,z+d*.5+.051,w-.088,.043,.08,accent,'led')
      for(const dir of [-1,1]){
        const u=x+dir*1.307
        s.slab(u,.259,z+.589,.851,.516,.089,black,'plate')
        for(let i=0;i<5;i++)s.slab(u,.293+i*.088,z+.638,.665,.031,.033,i===4?accent:steel,i===4?'led':'metal')
      }
    }else if(type==='mannequin'){
      const tint=x>0?pink:ice
      s.loop(x,.144,z,.683,tint,'led',true)
      s.post(x,.151,z,.683,.027,black,.678,36,'metal')
      s.slab(x,.159,z-.566,1.184,.018,.048,tint,'led')
      s.glow(x,.171,z,tint,1.411,.341)
    }else if(type==='showcar'){
      const tint=x>0?ice:gold
      for(let i=0;i<11;i++){
        const a=i*.145+Math.PI*.246
        s.slab(x+2.38*Math.cos(a),.299,z+2.38*Math.sin(a),.118,.009,.071,tint,'led',-a)
      }
    }else if(type==='display'||type==='rack'||type==='shelves'){
      s.slab(x,.153,z+d*.48,w-.121,.037,.045,accent,'led')
    }
  }
}
