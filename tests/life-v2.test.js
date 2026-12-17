import test from 'node:test'
import {countStamps,fullBook,rewardPaint,sunsetGold} from '../src/life/stamps.js'
import assert from 'node:assert/strict'
import {createSession} from '../src/life/session.js'
import {addresses, lifeProfile, firms,food} from '../src/life/state.js'
import {challenges,level} from '../src/life/citydata.js'
import {encodeSave,decodeSave} from '../src/life/backup.js'

function session(data={}){
  const storage={},notices=[]
  const lib={data:{version:2,...data},read:k=>storage[k],
    write(k,v){storage[k]=structuredClone(v);return true}}
  const game=createSession([],e=>notices.push(e),{volume:.7,dusk:0,rain:0,station:0,detail:1},lib)
  const l=game.life,s=game.career.save
  l.begin()
  const choose=i=>l.panels.choose(i)
  const tick=(seconds,input={})=>{
    for(let i=0;i<Math.round(seconds*60);i++)l.tick(1/60,{turn:0,gas:0,...input})
  }
  return {s,l,game,storage,choose,tick,notices}
}

test('separate edition, safe defaults and bounded inventory survive partial or hostile data',()=>{
  assert.equal(lifeProfile({version:1,balance:77}).balance,140)
  const {s}=session({bank:-42,items:{taco:Infinity,soda:500},day:-6,clock:1600,
    position:{x:300,z:0},kind:'patrol',owned:['van','car','patrol','van','ship'],
    wardrobe:['xxx',9,9],outfit:3,properties:['villa','constructor'],home:'flat',
    fleet:{van:{paint:'white',tune:4000,hp:-1}},
    side:{clears:[-1,9,3],quiet:[true,true,false],best:[40,65,-3]},
    journal:{day:1,claimed:[22,1,1]},social:{friends:{'toString':{day:1},'person-3':{day:23}}}})
  assert.equal(s.bank,0)
  assert.deepEqual(s.owned,['sedan','van'])
  assert.equal(s.kind,'sedan')
  assert.equal(s.fleet.van.hp,0)
  assert.equal(s.fleet.van.tune,3)
  assert.deepEqual(s.position,{x:-13.9,z:266.7,yaw:0,driving:false})
  assert.deepEqual(s.wardrobe,[0,9])
  assert.equal(s.home,null)
  assert.equal(s.outfit,0)
  assert.equal(s.items.soda,30)
  assert.equal(s.items.taco,0)
  assert.deepEqual(s.side.quiet,[false,true,false])
  assert.deepEqual(s.journal.claimed,[1])
  assert.deepEqual(Object.keys(s.social.friends),['person-3'])
})
test('money and food conserve resources across overdraft, a full stomach, injury and restoration',()=>{
  const {s,l,storage}=session()
  const m=l.money
  assert.equal(m.use('soda'),false)
  assert.equal(m.pay(-10,'x'),false)
  assert.equal(m.transfer(141),false)
  assert.equal(m.transfer(-91),false)
  assert.equal(m.transfer(55),true)
  assert.deepEqual([s.balance,s.bank],[85,145])
  assert.equal(m.transfer(-145),true)
  assert.equal(s.balance,230)
  s.hp=94
  assert.equal(m.use('soda'),true)
  assert.equal(m.use('soda'),false)
  assert.equal(storage.auto.hp,100)
  assert.equal(storage.auto.items.soda,0)
  assert.equal(s.log.at(-1).value,-55)
})
test('business settlement pays into the bank, never for resting, and rank bonuses are cumulative',()=>{
  const {s,l}=session({businesses:['store','club'],rank:100,clock:1410})
  assert.equal(level(s),4)
  l.money.advance(480,false)
  assert.equal(s.day,2)
  assert.equal(s.bank,90)
  l.money.advance(119)
  assert.equal(s.profit,0)
  l.money.advance(1)
  const value=Math.round((firms.store.yield+firms.club.yield)*1.2)
  assert.equal(s.bank,90+value)
  l.money.advance(240)
  assert.equal(s.profit,value*3)
  assert.equal(s.balance,140)
})
test('one citizen per day, accepting a favor, a saved meeting point and a single handover',()=>{
  const ctx=session(),chef=ctx.l.people.find(n=>n.active&&n.profession==='chef'&&n.route)
  const {l,s,choose}=ctx
  l.neighborhood.chat(chef)
  choose(0);choose(0)
  assert.equal(s.social.errand.item,'burger')
  assert.equal(chef.awaiting,true)
  const after=session(ctx.storage.auto)
  const customer=after.l.people.find(n=>n.id===chef.id)
  assert.equal(customer.awaiting,true)
  assert.equal(after.l.neighborhood.goal,addresses.store)
  after.l.shop.counter(addresses.store,true)
  after.choose(1)
  assert.equal(after.l.neighborhood.goal,customer)
  assert.equal(after.s.balance,140-food.burger[1])
  after.l.neighborhood.chat(customer)
  after.choose(0)
  assert.equal(after.s.social.errand,null)
  assert.equal(after.s.items.burger,0)
  assert.equal(after.s.balance,204)
  assert.equal(after.s.social.hellos,1)
  assert.equal(after.s.social.helped,1)
  after.l.neighborhood.chat(customer)
  assert.ok(!after.l.panel.items.some(e=>e.name.includes('도와줄')))
  after.l.money.advance(1440)
  after.l.neighborhood.chat(customer)
  assert.ok(after.l.panel.items.some(e=>e.name.includes('도와줄')))
})
test('a witness in danger does not open a favor panel, and their existing errand is interrupted',()=>{
  const {l,s,choose}=session()
  const clerk=l.people.find(n=>n.active&&n.profession==='clerk'&&n.route)
  l.neighborhood.chat(clerk)
  choose(0);choose(0)
  assert.ok(s.social.errand)
  clerk.state='call'
  l.neighborhood.chat(clerk)
  assert.equal(l.panel,null)
  assert.equal(l.line.id,clerk.id)
  l.neighborhood.tick()
  assert.equal(s.social.errand,null)
})


test('day challenges use the midnight baseline, awards are single-use and streaks require consecutive days',()=>{
  const {s,l,choose}=session()
  const claimAll=()=>{
    l.neighborhood.paper()
    for(let i=0;i<3;i++)choose(i)
    assert.deepEqual(s.journal.claimed,[0,1,2])
    const end=s.balance
    for(let i=0;i<3;i++)choose(i)
    assert.equal(s.balance,end)
  }
  s.social.helped++
  s.social.hellos+=2
  s.deliveries++
  claimAll()
  assert.equal(s.balance,140+115+65+150+140)
  assert.equal(s.social.streak,1)
  l.money.advance(1440)
  assert.ok(challenges(s).every(n=>n.count===0&&!n.claimed))
  s.won++
  s.fish++
  s.rescue++
  claimAll()
  assert.equal(s.social.streak,2)
  l.money.advance(2880)
  s.league.podiums++;s.escapes++;s.deliveries++
  claimAll()
  assert.equal(s.social.streak,1)
})

test('an accepted courier order survives closing and loading and pays only once',()=>{
  const {l,choose,storage}=session({stage:4})
  l.story.delivery(addresses.store)
  choose(0)
  assert.ok(l.story.job)
  l.story.tick(5)
  l.save('auto')
  const restored=session(storage.auto)
  const job=restored.l.story.job
  assert.equal(job.time,l.story.job.time)
  assert.equal(job.target,l.story.job.target)
  assert.equal(restored.l.story.contact(job.target).name,'소포 전달')
  restored.l.story.contact(job.target).run()
  assert.equal(restored.s.deliveries,1)
  assert.equal(restored.s.balance,140+Math.round(job.pay+job.time*2))
  assert.equal(restored.storage.auto.order,null)
  assert.equal(restored.l.story.contact(job.target),undefined)
})

test('the first delivery is optional at the shop and can be accepted again after shopping',()=>{
  const {l,choose,s}=session()
  l.shop.counter(addresses.store)
  choose(1)
  assert.equal(l.panel.type,'shop')
  choose(1)
  assert.equal(s.items.burger,1)
  l.close()
  l.shop.counter(addresses.store)
  choose(0)
  assert.equal(s.pickup,true)
})

test('silver ammunition appears only after ownership. Armor always has its own icon',()=>{
  const {s,l,choose}=session({stage:3,balance:800})
  l.shop.counter(addresses.arms)
  assert.deepEqual(l.panel.items.filter(r=>r.gun).map(r=>r.gun),['pistol','smg','shotgun'])
  assert.equal(l.panel.items.find(item=>item.name==='방탄복').icon,'armor')
  l.combat.buy('silver')
  l.shop.counter(addresses.arms)
  choose(3)
  assert.deepEqual(s.ammo.silver,{clip:5,reserve:20})
  assert.equal(s.balance,682)
  choose(4)
  assert.equal(s.armor,100)
  assert.equal(s.balance,547)
})

test('upgrading the engine, fleet paint and repairing the car persists without duplicating vehicles',()=>{
  const {s,l,game,choose,storage}=session({balance:2000,rank:60})
  game.owned.hp=50
  l.shop.service()
  choose(0)
  assert.equal(game.owned.hp,100)
  assert.equal(s.balance,1946)
  choose(1)
  assert.equal(game.owned.tune,1)
  assert.equal(s.balance,1766)
  choose(2);choose(3)
  assert.equal(s.balance,1681)
  const after=session(storage.auto)
  assert.equal(after.game.owned.paint,game.owned.paint)
  assert.equal(after.game.owned.tune,1)
  assert.deepEqual(after.s.owned,['sedan'])
  game.owned.wreck=true
  l.close();l.key('KeyT')
  assert.equal(l.panel.type,'confirm')
  choose(1)
  assert.equal(s.balance,1681)
  assert.equal(game.owned.wreck,true)
  l.key('KeyT');choose(0)
  assert.equal(s.balance,1591)
  assert.equal(game.owned.wreck,false)
  assert.equal(game.owned.tune,1)
})
test('rolling is directional and interrupts a reload, prevents attacks, ends, and enforces cooldown',()=>{
  const {game,l,s,tick}=session({weapon:'pistol',ammo:{pistol:{clip:3,reserve:8}}})
  const start=game.p.x
  assert.equal(l.combat.reload(),true)
  l.key('Space',{aim:true,turn:1,gas:0})
  tick(.28,{fire:true})
  assert.ok(game.p.x>start+1)
  assert.equal(l.combat.reloadTime,0)
  assert.equal(game.p.combatPose,null)
  assert.deepEqual(s.ammo.pistol,{clip:3,reserve:8})
  assert.equal(l.combat.enemyAttack({x:game.p.x,z:game.p.z-1,hp:50,yaw:0,active:true},'fists'),false)
  tick(.43)
  assert.equal(game.p.rollTime,0)
  const length=game.p.x-start
  assert.ok(length>3.6&&length<4.1)
  l.key('Space',{aim:true})
  assert.equal(game.p.rollTime,0)
  tick(.8)
  l.key('Space')
  assert.ok(game.p.vy>0)
})
test('arrest and KO deduct once, advance time, restore health and never persist the KO state',()=>{
  for(const reason of ['death','arrest']){
    const {s,l,tick,storage,game}=session({balance:210,hp:9,armor:30,clock:50})
    l.fall(reason)
    l.fall(reason)
    assert.equal(l.save('auto'),false)
    tick(3.5)
    const arrest=reason==='arrest'
    assert.equal(l.transition,null)
    assert.equal(s.hp,100)
    assert.equal(storage.auto.balance,210-(arrest?150:95))
    assert.equal(s.armor,arrest?30:0)
    assert.equal(s.busts+s.deaths,1)
    assert.equal(game.p.x,arrest?addresses.police.x:addresses.clinic.x)
  }
})
test('portable files support Korean text, the full loadout and unlocked side stories, and reject corruption',()=>{
  const {l,s}=session({stage:8,routeChoice:'public',side:{clears:[1,1,1],quiet:[true,false,true]},businesses:['club'],owned:['sedan','bike']})
  l.combat.buy('silver')
  l.money.earn(100,'포트 애저에서')
  const text=encodeSave(s),saved=decodeSave(text)
  assert.equal(saved.log[0].name,'포트 애저에서')
  assert.equal(saved.weapon,'silver')
  assert.deepEqual(saved.side,s.side)
  assert.deepEqual(saved.fleet,s.fleet)
  assert.throws(()=>decodeSave(text.replace('포트','청동')),/손상/)
  assert.throws(()=>decodeSave(text.slice(0,100)),/읽을 수/)
  assert.throws(()=>decodeSave(JSON.stringify(s)),/2판/)
})


test('garage saves purchased packages, switches without a second charge and validates the active part',()=>{
  const {s,l,game,choose,storage}=session({balance:680,owned:['sedan','classic']})
  l.shop.service();choose(4);choose(2);choose(0)
  assert.equal(s.balance,310)
  assert.equal(game.owned.kit,'rocket')
  choose(1);choose(0)
  assert.equal(s.balance,90)
  assert.equal(game.owned.kit,'coast')
  choose(0)
  assert.equal(game.owned.kit,'base')
  choose(2)
  assert.equal(s.balance,90)
  assert.equal(game.owned.kit,'rocket')
  const check=session(storage.auto)
  assert.equal(check.game.owned.kit,'rocket')
  assert.deepEqual(check.s.fleet.sedan.kits,['base','coast','rocket'])
  assert.deepEqual(check.s.fleet.classic.kits,['base'])
  check.l.shop.assign('classic')
  assert.equal(check.game.owned.kit,'base')
  check.l.shop.assign('sedan')
  assert.equal(check.game.owned.kit,'rocket')
  check.l.shop.service();check.choose(4);check.choose(3);check.choose(0)
  assert.equal(check.game.owned.kit,'rocket')
  const raw=structuredClone(storage.auto)
  raw.fleet.sedan.kit='guard'
  assert.equal(lifeProfile(raw).fleet.sedan.kit,'base')
})


const fiveStamps={deliveries:1,won:2,escapes:1,properties:['flat'],businesses:['store']}
const allStamps={...fiveStamps,stage:8,social:{helped:1},rescue:2,league:{podiums:2},
  found:[0,1,2],island:{online:true},side:{clears:[2,1,3]}}

test('passport follows the same six accomplishments through phone, shortcut, dealer and save',()=>{
  const {s,l,choose}=session(fiveStamps)
  assert.equal(countStamps(s),5)
  l.key('Slash')
  assert.equal(l.panel.type,'passport')
  l.key('Slash')
  assert.equal(l.panel,null)
  l.key('Tab')
  choose(l.panel.items.findIndex(x=>x.name==='주민 수첩'))
  assert.equal(l.panel.type,'passport')
  l.close()
  function solar(){
    l.shop.garage(true)
    choose(l.panel.items.findIndex(x=>x.vehicle==='solar'))
  }
  solar()
  assert.equal(l.panel.type,'passport')
  assert.ok(!s.owned.includes('solar'))
  s.rescue=1
  assert.equal(countStamps(s),6)
  const balance=s.balance
  l.close()
  solar()
  choose(0)
  assert.equal(s.kind,'solar')
  assert.equal(s.fleet.solar.paint,rewardPaint)
  assert.equal(s.balance,balance)
  solar()
  assert.equal(s.owned.filter(k=>k==='solar').length,1)
  const after=lifeProfile(decodeSave(encodeSave(s)))
  assert.equal(after.kind,'solar')
  assert.equal(countStamps(after),6)
})

test('completed passport grants gold and free shop repairs without charging an empty wallet',()=>{
  const {s,l,game,choose}=session({...allStamps,balance:0})
  assert.equal(countStamps(s),12)
  assert.equal(fullBook(s),true)
  game.owned.hp=28
  l.shop.service()
  choose(0)
  assert.equal(game.owned.hp,100)
  choose(2)
  choose(l.panel.items.findIndex(x=>x.color===sunsetGold))
  assert.equal(game.owned.paint,sunsetGold)
  assert.equal(s.fleet.sedan.paint,sunsetGold)
  assert.equal(s.balance,0)
  const after=lifeProfile(decodeSave(encodeSave(s)))
  assert.equal(fullBook(after),true)
  assert.equal(after.fleet.sedan.paint,sunsetGold)
})

test('a forged count, duplicates and bad save values cannot supply missing stamp conditions',()=>{
  const {s,l,choose}=session({...fiveStamps,owned:['solar','solar'],kind:'solar',stamps:12,found:[0,0,0],
    social:{helped:-1},side:{clears:[1,null,1]},island:{online:'true'},league:{podiums:Infinity}})
  assert.deepEqual(s.owned,['sedan'])
  assert.equal(s.kind,'sedan')
  assert.equal(s.fleet.solar,undefined)
  assert.equal(countStamps(s),5)
  l.shop.service()
  choose(2)
  assert.equal(l.panel.items.some(x=>x.color===sunsetGold),false)
})

test('chapter calls use the active controls and react when the parcel changes hands',()=>{
  const {s,l,choose}=session()
  const call=()=>{
    l.key('Tab');choose(1)
    choose(l.panel.items.findIndex(x=>x.name.includes('물어보기')))
    assert.equal(l.panel.type,'talk')
    const text=l.panel.desc
    choose(0)
    assert.equal(l.panel,null)
    return text
  }
  assert.match(call(),/400달러/)
  s.pickup=true
  assert.match(call(),/솔라나/)
  s.stage=2;s.pickup=false
  assert.match(call(),/\[J\]/)
  l.settings.touch=true
  assert.match(call(),/\[공격\]/)
  l.padHints=true
  assert.match(call(),/\[RT\]/)
  for(let i=0;i<8;i++){
    s.stage=i
    assert.ok(call().length>15)
  }
})

test('restarting a lost boat mission only works off pursuit, resets buoys and never pays twice',()=>{
  const {s,l,game,tick}=session({stage:6,storyOn:true})
  const boat=l.marine.boat
  game.mount(boat)
  tick(.05)
  assert.ok(l.story.running)
  boat.x=93;boat.z=148
  tick(.05)
  assert.equal(l.story.leg,1)
  l.key('KeyE')
  assert.equal(game.p.swim,true)
  assert.match(l.story.instruction,/귀항/)
  const balance=s.balance
  game.traffic.provoke(2)
  l.key('KeyT')
  assert.ok(l.story.running)
  assert.equal(l.story.leg,1)
  assert.equal(game.p.swim,true)
  game.traffic.clear()
  l.key('KeyT')
  assert.equal(l.story.running,false)
  assert.equal(l.story.leg,0)
  assert.ok(game.p.onFoot&&!game.p.swim)
  assert.equal(game.p.x,49)
  tick(.3)
  assert.ok(Math.hypot(boat.x-57.2,boat.z-194)<1)
  assert.equal(s.stage,6)
  assert.equal(s.balance,balance)
})

test('the transmitter describes the required car and does not start a chase on foot',()=>{
  const {s,l,game}=session({stage:5,storyOn:true})
  game.stand({...addresses.store,yaw:0})
  assert.match(l.story.instruction,/차에 타세요/)
  assert.ok(!l.story.prompt())
  game.mount(game.owned)
  Object.assign(game.p,{x:addresses.store.x+6,z:addresses.store.z})
  l.settings.touch=true
  assert.match(l.story.instruction,/행동/)
  assert.ok(l.story.prompt())
  l.key('KeyE')
  assert.ok(l.story.running)
  assert.match(l.story.instruction,/0 \/ 3/)
  assert.equal(s.stage,5)
})

test('all four offshore stops support return without parking the player car in water',()=>{
  const {game,l,tick,s}=session({storyOn:false})
  const car=[game.owned.x,game.owned.z]
  for(const [x,z] of [[222,115],[121,-314],[190,-193],[177,341],[157.8,327]]){
    game.stand({x,z,yaw:0})
    tick(.1)
    assert.ok(l.offshore)
    l.shop.flagVehicle('sedan')
    assert.deepEqual([game.owned.x,game.owned.z],car)
    l.key('KeyT')
    assert.equal(l.offshore,false)
    assert.equal(game.p.x,49)
  }
  assert.deepEqual(s.reefs,[0,1])
  const total=s.balance
  game.stand({x:222,z:115,yaw:0})
  tick(.1)
  assert.equal(s.balance,total)
})
