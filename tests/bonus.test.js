import test from 'node:test'
import assert from 'node:assert/strict'
import {createBonus} from '../src/bonus.js'
import {profile,createCareer} from '../src/career.js'
function setup(){
  const save=profile()
  const career=createCareer(save,()=>{},()=>{})
  const bonus=createBonus(career,()=>{})
  const player={x:0,z:0,speed:30,yaw:0,drifting:false,height:0,slip:.5}
  const car={x:3,z:-5,active:true,speed:8,yaw:0}
  const run=(n=1,hit=0,busy=false)=>{
    for(let i=0;i<n;i++)bonus.tick(player,[car],1/60,hit,busy)
  }
  return {player,car,save,bonus,run}
}
test('one near pass pays once, even on repeated zero crossings, with an increasing combo after a different trick',()=>{
  const {player,car,save,bonus,run}=setup()
  run()
  car.z=.1;run()
  for(let i=0;i<30;i++){car.z*=-1;run()}
  assert.equal(bonus.display.chain,1)
  assert.equal(bonus.display.points,20)
  player.drifting=true
  run(32)
  assert.equal(bonus.display.chain,2)
  player.drifting=false
  const reward=bonus.display.points
  run(270)
  assert.equal(save.balance,1250+reward)
  assert.equal(save.combo,reward)
  assert.ok(!bonus.display)
})
test('passing far away, colliding, entering a mission or leaving the car prevents a payment',()=>{
  const {player,car,save,bonus,run}=setup()
  car.x=8
  run()
  car.z=.6;run()
  assert.equal(bonus.display,null)
  player.drifting=true
  run(25)
  assert.ok(bonus.display)
  run(1,12)
  assert.ok(bonus.display.missed)
  run(15)
  run(1,0,true)
  assert.equal(bonus.display,null)
  run(15)
  player.onFoot=true
  run(240)
  assert.equal(save.balance,1250)
  assert.equal(save.combo,0)
})
