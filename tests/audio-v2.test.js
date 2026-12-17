import test from 'node:test'
import assert from 'node:assert/strict'
import {renderAudio,STATIONS,createAudio} from '../src/audio.js'
import {RATE,sample} from '../src/audio/samples.js'
import {effectDurations} from '../src/audio/effects.js'
import {stepScore} from '../src/audio/score.js'
import {cues,scores} from '../src/audio/cues.js'
import {cueForState,createMusic} from '../src/audio/music.js'
import {surfaceEvent} from '../src/audio/ambience.js'

const base={x:-170,z:18,onFoot:true,station:-1,speed:0}
const frames=(s,n=8)=>Array.from({length:n},()=>({...base,...s}))
function rms(data,start=0,end=data.length){
  let sum=0
  for(let i=start;i<end;i++)sum+=data[i]*data[i]
  return Math.sqrt(sum/(end-start))
}
function difference(a,b){
  let sum=0
  for(let i=0;i<a.length;i++)sum+=Math.abs(a[i]-b[i])
  return sum/a.length
}

test('Every action has a finite and declicked sound, with separate timbres for the weapons',()=>{
  const requested='punch punchHit pistol smg shotgun reload empty bulletHit ricochet hurt blast enemyShot fireStart eat siren rotor spray djKick djHat djMiss fish bite splash'.split(' ')
  for(const id of requested)assert.ok(effectDurations[id]>0,id)
  for(const [id,duration] of Object.entries(effectDurations)){
    const data=sample(id)
    assert.equal(sample(id),data)
    assert.equal(data.length,Math.ceil(duration*RATE))
    assert.ok(rms(data)>.002,id)
    assert.ok(data[0]===0&&data.at(-1)===0,id)
  }
  assert.ok(difference(sample('smg'),sample('pistol'))>.03)
  assert.ok(difference(sample('pistol'),sample('shotgun'))>.035)
  assert.equal(sample('unrecognized'),null)
})

test('Radio and contextual scores have distinct priorities including every interior type',()=>{
  assert.equal(STATIONS.length,6)
  assert.equal(new Set(STATIONS.map(st=>st.frequency)).size,6)
  STATIONS.forEach((s,i)=>{
    assert.equal(s.title,scores[i].title)
    assert.equal(cueForState({station:i}),i)
  })
  assert.equal(cueForState({station:-1}),-1)
  assert.equal(cueForState({station:255}),-1)
  for(const room of ['house','flat','villa'])assert.equal(cueForState({room}),cues.home)
  for(const room of ['store','diner','arms','wear','dealer','shop','bank','clinic','police'])assert.equal(cueForState({room}),cues.store)
  for(const [id,state] of [
    ['title',{title:true}],['ending',{ending:true}],['fight',{heat:4,combat:true}],
    ['sneak',{onFoot:true,sneaking:true}],['pursuit',{heat:1}],['fish',{activity:'fish'}],
    ['dj',{room:'club',activity:'dj'}],['club',{room:'club'}],['arcade',{room:'arcade'}],
    ['courier',{business:true}]
  ])assert.equal(cueForState({station:0,...state}),cues[id])
})

test('All compositions repeat with exact bar lengths and valid note and percussion events',()=>{
  for(const [index,score] of scores.entries()){
    const length=16*score.bars
    const loop=start=>{
      const events=[]
      for(let i=0;i<length;i++)stepScore(index,start+i,
        (name,key,duration,volume)=>{
          assert.ok(Number.isFinite(key)&&duration>0&&volume>0)
          events.push([i,name,key,duration,volume])
        },(name,volume)=>{
          assert.ok(sample(name)&&volume>0)
          events.push([i,name,volume])
        })
      return events
    }
    const first=loop(0)
    assert.ok(first.length>48)
    assert.deepEqual(first,loop(length),score.id)
    assert.ok(Number.isInteger(RATE*240*score.bars/score.tempo),score.id)
  }
})

test('The rhythm game plays four count-ins and sixteen kicks on the same 120 BPM grid',async()=>{
  const pcm=await renderAudio(Array.from({length:300},(_,i)=>({...base,room:'club',activity:'dj',activityTime:i/30})))
  assert.equal(pcm.length,RATE*10)
  const interval=RATE/2
  for(let i=0;i<20;i++){
    const start=i*interval
    const level=rms(pcm,start,start+Math.floor(RATE*.042))
    assert.ok(level>(i<4?.035:.1),'Beat '+i)
    if(i<4)assert.ok(rms(pcm,start+interval-1800,start+interval)<.012,'Rest after count '+i)
  }
})

test('Rendering uses presentation timestamps, deterministic events and a bounded output',async()=>{
  const events='pistol smg shotgun punch punchHit reload bulletHit hurt blast'.split(' ')
  const states=Array.from({length:73},(_,i)=>({...base,clock:1240,station:4,combat:i>32,heat:2,
    rain:.72,policeDistance:6,chopper:14,events:i%4?[events[i%events.length]]:events}))
  const pcm=await renderAudio(states,59.94)
  assert.equal(pcm.length,Math.round(states.length*RATE/59.94))
  assert.ok(pcm.every(v=>Number.isFinite(v)&&Math.abs(v)<1))
  assert.ok(rms(pcm)>.06)
  assert.deepEqual(await renderAudio(states,59.94),pcm)
  await assert.rejects(renderAudio(states,0),RangeError)
  assert.equal((await renderAudio([])).length,0)
})

test('Master gain covers radio, effects, rain and engine noise together',async()=>{
  const scene={station:2,kind:'bike',onFoot:false,speed:17,gas:1,rain:1,events:['step']}
  const full=await renderAudio(frames(scene))
  const half=await renderAudio(frames({...scene,volume:.5}))
  const silent=await renderAudio(frames({...scene,volume:0}))
  const muted=await renderAudio(frames({...scene,muted:true}))
  assert.equal(rms(silent),0)
  assert.equal(rms(muted),0)
  assert.ok(Math.abs(rms(half)/rms(full)-.5)<.001)
  assert.equal(rms(await renderAudio(frames({}))),0)
})

test('Bike, boat, rain, rotors, swimming and footsteps respond to the physical situation',async()=>{
  const kind=id=>renderAudio(frames({onFoot:false,kind:id,gas:1,speed:18},12))
  const [bike,boat,car]=await Promise.all(['bike','boat','sedan'].map(kind))
  assert.ok(difference(bike,boat)>.02)
  assert.ok(difference(boat,car)>.02)
  assert.ok(difference(bike,car)>.02)
  const here=await renderAudio(frames({chopper:16}))
  const far=await renderAudio(frames({chopper:200}))
  assert.ok(rms(here)>rms(far)+.01)
  assert.ok(rms(await renderAudio(frames({rain:1})))>.008)
  assert.ok(rms(await renderAudio(frames({swim:true,speed:4},22)))>.005)
  assert.equal(surfaceEvent('step',{rain:1}),'walkWet')
  assert.equal(surfaceEvent('step',{room:'store'}),'walkTile')
  assert.equal(surfaceEvent('step',{x:28,z:-40}),'walkSand')
})

test('Music changes smoothly on successive alerts and keeps the synth state of each station',()=>{
  const mix=createMusic()
  let last=0
  const states=[{station:0},{station:4},{combat:true},{station:1},{room:'club'},{room:'flat'},{station:-1}]
  for(const s of states){
    const buf=new Float32Array(RATE/4)
    mix(buf,s)
    assert.ok(buf.every(Number.isFinite))
    assert.ok(Math.abs(last-buf[0])<.19)
    last=buf.at(-1)
  }
})

test('Missing browser audio support is safe in headless replay',()=>{
  const player=createAudio()
  player.unlock()
  player.update({station:1})
  player.effect('blast')
  player.pause(true)
  assert.equal(player.capture(),undefined)
})
