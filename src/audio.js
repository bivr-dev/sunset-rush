import {STATIONS} from './audio/score.js'
import {RATE,mixShots,sample} from './audio/samples.js'
import {createMusic} from './audio/music.js'
import {createDrive} from './audio/drive.js'
import {createFuture} from './audio/future.js'
import {createAmbience,surfaceEvent} from './audio/ambience.js'

export {STATIONS}

const varied=new Set(['pistol','smg','shotgun','silver','enemyShot','punch','punchHit','ricochet',
  'bulletHit','step','walkWet','walkSand','walkTile','hurt','splash','swim','gull','pass'])
const ducking={punchHit:.22,pistol:.32,smg:.28,shotgun:.38,silver:.45,enemyShot:.12,hurt:.21,blast:.57}
function createMixer(){
  const shots=[]
  const music=createMusic()
  let seed=1947,gain=0,duck=0
  const sound=(name,volume=1)=>{
    const data=sample(name)
    if(!data)return
    const gap=(name==='hit'||name==='horn') ? .132 : .035
    if(shots.some(s=>s.data===data&&s.cursor<RATE*gap))return
    if(shots.length>=24)shots.shift()
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const rate=varied.has(name)?1+(seed/4294967296-.5)*.112:0
    if(ducking[name])duck=Math.max(duck,ducking[name])
    shots.push({data,cursor:0,volume,rate})
  }
  const drive=createDrive(sound)
  const ambience=createAmbience(sound)
  const future=createFuture()
  const mix=(out,state,events,lead=0)=>{
    const count=out.length
    out.fill(0)
    music(out,state,lead)
    for(const event of events){
      const name=typeof event==='string'?event:event?.sound
      if(!name)continue
      const volume=Number.isFinite(event?.volume)?Math.max(0,Math.min(1,event.volume)):1
      sound(surfaceEvent(name,state),volume)
    }
    for(let i=0;i<count;i++){
      duck*=.99985
      out[i]*=1-duck
    }
    ambience(state,count)
    drive(out,count,state)
    future.mix(out,state,duck)
    mixShots(shots,out,0,count)
    const volume=state.muted?0:Number.isFinite(state.volume)?Math.max(0,Math.min(1,state.volume)):1
    for(let i=0;i<count;i++){
      gain+=.004*(volume-gain)
      const y=out[i]
      out[i]=y*gain/Math.sqrt(1+1.27*y*y)
    }
  }
  mix.resetFuture=future.reset
  return mix
}

// Frames are ordered by presentation time. Round positions, not frame lengths.
export async function renderAudio(frames,fps=30){
  if(!Number.isFinite(fps)||fps<=0)throw new RangeError('fps must be positive')
  const data=new Float32Array(Math.round(frames.length*RATE/fps))
  const fill=createMixer()
  for(let i=0;i<frames.length;i++){
    const s=frames[i]
    const start=Math.round(i*RATE/fps)
    const end=Math.round((i+1)*RATE/fps)
    fill(data.subarray(start,end),s,s.events||[])
  }
  return data
}

export function createAudio(){
  let context,master,fill,timer,paused=false,head=0
  let ahead=.05,warm=0
  let state={station:-1,onFoot:true}
  let muted=false,active=false
  const events=[]
  const cache=['step','coin','pistol','smg','shotgun','silver','enemyShot','punch','punchHit','blast',
    'reload','fireStart','siren','gull','pass','scanner','splash','thunder','harbor','djKick','djHat']

  function pump(reserve=0){
    if(paused||state.muted||context.state!=='running')return
    const now=context.currentTime
    if(head<now){
      if(head&&now-head<.2)ahead=Math.min(.115,ahead+.015)
      head=now+.008
    }
    // The first playable frame compiles the street shaders. Reserve an extra
    // piece of the title theme before that frame, then return to interactive latency.
    const horizon=Math.max(reserve,state.title?.245:ahead)
    while(head<now+horizon){
      const buffer=context.createBuffer(1,512,RATE)
      fill(buffer.getChannelData(0),state,events,Math.max(0,head-now))
      events.length=0
      const source=context.createBufferSource()
      source.buffer=buffer
      source.connect(master)
      source.start(head)
      head+=buffer.duration
    }
    if(ahead>.05)ahead=Math.max(.05,ahead-.0001)
    if(warm<cache.length&&head-context.currentTime>.036)sample(cache[warm++])
  }

  function sync(){
    if(!active||!context)return
    const silent=paused||state.muted
    master.gain.setTargetAtTime(silent?0:1,context.currentTime,.006)
    if(silent){
      fill.resetFuture()
      clearInterval(timer)
      timer=null
      events.length=0
    }else if(!timer){
      pump()
      timer=setInterval(pump,15)
    }
  }

  function prepare(){
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!Audio)return
    if(!context){
      try{
        context=new Audio({latencyHint:'interactive',sampleRate:RATE})
      }catch{
        try{context=new Audio()}catch{return}
      }
      master=context.createGain()
      master.connect(context.destination)
      fill=createMixer()
    }
  }
  function unlock(){
    if(!context)prepare()
    if(!context)return
    if(!active){
      active=true
      sync()
    }
    if(context.state!=='running')context.resume().then(pump).catch(()=>{})
  }

  return {
    prepare,unlock,
    capture(){
      if(!context||!context.createMediaStreamDestination)return
      const out=context.createMediaStreamDestination()
      master.connect(out)
      return {tracks:out.stream.getAudioTracks(),release:()=>master.disconnect(out)}
    },
    update(s){
      state=s
      if(muted!==!!s.muted){
        muted=!!s.muted
        sync()
      }
    },
    effect(name){
      if(!active||!context||paused||state.muted||events.length>=24)return
      events.push(name)
      // Entering a new room or toggling weather can compile a new shader.
      // Queue the transition sound before the renderer takes the main thread.
      if(name==='door'||name==='menu')pump(.152)
    },
    pause(on){
      if(paused===on)return
      paused=on
      sync()
    }
  }
}
