import test from 'node:test'
import assert from 'node:assert/strict'
import {renderAudio,createAudio} from '../src/audio.js'
import {RATE} from '../src/audio/samples.js'
import {lead,pathX} from '../src/modern/century/axis.js'

const field={station:-1,future:true,x:-170,z:18,worldTime:1,jetDistance:999,onFoot:true,speed:0}
const frames=(opts={},n=30)=>Array.from({length:n},(_,i)=>({...field,...(typeof opts==='function'?opts(i):opts)}))
const rms=(data,a=0,b=data.length)=>{
  let e=0
  for(let i=a;i<b;i++)e+=data[i]*data[i]
  return Math.sqrt(e/(b-a))
}
const delta=(a,b)=>a.map((v,i)=>v-b[i])
const base=async rows=>renderAudio(rows.map(s=>{const {future,split,...rest}=s;return rest}))
const layer=async rows=>delta(await renderAudio(rows),await base(rows))
const drive={onFoot:false,speed:26,kind:'comet',gas:1}

test('No 2096 source changes a legacy run, including score, sirens, weapons and rain',async()=>{
  const track=frames(i=>({...drive,x:7,z:0,clock:1120,worldTime:i/30,jetDistance:26,future:false,split:0,
    heat:i>15?2:0,policeDistance:11,rain:.83,station:1,events:i%7?[]:['pistol','reload']}),87)
  assert.deepEqual(await renderAudio(track),await base(track))
  assert.equal(rms(await renderAudio(frames({}))),0)
  assert.equal(rms(await renderAudio(frames({...drive,muted:true}))),0)
  assert.equal(rms(await renderAudio(frames({...drive,volume:0}))),0)
})

test('The signature plays once per era change and never on start, pause, title or mute',async()=>{
  const switchAt=i=>({future:i>=8})
  const up=await renderAudio(frames(switchAt,35))
  const down=await renderAudio(frames(i=>({future:i<8}),35))
  assert.equal(rms(up,0,8*RATE/30),0)
  assert.ok(rms(up,8*RATE/30,16*RATE/30)>.009)
  assert.ok(rms(delta(up,down))>.008)
  assert.equal(rms(up,21*RATE/30),0)
  for(const block of ['paused','title','muted','ending']){
    const rows=frames(i=>({future:i>=8,[block]:i>=5&&i<14}),22)
    assert.equal(rms(await layer(rows)),0,block)
  }
  const split=frames(i=>({future:false,split:i/31}))
  assert.equal(rms(await renderAudio(split)),0)
  const late=frames(i=>i<6?{future:undefined}:{})
  assert.equal(rms(await renderAudio(late)),0)
})

test('The rail uses the moving track in both directions and falls silent a block away',async()=>{
  for(const [t,j] of [[0,0],[18.7,4],[24.32,5]]){
    const z=lead(t,j)-14.01
    const x=pathX(z)
    const hear=opts=>layer(frames({x,z,worldTime:t,...opts}))
    const peak=rms(await hear({}))
    assert.ok(peak>.021,'overhead '+peak)
    assert.ok(rms(await hear({x:x+43}))<peak*.43)
    assert.equal(rms(await hear({x:x+100})),0)
    assert.equal(rms(await hear({z:z+120})),0)
    if(Math.abs(z)<500){
      const later=await hear({worldTime:t+240/21})
      assert.ok(Math.abs(rms(later)-peak)<.0001)
    }
  }
  const fly=await renderAudio(frames(i=>({jetDistance:27+i*.351,worldTime:i/30})))
  assert.ok(rms(fly)>.008)
  assert.equal(rms(await renderAudio(frames({jetDistance:101}))),0)
  const approach=await renderAudio(frames(i=>({jetDistance:52-i*.751,worldTime:i/30})))
  const depart=await renderAudio(frames(i=>({jetDistance:30+i*.751,worldTime:i/30})))
  assert.ok(rms(delta(approach,depart))>.008)
})

test('Street sounds respect indoor walls, split width, driving load and regenerative braking',async()=>{
  const z=lead(0)-14.01
  const station={x:pathX(z),z,worldTime:0,jetDistance:33}
  const near=await layer(frames(station))
  const half=await layer(frames({...station,future:false,split:.5}))
  assert.ok(Math.abs(rms(half)/rms(near)-.5)<.01)
  for(const key of [{room:'arms'},{room:'store'},{activity:'dj'},{paused:true},{title:true}]){
    const inside=await layer(frames({...station,...drive,...key}))
    assert.equal(rms(inside),0)
  }
  const power=await layer(frames(drive))
  const brake=await layer(frames({...drive,gas:0,brake:true}))
  const coast=await layer(frames({...drive,gas:0}))
  const fast=await layer(frames({...drive,speed:41,boost:true}))
  const bike=await layer(frames({...drive,kind:'bike'}))
  assert.ok(rms(power)>.017)
  assert.ok(rms(delta(brake,coast))>.008)
  assert.ok(rms(delta(power,fast))>.021)
  assert.ok(rms(delta(power,bike))>.022)
})

test('Rapid switching stays bounded and deterministic at fractional frame rates',async()=>{
  const seq=frames(i=>({...drive,worldTime:i/59.94,jetDistance:26+i%45,future:i%2===0,boost:i%7===0,
    heat:3,policeDistance:10,combat:true,events:i%4===0?['smg','blast']:[]}),121)
  const audio=await renderAudio(seq,59.94)
  assert.equal(audio.length,Math.round(121*RATE/59.94))
  assert.deepEqual(audio,await renderAudio(seq,59.94))
  assert.ok(audio.every(v=>Number.isFinite(v)&&Math.abs(v)<1))
})

test('A live 512-sample AudioContext uses the same continuous signal and captures the master',async()=>{
  const old=globalThis.AudioContext
  const chunks=[]
  let ctx,track=true
  class Device {
    constructor(){ctx=this;this.currentTime=0;this.state='running'}
    createBuffer(_,n,rate){
      const pcm=new Float32Array(n)
      chunks.push(pcm)
      return {duration:n/rate,getChannelData:()=>pcm}
    }
    createBufferSource(){return {connect(){},start(){}}}
    createGain(){return {connect(){},disconnect(){track=false},gain:{setTargetAtTime(){}}}}
    createMediaStreamDestination(){return {stream:{getAudioTracks:()=>['master']}}}
  }
  globalThis.AudioContext=Device
  const live=createAudio()
  try{
    live.prepare()
    const s={...field,...drive}
    live.update(s)
    live.unlock()
    assert.ok(chunks.length>1)
    const replay=await renderAudio([s],RATE/(chunks.length*512))
    assert.deepEqual(Float32Array.from(chunks.flatMap(p=>[...p])),replay)
    const mic=live.capture()
    assert.deepEqual(mic.tracks,['master'])
    mic.release()
    assert.equal(track,false)
    live.update({...s,muted:true})
    ctx.currentTime+=1
    const n=chunks.length
    live.update({...field,future:false})
    assert.ok(chunks.length>n)
    // The original engine coasts out. A muted era change must add no chime.
    live.pause(true)
  }finally{
    live.pause(true)
    if(old===undefined)delete globalThis.AudioContext
    else globalThis.AudioContext=old
  }
})
