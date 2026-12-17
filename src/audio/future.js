import {RATE} from './samples.js'
import {lead,pathX,pathY} from '../modern/century/axis.js'

const clip=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{x=clip(x);return x*x*(3-2*x)}
const sine=x=>Math.sin(x*Math.PI*2)
const tone={comet:1,solar:1.129,bike:1.371,classic:.819,taxi:.866,sedan:.914,van:.723,boat:.684}
const signatures=[]

// A magnetic catch and a glassy three-note arpeggio. The return stroke is
// pitched lower and decays sooner so repeated changes do not mask speech.
function signature(up){
  const index=Number(up)
  if(signatures[index])return signatures[index]
  const count=Math.round((up?.373:.344)*RATE)
  const pcm=new Float32Array(count)
  const notes=up?[554.365,831.547,1108.73]:[830.609,622.254,415.305]
  let noise=920923,air=0,body=0,click=0
  for(let i=0;i<count;i++){
    const t=i/RATE,n=i/(count-1)
    noise=(Math.imul(noise,1664525)+1013904223)>>>0
    const w=noise/2147483648-1
    air+=(.127+.352*smooth(t/.11))*(w-air)
    body+=.03*(w-body)
    click+=.561*(w-click)
    const snap=Math.exp(-148*t)*(.103*(click-air)+.023*sine(3166*t))
    const rush=Math.exp(-((t-.056)**2)/.00163)
    const latch=sine(64*t+.911*(1-Math.exp(-93*t)))*Math.exp(-27*t)
    let glass=0
    for(let j=0;j<3;j++){
      const v=t-.026-j*.038
      if(v<=0)break
      const f=notes[j]
      const p=f*v+.024*sine(3.1*v)
      const tail=smooth(v/.0034)*Math.exp(-(j===2?13:20)*v)
      const ring=sine(p+.12*sine(p*2.019))+.27*sine(p*2.004)+.131*sine(p*3.992)
      glass+=ring*tail*(.043-.002*j)
    }
    const gate=smooth(t/.0017)*smooth((1-n)/.227)
    pcm[i]=gate*(snap+.101*latch+rush*(.053*(air-body)+.197*body)+glass)
  }
  signatures[index]=pcm
  return pcm
}

// Same six consists, three cars and bogie spacing as century/rail.js. Sound
// comes from the nearest carriage in 3D, not from a fixed strip of the city.
function railDistance(x,z,time){
  if(Math.abs(x-7)>79||!Number.isFinite(z)||!Number.isFinite(time))return 999
  let nearest=999*999
  for(let j=0;j<6;j++){
    const front=lead(time,j)
    if(z>front+76||z<front-105)continue
    for(let car=0;car<3;car++){
      const p=front-14.01*car
      const dx=(pathX(p-6.3)+pathX(p+6.3))*.5-x
      const y=(pathY(p-6.3)+pathY(p+6.3))*.5+.206-1.6
      nearest=Math.min(nearest,dx*dx+y*y+(z-p)**2)
    }
  }
  return Math.sqrt(nearest)
}

export function createFuture(){
  // Independent oscillator phases avoid retiming the radio or changing the
  // seeded action sounds. Every envelope advances in samples, in both paths.
  let previous,lastTime,lastJet=999,lastRail=999
  let jetVelocity=0,railVelocity=0
  let clock=0,random=992077,sub=0,low=0,mid=0
  let traction=0,regen=0,thrust=0,pitch=0,charge=0,rotor=0,returnPhase=0
  let train=0,railPhase=0,railPitch=1,axle=0,flight=0,jetPhase=0,jetPitch=1
  const rings=[]
  function reset(){
    previous=lastTime=undefined
    jetVelocity=railVelocity=0
    rings.length=0
    train=flight=traction=regen=thrust=0
  }
  function mix(out,s,duck=0){
    if(!out.length)return
    if(s.muted||s.volume===0){reset();return}
    // AudioContext can schedule an initial buffer before the first world draw.
    const active=typeof s.future==='boolean'&&!s.title&&!s.ending&&!s.paused
    const future=Boolean(s.future)
    if(!active){
      previous=lastTime=undefined
      jetVelocity=railVelocity=0
    }else{
      if(previous!==undefined&&previous!==future&&
        (!rings.length||rings.at(-1).cursor>RATE*.09)){
        rings.push({data:signature(future),cursor:0})
      }
      previous=future
    }
    for(let j=rings.length-1;j>=0;j--){
      const ring=rings[j]
      const n=Math.min(out.length,ring.data.length-ring.cursor)
      for(let k=0;k<n;k++)out[k]+=ring.data[ring.cursor++]
      if(ring.cursor>=ring.data.length)rings.splice(j,1)
    }
    const outdoors=active&&!s.room&&!s.activity
    const weight=outdoors?(s.split>0?clip(1-s.split):Number(future)):0
    if(!weight&&Math.max(traction,regen,train,flight,thrust)<.00001){
      lastTime=undefined
      return
    }
    const drive=weight>0&&s.onFoot===false&&!s.swim
    const speed=Number.isFinite(s.speed)?Math.min(78,Math.abs(s.speed)):0
    const cruise=clip(speed/45)
    const gas=Math.sign(s.speed||1)*Math.sign(s.gas||0)
    const power=drive&&gas>0&&!s.brake?clip(Math.abs(s.gas)):0
    const brake=drive&&s.kind!=='boat'?
      smooth(speed/9)*(s.brake||gas<0?1:power?0:.317):0
    const push=drive&&s.boost?1:0
    const gain=weight*(1-.51*duck)*(s.combat?.657:s.heat?.783:1)
    const torque=drive?gain*(.009+.019*cruise+.031*power+.012*push):0
    const whine=(tone[s.kind]||.85)*(38+3.477*speed+4*power+3*push)

    const time=s.worldTime
    const x=Number.isFinite(s.x)?s.x:-999
    const rail=railDistance(x,s.z,time)
    const jet=Number.isFinite(s.jetDistance)?s.jetDistance:999
    const dt=time-lastTime
    if(dt>0&&dt<.32){
      const rate=(prev,now)=>Math.max(-60,Math.min(60,(prev-now)/dt))
      jetVelocity=jet<95&&lastJet<95?rate(lastJet,jet):0
      railVelocity=rail<80&&lastRail<80?rate(lastRail,rail):0
    }else if(dt!==0){
      jetVelocity=railVelocity=0
    }
    lastTime=time
    lastRail=rail
    lastJet=jet
    const street=gain*(drive?.749:1)
    const magnetic=street*smooth((72-rail)/59)**2
    const flyby=street*smooth((82-jet)/56)**2
    let pass=0
    if(magnetic){
      const offset=lead(time)-s.z
      const nose=offset-240*Math.round((offset-14.01)/240)
      const center=nose-14.01*Math.min(2,Math.max(0,Math.round(nose/14.01)))
      // The two bogies of each car break the pressure envelope into paired beats.
      pass=smooth(1-Math.abs(Math.abs(center)-5.51)/2.103)
    }
    const moving=338/(338-railVelocity)
    const turbine=338/(338-jetVelocity)
    if(!drive&&!magnetic&&!flyby&&Math.max(traction,regen,train,flight,thrust)<.00001)return
    if(!pitch)pitch=whine

    for(let i=0;i<out.length;i++){
      const t=clock++/RATE
      random=(Math.imul(random,1664525)+1013904223)>>>0
      const white=random/2147483648-1
      sub+=.0089*(white-sub)
      low+=.048*(white-low)
      mid+=.279*(white-mid)
      const band=mid-low,rumble=low-sub
      let add=0
      traction+=.00108*(torque-traction)
      regen+=.00084*(gain*brake-regen)
      thrust+=.00096*(gain*push-thrust)
      if(traction>.000004||regen>.0001||thrust>.0001){
        pitch+=.00078*(whine-pitch)
        charge+=.00061*(power-charge)
        rotor+=(pitch*(1+.003*sine(2.84*t))+.227*sub)/RATE
        returnPhase+=(158+10.4*speed+39*regen)/RATE
        const magneticField=.728*sine(rotor)+.316*sine(rotor*1.5)+.183*sine(rotor*2.003)
        const inverter=sine(rotor*4+.093*sine(rotor*1.5))+.358*sine(rotor*6.019)
        add+=traction*(magneticField+(.179+.229*charge)*inverter+.146*band+.291*rumble)
        add+=regen*(.023*sine(returnPhase)+.011*sine(returnPhase*1.501)+.037*band)
        add+=thrust*(.021*sine(rotor*5.997)+.074*band)
      }
      train+=.000447*(magnetic-train)
      if(train>.00004){
        railPitch+=.000461*(moving-railPitch)
        railPhase+=railPitch*(71.3+2.47*rumble)/RATE
        axle+=.00147*(pass-axle)
        const tunnel=.69+.12*sine(railPhase*.5)+.123*sine(railPhase*.251)
        const tread=.031*sine(railPhase)+.012*sine(railPhase*3.4)+.009*sine(railPhase*8.02)
        const joint=axle*(.034*sine(railPhase*1.982)+.128*rumble+.046*band)
        add+=train*(tread+joint+.283*sub+.142*rumble+tunnel*(.061*band+.012*white))
      }
      flight+=.000342*(flyby-flight)
      if(flight>.00004){
        jetPitch+=.000339*(turbine-jetPitch)
        jetPhase+=jetPitch*(101.7+.37*sine(t*.81))/RATE
        const fan=.668+.211*sine(jetPhase*.216)+.121*sine(jetPhase*.41)
        add+=flight*(.185*sub+.099*rumble+fan*(.061*band+.034*sine(jetPhase)+
          .013*sine(jetPhase*2.004)+.012*sine(jetPhase*5.013)))
      }
      out[i]+=add
    }
  }
  return {mix,reset}
}
