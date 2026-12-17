import test from 'node:test'
import assert from 'node:assert/strict'
import {paints,tapes} from '../src/career.js'
import {createGarageRoom} from '../src/estate/index.js'
import {homeIds,appliances,themes} from '../src/estate/state.js'
import {addresses,lifeProfile,ridePrices} from '../src/life/state.js'
import {createSession} from '../src/life/session.js'
import {createRoom} from '../src/places/index.js'
import {berth} from '../src/marine/chart.js'

const all=Object.keys(ridePrices)
const gear={fridge:true,stereo:true,bench:true}
const base={version:2,properties:homeIds,home:'house',day:2,hp:23,armor:0,balance:2020,storyOn:false}

function play(options={}){
  let snapshot
  const write=(_,s)=>{snapshot=structuredClone(s);return true}
  const game=createSession([],()=>{},{},{data:{...base,...options},resume:true,write})
  const {life}=game
  const enter=()=>life.key('KeyE')
  const interact=id=>{
    const room=life.room
    const q=room.spots.find(o=>o.id===id)
    assert.ok(q,id+' in '+room.place.id)
    Object.assign(room.p,{x:q.x,z:q.z,vx:0,vz:0})
    assert.equal(room.near?.id,id)
    enter()
  }
  const pick=name=>{
    const index=life.panel.items.findIndex(item=>item.name===name)
    assert.ok(index>=0,name)
    life.key('Digit'+(index+1))
  }
  return {game,life,enter,interact,pick,s:game.career.save,saved:()=>snapshot}
}

// Find every interaction from the doorway at a 20 cm resolution, with a buffer
// slightly larger than Rio. Reject markers hidden under even one piece of furniture.
function reachable(room){
  const b=room.bounds
  const clear=(x,z,r)=>Math.abs(x)<b.x-r&&z>b.north+r&&z<b.south-r&&
    !room.fixtures.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)
  const queue=[[0,17]],seen=new Set(),targets=new Set(room.spots)
  for(let i=0;i<queue.length;i++){
    const [u,v]=queue[i]
    Object.assign(room.p,{x:u/5,z:v/5})
    targets.delete(room.near)
    for(const [x,z] of [[u+1,v],[u-1,v],[u,v+1],[u,v-1]]){
      const key=x+z*1000
      if(seen.has(key)||!clear(x/5,z/5,.32))continue
      seen.add(key)
      queue.push([x,z])
    }
  }
  assert.deepEqual([...targets],[],room.place.id)
  for(const spot of room.spots)assert.ok(clear(spot.x,spot.z,.29),room.place.id+' '+spot.id)
}

test('the fully furnished homes and every garage size have walkable paths to all equipment',()=>{
  for(const id of homeIds){
    const s=lifeProfile({...base,decor:{[id]:gear}})
    const room=createRoom(addresses[id],s)
    assert.equal(room.spots.length,8)
    reachable(room)
  }
  for(let n=1;n<=all.length;n++){
    const s=lifeProfile({...base,stage:8,deliveries:1,escapes:1,won:1,businesses:['club'],owned:all.slice(0,n),tapes:n>=8?tapes.map(t=>t.index):[]})
    const room=createGarageRoom(s,addresses.flat)
    assert.equal(room.slots.length,n)
    assert.equal(room.near.id,'exit')
    reachable(room)
  }
})

test('walking into an owned home allows Rio to buy and swap permanent themes without double charging',()=>{
  const {s,enter,life,pick,saved}=play()
  enter()
  for(let i=0;i<115;i++)life.room.tick(1/60,{gas:1})
  assert.equal(life.room.near.id,'decor')
  enter()
  pick(themes[2].name)
  assert.equal(s.balance,base.balance)
  enter()
  assert.equal(life.panel,null)
  const paid=base.balance-themes[2].price
  assert.equal(s.balance,paid)
  assert.equal(life.room.theme,themes[2])
  for(const i of [0,2]){
    enter()
    pick(themes[i].name)
    assert.equal(life.room.theme,themes[i])
    assert.equal(s.balance,paid)
  }
  const loaded=play(saved())
  assert.equal(loaded.life.room.near.id,'decor')
  assert.equal(loaded.life.room.theme,themes[2])
  assert.equal(loaded.s.decor.flat.theme,0)
  assert.deepEqual(loaded.s.decor.house.kits,[0,2])
})

test('a cancelled purchase or insufficient cash does not change the home or wallet',()=>{
  const {s,enter,interact,pick}=play({balance:3})
  enter()
  interact('decor')
  pick(themes[1].name)
  pick('취소')
  pick(appliances[0].name)
  enter()
  assert.equal(s.balance,3)
  assert.equal(s.decor.house.fridge,false)
  assert.deepEqual(s.decor.house.kits,[0])
})

test('installed gear recovers stats once per day even after saving, and the stereo controls the radio',()=>{
  const live=play()
  live.enter()
  for(const item of appliances){
    live.interact('decor')
    live.pick(item.name)
    live.enter()
    assert.equal(live.s.decor.house[item.key],true)
  }
  live.interact('fridge')
  live.interact('bench')
  assert.equal(live.s.hp,63)
  assert.equal(live.s.armor,25)
  const {life,s,interact}=play(live.saved())
  interact('fridge')
  interact('bench')
  assert.equal(s.hp,63)
  assert.equal(s.armor,25)
  life.money.advance(1440)
  interact('fridge')
  interact('bench')
  assert.equal(s.hp,100)
  assert.equal(s.armor,50)
  interact('stereo')
  assert.equal(life.panel.type,'radio')
  life.key('Digit2')
  assert.equal(life.panel,null)
  assert.equal(life.settings.station,1)
})

test('garage retains street damage, exits at the key rack, then mounts the selected tuned vehicle',()=>{
  const {life,s,game,enter,interact,saved}=play({
    owned:['sedan','comet'],fleet:{comet:{paint:paints[0],hp:87,tune:3}}
  })
  game.owned.hp=56
  enter()
  interact('garage')
  assert.equal(life.room.slots.find(c=>c.kind==='sedan').hp,56)
  enter()
  assert.equal(life.room.near.id,'garage')
  enter()
  interact('garage-comet')
  assert.equal(life.room,null)
  assert.equal(game.p,game.owned)
  assert.equal(s.fleet.sedan.hp,56)
  assert.deepEqual([game.p.kind,game.p.hp,game.p.tune,game.p.paint],['comet',87,3,paints[0]])
  const next=play(saved())
  assert.equal(next.game.p.kind,'comet')
  assert.equal(next.s.fleet.sedan.hp,56)
})

test('destroyed motorbikes require an explicit recovery payment and boats launch at the public slipway',()=>{
  for(const balance of [60,125]){
    const {life,s,game,enter,interact}=play({owned:['sedan','bike'],balance,fleet:{bike:{hp:0}}})
    enter();interact('garage');interact('garage-bike')
    assert.equal(life.panel.type,'confirm')
    assert.equal(s.balance,balance)
    enter()
    if(balance<90){
      assert.equal(life.room.place.id,'garage')
      assert.equal(s.balance,balance)
      assert.equal(s.fleet.bike.hp,0)
    }else{
      assert.equal(game.p.kind,'bike')
      assert.equal(s.balance,balance-90)
      assert.equal(s.fleet.bike.hp,100)
    }
  }
  const {life,game,enter,interact}=play({owned:['sedan','boat'],fleet:{boat:{hp:68,paint:paints[5]}}})
  enter();interact('garage');interact('garage-boat')
  const {boat}=life.marine
  assert.equal(life.room,null)
  assert.equal(game.p.onFoot,true)
  assert.equal(game.career.waypoint,boat)
  assert.deepEqual([boat.x,boat.z,boat.personal,boat.hp,boat.paint],[berth.x,berth.z,true,68,paints[5]])
})
