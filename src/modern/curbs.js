import * as T from 'three'
import {XS,ZS,random} from '../world.js'
import {Surface,tint} from './shore/mesh.js'
import {Assembly,localCopies} from './street-kit.js'

// Low-poly chips, twigs, fallen leaves and embedded marks. A single batch is
// instanced along nearby curbs. Locations are fixed even at driving speed.
function fragments(scene,sites){
  const g=new Surface(),r=random(5613)
  const hue=[0x745538,0x786149,0xb07331,0xbb8341,0x95613a,0x3c2d24]
  function mote(x,y,z,w,angle,leaf){
    const d=w*(leaf?2.54:1.127),h=w*(leaf?.42:.49)
    const c=Math.cos(angle),s=Math.sin(angle)
    const p=(a,b,l)=>[x+a*c*w-b*d*s,y+l*h,z+a*s*w+b*d*c]
    const shade=hue[r()*hue.length|0]
    const a=p(-.81,-.12,0),b=p(.41,1,.76),q=p(.83,.31,.14),j=p(.04,-1,0)
    const top=p(-.08,.25,leaf?.59:1.01)
    g.quad(p(-.88,-.23,.02),p(.18,.91,.02),p(.95,.28,.02),p(.06,-1.2,.02),0x29221c)
    g.tri(a,b,top,tint(shade,.63))
    g.tri(b,q,top,shade)
    g.tri(q,j,top,tint(shade,1.39))
    g.tri(j,a,top,tint(shade,.48))
  }
  for(let j=0;j<612;j++){
    const l=r(),leaf=r()<.147
    const x=l<.65?-.242-r()**.83*4.95:.046+r()*.236
    const z=(r()-.5)*75.81
    if(x>0&&(Math.abs(z+23.46)<.42||Math.abs(z-17.7)<.42))continue
    const y=x<0?.1214:.008
    const w=leaf?.012+(.018*r()):.006+.017*r()**2
    mote(x,y,z,w,r()*6.28,leaf)
  }
  for(let j=0;j<80;j++){
    const x=-.36-4.7*r(),z=(r()-.5)*74.81,w=.013+r()*.03
    const c=r()<.8?0x34291f:0xa89978
    const at=i=>{
      const t=i*1.04719755
      return [x+Math.cos(t)*w,.1211,z+Math.sin(t)*w*1.32]
    }
    for(let i=0;i<6;i++)g.tri(at(i+1),at(i),[x,.1211,z],c)
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide})
  return localCopies(scene,'Curbside fragments',g.geo(),mat,sites,62,false)
}

export function createCurbs({scene},walk){
  const margins=[]
  for(const x of XS.slice(0,-1))for(const z of ZS.slice(0,-1)){
    margins.push({x:x+86,z:z+48},{x:x+10,z:z+48,a:Math.PI},
      {x:x+48,z:z+10,a:Math.PI/2},{x:x+48,z:z+86,a:-Math.PI/2})
  }
  for(const x of XS.slice(0,-1)){
    margins.push({x:x+48,z:394,a:Math.PI/2},{x:x+48,z:-394,a:-Math.PI/2})
  }
  for(const z of ZS.slice(0,-1)){
    margins.push({x:10,z:z+48,a:Math.PI},{x:-586,z:z+48})
  }
  const concrete=new Assembly(),metal=new Assembly(),r=random(48)
  const n=40,w=76/n
  concrete.box(-.09,.101,0,.222,.045,75.98,0x6b625d)
  concrete.box(.155,.001,0,.322,.0025,75.96,0x574737)
  for(let i=0;i<n;i++){
    const z=(i+.5)*w-38
    const col=i<2||i>=n-2?0xe83d39:[0xc9bfb3,0xb6afa7,0xd1c6b9,0xc2b5a3][r()*4|0]
    concrete.box(-.098,.073,z,.17,.129,w-.014,col)
    concrete.box(-.006,.085,z,.032,.089,w-.014,col,0,.29)
    concrete.box(.013,.036,z,.032,.054,w-.013,col)
    concrete.box(.168,.0038,z,.27,.0065,w-.011,i%4===0?0x71665a:0x786d61)
    for(const k of [-1,1]){
      concrete.box(-.097,.1312,z+k*(w*.5-.009),.171,.0037,.005,0x998578)
    }
  }
  for(const z of [-23.46,17.7]){
    metal.box(.166,.008,z,.296,.009,.75,0x191716)
    for(const s of [-1,1]){
      metal.box(.164+s*.131,.014,z,.023,.013,.712,0xb3a899)
      metal.box(.164,.015,z+s*.35,.278,.011,.034,0xab9880)
    }
    for(let k=-7;k<=7;k++)metal.box(.164,.014,z+.044*k,.262,.014,.013,0xa18f75)
    metal.box(.164,.01,z,.009,.01,.69,0x403736)
    for(let k=-1;k<=1;k+=2)for(const j of [-1,1])metal.bar([.164+k*.129,.022,z+j*.349],[.164+k*.129,.0238,z+j*.349],.0058,0x2e2b26)
  }
  for(const z of [2.2,-20.3]){
    const x=2.55
    for(const [radius,y,col] of [[.393,.004,0x161413],[.37,.008,0x534837],[.334,.009,0x1d1c1c],[.317,.0095,0x423931]]){
      metal.bar([x,.0,z],[x,y,z],radius,col,radius,28)
    }
    for(let k=-5;k<=5;k++){
      const w=2*Math.sqrt(.078-k*k*.00243)
      metal.box(x,.01,z+.049*k,w,.006,.014,0x292727)
    }
  }
  const curbGeo=concrete.geometry(),pos=curbGeo.attributes.position
  for(let i=0;i<pos.count;i++)curbGeo.attributes.uv.setXY(i,pos.getX(i)+pos.getY(i)*.72,pos.getZ(i)*.67)
  const curbMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,color:new T.Color(1.95,1.81,1.78),map:walk.map,normalMap:walk.normalMap,normalScale:new T.Vector2(.97,.97)})
  const drainMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:.34})
  for(const m of [curbMat,drainMat]){
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=totalDiffuse*.96+totalSpecular*.48;\n#include <opaque_fragment>')
    }
  }
  const curbs=localCopies(scene,'Segmented curbs',curbGeo,curbMat,margins,98,false)
  const drains=localCopies(scene,'Road drains',metal.geometry(),drainMat,margins,67,false)
  const chips=fragments(scene,margins)
  return ({p,low})=>{curbs(p,low);drains(p,low);chips(p,low)}
}
