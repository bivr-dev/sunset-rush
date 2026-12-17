import {finish as mat} from './mesh.js'
import {cut,nickel,milk,carbon} from './industrial.js'

const copper='#b2794e',teak='#805341',brass='#edab67'
const foliage=['#288e69','#4f9471','#136e68','#72b975','#1b605d']

// Folded, two-tone agave leaves. Only the private terrace and villa lights use
// the near-detail layer. The street collision and shop entrances are unchanged.
function planter(d,x,y,v,length,scale){
  d.box(x,y,v,length,.34*scale,.433,carbon,mat.shield)
  d.panel(x,y+.207*scale,v+.219,length-.131,.027,milk,mat.tube,.944)
  for(let i=-1;i<=1;i++){
    const cx=x+i*length*.323
    for(let j=0;j<9;j++){
      const angle=j*2.399+i
      const size=scale*(.389+.156*Math.sin(2*j+.625*i))
      const base=[cx,y+.322*scale,v]
      const tip=[cx+size*Math.cos(angle),y+(.674+.246*Math.sin(1.248*j-i))*scale,v+size*.289*Math.sin(angle)]
      const rib=[cx+size*.419*Math.cos(angle),y+.582*scale,v+.148]
      const edge=k=>[rib[0]+k*.069*scale,rib[1]-.031,rib[2]-.064]
      d.square(base,edge(1),tip,rib,foliage[j%5])
      d.square(base,rib,tip,edge(-1),foliage[(j+3)%5])
    }
  }
}

// Recessed windows read as separate residential rooms. Private lots keep
// the actual entrance free of the commercial fascia used by the shops.
export function residenceWindows(f,d,art,lot,u,height,main){
  const villa=lot.front?.id==='villa'
  const seed=lot.seed+f.side*17
  for(const dir of [-1,1]){
    const start=main?(villa?2.001:1.864):.149
    const space=f.length*.5-u*dir-start-(main?1.342:.417)
    if(space<1.4)continue
    const count=Math.max(1,Math.round(space/(villa?4.019:3.354+(seed%3)*.583)))
    const span=space/count
    for(let i=0;i<count;i++){
      const x=u+dir*(start+(i+.5)*span)
      const k=seed+i*5+(dir>0?3:8)
      const width=span-(villa?.143:.431+.074*(k%4))
      const y=villa?.419:.593+(k%3)*.179
      const h=height-y-.17
      const phase=villa?.411:(k%9)*.091+.086
      const artIndex=villa?[6,2,3,9][(i+(dir>0?2:0))%4]:k%16
      f.panel(x,y,.032,width,h,'#dfaf86',villa||k%3===1?mat.litRoom:mat.room,phase,art.uv('room'+artIndex))
      f.box(x,y-.09,.092,width+.061,.108,.267,nickel,mat.shield)
      f.box(x+(i%2?.168:-.168)*width,y,.063,.068,h,.107,carbon,mat.alloy)
      if(villa){
        for(const edge of [-1,1])d.box(x+edge*(width*.5-.067),y,.087,.122,h,.162,copper,mat.alloy)
        d.panel(x,height-.245,.128,width-.143,.039,milk,mat.tube,1.492)
      }
    }
    if(!main)continue
    const c=u+dir*1.917
    d.box(c,.155,.104,.227,height-.173,.226,teak,mat.alloy)
    d.panel(c,.613,.221,.058,1.668,villa?milk:'#ffc389',mat.led,1.524)
    if(villa)planter(d,u+dir*5.986,.132,.237,3.223,1.194)
  }
  if(main){
    d.box(0,height+.271,.071,f.length-.53,.647,.157,teak,mat.radiator)
    d.panel(0,height+.221,.162,f.length-.73,.036,milk,mat.tube,.852)
    if(!lot.front){
      cut(d,u,height+.073,.272,3.217,.949,.167,.131,nickel)
      d.panel(u,height+.133,.28,2.861,.773,copper,mat.radiator)
    }
  }
}

export function skyTerrace(f,d,g,base){
  const half=f.length*.5
  for(const dir of [-1,1]){
    const w=half-4.391
    const x=dir*(half-.5*w-.464)
    f.box(x,base-.012,.487,w,.282,1.367,copper,mat.alloy)
    f.panel(x,base+.103,1.177,w-.08,.064,'#ffc479',mat.tube,1.568)
    d.panel(x,base-.024,1.177,w-.193,.037,milk,mat.tube,1.169)
    g.panel(x,base+.277,1.121,w-.181,.762,'#a6adb6',mat.polish,.318)
    d.box(x,base+1.034,1.122,w-.057,.058,.08,brass,mat.alloy)
    for(let j=-2;j<=2;j++){
      d.box(x+j*(w-.143)*.25,base+.268,1.108,.047,.772,.058,copper,mat.alloy)
    }
    for(let j=0;j<7;j++){
      d.box(dir*(half-2.581+j*.248),base+.258,.318,.112,1.841,.769,teak,mat.shield)
    }
    planter(d,x+.764*dir,base+.266,.703,2.413,1.138)
  }
  for(let j=-4;j<=4;j++)d.box(j*.414,base+.503,.142,.097,1.362,.558,copper,mat.alloy)
  d.box(0,base+1.792,.236,7.638,.174,1.144,carbon,mat.alloy)
  d.panel(0,base+1.808,.819,7.38,.039,milk,mat.led,1.282)
}

