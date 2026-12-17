import test from 'node:test'
import assert from 'node:assert/strict'
import {createGame} from '../src/game.js'
import {createTaxi,stands} from '../src/taxi.js'
import {createCareer,profile,paints} from '../src/career.js'
import {collisionField} from '../src/collision.js'

function trip(){
  const career=createCareer(profile(),()=>{},()=>{})
  const taxi=createTaxi(career,collisionField([]),()=>{})
  const p={kind:'taxi',x:2.5,z:249,yaw:0,height:0,speed:0}
  taxi.request(p)
  const near=()=>Object.assign(p,{x:taxi.current.stop.x,z:taxi.current.stop.z})
  function drive(n,speed=0,accident=false){
    p.speed=speed
    for(let i=0;i<n;i++)taxi.tick(p,1/60,i===0&&accident?20:0)
  }
  return {taxi,career,drive,p,near}
}
test('a taxi must stop for a passenger and cannot replace a mission or share an active slot',()=>{
  const g=createGame([])
  g.action('KeyJ')
  assert.ok(!g.taxi.current)
  g.equip('taxi',paints[2])
  g.action('KeyJ')
  assert.equal(g.taxi.current.from.name,'솔라나 호텔')
  assert.ok(!g.startJob(3))
  assert.ok(!g.equip('comet',paints[0]))
  assert.equal(g.objective,g.taxi.current.stop)
  g.action('KeyE')
  g.tick(1/60,{gas:0,turn:0})
  assert.ok(!g.taxi.current)
  assert.ok(g.startJob(1))
  g.action('KeyJ')
  assert.ok(!g.taxi.current)
})
test('pickup needs a full stop, then only one ride is paid out when stopped at the destination',()=>{
  const {taxi,career,drive,near}=trip()
  near()
  drive(100,5)
  assert.equal(taxi.current.boarded,false)
  assert.ok(taxi.person.wave)
  drive(27)
  assert.ok(!taxi.person.wave && taxi.person.speed>0)
  drive(160)
  assert.equal(taxi.current.boarded,true)
  assert.equal(taxi.person,null)
  const price=taxi.current.price
  near()
  drive(75,12)
  assert.equal(career.save.rides,0)
  const tip=taxi.current.extra
  drive(30)
  assert.ok(taxi.person&&taxi.current===null)
  assert.equal(career.save.rides,1)
  assert.ok(Math.abs(career.save.balance-1250-price-tip)<2)
  drive(390)
  assert.equal(taxi.person,null)
  assert.equal(career.save.rides,1)
})
test('slow and rough trips lose tips, while each stand has a distinct reachable destination',()=>{
  const {taxi,drive,near,career,p}=trip()
  near()
  drive(200)
  const before=taxi.current.extra
  drive(60,5,true)
  assert.ok(taxi.current.extra<before-35)
  drive(60*70,5)
  assert.equal(taxi.current.extra,0)
  for(const stand of stands){
    p.x=stand.x
    p.z=stand.z+30
    taxi.request(p)
    const {to,from}=taxi.current
    assert.ok(to&&to!==from)
    career.save.rides++
  }
})
