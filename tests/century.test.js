import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gamesCorner,places} from '../src/places/index.js'
import {createSession} from '../src/life/session.js'
import {addresses} from '../src/life/state.js'
import {PerspectiveCamera} from 'three'
import {collisionField} from '../src/collision.js'
import {followCamera} from '../src/camera.js'
import {coastStart,coastProfile} from '../src/modern/era.js'
import {mergeControl} from '../src/modern/merge.js'

const solids=JSON.parse(readFileSync(new URL('./fixtures/city.json',import.meta.url)))
const main=places.find(p=>p.id==='arcade')
function start(at,modern,data){
  const writes={}
  const game=createSession(solids,()=>{},{modern,detail:2},{
    data:data||{version:2,opened:true,stage:4,position:{x:at.x,z:at.z,yaw:0}},resume:true,
    write(slot,s){writes[slot]=structuredClone(s);return true}
  })
  const {life}=game
  const key=k=>life.key(k)
  const run=(n,gas=0,turn=0)=>{for(let j=0;j<n;j++)life.tick(1/60,{gas,turn})}
  return {game,life,key,run,writes}
}

for(const place of [main,gamesCorner])for(const modern of [true,false]){
  test(place.name+' · reload from the same door '+(modern?2096:1996),()=>{
    const {life,game,writes,run,key}=start(place,modern)
    assert.equal(addresses.arcade,main)
    assert.equal(game.field.collides(place,.55),false)
    assert.equal(life.prompt().name,place.name+' 들어가기')
    key('KeyE')
    assert.equal(life.room.place,place)
    run(75,1)
    run(54,0,-1)
    assert.equal(life.room.near.id,'game')
    key('KeyE')
    key('Enter')
    assert.equal(life.activity.type,'arcade')
    run(80,0,1)
    key('Escape')
    assert.equal(life.activity,null)
    life.save('slot')
    const again=start(place,!modern,writes.slot)
    assert.equal(again.life.room.place,place)
    assert.equal(again.life.room.near.id,'game')
    again.run(54,0,1)
    again.run(75,-1)
    assert.equal(again.life.room.near.id,'exit')
    again.key('KeyE')
    assert.equal(again.life.room,null)
    assert.equal(again.game.p.x,place.x)
    assert.equal(again.game.p.z,place.z)
  })
}
test('The GAMES corner honors active pursuit and neither changes nor duplicates the delivery target',()=>{
  const {life,game,key}=start(gamesCorner,true)
  game.traffic.provoke(2)
  key('KeyE')
  assert.equal(life.room,null)
  assert.equal(places.filter(p=>p.id==='arcade').length,1)
  assert.notEqual(main.z,gamesCorner.z)
})

function sightline(at){
  const camera=new PerspectiveCamera(54,16/9,.06,2000)
  const follow=followCamera(camera,collisionField(solids))
  const p={...at,speed:0,steer:0},view={snap:true}
  follow.step(1/60,p,[],view)
  follow.apply(p,view)
  return camera
}
test('All 14 storefronts leave the camera in front of the glazing and under the awning',()=>{
  for(const p of places){
    const c=sightline({x:p.wall+p.side*2.64,z:p.z,yaw:p.yaw})
    assert.ok((c.position.x-p.wall)*p.side>=.85,p.name)
    assert.ok(c.position.y<2.58&&c.rotation.x>-.55,p.name)
  }
})
test('The curbside camera keeps the unoccluded 7.4m chase view and original field of view',()=>{
  const c=sightline(coastStart)
  assert.equal(c.fov,54)
  const actual=c.position.toArray()
  const expected=[-10.453240411797527,2.67,125.0462115232999]
  expected.forEach((coord,i)=>assert.ok(Math.abs(actual[i]-coord)<1e-8))
  assert.ok(Math.abs(c.rotation.x+.10364699192782394)<1e-8)
})
function departure(query='drive&take&merge'){
  const settings={coastDrive:query.includes('drive'),detail:2}
  const g=createSession(solids,()=>{},settings,{data:coastProfile(),resume:true,write(){return true}})
  const guide=mergeControl(new URLSearchParams(query),settings,g)
  const drive=(frames,controls)=>{
    for(let i=0;i<frames;i++){
      const input={gas:0,turn:0,...controls}
      guide?.(input)
      assert.equal(input.gas,controls.gas??0)
      if(controls.turn)assert.equal(input.turn,controls.turn)
      g.life.tick(1/60,input)
    }
  }
  return {g,guide,settings,drive}
}
test('The optional camera run merges with the regular tyre model and never applies throttle',()=>{
  const {g,drive,settings}=departure()
  drive(376,{})
  assert.equal(g.p.x,coastStart.x)
  drive(180,{gas:1})
  assert.equal(settings.merging,true)
  assert.ok(g.p.x>3&&g.p.x<6)
  drive(60,{gas:1})
  assert.equal(settings.merging,false)
  assert.ok(g.p.z<58&&g.p.speed>32&&Math.abs(g.p.yaw)<.01)
  assert.equal(g.p.hp,100)
})
test('Departure help requires all three flags and instantly releases to the driver',()=>{
  for(const q of ['drive&merge','drive&take','take&merge','drive',''])assert.equal(departure(q).guide,undefined)
  for(const i of [{turn:-1,gas:1},{turn:1,gas:1},{gas:-1},{hand:true},{boost:true,gas:1},{gas:0}]){
    const {drive,settings}=departure()
    drive(36,{gas:1})
    drive(1,i)
    assert.equal(settings.merging,false)
    drive(1,{gas:1})
    assert.equal(settings.merging,false)
  }
})
