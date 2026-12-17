// GHOST FM • 93.7. Eight-bar call and response, in four arrangements.
const orbit=[
  [34,53,57,60,62], [36,55,58,62,65], [33,55,60,64,67], [38,53,57,60,64],
  [31,53,58,62,65], [36,55,58,62,64], [41,57,60,64,67], [33,55,60,61,64]
]
const call=[
  [[0,77,2.7],[3,76,1.2],[5,72,3],[10,74,2.1],[13,69,2.2]],
  [[2,67,3.7],[6,70,1.2],[8,72,4],[14,76,1.6]],
  [[0,76,3],[4,79,3.5],[9,76,1.4],[11,72,1.5],[13,69,2.1]],
  [[1,65,1.6],[3,69,1.7],[6,74,6.5]],
  [[0,70,2],[3,69,1.5],[6,65,4],[12,62,2.7]],
  [[1,67,1.4],[3,70,1.3],[6,72,2.7],[11,74,4]],
  [[0,76,4],[5,72,2],[8,69,2.8],[12,67,2.4],[15,65,.9]],
  [[0,64,5],[8,67,1.6],[10,69,2.7],[14,73,1.5]]
]
export function ghost(bar,t,note,drum){
  const n=bar%8,part=bar>>3,ch=orbit[n],bridge=bar>=16&&bar<20
  const last=bar===31,loud=part===1||part===3
  if(!t){
    if(!n)drum('wash',.092)
    for(let i=1;i<=4;i++)note('silk',ch[i],13.45,.061)
    if(!bridge)note('sub',ch[0],6.7,.2)
  }
  if(t===1||t===5||t===9||t===13){
    const tone=ch[[2,4,3,1][t>>2]]+(bridge?12:0)
    note('glass',tone,2.74,bridge?.129:.089)
    if(loud)note('keys',tone-12,1.63,.058)
  }
  if(bridge){
    if(t===4||t===10)note('sonar',t===4?ch[3]+12:ch[2]+12,4.2,.132)
    if(t===12)drum('rim',.119)
    return
  }
  if(bar>=2&&!last){
    if(!t||t===7||t===10&&loud)drum('kick',.342)
    if(t===4||t===12)drum(loud?'snare':'rim',loud?.169:.22)
    if(t%2===0||loud&&t===15)drum(t===14?'open':'hat',t%4?.073:.046)
    if(t===7||t===11)note('sub',ch[0]+(t===7?12:0),t===7?2.66:3.1,.176)
    if(t===15&&n===7)drum('conga',.156)
  }
  for(const [beat,pitch,length] of call[n]){
    if(beat===t&&(loud||(!part&&n>=4)||part===2)){
      note(loud?'flute':'keys',pitch,length,.151)
      if(part===3)note('lead',pitch-12,length*.92,.079)
    }
    if(beat+3===t&&loud)note('sonar',pitch,length,.037)
  }
}
