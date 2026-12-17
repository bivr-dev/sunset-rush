import * as T from 'three'
import {screen,cut,ring,strut,steel,carbon,nickel,ice,gold,silver,pink} from './industrial.js'
import {finish as mat,face} from './mesh.js'

const rail='#2b3042',paper='#dddddf',espresso='#201c2a',cherry='#c92a39',chrome='#adc3cd'
const garments=['#ad4666','#ddae46','#20889c','#7e9cbe','#f6dfda','#815b9a','#f67656','#d6aa98']
const cans=['#a11e13','#9eb14c','#df6831','#a8b8c2','#477495','#fee8af']
const foyer=new Set(['police','clinic','flat','bank'])

function track(d,u,y,v,width,tint){
  d.box(u,y,v,width,.055,.115,rail,mat.metal)
  d.panel(u,y+.013,v+.063,width-.063,.023,tint,mat.tube,1.44)
}

function hanging(d,u,top,height,tint){
  d.box(u,top-height,-1.22,.019,height,.021,espresso,mat.metal)
  d.box(u,top-height,-1.22,.092,.113,.08,chrome,mat.metal)
  const y=top-height,z=-1.22
  for(let k=0;k<8;k++){
    const a=k*Math.PI*.25,b=a+Math.PI*.25
    const p=(a,r,h)=>[u+Math.sin(a)*r,y+h,z+Math.cos(a)*r]
    d.square(p(a,.213,-.202),p(b,.213,-.202),p(b,.047,0),p(a,.047,0),cherry,mat.metal)
  }
  d.box(u,y-.248,z,.223,.113,.181,tint,mat.tube,1.66)
}
function bench(d,x,y,z,w,color){
  d.box(x,y,z,w,.27,.588,rail,mat.metal)
  d.box(x,y+.24,z,w+.07,.142,.656,color)
  d.box(x,y+.383,z-.301,w+.086,.398,.093,color)
}

function fashion(d,art,u,w,h){
  const count=Math.max(4,Math.floor((w-.24)/.745))
  const gap=(w-.69)/count
  d.box(u,2.236,-1.083,w-.512,.045,.086,chrome,mat.polish)
  for(let j=0;j<count;j++){
    const x=u+(j+.5-count*.5)*gap
    const tint=garments[(j+3)%garments.length]
    const g=gap*.453,y=1.979+Math.sin(j*6.8)*.069
    const z=-1.036+.063*Math.cos(j*4.7)
    d.box(x,y+.028,z-.067,.015,2.236-y,.021,chrome,mat.polish)
    const a=.689+(j%3)*.099
    d.square([x-g*.77,y-a,z],[x+g*.77,y-a,z],[x+g*.556,y,z-.047],[x-g*.556,y,z-.047],tint,mat.stucco,j)
    for(const dir of [-1,1]){
      const lo=dir===1?x+g*.568:x-g*1.036,hi=dir===1?x+g*1.036:x-g*.568
      const y0=y-.193-(dir===1?.0:.108),y1=y-.193-(dir===1?.108:.0)
      d.square([lo,y0,z-.017],[hi,y1,z-.017],[hi,y1+.208,z-.034],[lo,y0+.208,z-.034],tint,mat.stucco,j)
    }
    d.box(x,y-.06,z-.019,.128,.037,.023,paper)
    d.panel(x+.098,y-.163,z+.019,.061,.101,'#e2c490')
    d.box(x,.435,-1.161,g*1.49,.264,.59,'#775043')
    d.box(x,.681,-1.161,g*1.56,.072,.61,'#ae926e')
    for(let k=0;k<3;k++)d.box(x,.765+k*.049,-1.138,g*1.194,.05,.43,garments[(j+k)%8])
  }
  for(const end of [-1,1])d.box(u+end*(w*.5-.31),.365,-1.095,.048,1.922,.064,chrome,mat.polish)
  d.panel(u,h-.966,-2.185,2.601,.702,'#fff',mat.sign,.81,art.uv('plate-RACING GEAR'))
}

function market(d,art,u,w,h){
  const count=Math.max(1,Math.floor(w/2.373))
  const width=(w-.305)/count
  for(let i=0;i<count;i++){
    const x=u+width*(i+.5-count*.5)
    d.box(x,.21,-1.433,width-.063,2.225,.92,'#3e4641',mat.metal)
    d.panel(x,.382,-.938,width-.171,1.912,'#fff',mat.panel,1,art.uv('shop0'))
    d.panel(x,2.269,-.906,width-.138,.192,'#50c5be',mat.tube,.624)
    d.panel(x,2.331,-.896,width-.177,.068,'#aeffc9',mat.tube,1.38)
    for(const k of [-1,0,1])d.box(x+k*(width*.472),.301,-.877,.061,1.989,.112,'#899895',mat.metal)
    for(let row=0;row<3;row++){
      const y=.389+row*.331
      d.box(x,y,-.793,width-.131,.034,.29,'#b59c83',mat.metal)
      for(let j=0;j<8;j++){
        const k=x+(j-3.5)*(width*.108)
        d.box(k,y+.041,-.761,.152,.199,.159,cans[(i*3+row+j)%6])
        d.panel(k,y+.113,-.676,.124,.052,'#cebfa7')
      }
    }
  }
}

function restaurant(d,art,u,w,h){
  const seats=Math.max(1,Math.floor(w/3.073))
  const gap=(w-.052)/seats
  for(let i=0;i<seats;i++){
    const x=u+gap*(i+.5-seats*.5)
    bench(d,x,.193,-2.279,gap-.22,cherry)
    hanging(d,x,h-.091,.752+(i%2)*.083,'#ffc579')
    d.box(x,.218,-1.521,.5,.065,.572,rail,mat.metal)
    d.box(x,.241,-1.521,.081,.76,.085,chrome,mat.polish)
    d.box(x,.961,-1.521,1.337,.077,.814,paper,mat.stucco)
    d.box(x,1.039,-1.521,.102,.232,.098,'#9b281b')
    d.box(x+.066,1.043,-1.521,.091,.228,.098,'#eeaa47')
    d.box(x-.292,1.039,-1.468,.187,.148,.143,'#ede3ce')
    for(const dir of [-1,1]){
      bench(d,x+dir*.39,.197,-.72,.561,cherry)
      d.box(x+dir*.39,.513,-.402,.573,.463,.108,cherry)
    }
  }
  d.panel(u,1.533,-2.889,w*.59,1.093,'#fff',mat.sign,.71,art.uv(u>0?'plate-BREAKFAST':'plate-BURGERS'))
  track(d,u,h-.22,-2.665,w-.417,'#fc855c')
}

function sport(d,art,u,w,h){
  const count=Math.floor(w/2.507)
  for(let k=0;k<count;k++){
    const x=u+(k+.5-count*.5)*2.507
    d.box(x,.188,-1.754,2.311,2.163,.46,'#4a5069',mat.fret)
    d.box(x,.188,-1.123,2.344,.672,.81,'#3d3344',mat.shield)
    d.box(x,.852,-1.123,2.404,.071,.842,'#d48948',mat.alloy)
    for(let i=0;i<3;i++){
      const y=1.08+i*.448
      d.box(x,y,-1.477,.91,.116,.128,rail,mat.metal)
      d.box(x-.66,y-.038,-1.451,.483,.133,.115,espresso)
      d.box(x+.644,y+.054,-1.476,.632,.046,.074,rail,mat.metal)
      d.box(x-.083,y-.145,-1.464,.124,.226,.145,espresso)
      d.box(x+.166,y-.108,-1.47,.11,.147,.115,'#5e644b')
      d.panel(x+.725,.382+i*.123,-.677,.761,.076,'#e0a753')
      d.box(x-.75+i*.36,.931,-1.067,.289,.146,.237,'#8e8451')
    }
    track(d,x,2.425,-1.568,2.447,'#ffc581')
  }
}

// Two autonomous banking kiosks flank the door. A radial lock behind the
// eastern glass and a brass price board opposite mark the end of each wing.
function branch(d,x,gap,wing){
  const r=Math.min(1.03,gap*.395)
  const y=1.557
  cut(d,x,.348,-.89,r*2.2,2.504,.472,.187,carbon,mat.fret)
  if(wing<0){
    for(let i=0;i<13;i++){
      const h=.34+.037*i+.26*Math.sin(i*.943)+.158*Math.cos(i*2.086)
      const u=x+(i-6)*r*.138
      const tint=i%5===1?gold:ice
      d.panel(u,.807,-.847,r*.068,h,tint,mat.tube,1.127)
      d.panel(u,.876+h,-.846,r*.087,.047,'#ffefcc',mat.tube,1.249)
      d.panel(u,2.242,-.846,.022,.159,i%3?steel:silver,mat.alloy)
    }
    d.box(x,2.067,-.838,r*1.81,.043,.158,silver,mat.alloy)
    d.panel(x,.679,-.855,r*1.81,.023,ice,mat.led,.867)
    return
  }
  ring(d,x,y,-.723,r,r*.822,.175,steel,mat.alloy,0,24)
  ring(d,x,y,-.749,r*.829,r*.791,0,ice,mat.led,1.743,24)
  ring(d,x,y,-.817,r*.801,0,0,nickel,mat.shield)
  for(let i=0;i<8;i++){
    const point=(k,v=-.631)=>[x+Math.cos(i*Math.PI/4)*r*k,y+Math.sin(i*Math.PI/4)*r*k,v]
    strut(d,point(.227),point(.751),.075,.19,silver)
    strut(d,point(.61,-.625),point(.731,-.625),.024,0,'#fff1bb',mat.tube,1.463)
  }
  ring(d,x,y,-.508,r*.288,0,.217,carbon,mat.shield,0,12)
  ring(d,x,y,-.498,r*.191,r*.098,0,ice,mat.led,1.946,12)
}

function lounge(d,art,u,w,h,kind,tint){
  const count=Math.max(2,Math.floor(w/2.349))
  const gap=w/count
  const medical=kind==='clinic'
  const cash=kind==='bank'
  const residence=kind==='flat'
  for(let i=0;i<count;i++){
    const x=u+gap*(i+.5-count*.5)
    if(cash&&i===(u>0?0:count-1)){
      cut(d,x,.224,-.568,1.336,1.981,.809,.116,nickel)
      cut(d,x,.771,-.451,1.161,1.239,.121,.119,carbon,mat.fret)
      d.panel(x,1.243,-.447,.782,.511,'#13738b',mat.tube,.918)
      for(let j=0;j<3;j++)d.panel(x-.076,1.398+j*.086,-.441,.443-j*.059,.028,'#99f5fc',mat.led,1.026)
      d.box(x,.94,-.411,.791,.049,.103,rail,mat.metal)
      d.panel(x,.962,-.353,.591,.022,ice,mat.led,1.277)
      for(let j=0;j<4;j++)d.panel(x+(j-1.5)*.113,1.064,-.436,.064,.079,paper)
      for(let s of [-1,1])d.panel(x+s*.612,.63,-.556,.041,1.363,ice,mat.led,1.354)
      d.panel(x,2.298,-.835,1.478,.396,'#fff',mat.sign,.991,art.uv('plate-ATM'))
    }else if(cash&&(i===0||i===count-1)){
      branch(d,x,gap,Math.sign(u))
    }else if(i===0||i===count-1){
      const color=medical?'#247171':residence?'#985e4b':'#304360'
      bench(d,x,.224,-1.246,gap*.793,color)
      track(d,x,h-.266,-.573,gap*.783,medical?'#bde9fd':'#ffe6cf')
      d.panel(x,1.548,-2.915,1.721,.921,'#cab092',mat.print,.731,art.uv('room'+(i+2)))
    }else{
      d.box(x,.232,-1.809,gap,.773,.8,residence?'#784236':'#acb5ae',mat.stucco)
      d.box(x,1.012,-1.809,gap+.061,.08,.913,chrome,mat.metal)
      d.box(x,1.101,-1.811,.102,.421,.108,rail,mat.metal)
      d.box(x,1.329,-1.819,.785,.472,.076,'#222735',mat.metal)
      d.panel(x,1.362,-1.765,.688,.369,medical?'#3d769e':'#64577a',mat.tube,.427)
      if(cash){
        d.panel(x,.525,-1.402,gap-.285,.046,ice,mat.led,1.473)
        d.panel(x,.713,-1.402,.381,.063,silver,mat.alloy)
        d.box(x+gap*.467,1.147,-1.154,.062,1.279,.061,nickel,mat.alloy)
        d.panel(x,2.426,-1.137,gap-.145,.042,'#eee5cb',mat.led,1.24)
      }else if(!medical&&!residence){
        for(let j=0;j<6;j++)d.box(x+(j-2.5)*gap/6,1.182,-1.218,.021,1.864,.027,rail,mat.metal)
      }
      track(d,x,h-.186,-.97,gap*.944,tint)
    }
  }
  if(!cash){
    const labels=medical?['FIRST AID','RECEPTION']:residence?['MAILBOXES','CONCIERGE']:['DISPATCH','SECURITY']
    d.panel(u,2.298,-2.687,Math.min(3.27,w*.56),.693,'#fff',mat.sign,.681,art.uv('plate-'+labels[Number(u>0)]))
  }
}

function club(d,art,u,w,h){
  const count=Math.floor(w/.434)
  for(let i=0;i<count;i++){
    const x=u+(i+.5-count*.5)*.434
    const ht=.49+(.51+.485*Math.cos(i*.884))*(h-1.31)
    const tint=['#7970ff','#e440d6','#ff657d','#44c6ff'][Math.floor(i/3)%4]
    d.box(x,.457,-1.076,.138,ht,.128,'#5c3060',mat.metal)
    d.panel(x,.477,-.983,.052,ht-.02,tint,mat.tube,1.634)
  }
  d.panel(u,1.474,-.899,3.76,1.021,'#fff',mat.sign,1.67,art.uv(u>0?'plate-COCKTAILS':'plate-LIVE MUSIC'))
  track(d,u,.414,-.929,w-.285,'#c639eb')
}

export function exhibit(f,d,g,u,w,h,art,store){
  const {id,color}=store
  const office=foyer.has(id)
  const dim=id==='club'||id==='arms'
  const tone=dim?'#24112f':office?'#404a63':'#393b56'
  f.panel(u,.113,-2.938,w,h-.105,tone,mat.shield)
  f.tile(u,.178,-1.494,w,2.978,office?'#7e8495':'#2e2542',mat.alloy)
  for(const dir of [-1,1]){
    const x=u+dir*(w*.5-.053)
    f.box(x,.138,-1.511,.133,h-.122,3.08,tone)
  }
  const strip=id==='club'?pink:id==='store'?ice:id==='arms'||id==='diner'?gold:color
  const rows=Math.max(2,Math.ceil(w/2.48))
  for(let i=0;i<rows;i++){
    const cx=u+(i+.5-rows*.5)*w/rows
    d.box(cx,h-.134,-1.44,w/rows-.211,.087,2.84,nickel,mat.fret)
    d.box(cx,h-.166,-1.06,w/rows-.406,.034,.157,strip,mat.led,1.987)
    d.box(cx,.258,-2.875,w/rows-.298,.061,.062,strip,mat.tube,1.745)
    d.panel(cx,.624,-2.847,.051,h-1.097,strip,mat.tube,.945)
  }
  for(let side of [-1,1]){
    const edge=u+side*(w*.5-.133)
    d.box(edge,.171,-.004,.194,h-.156,.218,nickel,mat.shield)
    d.panel(edge,.352,.112,.039,h-.605,strip,mat.led,1.843)
    d.box(edge,.282,-1.839,.137,h-.468,.417,strip,mat.tube,.612)
  }
  const count=Math.max(2,Math.round(w/(id==='dealer'?4.248:2.731)))
  const width=w/count
  for(let i=0;i<count;i++){
    const x=u+(i+.5-count*.5)*width
    d.box(x-width*.5,.156,.024,.087,h-.16,.156,rail,mat.metal)
    g.panel(x,.22,.038,width-.042,h-.245,'#999ea8',mat.polish,.205+i*.147)
  }
  f.box(u,.106,.004,w,.155,.274,rail,mat.metal)
  f.box(u,.257,.017,w,.061,.218,chrome,mat.polish)
  f.box(u,h-.111,.003,w,.082,.152,rail,mat.metal)
  if(id==='wear')fashion(d,art,u,w,h)
  else if(id==='store')market(d,art,u,w,h)
  else if(id==='arms')sport(d,art,u,w,h)
  else if(id==='diner')restaurant(d,art,u,w,h)
  else if(id==='club')club(d,art,u,w,h)
  else if(office)lounge(d,art,u,w,h,id,color)
  else if(id==='dealer'){
    track(d,u,h-.19,-1.508,w-.246,'#effcff')
    track(d,u,.294,-.403,w-.246,color)
    d.box(u,.187,-1.461,5.93,.097,2.622,'#8392ac',mat.alloy)
    d.box(u,.219,-.139,5.875,.045,.071,u>0?ice:gold,mat.led,2.719)
    for(let dir of [-1,1]){
      const x=u+dir*2.811
      cut(d,x,.22,-2.342,1.079,2.914,.562,.142,carbon)
      d.panel(x,.556,-2.334,.682,2.173,nickel,mat.radiator)
      d.panel(x,.574,-2.315,.089,1.961,u>0?ice:gold,mat.led,2.371)
    }
    d.panel(u,1.842,-2.691,3.97,.902,'#fff',mat.sign,1.438,art.uv(u>0?'plate-COMET':'plate-CLASSIC'))
  }
  if(id!=='diner'&&id!=='dealer'&&id!=='club')track(d,u,h-.205,-.595,w-.381,color)
}

export function showroom(lot,scene){
  const store=lot?.front
  if(!store)return
  const fleet=scene.getObjectByName('Modern road vehicles')
  if(!fleet)return
  const stand=face(null,lot,store.face)
  const group=new T.Group()
  group.name='Auto Bel exhibition vehicles'
  const anchor=new T.Object3D()
  const exhibits=[]
  for(const dir of [-1,1]){
    const kind=dir===1?'comet':'classic'
    const source=fleet.children.find(mesh=>mesh.userData.model===kind)
    if(!source)continue
    const geometry=new T.BufferGeometry()
    geometry.setIndex(source.geometry.index)
    for(const [name,a] of Object.entries(source.geometry.attributes)){
      if(name==='carState'||name==='carWear'){
        const v=new T.InstancedBufferAttribute(new Float32Array(a.itemSize),a.itemSize)
        geometry.setAttribute(name,v)
      }else geometry.setAttribute(name,a)
    }
    const vehicle=new T.InstancedMesh(geometry,source.material,1)
    const u=(store.u+dir*(lot.d*.5-.47+1.705))*.5
    anchor.position.fromArray(stand.origin(u,.297,-1.469))
    anchor.rotation.y=dir===1?.125:Math.PI-.125
    anchor.scale.setScalar(.948)
    anchor.updateMatrix()
    const color=dir===1?0xc21a1b:0x1f7987
    vehicle.setMatrixAt(0,new T.Matrix4())
    vehicle.setColorAt(0,new T.Color(color))
    vehicle.name='Showroom '+kind
    vehicle.receiveShadow=true
    const pedestal=new T.Group()
    pedestal.applyMatrix4(anchor.matrix)
    const detailed=fleet.userData.createDisplayCar?.(kind,color)
    pedestal.add(vehicle)
    if(detailed)pedestal.add(detailed)
    group.add(pedestal)
    exhibits.push({pedestal,detailed,vehicle})
  }
  group.userData.update=(position,low)=>{
    for(const {pedestal,detailed,vehicle} of exhibits){
      const near=!low&&detailed&&position.distanceToSquared(pedestal.position)<18*18
      if(detailed)detailed.visible=!!near
      vehicle.visible=!near
    }
  }
  return group
}
