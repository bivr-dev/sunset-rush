import test from 'node:test'
import assert from 'node:assert/strict'
import {profile,createCareer,tapes,paints,catalog,jobs} from '../src/career.js'
import {createGame} from '../src/game.js'
import {SPAWN} from '../src/world.js'

const delta=1/60
const idle={turn:0,gas:0}
function sim(g,frames,input=idle) {
  for(let i=0;i<frames;i++)g.tick(delta,input)
}
test('invalid save fields are isolated, tape and vehicle lists are validated',()=>{
  assert.deepEqual(profile(null),profile())
  const p=profile({balance:-10,owned:['rocket','patrol','van','van'],kind:'patrol',paint:'pink',record:11,escapes:'3',tapes:[0,0,1,'2',999],best:{pier:12,stunt:-1,race:1e12,anything:0}})
  assert.deepEqual(p,{...profile(),owned:['comet','van'],tapes:[0,1],best:{pier:12}})
})
test('tapes award cash once and the unlocked Interceptor can be re-entered',()=>{
  const save=profile()
  let latest
  const c=createCareer(save,()=>{},v=>latest=profile(v))
  for(const item of tapes){
    assert.ok(!save.owned.includes('patrol'))
    for(let i=0;i<3;i++)c.step(item,delta)
  }
  assert.deepEqual(c.remaining,[])
  assert.equal(latest.balance,1250+180*tapes.length)
  assert.deepEqual(latest,save)
  const g=createGame([],undefined,latest)
  assert.equal(g.equip('patrol',paints[4]),true)
  g.action('KeyE')
  assert.equal(g.adjacent().kind,'patrol')
  g.action('KeyE')
  assert.equal(g.p.kind,'patrol')
})
test('garage bills only once and rejects unavailable cars, unlisted paint and sales during a pursuit',()=>{
  const save=profile()
  const g=createGame([],undefined,save)
  assert.equal(g.equip('patrol',paints[1]),false)
  assert.equal(g.equip('comet',-1),false)
  assert.equal(g.equip('classic',paints[1]),true)
  g.equip('classic',paints[6])
  assert.equal(g.balance,1250-catalog.find(c=>c.kind==='classic').price)
  assert.equal(g.equip('van',paints[0]),false)
  assert.equal(g.p.paint,paints[6])
  g.action('KeyH')
  assert.equal(g.equip('comet',paints[1]),false)
  assert.equal(g.startJob(1),false)
})
test('a mission waits for motion, cannot be overwritten by a shortcut and times out',()=>{
  const g=createGame([])
  g.startJob(0)
  sim(g,60)
  assert.equal(g.career.active.elapsed,0)
  assert.equal(g.startJob(1),false)
  const c=g.career
  c.step({...SPAWN,speed:2},1)
  c.step(SPAWN,60)
  assert.equal(c.results.won,false)
  assert.equal(c.results.reason,'시간 초과')
  c.step(SPAWN,7.5)
  assert.equal(c.results,null)
})
test('delivery must clear checkpoints in order and personal best survives a slower replay',()=>{
  const save=profile()
  const c=createCareer(save,()=>{},()=>{})
  for(const dt of [1,2]){
    const job=c.start(0)
    const tick=pt=>c.step({...pt,speed:15},dt)
    tick(job.stops.at(-1))
    assert.equal(c.active.next,0)
    for(const pt of job.stops)tick(pt)
    assert.equal(c.results.won,true)
    assert.equal(c.results.record,dt===1)
    assert.equal(save.best.pier,5)
  }
  assert.equal(save.balance,1250+2*jobs[0].reward)
})
test('the cinema delivery needs an exit and both stunt ramps require landings',()=>{
  const c=createCareer(profile(),()=>{},()=>{})
  const film=c.start(4)
  for(const pt of film.stops)c.step({...pt,speed:7},delta)
  assert.ok(!c.results)
  c.step({...film.stops.at(-1),onFoot:true},delta)
  assert.equal(c.results.won,true)
  const jump=c.start(2)
  for(const pt of jump.stops){
    c.step({...pt,speed:16,height:0},delta)
    c.step({...pt,speed:16,height:2},delta,false,pt)
    assert.ok(c.active.jumping)
    assert.equal(c.results,null)
    c.step({...pt,speed:16,height:0},delta)
  }
  assert.equal(c.results.won,true)
})
test('road recovery leaves a parked car in place and avoids landing on it',()=>{
  const g=createGame([])
  g.action('KeyE')
  const car=g.cars.find(c=>c!==g.lastRide&&c.active)
  Object.assign(car,{...SPAWN})
  g.action('KeyT')
  assert.ok(Math.hypot(g.p.x-car.x,g.p.z-car.z)>5)
  assert.equal(g.p.onFoot,false)
})
