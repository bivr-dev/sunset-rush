import test from 'node:test'
import assert from 'node:assert/strict'
import {createGame} from '../src/game.js'
import {angleDelta,clamp,distance} from '../src/world.js'
import {createMarine} from '../src/marine/index.js'
import {berth,slipway,marks,islands} from '../src/marine/chart.js'

function session(){
  const events=[],game=createGame([],e=>events.push(e))
  game.career.save.fleet={}
  game.life={
    people:[],fall:cause=>events.push({cause}),
    money:{earn:(amount,name,rep)=>events.push({amount,name,rep})},
    combat:{impact:(p,force,other)=>events.push({force,other})}
  }
  const m=game.life.marine=createMarine(game,e=>events.push(e))
  function step(n,gas=0,turn=0,rest={}){
    for(let i=0;i<n;i++){
      game.tick(1/60,{gas,turn,...rest})
      m.tick(1/60)
    }
  }
  function pilot(){
    game.stand(slipway)
    game.action('KeyE')
    assert.equal(game.p,m.boat)
  }
  return {game,m,events,step,pilot}
}

test('free motorcycles and the launch are available to pedestrians',()=>{
  const {game,m,step,pilot}=session()
  for(const bike of m.parked){
    game.stand({x:bike.x+1.89,z:bike.z})
    assert.equal(game.adjacent(),bike)
    game.action('KeyE')
    assert.equal(game.p.kind,'bike')
    step(18,1,.42)
    assert.ok(game.p.speed>1)
  }
  pilot()
  game.action('KeyE')
  assert.ok(game.p.onFoot&&!game.p.swim)
  assert.equal(game.adjacent(),m.boat)
  game.action('KeyE')
  step(177,1)
  assert.ok(game.p.speed>19)
  game.action('KeyE')
  assert.equal(game.p.kind,'boat')
  step(64,0,0,{hand:true})
  game.action('KeyE')
  assert.ok(game.p.onFoot&&game.p.swim)
  game.action('KeyE')
  assert.equal(game.p,m.boat)
})

test('walking through the surf and off the end of the pier works in both directions',()=>{
  for(const [x,z] of [[52,153],[114,0]]){
    const {game,step}=session()
    game.stand({x,z,yaw:Math.PI/2})
    step(103,1)
    assert.ok(game.p.swim)
    step(138,-1)
    assert.ok(!game.p.swim&&game.p.x<x)
    assert.equal(game.p.groundY,undefined)
  }
})

test('the marked course can be piloted through all gates to the relay with no impacts',()=>{
  const {game,events,step,pilot}=session()
  pilot()
  for(const goal of [...marks,{x:177,z:-185}]){
    let n=0
    for(;n<650&&distance(game.p,goal)>9;n++){
      const p=game.p,turn=angleDelta(p.yaw,Math.atan2(goal.x-p.x,p.z-goal.z))
      step(1,1,clamp(turn*1.97,-1,1))
    }
    assert.ok(n<650,JSON.stringify(goal))
  }
  assert.ok(game.time<24)
  assert.equal(events.filter(e=>e.force).length,0)
})

test('moorings, the pier and the edge of the bay stop the hull without letting it tunnel',()=>{
  for(const [x,z,yaw] of [[137,0,-Math.PI/2],[225,9,Math.PI/2],[84,-131,-Math.PI/2]]){
    const {game,events,step,pilot}=session()
    pilot()
    Object.assign(game.p,{x,z,yaw,speed:28})
    step(192,1)
    assert.ok(events.some(e=>e.force>7))
    assert.ok(game.p.x<280&&game.p.x>55)
    assert.ok(z!==0||game.p.x>118)
  }
})

test('leaving a boat on an island, collecting the cache and returning never duplicates rewards',()=>{
  const {game,m,events,step,pilot}=session()
  for(const island of islands.filter(o=>o.cache)){
    pilot()
    Object.assign(game.p,{x:island.x-island.r-2,z:island.z,yaw:Math.PI/2})
    game.action('KeyE')
    assert.ok(game.p.onFoot&&!game.p.swim)
    assert.ok(game.p.groundY>.1)
    game.stand({...island.cache})
    step(90)
    assert.equal(events.filter(e=>e.amount===island.cache.amount).length,1)
    game.stand(slipway)
    step(1)
    assert.ok(distance(m.boat,berth)<.1)
  }
  assert.deepEqual(game.career.save.reefs,[0,1])
})

test('personal launch preserves paint, hull integrity and tuning with a single docked boat',()=>{
  const {game,m,step}=session()
  const spec={paint:0xfedcdc,hp:71,tune:2}
  game.career.save.fleet.boat=spec
  for(let i=0;i<3;i++)m.launch(spec.paint)
  assert.ok(m.boat.personal)
  assert.equal(m.boat.paint,spec.paint)
  assert.equal(m.boat.hp,71)
  assert.equal(m.boat.tune,2)
  assert.equal(game.cars.filter(o=>o.id==='ship').length,1)
  game.stand(slipway)
  Object.assign(m.boat,{wreck:true,hp:0})
  step(4)
  assert.equal(spec.hp,0)
  assert.ok(!m.boat.personal&&!m.boat.wreck)
  assert.equal(game.adjacent(),m.boat)
})

test('the coast guard observes wanted suspects and closes in on a stationary boat',()=>{
  const {game,m,step,pilot,events}=session()
  pilot()
  Object.assign(game.p,{x:201,z:219})
  game.traffic.provoke(4,game.p)
  step(16)
  assert.equal(m.units.filter(u=>u.active&&u.lights).length,2)
  for(let i=0;i<480&&game.traffic.busted<.1;i++)step(1)
  assert.ok(game.traffic.busted>.09||events.some(e=>e.cause==='arrest'))
  game.traffic.clear()
  step(30)
  assert.ok(m.units.every(u=>!u.lights))
  assert.ok(m.occluded({x:170,z:-194},{x:204,z:-194}))
})
