import * as T from 'three'
import comet from './comet.bin'
import sedan from './sedan.bin'
import taxi from './taxi.bin'
import patrol from './patrol.bin'
import classic from './classic.bin'
import van from './van.bin'
import solar from './solar.bin'

import bike from './bike.bin'
import boat from './boat.bin'
import firetruck from './firetruck.bin'
import ambulance from './ambulance.bin'
import helicopter from './helicopter.bin'

const ordinary={comet,sedan,taxi,patrol,classic,van,solar}
const packed={...ordinary,bike,boat,firetruck,ambulance,helicopter}
export const kinds=Object.keys(ordinary)

async function unpack(bytes) {
  const payload=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
  const buffer=await new Response(payload).arrayBuffer()
  const v=new DataView(buffer)
  const size=v.getUint32(0,true)
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size)))
  if(meta.version!==1)throw Error('Unknown car asset version')
  const table=meta.coats.map(([rgb,rough,metal,code])=>{
    const c=new T.Color(parseInt(rgb,16))
    return [c.r,c.g,c.b,rough,metal,code]
  })
  let begin=4+size
  const result={axle:meta.axle}
  const scale=1/(meta.scale??10000)
  for(const [part,[count,indices]] of Object.entries(meta.groups)){
    const positions=new Float32Array(count*3)
    const normals=new Int8Array(count*3)
    const colors=new Float32Array(count*3)
    const coats=new Float32Array(count*3)
    for(let i=0;i<count;i++,begin+=10){
      const entry=table[v.getUint8(begin+9)]
      for(let j=0;j<3;j++){
        positions[3*i+j]=v.getInt16(begin+j*2,true)*scale
        normals[3*i+j]=v.getInt8(begin+6+j)
        colors[3*i+j]=entry[j]
        coats[3*i+j]=entry[j+3]
      }
    }
    const g=new T.BufferGeometry()
    g.name=part
    g.setAttribute('position',new T.BufferAttribute(positions,3))
    g.setAttribute('normal',new T.BufferAttribute(normals,3,true))
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    g.setAttribute('coat',new T.BufferAttribute(coats,3))
    const triangles=new Uint16Array(indices)
    for(let i=0;i<indices;i++,begin+=2)triangles[i]=v.getUint16(begin,true)
    g.setIndex(new T.BufferAttribute(triangles,1))
    g.computeBoundingSphere()
    result[part]=g
  }
  if(begin!==buffer.byteLength)throw Error('Damaged car asset')
  return result
}

let models
export async function readModels(){
  models??=Promise.all(Object.keys(packed).map(async id=>[id,await unpack(packed[id])])).then(Object.fromEntries)
  return models
}
