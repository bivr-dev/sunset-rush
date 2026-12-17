import * as T from 'three'
import { Batch,paint,texture,surface,flat,floor } from './art.js'
import { random,XS,ZS,TAU,PI,parks } from './world.js'

function asphalt(){
  const size=1152, c=surface(size), r=random(877)
  paint(c,'#514959',0,0,size,size)
  for(let i=0;i<34000;i++){
    const x=r()*size,y=r()*size,w=1+Math.floor(5*r()**3)
    if(Math.abs(x-576)>130 && Math.abs(y-576)>130)continue
    paint(c,r()<.46?'#271f4136':'#ffba9224',x,y,w,1+r()*1.5)
  }
  c.translate(576,576)
  for (let q=0;q<4;q++){
    c.rotate(PI/2)
    for (const lane of [-90,-30,30,90]) for(const tire of [-10,10]){
      const x=lane+tire
      for(let i=0;i<12;i++)paint(c,'#0d04280b',x+(r()-.5)*8-3,-576+r()*390,1+r()*3,50+r()*110)
    }
    for(let i=0;i<8;i++){
      let x=Math.floor(r()*218)-109,y=-557+Math.floor(r()*390)
      for(let j=0;j<25;j++) {
        const step=Math.round(r()*3)-1
        paint(c,'#2b25485a',x,y,step+1,2)
        x+=step;y+=Math.round(r()*3)-1
      }
    }
    if(q===0||q===3){
      const x=-85,y=q===0?-295:-465
      c.fillStyle='#352841'
      c.beginPath();c.arc(x,y,6,0,TAU);c.fill()
      paint(c,'#5c5567',x-4,y-3,8,6)
      for(let i=-2;i<=2;i+=2)paint(c,'#2f2743',x+i,y-3,1,6)
    }
    paint(c,'#382942',-4,-576,8,389)
    for (const k of [-3,1]){
      paint(c,'#fcad37',k,-576,2,390)
      paint(c,'#ffd269',k,-575,1,390)
    }
    for(let y=-552;y<-180;y+=48) {
      paint(c,'#2c1b35',-1,y+1,2,2)
      paint(c,'#ffda78',-1,y,2,2)
    }
    for (const k of [-61,59]){
      for (let i=-545;i<-217;i+=82){
        paint(c,'#413249',k-1,i,4,41)
        paint(c,'#d4b9b2',k,i,2,40)
        paint(c,'#ffe0bd',k,i,1,37)
        paint(c,'#51495a88',k,i+Math.floor(r()*30),1,4)
      }
    }
    for(const k of [-119,111]){
      paint(c,'#2b233f66',k,-576,8,451)
      paint(c,'#c0a2a4',k<0?-114:112,-576,2,445)
      for(let j=-500;j<-132;j+=214) {
        paint(c,'#34263e',k-1,j,9,16)
        for(let l=1;l<16;l+=3)paint(c,'#615568',k,j+l,7,1)
      }
    }
    for(let k=-109;k<106;k+=14){
      paint(c,'#3c334a',k,-160,8,28)
      paint(c,'#d9beb8',k,-160,7,27)
      for(let j=0;j<5;j++)paint(c,'#79637355',k+r()*4,-160+r()*25,3,2)
    }
    paint(c,'#d8bfb9',-110,-184,108,4)
    paint(c,'#efd9be',-110,-184,108,1)
  }
  const map=texture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(596/96,788/96)
  map.offset.set(38/96,38/96)
  map.anisotropy=4
  return map
}
function pavement(){
  const c=surface(608),r=random(5124)
  paint(c,'#c1908c',0,0,608,608)
  for(let x=0;x<608;x+=16)for(let y=0;y<608;y+=16){
    paint(c,['#bd9495','#ca9f95','#c69994','#c59a96','#c49990'][r()*5|0],x,y,16,16)
    paint(c,'#a27880',x,y,1,16)
    paint(c,'#af8381',x,y,16,1)
    paint(c,'#fcd29666',x+1,y+1,1,15)
    paint(c,'#ffddc733',x+2,y+1,14,1)
    for(let j=0;j<5;j++)paint(c,'#582f5130',x+r()*14,y+r()*14,1,1)
  }
  for(let q=0;q<4;q++){
    c.translate(608,0);c.rotate(PI*.5)
    paint(c,'#725465',0,0,608,4)
    for(let j=0;j<608;j+=12){
      paint(c,j<41||j>566?'#ea5454':'#f0b19d',j,0,11,3)
      paint(c,'#ffe0b3',j,0,11,1)
    }
    paint(c,'#62365925',46,42,516,3)
    paint(c,'#59284820',46,45,516,4)
  }
  return texture(c)
}
function sand(){
  const c=surface(384,768),r=random(472)
  const g=c.createLinearGradient(0,0,384,0)
  g.addColorStop(0,'#ce9189');g.addColorStop(.12,'#f4b082');g.addColorStop(.46,'#ffce87');g.addColorStop(.76,'#ffd989')
  g.addColorStop(.83,'#e9ab84');g.addColorStop(.98,'#c88989')
  paint(c,g,0,0,384,768)
  for(let j=0;j<7000;j++){
    paint(c,r()<.35?'#a46c762f':'#fffec647',r()*384,r()*768,1+r()*3,1+r()*5)
  }
  for(let i=0;i<230;i++){
    const x=r()*384,y=r()*768
    for(let j=0;j<4;j++)paint(c,'#ffedb051',x+j,y+j*2,1,2+Math.floor(18*r()))
  }
  const map=texture(c);map.wrapT=T.RepeatWrapping;map.repeat.y=8.5
  return map
}
function lawn() {
  const c=surface(384),r=random(369)
  paint(c,'#559072',0,0,384,384)
  for(let i=0;i<13000;i++)paint(c,['#367572','#85ae68','#8da36a','#548973'][r()*4|0],r()*384,r()*384,2+r()*3,2)
  paint(c,'#d9ab86',0,178,384,28)
  paint(c,'#d9ab86',178,0,28,384)
  return texture(c)
}
export function buildStreets(scene) {
  const floorMap=asphalt()
  const road=floor(scene,596,788,-288,0,0,floorMap)
  road.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 roadP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroadP=(modelMatrix*vec4(position,1.)).xyz;')
    shader.fragmentShader='varying vec3 roadP;\n'+shader.fragmentShader.replace('#include <color_fragment>',[
      '#include <color_fragment>',
      'vec3 eye=normalize(roadP-cameraPosition);',
      'float spec=pow(max(.0,dot(eye,normalize(vec3(.22,-.1,-1.)))),24.);',
      'diffuseColor.rgb += spec*vec3(.23,.086,.033)*(diffuseColor.r*3.+.29);'
    ].join('\n'))
  }
  const walk=pavement(),grass=lawn()
  const mat=new T.MeshBasicMaterial({map:walk})
  const g=new T.BoxGeometry(76,.19,76)
  for (const x of XS.slice(0,-1)) for(const z of ZS.slice(0,-1)){
    const block=new T.Mesh(g,mat)
    block.position.set(x+48,.025,z+48)
    scene.add(block)
  }
  for(const park of parks){
    if(park.type==='park'||park.type==='plaza')floor(scene,64,64,park.x,.129,park.z,grass)
    else floor(scene,64,.1,park.x,.13,park.z,null,0xffd873)
  }
  const board=surface(64,768)
  for(let j=0;j<768;j+=3) {
    paint(board,['#ba7977','#b67167','#ae6e69','#cd886b'][j%4],0,j,64,3)
    paint(board,'#804e5b',0,j,64,1)
    for(let x=3;x<=61;x+=29)paint(board,'#613e57',x,j+1,1,1)
  }
  paint(board,'#ffce9a',0,0,2,768)
  paint(board,'#edab97',49,0,1,768)
  const deck=texture(board);deck.wrapT=T.RepeatWrapping;deck.repeat.y=8
  floor(scene,8,800,14,.12,0,deck)
  floor(scene,44,804,40,.035,0,sand())
  const curb=new Batch()
  curb.box(10.08,.024,0,.16,.2,800,0xfab49c)
  for(const [x,z,w,d] of [[-594,0,16,810],[-288,-401,596,14],[-288,401,596,14]]){
    curb.box(x,.02,z,w,.20,d,0xbf8d87)
  }
  scene.add(curb.mesh())
  floor(scene,1600,1700,-790,-.05,0,null,0x5b4d68)
}
export function shadeBuildings(scene,solids){
  const b=new Batch()
  for(const {x,z,w,d,h} of solids){
    const x1=x-w/2, x2=x+w/2, z2=z+d/2, dx=-Math.min(10,h*.35),dz=Math.min(24,h*.88)
    b.quad([x1,.011,z2],[x2,.011,z2],[x2+dx,.011,z2+dz],[x1+dx,.011,z2+dz])
    b.quad([x1,.011,z-d/2],[x1,.011,z2],[x1+dx,.011,z2+dz],[x1+dx,.011,z-d/2+dz])
  }
  const m=b.mesh(flat({color:0x241745,opacity:.28,transparent:true,depthWrite:false}))
  m.renderOrder=-3
  scene.add(m)
}
