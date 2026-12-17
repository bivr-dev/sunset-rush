import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {createSession} from '../src/life/session.js'
import {initSide} from '../src/side/state.js'
import {createSideFX} from '../src/side/render.js'
import {chapters,marks} from '../src/side/chapters.js'
import {distance,angleDelta} from '../src/world.js'

const dt=1/60
const unlock=(...clears)=>({side:{clears}})
function setup(raw={}){
  const writes=[],notices=[]
  const game=createSession([],e=>notices.push(e),{detail:1},{
    data:{version:2,stage:3,opened:true,day:1,...raw},resume:true,
    write(slot,s){writes.push(JSON.parse(JSON.stringify(s)));return true}
  })
  const life=game.life,side=life.side,save=game.career.save
  const key=k=>life.key(typeof k==='number'?'Digit'+k:k)
  const press=()=>key('KeyE')
  function run(n=1,input={}){
    for(let i=0;i<n;i++)life.tick(dt,{turn:0,gas:0,...input})
  }
  function start(i){
    key(7);key(i+1);key(1)
    assert.equal(side.current?.index,i)
    key('KeyC')
    run(5)
    return side.current
  }
  function walk(goal,stop=1.35){
    const p=game.p
    const target=Math.atan2(goal.x-p.x,p.z-goal.z)
    const delta=angleDelta(p.yaw,target)
    run(Math.round(Math.abs(delta)/2.3/dt),{look:Math.sign(delta)})
    run(Math.round((distance(p,goal)-stop)/2.95/dt),{gas:1})
    run(4)
    assert.ok(distance(game.p,goal)<Math.max(1,stop+.4),goal.name)
  }
  function align(){
    press()
    assert.ok(side.current.lock)
    for(let i=0;i<180&&side.current.lock;i++){
      run()
      if(side.current.lock?.green)press()
    }
    assert.equal(side.current.lock,null)
  }
  function completeProjector(){
    const c=side.current
    walk(c.chapter.switch);align()
    walk(c.chapter.case);press()
    assert.equal(c.phase,'project')
    run(420)
    assert.ok(c.focus)
    assert.ok(c.screenTime>=5.5&&c.screenTime<5.53)
    align();run(520)
    assert.equal(c.phase,'finish')
    walk(c.chapter.finish)
    press()
  }
  run(24)
  return {life,side,save,game,key,run,start,press,walk,align,completeProjector,writes,notices}
}

test('case history migrates without granting medals for non-completions',()=>{
  const raw={side:{clears:[3,'2',-1],best:[27.456,3,-2],quiet:[true,true,true]}}
  const s=initSide({},raw)
  assert.deepEqual(s.side,{clears:[3,0,0],quiet:[true,false,false],best:[27.46,null,null]})
  s.side.clears[0]++
  assert.equal(raw.side.clears[0],3)
  assert.equal(initSide({},null).side.best[0],null)
})

test('episodes unlock in order after the rescue and do not interrupt another job',()=>{
  const {life,game,key,save,side,notices}=setup({stage:2})
  key(7);key(1)
  assert.equal(side.active,false)
  assert.match(notices.at(-1).text,/수리/)
  save.stage=3
  key(3)
  assert.equal(side.active,false)
  assert.match(notices.at(-1).text,/취재/)
  game.traffic.provoke(1,game.p)
  key(1)
  assert.match(notices.at(-1).text,/경찰/)
  assert.equal(side.active,false)
  assert.equal(life.people.some(n=>n.tag==='negative'),false)
})

test('three episodes accept normal movement, timed input, escort and continuous next-chapter choices',()=>{
  const {game,life,side,save,key,run,start,walk,align,press,completeProjector,writes}=setup()
  const first=start(0)
  assert.equal(side.goal,chapters[0].switch)
  walk(first.chapter.switch);align()
  assert.ok(first.cut&&first.quiet)
  walk(first.chapter.case);press()
  assert.equal(first.phase,'finish')
  walk(first.chapter.finish);press()
  assert.equal(save.side.clears[0],1)
  assert.equal(life.people.some(n=>n.tag==='negative'),false)
  key(1);key(1);key('KeyC')
  const second=side.current
  assert.equal(second.index,1)
  assert.equal(save.rain,true)
  walk(second.chapter.note);press()
  assert.equal(second.mark,marks[1])
  walk(second.chapter.center,.3)
  walk(second.mark);press()
  assert.ok(second.witness)
  walk({x:second.witness.x,z:-144},.2)
  walk(second.chapter.finish);run(80)
  assert.ok(distance(second.witness,second.chapter.finish)<5)
  assert.ok(Math.abs(second.witness.z-game.p.z)>.62,'witness does not obscure the whole player')
  press()
  assert.equal(save.side.clears[1],1)
  key(1);key(1);key('KeyC')
  assert.equal(save.rain,false)
  completeProjector()
  assert.deepEqual(save.side.quiet,[true,true,true])
  assert.deepEqual(save.side.clears,[1,1,1])
  assert.ok(save.side.best.every(t=>t>10&&t<60))
  assert.equal(save.stage,3)
  assert.equal(save.hp,100)
  assert.equal(save.weapon,'silver')
  assert.deepEqual(save.ammo.silver,{clip:5,reserve:10})
  assert.deepEqual(writes.at(-1).side,save.side)
  assert.equal(side.active,false)
  assert.equal(life.people.some(n=>n.tag==='negative'),false)
  key('Escape');key(5)
  run(2,{aim:true,fire:true})
  assert.equal(save.ammo.silver.clip,4)
})

test('repeating the final case pays reduced cash, never duplicates rifle ammunition or changes a main ending',()=>{
  for(const routeChoice of ['public','private']){
    const {save,key,run,start,completeProjector}=setup({
      stage:8,routeChoice,...unlock(1,1,1),ammo:{silver:{clip:1,reserve:2}}
    })
    start(2)
    const cash=save.balance
    completeProjector()
    assert.equal(save.side.clears[2],2)
    assert.equal(save.balance-cash,644)
    assert.equal(save.weapon,'fists')
    assert.deepEqual(save.ammo.silver,{clip:1,reserve:2})
    assert.equal(save.routeChoice,routeChoice)
    key('Escape');run()
    assert.equal(save.stage,8)
  }
})

test('failing the breaker twice summons real guards, but the film can still be recovered',()=>{
  const {side,start,walk,press,run,game,save}=setup()
  const c=start(0),chapter=c.chapter
  walk(chapter.switch)
  press();run(49);press()
  assert.equal(c.lock.misses,1)
  run(53);press()
  assert.equal(c.alarm,true)
  assert.equal(c.phase,'case')
  assert.ok(c.guards.some(g=>g.alerted||g.state==='search'))
  for(const n of c.guards)game.life.hurtNPC(n,n.hp,game.p)
  assert.ok(c.guards.every(n=>n.dead))
  walk(chapter.case);press();walk(chapter.finish)
  const before=save.balance
  press()
  assert.equal(save.balance-before,390)
  assert.equal(save.side.quiet[0],false)
  assert.equal(side.active,false)
})

test('the moving light exposes an unhidden player before any gun is fired',()=>{
  const {game,run,start}=setup()
  const c=start(0)
  const light=c.chapter.scanner
  game.p.crouch=false
  for(let i=0;i<50;i++){
    game.p.x=light.x+Math.sin(c.beam)*8
    game.p.z=light.z-Math.cos(c.beam)*8
    run()
  }
  assert.equal(c.alarm,true)
  assert.equal(c.quiet,false)
})

test('wrong umbrella reveals the trap but preserves the real witness and permits rescue',()=>{
  const {game,key,run,start,walk,press,side}=setup({...unlock(1),day:2})
  const c=start(1)
  walk(c.chapter.note);press()
  assert.equal(c.mark,marks[2])
  walk(c.chapter.center,.4);walk(marks[0]);press()
  assert.equal(c.alarm,true)
  assert.equal(c.contacts[0].active,false)
  assert.equal(c.contacts[2].active,true)
  for(const g of c.guards)game.life.hurtNPC(g,g.hp,game.p)
  walk(marks[2]);press()
  assert.equal(c.phase,'escort')
  assert.equal(c.witness,c.contacts[2])
  run(1)
  key(7);key(3)
  assert.equal(side.active,false)
  assert.equal(game.life.people.some(n=>n.tag==='negative'),false)
})

test('leaving a threatened witness loses the case and offers an immediate retry',()=>{
  const {game,life,save,start,walk,press,key,side}=setup(unlock(1))
  const c=start(1)
  walk(c.chapter.note);press();walk(c.chapter.center,.3);walk(c.mark);press()
  const n=c.guards[0]
  n.alerted=true
  for(let i=0;i<660&&side.active;i++){
    n.x=c.witness.x+2;n.z=c.witness.z
    side.tick(dt)
  }
  assert.equal(side.active,false)
  assert.match(life.panel.desc,/에디/)
  assert.equal(save.side.clears[1],0)
  assert.equal(game.life.people.some(n=>n.tag==='negative'),false)
  key(1)
  assert.equal(side.active,true)
  assert.equal(side.current.phase,'note')
  assert.equal(side.current.danger,0)
})

test('an armed guard near the projector pauses the screening until the area is clear',()=>{
  const {start,walk,press,game,side}=setup(unlock(1,1))
  const c=start(2)
  walk(c.chapter.case)
  press()
  assert.equal(c.alarm,true)
  const guard=c.guards[0]
  Object.assign(guard,c.chapter.case)
  side.tick(.25)
  assert.equal(c.blocked,true)
  assert.equal(c.screenTime,0)
  game.life.hurtNPC(guard,70,game.p)
  side.tick(.25)
  assert.equal(c.blocked,false)
  assert.ok(c.screenTime>0)
})

test('opening and cancelling restores navigation and leaves no actors, geometry leaks, or non-finite transforms',()=>{
  const {game,life,key,start,run,side}=setup(unlock(1,1))
  const scene=new Scene(),draw=createSideFX(scene,game)
  const nav={x:-132,z:150,name:'목적지'}
  game.career.waypoint=nav
  draw(0)
  let count=0
  for(let pass=0;pass<2;pass++){
    for(let i=0;i<3;i++){
      const c=start(i)
      draw(i+pass)
      if(i===2){
        c.phase='project';c.focused=true;c.screenTime=8
        draw(i+pass+.1)
      }
      scene.updateMatrixWorld(true)
      scene.traverseVisible(o=>{
        assert.ok(o.matrixWorld.elements.every(Number.isFinite))
        const attrib=o.geometry?.attributes?.position
        if(attrib)assert.ok(attrib.array.every(Number.isFinite))
      })
      key(7);key(3)
      run();draw(i+pass+.2)
      assert.equal(game.career.waypoint,nav)
      assert.equal(side.active,false)
      assert.equal(life.people.some(n=>n.tag==='negative'),false)
    }
    let n=0;scene.traverse(()=>n++)
    if(pass===0)count=n
    else assert.equal(n,count)
  }
  assert.ok(scene.children.every(x=>!x.visible))
})
