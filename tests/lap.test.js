import test from 'node:test'
import assert from 'node:assert/strict'
import {tracePoint,savedLap,startLap} from '../src/lap.js'
import {profile} from '../src/career.js'
import nova from '../src/nova.json' with {type:'json'}

test('lap samples are bounded and invalid records do not discard legitimate progress',()=>{
  const time=nova.splits.at(-1)
  assert.deepEqual(savedLap(nova,time),nova)
  for(const invalid of [null,{}, {...nova,car:'__proto__'}, {...nova,car:[]},
    {...nova,samples:[...nova.samples,99]}, {...nova,splits:[1,2,3,4,3,6,time]},
    {...nova,samples:[-15001,...nova.samples.slice(1)]}]){
    const p=profile({balance:910,lap:invalid,best:{race:time}})
    assert.equal(p.lap,null)
    assert.equal(p.best.race,time)
    assert.equal(p.balance,910)
  }
  assert.equal(savedLap(nova,time-.07),null)
})
test('road recovery is a cut and headings use the short way across 180 degrees',()=>{
  const lap={samples:[0,0,3130,0, 20,0,-3130,0, 900,700,0,0],car:'comet'}
  const first=tracePoint(lap,.05)
  assert.ok(Math.abs(first.yaw-Math.PI)<1e-3)
  assert.equal(first.x,.5)
  assert.equal(tracePoint(lap,.15).x,1)
  assert.equal(tracePoint(lap,.2).x,45)
})
test('the first race shows Nova, a completed lap becomes a non-colliding personal ghost',()=>{
  const p={x:1,z:0,yaw:0,height:0},trial=startLap(p,'classic')
  assert.equal(trial.name,'NOVA')
  assert.ok(trial.ghost.z<130)
  for(let i=1;i<=85;i++){
    p.z=-i/2
    trial.step(p,i/60)
    if(!(i%12))trial.gate(p,i/12-1,i/60)
  }
  const best=savedLap(trial.recorded,84/60)
  assert.ok(best)
  const retry=startLap(p,'comet',best)
  assert.equal(retry.ghost.kind,'classic')
  assert.equal(retry.name,'BEST')
  retry.step(p,.4)
  assert.equal(retry.ghost.z,-12)
  retry.gate(p,1,.45)
  assert.ok(Math.abs(retry.delta.value-.05)<1e-5)
  retry.step(p,1.5)
  assert.equal(retry.ghost,null)
})
