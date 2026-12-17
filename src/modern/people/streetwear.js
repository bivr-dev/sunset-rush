import * as T from 'three'

// Entries supplement the original thirty IDs. Clothing, story, saves and the
// retro rig keep their existing numeric identities and gameplay semantics.
const ranges={
  palm:'mantle harness forearm shoulders comms monocle kicks strapRig',
  baseball:'harness forearm comms kicks',
  biker:'mantle harness shoulders visor comms kicks strapRig brace',
  aloha:'forearm monocle kicks',
  rain:'mantle shoulders monocle kicks strapRig',
  moon:'mantle harness shoulders comms visor kicks',
  ivory:'harness forearm shoulders visor comms kicks',
  tactical:'carrier shoulders comms visor forearm strapRig brace kicks',
  cop:'armor carrier marshal forearm comms monocle shoulders kicks',
  swat:'carrier unit visor mask forearm shoulders comms strapRig brace kicks',
  gang:'forearm comms kicks strapRig',
  worker:'sling shoulders visor forearm kicks strapRig',
  nurse:'medic clip monocle forearm kicks',
  fisher:'sling forearm monocle',
  chef:'comms forearm',
  bar:'comms monocle kicks',
  dancer:'clip kicks forearm',
  suri:'sling clip kicks',
  mara:'harness shoulders forearm comms strapRig kicks',
  ines:'shoulders forearm monocle kicks',
  boss:'mantle harness forearm kicks',
  nova:'clip forearm kicks sling'
}
const civilian=[
  'forearm sling kicks',
  'clip kicks',
  'sling visor',
  'forearm clip',
  'sling monocle kicks',
  'visor comms forearm'
]
export function attach(list,id,outfit){
  let names=outfit.style?ranges[outfit.style]:civilian[id-1]
  if(id===16)names+=' visor shoulders'
  if(id===17)names+=' sling'
  if(id===24)names='visor forearm kicks'
  for(const piece of names.split(' ')){
    if(!list.includes(piece))list.push(piece)
  }
}

const accents=[
  0x1ee7fd,0xffab3e,0xfc396b,0x3df6ef,0xffc540,0x88fa8e,
  0x23dcf6,0xff4165,0x72d6ff,0xbbff47,0xffac12,0xd076ff,
  0xf47393,0xea9032,0x42bdff,0x98dcff,0xfa287c,0xfb64b9,
  0xff9e24,0x21e3dc,0xffbd6d,0xff6545,0xcf38fc,0xffd652,
  0x21f9c5,0x5eefff,0xff7e39,0xfbe555,0xff3662,0xff735a
]
export function trim(values,id,outfit){
  const uniform=id===14||id===15||id===13
  const bright=new T.Color(accents[id])
  const contrast=uniform?new T.Color(0xf92c38):new T.Color(outfit.trim)
  if((bright.r-contrast.r)**2+(bright.g-contrast.g)**2+(bright.b-contrast.b)**2<.128)contrast.set(0x72d4ff)
  if(id===0)contrast.setHex(0xff2245)
  const deep=new T.Color(0x182135)
  const base=values.top
  const tint=base.clone().lerp(deep,.611).multiplyScalar(.672)
  Object.assign(values,{
    collar:tint,quilt:base.clone().lerp(deep,.516),wire:bright,line:contrast,
    shell:deep.clone().lerp(tint,.32),channel:tint,
    tab:contrast.clone().multiplyScalar(.538),
    sensor:new T.Color(uniform?0xff8137:0xffba4e),
    strand:bright.clone().multiplyScalar(.434),
    fibre:bright.clone().multiplyScalar(.713)
  })
  if(outfit.rio||uniform){
    values.jersey=base.clone().lerp(deep,uniform?.512:.287)
    values.sleeve=values.sleeve.clone().lerp(deep,.438)
    if(id===0)values.trim=contrast.clone().multiplyScalar(.66)
    if(id===15||id===13){
      values.jersey=deep
      values.shell=new T.Color(0x343b4b)
    }
  }
}

// Fragment material classes are independent of the palette index.
export const details={
  ripstop:[.679,11],flax:[.398,12],alloy:[.287,12],veil:[.126,13],
  shell:[.397,14],carbon:[.333,14],copper:[.273,12],collar:[.398,11],
  quilt:[.482,11],channel:[.457,11],pad:[.672,11],window:[.093,13],
  padLight:[.547,11],bleach:[.694,11],leather:[.469,11],wire:[.166,15],
  line:[.181,16],glint:[.134,17],sensor:[.241,18],strand:[.291,19],
  buckle:[.293,12],soleEdge:[.661,11],tab:[.378,11],flash:[.238,12],fibre:[.236,19]
}

