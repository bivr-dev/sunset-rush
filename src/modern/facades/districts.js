import {face,finish as mat} from './mesh.js'
import {towerCladding,dock} from './blocks.js'
import {cut,screen,carbon,silver,nickel,strut,ice,gold,turbine} from './industrial.js'
import {harborRoof,shedHeight} from './harbor.js'
import {skyTerrace} from './terrace.js'
import {marquee} from './shops.js'

const steel='#6b819e',sash='#182032'
const towerPalettes=[
  ['#a2bfed','#435670','#1f2438','#71ecff'],
  ['#c4bde4','#675061','#482139','#ff6f91'],
  ['#81d6da','#386073','#263856','#37fff8'],
  ['#9fb3ea','#384665','#293878','#ff9577'],
  ['#a3b0cd','#64473c','#42435c','#ffba4e']
]
const cargo=['#9f422d','#367282','#c39c56','#865251','#b7602e','#cdc2ad','#204861']

function crown(batch,body,y,over,h,col,finish=mat.shield,phase){
  batch.box(body.x,y,body.z,body.w+2*over,h,body.d+2*over,col,finish,phase)
}

export function tower(layers,lot,art){
  const {shell:m,ornament:d}=layers
  const {x,z,w,base,h,seed}=lot
  const landmark=lot.kind==='landmark'
  const type=landmark?2:seed%4
  const [glass,stone,paint,neon]=towerPalettes[seed%towerPalettes.length]
  const podium=Math.min(base+3.478*(1+seed%3),h*.375)
  const spire=type===2
  const inset=type===1?.663:type===2?1.386:.457
  const step=type===1||type===2
  const height=Math.min(landmark?27:spire?18:step?9.67:3.93,h*.286)
  const top=h-height
  const body={x,z,w:w-inset*2,d:lot.d-inset*2}
  crown(m,lot,base-.064,.246,.226,stone)
  crown(m,lot,base+.154,0,Math.max(.457,podium-base),glass,mat.curtain,seed*.007)
  for(let side=0;side<4;side++){
    const f=face(m,lot,side)
    const n=5+seed%3
    for(let i=0;i<n;i++){
      const u=(i/(n-1)-.5)*(f.length-.451)
      f.box(u,base,.056,.37,podium-base+.28,.259,stone,mat.shield)
      f.panel(u,base+.146,.19,.064,podium-base-.234,paint,mat.metal)
    }
  }
  crown(m,lot,podium+.107,.396,.417,stone)
  crown(m,lot,podium+.523,.249,.124,paint,mat.metal)
  crown(m,body,podium+.637,0,top-podium-.63,glass,mat.curtain,seed*.00137)
  for(let side=0;side<4;side++){
    const f=face(m,body,side),q=face(d,body,side)
    const n=type===2?5:type===3?4:3
    const width=type===2?.61:.34
    for(let i=0;i<n;i++){
      const u=(i/(n-1)-.5)*(f.length-width)
      if(i===1&&type===0)continue
      f.box(u,podium+.49,.054,width,top-podium-.281,.227,stone,mat.shield)
      if(type===2||type===3)q.panel(u,podium+.49,.174,.082,top-podium-.342,paint,mat.metal)
    }
    if(type!==0)for(let j=podium+4.073;j<top-1.038;j+=6.956){
      q.box(0,j,.061,f.length,.106,.202,paint,mat.metal)
    }
    if(side===lot.main||side===lot.other){
      towerCladding(f,q,lot,art,podium+.668,top-.289,neon)
      const brand=lot.front?.brand||['ECHO','UNION','CASCADE','AZURE BAY'][seed%4]
      const labelWidth=Math.min(f.length*.741,12.41)
      marquee(f,art,0,brand,top-3.796,labelWidth,2.45,.336)
      f.panel(0,top-.407,.186,f.length-.671,.087,neon,mat.tube,1.67)
    }
  }
  crown(m,body,top-.19,.243,.611,stone)
  if(step){
    const levels=spire?3:2
    const stepH=(height-(spire?6.689:1.167))/levels
    for(let j=0;j<levels;j++){
      const y=top+.384+j*stepH
      const scale=1.-(j+1)*.215
      const form={x,z,w:body.w*scale,d:body.d*scale}
      crown(m,form,y,0,stepH-.191,spire?stone:glass,spire?mat.shield:mat.curtain,.33)
      crown(m,form,y+stepH-.21,.23,.212,paint,mat.metal)
      for(const side of [0,1,2,3]){
        const f=face(m,form,side)
        f.panel(0,y+stepH-.514,.041,f.length-.31,.116,neon,mat.tube,.91)
        if(spire)for(let i=-2;i<=2;i++)f.box(i*f.length*.151,y,.071,.201,stepH-.206,.206,stone,mat.shield)
      }
    }
  }else{
    m.box(x,top+.317,z,5.4,2.867,5.45,stone,mat.roller)
    m.box(x,top+3.063,z,5.743,.261,5.791,paint,mat.metal)
  }
  if(spire){
    m.box(x,h-6.42,z,.441,4.14,.441,steel,mat.metal)
    m.box(x,h-2.317,z,.18,2.118,.18,stone,mat.metal)
    m.box(x,h-.21,z,.32,.205,.32,'#ff2605',mat.tube,2.41)
  }
}

function pitched(m,body,y,height,finish,col,trim,end,over){
  const {x,z,w,d}=body
  const x0=x-w*.5-over,x1=x+w*.5+over,z0=z-d*.5-over,z1=z+d*.5+over
  const ridge=y+height
  const a=[x0,y,z1],b=[x1,y,z1],c=[x1,y,z0],e=[x0,y,z0],p=[x0,ridge,z],q=[x1,ridge,z]
  m.quad(a,b,q,p,col,finish)
  m.quad(c,e,p,q,col,finish)
  m.quad(a,p,q,b,steel)
  m.quad(q,p,e,c,steel)
  m.box(x,ridge-.066,z,w+2*over,.113,.213,col,mat.shield)
  for(const s of [1,3]){
    const f=face(m,body,s)
    f.square([-d*.5,y,0],[d*.5,y,0],[0,ridge,0],[0,ridge,0],end,mat.shield)
    for(const dir of [-1,1]){
      const edge=(d*.5+over)*dir
      const b=[edge,y-.154,over],a=[edge,y+.026,over]
      const c=[0,ridge+.026,over],p=[0,ridge-.148,over]
      if(dir===1)f.square(b,a,c,p,trim,mat.shield)
      else f.square(p,c,a,b,trim,mat.shield)
    }
  }
  for(const dir of [-1,1])m.box(x,y-.184,z+dir*(d*.5+over),w+over*2,.205,.136,trim,mat.shield)
}

export function residence(layers,lot,art){
  const {shell:m,ornament:d}=layers
  const {seed,h,w,x,z,wall,trim,base}=lot
  const villa=lot.front?.id==='villa'
  const upper=h>9.7
  const tint=villa?gold:seed%3?ice:'#ffd195'
  const y=h-1.413
  const side=lot.front?.face??lot.main
  const center=lot.front?.u||0
  crown(m,lot,base-.123,.246,.244,trim)
  crown(m,lot,base+.119,-.182,y-base-.131,wall)
  const floors=upper?Math.max(1,Math.floor((y-base)/2.691)):1
  const sh=(y-base-.136)/floors
  for(const s of [0,1,2,3]){
    const f=face(m,lot,s),detail=face(d,lot,s)
    const count=upper?5:4,span=(f.length-.655)/count
    for(let k=0;k<floors;k++){
      const bottom=base+.273+sh*k
      const glassHeight=sh-.497
      for(let i=0;i<count;i++){
        const u=(i+.5-count*.5)*span
        const room=seed+i*3+k*5+s*7
        const lit=villa||room%5===1
        const phase=villa?.437:.083+.087*(room%11)
        const artIndex=villa?[2,9,6,3][i%4]:room%16
        f.panel(u,bottom,-.163,span-.367,glassHeight,'#aecbe7',lit?mat.litRoom:mat.room,phase,art.uv('room'+artIndex))
        detail.panel(u,bottom,-.133,.068,glassHeight,nickel,mat.alloy)
        if(s!==side)continue
        detail.box(u+.46*span,bottom,-.043,.367,glassHeight,.279,trim,mat.radiator)
        detail.panel(u,bottom+glassHeight-.218,-.139,span-.769,.041,tint,mat.tube,1.628)
      }
      if(s===side)f.box(0,bottom-.182,.132,f.length,.187,.692,trim,mat.shield)
    }
  }
  crown(m,lot,y-.181,.66,.39,nickel,mat.shield)
  crown(m,lot,y+.169,.707,.079,tint,mat.tube,1.57)
  crown(m,lot,y+.249,.52,.145,wall,mat.shield)
  crown(m,{x,z,w:w*.781,d:lot.d*.801},y+.39,0,.919,trim,mat.radiator)
  crown(m,{x,z,w:w*.78,d:lot.d*.794},h-.106,0,.107,wall)
  const f=face(m,lot,side),detail=face(d,lot,side)
  const width=villa?7.611:5.563
  cut(f,center,4.166,1.494,width+.647,.527,1.641,.153,nickel)
  f.panel(center,4.297,1.497,width-.17,.092,tint,mat.led,1.896)
  for(const dir of [-1,1]){
    const u=center+dir*(width*.5-.213)
    strut(f,[u,.146,.721],[u+dir*.441,4.267,.921],.368,.274,trim,mat.shield)
    strut(detail,[u+.05,.297,.741],[u+dir*.39,4.14,.943],.047,0,tint,mat.led,1.241)
    const edge=(f.length*.5-.702)*dir
    f.box(edge,.146,.219,.891,y-.146,.674,nickel,mat.shield)
    f.panel(edge,.354,.565,.376,y-.624,carbon,mat.radiator)
    f.panel(edge,.561,.569,.06,y-.967,tint,mat.tube,.938)
    for(let j=0;j<4;j++)detail.box(edge-dir*(.698+j*.244),.218,.212,.098,3.766,.548,trim,mat.alloy)
  }
  if(villa)skyTerrace(f,detail,face(layers.glass,lot,side),base)
  else if(lot.front)screen(detail,art,'tag6',center,4.852,.13,3.02,.638,.786)
}

export function shed(layers,lot,art){
  const {shell:m,ornament:d}=layers
  const {x,z,w,h}=lot
  const body=['#3b4458','#566782','#643f4f'][lot.seed%3]
  const coat=['#284578','#9d4236','#b96943'][lot.seed%3]
  const y=shedHeight(lot)
  m.box(x,.091,z,w,y-.09,lot.d,body,mat.corrugation)
  crown(m,lot,.125,.068,.571,'#343850')
  crown(m,lot,5.429,.145,.268,coat,mat.metal)
  for(const side of [0,1,2,3]){
    const f=face(m,lot,side)
    const detail=face(d,lot,side)
    const n=Math.floor(f.length/6.33)
    const segment=f.length/n
    const front=lot.front?.face===side
    for(let i=0;i<n;i++){
      const u=(i+.5-n*.5)*segment
      f.panel(u,6.04,.048,segment-.632,1.248,'#c3cbd2',mat.window,(i+.18)/n,art.uv('room'+((lot.seed+i+side)%16)))
      for(let j=-1;j<=1;j++)detail.panel(u+j*segment*.215,6.02,.089,.086,1.311,sash,mat.metal)
      if((lot.main===side||lot.other===side||front)&&(!front||Math.abs(lot.front.u-u)>segment*.5+1.921)){
        f.box(u,.153,.137,segment-.808,4.337,.288,sash,mat.metal)
        f.panel(u,.142,.293,segment-.977,4.247,'#414860',mat.shield)
        f.box(u,4.479,.682,segment-.31,.158,1.387,coat,mat.metal)
        f.panel(u,3.081,.303,segment-1.732,.476,'#3e4b4f',mat.polish)
        for(const i of [-1,0,1])detail.panel(u+i*segment*.185,3.061,.32,.105,.538,steel)
        detail.panel(u,4.401,.338,1.382,.09,'#ffd19c',mat.tube,1.28)
        detail.box(u,4.457,1.383,segment-.51,.076,.054,nickel,mat.alloy)
        detail.panel(u,4.47,1.415,segment-.619,.032,front?ice:gold,mat.led,1.47)
        for(const dir of [-1,1]){
          const x=u+dir*(segment*.5-.637)
          detail.box(x,.171,.304,.258,4.062,.302,nickel,mat.shield)
          detail.panel(x,.33,.457,.068,1.293,front?ice:gold,mat.tube,1.63)
          for(let k=0;k<4;k++){
            strut(detail,[x-.108,2.358+k*.323,.463],[x+.108,2.481+k*.323,.461],.118,0,gold,mat.alloy)
          }
        }
        detail.panel(u,.366,.318,segment-1.73,.147,steel,mat.alloy)
        screen(detail,art,'tag'+(i%2?1:2),u,.849,.322,1.72,.361,.75,mat.decal)
      }
    }
    if(front||side===lot.main||side===lot.other)dock(lot,f,detail,art,y)
    else{
      f.panel(0,5.486,.154,f.length-.071,.051,gold,mat.led,.839)
      for(const dir of [-1,1]){
        const a=dir*(f.length*.5-1.293)
        f.box(a,.166,.143,.694,5.112,.374,nickel,mat.shield)
        f.panel(a,.412,.334,.092,3.793,gold,mat.led,1.163)
        detail.panel(a-dir*1.035,.613,.059,1.241,4.297,nickel,mat.radiator)
        detail.panel(a-dir*2.153,.613,.067,.594,4.297,carbon,mat.fret)
      }
      screen(f,art,'tag2',0,3.138,.065,3.341,.702,.953)
    }
    if(front){
      const u=lot.front.u
      cut(f,u,.09,.43,4.887,4.781,.487,.321,nickel)
      cut(f,u,.171,.494,3.328,3.372,.146,.227,carbon)
      f.panel(u,.241,.507,2.567,2.712,'#8ab3e3',mat.window,.486,art.uv('room9'))
      f.box(u,.195,.541,.09,2.774,.113,sash,mat.alloy)
      screen(detail,art,'tag7',u,2.831,.57,1.637,.346,1.21)
      for(const i of [-1,1]){
        const x=u+1.483*i
        detail.box(u+i*.19,1.021,.581,.062,.684,.067,silver,mat.steel)
        detail.box(x,.246,.491,.176,2.979,.278,steel,mat.alloy)
        detail.panel(x,.383,.638,.063,2.447,ice,mat.led,1.9)
        strut(detail,[x+i*.399,.236,.626],[x+i*.802,3.287,.624],.181,.147,steel)
        detail.panel(u+i*3.893,1.146,.054,2.538,3.286,carbon,mat.shield)
        detail.panel(u+i*3.893,1.221,.071,2.384,2.988,nickel,mat.radiator)
        turbine(detail,u+i*3.893,3.051,.328,.926,i<0?gold:ice,false)
        screen(detail,art,'tag'+(i<0?2:1),u+i*3.893,1.462,.101,1.984,.431,.733)
      }
      f.box(u,.124,.349,3.406,.036,.737,steel,mat.alloy)
      f.box(u,.156,.709,3.095,.026,.04,ice,mat.led,1.847)
      marquee(f,art,u,lot.front.brand,3.427,5.733,1.444,.655)
    }else if(side===lot.main){
      marquee(f,art,0,lot.seed%2?'MARINE':'DOCK 07',7.766,7.244,1.613,.306)
    }
  }
  pitched(m,lot,y,2.753,mat.corrugation,coat,steel,body,.297)
  harborRoof(layers,lot,art)
}

export function freight(layers,lot,art,r){
  for(const p of lot.footprint){
    const count=Math.round((p.h-.12)/3.55)
    for(let i=0;i<count;i++){
      const y=.121+i*3.55
      const col=cargo[Math.floor(r()*cargo.length)]
      layers.shell.box(p.x,y,p.z,p.w,3.522,p.d,col,mat.corrugation)
      const tint=(Math.round(p.x+p.z)+i)%2?gold:ice
      for(const k of [0,2]){
        const f=face(layers.shell,p,k),d=face(layers.ornament,p,k)
        f.box(0,y+.021,.035,p.w,.096,.068,col,mat.metal)
        f.box(0,y+3.368,.031,p.w,.116,.084,col,mat.metal)
        if(r()>.41)f.panel(0,y+1.018,.063,4.745,1.441,'#b5cedd',mat.panel,.743,art.uv(r()>.5?'MARINE':'DOCK 07'))
        for(const sign of [-1,1]){
          const edge=sign*(p.w*.5-.162)
          f.panel(edge,y+.101,.083,.246,3.32,nickel,mat.shield)
          f.panel(edge-sign*.591,y+3.192,.056,1.046,.059,tint,mat.led,1.296)
          strut(d,[edge,y+.131,.085],[edge-.512*sign,y+.713,.085],.145,.064,steel,mat.alloy)
        }
        screen(d,art,'tag'+(((i+k)%2)?6:2),-3.919,y+.382,.093,1.839,.381,.747,mat.decal)
      }
      for(const side of [1,3]){
        const f=face(layers.ornament,p,side)
        f.panel(0,y+.127,.063,3.382,3.214,col,mat.metal)
        f.panel(0,y+.13,.073,.048,3.227,sash,mat.metal)
        for(const u of [-1.372,-.235,.235,1.372])f.box(u,y+.138,.092,.061,3.191,.071,'#a6a59d',mat.polish)
        f.box(.278,y+1.341,.113,.78,.063,.084,'#c5b187',mat.metal)
        screen(f,art,'tag2',-.792,y+2.369,.148,.953,.213,.994,mat.decal)
        f.panel(-.751,y+.441,.157,.486,.046,ice,mat.tube,.87)
      }
    }
  }
}

export function lotParking(layers,lot){
  const {x,z,w,d}=lot
  const ground=layers.shell
  ground.top(x,.127,z,w,d,'#2c3140',mat.roof)
  const n=Math.floor((w-1.142)/3.42)
  for(const dir of [-1,1]){
    const row=z+dir*(d*.5-3.67)
    ground.top(x,.134,row+dir*2.672,3.42*n,.107,'#a7c5d8')
    for(let j=0;j<=n;j++){
      const k=x+(j-n*.5)*3.42
      ground.top(k,.133,row,.095,5.35,'#d5cab2')
      if(j<n){
        const stop=row+dir*2.336
        const color=(j+lot.seed)%4?ice:gold
        layers.ornament.box(k+1.712,.132,stop,1.841,.132,.227,steel,mat.shield)
        layers.ornament.top(k+1.712,.267,stop,1.327,.069,color,mat.led,1.632)
        ground.top(k+.172,.137,row-dir*2.238,.171,.517,color,mat.tube,1.24)
      }
    }
  }
}

