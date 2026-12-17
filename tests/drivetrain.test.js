import test from 'node:test'
import assert from 'node:assert/strict'
import {carState,drive} from '../src/driving.js'
import {makeCar} from '../src/cars.js'
import {vehicleDamage} from '../src/action/vehicles.js'
import {stick,createPad} from '../src/gamepad.js'
import {fireSlope,aimAt} from '../src/action/trace.js'
import {packages} from '../src/tuning.js'

function simulate(kit,i,speed=0,n=60){
  const p={...carState(),kind:'sedan',x:0,z:330,yaw:0,speed,kit}
  for(let j=0;j<n;j++)drive(p,{gas:1,turn:0,...i},1/60)
  return p
}
test('tuning changes actual acceleration, grip, braking, boost and drift distance',()=>{
  const run=(id,args,speed=0,n=60)=>[simulate('base',args,speed,n),simulate(id,args,speed,n)]
  let [a,b]=run('rocket',{boost:true})
  assert.ok(b.fuel>a.fuel&&b.speed>a.speed)
  ;[a,b]=run('guard',{})
  assert.ok(b.speed<a.speed)
  const damage=vehicleDamage({p:{},life:{}},()=>{},()=>{},()=>{},()=>{})
  assert.equal(damage.damageCar(b,50),31)
  assert.equal(damage.damageCar(a,50),50)
  ;[a,b]=run('coast',{gas:-1},35,30)
  assert.ok(b.speed<a.speed)
  ;[a,b]=run('coast',{turn:1},24,15)
  assert.ok(b.yaw>a.yaw&&Math.abs(b.slip)<Math.abs(a.slip))
  ;[a,b]=run('slide',{turn:-1,hand:true},30,30)
  assert.ok(b.speed>a.speed&&Math.abs(b.slip)>Math.abs(a.slip))
})
test('every car kit changes the body, preserves shared stock and has finite mesh vertices',()=>{
  for(const model of ['classic','sedan','van','comet','patrol','taxi','solar']){
    const stock=makeCar(model).root.children[1].geometry
    for(const pkg of packages.slice(1)){
      const geo=makeCar(model,undefined,pkg.id).root.children[1].geometry
      assert.ok(geo.attributes.position.count>stock.attributes.position.count)
      assert.ok(geo.attributes.position.array.every(Number.isFinite))
    }
    assert.equal(stock,makeCar(model).root.children[1].geometry)
  }
})
test('manual aim follows vertical pitch and precision reduces horizontal auto aim',()=>{
  const person={x:1.9,z:-12,yaw:0,role:'gang',active:true,hp:99}
  const game={view:{tilt:0},life:{settings:{},people:[person]},p:{x:0,z:0,yaw:0},cars:[],solids:[],traffic:{heat:0}}
  const target=assist=>{
    game.life.settings.assist=assist
    return aimAt(game,{x:0,y:1.37,z:0},{capacity:12,range:30},true)
  }
  assert.equal(target(2)?.target,person)
  assert.equal(target(1),null)
  person.x=0
  assert.equal(target(1)?.target,person)
  assert.equal(target(0),null)
  game.view.tilt=.23
  assert.ok(fireSlope(game)>.2)
  assert.equal(target(2),null)
})
test('thumbstick deadzone, trigger range and no held button from the menu',()=>{
  assert.deepEqual(stick(.1,-.1),[0,0])
  assert.ok(stick(.4,.4)[0]<.4)
  assert.ok(Math.abs(Math.hypot(...stick(1,1))-1)<1e-6)
  const buttons=Array.from({length:16},()=>({value:0}))
  const life={panel:{},settings:{},started:false}
  const game={view:{},life,p:{onFoot:false}}
  const pad=createPad(game,()=>{life.panel=null},()=>{},{active:false},()=>[{mapping:'standard',axes:[0,0,0,0],buttons,index:0}])
  const poll=()=>pad.poll(1/60,{gas:0,turn:0})
  buttons[0].value=1
  poll()
  assert.ok(!poll().boost)
  buttons[0].value=0
  poll()
  buttons[0].value=1
  buttons[7].value=.55
  const input=poll()
  assert.equal(input.boost,true)
  assert.ok(Math.abs(input.gas-.5)<1e-6)
})
