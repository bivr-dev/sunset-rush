import test from 'node:test'
import assert from 'node:assert/strict'
import {createGame} from '../src/game.js'
import {createMarine} from '../src/marine/index.js'
import {clear,walkWater} from '../src/marine/navigation.js'
import {slipway,islands,marks} from '../src/marine/chart.js'
import {createIsland} from '../src/island/index.js'
import {initIsland,channels,radioIsland,booth,grill,landing,rest,mooring} from '../src/island/state.js'
import {distance} from '../src/world.js'

function fixture(raw={}){
  const notes=[],saves=[]
  const game=createGame([],e=>notes.push(e)),s=game.career.save
  Object.assign(s,{fleet:{},balance:1470,rank:0,hp:56,day:1,clock:1132,profit:0,reefs:[]})
  initIsland(s,{island:raw})
  game.career.persist=()=>saves.push(JSON.parse(JSON.stringify(s.island)))
  const life=game.life={
    settings:{},people:[],combat:{impact:(p,f)=>notes.push({force:f})},
    open(panel,selected=0){life.panel=panel;panel.selected=selected},
    close(){life.panel=null},
    panels:{station:id=>{life.settings.station=id},radio:()=>{}},
    money:{
      earn(amount,k,rank){s.balance+=amount;s.rank+=rank;game.career.persist()},
      pay(amount,k){if(amount>s.balance)return false;s.balance-=amount;return true},
      advance(min){s.clock+=min;s.day+=Math.floor(s.clock/1440);s.clock%=1440}
    }
  }
  const marine=life.marine=createMarine(game,e=>notes.push(e))
  const isle=life.island=createIsland(game,e=>notes.push(e))
  function stand(point,dx=0,dz=0){
    game.stand({...point,x:point.x+dx,z:point.z+dz})
    marine.boundary(game.p)
    isle.tick()
  }
  function walk(n,input={}){
    for(let i=0;i<n;i++){
      game.tick(1/60,{gas:0,turn:0,...input})
      marine.tick(1/60)
    }
  }
  const act=()=>{const p=isle.prompt();assert.ok(p,'interaction at '+game.p.x+', '+game.p.z);p.run()}
  const press=(i=0)=>life.panel.items[i].run()
  return {game,s,life,marine,isle,stand,walk,act,press,notes,saves}
}

test('new island leaves the three relay gates and original two caches in place',()=>{
  assert.deepEqual(islands.slice(0,3).map(o=>o.name),['수평선 열쇠섬','인디고 암초','폐등대'])
  assert.equal(islands.at(-1),radioIsland)
  assert.ok(clear(mooring.x,mooring.z,1.7))
  for(const p of marks)assert.ok(distance(p,radioIsland)>100)
  assert.ok(!clear(radioIsland.x,radioIsland.z,1))
  assert.deepEqual(islands.filter(o=>o.cache).map(o=>o.cache.amount),[420,620])
})
test('a free launch can berth, wait for the player, cross the bay and return to the pier',()=>{
  const {game,s,marine,isle,stand,walk,notes}=fixture()
  stand(slipway)
  game.action('KeyE')
  assert.equal(game.p,marine.boat)
  for(const [n,gas,turn,hand] of [[44,0,1],[72,1,1],[344,1,0],[4,1,-1],[7,1,0],[70,0,0,true]])walk(n,{gas,turn,hand})
  assert.ok(distance(game.p,mooring)<3)
  game.action('KeyE')
  walk(6)
  assert.ok(isle.ashore&&s.island.seen)
  assert.equal(game.adjacent(),marine.boat)
  game.action('KeyE')
  walk(274,{turn:1})
  walk(411,{gas:1})
  walk(79,{hand:true})
  game.action('KeyE')
  assert.ok(game.p.x<65&&game.p.onFoot&&!game.p.swim)
  assert.ok(!isle.ashore)
  assert.equal(notes.filter(e=>e.force>5).length,0)
})
test('swimmers climb the sand, can walk back out and call the launch at the dock',()=>{
  const {game,marine,isle,walk,stand}=fixture()
  stand({x:53.4,z:340,yaw:Math.PI/2})
  walk(340,{gas:1,boost:true})
  assert.ok(game.p.swim)
  walk(746,{gas:1,boost:true})
  assert.ok(isle.ashore&&!game.p.swim&&game.p.groundY>.2)
  walk(109,{gas:-1,boost:true})
  assert.ok(game.p.swim)
  stand(landing)
  assert.equal(game.adjacent(),marine.boat)
  assert.ok(distance(marine.boat,mooring)<.01)
})
test('one dial cannot be forged by guessing before finding its tape',()=>{
  const {s,life,stand,act,press}=fixture()
  const a=channels[0]
  stand(a.dish,1.58,0);act()
  assert.equal(life.panel.type,'talk')
  press()
  assert.equal(s.island.tapes,0)
  stand(a.tape,1.5,0);act();press()
  assert.equal(s.island.tapes,1)
  stand(a.dish,1.58,0);act();press()
  assert.equal(s.island.locked,0)
  assert.equal(life.panel.type,'radio')
  life.panel.items[0].step(-1)
  assert.equal(s.island.dials[0],9)
  press()
  assert.equal(s.island.locked,1)
})
test('three signals can be found out of order and the reward is paid exactly once',()=>{
  const {s,life,isle,stand,act,press}=fixture()
  for(const i of [2,0,1]){
    const a=channels[i]
    stand(a.tape,-1.39,0);act();press()
    stand(a.dish,1.53,0);act()
    for(let j=0;j<a.digit;j++)press(1)
    press(0)
    press()
  }
  assert.equal(isle.describe().frequency,'93.7')
  assert.equal(s.island.online,false)
  stand(booth,0,2)
  act()
  const connect=life.panel.items[0].run
  connect();connect()
  assert.ok(s.island.online)
  assert.deepEqual([s.balance,s.rank,life.settings.station],[1920,4,5])
  assert.deepEqual(s.reefs,[])
})
test('studio purchase, grill, rest and sponsored broadcasts are gated by ownership and game day',()=>{
  const {s,life,stand,act,press}=fixture({online:true})
  stand(booth,0,1.56);act();press(2);press()
  assert.equal(s.island.owned,false)
  assert.equal(s.balance,1470)
  s.balance=2070
  press()
  assert.ok(s.island.owned)
  assert.equal(s.balance,270)
  life.close()
  stand(booth,0,1.56);act();press(2)
  assert.equal(s.balance,270)
  stand(grill,0,-1.68);act()
  assert.equal(s.hp,100)
  s.hp=62
  act()
  assert.equal(s.hp,62)
  stand(rest,0,1.73);act()
  assert.equal(s.day,2)
  assert.equal(s.hp,100)
  stand(booth,0,1.86);act();press(2)
  const send=life.panel.items[0].run
  send();send()
  assert.deepEqual([s.balance,s.profit,s.rank,s.island.paidDay],[510,240,1,2])
})
test('shore saves safely respawn with a boat without restoring invalid or partial progress as finished',()=>{
  const {s,isle,game,marine}=fixture({seen:true,onShore:true,owned:true,online:false,tapes:1,locked:7,dials:[0,99,NaN]})
  assert.deepEqual(s.island.dials,[9,0,0])
  assert.equal(s.island.owned,false)
  assert.equal(s.island.locked,1)
  assert.ok(isle.restore())
  assert.equal(isle.ashore,true)
  assert.equal(game.adjacent(),marine.boat)
  assert.ok(distance(game.p,landing)<.01)
  assert.ok(walkWater(game.p,marine.boats))
  assert.equal(game.p.swim,false)
})
test('the messages acknowledge both story endings',()=>{
  const {s,life,stand,act,press}=fixture({online:true})
  stand(booth,0,1.76)
  s.routeChoice='public'
  act();press(1)
  assert.match(life.panel.desc,/포트 인디고/)
  s.routeChoice='private'
  act();press(1)
  assert.match(life.panel.desc,/블랙핀/)
})
