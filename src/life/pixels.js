import {ink,cream,mint,magenta,gold,label,letters} from '../letter.js'
import {paint,polygon} from '../art.js'

const symbols={
  paper:'11111111111/12222222221/12111211221/12111222221/12222211121/12111122221/12222222221/11111111111',
  shirt:'011000110/111111111/122222221/112322211/001222100/001222100/001111100',
  game:'0011111100/0112222110/1122122211/1333212311/1122122211/1111111111/1100000011',
  meds:'000111000/000111000/000111000/111111111/111111111/111111111/000111000/000111000/000111000',
  camera:'00001111000/01111111110/12222222221/12221112231/12213331221/12213331221/12221112221/01111111110',
  cab:'00011111000/00122222100/01133333110/12222222221/11311311311/12222222221/01111111110/01100000110',
  cup:'0111111110/1112222111/1112222111/0112222110/0011221100/0001111000/0000110000/0011111100',
  hp:'01100110/12211222/12222222/12222222/01222220/00122200/00022000',
  armor:'11111111/12333332/12333332/12333332/01233320/00123200/00012000',
  pin:'00111100/01333310/13311331/13311331/01333310/00133100/00011000/00011000',
  film:'11111111111/12112221121/11111111111/12222222221/12222222221/11111111111/12112221121/11111111111',
  ledger:'01111111110/01333333310/11311113310/01333333310/11311111310/01333333310/11311133310/01333333310/01111111110',
  faces:'01110001110/12221012221/12221012221/01110001110/00000000000/01111011110/12222122221/12222122221/11111111111',
  tape:'1111111111/1222222221/1333333331/1313333131/1333333331/1221111221/1213333121/1111111111',
  call:'01110000/12210000/12210000/01100000/01210000/00121011/00012121/00001110',
  bank:'0000110000/0011221100/1122222211/1111111111/0133113310/0133113310/0133113310/1111111111/2222222222',
  bag:'00011000/00100100/01111110/13333331/13311331/13111131/13311331/13333331/01111110',
  car:'000111111000/001222222100/001333333100/011333333110/122222222221/111233332111/122222222221/011000000110',
  race:'1111000111/1111000111/1000111000/1000111000/1111000111/1111000111/1000000000/1000000000',
  home:'0000110000/0001221000/0012222100/0122222210/1222222221/0122332210/0123333210/0123333210/0111111110',
  radio:'0000000010/0000011100/0011100000/1111111111/1222222221/1333221121/1313213311/1333221121/1111111111',
  star:'0000110000/0000110000/0001221000/1112222111/0122222210/0012222100/0012222100/0122002210/0100000010',
  save:'111111110/133311331/133311331/133333331/122222221/121111121/123333321/123333321/111111111',
  gear:'00011000/01011010/01111110/11133111/11133111/01111110/01011010/00011000',
  shop:'0111111110/1223322331/1223322331/0110011001/0133333310/0133333310/0133113310/0111111110',
  phone:'00111000/01111100/01333100/01333100/01111100/01212100/01111100/00111000',
  fists:'0011111000/0121212100/1121212110/1222222210/0111222210/1222222210/0122222100/0011111000',
  pistol:'001000000010/011111111111/122222222221/011133111110/012111000000/122100000000/111100000000',
  smg:'0000010000000000/0000010110000100/0011111111111100/1112222222222111/1011111111111100/1000121001121000/0000111000111000/0000000000111000',
  silver:'00000111100000000000/00000011000000000000/01111111111111111111/11222222211111110000/11200110110000000000/11000000000000000000',
  shotgun:'000000000000000100/000001111111111111/000112223333333331/011222111112222110/122211000011111000/111100000000000000',
  food:'00111100/01222210/12222221/11111111/02222220/13333331/01111110',
  boat:'000010000/000110000/001210000/012210000/111110000/000010000/122222221/011111110',
  fish:'00000110000/10011111110/11122223321/11222221221/11122222210/10011111100/00001100000',
  parcel:'00111100/11211211/12211221/12211221/12222221/12222221/11111111'
}
const sprites=Object.fromEntries(Object.entries(symbols).map(([k,v])=>[k,v.split('/')]))
export function glyph(c,id,x,y,sz,base=cream,fill=mint,dark=ink,edge=false){
  const pixels=sprites[id]||sprites.star
  const unit=sz/Math.max(pixels.length,pixels[0].length)
  const left=Math.round(x-pixels[0].length*unit/2),top=Math.round(y-pixels.length*unit/2)
  for(let pass=edge?1:0;pass>=0;pass--)
    for(let j=0;j<pixels.length;j++)for(let i=0;i<pixels[j].length;i++){
      const v=pixels[j][i]
      if(v==='0')continue
      c.fillStyle=pass?ink:v==='1'?base:v==='2'?fill:dark
      const r=pass?Math.ceil(unit*.63):0
      c.fillRect(left+Math.round(i*unit)-r,top+Math.round(j*unit)-r,Math.ceil(unit)+r*2,Math.ceil(unit)+r*2)
    }
}
export const panelDark='#1c1633',violet='#33224f',ash='#b7aecb',blue='#83bcff'
export function slab(c,x,y,w,h,bg=panelDark,d=6){
  paint(c,bg,x+d,y,w-d*2,h);paint(c,bg,x,y+d,d,h-d*2);paint(c,bg,x+w-d,y+d,d,h-d*2)
}
export function trim(c,x,y,w,h,accent=magenta){
  slab(c,x+6,y+8,w,h,ink,7)
  slab(c,x+4,y+6,w,h,accent,7)
  slab(c,x-3,y-3,w+6,h+6,ink,8)
  slab(c,x,y,w,h,cream,6)
  slab(c,x+3,y+3,w-6,h-6,panelDark,5)
}
export function keyBox(c,k,x,y,tint=cream,sz=16){
  const w=Math.max(28,k.length*sz*.69+13)
  paint(c,ink,x-2,y-15,w+4,32);paint(c,'#967696',x,y-11,w,25);paint(c,tint,x,y-13,w,23)
  label(c,k,x+w/2,y-1,sz,ink,'center',950)
  return w
}
export function wrap(c,text,x,y,w,size=19,fill=cream,lines=3,weight=700){
  if(!text)return 0
  c.save()
  c.font=weight+' '+size+'px "Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif'
  const list=[]
  let line=''
  for(const part of String(text).split(' ')){
    const s=(line?line+' ':'')+part
    if(line&&c.measureText(s).width>w){list.push(line);line=part}else line=s
  }
  if(line)list.push(line)
  c.restore()
  for(let i=0;i<Math.min(lines,list.length);i++)label(c,list[i]+(i===lines-1&&list.length>lines?'…':''),x,y+i*size*1.46,size,fill,'left',weight)
  return Math.min(lines,list.length)
}
export function tight(c,text,x,y,w,size=19,fill=cream,align='left',weight=800,outline=0){
  if(!text)return
  c.save()
  c.font=weight+' '+size+'px "Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif'
  const k=Math.min(1,w/Math.max(1,c.measureText(text).width))
  c.translate(x,y);c.scale(k,1);label(c,text,0,0,size,fill,align,weight,outline)
  c.restore()
}
export function stripes(c,x,y,w,n=4){
  for(let i=0;i<n;i++){
    const left=x+i*12
    polygon(c,[magenta,'#ff8480',gold,mint][i%4],[[left,y+w],[left+7,y+w],[left+15,y],[left+8,y]])
  }
}
export function vinyl(c,x,y,t,size=34){
  c.save();c.translate(x,y);c.rotate(t*1.5)
  for(const [k,fill] of [[1,ink],[.88,violet],[.79,ink],[.68,panelDark],[.49,magenta],[.28,gold],[.09,ink]]){
    c.fillStyle=fill;c.beginPath();c.arc(0,0,size*k,0,2*Math.PI);c.fill()
  }
  for(const a of [0,Math.PI]){
    c.strokeStyle='#9981bc';c.lineWidth=2;c.beginPath();c.arc(0,0,size*.83,a,a+.44);c.stroke()
  }
  c.restore()
}
export const keyed=(c,k,x,y,tint=cream)=>letters(c,k,x,y,2.1,tint,{edge:2.4,slant:.13})
