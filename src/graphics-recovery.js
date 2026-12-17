// Three restores its GPU objects. Keep the same game in memory while it does so.
export function protectContext(canvas,{life,ending,inputs,film,audio,resize,restore}){
  let blocked=false
  const screen=document.createElement('section')
  screen.id='deviceRecovery'
  screen.hidden=true
  screen.setAttribute('role','alert')
  screen.innerHTML='<div><b>PORT AZURE &nbsp; 96.4 FM</b><h2>화면을 복구하고 있습니다</h2><p>그래픽 연결이 끊겨 게임을 멈췄습니다. 복구되면 같은 장면으로 돌아옵니다.</p><button type="button">자동 저장에서 다시 열기</button></div>'
  const button=screen.querySelector('button')
  document.querySelector('#game').append(screen)
  button.addEventListener('click',()=>location.reload())
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    if(blocked)return
    blocked=true
    inputs.clear()
    audio.pause(true)
    film.pause(true)
    button.hidden=!life.started||!life.save('auto')
    if(life.started&&!life.panel&&!life.transition&&!life.activity&&!life.capture&&!ending.active)life.panels.pause()
    screen.hidden=false
  })
  canvas.addEventListener('webglcontextrestored',()=>{
    if(!blocked)return
    inputs.clear()
    resize()
    restore?.()
    blocked=false
    screen.hidden=true
    if(!document.hidden){
      audio.pause(false)
      film.pause(false)
    }
  })
  return ()=>blocked
}

// Dispose attachment handles in the lost context, before Three rebuilds its
// renderer. A later resize must not ask the new context to delete old handles.
// Callers provide getters for ping-pong pairs and lazily allocated targets.
export function releaseOnLoss(renderer,release){
  const canvas=renderer.domElement
  canvas.addEventListener('webglcontextlost',release)
  return ()=>canvas.removeEventListener('webglcontextlost',release)
}

