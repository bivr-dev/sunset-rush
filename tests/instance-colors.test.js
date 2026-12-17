import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {instancePool} from '../src/modern/shore/mesh.js'
import {prepareTint} from '../src/modern/instance-colors.js'

const makePool=dye=>{
  const mat=new T.MeshStandardMaterial({vertexColors:true})
  mat.userData.dye=dye
  return instancePool(new T.Group(),new T.BoxGeometry(1,1,1),mat,'test',3,true)
}
const sample={id:12,color:new T.Color(.5,.75,.25),matrix:new T.Matrix4()}

test('distant beach props have the same shader inputs before and after culling',()=>{
  const pool=makePool(true)
  const colors=pool.mesh.instanceColor
  assert.equal(pool.mesh.count,0)
  assert.equal(colors.count,3)
  assert.equal(colors.usage,T.DynamicDrawUsage)
  assert.deepEqual(Array.from(colors.array),Array(9).fill(1))
  pool.set([])
  pool.set([sample])
  assert.equal(pool.mesh.instanceColor,colors)
  assert.equal(pool.mesh.visible,true)
  const value=new T.Color()
  pool.mesh.getColorAt(0,value)
  assert.ok(value.equals(sample.color))
  pool.set([])
  prepareTint(pool.mesh)
  pool.set([sample])
  pool.mesh.getColorAt(0,value)
  assert.ok(value.equals(sample.color))
  assert.equal(pool.mesh.instanceColor,colors)
})
test('plain coastal decals and empty batches need no additional attribute',()=>{
  const plain=makePool(false)
  plain.set([sample])
  assert.equal(plain.mesh.instanceColor,null)
  const empty=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),0)
  prepareTint(empty)
  assert.equal(empty.instanceColor,null)
})
