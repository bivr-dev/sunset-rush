import * as T from 'three'
import {XS,ZS} from '../world.js'
import {surface} from '../art.js'
import {signalPhase} from '../traffic.js'
import {localCopies,streetSightline} from './street-kit.js'
import {Foundry} from './century/foundry.js'

// Each junction has a short cantilever terminal. Through glass is readable
// from either approach. The switch logic lives in traffic.js.
const oxide=0x172336,ceramic=0x717e91,cable=0x070c13,accent=0xff8521,cold=0x34e5ff
function terminal(near){
  const g=new Foundry()
  if(!near){
    g.tag().box(0,2.85,0,.228,5.68,.269,oxide)
    g.box(-.818,5.41,0,2.046,1.071,.358,oxide)
    return g.geometry()
  }
  g.tag(0,.74,.28).block(0,0,.101,.761,.889,.303,oxide,.16,.81,.81)
  g.tag(0,.61,.68).block(0,0,.343,.557,.622,1.118,ceramic,.175,.72,.73)
  g.tag(0,.91,.63).block(0,0,1.426,.399,.44,3.812,oxide,.152,.85,1)
  // Outer spine, optic fibres and the power cartridge inside the bollard.
  g.tag(0,.66,.419).block(.193,0,.531,.16,.321,3.175,accent,.15,.63,.88,.061)
  g.tag(0,.39,.66).block(.34,0,3.59,.132,.335,2.176,ceramic,.17,1,1,-.264)
  g.tag(1,3.31).block(.39,0,3.642,.043,.34,1.994,cold,.12,1,1,-.236)
  for(const s of [-1,1]){
    g.tag(0,.49,.76).box(-.094,2.783,.212*s,.134,3.094,.069,cable)
    g.tag(1,1.645).box(-.103,2.919,.251*s,.046,2.568,.028,cold)
    g.tag(0,.79,.41).box(.03,1.042,.282*s,.222,.612,.096,oxide)
    for(let i=0;i<3;i++)g.tag(1,.868).box(.03,1.156-i*.073,.333*s,.158,.022,.024,accent,0,.124*s)
    for(const u of [-.244,.244])g.tag(0,.569,.72).bar([u,.381,.265*s],[u,.435,.265*s],.047,ceramic,.037,6)
  }
  for(let i=0;i<3;i++){
    g.tag(0,.48,.66).block(0,0,.385+i*.054,.602,.714,.033,oxide)
    g.tag(0,.48,.59).block(0,0,4.284+i*.137,.48,.554,.062,ceramic)
  }
  g.tag(1,1.411).block(0,0,1.426,.459,.506,.063,accent,.174)
  g.tag(0,.39,.51).block(-.746,0,4.541,1.306,.411,.459,oxide,.079,1.691,1.34,-.17)
  g.tag(0,.59,.37).block(-.988,0,4.905,2.406,.568,1.102,oxide,.175,1.043,.98)
  g.tag(0,.429,.31).block(-1.037,0,5.96,2.581,.588,.149,ceramic,.18,.916,.734,.1)
  for(const s of [-1,1]){
    const at=(x,y,z,w,h,d,c,tilt=0)=>g.box(x,y,s*z,w,h,d,c,0,tilt)
    g.tag(0,.799,.51)
    at(-1.065,5.696,.284,2.214,.54,.068,cable)
    at(-1.065,5.177,.281,2.184,.46,.111,cable)
    g.tag(0,.49,.44)
    at(-.104,5.168,.359,.119,.476,.059,accent)
    // Folded sun hoods and per-lens brushed aluminium bezels.
    for(let i=0;i<3;i++){
      const x=-1.115+(i-1)*.536
      g.tag(0,.62,.77).bar([x,5.165,.322*s],[x,5.165,.372*s],.208,ceramic,.194,12)
      g.tag(0,.31,.28).bar([x,5.165,.37*s],[x,5.165,.388*s],.178,cable,.177,12)
      at(x,5.385,.381,.509,.039,.147,oxide)
      at(-.368-i*.166,4.818,.285,.098,.141,.014,accent,.58)
    }
    g.tag(1,3.354)
    at(-1.283,6.009,.304,1.634,.034,.029,cold)
    g.tag(1,.929)
    at(-1.744,4.896,.295,.645,.022,.037,cold)
  }
  g.tag(0,.543,.21).block(-2.166,0,4.985,.089,.549,.921,accent,.22,1,1,-.108)
  return g.geometry()
}

const names=['PALM ST','AZURE AV','INDIGO','NORTH END','NOVA BLVD','COAST RD','DELPHI','KAI ST',
  'OCEAN DR','CENTRAL','CORAL AV','SUNSET BLVD','HARBOR RD','SOL AV','DELTA','ORBIT ST']
function plateTexture(){
  const c=surface(512,names.length*120)
  c.font='bold 36px Arial, sans-serif'
  for(const [i,name] of names.entries()){
    const y=i*120
    c.fillStyle='#031429'
    c.fillRect(0,y,512,120)
    c.fillStyle='#03bcd9'
    c.fillRect(0,y,9,120)
    c.fillStyle='#ff9e26'
    c.fillRect(19,y+14,89,89)
    c.fillStyle='#141822'
    c.textAlign='center'
    c.font='900 57px Arial,sans-serif'
    c.fillText(String(i+1).padStart(2,'0'),64,y+77)
    c.textAlign='left'
    c.fillStyle='#5eeffd'
    c.font='800 18px Arial,sans-serif'
    c.fillText('PORT  AZURE    //    '+(i<8?'EAST • WEST':'NORTH • SOUTH'),127,y+31)
    c.font='bold 58px Arial,sans-serif'
    c.fillStyle='#ecfeff'
    c.fillText(name,124,y+94,368)
    c.fillStyle='#00152986'
    for(let j=0;j<118;j+=4)c.fillRect(0,y+j,512,1.14)
  }
  const tx=new T.CanvasTexture(c.canvas)
  tx.colorSpace=T.SRGBColorSpace
  tx.anisotropy=6
  tx.wrapS=tx.wrapT=T.ClampToEdgeWrapping
  return tx
}
function panels(sites){
  const verts=[],uv=[],indices=[],anchors=[]
  for(const {x,z,a,k} of sites){
    const c=Math.cos(a),s=Math.sin(a)
    for(const sign of [-1,1]){
      const base=verts.length/3
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        const dx=-1.065+sign*(u-.5)*2.11
        verts.push(x+dx*c+s*sign*.3201,5.452+.49*v,z-dx*s+.3201*sign*c)
        uv.push(.001+.998*u,1-(k+.99-v*.98)/names.length)
        anchors.push(x,z)
      }
      indices.push(base,base+1,base+2,base,base+2,base+3)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('anchorXZ',new T.Float32BufferAttribute(anchors,2))
  g.setIndex(indices)
  return new T.Mesh(g,new T.MeshBasicMaterial({map:plateTexture(),color:0xffffff}))
}


function leds(){
  const c=surface(96)
  c.fillStyle='#777'
  c.fillRect(0,0,96,96)
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
    c.fillStyle='#fff'
    c.beginPath();c.arc(4+8*i,4+8*j,3.25,0,Math.PI*2);c.fill()
  }
  return new T.CanvasTexture(c.canvas)
}

export function createJunctions({scene,camera,alloy}){
  const sites=[]
  for(const [xi,x] of XS.entries())for(const [zi,z] of ZS.entries()){
    for(let i=0;i<4;i++){
      if(x===0&&i===1||x===XS[0]&&i===3||z===ZS[0]&&i===0||z===384&&i===2)continue
      const a=-i*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
      const k=i%2===0?zi%8:xi===6?8:xi+9
      sites.push({x:x+c*11.5-s*11.42,z:z-c*11.42-s*11.5,a,k,ns:i%2===0,roadX:x,roadZ:z})
    }
  }
  const shells=localCopies(scene,'Flow controllers',terminal(true),alloy.material,sites,94,true)
  const lamps=new T.MeshBasicMaterial({map:leds()})
  const lights=new T.InstancedMesh(new T.CircleGeometry(.152,12),lamps,sites.length*6)
  const temp=new T.Object3D()
  const anchor=new T.InstancedBufferAttribute(new Float32Array(sites.length*12),2)
  for(const [index,{x,z,a}] of sites.entries()){
    const c=Math.cos(a),s=Math.sin(a)
    for(let i=0;i<6;i++){
      const dir=i<3?1:-1
      const dx=-1.115+(i%3-1)*.536*dir
      temp.position.set(x+dx*c+s*dir*.393,5.165,z-dx*s+.393*dir*c)
      temp.rotation.y=a+(dir===1?0:Math.PI)
      temp.updateMatrix()
      lights.setMatrixAt(index*6+i,temp.matrix)
      anchor.setXY(index*6+i,x,z)
    }
  }
  lights.geometry.setAttribute('anchorXZ',anchor)
  const plates=panels(sites)
  const sight=streetSightline([plates.material,lamps],camera,true)
  const second=new T.InstancedMesh(terminal(false),alloy.material,sites.length)
  second.frustumCulled=false
  scene.add(plates,lights,second)
  const bright=[new T.Color(12.66,.065,.022),new T.Color(9.34,3.39,.091),new T.Color(.018,7.63,2.47)]
  const dim=[new T.Color(.029,.002,.003),new T.Color(.019,.012,.005),new T.Color(.002,.019,.014)]
  let prev=-1
  return ({time,p,dusk,low})=>{
    sight(p)
    shells(p,low)
    const tick=Math.floor(time*12)
    if(tick===prev)return
    prev=tick
    let count=0
    for(let i=0;i<sites.length;i++){
      const {x,z,ns,a,roadX,roadZ}=sites[i]
      const phase=signalPhase(time,roadX,roadZ)
      const on=phase===(ns?'ns':'ew')?2:phase===(ns?'yellowNS':'yellowEW')?1:0
      for(let k=0;k<6;k++)lights.setColorAt(i*6+k,(k%3===on?bright:dim)[k%3])
      const d=(p.x-x)**2+(p.z-z)**2
      if(d>(low?64:85)**2&&d<359**2){
        temp.position.set(x,0,z);temp.rotation.y=a;temp.updateMatrix()
        second.setMatrixAt(count++,temp.matrix)
      }
    }
    second.count=count
    second.instanceMatrix.needsUpdate=true
    lights.instanceColor.needsUpdate=true
    plates.material.color.setScalar(1.38-.45*dusk)
  }
}

