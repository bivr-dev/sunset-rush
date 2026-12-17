import {createPostcardUI} from './postcards/render.js'
import {createRangeRenderer} from './range/render.js'
import {createVaultFX} from './vault/render.js'
import {createSideFX} from './side/render.js'
import {createCabFX} from './dispatch/render.js'
import {createLeagueFX} from './league/render.js'
import {createGarageInterior} from './estate/render.js'
import {protectContext} from './graphics-recovery.js'
import {createScene} from './scene.js'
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
const lib=library(manual)
const settings={station:0,volume:.78,muted:false,touch:touchDevice,clean:false,night:false,dusk:0,shower:false,rain:0,
  sensitivity:1,assist:2,shake:true,prompts:true,detail:touchDevice?0:1}
const options=lib.read('settings')
if(options){
  for(const k of ['muted','prompts','shake'])if(typeof options[k]==='boolean')settings[k]=options[k]
  if([0,1,2].includes(options.assist))settings.assist=options.assist
  if([0,1,2].includes(options.detail))settings.detail=options.detail
  if(Number.isFinite(options.volume))settings.volume=Math.max(0,Math.min(1,options.volume))
  if([.5,.75,1,1.25,1.5,2].includes(options.sensitivity))settings.sensitivity=options.sensitivity
  if(Number.isInteger(options.station)&&options.station>=-1&&options.station<STATIONS.length)settings.station=options.station
}
const {scene,camera,renderer,render,resize}=createScene(settings)
const city=buildBuildings(blocks)
scene.add(city.root)
shadeBuildings(scene,city.solids)
plantPalms(scene,city.solids)
const signals=streetFurniture(scene)
const coast=buildCoast(scene,city.solids)
const lamps=cityLights(scene)
const landmarks=buildLandmarks(scene,city.solids)
const audio=createAudio()
const film=createRecorder(audio)
const events=[]
let hud
const game=createSession(city.solids,notice,settings,lib)
const {life}=game
if(STATIONS[settings.station]?.hidden&&!game.career.save.island?.online)settings.station=0
const objects=roadObjects(scene,game)
const fx=createEffects(scene)
const actors=createPeople(scene,game.field,game)
const paintCars=motorpool(scene)
const rival=showRival(scene)
const follow=followCamera(camera,game.field)
const paintAction=createActionFX(scene,game)
const paintResponse=createResponseFX(scene,game)
const paintCab=createCabFX(scene,game)
const paintVault=createVaultFX(scene,game)
const paintSide=createSideFX(scene,game)
const paintLeague=createLeagueFX(scene,game)
const paintMarine=createMarineFX(scene,game)
const paintEvents=createEventFX(scene,game)
const evidence=createEvidence(scene,game,camera,renderer)
const entrances=addEntrances(scene,game)
const garageDraw=createGarageInterior(renderer,game)
const rangeDraw=createRangeRenderer(renderer,game)
const roomDraw=createInteriors(renderer,game)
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
function dispatch(k,input){
  if(contextLost())return
  if(k==='KeyL'){film.toggle();return}
  if(k==='KeyK'){film.still();return}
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
const contextLost=protectContext(renderer.domElement,{life,ending,inputs,film,audio,resize:life.resize})
life.finish=()=>ending.start()
life.prefs=()=>{
  const {station,muted,volume,shake,prompts,sensitivity,detail,assist}=settings
  lib.write('settings',{version:2,station,muted,volume,shake,prompts,sensitivity,detail,assist})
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
    station:settings.station,rain:settings.rain,muted,volume,title:!life.started,combat,
    sneaking:life.sneaking,room:life.room?.place.id||null,swim:!!p.swim,activity:life.activity?.type||null,activityTime:life.activity?.time||0,
    clock:game.career.save.clock,chopper:heli?distance(p,heli):999,business:!!life.story.job||!!game.taxi.current}
}
function tick(dt){
  if(contextLost())return
  const input=pad.poll(dt,inputs.next())
  if(ending.active){ending.tick(dt);return}
  life.tick(dt,input)
  if(life.paused||life.room||life.activity)return
  if(!settings.shake)game.view.shake=0
  fx.tick(game.p,dt,game.time)
  follow.step(dt,game.p,game.cars,game.view)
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
  actors(p,time,game.taxi.person)
  coast(time)
  landmarks(time)
  signals(time,settings.dusk)
  entrances(time,settings.dusk)
  paintCars(cars,p,time)
  paintAction(time)
  paintResponse(time,settings.dusk)
  paintCab(time)
  paintSide(time)
  paintVault(time)
  paintLeague(time,settings.dusk)
  paintEvents(time,settings.dusk)
  rival(game.career.active?.trial,p,time,settings.clean)
  const angle=photos.arrange(follow.apply(p,view),read())
  paintMarine(time,settings.dusk,camera)
  lamps(time,settings.dusk,camera,p,cars)
  objects(p,time,angle)
  evidence.arrange(time)
  fx.draw()
  render(time,settings.dusk,p,cars,settings.rain,settings.daylight)
  evidence.snap()
  photos.snap()
  return angle
}
function draw(){
  if(contextLost())return
  if(ending.active)ending.draw()
  else{
    const angle=life.started?world():0
    hud.draw(angle,settings,read())
    if(!life.panel&&!life.activity&&buttons.refresh()){
      hud.draw(angle,settings,read())
      buttons.refresh()
    }
    if(life.started&&!life.room&&!settings.clean&&!life.panel&&!life.activity&&!life.capture)drawCombat(hud.c,game,camera,hud.geometry.width,hud.geometry.height)
    if(life.capture)evidence.frame(hud.c,hud.geometry.width,hud.geometry.height)
    screen.draw()
  }
  if(!manual)audio.update(soundState())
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
runGame(tick,draw,()=>({...game.snapshot(),...life.describe(),...(ending.active?{screen:'ending'}:{}),ending:ending.active,station:settings.station,muted:settings.muted,
  pad:pad.active,assist:settings.assist,tilt:+game.view.tilt.toFixed(3),touch:settings.touch,clean:settings.clean,camera:game.view.style,orbit:+game.view.orbit.toFixed(3),
  night:settings.night,dusk:+settings.dusk.toFixed(3),rain:+settings.rain.toFixed(3),recording:film.active}))
