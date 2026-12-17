import {makeEffect} from './effects.js'

export const RATE=44100
const tau=Math.PI*2
const sin=cycles=>Math.sin(tau*cycles)
const note=n=>440*2**((n-69)/12)
const decay=(t,speed)=>Math.exp(-t*speed)
const cache=new Map()
const lengths={
  kick:.37, snare:.35, hat:.07, open:.24, wash:1.3, conga:.24, rim:.2,
  door:.32, horn:.49, hit:.59, jump:.5, land:.28, boost:.62,
  shift:.18, station:.21, step:.17,
}
const chimes={
  coin:[.09,.34,[83,88]],
  tape:[.085,.37,[73,76,80,85]],
  checkpoint:[.085,.24,[74,81]],
  menu:[.06,.136,[68,73]],
  win:[.107,.65,[69,73,76,81,80,76,83,85]],
  lose:[.175,.52,[60,59,55,49]],
  escape:[.089,.54,[66,69,73,76,78]],
  chase:[.14,.29,[69,69,76]]
}

function chime([interval,duration,midi]) {
  const out=new Float32Array(Math.ceil(RATE*((midi.length-1)*interval+duration)))
  midi.forEach((key,j)=>{
    const hz=note(key)
    const start=Math.floor(j*RATE*interval)
    for(let i=0;i<RATE*duration;i++){
      const t=i/RATE
      const x=t*hz
      const amp=Math.min(1,t*300)*decay(t/duration,5)
      const voice=sin(x)+.26*sin(x*2.005)+.13*sin(x*3)
      out[start+i]+=.198*voice*amp
    }
  })
  return out
}

export function sample(name) {
  if(cache.has(name))return cache.get(name)
  if(Object.prototype.hasOwnProperty.call(chimes,name)){
    const out=chime(chimes[name])
    cache.set(name,out)
    return out
  }
  if(!Object.prototype.hasOwnProperty.call(lengths,name)){
    const out=makeEffect(name,RATE)
    if(out)cache.set(name,out)
    return out
  }
  const seconds=lengths[name]
  const out=new Float32Array(Math.ceil(RATE*seconds))
  let seed=2143,lo=0,mid=0
  for(let i=0;i<out.length;i++) {
    const t=i/RATE
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const n=seed/2147483648-1
    lo+=.048*(n-lo)
    mid+=.38*(n-mid)
    const high=n-mid,band=mid-lo
    let y=0
    switch(name) {
      case 'kick':
        y=(sin(48*t+2.45*(1-decay(t,70)))+.12*high*decay(t,230))*decay(t,13.4)
        break
      case 'snare':
        y=.68*sin(177*t+.69*(1-decay(t,90)))*decay(t,29)
          +(.49*high+1.6*band)*decay(t,13.7)
          +.53*high*decay(t%.012,146)*decay(t,23)
        break
      case 'hat':case 'open':case 'wash':{
        const t1=t/seconds
        y=(high+.18*sin(6770*t)*sin(3383*t)+.14*sin(5820*t)*sin(3941*t))*decay(t1,4.7)
        break
      }
      case 'conga':
        y=(sin(214*t+.85*(1-decay(t,60)))+.43*sin(372*t)*decay(t,43)+.26*band)*decay(t,18)
        break
      case 'rim':
        y=(.52*sin(580*t)+.36*sin(901*t)+.26*sin(1623*t))*decay(t,78)
          +(.33*high+band)*decay(t,26)+.35*sin(214*t)*decay(t,33)
        break
      case 'hit':
        y=(.61*band+.48*high*decay(t,41)+.16*sin(793*t)+.14*sin(927*t))*decay(t,13)
          +(.38*sin(43*t+1.52*(1-decay(t,63)))+lo*.86)*decay(t,9)
        break
      case 'door': {
        const d=t-.094
        y=(.33*band+.09*sin(456*t))*decay(t,58)
        if(d>0)y+=(.28*band+.26*sin(d*83+.49*(1-decay(d,54)))+.32*lo)*decay(d,23)
        break
      }
      case 'shift':
        y=(lo*.41+.12*sin(82*t)+band*.16)*decay(t,29)
        break
      case 'land':
        y=(.23*sin(71*t+.49*(1-decay(t,63)))+.36*lo+.14*band)*decay(t,18)
        break
      case 'step':
        y=(.058*band+.15*lo+.037*sin(92*t))*decay(t,31)
        break
      case 'boost':case 'jump':{
        const up=name==='boost'
        const phase=t*(up?72:230)+t*t*(up?286:635)
        y=(.093*sin(phase)+.38*lo+.1*band)*Math.min(1,t*32)*decay(t/seconds,3.9)
        break
      }
      case 'horn':{
        const honk=x=>sin(x)+.37*sin(x*2)+.29*sin(x*3)+.14*sin(x*4)
        y=.097*(honk(349*t)+honk(437*t))*Math.min(1,t*53)*decay(Math.max(0,t-.314),29)
        break
      }
      case 'station':
        y=(.19*band+.062*high+.042*sin((540-t*1224)*t))*decay(t,13)
        break
    }
    out[i]=y*Math.min(1,i/29,(out.length-1-i)/180)
  }
  cache.set(name,out)
  return out
}

export function mixShots(shots,buffer,offset,count) {
  for(let j=shots.length-1;j>=0;j--) {
    const s=shots[j]
    if(s.rate){
      const end=s.data.length-1
      for(let i=0;i<count&&s.cursor<end;i++){
        const n=Math.floor(s.cursor),a=s.data[n],b=s.data[n+1]
        buffer[offset+i]+=(a+(b-a)*(s.cursor-n))*s.volume
        s.cursor+=s.rate
      }
      if(s.cursor>=end)shots.splice(j,1)
      continue
    }
    const length=Math.min(count,s.data.length-s.cursor)
    for(let i=0;i<length;i++)buffer[offset+i]+=s.data[s.cursor+i]*s.volume
    s.cursor+=length
    if(s.cursor>=s.data.length)shots.splice(j,1)
  }
}
