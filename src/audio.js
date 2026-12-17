import {STATIONS} from './audio/score.js'
import {RATE,mixShots,sample} from './audio/samples.js'
import {createRadio} from './audio/radio.js'
import {createDrive} from './audio/drive.js'

export {STATIONS}

function createMixer(){
  const shots=[]
  const radio=createRadio()
  const sound=(name,volume=1)=>{
    const data=sample(name)
    if(!data)return
    const gap=(name==='hit'||name==='horn') ? .132 : .035
    if(shots.some(s=>s.data===data&&s.cursor<RATE*gap))return
    if(shots.length>=24)shots.shift()
    shots.push({data,cursor:0,volume})
  }
  const drive=createDrive(sound)
  let gain=0, level=0
  return (out,state,events)=>{
    const channel=state.ending?3:Number.isInteger(state.station)&&STATIONS[state.station]?state.station:-1
    const music=state.ending?1:state.onFoot ? .69 : state.heat ? .74 : .91
    const count=out.length
    out.fill(0)
    radio(out,0,count,channel)
    for(let i=0;i<count;i++){
      level+=.00073*(music-level)
      out[i]*=level
    }
    for(const name of events)sound(name)
    drive(out,count,state)
    mixShots(shots,out,0,count)
    const volume=state.muted?0:1
    for(let i=0;i<count;i++){
      gain+=.004*(volume-gain)
      const y=out[i]*gain
      out[i]=y/Math.sqrt(1+1.27*y*y)
    }
  }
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
  let state={station:-1,onFoot:true}
  let muted=false
  const events=[]

  function pump(){
    if(paused||state.muted||context.state!=='running')return
    const now=context.currentTime
    if(head<now)head=now+.009
    while(head<now+.083){
      const buffer=context.createBuffer(1,1024,RATE)
      fill(buffer.getChannelData(0),state,events)
      events.length=0
      const source=context.createBufferSource()
      source.buffer=buffer
      source.connect(master)
      source.start(head)
      head+=buffer.duration
    }
  }

  function sync(){
    if(!context)return
    const silent=paused||state.muted
    master.gain.setTargetAtTime(silent?0:1,context.currentTime,.006)
    if(silent){
      clearInterval(timer)
      timer=null
      events.length=0
    }else if(!timer){
      pump()
      timer=setInterval(pump,23)
    }
  }

  function unlock(){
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
      sync()
    }
    if(context.state!=='running')context.resume().then(pump).catch(()=>{})
  }

  return {
    unlock,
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
      if(context&&!paused&&!state.muted&&events.length<24)events.push(name)
    },
    pause(on){
      if(paused===on)return
      paused=on
      sync()
    }
  }
}
