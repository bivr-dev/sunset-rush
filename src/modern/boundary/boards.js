import * as T from 'three'
import {art,painted,Surface} from '../shore/mesh.js'
import {laminate,led,cyan,amber,nickel,marine,basalt} from './coating.js'
import {along,edges,clearView} from './sites.js'
import {random} from '../../world.js'

const boards=[
  [0,373,0],[0,182,1],[0,512,1],
  [1,73,2],[1,319,0],[1,452,1],[1,646,0],[1,743,1],
  [2,176,0],[2,363,2],[2,533,2]
]

// All three screens share a single 1K atlas. Draw the radio spot with the
// same in-world performer seen at the corner theater, cropped by its atlas UV.
function mural(feed){
  const c=art(1024,1024),r=random(8809)
  function block(x,y,w,h,paint){
    c.fillStyle=paint;c.fillRect(x,y,w,h)
  }
  function label(x,y,text,size,color,width,italics=false){
    c.fillStyle=color
    c.font=(italics?'italic ':'')+'900 '+size+'px Helvetica, Arial, "Apple SD Gothic Neo", sans-serif'
    c.fillText(text,x,y,width)
  }
  function shape(p,col){
    c.beginPath()
    for(const [x,y] of p)c.lineTo(x,y)
    c.fillStyle=col;c.fill()
  }
  function frame(){
    for(let i=0;i<84;i++)block(0,4*i+3,1024,1,'#06112e3d')
    for(const x of [7,1017])for(const y of [6,335]){
      block(x,y,x>500?-23:23,3,'#fffadf')
      block(x,y,3,y>150?-26:29,'#fffadf')
    }
    c.translate(0,341)
  }
  function bars(x,y,count,w,col){
    for(let i=0;i<count;i++)shape([[x+i*w,y],[x+i*w+w*.67,y],[x+i*w-7,y+15],[x+i*w-7-w*.67,y+15]],col)
  }
  const [u,,u1,v]=feed.screen('nova')
  const source=feed.map.image
  block(0,0,1024,341,'#180924')
  c.drawImage(source,u*source.width+(u1-u)*source.width*.196,(1-v)*source.height+81,955,489,357,0,667,341)
  const shade=c.createLinearGradient(320,0,677,0)
  shade.addColorStop(0,'#180924');shade.addColorStop(.36,'#1b0c29ed');shade.addColorStop(1,'#5d002400')
  block(320,0,582,341,shade)
  block(40,35,118,44,'#ff1657')
  label(58,69,'LIVE',35,'#ffffee',90)
  label(184,69,'AZURE   FM    /    96.1',32,'#ecc6df',374)
  label(28,230,'NOVA',185,'#fff2bf',519,true)
  label(41,302,'미드나이트 세션',54,'#ff537b',423)
  bars(496,278,5,18,'#fa185f')
  frame()

  block(0,0,1024,341,'#071729')
  for(let x=0;x<1024;x+=52)block(x,0,1.5,341,'#164562')
  for(let y=0;y<341;y+=42)block(0,y,1024,1.5,'#164562')
  for(let i=0;i<9;i++){
    const x=630+i*23
    shape([[x,341],[x+14,341],[x+161,0],[x+147,0]],'#0d3548')
  }
  for(let i=0;i<4;i++){
    const d=4*i*i
    shape([[739+d,241-d],[830+d,177-d],[946+d,49-d],[901+d,241-d]],i===0?'#51ffe0':'#14ebed46')
  }
  for(let i=0;i<3;i++)block(698+i*8,251+i*11,204,5,'#5affdf')
  label(42,73,'PORT INDIGO     /     2096',40,'#52e8ed',524)
  label(30,218,'BLACKFIN',132,'#d5f9ff',721,true)
  label(42,296,'항구의 내일을 짓습니다',50,'#87ffe3',557)
  bars(637,269,4,12,'#ff8c29')
  frame()

  const sky=c.createLinearGradient(0,0,0,341)
  sky.addColorStop(0,'#1e1c4d');sky.addColorStop(1,'#d82550')
  block(0,0,1024,341,sky)
  c.beginPath();c.arc(851,137,104,0,Math.PI*2);c.fillStyle='#ffb32c';c.fill()
  for(let j=0;j<8;j++)block(730,145+j*14,254,2+j,'#cd2852')
  for(let k=0;k<3;k++){
    const ps=[[0,342]]
    for(let i=0;i<22;i++){
      const y=(i<14?235:142)+61*k+31*r()-59*Math.sin(i*1.66+k*.12)
      ps.push([51*i,y])
    }
    ps.push([1030,343])
    shape(ps,['#9d3161','#561c46','#291c47'][k])
  }
  block(0,239,1024,102,'#120e2b')
  label(41,67,'NORTH  GRID     +     03',38,'#ffb068',458)
  label(28,207,'CORAL HEIGHTS',109,'#fff3d9',742,true)
  label(40,309,'코럴 하이츠   /   산불 감시 구역',50,'#ffc36e',717)
  bars(838,280,8,18,'#ff5b6b')
  frame()
  return painted(c)
}

function support(){
  const b=new Surface()
  for(const d of [-1,1]){
    const x=3.044*d
    b.box(x,.681,0,.692,1.318,.671,marine)
    b.box(x,1.943,.159,.305,3.816,.359,nickel)
    b.box(x,1.912,-.061,.141,1.928,.093,basalt)
    b.box(x,1.916,-.119,.043,1.713,.038,led(cyan))
    b.tube([x,1.392,.137],[x,3.966,1.198],.098,.098,marine,5)
    b.tube([x,3.966,1.198],[x,6.483,.144],.09,.09,marine,5)
    b.box(d*5.702,4.756,0,.482,3.797,.282,marine)
    b.box(d*5.703,4.411,-.152,.219,2.44,.086,basalt)
    b.box(d*5.703,4.393,-.2,.116,2.122,.042,led(cyan,1.45))
    for(let i=0;i<4;i++)b.box(d*5.696,5.821+i*.191,-.157,.255,.097,.085,led(amber,i===2?.21:1))
    b.box(d*5.597,6.636,-.04,.882,.195,.488,nickel)
    b.box(d*5.597,2.83,-.04,.882,.189,.492,nickel)
    b.tube([x,1.427,-.059],[d*4.813,2.866,-.094],.103,.103,marine,4)
  }
  b.box(0,4.711,.044,11.07,3.943,.272,basalt)
  b.box(0,6.679,0,11.318,.137,.312,marine)
  b.box(0,2.767,-.151,11.417,.197,.628,basalt)
  b.box(0,2.791,-.469,9.842,.047,.021,led(cyan,.689))
  for(let i=0;i<8;i++)b.box(i*1.424-4.984,2.65,-.226,.058,.177,.529,nickel)
  return b
}

export function billboards(ctx){
  const {add,feed,game}=ctx
  const lot=boards.map(([i,u])=>along(edges[i],u,2.33))
  const steel=laminate(ctx)
  add('Billboard steelwork',support(),steel,lot,162,{lowMax:117})
  const map=mural(feed)
  const sign=new T.MeshBasicMaterial({map})
  const sync={value:0}
  sign.customProgramCacheKey=()=>'Port Azure / billboard'
  sign.onBeforeCompile=s=>{
    s.uniforms.frameRoll=sync
    s.fragmentShader='uniform float frameRoll;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float refresh=smoothstep(.952,1.,cos(vMapUv.y*18.84956-frameRoll));
      diffuseColor.rgb*=.93+.17*refresh;
    `)
  }
  const displays=[]
  for(let tile=0;tile<3;tile++){
    const b=new Surface()
    b.quad([5.481,2.904,-.102],[-5.481,2.904,-.102],[-5.481,6.558,-.102],[5.481,6.558,-.102],
      undefined,[.004,(2.009-tile)/3,.996,(2.991-tile)/3])
    const sites=lot.filter((_,i)=>boards[i][2]===tile)
    displays.push(add('Port Azure billboard '+tile,b,sign,sites,162,{lowMax:117,cast:false}))
  }
  clearView(steel,sign)
  const original=displays[1].geometry
  return ({dusk,rain,time})=>{
    sign.color.setScalar(1.339+.574*dusk+.176*rain)
    sync.value=time*1.89
    // The redevelopment ads give way to local radio after the public ending.
    displays[1].geometry=game.career.save.routeChoice==='public'?displays[0].geometry:original
  }
}
