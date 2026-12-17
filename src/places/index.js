// An address is the walkable point on the pavement. The facade lies behind it.
function address(id, name, x, z, brand, color, width, side = 1, setback = 2.56) {
  return { id, name, x, z, brand, color, width, side, yaw: side * Math.PI/2, wall: x - side * setback }
}

export const places = [
  address('store', '웨이브 편의점', -14.4, 257, 'WAVE 24', 0x54ffd4, 12),
  address('diner', '솔라나 식당', -14.7, 219, 'SOLANA', 0xff809e, 13, 1, 2.8),
  address('arms', '하버 무기점', -14.4, 318.5, 'HARBOR', 0xffb23e, 13),
  address('wear', '리프 옷가게', -14.4, 125, 'REEF', 0xff7fba, 13),
  address('arcade', '카프리 오락실', -14.4, 163, 'CAPRI', 0xbf87ff, 14),
  address('club', '클럽 미라지', -14.4, 29.5, 'MIRAGE', 0xff60a9, 16),
  address('flat', '팜스 아파트', -81.6, 259.4, 'PALMS', 0xffcb58, 11, -1),
  address('house', '미드타운 주택', -111.4, 30, 'MIDTOWN', 0xffbe70, 14, 1, 3.1),
  address('villa', '코럴 저택', -399.4, -317.6, 'CORAL', 0xffdc7a, 18, 1, 3.1),
  address('dealer', '오토벨 판매점', -110.4, 259, 'AUTO BEL', 0x64d9ff, 17),
  address('shop', '인디고 정비소', -206.4, 222, 'INDIGO', 0xff9547, 17),
  address('bank', '애저 은행', -206.4, -30, 'AZURE', 0x57f6cf, 14),
  address('clinic', '팜스 병원', -81.6, 161, 'PALMS', 0xff657a, 14, -1),
  address('police', '미드타운 경찰서', -110.4, 126.5, 'POLICE', 0x75bbff, 14)
]

// A second entrance for the same business on the south face of the
// GAMES block. Keep the main address for deliveries and firm ownership.
export const gamesCorner=Object.freeze({
  ...places.find(q=>q.id==='arcade'),name:'카프리 오락실 · 3층',x:-20.62,z:81.03,yaw:Math.PI
})

export { createRoom } from './room.js'
