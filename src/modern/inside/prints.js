function caption(c,text,x,y,size,color,width=300){
  c.font='900 '+size+'px Helvetica,Arial,"Apple SD Gothic Neo",sans-serif'
  c.fillStyle=color
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillText(text,x,y,width)
}

function cutaway(c,k,tint){
  c.save()
  c.translate(160,344)
  c.rotate(-Math.PI*.5)
  c.strokeStyle=tint
  c.fillStyle='#081429'
  c.lineJoin='round'
  c.lineWidth=5
  const shape=new Path2D(k?'M-151 21 L-145 -32 L-69 -43 L-41 -84 L62 -86 L95 -43 L142 -30 L151 18 L135 37 L-139 37 Z':
    'M-154 21 L-154 -31 L-91 -33 L-36 -72 L47 -64 L103 -24 L151 -9 L161 21 L113 36 L-119 36 Z')
  c.fill(shape)
  c.stroke(shape)
  c.lineWidth=3.3
  c.stroke(new Path2D(k?'M-64 -44L-36 -75L-4 -76V-44ZM6 -76L58 -75L83 -44H6ZM-9 -39V20M-128 -11H129':
    'M-72 -33L-31 -64L36 -55L75 -30ZM-58 -23L-48 18H55L62 -20Z M-157 -47 H-92 M-133 -46 L-120 -29'))
  for(const d of [-1,1]){
    c.fillStyle='#0c1629';c.strokeStyle=tint
    for(let j=0;j<3;j++){
      c.beginPath();c.arc(d*94,28,35-10*j,0,Math.PI*2)
      c.fill();c.stroke()
    }
    for(let j=0;j<9;j++){
      const a=j*2*Math.PI/9
      c.beginPath();c.moveTo(d*94,28);c.lineTo(d*94+25*Math.cos(a),28+25*Math.sin(a));c.stroke()
    }
  }
  c.restore()
}

function burger(c){
  c.save();c.translate(160,296)
  c.rotate(-.139)
  c.fillStyle='#ff9734'
  c.beginPath();c.arc(0,-30,106,Math.PI,2*Math.PI);c.fill()
  c.fillStyle='#fff195'
  for(let i=0;i<5;i++)for(let j=0;j<2;j++)c.fillRect(-69+i*31+j*7,-87+j*34,12,6)
  for(const [y,w,color] of [[-17,220,'#f95342'],[19,239,'#69dfab'],[51,220,'#f49335'],[86,207,'#ffc854']]){
    c.fillStyle=color;c.beginPath();c.roundRect(-w*.5,y,w,25,10);c.fill()
  }
  c.fillStyle='#ffe249'
  c.beginPath();c.moveTo(-93,44);c.lineTo(94,44);c.lineTo(48,86);c.fill()
  c.restore()
}

export function promo(s,id,dir){
  const food=id==='diner'||id==='store'
  const name=food?'STACK':dir<0?'COMET':'CLASSIC'
  const sign=food?'한입 가득  /  버거':dir<0?'코멧 GT  /  스포츠':'클래식  /  세단'
  const tint=food?'#ffc329':dir<0?'#ff4677':'#54eaff'
  return s.canvas(320,628,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,0,h)
    bg.addColorStop(0,food?'#dc312a':'#0b142a')
    bg.addColorStop(1,food?'#6f1540':'#192e53')
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.fillStyle=tint
    if(!food)for(let i=1;i<16;i++)for(let j=7;j<26;j++)c.fillRect(i*20,j*20,2,2)
    c.fillRect(19,18,w-38,8)
    const place=id==='diner'?'SOLANA':id==='store'?'WAVE   24':'AUTO   BEL'
    caption(c,place,160,65,33,tint)
    caption(c,name,160,125,69,'#fff1d8',266)
    if(food)burger(c)
    else cutaway(c,dir>0,tint)
    caption(c,sign,160,545,25,'#ffffff')
    c.fillStyle=tint
    for(let i=0;i<18;i++)c.fillRect(22+i*16,581,11,19)
  })
}

export function horizon(s,home){
  return s.canvas(720,405,(c,w,h)=>{
    const luxe=home==='villa'
    const bg=c.createLinearGradient(0,0,0,h)
    bg.addColorStop(0,luxe?'#121638':'#412951')
    bg.addColorStop(.72,luxe?'#1e799a':'#e8436f')
    bg.addColorStop(1,luxe?'#44ceff':'#ed8956')
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.fillStyle=luxe?'#ffb255':'#ffe88c'
    c.beginPath();c.arc(463,163,96,0,Math.PI*2);c.fill()
    for(let layer=0;layer<8;layer++){
      const color=layer===0?'#92868e':'#101836'
      for(let line=0;line<2;line++){
        c.beginPath();c.moveTo(0,h)
        for(let x=0;x<w+10;x+=4){
          const y=177+layer*25+Math.sin(x*.016+layer*.527)*42+Math.cos(x*.009+layer*.67)*26+Math.sin(x*.042)*4
          c.lineTo(x,y-.011*line)
        }
        c.lineTo(w,h)
        c.fillStyle=color;c.strokeStyle=luxe?'#6df7ef':'#ffb5a4'
        if(line)c.stroke()
        else c.fill()
      }
    }
    caption(c,luxe?'M  I  D  N  I  G  H  T':'S  U  N  S  E  T',177,72,23,'#fce7c6')
    caption(c,'P O R T    A Z U R E',176,110,15,'#ddfffe')
  })
}
