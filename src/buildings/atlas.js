import * as THREE from 'three'
import { random } from '../world.js'

const palette = (kind, wall, trim, accent, shade) => ({ kind, wall, trim, accent, shade })

export const styles = {
  sorbet: palette('deco', '#ffac9e', '#ffefc6', '#ec437b', '#b85c82'),
  lagoon: palette('deco', '#6be3cf', '#ffefd5', '#018989', '#398399'),
  custard: palette('deco', '#ffe196', '#fff9d5', '#ff7154', '#c16d64'),
  lilac: palette('deco', '#c8aff0', '#fff0de', '#d63978', '#8268b2'),
  pearl: palette('deco', '#fff2d8', '#55ebd7', '#238f98', '#c09c9b'),
  salmon: palette('terrace', '#dd7667', '#ffcf9b', '#763f5f', '#96495e'),
  linen: palette('terrace', '#f5d0a9', '#fff5d2', '#6685a2', '#a56c6f'),
  periwinkle: palette('terrace', '#8e98cc', '#f7eca7', '#50558c', '#61558a'),
  white: palette('terrace', '#f6edcd', '#f6ffdd', '#e95661', '#a28988'),
  sea: palette('glass', '#365b89', '#8be3d9', '#2f91a8', '#2b3467'),
  shadow: palette('glass', '#332954', '#ffba82', '#9e68ad', '#261f44'),
  bronze: palette('glass', '#7c4465', '#fff0ad', '#bd6773', '#4d325b'),
  sky: palette('glass', '#6099c7', '#e0fffe', '#b9c4de', '#354780'),
  peach: palette('brick', '#cf7457', '#ffcb9e', '#b0474c', '#733f54'),
  plum: palette('brick', '#9a4c60', '#fec99f', '#763550', '#5b304b'),
  concrete: palette('brick', '#bd9192', '#eed7bf', '#85556c', '#644964'),
  rust: palette('metal', '#aa5958', '#ffb388', '#743e54', '#60354c'),
  steel: palette('metal', '#648ca7', '#d5dcba', '#334777', '#424365'),
  sand: palette('metal', '#d2c49e', '#f1d6ad', '#786056', '#614b5a'),
}

const letters = {
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[15,16,16,16,16,16,15],
  D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
  G:[15,16,16,23,17,17,15], H:[17,17,17,31,17,17,17], I:[31,4,4,4,4,4,31],
  J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17], O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16], Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14],
  V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,21,10], X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31], 0:[14,17,19,21,25,17,14],
  1:[4,12,4,4,4,4,14], 2:[14,17,1,2,4,8,31], 3:[30,1,1,14,1,1,30],
  4:[2,6,10,18,31,2,2], 5:[31,16,16,30,1,1,30], 6:[14,16,16,30,17,17,14],
  7:[31,1,2,4,8,8,8], 8:[14,17,17,14,17,17,14], 9:[14,17,17,15,1,1,14],
  '-':[0,0,0,31,0,0,0], '+':[0,4,4,31,4,4,0], '.':[0,0,0,0,0,4,4],
}

const signs = {
  'PALM BAR': ['#472759','#fb5987','#81ffcf'],
  'SURF CLUB': ['#0f4962','#47dcde','#fff49f'],
  'DRIFT': ['#752450','#ff817e','#ffeeac'],
  'CAPRI': ['#292657','#f859ab','#fffed5'],
  'CASCADE': ['#2c466b','#6cfee1','#ffe387'],
  'SODA': ['#f93c56','#fe7765','#fff5d3'],
  'PIER 96': ['#11466d','#4a95bd','#fff2ba'],
  'SUNDOWN': ['#6d2161','#fd6383','#fff79d'],
  'SALON': ['#572853','#ff42ac','#fff3eb'],
  'COFFEE': ['#49313e','#bb6161','#ffe294'],
  'DONUTS': ['#b34180','#ff99c3','#fff6a1'],
  'MART': ['#236772','#1cfebb','#fff593'],
  'PACIFIC': ['#153954','#529bc9','#9dffff'],
  'RECORDS': ['#382443','#f65554','#fff539'],
  'PIZZA': ['#913344','#f54636','#fff7a6'],
  'NOODLES': ['#c23735','#ff9a4a','#ffffc8'],
  'GAMES': ['#2d1e58','#fd42d6','#f7f676'],
  'VIDEO': ['#193074','#5359ff','#fff164'],
  'ARCADE': ['#40254e','#ff24b4','#9affec'],
  'HOT DOGS': ['#b34c2d','#ffbe4d','#fff4c1'],
  'TACOS': ['#086068','#137761','#ffbf46'],
  'CINEMA': ['#8f134a','#f3395d','#fcffae'],
  'ECHO': ['#272945','#5e4983','#fca9c1'],
  'BAY BANK': ['#2b304e','#4c5176','#ffd905'],
  'AZURE': ['#155883','#2881c3','#8dffff'],
  'METRO': ['#20283b','#44546d','#fffada'],
  'NOVA': ['#322f5c','#8d4fcd','#a6fff2'],
  'UNION': ['#5b4054','#775268','#ffeda2'],
  'DOCK 07': ['#303c55','#9b584a','#ffcf57'],
  'FREIGHT': ['#184b6e','#376588','#ffee9b'],
  'MARINE': ['#234670','#686789','#d6dbfe'],
  'AUTO': ['#4b3053','#e33849','#fdf1d7'],
  'ICE': ['#286c96','#3e8cb1','#c4ffff'],
}

function painter(ctx, w, h, seed) {
  const rnd = random(seed)
  const int = n => Math.floor(rnd() * n)
  function rect(x, y, width, height, color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
  }
  function line(x0, y0, x1, y1, color, thickness = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1-x0), Math.abs(y1-y0)))
    for (let i = 0; i <= n; i++) {
      const t = i / (n || 1)
      rect(x0 + (x1-x0) * t, y0 + (y1-y0) * t, thickness, thickness, color)
    }
  }
  function text(str, center, y, sx, sy, color, width = 0, italic = false) {
    const start = Math.round(center - ((str.length * 6 - 1) * sx + width) / 2)
    for (let i = 0; i < str.length; i++) {
      const rows = letters[str[i]]
      if (!rows) continue
      rows.forEach((mask,j) => {
        const x = start + (i * 6 + (italic ? 1 - j / 3 : 0)) * sx
        for (let k = 0; k < 5; k++) {
          if (mask & (16 >> k)) rect(x + k*sx, y + j*sy, sx + width, sy, color)
        }
      })
    }
  }
  return { ctx, w, h, seed, rnd, int, rect, line, text }
}

// The facade material is opaque after its alpha cutoff. Preserve a window
// stencil in that unused range, leaving opaque blinds and frames over it.
function windowMask(p,x,y,w,h,television=false){
  p.ctx.save()
  p.ctx.globalCompositeOperation='destination-out'
  p.rect(x,y,w,h,television?'rgba(0,0,0,.47)':'rgba(0,0,0,.24)')
  p.ctx.restore()
}

function apartment(p,x,y,w,h,palette){
  const lot=(p.seed*31+Math.round(x)*53+y*17)%43
  if(palette!==3&&lot>10)return
  windowMask(p,x+1,y+1,w-1,h-1,lot%5===2)
  if(h<16)return
  const {rect}=p
  const side=lot%2?x+2:x+w-10,base=y+h
  const muted='#452e53'
  // Indoor silhouettes sit behind the mullions, sun shades and balcony rails.
  switch(lot%5){
    case 0:
      rect(side+3,base-9,1,8,muted)
      rect(side+1,base-11,5,4,'#f9ba84')
      rect(side,base-9,7,2,'#ffe3a2')
      rect(side,base-7,7,1,'#fffada')
      rect(side+1,base-2,6,2,muted)
      break
    case 1:
      rect(side+3,base-9,1,7,muted)
      rect(side+2,base-12,2,5,'#1a5962')
      rect(side,base-9,3,3,'#23435a')
      rect(side+4,base-8,3,3,'#187068')
      rect(side+1,base-4,5,4,'#763858')
      rect(side,base-5,7,1,'#bf605c')
      break
    case 2:
      rect(side,base-8,8,8,muted)
      rect(side+1,base-7,6,4,'#85d7df')
      rect(side+1,base-5,6,1,'#f7faf4')
      rect(side+5,base-2,1,1,'#fa9058')
      break
    case 3:
      rect(x+1,y+1,4,h-1,'#724662')
      rect(x+1,y+1,1,h-1,'#c8807f')
      rect(x+w-4,y+1,4,h-1,'#8d4b65')
      rect(x+w-3,y+1,1,h-1,'#db7d70')
      break
    case 4:
      rect(side+1,base-9,5,9,muted)
      rect(side+2,base-13,3,4,muted)
      rect(side+1,base-12,5,2,muted)
      rect(side,base-8,7,4,muted)
      break
  }
}

const panes = [
  ['#215385','#347c9f','#47b2c8','#faabae','#624876'],
  ['#182854','#353879','#7e5da2','#f58aa2','#3b356d'],
  ['#343675','#665b9f','#f78f97','#ffda9a','#71538a'],
  ['#8e4a66','#ec8f60','#ffb75a','#fff9b9','#9a5875'],
  ['#24355e','#22456a','#39658d','#bc81ad','#373457'],
]
function glass(p, x, y, w, h, palette) {
  const { rect, int, rnd } = p
  const colors = panes[palette]
  rect(x,y,w,h,colors[0])
  rect(x,y+h*.25,w,Math.ceil(h*.36),colors[1])
  rect(x,y+h*.57,w,Math.ceil(h*.24),colors[2])
  rect(x,y+h*.77,w,Math.floor(h*.23),colors[3])
  if (palette === 3) {
    rect(x+2,y+2,w-4,2,'#fff5b0')
    rect(x + int(w-5),y+h-7,4,7,'#914057')
  } else {
    for (let i=0; i<w; i+=5) {
      const skyline = 1 + int(h*.21)
      rect(x+i,y+h-skyline,Math.min(5,w-i),skyline,colors[4])
    }
    if (rnd() < .7) {
      let u = .3*w + int(w*.6)
      for (let i = 0; i < h && u > 0; i++) {
        rect(x+u,y+i,Math.min(w - u,.18*w),1,'#fffcf02e')
        if (u > 4) rect(x+u-3,y+i,1,1,'#fffcf02e')
        u -= .68
      }
    }
  }
  rect(x,y,w,2,'#1b174f66')
  rect(x,y,1,h,'#1e204b77')
  if(p.h===144)apartment(p,x,y,w,h,palette)
}

function facade(p, s, variant) {
  const { w, h, rnd, int, rect } = p
  const { wall, accent, trim, shade, kind } = s
  rect(0,0,w,h,wall)
  if (kind === 'brick') {
    for (let y=0; y<h; y+=4) {
      for (let x=y%8 ? 0 : -4; x<w; x+=9) {
        rect(x,y,8,3,rnd()<.5 ? '#ffdfad14' : '#44295425')
      }
    }
  } else if (kind === 'metal') {
    for (let x=0; x<w; x+=6) {
      rect(x,0,1,h,shade)
      rect(x+1,0,1,h,'#fff4cc70')
    }
  } else {
    for (let i=0; i<155; i++) rect(int(w),int(h),1+int(4),1,rnd()<.5 ? '#fee89e24' : '#63376c18')
  }
  const office = kind === 'glass', art = kind === 'deco', metal = kind === 'metal'
  for (let y=0; y<h; y+=48) {
    if (office || (art && variant)) {
      rect(0,y,w,1,trim)
      rect(0,y+2,w,3,accent)
      rect(0,y+5,w,3,shade)
    }
    if (art) {
      rect(0,y+39,w,2,trim)
      rect(0,y+41,w,1,accent)
    }
    if (metal) {
      rect(0,y+3,w,2,shade)
      rect(0,y+6,w,1,trim)
    }
    for (let x=0; x<w; x+=56) {
      if (metal && (y !== 0 || variant)) {
        if (rnd() < .15) {
          rect(x+8,y+10,25,13,shade)
          for (let i=0;i<5;i++) rect(x+10,y+12+i*2,21,1,'#303348')
        }
        continue
      }
      const W = office ? 52 : art ? (variant ? 32 : 40) : metal ? 46 : variant ? 23 : 32
      const H = office ? (variant ? 38 : 29) : metal ? 16 : art ? 24 : 31
      const l = x + 28 - W / 2, t = y + (office || metal ? 9 : art ? 12 : 7)
      if (!office) {
        rect(l-4,t-3,W+6,H+9,shade)
        rect(l-2,t-2,W+4,H+4,trim)
      }
      rect(l,t,W,H,office ? shade : '#322b53')
      const palette = rnd() < .12 ? 3 : (office ? variant? 0 : 4 : int(3))
      glass(p,l+2,t+2,W-4,H-4,palette)
      if (!office && !metal && rnd() < .4) {
        const down = 4 + 2*int((H-10)/2)
        rect(l+2,t+2,W-4,down,'#f4ddc4cc')
        for (let i = 0;i<down;i+=2) rect(l+2,t+2+i,W-4,1,'#694b7799')
      }
      if (office || metal || (art && !variant)) {
        for (let i = 1; i <= 2; i++) rect(l + i*W/3-1,t,2,H,office ? wall : '#392e52')
        if (office) rect(x,y+5,2,43,trim)
      } else rect(l+W/2-1,t,2,H,'#392e52')
      if (office || kind === 'brick') rect(l,t+H*.35,W,2,office ? wall : '#463052')
      if (!office) {
        rect(l-3,t+H+2,W+6,2,trim)
        if (art) {
          rect(l-4,t-4,W+8,3,trim)
          rect(l-4,t-1,W+8,2,accent)
          rect(l-4,t+1,W+8,3,'#53245644')
        }
        if (!art && !metal && rnd() < .36) {
          rect(l-3,t+H-5,14,10,shade)
          rect(l-2,t+H-6,14,9,'#dbb6a0')
          rect(l,t+H-5,9,6,'#6a526c')
          for (let i=0;i<3;i++) rect(l+1,t+H-4+i*2,7,1,'#c9a79d')
        }
      }
    }
  }
}

function shop(p, n) {
  const { w, h, rect, text, int, rnd } = p
  const frame = ['#383561','#ded6ac','#5a354e','#154669','#d19085','#473969'][n]
  const glow = ['#fa9679','#58efef','#ffe67f','#ef83cc','#ffcf9b','#6affc1'][n]
  rect(0,0,w,h,'#38233e')
  for (let i=0;i<6;i++) {
    const x = i*32
    rect(x,0,32,h,frame)
    rect(x+1,4,30,59,'#181c3d')
    glass(p,x+3,5,26,55,(n+i%2)%3)
    rect(x+3,23,26,37,'#221f45a0')
    rect(x+3,16,26,2,frame)
    rect(x+3,19,26,1,glow)
    if (i === 2 || i === 3) {
      rect(x+2,17,28,46,'#182441')
      rect(x+4,19,24,41,'#3b5079')
      rect(x+4,20,24,10,'#756795')
      rect(x+4,30,24,9,'#aa708d')
      windowMask(p,x+4,20,24,30)
      rect(x+4,50,24,3,'#293053')
      rect(x+(i === 2 ? 25 : 6),37,2,9,'#ffeca6')
      if (i === 2) {
        rect(x+3,26,26,10,'#313058')
        text('OPEN', x+16, 28, 1, 1, '#ff8aaa')
      }
    } else {
      windowMask(p,x+3,21,26,35)
      if (n % 3 === 0) {
        for (let y = 33; y<58; y+=8) {
          for (let u=4; u<28; u+=4) rect(x + u, y - int(2), 3, 5, [glow,'#f9c984','#eb7790','#6dcfc4'][int(4)])
          rect(x+3,y+5,26,2,'#131930')
          for(let u=4;u<28;u+=4)rect(x+u,y+1,2,1,'#ffebba')
        }
        rect(x+7,23,18,7,'#562a58')
        rect(x+8,24,16,1,'#ffe99c')
        rect(x+10,26,12,1,'#ff7289')
        rect(x+9,28,14,1,'#ffc996')
      } else if (n % 3 === 1) {
        const t = 21 + int(7)
        rect(x+5,t,20,25,glow)
        rect(x+7,t+2,16,21,'#26265a')
        if(i%2===0){
          // Record sleeve.
          for(let j=-6;j<=6;j++){
            const half=Math.floor(Math.sqrt(40-j*j))
            rect(x+15-half,t+10+j,1+2*half,1,j%3?'#764876':'#ab6082')
          }
          rect(x+13,t+8,5,5,'#f66985')
          rect(x+15,t+10,1,1,'#fff1a9')
          rect(x+12,t+5,4,1,'#fbd6cb')
          rect(x+19,t+13,2,1,'#ed949d')
        }else{
          // A striped sunset over the waves.
          rect(x+9,t+6,12,10,'#bd4064')
          rect(x+11,t+4,8,12,'#ff7561')
          rect(x+13,t+3,4,3,'#ffc768')
          rect(x+9,t+7,12,2,'#ffaa62')
          for(let j=0;j<3;j++)rect(x+8,t+10+2*j,14,1,'#26265a')
          rect(x+8,t+16,8,1,'#68e2ee')
          rect(x+14,t+17,8,1,'#51aac6')
        }
        rect(x+8,t+19,14,1,glow)
        rect(x+8,t+21,10,1,glow)
      } else {
        rect(x+14,20,1,8,frame)
        rect(x+10,27,9,3,glow)
        rect(x+8,30,13,2,'#fff9bb')
        rect(x+3,48,26,2,'#ffbc7e')
        rect(x+12,50,6,10,frame)
        rect(x+5,42,5,6,'#d15875')
        rect(x+4,42,7,1,'#ffd176')
        rect(x+6,44,3,2,'#ffe1b8')
        rect(x+18,45,8,2,'#ffc169')
        rect(x+16,47,11,1,'#ffedd3')
        rect(x+18,43,8,2,'#df7757')
        rect(x+19,42,6,1,'#ffbd76')
        rect(x+16,44,11,1,'#a4d56a')
        rect(x+21,35,1,4,'#fff8e3')
        rect(x+23,37,1,3,'#f9e0e2')
      }
      if (rnd() < .5) rect(x+3,18,4,40,'#ffeedc39')
      rect(x+2,56,28,7,frame)
    }
  }
  rect(0,0,w,12,'#130d3c77')
  rect(0,0,w,3,'#ffcca9')
  rect(0,62,w,2,'#291e46')
}

function marquee(p, str, colors) {
  const { w, h, ctx, rect, text } = p
  const [base, accent, ink] = colors
  rect(0,0,w,h,base)
  rect(1,1,w-2,h-2,accent)
  rect(3,4,w-6,h-8,base)
  rect(3,h-10,w-6,6,'#20123345')
  for (let x=6;x<w-4;x+=9) {
    rect(x,2,2,2,ink)
    rect(x,h-4,2,2,ink)
  }
  const sx = Math.min(5,Math.floor((w-14)/(str.length*6)))
  const italic = str.length <= 6
  text(str,w/2+2,13,sx,4,'#361c49',1,italic)
  text(str,w/2,11,sx,4,accent,1,italic)
  ctx.shadowBlur=4
  ctx.shadowColor=accent
  text(str,w/2,9,sx,4,ink,1,italic)
  ctx.shadowBlur=0
}

function vertical(p, str, colors) {
  const { w, h, ctx, rect, line, text } = p
  const [edge, neon, ink] = colors
  rect(0,0,w,h,'#262044')
  rect(1,1,w-2,h-2,edge)
  rect(4,4,w-8,h-8,'#54204c')
  rect(6,6,w-12,h-12,neon)
  rect(9,9,w-18,h-18,'#351d41')
  rect(12,11,w-24,h-22,'#201c43')
  for (let y=14;y<h-10;y+=10) {
    rect(3,y,2,3,'#ffebac')
    rect(w-5,y,2,3,'#ffebac')
  }
  const sy = Math.floor((h-34)/str.length/8)
  for (let i=0;i<str.length;i++) {
    const y = 12 + (i+.5) * (h - 25)/str.length - 3.5*sy
    text(str[i],w/2+2,y+3,8,sy,'#831354',3)
    ctx.shadowColor=neon
    ctx.shadowBlur=8
    text(str[i],w/2,y+1,8,sy,neon,2)
    text(str[i],w/2,y,8,sy,ink,0)
    ctx.shadowBlur=0
  }
  for (const y of [9,h-16]) {
    line(24,y,46,y,neon,5)
    line(26,y+1,44,y+1,ink,2)
  }
}

function solana({ ctx, w, h, rect }) {
  rect(0,0,w,h,'#48285c')
  rect(1,1,w-2,h-2,'#2f2551')
  rect(2,3,w-4,2,'#ffc48c')
  rect(2,h-6,w-4,2,'#ffd197')
  rect(20,h-10,w-40,1,'#e65499')
  ctx.save()
  ctx.translate(17,6)
  ctx.transform(1, -.025, -.17, .95, 5, 4)
  ctx.lineJoin='round'
  ctx.lineCap='round'
  const script = new Path2D(
    'M42 16 C69 -6 23 -2 17 13 C11 24 52 22 44 34 C36 47 -6 45 2 32 Q6 28 14 29' +
    ' M63 20 C54 19 46 40 54 40 C63 40 69 22 63 21 Q60 29 70 28 C89 24 93 -10 83 4 C74 16 65 49 79 37' +
    ' M99 23 C95 16 76 37 84 40 Q89 42 101 22 Q89 49 107 33 L113 21 L106 40 C127 11 130 17 122 34 Q117 45 132 34' +
    ' M149 23 C145 15 125 38 133 40 Q139 41 151 21 C135 50 158 36 165 29 M64 46 Q115 43 170 43'
  )
  ctx.shadowColor='#fe1983'
  ctx.shadowBlur=8
  ctx.strokeStyle='#fc1774'
  ctx.lineWidth=6
  ctx.stroke(script)
  ctx.shadowBlur=1
  ctx.strokeStyle='#fff0ac'
  ctx.lineWidth=2.8
  ctx.stroke(script)
  ctx.restore()
}

function ad(p, index) {
  const { w, h, rect, line, text, int } = p
  const bands = [
    ['#383264','#cf3e78','#ff8a5d','#ffd699'],
    ['#136c9a','#34badd','#a3e2ec','#fde3ce'],
    ['#ef4665','#f97162','#ffa260','#ffd690'],
  ][index]
  for (let i=0;i<4;i++) rect(0,i*h/4,w,h/4,bands[i])
  for (let y=-33;y<=33;y++) {
    const d = Math.round(Math.sqrt(1089-y*y))
    if (y<7 || y%5) rect(w-53-d,53+y,d*2,1,'#fff08b')
  }
  const dark = '#301e47'
  if (index === 0) {
    for (let x=0;x<w;x+=7) {
      const height = 12 + int(14)
      rect(x,h-height,7,height,dark)
      if (int(2)) rect(x+1,h-height+3,3,2,'#ff8c5b')
    }
    for (const [x,y] of [[193,29],[219,44]]) {
      line(x+15,h,x,y,dark,4)
      for (let i=0;i<10;i++) {
        const a = Math.cos(i*2.3), b = Math.sin(i*2.3)
        line(x,y,x+a*17,y+b*10,dark,3)
        line(x+a*17,y+b*10,x+a*27,y+b*10+9,dark,2)
      }
    }
  } else if (index === 1) {
    rect(0,72,w,24,'#25539a')
    for(let i=0;i<56;i++) rect(int(w),72+int(24),int(13),1,'#6ce0e1')
    for (let i=0;i<38;i++) {
      rect(185-i,27+i,i,1,'#fff9da')
      rect(188,21+i,.61*i,1,'#fb7266')
    }
    rect(186,20,2,49,dark)
    for(let i=0;i<8;i++) rect(137+i,68+i,82-i*3,1,dark)
  } else {
    rect(153,14,45,69,'#7e194c')
    rect(156,14,36,69,'#df3056')
    rect(152,13,47,4,'#fff2ad')
    rect(152,82,47,4,'#fff2ad')
    rect(160,18,5,62,'#fb8869')
    text('POP',176,40,2,3,'#fffed4',0,true)
  }
  const [title, sub] = [['AZURE','AFTER DARK'],['SAIL','PORT AZURE'],['POP','CITRUS SODA']][index]
  text(title,73,20,4,6,dark,2,true)
  text(title,71,17,4,6,'#fff8ed',2,true)
  rect(0,68,145,21,dark)
  text(sub,71,71,2,2,'#f9e182')
}

function roof(p) {
  const { w, h, rect, line } = p
  rect(0,0,w,h,'#c5725c')
  for (let y=0;y<h;y+=8) {
    rect(0,y,w,2,'#803e56')
    for (let x=0;x<w;x+=7) {
      line(x,y+2,x,y+7,'#ef9567')
      line(x+5,y+2,x+5,y+7,'#a04d51')
    }
  }
}

function shutter({ w, h, rect, text }, i) {
  rect(0,0,w,h,'#31304a')
  for (let y=4;y<h-2;y+=4) {
    rect(5,y,w-10,2,'#65647a')
    rect(5,y+2,w-10,1,'#99909b')
  }
  rect(w/2-19,h/2-14,38,28,'#403a53')
  text('0'+i,w/2,h/2-10,3,3,'#f4ca85')
  for (let y=10; y<h-2; y+=10) {
    rect(1,y,3,5,'#ffc555')
    rect(w-4,y,3,5,'#ffc555')
  }
}

function container({ w, h, rect, text }, end) {
  rect(0,0,w,h,'#faf9fc')
  rect(2,2,w-4,h-4,'#b8afbd')
  rect(3,3,w-6,h-6,'#e5e2ed')
  for (let x=6;x<w-3;x+=end?23:6) {
    rect(x,4,2,h-8,end ? '#5f5373' : '#ab9dae')
    rect(x+2,4,1,h-8,'#fffbfb')
  }
  if (!end) {
    rect(12,12,92,23,'#f9faef')
    text('CARGO',57,14,3,3,'#503854',1)
  }
}

function entry({rect,text}) {
  rect(0,0,96,56,'#ebc29b')
  for (const x of [1,70]) {
    rect(x,2,25,50,'#71485f')
    rect(x+2,4,21,46,'#482b48')
    rect(x+2,16,21,34,'#654466')
    rect(x+2,32,21,18,'#9c6172')
    for (let y=9;y<45;y+=7) rect(x+2,y,21,1,'#cc9a91')
  }
  rect(29,0,38,56,'#42253c')
  rect(31,2,34,52,'#9e5156')
  for (const x of [34,49]) {
    rect(x,18,13,34,'#6e4151')
    rect(x+2,20,9,30,'#be6963')
  }
  rect(41,6,14,9,'#412434')
  text('9',48,7,1,1,'#ffe191')
  rect(34,26,3,3,'#ffca52')
}

function leaves({int,line,rect},variety) {
  for (let i=0;i<38;i++) {
    const x = 7+int(48), y = 3+int(20)
    line(x,21,x-5+int(10),y,'#15515a',3)
    rect(x,y,7,3,'#2c8170')
    rect(x+2,y-2,4,3,'#6ad07d')
    if(i%4===0) rect(x+2,y-1,3,3,variety?'#ff5268':'#ffca6c')
  }
}

function registerTiles(add) {
  add('leaves0',64,24,p=>leaves(p,0))
  add('leaves1',64,24,p=>leaves(p,1))
  add('entry',96,56,entry)
  add('flat',16,16,p=>p.rect(0,0,16,16,'#fff'))
  add('contact',128,128,({rect})=>{
    for (let i=0;i<4;i++) rect(i,i,128-i*2,128-i*2,['#ac858a','#896782','#6d4e70','#493356'][i])
  })
  for (const [key,s] of Object.entries(styles)) {
    for (let i=0;i<2;i++) add(key + i,224,144,p=>facade(p,s,i))
  }
  for (let i=0;i<6;i++) add('shop' + i,192,64,p=>shop(p,i))
  for (const [name,colors] of Object.entries(signs)) add(name,192,48,p=>marquee(p,name,colors))
  for (const key of ['sea','shadow','bronze','sky']) {
    for(let i=2;i<6;i++) add(key+i,224,144,p=>facade(p,styles[key],i%2))
  }
  const blades = {
    HOTEL: ['#46ffe8','#fd3c76','#fff9ae'], MOTEL: ['#ffe75f','#12dce7','#edffff'],
    CLUB: ['#ffc56c','#ec3591','#f9fda4'], PALMS: ['#ff5278','#32e7ba','#f5ffdb'],
    MOVIES: ['#ffc243','#e92b5d','#fff5c9'], ARCADE: ['#39edfd','#c751ed','#ffeb92'],
    VIDEO: ['#fb607c','#42dafe','#fff0b1'], GAMES: ['#86efed','#fe7558','#fffeae'],
  }
  for (const [name,colors] of Object.entries(blades)) add('blade'+name,72,288,p=>vertical(p,name,colors))
  add('Solana',208,64,solana)
  for (let i=0;i<3;i++) add('ad' + i,240,96,p=>ad(p,i))
  for (let i=1;i<=4;i++) add('roll' + i,96,72,p=>shutter(p,i))
  add('roof',112,64,roof)
  add('container',144,56,p=>container(p,false))
  add('end',56,56,p=>container(p,true))
  add('vents',64,48,({rect})=>{
    rect(0,0,64,48,'#d4ada3')
    rect(3,4,38,40,'#422f52')
    for (let y=7;y<44;y+=4) rect(4,y,35,2,'#7d6984')
    rect(44,5,16,6,'#8b6573')
    rect(45,8,7,1,'#ffdd96')
  })
  add('rails',176,24,({rect})=>{
    for (let x=0;x<176;x+=8) rect(x,0,2,24,'#473159')
    rect(0,21,176,3,'#583855')
    rect(0,0,176,4,'#302544')
    rect(0,0,176,1,'#ffdf8c')
  })
  for (const [i, color] of ['#f3435d','#268ca0','#a257b9','#ee9048'].entries()) {
    add('stripe'+i,96,16,({rect})=>{
      rect(0,0,96,16,'#fff2cd')
      for(let x=0;x<96;x+=16) rect(x,0,8,16,color)
      rect(0,13,96,3,'#41254130')
    })
  }
}

export function createAtlas() {
  const size = 2048, gutter = 6
  const jobs = []
  registerTiles((name,w,h,draw) => jobs.push({name,w,h,draw}))
  jobs.sort((a,b) => b.h-a.h)
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas')
  if (canvas) canvas.width = canvas.height = size
  const ctx = canvas?.getContext('2d', { willReadFrequently: true })
  const tile = canvas && document.createElement('canvas')
  let x = 0, y = 0, row = 0, seed = 2849
  let apartmentFloor=1,retailFloor=1
  const tiles = {}
  for (const { name, w, h, draw } of jobs) {
    if (x+w+2*gutter>size) { x=0; y+=row; row=0 }
    if (y+h+2*gutter>size) throw new Error('Building atlas overflow')
    const left = x+gutter, top = y+gutter
    if (ctx) {
      tile.width=w
      tile.height=h
      draw(painter(tile.getContext('2d'),w,h,seed++))
      ctx.drawImage(tile,left,top)
      // Extend edges so pixel mipmaps stay clean when viewed down a street.
      ctx.drawImage(tile,0,0,1,h,x,top,gutter,h)
      ctx.drawImage(tile,w-1,0,1,h,left+w,top,gutter,h)
      ctx.drawImage(tile,0,0,w,1,left,y,w,gutter)
      ctx.drawImage(tile,0,h-1,w,1,left,top+h,w,gutter)
      for (const i of [0,1]) for (const j of [0,1]) {
        ctx.drawImage(tile,i*(w-1),j*(h-1),1,1,x+i*(w+gutter),y+j*(h+gutter),gutter,gutter)
      }
    }
    const l=left/size, r=(left+w)/size, b=1-(top+h)/size, t=1-top/size
    tiles[name]=[l,b,r,b,r,t,l,t]
    if(name.startsWith('shop'))retailFloor=Math.min(retailFloor,b)
    if (h===144) {
      apartmentFloor=Math.min(apartmentFloor,b)
      for (const n of [1,2]) {
        const low=t-(t-b)*n/3
        tiles[name+":"+n]=[l,low,r,low,r,t,l,t]
      }
    }
    x+=w+gutter*2
    row=Math.max(row,h+gutter*2)
  }
  const map = canvas && new THREE.CanvasTexture(canvas)
  if (map) {
    map.colorSpace=THREE.SRGBColorSpace
    map.magFilter=THREE.NearestFilter
    map.minFilter=THREE.NearestMipmapLinearFilter
    map.anisotropy=4
  }
  const material=new THREE.MeshBasicMaterial({ map, vertexColors:true, alphaTest:.34 })
  if(map){
    const lights=new THREE.Vector4(0,0,apartmentFloor,retailFloor)
    material.onBeforeRender=(_,scene)=>{
      lights.x=scene.userData.cityDusk||0
      lights.y=scene.userData.cityTime||0
    }
    material.onBeforeCompile=shader=>{
      shader.uniforms.windowLights={value:lights}
      shader.fragmentShader='uniform vec4 windowLights;\n'+shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        if(windowLights.x>.001&&diffuseColor.a<.978&&vMapUv.y>=windowLights.w){
          float mask=smoothstep(.034,.218,1.-diffuseColor.a);
          vec3 ink=diffuseColor.rgb;
          if(vMapUv.y>=windowLights.z){
            float tv=1.-smoothstep(.56,.67,diffuseColor.a);
            float flicker=.93+.07*sin(windowLights.y*2.8);
            vec3 light=mix(vec3(1.08,.57,.21),vec3(.24,.79,1.)*flicker,tv);
            diffuseColor.rgb=mix(ink,light*(.74+ink*.51),mask*windowLights.x);
          }else{
            vec3 light=vec3(.17,.081,.11)+ink*vec3(1.83,1.35,1.17);
            diffuseColor.rgb=mix(ink,light,mask*windowLights.x);
          }
        }`)
    }
  }
  return { tiles, material }
}
