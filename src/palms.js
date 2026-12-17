import {postMaterial} from './sightline.js'
import * as T from 'three'
import {Batch,flat,surface,texture,polygon,paint} from './art.js'
import {random,TAU,PI,XS,ZS,elevation,parks} from './world.js'

function frond() {
  const c=surface(48,128),r=random(21)
  for(const k of [1,-1]){
    for(let j=0;j<34;j++){
      const u=j/34,t=j*3.5+2,w=k*Math.sin(u**.64*PI)**.68*(16+r()*7)
      const tip=Math.min(128,t+9+r()*13)
      const light=k>0?'#abe497':'#75bba2'
      polygon(c,k>0?'#56a78a':'#438191',[[24,t],[24+w*.78,t+7],[24+w,tip],[24+w*.53,t+10],[24,t+7]])
      polygon(c,j%5===1?'#448d8a':light,[[24,t],[24+w*.75,t+7],[24+w,tip],[24+w*.57,t+9],[24,t+4]])
      if(j%4===0)polygon(c,'#d4eca4',[[24,t],[24+w*.82,t+8],[24+w*.97,tip-2],[24+w*.72,t+9]])
    }
  }
  polygon(c,'#8bba83',[[22,0],[26,0],[25,108],[23,128]])
  paint(c,'#c9db84',24,0,1,75)
  return texture(c)
}
function shadow() {
  const c=surface(128),r=random(217)
  c.translate(64,64)
  for(let j=0;j<14;j++){
    c.rotate(TAU/14)
    const d=32+r()*30
    for(const side of [-1,1]){
      polygon(c,'white',[[0,0],[side*6,d*.3],[side*5,d*.7],[0,d]])
      for(let i=0;i<18;i++){
        const k=i/18
        polygon(c,'white',[[0,k*d*.75],[side*9*Math.sin(PI*k),k*d*.8+d*.18],[0,(k+.15)*d*.74]])
      }
    }
  }
  return texture(c)
}

function palmModel(seed){
  const stem=new Batch(),leaves=new Batch(),r=random(seed)
  const leanX=r()*2.35-1.18,leanZ=r()*1.75-.875
  const axis=t=>[leanX*Math.sin(t*1.9),.12+10*t,leanZ*Math.sin(t*1.72)]
  const a=axis(1)
  for(let j=0;j<12;j++){
    const radius=t=>.165+.16*(1-t)**4+.03*t
    const u=j/12,v=(j+1)/12
    stem.tube(axis(u),axis(v),radius(u),radius(v),[0x8d5753,0x804950,0x844951][j%3],6)
    if(j%2===1)stem.tube(axis(v-.014),axis(v),radius(v)+.021,radius(v)+.014,0x4c3047,6)
  }
  stem.tube(axis(.935),a,.22,.47,0x453748)
  const blues=[0x366572,0x354971,0x4b7286,0x548172,0x526b79]
  const greens=[0x8baf82,0xaabc78,0x7ebc83,0x5cab98,0x8bc087]
  const phi=r()*TAU
  for(let j=0;j<16;j++){
    const t=phi+j*2.399+r()*.34
    const dx=Math.cos(t),dz=Math.sin(t)
    const layer=j<7?0:j<13?1:2
    const col=(layer===0?blues:greens)[j%5]
    const length=[3.4,4.1,2.5][layer]*(.75+.38*r())
    const arch=[1.5,2,3.3][layer]+.5*r()
    const drop=[2.18,.84,-1.65][layer]+r()*.6-.3
    const span=.61+r()*.32,twist=r()-.5
    function point(u,v){
      const side=span*v,travel=u*length
      return [a[0]+dx*travel-dz*side,a[1]+arch*3.1*u*(1-u)-drop*u+side*twist-.28*Math.abs(v),a[2]+dz*travel+dx*side]
    }
    for(let k=0;k<4;k++) {
      const u=k/4,v=(k+1)/4
      leaves.quad(point(u,-1),point(u,1),point(v,1),point(v,-1),col,layer===0?.61:layer===1?.84:1.28,[0,1-u,1,1-v])
    }
  }
  return {stem:stem.geo(),leaves:leaves.geo()}
}
export function plantPalms(scene,solids){
  const r=random(389),models=[palmModel(999),palmModel(117),palmModel(3128),palmModel(6484)]
  const group=new T.Group(),bases=new Batch(),ground=new Batch(),silhouettes=new Batch()
  const mat=postMaterial(),foliage=flat({map:frond(),alphaTest:.345})
  const batches=[[],[],[],[]]
  function palm(x,z,h,source=0){
    const id=r()*models.length|0
    const y=elevation(x,z)
    const object=new T.Object3D()
    object.position.set(x,y-.1,z)
    object.rotation.y=r()*TAU
    const k=h/10
    object.scale.set(.78+k*.26,k,.78+k*.26)
    object.updateMatrix()
    batches[id].push(object.matrix)
    const stone=source===0
    if(stone) {
      bases.ground(x,.145,z,1.55,1.5,0x70455b)
      bases.ground(x,.156,z,1.3,1.36,0x412c48)
      for(let j=-.5;j<.6;j+=.22)bases.ground(x+j,.168,z,.06,1.35,0x855960)
    }
    solids.push({x,z,w:.38,d:.38,h,thin:true})
    const sx=x-h*.66,sz=z+h*1.32
    const sy=sx<10 && sx>-10?.028:y+.021
    ground.quad([x-.23,sy,z],[x+.23,sy,z],[sx+.14,sy,sz],[sx-.14,sy,sz])
    silhouettes.ground(sx,sy+.001,sz,8,11*k,0xffffff,r()*.24)
  }
  for(let i=0;i<8;i++){
    const z=ZS[i]
    if(z===192){
      palm(-12.67,238.6,8.6)
      palm(-12.16,207,11.4)
      palm(-12.26,265,13)
      palm(12.42,242,9.3)
      palm(15.65,228.7,10.68)
      palm(11.8,198,7.84)
      palm(12.4,270,12.7)
    }else{
      for(let j=0;j<4;j++) {
        const a=z+15+j*22
        palm(-12.2,a+r()*4,7.75+r()*5)
        if(Math.abs(a)>19)palm(12.25,a-3, z===96&&j>1?7.4+r()*.8:8.15+r()*5.45)
      }
    }
    for(let j=0;j<3;j++) {
      const a=z+8+r()*80
      if(Math.abs(a)>18 && Math.abs(a-249)>13)palm(20+r()*6.9,a,5.8+r()*3,1)
    }
  }
  for(const x of XS.slice(0,-1))for(const z of ZS.slice(0,-1)){
    const dx=x+48,dz=z+48
    if(dz>250 && dx<-180)continue
    palm(dx-35,dz-24,6+r()*5)
    if(dx<-96)palm(dx+35,dz+21,6+r()*4)
    palm(dx+20,dz-35,7+r()*5)
    if(r()<.72)palm(dx-18,dz+35,7+r()*5)
  }
  for(const p of parks.slice(0,3).filter(p=>p.type!=='freight')){
    for(let i=0;i<10;i++)palm(p.x+Math.sign(i%2-.5)*(8+22*r()),p.z+Math.sign(i%4-1.5)*(7+22*r()),5+r()*5,1)
  }
  const layers=[]
  for(let k=0;k<models.length;k++) {
    const m=models[k]
    for(const [geometry,material] of [[m.stem,mat],[m.leaves,foliage]]) {
      const data=batches[k]
      const layer=new T.InstancedMesh(geometry,material,data.length)
      const bounds=data.map(matrix=>geometry.boundingSphere.clone().applyMatrix4(matrix))
      const order=new Int16Array(data.length).fill(-1)
      layer.frustumCulled=false
      layers.push({layer,bounds,order,data})
      group.add(layer)
    }
  }
  const projection=new T.Matrix4(),frustum=new T.Frustum()
  const previous=scene.onBeforeRender
  scene.onBeforeRender=function(renderer,world,camera,...rest){
    previous.call(this,renderer,world,camera,...rest)
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(projection)
    for(const {layer,bounds,order,data} of layers){
      let count=0,dirty=false
      for(let i=0;i<bounds.length;i++){
        if(!frustum.intersectsSphere(bounds[i]))continue
        if(order[count]!==i){
          order[count]=i
          layer.setMatrixAt(count,data[i])
          dirty=true
        }
        count++
      }
      layer.count=count
      layer.visible=count>0
      if(dirty)layer.instanceMatrix.needsUpdate=true
    }
  }
  const ink={color:0x180e3a,transparent:true,opacity:.35,depthWrite:false}
  const trunk=ground.mesh(flat(ink)),crown=silhouettes.mesh(flat({...ink,map:shadow()}))
  trunk.renderOrder=crown.renderOrder=-2
  group.add(bases.mesh(),trunk,crown)
  scene.add(group)
}
