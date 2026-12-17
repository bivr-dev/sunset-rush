import * as T from 'three'
import {Surface,art,painted} from '../shore/mesh.js'
import {laminate,led,cyan,amber,pearl,scarlet,nickel,marine,basalt} from './coating.js'
import {start,end,route,onRoute} from './route.js'
import {PI} from '../../world.js'

function deck(u0,u1){
  const mesh=new Surface()
  const n=route(u0).a===route(u1).a?1:Math.ceil((u1-u0)/1.8)
  for(let i=0;i<n;i++){
    const s=u0+(u1-u0)*i/n,e=u0+(u1-u0)*(i+1)/n
    function side(v,y,t,h,color){
      mesh.quad(onRoute(e,y,v),onRoute(s,y,v),onRoute(s,h,t),onRoute(e,h,t),color)
    }
    function strip(x,y,w,c){
      side(x-w*.5,y,x+w*.5,y,c)
    }
    strip(0,7.958,10.98,0x27344c)
    strip(0,8.82,10.87,0x484548)
    strip(.085,8.834,.078,0xfcbe56)
    strip(-.085,8.834,.078,0xfcbe56)
    for(const sign of [-1,1]){
      strip(sign*4.62,8.829,.14,0xddd7be)
      // Angled steel deflector, protected fibre, ventilation recess and cap.
      side(sign*5.49,7.958,sign*5.49,8.109,marine)
      side(sign*5.49,8.109,sign*5.614,8.183,led(cyan,.524))
      side(sign*5.614,8.183,sign*5.744,8.312,nickel)
      side(sign*5.744,8.312,sign*5.712,8.63,0x243456)
      side(sign*5.712,8.63,sign*5.452,8.824,basalt)
      side(sign*5.452,8.824,sign*5.452,9.028,led(amber,1.26))
      side(sign*5.452,9.028,sign*5.729,9.188,marine)
      side(sign*5.729,9.188,sign*5.729,9.349,0x747f97)
      side(sign*5.729,9.349,sign*5.54,9.424,nickel)
      strip(sign*5.428,9.424,.23,0x9e99aa)
      side(sign*5.313,9.424,sign*5.268,8.997,0x86786e)
      side(sign*5.268,8.997,sign*5.008,8.804,0x5c5958)
      strip(sign*3.172,7.935,.102,led(cyan,.994))
      // Deep longitudinal steel beams under the concrete slab.
      for(const offset of [1.52,4.56]){
        const z=sign*offset
        side(z,7.118,z,8.01,0x475351)
        side(z-.276,7.06,z-.276,7.18,0x65706b)
        side(z+.276,7.06,z+.276,7.18,0x564f48)
        strip(z,7.062,.555,0x3f403d)
        strip(z,7.18,.555,0x828170)
      }
    }
  }
  return mesh
}
function tapered(b,width,depth,y0,w,d,y1,color){
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(let i=0;i<4;i++){
    const [x,z]=corners[i],[u,v]=corners[(i+1)%4]
    b.quad([x*width*.5,y0,z*depth*.5],[x*w*.5,y1,z*d*.5],[u*w*.5,y1,v*d*.5],[u*width*.5,y0,v*depth*.5],color)
  }
}
function pier(){
  const b=new Surface()
  b.box(0,.72,0,3.52,1.64,5.28,0x3f4e66)
  tapered(b,3.36,5.04,1.5,2.66,3.98,1.81,nickel)
  tapered(b,2.1,3.82,1.79,1.98,3.69,5.1,0x42546f)
  tapered(b,1.98,3.69,5.1,2.69,9.87,6.36,0x4b647f)
  b.box(0,6.587,0,2.74,.46,9.89,marine)
  b.box(0,6.837,0,2.87,.154,10.04,0x494339)
  for(const z of [-4.56,-1.52,1.52,4.56]){
    b.box(0,6.967,z,.96,.195,.804,0x27262a)
    b.box(0,7.55,z,.099,.748,.413,0x53625f)
  }
  for(const y of [2.81,4.19])b.box(0,y,0,2.077,.028,3.804,0x544a3d)
  for(const s of [-1,1]){
    b.box(-.23,3.696,s*1.994,1.163,3.946,.34,basalt)
    b.box(-.23,3.741,s*2.181,.625,3.328,.129,0x385279)
    b.box(-.42,3.796,s*2.251,.104,2.925,.041,led(cyan,1.516))
    b.tube([-.42,5.27,s*2.24],[-.42,6.247,s*4.94],.074,.074,led(cyan,1.366),4)
    b.box(-.412,6.552,s*4.967,1.334,.166,.111,led(amber))
    b.box(.174,8.755,s*5.742,1.215,1.229,.188,marine)
    b.box(-.171,8.759,s*5.851,.412,1.197,.139,nickel)
    b.box(.397,8.751,s*5.851,.423,.463,.088,basalt)
    b.box(.407,8.774,s*5.916,.235,.212,.062,led(amber,1.714))
    b.box(.107,7.737,s*5.344,.44,.215,.62,led(cyan,1.949))
  }
  // Downpipes, cable tray and expansion plates.
  for(const z of [-5.619,5.619]){
    b.box(0,8.823,z,.046,1.135,.028,0x51453b)
    b.box(.4,8.242,z,.34,.103,.068,0xb0a69b)
    b.box(.4,7.762,z,.125,.831,.131,0x665e54)
    b.tube([.4,7.35,z],[.4,5.61,z*.36],.085,.078,0x645f54,5)
    b.tube([.4,5.61,z*.36],[.4,.68,z*.36],.078,.106,0x594f46,5)
  }
  return b
}
function headlamps(b,glass){
  b.box(0,9.3,0,.25,.98,.27,0x635c56)
  b.tube([0,9.69,0],[0,14.179,0],.096,.057,0x777676,7)
  for(const sign of [-1,1]){
    b.tube([0,13.813,0],[0,14.55,1.337*sign],.073,.061,0x5a6167,6)
    b.tube([0,14.55,1.337*sign],[0,14.71,2.51*sign],.061,.057,0x757473,6)
    b.box(0,14.72,2.91*sign,.369,.184,.908,0x46484b)
    b.box(0,14.61,2.91*sign,.402,.036,.965,0x999489)
    glass.box(0,14.55,2.91*sign,.312,.109,.764,pearl)
  }
}
function portal(){
  const b=new Surface()
  b.box(2.35,4.101,0,7.29,9.09,18.9,0x32415c)
  b.box(2.35,15.947,0,7.29,1.66,18.9,0x817869)
  for(let i=0;i<8;i++)b.box(-1.304,1.131+i*.93,0,.024,.032,18.91,0x51473b)
  for(const d of [-1,1]){
    b.box(2.35,11.877,d*7.511,7.29,6.502,3.883,0x74665c)
    b.box(-1.35,10.73,d*6.74,.95,9.831,2.075,0x999188)
    b.box(-1.61,10.671,d*8.74,.39,9.369,.51,0xbfb2a2)
    b.box(-1.833,12.32,d*5.717,.264,5.632,.282,0x373f3a)
    b.box(-1.54,11.721,d*5.635,.173,5.574,.15,led(cyan,1.37))
    b.box(-1.861,11.618,d*7.044,.263,8.736,1.132,marine)
    b.box(-2.051,11.962,d*7.344,.194,7.71,.184,led(amber,1.424))
    b.box(-2.051,11.962,d*6.941,.194,7.71,.075,led(amber,.466))
    b.tube([-1.961,12.841,d*5.53],[-1.961,14.954,d*3.648],.151,.151,led(cyan),5)
    for(let i=0;i<8;i++){
      b.box(-2.061,10.673+i*.523,d*8.652,.421,.257,.972,basalt)
      b.box(-2.293,10.682+i*.523,d*8.652,.055,.059,.726,led(amber,.68))
    }
    b.box(-1.963,16.838,d*8.758,.608,.406,.608,led(scarlet,1.821))
    b.box(-1.611,4.117,d*5.676,.641,8.51,.71,0x83786b)
    b.box(-1.883,14.374,d*2.633,.706,.819,1.346,0x16191b)
    for(let i=0;i<9;i++)b.box(-1.915,9.076+i*.55,d*5.722,.115,.28,.372,0xc49b43)
  }
  b.box(-1.67,15.78,0,.869,.931,18.95,marine)
  b.box(-1.85,16.359,0,.84,.25,19.153,led(amber,.928))
  return b
}

function bore(add,stations){
  const dark=new Surface(),lamps=new Surface(),plaque=new Surface()
  dark.box(1.04,11.959,0,.211,6.636,11.261,0x06080e)
  dark.box(-.36,14.94,0,2.963,.249,11.17,0x171415)
  for(const d of [-1,1]){
    dark.box(-.381,11.813,d*5.461,2.77,6.228,.241,0x1d1918)
    lamps.box(-2.249,14.338,d*2.604,.089,.369,.658,0x60eab3)
    for(const x of [.716,-.631])lamps.box(x,14.77,d*3.853,.365,.164,.861,0xffc476)
  }
  const c=art(768,81)
  c.fillStyle='#081431';c.fillRect(0,0,768,81)
  c.fillStyle='#aeffff';c.strokeStyle='#45cef8'
  c.lineWidth=3;c.strokeRect(3,3,762,75)
  c.font='bold 48px Arial,sans-serif';c.textAlign='center'
  c.fillText('INDIGO    /    CARGO PORT    •    09',384,59,708)
  plaque.quad([-2.146,15.384,-4.3],[-2.146,15.384,4.3],[-2.146,16.267,4.3],[-2.146,16.267,-4.3])
  const signal=new T.MeshBasicMaterial({vertexColors:true})
  add('Tunnel shadow',dark,new T.MeshBasicMaterial({vertexColors:true}),stations,226,{cast:false})
  add('Tunnel lane control',lamps,signal,stations,226,{cast:false})
  add('Bore marker',plaque,new T.MeshBasicMaterial({map:painted(c)}),stations,226,{cast:false})
  return signal
}

export function viaduct(ctx){
  const {add,parent}=ctx
  const stone=laminate(ctx,{roughness:.479,metalness:.569})
  const poles=stone
  const emit=new T.MeshBasicMaterial({vertexColors:true})
  const spans=[],offset=start-2.5,length=end-start+5
  const n=Math.ceil(length/73)
  for(let i=0;i<n;i++){
    const a=offset+i*length/n,b=offset+(i+1)*length/n
    const m=new T.Mesh(deck(a,b).geo(),stone)
    m.name='Boundary / Indigo expressway '+i
    m.castShadow=m.receiveShadow=true
    parent.add(m)
    spans.push({m,...route((a+b)*.5)})
  }
  const columns=[]
  for(let s=start+15;s<end-8;s+=27)columns.push(route(s))
  add('Tapered viaduct piers',pier(),stone,columns,258,{lowMax:184})
  const mast=new Surface(),glass=new Surface()
  headlamps(mast,glass)
  add('Expressway lighting',mast,poles,columns,238,{lowMax:157})
  add('Indigo road lights',glass,emit,columns,238,{lowMax:157,cast:false,receive:false})
  const front=route(start-1.9),exit=route(end+1.9)
  front.a+=PI
  add('Tunnel mouths',portal(),stone,[front,exit],226)
  const signal=bore(add,[front,exit])
  return ({p,low,dusk,rain})=>{
    stone.roughness=.51-.128*rain
    emit.color.setScalar(.33+3.55*dusk+1.26*rain)
    signal.color.setScalar(1.61+1.9*dusk)
    for(const {m,x,z} of spans){
      const d=(p.x-x)**2+(p.z-z)**2
      m.visible=d<(low?205:278)**2
      m.castShadow=d<112**2
    }
  }
}
