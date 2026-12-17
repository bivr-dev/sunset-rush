export const W=480,H=270,TAU=2*Math.PI
export const ink='#100e27',cream='#fff9da',aqua='#7efdfb',gold='#ffbe57',pink='#ff3575'

export function layer(w=W,h=H){
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const c=canvas.getContext('2d')
  c.imageSmoothingEnabled=false

  function box(color,x,y,width=1,height=1){
    c.fillStyle=color
    c.fillRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height))
  }

  function line(color,...points){
    c.fillStyle=color
    let x=Math.round(points[0]),y=Math.round(points[1])
    for(let i=2;i<points.length;i+=2){
      const u=Math.round(points[i]),v=Math.round(points[i+1])
      const dx=Math.abs(u-x),dy=-Math.abs(v-y),sx=u>x?1:-1,sy=v>y?1:-1
      let err=dx+dy
      for(;;){
        c.fillRect(x,y,1,1)
        if(x===u&&y===v)break
        const e=err*2
        if(e>=dy){err+=dy;x+=sx}
        if(e<=dx){err+=dx;y+=sy}
      }
    }
  }

  function poly(color,...points){
    const ys=points.filter((_,i)=>i%2)
    const end=Math.max(...ys)
    for(let y=Math.ceil(Math.min(...ys));y<end;y++){
      const row=[]
      for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
        const a=points[j+1],b=points[i+1]
        if((a>y)!==(b>y))row.push(points[j]+(y-a)*(points[i]-points[j])/(b-a))
      }
      row.sort((a,b)=>a-b)
      for(let i=0;i<row.length;i+=2){
        const x=Math.ceil(row[i]),right=Math.floor(row[i+1])
        if(x<=right)box(color,x,y,right-x+1,1)
      }
    }
    line(color,...points,points[0],points[1])
  }

  function oval(color,x,y,rx,ry=rx){
    c.fillStyle=color
    for(let j=-ry;j<=ry;j++){
      const span=Math.floor(rx*Math.sqrt(1-j*j/(ry*ry)))
      c.fillRect(Math.round(x)-span,Math.round(y)+j,span*2+1,1)
    }
  }

  function ring(color,x,y,r){
    c.fillStyle=color
    let a=r,b=0,err=1-r
    while(a>=b){
      for(const s of [-1,1])for(const t of [-1,1]){
        c.fillRect(x+s*a,y+t*b,1,1)
        c.fillRect(x+s*b,y+t*a,1,1)
      }
      b++
      if(err<0)err+=2*b+1
      else{a--;err+=2*(b-a)+1}
    }
  }

  function glow(color,x,y,rx,ry=rx){
    c.save()
    c.translate(x,y)
    c.scale(rx,ry)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color)
    g.addColorStop(1,color.slice(0,7)+'00')
    c.fillStyle=g
    c.fillRect(-1,-1,2,2)
    c.restore()
  }

  function gradient(top,end,stops){
    const g=c.createLinearGradient(0,top,0,end)
    for(const [stop,color] of stops)g.addColorStop(stop,color)
    return g
  }
  return {canvas,c,box,line,poly,oval,ring,glow,gradient}
}
