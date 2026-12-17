import * as T from 'three'
import {random} from '../world.js'
import {Assembly} from './street-kit.js'
import {Surface} from './shore/mesh.js'

const waterline=(north,x)=>north?406+Math.max(0,x-231)*.31:407+Math.max(0,x-100)*.265
export const breakwaterTrees=[]
for(const north of [true,false]){
  const r=random(north?842:5769),sign=north?-1:1,cap=north?361:152
  for(let x=-34;x<cap-3;x+=12+r()*10){
    breakwaterTrees.push({x,y:3,z:sign*(waterline(north,x)+4+r()),h:4.7+4.6*r()})
  }
  for(let i=10;i<138;i+=15+r()*6){
    breakwaterTrees.push({x:cap-4,y:3,z:sign*(waterline(north,cap)+i),h:4.2+4.8*r()})
  }
}

function relief(geometry,scale,roughness,map,normalMap,intensity){
  const {position,uv,color}=geometry.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    uv.setXY(i,(x+.432*z)/scale,(y+.178*x-.42*z)/scale)
    const shade=intensity*Math.min(1,Math.max(.065,.25+y*.41))
    color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade)
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness,side:T.DoubleSide,
    map,normalMap:normalMap??null,normalScale:new T.Vector2(.82,.82)})
  const mesh=new T.Mesh(geometry,material)
  mesh.receiveShadow=true
  return mesh
}

function quay(north,maps){
  const r=random(north?7034:3812)
  const pier=new Assembly(),stone=new Surface(),leaves=new Surface(),sprigs=new Surface()
  const sign=north?-1:1,cap=north?361:152
  const boundary=x=>waterline(north,x)
  const buff=[0xb2a291,0x988775,0x6c6459,0x64594b,0x82786d]
  // Low salt-tolerant vegetation and riprap on the seaward side.
  const rock=(x,y,z,h,col,geo=stone)=>{
    const scale=.88+r()*.66
    const rings=[]
    const turn=r()*7
    for(let j=0;j<6;j++){
      const a=j*1.0472+turn
      rings.push([x+Math.cos(a)*scale*(.73+r()*.44)*h,y+(.05+r()*.43)*h,z+Math.sin(a)*h])
    }
    const crown=[x+h*(r()-.5),y+h,z+h*(r()-.5)]
    const cap=rings.map(a=>[.39*crown[0]+.61*a[0],.74*crown[1]+.26*a[1],.39*crown[2]+.61*a[2]])
    const base=[x,y-h*.83,z]
    for(let j=0;j<6;j++){
      const a=rings[j],b=rings[(j+1)%6]
      const c=cap[j],d=cap[(j+1)%6]
      geo.tri(b,a,c,col)
      geo.tri(c,d,b,col)
      geo.tri(d,c,crown,col)
      geo.tri(a,b,base,col)
    }
  }
  const foliage=[0x32452a,0x2c311e,0x586945,0x273721,0x415426]
  const line=(x,z,k,tx,tz)=>{
    const px=x-tz*2*sign,pz=z+tx*2*sign
    pier.box(px,1,pz,10.12,4.43,4.6,0x645747,-Math.atan2(tz,tx))
    pier.box(px,3.18,pz,10.21,.22,4.86,0xb7a487,-Math.atan2(tz,tx))
    for(let j=0;j<7;j++){
      const d=j*1.54-4.65,s=-.28-r()*1.79
      const rx=x+d*tx-s*tz*sign,rz=z+d*tz+s*tx*sign
      rock(rx,.19,rz,1.12+r()*1.01,buff[r()*5|0])
      if(j%2)rock(rx+.9*tx+.7*tz*sign,.23,rz+.9*tz-.7*tx*sign,.45+r()*.65,buff[r()*5|0])
    }
    for(let j=0;j<3;j++){
      const d=j*3.2-2.8,s=3.3+r()*.82
      const qx=x+d*tx-s*tz*sign,qz=z+d*tz+s*tx*sign,h=.38+r()*1.49
      rock(qx,3,qz,h,foliage[r()*5|0],leaves)
      for(let i=0;i<21;i++){
        const a=i*2.4,c=Math.cos(a),l=Math.sin(a)
        const k=r()**.44
        const u=qx+c*k*h,v=qz+l*k*h,y=3.1+h*(1.-k*k)*.85
        const top=y+.52+r()*.77,col=r()<.4?0xfbfbb3:0xbcc964
        const w=.21+r()*.55
        sprigs.quad([u-l*w,y,v+c*w],[u+l*w,y,v-c*w],[u+l*w+c*.58,top,v-c*w+l*.58],[u-l*w+c*.58,top,v+c*w+l*.58],col)
      }
    }
    const yaw=-Math.atan2(tz,tx)
    for(const y of [3.54,4.15]){
      pier.box(x, y, z,10.09,.066,.069,0x6e6659,yaw)
    }
    for(let j=-2;j<3;j++){
      const u=x+j*2*tx,v=z+j*2*tz
      pier.box(u,3.73,v,.084,.98,.073,0x47493c,yaw)
      if(j%2===0){
        pier.box(u+.49*tz*sign,1.71,v-.49*tx*sign,.31,3.46,.32,0x897564,yaw)
        pier.box(u+.52*tz*sign,3.24,v-.52*tx*sign,.36,.21,.39,0xbaac8e,yaw)
      }
    }
  }
  // Top surface extends beneath every distant block, including the stepped
  // tip. This is also visible edge-on from the farthest playable boat route.
  for(let x=-35,k=0;x<=cap;x+=10,k++){
    const z=boundary(x)
    pier.box(x,1,sign*(z+98),10.04,4.4,190,0xa1896e)
    line(x,z*sign,k,1,0)
  }
  for(let k=0;k<14;k++)line(cap,(boundary(cap)+5+10*k)*sign,k,0,sign)
  const tip=sign*boundary(cap)
  pier.bar([cap,.6,tip],[cap,4.14,tip],3.61,0x6c5954,2.03,12)
  for(let j=0;j<5;j++)pier.bar([cap,4+j,tip],[cap,5+j,tip],.83-j*.073,j%2?0xf3dcac:0xb64124,.757-j*.073,12)
  pier.box(cap,9.36,tip,.683,.754,.69,0xffd991)
  const group=new T.Group()
  group.add(relief(pier.geometry(),4,.79,maps.concrete,maps.normal,1.62))
  group.add(relief(stone.geo(),3,.93,maps.rock,maps.normal,2.52))
  group.add(relief(leaves.geo(),3,.95,maps.turf,null,1.78))
  group.add(new T.Mesh(sprigs.geo(),new T.MeshStandardMaterial({map:maps.pine,alphaTest:.32,side:T.DoubleSide,vertexColors:true})))
  group.name=north?'North Point breakwater':'South Jetty'
  return group
}

export function breakwaters(scene){
  const maps=scene.getObjectByName('Boundary').userData.materialMaps
  const north=quay(true,maps),south=quay(false,maps)
  scene.add(north,south)
  return ({p})=>{
    north.visible=p.z<63&&p.x>-385
    south.visible=p.z>-63&&p.x>-385
  }
}
