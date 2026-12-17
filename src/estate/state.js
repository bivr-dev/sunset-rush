export const homeIds=['flat','house','villa']
export const defaultDecor=()=>({kits:[0],theme:0,fridge:false,stereo:false,bench:false,mealDay:0,gearDay:0})
export const themes=[
  {name:'기본 인테리어',price:0,note:'처음 입주했을 때의 가구와 벽지'},
  {name:'마리나 민트',price:160,accent:0x56ffcb,colors:[0xccad83,0xe5c391,0x8ed6ce,0x317773],
    cover:0x258581,furniture:0x88bca1,note:'밝은 원목 바닥과 바닷빛 소파'},
  {name:'코럴 선셋',price:230,accent:0xff6894,colors:[0x61394e,0x7e4058,0xf39176,0x8c345d],
    cover:0xfc677d,furniture:0xc94669,note:'코럴 벽지와 핑크색 패브릭'},
  {name:'미드나잇',price:390,accent:0xaca1ff,colors:[0x32354f,0x383754,0x41457d,0x242449],
    cover:0x7f75ce,furniture:0x302b57,note:'인디고 가구와 보라색 간접 조명'}
]
export const appliances=[
  {key:'fridge',name:'주스 냉장고',price:245,note:'하루 한 번 무료 식사로 체력 40 회복'},
  {key:'stereo',name:'하이파이 앰프',price:115,note:'스피커와 조명 설치, 집 안에서 방송 선택'},
  {key:'bench',name:'장비 작업대',price:490,note:'하루 한 번 방탄판을 교체해 방어구 25 회복'}
]

export function initDecor(save,raw={}){
  const source=raw?.decor
  save.decor={}
  for(const home of homeIds){
    const record=source?.[home]
    const entry=save.decor[home]=defaultDecor()
    if(!record||!save.properties?.includes(home))continue
    for(const n of [1,2,3])if(Array.isArray(record.kits)&&record.kits.includes(n))entry.kits.push(n)
    if(entry.kits.includes(record.theme))entry.theme=record.theme
    for(const key of ['fridge','stereo','bench'])entry[key]=record[key]===true
    for(const key of ['mealDay','gearDay'])if(Number.isInteger(record[key])&&record[key]>=0&&record[key]<=save.day)entry[key]=record[key]
  }
  return save.decor
}
