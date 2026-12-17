export const radioIsland={name:'라디오 섬',x:177,z:341,r:23,studio:true}
export const pier={x:157.8,z:327,y:.241,w:16,d:3.1}
export const mooring={x:152.4,z:323.22,yaw:-.94}
export const landing={x:153.36,z:327,yaw:2.08}
export const price=1800
export const station=5
export const frequency='93.7'
export const channels=[
  {id:'A',name:'잔해',title:'구조정의 녹음기',color:0x3dffce,digit:9,
    tape:{x:163.8,z:334.8},dish:{x:161.25,z:342.6},
    line:'구조정 무전에서 큰 파도 소리가 아홉 번. 노바가 남긴 첫 번째 숫자는 9야.'},
  {id:'B',name:'야영지',title:'모닥불 옆 카세트',color:0xffb447,digit:3,
    tape:{x:167.4,z:354.1},dish:{x:179,z:357.8},
    line:'불가에 모인 아이 셋이 노래하네. 두 번째 숫자는 3. 노바, 이때부터 방송했구나.'},
  {id:'C',name:'부표',title:'유실 부표의 테이프',color:0xff5b9b,digit:7,
    tape:{x:191.8,z:348.7},dish:{x:193.18,z:337},
    line:'부표에 새긴 마지막 숫자는 7. 옛날에 이 방송을 듣던 어선들이 남긴 신호야.'}
]
export const booth={x:177.3,z:338.66}
export const mast={x:184.35,z:331.64}
export const rest={x:184.15,z:345.25}
export const grill={x:176.17,z:348.68}
export const radioBoard={x:163.77,z:327.7}
export const bits=i=>1<<i

const integer=(v,max=9999)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:0
export function initIsland(save,raw){
  const v=raw?.island
  const online=v?.online===true
  const tapes=online?7:integer(v?.tapes,7)
  const locked=online?7:integer(v?.locked,7)&tapes
  const dials=channels.map((channel,i)=>locked&bits(i)?channel.digit:integer(v?.dials?.[i],9))
  const owned=online&&v?.owned===true
  const seen=!!(v?.seen===true||tapes||online)
  return save.island={
    online,owned,tapes,locked,dials,seen,onShore:seen&&v?.onShore===true,
    paidDay:owned?integer(v?.paidDay,save.day):0,
    fedDay:owned?integer(v?.fedDay,save.day):0,
    restDay:owned?integer(v?.restDay,save.day):0
  }
}
export function signal(s){
  const part=i=>s.locked&bits(i)?channels[i].digit:'–'
  return ''+part(0)+part(1)+'.'+part(2)
}
