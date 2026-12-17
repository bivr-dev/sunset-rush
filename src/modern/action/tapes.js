import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {surface,glowMap} from '../../art.js'
import {TAU,elevation,clamp} from '../../world.js'
import {Assembly} from '../street-kit.js'

function artwork(){
  const c=surface(896,376)
  c.fillStyle='#faecd2';c.fillRect(0,0,896,376)
  for(const [i,color] of ['#f9537a','#f08539','#27c9c2','#201737'].entries()){
    c.fillStyle=color
    c.fillRect(0,288+i*22,896,22)
  }
  c.fillStyle='#ea294e';c.fillRect(20,17,78,73)
  c.fillStyle='#fff9df';c.font='italic 900 68px sans-serif';c.fillText('A',31,78)
  c.fillStyle='#241728';c.font='italic 900 71px sans-serif';c.fillText('SUNSET MIX',115,80)
  c.fillStyle='#d41a53';c.font='italic 900 59px sans-serif';c.fillText('96',784,76)
  c.fillStyle='#241728';c.font='900 20px sans-serif';c.fillText('90   STEREO',628,73)
  c.beginPath();c.roundRect(20,107,856,165,42);c.fill()
  const tex=new T.CanvasTexture(c.canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}

function hardware(){
  const parts=new Assembly(),shadow=0x150e24,pink=0xfb3985,pearl=0xffead5
  for(const s of [-1,1]){
    for(const side of [-1,1]){
      const x=s*.281,z=side*.112
      const disk=(x,y,r,color,depth=0,n=24)=>{
        parts.bar([x,y,z],[x,y,z+side*(.017+depth)],r,color,r,n)
      }
      disk(x,.053,s<0?.163:.116,shadow)
      disk(x,.053,.084,0x37364a,.008)
      disk(x,.053,.073,pearl,.013)
      disk(x,.053,.053,shadow,.015,12)
      for(let i=0;i<6;i++){
        const a=i*TAU/6
        parts.box(x+Math.cos(a)*.05,.053+Math.sin(a)*.05,z+side*.033,.022,.019,.014,pearl,0,a)
      }
      for(let i=0;i<2;i++){
        const h=i?.337:-.337
        disk(s*.598,h,.025,shadow,-.014,12)
        disk(s*.598,h,.016,0xf5e5de,-.011,8)
      }
      parts.box(s*.553,-.048,z+side*.002,.028,.402,.011,pink)
      for(let i=0;i<6;i++)parts.box(s*.542,-.235+i*.037,z+side*.012,.057,.014,.02,shadow)
      disk(s*.288,-.294,.031,shadow,.006,16)
      disk(s*.173,-.294,.021,shadow,.007,16)
    }
    parts.box(0,.052,s*.121,.316,.109,.012,0x855961)
    for(let i=-3;i<=3;i++)parts.box(i*.04,.052,s*.13,.008,i%2?.025:.064,.01,pearl)
    parts.box(0,-.284,s*.097,.802,.143,.046,0xb61155)
    for(const y of [-.221,-.236,-.35])parts.box(0,y,s*.123,.738,.006,.007,pink)
  }
  parts.box(0,-.395,0,.774,.04,.151,shadow)
  for(let i=-1;i<=1;i++)parts.box(i*.248,-.41,0,.13,.025,.132,0x665348)
  return parts.geometry()
}

function cassette(){
  const figure=new T.Group()
  const plastic=new T.MeshStandardMaterial({roughness:.235,metalness:.16,color:0xe21269,emissive:0x730225})
  const shell=new T.Mesh(new RoundedBoxGeometry(1.317,.79,.19,3,.051),plastic)
  const map=artwork()
  const decal=new T.MeshStandardMaterial({map,roughness:.49,emissiveMap:map,emissive:0x959595})
  const cover=new T.Mesh(new T.PlaneGeometry(1.052,.473),decal)
  const back=cover.clone()
  cover.position.set(0,.053,.104)
  back.position.set(0,.053,-.104)
  back.rotation.y=Math.PI
  const details=new T.Mesh(hardware(),new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.39}))
  figure.add(shell,cover,back,details)
  figure.name='Sunset Mix 96'
  return figure
}

function signal(){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 place;
      void main(){
        place=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 place;
      void main(){
        float r=length(place);
        float glow=exp(-11.*abs(r-.74));
        float rim=1.-smoothstep(.018,.044,abs(r-.74));
        float tick=smoothstep(.55,.9,cos(4.*atan(place.y,place.x)));
        vec3 aura=vec3(1.4,.024,.367)*(.24*glow+rim+.13*max(.0,1.-r));
        aura+=vec3(.58,1.3,1.12)*tick*(1.-smoothstep(.014,.041,abs(r-.861)));
        gl_FragColor=vec4(aura,1.);
        #include <colorspace_fragment>
      }`
  })
}

export function recordings(group,game,light){
  if(!game?.tapes)return ()=>{}
  const tape=cassette()
  const floor=new T.Mesh(new T.PlaneGeometry(2.51,2.51).rotateX(-Math.PI*.5),signal())
  const glint=new T.Sprite(new T.SpriteMaterial({map:glowMap(),blending:T.AdditiveBlending,color:0xff2475,opacity:.74,depthWrite:false}))
  const collection=game.tapes.map(item=>{
    const rig=new T.Group(),core=tape.clone(),ring=floor.clone(),halo=glint.clone()
    rig.name='Cassette '+item.index
    rig.visible=false
    rig.position.set(item.x,elevation(item.x,item.z),item.z)
    ring.position.y=.054
    rig.add(core,ring,halo)
    group.add(rig)
    return {item,rig,core,ring,halo}
  })
  return function update({p,time}){
    for(const {item,rig,core,ring,halo} of collection){
      const dist=(p.x-item.x)**2+(p.z-item.z)**2
      rig.visible=!game.life?.clean&&dist<122*122&&game.tapes.includes(item)
      if(!rig.visible)continue
      const y=1.36+Math.sin(time*3.5+item.index)*.135
      const size=3.95+clamp(dist/3900)*2.47
      core.rotation.set(-.13,time*1.55+item.index,-.126)
      core.position.y=halo.position.y=y
      halo.scale.set(size,size,1)
      ring.rotation.y=-time*.83
      if(dist<16*16)light(item.x,y,item.z,2.65,0xff246c,.72)
    }
  }
}
