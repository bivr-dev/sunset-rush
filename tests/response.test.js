import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {createGame} from '../src/game.js'
import {createResponse} from '../src/response/index.js'
import {createResponseFX} from '../src/response/render.js'
import {createCombat} from '../src/action/index.js'
import {distance} from '../src/world.js'

const dt=1/60
function setup(solids=[]){
  const log=[],game=createGame(solids,ev=>log.push(ev))
  let rescued=0,arrested=0
  const life=game.life={
    people:[],room:null,hidden:false,get sneaking(){return game.p.onFoot&&game.p.crouch},
    emergency(type,pt){return life.response.dispatch(type,pt)},
    hurtNPC(n,amt){n.hp=Math.max(0,n.hp-amt);n.dead=n.hp===0},
    fall(){arrested++;game.traffic.clear()},
    society:{noise(){},rescue(n){rescued++;n.hp=n.maxHp;n.dead=false;return true}}
  }
  const combat=life.combat=createCombat(game,e=>log.push(e))
  const response=life.response=createResponse(game,e=>log.push(e))
  const t=game.traffic
  const run=(frames,input={})=>{
    for(let i=0;i<frames;i++){
      game.tick(dt,{turn:0,gas:0,...input})
      combat.tick(dt,input)
      response.tick(dt)
    }
  }
  return {game,life,combat,response,t,run,log,get rescued(){return rescued},get arrested(){return arrested}}
}

test('serious new reports escalate the pursuit without stacking pellets from a single shot',()=>{
  const {game,t,run}=setup()
  t.provoke(3,game.p)
  t.provoke(3,game.p)
  assert.equal(t.heat,3)
  run(100)
  t.provoke(3,game.p)
  assert.equal(t.heat,4)
  t.provoke(4,game.p)
  assert.equal(t.heat,4)
  run(94)
  t.provoke(4,game.p)
  assert.equal(t.heat,5)
  t.clear()
  assert.equal(t.lastSeen,null)
  assert.equal(t.heat,0)
})

test('patrol searches the last visible position, and crouching behind cover accelerates escape',()=>{
  const {game,life,t,run,response}=setup([{x:-6,z:245,w:2,d:42,h:4}])
  game.stand({x:2.5,z:246})
  game.owned.active=false
  t.provoke(1,game.p)
  run(40)
  assert.equal(t.searching,false)
  assert.ok(t.cars.some(c=>c.kind==='patrol'&&c.active))
  const last={...t.lastSeen}
  game.stand({x:-8,z:245})
  game.p.crouch=true
  run(39)
  assert.deepEqual(t.lastSeen,last)
  assert.equal(t.searching,true)
  assert.equal(life.hidden,true)
  assert.equal(response.status,'엄폐 은신')
  run(20,{turn:-1})
  assert.equal(life.hidden,false)
  game.p.x=-8
  run(40)
  assert.equal(life.hidden,true)
  run(175)
  assert.equal(t.heat,0)
  assert.equal(life.hidden,false)
})

test('nearby officers can rediscover an escaped player and arrest them on foot',()=>{
  const env=setup()
  const {game,life,t,run}=env
  game.stand({x:1,z:247})
  t.provoke(1,game.p)
  run(30)
  game.stand({x:-194,z:0})
  run(42)
  assert.equal(t.searching,true)
  life.people.push({x:-194,z:1.4,yaw:0,role:'cop',hp:100,active:true})
  run(18)
  assert.equal(t.searching,false)
  assert.ok(t.busted>0)
  run(165)
  assert.equal(env.arrested,1)
})

test('mobile cover blocks a patrol view and leaving it exposes the player again',()=>{
  const {game,life,t,run}=setup()
  game.stand({x:2.5,z:242})
  t.provoke(1,game.p)
  run(26)
  const car=t.cars.find(c=>c.kind==='patrol'&&c.active)
  Object.assign(car,{x:2.5,z:257,yaw:0,hold:10})
  const van=game.addPark({id:'van-test',x:2.5,z:248,kind:'van',active:true,yaw:Math.PI*.5,speed:0})
  run(36)
  assert.equal(t.searching,true)
  van.active=false
  game.owned.active=false
  run(16)
  assert.equal(t.searching,false)
  assert.equal(life.hidden,false)
})

test('a coast guard shares sightings and arrest progress unless an island obscures its view',()=>{
  const {game,life,t,run}=setup()
  const boat=game.addPark({kind:'boat',id:'boat',x:133,z:0,speed:0,yaw:0,active:true})
  game.mount(boat)
  game.addPark({kind:'boat',coastGuard:true,id:'guard',x:133,z:5.3,active:true,lights:true,yaw:0,speed:0})
  let island=true
  life.marine={drive(){},occluded:()=>island}
  t.provoke(2,boat)
  run(38)
  assert.ok(t.searching&&t.busted===0)
  island=false
  run(25)
  assert.ok(!t.searching&&t.busted>0)
})

test('roadblocks use collidable patrol cars while an overhead searchlight tracks the chase',()=>{
  const {game,t,run,response}=setup()
  game.p.speed=23
  t.provoke(5,game.p)
  run(60,{gas:1})
  const line=response.roadblock
  assert.ok(line&&line.z<game.p.z-25)
  assert.equal(game.cars.filter(c=>c.roadblock&&c.active).length,3)
  assert.ok(response.helicopter?.locked)
  const hp=game.p.hp??100
  run(130,{gas:1})
  assert.ok(game.p.speed<5&&game.p.hp<hp)
  assert.ok(t.busted>.02)
  t.clear()
  run(1)
  assert.equal(response.helicopter,null)
  assert.equal(response.roadblock,null)
  assert.ok(!game.cars.some(c=>c.roadblock&&c.active))
})

test('physical emergency vehicles reach the scene before treating people and extinguishing cars',()=>{
  const env=setup()
  const {game,life,combat,response,run,log}=env
  const car=game.owned
  game.stand({x:4.5,z:255})
  combat.damageCar(car,100)
  const victim={role:'civilian',x:-5,z:246,hp:0,maxHp:80,dead:true}
  life.people.push(victim)
  assert.ok(response.dispatch('medic',victim))
  assert.equal(response.dispatch('medic',victim),false)
  run(1)
  const truck=response.units.find(u=>u.active&&u.kind==='firetruck')
  const ambulance=response.units.find(u=>u.active&&u.kind==='ambulance')
  assert.ok(truck&&ambulance)
  assert.ok(game.cars.includes(truck)&&game.cars.includes(ambulance))
  assert.ok(distance(truck,car)>27&&distance(ambulance,victim)>27)
  run(245)
  assert.ok(truck.working&&ambulance.working)
  assert.ok(car.burning>0&&victim.dead)
  assert.ok(distance(truck,car)<9&&distance(ambulance,victim)<7)
  run(157)
  assert.equal(env.rescued,1)
  assert.ok(!victim.dead&&victim.hp===80)
  assert.ok(!car.wreck&&!car.burning&&car.hp===16)
  assert.ok(log.some(e=>e.sound==='siren')&&log.some(e=>e.sound==='spray'))
  run(950)
  assert.ok(response.units.every(u=>!u.active))
})

test('a short-fuse fire explodes before help arrives and responders cannot repair a wreck',()=>{
  const {game,combat,run,response}=setup()
  const car=game.owned
  game.stand({x:9,z:261})
  combat.damageCar(car,100)
  car.burning=.55
  run(360)
  assert.equal(car.wreck,true)
  assert.equal(car.hp,0)
  assert.ok(response.units.every(u=>!u.working))
})

test('driver AI stops for an engine fire, then an offscreen wreck is recycled at a clear road',()=>{
  const {game,t,run,combat}=setup()
  const car=t.cars.find(c=>c.id==='street-0')
  const initial={x:car.x,z:car.z}
  combat.damageCar(car,100)
  car.burning=.51
  run(90)
  assert.ok(car.wreck&&car.speed===0)
  assert.equal(distance(initial,car),0)
  game.stand({x:-450,z:-200})
  run(800)
  assert.ok(car.active&&car.hp===100&&!car.wreck&&car.speed>0)
  assert.ok(distance(initial,car)>1)
})

test('drivers sound a warning and high closing speed triggers a physical traffic collision',()=>{
  const {game,t,response,log}=setup()
  const [a,b]=t.cars
  Object.assign(a,{active:true,x:game.p.x,z:game.p.z+8,yaw:0,speed:11})
  response.tick(dt)
  assert.ok(log.some(e=>e.sound==='horn'))
  Object.assign(b,{active:true,x:a.x,z:a.z-3.9,yaw:Math.PI,speed:12})
  response.tick(.1)
  assert.ok(a.hold>0&&b.hold>0)
  assert.ok(a.hp<100&&b.hp<100)
  assert.ok(log.some(e=>e.sound==='hit'))
})

test('the shared scene draws finite helicopter, crew, water and traffic transforms',()=>{
  const {game,combat,run,response,t}=setup()
  const scene=new Scene(),paint=createResponseFX(scene,game)
  game.stand({x:4.5,z:255})
  combat.damageCar(game.owned,100)
  run(205)
  assert.ok(response.units.some(u=>u.working))
  t.provoke(4,game.p)
  run(12)
  paint(game.time,1)
  scene.updateMatrixWorld(true)
  let meshes=0
  scene.traverseVisible(node=>{
    if(node.isMesh)meshes++
    assert.ok(node.matrixWorld.elements.every(Number.isFinite))
  })
  assert.ok(meshes>10)
  response.reset()
  paint(game.time,1)
  assert.ok(scene.children.every(node=>!node.visible))
})
