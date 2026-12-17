import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {trace} from '../src/action/trace.js'
import {createSession} from '../src/life/session.js'
import {courses,initRange} from '../src/range/state.js'
import {createPad} from '../src/gamepad.js'

const solids=JSON.parse(readFileSync(new URL('./fixtures/city.json',import.meta.url)))
function setup(raw={},settings={}){
  const sounds=[],writes=[]
  const data={version:2,opened:true,stage:4,position:{x:-14.4,z:318.5,yaw:0},...raw}
  const game=createSession(solids,e=>sounds.push(e.sound),{detail:1,...settings},{
    data,resume:true,write(slot,s){writes.push(structuredClone(s));return true}
  })
  const {life}=game,{range}=life,save=game.career.save
  const key=k=>life.key(typeof k==='number'?'Digit'+k:k.length===1?'Key'+k:k)
  function run(n,input={}){
    for(let i=0;i<n;i++)life.tick(1/60,{turn:0,gas:0,...input})
  }
  function enter(counter=false){
    key('E')
    if(!counter)run(74,{turn:-1})
    run(74,{gas:1});run(14)
    assert.equal(life.room.near.id,counter?'counter':'range')
    key('E')
    if(counter)key(5)
    assert.equal(life.panel.title,'하버 사격장')
  }
  function start(index=0){
    key(index+1)
    run(100,{aim:true})
    assert.equal(life.activityDriver,range)
    assert.equal(range.describe().phase,'play')
  }
  function play(stopAfter=Infinity){
    for(let i=0;i<200;i++){
      const a=range.describe()
      if(a.phase==='result'||a.hits>=stopAfter)return a
      if(a.reloading){run(Math.ceil(a.reloading*60)+1);continue}
      if(!a.clip){key('R');run(1);continue}
      const t=a.targets[0]
      if(!t){run(24);continue}
      if(a.course===2&&(Math.sign(t.x)!==Math.sign(a.x)||Math.abs(a.x)<2)){
        const dx=Math.sign(t.x)*3.85-a.x
        run(Math.round(60*Math.abs(dx)/4.5),{turn:Math.sign(dx)})
        continue
      }
      const angle=Math.atan2(t.x+t.v*.1-a.x,a.z-t.z)-a.yaw
      const frames=Math.round(Math.abs(angle)*60/2.3)
      if(frames>=2){run(frames,{aim:true,look:Math.sign(angle)});continue}
      run(2,{aim:true,fire:true});run(a.course===2?49:14,{aim:true})
    }
    assert.fail('round did not end')
  }
  run(24)
  return {game,life,range,save,sounds,writes,key,run,enter,start,play}
}

test('old saves and malformed training records are normalized independently',()=>{
  const s={}
  assert.deepEqual(initRange(s,null),{scores:[0,0,0],medals:[0,0,0],attempts:0})
  const raw={range:{scores:[125,-1,Infinity,100],medals:[4,1,'3'],attempts:2}}
  assert.deepEqual(initRange(s,raw),{scores:[125,0,0],medals:[3,1,0],attempts:2})
  assert.equal(raw.range.medals[0],4)
})

test('a new unarmed player can walk to the left display, borrow a pistol, reload and walk back out',()=>{
  const {game,life,range,save,sounds,run,enter,start,key}=setup({stage:1})
  range.open()
  assert.equal(life.panel,null)
  enter()
  const oldPos={...life.room.p}
  start()
  assert.equal(range.describe().clip,4)
  run(1,{aim:true,fire:true})
  assert.equal(range.describe().hits,1)
  key('R')
  run(27)
  assert.ok(range.describe().reloading>0)
  run(46)
  assert.equal(range.describe().clip,12)
  assert.ok(sounds.includes('reload')&&sounds.includes('pistol')&&sounds.includes('bulletHit'))
  key('Escape')
  assert.equal(range.active,false)
  assert.deepEqual(life.room.p,oldPos)
  assert.deepEqual(save.ammo,{})
  assert.equal(save.weapon,'fists')
  assert.equal(game.traffic.heat,0)
  run(74,{gas:-1});run(74,{turn:1});run(12)
  assert.equal(life.room.near.id,'exit')
  key('E')
  assert.equal(life.room,null)
})

test('three real weapon courses accept movement, calibrated aiming, reloads and fire, paying only the first medal',()=>{
  const ammo={pistol:{clip:3,reserve:11},smg:{clip:7,reserve:18}}
  const {game,life,range,save,key,run,enter,start,play,sounds,writes}=setup({weapon:'smg',ammo,armor:35})
  enter(true)
  const balance=save.balance,rank=save.rank,clock=save.clock
  const p={...game.p},people=life.people.map(n=>[n.id,n.hp,n.x,n.z])
  for(const [i,c] of courses.entries()){
    if(i)key('Q')
    start(i)
    const round=play()
    assert.equal(round.hits,c.size)
    assert.equal(round.medal,3)
    assert.equal(round.prize,c.prize)
    assert.equal(round.gun,c.gun)
    assert.ok(sounds.includes(c.gun))
    assert.ok(round.score>=100*c.size)
    assert.equal(round.accuracy,100)
    assert.equal(save.range.scores[i],round.score)
  }
  run(171)
  assert.equal(save.balance,balance+540)
  assert.equal(save.rank,rank+3)
  assert.equal(save.clock,clock)
  assert.equal(game.traffic.heat,0)
  assert.equal(save.armor,35)
  assert.deepEqual(save.ammo,ammo)
  assert.deepEqual(game.p,p)
  assert.deepEqual(life.people.map(n=>[n.id,n.hp,n.x,n.z]),people)
  assert.deepEqual(writes.at(-1).range.medals,[3,3,3])
  assert.equal(writes.at(-1).range.attempts,3)
  key('Enter')
  run(105)
  assert.equal(range.describe().hits,0)
  assert.equal(play().prize,0)
  assert.equal(save.balance,balance+540)
  assert.equal(save.rank,rank+3)
  assert.equal(save.range.attempts,4)
})

test('a limited run earns bronze, an unproductive retry preserves it, and a reload cannot duplicate the reward',()=>{
  const {save,key,run,enter,start,play,range,writes}=setup()
  enter();start()
  play(6);run(1900)
  const medal=range.describe()
  assert.equal(medal.medal,1)
  assert.equal(medal.prize,120)
  const cash=save.balance
  key('Enter');run(1950)
  assert.equal(range.describe().medal,0)
  assert.equal(save.balance,cash)
  assert.equal(save.range.scores[0],medal.score)
  assert.equal(save.range.medals[0],1)
  const next=setup(writes.at(-1))
  assert.equal(next.life.room.place.id,'arms')
  next.key('E');next.start()
  assert.equal(next.play().medal,3)
  assert.equal(next.save.balance,cash)
  assert.equal(next.save.range.attempts,3)
})

test('manual aiming uses the actual disk intersection even with no target lock',()=>{
  const {enter,start,range,run}=setup({},{assist:0})
  enter();start()
  const a=range.describe()
  assert.equal(a.targets[0].locked,false)
  const origin={x:0,y:1.29,z:0}
  assert.equal(trace(range.arena,origin,0,0,53).kind,'person')
  assert.equal(trace(range.arena,origin,Math.atan(.64/8),.64/8,53).kind,'wall')
  run(14,{look:1,aim:true})
  run(1,{fire:true})
  assert.equal(range.describe().hits,0)
  run(14,{look:-1,aim:true});run(10)
  run(1,{fire:true})
  assert.equal(range.describe().hits,1)
  assert.equal(range.describe().accuracy,50)
})

test('shotgun projectiles cannot pass through the divider to the opposite lane',()=>{
  const {range,enter,start,play,run}=setup()
  enter();start(2)
  play(2);run(31)
  const a=range.describe()
  assert.ok(a.x<0&&a.targets.every(t=>t.x>0))
  for(const x of [-5.15,-3.5,-2,0])for(const z of [-1.7,1.5]){
    for(const t of a.targets){
      const shot=trace(range.arena,{x,z,y:1.37},Math.atan2(t.x-x,z-t.z),0,23)
      assert.equal(shot.kind,'wall')
      assert.ok(shot.dist<12)
    }
  }
})

test('moving targets reverse at rail ends and a missed burst times out without paying',()=>{
  const {save,range,run,enter,start}=setup()
  const cash=save.balance
  enter();start(1)
  const before=range.describe().targets[0]
  run(40)
  const after=range.describe().targets[0]
  assert.ok(after.x>before.x)
  run(246)
  assert.ok(range.describe().targets[0].v<0)
  run(77,{look:1});run(32,{fire:true})
  assert.ok(range.describe().shots>4)
  assert.equal(range.describe().hits,0)
  run(1880)
  assert.equal(range.describe().phase,'result')
  assert.equal(range.describe().prize,0)
  assert.equal(save.balance,cash)
})

test('mouse right-drag survives Chromium chord capture loss and a short fire click',()=>{
  const {range,run,enter,start}=setup()
  enter();start()
  range.pointer(734,338,1200,720,true,1,2,'mouse')
  range.drag(734,338,1200,720,1,3)
  range.drag(734,338,1200,720,1,2)
  run(31)
  assert.equal(range.describe().hits,1)
  range.release(1,2,'lostpointercapture')
  range.drag(655,338,1200,720,1,2)
  range.drag(655,338,1200,720,1,3)
  range.drag(655,338,1200,720,1,2)
  run(3)
  assert.equal(range.describe().hits,2)
  range.release(1,0,'pointerup')
  run(62)
  assert.equal(range.describe().aim,false)
})

test('touch can hold movement, aim and shoot simultaneously and release without a stuck trigger',()=>{
  const {range,run,enter,start}=setup({},{touch:true})
  enter();start()
  range.pointer(88,623,1200,720,true,1,0,'touch')
  range.drag(118,606,1200,720,1,1)
  range.pointer(580,362,1200,720,true,2,0,'touch')
  range.pointer(1100,615,1200,720,true,3,0,'touch')
  run(6)
  assert.equal(range.describe().shots,1)
  assert.equal(range.describe().hits,1)
  assert.ok(range.describe().x>.02&&range.describe().z<0)
  range.release()
  run(80)
  assert.equal(range.describe().shots,1)
  assert.equal(range.describe().aim,false)
})

test('a standard gamepad steers, pitches, aims, fires, reloads and backs out',()=>{
  const {game,life,range,enter,start}=setup()
  enter();start()
  const source={index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array(16).fill(null)}
  const pad=createPad(game,k=>life.key(k),()=>{},{active:false},()=>[source])
  const step=()=>{
    const input=pad.poll(1/60,{gas:0,turn:0})
    life.tick(1/60,input)
  }
  source.buttons[6]={value:1}
  source.buttons[7]={value:1}
  step()
  assert.equal(range.describe().hits,1)
  source.buttons[7]=null
  source.buttons[2]={pressed:true}
  source.axes=[.65,0,.72,-.74]
  for(let i=0;i<10;i++)step()
  const a=range.describe()
  assert.ok(a.pitch>0&&a.yaw>0&&a.x>0&&a.reloading>0)
  source.buttons[1]={pressed:true}
  step()
  assert.equal(range.active,false)
})
