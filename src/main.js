import {Group} from 'three'
import {createComparison} from './modern/compare.js'
import {effectPass} from './modern/action/link.js'
import {createModern} from './modern/index.js'
import {bindRetro} from './modern/cars/retro.js'
import {createEraSwitch,prepareDrive} from './modern/era.js'
import {createPostcardUI} from './postcards/render.js'
import {createRangeRenderer} from './range/render.js'
import {createVaultFX} from './vault/render.js'
import {createSideFX} from './side/render.js'
import {createCabFX} from './dispatch/render.js'
import {createLeagueFX} from './league/render.js'
import {createGarageInterior} from './estate/render.js'
import {protectContext,releaseOnLoss} from './graphics-recovery.js'
import {createScene} from './scene.js'
import {createCover} from './modern/cover.js'
import {mergeControl} from './modern/merge.js'
import {createLens} from './modern/lens-control.js'
import {runGame,controls,manual,touchDevice} from './platform.js'
import {createInterface} from './interface.js'
import {buildBuildings} from './buildings.js'
import {shadeBuildings} from './streets.js'
import {blocks,distance} from './world.js'
import {plantPalms} from './palms.js'
import {streetFurniture} from './props.js'
import {followCamera} from './camera.js'
import {createPeople} from './people.js'
import {buildCoast} from './coast.js'
import {motorpool} from './motorpool.js'
import {buildLandmarks} from './landmarks.js'
import {makeHUD} from './hud.js'
import {roadObjects,createEffects} from './effects.js'
import {cityLights} from './illumination.js'
import {createRecorder} from './recorder.js'
import {showRival} from './rival.js'
import {createEnding} from './ending.js'
import {createAudio,STATIONS} from './audio.js'
import {library} from './life/state.js'
import {createEvidence} from './life/evidence.js'
import {createEventFX} from './events/render.js'
import {createMarineFX} from './marine/render.js'
import {createResponseFX} from './response/render.js'
import {createPad} from './gamepad.js'
import {createSession} from './life/session.js'
import {showroom} from './life/showroom.js'
import {createScreen} from './life/screen.js'
import {createActionFX,drawCombat} from './action/render.js'
import {addEntrances,createInteriors} from './places/render.js'
const query=new URLSearchParams(location.search)
const take=query.has('drive')&&query.has('take')
const lib=library(manual,query.has('drive'),take)
const settings={station:0,volume:.78,muted:false,touch:touchDevice,clean:false,night:false,dusk:0,shower:false,rain:0,
  sensitivity:1,assist:2,shake:true,prompts:true,detail:touchDevice?0:1}
prepareDrive(query,lib,settings)
const options=lib.read('settings')
if(options){
  for(const k of ['muted','prompts','shake'])if(typeof options[k]==='boolean')settings[k]=options[k]
  if([0,1,2].includes(options.assist))settings.assist=options.assist
  if([0,1,2].includes(options.detail))settings.detail=options.detail
  if(Number.isFinite(options.volume))settings.volume=Math.max(0,Math.min(1,options.volume))
  if([.5,.75,1,1.25,1.5,2].includes(options.sensitivity))settings.sensitivity=options.sensitivity
  if(Number.isInteger(options.station)&&options.station>=-1&&options.station<STATIONS.length)settings.station=options.station
}
if(/^[012]$/.test(query.get('quality')))settings.detail=Number(query.get('quality'))
settings.modern=query.has('future')||query.has('modern')||(!query.has('retro')&&!take&&options?.modern===true)
const {scene,camera,renderer,render,resize,fit,size}=createScene(settings)
const comparison=createComparison(renderer,size)
const shared=new Group(),vehicles=new Group(),cast=new Group()
bindRetro(shared,scene)
shared.add(vehicles,cast)
scene.add(shared)
const city=buildBuildings(blocks)
scene.add(city.root)
shadeBuildings(scene,city.solids)
plantPalms(scene,city.solids)
const signals=streetFurniture(scene)
const coast=buildCoast(scene,city.solids)
const lamps=cityLights(scene)
const landmarks=buildLandmarks(scene,city.solids)
const audio=createAudio()
const film=createRecorder(audio,settings)
const events=[]
let hud
const game=createSession(city.solids,notice,settings,lib)
const {life}=game
if(STATIONS[settings.station]?.hidden&&!game.career.save.island?.online)settings.station=0
const objects=roadObjects(shared,game)
const fx=createEffects(shared)
const actors=createPeople(cast,game.field,game)
const paintCars=motorpool(vehicles)
const rival=showRival(shared)
const follow=followCamera(camera,game.field)
const cover=createCover(camera)
const merge=mergeControl(query,settings,game)
const paintAction=createActionFX(shared,game)
const paintResponse=createResponseFX(shared,game)
const paintCab=createCabFX(shared,game)
const paintVault=createVaultFX(shared,game)
const paintSide=createSideFX(shared,game)
const paintLeague=createLeagueFX(shared,game)
const paintMarine=createMarineFX(shared,game)
const paintEvents=createEventFX(shared,game)
const evidence=createEvidence(shared,game,camera,renderer)
const entrances=addEntrances(scene,game)
const garageDraw=createGarageInterior(renderer,game)
const rangeDraw=createRangeRenderer(renderer,game)
const roomDraw=createInteriors(renderer,game)
// These are cached render-only rooms. Retire their GPU references before the
// replacement context draws the same simulation state and wardrobe again.
releaseOnLoss(renderer,()=>{
  roomDraw.dispose()
  garageDraw.dispose()
})
hud=makeHUD(game,city.solids,settings)
const unlock=()=>{if(!manual)audio.unlock()}
const photos=createPostcardUI({game,camera,renderer,canvas:hud.c.canvas})
const screen=createScreen(game,hud,unlock,showroom(renderer))
const ending=createEnding(settings,on=>{
  if(on)game.career.clearResult()
  inputs.clear()
  buttons.suspend(on)
  if(on)hud.c.canvas.style.pointerEvents='none'
},game.career.save)
let modern
const lens=createLens({camera,game,settings,canvas:renderer.domElement,film})
const era=createEraSwitch({life,settings,unlock,resize,
  onLock:locked=>{buttons.suspend(locked);lens.begin(locked,inputs)},
  split:query.has('split'),blocked:()=>ending.active||contextLost()})
function dispatch(k,input){
  if(contextLost())return
  if(k==='Period'||k==='F2'||k==='NumpadDecimal'){era.toggle();return}
  if(k==='Comma'){era.compare();return}
  if(k==='KeyL'){film.toggle();return}
  if(k==='KeyK'){film.still();return}
  if(k==='F3'||k==='Backslash'){era.hold();return}
  if(settings.frameLocked){
    if(k==='Escape'||k==='KeyP')era.hold()
    else if(k==='KeyF')settings.clean=!settings.clean
    else if(k==='KeyR')lens.action('reset')
    else if(k==='KeyG')lens.action('focus')
    else if(k==='KeyU')life.panels.mute()
    return
  }
  if(ending.active){
    if(['Enter','Escape','Space'].includes(k))ending.stop()
    if(k==='KeyU')life.panels.mute()
    return
  }
  life.key(k,input)
}
const pad=createPad(game,dispatch,unlock,ending)
const read=()=>pad.merge(inputs.read())
const inputs=controls(k=>{life.padHints=false;dispatch(k,read())},unlock)
const buttons=createInterface(game,inputs,hud,settings,unlock)
life.onPanel=on=>{
  inputs.clear()
  buttons.suspend(on)
}
life.resize=()=>{resize();hud.resize()}
const contextLost=protectContext(renderer.domElement,{life,ending,inputs,film,audio,resize:life.resize,
  restore:()=>{
    // The restored context has no compiled materials. Keep the recovery cover
    // in place until both pipelines can actually display the next input.
    if(!modern)return
    modern.restore()
    prepareGraphics()
  }})
life.finish=()=>ending.start()
life.prefs=()=>{
  const {station,muted,volume,shake,prompts,sensitivity,detail,assist}=settings
  lib.write('settings',{version:2,modern:settings.modern,station,muted,volume,shake,prompts,sensitivity,detail,assist})
}
buttons.suspend(!!life.panel)
function notice(event){
  const line=hud?.onEvent(event)
  if(line||event.text)document.getElementById('announce').textContent=line||event.text
  if(event.sound==='hit')fx.hit()
  if(event.sound){
    if(manual)events.push(event.sound)
    else audio.effect(event.sound)
  }
}
function soundState(){
  const {volume,muted}=settings
  if(ending.active)return {ending:true,x:36,z:0,onFoot:true,speed:0,station:-1,muted,volume}
  const {p,traffic}=game
  let policeDistance=999
  for(const car of traffic.cars)if(car.active&&car.kind==='patrol')policeDistance=Math.min(policeDistance,distance(car,p))
  const heli=life.response?.helicopter
  const combat=life.shot||!!life.combat.attack||life.people.some(n=>n.alerted&&distance(n,p)<28)
  return {x:p.x,z:p.z,speed:p.speed,gas:read().gas,brake:p.brake,boost:p.boost,
    drifting:p.drifting,onFoot:p.onFoot,heat:traffic.heat,policeDistance,kind:p.kind,
    future:!!settings.modern,split:settings.splitVisible?settings.splitRatio:0,worldTime:game.time,
    jetDistance:modern?.jetDistance??999,paused:!!life.paused||settings.frameLocked,
    station:settings.station,rain:settings.rain,muted,volume,title:!life.started,combat,
    sneaking:life.sneaking,room:life.room?.place.id||null,swim:!!p.swim,activity:life.activity?.type||null,activityTime:life.activity?.time||0,
    clock:game.career.save.clock,chopper:heli?distance(p,heli):999,business:!!life.story.job||!!game.taxi.current}
}
function tick(dt){
  if(contextLost())return
  if(settings.frameLocked){
    lens.tick(dt,inputs)
    era.adjust(dt,Number(inputs.down('BracketRight'))-Number(inputs.down('BracketLeft')))
    return
  }
  const input=pad.poll(dt,inputs.next())
  if(ending.active){ending.tick(dt);return}
  merge?.(input)
  life.tick(dt,input)
  if(life.paused||life.room||life.activity)return
  era.adjust(dt,Number(inputs.down('BracketRight'))-Number(inputs.down('BracketLeft')))
  const keyLook=!game.p.onFoot&&!life.capture&&!life.transition&&!life.cab.riding&&!life.postcards?.shooting&&input.look
  if(keyLook){
    game.view.orbit=Math.max(-Math.PI,Math.min(Math.PI,game.view.orbit+dt*2.05*settings.sensitivity*keyLook))
    game.view.padLook=true
  }
  if(!settings.shake)game.view.shake=0
  fx.tick(game.p,dt,game.time)
  follow.step(dt,game.p,game.cars,game.view)
  if(keyLook)game.view.padLook=false
  game.view.snap=false
  game.view.shake=0
}
function world(){
  const {p,time,view,cars}=game
  if(life.range.active){rangeDraw();return 0}
  if(life.room){
    const inside=life.room.place.id==='garage'?garageDraw:roomDraw
    inside(life.room,life.uiTime)
    photos.snap()
    return 0
  }
  if(view.snap){
    follow.step(1/60,p,cars,view)
    view.snap=false
  }
  const both=settings.splitVisible
  const now=(settings.modern||both)&&modern
  const retro=!now||both
  if(retro||!modern.hasCast)actors(p,time,game.taxi.person)
  if(retro)coast(time)
  landmarks(time)
  if(retro){
    signals(time,settings.dusk)
    entrances(time,settings.dusk)
  }
  if(retro||!modern.hasCars)paintCars(cars,p,time)
  effectPass(shared,!retro)
  paintAction(time)
  paintResponse(time,settings.dusk)
  paintCab(time)
  paintSide(time)
  paintVault(time)
  paintLeague(time,settings.dusk)
  paintEvents(time,settings.dusk)
  rival(game.career.active?.trial,p,time,settings.clean)
  const angle=lens.arrange(photos.arrange(follow.apply(p,view),read()))
  paintMarine(time,settings.dusk,camera)
  if(retro)lamps(time,settings.dusk,camera,p,cars)
  objects(p,time,angle)
  evidence.arrange(time)
  fx.draw()
  if(retro){
    if(shared.parent!==scene)scene.add(shared)
    const original=viewport=>render(time,settings.dusk,p,cars,settings.rain,settings.daylight,viewport)
    if(both)comparison.capture(original)
    else original()
  }
  if(now){
    if(both){
      // Only redirect graphics for the four effect batches. No player,
      // position, animation time or camera update runs a second time.
      effectPass(shared,true)
      paintAction(time)
      rival(game.career.active?.trial,p,time,settings.clean)
      objects(p,time,angle)
      fx.draw()
    }
    if(shared.parent!==modern.scene)modern.scene.add(shared)
    modern.render()
    if(both)comparison.overlay(era.ratio)
  }
  evidence.snap()
  photos.snap()
  return angle
}
function draw(){
  if(contextLost())return
  era.beginFrame()
  if(ending.active)ending.draw()
  else{
    if(!life.started&&settings.modern&&modern)cover(life.uiTime,modern)
    const angle=life.started?world():0
    hud.draw(angle,settings,read())
    if(!settings.frameLocked&&!life.panel&&!life.activity&&buttons.refresh()){
      hud.draw(angle,settings,read())
      buttons.refresh()
    }
    if(life.started&&!life.room&&!settings.clean&&!settings.frameLocked&&!life.panel&&!life.activity&&!life.capture)drawCombat(hud.c,game,camera,hud.geometry.width,hud.geometry.height)
    if(life.capture)evidence.frame(hud.c,hud.geometry.width,hud.geometry.height)
    screen.draw()
  }
  if(!manual)audio.update(soundState())
  era.update()
  film.frame()
}
if(manual){
  window.recordAudioFrame=()=>({...soundState(),events:events.splice(0)})
  window.worldGeometry=()=>city.solids.map(({x,z,w,d,h,thin})=>({x,z,w,d,h,thin}))
}
window.addEventListener('blur',()=>{audio.pause(true);life.range?.release()})
window.addEventListener('focus',()=>audio.pause(contextLost()))
window.addEventListener('pagehide',()=>life.save('auto'))
document.addEventListener('visibilitychange',()=>{
  if(manual)return
  if(document.hidden){
    life.save('auto')
    life.hockey?.pause()
    if(life.started&&!life.panel&&!ending.active&&!life.activity&&!life.transition)life.panels.pause()
  }
  film.pause(document.hidden||contextLost())
})
function play(){
runGame(tick,draw,()=>({...game.snapshot(),era:settings.modern?2096:1996,modernReady:!!modern,...(settings.frameLocked?{frameLocked:true}:{}),...(settings.splitVisible?{split:+era.ratio.toFixed(5)}:{}),...life.describe(),...(ending.active?{screen:'ending'}:{}),ending:ending.active,station:settings.station,muted:settings.muted,
  pad:pad.active,assist:settings.assist,tilt:+game.view.tilt.toFixed(3),touch:settings.touch,clean:settings.clean,camera:game.view.style,orbit:+game.view.orbit.toFixed(3),
  night:settings.night,dusk:+settings.dusk.toFixed(3),rain:+settings.rain.toFixed(3),recording:film.active}))
}
function prepareGraphics(){
  // Compile both color spaces, shadow programs, wet pavement and the first reflection
  // while the title cover is up. No simulation step or player input is consumed.
  const oldPos=camera.position.clone(),oldQuat=camera.quaternion.clone()
  const {p,cars,time}=game
  camera.position.set(p.x-Math.sin(p.yaw||0)*7.4,2.67,p.z+Math.cos(p.yaw||0)*7.4)
  camera.rotation.set(-.10365,-(p.yaw||0),0,'YXZ')
  try{
    if(shared.parent!==scene)scene.add(shared)
    effectPass(shared,false)
    fit(false)
    actors(p,time,game.taxi.person)
    paintCars(cars,p,time)
    coast(time)
    signals(time,settings.dusk)
    render(time,.8,p,cars,.82,0)
    render(time,0,p,cars,0,0)
    fit(true)
    modern.scene.add(shared)
    comparison.capture(extent=>render(time,0,p,cars,0,0,extent))
    modern.render()
    comparison.overlay(.5)
    // Complete the queued draw before the first input, even on a cold GPU.
    const gl=renderer.getContext()
    gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  }finally{
    renderer.setRenderTarget(null)
    scene.add(shared)
    camera.position.copy(oldPos)
    camera.quaternion.copy(oldQuat)
    resize()
    camera.updateMatrixWorld()
  }
}
async function boot(){
  if(!manual)audio.prepare()
  try{
    const glyphs=document.fonts?.load?.('700 32px Oxanium').catch(()=>{})
    modern=await createModern({game,camera,renderer,city,settings,shared,legacy:scene,vehicles,cast})
    await glyphs
    const oldHandler=renderer.debug.onShaderError
    let failure
    try{
      renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{
        const reason=[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment)].filter(Boolean).join(' / ')
        failure??=new Error('2096 셰이더 준비 실패 '+(reason||'WebGL'))
      }
      prepareGraphics()
      if(failure)throw failure
    }finally{
      renderer.debug.onShaderError=oldHandler
    }
    if(manual){
      window.eraDiagnostics=()=>modern.stats()
      window.inspectRender=()=>({scene:modern.scene,legacy:scene,renderer,camera})
    }
  }catch(error){
    console.error(error)
    modern=null
    scene.add(shared)
    era.disable()
    const bar=document.createElement('div')
    bar.id='era-error'
    bar.textContent='미래 그래픽 준비에 실패해 레트로 모드로 실행합니다.'
    document.getElementById('game').append(bar)
    window.setTimeout(()=>bar.remove(),8400)
  }
  play()
}
boot()
