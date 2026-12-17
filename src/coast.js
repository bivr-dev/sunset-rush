import * as T from 'three'
import { Batch,flat,surface,texture,paint,polygon } from './art.js'
import { PI,TAU,random } from './world.js'

const ivory=0xffefd1,teal=0x36bbaa,plum=0x473050,pink=0xfe4961,gold=0xffb339,wood=0x915870
const colors=[pink,teal,0x515cd1,gold,0xff6f31,0x35a7cb]
function textSign(label){
  const c=surface(240,40)
  paint(c,'#43204a',0,0,240,40)
  paint(c,'#fd4d76',1,1,238,38)
  paint(c,'#ffad60',1,1,238,3)
  paint(c,'#482651',5,5,230,30)
  c.font='italic bold 25px monospace'
  c.textAlign='center'
  c.fillStyle='#f5476d'
  c.fillText(label,121,31)
  c.fillStyle='#ffebae'
  c.fillText(label,120,29)
  for(let k=8;k<237;k+=10)for(const top of [1,36])paint(c,'#fff7b1',k,top,3,3)
  return flat({map:texture(c)})
}

function parasol(b,x,z,color){
  b.tube([x,.06,z],[x,2.7,z],.044,.045,ivory,5)
  const edge=a=>[x+1.65*Math.cos(a),2.04,z+1.65*Math.sin(a)]
  const mid=a=>[x+1.05*Math.cos(a),2.45,z+1.05*Math.sin(a)]
  for(let j=0;j<12;j++) {
    const l=j*TAU/12,r=l+TAU/12
    const tip=[x,2.72,z],col=j%2===0?ivory:color
    const u=edge(l),v=edge(r)
    b.quad(tip,mid(l),mid(r),tip,col,1.16)
    b.quad(mid(l),u,v,mid(r),col,.95)
    b.quad(u,[u[0],1.9,u[2]],[v[0],1.9,v[2]],v,col,.67)
  }
  b.tube([x-.8,.044,z+1.4],[x-.8,.047,z+1.4],1.39,1.35,0xbf8075,8,true)
  b.ground(x+.7,.061,z-.33,1.96,.87,color,.08)
  b.ground(x+.7,.062,z+.73,2.1,.89,ivory,-.11)
}

function hut(b,x,z,col) {
  for(const s of [-1,1])for(const t of [-1,1])b.box(x+s*1.72,1.25,z+t*1.74,.25,2.5,.25,wood)
  b.box(x,2.28,z,5,.24,5.2,ivory)
  b.box(x-.35,3.12,z,3.5,1.6,4.36,col)
  b.box(x-.35,4.39,z,3.46,1.22,4.27,0x33445b)
  for(const s of [-1,1]){
    for(const t of [-1,1])b.box(x-.35+s*1.72,4.38,z+t*2.12,.14,1.24,.18,ivory)
    b.box(x-.35,4.38,z+s*2.14,.12,1.24,.13,ivory)
    b.box(x+2.27,2.99,z+s*2.2,.11,1.28,.12,ivory)
    b.box(x+1.96,3.58,z+s*2.2,1.13,.13,.12,ivory)
  }
  b.box(x-.25,5.06,z,4.5,.25,5.2,ivory)
  b.box(x-.25,5.29,z,4.07,.25,4.8,col)
  b.box(x+2.27,3.59,z,.14,.14,4.5,ivory)
  for(let j=0;j<8;j++)b.box(x-.62,2.27-j*.285,z+2.63+j*.34,1.1,.12,.4,0xd98565)
  b.tube([x,5.3,z],[x,8,z],.05,.04,plum)
  b.quad([x,7.94,z],[x,7.94,z+1.68],[x,7.49,z+1.47],[x,7.18,z],pink)
  b.box(x+.2,3.2,z+2.19,1.22,1.18,.09,ivory)
  b.box(x+.2,3.2,z+2.25,.31,.92,.05,pink)
  b.box(x+.2,3.2,z+2.26,.91,.31,.06,pink)
  b.ground(x-.75,.057,z+1.4,6.2,6.4,0xc98b79)
}
function yacht(b,x,z,n,k) {
  const col=colors[n%colors.length]
  const point=(l,h,w)=>[x+l*k,.1+h*k,z+w*k]
  const keel=point(0,0,-4)
  for(const s of [-1,1]) {
    const aft=point(s*1.16,.1,3),mid=point(s*1.36,.1,-1)
    const a=point(s*1.48,1.02,3.5),m=point(s*1.62,1.2,-1.5)
    b.quad(keel,point(0,1.27,-4.6),m,mid,ivory)
    b.quad(mid,m,a,aft,col)
    b.quad(point(0,.02,3),point(0,1.02,3.5),a,aft,ivory)
    b.quad(point(0,1.02,3.5),point(0,1.27,-4.6),m,a,wood)
  }
  b.box(...point(0,1.53,.8),1.9*k,1.14*k,2.95*k,ivory)
  b.box(...point(0,1.77,.78),1.93*k,.49*k,3.04*k,0x2b4668)
  b.tube(point(0,1,0),point(0,11,0),.068*k,.034*k,wood)
  b.quad(point(0,2.48,.16),point(-.37,10.4,.16),point(-.28,10.4,.16),point(-1.59,2.45,4.7),ivory)
  b.quad(point(0,2.2,-.22),point(.11,9.25,-.28),point(.86,2.18,-4.42),point(.86,2.18,-4.42),col)
  b.quad(point(0,10.8,0),point(0,10.8,1.5),point(0,10.5,1.5),point(0,10.28,0),pink)
}
function lightHouse(b,x,z) {
  const ring=(y,d,w,h,c)=>b.tube([x,y,z],[x,y+h,z],d,w,c,12,true)
  ring(.04,5.8,5.5,.75,plum)
  ring(.76,5.4,4,1,ivory)
  for(let j=0;j<6;j++){
    const base=3.85-j*.27
    ring(1.76+j*3.5,base,base-.27,3.5,j%2?pink:ivory)
    b.box(x-base,3+j*3.5,z,.22,1.28,.76,plum)
  }
  ring(22.75,3.3,3.4,.82,plum);ring(23.6,1.75,1.75,3.6,0xffcc41)
  ring(27,2.4,.32,1.8,pink)
  for(let j=0;j<10;j++){
    const u=x+1.89*Math.cos(TAU*j/10),v=z+1.89*Math.sin(TAU*j/10)
    b.box(u,25.45,v,.14,3.86,.14,plum)
  }
}
function wheel(scene,x,y,z) {
  const rings=new Batch(), frame=new Batch()
  const count=16, radius=15.5
  const at=(a,r,d)=>[r*Math.cos(a),r*Math.sin(a),d]
  for(const k of [-1,1]){
    for(const s of [-1,1]){
      frame.tube([x+7*s,.14,z+k*3.9],[x,y,z+k*1.9],.59,.41,0x146784)
      frame.tube([x+6.7*s,.2,z+k*3.93],[x,y,z+k*2.02],.26,.21,ivory)
    }
    for(let j=0;j<count;j++){
      const a=j*TAU/count,c=(j+1)*TAU/count
      rings.tube([0,0,1.4*k],at(a,radius,1.4*k),.084,.091,0xf9ad6b,4)
      rings.tube(at(a,radius,1.4*k),at(c,radius,1.4*k),.18,.18,pink,5)
      rings.tube(at(a,radius-1.2,1.4*k),at(c,radius-1.2,1.4*k),.13,.13,ivory,4)
      rings.tube(at(a,radius-1.2,1.4*k),at(c,radius,1.4*k),.074,.074,0x4399cb,4)
      if(k>0)rings.tube(at(a,radius,-1.4),at(a,radius,1.4),.1,.1,plum,4)
      for(let t=0;t<5;t++){
        const point=at(a+(c-a)*t/5,radius-.18,1.56*k)
        rings.box(...point,.3,.31,.29,t%2?0xffff94:0x3dfff7)
      }
    }
  }
  rings.tube([0,0,-2.23],[0,0,2.23],1.6,1.6,pink,12,true)
  rings.tube([0,0,-2.3],[0,0,2.3],.88,.88,ivory,12,true)
  const rotor=rings.mesh()
  rotor.position.set(x,y,z)
  const pods=[]
  for(let i=0;i<count;i++) {
    const pod=new Batch()
    pod.box(0,-1.33,0,1.85,.87,2.07,colors[i%6])
    pod.box(0,-.67,0,1.68,.55,1.94,0x34415e)
    pod.box(0,-.22,0,1.92,.3,2.15,ivory)
    pod.box(0,-.08,0,.1,.22,.1,plum)
    const car=pod.mesh()
    rotor.add(car)
    car.position.set(...at(i/count*TAU,radius,0))
    pods.push(car)
  }
  scene.add(rotor,frame.mesh())
  return time=>{
    rotor.rotation.z=time*.117
    for(const pod of pods)pod.rotation.z=-rotor.rotation.z
  }
}
function buildPier(scene,b,solids){
  b.box(68,-.06,0,100,.362,22,0xd0886c)
  b.box(83,-.08,-19,50,.39,17,0xad7267)
  for(let j=18;j<118;j++){
    b.ground(j+.02,.131,0,.034,22,wood)
    if(j%9===0){
      for(const k of [-1,1]){
        b.box(j,.7,k*10.5,.32,1.18,.32,wood)
        b.box(j,1.34,k*10.5,.34,.18,.34,ivory)
      }
    }
  }
  for(const k of [-1,1]){
    b.box(80,1.06,10.52*k,76,.14,.15,ivory)
    b.box(80,.64,10.52*k,76,.14,.15,plum)
    for(let j=37;j<118;j+=13) {
      b.tube([j,.1,k*8.97],[j,4,k*8.97],.12,.1,plum,6)
      b.box(j,3.95,k*8.97,.5,.65,.5,0xffde70)
      b.box(j,4.34,k*8.97,.68,.14,.68,pink)
    }
    b.box(24,3.78,k*6,.59,7.56,.67,0x176178)
    b.box(24,3.78,k*6,.62,7.56,.24,0x65e1d4)
    solids.push({x:24,z:k*6,w:.66,d:.74,h:8,thin:true})
    solids.push({x:80,z:k*10.5,w:76,d:.32,h:1.2})
  }
  b.box(117.5,1,0,.24,.98,22,teal)
  const sign=new Batch()
  sign.quad([23.66,5.85,-7.7],[23.66,5.85,7.7],[23.66,8.64,7.7],[23.66,8.64,-7.7])
  sign.quad([24.37,5.85,7.7],[24.37,5.85,-7.7],[24.37,8.64,-7.7],[24.37,8.64,7.7])
  b.box(24,7.23,0,.6,2.85,15.6,plum)
  scene.add(sign.mesh(textSign('STARLIGHT PIER')))
  for(let i=0;i<5;i++){
    const x=60+i*10
    b.box(x,1.6,-8.14,8,3.12,3.92,colors[i])
    b.box(x,1.9,-6.11,6.83,1.66,.17,plum)
    b.box(x,1.08,-5.81,7.35,.14,.78,ivory)
    for(let j=0;j<11;j++){
      b.box(x-3.74+j*.748,3.04,-5.54,.749,.46,1.28,j%2?colors[i]:ivory)
      if(j%2===0)b.box(x-3.4+j*.68,1.37,-5.88,.32,.52,.3,colors[(i+j)%6])
    }
    b.box(x,3.41,-8.08,8.46,.43,4.31,ivory)
    solids.push({x,z:-8.14,w:8,d:4.6,h:3.64})
  }
  return wheel(scene,83,20,-18)
}

export function buildCoast(scene,solids){
  const b=new Batch(),r=random(4002)
  for(let j=0;j<52;j++) {
    const z=j*15-385+r()*5
    if(Math.abs(z)<16 || Math.abs(z-370)<12)continue
    const x=24+r()*21
    if (Math.abs(x-32)<3 || Math.abs(z%137)<9)continue
    parasol(b,x,z,colors[j%colors.length])
    if(j%3===0&&Math.abs(x+4.45-32)>=3)parasol(b,x+4.45,z+4.44,colors[(j+1)%colors.length])
  }
  for(const z of [-330,-197,-72,104,197,316]){
    hut(b,40,z,z===197?0x31c2c1:colors[Math.abs(z)%6])
    solids.push({x:40,z,w:4.6,d:5.1,h:5.34})
  }
  lightHouse(b,42,370)
  solids.push({x:42,z:370,w:8,d:8,h:27})
  for(let i=0;i<24;i++) {
    const z=-389+32*i+r()*12
    if(Math.abs(z)>36)yacht(b,71+r()*77,z,i,.58+r()*.75)
  }
  const spin=buildPier(scene,b,solids)
  scene.add(b.mesh())
  const birds=[]
  for(let j=0;j<12;j++){
    const bird=new Batch()
    for(const s of [-1,1]){
      bird.quad([0,0,.26],[s*.58,.35,-.1],[s*1.31,.31,.07],[s*.47,.13,.28],plum)
      bird.quad([0,0,.26],[0,.15,-.39],[s*.58,.35,-.1],[s*.47,.13,.28],0xffdfc0)
    }
    const gull=bird.mesh()
    birds.push(gull)
    scene.add(gull)
  }
  return time=>{
    spin(time)
    birds.forEach((g,i)=>{
      const theta=time*.122+i*.186
      g.position.set(37+Math.sin(theta)*24,12+Math.sin(time*.71+i)*1.65+i%3,165-138*Math.floor(i/4)+Math.cos(theta)*29)
      g.rotation.y=-theta
      g.rotation.z=.25*Math.sin(theta*5)
    })
  }
}
