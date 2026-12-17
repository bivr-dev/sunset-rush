import test from 'node:test'
import assert from 'node:assert/strict'
import {createGame} from '../src/game.js'
import {SPAWN} from '../src/world.js'
const run=(g,n,input={})=>{
  for(let i=0;i<n;i++)g.tick(1/60,{turn:0,gas:0,...input})
}
test('Rio can exit, sprint, jump and drive the parked coupe',()=>{
  const g=createGame([])
  g.action('KeyE')
  assert.ok(g.p.onFoot)
  assert.equal(g.adjacent().kind,'comet')
  run(g,38,{gas:1})
  g.action('Space')
  run(g,16,{turn:-1,boost:true})
  assert.ok(g.p.height>.8)
  run(g,62,{turn:-1,boost:true})
  assert.equal(g.adjacent().kind,'classic')
  g.action('KeyE')
  assert.equal(g.p.kind,'classic')
  run(g,45,{gas:1})
  assert.ok(!g.p.onFoot && g.p.speed>5)
  assert.equal(g.cars.filter(c=>c.id==='rio').length,1)
})
test('blocked driver door uses the far side, and high speed prevents getting out',()=>{
  const g=createGame([{x:.53,z:249,w:1,d:7,h:2}])
  g.action('KeyE')
  assert.ok(g.p.onFoot && g.p.x>SPAWN.x)
  g.action('KeyE')
  run(g,60,{gas:1})
  g.action('KeyE')
  assert.equal(g.p.onFoot,false)
})
test('the pier can be driven on but the water cannot',()=>{
  const g=createGame([])
  g.relocate({x:29,z:0,yaw:Math.PI/2})
  run(g,210,{gas:1,boost:true})
  assert.ok(g.p.x>65 && g.p.x<=117)
  g.relocate({x:29,z:80,yaw:Math.PI/2})
  run(g,210,{gas:1})
  assert.ok(g.p.x<=54)
})
test('pursuit arrests a stationary driver and clears for a new attempt',()=>{
  const g=createGame([])
  g.action('KeyH')
  run(g,60)
  assert.ok(g.traffic.heat>0)
  run(g,350)
  assert.equal(g.traffic.heat,0)
  assert.equal(g.traffic.busted,0)
})
test('road recovery cannot finish either of the surf radio jumps',()=>{
  for(const before of [6.5,17.45]){
    const game=createGame([])
    game.startJob(2)
    run(game,Math.round(before*60),{gas:1})
    const active=game.career.active
    assert.ok(active?.jumping,`air at ${before}s, z=${game.p.z}`)
    const index=active.next
    const cash=game.balance
    game.action('KeyT')
    run(game,6)
    assert.equal(game.career.active?.next,index)
    assert.ok(!active.jumping)
    assert.equal(game.balance,cash)
    assert.equal(game.career.save.best.stunt,undefined)
  }
})
test('a runner is supported by the slope and lands after leaving the ramp',()=>{
  const game=createGame([])
  game.startJob(2)
  game.action('KeyE')
  const forward={gas:1,boost:true}
  run(game,756,forward)
  assert.ok(game.p.onFoot&&game.p.rampHeight>.9&&game.p.height===0)
  run(game,32,forward)
  assert.ok(game.p.height>1.3&&game.p.rampHeight===0)
  run(game,35,forward)
  assert.equal(game.p.height,0)
  assert.equal(game.career.active.next,0)
})
