import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {createSession} from '../src/life/session.js'
import {lifeProfile} from '../src/life/state.js'
import {aperture,lens} from '../src/postcards/focus.js'
import {cleanCaption,freeSlot,inSeason,maxJPEG,sights,validPhoto} from '../src/postcards/state.js'

// Two orange pixels by two, encoded as JPEG with FFmpeg.
const jpeg='data:image/jpeg;base64,/9j/4AAQSkZJRgABAgAAAQABAAD//gAQTGF2YzYzLjI0LjEwMAD/2wBDAAgEBAQEBAUFBQUFBQYGBgYGBgYGBgYGBgYHBwcICAgHBwcGBgcHCAgICAkJCQgICAgJCQoKCgwMCwsODg4RERT/xABMAAEBAAAAAAAAAAAAAAAAAAAABgEBAQAAAAAAAAAAAAAAAAAABgcQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAACAAIDASIAAhEAAxEA/9oADAMBAAIRAxEAPwCtAR06f//Z'

function session(data={version:2,stage:8},solids=[]){
  let memory
  const write=(slot,s)=>{memory=structuredClone(s);return true}
  const game=createSession(solids,()=>{},{sensitivity:1},{write,data,resume:true})
  const {life}=game,ui=life.postcards,s=game.career.save
  const camera=new PerspectiveCamera(54,16/9,.09,620)
  const frame=lens(game,camera,ui)
  function pose(aspect=16/9){
    camera.aspect=aspect
    frame(0,{},aperture(aspect))
  }
  function visit(site,aspect,weather=true){
    ui.close()
    game.stand({...site,yaw:0})
    s.clock=weather?{day:590,night:1280,rain:856,sunset:1055}[site.weather]:590
    s.rain=weather&&site.weather==='rain'
    life.key('Digit8')
    pose(aspect)
    assert.equal(ui.frame.id,site.id)
  }
  function shoot(){
    life.key('KeyE')
    assert.ok(ui.pending)
    ui.review(jpeg)
    assert.equal(ui.mode,'review')
    life.key('Enter')
    assert.equal(ui.mode,'site')
  }
  return {ui,s,game,life,pose,visit,shoot,save:()=>memory}
}

test('the postcard phone entry opens the notebook and sets a waypoint to the camera position',()=>{
  const {ui,game,life}=session()
  for(const k of ['Tab','KeyA','Enter'])life.key(k)
  assert.equal(ui.mode,'album')
  life.key('ArrowRight')
  life.key('Enter')
  assert.equal(ui.mode,'site')
  const selected=ui.site
  life.key('KeyM')
  assert.equal(game.career.waypoint,selected)
  assert.equal(life.paused,false)
})

test('all ten actual subjects are framed in landscape, tablet and portrait projection and in group shots',()=>{
  const {ui,visit,pose}=session()
  for(const site of sights){
    for(const a of [16/9,4/3,9/16]){
      visit(site,a)
      ui.changeLens()
      pose(a)
      assert.equal(ui.frame.id,site.id)
    }
  }
})

test('moving the view off target or behind a wall produces a free photo with no stamp',()=>{
  const {ui,game,s,pose,visit,shoot}=session()
  visit(sights[0])
  ui.turn(Math.PI,0)
  pose()
  assert.equal(ui.frame.id,null)
  shoot()
  assert.equal(ui.selected,freeSlot)
  assert.equal(s.found.length,0)
  visit(sights[0])
  game.solids.push({x:-5,z:255,w:1,d:12,h:7})
  pose()
  assert.equal(ui.frame.id,null)
  shoot()
  assert.equal(s.balance,140)
})

test('first stamp, gold upgrade and completion rewards are granted once across save / reload',()=>{
  const run=session()
  run.visit(sights[0],16/9,false)
  run.shoot()
  assert.equal(run.s.balance,236)
  assert.deepEqual(run.s.photoGold,[])
  run.ui.caption(' 다음 역은 애저만 ')
  const replay=session(run.save())
  for(const site of sights){
    replay.visit(site)
    replay.shoot()
  }
  assert.equal(replay.s.balance,140+10*(96+48)+960+480)
  assert.equal(replay.ui.complete,true)
  assert.equal(replay.s.postcards[0].caption,'다음 역은 애저만')
  assert.deepEqual(replay.s.photoGold,sights.map(v=>v.id))
  const album=session(replay.save())
  for(const site of sights){album.visit(site);album.shoot()}
  assert.equal(album.s.balance,replay.s.balance)
  assert.equal(album.s.rank,10)
  assert.equal(album.s.found.length,10)
})

test('corrupt or oversize images never reach a resumed album and captions preserve Hangul',()=>{
  assert.ok(validPhoto(jpeg))
  assert.ok(!validPhoto(jpeg.slice(0,-3)))
  assert.ok(!validPhoto(jpeg+'A'.repeat(maxJPEG)))
  assert.ok(!validPhoto('data:text/html,hello'))
  assert.equal(cleanCaption('  나의\n사진 \u0000 '),'나의 사진')
  const caption='바다'.repeat(40)
  assert.equal(cleanCaption(caption),'바다'.repeat(23))
  const saved=lifeProfile({version:2,postcards:[{image:jpeg,caption,clock:-12,day:999999},{image:'data:image/png;base64,xxx'}]})
  assert.equal(saved.postcards.length,11)
  assert.equal(saved.postcards[0].clock,0)
  assert.equal(saved.postcards[0].day,9999)
  assert.equal(saved.postcards[1],null)
  assert.deepEqual(saved.found,[0])
  const worst={...saved,film:'x'.repeat(180000),postcards:Array(11).fill({image:'x'.repeat(maxJPEG),caption})}
  assert.ok(JSON.stringify(worst).length<950000)
})

test('the recommended time and weather change bonus eligibility and the camera freezes movement',()=>{
  assert.equal(inSeason(sights[0],959,false),false)
  assert.equal(inSeason(sights[0],960,false),true)
  assert.equal(inSeason(sights[0],1200,false),false)
  assert.equal(inSeason(sights[5],580,true),true)
  const {game,life,visit}=session()
  visit(sights[0])
  const start={x:game.p.x,z:game.p.z,clock:game.career.save.clock}
  for(let n=0;n<80;n++)life.tick(1/60,{gas:1,turn:1})
  assert.deepEqual({x:game.p.x,z:game.p.z,clock:game.career.save.clock},start)
})
