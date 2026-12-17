import {TEMPOS,stepScore} from './score.js'
import {RATE,mixShots,sample} from './samples.js'
import {scores} from './cues.js'

const patches={
  countIn:{harmonics:[1,.46,.19,.08],a:.002,d:.027,s:.1,r:.058},
  silk:  {harmonics:[1,.18,.16,.05,.024,.012,.057],a:.21,d:.44,s:.8,r:.72,detune:.0046,send:.24},
  clav:  {harmonics:[1,.29,.48,.31,.093,.11,.18,.14,.067,.091,.043,.028],a:.003,d:.054,s:.12,r:.092,detune:.0016,send:.19},
  glass: {harmonics:[1,.22,.29,.025,.034,.021,.18,.013,.03],a:.003,d:.116,s:.15,r:.38,detune:.0027,send:.41},
  brass: {harmonics:[1,.67,.24,.33,.16,.04,.069,.08,.07,.045],a:.017,d:.079,s:.61,r:.139,detune:.0033,bend:.047,vibratoDepth:.004,send:.3},
  sonar: {harmonics:[1,.04,.06,.11,.032],a:.003,d:.056,s:.16,r:.64,detune:.0051,send:.66},
  bit:   {harmonics:[1,0,.34,0,.22,0,.16,0,.11,0,.083,0,.065],a:.002,d:.057,s:.76,r:.054,send:.142},
  sub:   {harmonics:[1,.29,.115,.046],a:.01,d:.206,s:.63,r:.155},
  pulse: {harmonics:[1,.48,.16,.21,.25,.085,.11,.137,.03,.074,.065],a:.002,d:.075,s:.28,r:.08,detune:.0016,send:.26},
  pad:   {harmonics:[1,.33,.18,.08,.1,.04,.03,.035],a:.118,d:.39,s:.74,r:.44,detune:.0038,send:.14},
  lead:  {harmonics:[1,.57,.32,.27,.23,.14,.16,.09,.085,.05,.074],a:.01,d:.14,s:.71,r:.115,detune:.0031,bend:.018,vibratoDepth:.003,send:.38},
  pluck: {harmonics:[1,.46,.26,.08,.11,.07,.04,.072],a:.002,d:.064,s:.12,r:.144,detune:.0021,send:.27},
  bass:  {harmonics:[1,.51,.33,.27,.18,.072,.057,.042],a:.006,d:.106,s:.69,r:.04},
  round: {harmonics:[1,.51,.26,.19,.08],a:.004,d:.13,s:.54,r:.05},
  grit:  {harmonics:[1,.5,.45,.29,.19,.21,.14,.125,.12,.07,.03,.06,.04,.04],a:.004,d:.093,s:.59,r:.05,detune:.0037},
  reed:  {harmonics:[1,.11,.61,.08,.29,.08,.19,.06,.123,.04,.072],a:.006,d:.145,s:.55,r:.09,detune:.0037,bend:.055,vibratoDepth:.005,send:.24},
  stab:  {harmonics:[1,.62,.45,.24,.16,.14,.19,.12,.145,.09],a:.012,d:.088,s:.37,r:.095,detune:.004,send:.17},
  keys:  {harmonics:[1,.23,.22,.05,.08,.026,.14],a:.004,d:.127,s:.36,r:.268,detune:.0027,send:.23},
  flute: {harmonics:[1,.47,.1,.054,.024],a:.018,d:.156,s:.72,r:.1,detune:.0017,bend:.032,vibratoDepth:.004,send:.27}
}
const SIZE=4096, MASK=SIZE-1

function wavetable(patch) {
  if(patch.table)return patch.table
  const data=new Float32Array(SIZE)
  let peak=0
  for(let i=0;i<SIZE;i++){
    const x=i*2*Math.PI/SIZE
    let mix=0
    for(let k=0;k<patch.harmonics.length;k++)mix+=Math.sin(x*(k+1))*patch.harmonics[k]
    data[i]=mix
    peak=Math.max(peak,Math.abs(mix))
  }
  for(let i=0;i<SIZE;i++)data[i]/=peak
  patch.table=data
  return data
}

function voice(name,pitch,duration,volume){
  const patch=patches[name]
  const hz=440*2**((pitch-69)/12)
  return {
    patch, wave:wavetable(patch), phase:0, phase2:0, rate:hz*SIZE/RATE, volume,
    attack:Math.round(RATE*patch.a), decay:Math.exp(-1/(RATE*patch.d)),
    gate:Math.round(duration), release:Math.exp(-6/(RATE*patch.r)),
    length:Math.ceil(duration+RATE*patch.r), current:0, gain:0, bend:patch.bend||0, vibrato:0
  }
}

function playVoice(v,out,echo,offset,frames) {
  const n=Math.min(frames,v.length-v.current)
  const {wave,patch,rate,volume}=v
  const step=rate*(1+(patch.detune||0))
  const send=patch.send||0
  let {gain,phase,phase2}=v
  for(let i=0;i<n;i++){
    const at=v.current+i
    if(at<v.attack)gain+=1/v.attack
    else if(at<v.gate)gain=(gain-patch.s)*v.decay+patch.s
    else gain*=v.release
    const sound=patch.detune ? .6*wave[phase&MASK]+.4*wave[phase2&MASK]:wave[phase&MASK]
    const value=volume*gain*sound
    out[offset+i]+=value
    echo[offset+i]+=value*send
    if(patch.vibratoDepth){
      v.bend*=.9975
      if(at%32===0)v.vibrato=patch.vibratoDepth*Math.min(1,at/5100)*Math.sin(34*at/RATE)
      phase+=rate*(1-v.bend+v.vibrato)
      phase2+=step*(1-v.bend+v.vibrato)
    }else{
      phase+=rate
      phase2+=step
    }
  }
  v.current+=n
  v.gain=gain
  v.phase=phase
  v.phase2=phase2
}

export function createRadio(){
  let station=-1, interval=0, step=0, next=0, time=0, last=0
  const notes=[], drums=[]
  const delay=new Float32Array(32768)
  let wet=new Float32Array(0)
  let head=0, delayLength=0, damp=0, fade=0
  const note=(name,pitch,steps,vol)=>notes.push(voice(name,pitch,steps*interval,vol))
  const drum=(name,volume)=>drums.push({data:sample(name),volume,cursor:0})

  function select(index) {
    station=index
    notes.length=drums.length=0
    interval=index<0?0:RATE*15/TEMPOS[index]
    step=next=time=head=damp=fade=0
    delay.fill(0)
    delayLength=Math.round(interval*3)
  }
  function write(out,offset,count,index){
    if(index!==station)select(index)
    if(station<0){
      if(Math.abs(last)<1e-7)last=0
      if(last)for(let j=0;j<count;j++)out[offset+j]=last*=.988
      return
    }
    if(wet.length<out.length)wet=new Float32Array(out.length)
    wet.fill(0,offset,offset+count)
    const end=offset+count
    while(offset<end){
      if(next===time){
        stepScore(station,step,note,drum)
        step++
        const swing=step%2?(station===2?.115:scores[station].swing||0):0
        next=Math.round(interval*(step+swing))
      }
      const frames=Math.min(end-offset,next-time)
      mixShots(drums,out,offset,frames)
      for(let j=notes.length-1;j>=0;j--){
        const v=notes[j]
        playVoice(v,out,wet,offset,frames)
        if(v.current>=v.length)notes.splice(j,1)
      }
      for(let j=offset;j<offset+frames;j++){
        damp+=.31*(delay[head]-damp)
        delay[head]=wet[j]+damp*.34
        if(++head===delayLength)head=0
        fade=Math.min(1,fade+.005)
        last=out[j]=(out[j]+damp)*fade+last*(1-fade)
      }
      offset+=frames
      time+=frames
    }
  }
  return write
}
