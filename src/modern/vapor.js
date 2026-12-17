import * as T from 'three'
import {random} from '../world.js'

// Tileable, band-limited vapor density. Gradients across adjacent samples are
// used for cloud self-shadowing, so each octave has to meet at the boundary.
export function vaporField(){
  const dim=512,scatter=random(615)
  const data=new Uint8Array(dim*dim*4)
  const tmp=new Float32Array(dim*dim)
  const smooth=t=>t*t*(3-2*t)
  for(const channel of [0,1,2]){
    tmp.fill(0)
    let norm=0
    const start=[8,23,52][channel]
    for(let n=start,g=1;n<=dim;n*=2,g*=.583){
      const points=Float32Array.from({length:n*n},scatter)
      norm+=g
      for(let y=0,k=0;y<dim;y++){
        const fy=y*n/dim,a=Math.floor(fy),v=smooth(fy-a)
        for(let x=0;x<dim;x++,k++){
          const fx=x*n/dim,b=Math.floor(fx),u=smooth(fx-b)
          const a2=(a+1)%n,b2=(b+1)%n
          const lo=points[a*n+b]*(1-u)+points[a*n+b2]*u
          const hi=points[a2*n+b]*(1-u)+points[a2*n+b2]*u
          tmp[k]+=(lo*(1-v)+hi*v)*g
        }
      }
    }
    for(let k=0;k<dim*dim;k++){
      data[k*4+channel]=T.MathUtils.clamp((tmp[k]/norm-.5)*329+128,0,255)
      data[k*4+3]=255
    }
  }
  const tx=new T.DataTexture(data,dim,dim)
  tx.wrapS=tx.wrapT=T.RepeatWrapping
  tx.minFilter=T.LinearMipmapLinearFilter
  tx.magFilter=T.LinearFilter
  tx.generateMipmaps=true
  tx.needsUpdate=true
  return tx
}
