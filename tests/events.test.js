import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {createSession} from '../src/life/session.js'
import {createEventFX} from '../src/events/render.js'
import {calls} from '../src/events/calls.js'
import {distance} from '../src/world.js'

function setup(rescue=0){
  const log=[],writes=[]
  const notify=e=>log.push(e)
  const lib={data:{version:2,opened:true,storyOn:false,rescue},resume:true,write(slot,s){writes.push(s.rescue);return true}}
  const game=createSession([],notify,{detail:1},lib)
  const life=game.life
  const events=life.events
  const save=game.career.save
  const key=()=>life.key('KeyE')
  const stand=(point,angle=point.yaw||0)=>game.stand({...point,yaw:angle})
  const run=(frames,input={})=>{
    for(let i=0;i<frames;i++)life.tick(1/60,{gas:0,turn:0,...input})
  }
  function accept(id){
    life.key('Digit0')
    const title=calls.find(x=>x.id===id)?.name||'구조반 연속 출동'
    const row=life.panel.items.find(x=>x.name.endsWith(title))
    assert.ok(row,title)
    row.run()
    return events.current
  }
  return {game,life,events,save,log,writes,run,stand,key,accept}
}
function firstAid({events,game,run,key,stand}){
  const c=events.current
  assert.equal(c.id,'medic')
  stand(c.site.at(-1.8,1.14))
  run(1)
  key()
  assert.equal(c.stage,'care')
  key()
  assert.equal(c.pulses,0)
  run(31)
  for(let i=1;i<=3;i++){
    assert.ok(c.green,'beat '+i)
    key()
    assert.equal(c.pulses,i)
    if(i<3){
      key()
      assert.equal(c.pulses,i)
      run(68)
    }
  }
  assert.ok(c.done)
  assert.ok(!c.person.dead&&c.person.hp>0)
  assert.equal(game.traffic.heat,0)
}
function push({events,run,key,stand,game}){
  const c=events.current
  assert.equal(c.id,'push')
  stand(c.site.at(-3.7))
  run(1)
  key()
  assert.equal(c.stage,'push')
  run(21)
  assert.equal(c.moved,0)
  assert.ok(c.car.locked)
  run(60,{gas:1})
  assert.ok(c.moved>1&&c.moved<6)
  assert.ok(distance(game.p,c.car)<4)
  run(135,{gas:1})
  assert.ok(c.done)
  assert.ok(distance(c.bay,c.car)<.1)
}
function extinguish({events,run,key,stand,life}){
  const c=events.current
  assert.equal(c.id,'fire')
  stand(c.tool)
  run(1)
  assert.ok(!c.car.burning)
  key()
  assert.ok(c.car.burning>18)
  run(8)
  assert.ok(life.response.units.some(u=>u.kind==='firetruck'&&u.active))
  assert.equal(c.progress,0)
  run(70,{aim:true})
  assert.ok(c.spraying&&c.progress>.4&&c.progress<1)
  run(53,{aim:true})
  assert.ok(c.done)
  assert.ok(!c.car.wreck&&!c.car.burning&&c.car.hp===16)
}

test('phone dispatch requires real CPR timing and pays once after recovery',()=>{
  const env=setup()
  const {save,events,accept,writes,run}=env
  const balance=save.balance
  const c=accept('medic')
  assert.equal(events.goal,c.person)
  assert.equal(save.balance,balance)
  firstAid(env)
  assert.equal(save.balance,balance+c.pay)
  assert.equal(save.rescue,1)
  assert.ok(writes.includes(1))
  assert.equal(events.active,false)
  run(380)
  assert.equal(save.balance,balance+c.pay)
})

test('unattended medical calls leave the payout to the arriving crew',()=>{
  const {accept,save,run,key,stand,events}=setup()
  const c=accept('medic')
  const balance=save.balance
  stand(c.site.at(-2,1))
  key()
  run(600)
  assert.equal(events.active,false)
  assert.equal(save.rescue,0)
  assert.equal(save.balance,balance)
})

test('foam requires line-up and continuous aiming and respects the rescue deadline',()=>{
  const env=setup()
  env.accept('fire')
  extinguish(env)
  assert.equal(env.save.rescue,1)
  assert.equal(env.events.active,false)
})

test('walking pressure moves the actual stalled taxi into its marked bay',()=>{
  const env=setup()
  env.accept('push')
  push(env)
  assert.equal(env.save.rescue,1)
  assert.equal(env.events.active,false)
})

test('the bag physically drops after a melee fight and has to be returned',()=>{
  const {life,accept,save,stand,run,key,events}=setup()
  const c=accept('bag')
  assert.equal(c.items.length,0)
  stand(c.site.at(6.82,.74),c.site.yaw)
  run(90,{melee:true})
  assert.equal(c.bandit.hp,0)
  assert.equal(c.items.length,1)
  stand(c.items[0])
  run(1)
  key()
  assert.equal(events.goal,c.person)
  assert.equal(save.rescue,0)
  stand(c.site.at(-1.5,.8))
  run(1)
  key()
  assert.equal(save.rescue,1)
  assert.ok(life.line.text.length>10)
  run(550)
  assert.ok(!life.people.includes(c.person)&&!life.people.includes(c.bandit))
})

test('film is collected at three locations before the photographer pays',()=>{
  const {stand,run,key,accept,save,events}=setup()
  const c=accept('film')
  stand(c.person)
  assert.equal(events.prompt(),null)
  for(let count=3;count>0;count--){
    stand(c.items.at(-1))
    run(1)
    key()
    assert.equal(c.items.length,count-1)
    assert.equal(save.rescue,0)
  }
  stand(c.site.at(-1.7))
  run(1)
  key()
  assert.equal(save.rescue,1)
  assert.equal(events.goal,null)
})

test('three-call shift unlocks after two rescues and awards its bonus once',()=>{
  const locked=setup(1)
  locked.accept('shift')
  assert.equal(locked.events.active,false)
  const env=setup(2)
  const balance=env.save.balance
  env.accept('shift')
  firstAid(env)
  push(env)
  extinguish(env)
  assert.equal(env.save.rescue,5)
  assert.equal(env.save.balance,balance+165+145+190+260)
  assert.equal(env.events.active,false)
})

test('ambient calls are optional and cancelled calls remove only their own actors and vehicles',()=>{
  const {run,save,game,life,events,accept}=setup()
  const count=game.cars.length,actors=life.people.length
  const balance=save.balance
  run(3260)
  assert.ok(events.current&&!events.active&&!events.goal)
  assert.equal(save.balance,balance)
  assert.equal(game.traffic.heat,0)
  const other=life.society.spawn('gang',-272,0,{tag:'story'})
  events.reset()
  assert.equal(game.cars.length,count)
  assert.equal(life.people.length,actors+1)
  assert.ok(life.people.includes(other))
  const c=accept('fire')
  assert.ok(c.car.active)
  events.board()
  life.panel.items.find(e=>e.name==='접수 중단').run()
  assert.equal(game.cars.length,count)
  assert.equal(save.balance,balance)
})

test('active jobs and wanted status prevent accepting an incident',()=>{
  const {game,life,events,accept}=setup()
  game.traffic.provoke(2,game.p)
  accept('medic')
  assert.equal(events.active,false)
  life.close()
  game.traffic.clear()
  game.taxi={current:{stop:{x:0,z:0}}}
  accept('bag')
  assert.equal(events.active,false)
  assert.equal(events.current,null)
  life.close()
})

test('each incident renders its own markers with finite transforms and resets cleanly',()=>{
  const {events,game,accept,run,stand,key}=setup()
  const scene=new Scene(),paint=createEventFX(scene,game)
  for(const def of calls){
    const c=accept(def.id)
    stand(c.site.at(-1.7,.92))
    if(c.id==='medic')key()
    run(20)
    paint(game.time,.4)
    for(const b of scene.children){
      assert.ok(b.instanceMatrix.array.subarray(0,b.count*16).every(Number.isFinite))
    }
    events.reset()
    paint(game.time)
    assert.ok(scene.children.every(b=>!b.visible))
  }
})
