export const aqua='#52f5fb',sky='#6ac6fc',acid='#d2ff69',hot='#ff4263',snow='#f2f9fe',shadow='#07111f',dim='#b1cbd6'
export function copy(c,text,x,y,size,color=snow,align='left',weight=700,max){
  c.font=weight+' '+size+'px Oxanium,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif'
  c.textBaseline='middle'
  c.textAlign=align
  c.fillStyle=color
  if(max)c.fillText(String(text),x,y,max)
  else c.fillText(String(text),x,y)
}
export function stroke(c,color,width,...points){
  c.beginPath()
  c.moveTo(...points[0])
  for(let i=1;i<points.length;i++)c.lineTo(...points[i])
  c.lineWidth=width
  c.strokeStyle=color
  c.stroke()
}
export function path(c,points,fill,outline,width=1){
  c.beginPath()
  for(let i=0;i<points.length;i++)c.lineTo(...points[i])
  c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(outline){c.lineWidth=width;c.strokeStyle=outline;c.stroke()}
}
export function plate(c,x,y,w,h,ink='#071424e3',outline='#95faff55',cut=10){
  path(c,[[x,y+cut],[x+cut,y],[x+w,y],[x+w,y+h-cut],[x+w-cut,y+h],[x,y+h]],ink,outline)
}
export function segment(c,x,y,w,h,color,slant=.32){
  const off=slant*h
  path(c,[[x,y+h],[x+off,y],[x+w+off,y],[x+w,y+h]],color)
}
export function glow(c,color,strength){
  c.shadowColor=color
  c.shadowBlur=strength
}

export function shade(c,x,y,w,h,from,to){
  const grad=c.createLinearGradient(x,y,x+w,y)
  grad.addColorStop(0,from)
  grad.addColorStop(1,to)
  c.fillStyle=grad
  c.fillRect(x,y,w,h)
}

