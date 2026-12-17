// The puck, aluminium rails and cabinet buzzer share the game's audio bus.
export const hockeyDurations={
  hockeyTap:.165,hockeyRail:.14,hockeySmash:.48,hockeyReady:.29,
  hockeyGoal:.91,hockeyMiss:.59,hockeyServe:.33,hockeyCharge:.53
}

const wave=n=>Math.sin(2*Math.PI*n)
const pulse=(t,decay)=>t<0?0:Math.exp(-decay*t)

function clack(t,frequency,body,air){
  const knock=.35*wave(frequency*t+.14*pulse(t,132))+.18*wave(1.649*frequency*t)
  const impact=.38*body+.28*air+.21*wave(frequency*3.86*t)
  return knock*(pulse(t,42)+.29*pulse(t-.009,71))+impact*pulse(t,159)
}
function chord(t,hz){
  const phase=t*hz+.48*pulse(t,38)
  return (.145*wave(phase)+.047*Math.sign(wave(phase*2))+.036*wave(phase*3))*pulse(t,9)
}
export function hockeySample(name,t,n,sub,body,air){
  switch(name){
    case 'hockeyTap':return clack(t,628,body,air)+.14*sub*pulse(t,56)
    case 'hockeyRail':return .66*clack(t,986,body,air)+.086*wave(2826*t)*pulse(t,29)
    case 'hockeyReady':return .75*chord(t,659.25)
    case 'hockeyServe':return chord(t,987.77)+.73*chord(t-.058,1318.51)
    case 'hockeyGoal':{
      const notes=[523.25,659.25,783.99,1046.5,1318.51]
      let y=0
      for(let i=0;i<notes.length;i++)y+=chord(t-i*.077,notes[i])
      const cheer=.159*body+.041*air+.071*sub
      return y+cheer*(1-pulse(t,28))*pulse(t,3.3)
    }
    case 'hockeyMiss':{
      const honk=Math.sign(wave(t*(224-181*t)))+.55*wave(t*115)
      return .112*honk*(pulse(t,8)+pulse(t-.148,11))
    }
    case 'hockeyCharge':return chord(t,587)+chord(t-.071,880)+chord(t-.142,1175)
    case 'hockeySmash':
      return clack(t,364,body,air)+.21*wave(185*t+1.6*pulse(t,23))*pulse(t,14)
        +(.15*body+.16*sub+.054*n)*pulse(t,6.73)+.078*wave(t*(1740-2000*t))*pulse(t,10)
    default:return 0
  }
}
