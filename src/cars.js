import {
  AdditiveBlending, BufferGeometry, Color, DataTexture, DoubleSide, Float32BufferAttribute, Group,
  LinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, RGBAFormat, Sprite, SpriteMaterial
} from 'three'

const ink = 0x140f24
const rubber = 0x211d32
const glass = 0x251f47
const silver = 0xb6aec7
const white = 0xfff2d8
const sides = [-1, 1]
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const mix = (a, b, t) => a + (b - a) * t
const rgb = (a,b,t) => (Math.round(mix(a>>16,b>>16,t)) << 16)
  + (Math.round(mix((a>>8)&255,(b>>8)&255,t)) << 8)
  + Math.round(mix(a&255,b&255,t))

function finish(base) {
  return {
    shade: rgb(base, 0x210b2b, .72),
    dark: rgb(base, 0x391434, .43),
    mid: rgb(base, 0x481a3a, .18),
    base,
    upper: rgb(base, 0xffb764, .23),
    gleam: rgb(base, 0xffdfac, .54),
    edge: rgb(base, 0xffedd2, .78)
  }
}

const chrome = {
  shade: 0x28223f, dark: 0x4d4164, mid: 0x817493, base: silver,
  upper: 0xf2d2c1, gleam: white, edge: 0xfffbe6
}
const black = finish(rubber)
const ivory = finish(0xffe6be)
const palette = new Map()
function linear(color) {
  if (!palette.has(color)) palette.set(color, new Color(color))
  return palette.get(color)
}

class Panels {
  xyz = []
  colors = []
  indices = []

  vertex(pos, color) {
    this.xyz.push(...pos)
    const c = linear(color)
    this.colors.push(c.r, c.g, c.b)
  }

  quad(a,b,c,d, color, end=color) {
    const i = this.xyz.length/3
    this.vertex(a,color)
    this.vertex(b,color)
    this.vertex(c,end)
    this.vertex(d,end)
    this.indices.push(i,i+1,i+2, i+2,i+3,i)
  }

  face(x,y,z,w,h,color,end=color) {
    const l=x-w/2, r=x+w/2, b=y-h/2, t=y+h/2
    this.quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],color,end)
  }

  side(x,y,z,d,h,color,end=color) {
    const l=z-d/2, r=z+d/2, b=y-h/2, t=y+h/2
    this.quad([x,b,l],[x,b,r],[x,t,r],[x,t,l],color,end)
  }

  top(x,y,z,w,d,color,end=color) {
    const l=x-w/2, r=x+w/2, f=z-d/2, b=z+d/2
    this.quad([l,y,f],[r,y,f],[r,y,b],[l,y,b],color,end)
  }

  box(x,y,z,w,h,d,paint) {
    const p = typeof paint === 'number' ? null : paint
    this.face(x,y,z+d/2,w,h,p ? p.dark : paint, p ? p.mid : paint)
    this.face(x,y,z-d/2,w,h,p ? p.base : paint)
    this.side(x-w/2,y,z,d,h,p ? p.dark : paint)
    this.side(x+w/2,y,z,d,h,p ? p.base : paint)
    this.top(x,y+h/2,z,w,d,p ? p.upper : paint)
    this.top(x,y-h/2,z,w,d,p ? p.shade : paint)
  }

  geometry() {
    const g = new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(this.xyz,3))
    g.setAttribute('color',new Float32BufferAttribute(this.colors,3))
    g.setIndex(this.indices)
    g.computeBoundingSphere()
    return g
  }
}

const letters = {
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[15,16,16,16,16,16,15],
  E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16], H:[17,17,17,31,17,17,17],
  I:[31,4,4,4,4,4,31], L:[16,16,16,16,16,16,31], O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16], R:[30,17,17,30,20,18,17], S:[15,16,16,14,1,1,30],
  T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14], X:[17,17,10,4,10,17,17],
  '9':[14,17,17,15,1,1,14], '6':[14,16,16,30,17,17,14]
}

function type(label, width, height, put) {
  const dx = width / (label.length*6 - 1), dy = height/7
  for (const [i,letter] of [...label].entries()) {
    for (const [j,mask] of letters[letter].entries()) {
      for (let k=0; k<5;) {
        if (!(mask & (16>>k))) { k++; continue }
        const start = k
        do k++; while (k<5 && (mask & (16>>k)))
        const x = (i*6+(start+k)/2)*dx - width/2
        put(x, (3-j)*dy, (k-start+.14)*dx, dy*1.06)
      }
    }
  }
}

function plate(m,y,z,label) {
  m.box(0,y,z,.49,.196,.022,ink)
  m.face(0,y,z+.013,.448,.165,white)
  m.face(0,y+.068,z+.015,.441,.019,0xff7770)
  m.face(0,y-.07,z+.015,.441,.015,0x4cc2d9)
  type(label,.354,.098,(x,dy,w,h) => m.face(x,y+dy,z+.018,w,h,0x241937))
  for (const s of sides) m.face(.203*s,y+.036,z+.017,.018,.018,0x5c495c)
}

const wheelStyles = {
  solar: {z:1.44, rear:1.565, x:.945, radius:.35, width:.334, spokes:7, rim:.258},
  comet: {z:1.42, rear:1.723, x:.938, radius:.345, width:.338, spokes:5, rim:.243},
  sedan: {z:1.43, x:.883, radius:.342, width:.244, spokes:8, rim:.212},
  classic: {z:1.51, x:.954, radius:.357, width:.252, spokes:10, rim:.21, whitewall:true},
  van: {z:1.43, x:.903, radius:.38, width:.28, spokes:6, rim:.23}
}

function tire({radius:r, width, rim, spokes, whitewall}) {
  const m = new Panels()
  const w=width/2
  const n=16
  function at(i,x,radius) {
    const theta = (i+.5)*Math.PI*2/n
    return [x,Math.cos(theta)*radius,Math.sin(theta)*radius]
  }
  function band(x1,r1,x2,r2,color,to=color) {
    for (let i=0;i<n;++i) {
      m.quad(at(i,x1,r1),at(i+1,x1,r1),at(i+1,x2,r2),at(i,x2,r2),color,to)
    }
  }
  band(-w,0,-w,r-.03,ink)
  band(-w,r-.03,-w+.025,r,rubber)
  band(-w+.025,r,w-.027,r,0x151220,0x29233b)
  for (let i=0;i<n;++i) {
    m.quad(at(i,-w+.026,r+.0008),at(i+.18,-w+.026,r+.0008),
      at(i+.38,w-.028,r+.0008),at(i+.20,w-.028,r+.0008),ink)
  }
  band(w-.027,r,w-.016,r-.009,0x493c59,0x87748b)
  band(w-.016,r-.009,w,r-.034,0x352c46,0x1d1727)
  band(w,r-.034,w,rim+.009,whitewall ? white : rubber)
  band(w,rim+.009,w,rim,ink)
  band(w,rim,w+.003,rim-.018,white,silver)
  band(w+.003,rim-.018,w-.036,rim-.045,chrome.mid,chrome.dark)
  band(w-.036,rim-.045,w-.036,0,ink)
  band(w-.032,rim*.64,w-.032,rim*.31,0x534865)
  for (let i=0;i<spokes;i++) {
    const j=i*n/spokes
    const outer=rim-.033
    m.quad(at(j-.22,w-.012,outer),at(j+.22,w-.012,outer),
      at(j+.82,w+.014,.047),at(j-.26,w+.014,.047),chrome.upper,chrome.base)
    m.quad(at(j+.22,w-.012,outer),at(j+.39,w-.017,outer),
      at(j+1.15,w+.002,.047),at(j+.82,w+.014,.047),chrome.mid)
  }
  band(w+.016,.069,w+.018,.045,chrome.upper)
  band(w+.018,.045,w+.018,0,whitewall ? chrome.mid : ink)
  band(w+.022,.02,w+.022,0,whitewall ? white : 0xffae45)
  return m.geometry()
}

function shadowMap() {
  const w=64, h=128, pixels=new Uint8Array(w*h*4)
  for (let j=0;j<h;j++) for (let i=0;i<w;i++) {
    const x=Math.abs((i+.5)/w-.5), z=Math.abs((j+.5)/h-.5)
    const d=Math.hypot(Math.max(0,x-.296)*.74,Math.max(0,z-.319))
    const contact=Math.hypot((x-.315)*.7,z-.285)
    const a=clamp((.128-d)/.114,0,1)
    pixels.set([255,255,255,Math.round(Math.max(204*a*a*(3-2*a),255*clamp(1.42-11*contact,0,1)))],(i+j*w)*4)
  }
  const map=new DataTexture(pixels,w,h,RGBAFormat)
  map.magFilter=map.minFilter=LinearFilter
  map.needsUpdate=true
  return map
}

const shadowMaterial = new MeshBasicMaterial({
  color:0x0e091f,map:shadowMap(),transparent:true,depthWrite:false
})
const shadowPlane = new PlaneGeometry(3.11,5.91).rotateX(-Math.PI/2)
const lacquer = new MeshBasicMaterial({vertexColors:true,side:DoubleSide})

const cometProfile = [
  [-2.32,.902,.503,.554], [-2.21,1.01,.544,.626], [-1.91,1.058,.713,.75],
  [-1.61,1.076,.773,.803], [-1.24,1.07,.79,.821], [-.93,1.027,.775,.837],
  [.08,1.016,.78,.845], [.83,1.056,.827,.885], [1.21,1.096,.866,.925],
  [1.72,1.096,.889,.954], [2.14,1.069,.894,.961], [2.31,.999,.874,.929]
]

function hull(m,profile,p,wheel) {
  const archR = wheel.radius+.059, axles=[-wheel.z,wheel.rear??wheel.z]
  const cuts = new Set(profile.map(row=>row[0]))
  for (const axle of axles) for (const dz of [-1,-.92,-.7,-.36,0,.36,.7,.92,1]) {
    cuts.add(axle+dz*archR)
  }
  const rings = [...cuts].sort((a,b)=>a-b).map(z=>{
    const i = Math.max(1,profile.findIndex(row=>z<=row[0]))
    const a=profile[i-1], b=profile[i], t=(z-a[0])/(b[0]-a[0])
    const width=mix(a[1],b[1],t)
    const shoulder=mix(a[2],b[2],t)
    const deck=mix(a[3],b[3],t)
    const dz = Math.abs(z-axles[z<0?0:1])
    const lower = wheel.rear ? .185+clamp((z-1.864)*.648,0,.29) : .185
    const arch = dz>archR+.001 ? lower : wheel.radius+Math.sqrt(Math.max(0,archR*archR-dz*dz))
    return {z,width,shoulder,deck,arch,lower}
  })
  const front = rings[0], rear = rings[rings.length-1]
  const floorEnd = wheel.rear??rear.z
  m.box(0,.316,(front.z+floorEnd)/2,1.51,.367,floorEnd-front.z-.08,ink)
  for (const s of sides) {
    const row=(a) => {
      const {z,width:w,shoulder:h,deck,arch:y}=a
      const x=w*s
      return [
        [0,deck,z], [x*.795,deck+.004,z], [x*.913,deck+.017,z],
        [x*.982,h+.015,z],[x,h,z],[x,Math.max(y+.021,h-.068),z],
        [x*.996,y+.047,z],[x,y+.019,z],[x*.997,y,z],
        [x*.688,y,z],[x*.688,a.lower-.023,z]
      ]
    }
    let prev = row(front)
    for (const ring of rings.slice(1)) {
      const next = row(ring)
      const shadowed = s<0
      const seam = (i,color,end=color) => m.quad(prev[i],next[i],next[i+1],prev[i+1],color,end)
      seam(0,p.upper,p.base)
      seam(1,p.base,p.gleam)
      seam(2,p.gleam,p.upper)
      seam(3,p.base,p.mid)
      seam(4,shadowed?p.mid:p.base,shadowed?p.dark:p.mid)
      seam(5,shadowed?p.dark:p.mid,shadowed?p.shade:p.dark)
      seam(6,p.mid,p.dark)
      seam(7,p.shade)
      seam(8,ink)
      seam(9,ink)
      prev=next
    }
    for (const cap of [front,rear]) {
      const edge=row(cap)
      for (let i=0;i<4;i++){
        const [a,b]=[edge[i],edge[i+1]]
        m.quad([a[0],cap.lower,a[2]],[b[0],cap.lower,b[2]],b,a,p.dark,p.mid)
      }
    }
    for (const z of axles) {
      m.side(s*.736,.452,z,archR*2,.49,ink)
    }
  }
}

function cabin(m,p,{front,frontTop,rearTop,rear,split=.28,trim=ink,roof=p,van=false}) {
  function point(a,b,t,u) {
    return [mix(a[2],b[2],t)*u,mix(a[1],b[1],t),mix(a[0],b[0],t)]
  }
  function strip(a,b,t0,t1,u0,u1,color,end=color) {
    m.quad(point(a,b,t0,u0),point(a,b,t0,u1),point(a,b,t1,u1),point(a,b,t1,u0),color,end)
  }
  for (const [a,b] of [[front,frontTop],[rear,rearTop]]) {
    strip(a,b,0,.055,-1,1,trim)
    strip(a,b,.055,.096,-.94,.94,0x161732)
    strip(a,b,.096,.255,-.94,.94,glass,0x3f346b)
    strip(a,b,.255,.51,-.94,.94,0x56477b,0x604881)
    strip(a,b,.51,.59,-.94,.94,0xb16283,0xe78285)
    strip(a,b,.59,.72,-.94,.94,0xf9a67e,0xe1848d)
    strip(a,b,.72,.947,-.94,.94,0xc57495,0x705785)
    strip(a,b,.947,1,-1,1,trim)
    function reflection(t,u) {
      const v=point(a,b,t,u)
      v[1]+=.003
      v[2]+=a===front?-.004:.004
      return v
    }
    for (const [offset,w] of [[-.886,.179],[-.641,.038],[.426,.095]]) {
      const right=offset>0
      const u=t=>offset+(t-.09)*.43
      const band=(t0,t1,c0,c1)=> {
        m.quad(reflection(t0,u(t0)),reflection(t0,u(t0)+w),
          reflection(t1,u(t1)+w),reflection(t1,u(t1)),c0,c1)
      }
      const k=right?.13:.25
      band(.096,.51,rgb(glass,0xffb595,k*.62),rgb(0x604881,0xffb595,k))
      band(.51,.72,rgb(0xb16283,0xffcf9a,k),rgb(0xe1848d,0xffeca2,k*1.7))
      band(.72,.947,rgb(0xc57495,0xffc684,k),rgb(0x705785,0xffb595,k))
    }
    for (const s of sides) {
      strip(a,b,.055,.947,.94*s,.965*s,trim)
      strip(a,b,.055,.947,.965*s,s,s===1?p.gleam:p.mid)
    }
  }
  strip(frontTop,rearTop,0,1,-.91,.91,roof.upper,roof.base)
  for (const s of sides) {
    strip(frontTop,rearTop,0,1,.91*s,.962*s,roof.gleam)
    strip(frontTop,rearTop,0,1,.962*s,s,roof.mid)
    function sideAt(t,u) {
      const p0=point(front,frontTop,t,s), p1=point(rear,rearTop,t,s)
      return [mix(p0[0],p1[0],u),mix(p0[1],p1[1],u),mix(p0[2],p1[2],u)]
    }
    function sidePane(t0,t1,u0,u1,color,end=color) {
      m.quad(sideAt(t0,u0),sideAt(t0,u1),sideAt(t1,u1),sideAt(t1,u0),color,end)
    }
    sidePane(0,.102,0,1,trim)
    sidePane(.9,1,0,1,p.dark,p.base)
    sidePane(.102,.9,0,.038,p.base)
    sidePane(.102,.9,.038,.062,trim)
    sidePane(.102,.9,.873,1,p.mid,p.base)
    sidePane(.102,.9,.856,.873,trim)
    const pillar=(split-front[0])/(rear[0]-front[0])
    sidePane(.102,.9,pillar-.022,pillar+.022,trim)
    for (const [u0,u1] of [[.062,pillar-.022],[pillar+.022,.856]]) {
      if (van && u0>.1) {
        sidePane(.102,.9,u0,u1,p.dark,p.mid)
        continue
      }
      sidePane(.102,.42,u0,u1,ink,glass)
      sidePane(.42,.58,u0,u1,0x3d3961,0x65527d)
      sidePane(.58,.646,u0,u1,s>0 ? 0xf99a85 : 0x9e5e85)
      sidePane(.646,.9,u0,u1,s>0 ? 0xa87194 : 0x76578e,0x504275)
    }
    const a=sideAt(.14,.135)
    m.box(s*.933,a[1],a[2],.267,.063,.112,ink)
    m.box(s*1.105,a[1]+.042,a[2]-.01,.198,.107,.136,p)
    m.face(s*1.105,a[1]+.036,a[2]+.06,.155,.073,glass,silver)
  }
}

function tailpipes(m,centers,y,r,z) {
  for (const x of centers) {
    const at=(i,radius,depth)=>[x+Math.sin(i*Math.PI/4)*radius,y+Math.cos(i*Math.PI/4)*radius,z+depth]
    for(let i=0;i<8;i++) {
      m.quad(at(i,r,-.174),at(i+1,r,-.174),at(i+1,r,.002),at(i,r,.002),i<2||i>5 ? silver : chrome.dark)
      m.quad(at(i,r,.002),at(i+1,r,.002),at(i+1,r*.72,.002),at(i,r*.72,.002),i<4 ? chrome.upper : silver)
      m.quad(at(i,r*.72,.001),at(i+1,r*.72,.001),[x,y,z-.025],[x,y,z-.025],ink)
    }
  }
}

function comet(m,brakes,p) {
  hull(m,cometProfile,p,wheelStyles.comet)
  cabin(m,p,{
    front:[-1.194,.813,.899],frontTop:[-.21,1.331,.732],
    rearTop:[.541,1.328,.752],rear:[1.246,.912,.9],split:.31
  })
  m.box(0,.166,-2.298,1.922,.065,.149,black)
  m.face(0,.372,-2.326,1.791,.158,p.shade)
  m.face(0,.368,-2.33,.944,.145,ink)
  for (let k=0;k<3;k++) m.face(0,.317+k*.046,-2.338,.917,.014,0x44243b)
  m.face(0,.5,-2.326,1.787,.027,p.gleam)
  for (const s of sides) {
    m.face(s*.689,.362,-2.336,.328,.111,ink)
    m.face(s*.724,.369,-2.34,.224,.062,0xffac37,white)
    m.face(s*.563,.364,-2.34,.076,.057,white)
    m.box(s*.701,.678,-2.039,.446,.118,.196,ink)
    m.box(s*.701,.747,-2.045,.452,.042,.231,p)
    m.face(s*.701,.677,-2.14,.358,.079,0xffbc64,0xfffde8)
    m.face(s*.917,.672,-2.14,.036,.077,0xff743b)
    m.top(s*.886,.772,-2.04,.035,.217,p.gleam)
    for (let j=0;j<3;j++) {
      const z=-1.477+j*.063
      m.top(s*.544,.83+j*.003,z,.342,.038,p.dark)
    }
    const outer=1.093*s, inner=1.055*s
    m.box(1.01*s,.188,.117,.127,.107,2.21,p)
    m.side(1.076*s,.19,.117,2.162,.028,p.gleam)
    m.quad([outer,.302,.855],[inner,.321,.083],[inner,.653,-.116],[outer,.745,.855],ink,p.shade)
    for(let i=0;i<4;i++) {
      const y=.362+i*.089, z=.18-i*.054
      m.quad([outer+.009*s,y,.839],[inner+.009*s,y,z],[inner+.009*s,y+.036,z-.034],
        [outer+.009*s,y+.056,.839],p.mid,p.upper)
    }
    m.side(inner,.73,.371,.203,.04,ink)
    m.side(inner+.009*s,.739,.371,.17,.013,silver)
    m.quad([s*1.018,.29,-.779],[s*1.019,.292,-.747],[s*1.041,.772,-.763],[s*1.041,.774,-.792],p.shade)
    m.side(1.078*s,.674,-1.878,.153,.056,0xff9f38)
    m.side(1.089*s,.772,2.017,.178,.067,p.shade)
    m.side(1.09*s,.773,2.017,.142,.037,0xff695e)
    m.quad([s*.75,.934,1.304],[s*.91,.94,1.304],[s*.849,1.303,.608],[s*.743,1.303,.608],p.mid,p.gleam)
  }
  for (let j=0;j<3;j++) {
    const y=1.161-j*.062, z=.879+j*.109
    const w=1.475+j*.025
    m.box(0,y,z,w,.033,.068,ink)
    m.face(0,y+.006,z+.036,w,.014,0x564465)
  }
  for (let j=0;j<8;j++) {
    const t=j/7, z=1.119+t*.802, y=Math.max(.955+t*.036,1.051-t*.36)
    const width=1.478-t*.094
    m.box(0,y,z,width,.061,.115,ink)
    m.face(0,y+.017,z+.059,width,.019,0x57405b)
    m.top(0,y+.033,z,width,.069,0x34273f)
  }
  for (const s of sides) {
    m.box(s*.695,1.026,2.004,.116,.258,.226,p)
    m.box(s*.695,1.026,2.096,.097,.218,.049,ink)
    m.box(s*.964,1.149,2.024,.067,.146,.343,p)
    m.face(s*.964,1.186,2.197,.068,.024,p.gleam)
  }
  m.box(0,1.147,2.016,1.902,.083,.289,p)
  m.face(0,1.177,2.162,1.897,.027,p.gleam)
  m.face(0,1.117,2.162,1.912,.019,p.shade)
  m.face(0,1.146,2.164,.491,.036,0x800f39)
  brakes.face(0,1.146,2.166,.486,.031,0xfff6c9)
  m.top(0,1.19,2.13,1.901,.042,p.gleam)
  m.face(0,.871,2.314,1.97,.101,p.base,p.upper)
  m.face(0,.919,2.317,1.97,.024,p.gleam)
  m.face(0,.69,2.317,1.943,.287,p.shade)
  m.face(0,.69,2.322,1.89,.261,ink)
  for (const s of sides) {
    const x=.632*s
    m.face(x,.684,2.326,.595,.19,0x720f37)
    m.face(x,.682,2.328,.549,.149,0xf52e47,0xff5853)
    m.face(x,.718,2.331,.533,.024,0xffb378)
    m.face(x,.683,2.333,.59,.021,0x8a183f)
    for(let k=0;k<3;k++) m.face(s*(.421+k*.138),.686,2.335,.017,.152,0x991339)
    m.face(s*.876,.713,2.337,.077,.07,0xff7c31,0xffd774)
    m.face(s*.876,.64,2.337,.077,.04,0xffdcb0)
    brakes.face(.573*s,.69,2.34,.446,.14,0xff6744,0xfff7a8)
    brakes.face(.573*s,.68,2.343,.444,.014,0xf64352)
    m.face(s*.283,.689,2.329,.012,.198,chrome.dark)
  }
  plate(m,.689,2.334,'RUSH')
  m.box(0,.494,2.283,1.981,.126,.076,p)
  m.face(0,.54,2.323,1.951,.027,p.upper)
  m.face(0,.448,2.323,1.979,.029,p.shade)
  m.quad([-.703,.206,1.907],[.703,.206,1.907],[.795,.449,2.316],[-.795,.449,2.316],ink)
  m.box(0,.395,2.288,1.392,.179,.103,ink)
  m.box(0,.305,2.203,1.419,.049,.147,black)
  for (let k=-2;k<=2;k++) m.box(k*.131,.385,2.335,.031,.166,.051,black)
  for (const s of sides) {
    m.face(.862*s,.495,2.327,.162,.032,0xff6351)
    m.face(.528*s,.388,2.344,.352,.136,0x2b172a)
    m.quad([.698*s,.476,2.342],[.957*s,.476,2.331],[.897*s,.424,2.331],[.698*s,.405,2.34],p.dark,p.shade)
  }
  tailpipes(m,[-.591,-.451,.451,.591],.399,.067,2.382)
}


const sedanProfile = [
  [-2.315,.894,.731,.817],[-2.146,.983,.796,.857],[-1.55,.997,.844,.897],
  [-1.077,.994,.872,.927],[-.944,.984,.887,.936],[.998,.984,.902,.963],
  [1.515,1.007,.896,.945],[2.158,.991,.899,.937],[2.302,.917,.882,.921]
]

function sedan(m,brakes,paint,kind) {
  const cop=kind==='patrol', cab=kind==='taxi'
  const p = cop ? finish(0x242544) : paint
  const doors=cop ? paint : p
  hull(m,sedanProfile,p,wheelStyles.sedan)
  cabin(m,p,{
    front:[-1.141,.916,.916],frontTop:[-.476,1.486,.762],
    rearTop:[.77,1.488,.76],rear:[1.402,.955,.902],split:.159,roof:doors
  })
  for (const s of sides) {
    m.box(0,.401,s*2.292,1.892,.253,.144,p)
    m.face(0,.43,s*2.368,1.885,.116,ink)
    m.face(0,.478,s*2.373,1.836,.02,chrome.mid)
    m.box(s*.978,.225,0,.068,.082,2.029,black)
    m.side(s*.993,.568,0,1.981,.624,doors.dark,doors.mid)
    m.side(s*.996,.884,.012,1.976,.026,doors.gleam)
    m.side(s*.996,.439,0,1.979,.091,ink)
    m.side(s*.997,.469,0,1.98,.012,silver)
    for (const z of [.124,.867]) {
      m.side(s*.998,.58,z,.016,.606,doors.shade)
      m.side(s*.999,.785,z-.153,.193,.059,doors.shade)
      m.side(s*1.001,.791,z-.153,.152,.031,silver)
    }
    m.side(s*1.006,.7,-1.99,.182,.097,0xff9a26)
    m.side(s*1.002,.75,1.982,.245,.141,0xe23a5e)
    m.face(s*.677,.682,-2.318,.436,.215,ink)
    m.face(s*.667,.691,-2.322,.372,.149,0xffc16b,white)
    m.face(s*.682,.68,-2.327,.019,.156,chrome.dark)
    m.face(s*.86,.677,-2.324,.061,.151,0xff942c)
    m.face(s*.671,.703,2.313,.481,.212,0x721c45)
    m.face(s*.671,.719,2.318,.426,.146,0xfe2941,0xff9173)
    m.face(s*.493,.652,2.322,.092,.068,white)
    m.face(s*.801,.724,2.322,.012,.151,0x761734)
    brakes.face(s*.671,.727,2.326,.428,.113,0xff5e41,0xfffac6)
    if (cab) {
      for (let i=0;i<16;i++)
        m.side(s*1.003,.636+(i%2)*.077,-.914+i*.122,.122,.077,ink)
      m.side(s*1.003,.569,0,1.953,.02,ink)
      m.side(s*1.003,.774,0,1.953,.02,ink)
    }
    if (cop) {
      m.side(s*1.004,.6,0,1.97,.152,0x273462)
      m.side(s*1.005,.508,0,1.97,.023,0xffbd56)
      m.side(s*1.005,.697,0,1.97,.023,0xffbd56)
      type('POLICE',.785,.117,(dx,dy,w,h)=>m.side(s*1.009,.601+dy,.496-dx*s,w,h,white))
      const bx=s*1.01
      m.quad([bx,.781,-.672],[bx,.781,-.308],[bx,.566,-.346],[bx,.566,-.634],white,0xffbf37)
      m.quad([bx,.566,-.634],[bx,.566,-.346],[bx,.472,-.49],[bx,.472,-.49],0xffbf37)
      m.side(s*1.013,.646,-.49,.164,.144,0x35365d)
      m.side(s*1.015,.654,-.49,.082,.071,0xffd657)
      m.box(s*.465,.544,-2.421,.057,.558,.099,black)
      m.box(s*.467,.718,-2.42,.059,.106,.104,chrome)
    }
  }
  m.face(0,.692,-2.318,.871,.229,ink)
  for(let j=0;j<4;j++) m.face(0,.627+j*.049,-2.321,.839,.017,chrome.mid)
  m.face(0,.687,-2.326,.081,.082,p.upper)
  m.face(0,.702,2.31,.802,.216,p.dark)
  m.face(0,.819,2.312,.859,.021,chrome.base)
  plate(m,.698,2.323,cop?'PA96':cab?'TAXI':'COOL')
  tailpipes(m,[-.748],.225,.068,2.363)
  if (cop) {
    m.box(0,.697,-2.43,1.176,.046,.058,chrome)
    m.box(0,.356,-2.43,1.152,.045,.051,black)
    m.box(0,1.53,.129,1.127,.102,.252,black)
    m.box(0,1.57,.129,1.535,.067,.295,black)
    m.box(0,1.673,.129,1.516,.149,.283,chrome)
    m.box(0,1.757,.129,1.514,.029,.294,black)
    for (const s of sides) {
      m.box(s*.448,1.676,.129,.637,.148,.297,s<0?0xcf2348:0x376de5)
      m.box(s*.448,1.715,.129,.631,.027,.301,s<0?0xff706d:0x6af3ff)
      m.box(s*.374,1.671,.129,.021,.162,.306,ink)
    }
    m.box(.644,1.34,1.826,.027,.796,.027,ink)
    m.box(.644,.969,1.826,.086,.072,.086,black)
  }
  if (cab) {
    m.box(0,1.535,.027,.748,.079,.331,black)
    m.box(0,1.676,.027,.682,.219,.276,0xffe273)
    for (const s of sides) type('TAXI',.497,.127,(x,y,w,h)=>m.face(x*s,1.679+y,.027+s*.141,w,h,ink))
    m.box(0,1.795,.027,.686,.026,.283,black)
  }
}

const classicProfile = [
  [-2.44,.977,.651,.783],[-2.27,1.039,.774,.859],[-1.58,1.073,.812,.887],
  [-1.07,1.021,.802,.891],[-.882,1.008,.816,.909],[1.04,1.008,.828,.91],
  [1.49,1.073,.859,.917],[2.247,1.052,.852,.904],[2.422,.986,.863,.895]
]

function roundLamp(m,x,y,z,r,inner,rim) {
  function point(i,radius) {
    return [x+Math.sin(i*Math.PI/5)*radius,y+Math.cos(i*Math.PI/5)*radius,z]
  }
  for (let i=0;i<10;i++) {
    m.quad(point(i,r),point(i+1,r),point(i+1,r*.761),point(i,r*.761),rim)
    m.quad(point(i,r*.761),point(i+1,r*.761),[x,y,z],[x,y,z],inner)
  }
}

function classic(m,brakes,p) {
  hull(m,classicProfile,p,wheelStyles.classic)
  cabin(m,p,{
    front:[-1.051,.875,.972],frontTop:[-.384,1.421,.801],
    rearTop:[.799,1.429,.793],rear:[1.469,.899,.972],split:.084,trim:chrome.mid,roof:ivory
  })
  m.box(0,1.435,.204,1.65,.052,1.224,ivory)
  m.face(0,1.462,.818,1.642,.022,white)
  for (const s of sides) {
    m.box(0,.378,2.41*s,2.023,.16,.172,chrome)
    m.face(0,.414,2.503*s,1.994,.041,white)
    m.face(0,.349,2.505*s,1.999,.035,chrome.dark)
    m.box(.582*s,.382,-2.49,.072,.294,.12,chrome)
    m.box(.768*s,.362,2.488,.071,.264,.089,chrome)
    m.side(1.02*s,.443,.013,1.969,.081,silver,white)
    m.side(1.021*s,.651,.169,.021,.426,p.shade)
    for (const z of [-.009,.812]) m.side(1.024*s,.748,z,.151,.035,silver,white)
    const a=[1.022*s,.59,-.854], b=[1.112*s,.95,2.414]
    m.quad(a,b,[1.108*s,.77,2.4],[1.022*s,.547,-.854],ivory.base,ivory.mid)
    m.quad([1.022*s,.63,-.854],[1.112*s,.99,2.414],b,a,white,silver)
    m.quad([1.094*s,1.119,2.414],[1.094*s,.948,2.414],[1.077*s,.812,1.117],[1.077*s,.877,1.117],p.upper,p.mid)
    m.quad([.919*s,1.12,2.414],[1.094*s,1.12,2.414],[1.077*s,.878,1.117],[.936*s,.895,1.117],white,p.gleam)
    m.quad([.919*s,1.12,2.414],[.919*s,.891,2.414],[.936*s,.887,1.117],[.936*s,.895,1.117],p.base,p.mid)
    m.face(.991*s,.928,2.427,.209,.381,p.dark,p.upper)
    m.face(1.013*s,.912,2.432,.071,.302,0xff5f3e)
    m.face(1.013*s,.948,2.438,.027,.183,0xffaf73)
    roundLamp(m,.616*s,.654,-2.45,.118,white,silver)
    roundLamp(m,.864*s,.654,-2.45,.124,white,silver)
    for (const x of [.46,.679,.888]) {
      roundLamp(m,x*s,.682,2.439,.094,0xf1244a,chrome.upper)
      roundLamp(brakes,x*s,.682,2.443,.067,0xffc38f,0xff7245)
    }
    m.face(.918*s,.494,-2.453,.112,.043,0xffb547)
  }
  m.face(0,.649,-2.455,.976,.272,ink)
  for (let j=-8;j<=8;j++) m.face(j*.055,.649,-2.461,.023,.236,silver,white)
  m.face(0,.65,-2.469,.993,.036,chrome.upper)
  m.face(0,.672,-2.472,.09,.103,p.upper)
  m.face(0,.681,2.428,1.969,.275,p.shade)
  m.face(0,.818,2.432,1.943,.025,chrome.upper)
  m.face(0,.54,2.432,1.925,.031,silver)
  plate(m,.679,2.436,'SURF')
  tailpipes(m,[-.65,.65],.214,.082,2.497)
}

const vanProfile = [
  [-2.31,.919,.796,.932],[-2.151,1.002,.887,1.013],[-1.788,1.034,.986,1.114],
  [1.985,1.034,.987,1.114],[2.293,.965,.964,1.109]
]

function board(m,x,y,paint) {
  function slice(z,w,lift) {
    return {z,w,y:y+lift}
  }
  const profile=[slice(-1.792,.021,.112),slice(-1.588,.161,.034),slice(-1.033,.251,0),
    slice(.628,.248,0),slice(1.113,.179,.008),slice(1.222,.119,.012)]
  for (let i=0;i<profile.length-1;i++) {
    const a=profile[i], b=profile[i+1]
    for (const s of sides) {
      m.quad([x,a.y,a.z],[x+s*a.w,a.y,a.z],[x+s*b.w,b.y,b.z],[x,b.y,b.z],paint.base)
      m.quad([x+s*a.w,a.y,a.z],[x+s*b.w,b.y,b.z],
        [x+s*b.w,b.y-.086,b.z],[x+s*a.w,a.y-.086,a.z],paint.gleam,paint.dark)
      m.quad([x,a.y-.086,a.z],[x+s*a.w,a.y-.086,a.z],[x+s*b.w,b.y-.086,b.z],[x,b.y-.086,b.z],paint.dark)
    }
  }
  m.face(x,y-.032,1.222,.238,.085,paint.mid,paint.upper)
  m.top(x,y+.003,-.211,.073,1.639,white)
  m.quad([x,y,1.049],[x,y,.778],[x,y+.164,.991],[x,y+.187,1.105],ink)
}

function van(m,brakes,p) {
  hull(m,vanProfile,p,wheelStyles.van)
  cabin(m,p,{
    front:[-1.835,1.052,.992],frontTop:[-1.319,2.114,.926],
    rearTop:[2.19,2.114,.926],rear:[2.29,1.077,.976],split:-.248,roof:ivory,van:true
  })
  m.box(0,2.097,.433,1.937,.106,3.543,ivory)
  m.box(0,1.532,.968,2.029,1.031,2.634,p)
  m.face(0,1.582,2.295,1.977,.963,p.dark,p.base)
  m.face(0,.627,2.295,1.941,.836,p.shade,p.dark)
  m.face(0,1.177,2.303,.018,1.733,p.shade)
  m.face(.112,1.014,2.309,.159,.055,silver)
  for (const s of sides) {
    m.box(0,.374,2.31*s,1.959,.169,.156,black)
    m.face(0,.416,2.391*s,1.958,.033,silver)
    m.box(0,2.219,.911*s,1.952,.079,.111,black)
    m.box(.836*s,2.161,-.911,.068,.155,.117,black)
    m.box(.836*s,2.161,.911,.068,.155,.117,black)
    m.side(s*1.037,.934,0,4.244,.093,ivory.base)
    m.side(s*1.037,.849,0,4.234,.043,0xf55465)
    m.side(s*1.035,.574,-.427,.026,.466,p.shade)
    m.side(s*1.017,1.398,-.302,.025,.853,p.shade)
    m.side(s*1.019,1.099,-.467,.147,.043,silver)
    m.side(s*1.017,1.55,.982,2.331,.526,p.shade)
    m.side(s*1.019,1.55,.982,2.258,.454,0x182748,0x653773)
    m.side(s*1.022,1.412,.982,2.258,.035,0xfa7655)
    type('SURF',1.352,.264,(dx,dy,w,h)=>m.side(s*1.026,1.58+dy,.982-dx*s,w,h,white))
    m.face(s*.468,1.588,2.309,.738,.575,ink)
    m.face(s*.468,1.588,2.311,.685,.523,glass,0xb4628a)
    m.face(s*.468,1.64,2.313,.685,.096,0xff9c76,0xdc6d88)
    m.face(s*.884,.778,2.307,.156,.513,ink)
    m.face(s*.884,.773,2.312,.112,.459,0xbd183c,0xff4459)
    m.face(s*.884,.923,2.314,.112,.117,0xffac33)
    m.face(s*.884,.637,2.314,.112,.051,white)
    brakes.face(s*.884,.768,2.318,.109,.147,0xff6c52,0xfff0b2)
    m.face(s*.685,.719,-2.318,.419,.339,ink)
    m.face(s*.676,.761,-2.322,.313,.179,0xffcc7f,white)
    m.face(s*.739,.573,-2.322,.285,.063,0xff9d2c)
  }
  m.face(0,.706,-2.318,.941,.358,ink)
  for(let i=0;i<5;i++) m.face(0,.569+i*.066,-2.324,.944,.019,chrome.mid)
  m.face(0,.715,-2.33,.12,.118,chrome.upper)
  m.face(0,.711,-2.334,.078,.086,p.mid)
  plate(m,.711,2.315,'REEF')
  tailpipes(m,[-.731],.237,.064,2.387)
  board(m,-.321,2.34,finish(0xff623e))
  board(m,.321,2.34,finish(0x39d5db))
}


function radialFalloff() {
  const size=32, pixels=new Uint8Array(size*size*4)
  for (let j=0;j<size;j++) for (let i=0;i<size;i++) {
    const d=Math.hypot(i+.5-size/2,j+.5-size/2)/(size/2)
    const alpha=Math.round(255*Math.pow(Math.max(0,1-d*d),3))
    pixels.set([255,255,255,alpha],4*(i+j*size))
  }
  const texture=new DataTexture(pixels,size,size,RGBAFormat)
  texture.magFilter=texture.minFilter=LinearFilter
  texture.needsUpdate=true
  return texture
}

const halo = radialFalloff()
function glow(color,opacity) {
  return new SpriteMaterial({color,opacity,map:halo,blending:AdditiveBlending,depthWrite:false})
}
const redHalo=glow(0xff235a,.82)
const blueHalo=glow(0x239fff,.84)
const tailHalo=glow(0xff2025,.207)
const brakingHalo=glow(0xff3923,.47)

function lightSprite(parent,material,x,y,z,w,h) {
  const sprite=new Sprite(material)
  sprite.position.set(x,y,z)
  sprite.scale.set(w,h,1)
  parent.add(sprite)
  return sprite
}

function strobe(side) {
  const m=new Panels()
  const red=side<0
  const core=red?0xffeca2:0xebfcff, edge=red?0xff6862:0x54d8ff
  m.box(side*.448,1.671,.129,.645,.136,.312,edge)
  m.box(side*.448,1.683,.129,.489,.083,.317,core)
  m.face(side*.247,.681,-2.337,.259,.099,edge,core)
  m.face(side*.303,.706,2.331,.168,.102,edge,core)
  return m.geometry()
}
const strobes=sides.map(strobe)
function lightbar(body) {
  const pair=strobes.map((lens,i)=>{
    const flash=new Mesh(lens,lacquer)
    const side=sides[i]
    lightSprite(flash,side<0?redHalo:blueHalo,side*.471,1.713,.126,2.065,1.21)
    body.add(flash)
    return flash
  })
  return (time,on)=>{
    const t=(time*2.2)%1
    pair[0].visible=on && t<.45
    pair[1].visible=on && t>=.5 && t<.95
  }
}

// Solar 96. Twin horizontal intakes, wraparound canopy, a six-lens tail lamp
// strip and painted rear fins are carried through to the dealership model.
function solar(m,brakes,p){
  const dark=finish(0x241d39),rose=finish(0xfb3663),ice=0x7effec
  const body=[
    [-2.37,.836,.513,.546],[-2.119,1.016,.648,.681],[-1.67,1.087,.792,.835],
    [-1.403,1.097,.837,.873],[-1.013,1.044,.808,.846],[-.42,1.009,.803,.839],
    [.462,1.026,.828,.87],[1.02,1.084,.866,.938],[1.44,1.119,.892,.966],
    [1.749,1.121,.888,.962],[2.124,1.083,.863,.925],[2.329,1.021,.812,.89]]
  hull(m,body,p,wheelStyles.solar)
  cabin(m,p,{front:[-1.203,.845,.945],frontTop:[-.336,1.315,.72],
    rearTop:[.59,1.331,.733],rear:[1.373,.963,.878],split:.47,roof:dark})
  m.box(0,.226,-2.318,1.89,.088,.241,dark)
  m.face(0,.32,-2.381,1.71,.18,ink)
  m.face(0,.293,-2.39,1.4,.017,ice)
  m.box(0,.526,2.305,2.07,.228,.186,dark)
  m.box(0,.763,2.325,1.965,.204,.082,dark)
  m.face(0,.778,2.37,1.954,.024,0xc51645)
  brakes.face(0,.778,2.38,1.958,.035,0xff9b6a)
  for(let i=0;i<6;i++){
    // Recessed rear window louvers
    const z=.645+i*.126,y=1.322-i*.059
    m.box(0,y,z,1.37+i*.058,.029,.078,dark)
    m.face(0,y+.006,z+.041,1.33+i*.058,.011,0x727081)
  }
  m.box(0,1.347,.185,.624,.066,.383,dark)
  m.face(0,1.35,-.009,.533,.039,ink)
  for(const s of sides){
    m.box(.196*s,.514,-2.34,.147,.044,.099,p)
    m.box(.628*s,.705,-1.965,.449,.144,.227,p)
    m.face(.628*s,.691,-2.082,.421,.129,ink)
    m.face(.621*s,.702,-2.086,.373,.073,0xffed9d,white)
    m.box(.656*s,.445,-2.377,.463,.058,.065,ivory)
    m.box(.948*s,.328,-2.243,.094,.18,.324,p)
    m.top(.208*s,1.39,.185,.122,.302,0x564766)
    m.side(s*1.015,.635,-.292,1.224,.269,p.dark,p.mid)
    m.side(s*1.027,.768,-.36,1.23,.028,p.gleam)
    m.box(1.057*s,.463,.621,.064,.374,.849,dark)
    m.box(1.032*s,.236,.036,.153,.137,2.193,dark)
    m.side(1.111*s,.246,.036,2.181,.039,ice)
    for(let i=0;i<3;i++)m.side(1.092*s,.375+i*.111,.59,.76,.038,p.base)
    m.box(.913*s,.908,-.666,.274,.08,.119,dark)
    m.box(1.094*s,.922,-.662,.245,.131,.17,p)
    m.face(1.105*s,.932,-.572,.174,.079,glass)
    m.box(.91*s,.953,2.025,.108,.291,.336,p)
    m.box(.987*s,1.137,2.105,.054,.203,.363,p)
    m.box(.61*s,.25,2.263,.64,.137,.274,dark)
    for(let i=0;i<3;i++){
      const x=s*(.428+.191*i)
      m.box(x,.75,2.374,.156,.143,.039,rose)
      m.face(x,.752,2.396,.103,.082,0xbd2341)
      m.face(x,.787,2.398,.094,.015,0xffc5a4)
      brakes.face(x,.75,2.402,.147,.105,0xff444f,0xffcf90)
      const pipe=s*(.453+.16*i)
      m.box(pipe,.254,2.348,.144,.12,.187,chrome)
      m.face(pipe,.254,2.447,.099,.075,ink)
    }
    m.face(s*.743,.489,2.402,.499,.035,0xff475b)
    m.box(.18*s,.937,1.88,.16,.045,.558,dark)
  }
  m.box(0,1.126,2.081,2.037,.083,.273,dark)
  m.box(0,1.171,2.117,2.046,.029,.179,p)
  m.face(0,1.174,2.208,1.953,.025,ice)
  plate(m,.523,2.409,'SR96')
}

const models = {
  solar: {build:solar,wheel:wheelStyles.solar,paint:0xffa94a},
  sedan: {build:sedan,wheel:wheelStyles.sedan,paint:0x419fd6},
  taxi: {build:sedan,wheel:wheelStyles.sedan,paint:0xffbe27},
  patrol: {build:sedan,wheel:wheelStyles.sedan,paint:0xf8f5ec},
  classic: {build:classic,wheel:wheelStyles.classic,paint:0x20caba},
  van: {build:van,wheel:wheelStyles.van,paint:0xb873dc},
  comet: {build:comet,wheel:wheelStyles.comet,paint:0xff343f}
}
const wheelGeometry = new Map()
const bodyGeometry = new Map()

function addPackage(m,kind,kit,paint){
  if(kit==='base')return
  const van=kind==='van',gt=kind==='comet'||kind==='solar',old=kind==='classic'
  const z=old?2.43:gt?2.36:2.32
  const width=gt?1.04:old?1.065:van?1.03:1
  const skirt=van?.34:.245
  const accent=kit==='rocket'?0x57eaff:kit==='coast'?0xffb33e:kit==='guard'?0xc6c6c3:0xff5284
  const steel=finish(0x544e62)
  const tint=finish(accent)
  for(const s of sides){
    m.box(s*width,skirt,0,.099,.149,1.87,steel)
    m.box(s*(width+.051),skirt+.02,0,.016,.039,1.77,accent)
    if(kit==='guard'){
      for(let i=-1;i<2;i++){
        m.box(s*width,.578,.53*i,.106,.48,.50,steel)
        m.box(s*(width+.057),.698,.53*i,.012,.031,.336,silver)
      }
      m.box(.709*s,.554,z,.148,.694,.185,steel)
      m.box(.709*s,.52,-z+.01,.145,.657,.246,steel)
    }
    if(kit==='coast'){
      m.box(.837*s,.225,1.891,.315,.287,.069,tint)
      const roof=van?2.15:gt?1.25:old?1.417:1.44
      if(!gt){
        m.box(s*.53,roof-.07,-.55,.065,.305,.054,steel)
        m.box(s*.53,roof+.077,-.56,.23,.087,.093,accent)
      }
      m.box(s*.29,.66,-z-.058,.313,.248,.117,steel)
      m.box(s*.29,.66,-z-.123,.277,.193,.029,0xffea89)
    }
    if(kit==='rocket'){
      for(let j=0;j<2;j++){
        const x=(.514+j*.205)*s
        m.box(x,.275,z-.051,.184,.17,.35,steel)
        m.box(x,.275,z+.129,.159,.152,.024,ink)
        m.box(x,.275,z+.147,.113,.102,.018,0x1b68f5)
        m.box(x,.275,z+.159,.067,.051,.019,0xb6ffff)
      }
    }
  }
  if(kit==='guard'){
    m.box(0,.731,-z-.064,1.52,.105,.147,steel)
    for(const s of sides){
      m.box(0,.4,s*z,2.127,.184,.203,steel)
      m.box(0,.455,s*(z+.106),2.062,.034,.014,0xa5aab5)
    }
  }else if(kit==='rocket'||kit==='slide'){
    const y=(van?2.105:gt?1.169:old?.884:.939)+(kit==='slide'?.424:.246)
    for(const s of sides){
      m.box(s*.624,y-.21,z-.21,.068,.416,.113,steel)
      m.box(s*1.039,y,z-.159,.059,.199,.402,tint)
      m.box(s*1.04,y+.095,z-.153,.061,.016,.4,ink)
    }
    m.box(0,y,z-.178,2.095,.078,.314,finish(paint))
    m.box(0,y+.049,z-.034,2.096,.036,.056,accent)
  }else m.box(0,.309,z,.565,.066,.203,accent)
}

function carParts(kind, paint,kit) {
  const model = models[kind]
  const key = kind+'-'+paint+'-'+kit
  if (!bodyGeometry.has(key)) {
    const body = new Panels(), brake = new Panels()
    model.build(body, brake, finish(paint),kind)
    addPackage(body,kind,kit,paint)
    bodyGeometry.set(key,{shell:body.geometry(),lamps:brake.geometry()})
  }
  if (!wheelGeometry.has(model.wheel)) wheelGeometry.set(model.wheel,tire(model.wheel))
  return bodyGeometry.get(key)
}

export function makeCar(kind, paint=models[kind].paint,kit='base') {
  const {wheel} = models[kind]
  const {shell,lamps} = carParts(kind,paint,kit)
  const root=new Group()
  const shadow=new Mesh(shadowPlane,shadowMaterial)
  shadow.position.set(-.02,.019,.03)
  shadow.scale.y = kind==='comet' ? .90 : .95
  const body = new Mesh(shell,lacquer)
  const flash = kind==='patrol' ? lightbar(body) : null
  const tails=kind==='comet'||kind==='solar' ? sides.map(s=>lightSprite(body,tailHalo,.635*s,.686,2.355,1.21,.54)) : null
  const brakeLights=new Mesh(lamps,lacquer)
  body.add(brakeLights)
  root.add(shadow,body)
  const tires=[]
  for (const s of sides) for (const axle of sides) {
    const tire = new Mesh(wheelGeometry.get(wheel),lacquer)
    tire.position.set(wheel.x*s,wheel.radius-.009,axle<0?-wheel.z:(wheel.rear??wheel.z))
    tire.scale.x=s
    tire.rotation.order='YXZ'
    tires.push(tire)
    root.add(tire)
  }

  let lastTime=0, roll=0, lastSpeed=0
  function pose(speed,steer,brake,time,lights) {
    const delta = clamp(time-lastTime,0,.12)
    const yaw = -steer*.445
    roll = (roll-speed*delta/wheel.radius)%(Math.PI*2)
    for (const tire of tires) {
      tire.rotation.x=roll
      if (tire.position.z<0) tire.rotation.y=yaw
    }
    brakeLights.visible=brake
    if (tails) for (const sprite of tails) sprite.material = brake ? brakingHalo : tailHalo
    if (flash) flash(time,lights)
    const accel=delta>0?(speed-lastSpeed)/delta:0
    const t=1-Math.exp(-delta*8)
    body.rotation.x=mix(body.rotation.x,clamp(accel*.0014,-.029,.018),t)
    body.rotation.z=mix(body.rotation.z,steer*clamp(Math.abs(speed)*.0023,0,.041),t)
    lastTime=time
    lastSpeed=speed
  }
  pose(0,0,false,0,false)
  return {root,pose,shadow}
}
