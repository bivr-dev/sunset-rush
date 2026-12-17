import test from 'node:test'
import assert from 'node:assert/strict'
import {point as p,distance,SPAWN,blocks,random,XS,ZS} from '../src/world.js'
import {route} from '../src/route.js'

const wall=(x,z,w,d,h=10)=>({x,z,w,d,h})
const cinema=[wall(-528,-265,31,4.1),wall(-552,-264,8,3.6),wall(-504,-264,8,3.6),wall(-511,-222,21,12)]
const fountain=[
  wall(-144,-158,14.46,5.4,1),wall(-144,-162.3,11.4,3.2,1),
  wall(-144,-153.7,11.4,3.2,1),wall(-144,-158,5.1,5.1),
  wall(-154,-153,2.94,.77,1.3),wall(-134,-153,2.94,.77,1.3)
]

// Sample each displayed segment at 10 cm intervals, independently of the path finder.
function journey(from,to,walls,maxLength) {
  const path=route(from,to,walls)
  assert.deepEqual(path.at(-1),to)
  let length=0
  for(const next of path) {
    const d=distance(from,next)
    assert.ok(d>.001,'repeated guidance point')
    length+=d
    for(let i=0;i<=Math.ceil(d*10);i++){
      const t=i/Math.ceil(d*10)
      const x=from.x+(next.x-from.x)*t,z=from.z+(next.z-from.z)*t
      assert.ok(x<=53 || Math.abs(z)<=9.5,'route leaves pier over water')
      for(const b of walls) {
        if(Math.abs(x-b.x)<b.w/2+1 && Math.abs(z-b.z)<b.d/2+1)
          assert.fail('blocked at '+x+', '+z)
      }
    }
    from=next
  }
  assert.ok(length<=maxLength,'unnecessary detour of '+length+' m')
  return path
}

test('no destination, a clear lane and the park crossing need no extra guidance points',()=>{
  assert.deepEqual(route(SPAWN,null,[]),[])
  for(const [from,to] of [[p(2,250),p(-3,221)],[p(-192,-144),p(-96,-144)],[p(-480,-240),p(-528,-248)]])
    assert.deepEqual(route(from,to,[...fountain,...cinema]),[to])
})

test('one intersection gives one turn, with stable directions across adjacent frames',()=>{
  const walls=[wall(-48,240,64,64)],goal=p(-96,192)
  for(const z of [249,248.5,247.4,246,245.3]){
    const path=journey(p(2.5,z),goal,walls,158)
    assert.equal(path.length,2)
    assert.ok(distance(path[0],p(0,192))<=5)
  }
})

test('the north approach to the fountain clears its low basin and benches',()=>{
  journey(p(-144,-192),p(-144,-144),fountain,78)
  journey(p(-168,-162),p(-122,-162),fountain,70)
})

test('the cinema screen can be passed without driving around the block',()=>{
  const goal=p(-528,-248)
  journey(p(-528,-288),goal,cinema,82)
  journey(p(-528,-276),goal,cinema,80)
  journey(goal,p(-528,-276),cinema,80)
})

test('the skate plaza avoids ramps, low walls and slender palms',()=>{
  const walls=[wall(-355.35,-64,3.5,10,3.4),wall(-343.85,-64,3.5,10,3.4),
    wall(-324,-66,6,1.6,.86),{...wall(-336,-59,.38,.38),thin:true}]
  for(const x of [-344,-336,-324])journey(p(x,-88),p(x,-48),walls,60)
})

test('the pier route goes through the beach entrance even without side rail geometry',()=>{
  const pier=p(96,1),beach=p(32,135)
  journey(beach,pier,[],210)
  journey(pier,beach,[],210)
  assert.deepEqual(route(p(0,0),pier,[]),[pier])
})

test('off-centre map pins have no tiny reversal at the start or end of a route',()=>{
  const walls=[...blocks,...cinema,...fountain,{...wall(12.25,366,.38,.38),thin:true}]
  const r=random(436)
  const lane=()=>p(XS[Math.floor(r()*XS.length)]+(r()-.5)*15,ZS[Math.floor(r()*ZS.length)]+(r()-.5)*15)
  for(let n=0;n<26;n++){
    const a=n?lane():p(-338,285.5),b=n?lane():p(32,365)
    const path=[a,...journey(a,b,walls,Math.abs(b.x-a.x)+Math.abs(b.z-a.z)+38)]
    for(let i=2;i<path.length;i++) {
      const [x,y,z]=path.slice(i-2,i+1)
      const dot=(y.x-x.x)*(z.x-y.x)+(y.z-x.z)*(z.z-y.z)
      assert.ok(dot>-.7*distance(x,y)*distance(y,z),'route doubles back')
    }
  }
})

test('an inaccessible target never produces a straight line through a wall',()=>{
  const closed=[wall(-48,48,64,64)]
  assert.deepEqual(route(p(0,0),p(-48,48),closed),[])
})
