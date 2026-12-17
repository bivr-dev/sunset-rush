import {Group,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {Batch} from '../art.js'
import {PI} from '../world.js'

const ink=0x1b1830,glass=0x282344,gold=0xffc542,orange=0xf17936
const silver=0xb7abb8,white=0xfff6da,red=0xd82840,navy=0x243463,blue=0x2a8eea
const pink=0xff2e55,ice=0x80f6ff
const sides=[-1,1]

const stencil={
  A:[2,5,7,5,5],Z:[7,1,2,4,7],F:[7,4,6,4,4],D:[6,5,5,5,6],
  P:[6,5,6,4,4],E:[7,4,6,4,7],M:[5,7,7,5,5],1:[2,6,2,2,7]
}
function text(b,word,x,y,z,cell,color){
  for(let i=0;i<word.length;i++){
    for(let row=0;row<5;row++){
      const bits=stencil[word[i]][row]
      for(let k=0;k<3;k++){
        if(!(bits&(4>>k)))continue
        const s=(word.length*2-i*4-k-1)*Math.sign(x)
        b.box(x,y+(2-row)*cell,z+s*cell,.022,cell,cell,color)
      }
    }
  }
}

function shadow(w,d){
  const mat=new MeshBasicMaterial({color:0x21112e,opacity:.58,transparent:true,depthWrite:false})
  const mesh=new Mesh(new PlaneGeometry(w,d).rotateX(-PI/2),mat)
  mesh.position.y=.021
  return mesh
}

function cab(b,fire){
  const paint=fire?red:white
  b.box(0,.53,0,1.94,.57,5.11,ink)
  b.box(0,.89,-1.65,2.16,.86,1.93,paint)
  b.box(0,1.75,-1.56,2.04,1.04,1.68,glass)
  b.box(0,2.27,-1.56,2.18,.19,1.84,fire?white:paint)
  b.box(0,1.72,-2.43,.073,.91,.06,silver)
  b.box(0,1.51,-2.417,1.87,.05,.03,0x503c76)
  b.box(0,1.97,-2.417,1.87,.136,.03,0x625790)
  b.box(0,.89,-2.64,1.11,.65,.073,ink)
  for(let i=0;i<6;i++)b.box(0,.64+.1*i,-2.696,1.02,.04,.032,silver)
  b.box(0,.465,-2.7,2.28,.23,.22,silver)
  b.box(0,.51,-2.86,.54,.18,.07,gold)
  b.box(0,2.47,-1.94,1.63,.13,.33,ink)
  for(const s of sides){
    b.box(.856*s,.97,-2.66,.42,.33,.14,ink)
    b.box(.856*s,.97,-2.742,.35,.21,.043,white)
    b.box(.856*s,.67,-2.736,.33,.13,.061,orange)
    b.box(1.02*s,1.68,-2.37,.095,1.08,.14,paint)
    b.box(1.02*s,1.68,-1.05,.095,1.08,.11,paint)
    b.box(1.04*s,1.93,-1.72,.037,.095,1.08,0x5e5687)
    b.box(1.076*s,1.26,-1.74,.022,.04,1.14,silver)
    b.box(1.084*s,.86,-2.09,.021,.31,.38,navy)
    text(b,'1',1.104*s,.86,-2.09,.045,white)
    b.box(1.09*s,1.14,-1.71,.041,.16,1.73,fire?white:red)
    b.box(1.1*s,.92,-1.17,.047,.099,.28,silver)
    b.box(1.21*s,1.78,-2.14,.33,.053,.07,ink)
    b.box(1.35*s,1.76,-2.14,.1,.33,.17,ink)
    b.box(.51*s,2.59,-1.94,.57,.19,.31,s<0?red:blue)
    b.box(1.08*s,.45,-.83,.35,.12,.63,silver)
  }
}
function engine(b){
  b.box(0,1.36,.92,2.17,1.83,3.44,red)
  b.box(0,2.31,.92,2.22,.13,3.46,silver)
  b.box(0,.49,2.69,2.25,.2,.31,silver)
  for(const s of sides){
    b.box(1.1*s,1.06,.91,.068,.14,3.43,white)
    b.box(1.1*s,.761,.45,.079,.337,1.36,ink)
    text(b,'AZFD',1.153*s,.762,.45,.051,white)
    b.tube([1.08*s,.76,-.45],[1.18*s,.76,-.45],.169,.169,ink,10,true)
    b.tube([1.18*s,.76,-.45],[1.22*s,.76,-.45],.109,.109,gold,10,true)
    for(let k=0;k<3;k++)b.box(1.16*s,.761,.92+.11*k,.026,.15,.06,k%2?gold:pink)
    for(let i=0;i<3;i++){
      const z=-.16+i*1.09
      b.box(1.102*s,1.68,z,.068,.94,1.02,ink)
      b.box(1.15*s,1.68,z,.048,.83,.92,silver)
      for(let k=0;k<5;k++)b.box(1.18*s,1.41+k*.132,z,.028,.029,.88,0x7d708c)
      b.box(1.2*s,1.46,z,.039,.08,.29,ink)
    }
    b.box(.56*s,2.69,.31,.1,.16,5.16,silver)
    b.box(.56*s,2.76,.31,.1,.043,5.16,white)
    for(let j=0;j<4;j++){
      const y=.85+j*.4
      b.box(.91*s,y,2.68,.22,.23,.105,j%2?gold:pink)
    }
    b.tube([s*.42,1.41,2.6],[s*.42,1.41,2.82],.31,.31,ink,10,true)
    b.tube([s*.42,1.41,2.82],[s*.42,1.41,2.855],.23,.23,gold,10,true)
    b.tube([s*.42,1.41,2.855],[s*.42,1.41,2.9],.13,.13,red,10,true)
  }
  for(let i=0;i<14;i++)b.box(0,2.68,-2.08+.36*i,1.09,.083,.081,silver)
  b.box(0,1.95,2.67,1.51,.21,.081,ink)
  for(let i=0;i<9;i++)b.box(-.63+i*.155,1.95,2.722,.083,.11,.048,i%2?orange:white)
}
function ambulance(b){
  b.box(0,1.61,.94,2.25,2.24,3.46,white)
  b.box(0,2.72,.94,2.28,.11,3.5,white)
  b.box(0,1.03,.94,2.31,.31,3.53,red)
  b.box(0,.81,.94,2.31,.058,3.53,blue)
  b.box(0,.47,2.69,2.25,.19,.31,silver)
  for(const s of sides){
    b.box(1.152*s,1.89,.06,.05,.77,.25,blue)
    b.box(1.157*s,1.89,.06,.055,.26,.77,blue)
    text(b,'MED',1.153*s,1.89,1.43,.121,navy)
    for(let k=0;k<9;k++)b.box(1.16*s,1.03,-.65+k*.38,.03,.31,.19,white)
    b.box(.5*s,1.88,2.706,.77,.7,.082,glass)
    b.box(.5*s,2.08,2.761,.72,.083,.028,0x68558b)
    b.box(.97*s,1.03,2.72,.14,.4,.095,pink)
    b.box(.81*s,2.5,2.74,.37,.17,.084,red)
    for(const z of [-.44,2.24])b.box(s*1.159,2.51,z,.065,.17,.34,red)
  }
  b.box(0,1.51,2.734,.07,1.89,.09,silver)
  b.box(0,1.35,2.792,.33,.073,.05,ink)
}

function wheel(side){
  const tire=new Batch()
  tire.tube([-.16,0,0],[.16,0,0],.43,.43,ink,12,true)
  tire.tube([.164*side,0,0],[.176*side,0,0],.29,.29,silver,12,true)
  tire.tube([.178*side,0,0],[.197*side,0,0],.13,.13,ink,8,true)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    tire.box(side*.19,.21*Math.sin(a),.21*Math.cos(a),.037,.061,.061,navy)
  }
  return tire.mesh()
}

export function rescueRig(fire){
  const root=new Group(),b=new Batch()
  cab(b,fire)
  if(fire)engine(b)
  else ambulance(b)
  const body=b.mesh()
  root.add(shadow(2.4,5.69),body)
  const tires=[]
  const lamps=[]
  for(const s of sides){
    for(const z of [-1.72,1.68]){
      const tire=wheel(s)
      tire.position.set(s*1.05,.43,z)
      root.add(tire)
      tires.push(tire)
    }
    const f=new Batch()
    const color=s<0?pink:ice
    f.box(s*.53,2.59,-1.94,.64,.255,.37,color)
    f.box(s*.86,1.34,-2.663,.29,.13,.13,color)
    f.box(s*1.04,fire?2.29:2.53,2.69,.37,.19,.17,color)
    f.box(s*.53,2.61,-1.956,.51,.061,.398,white)
    const lamp=f.mesh()
    body.add(lamp)
    lamps.push(lamp)
  }
  let roll=0,last=0
  function pose(unit,time){
    roll-=unit.speed*Math.min(.08,time-last)/.43
    last=time
    for(const tire of tires){
      tire.rotation.x=roll
      tire.rotation.y=tire.position.z<0?-unit.steer*.38:0
    }
    for(let i=0;i<2;i++)lamps[i].visible=unit.lights&&(time*3.41+i*.5)%1<.42
  }
  return {root,body,pose}
}

export function helicopterRig(){
  const root=new Group(),b=new Batch()
  b.tube([0,0,-2.48],[0,0,-1.38],.67,1.13,glass,8,true)
  b.tube([0,0,-1.38],[0,0,1.22],1.13,1.04,navy,8,true)
  b.tube([0,.03,1.22],[0,.58,5.47],.72,.21,white,8,true)
  b.box(0,.85,-.14,1.37,.51,2.71,white)
  b.box(0,-.53,-.67,1.93,.73,3.42,navy)
  b.box(0,-.28,-.89,2.14,.21,3.49,white)
  b.box(0,.05,-2.489,.075,1.29,.093,white)
  b.box(0,-.92,-1.84,.56,.39,.67,ink)
  b.box(0,-1.13,-1.98,.43,.075,.4,white)
  b.tube([0,.85,-.21],[0,1.63,-.21],.159,.159,ink,7,true)
  for(const s of sides){
    b.box(s*1.02,.19,-.86,.11,.83,.86,0x4f6da2)
    b.box(s*1.02,.19,.19,.09,.76,.67,glass)
    b.box(s*1.13,-.36,-.29,.053,.12,2.48,gold)
    text(b,'AZPD',1.05*s,-.56,-.57,.056,white)
    b.box(s*.74,-.81,-.53,.13,.76,.31,white)
    b.box(s*.74,-.81,.68,.13,.76,.31,white)
    b.tube([s*.74,-1.21,1.48],[s*.74,-1.21,-1.61],.084,.084,ink,6,true)
    b.tube([s*.74,-1.21,-1.61],[s*.74,-.98,-1.91],.084,.084,ink,6,true)
    b.box(s*1.2,.02,.77,.17,.13,.2,s<0?pink:ice)
  }
  b.box(0,1.03,5.31,.14,1.71,.65,navy)
  b.box(0,1.83,5.31,.18,.21,.71,pink)
  b.box(0,.46,4.51,2.34,.11,.73,navy)
  const blades=new Batch(),tail=new Batch()
  for(const s of sides){
    blades.box(0,0,s*2.55,.175,.062,4.95,ink)
    blades.box(s*2.55,0,0,4.95,.062,.175,ink)
    blades.box(s*4.81,.01,0,.46,.075,.19,gold)
    blades.box(0,.01,s*4.81,.19,.075,.46,gold)
  }
  tail.box(0,0,0,.11,1.56,.134,ink)
  tail.box(0,0,0,.11,.134,1.56,white)
  const rotor=blades.mesh(),fin=tail.mesh()
  rotor.position.set(0,1.58,-.21)
  fin.position.set(.28,1.07,5.32)
  root.add(b.mesh(),rotor,fin)
  return {root,rotor,fin}
}

export function blockadeRig(){
  const b=new Batch()
  for(const x of [-5.58,-4,-1.25,0,1.25,4,5.58]){
    b.box(x,.05,1.79,.45,.095,.46,ink)
    b.tube([x,.076,1.79],[x,.52,1.79],.18,.032,orange,6,true)
    b.tube([x,.29,1.79],[x,.394,1.79],.121,.086,white,6,true)
  }
  for(const x of [-4.24,4.24]){
    b.box(x,.69,1.81,2.57,.34,.08,ink)
    for(let k=0;k<7;k++){
      const u=x-1.28+k*.36
      b.quad([u,.56,1.86],[u+.16,.56,1.86],[u+.32,.81,1.86],[u+.16,.81,1.86],gold)
    }
    for(const side of sides)b.box(x+side*.93,.31,1.76,.075,.61,.09,silver)
  }
  return b.mesh()
}
