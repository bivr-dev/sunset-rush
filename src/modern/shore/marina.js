import * as T from 'three'
import {jetties,marks,seaLevel,seaLimits,wave} from '../../marine/chart.js'
import {gate} from '../../marine/harbor.js'
import {Surface,attach,standard} from './mesh.js'
import {fittings,shorelineSigns,ironRing} from './nautical.js'
import {Fabrication,plating} from './metal.js'
import {bulbs} from './bulbs.js'

const steel='alloy',wood='steel',iron='rubber',ivory='ceramic'
const gold='safety',sea='petrol',warning='rose'

function slips(parent,maps){
  const piers=[]
  const boards=standard({map:maps.plankMap,normalMap:maps.plankN,normalScale:new T.Vector2(.97,.97),roughness:.469,metalness:.425})
  const paint=plating()
  const trim=new T.MeshBasicMaterial({vertexColors:true})
  const labels=shorelineSigns('AZURE BAY','애저만 선착장')
  for(const [i,{x,y,z,w,d}] of jetties.entries()){
    const root=new T.Group(),deck=new Surface(),b=new Fabrication(),l=new Surface(),hardware=new Fabrication()
    root.name='shore/landing '+i
    parent.add(root)
    const x0=x-w*.5,x1=x+w*.5,z0=z-d*.5,z1=z+d*.5
    b.box(x,y-.124,z,w,.162,d,wood)
    const points=[]
    const strips=Math.ceil(w/.222)
    for(let j=0;j<strips;j++){
      const start=x0+w*j/strips,end=x0+w*(j+1)/strips-.004,h=y-.005
      deck.quad([start,h,z0],[start,h,z1],[end,h,z1],[end,h,z0],0x86a3d1,
        [0,j/8,d/3.62,(j+1)/8])
      for(const k of [-1,1]){
        const p=z+k*(d*.5-.157)
        hardware.box((start+end)*.5,y-.002,p,.017,.006,.021,iron)
      }
    }
    for(const side of [-1,1]){
      const edge=z+side*(d*.5-.143)
      b.box(x,y-.117,edge,w+.057,.184,.297,wood)
      b.box(x,y-.049,z+side*.5*d,w,.09,.051,steel)
      for(const k of [-1,1]){
        const p=x+k*(w*.5-.146)
        b.tube([p,-1.4,edge],[p,.604,edge],.138,.109,wood,9,true)
        b.tube([p,.522,edge],[p,.667,edge],.154,.129,ivory,9,true)
        b.tube([p,.661,edge],[p,.712,edge],.13,.121,k>0?sea:gold,9,true)
        hardware.tube([p,.301,edge],[p,.461,edge],.147,.131,steel,8,true)
        for(let j=0;j<3;j++)ironRing(hardware,p,.281+j*.041,edge,.145,.019,0xb99062,13,4)
        l.tube([p,.713,edge],[p,.783,edge],.084,.081,k>0?0xabf3eb:0xffb758,7,true)
        points.push([[p,.746,edge],k>0?0x96dccc:0xff9945])
      }
      for(const k of [-1,1]){
        const u=x+k*(w*.5-1.023)
        hardware.box(u,y+.034,edge,.229,.063,.125,steel)
        hardware.tube([u,y+.051,edge],[u,y+.171,edge],.039,.033,steel,6)
        hardware.tube([u-.153,y+.173,edge],[u+.163,y+.173,edge],.031,.031,iron,6,true)
      }
    }
    if(i===0){
      for(const k of [-1,1]){
        const z0=z+k*1.561
        b.tube([50.419,.12,z0],[50.419,4.098,z0],.127,.105,wood,11,true)
        b.tube([50.419,2.452,z0],[50.419,3.137,z0-.741*k],.068,.061,steel,6)
        for(const h of [.641,.839,3.966])b.tube([50.419,h,z0],[50.419,h+.102,z0],.152,.154,ivory,9,true)
        for(let j=0;j<4;j++)b.box(51.77+j*.341,y+.003,z0-k*.524,.193,.014,.72,gold)
      }
      b.panel(50.428,3.516,z,.271,1.196,4.736,'composite',.11)
      b.panel(50.661,4.206,z,1.954,.211,5.251,'ceramic',.527)
      b.panel(50.636,4.343,z,1.94,.096,5.203,'indigo',.501)
      b.panel(50.659,4.476,z,1.739,.179,4.784,'glass',.398)
      for(const k of [-1,1]){
        const line=z+k*1.561
        b.panel(50.419,.485,line,.371,.573,.386,'alloy',.091)
        b.strut([50.43,.624,line],[51.242,4.017,line],.197,.171,.24,.231,'steel')
        b.strut([50.519,.669,line],[51.354,4.076,line],.077,.168,.109,.223,'coil')
        b.box(50.281,1.678,line,.043,1.645,.09,'pool')
        b.box(50.626,4.211,z+2.481*k,1.127,.084,.093,'safety')
      }
      const panel=new Surface()
      for(const k of [-1,1]){
        const p=50.428-k*.143
        panel.quad([p,2.97,z-k*2.332],[p,2.97,z+k*2.332],[p,4.067,z+k*2.332],[p,4.067,z-k*2.332])
        l.box(50.428,3.516+k*.621,z,.35,.081,4.866,0x53cfba)
      }
      panel.attach(root,labels,'marina',false)
    }
    if(i===1||i===3){
      const sign=i===3?-1:1
      for(let j=0;j<(i===3?2:4);j++){
        const p=i===3?152.5+(j===0?-2.32:2.32):x+.95+j*.77
        const q=i===3?325.427:z-.784
        ironRing(b,p,.298,q,.213,.087,iron,16,6)
        if(i===3){
          b.tube([p,-.071,q+.218],[p,1.004,q+.218],.121,.103,wood,8,true)
          l.tube([p,.934,q+.218],[p,1.117,q+.218],.111,.108,0x7ee0d5,8,true)
        }
      }
      for(const k of [-1,1]){
        const u=x+sign*w*.414,v=z+.356*k
        hardware.tube([u,y,v],[u+.211*sign,y+.193,v],.026,.025,steel)
        hardware.tube([u+.211*sign,y+.193,v],[u+.678*sign,y+.193,v],.025,.025,steel)
        hardware.tube([u+.678*sign,y+.193,v],[u+.678*sign,-.438,v],.025,.023,steel)
      }
    }
    deck.attach(root,boards,'jetty deck',true)
    b.attach(root,paint,'mooring')
    l.attach(root,trim,'mooring lights',false)
    const detail=hardware.attach(root,paint,'cleats')
    const glow=bulbs(root,points,1.052,false)
    piers.push({x,z,root,detail,glow})
  }
  return (camera,frame)=>{
    const {dusk,time,rain,low}=frame
    paint.userData.weather(frame)
    boards.roughness=.471-rain*.23
    trim.color.setScalar(.937+dusk*2.313)
    labels.emissiveIntensity=.257+dusk*.931
    for(const site of piers){
      const d=(camera.position.x-site.x)**2+(camera.position.z-site.z)**2
      site.root.visible=d<(low?99:184)**2
      if(!site.root.visible)continue
      site.detail.visible=d<(low?26:52)**2
      site.glow(time,dusk)
    }
  }
}

function seaMarks(root){
  const anchors=[]
  for(let j=-22;j<=22;j++)anchors.push([seaLimits.east,j*18])
  for(const z of [seaLimits.north,seaLimits.south])for(let j=0;j<12;j++)anchors.push([70+j*18,z])
  const b=new Fabrication(),paint=plating()
  for(const [y,h,r0,r1,col] of [[-.23,.366,.571,.53,iron],[.125,.362,.54,.389,warning],
    [.484,.287,.312,.273,ivory],[.764,.361,.266,.164,warning],[1.119,.061,.203,.209,steel],[1.168,.176,.104,.092,'taxi']]){
    b.tube([0,y,0],[0,y+h,0],r0,r1,col,10,true)
  }
  b.tube([0,.509,0],[0,.563,0],.329,.323,'lamp',10)
  b.tube([0,1.34,0],[0,1.71,0],.049,.037,'alloy',6)
  const m=attach(root,new T.InstancedMesh(b.geo(),paint,anchors.length),'channel boundary',false)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.frustumCulled=false
  const obj=new T.Object3D()
  return (camera,frame)=>{
    const {time,rain,low}=frame
    paint.userData.weather(frame)
    m.count=0
    for(const [x,z] of anchors){
      if((camera.position.x-x)**2+(camera.position.z-z)**2>(low?106:226)**2)continue
      const swell=wave(time,x,z)
      obj.position.set(x,seaLevel+.071*swell*(1+rain),z)
      obj.rotation.set(.154*swell,0,.071*Math.sin(time*1.92+x))
      obj.updateMatrix()
      m.setMatrixAt(m.count++,obj.matrix)
    }
    m.visible=!!m.count
    if(m.count)m.instanceMatrix.needsUpdate=true
  }
}

export function marina(parent,maps,game){
  const landing=slips(parent,maps),floats=seaMarks(parent)
  const stations=marks.map((mark,index)=>{
    const node=new T.Group()
    node.name='shore/regatta '+index
    parent.add(node)
    const s=fittings(node,maps)
    gate(s,mark,index,game)
    s.flush()
    return {node,mark,s}
  })
  return (camera,frame)=>{
    landing(camera,frame)
    floats(camera,frame)
    for(const {node,mark,s} of stations){
      const d=(camera.position.x-mark.x)**2+(camera.position.z-mark.z)**2
      node.visible=d<(frame.low?128:208)**2
      if(node.visible)s.tick(frame.time,frame.dusk)
    }
  }
}
