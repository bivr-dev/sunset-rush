import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {collisionField} from '../src/collision.js'
import {createPeople,createFigure} from '../src/people.js'
import {createSociety} from '../src/people/society.js'
import {outfits} from '../src/people/wardrobe.js'

function city({x=0,z=0,clock=1055,heat=0,solids=[],crowd=false,cars=[]}={}){
  const warnings=[],emergencies=[],attacks=[],crimes=[]
  const save={clock,rain:false,stage:0}
  const p={id:'rio',x,z,yaw:0,speed:0,onFoot:true}
  const game={p,career:{save},traffic:{heat},cars,solids,field:collisionField(solids)}
  const life=game.life={
    combat:{enemyAttack:(n,w)=>attacks.push({n,w})},
    crime:(level,at)=>{crimes.push({level,at});game.traffic.heat=level},
    emergency:(type,n)=>emergencies.push({type,n})
  }
  const society=life.society=createSociety(game,e=>warnings.push(e))
  life.people=society.people
  if(!crowd)society.people.length=0
  const run=seconds=>{for(let i=0;i<Math.round(seconds*60);i++)society.tick(1/60)}
  return {game,p,life,save,society,run,attacks,warnings,crimes,emergencies}
}

test('Opening route has a greeting and story-aware introductions, then resumes ordinary life',()=>{
  const {society,save,run}=city({x:-13.85,z:266.6,crowd:true})
  assert.ok(society.people.length>=250)
  assert.equal(new Set(society.people.map(n=>n.name)).size,society.people.length)
  assert.ok(new Set(society.people.map(n=>n.job)).size>=18)
  const friend=society.nearest()
  assert.equal(friend.name,'수리 고메즈')
  assert.ok(friend.wave)
  assert.match(society.talk(friend),/웨이브 편의점/)
  assert.equal(friend.state,'chat')
  assert.match(society.talk(friend),/계산대/)
  save.stage=1
  assert.match(society.talk(friend),/일거리가/)
  run(5)
  assert.ok(!friend.talk&&!friend.wave)
  assert.ok(friend.speed>0)
})

test('Day and night shifts vary by district, rain changes street behavior',()=>{
  const {society,save,run}=city({clock:660,crowd:true})
  const day=society.people.filter(n=>n.active)
  assert.ok(day.some(n=>n.profession==='runner'))
  save.clock=125
  save.rain=true
  run(5)
  const night=society.people.filter(n=>n.active)
  assert.ok(night.some(n=>n.profession==='bartender'))
  assert.ok(night.length<day.length)
  assert.ok(night.some(n=>n.umbrella))
  assert.ok(night.every(n=>Number.isFinite(n.x+n.z+n.yaw+n.speed)))
})

test('Civilian police reports take time and panicked bystanders flee instead of stacking calls',()=>{
  const {p,society,crimes,warnings,run}=city()
  const n=society.spawn('civilian',0,-1.7,{brave:false})
  const bystander=society.spawn('civilian',5,-3)
  society.hurtNPC(n,10,p)
  assert.equal(n.state,'call')
  assert.equal(bystander.state,'flee')
  assert.match(society.talk(n),/경찰/)
  run(1)
  assert.equal(crimes.length,0)
  assert.equal(warnings.length,1)
  run(1.5)
  assert.equal(crimes.length,1)
  assert.equal(crimes[0].level,1)
  assert.equal(society.caller,null)
  assert.ok(bystander.x>5)
})

test('A disabled witness cannot complete their call and an accident can receive medical aid',()=>{
  const {p,society,crimes,emergencies,run}=city()
  const n=society.spawn('civilian',0,-1.4,{brave:false})
  society.hurtNPC(n,5,p)
  society.hurtNPC(n,99,{x:1,z:-2})
  run(3)
  assert.equal(crimes.length,0)
  assert.equal(n.state,'down')
  assert.equal(n.down,1)
  assert.equal(society.nearest(),null)
  assert.deepEqual(emergencies,[{type:'medic',n}])
  assert.ok(society.rescue(n))
  run(2.5)
  assert.equal(n.hp,n.maxHp)
  assert.equal(n.down,0)
  assert.equal(society.rescue(n),false)
})

test('A brave local fights in reach and breaks off when the player flees',()=>{
  const {p,society,attacks,run}=city()
  const n=society.spawn('civilian',0,-1.5,{brave:true})
  society.hurtNPC(n,10,p)
  run(2)
  assert.equal(n.state,'defend')
  assert.equal(attacks[0].w,'fists')
  p.z=15
  run(.3)
  assert.equal(n.alerted,false)
  assert.equal(n.state,'call')
})

test('Car impact depends on the vehicle footprint, direction and speed, and notifies responders',()=>{
  const car={x:0,z:0,yaw:Math.PI*.5,kind:'classic',speed:28,active:true}
  const {society,emergencies,run,crimes}=city({x:0,z:12,cars:[car]})
  const lane=society.spawn('civilian',2,0)
  const pavement=society.spawn('civilian',0,3)
  run(.12)
  assert.ok(lane.dead)
  assert.equal(pavement.hp,pavement.maxHp)
  assert.equal(emergencies[0].n,lane)
  assert.equal(crimes.length,0)
})

test('Shooting and stealth respect solid cover, viewing angle, close range and loss of sight',()=>{
  const wall={x:0,z:-2,w:12,d:1,h:4}
  const {society,life,run,p,attacks}=city({solids:[wall],z:-4})
  const n=society.spawn('gang',0,0,{watch:true,yaw:0,weapon:'smg',tag:'story'})
  run(2)
  assert.equal(n.suspicion,0)
  assert.equal(society.nearest(5),null)
  p.z=4
  p.crouch=true
  run(2)
  assert.equal(n.alerted,false)
  p.z=.95
  run(.55)
  assert.ok(n.suspicion>0&&n.suspicion<1)
  run(2.5)
  assert.ok(n.alerted)
  assert.ok(attacks.some(a=>a.w==='smg'))
  life.hidden=true
  const count=attacks.length
  run(.5)
  assert.equal(n.state,'search')
  run(7)
  assert.equal(n.state,'watch')
  assert.equal(attacks.length,count)
  const event=society.spawn('gang',3,2,{tag:'event'})
  society.clearEnemies('story')
  assert.deepEqual(society.people,[event])
})

test('Police arrive from active patrols, escalate to tactical units, and stand down after evasion',()=>{
  const car={x:0,z:-11,kind:'patrol',yaw:0,active:true,speed:0,lights:true}
  for(const heat of [1,4]){
    const {game,society,run}=city({heat,cars:[car]})
    run(1.3)
    assert.equal(society.people.length,1)
    const officer=society.people[0]
    assert.equal(officer.role,heat===4?'swat':'cop')
    assert.ok(officer.alerted)
    game.traffic.heat=0
    run(.5)
    assert.equal(society.people.length,0)
  }
})

test('All uniforms render with finite joint transforms, reusable props and distinct firing poses',()=>{
  const scene=new Scene()
  const figure=createFigure(scene)
  const geometry=new Set()
  for(let skin=0;skin<outfits.length;skin++){
    figure.update({skin},0)
    geometry.add(figure.mesh.geometry)
  }
  assert.equal(geometry.size,outfits.length)
  const ready=[]
  for(const weapon of ['pistol','smg','shotgun']){
    figure.update({weapon,aim:true},0)
    scene.updateMatrixWorld()
    const muzzle=figure.body.prop.localToWorld(new Vector3(0,8,weapon==='pistol'?-25:weapon==='smg'?-40:-60))
    assert.ok(Math.abs(muzzle.x-.27)<.06)
    assert.ok(Math.abs(muzzle.y-1.37)<.045)
    ready.push(muzzle.z)
  }
  assert.ok(ready[2]<ready[1]&&ready[1]<ready[0])
  const poses=[{swim:true,speed:4},{ride:'bike'},{ride:'boat'},{down:1},{wave:true},{talk:true},{swing:.36},{weapon:'shotgun',reload:.5},{crouch:true},{state:'call'},{umbrella:true}]
  for(const pose of poses){
    figure.update(pose,.2)
    scene.updateMatrixWorld()
    assert.ok(figure.body.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))
  }
  figure.update({},.2)
  assert.ok(!figure.body.prop.visible)
  assert.equal(figure.body.hips.rotation.x,0)
  figure.dispose()
  assert.equal(scene.children.length,0)
})

test('The street renderer uses the simulation actors and removes stale riders and markers',()=>{
  const {game,p,society,run}=city()
  const n=society.spawn('gang',0,-8)
  run(1)
  const scene=new Scene()
  const render=createPeople(scene,game.field,game)
  const visible=kind=>scene.children.filter(o=>o[kind]&&o.visible).length
  render(p,1)
  assert.equal(visible('isSkinnedMesh'),2)
  assert.equal(visible('isSprite'),1)
  p.onFoot=false;p.kind='bike'
  society.hurtNPC(n,n.maxHp,p)
  render(p,2)
  assert.equal(visible('isSkinnedMesh'),1)
  assert.equal(visible('isSprite'),0)
  society.clearEnemies()
  render(p,3)
  assert.equal(visible('isSkinnedMesh'),0)
})

test('Silent takedowns avoid automatically alerting guards across a warehouse',()=>{
  const {p,society,run}=city()
  const near=society.spawn('gang',0,-1.4,{watch:true,yaw:0,tag:'pier'})
  const distant=society.spawn('gang',12,-1.4,{watch:true,yaw:1.57,tag:'pier'})
  p.crouch=true
  society.hurtNPC(near,90,p)
  run(.75)
  assert.equal(near.dead,true)
  assert.equal(distant.alerted,false)
  society.noise(p,32,true)
  assert.equal(distant.alerted,true)
})

test('Armed enemies cycle magazines while taking time off firing to reload',()=>{
  const {society,run,attacks}=city()
  const n=society.spawn('gang',0,-10,{weapon:'pistol'})
  n.clip=1
  for(let i=0;i<160&&!attacks.length;i++)run(1/60)
  run(.25)
  assert.equal(attacks.length,1)
  assert.ok(n.reload>0&&n.reload<1)
  run(.95)
  assert.equal(n.clip,12)
  assert.equal(n.reload,0)
})

test('Off-duty gestures and weather props are cleared when the same rig is reused',()=>{
  const scene=new Scene()
  const figure=createFigure(scene)
  for(const gesture of ['angler','photographer','runner','dancer','radio','driver']){
    figure.update({gesture,x:51,skin:5},.8)
    scene.updateMatrixWorld()
    assert.ok(figure.body.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))
    assert.equal(figure.body.prop.visible,['angler','photographer'].includes(gesture))
  }
  figure.dispose()
})

test('The store contact also takes cover in chapter three, thanks Rio and leaves the beach',()=>{
  const {society,save,life,run,p}=city({crowd:true,x:30,z:309})
  const n=society.people.find(n=>n.friend)
  const route=n.route
  save.stage=2
  life.story={group:[{hp:20}]}
  run(.1)
  assert.equal(n.state,'distress')
  assert.equal(n.crouch,true)
  assert.equal(n.skin,25)
  assert.equal(n.protected,true)
  assert.ok(Math.hypot(n.x-36,n.z-309)<.2)
  assert.ok(!society.hurtNPC(n,100,p))
  society.noise(p,31,true)
  assert.equal(n.state,'distress')
  assert.match(society.talk(n),/블랙핀/)
  life.story.group=[]
  save.stage=3
  run(.1)
  assert.equal(n.state,'thanks')
  assert.equal(n.crouch,false)
  assert.equal(n.wave,true)
  assert.match(life.line.text,/미라지/)
  run(5.5)
  assert.equal(n.state,'retreat')
  assert.ok(n.x<34)
  run(6)
  assert.equal(n.protected,false)
  assert.equal(n.route,route)
  assert.equal(society.people.filter(c=>c.friend).length,1)
})

test('Cancelling a rescue or dismissing an event NPC releases the correct state exactly once',()=>{
  const {society,save,life,run,p}=city({crowd:true,x:30,z:309})
  const n=society.people.find(n=>n.friend)
  save.stage=2;life.story={group:[{hp:10}]}
  run(.15)
  life.story.group=[]
  run(.15)
  assert.equal(n.protected,false)
  assert.notEqual(n.state,'thanks')
  const event=society.spawn('civilian',30,308,{name:'임시 행인',profession:'driver',brave:false})
  society.hurtNPC(event,5,p)
  assert.equal(society.caller,event)
  assert.equal(society.dismiss(event),true)
  assert.equal(society.dismiss(event),false)
  assert.equal(event.active,false)
  assert.equal(society.caller,null)
  assert.ok(!society.people.includes(event))
})

test('Five types of food and medical supplies have unique props that detach after use',()=>{
  const scene=new Scene(),figure=createFigure(scene)
  const props=new Set()
  for(const foodItem of ['soda','burger','meal','taco','kit']){
    figure.update({eating:.6,foodItem,parcel:true},.5)
    scene.updateMatrixWorld()
    props.add(figure.body.prop.geometry)
    assert.ok(figure.body.prop.visible&&figure.body.bag.visible)
    assert.ok(figure.body.prop.position.y>20)
  }
  assert.equal(props.size,5)
  figure.update({speed:2},1.2)
  assert.equal(figure.body.bag.visible,false)
  assert.equal(figure.body.prop.visible,false)
  figure.dispose()
})

test('Rescue animation grips meet the taxi bumper and fire extinguisher handles',()=>{
  const scene=new Scene(),figure=createFigure(scene)
  for(const o of [{pushing:true},{extinguisher:true}]){
    const body=figure.update(o,1)
    scene.updateMatrixWorld()
    for(const side of [-1,1]){
      const grip=body.bones[side===1?6:4].localToWorld(new Vector3(0,-32,0))
      const target=o.pushing?[.22*side,.95,-.58]:side===1?[.48,1.41,-.28]:[.1,1.26,-.53]
      assert.ok(grip.distanceTo(new Vector3(...target))<.045)
    }
  }
  figure.dispose()
})

test('Supporting portraits fit 80 pixels and have unique idle, speaking, blink and alert plates',async()=>{
  const {portrait}=await import('../src/people/portraits.js')
  const saved=globalThis.document
  globalThis.document={createElement(){
    const canvas={}
    canvas.getContext=()=>({
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      putImageData:image=>{canvas.rgba=image.data}
    })
    return canvas
  }}
  try{
    const plates=new Set()
    for(const id of ['suri','mara','ines','boss']){
      for(const frame of ['idle','talk','blink','focus']){
        const image=portrait(id,frame)
        assert.equal(image.width,80)
        assert.equal(image.height,80)
        assert.equal(portrait(id,frame),image)
        const pixels=new Uint32Array(image.rgba.buffer)
        assert.ok(pixels.filter(v=>v).length>2500)
        assert.ok(new Set(pixels).size>=21)
        plates.add(Buffer.from(image.rgba).toString('base64'))
      }
    }
    assert.equal(plates.size,16)
  }finally{
    if(saved===undefined)delete globalThis.document
    else globalThis.document=saved
  }
})

test('a fighter keeps closing the gap until inside striking range',()=>{
  for(const gap of [1.91,1.92,1.95,1.97,3.9,12,20]){
    const {society,attacks,run,p}=city()
    const n=society.spawn('gang',gap*.8,gap*.6,{weapon:'fists'})
    run(6)
    assert.ok(attacks.length>=1,'attacked after closing '+gap+'m')
    assert.ok(Math.hypot(n.x-p.x,n.z-p.z)<=1.9)
  }
})
