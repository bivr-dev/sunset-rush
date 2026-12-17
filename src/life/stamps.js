// These are permanent accomplishments already recorded in the player's save.
// No second counters or daily resets to desynchronize on file import.
export const stampGoal=6
export const stamps=[
  ['첫 월급','parcel','소포 배달이나 택시 영업 한 번 완료','store',s=>s.deliveries>0||s.rides>0],
  ['밤의 주인공','game','DJ 공연, 낚시, 오락기 또는 에어하키 승리','arcade',s=>s.won>0||s.hockey.wins>0],
  ['추적 종료','star','경찰 수색을 뚫고 한 번 도주','jobs',s=>s.escapes>0],
  ['집들이','home','내 이름으로 집 한 채 계약','flat',s=>s.properties.length>0],
  ['사장님','shop','상점이나 방송국 한 곳 인수','store',s=>s.businesses.length>0||s.island.owned],
  ['우리의 전파','tape','잃어버린 주파수 본편 완결','story',s=>s.stage>=8],
  ['동네 친구','faces','이웃의 심부름 한 번 마치기','friends',s=>s.social.helped>0],
  ['구호대','meds','거리 사건을 한 건 해결','radio',s=>s.rescue>0],
  ['야간 레이서','cup','미드나이트 컵에서 한 번 입상','league',s=>s.league.podiums>0],
  ['사진 작가','camera','서로 다른 관광지 세 곳에서 사진 보관','photo',s=>s.found.length>=3],
  ['바다의 신호','boat','노바의 단서를 따라 숨은 방송국 복구','nova',s=>s.island.online],
  ['항만신문','film','인디고 네거티브 3화까지 취재 완료','side',s=>s.side.clears.every(n=>n>0)]
]
export const countStamps=s=>stamps.reduce((total,item)=>total+Number(item[4](s)),0)
export const fullBook=s=>countStamps(s)===stamps.length
export const rewardPaint=0xffa94a
export const sunsetGold=0xffd579
