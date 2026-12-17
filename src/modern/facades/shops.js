import {face,finish as mat} from './mesh.js'
import {cut,screen,steel,ice,carbon,pink,gold,nickel,silver,black,strut} from './industrial.js'
import {visor,launchWindow,utilityBay,reefMast} from './showcase.js'
import {boutique,bays,displayBay} from './boutiques.js'
import {residenceWindows} from './terrace.js'
import {exhibit} from './displays.js'

const bronze='#74839c'
const lights=['#ff3c5d','#5dc9fc','#16eff1','#ca6cfa','#ff2796','#64db56','#ffed95','#ff705d']
const woods=['#56203f','#212346','#32362e','#381331','#1b1935','#0f2e29','#3b1722','#471129']

export function blade(f,u,y,height,width,name,art,stand=.36){
  const inset=.22
  const mast=name==='AURORA'||name==='CINEMA'
  const tint=name==='AURORA'?ice:gold
  const lo=stand,hi=stand+width,z=(lo+hi)*.5
  for(const h of [.64,height-.81]){
    f.box(u,y+h,.5*stand,.36,.17,stand+.3,bronze,mat.metal)
    f.box(u,y+h-.14,.11,.69,.44,.19,'#432e2d',mat.metal)
  }
  f.box(u,y-.08,z,.38,height+.16,width+.12,black,mat.metal)
  f.box(u,y+.02,hi+.08,.18,height-.04,.035,steel,mat.alloy)
  f.panel(u,y+.09,hi+.103,.051,height-.18,tint,mat.led,2.47)
  for(const dir of [-1,1]){
    const x=u+dir*inset
    const [a,b]=dir===1?[hi,lo]:[lo,hi]
    f.square([x,y,a],[x,y,b],[x,y+height,b],[x,y+height,a],
      '#fff',mast?mat.media:mat.sign,mast?1.861:1.52,mast?art.screen(name.toLowerCase()):art.uv('blade-'+name))
  }
}

export function marquee(f,art,u,name,y,w,h,depth=.32){
  const tint=art.tint(name)
  cut(f,u,y-.082,depth,w+.379,h+.164,depth+.03,.138,nickel)
  f.box(u,y-.045,depth+.073,w+.076,h+.09,.156,carbon,mat.alloy)
  if(name==='REEF')screen(f,art,'reef',u,y,depth+.156,w,h,1.631)
  else f.panel(u,y,depth+.156,w,h,'#fff',mat.sign,1.89,art.uv(name))
  for(const dir of [-1,1])f.panel(u+dir*(w*.5+.113),y+.119,depth+.006,.041,h-.237,tint,mat.led,1.61)
}

function cabinet(f,art,u,y,z,angle,index,size,lit=false){
  const co=Math.cos(angle)*size,si=Math.sin(angle)*size
  const c=lights[index],wood=woods[index]
  const point=(x,b,d)=>[u+x*co+d*si,y+b*size,z+d*co-x*si]
  function trim(x,w,lo,hi,a,b,color,finish=mat.solid,gain=0,texture){
    const left=x-w*.5,right=x+w*.5
    f.square(point(left,lo,a),point(right,lo,a),point(right,hi,b),point(left,hi,b),
      color,finish,gain,texture?art.uv(texture):undefined)
  }
  const path=[
    [0,.27],[.09,.27],[.82,.21],[.92,.42],[1.01,.42],[1.08,.244],
    [1.59,.064],[1.67,.22],[1.72,.275],[1.925,.27],[2.02,-.355],[0,-.355]
  ]
  const w=.414
  for(let i=0;i<path.length-1;i++){
    const [lo,a]=path[i],[hi,b]=path[i+1]
    trim(0,w*2,lo,hi,a,b,i===3||i===4||i===8?wood:i===2?'#635455':'#121022',mat.metal)
    if(i>8)continue
    for(const dir of [1,-1]){
      const x=dir*w
      const middle=point(x,1.05,-.19),top=point(x,hi,b),base=point(x,lo,a)
      if(dir===1)f.square(base,middle,top,top,wood)
      else f.square(base,top,middle,middle,wood)
      if(i<9){
        const bias=i===7?.022:.004
        trim(x,.023,lo,hi,a+bias,b+bias,c,mat.tube,.25)
      }
    }
  }
  trim(0,.764,1.073,1.63,.266,.077,'#09080d')
  trim(0,.62,1.125,1.58,.268,.121,'#fff',lit?mat.brightMonitor:mat.monitor,index,'game'+index)
  trim(0,.743,1.726,1.908,.29,.285,'#fff',lit?mat.brightMonitor:mat.monitor,index*.74,'slot'+index)
  trim(0,.665,.943,.986,.438,.438,c,mat.tube,lit?.734:.24)
  trim(0,.535,.13,.786,.28,.22,wood)
  trim(0,.24,.39,.769,.276,.235,black,mat.metal)
  trim(0,.545,.126,.824,.298,.248,'#fff',mat.cabinet,index*.45,'kick'+index)
}

function door(f,glass,u,w,up,tint,publicPlace){
  const h=Math.min(3.18,up-.18),k=w*.5
  f.box(u,.125,-.096,w+.31,h+.24,.25,black,mat.metal)
  for(const i of [-1,1]){
    const x=u+i*k*.5
    f.panel(x,.28,.036,k-.08,h-.34,'#436179',mat.steel)
    f.panel(x,.43,.048,k-.22,h-.67,'#a3c1dd',mat.window,i*.031+.45,[0,0,0,0])
    f.box(u+k*i,.164,.062,.096,h+.07,.135,bronze,mat.metal)
    f.box(u+i*.128,.97,.153,.043,.71,.054,silver,mat.steel)
    for(const y of [1.02,1.635])f.box(u+i*.128,y,.117,.04,.03,.075,bronze,mat.metal)
  }
  f.box(u,h+.074,.064,w+.31,.123,.14,nickel,mat.shield)
  f.box(u,.118,.14,w+.29,.046,.49,bronze,mat.metal)
  f.box(u,.164,.057,.052,h-.063,.108,black,mat.metal)
  if(publicPlace){
    for(let i of [-1,1]){
      const x=u+(k+.085)*i
      cut(f,x,.144,.282,.306,h-.106,.296,.073,nickel)
      f.panel(x,.407,.286,.123,h-.739,carbon,mat.radiator)
      f.panel(x,.489,.294,.044,h-.916,tint,mat.led,2.415)
      for(let j=0;j<4;j++)f.panel(u+i*(k-.177),.504+.079*j,.074,.098,.022,tint,mat.tube,1.786)
      f.panel(u+i*.037,.372,.092,.013,h-.584,ice,mat.tube,.824)
      strut(f,[u+i*.197,h-.487,.073],[u+i*.391,h-.286,.074],.038,0,tint,mat.tube,2.028)
    }
    f.box(u,.127,.77,w,.014,.82,black,mat.fret)
    f.tile(u,.151,.893,w-.081,.053,tint,mat.led,1.549)
    f.panel(u,h+.081,.152,w+.05,.029,tint,mat.tube,2.48)
    for(const i of [-1,1]){
      f.box(u+(k+.25)*i,1.78,.092,.12,.72,.19,black,mat.metal)
      f.panel(u+(k+.25)*i,1.87,.191,.08,.51,'#ffe5a8',mat.tube,1.95)
    }
    if(glass)glass.panel(u,.34,.067,w-.12,h-.51,'#d6c5ad',mat.polish,.4)
  }
}

function frontTrim(d,art,sh,u,height,length,width){
  const tint=sh.color
  const h=height+.183
  for(const sign of [-1,1]){
    const start=u+sign*(width*.5+.481)
    const edge=sign*(length*.5-.355)
    const w=Math.abs(edge-start)
    if(w<1.372)continue
    const x=(edge+start)*.5
    cut(d,x,h,.363,w,1.044,.354,.121,nickel)
    d.panel(x,h+.125,.368,w-.177,.787,carbon,mat.radiator)
    const n=Math.min(7,Math.floor(w/.459))
    const a=start+sign*.43
    for(let i=0;i<n;i++){
      const x=a+sign*.324*i
      strut(d,[x,h+.244,.373],[x+sign*.267,h+.767,.376],.097,0,tint,mat.led,1.772-i*.129)
    }
    if(w>5.84)screen(d,art,'tag'+(sign===1?3:5),edge-sign*1.74,h+.233,.384,2.71,.542,.612,mat.decal)
    d.box(edge,.143,.094,.462,height-.098,.243,nickel,mat.shield)
    d.panel(edge,.234,.222,.09,height-.517,tint,mat.led,2.211)
  }
  const left=u-1.49
  cut(d,left,1.447,.361,.313,.577,.119,.042,carbon,mat.alloy)
  d.panel(left,1.577,.367,.242,.358,'#f0fdfe',mat.monitor,1.207,art.uv('game0'))
  d.panel(left,1.517,.369,.132,.026,ice,mat.tube,2.977)
}

function arcadeDisplay(f,g,art,u,width,height,lit=false){
  const count=Math.max(1,Math.floor((width-.18)/1.367))
  const step=(width-.42)/count
  const stage=.224
  f.tile(u,stage,-1.65,width,3.31,carbon,mat.alloy)
  f.panel(u,stage,-2.67,width,height-stage,'#9e82ac',mat.panel,.4,art.uv('shop3'))
  for(const side of [-1,1]){
    const x=u+side*(width*.5-.044)
    f.box(x,.109,-1.56,.083,height-.11,3.06,carbon,mat.radiator)
  }
  for(let i=0;i<count;i++){
    const x=u+(i+.5-count*.5)*step
    const angle=Math.cos(i*2.29)*.171
    const y=stage+.246
    const index=[1,2,5,7,0,4,3,6][i%8]
    const size=1.26*(1+Math.sin(i*3.91)*.052)
    const key=(i%5===3||i%5===4)?ice:pink
    if(lit&&i%5===3){
      cut(f,x,.245,-.643,step*.958,3.511,.56,.167,carbon,mat.shield)
      screen(f,art,'ad'+(i%3),x,.594,-.634,step*.88,2.938,1.644)
    }else{
      cabinet(f,art,x,y,-1.085,angle,index,size,lit)
      f.panel(x,height-.28,-1.06,step*.79,.027,lights[index],mat.tube,1.6)
      f.tile(x,stage+.002,-.82,step*.84,.94,key,mat.tube,.186)
      if(height>3.92){
        f.panel(x,3.47,-1.715,step*.713,.038,lights[(index+1)%8],mat.tube,.621)
        if(i%3===2)f.panel(x,3.616,-1.916,step*.629,.164,'#f5e2ac',mat.sign,.627,art.uv('slot'+(index+3)%8))
      }
    }
    f.box(x+step*.5,.185,-.612,.041,height-.188,.049,key,mat.led,2.584)
  }
  f.box(u,.086,-.034,width,.165,.399,steel,mat.shield)
  f.panel(u,.171,.17,width,.025,pink,mat.led,2.464)
  const sheets=Math.max(1,Math.ceil(width/3.544))
  for(let i=0;i<=sheets;i++){
    const span=width/sheets,x=u+i*span-width*.5
    f.box(x,.135,.037,.135,height-.131,.206,carbon,mat.alloy)
    f.panel(x,.389,.143,.047,height-.901,nickel,mat.alloy)
    if(i<sheets)g.panel(x+.5*span,.231,.005,span-.1,height-.24,'#8fd5fe',mat.arcadeGlass,i%2)
  }
}

function arcadeCorner(f,g,art,lot,base,d){
  const sh=lot.front
  const far=lot.games
  const span=f.length-1.16,end=span*.5
  const up=far?4.65:3.406
  f.box(0,up-.09,-1.47,f.length,(far?base:3.694)-up+.09,2.94,lot.wall,mat.shield)
  f.box(0,.08,-3.27,f.length,up,.28,carbon,mat.shield)
  f.box(0,up-.154,-1.47,f.length,.065,3.03,black,mat.alloy)
  for(const side of [-1,1]){
    const x=side*(end+.29)
    f.box(x,.08,-.49,.58,up,1.04,nickel,mat.shield)
    f.box(x,.105,.075,.47,up-.03,.142,carbon,mat.radiator)
    f.box(x,.1,.04,.493,.378,.245,steel,mat.shield)
    const line=x-.132*side
    d.box(line,.413,.163,.062,up-.647,.097,steel,mat.alloy)
    d.panel(line,.457,.214,.027,up-.941,pink,mat.led,2.314)
    for(let i=0;i<5;i++)d.panel(x+.066*side,.724+i*.116,.157,.164,.049,i%2?gold:carbon,mat.alloy)
  }
  if(far){
    const doorU=8.51
    const center=(doorU-1.24-end)*.5
    const width=doorU-1.24+end
    arcadeDisplay(f,g,art,center,width,up,true)
    f.box(doorU,.103,-.34,2.64,up,.65,nickel,mat.shield)
    door(f,g,doorU,2.11,up,pink,false)
    screen(d,art,'tag4',doorU,3.457,.075,2.091,.521,1.635)
    f.box(end-.45,.077,-.075,1.82,up,.25,nickel,mat.shield)
    cut(f,end-.634,.332,.18,1.109,3.582,.178,.092,carbon,mat.radiator)
    screen(f,art,'ad0',end-.634,1.314,.191,1.024,2.114,1.31)
    visor(f,d,0,span+.26,up-.091,1.394,pink)
    const u=2.85,z=1.394
    cut(f,u,4.241,z,8.961,2.172,1.478,.386,carbon)
    cut(d,u,4.317,z+.069,8.699,2.041,.085,.309,silver,mat.alloy)
    cut(d,u,4.364,z+.107,8.596,1.951,.071,.266,black,mat.alloy)
    screen(f,art,'games',u,4.437,z+.123,7.856,1.831,1.897)
    for(const sign of [1,-1]){
      const x=u+sign*4.148
      d.box(x,4.685,z+.08,.088,1.284,.089,pink,mat.led,3.014)
      cut(f,u+sign*6.699,4.842,.629,4.337,1.351,.66,.316,nickel,mat.radiator)
      for(let i=0;i<6;i++){
        const a=u+sign*(4.981+i*.539)
        d.square([a-.136,5.128,.663],[a+.086,5.128,.663],[a+.37,5.863,.663],[a+.143,5.863,.663],i===0?ice:pink,mat.led,1.991-i*.101)
      }
    }
  }else{
    const storefront=4.297,hinge=end-storefront
    const doorU=sh.u
    const segment=(end+doorU-1.68),left=doorU-1.68-segment*.5
    launchWindow(f,d,g,art,end-storefront*.5,storefront,up)
    utilityBay(f,d,art,(hinge+doorU+1.59)*.5,hinge-doorU-1.59,up)
    f.box(doorU,.1,-.48,3.22,up,1.,nickel,mat.shield)
    door(f,g,doorU,2.53,up,sh.color,true)
    exhibit(f,d,g,left,segment,up,art,sh)
    visor(f,d,end-3.294,6.734,up+.014,1.208,pink)
    visor(f,d,left,segment,up,1.333,ice)
    f.box(doorU,3.348,.48,4.39,.16,1.05,nickel,mat.shield)
    f.box(0,3.421,.036,f.length,.256,.1,carbon,mat.radiator)
    f.box(0,3.655,.039,f.length,.051,.158,silver,mat.alloy)
    reefMast(f,d,art,end)
    marquee(f,art,doorU,'REEF',3.689,4.91,1.221,.457)
    screen(d,art,'tag7',doorU,2.816,.188,1.763,.339,1.412)
    for(const side of [-1,1])f.box(doorU+side*1.795,4.094,-.131,.116,.093,.279,bronze,mat.metal)
  }
}

const retail=['COFFEE','RECORDS','PIZZA','TACOS','CHILL','HOT DOGS','RECORD','PHARMACY','NOVA']
const boardwalk=['SURF CLUB','PALM BAR','CHILL','PIER 96','SUNDOWN','CASCADE','TROPIC']
const offices=['UNION','ECHO','AZURE BAY','CASA']
const paints=[ice,pink,'#fbc169','#4af585','#ff7939','#4d8cff','#ff4c5f']
function genericBrand(lot){
  if(lot.bladeName)return lot.bladeName==='MOVIES'?'CINEMA':lot.bladeName
  let list=lot.tall?offices:lot.district==='ocean'?boardwalk:lot.district==='harbor'?['MARINE','DOCK 07']:retail
  return list[lot.seed%list.length]
}

function shopPanel(f,u,width,height,s,art,fast=false){
  const h=height-.32
  const w=width-.19
  f.panel(u,.241,.027,w,h,'#e5dadf',mat.panel,s*.003,art.uv('shop'+s))
  if(fast)return
  f.box(u,.112,.051,width,.145,.187,'#634f42',mat.metal)
  f.box(u,.216,.073,.063,h,.109,'#1e1920',mat.metal)
  f.box(u,.207,.078,w,.074,.115,'#43383c',mat.metal)
}

function frontage(f,g,art,lot,base,main,important,detailFace,crown=f){
  const sh=lot.front&&main?lot.front:null
  const name=sh?.brand||genericBrand(lot)
  const {wall,trim}=lot
  const {length}=f
  const seed=lot.seed+f.side*17
  const height=Math.min(base-1.43,3.54)
  const u=sh?.u||0
  const publicEntry=!!sh
  const canopy=lot.near&&f.side===2||lot.games&&f.side===1
  const isHome=lot.kind==='home'
  const recessed=boutique(lot)&&main
  const shopWidth=length-.94,span=shopWidth*.5
  const entrance=publicEntry?3.41:main?2.78:0
  const showroom=sh?.id==='arcade'
  const clinic=sh?.id==='clinic'
  const display=lot.tall?2:lot.brick?4:['PIZZA','TACOS','SUNDOWN','CHILL','PIER 96','COFFEE','PALM BAR'].includes(name)?1:seed%7
  const offset=entrance*.5
  const backdrop=trim
  const wallMat=lot.brick?mat.brick:mat.shield
  if(entrance)door(f,g,u,entrance-.61,height,sh?.color||'#ffeaba',publicEntry)
  if(publicEntry&&!isHome&&!['clinic','police','flat','bank'].includes(sh.id)){
    const label=sh.id==='club'?'LIVE':sh.id==='arcade'?'PLAY':'OPEN'
    detailFace.box(u+.693,1.922,.075,.761,.391,.043,'#1b1417',mat.metal)
    detailFace.panel(u+.693,1.941,.101,.725,.351,'#fff',mat.sign,1.33,art.uv('card-'+label))
  }
  if(!isHome){
    for(const dir of [-1,1]){
      const w=span-offset-u*dir
      if(w<.76)continue
      const center=u+dir*(offset+w*.5)
      if(showroom){
        arcadeDisplay(f,g,art,center,w-.081,height)
      }else if(publicEntry){
        exhibit(f,detailFace,g,center,w-.041,height,art,sh)
      }else{
        const count=Math.max(1,Math.round(w/6.31))
        const step=w/count
        for(let i=0;i<count;i++){
          const x=center+step*(i+.5-count*.5)
          if(recessed){
            displayBay(f,detailFace,g,x,step,height,art,name,dir,i,count,seed)
            continue
          }
          const variant=!lot.front&&!canopy&&!lot.near&&!lot.games&&i%2?(display+seed%6+1)%7:display
          shopPanel(f,x,step,height,variant,art,!important)
          if(important){
            const hue=art.tint(name)
            detailFace.box(x+.5*step,.162,.068,.19,height-.121,.191,backdrop,mat.shield)
            detailFace.panel(x,height-.452,.111,step-.43,.04,hue,mat.tube,1.346)
            detailFace.panel(x,.359,.114,step-.38,.039,hue,mat.tube,.996)
            if(!isHome&&(canopy||(main&&(i+seed)%3===0))){
              const z=x+dir*(step*.5-.868)
              cut(detailFace,z,.27,.283,1.271,height-.594,.349,.138,carbon)
              const promo=canopy?(dir===1?1:0):seed%3
              if(canopy||seed%4===1){
                screen(detailFace,art,'ad'+promo,z,.431,.296,1.108,height-.956,1.175)
              }else{
                detailFace.panel(z,.418,.296,1.064,height-.912,nickel,mat.radiator)
                screen(detailFace,art,'tag'+(seed%4),z,1.774,.312,.996,.211,.724,mat.decal)
                detailFace.panel(z+.54,.511,.301,.037,height-1.236,hue,mat.led,1.863)
              }
            }
          }
        }
      }
    }
  }else residenceWindows(f,detailFace,art,lot,u,height,main)
  f.box(0,height-.01,.042,length,.134,.145,trim,mat.shield)
  for(const dir of [-1,1])if(important){
    f.box(dir*(length*.5-.185),.104,.051,.37,height-.026,.116,wall,wallMat)
  }
  if(!important)return
  const width=length-.81
  const cover=canopy||sh?.id==='diner'||(!isHome&&!lot.tall&&!publicEntry&&!lot.bladeName&&seed%4!==0)
  if(cover){
    visor(f,detailFace,0,width,height+.058,1.284,canopy?pink:sh?.color||paints[seed%paints.length],canopy||!!sh)
  }else{
    const l=isHome?4.2:width
    const d=lot.tall?1.449:1.247
    f.box(isHome?u:0,height-.141,d*.5,l,.188,d,trim,mat.shield)
    f.panel(isHome?u:0,height-.069,d+.004,l-.078,.037,sh?.color||'#ffd792',mat.tube,1.58)
  }
  if((main&&!isHome)||publicEntry){
    const h=Math.max(1.025,Math.min(base-height-.094,isHome?1.08:1.423))
    const w=Math.min(length*.61,isHome?(sh?.id==='villa'?5.34:4.47):Math.max(5.31,name.length*.893))
    marquee(f,art,u,clinic?'ST. PALM':name,height+.088,w,h,.425)
    if(publicEntry&&!isHome&&!clinic)frontTrim(detailFace,art,sh,u,height,length,w)
    if(clinic){
      for(const dir of [-1,1]){
        f.box(u+dir*(w*.5+.97),height+.076,.36,1.26,h,.15,'#f0e9d6')
        f.panel(u+dir*(w*.5+.97),height+.22,.442,.28,h-.32,'#fc1221',mat.tube,.86)
        f.panel(u+dir*(w*.5+.97),height+h*.5-.094,.443,.89,.28,'#fc1221',mat.tube,.86)
      }
    }
  }
  if(canopy){
    crown.box(0,height+.215,.087,crown.length,.136,.236,trim,mat.shield)
    crown.box(0,base-.461,.09,crown.length,.105,.225,trim,mat.shield)
    crown.box(0,base-.271,.084,crown.length,.072,.258,trim,mat.shield)
  }
}

export function ground(layers,lot,art,upper){
  const {shell,ornament,glass}=layers
  const {x,z,w,d,base}=lot
  if(lot.near||lot.games){
    const side=lot.near?1:0
    const a=face(shell,lot,side)
    arcadeCorner(a,face(glass,lot,side),art,lot,base,face(ornament,lot,side))
    if(lot.near){
      shell.box(x-1.53,.07,z,w-3.06,3.622,d,lot.wall,mat.shield)
      shell.box(x,3.651,z,w,.046,d,lot.trim,mat.shield)
      shell.box(upper.x,3.695,upper.z,upper.w,base-3.695,upper.d,lot.wall,mat.shield)
    }
    else shell.box(x,.07,z-1.46,w,base-.072,d-2.92,lot.wall,mat.shield)
    for(const s of [0,1,2,3])if(s!==side){
      const wall=face(shell,lot,s)
      if(s%2!==side%2)wall.panel(0,.071,.004,wall.length,(lot.near?3.694:base)-.07,lot.wall,mat.shield)
    }
  }else if(lot.front&&lot.kind!=='home'){
    const {side,face:orientation,u}=lot.front
    const h=Math.min(base-1.43,3.54)
    shell.box(x-side*1.53,.07,z,w-3.06,base-.07,d,lot.wall,mat.shield)
    for(const s of [0,2])face(shell,lot,s).panel(0,.067,.004,w,base-.067,lot.wall,mat.shield)
    const f=face(shell,lot,orientation)
    f.box(0,h-.026,-1.54,d,base-h+.026,3.08,lot.wall,mat.shield)
    f.box(u,.1,-.721,3.46,h-.1,1.46,lot.wall,mat.shield)
    for(const edge of [-1,1])f.box((d*.5-.239)*edge,.1,-1.54,.481,h-.1,3.08,lot.wall,mat.shield)
  }else if(boutique(lot))bays(shell,lot)
  else shell.box(x,.068,z,w,base-.071,d,lot.wall,lot.brick?mat.brick:mat.shield)
  for(const s of [0,1,2,3]){
    if((lot.near&&s===1)||(lot.games&&s===0))continue
    const f=face(shell,lot,s)
    const main=s===(lot.front?.face??lot.main)
    const important=main||s===lot.other||s===lot.main
    if(!important){
      f.panel(0,.174,.022,f.length-.58,.58,'#564841',mat.shield)
      if(lot.kind!=='home'){
        for(const dir of [-1,1]){
          const x=(f.length*.5-3.1)*dir
          f.panel(x,.12,.025,2.925,2.888,'#394052',mat.roller)
          f.box(x,3.017,.237,3.241,.173,.531,nickel,mat.shield)
          f.panel(x,3.054,.508,1.431,.049,lot.seed%3?ice:gold,mat.led,1.377)
        }
      }
      continue
    }
    frontage(f,face(glass,lot,s),art,lot,base,main,important,face(ornament,lot,s),lot.near?face(shell,upper,s):f)
  }
}
