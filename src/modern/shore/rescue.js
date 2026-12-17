import * as T from 'three'
import {TAU} from '../../world.js'
import {Surface,art,painted,standard,instancePool} from './mesh.js'
import {shade,softShadow} from './fabric.js'
import {Fabrication,plating} from './metal.js'
import {bulbs} from './bulbs.js'

const red=0xf45128,glass='glass',ivory=0xf3faff,cream='ceramic'
const posts=[-330,-197,-72,104,197,316]

function stationLabel(){
  const c=art(768,176)
  c.fillStyle='#0a1029';c.fillRect(0,0,768,176)
  c.fillStyle='#ff5225';c.fillRect(8,8,154,160)
  c.fillStyle='#fff6dd';c.fillRect(27,63,116,43);c.fillRect(64,27,43,116)
  c.fillStyle='#ffeee5';c.font='italic 900 83px "Arial Black",sans-serif'
  c.fillText('LIFEGUARD',192,93,541)
  c.font='bold 28px sans-serif';c.fillStyle='#63faff'
  c.fillText('A Z U R E   /   R E S C U E',198,146,439)
  c.fillStyle='#ff9349'
  for(let i=0;i<6;i++)c.fillRect(623+i*17,123,9,24)
  return new T.MeshBasicMaterial({map:painted(c)})
}

function buoy(b,x,y,z){
  b.grid(24,6,(u,v)=>{
    const a=u*TAU,t=v*TAU,r=.356+.085*Math.cos(t)
    return [x+r*Math.cos(a),y+r*Math.sin(a),z+.085*Math.sin(t)]
  },(u,v,i)=>i%6>3?ivory:0xdc4b26)
}

function station(near){
  const b=new Fabrication()
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const post=(x,y,z)=>[s*x,y,k*z]
      b.strut(post(1.72,.037,1.74),post(1.312,2.327,1.23),.382,.341,.459,.41,'steel')
      b.strut(post(1.507,.313,1.593),post(.115,1.891,.243),.263,.208,.283,.239,'alloy')
      b.box(s*1.72,.193,k*1.74,.536,.381,.486,'rubber')
      b.box(s*1.72,.406,k*1.74,.519,.058,.468,'taxi')
      b.strut(post(1.704,.416,1.866),post(1.301,2.039,1.547),.159,.159,.176,.112,'ceramic')
      if(near)for(let i=0;i<5;i++)
        b.box(s*(1.686-.04*i),.589+i*.154,k*(1.911-.036*i),.192,.052,.077,i===0?'safety':'composite')
    }
    b.box(s*1.494,2.052,0,.364,.314,4.715,'alloy')
  }
  b.panel(0,2.273,0,4.973,.391,5.373,'composite',.539)
  b.panel(0,2.492,0,5.013,.117,5.418,'safety',.532)
  b.panel(-.35,3.172,0,3.521,1.401,4.421,'ceramic',.508,.103)
  b.panel(-.35,3.902,0,3.685,.243,4.622,'steel',.514)
  b.panel(-.35,4.495,0,3.716,1.023,4.621,'visor',.547,.11)
  b.panel(-.252,5.011,0,4.301,.136,5.127,'coil',.616)
  b.panel(-.252,5.171,0,4.419,.209,5.237,'alloy',.703)
  b.panel(-.252,5.421,0,4.296,.345,4.88,'ceramic',.762,.094)
  b.panel(-.252,5.612,0,3.893,.09,4.135,'safety',.8)
  b.box(-2.125,3.195,0,.104,.874,3.387,'rubber')
  for(const k of [-1,1]){
    const z=k*2.326
    b.strut([-1.584,3.871,z],[-1.317,5.027,z],.161,.141,.121,.121,'steel')
    b.strut([.717,3.881,z],[1.061,5.017,z],.139,.159,.109,.118,'alloy')
    b.box(2.269,3.011,k*2.159,.147,1.222,.139,'steel')
    b.box(1.857,3.626,k*2.159,.994,.096,.117,'alloy')
    b.box(-2.108,3.175,k*1.657,.193,1.223,.083,'safety')
    b.box(-2.132,4.465,k*1.074,.203,.984,.071,'alloy')
    b.box(.139,5.798,k*1.246,1.897,.372,.791,'composite')
    b.box(.139,5.996,k*1.246,1.703,.104,.638,'alloy')
    b.box(-.75,5.812,k*1.246,.201,.139,.574,k===1?'taxi':'coil')
    if(near)for(let i=0;i<8;i++)b.box(.873-.223*i,6.052,k*1.246,.079,.033,.592,'rubber')
  }
  b.box(2.269,3.608,0,.134,.09,4.372,'ceramic')
  b.box(2.269,3.476,0,.097,.047,4.31,'coil')
  b.tube([0,5.63,0],[0,8.03,0],.061,.041,'steel',7)
  b.tube([0,5.475,0],[0,5.983,0],.261,.191,'alloy',8,true)
  b.tube([0,7.983,0],[0,8.164,0],.093,.064,'taxi',7,true)
  for(let j=0;j<9;j++){
    b.box(-.862,2.347-j*.261,2.764+j*.318,1.239,.141,.364,'steel')
    if(near)b.box(-.862,2.389-j*.261,2.916+j*.318,1.216,.058,.063,j%3?'sill':'lamp')
  }
  for(const k of [-1,1]){
    const x=-.862+k*.559
    b.tube([x,2.253,2.62],[x,-.097,5.352],.097,.091,'composite',5)
    b.tube([x,3.37,2.62],[x,1.074,5.372],.057,.051,'safety',6,true)
    if(near)for(let j=0;j<3;j++)b.box(x,2.74-j*1.027,2.726+j*1.269,.097,1.239,.097,'alloy')
  }
  b.box(-.89,3.67,2.299,1.209,2.576,.107,'steel')
  b.box(-.89,3.669,2.371,1.057,2.227,.066,'alloy')
  b.box(-.89,4.199,2.429,.827,.878,.063,'glass')
  if(near){
    b.box(2.27,3.04,0,.067,.063,4.39,'alloy')
    for(let j=-2;j<=2;j++)b.box(2.284,2.973,j*.795,.048,1.2,.049,'steel')
    b.box(-.89,3.164,2.423,.826,.901,.031,'composite')
    b.box(-.533,3.45,2.451,.061,.083,.078,'taxi')
    b.box(.447,3.131,2.234,.205,.964,.084,'steel')
    buoy(b,.447,3.128,2.326)
    b.box(1.906,2.778,-1.69,.48,.48,.362,'safety')
    b.box(1.906,3.029,-1.69,.501,.074,.417,'ceramic')
    b.tube([-.7,5.699,-.739],[-.7,7.04,-.739],.042,.037,'alloy',5)
    for(let j=0;j<3;j++)b.tube([-1.7+j*.235,6.55+j*.169,-.739],[.3-j*.235,6.55+j*.169,-.739],.031,.032,'ceramic',5)
    b.ellipsoid(-.7,5.694,-.739,.221,.173,.221,'alloy')
  }
  return b.geo()
}

function rescueFlags(parent){
  const b=new Surface()
  for(const z of posts)b.grid(15,2,(u,v)=>[40+u*.33,7.18+v*.747+.114*u,z+u*1.61],(u,v)=>v>.74?red:0xeeb549)
  const material=standard({side:T.DoubleSide})
  const phase={value:0}
  material.customProgramCacheKey=()=>'shore/rescueflags'
  material.onBeforeCompile=shader=>{
    shader.uniforms.coastalGust=phase
    shader.vertexShader='uniform float coastalGust;\n'+shader.vertexShader.replace('#include <begin_vertex>',String.raw`
      #include <begin_vertex>
      float wave=coastalGust-uv.x*8.7+position.z*.39;
      transformed.x+=uv.x*(sin(wave)*.239+sin(wave*1.73+uv.y*1.4)*.034);
      transformed.y+=uv.x*(cos(wave*.49)*.116-.127);
    `)
  }
  const mesh=b.attach(parent,material,'signal flags',false)
  return (time,visible)=>{phase.value=time*4.71;mesh.visible=visible}
}

export function lifesavers(root){
  const objects=posts.map((z,id)=>({id,z,matrix:new T.Matrix4().makeTranslation(40,.03,z)}))
  const sign=new Surface(),mask=new Surface()
  sign.quad([-2.19,2.775,-1.666],[-2.19,2.775,1.666],[-2.19,3.556,1.666],[-2.19,3.556,-1.666])
  shade(mask,0,0,8.25,8.41,.012)
  for(const k of [-1,1])for(const s of [-1,1])shade(mask,1.72*k,1.74*s,1.09,1.11,.012)
  const material=plating()
  const pulse=bulbs(root,posts.map(z=>[[40,8.182,z],0xff813e]),1.72,true)
  const a=instancePool(root,station(true),material,'lifesavers',posts.length,true)
  const b=instancePool(root,station(false),material,'lifesavers distant',posts.length,false)
  const decals=instancePool(root,sign.geo(),stationLabel(),'patrol signs',posts.length,false)
  const occlusion=instancePool(root,mask.geo(),softShadow(),'patrol shade',posts.length,false)
  const flags=rescueFlags(root)
  const near=[],far=[]
  return (camera,frame)=>{
    const {time,low}=frame
    const {x,z}=camera.position
    material.userData.weather(frame)
    pulse(time,frame.dusk)
    near.length=0;far.length=0
    for(const o of objects){
      const d=(x-40)**2+(z-o.z)**2
      if(d<(low?37:78)**2)near.push(o)
      else if(d<(low?149:288)**2)far.push(o)
    }
    a.set(near);b.set(far)
    decals.set(near);occlusion.set(near)
    flags(time,!!(near.length+far.length))
  }
}

function seaBeam(){
  const mesh=new Surface()
  mesh.grid(12,7,(u,v)=>{
    const a=u*TAU,r=.59+v*2.72
    return [2+v*58,r*Math.cos(a),r*Math.sin(a)]
  },(u,v)=>[.88*(1-v)**2,.726*(1-v)**2,.411*(1-v)**2])
  return new T.Mesh(mesh.geo(),new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false
  }))
}

export function lighthouse(root){
  const tower=new T.Group()
  tower.position.set(42,.035,370)
  tower.name='shore/lighthouse'
  root.add(tower)
  const b=new Fabrication(),shine=new Surface(),thin=new Surface()
  const edge='composite'
  const level=(y,h,r,q,c)=>b.tube([0,y,0],[0,y+h,0],r,q,c,36,true)
  level(0,.69,5.8,5.49,'steel')
  level(.69,.129,5.478,5.388,'coil')
  level(.814,.84,5.381,4.061,'alloy')
  level(1.64,.183,4.094,4.068,edge)
  for(let j=0;j<8;j++){
    const a=TAU*j/8+.389
    const post=(r,y,t=0)=>[Math.sin(a+t)*r,y,Math.cos(a+t)*r]
    b.strut(post(5.086,.917),post(3.924,6.123),.892,1.029,.632,.371,'steel')
    b.strut(post(5.361,.933),post(4.053,5.631),.31,.442,.242,.379,'ceramic')
    b.tube(post(5.502,.832),post(4.248,5.613),.086,.049,'pool',6)
    b.tube(post(4.141,5.484),post(2.456,22.671,.287),.219,.128,'alloy',7)
    b.tube(post(4.337,5.516),post(2.562,22.68,.287),.057,.038,j%2?'indigo':'lamp',6)
    b.tube(post(2.378,21.261),post(4.353,23.356),.124,.072,'steel',6)
    b.tube(post(4.353,23.356),post(3.314,23.519),.11,.11,'ceramic',6)
  }
  b.box(-4.131,1.79,0,.512,3.146,1.959,'rubber')
  b.box(-4.435,1.62,0,.115,2.971,1.739,'alloy')
  b.box(-4.491,1.62,0,.079,2.781,.093,'composite')
  b.panel(-4.512,3.147,0,1.881,.194,2.752,'ceramic',.38)
  b.box(-5.347,3.041,0,.081,.112,2.036,'coil')
  level(9.217,.363,3.651,3.896,'alloy')
  level(9.582,.127,3.897,3.861,'taxi')
  level(9.71,.359,3.861,3.732,'composite')
  level(18.139,.327,3.086,3.642,'steel')
  level(18.469,.198,3.641,3.621,'coil')
  level(18.667,.264,3.621,3.13,'alloy')
  for(let j=0;j<6;j++){
    const bot=1.772+j*3.5,base=3.85-j*.27
    const col=j%2?'anode':'ceramic'
    b.grid(42,2,(u,v)=>{
      const r=base-v*.27,a=-TAU*u
      return [Math.cos(a)*r,bot+3.5*v,Math.sin(a)*r]
    },col)
    level(bot+.159,.098,base+.043,base+.037,j%2?'alloy':'steel')
    const a=-Math.PI/2+(j%2?.718:0)
    const x=Math.sin(a)*(base-.104),z=Math.cos(a)*(base-.104),h=bot+1.55
    b.box(x,h,z,1.03,1.694,.31,cream,a)
    b.box(x+.114*Math.sin(a),h,z+.114*Math.cos(a),.76,1.355,.116,glass,a)
    b.box(x+.198*Math.sin(a),h,z+.198*Math.cos(a),.047,1.34,.037,ivory,a)
    b.box(x+.198*Math.sin(a),h,z+.198*Math.cos(a),.755,.047,.037,ivory,a)
    b.box(x,h-.817,z,1.11,.118,.46,edge,a)
  }
  level(22.561,.383,2.35,3.24,0x657178)
  level(22.94,.529,3.36,3.36,edge)
  level(23.464,.16,3.44,3.43,cream)
  level(23.6,.467,1.94,1.923,edge)
  level(26.86,.242,2.214,2.286,edge)
  level(27.068,.113,2.534,2.527,'lamp')
  level(27.178,.218,2.648,2.22,'alloy')
  level(27.362,.731,2.229,.741,'ceramic')
  level(28.088,.243,.747,.749,'taxi')
  level(28.331,.49,.699,.347,'steel')
  level(28.823,.202,.366,.29,edge)
  b.ellipsoid(0,29.075,0,.24,.34,.24,0xd69945,12,9)
  b.tube([0,29,0],[0,30.23,0],.052,.024,edge,6)
  for(let j=0;j<28;j++){
    const a=j*TAU/28,c=(j+1)*TAU/28
    const p=(angle,r,y)=>[Math.cos(angle)*r,y,Math.sin(angle)*r]
    if(j%2===0){
      b.tube(p(a,1.907,23.93),p(a,1.907,26.936),.073,.074,edge,6)
      b.tube(p(a,1.901,26.74),p(a,.273,28.55),.039,.039,0xb84736,5)
      thin.quad(p(a,1.84,24.03),p(a,1.84,26.87),p(a+TAU/14,1.84,26.87),p(a+TAU/14,1.84,24.03),0x9bc7d7)
    }
    b.tube(p(a,3.24,23.63),p(a,3.24,24.79),.046,.049,edge,5)
    for(const y of [24.037,24.772])b.tube(p(a,3.24,y),p(c,3.24,y),.045,.045,edge,5)
    b.tube(p(a,1.888,25.53),p(c,1.888,25.53),.028,.028,edge,4)
  }
  b.tube([0,24,0],[0,26.87,0],.218,.217,0xcb8d46,8)
  for(let j=0;j<9;j++){
    const r=.858+Math.sin(Math.PI*j/8)*.179
    shine.tube([0,24.412+j*.24,0],[0,24.626+j*.24,0],r,r-.04,0xffcb74,24)
  }
  const shell=plating()
  b.attach(tower,shell,'breakwater light')
  const scanner=new Fabrication()
  for(let j=0;j<3;j++){
    const a=j*TAU/3
    const pos=(h,r,t=0)=>[r*Math.cos(a+t),h,r*Math.sin(a+t)]
    scanner.tube(pos(0,.357),pos(.039,1.479),.146,.108,'steel',7)
    scanner.tube(pos(.033,1.433),pos(.587,2.09,.461),.109,.133,j?'ceramic':'safety',6)
    scanner.tube(pos(.574,2.09,.461),pos(.574,2.09,.59),.121,.122,'lamp',6,true)
  }
  const sweep=scanner.attach(tower,shell,'beacon telemetry',false)
  sweep.position.y=28.552
  const flashes=bulbs(tower,[[[0,25.57,0],0xffbd55],[[0,30.23,0],0xff813d]],4.184,true)
  thin.attach(tower,standard({roughness:.165,metalness:.5,transparent:true,depthWrite:false,opacity:.42}),'lamp glass',false)
  const lamp=new T.MeshBasicMaterial({vertexColors:true})
  shine.attach(tower,lamp,'fresnel lens',false)
  const beam=seaBeam()
  beam.position.y=25.52
  tower.add(beam)
  return (camera,frame)=>{
    const {time,dusk,rain}=frame
    const {x,z}=camera.position
    tower.visible=(x-42)**2+(z-370)**2<377**2
    if(!tower.visible)return
    shell.userData.weather(frame)
    flashes(time,dusk)
    sweep.rotation.y=time*.722
    lamp.color.setScalar(.936+dusk*3.47)
    beam.visible=dusk>.08
    beam.rotation.y=time*.722
    beam.material.opacity=(.079+(rain||0)*.068)*dusk
  }
}
