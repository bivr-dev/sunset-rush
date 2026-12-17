import {Color,DynamicDrawUsage} from 'three'

const neutral=new Color(0xffffff)

// Three chooses a different shader program when instanceColor exists.
// Distant props can have zero visible instances during the initial HDR
// compile. Allocate the neutral stream once, before the first culling pass.
export function prepareTint(mesh){
  if(!mesh.instanceMatrix.count||mesh.instanceColor)return
  mesh.setColorAt(0,neutral)
  mesh.instanceColor.setUsage(DynamicDrawUsage)
}
