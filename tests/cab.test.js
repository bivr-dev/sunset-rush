import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {createSession} from '../src/life/session.js'
import {carState} from '../src/driving.js'
import {price,stops} from '../src/dispatch/index.js'
import {createCabFX} from '../src/dispatch/render.js'
import {nearestStop,plan,sample} from '../src/dispatch/route.js'
import {distance} from '../src/world.js'

const dt=1/60
function setup(raw={},solids=[]){
  const events=[],writes=[]
  const lib={data:{version:2,opened:true,storyOn:false,...raw},resume:true,
    write(slot,s){writes.push(JSON.parse(JSON.stringify(s)));return true}}
  const game=createSession(solids,e=>events.push(e),{detail:1},lib)
  const life=game.life,cab=life.cab
  const tick=(input={})=>life.tick(dt,{turn:0,gas:0,...input})
  const run=(n,input)=>{for(let i=0;i<n;i++)tick(input)}
  const key=k=>life.key(k.length===1?'Digit'+k:k)
  function book(section='3',destination='3'){
    key('6')
    assert.equal(life.panel.title,'옐로 캡 호출')
    key(section);key(destination)
    return cab.current
  }
  function board(){
    for(let i=0;i<60*30&&cab.active&&!cab.current.ready;i++)tick()
    assert.equal(cab.current?.ready,true)
    assert.match(cab.prompt().name,/탑승/)
    key('KeyE')
    assert.equal(cab.riding,true)
  }
  run(24)
  return {game,life,cab,tick,run,key,book,board,writes,events,save:game.career.save}
}

test('all 18 destinations have legal curb stops and a continuous street path between distinct stops',()=>{
  const {game}=setup()
  assert.equal(stops.length,18)
  const points=stops.map(dest=>nearestStop(game,dest))
  for(const a of points)for(const b of points){
    if(a===b)continue
    const path=plan(a,b)
    assert.ok(path.length>0&&distance(sample(path,0),a)<.01&&distance(sample(path,path.length),b)<.01)
    assert.ok(path.points.every(p=>Number.isFinite(p.s)&&p.x>= -586&&p.x<=10&&Math.abs(p.z)<=394))
    assert.ok(path.lights.every((l,i)=>l.end>l.s&&(i===0||path.lights[i-1].end<l.s)))
  }
})

test('phone reservation gives a real approaching taxi, no charge until boarding, free cancellation',()=>{
  const {life,game,cab,key,tick,save}=setup()
  const n=game.cars.length,balance=save.balance
  for(const k of ['Tab','KeyW','KeyD','Enter','3','3'])key(k)
  const c=cab.current
  assert.equal(c.destination.id,'club')
  const start=distance(c.car,c.from)
  assert.ok(start>10&&game.parking.includes(c.car))
  assert.equal(cab.riding,false)
  for(let i=0;i<90;i++){
    const p={...c.car}
    tick()
    assert.ok(distance(p,c.car)<.3)
  }
  assert.ok(distance(c.car,c.from)<start-5)
  assert.equal(save.balance,balance)
  assert.equal(game.p.onFoot,true)
  key('6');key('2')
  assert.equal(game.cars.length,n)
  assert.equal(life.panel,null)
  assert.equal(cab.active,false)
  assert.equal(save.balance,balance)
})

test('driver observes red lights, turns on real roads and drops the passenger at the club door',()=>{
  const {game,life,cab,book,board,tick,run,save,writes}=setup()
  const own={...game.owned},before=game.cars.length
  const c=book()
  board()
  assert.equal(game.p,c.car)
  assert.equal(save.balance,140-c.fare)
  assert.equal(game.taxi.current,null)
  let waiting=0,turns=0,moving=0
  for(let i=0;i<60*105&&cab.active;i++){
    const pos={...c.car}
    tick({gas:-1,turn:-1,boost:true})
    if(c.trip.signal==='red'&&Math.abs(c.car.speed)<.6)waiting++
    if(c.trip.reason==='유턴')turns++
    if(c.car.speed>10)moving++
    assert.ok(distance(c.car,pos)<.55)
    assert.ok(!c.car.boost)
  }
  assert.ok(waiting>30&&turns>0&&moving>75)
  assert.equal(cab.active,false)
  assert.ok(game.p.onFoot&&distance(game.p,c.destination)<3.45)
  assert.match(life.prompt().name,/클럽/)
  assert.equal(game.traffic.heat,0)
  assert.equal(game.owned.hp,own.hp)
  assert.equal(distance(game.owned,own),0)
  assert.equal(writes.at(-1).position.driving,false)
  run(380)
  assert.equal(game.cars.length,before)
  assert.equal(game.lastRide,game.owned)
})

test('fare tiers match the reputation ladder and travel creates no driver shift or reputation',()=>{
  assert.deepEqual([0,10,25,50,100].map(rank=>price(336,rank)),[20,19,18,17,16])
  const {game,life,cab,save,book,board,key,run}=setup({rank:100})
  const c=book('2','3'),balance=save.balance
  assert.equal(c.fare,price(c.route.length,100))
  board()
  run(60)
  const clock=save.clock
  key('Space')
  assert.ok(game.p.onFoot&&!cab.riding&&!cab.active)
  assert.ok(!game.field.collides(game.p,.6)&&distance(game.p,c.destination)<3.45)
  assert.match(life.prompt().name,/저택/)
  assert.equal(save.balance,balance-c.fare)
  assert.equal(save.rides,0)
  assert.equal(save.rank,100)
  assert.ok(save.clock>clock+30)
  assert.equal(game.taxi.current,null)
})

test('early stop automatically pulls up, bills by distance and leaves room to walk',()=>{
  const {game,life,cab,book,board,key,tick,run,save}=setup()
  const c=book('4','4')
  board()
  run(104)
  key('KeyE')
  assert.ok(c.trip.stopAt>c.trip.s)
  for(let i=0;i<1800&&cab.active;i++)tick()
  assert.ok(!cab.active&&game.p.onFoot)
  assert.ok(distance(game.p,c.destination)>50)
  assert.equal(save.balance,140-price(c.trip.s,0))
  assert.ok(save.balance>140-c.fare&&save.balance<140)
  assert.ok(distance(game.p,c.car)>2.6&&!game.field.collides(game.p,.5))
  const pt={...game.p}
  run(45,{gas:1})
  assert.ok(distance(game.p,pt)>1)
  assert.match(save.log[0].name,/반환/)
})

test('a trip to the waterfront ends on dry land and keeps walking directions to the pier',()=>{
  const {game,cab,life,book,board,key}=setup()
  const c=book('4','2')
  board()
  key('Space')
  assert.equal(cab.active,false)
  assert.equal(game.waypoint,c.destination)
  assert.equal(game.waypoint.id,'pier')
  assert.ok(game.p.onFoot&&!game.p.swim)
  assert.equal(life.room,null)
})

test('cannot order a cab without cash, during a pursuit, or in a second activity',()=>{
  const {game,life,cab,key,book,events,save}=setup({balance:0})
  assert.equal(book(),null)
  assert.match(events.at(-1).text,/현금/)
  life.close()
  game.traffic.provoke(1,game.p)
  key('6')
  assert.equal(life.panel,null)
  assert.match(events.at(-1).text,/경찰/)
  game.traffic.clear()
  save.balance=140
  book()
  key('9')
  assert.match(life.panel.title,/옐로 캡/)
  assert.equal(life.league.active,false)
  life.close()
  key('0')
  assert.match(life.panel.title,/옐로 캡/)
  assert.equal(life.events.active,false)
  life.close()
  assert.equal(cab.active,true)
  life.fall('arrest')
  assert.equal(cab.active,false)
})

test('a blocked boarding area can be cleared by moving and no meter runs while waiting',()=>{
  const {game,cab,book,tick,run,save}=setup()
  const c=book()
  const p={...game.p}
  game.stand({x:c.from.x,z:c.from.z-14})
  run(210)
  assert.ok(c.car.speed<1.2&&distance(game.p,c.car)>2)
  game.stand(p)
  for(let i=0;i<850&&!c.ready;i++)tick()
  assert.equal(c.ready,true)
  run(220)
  assert.equal(save.balance,140)
  assert.equal(cab.riding,false)
})

test('wayfinding props and driver markers stay finite and release after cancellation',()=>{
  const {game,cab,book,run}=setup()
  const scene=new Scene(),paint=createCabFX(scene,game)
  book()
  run(10)
  paint(game.time)
  scene.updateMatrixWorld()
  assert.ok(scene.children.some(o=>o.visible))
  for(const o of scene.children){
    assert.ok(o.matrixWorld.elements.every(Number.isFinite))
    if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  }
  cab.reset()
  paint(game.time)
  assert.ok(scene.children.every(o=>!o.visible))
})

test('the driver changes lane when a parked car completely blocks its path',()=>{
  const {game,cab,book,board,tick}=setup()
  const c=book()
  board()
  const point=sample(c.trip.path,77)
  const parked=game.addPark(carState({...point,id:'obstacle',kind:'sedan',active:true,
    yaw:Math.atan2(point.fx,-point.fz),hp:100}))
  const impact=game.life.combat.impact
  const contacts=[]
  game.life.combat.impact=(a,force,b)=>{
    if(a===parked||b===parked)contacts.push(a===parked?b:a)
    return impact(a,force,b)
  }
  let gap=Infinity
  for(let n=0;n<60*80&&cab.active;n++){
    tick()
    gap=Math.min(gap,distance(c.car,parked))
  }
  assert.ok(!cab.active&&game.p.onFoot)
  assert.ok(gap>2.42)
  assert.equal(c.car.hp,100)
  assert.ok(!contacts.includes(c.car))
})
