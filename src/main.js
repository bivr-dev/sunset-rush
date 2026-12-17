import {createScene} from './scene.js'
import {runGame,controls,manual,touchDevice} from './platform.js'
import {createInterface} from './interface.js'
import {profile} from './career.js'
import {createGame} from './game.js'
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
import {createMenu} from './menu.js'
import {makeHUD} from './hud.js'
import {roadObjects,createEffects} from './effects.js'
import {cityLights} from './illumination.js'
import {createRecorder} from './recorder.js'
import {showRival} from './rival.js'
import {createEnding} from './ending.js'
import {createAudio,STATIONS} from './audio.js'
const {scene,camera,render}=createScene()
const city=buildBuildings(blocks)
scene.add(city.root)
shadeBuildings(scene,city.solids)
plantPalms(scene,city.solids)
const signals=streetFurniture(scene)
const coast=buildCoast(scene,city.solids)
const lamps=cityLights(scene)
const landmarks=buildLandmarks(scene,city.solids)
const settings={station:0,muted:false,touch:touchDevice,clean:false,night:false,dusk:0,shower:false,rain:0}
const audio=createAudio()
const film=createRecorder(audio)
const events=[]
const key='port-azure-1996-v1'
function readProgress(){
  if(!manual)try{return profile(JSON.parse(localStorage.getItem(key)))}catch(error){
    if(!(error instanceof SyntaxError))settings.temporary=true
  }
  return profile()
}
function writeProgress(data){
  if(!manual)try{
    localStorage.setItem(key,JSON.stringify(data))
    settings.temporary=false
  }catch{settings.temporary=true}
}
const game=createGame(city.solids,notice,readProgress(),writeProgress)
const objects=roadObjects(scene,game)
const fx=createEffects(scene)
const actors=createPeople(scene,game.field)
const paintCars=motorpool(scene)
const rival=showRival(scene)
const follow=followCamera(camera,game.field)
const hud=makeHUD(game,city.solids,settings)
const ending=createEnding(settings,on=>{
  if(on)game.career.clearResult()
  inputs.clear()
  buttons.suspend(on)
})
const menu=createMenu(game,hud,settings,paused=>{
  audio.pause(paused)
  film.pause(paused)
  inputs.clear()
  buttons.suspend(paused)
},action)
const unlock=()=>{if(!manual)audio.unlock()}
const inputs=controls(k=>{
  if(ending.active){
    if(['KeyL','KeyF','KeyK','KeyU'].includes(k))action(k)
    if(['Enter','Escape','Space'].includes(k))ending.stop()
    return
  }
  if(!menu.key(k))action(k)
},unlock)
const buttons=createInterface(game,inputs,hud,settings,unlock)
function notice(event){
  const line=hud.onEvent(event)
  if(line||event.text)document.getElementById('announce').textContent=line||event.text
  if(event.sound==='hit')fx.hit()
  if(event.sound) {
    if(manual)events.push(event.sound)
    else audio.effect(event.sound)
  }
}
function action(key){
  if(key==='KeyO'&&game.jobs.every(j=>game.career.save.best[j.id]))return ending.start()
  if(key==='Enter'&&game.career.results?.completed)return ending.start()
  if(key==='KeyL')film.toggle()
  if(key==='KeyK')film.still()
  if(key==='KeyY'){
    settings.shower=!settings.shower
    notice({text:settings.shower?'애저만에 내리는 소나기':'비가 그쳤습니다',sound:'menu'})
  }
  if(key==='KeyN'){
    settings.night=!settings.night
    notice({text:settings.night?'포트 애저의 밤':'포트 애저의 노을',sound:'menu'})
  }
  if(key==='KeyR'){
    settings.station=(settings.station+2)%(STATIONS.length+1)-1
    hud.state.radioAt=game.time
    notice({sound:'station'})
  }
  if(key==='KeyU'){
    settings.muted=!settings.muted
    notice({text:settings.muted?'음소거':'소리 켜짐'})
  }
  if(/^Digit[1-6]$/.test(key) && !game.traffic.heat)game.startJob(Number(key.slice(-1))-1)
  if(key==='KeyF')settings.clean=!settings.clean
  game.action(key)
}
function soundState(){
  if(ending.active)return {ending:true,x:36,z:0,onFoot:true,speed:0,station:-1,muted:settings.muted}
  const {p,traffic}=game
  let policeDistance=999
  for(const car of traffic.cars)if(car.active&&car.kind==='patrol')policeDistance=Math.min(policeDistance,distance(car,p))
  return {x:p.x,z:p.z,speed:p.speed,gas:inputs.read().gas,brake:p.brake,boost:p.boost,
    drifting:p.drifting,onFoot:p.onFoot,heat:traffic.heat,policeDistance,kind:p.kind,
    station:settings.station,rain:settings.rain,muted:settings.muted||menu.screen!=='play'}
}
function tick(dt) {
  if(menu.screen!=='play')return
  if(ending.active){ending.tick(dt);return}
  game.tick(dt,inputs.read())
  if(game.career.results?.completed&&game.career.results.age>2.8)ending.start()
  settings.dusk=Math.min(1,Math.max(0,settings.dusk+(settings.night?dt:-dt)*.9))
  settings.rain=Math.min(1,Math.max(0,settings.rain+(settings.shower?dt:-dt)*.68))
  fx.tick(game.p,dt,game.time)
  follow.step(dt,game.p,game.cars,game.view)
  game.view.snap=false
  game.view.shake=0
}
function draw(){
  if(ending.active){
    ending.draw()
    if(!manual)audio.update(soundState())
    film.frame()
    return
  }
  if(menu.screen!=='play'){
    menu.draw()
    return
  }
  const {p,time,view,cars}=game
  if(view.snap) {
    follow.step(1/60,p,cars,view)
    view.snap=false
  }
  actors(p,time,game.taxi.person)
  coast(time)
  landmarks(time)
  signals(time,settings.dusk)
  paintCars(cars,p,time)
  rival(game.career.active?.trial,p,time,settings.clean)
  const angle=follow.apply(p,view)
  lamps(time,settings.dusk,camera,p,cars)
  objects(p,time,angle)
  fx.draw()
  render(time,settings.dusk,p,cars,settings.rain)
  hud.draw(angle,settings,inputs.read())
  if(buttons.refresh()){
    hud.draw(angle,settings,inputs.read())
    buttons.refresh()
  }
  if(!manual)audio.update(soundState())
  film.frame()
}
if(manual){
  window.recordAudioFrame=()=>({...soundState(),events:events.splice(0)})
  window.worldGeometry=()=>city.solids.map(({x,z,w,d,h,thin})=>({x,z,w,d,h,thin}))
}
window.addEventListener('blur',()=>audio.pause(true))
window.addEventListener('focus',()=>audio.pause(menu.screen!=='play'))
document.addEventListener('visibilitychange',()=>{
  if(manual)return
  if(document.hidden&&menu.screen==='play'&&!ending.active&&(hud.state.started>=0||film.active))menu.open('help')
  film.pause(document.hidden||menu.screen!=='play')
})
runGame(tick,draw,()=>({...game.snapshot(),screen:ending.active?'ending':menu.screen,ending:ending.active,station:settings.station,muted:settings.muted,
  touch:settings.touch,clean:settings.clean,camera:game.view.style,orbit:+game.view.orbit.toFixed(3),
  night:settings.night,dusk:+settings.dusk.toFixed(3),rain:+settings.rain.toFixed(3),recording:film.active}))
