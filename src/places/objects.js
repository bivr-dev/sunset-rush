import {chalk,ink,night,metal,sun,peach,ice,pink,sand,bark,sign,rect,type} from './studio.js'
import {TAU} from '../world.js'

export const shelfTones=[0xe64c52,0xf78d5e,0xf5b239,0xc3d946,0x19bfd7,0x9553dd,0xfc6fa5,0x3f92ed]
export function tin({post},x,y,z,color,r=.056){
  post(x,y,z,r,.19,color,r,7)
  post(x,y+.19,z,r,.02,chalk,r,7)
  post(x,y+.054,z,r+.005,.066,chalk,r+.005,7)
}
export function bottle({post},x,y,z,color,r=.065){
  post(x,y,z,r,.22,color)
  post(x,y+.22,z,r,.066,color,r*.5)
  post(x,y+.286,z,r*.5,.104,color)
  post(x,y+.06,z,r*1.08,.14,chalk)
  post(x,y+.39,z,r*.5,.028,sun)
}
export function snacks(s,x,y,z){
  const {post,box,beam}=s
  post(x,y,z,.255,.039,metal,.273)
  post(x,y+.039,z,.247,.018,chalk)
  for(const [h,r,v,c] of [[.058,.165,.068,sand],[.126,.162,.051,0x58312e],[.177,.178,.038,0x9dd344],[.215,.161,.03,pink],[.245,.18,.087,sun],[.332,.135,.03,peach]])
    post(x,y+h,z,r,v,c)
  box(x+.36,y,z,.21,.167,.16,pink)
  for(let i=0;i<9;i++)box(x+.29+i%3*.062,y+.167,z-.06+Math.floor(i/3)*.047,.035,.06+s.rnd()*.13,.031,sun)
  post(x-.31,y,z-.22,.083,.284,pink,.125)
  post(x-.31,y+.223,z-.22,.124,.059,chalk)
  beam([x-.31,y+.27,z-.22],[x-.37,y+.45,z-.23],.011,.011,chalk)
}

export function palm(s,{x,z}){
  const {post,beam,geo,rnd}=s
  post(x,.036,z,.3,.51,peach,.41)
  post(x,.074,z,.307,.059,ink,.33)
  post(x,.468,z,.41,.12,chalk,.43)
  post(x,.586,z,.392,.027,bark)
  const shades=[0x0b867f,0x63d38a,0x23b7a5,0xa6d886]
  for(let i=0;i<14;i++){
    const angle=i*TAU/8+i*.035
    const u=Math.cos(angle),v=Math.sin(angle)
    const high=.5+rnd()*.56+(.38*(i%2)),end=.37+rnd()*.29
    const at=(r,y,off=0)=>[x+u*r+v*off,y,z+v*r-u*off]
    const root=at(.08,.61),start=at(end*.25,.68+high*.39)
    beam(root,start,.021,.021,0x0b7967)
    const center=at(end*.57,.78+high)
    const a=at(end*.67,.73+high,.108),b=at(end*.67,.73+high,-.108)
    const tip=at(end,.68+high*(i%2?1.32:.69))
    geo.quad(start,a,tip,center,shades[i%4])
    geo.quad(start,b,tip,center,shades[i%4],.61)
  }
}

export function atm(s,{x,z,w,d}){
  const {box,panel,glow}=s
  box(x,0,z,w,.131,d,ink)
  box(x,.12,z-.12,w-.046,2.12,d-.26,night)
  box(x,.18,z+.21,w-.12,.86,.7,metal)
  box(x,1.04,z+.21,w-.12,.038,.73,ink)
  box(x,2.17,z,w,.345,d-.04,0x267993)
  panel(sign(s,'ATM',ice),x,2.192,z+d/2,w-.026,.3)
  const screen=s.canvas(48,40,c=>{
    rect(c,0,0,48,40,ink)
    rect(c,2,2,44,36,0x22647c)
    rect(c,3,3,42,34,0x237896)
    type(c,'$',24,8,3,ice)
    for(const v of [9,16,23])for(const u of [5,36])rect(c,u,v,7,3,chalk)
    rect(c,9,32,30,2,ice)
  })
  const f=z+d/2-.23
  panel(screen,x,1.16,f,w-.34,.81)
  for(const sd of [-1,1]){
    box(x+sd*(w/2-.073),1.061,f-.035,.091,1.124,.359,0x568fa8)
    for(let i=0;i<4;i++)box(x+sd*(w/2-.13),1.27+i*.17,f+.016,.064,.057,.047,metal)
  }
  for(let u=-1;u<2;u++)for(let j=0;j<3;j++)box(x+u*.106,1.083,z+.436+j*.053,.087,.024,.035,j===2&&u===1?ice:chalk)
  box(x,.73,z+.58,.51,.21,.047,ink)
  box(x,.82,z+.61,.41,.043,.056,ice)
  glow(x,1.58,f+.09,ice,1.74,1)
}

export function rug(s,x,z,w,d,color){
  const mat=s.canvas(112,72,(c,width,height)=>{
    rect(c,0,0,width,height,ink)
    for(const [u,col] of [[2,color],[4,night],[6,color],[8,0x683958],[10,0x8f4863]])
      rect(c,u,u,width-u*2,height-u*2,col)
    for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
      const px=56+12*i,py=36+10*j
      rect(c,px-4,py-1,9,3,i%2?color:bark)
      rect(c,px-1,py-3,3,7,i%2?color:bark)
      rect(c,px-1,py-1,3,3,chalk)
    }
  })
  s.floor(mat,x,.011,z,w,d)
}
