import {ghost} from './ghost.js'
// The first three channels keep the original V1 programs. Everything below the
// broadcast channels is a room or action cue and never appears on the FM dial.
export const stations=[
  {name:'AZURE FM',frequency:'96.4',title:'Velvet Coast'},
  {name:'RUSH FM',frequency:'102.7',title:'Carbon Lights'},
  {name:'BAY FM',frequency:'88.3',title:'Poolside'},
  {name:'CORAL FM',frequency:'91.9',title:'Palm Reader'},
  {name:'TIDE FM',frequency:'107.2',title:'Glass Harbor'},
  {name:'GHOST FM',frequency:'93.7',title:'유령 전파',hidden:true}
]

export const scores=[
  {id:'azure',tempo:120,bars:32,title:'Velvet Coast'},
  {id:'rush',tempo:144,bars:32,title:'Carbon Lights'},
  {id:'bay',tempo:96,bars:32,title:'Poolside'},
  {id:'coral',tempo:108,bars:32,title:'Palm Reader',swing:.082},
  {id:'tide',tempo:128,bars:32,title:'Glass Harbor'},
  {id:'ghost',tempo:84,bars:32,title:'유령 전파',swing:.065},
  {id:'ending',tempo:80,bars:8,title:'After Midnight'},
  {id:'title',tempo:105,bars:24,title:'종이 태양'},
  {id:'sneak',tempo:90,bars:16,title:'12번 컨테이너'},
  {id:'pursuit',tempo:144,bars:16,title:'후사경'},
  {id:'fight',tempo:128,bars:16,title:'혼선'},
  {id:'home',tempo:75,bars:16,title:'식지 않은 잔',swing:.134},
  {id:'store',tempo:100,bars:16,title:'잔돈',swing:.067},
  {id:'club',tempo:120,bars:32,title:'미라지'},
  {id:'fish',tempo:84,bars:16,title:'6번 잔교'},
  {id:'arcade',tempo:150,bars:16,title:'두 번째 동전'},
  {id:'dj',tempo:120,bars:5,title:'노바의 카운트'},
  {id:'courier',tempo:112,bars:16,title:'소다 두 병',swing:.064}
]
export const cues=Object.fromEntries(scores.map((s,i)=>[s.id,i]))
const coral=[
  [36,55,58,62,63],[41,57,60,63,67],[34,53,57,60,62],[39,55,58,62,65],
  [33,55,60,62,63],[38,54,57,60,63],[31,53,57,58,62],[31,55,58,60,65]
]
const tide=[
  [39,55,58,62,65],[39,55,60,62,67],[31,53,57,58,62],[34,53,55,58,62],
  [36,55,58,62,63],[32,55,58,60,63],[39,55,58,62,65],[34,53,58,60,65]
]
const paper=[
  [38,54,57,61,64],[33,56,59,61,64],[37,52,56,59,63],[42,57,61,64,68],
  [35,54,57,61,62],[38,54,57,61,64],[40,56,59,62,66],[40,57,59,62,66]
]
const heist=[
  [35,54,57,61,62],[35,54,57,59,62],[31,54,57,59,62],[33,52,55,59,61],
  [35,54,57,61,62],[38,54,57,61,64],[40,55,59,62,66],[30,52,58,61,64]
]
const home=[
  [41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[31,53,57,59,62],
  [36,55,59,62,64],[33,55,59,60,64],[38,53,57,60,64],[31,53,55,59,64]
]
const club=[
  [33,55,59,60,64],[33,55,57,60,64],[41,57,60,64,67],[36,55,59,62,64],
  [38,53,57,60,64],[38,55,57,60,65],[40,55,59,62,67],[40,56,59,62,65]
]
const waveLead=[
  [67,-1,-1,70,-1,-1,74,-1,-1,-1,75,-1,74,-1,70,-1],
  [-1,-1,69,-1,-1,-1,72,-1,-1,75,-1,79,-1,-1,-1,-1],
  [77,-1,-1,-1,74,-1,-1,72,-1,-1,69,-1,-1,65,-1,-1],
  [-1,67,-1,-1,-1,70,-1,-1,74,-1,-1,-1,67,-1,-1,-1],
  [69,-1,72,-1,-1,75,-1,-1,-1,-1,77,-1,75,-1,72,-1],
  [74,-1,-1,69,-1,-1,66,-1,-1,63,-1,-1,66,-1,-1,-1],
  [67,-1,-1,-1,-1,-1,-1,69,-1,-1,70,-1,74,-1,77,-1],
  [-1,-1,74,-1,-1,72,-1,-1,70,-1,-1,65,-1,-1,-1,-1]
]
const theme=[
  [[0,69,3],[3,73,3],[6,76,5],[11,73,1],[13,69,3]],
  [[0,68,6],[7,64,3],[10,66,2],[12,68,3]],
  [[0,71,3],[4,68,2],[6,64,4],[11,63,2],[13,61,2]],
  [[0,64,6],[8,68,2],[10,73,4]],
  [[0,74,4],[5,73,2],[7,69,3],[10,66,5]],
  [[1,64,3],[4,66,3],[7,69,5],[13,73,2]],
  [[0,71,4],[6,68,3],[10,64,2],[13,62,3]],
  [[2,64,5],[9,66,2],[11,68,3]]
]
function chord(ch,note,voice,duration,vol,octave=0){
  for(let i=1;i<ch.length;i++)note(voice,ch[i]+octave,duration,vol)
}
function riff(notes,at,note,voice,volume,shift=0){
  for(const [t,key,d] of notes)if(at===t)note(voice,key+shift,d*.94,volume)
}

function palms(bar,t,note,drum){
  const n=bar%8,ch=coral[n]
  const bridge=bar>=16&&bar<24
  if(!t&&!n)drum('wash',.095)
  if(!t||t===10||t===7&&n%2)drum('kick',.37)
  if(t===4||t===12)drum(bridge?'rim':'snare',.26)
  if(t%2===0||t===11||t===3)drum(t===14?'open':'hat',t%4===2?.102:.047)
  if(t===6||t===13||n===7&&t===15)drum('conga',.097)
  if(t===3||t===9||t===14){
    chord(ch,note,'clav',t===9?1.4:.72,.097)
    if(t===14&&bar>7)note('clav',ch[3]+12,.8,.091)
  }
  if(!t&&bar>=8)chord(ch,note,'silk',14,.052)
  const pattern=bridge?[0,-1,-1,-1,-1,-1,7,-1,12,-1,-1,-1,-1,-1,0,-1]:
    [0,-1,-1,12,-1,7,-1,-1,0,-1,12,-1,-1,7,-1,12]
  if(pattern[t]>=0)note('round',ch[0]+pattern[t],bridge&&t===0?4.4:t===0?2.6:1.36,.226)
  const pitch=waveLead[n][t]
  if(pitch>=0){
    if(bridge)note('keys',pitch-12,2.72,.16)
    else if(bar<8||bar>=24)note('brass',pitch,1.94,.163)
    else note('glass',pitch,2.64,.17)
    if(bar>=24)note('clav',pitch-12,1.84,.061)
  }
  if(n===7&&t>=13)drum('rim',.081+(t-13)*.034)
}
function harbor(bar,t,note,drum){
  const n=bar%8,ch=tide[n]
  const hush=bar>=8&&bar<12||bar>=20&&bar<24
  if(!t){
    chord(ch,note,'silk',15,.073)
    note('sub',ch[0],hush?13.2:3.9,.168)
    if(n===0)drum('wash',.093)
  }
  if(!hush){
    if(t%4===0)drum('kick',.357)
    if(t===4||t===12)drum('snare',.263)
    if(t%4===2)drum('open',.09)
    if(t%2===1&&bar>11)drum('hat',.047)
    if(t%4===2||t===9||t===13)note('bass',ch[0]+(t===9?12:0),1.77,.166)
    if(t===3||t===11)chord(ch,note,'keys',1.68,.046,12)
  }
  const flip=n%2
  const finger=[1,3,4,2,3,1,2,4]
  if(t%2===flip)note('glass',ch[finger[t>>1]]+12,1.55,hush?.103:.07)
  if(t===0||t===6||t===10){
    const key=ch[t===0?4:t===6?3:2]
    note(hush?'keys':'flute',key+(n<4?12:0),t===0?4.8:3.2,.159)
    if(bar>=24)note('lead',key,3.52,.088)
  }
}
function opening(bar,t,note,drum){
  const n=bar%8,ch=paper[n]
  const mid=bar>=8&&bar<16
  if(!t){
    chord(ch,note,'silk',15.6,.083)
    note('round',ch[0],6,.18)
    if(n===0)drum('wash',.105)
  }
  if(t===7||t===10||t===14)note('round',ch[0]+(t===10?0:12),2.23,.133)
  if(!t||t===10||t===7&&n%2)drum('kick',.326)
  if(t===4||t===12)drum(mid?'rim':'snare',.216)
  if(t%2===0)drum(t===14?'open':'hat',t%4?.082:.046)
  if(t%2===1){
    const k=[1,3,2,4,3,1,4,3][t>>1]
    note(mid?'keys':'glass',ch[k]+12,1.53,.072)
  }
  riff(theme[n],t,note,mid?'keys':'brass',mid?.18:.173,mid?-12:0)
  if(bar>=16)riff(theme[n],t,note,'flute',.073,12)
}

function pursuit(id,bar,t,note,drum){
  const n=bar%8,ch=heist[n],root=ch[0]
  const quiet=id==='sneak',force=id==='fight'
  if(!t){
    chord(ch,note,quiet?'silk':'pad',quiet?15.8:9,quiet?.066:.051)
    if(n%4===0)drum('wash',quiet?.048:.116)
  }
  if(quiet){
    if(!t||t===10){
      note('sub',root,t?3.63:6.33,.178)
      drum('kick',t?.119:.161)
    }
    if(t===3||t===11)drum('rim',t===3?.047:.083)
    if((n%2&&t===7)||!n&&!t)note('sonar',ch[2]+12,1.2,.098)
    if(t%4===2)note('clav',ch[[1,2,4,3][t>>2]],.74,.067)
    if(bar>7&&t===13)note('glass',ch[3],1.45,.083)
    return
  }
  const drop=n===3||n===7
  if(t===0||t===10||t===6||force&&t===13||!force&&t===8)drum('kick',force?.445:.391)
  if(t===4||t===12)drum('snare',force?.321:.276)
  if(t%2===0||force||bar>7)drum(t===6||t===14?'open':'hat',t%2?.048:.081)
  if(drop&&t>12)drum('snare',.085+(t-12)*.043)
  const attack=force?[0,2,3,6,8,10,13,15]:[0,2,4,6,8,10,12,14]
  if(attack.includes(t)){
    const key=root+(t===6||t===14||t===3?12:t===10?7:0)
    note(force?'grit':'bass',key,force?1.59:1.76,force?.217:.191)
  }
  if(!force&&t%2===1){
    const k=[1,2,1,4,2,3,1,4][t>>1]
    note('pulse',ch[k]+12,.73,.091)
  }
  if(force&&(t===3||t===9||t===13))chord(ch,note,'stab',.84,.092)
  if(t===0||t===7||t===10||drop&&t===14){
    const key=ch[t===0?1:t===7?4:t===10?3:2]
    note(force?'brass':'lead',key+(bar<8?0:12),t===0?4.45:2.28,.154)
    if(force&&bar>7)note('pulse',key,1.21,.073)
  }
}

function indoors(id,bar,t,note,drum){
  const n=bar%8,ch=home[n]
  const fish=id==='fish'
  const store=id==='store'
  if(!t){
    if(!store)chord(ch,note,'silk',15,.055)
    chord(ch,note,'keys',fish?9:4,.069)
    note('sub',ch[0],fish?11:6,.152)
  }
  if(fish){
    if(!n&&!t)drum('wash',.038)
    if(t===7||t===14&&n%2)note('glass',ch[t===7?2:4]+12,3.7,.089)
    if(!(n%2)&&(t===2||t===11))note('flute',ch[t===2?1:3]+12,5.4,.112)
    if(bar>7&&t===12)note('keys',ch[1]-12,3.23,.078)
    return
  }
  if(t===3||t===10||store&&t===14)chord(ch,note,store?'clav':'keys',store?1.04:2.7,.068)
  if(t===8||store&&t===13)note('round',ch[0]+(t===8?7:12),3.35,.137)
  if(!t||t===10&&store)drum('kick',store?.227:.154)
  if(t===4||t===12)drum('rim',store?.149:.101)
  if(t%4===2||store&&t%2===0)drum('hat',.053)
  if(store&&[3,7,11,14].includes(t))drum('conga',.087)
  const phrase=n%2?[0,6,8,14]:[2,5,10,13]
  const pos=phrase.indexOf(t)
  if(pos>=0){
    const key=ch[(n%2?[4,3,2,1]:[1,2,4,3])[pos]]+(store||bar>7?12:0)
    note(store?'glass':'keys',key,pos===0?3.3:2.04,.125)
    if(!store&&bar>7&&pos===0)note('flute',key-12,5.45,.106)
  }
}
function mirage(id,bar,t,note,drum){
  const booth=id==='dj'
  if(booth&&bar===0){
    if(t%4===0){
      drum('rim',.315)
      note('countIn',t===12?81:76,.56,.178)
    }
    return
  }
  const n=booth?bar-1:bar%8
  const ch=club[n]
  const bridge=!booth&&bar>=16&&bar<20
  const chorus=bar>=8&&!bridge
  if(!t){
    if(n===0)drum('wash',booth?.078:.124)
    if(!booth)chord(ch,note,'silk',14,.063)
  }
  if(!bridge&&t%4===0)drum('kick',booth?.377:.444)
  if(t===4||t===12)drum(bridge?'rim':'snare',booth?.122:.287)
  if(t%4===2)drum('open',booth?.058:.11)
  if(!booth&&t%2===1)drum('hat',.058)
  if(!booth&&n===7&&t>=12)drum('snare',.107+(t-12)*.047)
  if(t%4===2||!bridge&&t===7||t===13){
    const key=ch[0]+(t===7?12:t===13?7:0)
    note('bass',key,1.67,booth?.149:.21)
  }
  if(booth){
    if(t===2||t===10)chord(ch,note,'keys',2.65,.054)
    return
  }
  if(t===2||t===7||t===10||t===14)chord(ch,note,'stab',1.38,bridge?.064:.082)
  if(!bridge&&t%2===1){
    const k=[1,2,4,2,3,1,3,4][t>>1]
    note('pulse',ch[k]+(n%2?0:12),.87,.09)
  }
  if(chorus&&(t===0||t===6||t===11)){
    const key=ch[t===0?4:t===6?3:2]+12
    note('lead',key,t===0?4.74:2.45,.174)
    note('keys',key-12,2.79,.079)
  }
}
function arcade(bar,t,note,drum){
  const n=bar%8,ch=club[n]
  if(t%4===0)drum(t%8?'snare':'kick',t%8?.164:.263)
  if(t%2===0){
    const k=[0,12,0,7,12,0,7,12][t>>1]
    note('pulse',ch[0]+k,1.63,.162)
  }
  const pick=[1,2,3,2,1,3,4,3,1,2,4,2,1,3,4,3][t]
  note('bit',ch[pick]+12,.74,t%2?.037:.065)
  if(t===0||t===6||t===8||t===11||t===14){
    const key=ch[t===0?1:t===6?4:t===8?3:2]
    note('bit',key+(bar>7?12:0),t?1.68:4.32,.113)
  }
}
function courier(bar,t,note,drum){
  const n=bar%8,ch=paper[n]
  if(t===0||t===6||t===10)drum('kick',.323)
  if(t===4||t===12)drum('rim',.243)
  if(t%2===0)drum(t===14?'open':'hat',t===14?.085:.061)
  if(t===3||t===7||t===14)drum('conga',.089)
  if(t===0||t===5||t===8||t===13)note('round',ch[0]+(t%2?12:0),t%2?1.59:3.27,.194)
  if(t===2||t===7||t===10)chord(ch,note,'keys',1.56,.075)
  if(t%2===1)note('clav',ch[[1,3,4,2,4,3,2,1][t>>1]],.83,.078)
  if(bar>=8)riff(theme[n],t,note,'glass',.131)
  else if(t===3||t===9||t===13)note('flute',ch[t===3?3:t===9?1:2]+12,t===3?3.6:2.1,.122)
}

export function scoreCue(index,step,note,drum){
  const song=scores[index]
  if(!song)return
  const bar=Math.floor(step/16)%song.bars,t=step%16
  switch(song.id){
    case 'coral':return palms(bar,t,note,drum)
    case 'ghost':return ghost(bar,t,note,drum)
    case 'tide':return harbor(bar,t,note,drum)
    case 'title':return opening(bar,t,note,drum)
    case 'sneak':case 'pursuit':case 'fight':return pursuit(song.id,bar,t,note,drum)
    case 'home':case 'store':case 'fish':return indoors(song.id,bar,t,note,drum)
    case 'club':case 'dj':return mirage(song.id,bar,t,note,drum)
    case 'arcade':return arcade(bar,t,note,drum)
    case 'courier':return courier(bar,t,note,drum)
  }
}
