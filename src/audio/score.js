export const STATIONS = [
  {name:'AZURE FM',frequency:'96.4',title:'Velvet Coast'},
  {name:'RUSH FM',frequency:'102.7',title:'Carbon Lights'},
  {name:'BAY FM',frequency:'88.3',title:'Poolside'},
]

export const TEMPOS = [120,144,96,80]

// Bass roots and compact keyboard voicings. Each row lasts one bar.
const velvet = [
  [38,57,61,64,66], [40,56,59,62,66], [42,57,61,64,68], [33,56,59,61,64],
  [38,57,61,64,66], [40,56,59,62,66], [37,56,59,61,65], [42,57,61,64,68],
  [35,57,61,62,66], [40,56,59,61,64], [33,56,59,61,64], [37,56,59,64,68],
  [38,57,61,64,66], [35,57,61,62,66], [40,56,59,62,66], [37,56,59,61,65]
]
const carbon = [
  [38,57,60,62,65], [38,57,60,62,64], [34,53,57,60,62], [36,55,58,62,64],
  [38,57,60,62,65], [41,57,60,64,67], [43,58,62,65,69], [33,55,61,64,69],
  [34,53,57,62,65], [36,55,60,64,67], [38,57,60,62,65], [38,57,60,62,64],
  [43,58,62,65,69], [41,57,60,64,67], [40,55,58,62,64], [33,55,61,64,69]
]
const poolside = [
  [36,55,59,62,64], [33,55,59,60,64], [38,53,57,60,64], [43,53,57,59,62],
  [36,55,59,62,64], [40,56,59,62,65], [33,55,59,60,64], [43,53,57,59,62],
  [41,57,60,64,67], [40,55,59,62,67], [38,53,57,60,64], [36,55,59,62,64],
  [41,57,60,64,67], [40,56,59,62,65], [33,55,59,60,64], [43,53,57,59,62]
]

// [sixteenth, MIDI pitch, duration in sixteenths]
const coastHook = [
  [[0,69,2],[3,73,2],[6,76,4],[11,73,1],[12,71,2],[14,69,2]],
  [[0,68,4],[6,71,3],[10,69,2],[13,66,2]],
  [[0,64,2],[3,66,4],[8,69,2],[10,68,1],[12,66,3]],
  [[2,64,3],[6,61,3],[10,64,2],[12,68,2],[15,69,1]],
  [[0,73,3],[4,76,2],[7,78,5],[13,76,2]],
  [[0,71,3],[3,73,2],[6,76,4],[11,75,1],[12,73,2],[14,71,2]],
  [[0,68,3],[6,65,1],[8,68,2],[11,71,2],[14,73,2]],
  [[0,66,8],[10,64,2],[13,66,1],[15,68,1]],
  [[1,74,4],[6,73,2],[10,69,3]], [[0,71,5],[8,68,3],[13,64,3]],
  [[0,64,3],[4,68,3],[8,69,6]], [[2,71,2],[5,68,2],[8,64,4],[13,61,2]],
  [[0,62,3],[4,66,2],[7,69,6]], [[0,71,4],[6,69,1],[8,66,5]],
  [[0,68,2],[3,71,2],[6,73,3],[10,76,4]], [[0,77,4],[6,73,3],[10,68,3]]
]
const nightHook = [
  [[0,74,2],[3,72,1],[4,69,2],[7,65,1],[8,67,2],[10,69,4]],
  [[0,62,1],[2,65,2],[6,67,1],[7,69,5],[13,72,2]],
  [[0,70,3],[4,69,2],[7,65,2],[10,62,3]],
  [[2,64,2],[4,67,2],[7,69,2],[11,67,2],[14,72,2]],
  [[0,74,4],[6,72,2],[9,69,1],[10,65,4]],
  [[0,69,3],[4,72,3],[8,77,5],[14,76,2]],
  [[0,74,2],[4,70,2],[7,69,2],[10,67,4]],
  [[0,64,2],[3,67,2],[6,69,4],[11,73,2],[15,74,1]]
]
const bayHook = [
  [[2,67,2],[5,69,1],[6,71,3],[10,72,3],[14,67,2]],
  [[0,64,2],[3,67,3],[8,69,5]],
  [[2,69,1],[3,72,1],[5,74,2],[8,72,3],[13,69,2]],
  [[0,67,3],[4,65,2],[7,64,2],[10,62,4]],
  [[0,64,1],[2,67,2],[5,69,3],[9,72,5]],
  [[1,71,1],[3,68,3],[8,64,2],[11,62,3]],
  [[0,60,3],[4,64,1],[5,67,2],[8,69,2],[12,72,2]],
  [[1,71,2],[4,69,2],[7,67,4],[13,62,2]]
]

function phrase(notes,t,note,voice,volume,transpose=0){
  for(const [at,key,len] of notes)if(at===t)note(voice,key+transpose,len*.91,volume)
}
function keys(notes,note,v,len,vol) {
  for(let k=1;k<notes.length;k++)note(v,notes[k],len,vol)
}

function synthpop(bar,t,note,drum){
  const n=bar%8
  const breakDown=bar>=16&&bar<20
  const idx=bar>=8&&bar<16?bar:n
  const ch=velvet[idx]
  if(!breakDown&&t%4===0)drum('kick',.39)
  if(t===4||t===12)drum(breakDown?'rim':'snare',.26)
  if(t%2===0)drum(t%4===2&&!breakDown?'open':'hat',t%4 ? .095:.041)
  if(n===7&&t>=13)drum('snare',.09+(t-13)*.036)
  if(!t&&!n)drum('wash',.12)
  if(t===0)keys(ch,note,'pad',14.5,.067)
  if(t%2===0&&(!breakDown||t===0)) {
    const offset=[0,12,0,7,0,12,7,12][t/2]
    note('bass',ch[0]+offset,breakDown?9:1.74,offset===0 ? .21:.14)
  }
  if(!breakDown && (t%2===1||bar>=24)){
    const pos=[1,2,3,2,4,3,2,3][(t>>1)]
    note('pluck',ch[pos]+12,.83,t%2 ? .057:.033)
  }
  phrase(coastHook[idx],t,note,breakDown?'keys':'lead',breakDown ? .14:.189,breakDown?-12:0)
  if(bar>=24)phrase(coastHook[idx],t,note,'keys',.054,-12)
}

function breaks(bar,t,note,drum) {
  const idx=bar%8
  const middle=bar>=8&&bar<16
  const ch=carbon[middle?bar:idx]
  if(t===0||t===10||t===(bar%2?7:6)||t===14&&!middle)drum('kick',.4)
  if(t===4||t===12)drum('snare',.32)
  if(t===3||t===9||idx===7&&t>=13)drum('snare',t<13 ? .075:.14)
  if(!middle||t%2===0)drum(t===6||t===14?'open':'hat',t%2 ? .04:.087)
  if(t===0&&idx===0)drum('wash',.123)
  if(t===2||t===11||(middle&&t===6))keys(ch,note,'stab',1.5,.067)
  if(middle&&t===0)keys(ch,note,'pad',14,.054)
  if([0,3,6,8,10,13,15].includes(t)){
    const offset=t===3||t===13?12:t===6?7:0
    note('grit',ch[0]+offset,t===15 ? .91:1.8,offset ? .14:.193)
  }
  const motif=(ch[0]+24)+(t%4===0?0:t%4===1?7:12)
  if((bar<4||bar>=16&&bar<24)&&t%2===1)note('pluck',motif,.68,.082)
  if(middle){
    if(t===0||t===7||t===10)note('lead',ch[t===0?2:4]+12,t===0?5:2.8,.162)
  }else if(bar>=16&&bar<24){
    if(t%4===2)note('stab',ch[1+(t>>2)]+12,1.7,.15)
  }else phrase(nightHook[idx],t,note,'reed',.186)
}

function funk(bar,t,note,drum) {
  const n=bar%8
  const solo=bar>=8&&bar<16
  const ch=poolside[solo?bar:n]
  if([0,7,10].includes(t)||t===14&&n%2)drum('kick',.325)
  if(t===4||t===12)drum('rim',.27)
  if(t%2===0||t===3||t===11)drum(t===14?'open':'hat',t%2 ? .038:.072)
  if(t===3||t===9||t===14||t===15&&n===7)drum('conga',t===3 ? .127:.108)
  if(t===0&&n===0)drum('wash',.09)
  if(t===0||t===6||t===11)keys(ch,note,'keys',t===0?3.5:2.6,.074)
  if(t===3||t===10||t===14)keys(ch,note,'pluck',.84,.047)
  if([0,3,6,7,10,14].includes(t)) {
    const offset=t===3?7:t===6||t===10?12:t===14?7:0
    note('round',ch[0]+offset,t===6 ? .78:t===0?2.7:1.8,.21)
  }
  if(solo||bar>=16&&bar<20){
    if(t%4===1||t%4===2&&n%2)note('keys',ch[1+(t>>2)]+12,t%4===1?2:.9,.148)
  }else{
    phrase(bayHook[n],t,note,'flute',.176)
    if(bar>=24)phrase(bayHook[n],t,note,'keys',.067,-12)
  }
}

// End theme. One circuit of the pier lights, eight bars in 24 seconds.
const lastChords=[
  [38,54,57,61,64], [40,56,59,61,66], [37,52,56,59,63], [42,57,61,64,68],
  [35,54,57,61,62], [37,53,56,59,62], [42,57,61,64,68], [40,56,59,61,66]
]
const lastHook=[
  [[2,69,4],[7,73,2],[10,76,5]],[[0,78,7],[9,76,2],[12,73,3]],
  [[0,71,6],[7,68,4],[12,71,2],[14,73,2]],[[0,68,8],[10,64,2],[12,66,3]],
  [[1,69,5],[7,73,2],[9,74,5],[14,73,1]],[[0,68,6],[7,65,2],[10,68,3],[13,71,2]],
  [[0,73,8],[9,69,4],[13,68,2]],[[0,66,7],[9,64,3]]
]
function signoff(bar,t,note,drum){
  const n=bar%8,ch=lastChords[n]
  if(t===0){
    keys(ch,note,'pad',15.7,.048)
    note('round',ch[0],7.4,.163)
    if(n===0)drum('wash',.073)
  }
  if(n<7){
    if(t===0||t===10)drum('kick',.214)
    if(t===8)drum('rim',.152)
    if(t%4===2)drum('hat',.052)
    if(t===11)note('round',ch[0]+12,2.7,.108)
  }
  if(t%2===0){
    const k=[1,2,3,4,2,3,4,3][t/2]
    note('keys',ch[k]+(t===12?12:0),3.7,.088)
  }
  phrase(lastHook[n],t,note,'flute',.147)
  phrase(lastHook[n],t,note,'keys',.064)
}
export function stepScore(station,step,note,drum){
  const bar=(step>>4)%32
  const t=step%16
  if(station===0)synthpop(bar,t,note,drum)
  if(station===1)breaks(bar,t,note,drum)
  if(station===2)funk(bar,t,note,drum)
  if(station===3)signoff(bar,t,note,drum)
}
