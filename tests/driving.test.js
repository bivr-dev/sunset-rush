import test from 'node:test'
import assert from 'node:assert/strict'
import {drive,carState,fleet} from '../src/driving.js'
import {collisionField} from '../src/collision.js'
import {isRoad} from '../src/world.js'

const simulate=(p,n,axes)=>{
  for(let i=0;i<n;i++)drive(p,{turn:0,gas:1,...axes},1/60)
}
test('a boost stops accelerating at 198 km/h, then coasts down when released',()=>{
  const p=carState()
  simulate(p,360)
  assert.equal(p.speed,fleet.comet.vmax)
  simulate(p,180,{boost:true})
  assert.equal(p.speed*3.6,198)
  const fuel=p.fuel
  simulate(p,1)
  assert.ok(p.speed>43 && p.speed<55)
  simulate(p,180)
  assert.ok(p.speed<43.01 && p.fuel>fuel)
})
test('braking to reverse, drifting and accelerating change the path',()=>{
  const p=carState()
  simulate(p,120)
  const {speed,yaw,x}=p
  simulate(p,24,{turn:1,hand:true})
  assert.ok(p.drifting && p.speed<speed && p.yaw>yaw+.5)
  simulate(p,36)
  assert.ok(p.x>x+6 && !p.drifting)
  simulate(p,110,{gas:-1})
  assert.ok(p.speed<0)
})
test('buildings stop cars, walkers and movement of the trailing camera',()=>{
  const f=collisionField([{x:2.5,z:190,w:20,d:18,h:12}])
  const p=carState()
  for(let i=0;i<400;i++){
    drive(p,{turn:0,gas:1,boost:true},1/60)
    f.resolve(p,[])
    assert.ok(p.z>201.2)
  }
  const foot={...p,z:199.1,onFoot:true}
  f.resolve(foot,[])
  assert.ok(foot.z>=199.36)
  assert.ok(f.cameraRoom(foot,Math.PI,8)<1)
  assert.equal(f.cameraRoom(foot,0,8),8)
  assert.ok(!f.collides(foot,.3))
})
test('roads end where the beach begins',()=>{
  assert.ok(!isRoad(16,0))
  assert.ok(isRoad(6,0))
})
test('matching the traffic speed does not throw the car into reverse',()=>{
  const p=carState()
  p.speed=14
  const leader={...p,z:p.z-4.42,active:true,speed:13}
  const hit=collisionField([]).resolve(p,[leader])
  assert.ok(p.speed>12 && p.speed<=13)
  assert.ok(hit.force<2)
})
test('shop awnings shorten the orbit of a car but leave the sidewalk usable',()=>{
  const building={x:-29.10226,z:257.11986,w:24.28451,d:27.84029,h:17.3862,cameraMargin:1.84}
  const field=collisionField([building])
  const car={x:-11.35,z:246,onFoot:false}
  const angle=Math.PI-1.073
  const driveRange=field.cameraRoom(car,angle,7.4)
  const walkRange=field.cameraRoom({...car,onFoot:true},angle,7.4)
  assert.ok(driveRange>4 && driveRange<4.4)
  assert.ok(walkRange>5.9)
  assert.ok(!field.collides({x:-16.49,z:246},.36))
  assert.ok(field.cameraRoom({x:-15.85,z:246},Math.PI/2,7.4)<.9)
})
