import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {createSession} from '../src/life/session.js'
import {lifeProfile} from '../src/life/state.js'
import {initLeague} from '../src/league/state.js'
import {createLeagueFX} from '../src/league/render.js'
import {racer,advance,courses,lineAt} from '../src/league/course.js'
import {commands,rivals} from '../src/league/rivals.js'
import {distance} from '../src/world.js'

const dt=1/60
function setup(raw={}){
  const events=[],writes=[]
  const lib={data:{version:2,opened:true,storyOn:false,...raw},resume:true,
    write(slot,s){writes.push(JSON.parse(JSON.stringify(s)));return true}}
  const game=createSession([],e=>events.push(e),{detail:1},lib)
  const life=game.life,league=life.league
  const run=(frames,input={})=>{
    for(let i=0;i<frames;i++)life.tick(dt,{turn:0,gas:0,...input})
  }
  const choose=n=>life.key('Digit'+n)
  const start=(course=0,personal=false)=>{
    choose(9);choose(course+1)
    assert.equal(life.panel.title,courses[course].name)
    choose(personal?1:life.panel.items.length-1)
    assert.equal(league.active,true)
    return league.race
  }
  return {game,life,league,save:game.career.save,run,start,choose,events,writes}
}

test('old profiles start with three empty records and unlock lime only after all wins',()=>{
  const old={}
  initLeague(old)
  assert.deepEqual(old.league,{best:[null,null,null],wins:[0,0,0],starts:0,podiums:0})
  const data={version:2,paint:0xc0ff39,league:{best:[-1,43.678,Infinity],wins:[1,.2,2],starts:8,podiums:-4}}
  const s=lifeProfile(data)
  assert.deepEqual(s.league,{best:[null,43.68,null],wins:[1,0,2],starts:8,podiums:0})
  assert.notEqual(s.paint,data.paint)
  data.league.wins=[1,1,1]
  assert.equal(lifeProfile(data).paint,data.paint)
})

test('cup menu respects locked tracks, police pursuit and an active call for help',()=>{
  const {choose,life,league,events,game}=setup()
  choose(9);choose(2)
  assert.equal(league.active,false)
  assert.match(events.at(-1).text,/1위/)
  game.traffic.provoke(1,game.p)
  choose(1)
  assert.match(events.at(-1).text,/경찰/)
  assert.equal(league.active,false)
  game.traffic.clear()
  life.close()
  choose(0);choose(1)
  assert.equal(life.events.active,true)
  choose(9);choose(1)
  assert.equal(league.active,false)
  assert.equal(life.events.active,true)
})

test('entering with a rental freezes the grid and cancelling returns cleanly to the curb',()=>{
  const {game,run,start,choose,league,life,save}=setup()
  const n=game.cars.length
  const own={...game.owned}
  const race=start()
  const pt={x:game.p.x,z:game.p.z}
  const loan=game.p
  assert.equal(game.cars.length,n+4)
  assert.ok(loan.leagueRental)
  assert.ok(league.cars.every(c=>c.active&&game.parking.includes(c)&&c.locked))
  assert.equal(race.order.indexOf(race.player),3)
  run(180,{gas:1,turn:1,boost:true})
  assert.equal(league.grid,false)
  assert.ok(distance(pt,game.p)<.01)
  run(47,{gas:1})
  assert.ok(distance(pt,game.p)>1)
  choose(9);choose(2)
  assert.equal(league.active,false)
  assert.equal(game.cars.length,n)
  assert.equal(game.p.onFoot,true)
  assert.ok(distance(game.p,loan)<25&&!game.field.collides(game.p,.6))
  assert.equal(game.lastRide,game.owned)
  assert.ok(!game.cars.includes(loan)&&!game.parking.includes(loan))
  assert.equal(distance(own,game.owned),0)
  assert.equal(game.owned.hp,own.hp)
  assert.equal(save.league.starts,1)
  assert.equal(life.panel,null)
})

test('personal entry retains tuning and collision damage on abort, death removes rentals',()=>{
  const {game,life,start,run,league}=setup()
  game.owned.tune=2
  const n=game.cars.length
  start(0,true)
  assert.equal(game.p,game.owned)
  assert.equal(game.cars.length,n+3)
  life.combat.damageCar(game.p,28)
  league.cancel()
  assert.equal(game.p.hp,72)
  assert.equal(game.p.tune,2)
  assert.equal(game.cars.length,n)
  const firstLocation={...game.owned}
  start()
  assert.ok([game.p,...league.cars].every(c=>distance(c,game.owned)>5))
  life.fall('death')
  run(220)
  assert.equal(game.cars.length,n)
  assert.equal(game.owned.hp,72)
  assert.equal(distance(firstLocation,game.owned),0)
  assert.equal(league.active,false)
  assert.ok(game.p.onFoot)
})

test('rivals take contact damage but do not trigger police when the player bumps them',()=>{
  const {game,life,start,run}=setup()
  const race=start()
  run(180)
  const target=race.opponents[1].car
  game.p.x=target.x;game.p.z=target.z+4.52;game.p.speed=24
  run(1,{gas:1})
  assert.ok(target.hp<100&&game.p.hp<100)
  assert.equal(game.traffic.heat,0)
  life.combat.damageCar(target,110)
  run(1)
  assert.equal(race.order.at(-1).car,target)
  assert.ok(race.order.at(-1).retired)
  life.combat.damageCar(game.p,110)
  run(1)
  assert.ok(game.p.onFoot&&!life.league.active)
  assert.equal(game.owned.hp,100)
})

test('side roads and reverse approaches cannot skip gates, two full laps are required',()=>{
  const course=courses[2]
  const g=course.gates[0],c={active:true,x:g.x+22,z:g.z+8,speed:18,yaw:0}
  const entry=racer(c,'test')
  c.z-=18
  assert.equal(advance(course,entry,1),false)
  c.x=g.x;c.yaw=Math.PI;c.z=g.z
  assert.equal(advance(course,entry,2),false)
  for(let i=0;i<course.laps*course.gates.length;i++){
    const gate=course.gates[i%course.gates.length]
    Object.assign(c,{x:gate.x,z:gate.z,yaw:gate.yaw})
    assert.equal(advance(course,entry,3+i),true)
    assert.equal(entry.passed,i+1)
    if(i<course.laps*course.gates.length-1)assert.equal(entry.finish,0)
  }
  assert.ok(entry.finish>0)
  assert.equal(entry.progress,course.laps*course.length)
  assert.ok(distance(lineAt(course,course.length),course.start)<.01)
})

test('all three grids race in live traffic, bounded speed and continuous travel through every gate',()=>{
  for(const [index,course] of courses.entries()){
    const {game,start,run,life}=setup({league:{wins:[1,1,1]}})
    const race=start(index)
    assert.equal(life.settings.shower,course.rain)
    assert.ok(life.settings.night)
    run(180)
    for(let frame=0;frame<course.limit*60&&!race.opponents.every(r=>r.finish);frame++){
      const before=race.opponents.map(r=>({x:r.car.x,z:r.car.z}))
      run(1)
      for(let i=0;i<before.length;i++){
        const c=race.opponents[i].car
        assert.ok(Math.abs(c.speed)<55&&distance(before[i],c)<1.5)
      }
    }
    assert.ok(race.opponents.every(r=>r.finish>0&&r.passed===course.gates.length*course.laps),course.id)
    assert.deepEqual(race.order.map(r=>r.name).at(-1),'리오')
    assert.ok(game.cars.some(c=>c.kind==='taxi'&&c.active))
  }
})

test('a keyboard-only driving line can overtake, finish, earn money and unlock the wet circuit',()=>{
  const {game,start,league,life,save,run,writes}=setup()
  run(24)
  const race=start()
  const {player}=race
  const money=save.balance
  run(180)
  player.driver={...rivals[1],lane:0,pace:1.22,corner:15.4,reaction:0}
  for(let step=0;step<600&&league.active;step++){
    const {turn,gas}=commands({cars:[],career:game.career},race,player,5*dt)
    const boost=gas>.99&&Math.abs(turn)<.055&&game.p.speed>4&&game.p.speed<19
    run(5,{turn:Math.abs(turn)>.17?Math.sign(turn):0,gas:gas>.11?1:gas<-.3?-1:0,boost})
  }
  assert.equal(league.active,false)
  assert.match(life.panel.title,/1위/)
  assert.ok(save.balance>=money+courses[0].reward)
  assert.equal(save.league.wins[0],1)
  assert.ok(save.league.best[0]>15&&save.league.best[0]<40)
  assert.equal(writes.at(-1).league.wins[0],1)
  life.key('Digit1')
  assert.equal(life.panel.title,courses[1].name)
})

test('arch lights, turn boards and rival markers have finite transforms and disappear on reset',()=>{
  const {game,start,run,league}=setup({league:{wins:[1,1,0]}})
  const scene=new Scene(),fx=createLeagueFX(scene,game)
  const race=start(1)
  run(180)
  for(const gate of race.course.gates){
    Object.assign(game.p,{x:gate.x,z:gate.z,yaw:gate.yaw,speed:15})
    fx(game.time)
    scene.updateMatrixWorld()
    assert.ok(scene.children.some(o=>o.visible))
    for(const o of scene.children){
      assert.ok(o.matrixWorld.elements.every(Number.isFinite))
      if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
    }
    run(1)
    if(!league.active)break
  }
  league.reset()
  fx(game.time)
  assert.ok(scene.children.every(o=>!o.visible))
})
