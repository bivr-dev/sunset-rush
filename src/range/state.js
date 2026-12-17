export const courses=[
  {name:'첫 탄창',gun:'pistol',size:8,seconds:30,bronze:6,gold:16,accuracy:80,prize:120,
    hint:'8m에서 42m까지 차례로 맞히세요. 처음 네 발을 쏘면 장전하세요.'},
  {name:'레일 스프린트',gun:'smg',size:14,seconds:33,bronze:10,gold:21,accuracy:56,prize:180,
    hint:'움직이는 과녁을 추적하세요. 짧게 끊어 쏘면 반동이 줄어요.'},
  {name:'크로스 더블',gun:'shotgun',size:10,seconds:34,bronze:8,gold:23,accuracy:80,prize:240,
    hint:'A D로 기둥 양옆을 오가며 과녁을 두 개씩 없애세요.'}
]
export const medals=['도전 중','동메달','은메달','금메달']

export function initRange(save,raw){
  const range=raw?.range
  const valid=(n,max)=>Number.isFinite(n)?Math.min(max,Math.max(0,Math.floor(n))):0
  return save.range={
    scores:courses.map((_,i)=>valid(range?.scores?.[i],99999)),
    medals:courses.map((_,i)=>valid(range?.medals?.[i],3)),
    attempts:valid(range?.attempts,999999)
  }
}
