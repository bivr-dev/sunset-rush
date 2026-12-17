import * as T from 'three'
import {clamp} from '../../world.js'
import {sun,pink,ice,marker} from '../../places/studio.js'
import {booth,grill,rest,mast,radioBoard,channels,bits} from '../../island/state.js'
import {broadcast} from '../../island/studio.js'
import {tuners} from '../../island/tuner.js'
import {Surface,standard} from './mesh.js'
import {shorelineSigns,fittings} from './nautical.js'
import {weathered} from './patina.js'
import {bulbs} from './bulbs.js'
import {Fabrication,plating} from './metal.js'

const ivory=0xccdcff,teal=0x1685be,rose=0xae3839,copper=0xaa876a,steel=0x40567c,cedar=0x243960

function planking(root,maps){
  const b=new Surface(),timber=new Surface(),hardware=new Surface(),poles=[]
  const path=(a,c,w)=>{
    const dx=c.x-a.x,dz=c.z-a.z
    const n=Math.ceil(Math.hypot(dx,dz)/.48),theta=-Math.atan2(dz,dx)
    for(let i=1;i<n;i++){
      const x=a.x+dx*i/n,z=a.z+dz*i/n
      const yaw=theta+.048*Math.sin(3.45*i)
      b.box(x,.236,z,.341,.024,w+.066*Math.cos(i*2.3),i%3===1?0x496783:0x375377,yaw)
      for(const k of [-1,1])hardware.box(x+Math.sin(yaw)*k*w*.41,.249,z+Math.cos(yaw)*k*w*.41,.031,.009,.031,steel)
    }
  }
  const split={x:169.31,z:331.38},arc={x:175,z:334.11}
  path({x:165.2,z:327.3},split,1.08)
  path(split,arc,1.08)
  path(arc,{x:booth.x,z:booth.z-2.5},1.08)
  const circuit=channels.flatMap(o=>[o.tape,o.dish])
  const points=[split,...circuit.map(p=>({x:177+(p.x-177)*.85,z:341+(p.z-341)*.85}))]
  for(let i=1;i<points.length;i++)path(points[i-1],points[i],.579)
  for(const [x,z] of [[166.95,327.56],[170.08,330.41],[173.31,332.3],[171.47,345.8],[183.21,349],[187.18,334.5]]){
    b.tube([x,.222,z],[x,1.338,z],.105,.092,cedar,8)
    b.tube([x,.257,z],[x,.412,z],.128,.128,steel,8,true)
    b.tube([x,1.319,z],[x,1.597,z],.13,.133,0xffd599,8,true)
    b.tube([x,1.591,z],[x,1.748,z],.216,.047,teal,8,true)
    poles.push([[x,1.466,z],0xffa368])
  }
  const x=booth.x,z=booth.z
  timber.quad([x-4.149,.297,z-2.078],[x-4.149,.297,z+3.766],[x+4.157,.297,z+3.766],[x+4.157,.297,z-2.078],
    0xa3bce4,[0,0,2,4.5])
  timber.attach(root,standard({map:maps.plankMap,normalMap:maps.plankN,roughness:.423,metalness:.298}),'broadcast deck',false).receiveShadow=true
  b.attach(root,weathered(maps.concrete,.374,{roughness:.738}),'radio paths')
  hardware.attach(root,standard({roughness:.379,metalness:.319}),'deck pins')
  return bulbs(root,poles,1.377,false)
}

function mastDetail(root,tools,state){
  const b=new Fabrication(),{x,z}=mast
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3,ux=Math.cos(a),uz=Math.sin(a)
    const at=(r,y)=>[x+r*ux,y,z+r*uz]
    b.tube(at(1.799,.643),at(.451,21.309),.023,.019,steel,5)
    for(let j=1;j<4;j++)b.tube(at(.442+j*.183,21.381-j*3.232),at(.453+j*.183,21.22-j*3.232),.061,.064,ivory,7)
    const anchor=at(2.416,7.051)
    b.tube(at(1.233,5.816),anchor,.33,.158,'alloy',6)
    b.strut(anchor,at(1.238,19.067),.84,.293,.261,.261,'steel')
    b.tube(at(2.631,7.219),at(1.486,18.786),.066,.043,'lamp',6)
    for(const h of [7.12,13.12,19.19]){
      const r=2.47-(h-7.12)*.091
      b.tube(at(.22,h),at(r,h),.173,.137,'composite',6)
      b.tube(at(r,h),at(r+.247,h),.293,.19,'copper',8,true)
    }
    const foot=at(1.526,.826)
    b.tube([foot[0],.688,foot[2]],foot,.243,.197,steel,8,true)
    for(const y of [6.97,13.015,19.083]){
      const r=2.17-y*.063
      const p=at(r,y)
      b.tube(p,at(r,y+.898),.036,.042,copper,5)
      const c=a+Math.PI*2/3
      b.tube(at(r,y+.892),[x+r*Math.cos(c),y+.892,z+r*Math.sin(c)],.037,.034,copper,5)
    }
  }
  b.box(x,1.265,z+.768,.917,1.019,.517,steel)
  b.box(x,1.278,z+1.029,.749,.809,.044,0x9c9f8f)
  b.box(x+.24,1.398,z+1.069,.171,.331,.045,rose)
  for(let i=0;i<7;i++)b.box(x-.137,1.029+i*.081,z+1.073,.266,.027,.043,steel)
  const shell=plating()
  b.attach(root,shell,'radio mast hardware')
  const rotor=new Fabrication()
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3
    const at=(r,y,theta=0)=>[r*Math.cos(a+theta),y,r*Math.sin(a+theta)]
    rotor.tube(at(.181,0),at(2.218,.021),.143,.105,'alloy',6)
    rotor.tube(at(1.806,.021),at(2.156,1.098,.39),.101,.085,'steel',5)
    rotor.grid(6,9,(u,v)=>at(2.312+.47*v+.211*Math.sin(u*3.14159),.17+v*(3.27-u*1.429),u*.813+v*.151),'visor')
    rotor.grid(6,1,(u,v)=>at(2.281+.047*v,.081+v*.079,u*.836),'coil')
    rotor.tube(at(2.331,.168),at(2.782,3.442,.15),.096,.049,'ceramic',5)
    rotor.tube(at(2.771,3.422,.15),at(2.793,3.578,.16),.097,.076,'rose',6,true)
  }
  const relay=rotor.attach(root,shell,'tri-band relay',false)
  relay.position.set(x,21.137,z)
  tools.animate((time,dusk)=>{
    shell.userData.weather({time,dusk})
    if(state.online)relay.rotation.y=time*.468
  })
}

function landing(root,maps){
  const b=new Surface(),sign=new Surface(),{x,z}=radioBoard
  for(const k of [-1,1]){
    const u=x+k*1.21
    b.box(u,1.43,z,.167,2.462,.167,cedar)
    b.box(u,2.622,z,.22,.13,.213,ivory)
    for(const y of [.636,.735,.828])b.box(u,y,z,.188,.063,.188,copper)
    const p=z+.106*k
    sign.quad([x-1.362*k,1.23,p],[x+1.362*k,1.23,p],[x+1.362*k,2.31,p],[x-1.362*k,2.31,p])
  }
  b.box(x,1.792,z,2.82,1.28,.186,steel)
  for(let i=0;i<3;i++)b.box(x+(i-1)*.819,1.217,z,.777,.174,.231,channels[i].color)
  b.attach(root,weathered(maps.concrete,.428,{metalness:.264,roughness:.573}),'radio board')
  sign.attach(root,shorelineSigns('RADIO ISLE','라디오 섬  ·  A B C'),'radio station',false)
}

function soundShell(group,tools,state){
  const {x,z}=booth
  const shell=plating(),b=new Fabrication(),pulse=new Fabrication()
  for(const s of [-1,1]){
    const side=x+4.129*s
    for(const k of [-1,1]){
      const p=z+.92+k*2.507
      b.strut([x+3.913*s,.39,p],[side+1.03*s,4.037,p],.327,.355,.22,.261,'alloy')
      b.strut([x+4.076*s,.426,p],[side+1.151*s,4.063,p],.099,.189,.097,.118,'lamp')
      b.panel(side+1.035*s,4.089,p,1.07,.318,1.59,'steel',.183)
      b.panel(side+1.035*s,4.302,p,1.09,.089,1.614,k===1?'rose':'coil',.183)
      b.panel(side+1.035*s,4.423,p,.881,.161,1.464,'ceramic',.124)
      const v=z+.92+k*3.159
      b.box(x+s*3.207,4.137,v,1.584,.49,.199,'composite')
      for(let i=0;i<9;i++){
        const h=.147+.245*Math.sin(i*1.72)**2
        pulse.box(x+s*(2.563+i*.153),4.137,v+k*.124,.091,h,.093,i%3===0?'rose':'coil')
      }
      b.strut([side,4.037,v],[side,4.838,z+.921],.179,.143,.251,.216,'ceramic')
      b.strut([side,4.842,z+.933],[side+s*.983,4.416,p],.277,.237,.196,.196,'steel')
    }
  }
  b.panel(x,4.788,z+.92,9.099,.142,.431,'steel',.166)
  b.panel(x,4.893,z+.92,8.973,.093,.279,'coil',.141)
  b.attach(group,shell,'broadcast shell')
  const meter=pulse.attach(group,shell,'broadcast meter',false)
  tools.animate((time,dusk)=>{
    meter.visible=state.online
    shell.userData.weather({time,dusk})
  })
}

function cover(p,camera,o,r,base){
  if(!p.onFoot||Math.abs(p.x-o.x)>10||Math.abs(p.z-o.z)>10)return 1
  const dx=camera.x-p.x,dz=camera.z-p.z
  const u=clamp(((o.x-p.x)*dx+(o.z-p.z)*dz)/(dx*dx+dz*dz||1))
  if(u<.12||1.2+(camera.y-1.2)*u<base-.51)return 1
  return .14+.86*clamp((Math.hypot(p.x+u*dx-o.x,p.z+u*dz-o.z)-r)/.54)
}

export function broadcastPoint(root,maps,game){
  const state=game.career.save.island??{online:false,owned:false,tapes:0,locked:0,dials:[0,0,0]}
  const main=fittings(root,maps),nodes=[]
  const pathLamps=planking(root,maps)
  const piece=(o,r,build,max=106,base=0)=>{
    const group=new T.Group()
    root.add(group)
    const tools=fittings(group,maps,Math.floor((o.x*1931+o.z)*100))
    build(tools,o)
    if(o===mast)mastDetail(group,tools,state)
    if(o.x===booth.x&&base>3)soundShell(group,tools,state)
    tools.flush()
    const mats=new Set()
    group.traverse(m=>{
      if(m.isMesh&&m.material&&!m.material.transparent)mats.add(m.material)
    })
    nodes.push({o,r,group,tools,max,base,mats,alpha:1})
  }
  piece(radioBoard,1.54,s=>landing(s.scene,maps))
  broadcast(main,piece,state)
  tuners(main,piece,state)
  const ring=(x,z,c,show,y=.269)=>{
    const m=marker(root,x,z,.784,c,y)
    main.animate(t=>{
      const d=Math.hypot(game.p.x-x,game.p.z-z)
      m.group.visible=d<41&&!game.life.clean&&!game.life.postcards?.shooting&&show()
      if(m.group.visible)m.tick(t,d<2.42)
    })
  }
  ring(163.46,326.62,sun,()=>!state.online)
  ring(booth.x,booth.z-1.58,pink,()=>true,.319)
  ring(grill.x,grill.z-1.426,sun,()=>state.owned)
  ring(rest.x,rest.z-1.391,ice,()=>state.owned)
  channels.forEach(({tape,dish,color},i)=>{
    const k=i===2?-1:1
    ring(tape.x+k*.94,tape.z-.929,color,()=>!(state.tapes&bits(i)))
    ring(dish.x+k*1.48,dish.z-.68,color,()=>(state.tapes&bits(i))&&!(state.locked&bits(i)))
  })
  main.flush()
  return (frame,d,camera)=>{
    const {time,dusk,p}=frame
    main.tick(time,dusk)
    pathLamps(time,dusk)
    for(const entry of nodes){
      const {group,tools,mats,o,r,max,base}=entry
      group.visible=d<max
      if(!group.visible)continue
      tools.tick(time,dusk)
      const a=game.life.postcards?.shooting?1:cover(p,camera.position,o,r,base)
      if(a===entry.alpha)continue
      for(const mat of mats){
        mat.opacity=a
        if((a<1)!==mat.transparent)mat.needsUpdate=true
        mat.transparent=a<1
        mat.depthWrite=a===1
      }
      entry.alpha=a
    }
  }
}
