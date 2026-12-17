export const manual = new URLSearchParams(location.search).has('test')
export const touchDevice = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('touch')
export function controls(tap,unlocked) {
  const held=new Set()
  let axis=null
  const clear=()=>{held.clear();axis=null}
  const down=k=>held.has(k)
  const key = (k,active) => {
    if(!active){held.delete(k);return}
    if(held.has(k))return
    held.add(k)
    unlocked()
    tap(k)
  }
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
    if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
    key(e.code,true)
  })
  window.addEventListener('keyup',e=>key(e.code,false))
  window.addEventListener('blur',clear)
  return {
    key,down,clear,move:v=>{axis=v},
    read(){
      return {
        gas:axis?.gas??Number(down('KeyW')||down('ArrowUp'))-Number(down('KeyS')||down('ArrowDown')),
        turn:axis?.turn??Number(down('KeyD')||down('ArrowRight'))-Number(down('KeyA')||down('ArrowLeft')),
        hand:down('Space'),boost:down('ShiftLeft')||down('ShiftRight'),rear:down('KeyC'),look:Number(down('KeyX'))-Number(down('KeyZ'))
      }
    }
  }
}
export function runGame(tick,draw,describe) {
  let carry=0,last=0
  const step=1/60
  function advance(ms) {
    carry+=ms/1000
    while(carry>=step-1e-9){tick(step); carry-=step}
    draw()
  }
  function frame(now) {
    advance(last===0?0:Math.min(now-last,100))
    last=now
    requestAnimationFrame(frame)
  }
  window.render_game_to_text=()=>JSON.stringify(describe())
  window.advanceTime=ms=>{if(Number.isFinite(ms)&&ms>=0)advance(ms)}
  window.addEventListener('resize',draw)
  draw()
  document.getElementById('loading').remove()
  if(!manual) requestAnimationFrame(frame)
}
