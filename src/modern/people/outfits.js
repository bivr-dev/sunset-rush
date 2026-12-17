import * as T from 'three'
import {outfits} from '../../people/wardrobe.js'
import archive from './wardrobe.bin'
import {eyelid} from './expression.js'
import {identity} from './identity.js'
import {attach,trim,details} from './streetwear.js'

const sporty=new Set(['palm','baseball','biker','rain','ivory','moon','boss','mara'])
const uniform=new Set(['cop','swat','nurse','worker','bar','chef','fisher','ines','tactical'])
const vests=new Set(['swat','tactical'])
const capped=new Set(['cop','fisher','worker'])
const ponytail=new Set([17,19,23,25,26,29])
const feminine=new Set([2,4,17,19,23,25,26,27,29])
const lengths=new Set(['swat','tactical','rain','biker','ivory','moon','palm','baseball','boss','bar','chef','mara'])
function pieces(id,upgraded){
  const o=outfits[id],s=o.style
  const hat=o.cap||capped.has(s)
  const female=feminine.has(id)
  const top=sporty.has(s)?'jacket':uniform.has(s)?'uniform':female?'blouse':'tee'
  const hair=hat||s==='swat'||s==='chef'?'underCap':female?ponytail.has(id)?'tied':'waves':o.rio||s==='boss'?'pompadour':'fade'
  const list=[female?'faceF':'faceM','hands',hair,top,lengths.has(s)?'sleeves':'shortSleeves',o.shorts?'shorts':'trousers','shoes']
  if(hat)list.push('cap')
  if(s==='chef')list.push('chef')
  if(s==='swat')list.push('helmet')
  if(o.shades&&!upgraded)list.push('shades')
  if(vests.has(s))list.push('armor')
  if(s==='chef'||s==='bar')list.push('apron')
  if(vests.has(s)||o.rio&&!o.shorts||s==='cop')list.push('pouches')
  if(o.rio||s==='worker'||s==='fisher')list.push('waistBag')
  if(upgraded)attach(list,id,o)
  return list
}

function paint(colors,id,face){
  const o=outfits[id]
  const top=new T.Color(o.top).multiplyScalar(o.rio?.72:.757)
  const hair=new T.Color(o.hair).lerp(new T.Color(0x32231d),.428).multiplyScalar(.614)
  const skin=new T.Color(o.skin).multiplyScalar(.748)
  skin.g*=.954
  skin.b*=1.091
  const pants=new T.Color(o.pants).multiplyScalar(.826)
  const values={
    skin,hair,top,jersey:top,pants,
    h01:hair.clone().multiplyScalar(1.29),h02:hair.clone().multiplyScalar(2.11),
    trim:new T.Color(o.trim).multiplyScalar(.769),
    sleeve:o.sleeve?new T.Color(o.sleeve).multiplyScalar(.792):top,
    cargo:pants.clone().multiplyScalar(.827),stitch:pants.clone().multiplyScalar(1.272),
    brow:hair.clone().multiplyScalar(.504),
    lash:hair.clone().multiplyScalar(.337),
    sclera:new T.Color(0xb7afa7),
    iris:new T.Color(face.iris),
    root:hair.clone().multiplyScalar(.696),
    shoe:top.clone().lerp(pants,.81).multiplyScalar(.801)
  }
  if(vests.has(o.style)){
    values.jersey=new T.Color(0x20222a)
    values.shoe=new T.Color(0x2c252b)
    values.sole=new T.Color(0x1a191c)
  }
  if(colors.wire)trim(values,id,o)
  return Object.entries(colors).map(([name,hex])=>{
    const c=values[name]??new T.Color(parseInt(hex,16))
    if(details[name])return [c.r,c.g,c.b,...details[name]]
    const rough={skin:.653,sclera:.442,pupil:.208,iris:.283,catch:.221,mouth:.532,brow:.798,
      hair:.671,root:.719,h01:.641,h02:.594,steel:.297,lens:.157,gold:.274,rubber:.711}[name]??.747
    const code=name==='skin'?(feminine.has(id)?9:1):['hair','h01','h02','brow','root'].includes(name)?2:
      ['gold','steel','lens','iron'].includes(name)?3:name==='jersey'?4:name==='catch'?5:
      ['sclera','pupil','iris'].includes(name)?6:['cargo','pants','stitch'].includes(name)?7:
      ['top','sleeve'].includes(name)?8:name==='inside'?10:0
    return [c.r,c.g,c.b,rough,code]
  })
}

async function decode(){
  const data=await new Response(new Blob([archive]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
  const v=new DataView(data)
  const size=v.getUint32(0,true)
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size)))
  const skin=Object.keys(meta.palette).indexOf('skin'),lash=Object.keys(meta.palette).indexOf('lash')
  const recipes=outfits.map((o,id)=>{
    const face=identity(id,o.rio)
    return {parts:pieces(id,!!meta.palette.wire),colors:paint(meta.palette,id,face),face}
  })
  let pos=size+4
  const libraries={}
  for(const level of ['near','far']){
    const lib=libraries[level]={}
    for(const [name,[verts,triangles]] of Object.entries(meta[level])){
      lib[name]={verts,triangles,pos,indices:pos+16*verts}
      pos+=16*verts+2*triangles
    }
  }
  if(pos!==data.byteLength)throw Error('Wardrobe data length mismatch')
  const cache={near:[],far:[]}
  function assemble(id,level,prop=null){
    const {parts,colors,face}=recipes[id]
    const lib=libraries[level]
    const sections=(prop?['prop_'+prop]:parts).map(name=>lib[name])
    const female=feminine.has(id)
    const lean=[1,3,4,5,6,23,24,25].includes(id)
    const weight=(id===28||id===20||id===15)?1.04:lean?.929:1
    const delta=outfits[id].rio?0:Math.sin((id+1)*4.119)
    const vertices=sections.reduce((n,s)=>n+s.verts,0)
    const triangles=sections.reduce((n,s)=>n+s.triangles,0)
    if(vertices>65535)throw Error('Wardrobe exceeds 16-bit index range')
    const xs=new Float32Array(3*vertices)
    const normals=new Int8Array(3*vertices)
    const rgb=new Uint8Array(3*vertices)
    const cloth=new Float32Array(4*vertices)
    const joints=new Uint8Array(4*vertices)
    const weights=new Uint8Array(4*vertices)
    const ix=new Uint16Array(triangles)
    let vertex=0,idx=0
    // The next three bits carry the fitted light emitters. Each enables
    // the corresponding short-range bounce on the adjacent skin only.
    const tint=face.detail+256*Number(parts.includes('monocle'))+
      512*Number(parts.includes('comms'))+1024*Number(parts.includes('mantle'))
    const pupilX=3.583*(female?.913:.95)+.038
    const pupilY=152.15+(31.005-17.2)*(female?.934:.961)-.009
    for(const section of sections){
      const skull=section===lib.faceM||section===lib.faceF
      const hair=section===lib.pompadour||section===lib.fade||section===lib.tied||section===lib.waves
      const reverse=face.partRight&&(section===lib.tied||section===lib.waves)
      const offset=vertex
      let p=section.pos
      for(let k=0;k<section.verts;k++,p+=16,vertex++){
        const channel=v.getUint8(p+9),palette=colors[channel]
        for(let d=0;d<3;d++){
          xs[vertex*3+d]=v.getInt16(p+2*d,true)*.01
          normals[vertex*3+d]=v.getInt8(p+6+d)
          rgb[vertex*3+d]=Math.min(255,Math.round(palette[d]*v.getUint8(p+10+d)*1.25))
        }
        const j=vertex*4,b=v.getUint8(p+15)
        const style=palette[4]
        cloth[j]=id%6
        cloth[j+1]=4-Math.floor(id/6)
        cloth[j+2]=palette[3]
        cloth[j+3]=style
        if(!prop){
          const x=xs[3*vertex],y=xs[3*vertex+1]
          const z=xs[3*vertex+2]
          const bone=v.getUint8(p+13)
          const upper=bone>=3&&bone<=6
          const head=bone===2
          const chest=Math.max(0,1-Math.abs(y-126)/31)
          // Reuse the jersey-print channels on skin and eyes. Bind-space UVs
          // stay registered as the face changes shape and blinks.
          if(channel===skin){
            cloth[j]=x*(female?1.031:1.067)
            cloth[j+1]=y-(female?.91:.657)
            cloth[j+2]=tint
          }else if(style===6){
            cloth[j]=(Math.abs(x)-pupilX)*1.813
            cloth[j+1]=(y-pupilY)*1.789
          }
          if(head){
            xs[3*vertex]*=1+.047*delta+(female?.031:.067)
            xs[3*vertex+2]*=1-.052*delta
            xs[3*vertex+1]+=(y-162)*delta*.041-(female?.91:.657)
            if(skull)face.face(xs,3*vertex,x,y,z)
            if(hair)face.hair(xs,3*vertex,x,y,z)
            if(reverse){
              xs[3*vertex]*=-1
              normals[3*vertex]*=-1
            }
          }else if(upper&&y<=115&&female){
            const t=Math.min(1,Math.max(0,(y-86)/29))
            xs[3*vertex]*=.921-.079*t
            xs[3*vertex+2]*=.87
          }else if(y>86&&y<151){
            const shoulder=Math.min(1,Math.max(0,(y-86)/23),Math.max(0,(151-y)/11))
            xs[3*vertex]*=1-shoulder*((female?.145:.066)+(1-weight)*.487)
            xs[3*vertex+2]*=1+(weight-1)*shoulder*.85
            if(!upper&&female)xs[3*vertex+2]*=1-.082*chest
            if(upper&&female)xs[3*vertex+2]*=.926
          }else if(!upper&&y>15&&y<85){
            xs[3*vertex]=x+(x-Math.sign(x)*10)*(female?-.092:(weight-1)*.417)
          }
        }
        joints[j]=v.getUint8(p+13)
        joints[j+1]=v.getUint8(p+14)
        weights[j]=255-b
        weights[j+1]=b
        if(!prop&&level==='near'&&joints[j]===2){
          if(palette[4]===6||palette[4]===5)joints[j]=joints[j+1]=15
          else if(channel===skin||channel===lash){
            const amount=eyelid(v.getInt16(p,true)*.01,v.getInt16(p+2,true)*.01,v.getInt16(p+4,true)*.01,female,channel===lash)
            if(amount){
              joints[j+1]=amount>0?13:14
              weights[j+1]=Math.round(Math.abs(amount)*255)
              weights[j]=255-weights[j+1]
            }
          }
        }
      }
      // Reverse the winding along with the reflected part and normals.
      for(let j=0;j<section.triangles;j++){
        const src=reverse?j+2-2*(j%3):j
        ix[idx++]=offset+v.getUint16(section.indices+2*src,true)
      }
    }
    const g=new T.BufferGeometry()
    g.name='Wardrobe '+id+' '+level
    g.setAttribute('position',new T.BufferAttribute(xs,3))
    g.setAttribute('normal',new T.BufferAttribute(normals,3,true))
    g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
    g.setAttribute('cloth',new T.BufferAttribute(cloth,4))
    g.setAttribute('skinIndex',new T.BufferAttribute(joints,4))
    g.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
    g.setIndex(new T.BufferAttribute(ix,1))
    g.computeBoundingSphere()
    return g
  }
  const pick=(id,level)=>cache[level][id]??(cache[level][id]=assemble(id,level))
  pick.prop=id=>assemble(0,'near',id)
  return pick
}

let loaded
export function characterModels(){
  loaded??=decode()
  return loaded
}
