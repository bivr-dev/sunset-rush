import * as T from 'three'
import {glowMap} from '../../art.js'
import {plaque} from './suite.js'

const dark=0x141a29,steel=0x798daf,safety=0xff872e,teal=0x35f6ff
function target(s,source){
  const disc=new T.Group(),sled=new T.Group(),guide=new T.Group()
  s.root.add(disc,sled,guide)
  const support=s.own(new T.MeshStandardMaterial({color:steel,metalness:.717,roughness:.461}))
  const plate=s.own(new T.MeshStandardMaterial({color:dark,metalness:.533,roughness:.346}))
  const bulb=s.own(new T.MeshBasicMaterial({color:teal}))
  const stem=s.own(new T.BoxGeometry())
  function part(g,x,y,z,w,h,d,m){
    const mesh=new T.Mesh(stem,m)
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    mesh.castShadow=mesh.receiveShadow=true
    g.add(mesh)
  }
  part(guide,0,.073,0,15.729,.141,.336,plate)
  part(guide,0,.13,0,15.497,.053,.176,support)
  part(guide,0,.104,.16,15.369,.047,.048,bulb)
  part(sled,0,.219,-.077,1.136,.221,.537,plate)
  part(sled,0,.656,-.139,.176,.861,.174,support)
  part(sled,0,.198,.181,.769,.052,.074,bulb)
  const face=s.canvas(422,422,(c,w)=>{
    const r=w*.5
    c.translate(r,r)
    const colors=['#05132c','#1eefff','#630729','#fff6d2','#ed2348','#ffbd45','#111423']
    for(const [i,k] of [1,.953,.881,.672,.487,.278,.12].entries()){
      c.beginPath();c.arc(0,0,k*r,0,Math.PI*2)
      c.fillStyle=colors[i];c.fill()
      c.lineWidth=1.56;c.strokeStyle='#171a1c';c.stroke()
    }
    for(let i=0;i<4;i++){
      c.fillStyle='#1e1717'
      c.fillRect(-1,29,2,148)
      for(let k=0;k<14;k++)c.fillRect(-3,35+k*10,6,1)
      c.rotate(Math.PI*.5)
    }
    c.fillStyle='#f1d7a9'
    c.font='bold 21px monospace';c.textAlign='center';c.fillText('10',0,8)
  })
  const board=new T.Mesh(s.own(new T.CylinderGeometry(1.07,1.07,.135,64).rotateX(Math.PI*.5)),plate)
  board.castShadow=true
  const sheet=s.own(new T.MeshStandardMaterial({map:face,roughness:.75,emissiveMap:face,emissive:0x858585}))
  const front=new T.Mesh(s.own(new T.CircleGeometry(1.063,64)),sheet)
  front.position.z=.075
  disc.add(board,front)
  s.animate(()=>{
    const ref=source.disc
    disc.visible=guide.visible=sled.visible=ref.visible
    if(!ref.visible)return
    guide.position.copy(source.rail.position)
    sled.position.copy(source.sled.position)
    disc.position.copy(ref.position)
    disc.quaternion.copy(ref.quaternion)
    disc.scale.copy(ref.scale)
    sheet.color.copy(ref.material.color)
    sheet.emissiveIntensity=.64+Math.max(0,sheet.color.g-1)
  })
}

function barrier(s,divider,cover){
  const g=new T.Group()
  const plate=s.own(new T.MeshStandardMaterial({color:0x464548,roughness:.667,metalness:.438}))
  const strip=s.own(new T.MeshBasicMaterial({color:0xf4a52e}))
  const rubber=s.own(new T.MeshStandardMaterial({color:0x1e1e25,roughness:.94}))
  const body=s.own(new T.BoxGeometry())
  const {x,z,w,h,d}=divider
  function add(u,y,v,width,height,depth,m,angle=0){
    const mesh=new T.Mesh(body,m)
    mesh.position.set(u,y,v)
    mesh.rotation.z=angle
    mesh.scale.set(width,height,depth)
    mesh.castShadow=mesh.receiveShadow=true
    g.add(mesh)
  }
  add(0,h*.5,0,w,h,d,plate)
  add(0,h*.5,d*.5,w-.17,h-.173,.123,rubber)
  for(const dir of [-1,1]){
    add((w*.5-.073)*dir,h*.5,0,.118,h+.04,d+.081,strip)
    for(let i=0;i<5;i++)add((w*.5-.147)*dir,.307+i*.481,d*.5+.083,.173,.167,.087,plate)
    for(const y of [.433,1.264,2.075])for(const a of [-1,1]){
      add(.87*dir,y+.113*a,d*.5+.092,.48,.121,.091,strip,dir*a*.567)
    }
  }
  g.position.set(x,0,z)
  s.root.add(g)
  s.animate(()=>{g.visible=cover.visible})
}

export function shootingHall(s,room,divider,cover,discs){
  const {slab,box,beam}=s
  const shade=s.own(new T.MeshBasicMaterial({
    map:s.own(glowMap()),color:0x1c1311,transparent:true,depthWrite:false,opacity:.991
  }))
  const shadow=new T.Mesh(s.own(new T.PlaneGeometry(2.46,1.613).rotateX(-Math.PI/2)),shade)
  s.root.add(shadow)
  s.animate((_,arena)=>shadow.position.set(arena.p.x,.054,arena.p.z))
  slab(0,-.121,-18,20,.121,56,0x4e5871,'plate')
  slab(0,7.287,-18,20,.432,56,0x2c3040,'plate')
  for(const side of [-1,1]){
    slab(9.85*side,0,-18,.371,7.378,56,0x324065,'plate')
    slab(8.996*side,4.89,-18,.234,.143,56,safety,'metal')
    slab(8.876*side,.661,-18,.233,.074,56,teal,'lamp')
    slab(7.758*side,.006,-18,.072,.012,56,safety,'satin')
    beam([8.31*side,5.821,6.829],[8.31*side,5.821,-45.867],.111,.111,0x984232,16,'metal')
    beam([7.916*side,5.821,6.829],[7.916*side,5.821,-45.867],.08,.08,steel,12,'metal')
    for(let k=0;k<73;k++){
      const z=6.586-.701*k
      box(9.327*side,.958,z,.361,3.814,.648,k%2?0x202538:0x2f3642,0,'fabric')
    }
    slab(5.979*side,0,-.257,.427,.838,5.582,dark,'metal')
    slab(5.979*side,.821,-.257,.498,.106,5.61,safety,'metal')
    slab(3*side,.007,-.134,5.76,.012,4.267,0x4d5152,'rubber')
    slab(5.428*side,.021,-.136,.066,.011,3.99,paperWhite,'satin')
    for(let i=0;i<11;i++)slab(5.002*side,.026,-1.987+i*.364,.341,.012,.081,steel,'metal')
    for(const j of [0,1,2])beam([side*(3.213+.223*j),6.886,7.47],[side*(3.213+.223*j),6.886,-45.441],.049,.049,steel,8,'metal')
  }
  for(let j=0;j<11;j++){
    const z=5-j*5
    slab(0,6.527,z,20,.517,.396,0x46474a,'metal')
    for(const side of [-1,1]){
      const x=side*8.77
      slab(x,.186,z,1.191,6.418,.552,0x405375,'plate')
      box(x,.051,z,1.346,1.257,.663,dark,0,'metal')
      const tint=j%2?teal:0xff4369
      slab(x,2.476,z+.294,.153,1.527,.143,tint,'led')
      for(let i=0;i<3;i++)slab(x,4.189+i*.173,z+.291,.345,.087,.061,tint,'led')
      beam([side*8.721,4.495,z+.281],[side*6.482,6.448,z+.269],.051,.051,tint,8,'led')
      slab(side*8.511,.186,z,.048,.101,4.8,tint,'lamp')
      beam([side*8.724,4.63,z],[side*6.483,6.558,z],.217,.214,steel,10,'metal')
      slab(side*4.521,6.293,z,5.46,.245,.721,dark,'metal')
      slab(side*4.521,6.245,z+.144,5.163,.069,.414,0xffe4bb,'led')
      s.glow(side*4.52,6.114,z+.22,tint,4.557,.444)
      if(j>=2&&j<10){
        const mark=plaque(s,(j-1)*5+' M','HARBOR · PORT AZURE',safety,'blue')
        s.panel(mark,x,1.535,z+.312,1.064,.603)
        slab(side*6.547,.009,z,1.998,.013,.113,safety,'satin')
      }
    }
    if(z<0)slab(0,.004,z,15.584,.01,.061,0x807877,'metal')
  }
  for(const z of [-17,-34]){
    const lamp=new T.PointLight(z< -18?0xff3288:0x42dbff,74.843,22,1.68)
    lamp.position.set(0,5.473,z)
    s.root.add(lamp)
  }
  slab(0,.028,-2,12,.017,.467,dark,'satin')
  for(let i=-12;i<13;i++)slab(.476*i,.046,-2,.176,.012,.407,safety,'satin',.421)
  slab(0,0,-46,20,7.361,.631,0x675f53,'concrete')
  slab(0,0,9.874,20,7.361,.47,0x454744,'concrete')
  for(let i=-8;i<=8;i++)box(i,0,-45.311,.878,3.848,.466,0x30323c,0,'fabric')
  const mark=plaque(s,'HARBOR','하버 사격장',safety,'blue')
  s.panel(mark,0,4.321,-45.441,7.386,1.771)
  for(const disc of discs)target(s,disc)
  barrier(s,divider,cover)
}

const paperWhite=0xeee9e1
