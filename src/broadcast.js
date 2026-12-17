import {portrait} from './people/portraits.js'
import {mint,magenta,cream,gold,ink,letters,label} from './letter.js'
import {paint} from './art.js'
import {clamp} from './world.js'

// Each line is brief enough to read without looking away from the road for long.
const cues={
  pier:{
    0:['nova','리오, 테이프는 챙겼어?','관람차 앞에서 우회전이야.'],
    2:['rio','바다 냄새가 나기 시작했어.','노바, 부두 끝에서 만나!'],
    end:['nova','딱 맞춰 왔네!','첫 곡은 너한테 바칠게.']
  },
  race:{
    0:['nova','다운타운 한 바퀴 어때?','지금부터 기록 잰다!'],
    3:['rio','시장 골목이 코앞이야.','코너에서 한 번 꺾어 볼게.'],
    end:['nova','타이어 소리까지 생생해!','방금 그거, 녹음해 뒀어.']
  },
  stunt:{
    0:['nova','파도 말고 경사대를 타 봐.','두 번 다 떠야 해!'],
    1:['rio','방금 저 갈매기랑','눈 마주친 것 같은데?'],
    end:['nova','축하해, 리오.','이제 너도 갈매기야.']
  },
  escape:{
    0:['rio','노바, 사이렌 소리 들려?','항만 끝에서 꺾을게.'],
    end:['nova','이제 파도 소리만 들린다.','주파수는 그대로 둬!']
  },
  cinema:{
    0:['nova','극장에 부탁한 거 기억하지?','영사실엔 걸어서 들어가.'],
    3:['rio','차는 여기 세워 두고','나머진 뛰어가면 되겠지.'],
    end:['nova','스크린에 우리 이름 뜬다!','영화 시작하기 전에 꼭 봐.']
  },
  finale:{
    0:['nova','자정이면 이 방송도 끝이야.','마지막 테이프를 부탁해.'],
    3:['rio','시장 상인들 전부 라디오를','밖에다 내놨어. 들리지?'],
    6:['nova','분수 공원 서쪽 문이 열렸어.','광장을 가로질러 와!'],
    11:['rio','방송국 불빛이 보여.','노바, 마지막 곡 준비해.'],
    end:['nova','포트 애저, 잘 자요.','지금까지 애저 FM이었습니다.']
  }
}
function script(event,game){
  if(event.result){
    if(!event.result.won)return ['rio','아직 테이프는 멀쩡해.','다시 한번 해 보자.']
    return cues[event.result.job.id].end
  }
  if(event.call){
    if(event.call.id==='race'&&!event.call.leg)return game.career.save.lap?
      ['nova','지난번 네 최고 기록이야.','이번엔 앞질러 봐!']:
      ['nova','파란 차는 내 기록이야.','아무리 겹쳐도 안 부딪혀.']
    return cues[event.call.id][event.call.leg]
  }
  if(event.sound==='tape'&&!game.career.active&&!game.taxi.current){
    const found=game.career.save.tapes.length
    if(found===1)return ['nova','그거 내 믹스테이프잖아!','분홍 카세트를 더 찾아 줘.']
    if(found===6)return ['rio','벌써 여섯 개야, 노바.','나머지 반은 어디 있어?']
    if(found===12)return ['nova','전곡을 들려줄 수 있겠어.','차고에 선물을 뒀어!']
  }
}
export function createBroadcast(game) {
  let call
  function receive(event){
    if(event.call?.leg===0)call=null
    const cue=script(event,game)
    if(!cue)return
    const [who,one,two]=cue
    call={who,one,two,time:game.time,duration:event.result?4.1:3.65,mission:event.call?.id}
    return (who==='nova'?'DJ 노바':'리오 베가')+'  '+one+' '+two
  }
  function draw(c,w,h,compact,radio,radarTop,radarRight){
    if(!call)return
    const {who,one,two,duration,mission}=call
    const t=game.time-call.time
    if(t>=duration||mission&&game.career.active?.job.id!==mission){call=null;return}
    const isDJ=who==='nova'
    const frame=t%2.7>2.58?'blink':t<2.9&&Math.sin(t*22)+Math.cos(t*8)>.13?'talk':'idle'
    const accent=isDJ?magenta:mint
    const intro=clamp(t*7)
    const opacity=clamp((duration-t)*3.75)*(1-(1-intro)**3)
    let y=compact?(game.career.active?324:game.career.results?h*.16+145:251):radio?185:139
    const shifted=!compact&&y+110>=radarTop
    const scaling=compact?Math.min(1.22,w/380):1
    if(shifted)y=radio?169:151
    if(compact&&y+100*scaling>h*.4)return
    c.save()
    c.globalAlpha=opacity
    c.translate(shifted?radarRight+16:(compact?18:32)-(1-opacity)*56,y)
    c.scale(scaling,scaling)
    c.imageSmoothingEnabled=false
    paint(c,ink,-4,-4,332,106)
    paint(c,accent,-1,-1,326,100)
    paint(c,'#231938',2,2,320,94)
    paint(c,isDJ?'#75326e':'#226676',6,6,86,86)
    for(let i=0;i<7;i++)paint(c,'#ffe6ac25',6,7+i*12,86,4)
    c.drawImage(portrait(who,frame),9,12,80,80)
    letters(c,isDJ?'DJ NOVA':'RIO VEGA',106,13,2.12,isDJ?'#ff83b9':mint,{bold:.25,slant:.12})
    paint(c,magenta,232,13,7,7)
    letters(c,'ON AIR',248,13,1.43,gold,{bold:.17})
    label(c,one,105,48,16.4,cream,'left',750)
    label(c,two,105,72,16.4,cream,'left',750)
    paint(c,mint,101,90,(1-t/duration)*208,2)
    c.restore()
  }
  return {receive,draw}
}
export function cast(container){
  for(const image of container.querySelectorAll('canvas[data-person]')){
    const ctx=image.getContext('2d')
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(portrait(image.dataset.person),0,0)
  }
}
