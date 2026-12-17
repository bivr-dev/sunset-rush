// Distinct maker's marks for every enterable business. Each mark also works
// on dark glass, security doors and small storefront signs at a distance.
const brands={
  'WAVE 24':['편의점  /  이십사시','M7 26Q25 12 44 26T82 26V39Q62 53 44 39T7 39ZM7 50Q25 36 44 50T82 50V63Q62 77 44 63T7 63Z'],
  SOLANA:['솔라나  /  식당','M10 49A34 34 0 0 1 78 49ZM5 55H83V62H5ZM22 69H66V76H22Z'],
  HARBOR:['하버  /  무기점','M37 4H52V30H37ZM37 58H52V84H37ZM4 37H30V52H4ZM59 37H85V52H59ZM37 37H52V52H37Z'],
  REEF:['리프  /  의류점','M31 10H86L63 27H8ZM31 36H86L63 53H8ZM31 62H86L63 79H8Z'],
  CAPRI:['카프리  /  게임장','M13 19H75L87 65L75 79L56 64H32L13 79L1 65ZM19 33V39H13V48H19V55H28V48H35V39H28V33ZM55 36V48H67V36Z'],
  MIRAGE:['미라주  /  클럽','M1 39H21L37 4L52 56L61 30L70 39H87V51H67L62 46L49 81L35 34L28 51H1Z'],
  PALMS:['팜스  /  아파트','M7 33H22V77H7ZM30 12H45V77H30ZM53 24H66V77H53ZM73 5H83V77H73Z'],
  MIDTOWN:['미드타운  /  주택','M5 77V42L44 5L83 42V77H56V51H32V77Z'],
  CORAL:['코럴  /  저택','M44 6L84 44L44 82L4 44ZM44 28L27 44L44 61L61 44Z'],
  'AUTO BEL':['오토 벨  /  자동차','M3 62L6 42L26 34L42 19H72L79 39L84 42V62H77A12 12 0 0 1 54 62H34A12 12 0 0 1 11 62ZM39 35H68L65 27H47Z'],
  INDIGO:['인디고  /  정비소','M49 41A25 25 0 0 1 69 6L55 20L69 33L83 19A25 25 0 0 1 52 45L22 80L7 66L42 35Z'],
  AZURE:['애저  /  은행','M11 78L43 7L75 78H58L43 42L28 78ZM36 78L44 60L52 78Z'],
  'ST. PALM':['팜스  /  병원','M32 5H56V32H83V56H56V83H32V56H5V32H32Z'],
  POLICE:['미드타운  /  경찰서','M7 11L44 20L81 11V53L44 82L7 53ZM19 30V41L44 54L69 41V30L44 41Z']
}

export function identity(c,name,[tint,ground,subtitle]){
  const official=brands[name]
  const bg=c.createLinearGradient(0,0,480,122)
  bg.addColorStop(0,'#0d1525')
  bg.addColorStop(.47,ground)
  bg.addColorStop(1,'#081020')
  c.fillStyle=bg;c.fillRect(0,0,480,128)
  c.fillStyle='#0406136e';c.fillRect(0,0,480,128)
  c.fillStyle=tint;c.fillRect(0,0,125,128)
  const mark=official?.[1]||'M21 10H38L20 78H3ZM44 10H61L43 78H26ZM67 10H84L66 78H49Z'
  c.save()
  c.translate(16,19)
  c.fillStyle='#0a1324'
  c.fill(new Path2D(mark),'evenodd')
  c.restore()
  c.fillStyle=tint
  c.fillRect(133,7,3,114)
  for(let j=0;j<12;j++)c.fillRect(396+5*j,95,j%2?2:3,16)
  c.textAlign='left'
  c.textBaseline='middle'
  c.shadowBlur=8;c.shadowColor=tint
  c.font=(['WAVE 24','SOLANA','REEF','MIRAGE','AUTO BEL','CAPRI'].includes(name)?'italic ':'')+
    '900 76px Helvetica,Arial,sans-serif'
  c.fillStyle=tint
  c.fillText(name==='ST. PALM'?'PALMS':name,157,57,302)
  c.shadowBlur=0
  c.fillStyle='#e9f5fc'
  c.font='bold 21px Helvetica,Arial,"Apple SD Gothic Neo",sans-serif'
  c.fillText(official?official[0]:subtitle,161,105,214)
}
