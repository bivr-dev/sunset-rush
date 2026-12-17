import {RATE} from './samples.js'

const clamp01=x=>Math.max(0,Math.min(1,x))
const gears=[0,11,20,30,39,48,56]
const tune={comet:1,classic:.78,taxi:.91,sedan:.89,van:.73,patrol:.94,bike:1.53}

function makeOscillator(){
  const length=8192
  const wave=new Float32Array(length)
  for(let i=0;i<length;i++)wave[i]=Math.sin(Math.PI*2*i/length)
  return cycles=>wave[(cycles*length)&(length-1)]
}
let sine

export function createDrive(sound){
  if(!sine)sine=makeOscillator()
  let gear=0,shift=0,frequency=30,engine=0,skid=0,boost=0,road=0,coast=0,police=0
  let noise=16469,low=0,mid=0,slow=0,phase=0,sirenPhase=0,skidPhase=0,wash=0,clock=0
  let rain=0,tap=0,drop=0,note=0
  let boat=0,bike=0,prop=0,rotor=0,blade=0,cabin=0,fan=0,street=0,stroke=0,swim=0
  let club=0,city=0,wind=0
  return function mix(out,count,s){
    const v=Math.abs(s.speed||0)
    const inside=!!s.room
    const world=!inside&&!s.title&&!s.ending
    const driving=world&&s.onFoot===false&&!s.swim
    const sailing=driving&&s.kind==='boat',riding=driving&&s.kind==='bike'
    const gas=driving&&s.gas&&Math.sign(s.gas)===Math.sign(s.speed||1)
    const rpm=clamp01(v/48)
    const last=gear
    if(!driving||sailing||s.speed<0)gear=0
    else{
      while(gear<5&&v>gears[gear+1])gear++
      while(gear>0&&v<gears[gear]-2.3)gear--
    }
    if(last+1===gear){
      shift=1
      sound('shift',.65)
    }
    const part=clamp01((v-gears[gear])/(gears[gear+1]-gears[gear]))
    const aim=sailing?22+75*clamp01(v/33)+(gas?8:0):(gear?84+60*part:29+103*part)*(tune[s.kind]||1)+(gas?12:0)
    const motor=driving ? .039+rpm*.022+(gas ? .065:0)+(s.boost ? .016:0):0
    const tires=driving&&!sailing?Math.min(1.2,v/17)*(s.drifting?1:s.brake ? .42:0):0
    const speedNoise=driving?clamp01(v/53):0
    const surf=clamp01(((s.x??-100)+22)/71)*(s.onFoot?1:.43)*(inside?.09:1)
    const distance=s.policeDistance??45
    const nearby=s.heat?clamp01(1-distance/128)**1.45*(inside?.16:1):0
    const nitro=s.boost&&driving&&!sailing?1:0
    const drizzle=(s.rain||0)*(inside?.22:1)
    const air=world&&Number.isFinite(s.chopper)?clamp01(1-s.chopper/145)**1.25:0
    const swimRate=s.swim?clamp01(v/4):0
    const town=world&&s.clock!=null?clamp01((28-(s.x??-100))/70)*(s.clock<330||s.clock>1320?.3:.84):0
    const interior=inside&&s.room!=='club'&&s.room!=='arcade'?1:0
    const bleed=world&&s.clock!=null&&s.station<0?clamp01(1-Math.hypot((s.x||0)+14.4,(s.z||0)-29.5)/15):0
    for(let i=0;i<count;i++){
      noise=(Math.imul(noise,1664525)+1013904223)>>>0
      const white=noise/2147483648-1
      slow+=.005*(white-slow)
      low+=.047*(white-low)
      mid+=.36*(white-mid)
      const band=mid-low
      const bass=low-slow
      const t=clock++/RATE
      coast+=.00048*(surf-coast)
      engine+=.0011*(motor-engine)
      road+=.00042*(speedNoise-road)
      skid+=.0011*(tires-skid)
      boost+=.00075*(nitro-boost)
      police+=.00039*(nearby-police)
      frequency+=.00074*(aim-frequency)
      shift*=.99939
      boat+=.0012*((sailing?1:0)-boat)
      bike+=.0012*((riding?1:0)-bike)

      let vout=0
      if(engine>1e-5){
        phase+=(frequency*(1-shift*.145)+slow*7+.38*sine(4.7*t))/RATE
        const hum=.53*sine(phase)+.32*sine(phase*2)+.24*sine(phase*3)
          +.13*sine(phase*4.0001)+.12*sine(phase*6)+.22*sine(phase*.5)
        let pulse=(1+.2*sine(phase*.25))*(hum+.65*bass+.13*band)
        if(bike>.0001){
          const rev=.44*sine(phase)+.37*sine(phase*2)+.31*sine(phase*3)+.29*sine(phase*5)+.17*sine(phase*6)+.09*sine(phase*9)
          pulse+=bike*((rev+.63*bass+.18*band)*(1+.23*sine(phase*.5))-pulse)
          vout+=bike*road*(.043*band+.017*white)
        }
        if(boat>.0001){
          prop+=(frequency*.39+slow*4)/RATE
          const propeller=.62*sine(prop*2)+.34*sine(phase)+.24*sine(phase*1.97)+.17*sine(phase*3)
          pulse+=boat*((1+.24*sine(prop))*(propeller+.81*bass)-pulse)
          const wake=.83+.13*sine(2.31*t)+.14*sine(4.5*t+slow)
          vout+=boat*road*wake*(.27*bass+.12*band+.044*white)
        }
        vout+=pulse*engine*(1-shift*.61)+(.061*bass+.025*band)*road
      }
      if(boost>1e-5){
        vout+=boost*(.18*bass+.094*band+.028*sine(phase*3.67))
      }
      if(skid>1e-5){
        skidPhase+=(675+121*sine(t*4.7)+75*sine(t*13)+307*low)/RATE
        vout+=skid*(.052*sine(skidPhase)+.03*sine(skidPhase*1.31)+.103*band)
      }
      if(police>1e-5){
        const yelp=t%6.4>4.8
        const sweep=yelp?sine(t*4.375):sine(t*.625)
        sirenPhase+=(745+219*sweep)/RATE
        vout+=police*(.083*sine(sirenPhase)+.021*sine(sirenPhase*2)+.012*sine(sirenPhase*3))
      }
      if(coast>1e-5) {
        wash+=.00016*(sine(t*.183)+.36*sine(t*.37)-wash)
        vout+=coast*(.86+.43*wash)*(.127*bass+.029*band)
      }
      rotor+=.00023*(air-rotor)
      if(rotor>.0001){
        blade+=(12.63+.72*sine(t*.48)+.54*slow)/RATE
        const airwave=.6+.36*sine(blade)+.19*sine(blade*2)
        vout+=rotor*airwave*(.08*sine(blade*4)+.039*sine(blade*8)+.31*bass+.047*band)
        vout+=rotor*.016*sine(blade*24)
      }
      swim+=.0006*(swimRate-swim)
      if(swim>.0001){
        stroke+=(1.3+swim*.65)/RATE
        const splash=Math.max(0,sine(stroke))**3
        vout+=swim*splash*(.18*bass+.064*band+.021*white)
      }
      city+=.00018*(town-city)
      cabin+=.00063*(interior-cabin)
      club+=.00051*(bleed-club)
      if(city>.0001||cabin>.0001){
        street+=.0039*(low-street)
        wind+=.017*(low-wind)
        fan+=.002*(low-fan)
        vout+=city*(.094*street+.025*wind+.006*band)
        vout+=cabin*(.052*wind+.046*fan+.0039*sine(t*60)+.0023*sine(t*121))
      }
      if(club>.0001){
        const beat=t%.5
        vout+=club*(.091*sine(54*beat+.54*(1-Math.exp(-95*beat)))*Math.exp(-15*beat)+.016*sine(55*t))
      }
      rain+=.0008*(drizzle-rain)
      if(rain>.0001){
        if(white>.9987){
          tap=.036+.049*Math.abs(band)
          note=710+Math.abs(slow)*12100+Math.abs(band)*1730
        }
        tap*=.995
        drop+=note/RATE
        const patter=tap*(sine(drop)+band*.85)
        const wind=.82+.13*sine(t*.142)+.05*sine(t*.317)
        vout+=rain*(patter+wind*(.014*white+.038*band+.136*bass)+road*(.038*band+.03*white))
      }
      out[i]+=vout
    }
  }
}
