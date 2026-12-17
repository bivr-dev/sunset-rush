// Different coral reefs and their reflections keep subsequent runs navigable
// while changing the actual route through the three stars.
const reefs=[
  ['...2.','.#.#.','1..#.','.#..3','S..#M'],
  ['M.#.3','..#..','.#2#.','.#...','S1.#.'],
  ['S.1#.','.#...','...#2','##.#.','M..3.'],
  ['..3.M','.#.#.','2..#.','##...','S..1#']
]
const dirs={KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]}
const arrows={ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowUp:'KeyW',ArrowDown:'KeyS'}
export const limit=45
export const grade=t=>t<=12?1:t<=25?2:3
export const cost=a=>a.time+2*a.collisions

export function startMaze(turn){
  const map=reefs[turn%reefs.length],columns=turn>>2
  const grid=map.map((row,y)=>[...row].map((_,x)=>{
    const u=columns&1?4-x:x,v=columns&2?4-y:y
    return columns&4?map[u][v]:map[v][u]
  }).join(''))
  const start=grid.join('').indexOf('S'),x=start%5,y=Math.floor(start/5)
  return {type:'vault',grid,x,y,dx:x,dy:y,found:0,time:0,collisions:0,flash:0,good:0,
    step:0,heading:1,repeat:0,last:null,idle:0,path:[start],moves:0}
}

export function move(a,key){
  const k=arrows[key]||key,d=dirs[k]
  if(!d)return
  const x=a.x+d[0],y=a.y+d[1],tile=a.grid[y]?.[x]
  a.last=k
  a.idle=0
  if(d[0])a.heading=d[0]
  if(!tile)return 'edge'
  if(tile==='#'){
    a.flash=.47
    a.collisions++
    return 'hit'
  }
  a.step=.11
  a.dx=a.x;a.dy=a.y
  a.x=x;a.y=y
  a.moves++
  if(a.path.length>=2&&a.path.at(-2)===y*5+x)a.path.pop()
  else if(a.path.length<140)a.path.push(y*5+x)
  if(tile===String(a.found+1)){
    a.found++
    a.good=.38
    return 'star'
  }
  if(tile==='M'&&a.found===3)return 'win'
  if(tile==='M'||Number(tile)>a.found+1)return 'locked'
  return 'move'
}

export function updateMaze(a,dt,input={}){
  a.time+=dt
  a.idle+=dt
  for(const name of ['flash','good','repeat','step'])a[name]=Math.max(0,a[name]-dt)
  if(cost(a)>=limit)return 'timeout'
  const held=input.gas>0?'KeyW':input.gas<0?'KeyS':input.turn<0?'KeyA':input.turn>0?'KeyD':null
  if(!held||held!==a.last||a.repeat>0)return
  a.repeat=.16
  return move(a,held)
}
