import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {initCombat,createCombat,weapons} from '../src/action/index.js'
import {createActionFX} from '../src/action/render.js'
import {damagePose} from '../src/action/body.js'
import {makeCar} from '../src/cars.js'

const actor=(x,z,role='gang')=>({x,z,role,yaw:0,id:role,active:true,hp:100,maxHp:100})
const vehicle=(x,z,kind='sedan')=>({x,z,kind,yaw:0,active:true,speed:0,id:kind})
function setup(){
  const p={x:0,z:0,onFoot:true,speed:0,yaw:0}
  const log=[],events=[]
  const save=initCombat({})
  const life={
    people:[],hurtNPC(n,amount,src){n.hp=Math.max(0,n.hp-amount);events.push({n,amount,src})},
    crime:(level,source)=>events.push({level,source}),
    emergency:(type,entity)=>events.push({type,entity}),
    onBlast:car=>events.push({blast:car}),
    society:{noise:(p,volume,player)=>events.push({p,volume,player})}
  }
  const game={p,life,time:0,career:{save},traffic:{heat:0},view:{shake:0},cars:[],field:{collides:()=>false},solids:[]}
  const c=life.combat=createCombat(game,a=>log.push(a))
  function run(frames,input={}){
    for(let i=0;i<frames;i++){
      game.time+=1/60
      c.tick(1/60,input)
    }
  }
  return {p,game,life,save,c,run,log,events}
}

test('save migration validates quantities, loadout and ownership',()=>{
  const save=initCombat({},{
    hp:128,armor:-1,weapon:'smg',
    ammo:{pistol:{clip:47,reserve:-17},shotgun:{clip:2.13,reserve:1e6},bogus:{},smg:[]}
  })
  assert.deepEqual(save,{hp:100,armor:0,weapon:'fists',ammo:{pistol:{clip:12,reserve:0},shotgun:{clip:2,reserve:48}}})
  const clone=initCombat({},JSON.parse(JSON.stringify(save)))
  assert.deepEqual(clone,save)
  assert.notEqual(clone.ammo.pistol,save.ammo.pistol)
  assert.equal(initCombat({},{weapon:['pistol'],ammo:save.ammo}).weapon,'fists')
})

test('weapon purchase, ammo cap, swapping and interrupted magazine reload conserve rounds',()=>{
  const {save,c,run}=setup()
  assert.equal(c.buy('bad'),false)
  assert.equal(c.equip('pistol'),false)
  assert.equal(c.refill('pistol'),false)
  assert.equal(c.buy('pistol'),true)
  assert.equal(c.buy('pistol'),false)
  assert.equal(save.weapon,'pistol')
  const item=save.ammo.pistol
  assert.deepEqual(item,{clip:12,reserve:24})
  run(1,{fire:true})
  assert.equal(c.reload(),true)
  run(28)
  assert.ok(c.reloadTime>0&&c.reloadTime<.6)
  assert.equal(c.cycle(),true)
  run(64)
  assert.deepEqual(item,{clip:11,reserve:24})
  c.cycle()
  assert.equal(c.reload(),true)
  run(68)
  assert.deepEqual(item,{clip:12,reserve:23})
  for(let i=0;i<5;i++)c.refill()
  assert.equal(item.reserve,96)
  assert.equal(c.refill(),false)
})

test('automatic fire produces recoil and sound, empty magazines reload from reserves',()=>{
  const {p,c,save,run,log}=setup()
  c.buy('smg')
  run(31,{aim:true,fire:true})
  assert.ok(c.recoil>.52)
  assert.ok(c.aim&&p.combatPose.recoil>0)
  const count=log.filter(e=>e.sound==='smg').length
  assert.ok(count>=5&&count<=6)
  assert.equal(save.ammo.smg.clip,30-count)
  run(155,{fire:true})
  assert.ok(c.reloadTime>0)
  run(99)
  assert.deepEqual(save.ammo.smg,{clip:30,reserve:30})
  assert.equal(c.recoil,0)
})

test('shotgun groups pellets, shell loading can be interrupted without duplicating ammo',()=>{
  const {c,save,run,life,events}=setup()
  const t=actor(0,-3)
  life.people.push(t)
  c.buy('shotgun')
  run(1,{fire:true})
  assert.equal(t.hp,0)
  assert.equal(events.filter(e=>e.n===t).length,1)
  assert.equal(c.effects.filter(e=>e.type==='tracer').length,7)
  const ammo=save.ammo.shotgun
  ammo.clip=0
  c.reload()
  run(40)
  assert.deepEqual(ammo,{clip:2,reserve:10})
  run(8,{fire:true})
  assert.equal(c.reloadTime,0)
  assert.equal(ammo.clip,1)
  run(60)
  assert.equal(ammo.reserve,10)
})

test('switching weapons does not bypass the delay between shotgun blasts',()=>{
  const {c,save,run}=setup()
  c.buy('shotgun')
  run(1,{fire:true})
  c.equip('fists')
  c.equip('shotgun')
  run(4,{fire:true})
  assert.equal(save.ammo.shotgun.clip,5)
  run(50,{fire:true})
  assert.equal(save.ammo.shotgun.clip,4)
})

test('aim assistance prefers an active threat and respects buildings and vehicle cover',()=>{
  const {p,game,c,run,life,events}=setup()
  const gang=actor(.89,-8),civilian=actor(0,-8,'civilian')
  life.people.push(civilian,gang)
  c.buy('pistol')
  run(1,{aim:true,fire:true})
  assert.equal(c.target,gang)
  assert.ok(p.combatPose.yaw>0)
  assert.equal(gang.hp,66)
  assert.equal(civilian.hp,100)
  assert.ok(events.some(e=>e.n===gang&&e.src===p))
  game.solids.push({x:0,z:-4,w:8,d:.21,h:3})
  run(20,{fire:true})
  assert.equal(c.target,null)
  assert.equal(gang.hp,66)
  assert.ok(c.effects.some(e=>e.hit==='wall'))
  game.solids=[]
  const van=vehicle(0,-4,'van')
  van.yaw=Math.PI/2
  game.cars.push(van)
  run(20,{fire:true})
  assert.equal(c.target,van)
  assert.ok(van.hp<100)
  assert.equal(gang.hp,66)
  van.active=false
  run(20,{aim:true,fire:true})
  assert.equal(gang.hp,32)
})

test('melee damage lands after wind-up, grows with combo, misses if target retreats',()=>{
  const {c,run,life,events}=setup()
  const t=actor(.72,-1.32)
  life.people.push(t)
  run(4,{fire:true})
  assert.equal(t.hp,100)
  run(55,{fire:true})
  assert.deepEqual(events.filter(e=>e.n).map(e=>e.amount),[21,28,46])
  assert.equal(t.hp,5)
  run(88)
  c.buy('pistol')
  run(1,{melee:true})
  t.z=-7
  run(11)
  assert.equal(t.hp,5)
})

test('protected story allies do not intercept fire or target assist during a rescue',()=>{
  const {c,run,life}=setup()
  const ally=Object.assign(actor(0,-2,'civilian'),{protected:true}),gang=actor(0,-8)
  life.people.push(ally,gang)
  c.buy('pistol')
  run(1,{fire:true,aim:true})
  assert.equal(c.target,gang)
  assert.equal(gang.hp,66)
  assert.equal(ally.hp,100)
  ally.protected=false
  run(24,{fire:true,aim:true})
  assert.equal(ally.hp,66)
})

test('crouched ambush only takes out an unaware gang member from behind',()=>{
  for(const [role,yaw,alerted,expected] of [['gang',0,false,0],['gang',Math.PI,false,79],['gang',0,true,79],['civilian',0,false,79]]){
    const {p,life,run}=setup()
    p.crouch=true
    const n=Object.assign(actor(0,-1,role),{yaw,alerted})
    life.people.push(n)
    run(11,{melee:true})
    assert.equal(n.hp,expected)
  }
})

test('a fighter can turn to counter an attacking gang member behind them without striking bystanders',()=>{
  const {life,run}=setup()
  const attacker=Object.assign(actor(.73,1.62),{alerted:true})
  const passerby=actor(-.61,.74,'civilian')
  life.people.push(attacker,passerby)
  run(10,{melee:true})
  assert.equal(attacker.hp,79)
  assert.equal(passerby.hp,100)
})

test('enemy fire can hit armor, strike cover or miss a hidden and indoor player',()=>{
  const {game,c,save,life}=setup()
  save.armor=33
  const n=actor(0,-4,'cop')
  assert.equal(c.enemyAttack(n,'pistol',15),true)
  assert.equal(save.armor,21)
  assert.equal(save.hp,97)
  const car=vehicle(0,-2,'van')
  car.yaw=Math.PI*.5
  game.cars.push(car)
  assert.equal(c.enemyAttack(n,'pistol'),false)
  assert.ok(car.hp<100)
  car.active=false
  game.solids.push({x:0,z:-2,w:7,d:.4,h:2})
  assert.equal(c.enemyAttack(n,'pistol'),false)
  game.solids=[]
  life.hidden=true
  assert.equal(c.enemyAttack(n,'pistol'),false)
  life.hidden=false
  life.room={}
  assert.equal(c.damage(999,n),0)
  assert.equal(save.hp,97)
  life.room=null
  c.damage(999,n)
  assert.equal(save.hp,0)
  assert.equal(save.armor,0)
})

test('crash deforms both vehicles, emergency call occurs once, firefighting prevents the blast',()=>{
  const {game,c,save,events,run}=setup()
  const player=game.p=vehicle(0,0)
  const other=vehicle(0,-4,'van')
  game.cars.push(player,other)
  c.impact(player,5,other)
  assert.equal(player.hp,undefined)
  c.impact(player,30,other)
  assert.ok(player.hp<100&&other.hp<100&&save.hp<100)
  c.damageCar(player,100)
  c.damageCar(player,5)
  assert.equal(events.filter(e=>e.type==='fire'&&e.entity===player).length,1)
  run(60)
  assert.ok(player.burning>0)
  assert.equal(c.extinguish(player),true)
  run(500)
  assert.ok(player.hp>0&&!player.burning&&!player.wreck)
  assert.equal(c.extinguish(player),false)
  c.repair(player)
  assert.equal(player.hp,100)
})

test('explosion pushes the player, ignites nearby vehicles, and respects solid cover',()=>{
  const {game,p,life,c,run,save,events}=setup()
  const a=vehicle(0,-4),b=vehicle(2,-4,'taxi')
  const exposed=actor(-2,-4),behindWall=actor(-5,-4)
  life.people.push(exposed,behindWall)
  game.solids.push({x:-3,z:-4,w:.25,d:14,h:3})
  game.cars.push(a,b)
  c.damageCar(a,110)
  run(386)
  assert.ok(!a.wreck&&a.burning>0)
  run(7)
  assert.ok(a.wreck&&!a.burning&&b.burning>0)
  assert.ok(save.hp<100&&p.z>0&&p.vy>0)
  assert.ok(exposed.hp<100)
  assert.equal(behindWall.hp,100)
  run(72)
  assert.equal(b.wreck,true)
  assert.equal(events.filter(e=>e.blast).length,2)
  assert.equal(behindWall.hp,100)
})

test('deforming one car leaves matching cars intact and repair restores the shell',()=>{
  for(const kind of ['patrol','comet','sedan','taxi','classic','van']){
    const a=makeCar(kind),b=makeCar(kind)
    const car=vehicle(0,0,kind)
    const original=b.root.children[1].geometry
    const baseline=original.attributes.position.array.slice()
    car.hp=33
    damagePose(a,car,0)
    const dent=a.root.children[1].geometry
    assert.notEqual(dent,original)
    assert.notDeepEqual(dent.attributes.position.array,baseline)
    car.wreck=true
    car.wreckAt=.5
    damagePose(a,car,.86)
    assert.notEqual(a.root.children[1].geometry,dent)
    assert.ok(a.root.children[1].position.y>1)
    assert.deepEqual(original.attributes.position.array,baseline)
    car.hp=100
    car.wreck=false
    damagePose(a,car,2)
    assert.equal(a.root.children[1].geometry,original)
    assert.equal(a.root.children[1].position.y,0)
  }
})

test('particles remain finite through guns, fires and chain blasts and clear when leaving the scene',()=>{
  const {game,c,run}=setup()
  const scene=new Scene(),paint=createActionFX(scene,game)
  const car=vehicle(0,-7)
  game.cars.push(car)
  c.buy('shotgun')
  run(1,{fire:true})
  c.damageCar(car,125)
  car.burning=.25
  for(let i=0;i<210;i++){
    paint(game.time)
    for(const batch of scene.children){
      assert.ok(batch.count<=batch.instanceMatrix.count)
      if(!batch.count)continue
      assert.ok(batch.instanceMatrix.array.subarray(0,batch.count*16).every(Number.isFinite))
    }
    run(1)
  }
  assert.ok(car.wreck)
  game.p.z=180
  paint(game.time)
  assert.ok(scene.children.every(b=>!b.visible))
  paint.dispose()
  assert.equal(scene.children.length,0)
  assert.deepEqual(weapons.map(w=>w.id),['fists','pistol','smg','shotgun','silver'])
})

test('the Silver Reel reward zooms only while aiming, deals long-range damage and saves its ammunition',()=>{
  const {p,life,save,c,run,log}=setup()
  assert.equal(c.equip('silver'),false)
  assert.equal(c.buy('silver'),true)
  assert.equal(c.buy('silver'),false)
  const target=actor(0,-68)
  life.people.push(target)
  run(2,{aim:true})
  assert.equal(p.combatPose.scope,true)
  run(1,{aim:true,fire:true})
  assert.equal(target.hp,0)
  assert.ok(log.some(e=>e.sound==='silver'))
  assert.deepEqual(save.ammo.silver,{clip:4,reserve:10})
  assert.equal(c.reload(),true)
  run(60,{aim:true})
  assert.equal(p.combatPose.scope,false)
  run(90)
  assert.deepEqual(initCombat({},save).ammo.silver,{clip:5,reserve:9})
  assert.equal(c.equip('fists'),true)
  run(1,{aim:true})
  assert.equal(p.combatPose.scope,false)
})
