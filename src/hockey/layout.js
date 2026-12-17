import {half,mid,length,width} from './physics.js'

// Local table coordinates are always horizontal. On an upright phone the
// near (cyan) goal is rotated down. Touch and keyboard use the same transform.
export function layout(w,h){
  const vertical=w<h*.98
  const u=Math.min(w/(vertical?584:1028),h/(vertical?1120:716),1.6)
  const bw=vertical?width:length,bh=vertical?length:width
  const s=Math.min((w-20*u)/(bw+68),(h-158*u)/(bh+68))
  const cx=w/2,cy=h/2+3*u
  const top=cy-(bh/2+31)*s-42*u,bottom=cy+(bh/2+31)*s+38*u
  const dialog=Math.min(w/634,h/528,1.43)
  return {w,h,vertical,u,s,bw,bh,cx,cy,top,bottom,dialog}
}
export function field(x,y,v){
  const X=(x-v.cx)/v.s,Y=(y-v.cy)/v.s
  return v.vertical?{x:half-Y,y:mid+X}:{x:half+X,y:mid+Y}
}
export function screen(x,y,v){
  const X=(x-half)*v.s,Y=(y-mid)*v.s
  return v.vertical?{x:v.cx+Y,y:v.cy-X}:{x:v.cx+X,y:v.cy+Y}
}
export function actionAt(x,y,v,a){
  const {u,vertical,cx,cy,dialog}=v
  if(a.paused||a.phase==='intro'||a.phase==='result'){
    const dx=(x-cx)/dialog,dy=(y-cy)/dialog
    if(Math.abs(dx)>276)return null
    if(dy>141&&dy<221)return dx<-96?'exit':'accept'
    if(a.phase!=='intro'||a.paused)return null
    if(dy>-78&&dy<18)return dx<0?'casual':'expert'
    return null
  }
  const dx=(x-cx)/u
  if(Math.abs(y-v.bottom)<40*u){
    if(dx>(vertical?67:214)&&dx<(vertical?288:497))return 'power'
    if(dx<(vertical?-166:-322)&&dx>(vertical?-289:-505))return 'pause'
  }
  return 'striker'
}
