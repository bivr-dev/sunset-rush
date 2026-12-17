import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {Scene} from 'three'
import {createSession} from '../src/life/session.js'
import {initVault} from '../src/vault/state.js'
import {bank,contract,payout} from '../src/vault/delivery.js'
import {startMaze,move,grade,cost} from '../src/vault/maze.js'
import {createVaultFX} from '../src/vault/render.js'
import {distance} from '../src/world.js'

const solids=JSON.parse(readFileSync(new URL('./fixtures/city.json',import.meta.url)))
const first='WWWWDDDDSSSS'
function setup(raw={}){
  const notices=[],writes=[]
  const data={version:2,opened:true,stage:3,day:1,clock:1175,position:{x:bank.x,z:bank.z,yaw:0},
    fleet:{sedan:{tune:2,hp:100}},properties:['house'],...raw}
  const game=createSession(solids,e=>notices.push(e),{detail:1},{
    data,resume:true,write(slot,s){writes.push(JSON.parse(JSON.stringify(s)));return true}
  })
  const life=game.life,vault=life.vault,s=game.career.save
  const key=k=>life.key(typeof k==='number'?'Digit'+k:k.length===1?'Key'+k:k)
  const run=(n=1,input={})=>{for(let i=0;i<n;i++)life.tick(1/60,{gas:0,turn:0,...input})}
  function enter(){
    key('E')
    run(74,{turn:-1});run(110,{gas:1});run(14)
    assert.equal(life.room.near.id,'vault')
    key('E')
  }
  function start(num=1){
    enter()
    key(2);key(num)
    assert.equal(life.activityDriver,vault)
    assert.equal(life.activity.type,'vault')
  }
  function path(steps=first){
    for(const k of steps){key(k);run(8)}
  }
  function leave(){
    assert.equal(vault.current.phase,'exit')
    key(1)
    assert.equal(life.room.place.id,'bank')
    run(112,{gas:-1});run(74,{turn:1})
    assert.equal(life.room.near.id,'exit')
    key('E')
    run()
    assert.equal(life.room,null)
    assert.equal(vault.current.phase,'chase')
  }
  function alley(){
    run(120,{gas:1,boost:true});run(140,{turn:-1,boost:true})
    key('C');run(57,{gas:-1});run(50)
    assert.equal(life.response.concealed,true)
    run(129)
    assert.equal(game.traffic.heat,0)
    assert.equal(vault.current.phase,'deliver')
    key('C')
    run(150,{turn:1,boost:true})
  }
  run(24)
  return {game,life,vault,s,key,run,enter,start,path,leave,alley,notices,writes}
}

test('old and malformed histories never unlock prizes or fabricate completions',()=>{
  assert.deepEqual(initVault({},null),{runs:0,clears:0,fast:0,fastest:null,best:0,earned:0})
  const adverse={vault:{runs:2,clears:3,fast:90,fastest:-13,best:'900',earned:40}}
  const h=initVault({},adverse)
  assert.deepEqual(h,{runs:2,clears:2,fast:2,fastest:null,best:0,earned:40})
  assert.equal(adverse.vault.clears,3)
})

test('each of the 32 reef layouts admits a legitimate ordered three-star path to the moon',()=>{
  const seen=new Set()
  for(let turn=0;turn<32;turn++){
    const a=startMaze(turn),cells=a.grid.join('')
    seen.add(cells)
    for(const name of '123M'){
      const target=cells.indexOf(name)
      const queue=[[a.x+5*a.y,[]]],visited=new Set()
      while(queue.length){
        const [cell,path]=queue.shift()
        if(visited.has(cell))continue
        visited.add(cell)
        if(cell===target){
          const events=path.map(key=>move(a,key))
          assert.equal(events.at(-1),name==='M'?'win':'star')
          break
        }
        const x=cell%5,y=Math.floor(cell/5)
        for(const [key,dx,dy] of [['KeyA',-1,0],['KeyD',1,0],['KeyW',0,-1],['KeyS',0,1]]){
          const tile=a.grid[y+dy]?.[x+dx]
          if(tile&&tile!=='#')queue.push([cell+dx+5*dy,[...path,key]])
        }
      }
      assert.equal(a.x+a.y*5,target)
    }
    assert.equal(a.found,3)
    assert.equal(a.collisions,0)
  }
  assert.equal(seen.size,32)
})

test('the real bank has a walkable panel but stays locked before the rescue',()=>{
  const {vault,life,notices,enter}=setup({stage:2})
  enter()
  assert.equal(vault.active,false)
  assert.equal(life.panel,null)
  assert.match(notices.at(-1).text,/구출/)
})

test('timing starts on movement, coral costs two seconds and escape exits immediately',()=>{
  const {start,life,key,run,s,vault}=setup()
  start()
  run(180)
  const a=life.activity
  assert.equal(cost(a),0)
  key('ArrowUp');run(10)
  key('ArrowRight')
  assert.equal(a.collisions,1)
  assert.ok(cost(a)>2&&cost(a)<2.2)
  assert.equal(grade(12),1)
  assert.equal(grade(12.01),2)
  assert.equal(grade(25.01),3)
  key('Escape')
  assert.equal(life.activity,null)
  assert.equal(vault.active,false)
  assert.equal(s.vault.clears,0)
  assert.equal(s.balance,140)
  assert.equal(life.room.near.id,'vault')
})

test('a fast puzzle, actual vehicle evasion and crouching beside the car deliver both driving and cover bonuses',()=>{
  const {start,path,leave,game,vault,key,run,s,life,writes}=setup()
  const base=game.cars.length
  start();path()
  assert.equal(game.traffic.heat,0)
  assert.equal(s.kind,'sedan')
  assert.equal(game.owned.tune,2)
  leave()
  const job=vault.current
  assert.equal(game.traffic.heat,1)
  assert.equal(job.blocks.length,1)
  assert.ok(job.blocks[0].roadblock&&game.parking.includes(job.blocks[0]))
  const contact=job.contact
  assert.ok(contact.protected)
  assert.ok(distance(contact,job.plan.goal)<.6)
  assert.match(vault.prompt().name,/타기/)
  key('E')
  assert.equal(game.p,game.owned)
  // Hold boost through the crossing, then stop beside the solid wall.
  run(194,{gas:1,boost:true});run(100,{hand:true})
  assert.ok(game.p.speed<7)
  key('E');run()
  assert.ok(game.p.onFoot)
  key('C');run(97)
  assert.equal(life.response.concealed,true)
  run(123)
  assert.equal(game.traffic.heat,0)
  assert.equal(game.cars.length,base)
  assert.equal(job.phase,'deliver')
  assert.ok(job.cover>1.05&&job.travel>100&&!job.dented)
  key('C');run(72,{gas:-1,boost:true})
  run(40,{look:1});run(194,{gas:1,boost:true});run(24)
  assert.match(vault.prompt().name,/증거 전달/)
  const before=s.balance
  const action=vault.prompt()
  key('E')
  action.run()
  assert.equal(s.balance-before,785)
  assert.equal(s.vault.clears,1)
  assert.equal(s.vault.best,785)
  assert.equal(s.vault.fast,1)
  assert.equal(vault.active,false)
  assert.equal(life.people.includes(contact),false)
  assert.equal(game.owned.tune,2)
  assert.deepEqual(writes.at(-1).vault,s.vault)
  assert.equal(setup(writes.at(-1)).s.vault.earned,785)
})

test('a failed puzzle restarts on another reef and still allows a pedestrian handoff outside an owned house',()=>{
  const {game,start,key,run,life,path,vault,s,leave,alley}=setup({stage:8,routeChoice:'private'})
  start(3)
  const grid=life.activity.grid
  assert.equal(vault.current.plan.house,'house')
  path('WWW')
  key('D');run(245,{turn:1})
  assert.equal(life.activity,null)
  assert.match(life.panel.title,/닫혔습니다/)
  assert.equal(game.traffic.heat,0)
  key(1)
  assert.notDeepEqual(life.activity.grid,grid)
  path('DDWWSDDWWWSSSAASAAWWWW')
  leave()
  alley()
  run(316,{gas:-1,boost:true})
  run(41,{look:1});run(682,{gas:1,boost:true})
  run(41,{look:1});run(239,{gas:1,boost:true})
  run(30)
  assert.match(vault.prompt()?.name,/증거 전달/)
  key('E')
  assert.equal(s.vault.runs,2)
  assert.equal(s.vault.clears,1)
  assert.equal(s.vault.earned,860)
  assert.equal(s.routeChoice,'private')
  assert.match(life.panel.desc,/법률팀/)
})

test('delayed solves mobilize actual patrols and a helicopter, then arrest removes the case and guards',()=>{
  for(const [delay,heat] of [[745,2],[1585,3]]){
    const {start,key,run,path,leave,game,life,vault,s}=setup()
    const n=game.cars.length
    start()
    key('W');run(delay);path(first.slice(1))
    leave()
    assert.equal(game.traffic.heat,heat)
    assert.equal(vault.current.blocks.length,2)
    assert.equal(!!life.response.helicopter,heat===3)
    assert.ok(game.traffic.cars.some(car=>car.kind==='patrol'&&car.active))
    life.fall('arrest')
    assert.equal(vault.active,false)
    assert.equal(game.cars.length,n)
    assert.equal(s.vault.clears,0)
    assert.equal(life.people.some(n=>n.tag==='vault'),false)
  }
})

test('same NPC cannot accept evidence when wanted or after the deadline',()=>{
  const {start,path,leave,game,vault,key,s,life}=setup()
  start();path();leave()
  const job=vault.current
  game.stand(job.contact)
  assert.match(vault.prompt().name,/인계 보류/)
  key('E')
  assert.equal(vault.active,true)
  vault.tick(job.plan.limit+1)
  assert.equal(vault.active,false)
  assert.equal(s.vault.earned,0)
  assert.equal(life.people.includes(job.contact),false)
  assert.equal(game.traffic.heat,1)
})

test('public ending survives a three-star delivery with a roadblock and an air search',()=>{
  const {start,path,leave,key,run,s,game,vault,life}=setup({stage:8,routeChoice:'public'})
  start()
  key('W');run(6)
  key('D');run(129,{turn:1})
  path(first.slice(1))
  leave()
  assert.equal(game.traffic.heat,3)
  assert.equal(vault.current.blocks.length,2)
  key('E');run()
  run(84,{gas:1,boost:true})
  assert.equal(life.response.helicopter.locked,true)
  run(116,{gas:1,boost:true})
  run(100,{gas:1})
  run(72,{hand:true})
  key('E');run()
  key('C');run(310)
  assert.equal(game.traffic.heat,0)
  assert.equal(life.response.helicopter,null)
  key('C');run(472,{gas:-1,boost:true})
  run(41,{look:1});run(192,{gas:1,boost:true});run(28)
  assert.match(vault.prompt()?.name,/소라/)
  key('E')
  assert.equal(s.vault.earned,700)
  assert.equal(s.routeChoice,'public')
  assert.match(life.panel.desc,/신문사/)
})

test('route rotation, both endings, properties and vehicle condition alter the contract',()=>{
  const {s,game}=setup()
  const destinations=new Set(),people=new Set()
  for(let i=0;i<6;i++){
    s.vault.runs=i
    const p=contract(s)
    assert.equal(game.field.collides(p.goal,.51),false)
    destinations.add(p.goal.name)
    people.add(p.who)
  }
  assert.equal(destinations.size,6)
  assert.equal(people.size,6)
  s.routeChoice='public'
  const news=contract(s)
  s.routeChoice='private'
  const legal=contract(s)
  assert.ok(news.rep>legal.rep&&news.reward<legal.reward)
  assert.notEqual(news.who,legal.who)
  const job={plan:news,heat:2,travel:125,dented:false,elapsed:60}
  assert.equal(payout(job).amount,payout({...job,dented:true}).amount+100)
  for(const house of ['flat','house','villa']){
    s.properties=[house]
    const p=contract(s,true)
    assert.equal(p.house,house)
    assert.equal(game.field.collides(p.goal,.5),false)
  }
})

test('touch input and activity cancellation free all markers and restore normal mission controls',()=>{
  const {start,life,game,vault,key,run,path,leave}=setup()
  const scene=new Scene(),draw=createVaultFX(scene,game)
  start()
  vault.pointer(643,325,844,568)
  assert.equal(life.activity.y,3)
  vault.pointer(788,42,844,568)
  assert.equal(vault.active,false)
  key('E');key(1)
  path('DDWWSDDWWWSSSAASAAWWWW')
  leave()
  draw(1)
  assert.ok(scene.children.some(o=>o.visible))
  scene.updateMatrixWorld()
  scene.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  vault.cancel()
  run()
  draw(2)
  assert.ok(scene.children.every(o=>!o.visible))
  assert.equal(vault.active,false)
  assert.equal(life.activity,null)
})
