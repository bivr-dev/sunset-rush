import {postMaterial} from './sightline.js'
import * as T from 'three'
import {Batch,flat,glowMap,surface,texture,paint} from './art.js'
import {random,PI,XS,ZS} from './world.js'
import {signalPhase} from './traffic.js'

const steel=0x4a3d57,dark=0x2e2644,pale=0xe8bc9b
function bench(b,x,z,side=1) {
  for (const k of [-1,1]) {
    b.box(x,.35,z+k*.82,.5,.44,.11,steel)
    b.box(x+side*.24,.72,z+k*.82,.1,.98,.11,dark)
  }
  for (let k=-1;k<=1;k++){
    b.box(x+.192*k,.59,z,.17,.085,2.18,k?0xbf6152:0xef915e)
    b.box(x+side*.245,.91+k*.164,z,.085,.14,2.18,k?0xc76951:0xe6845d)
  }
  b.ground(x,.145,z,.72,2.3,0x995f68)
}
function hydrant(b,x,z){
  b.tube([x,.14,z],[x,.86,z],.195,.163,0xd93249,7,true)
  b.tube([x-.3,.63,z],[x+.3,.63,z],.09,.09,0xa82945,8,true)
  b.tube([x,.82,z],[x,.89,z],.204,.204,0xffb052,7,true)
  b.tube([x,.88,z],[x,1,z],.17,.068,0xff4355,7,true)
}
function newsBox(b,x,z,side){
  for(let j=0;j<2;j++) {
    const col=j?0x389abb:0xf7a432
    const z1=z+j*.72
    b.box(x,.48,z1,.32,.75,.42,steel)
    b.box(x,1.02,z1,.58,.81,.64,col)
    b.box(x+side*.305,1.07,z1,.042,.54,.56,dark)
    b.box(x+side*.34,1.08,z1,.04,.38,.41,0xe0c3ac)
    b.box(x+side*.375,1.16,z1,.032,.072,.37,0x4c3253)
    b.box(x+side*.37,.99,z1,.03,.075,.24,0xab5572)
  }
}
function litter(b,x,z) {
  b.tube([x,.14,z],[x,1.2,z],.30,.4,0x277473,8,true)
  b.tube([x,1.12,z],[x,1.24,z],.43,.43,0x6bc8a9,8,true)
  b.tube([x,1.23,z],[x,1.25,z],.31,.31,0x231f38,8,true)
  b.tube([x,.85,z],[x,.97,z],.4,.4,0xc3c79e,8)
}
function lamp(b,glows,x,z,side){
  const h=6.95
  b.tube([x,.12,z],[x,.88,z],.245,.19,steel,6,true)
  b.tube([x,.7,z],[x,h,z],.1,.072,steel)
  b.tube([x,h-.55,z],[x+side*.5,h+.17,z],.095,.08,steel)
  b.tube([x+side*.5,h+.17,z],[x+side*1.41,h+.42,z],.08,.08,steel)
  b.box(x+side*1.57,h+.38,z,1.08,.17,.42,dark)
  b.box(x+side*1.58,h+.26,z,.97,.1,.345,0xffeda1)
  glows.push(x+side*1.58,h+.13,z)
}
function signTexture(){
  const c=surface(128,128)
  const names=['Ocean Dr','Meridian','Coral Ave','Sunset Blvd','Harbor Rd','Palm St','1st Ave','Azure St']
  names.forEach((name,i)=>{
    paint(c,'#d4f2cb',0,i*16,128,16)
    paint(c,'#146965',1,i*16+1,126,14)
    c.font='bold 13px monospace'
    c.fillStyle='#fffadf'
    c.textAlign='center'
    c.fillText(name,64,i*16+12)
  })
  return texture(c)
}
function signals(b,lights,signs,x,z,xIndex,zIndex) {
  for(let i=0;i<4;i++){
    const a=PI*.5*i
    const c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a))
    if(x===0&&i===1 || x===XS[0]&&i===3 || z===ZS[0]&&i===0 || z===384&&i===2)continue
    const at=(l,y,f=0)=>[x+c*l+s*(11.42-f),y,z+s*l-c*(11.42-f)]
    b.tube(at(11.5,.12),at(11.5,6.65),.14,.103,steel)
    b.tube(at(11.5,.12),at(11.5,.88),.27,.18,dark,5,true)
    b.tube(at(11.5,6.4),at(4.1,6.4),.108,.077,steel)
    b.tube(at(11.5,5.3),at(9.12,6.4),.065,.065,steel)
    const n=i%2===0?zIndex%8:xIndex===6?0:xIndex+1
    const h=1-(n+1)/8
    b.box(...at(8.83,5.88,.035),3.37,.52,.081,0x27535c,a)
    signs.quad(at(7.15,5.64,.1),at(10.51,5.64,.1),at(10.51,6.13,.1),at(7.15,6.13,.1),0xffffff,1,[0,h,1,h+.125])
    b.box(...at(5.05,5.62),.68,1.67,.43,0xffad28,a)
    b.box(...at(5.05,5.62,.241),.56,1.47,.09,dark,a)
    for(let k=0;k<3;k++){
      const y=6.08-k*.46
      b.box(...at(5.05,y+.184,.35),.47,.06,.24,dark,a)
      lights.push({pos:at(5.05,y,.3),angle:a,k,ns:i%2===0,x,z})
    }
  }
}
export function streetFurniture(scene) {
  const b=new Batch(),posts=new Batch(),lights=[],signs=new Batch(),glows=[],r=random(167)
  for(const [xi,x] of XS.entries()){
    for(const [zi,z] of ZS.entries()){
      signals(posts,lights,signs,x,z,xi,zi)
      if(zi===ZS.length-1)continue
      lamp(posts,glows,x-10.72,z+28,1)
      if(x<0)lamp(posts,glows,x+10.72,z+69,-1)
      if(x===0) {
        bench(b,16.8,z+48)
        bench(b,16.8,z+20)
        litter(b,16.58,z+43)
        newsBox(b,-11.6,z+37,1)
        hydrant(b,-10.62,z+51)
        bench(b,-11.9,z+60,-1)
      }else{
        const s=r()<.5?1:-1
        if(r()<.6)bench(b,x+s*11.7,z+39,s)
        if(r()<.68)litter(b,x-s*11.1,z+59)
        if(r()<.57)newsBox(b,x+s*11.45,z+43,-s)
        if(r()<.6)hydrant(b,x-s*10.64,z+26)
      }
    }
  }
  scene.add(posts.mesh(postMaterial()),b.mesh(),signs.mesh(flat({map:signTexture()})))
  const lampMesh=new T.InstancedMesh(new T.PlaneGeometry(.32,.315),new T.MeshBasicMaterial({side:T.DoubleSide}),lights.length)
  const obj=new T.Object3D()
  lights.forEach(({pos,angle},i)=>{
    obj.position.set(...pos)
    obj.rotation.y=-angle
    obj.updateMatrix()
    lampMesh.setMatrixAt(i,obj.matrix)
  })
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(glows,3))
  const m=new T.PointsMaterial({size:2.75,transparent:true,opacity:.57,depthWrite:false,map:glowMap(),color:0xff903a,blending:T.AdditiveBlending})
  scene.add(lampMesh,new T.Points(geometry,m))
  let bucket=-1
  const tint=new T.Color()
  return (t,dusk=0)=>{
    m.opacity=.57+dusk*1.65
    m.size=2.75+dusk*2.26
    if(Math.floor(t*10)===bucket)return
    bucket=Math.floor(t*10)
    lights.forEach(({ns,x,z,k},i)=>{
      const phase=signalPhase(t,x,z)
      const index=phase===(ns?'ns':'ew')?2:phase===(ns?'yellowNS':'yellowEW')?1:0
      tint.setHex(index===k?[0xff2442,0xffcf38,0x32ffac][k]:[0x541b39,0x47323c,0x134042][k])
      lampMesh.setColorAt(i,tint)
    })
    lampMesh.instanceColor.needsUpdate=true
  }
}
