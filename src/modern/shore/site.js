import * as T from 'three'
import {TAU,random} from '../../world.js'
import {Surface,art,painted,standard,attach} from './mesh.js'
import {softShadow,shade} from './fabric.js'
import {weathered} from './patina.js'
import {Fabrication,plating} from './metal.js'

export const cream=0xdfe8f3,steel=0x415471,dark=0x1c233b,copper=0xbd7749,bronze=0x415883
export const teal=0x097b95,red=0xe0445a,gold=0xf09a3c,glass=0x10455f
const finish=new Map([[cream,'ceramic'],[steel,'alloy'],[dark,'composite'],[copper,'copper'],
  [bronze,'steel'],[teal,'petrol'],[glass,'visor']])
class District extends Fabrication{
  vert(p,col,u,v){return super.vert(p,finish.get(col)??col,u,v)}
}
const names=[
  ['CORAL GARDENS','#b1ffe9','#0a2f45'],
  ['PALM JAM 96','#f2eaff','#481881'],
  ['ORBIT DINER','#87ffff','#14163a'],
  ['SUNSET DRIVE-IN','#ff446f','#1a143b'],
  ['AZURE CARGO','#8bfff2','#151b30'],
  ['PORT  09','#151938','#ffa328'],
  ['C O A S T A L','#b3ffeb','#0a4258'],
  ['ARZU  431825  1','#eee8b8','#292d30']
]
function signSheet(){
  const ctx=art(1536)
  const h=192
  ctx.textAlign='center';ctx.lineJoin='round'
  names.forEach(([name,ink,paper],i)=>{
    const y=i*h
    ctx.fillStyle=paper;ctx.fillRect(0,y,1536,h)
    ctx.fillStyle=ink
    for(const side of [-1,1]){
      const x=side===1?31:1137
      ctx.fillRect(x,y+17,368,3);ctx.fillRect(x,y+h-19,368,3)
      for(let j=0;j<6;j++)ctx.fillRect(x+(j+1)*47,y+23,11,5)
    }
    ctx.font=(i===1||i===2||i===3?'italic ':'')+'900 119px "Arial Black", sans-serif'
    if(i===2){
      ctx.shadowBlur=28;ctx.shadowColor=ink
      ctx.fillStyle=ink;ctx.fillText(name,768,y+135,1252)
      ctx.shadowBlur=0;ctx.fillStyle=paper;ctx.fillText(name,768,y+135,1252)
      ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.strokeText(name,768,y+135,1252)
    }else{
      ctx.fillStyle=ink
      ctx.fillText(name,768,y+135,1252)
    }
    ctx.fillStyle=ink
    for(const k of [-1,1]){
      const x=768+k*689,t=y+96
      for(let j=-1;j<=1;j++){
        ctx.beginPath()
        ctx.moveTo(x+k*21,t+j*24-12)
        ctx.lineTo(x-28*k,t+j*24)
        ctx.lineTo(x+k*21,t+j*24+12)
        ctx.closePath();ctx.fill()
      }
    }
  })
  const mat=new T.MeshBasicMaterial({map:painted(ctx)})
  return mat
}

export function panel(b,n,x,y,z,w,h,angle=0){
  const dx=Math.cos(angle)*w*.5,dz=-Math.sin(angle)*w*.5,dy=h*.5
  b.quad([x-dx,y-dy,z-dz],[x+dx,y-dy,z+dz],[x+dx,y+dy,z+dz],[x-dx,y+dy,z-dz],
    0xffffff,[0,1-(n+.992)/8,1,1-(n+.008)/8])
}

export function slab(b,x,y,z,w,d,col=0xffffff,unit=6.7){
  b.quad([x-w*.5,y,z+d*.5],[x+w*.5,y,z+d*.5],[x+w*.5,y,z-d*.5],[x-w*.5,y,z-d*.5],
    col,[0,0,w/unit,d/unit])
}

function stoneSurface(b,parent,mat,name){
  if(!b.ix.length)return
  const g=b.geo(),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv
  for(let i=0;i<p.count;i++){
    const up=Math.abs(n.getY(i))>.59
    const u=up||Math.abs(n.getZ(i))>.61?p.getX(i):p.getZ(i)
    uv.setXY(i,u*.189,(up?-p.getZ(i):p.getY(i))*.189)
  }
  return attach(parent,new T.Mesh(g,mat),name,true)
}

function furniture(lot){
  const {b,d,ao,stone,light,solids}=lot,r=random(616621)
  for(const {x,z,w,h,depth} of solids){
    if(w===2.94&&depth===.77){
      shade(ao,x,z,4.36,1.35,.165)
      b.panel(x,.579,z,2.94,.183,.77,'ceramic',.183)
      b.panel(x,.448,z,2.642,.097,.66,'steel',.161)
      b.panel(x,.363,z,2.517,.077,.611,'sill',.137)
      for(const k of [-1,1]){
        d.strut([x+k*1.197,.141,z],[x+k*.846,.482,z],.184,.624,.302,.484,'steel')
        d.strut([x+k*1.082,.641,z-.23],[x+k*1.082,1.303,z-.441],.078,.164,.124,.084,'alloy')
        d.box(x+k*1.026,.926,z+.013,.088,.129,.583,'rubber')
        d.box(x+k*1.026,.791,z+.195,.081,.255,.12,'alloy')
      }
      b.panel(x,1.13,z-.409,2.919,.351,.158,'steel',.063)
      b.box(x,1.197,z-.32,2.622,.058,.023,'coil')
      for(let i=0;i<6;i++)d.box(x,.664,z-.29+i*.105,2.587,.035,.066,i%2?'composite':'steel')
    }else if(h===.94){
      shade(ao,x,z,w*1.5,depth+1.13,.165)
      stone.box(x,.316,z,w-.088,.339,depth-.088,0xb17e69)
      stone.box(x,.563,z,w,.19,depth,0xf9e4c1)
      stone.box(x,.611,z,w-.185,.186,depth-.185,0x493b2d)
      for(const s of [-1,1])stone.box(x,.713,z+(depth*.5-.06)*s,w,.127,.129,0xffedce)
      for(const s of [-1,1])stone.box(x+s*(w*.5-.067),.713,z,.135,.131,depth-.21,0xffedce)
      const count=Math.round(9*w)
      for(let j=0;j<count;j++){
        const x0=x+((j+.51)/count-.5)*(w-.3),z0=z+(r()-.5)*(depth-.38)
        const y=.847+r()*.27
        const col=[0xaa183a,0xdc4e32,0xe79738,0xf68952,0xa44051][j%5]
        for(let q=0;q<8;q++){
          const a=q*2.392+r()*.5,m=.081+.193*r(),c=Math.cos(a),s=Math.sin(a)
          const leaf=q>4?0x698345:0x45693a
          const tip=[x0+c*m,y-(q>5?.045:.158)+.087*r(),z0+s*m]
          d.tri([x0,.675,z0],[x0+c*m*.45+s*.103,y-.14,z0+s*m*.45-c*.103],tip,leaf)
          d.tri([x0,.675,z0],[x0+c*m*.45-s*.103,y-.14,z0+s*m*.45+c*.103],tip,leaf)
        }
        if(j%3===0)continue
        const k=.064+r()*.051
        for(let q=0;q<5;q++){
          const a=q*TAU/5
          d.tri([x0,y-.074,z0],[x0+Math.cos(a-.74)*k,y+.014,z0+Math.sin(a-.74)*k],
            [x0+Math.cos(a+.74)*k,y,z0+Math.sin(a+.74)*k],col)
        }
      }
    }else if(h===4.7&&w===.56){
      b.panel(x,.378,z,.529,.497,.531,'steel')
      b.panel(x,.688,z,.449,.139,.459,'pool')
      b.strut([x,.64,z],[x+.308,4.16,z],.24,.224,.14,.142,'alloy')
      b.strut([x-.149,.673,z],[x-.62,4.092,z],.107,.18,.084,.221,'steel')
      b.strut([x-.624,4.131,z],[x+.315,4.192,z],.147,.201,.15,.189,'alloy')
      light.box(x-.157,4.053,z,.82,.067,.171,0x81faff)
      b.panel(x-.12,4.319,z,1.354,.165,.623,'ceramic',.144)
      b.panel(x-.12,4.446,z,1.211,.145,.442,'glass',.119)
    }
  }
}

function lotSurface(parent,params,city,mat){
  const root=new T.Group()
  root.position.set(params.x,0,params.z)
  root.name='shore/'+params.type
  parent.add(root)
  const solids=city.solids.filter(o=>!o.thin&&Math.abs(o.x-params.x)<33&&Math.abs(o.z-params.z)<33)
    .map(o=>({x:o.x-params.x,z:o.z-params.z,w:o.w,h:o.h,depth:o.d}))
  const lot={root,solids,mat,b:new District(),d:new District(),ao:new Surface(),sign:new Surface(),
    stone:new Surface(),light:new Surface(),timers:[]}
  furniture(lot)
  return lot
}

export function sites(parent,city,maps,maker){
  const mat={
    finish:plating(),weather:weathered(maps.concrete,.39,{roughness:.578,metalness:.209,side:T.DoubleSide}),
    stone:standard({map:maps.concrete,normalMap:maps.concreteN,roughness:.85,normalScale:new T.Vector2(.72,.72),side:T.DoubleSide}),
    turf:standard({map:maps.turf,normalMap:maps.turfN,roughness:.988,metalness:0}),
    shades:softShadow(),lamp:new T.MeshBasicMaterial({vertexColors:true}),labels:signSheet()
  }
  const list=[]
  for(const [params,build] of maker){
    const lot=lotSurface(parent,params,city,mat)
    build(lot)
    const {root,b,d,ao,sign,stone,light,timers}=lot
    b.attach(root,mat.finish,'site/'+params.type)
    stoneSurface(stone,root,mat.stone,'masonry')
    const detail=d.ix.length?d.attach(root,mat.finish,'site details'):null
    if(ao.ix.length)ao.attach(root,mat.shades,'grounding',false)
    if(sign.ix.length)sign.attach(root,mat.labels,'placards',false)
    if(light.ix.length)light.attach(root,mat.lamp,'beacons',false)
    list.push({root,detail,timers})
  }
  return (camera,frame)=>{
    const {x,z}=camera.position
    for(const {root,detail,timers} of list){
      const d=(root.position.x-x)**2+(root.position.z-z)**2
      root.visible=d<(frame.low?186:286)**2
      if(!root.visible)continue
      if(detail)detail.visible=d<(frame.low?56:112)**2
      for(const update of timers)update(frame,d)
    }
    mat.finish.userData.weather(frame)
    mat.stone.roughness=.621-.237*(frame.rain||0)-.141*(frame.damp||0)
    mat.labels.color.setScalar(.799+frame.dusk*.994)
    mat.lamp.color.setScalar(1.32+frame.dusk*2.69)
  }
}
