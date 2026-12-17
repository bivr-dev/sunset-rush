import * as T from 'three'
import {Surface,art,painted,standard,tint} from '../shore/mesh.js'
import {along,edges,clearView} from './sites.js'
import {random,TAU} from '../../world.js'
import {elevation} from './land.js'

function sedge(){
  const c=art(384,256),r=random(96123)
  for(let i=0;i<370;i++){
    const a=r(),x=102+a*180
    const blade=(.431+.558*r())*(1-Math.abs(a-.5)),tip=248-241*blade
    const n=6+62*r(),s=(a-.5)*156
    const hue=r()<.36?28:166
    const light=21+32*r()-8*i/370
    c.beginPath();c.moveTo(x,256)
    c.quadraticCurveTo(x+.16*s,tip+n,x+s,tip)
    c.quadraticCurveTo(x+.27*s+2.1,tip+n,x+1+4*r(),256)
    c.fillStyle='hsl('+hue+',42%,'+light+'%)';c.fill()
    if(blade>.49&&r()<.34){
      c.beginPath();c.ellipse(x+s,tip,1.4,11,Math.atan2(s,n),0,TAU)
      c.fillStyle='#cfaa68';c.fill()
    }
  }
  return painted(c)
}
function clump(){
  const b=new Surface()
  for(let i=0;i<4;i++){
    const a=i*Math.PI/4,x=Math.cos(a),z=Math.sin(a)
    b.quad([x,-.05,z],[-x,-.05,-z],[-x+.11,1.21,-z],[x+.11,1.21,z])
  }
  return b
}
function succulent(){
  const b=new Surface(),r=random(1413)
  for(let j=0;j<21;j++){
    const a=j*2.4,c=Math.cos(a),s=Math.sin(a),rise=j/21
    const base=[.12*c,.01,.12*s]
    const l=(.14+.76*(1-rise))*(.7+.38*r()),h=.176+rise*.743+.19*r()
    const tip=[l*c,h,l*s],w=.065+.048*r()
    const left=[l*c*.6-w*s,h*.416,l*s*.6+w*c]
    const right=[l*c*.6+w*s,h*.416,l*s*.6-w*c]
    const center=[l*c*.44,h*.561,l*s*.44]
    const pigment=r()<.6?0x3c735d:0x52806b
    b.tri(base,left,center,tint(pigment,.71))
    b.tri(base,center,right,tint(pigment,.5))
    b.tri(center,left,tip,tint(pigment,1.22))
    b.tri(right,center,tip,tint(pigment,.88))
  }
  return b
}
function floatStone(){
  const geo=new T.IcosahedronGeometry(1,1)
  const {position,uv}=geo.attributes
  const colors=[]
  for(let i=0;i<position.count;i++){
    let x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    y=Math.min(.68,y)+.083*Math.sin(x*8+z*6)
    x+=.143*Math.sin(z*7+.46*y)
    z+=.13*Math.cos(x*7+1.11*y)
    position.setXYZ(i,x,y,z)
    const k=.68+.34*y
    colors.push(k,.928*k,.82*k)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const {normal}=geo.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const a=Math.abs(normal.getX(i)),b=Math.abs(normal.getY(i)),c=Math.abs(normal.getZ(i))
    if(a>b&&a>c)uv.setXY(i,z*.79,y*.79)
    else if(b>c)uv.setXY(i,x*.79,z*.79)
    else uv.setXY(i,x*.79,y*.79)
  }
  return geo
}
export function verge({add,maps}){
  const r=random(336439)
  const grass=[],agave=[],stones=[]
  function put(list,pt,s,w=s,h=s,d=w,drop=.114){
    const {x,z}=pt
    if(x>-35)return
    list.push({x,z,y:elevation(x,z)-drop,a:TAU*r(),w,h,d,color:new T.Color().setRGB(.74+.47*r(),.81+.37*r(),.69+.41*r())})
  }
  for(const e of edges){
    for(let u=.54;u<e.length;u+=.74+r()*.96){
      const clusters=.51+.5*Math.cos(u*.312)
      const v=1.02+r()*2.56
      put(grass,along(e,u,v),.72+r()*.68+clusters*.33)
      if(r()<.27)put(agave,along(e,u,v+1.28),.61+.63*r())
      if(r()<.27){
        const rock=along(e,u,2.8+3.9*r())
        put(stones,rock,.78,.86+r()*1.07,.83+r()*.71,.73+r()*.94,.33)
      }
    }
    for(let u=3;u<e.length;u+=2.05+r()*5.74){
      const v=5+2.5*r()
      put(grass,along(e,u,v),1.7+r()*.64)
      put(agave,along(e,u,v),1.14+1.01*r())
    }
  }
  for(let i=0;i<63;i++){
    put(stones,{x:-599-r()*42,z:402+r()*39},2.11,1.15+r()*3.16,1.29+r()*2.31,1.67+1.14*r(),.76)
    put(grass,{x:-593-r()*34,z:404+r()*22},2.16+r()*.94)
    put(stones,{x:-594-r()*29,z:-401-r()*11},1.9+r(),2.84,1.97,1.9,.43)
    put(stones,{x:-36-r()*14,z:410+r()*15},1.5+r(),2.36,1.97,1.9,.43)
  }
  for(let i=0;i<41;i++){
    const rise=r(),angle=r(),s=2.26+r()*2.41
    const x=-41-7*rise+r()*3
    const y=rise*14.8
    const z=435+angle*24
    stones.push({x,y,z,a:TAU*r(),w:s,h:1.22*s,d:s*1.1,color:new T.Color(0x98adbd)})
    stones.push({x:-650+angle*22,y,z:-403-rise*8,a:r()*TAU,w:s,h:s,d:s,color:new T.Color(0x9badb6)})
  }
  const stem=new T.MeshLambertMaterial({map:sedge(),emissive:0x091c2c,vertexColors:true,side:T.DoubleSide,alphaTest:.29})
  const leaf=standard({side:T.DoubleSide,roughness:.549,emissive:0x062134})
  const rock=standard({map:maps.rock,normalMap:maps.normal,normalScale:new T.Vector2(.62,.62),roughness:.94})
  add('Dry sea oats',clump(),stem,grass,86,{lowMax:42,cast:false})
  add('Blue agave',succulent(),leaf,agave,64,{lowMax:34,cast:false})
  add('Shale outcrop',floatStone(),rock,stones,121,{lowMax:76,cast:false})
  clearView(stem,leaf,rock)
}
