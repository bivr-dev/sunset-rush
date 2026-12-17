import {hockeyDurations,hockeySample} from '../hockey/sound.js'
// Original one-shots. Time is in seconds; oscillator phase is measured in cycles.
const tau=Math.PI*2
const sin=p=>Math.sin(tau*p)
const decay=(t,k)=>Math.exp(-t*k)
const pulse=(t,k)=>t>=0?Math.exp(-t*k):0
const bell=(t,center,width)=>Math.exp(-(((t-center)/width)**2))
const shots={
  pistol:[.67,113,.54,.084,.137],
  smg:[.36,168,.37,.038,.076],
  silver:[1.28,93,.68,.15,.297],
  shotgun:[1.06,72,.69,.071,.206],
  enemyShot:[.61,141,.31,.109,.162]
}
export const effectDurations={
  ...hockeyDurations,dodge:.62,
  pistol:.67,smg:.36,silver:1.28,shotgun:1.06,enemyShot:.61,punch:.23,punchHit:.29,
  reload:.82,empty:.105,bulletHit:.32,ricochet:.64,hurt:.48,blast:2.1,fireStart:1.13,
  eat:.58,siren:1.46,rotor:.87,spray:.84,djKick:.37,djHat:.17,djMiss:.26,
  fish:.64,bite:.37,splash:.72,swim:.42,phone:.42,shutter:.3,scanner:.91,
  gull:1.16,harbor:1.84,cricket:.53,dawn:.73,thunder:2.51,neon:.26,pass:1.54,
  walkTile:.19,walkSand:.21,walkWet:.27,arcade:.27,register:.49
}

function shot(kind,t,sub,body,hiss){
  const [length,hz,vol,a,b]=shots[kind]
  const heavy=kind==='shotgun'
  const snap=pulse(t,164)+.44*pulse(t-.003,119)+.23*pulse(t-.013,164)
  const boom=sin(t*hz*.55+1.41*(1-decay(t,92)))+.58*sin(t*hz*1.36+.57*(1-decay(t,173)))
  const cloud=(heavy?1.25:.77)*sub+.82*body
  const tail=.49*pulse(t-a,20)+.25*pulse(t-b,16)+.23*pulse(t-b*1.85,10)
  const click=.32*pulse(t-.033,94)+.23*pulse(t-.068,141)
  let y=(.65*boom+.26*body)*decay(t,heavy?13:24)
  y+=cloud*decay(t/length,9)+tail*cloud*.56
  y+=snap*(1.6*hiss+body*.48)+click*(.6*hiss+.42*sin(770*t))
  if(heavy){
    y+=.58*pulse(t-.016,36)*(sub+hiss*.53)
    y+=.32*(bell(t,.32,.03)+bell(t,.48,.023))*(body+.5*hiss)
  }
  if(kind==='silver'){
    const bolt=pulse(t-.37,85)+.65*pulse(t-.45,65)+pulse(t-.71,120)+.8*pulse(t-.77,99)
    y+=1.03*sub*decay(t,14)+.28*body*pulse(t-.135,13)
    y+=(.42*hiss+.28*body+.13*sin(2267*t))*bolt
    y+=.16*sin(t*85)*pulse(t-.244,11)+.22*(body+hiss)*pulse(t-.326,9)
  }
  return vol*y
}

function sfx(name,t,n,sub,body,air,lo){
  if(name==='dodge')return (.15*body+.1*sub+.045*air)*bell(t,.22,.14)+(.17*sub+.08*n)*pulse(t-.33,16)+.08*body*pulse(t-.515,38)
  if(name.startsWith('hockey'))return hockeySample(name,t,n,sub,body,air)
  if(shots[name])return shot(name,t,sub,body,air)
  switch(name){
    case 'punch':
      return (.39*sub+.18*body+.063*sin(t*(384-790*t)))*bell(t,.074,.041)
    case 'punchHit':{
      const low=sin(60*t+1.08*(1-decay(t,96)))
      return (.42*low+.29*sub+.17*body)*decay(t,21)+(.39*air+.22*body)*pulse(t-.008,64)
    }
    case 'hurt':
      return (.25*sin(t*(103-88*t))+.27*sub+.11*body)*decay(t,9)+.13*sin(186*t)*pulse(t-.094,17)
    case 'reload':{
      const snap=pulse(t,130)+pulse(t-.077,96)+pulse(t-.35,87)+.68*pulse(t-.398,91)+.82*pulse(t-.62,74)+.71*pulse(t-.674,83)
      const rub=bell(t,.087,.04)+bell(t,.317,.021)+bell(t,.581,.033)
      return (.27*air+.21*body+.12*sin(1512*t)+.07*sin(2317*t))*snap
        +(.28*body+.093*air)*rub+(.29*sin(129*t)+.15*sub)*pulse(t-.351,48)
    }
    case 'empty':
      return (air*.16+.095*sin(1710*t)+.13*sin(542*t))*(pulse(t,72)+.48*pulse(t-.039,133))
    case 'bulletHit':
      return (.21*air+.25*body)*decay(t,44)+(.27*sub+.16*sin(t*143))*decay(t,21)+.16*body*pulse(t-.067,28)
    case 'ricochet':{
      const whistle=t*440+7.9*(1-decay(t,56))+2.37*(1-decay(t,360))
      return (.14*sin(whistle)+.056*sin(whistle*2.71))*decay(t,7.8)+(.31*air+.23*body)*decay(t,33)
    }
    case 'blast':{
      const attack=decay(t,15)+.72*pulse(t-.029,16)+.49*pulse(t-.12,13)+.19*pulse(t-.39,8)
      const debris=bell(t,.147,.036)+bell(t,.39,.065)+.6*bell(t,.63,.078)+.33*bell(t,1.07,.085)
      const pressure=sin(32*t+1.47*(1-decay(t,42)))+.34*sin(63*t+.87*(1-decay(t,25)))
      return (.41*pressure+.72*lo)*decay(t,3.6)+(.62*sub+.31*body+.14*air)*attack
        +.13*(air+.46*body)*debris+(.54*lo+.12*body)*pulse(t-.21,3.1)
    }
    case 'fireStart':
      return (.21*sub+.14*lo+.061*body+.029*air)*(bell(t,.24,.21)+.55*bell(t,.69,.29))
        +(n>.992?.24*air:0)*decay(t,1.7)
    case 'eat':
      return (.19*body+.081*air+.051*sin(316*t))*(decay(t,36)+pulse(t-.07,38)+pulse(t-.176,34))
        +(.097*sin(77*t+2.6*(1-decay(t,12)))+.08*sub)*bell(t,.34,.063)
    case 'siren':{
      const phase=752*t-24*Math.cos(t*tau*1.5)
      return (.105*sin(phase)+.028*sin(phase*2))*bell(t,.59,.46)
    }
    case 'rotor':
      return (.067*sin(t*47)+.12*sub+.043*body)*(.72+.57*sin(t*14))*bell(t,.42,.3)
    case 'spray':
      return (.17*body+.078*air+.087*sub)*Math.min(1,t*15)*Math.min(1,(.84-t)*4)*(.81+.17*sin(7*t))
    case 'djKick':
      return (.48*sin(53*t+1.94*(1-decay(t,69)))+.12*body+.21*air*decay(t,158))*decay(t,14)
    case 'djHat':
      return (.25*air+.074*sin(5222*t)*sin(7130*t))*(decay(t,46)+.38*pulse(t-.052,48))
    case 'djMiss':
      return (.15*sin(157*t-187*t*t)+.08*sin(311*t-384*t*t)+.03*air)*decay(t,15)
    case 'fish':
      return (.09*air+.22*body)*bell(t,.157,.098)
        +.11*sin(400*t+34*(1-decay(t,14)))*bell(t,.118,.094)+.26*sub*bell(t,.48,.049)
    case 'bite':
      return (.16*sin(930*t)+.063*sin(1870*t))*(decay(t,23)+pulse(t-.103,24))
        +.067*sin(1395*t)*pulse(t-.123,14)
    case 'splash':
    case 'swim':{
      const force=name==='splash'?1:.4
      const wash=pulse(t,.01+5/force)+.4*pulse(t-.043,8)+.25*pulse(t-.13,12)
      const drops=Math.max(0,Math.sin(72*t+Math.sin(38*t)))**4
      return force*((.39*sub+.25*body+.088*air)*wash+.13*sin(t*(218+460*t))*drops*decay(t,5))
    }
    case 'phone':return (.12*sin(725*t)+.12*sin(991*t))*(decay(t,19)+pulse(t-.132,17))
    case 'scanner':{
      const call=t>.14&&t<.64?.41+.36*sin(8*t)+.13*sin(19*t):0
      const impulse=pulse(t,29)+pulse(t-.71,35)
      return .17*body*impulse+.082*sin(t*1043)*pulse(t-.067,26)+(.11*body+.066*sin(t*278+sin(t*15)))*call
    }
    case 'shutter':return (.22*body+.12*air+.054*sin(587*t))*(decay(t,40)+pulse(t-.071,48)+.5*pulse(t-.149,52))
    case 'gull':{
      const pitch=810*t+104*t*t-8.3*Math.sin(t*6)
      return (.067*sin(pitch)+.032*sin(2*pitch)+.024*body)*(bell(t,.17,.09)+bell(t,.51,.14)+.38*bell(t,.85,.11))
    }
    case 'harbor':
      return (.17*sin(90*t)+.097*sin(178*t)+.099*sin(135*t)+.028*sin(272*t))*(bell(t,.46,.31)+.67*bell(t,1.22,.32))
    case 'dawn':return (.075*sin(2367*t+131*t*t+2.7*sin(13*t))+.014*sin(4113*t))*(bell(t,.125,.056)+.6*bell(t,.31,.045)+bell(t,.48,.069))
    case 'cricket':return (.046*sin(4113*t)+.041*sin(3932*t))*Math.max(0,sin(32*t))*(bell(t,.12,.088)+.68*bell(t,.34,.085))
    case 'thunder':
      return (.29*sub+.39*lo+.084*body)*(bell(t,.26,.18)+.47*bell(t,.8,.36)+.39*bell(t,1.3,.4)+.2*bell(t,1.82,.34))
    case 'neon':return .043*sin(52*t)*sin(114*t)*pulse(t,17)+.059*air*(pulse(t,17)+pulse(t-.114,37))
    case 'pass':
      return (.094*sub+.045*body+.052*sin(145*t-31*t*t))*bell(t,.76,.39)
    case 'walkTile':
      return (.078*body+.097*sub+.059*sin(138*t)+.021*sin(772*t))*(pulse(t,44)+.49*pulse(t-.047,46))
    case 'walkSand':return (.1*body+.053*air+.081*sub)*bell(t,.069,.049)
    case 'walkWet':return (.12*body+.066*air+.065*sub)*(pulse(t,27)+.37*pulse(t-.076,19))
    case 'register':return .11*(sin(t*1261)+.62*sin(t*2399))*(pulse(t,13)+pulse(t-.091,14))
    case 'arcade':return .12*Math.sign(sin(t*(t<.067?784:t<.134?989:1175)))*decay(t,8)
    default:return 0
  }
}

export function makeEffect(name,rate){
  if(!Object.prototype.hasOwnProperty.call(effectDurations,name))return null
  const out=new Float32Array(Math.ceil(rate*effectDurations[name]))
  let seed=327,mid=0,bass=0,deep=0,dc=0
  for(let i=0;i<name.length;i++)seed=Math.imul(seed^name.charCodeAt(i),16807)>>>0
  for(let i=0;i<out.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const n=seed/2147483648-1
    deep+=.006*(n-deep)
    bass+=.049*(n-bass)
    mid+=.36*(n-mid)
    const y=sfx(name,i/rate,n,2.7*(bass-deep),mid-bass,n-mid,deep*4)
    dc+=.0018*(y-dc)
    out[i]=(y-dc)*Math.min(1,i/21,(out.length-i-1)/320)
  }
  return out
}
