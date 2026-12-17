import {clamp} from '../world.js'

// x/z mark a suggested viewpoint. The 3D target is separate, so off-axis and
// alternate compositions still count when they frame the actual landmark.
const site=(name,brand,x,z,aim,r,reach,size,weather,hint,caption,tint)=>
  ({name,brand,x,z,target:{x:aim[0],y:aim[1],z:aim[2]},r,reach,size,weather,hint,caption,tint})
export const sights=[
  site('웨이브 편의점','WAVE 24',6.5,253.5,[-16.45,2.94,257],4,34,5.8,'sunset',
    '오션 드라이브에서 민트색 간판을 담아 보자.','이 여름은 여기서 시작됐다.','#67f7db'),
  site('애저만 선착장','AZURE BAY',43.45,190.4,[50.4,2.1,195],2.4,26,4.7,'day',
    '선착장 현판 너머로 수평선이 보인다.','다음 배는 어디로 갈까?','#7cd6ff'),
  site('남쪽 등대','SOUTH LIGHT',16.8,343.3,[42,13.5,370],11,64,28,'sunset',
    '해변 남쪽 끝, 분홍 줄무늬 탑이 보이는 모래밭.','긴 그림자가 바다를 찌른다.','#ff96af'),
  site('별빛 대관람차','STARLIGHT',67,8,[83,18.6,-18],19,66,33,'night',
    '부두 안쪽 난간에서 북쪽 하늘을 올려다보자.','우리 둘만 타던 마지막 곤돌라.','#ffe18d'),
  site('클럽 미라지','MIRAGE',6.5,35.7,[-16.46,3.09,29.5],4,34,6.6,'night',
    '해안대로 아래쪽 네온사인에 불이 들어온다.','아무도 집에 가고 싶지 않은 밤.','#ff6db2'),
  site('왕관 분수','CROWN PARK',-143,-136,[-144,5.14,-158],7.8,42,11.6,'rain',
    '분수의 금빛 왕관을 물방울과 함께 담자.','소나기 속에서 더 반짝이던 물줄기.','#7ad7c7'),
  site('자이언트 보드','SKATE PLAZA',-318.2,-43.6,[-312,5.9,-62.15],5,39,12.1,'day',
    '광장 북동쪽에서 세상에서 가장 큰 보드를 찾자.','오늘은 바퀴에 날개가 달렸다.','#ff9a61'),
  site('별밤 자동차극장','DRIVE IN',-529.8,-228,[-528,10.1,-263.4],12,65,20,'night',
    '북서쪽 자동차극장. 스크린 전면에 서 보자.','영화가 끝난 뒤에도 별은 남았다.','#bd96ff'),
  site('인디고 크레인','INDIGO',-432,354,[-432,11.75,322.6],14,54,27,'rain',
    '항구의 거대한 주황색 크레인을 아래서 올려다보자.','우산 대신 컨테이너 아래로.','#ff7862'),
  site('폐등대 중계기','FAR BEACON',167.4,-172,[192,9.6,-194],8,56,21,'sunset',
    '선착장에서 배를 타고 북동쪽 폐등대로 가자.','바다 건너 아직 누군가 듣고 있다.','#86ead3')
].map((o,id)=>({...o,id}))

export const freeSlot=sights.length
export const maxJPEG=58000
export const weatherNames={day:'낮 06–16시',night:'밤 20–06시',sunset:'노을 16–20시',rain:'소나기'}
export function inSeason(place,clock,rain){
  if(place.weather==='rain')return !!rain
  const day=clock>=360&&clock<960?'day':clock>=960&&clock<1200?'sunset':'night'
  return place.weather===day
}
export const cleanCaption=value=>typeof value==='string'?
  [...value.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f]/g,' ').trim()].slice(0,46).join(''):''
const jpeg='data:image/jpeg;base64,'
export function validPhoto(text,limit=maxJPEG){
  if(typeof text!=='string'||text.length>limit||!text.startsWith(jpeg+'/9j/'))return false
  let bin
  try{bin=atob(text.slice(jpeg.length))}catch{return false}
  const byte=i=>bin.charCodeAt(i)
  const word=i=>byte(i)*256+byte(i+1)
  if(word(bin.length-2)!==0xffd9)return false
  let ready=false
  for(let i=2;i+4<bin.length;){
    if(byte(i)!==255)return false
    while(byte(i)===255)i++
    const op=byte(i++),length=word(i)
    if(length<2||length+i>bin.length-2)return false
    if(op===0xda)return ready
    if(op===0xc0||op===0xc2){
      const width=word(i+5),height=word(i+3)
      if(length<8||!width||!height||width>768||height>768)return false
      ready=true
    }
    i+=length
  }
  return false
}

function sanitize(item){
  if(!validPhoto(item?.image))return null
  const num=(v,low,high)=>Number.isFinite(v)?clamp(Math.floor(v),low,high):low
  return {image:item.image,day:num(item.day,1,9999),clock:num(item.clock,0,1439),
    rain:item.rain===true,caption:cleanCaption(item.caption),filter:num(item.filter,0,3)}
}

export function initPostcards(s,raw={}){
  const existing=Array.isArray(raw?.postcards)?raw.postcards:[]
  s.postcards=Array.from({length:freeSlot+1},(_,i)=>sanitize(existing[i]))
  s.found=sights.map(o=>o.id).filter(i=>s.postcards[i]||Array.isArray(raw?.found)&&raw.found.includes(i))
  s.photoGold=s.found.filter(i=>Array.isArray(raw?.photoGold)&&raw.photoGold.includes(i))
}
