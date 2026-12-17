import * as T from 'three'
import {random} from '../../world.js'

// A plant has a single merged leaf mesh and shares stem and pot instances with the furniture.
export function planter(s,{x,z},accent){
  const {post,beam}=s
  const rand=random(Math.round(99731+x*1027-z*302))
  const clay=0xc48560
  post(x,.024,z,.293,.059,0x5c3823,.291,32,'oak')
  post(x,.083,z,.296,.464,clay,.387,32,'gloss')
  post(x,.506,z,.393,.076,0x9b6344,.41,32,'gloss')
  post(x,.574,z,.411,.021,0xd3a364,.411,32,'metal')
  post(x,.578,z,.378,.018,0x422514,.378,32,'rubber')
  post(x,.103,z,.316,.029,accent,.318,32,'metal')
  const indices=[],positions=[],tints=[]
  const c=new T.Color()
  for(let i=0;i<21;i++){
    const yaw=i*2.39996+rand()*.341
    const dy=Math.cos(yaw),dx=Math.sin(yaw)
    const tall=i%3===0
    const start=.69+rand()*(tall?.75:.347)
    const reach=tall?.243+rand()*.21:.482+rand()*.279
    const ascent=tall?.597+rand()*.418:.358+rand()*.384
    const bend=tall?.284:.489+rand()*.283
    const width=.071+rand()*.048
    beam([x+dx*.047,.58,z+dy*.047],[x+dx*.109,start,z+dy*.109],.014,.01,0x435932)
    const base=positions.length/3
    const tone=[0x345d36,0x294d27,0x738532,0x417132,0x43622b][i%5]
    for(let j=0;j<=11;j++){
      const t=j/11
      const r=.109+(reach-.109)*t
      const y=start+ascent*(t*1.69-.69*t*t)-bend*t*t*t
      const wr=width*(.023+Math.pow(Math.sin(Math.PI*t),.666))
      for(let q=0;q<5;q++){
        const v=q*.5-1
        positions.push(x+dx*r-dy*v*wr,y-.047*Math.abs(v)*Math.sin(Math.PI*t)+v*.027*Math.sin(4*t),z+dy*r+dx*v*wr)
        c.set(tone).multiplyScalar((q===2?1.62:q%2===0?.73:1.04)*(.67+.51*t))
        tints.push(c.r,c.g,c.b)
        if(j&&q){
          const k=base+5*j+q
          indices.push(k-6,k-1,k,k-6,k,k-5)
        }
      }
    }
  }
  const geo=s.own(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const leaf=new T.Mesh(geo,s.own(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.367,metalness:.04})))
  leaf.castShadow=leaf.receiveShadow=true
  s.root.add(leaf)
}

