const alphabet={
  A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',
  F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',
  K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',
  P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
  U:'1111111111110e',V:'111111110a0a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
  0:'0e11111111110e',1:'040c040404040e',2:'1e01010e10101f',3:'1e01010e01011e',4:'1212121f020202',
  5:'1f10101e01011e',6:'0f10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01011e',
  '$':'040f140e051e04','.':'00000000000c0c',':':'00040400040400','-':'0000001f000000',
  '/':'01010204081010','+':'0004041f040400','!':'04040404040004',',':'00000000000408',
  "'":'0c0c0400000000','?':'0e110102040004','%':'18190204081303',' ':'00000000000000'
}
const glyphs=new Map()
export const ink='#180f2e', cream='#fff5d6', mint='#51f6d3', magenta='#ff4383', gold='#ffd451'
export function letters(c,str,x,y,unit,color,opts={}){
  const {align='left',edge=0,slant=0,wide=1,bold=.15,spacing=1.35}=opts
  const text=String(str).toUpperCase()
  const width=(text.length*(5+spacing)-spacing)*unit*wide
  c.save()
  c.translate(Math.round(x-(align==='center'?width/2:align==='right'?width:0)),Math.round(y))
  c.transform(unit*wide,0,-slant*unit,unit,slant*unit*3,0)
  const path=new Path2D()
  let start=0
  for(const letter of text) {
    if(!glyphs.has(letter))glyphs.set(letter,(alphabet[letter]||alphabet[' ']).match(/../g).map(n=>parseInt(n,16)))
    glyphs.get(letter).forEach((bits,row)=>{
      for(let i=0;i<5;i++)if(bits&(16>>i))path.rect(start+i,row,1+bold,1+bold)
    })
    start+=5+spacing
  }
  c.lineJoin='miter'
  if(edge) {
    c.strokeStyle=ink
    c.lineWidth=edge/unit*2
    c.stroke(path)
  }
  c.fillStyle=color
  c.fill(path)
  c.restore()
  return width
}
export function label(c,s,x,y,size,color=cream,align='left',weight=800,outline=0,italic=false) {
  c.save()
  c.textAlign=align
  c.textBaseline='middle'
  c.font=(italic?'italic ':'')+weight+' '+size+'px "Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif'
  if(outline){
    c.lineWidth=outline
    c.lineJoin='round'
    c.strokeStyle=ink
    c.strokeText(s,x,y)
  }
  c.fillStyle=color
  c.fillText(s,x,y)
  const w=c.measureText(s).width
  c.restore()
  return w
}
