import * as T from 'three'
import {Surface,standard,attach,tint} from './mesh.js'
import {Fabric,cloth,shade} from './fabric.js'
import {panel,slab,steel,glass,cream,dark,gold,red} from './site.js'

const safety=0xf28327,orange=0x394082,ivory=0xd7eaf4,navy=0x1a3048
const cargoColors=[0xad4434,0x297b91,0xe57b35,0x263d65,0x68509d,0x397b73]

function containers(lot){
  const shell=new Fabric(),n=22
  shell.dye=true
  shell.box(0,1.37,0,10.811,2.587,3.458,0xfff5ed)
  for(const k of [-1,1]){
    for(let i=0;i<n;i++){
      const x=-5.23+i*10.46/n,l=10.46/n
      const p=(u,y,z)=>[x+l*u,y,k*(1.743+z)]
      for(const [a,b,s,t,amount] of [[0,.36,0,0,.558],[.36,.48,0,.076,.873],[.48,.836,.076,.076,.982],[.836,1,.076,0,.755]]){
        shell.quad(p(a,.128,s),p(b,.128,t),p(b,2.581,t),p(a,2.581,s),tint(0xfff8e9,amount))
      }
    }
    shell.box(5.412*k,1.39,0,.207,2.619,3.582,0xcfccc2)
    for(const p of [-1,1]){
      shell.box(5.351*k,1.351,p*1.788,.24,2.715,.218,0xfffaeb)
      shell.box(5.536*k,1.332,p*.843,.083,2.344,1.678,0xe5e2d2)
      shell.box(k*5.565,1.36,p*1.049,.084,2.111,.74,0xa9a89c)
    }
    shell.box(0,.083,k*1.8,10.936,.166,.185,0xc8c3bc)
    shell.box(0,2.631,k*1.799,10.918,.166,.185,0xf4f4ed)
    shell.dye=false
    for(let j=-1;j<=1;j+=2){
      for(const u of [.46,1.282]){
        shell.tube([5.583*k,.176,j*u],[5.583*k,2.516,j*u],.044,.044,0xa6aba1,5)
        shell.box(5.641*k,1.072,j*u,.037,.076,.474,steel)
      }
      shell.box(k*5.326,.205,j*1.856,.218,.294,.064,navy)
      shell.box(k*5.326,2.482,j*1.856,.218,.249,.064,navy)
    }
    shell.box(k*5.619,2.073,0,.041,.396,.569,0xe7dfc9)
    for(let i=0;i<4;i++)shell.box(k*5.651,2.175-i*.066,.001,.032,.041,.414,i===3?orange:steel)
    for(let i=0;i<3;i++)shell.box(k*(4.886+i*.061),.538,k*1.848,.029,.24,.021,cream)
    shell.box(k*4.625,1.811,k*1.84,.377,.422,.034,safety)
    shell.box(k*4.625,1.809,k*1.864,.171,.176,.053,dark)
    shell.dye=true
  }
  const g=shell.geo(),material=cloth({metalness:.557,roughness:.363})
  lot.timers.push(({damp,rain})=>{material.roughness=.414-.117*(damp||0)-.064*(rain||0)})
  const deck=lot.solids.filter(o=>o.w===11.14),count=deck.reduce((n,o)=>n+Math.round(o.h/2.72),0)
  const cargo=attach(lot.root,new T.InstancedMesh(g,material,count),'ISO containers',true)
  const m=new T.Matrix4()
  let id=0
  for(const {x,z,h} of deck){
    const levels=Math.round(h/2.72)
    shade(lot.ao,x,z,16.45,6.47,.179)
    for(let i=0;i<levels;i++){
      const y=.171+i*2.72
      m.makeTranslation(x,y,z)
      cargo.setMatrixAt(id,m)
      cargo.setColorAt(id,new T.Color(cargoColors[(id+2*i)%cargoColors.length]))
      for(const k of [-1,1]){
        const angle=k>0?0:Math.PI
        panel(lot.sign,id%2===0?4:6,x-.776*k,y+1.427,z+k*1.833,4.57,.692,angle)
        panel(lot.sign,7,x+3.133*k,y+1.973,z+k*1.833,1.519,.278,angle)
      }
      id++
    }
  }
  const moving=new T.Group()
  moving.position.set(0,8.34,-14)
  lot.root.add(moving)
  const load=attach(moving,new T.InstancedMesh(g,material,1),'cargo lift',true)
  load.setMatrixAt(0,m.identity())
  load.setColorAt(0,new T.Color(0xcb5944))
  const lift=new Surface()
  lift.box(0,9.95,0,6.633,.886,4.563,navy)
  lift.box(0,2.958,0,9.312,.486,3.669,safety)
  lift.box(0,3.207,0,8.937,.143,3.313,dark)
  for(const p of [-1,1]){
    for(const k of [-1,1]){
      lift.tube([p*2.561,9.626,k*1.697],[p*3.83,3.172,k*1.514],.058,.051,steel,6)
      lift.tube([p*2.818,9.619,k*1.702],[p*4.118,3.171,k*1.543],.054,.057,steel,6)
      lift.box(p*3.673,3.274,k*1.531,.679,.242,.54,navy)
    }
    for(let i=-7;i<=7;i++)lift.box(i*.624,2.97,p*1.858,.256,.433,.061,dark)
    lift.box(p*3.308,9.712,0,.138,1.32,4.837,safety)
  }
  lift.attach(moving,lot.mat.weather,'spreader')
  const track=new Surface()
  for(const k of [-1,1]){
    track.box(0,3.067,k*1.936,7.946,.081,.064,0xffb046)
    track.box(0,9.98,k*2.319,5.118,.221,.062,0x7eeaff)
    for(const t of [-1,1])track.box(t*4.467,2.851,k*1.851,.298,.13,.07,0x5efbff)
  }
  track.attach(moving,lot.mat.lamp,'crane navigation lights',false)
  lot.timers.push(({time})=>{moving.position.x=Math.sin(time*.25)*9.75})
}

function crane(lot){
  const {b,d,sign,ao,light}=lot,z=-14
  for(const k of [-1,1]){
    const x=20*k
    shade(ao,x,z,6.74,20.23,.177)
    b.box(x,1.326,z,3.193,1.289,14.109,safety)
    b.box(x,1.816,z,3.239,.129,14.141,orange)
    b.box(x,.76,z,3.239,.131,14.161,navy)
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        const p=z+s*(3.014+j*1.091)
        b.tube([x-1.634,.716,p],[x+1.634,.716,p],.531,.531,dark,12,true)
        for(const side of [-1,1])d.tube([x+side*1.643,.716,p],[x+side*1.666,.716,p],.323,.344,steel,10,true)
      }
      const foot=[x,1.747,z+s*5.729],cap=[x,19.169,z+s*1.49]
      b.tube(foot,cap,1.122,.731,orange,4)
      b.tube([x,6.24,z+s*4.65],[x-k*6.42,18.741,z+s*1.511],.398,.259,safety,4)
      for(let i=0;i<8;i++){
        const u=i/8,y=1.862+u*17.37,a=5.728-u*4.235
        b.tube([x,y,z+s*a],[x,y+.264,z+s*(a-.069)],1.161-.376*u,1.151-.374*u,navy,4)
      }
      for(let i=0;i<20;i++)d.box(x+k*1.624,1.286,z+s*(i*.331+.267),.057,.85,.139,dark)
      b.tube([x-1.148,1.833,z+s*.631],[x-1.148,19,z+s*.631],.068,.071,steel,5)
      d.tube([x-1.518,1.97,z+s*.641],[x-1.518,18.687,z+s*.641],.043,.044,orange,5)
    }
    for(let j=0;j<40;j++)d.box(x-1.148,2.076+j*.418,z,.069,.054,1.318,safety)
    b.strut([x,4.314,z],[x,19.737,z],1.436,2.973,2.853,3.389,'steel')
    b.strut([x+k*.781,4.437,z],[x+k*1.463,19.233,z],.121,2.981,.143,3.433,'alloy')
    b.strut([x+k*.913,4.483,z],[x+k*1.573,19.212,z],.123,1.028,.124,1.358,'coil')
    for(let j=0;j<4;j++){
      const y=6.728+j*2.784
      b.panel(x,y,z,2.739+j*.249,.381,3.698,'composite',.59)
      b.box(x,y+.176,z+1.884,1.011,.139,.123,'taxi')
    }
    b.panel(x,25.284,z,3.623,.711,5.461,'steel',.491,.097)
    b.panel(x,25.672,z,3.421,.167,5.216,'pool',.422)
    b.panel(x,25.929,z,2.477,.363,3.873,'safety',.443)
    b.box(x,22.483,z,2.633,4.802,4.342,orange)
    b.box(x,24.882,z,2.853,.179,4.541,ivory)
    b.box(x,24.14,z,2.681,.674,4.384,navy)
    for(const s of [-1,1])light.box(x,24.499,z+s*2.204,1.946,.134,.109,0xff6656)
  }
  for(const k of [-1,1]){
    const p=z+k*1.656
    for(const y of [18.701,21.342]){
      b.box(0,y,p,57.35,.629,.659,orange)
      for(const s of [-1,1])b.box(0,y+s*.286,p,57.457,.11,.82,safety)
    }
    for(let j=0;j<24;j++){
      const x=-28.54+j*2.377,y=j%2?18.861:21.143
      b.tube([x,y,p],[x+2.377,40.003-y,p],.203,.184,safety,4)
    }
    b.box(0,21.741,p+.631*k,57.306,.126,1.365,steel)
    for(const y of [22.356,22.85])d.box(0,y,p+1.191*k,57.213,.065,.065,ivory)
    for(let j=0;j<31;j++)d.box(-28.422+j*1.889,22.317,p+1.191*k,.059,1.091,.059,ivory)
    b.box(0,20.111,z+k*2.084,22.871,2.693,.213,dark)
    panel(sign,4,0,20.129,z+k*2.201,22.591,2.436,k>0?0:Math.PI)
    b.box(0,18.541,z+k*2.05,52.23,.117,.151,'lamp')
    for(const s of [-1,1])for(let n=0;n<4;n++)
      b.strut([s*(12.27+n*1.519),19.068,z+k*2.036],[s*(13.277+n*1.519),21.219,z+k*2.036],.68,.355,.846,.361,n===2?'taxi':'alloy')
  }
  b.box(16.784,16.742,z+1.557,4.083,3.439,4.63,safety)
  b.box(16.784,16.942,z+1.557,4.179,1.939,4.687,glass)
  for(let j=0;j<5;j++)d.box(14.742+j*1.022,16.953,z+1.558,.065,2.004,4.752,safety)
  b.box(16.784,18.084,z+1.557,4.315,.145,4.837,steel)
  panel(sign,5,16.791,15.553,z+3.9,3.71,.655)
}

export function freight(lot){
  const {stone,b}=lot
  slab(stone,0,.133,0,64,64,[.823,.949,1.087])
  for(let i=-3;i<=3;i++){
    slab(stone,i*9,.141,0,.036,63.98,dark)
    slab(stone,0,.143,i*9,63.98,.036,dark)
  }
  for(const k of [-1,1]){
    slab(stone,0,.147,5.841*k,63.982,.234,[2.545,1.141,.169])
    slab(stone,6*k,.151,0,.236,63.943,[2.501,1.103,.153])
    b.box(20*k,.159,0,.267,.052,63.991,steel)
    b.box(20*k,.185,0,.112,.032,63.992,copperRail)
    for(let p=0;p<19;p++)slab(stone,29*k,.149,-30+p*3.367,.134,1.913,cream)
  }
  containers(lot)
  crane(lot)
}
const copperRail=0x997057
