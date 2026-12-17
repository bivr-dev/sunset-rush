import {finish as mat} from './mesh.js'
import {
  cut,ramp,ring,turbine,screen,strut,festoon,conduit,
  steel,silver,carbon,black,nickel,shell,red,pink,ice,milk,gold
} from './industrial.js'

function rotated(f,x,y,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  const point=([u,k,v])=>[x+c*u+s*v,y+k,z+c*v-s*u]
  const square=(a,b,c,d,col,finish,seed,uv)=>f.square(point(a),point(b),point(c),point(d),col,finish,seed,uv)
  const panel=(u,k,v,w,h,...args)=>square([u-w*.5,k,v],[u+w*.5,k,v],[u+w*.5,k+h,v],[u-w*.5,k+h,v],...args)
  return {square,panel}
}

// Moulded fibre shell, dark vacuum-deposited visor and pivoting ear cups.
function helmet(f,x,y,z,size,paint,accent){
  const rings=[
    [-.178,.136,.163,.034],[-.144,.167,.21,.031],[-.091,.174,.245,.032],
    [-.066,.172,.209,.016],[.008,.179,.224,.014],[.073,.179,.212,.006],
    [.097,.187,.226,.004],[.124,.174,.196,-.008],[.16,.135,.171,-.017],
    [.188,.094,.103,-.021],[.202,0,0,-.023]
  ]
  const point=(i,j,bias=0)=>{
    const [yn,w,d,v]=rings[i],a=j*Math.PI/10
    return [x+Math.sin(a)*(w+bias)*size,y+size*yn,z+size*(v+Math.cos(a)*(d+bias))]
  }
  for(let i=0;i<rings.length-1;i++)for(let j=-10;j<10;j++){
    const visor=(i===3||i===4)&&j>=-4&&j<4
    const rubber=i===0||i===5||i===2&&j>=-3&&j<3
    const stripe=(Math.abs(j+.5)===2.5||Math.abs(j+.5)===.5)&&i>5
    const col=visor?'#3f668b':rubber?black:stripe?shell:paint
    f.square(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),col,visor?mat.steel:rubber?mat.fret:mat.alloy)
    if(visor&&i===4){
      const a=point(5,j,.0025),b=point(5,j+1,.0025)
      f.square([a[0],a[1]-.009,a[2]],[b[0],b[1]-.009,b[2]],b,a,accent,mat.tube,1.948)
    }
  }
  for(const sign of [-1,1]){
    const side=rotated(f,x+.163*size*sign,y+.024,z,sign*Math.PI*.5)
    ring(side,0,0,.048,.076,.042,.063,carbon,mat.alloy,0,12)
    ring(side,0,0,.052,.059,.051,0,accent,mat.tube,2.48,12)
    ring(side,0,0,.058,.042,0,.017,silver,mat.alloy,0,12)
  }
}

function podium(f,u,y,z,r,levels,n=20){
  function p(k,i){
    const [h,radius]=levels[k],a=i*2*Math.PI/n
    return [u+r*radius*Math.sin(a),y+h,z+r*radius*Math.cos(a)]
  }
  for(let k=0;k<levels.length-1;k++){
    const [,,col,finish=mat.alloy,power]=levels[k]
    for(let i=0;i<n;i++)f.square(p(k,i),p(k,i+1),p(k+1,i+1),p(k+1,i),col,finish,power)
  }
}

function launchPod(f,d,art,u,k){
  const accent=k?pink:ice
  const platform=rotated(f,u,0,-.752,-.481)
  const shellDetail=rotated(d,u,0,-.752,-.481)
  cut(platform,0,.331,.084,1.284,2.534,.412,.196,nickel)
  cut(platform,0,.402,.113,1.192,2.392,.082,.118,black,mat.alloy)
  screen(platform,art,'ad'+(1+k),0,1.026,.124,.962,1.698,k?1.291:1.119)
  platform.panel(0,.435,.129,1.121,.581,carbon,mat.radiator)
  for(const dir of [-1,1]){
    const x=dir*.601
    strut(shellDetail,[x,.615,.134],[x,2.574,.135],.041,.041,accent,mat.led,2.571)
    strut(shellDetail,[x,.618,.131],[x*.737,.416,.135],.042,.034,accent,mat.tube,2.044)
    strut(shellDetail,[x,2.564,.131],[x*.736,2.775,.133],.038,.038,accent,mat.tube,2.391)
    for(let i=0;i<3;i++)cut(shellDetail,dir*.534,1.331+i*.192,.19,.082,.149,.046,.027,steel,mat.alloy)
    cut(shellDetail,x*.704,.42,.308,.128,.523,.182,.049,silver,mat.alloy)
  }
  shellDetail.panel(0,.939,.163,.891,.024,accent,mat.tube,1.691)
  podium(shellDetail,0,.341,.323,.357,[
    [0,.891,nickel],[.055,1.043,accent,mat.tube,1.42],[.076,1.044,nickel,mat.fret],
    [.169,.976,silver],[.194,1.028,accent,mat.tube,2.42],[.218,1.021,carbon],
    [.223,.666,nickel],[.302,.489,carbon],[.303,0]
  ])
  helmet(shellDetail,0,.842,.34,1.147,k?'#e1324a':'#d9f2f9',accent)
  cut(shellDetail,0,2.739,.177,.627,.109,.1,.032,steel,mat.fret)
  for(let i=0;i<4;i++)shellDetail.panel(-.135+i*.09,2.776,.179,.064,.021,accent,mat.tube,1.92)
}

export function launchWindow(f,d,g,art,u,w,h){
  const right=u+w*.5,left=u-w*.5
  f.tile(u,.331,-1.512,w,3.047,steel,mat.alloy)
  f.box(u,.141,-.336,w,.188,.991,carbon,mat.radiator)
  f.box(u,.281,.128,w,.077,.098,silver,mat.alloy)
  f.box(u,.324,.194,w,.016,.022,pink,mat.led,2.971)
  f.box(u,.114,.044,w,.081,.318,steel,mat.shield)
  f.box(u,.141,-2.721,w,h-.224,.375,black,mat.shield)
  for(let i=0;i<9;i++){
    const x=left+.24+i*.484
    d.box(x,.341,-2.156,.45,2.635,.822,i%2?steel:nickel,mat.radiator)
    d.panel(x,2.037,-1.74,.396,.612,'#fff',mat.monitor,i*.731,art.uv('game'+(i%8)))
    d.panel(x,2.724,-1.743,.287,.048,i%2?gold:pink,mat.led,2.462)
  }
  for(let i=0;i<2;i++){
    launchPod(f,d,art,right-(i?.674:2.455),i)
    const x=left+1.057+i*w*.5
    f.tile(x,.332,-1.381,1.625,1.944,i?pink:ice,mat.tube,.237)
    f.box(x,h-.377,-.512,1.81,.097,.344,carbon,mat.shield)
    d.box(x,h-.402,-.5,1.544,.025,.22,i?pink:ice,mat.led,2.6)
  }
  for(const sign of [-1,1]){
    const edge=u+sign*(w*.5-.092)
    f.box(edge,.109,-1.513,.161,h-.109,3.023,black,mat.radiator)
    cut(d,edge,.141,.218,.184,h-.331,.246,.066,nickel)
    d.panel(edge-sign*.063,.366,.222,.026,2.387,sign<0?ice:pink,mat.led,1.772)
    for(const y of [.231,.731,1.143,2.561,2.993]){
      d.box(edge,y,.19,.216,.091,.092,steel,mat.alloy)
      d.panel(edge,y+.019,.238,.029,.03,black,mat.metal)
    }
  }
  const center=u-.261
  f.box(center,.338,.051,.035,h-.338,.094,black,mat.alloy)
  d.panel(center,.431,.1,.009,h-.811,silver,mat.alloy)
  for(let i=0;i<2;i++){
    const start=i===0?left+.135:center+.018,end=i===0?center-.018:right-.123
    g.panel((start+end)*.5,.369,.007,end-start,h-.516,'#bfe8ee',mat.arcadeGlass,i)
  }
}

// Faceted weather hood with a folded leading edge and recessed lights.
export function visor(f,d,u,w,h,depth,accent,heavy=true){
  const front=depth
  const low=h-(heavy?.343:.273)
  const profile=[[h-.067,.014],[h+.117,.013],[h+.117,depth*.289],
    [low+.281,front-.182],[low+.203,front],[low+.051,front],[low,front-.175],[low,front-.266]]
  ramp(f,u,w,profile,carbon,mat.shield,nickel)
  f.panel(u,low+.076,front+.014,w-.056,.104,nickel,mat.alloy)
  f.panel(u,low+.093,front+.022,w-.217,.048,accent,mat.led,3.281)
  f.box(u,low-.016,front-.169,w-.208,.034,.101,accent,mat.tube,2.48)
  const n=Math.max(2,Math.ceil(w/(heavy?1.363:2.814)))
  const span=w/n
  for(let i=0;i<n;i++){
    const x=u+span*(i+.5-n*.5)
    const l=x-span*.5+.063,r=x+span*.5-.063
    d.square([l,low+.291,front-.211],[r,low+.291,front-.211],[r,h+.122,depth*.298],[l,h+.122,depth*.298],
      i%3===2?steel:shell,mat.shield,i*.311)
    if(!heavy)continue
    d.box(x,low-.008,front-.348,span*.764,.038,.196,steel,mat.fret)
    d.box(x,low-.028,front-.324,span*.552,.019,.066,i%3===1?milk:accent,mat.tube,2.278)
    const p=x+span*.5-.103
    ramp(d,p,.102,[[h-.312,.054],[h-.111,.054],[low+.171,front-.092],[low-.071,front-.211],
      [low-.131,front-.457]],nickel,mat.alloy,silver)
    d.box(p,low+.021,front-.021,.173,.203,.123,steel,mat.alloy)
    d.panel(p,low+.087,front+.042,.093,.052,carbon,mat.alloy)
  }
}

export function reefMast(f,d,art,end){
  const x=end-2.707,y=3.763,w=4.609,h=1.298
  cut(f,x,y-.134,.645,w+.332,h+.263,.932,.129,black)
  cut(d,x,y-.102,.711,w+.21,h+.204,.153,.103,steel,mat.alloy)
  cut(d,x,y-.066,.731,w+.135,h+.13,.068,.063,carbon,mat.alloy)
  screen(f,art,'reef',x,y,.747,w,h,1.541)
  f.box(x,y-.133,.67,w-.178,.034,.15,red,mat.led,3.265)
  for(const side of [-1,1]){
    const k=x+side*(w*.5+.183)
    d.box(k,y+.192,.443,.083,.906,.732,nickel,mat.shield)
    d.panel(k,y+.318,.818,.052,.676,red,mat.tube,2.181)
  }
  const right=x+w*.5+.48
  for(let i=0;i<3;i++){
    const y0=5.275+i*.131
    conduit(d,[[x-4.22,y0+.37,.673],[x-3.838,y0+.35,.802],[x-3.583,y0+.029,.817],[x-3.476,y0,.832],
      [right-.592,y0,.846],[right-.178,y0+.261,.857],[right,y0+.56,.827],[right,7.194,.663]],.041,i===1?shell:silver)
  }
  for(let j=0;j<5;j++){
    const p=right-1.035-j*1.214
    d.box(p,5.211,.79,.075,.381,.249,carbon,mat.alloy)
    d.panel(p,5.397,.917,.033,.034,milk,mat.alloy)
  }
  d.box(x+1.021,5.642,.472,2.835,.427,.577,carbon,mat.radiator)
  d.panel(x+1.023,5.707,.769,2.617,.238,'#ffffff',mat.crawl,1)
  d.box(x+1.022,6.044,.814,2.839,.057,.157,nickel,mat.alloy)
  festoon(d,[right-.534,5.77,1.029],[x-1.348,6.146,.958],.417,.026)
  festoon(d,[right-.473,5.73,1.072],[x-1.611,6.158,.982],.547,.021)
}

export function utilityBay(f,d,art,u,w,h,adIndex=0){
  f.box(u,.091,-.393,w,h-.09,.804,nickel,mat.shield)
  const x=u+.112*w,ad=u-.256*w
  cut(d,ad,.394,.116,1.39,2.691,.122,.169,black)
  screen(d,art,'ad'+adIndex,ad,.466,.127,1.241,2.503,1.25)
  cut(d,x,.218,.141,1.807,2.989,.151,.096,nickel)
  cut(d,x,.348,.195,1.626,2.613,.076,.119,black,mat.radiator)
  turbine(d,x,2.024,.289,.627,gold)
  screen(d,art,'tag0',x,.945,.215,1.283,.248,.59,mat.decal)
  for(let i=0;i<4;i++)d.box(x,.395+i*.113,.226,1.396,.078,.089,steel,mat.alloy)
  for(let i=0;i<3;i++){
    const a=u+w*.5-.311-i*.129
    conduit(d,[[a-.182,.144,.31],[a-.182,.389,.359],[a,.597+i*.182,.309],[a,2.474,.295],
      [a-.341,2.871-i*.081,.309],[a-.612,2.894-i*.089,.311]],.041,i===1?shell:steel)
  }
  f.box(u,.09,.09,w,.174,.129,steel,mat.shield)
}

