import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { places, createRoom } from '../src/places/index.js'
import { random } from '../src/world.js'

function walk(room,gas,turn,frames,boost=false) {
  for(let i=0;i<frames;i++)room.tick(1/60,{gas,turn,boost})
}

function collides(room,x,z,r=.28999){
  const b=room.bounds
  return Math.abs(x)>b.x-r||z<b.north+r||z>b.south-r||
    room.fixtures.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)
}

test('all street markers meet a facade with enough sidewalk clearance',()=>{
  const data=JSON.parse(readFileSync(new URL('./fixtures/city.json',import.meta.url)))
  assert.equal(new Set(places.map(v=>v.id)).size,14)
  for(const p of places){
    assert.ok(data.some(s=>Math.abs(s.x+s.w*p.side/2-p.wall)<.01&&Math.abs(s.z-p.z)<s.d/2-2),p.id)
    assert.ok(!data.some(s=>Math.abs(s.x-p.x)<s.w/2+.8&&Math.abs(s.z-p.z)<s.d/2+.8),p.id)
  }
})

test('all public places have a direct walk from the entrance to the clerk and back',()=>{
  for(const place of places){
    const room=createRoom(place)
    assert.equal(room.near?.id,'exit',place.id)
    if(!room.spots.some(s=>s.id==='counter'))continue
    walk(room,1,0,60)
    assert.equal(room.near?.id,'counter',place.id)
    walk(room,1,0,120,true)
    assert.equal(room.near?.id,'counter',place.id)
    walk(room,-1,0,105)
    assert.equal(room.near?.id,'exit',place.id)
  }
})

test('every interaction point is reachable from the front door',()=>{
  for(const place of places){
    const room=createRoom(place)
    const queue=[[0,3.4]], visited=new Set(['0 17'])
    const points=new Set(room.spots)
    for(let i=0;i<queue.length;i++){
      const [x,z]=queue[i]
      Object.assign(room.p,{x,z})
      points.delete(room.near)
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const u=Math.round(x*5)+dx,v=Math.round(z*5)+dz
        const key=u+' '+v
        if(visited.has(key)||collides(room,u/5,v/5,.33))continue
        queue.push([u/5,v/5])
        visited.add(key)
      }
    }
    assert.deepEqual([...points],[],place.id)
    for(const s of room.spots)assert.ok(!collides(room,s.x,s.z),place.id+' '+s.id)
  }
})

test('diagonal sprinting cannot pass through interior fixtures or experience corner snaps',()=>{
  for(const place of places){
    const r=random(278)
    const room=createRoom(place)
    for(let t=0;t<360;t++){
      const turn=Math.round(2*r())-1,gas=Math.round(2*r())-1
      for(let i=0;i<24;i++){
        const {x,z}=room.p
        room.tick(1/60,{turn,gas,boost:true})
        assert.ok(!collides(room,room.p.x,room.p.z),place.id)
        assert.ok(Math.hypot(room.p.x-x,room.p.z-z)<.096,place.id)
      }
    }
  }
})
