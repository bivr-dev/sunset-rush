import * as T from 'three'
import {prepareTint} from '../instance-colors.js'
import {Surface,art,painted,standard} from '../shore/mesh.js'
import {laminate,led,amber,cyan,pearl,nickel,basalt,marine} from './coating.js'
import {start,end,route} from './route.js'

function shipping(){
  const c=art(1024,768)
  const lines=[
    ['BLACKFIN','PORT INDIGO   /   자율 운송','#0b192c','#7ee9fc','#11ceca'],
    ['AZURE','NIGHT LINE   /   야간 급행','#21122c','#ffbb79','#ff3c63'],
    ['WAVE 24','COLD CHAIN   /   신선 수송','#111c3a','#a8c4ff','#735bff']
  ]
  lines.forEach(([name,motto,paint,ink,accent],i)=>{
    c.save();c.translate(0,256*i)
    c.fillStyle=paint;c.fillRect(0,0,1024,256)
    for(let j=13;j<991;j+=25){
      c.fillStyle='#00000020';c.fillRect(j,6,6,244)
      c.fillStyle='#ffffff20';c.fillRect(j+6,6,3,244)
    }
    c.fillStyle=accent
    c.fillRect(0,213,1024,6)
    c.fillRect(0,225,1024,14)
    c.fillRect(0,23,1024,5)
    for(let j=0;j<17;j++){
      const x=714+j*14
      c.beginPath();c.moveTo(x,37);c.lineTo(x+12,37)
      c.lineTo(x+7,47);c.lineTo(x-5,47);c.fill()
    }
    c.fillStyle=ink;c.translate(0,-5)
    if(!i){
      c.beginPath();c.moveTo(41,186);c.quadraticCurveTo(127,165,195,56)
      c.lineTo(202,55);c.lineTo(176,185);c.closePath();c.fill()
      c.fillStyle=accent;c.fillRect(40,194,172,7)
    }else if(i===1){
      for(let j=0;j<3;j++){
        c.beginPath();c.moveTo(12+j*49,184);c.lineTo(84+j*49,54)
        c.lineTo(121+j*49,54);c.lineTo(50+j*49,184);c.fill()
      }
    }else{
      c.strokeStyle=accent;c.lineWidth=17
      for(const y of [96,130,164]){
        c.beginPath();c.moveTo(31,y)
        c.bezierCurveTo(107,y-59,132,y+53,219,y-20);c.stroke()
      }
    }
    c.fillStyle=ink;c.font='italic 1000 147px Arial,sans-serif'
    c.fillText(name,253,165,697)
    c.font='bold 31px Arial,sans-serif'
    c.fillText(motto,269,202)
    c.fillStyle=accent;c.fillRect(912,175,51,26)
    c.fillStyle=paint;c.font='bold 21px Arial';c.fillText('0'+(i+1),922,196)
    c.fillStyle='#00041933'
    for(let k=0;k<52;k++)c.fillRect(0,5*k,1024,1)
    c.restore()
  })
  return painted(c)
}

function wheels(b,x){
  for(const s of [-1,1]){
    b.tube([x,.514,s*.749],[x,.514,s*1.254],.515,.515,0x19181a,11,true)
    b.tube([x,.514,s*1.253],[x,.514,s*1.271],.288,.276,0x4b5569,9,true)
    b.tube([x,.514,s*1.269],[x,.514,s*1.288],.114,.125,led(cyan,.718),6,true)
  }
}
function tractor(){
  const b=new Surface(),lacquer=new Surface(),lights=new Surface()
  b.box(1.049,.95,0,5.01,.369,2.19,basalt)
  b.box(3.477,.807,0,.33,.366,2.471,nickel)
  b.box(3.382,1.414,0,.39,.853,1.467,basalt)
  for(let i=0;i<4;i++)b.box(3.578,1.134+.182*i,0,.026,.043,1.413,marine)
  lacquer.box(2.126,1.57,0,2.682,.964,2.39)
  lacquer.box(1.394,2.774,0,1.115,1.558,2.427)
  lacquer.box(1.674,3.428,0,1.741,.403,2.311)
  // Cant the windscreen and armour from the roof to the front crash bar.
  const bend=[[3.557,1.824,1.201],[3.521,2.211,1.191],[3.077,3.033,1.164],[2.713,3.351,1.131],[2.448,3.621,1.045]]
  for(let i=1;i<bend.length;i++){
    const [x,y,z]=bend[i-1],[u,v,w]=bend[i]
    const shell=i===2||i===3?b:lacquer
    shell.quad([x,y,z],[x,y,-z],[u,v,-w],[u,v,w],shell===b?0x1f5066:undefined)
    for(const sign of [-1,1])shell.quad([1.801,y,sign*z],[x,y,sign*z],[u,v,sign*w],[1.801,v,sign*w],shell===b?0x1e4159:undefined)
  }
  for(const s of [-1,1]){
    b.tube([3.492,2.115,s*1.215],[2.976,3.087,s*1.17],.066,.078,nickel,5)
    b.tube([2.976,3.087,s*1.17],[2.482,3.556,s*1.051],.078,.061,marine,5)
    b.box(1.681,2.77,s*1.219,.226,1.306,.086,basalt)
    b.box(1.541,.908,s*1.051,.886,.533,.393,nickel)
    b.box(2.082,1.694,s*1.225,2.11,.458,.177,marine)
    b.box(2.123,1.829,s*1.322,1.913,.061,.043,led(cyan,.931))
    b.box(1.151,2.683,s*1.182,.414,1.735,.194,basalt)
    for(let i=0;i<4;i++)b.box(1.155,2.283+i*.263,s*1.287,.303,.098,.019,led(amber,.959))
    lights.box(3.483,1.513,s*.939,.082,.116,.421,pearl)
    lights.box(3.475,1.315,s*1.095,.085,.383,.078,cyan)
    lights.box(1.684,3.651,s*.962,1.369,.063,.085,cyan)
  }
  lights.box(3.601,1.522,0,.067,.053,1.581,pearl)
  b.box(2.114,3.761,0,.512,.247,1.171,basalt)
  lights.box(2.347,3.779,0,.079,.064,.935,amber)
  for(const x of [-.947,.249,2.783])wheels(b,x)
  return {b,lacquer,lights}
}
function trailer(){
  const b=new Surface(),lights=new Surface(),decals=new Surface()
  b.box(-4.629,2.652,0,11.179,2.871,2.485,0x233553)
  b.box(-5.553,1.12,0,9.388,.239,2.292,0x272529)
  b.box(-10.193,.871,0,.151,.304,2.304,0x4d4641)
  for(const s of [-1,1]){
    const z=s*1.261
    for(const k of [-1,1]){
      const a=-4.814+k*5.268
      const edge=s*1.311
      b.box(a,2.711,edge,.221,2.873,.177,marine)
      b.box(a,2.691,s*1.421,.037,1.903,.062,led(amber,1.167))
      for(const dir of [-1,1]){
        const y=2.729+dir*1.324
        b.tube([a,y-dir*.551,edge],[a-k*.59,y,edge],.081,.095,nickel,4)
        b.box(a-k*.368,y,edge,.709,.194,.161,basalt)
        lights.box(a-k*.351,y,s*1.404,.517,.091,.043,amber)
      }
    }
    b.box(-4.777,1.212,z,8.662,.072,.066,led(cyan,.719))
    b.box(-4.762,4.135,z,7.632,.126,.077,basalt)
    for(let k=0;k<6;k++)b.box(-7.775+k*1.164,4.2,z,.465,.063,.168,nickel)
    b.box(-4.62,1.324,z,11.198,.17,.069,0x5c6375)
    b.box(-4.62,4.084,z,11.198,.11,.061,0x697797)
    for(const x of [.521,-10.197])b.box(x,2.697,z,.099,2.803,.054,0x8f8e8a)
    b.box(-10.235,2.69,s*.56,.074,2.73,1.092,0x777774)
    b.box(-10.29,2.62,s*.46,.04,2.51,.068,0x3a3e3b)
    b.box(-4.744,.858,s*1.046,3.737,.531,.218,0x5a5957)
    const x0=-4.819-s*5.291,x1=-4.819+s*5.291
    decals.quad([x0,1.409,z],[x1,1.409,z],[x1,4.028,z],[x0,4.028,z])
    for(const x of [.382,-3.031,-6.4,-10.07])lights.box(x,1.31,z*1.017,.14,.078,.07,0xff9329)
    lights.box(-10.272,.939,s*.936,.084,.179,.317,0xff2722)
  }
  for(const x of [-9.243,-8.113])wheels(b,x)
  return {b,decals,lights}
}
const stamp=new T.Object3D()
function pose(u,lane,axle){
  const a=route(u,lane*2.51),b=route(u+lane*axle,lane*2.51)
  stamp.position.set(a.x,8.82,a.z)
  stamp.rotation.set(0,Math.atan2((a.z-b.z)/axle,(b.x-a.x)/axle),0)
  stamp.updateMatrix()
  return stamp.matrix
}

export function freight(ctx){
  const {parent}=ctx
  const fleet=[],limit=18
  const cab=tractor(),box=trailer()
  const lit=laminate(ctx,{roughness:.36,metalness:.52})
  const paintedMetal=standard({roughness:.212,metalness:.539,side:T.DoubleSide})
  const bulbs=new T.MeshBasicMaterial({vertexColors:true})
  const paint=[0x11a6b4,0xd73448,0x6048a6].map(c=>new T.Color(c))
  const map=shipping()
  const lettering=standard({map,roughness:.56,metalness:.13,emissiveMap:map,emissive:0xffffff})
  lettering.customProgramCacheKey=()=>'Boundary / Freight lettering'
  lettering.onBeforeCompile=s=>{
    s.vertexShader='attribute float brand;\n'+s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vMapUv.y=(2.-brand+.014+vMapUv.y*.972)/3.;
      vEmissiveMapUv=vMapUv;
    `)
  }
  function component(name,shape,material,pivot){
    const m=new T.InstancedMesh(shape.geo(),material,limit)
    m.name='Boundary / Freight '+name
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.castShadow=material===lit
    m.receiveShadow=true
    m.frustumCulled=false
    parent.add(m)
    fleet.push({m,pivot})
    return m
  }
  component('chassis',cab.b,lit,true)
  const paintwork=component('cabs',cab.lacquer,paintedMetal,true)
  prepareTint(paintwork)
  component('headlights',cab.lights,bulbs,true)
  component('trailers',box.b,lit,false)
  component('brake lamps',box.lights,bulbs,false)
  const sides=component('logos',box.decals,lettering,false)
  const bands=new T.InstancedBufferAttribute(new Float32Array(limit),1)
  sides.geometry.setAttribute('brand',bands)
  const tractors=[]
  const length=end-start+34
  for(const sign of [-1,1]){
    const n=sign===1?13:16
    for(let i=0;i<n;i++){
      const station=sign===1?432:465
      const slot=station+i*length/n+.122*Math.sin(i*4.6)*length/n
      tractors.push({sign,slot,speed:sign===1?15.83:17.57,brand:(i+(sign===1?2:0))%3})
    }
  }
  return ({time,p,dusk,rain,low})=>{
    let n=0
    const radius=low?104:172
    for(const {sign,slot,speed,brand} of tractors){
      const rel=slot+sign*time*speed-start+17
      const s=start-17+((rel%length)+length)%length
      if(s<start-10||s>end+10)continue
      const {x,z}=route(s)
      if((p.x-x)**2+(p.z-z)**2>radius*radius)continue
      if(n===limit)break
      for(const cab of [true,false]){
        const matrix=pose(s,sign,cab?2.78:-8.69)
        for(const {m,pivot} of fleet)if(pivot===cab)m.setMatrixAt(n,matrix)
      }
      paintwork.setColorAt(n,paint[brand])
      bands.setX(n,brand)
      n++
    }
    for(const {m} of fleet){
      m.count=n
      m.visible=n>0
      if(n)m.instanceMatrix.needsUpdate=true
    }
    if(n){
      bands.needsUpdate=true
      paintwork.instanceColor.needsUpdate=true
    }
    bulbs.color.setScalar(.55+3.33*dusk+.95*rain)
    lettering.emissiveIntensity=.829+.687*dusk
  }
}
