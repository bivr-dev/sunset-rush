import test from 'node:test'
import assert from 'node:assert/strict'
import {createHockey} from '../src/hockey/index.js'
import {layout,screen,field} from '../src/hockey/layout.js'
import {newMatch,simulate,start,arm,half,mid,disk,length,width,aperture,handle,win} from '../src/hockey/physics.js'
import {initHockey} from '../src/hockey/state.js'
import {hockeyDurations,hockeySample} from '../src/hockey/sound.js'
import {places,createRoom} from '../src/places/index.js'
import {random} from '../src/world.js'

function setup(){
  const events=[],s={day:1,balance:140,won:0,rank:0},life={
    close(){},say(t){events.push(t)},money:{earn(n,title,r){events.push(title);s.balance+=n;s.rank+=r;game.career.persist()}}
  }
  const game={life,career:{save:s,persist(){events.push('save')}},taxi:{},traffic:{}}
  const h=createHockey(game,ev=>events.push(ev.sound))
  return {s,life,game,h,events}
}
function playNow(seed=219){
  const a=newMatch(seed)
  start(a)
  for(let i=0;i<100;i++)simulate(a,1/60)
  assert.equal(a.phase,'play')
  return a
}
test('both hockey tables can be walked up to without disturbing the booths or counter',()=>{
  for(const sd of [-1,1]){
    const room=createRoom(places.find(p=>p.id==='arcade'))
    const walk=(frames,gas,turn=0)=>{
      for(let i=0;i<frames;i++)room.tick(1/60,{gas,turn})
    }
    assert.equal(room.near.id,'exit')
    walk(32,1)
    walk(42,0,sd)
    assert.equal(room.near.id,'hockey')
    walk(40,1)
    assert.equal(room.near.id,'game')
    walk(42,0,-sd)
    assert.equal(room.near.id,'counter')
  }
})
test('goal mouths count the whole puck only once and the posts and corners deflect it',()=>{
  const a=playNow()
  Object.assign(a.puck,{x:half,y:disk+1,vx:501,vy:-1300})
  simulate(a,1/120)
  assert.ok(a.puck.vy>0&&a.puck.y>disk)
  Object.assign(a.puck,{x:23,y:23,vx:-812,vy:-850})
  simulate(a,1/120)
  assert.ok(a.puck.vy>0&&a.puck.vx>0)
  Object.assign(a.puck,{x:length-26,y:mid-aperture+4,vx:1690,vy:0})
  simulate(a,1/120)
  assert.ok(a.puck.vx<0)
  Object.assign(a.puck,{x:length-1,y:mid,vx:1200,vy:0})
  simulate(a,1/120)
  assert.equal(a.phase,'play')
  simulate(a,1/60)
  assert.equal(a.phase,'goal')
  assert.deepEqual(a.goals,[1,0])
  for(let i=0;i<80;i++)simulate(a,1/60)
  assert.deepEqual(a.goals,[1,0])
  assert.equal(a.phase,'ready')
})
test('a charged smash is spent on one contact and does not tunnel through a striker',()=>{
  const a=playNow(),sound=[]
  assert.equal(arm(a,()=>{}),false)
  a.charge=3
  assert.equal(arm(a,s=>sound.push(s)),true)
  assert.equal(arm(a,s=>sound.push(s)),false)
  Object.assign(a.puck,{x:a.ply.x+handle+disk+6,y:a.ply.y,vx:-1750,vy:2})
  simulate(a,1/60,{},s=>sound.push(s))
  assert.ok(a.puck.vx>1600)
  assert.equal(a.armed,false)
  assert.equal(a.charge,0)
  assert.equal(a.smashes,1)
  assert.deepEqual(sound,['hockeyCharge','hockeySmash'])
})
test('60 Hz and 30 Hz replay input yield identical match results',()=>{
  const a=newMatch(96),b=newMatch(96)
  start(a);start(b)
  for(let i=0;i<2700;i++){
    const input={x:Math.sin(i/18),y:Math.sin(i/8)}
    simulate(a,1/60,input)
    simulate(a,1/60,input)
    simulate(b,1/30,input)
  }
  assert.deepEqual(a.goals,b.goals)
  assert.deepEqual(a.puck,b.puck)
  assert.equal(a.score,b.score)
  assert.equal(a.time,b.time)
})
test('a full five-goal match pays once, rematch resets play, pausing freezes the score',()=>{
  const {s,life,game,h,events}=setup()
  game.traffic.heat=1
  h.play()
  assert.equal(h.describe(),undefined)
  game.traffic.heat=0
  h.play()
  h.key('Enter')
  const a=life.activity
  let gas=0
  for(let i=0;i<5000&&a.phase!=='result';i++){
    if(i%2===0){
      const dy=a.ply.y-Math.min(403,Math.max(103,a.puck.y))
      gas=Math.abs(dy)<17?0:Math.sign(dy)
      if(a.charge===3&&!a.armed)h.key('Space')
    }
    h.tick(1/30,{gas})
  }
  assert.equal(a.phase,'result')
  assert.equal(a.goals[0],win)
  assert.ok(a.record&&a.smashes>0)
  assert.deepEqual([s.won,s.rank,s.hockey.played,s.hockey.wins,s.hockey.best],[1,1,1,1,a.score])
  assert.equal(s.balance,140+a.prize)
  for(let i=0;i<120;i++)h.tick(1/60)
  assert.equal(events.filter(s=>s==='save').length,1)
  assert.equal(events.filter(s=>s==='에어하키 상금').length,1)
  h.key('Enter')
  assert.deepEqual(h.describe().goals,[0,0])
  h.key('KeyH')
  const frozen=h.describe()
  for(let i=0;i<120;i++)h.tick(1/60,{gas:1})
  assert.deepEqual(h.describe(),frozen)
  h.key('KeyH')
  h.tick(1/30)
  assert.notEqual(h.describe().time,frozen.time)
  h.key('Escape');h.key('Escape')
  assert.equal(life.activity,null)
  assert.equal(s.hockey.played,1)
})
test('losing to the expert records a match but awards neither cash nor reputation',()=>{
  const {s,life,h}=setup()
  h.play()
  h.key('ArrowRight');h.key('Space')
  assert.equal(h.describe().expert,true)
  for(let i=0;i<60*180&&life.activity.phase!=='result';i++)h.tick(1/60,{gas:1})
  assert.equal(h.describe().phase,'result')
  assert.deepEqual([s.balance,s.won,s.rank,s.hockey.played,s.hockey.expert],[140,0,0,1,0])
})
test('portrait and landscape touch map back to table coordinates, a second touch cannot steal movement',()=>{
  for(const [w,h] of [[1366,768],[598,1295],[1280,740]]){
    const {life,h:game}=setup(),v=layout(w,h)
    game.play()
    game.pointer(v.cx+140*v.dialog,v.cy-47*v.dialog,w,h,true,6)
    game.pointer(v.cx+121*v.dialog,v.cy+182*v.dialog,w,h,true,6)
    assert.equal(life.activity.expert,true)
    const a=life.activity
    a.charge=3
    const p=screen(128,394,v),q=field(p.x,p.y,v)
    assert.ok(Math.abs(q.x-128)<.01&&Math.abs(q.y-394)<.01)
    game.pointer(v.cx,v.cy,w,h,true,2)
    game.pointer(v.cx+(v.vertical?146:364)*v.u,v.bottom,w,h,true,8)
    assert.ok(a.armed)
    game.release(8)
    game.drag(p.x,p.y,w,h,2)
    for(let i=0;i<28;i++)game.tick(1/60)
    assert.ok(Math.abs(a.ply.x-128)<1&&Math.abs(a.ply.y-394)<1)
    game.release(2)
    game.drag(v.cx,v.cy,w,h,2)
    for(let i=0;i<15;i++)game.tick(1/60)
    assert.ok(Math.abs(a.ply.y-394)<1)
  }
})
test('a previous save migrates and malformed scores cannot introduce bogus win counts',()=>{
  const save={}
  initHockey(save,{})
  assert.deepEqual(save.hockey,{best:0,played:0,wins:0,streak:0,longest:0,expert:0})
  initHockey(save,{hockey:{best:Infinity,played:4,wins:16,expert:5,streak:'80',longest:-4}})
  assert.deepEqual(save.hockey,{best:0,played:4,wins:4,streak:0,longest:0,expert:4})
})
test('gameplay samples are finite and each effect produces a distinct signal',()=>{
  const hashes=new Set()
  for(const [id,duration] of Object.entries(hockeyDurations)){
    let sum=0
    for(let i=0;i<duration*44100;i++)sum+=Math.abs(hockeySample(id,i/44100,-.5,.21,-.26,.88))
    assert.ok(Number.isFinite(sum)&&sum>0)
    hashes.add(Math.round(sum*100))
  }
  assert.equal(hashes.size,Object.keys(hockeyDurations).length)
})
test('corner pressure, long rallies, randomized control and both AIs stay bounded',()=>{
  const r=random(317)
  for(let i=0;i<12;i++){
    const a=newMatch(i+34,!!(i%2))
    start(a)
    let input={}
    for(let j=0;j<4800&&a.phase!=='result';j++){
      if(j%5===0)input={target:{x:r()*length,y:r()*width}}
      if(a.charge===3)arm(a,()=>{})
      simulate(a,1/30,input)
      assert.ok(a.ply.x>=handle&&a.ply.x<=half-handle)
      assert.ok(a.cpu.x>=half+handle&&a.cpu.x<=length-handle)
      assert.ok(a.trail.length<=14&&a.bursts.length<=11)
      assert.ok(a.puck.y>=disk-1e-5&&a.puck.y<=width-disk+1e-5)
      assert.ok(a.puck.x>=-64&&a.puck.x<=length+64)
    }
    assert.equal(a.phase,'result')
  }
})
