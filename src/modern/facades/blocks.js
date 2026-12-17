import {finish as mat} from './mesh.js'
import {strut,screen,turbine,cut,festoon,conduit,steel,nickel,black,carbon,silver,gold,ice,pink,red} from './industrial.js'

const base=[0xf7596f,0x41d7ff,0xc779ff,0xfd8047,0xff4aaf,0x30ffe5,0xffc465]
const classified={POLICE:0x519cff,MIRAGE:0xfd27bc,CAPRI:0xb262ff,SOLANA:0xfe6532,
  PALMS:0x6ae7da,AZURE:0xecc764,'AUTO BEL':0xffab32,'WAVE 24':0x32ffde,HARBOR:0xff8641}

export function accent(lot){
  return classified[lot.front?.brand]||base[(lot.seed>>4)%base.length]
}

function serviceBay(f,d,art,u,top,bottom,seed,tint,mechanical){
  const h=top-bottom
  if(h<2.3)return
  const side=u>0?1:-1
  const width=mechanical?2.67:1.77
  const edge=side*(.5*width-.122)
  f.box(u,bottom,.63,width,h,1.261,nickel,mat.shield)
  f.panel(u,bottom+.177,1.266,width-.483,h-.416,carbon,mat.radiator)
  f.panel(u+edge,bottom+.275,1.273,.072,h-.581,tint,mat.led,1.87)
  const count=Math.floor(h/3.2)
  for(let i=0;i<count;i++){
    const y=bottom+i*3.2
    d.box(u,y+.124,1.3,width-.1,.139,.256,steel,mat.alloy)
    if(i<2&&mechanical)turbine(d,u,y+1.604,1.467,.746,i===0?tint:gold,false)
    else if(i%2===0)screen(d,art,'tag'+((seed+i)%8),u,y+.512,1.28,width-.533,(width-.53)*.21,.793,mat.decal)
    else d.panel(u,y+2.199,1.309,width-.635,.109,tint,mat.tube,1.39)
  }
  if(!mechanical)return
  const x=u-edge
  for(let i=0;i<2;i++){
    const k=x+i*.194*side
    conduit(d,[[k-side*2.221,top-.548-i*.241,1.531],[k-.47*side,top-.548-i*.241,1.532],
      [k,top-1.011-i*.236,1.531],[k,bottom+.78,1.536],[k-.227*side,bottom+.321,1.512]],.076,i?steel:'#bb4738')
  }
}

function skyDisplay(f,d,art,u,bottom,h,id,tint){
  const w=h*.497
  cut(f,u,bottom-.182,1.318,w+.625,h+.368,1.373,.286,carbon)
  f.box(u,bottom-.053,1.345,w+.136,h+.106,.093,steel,mat.alloy)
  screen(f,art,id,u,bottom,1.399,w,h,1.21)
  for(let dir of [-1,1]){
    const x=u+dir*(w*.5+.185)
    f.panel(x,bottom+.204,1.327,.059,h-.401,tint,mat.led,2.297)
    for(let i=0;i<3;i++)d.box(x,bottom+.9+i*(h-2.1)*.5,1.138,.314,.279,.516,nickel,mat.shield)
  }
  festoon(d,[u-w*.5,bottom-.163,1.196],[u+w*.5,bottom-.162,1.099],.323,.036)
}

// Rebuilt hotels use deep glass bays and staggered slab edges. Inland
// tenements retain brick between retrofitted stair towers and cooler decks.
export function levels(f,d,art,lot,count,step,r,show){
  const {wall,trim,brick,seed,deco,base:y0}=lot
  const top=y0+count*step
  const n=Math.round(f.length/(brick?4.1:deco?6.41:5.491))
  const span=(f.length-.81)/n
  const w=span*(brick?.628:deco?.961:.84)
  const h=step*(brick?.611:deco?.767:.651)
  const half=f.length*.5
  const tint=accent(lot)
  const focus=f.side===lot.main||lot.front?.face===f.side
  const module=seed%3
  const docked=lot.district==='harbor'
  const side=seed&1?-1:1
  const center=half-.226
  for(let i=0;i<count;i++){
    const y=y0+step*i
    const sill=y+step-h-.197
    const over=show&&(deco||i===0||i%3===2)
    const depth=deco&&i%2===0?.898:brick?.49:.342
    if(over){
      f.box(0,y+.049,depth*.49,f.length,.364,depth,trim,mat.shield)
      d.panel(0,y+.3,depth+.014,f.length-.22,.055,nickel,mat.alloy)
      if(deco&&(i%3===0||i+1===count))f.panel(0,y+.081,depth+.017,f.length-.335,.084,tint,mat.led,1.628)
      if(brick){
        d.box(0,y+.372,depth+.286,f.length,.094,.613,nickel,mat.fret)
        d.box(0,y+1.27,depth+.539,f.length,.047,.086,steel,mat.alloy)
      }
    }
    for(let k=0;k<n;k++){
      const x=span*(k+.5-n*.5)
      const phase=r(),lit=phase>.61&&show
      const pane=phase<.333?'#9dc6eb':phase<.771?'#d2d9f7':'#d6eeff'
      f.panel(x,sill,.033,w,h,black,mat.alloy)
      f.panel(x,sill+.083,.043,w-.135,h-.16,pane,lit?mat.litRoom:mat.room,phase,art.uv('room'+Math.floor(r()*16)))
      d.panel(x,sill+.064,.076,.066,h-.124,steel,mat.alloy)
      if(!show)continue
      d.panel(x,sill+h*.758,.088,w-.132,.047,black,mat.alloy)
      if(over&&brick)d.panel(x,sill-.396,depth+.547,.054,1.049,nickel,mat.alloy)
      if(deco&&lit&&i!==0)d.panel(x,sill+h-.192,.054,w*.681,.051,phase<.78?ice:tint,mat.tube,1.844)
      if(phase>.75&&brick){
        const u=x+side*.442
        d.box(u,sill+.063,.27,w*.422,.526,.534,'#566070',mat.radiator)
        d.panel(u,sill+.143,.538,w*.279,.041,gold,mat.tube,1.484)
      }
    }
  }
  if(!show)return
  for(const dir of [-1,1]){
    f.box(dir*center,y0,.238,.445,top-y0,.516,nickel,mat.shield)
    d.box(dir*center,y0,.549,.223,top-y0,.226,trim,mat.alloy)
    if(deco||module===2)f.panel(dir*center,y0+.381,.672,.077,top-y0-.512,tint,mat.led,1.77)
  }
  if(!focus){
    if(count>2&&module===0)serviceBay(f,d,art,side*(half-2.187),top,y0,seed,tint,false)
    return
  }
  const rig=side*(half-2.017)
  serviceBay(f,d,art,rig,top,y0,seed,tint,!!lot.front||lot.kind==='hotel'||seed%7===0)
  if((deco||module===2)&&count>=3){
    const direction=lot.front?.id==='arms'||lot.front?.id==='arcade'?1:lot.front?.id==='club'?2:seed%3
    const h=Math.min(10.381,top-y0-.838)
    const x=-side*(half-h*.25-1.263)
    skyDisplay(f,d,art,x,y0+.439,h,'ad'+direction,tint)
  }
  if(count<2)return
  const spanX=Math.min(5.711,f.length*.248)
  const shaft=side*(half-4.447)
  const right=shaft-side*spanX
  for(let n=0;n<2;n++){
    const lo=shaft-side*n*(spanX+.718),hi=right-side*n*(spanX+.718)
    const a=[lo,y0+.211,1.093],b=[hi,top-.136,1.091]
    strut(f,a,b,.324,.286,docked?wall:trim,mat.shield)
    strut(d,[lo+.057,y0+.217,1.105],[hi+.057,top-.141,1.101],.068,0,n?black:tint,n?mat.alloy:mat.led,1.338)
    if(!brick&&module===1)break
  }
  if(brick||docked)festoon(d,[rig,y0+4.33,1.362],[right,y0+3.431,1.219],1.288,.051)
}

export function towerCladding(f,d,lot,art,lo,top,tint){
  if(top-lo<8)return
  const side=lot.seed%2?1:-1
  const bank=lot.kind==='landmark',height=top-lo
  const half=f.length*.5
  const skin=bank?'#7a89a8':lot.trim
  const span=f.length*.271
  const k=half-1.16
  const z=.671
  const levels=Math.max(1,Math.round((height-1.287)/13.431))
  const step=(height-1.287)/levels
  for(const dir of [-1,1]){
    const x=k*dir
    f.box(x,lo,.323,1.457,height,.679,skin,mat.shield)
    f.panel(x,lo+.184,z+.012,.642,height-.392,carbon,mat.radiator)
    f.panel(x-dir*.103,lo+.277,z+.023,.108,height-.683,tint,mat.led,1.979)
  }
  for(let i=0;i<levels;i++){
    const y=lo+.167+i*step
    const end=side*(i%2===0?k:k-span)
    const start=side*(i%2===0?k-span:k)
    strut(f,[start,y,z+.287],[end,y+step,z+.287],.694,.434,skin,mat.shield)
    strut(f,[start,y,z+.306],[end,y+step,z+.306],.077,0,tint,mat.tube,1.77)
    if(i>0){
      f.box(0,y,.298,f.length,.381,.721,nickel,mat.alloy)
      f.panel(0,y+.201,.678,f.length-.216,.079,tint,mat.tube,1.367)
    }
    if(bank){
      const a=[-start,y,z+.277],b=[-end,y+step,z+.277]
      strut(f,a,b,.499,.379,skin,mat.shield)
    }
  }
  if(f.side!==lot.main||bank||height<18)return
  const pos=-side*(k-4.026)
  if(lot.seed%3!==1)skyDisplay(f,d,art,pos,lo+1.391,11.86,'ad'+(lot.seed%3),tint)
  else serviceBay(f,d,art,pos,lo+13.61,lo+.411,lot.seed,tint,true)
}

export function dock(lot,f,d,art,roof){
  const x=f.length*.5-2.44
  const accent=lot.front?ice:gold
  const h=Math.max(1.611,roof-5.71)
  f.box(x,5.683,.36,3.981,h,.801,nickel,mat.shield)
  f.panel(x,5.803,.77,3.631,h-.251,carbon,mat.radiator)
  screen(d,art,'tag'+(lot.seed%6),x,5.972,.799,2.394,.508,.82,mat.decal)
  if(h>3.16)turbine(d,x,7.749,.919,.919,accent,false)
  f.panel(-1.823,5.484,.302,f.length-4.287,.08,accent,mat.led,1.374)
  const edge=-.5*f.length+1.68
  for(let i=0;i<2;i++){
    const u=edge+i*.451
    conduit(d,[[u,.137,.684],[u,5.084,.698],[u+.523,5.742+i*.387,.718],
      [x-3.031,5.812+i*.387,.731],[x-2.894,6.118+i*.433,.778],[x-2.786,roof-.152,.776]],
      .127,i?steel:'#bd4d38')
    for(const y of [.741,2.123,4.223])d.box(u,y,.648,.339,.153,.476,carbon,mat.shield)
  }
  for(let i=0;i<5;i++){
    const u=f.length*.5-1.391-i*.32
    strut(d,[u,.288,.377],[u-.319,.816,.377],.124,0,i%2?carbon:gold,mat.alloy)
  }
}
