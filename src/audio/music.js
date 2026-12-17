import {RATE} from './samples.js'
import {cues,stations} from './cues.js'
import {createRadio} from './radio.js'

const volume={
  [cues.ending]:.96,[cues.title]:.89,[cues.sneak]:.61,[cues.pursuit]:.67,
  [cues.fight]:.59,[cues.home]:.58,[cues.store]:.74,[cues.club]:.83,
  [cues.fish]:.53,[cues.arcade]:.62,[cues.dj]:.98,[cues.courier]:.75
}

export function cueForState(s){
  if(s.ending)return cues.ending
  if(s.title)return cues.title
  if(s.activity==='dj')return cues.dj
  if(s.activity==='fish')return cues.fish
  if(s.activity==='arcade')return cues.arcade
  if(s.room){
    if(s.room==='club')return cues.club
    if(s.room==='house'||s.room==='villa'||s.room==='flat')return cues.home
    if(s.room==='arcade')return cues.arcade
    return cues.store
  }
  if(s.combat)return cues.fight
  if(s.heat)return s.sneaking&&s.policeDistance>36?cues.sneak:cues.pursuit
  if(s.sneaking&&s.onFoot)return cues.sneak
  if(s.business)return cues.courier
  return Number.isInteger(s.station)&&stations[s.station]?s.station:-1
}

// Bake the ten-second rhythm grid as the player enters the club. The queued
// sound buffers may run ahead of a displayed frame, so use the timing of each
// scheduled buffer, then correct drift in the gaps between the four count-ins.
function nova(){
  const pcm=new Float32Array(10*RATE)
  const render=createRadio()
  let filled=0,position=0,active=false,lastTime=-1
  function prepare(end){
    end=Math.min(pcm.length,end)
    if(end<=filled)return
    render(pcm,filled,end-filled,cues.dj)
    filled=end
  }
  function play(out,state,lead){
    const t=state.activityTime
    if(Number.isFinite(t)&&t!==lastTime){
      const desired=Math.max(0,Math.round((t+lead)*RATE))
      const error=desired-position
      const phase=(position%(RATE*.5))/RATE
      if(!active)position=desired<RATE*.18?0:desired
      else if(Math.abs(error)>RATE*.14||Math.abs(error)>RATE*.029&&phase>.21&&phase<.32)position=desired
      lastTime=t
    }
    active=true
    prepare(position+out.length)
    const size=Math.min(out.length,pcm.length-position)
    if(size>0)out.set(pcm.subarray(position,position+size))
    position+=out.length
  }
  return {
    play,
    warm:n=>prepare(filled+3*n),
    stop(){position=0;active=false;lastTime=-1}
  }
}

export function createMusic(){
  const streams=new Map()
  let dj,work=new Float32Array(0),selected=-1,hold=0,station=-1,pinned=0
  function select(s,count){
    const requested=cueForState(s)
    if(requested===cues.fight)hold=1.7*RATE
    else hold=Math.max(0,hold-count)
    if(hold&&selected===cues.fight&&!s.activity&&!s.room&&!s.ending&&!s.title)return selected
    if(station!==s.station){
      if(selected===cues.courier)pinned=12*RATE
      station=s.station
    }
    pinned=Math.max(0,pinned-count)
    return requested===cues.courier&&pinned&&stations[s.station]?s.station:requested
  }
  return function mix(out,s,lead=0){
    const count=out.length
    if(work.length<count)work=new Float32Array(count)
    const cue=select(s,count)
    if(cue!==selected){
      if(selected===cues.dj&&dj)dj.stop()
      selected=cue
      if(cue>=0&&!streams.has(cue))streams.set(cue,{write:createRadio(),gain:0})
    }
    if(s.room==='club'||cue===cues.dj)dj??=nova()
    if(dj&&s.room==='club'&&cue!==cues.dj)dj.warm(count)
    const urgent=cue===cues.pursuit||cue===cues.fight
    for(const [id,stream] of streams){
      const same=id===cue
      if(!same&&stream.gain<.0001)continue
      const src=work.subarray(0,count)
      src.fill(0)
      if(id===cues.dj){
        if(!same){stream.gain=0;continue}
        dj.play(src,s,lead)
      }else stream.write(src,0,count,id)
      const target=same?(volume[id]??(s.onFoot?.64:.84)):0
      const time=cue===cues.dj?.006:urgent?.061:cue===-1?.032:same?.111:.09
      const step=1-Math.exp(-1/(RATE*time))
      let gain=stream.gain
      for(let i=0;i<count;i++){
        gain+=step*(target-gain)
        out[i]+=src[i]*gain
      }
      stream.gain=gain
    }
  }
}
