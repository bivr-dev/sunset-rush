// Only the touch HUD is collapsible. Keep this preference outside game saves.
export function cornerControl(){
  const button=document.createElement('button')
  button.id='hudFold'
  button.type='button'
  button.hidden=true
  button.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 12 6-6 6 6m-12 6 6-6 6 6"/></svg>'
  const rack=document.getElementById('eraRack')
  document.getElementById('game').append(button)
  const key='rush-touch-hud-folded'
  let folded=false
  try{folded=localStorage.getItem(key)==='1'}catch{}
  function reflect(){
    button.setAttribute('aria-expanded',String(!folded))
    button.setAttribute('aria-label',folded?'우측 상단 정보 펼치기':'우측 상단 정보 접기')
  }
  reflect()
  button.onclick=()=>{
    folded=!folded
    reflect()
    button.blur()
    try{localStorage.setItem(key,folded?'1':'0')}catch{}
  }
  return (visible,scale,heat)=>{
    if(button.hidden!==!visible)button.hidden=!visible
    const hide=visible&&folded
    rack?.toggleAttribute('data-folded',hide)
    if(visible){
      button.style.setProperty('--status-width',Math.ceil(scale*211)+'px')
      button.toggleAttribute('data-wanted',hide&&heat>0)
    }
    return hide
  }
}
