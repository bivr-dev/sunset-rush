import * as T from 'three'
import {Surface} from './mesh.js'

// One buffered model can carry shell, windows, gaskets and luminous inserts.
// Each row is base tint, roughness, metalness and emitted radiance.
const finishes={
  ceramic:[0xc0d1e1,.29,.36,0], pearl:[0xfafafe,.21,.21,0],
  alloy:[0x748499,.265,.76,0], steel:[0x374360,.325,.73,0],
  composite:[0x242f47,.43,.37,0],rubber:[0x101528,.58,.11,0],
  copper:[0xd28145,.32,.63,0],safety:[0xff681d,.36,.28,.122],
  anode:[0x2136b3,.26,.63,0],petrol:[0x007a91,.21,.66,0],
  visor:[0x062c42,.135,.48,.029],glass:[0x13586c,.11,.58,.105],
  lamp:[0x83f9ff,.171,.13,4.65],coil:[0x00e7ff,.208,.22,3.95],
  indigo:[0x4441ff,.21,.26,2.54],pulse:[0xaf58ff,.183,.31,2.1],
  taxi:[0xff9c36,.17,.18,5.17],rose:[0xff3163,.175,.17,3.4],
  milk:[0xf7f5eb,.195,.22,3.1],pool:[0x15758b,.21,.45,.812],
  interior:[0xfcc880,.36,.11,1.17],sill:[0x2fa2b7,.32,.25,.455]
}

export class Fabrication extends Surface {
  constructor(){
    super()
    this.finish=[]
  }
  vert(p,paint,u,v){
    const [col,r,m,e]=finishes[paint]??[paint,.46,.21,0]
    this.finish.push(r,m,e)
    return super.vert(p,col,u,v)
  }
  geo(){
    const geometry=super.geo()
    geometry.setAttribute('coating',new T.Float32BufferAttribute(this.finish,3))
    return geometry
  }
  // Eight-sided sealing flange. The bevel can be much smaller than the
  // corner cut, as on thin painted aluminium panels with folded edges.
  panel(x,y,z,w,h,d,paint,cut=.16,bevel=.039,yaw=0){
    const u=Math.sin(yaw),v=Math.cos(yaw)
    const c=Math.min(cut,w*.417,d*.417),b=Math.min(bevel,h*.435,c*.58)
    const row=(r,dy)=>{
      const a=w*.5-r,f=d*.5-r,k=c-r*.57
      return [[-a+k,-f],[-a,-f+k],[-a,f-k],[-a+k,f],[a-k,f],[a,f-k],[a,-f+k],[a-k,-f]]
        .map(([p,q])=>[x+p*v+q*u,y+dy,z+q*v-p*u])
    }
    const rows=[row(b,-h*.5),row(0,b-h*.5),row(0,h*.5-b),row(b,h*.5)]
    for(let i=0;i<8;i++){
      const k=(i+1)%8
      for(let j=0;j<3;j++){
        const r=rows[j],s=rows[j+1]
        this.quad(r[i],r[k],s[k],s[i],paint)
      }
      this.tri([x,y+h*.5,z],rows[3][i],rows[3][k],paint)
      this.tri([x,y-h*.5,z],rows[0][k],rows[0][i],paint)
    }
  }
  // Closed structural element between two canted rectangular sections.
  strut(p,q,w,h,w1,h1,col){
    const dx=q[0]-p[0],dy=q[1]-p[1]
    const l=Math.max(.0001,Math.hypot(dx,dy))
    const section=(c,b,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,z])=>
      [c[0]-s*dy*.5*b/l,c[1]+s*dx*.5*b/l,c[2]+z*.5*d])
    const a=section(p,w,h),b=section(q,w1,h1)
    this.quad(a[0],a[3],a[2],a[1],col)
    this.quad(b[0],b[1],b[2],b[3],col)
    for(let j=0;j<4;j++)this.quad(a[j],a[(j+1)%4],b[(j+1)%4],b[j],col)
  }
  // Banded rail in XY. Split caps let the beveled faces catch different lights.
  arc(a,b,r,w,z,d,col,n=8){
    const at=(t,y,h)=>{
      const theta=a+(b-a)*t,rad=r+w*y*.5
      return [Math.cos(theta)*rad,Math.sin(theta)*rad,z+d*h*.5]
    }
    for(const k of [-1,1]){
      this.grid(n,1,(u,v)=>at(u,k,k*(v*2-1)),col)
      this.grid(n,1,(u,v)=>at(u,k*(1-2*v),k),col)
    }
    if((b-a)<Math.PI*2-.00001)for(const c of [0,1]){
      const h=c*2-1
      this.quad(at(c,-h,-1),at(c,-h,1),at(c,h,1),at(c,h,-1),col)
    }
  }
}

const prefix=`
  varying vec3 vCoating,vShell;
  uniform vec3 shoreWeather;
`
const fragment=`
  float spatter(vec3 p){
    p=fract(p*vec3(.1031,.1267,.0973));
    p+=dot(p,p.yzx+33.1);
    return fract((p.x+p.y)*p.z);
  }
`

export function plating(){
  const weather={value:new T.Vector3()}
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.67,metalness:.34})
  m.customProgramCacheKey=()=>'tidal/ceramic-rail-3'
  m.onBeforeCompile=s=>{
    s.uniforms.shoreWeather=weather
    s.vertexShader=prefix+'attribute vec3 coating;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vCoating=coating;
      vShell=position;
    `)
    s.fragmentShader=prefix+fragment+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float night=shoreWeather.y;
      float wet=shoreWeather.z;
      float angle=atan(vShell.y,vShell.x+.00001);
      float reach=length(vShell.xy);
      float trace=smoothstep(.33,1.,cos(2.*angle-.97*shoreWeather.x+reach*.092));
      float led=vCoating.z;
      float flicker=led>2.3?(.77+.66*trace):1.;
      float detail=1.-smoothstep(.028,.134,length(fwidth(vShell)));
      float grain=(spatter(floor(vShell*357.))-.5)*detail;
      float rubbed=sin(dot(vShell,vec3(113.,574.,68.)))*grain;
      vec3 tint=diffuseColor.rgb;
      diffuseColor.rgb*=1.+grain*.165+rubbed*.087;
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(vCoating.x*(1.-.34*wet)+.117*grain+.13*rubbed,.085,.98);
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor=vCoating.y;
    `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance+=tint*led*flicker*(.748+.194*night);
    `).replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      float edge=pow(max(.0,1.-abs(dot(eye,normal))),2.84);
      vec3 reflected=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      vec3 wash=mix(vec3(.016,.19,.263),vec3(.077,.079,.466),.5+.5*sin(reach*.592-angle*2.12));
      float wrap=.5+.5*dot(normal,normalize(vec3(.43,.71,.28)));
      float band=smoothstep(.49,.992,cos(atan(reflected.x,reflected.z+.001)*4.+.29));
      float rim=clamp(1.-roughnessFactor*2.02,.0,1.);
      float glare=pow(max(0.,reflected.y*.5+.5),2.6);
      outgoingLight+=wash*(tint*(.34+wrap)+vec3(.061+edge*.723))*night;
      outgoingLight+=mix(wash,vec3(.47,.88,1.),glare)*rim*(band*.094+.52*edge+.067*glare);
      if(vCoating.x<.14){
        float window=pow(.5+.5*sin(14.*reflected.y-2.*reflected.z),8.);
        outgoingLight+=mix(vec3(.005,.143,.26),vec3(.927,.343,.197),band)*(.37+.27*window)*(.6+edge);
      }
      #include <opaque_fragment>
    `)
  }
  m.userData.weather=({time,dusk,rain})=>weather.value.set(time,dusk,rain||0)
  return m
}

// Prefix a coating with @ to let the individual boat or umbrella provide its
// livery. Reflective glass, seams and unpainted trim retain their own tints.
export class PaintedShell extends Fabrication{
  constructor(){
    super()
    this.mask=[]
  }
  vert(p,paint,u,v){
    const dyed=typeof paint==='string'&&paint.startsWith('@')
    this.mask.push(dyed?1:0)
    return super.vert(p,dyed?paint.slice(1):paint,u,v)
  }
  geo(){
    const g=super.geo()
    g.setAttribute('dyeMask',new T.Uint8BufferAttribute(this.mask,1))
    return g
  }
}

export function livery(){
  const m=plating()
  const base=m.onBeforeCompile
  m.userData.dye=true
  m.customProgramCacheKey=()=>'tidal/livery'
  m.onBeforeCompile=s=>{
    base(s)
    s.vertexShader='attribute float dyeMask;\n'+s.vertexShader.replace('#include <color_vertex>',String.raw`
      #include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb=mix(color,vColor.rgb,dyeMask);
      #endif
    `)
  }
  return m
}
