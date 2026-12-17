import * as T from 'three'

// The three extra transforms share the head joint. All sixteen joints fit the
// same 8x8 GPU bone texture as the original 13. No game bone is ever moved.
const shift=new T.Matrix4()
const nod=new T.Euler()
const clamp=x=>Math.min(1,Math.max(0,x))
function smooth(t){
  t=clamp(t)
  return t*t*(3-2*t)
}

export function palette(original,bind){
  const bones=original.bones.slice()
  const matrices=bind.map(mat=>mat.clone())
  for(let i=0;i<3;i++){
    bones.push(bones[2])
    matrices.push(bind[2].clone())
  }
  return new T.Skeleton(bones,matrices)
}

export function express(rig,bind,id,time,near,focus,glance){
  const inverse=rig.boneInverses
  if(!near){
    for(let i=1;i<7;i++)inverse[i].copy(bind[i])
    return
  }
  const head=rig.bones[2].rotation,torso=rig.bones[1].rotation
  const allow=focus?0:1-smooth((Math.abs(torso.x)+Math.abs(head.x)-.23)*2.5)
  const t=time+id*1.337
  const scan=.58*Math.sin(t*.873)+.42*Math.sin(t*1.24+.26)
  const breath=Math.sin(t*2.19)*.84+Math.sin(t*4.38)*.16
  const shiftHeight=breath*.321*allow
  inverse[1].makeScale(1+.005*breath*allow,1+.004*breath*allow,1+.019*breath*allow).multiply(bind[1])
  for(let i=3;i<7;i++){
    inverse[i].copy(bind[i])
    inverse[i].elements[13]+=shiftHeight
  }
  // Relax the open arm swing. Other animations own their hand placement.
  for(const side of [-1,1]){
    const arm=side<0?3:5
    const r=rig.bones[arm].rotation
    if(Math.abs(r.y-.08*side)<.0001&&Math.abs(r.z)<.195){
      const fold=side*(.039+.012*Math.sin(t*1.14+side))*allow
      shift.makeRotationZ(-fold)
      inverse[arm].premultiply(shift)
      inverse[arm+1].premultiply(shift)
      inverse[arm+1].elements[12]-=Math.sin(fold)*31
    }
  }
  const turn=-.114*scan+glance*.608
  nod.set(allow*(-.016+.028*Math.sin(t*1.49)+.011*breath),turn*allow,allow*(.025*Math.sin(t*.86)))
  inverse[2].makeRotationFromEuler(nod).multiply(bind[2])
  const center=2.77-.12*id
  const period=3.69+.093*(id%8)
  const phase=T.MathUtils.euclideanModulo(time-center+.076,period)
  const blink=smooth(phase/.063)*(1-smooth((phase-.098)/.083))
  const gaze=allow*(.086*Math.tanh(4*Math.sin(t*1.537+.13))+.036*scan-glance*.311)
  const nodEye=allow*(.055*Math.sin(2.14*t)-.038)
  inverse[13].copy(inverse[2]).multiply(shift.makeTranslation(0,-.074-.791*blink,-.119*blink))
  inverse[14].copy(inverse[2]).multiply(shift.makeTranslation(0,.023+.266*blink,-.061*blink))
  inverse[15].copy(inverse[2]).multiply(shift.makeTranslation(gaze,nodEye-.171*blink,.268*blink))
}

// Convert from the rest head's local coordinates to the original eye loops.
// The inner and outer corners stay fixed. The upper eyelid travels farther.
export function eyelid(x,y,z,female,isLash){
  const a=Math.abs(x)/(female?.913:.95)
  const h=(y-152.15)/(female?.934:.961)+17.2
  if(a<1.94||a>5.25||h<29.35||h>32.41||z> -9.22)return 0
  const u=clamp((a-2.043)/3.135)
  const curve=Math.sin(Math.PI*u)
  const weight=Math.pow(curve,.611)
  const upper=isLash||h>30.656+.13*(2*u-1)
  const falloff=upper?1-smooth((h-31.41)/.92):1-smooth((30.19-h)/.81)
  const layer=weight*falloff
  return upper?layer:-layer
}
