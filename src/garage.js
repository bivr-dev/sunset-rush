import * as T from 'three'
import {makeCar} from './cars.js'
import {fleet} from './driving.js'
import {catalog,paints,tapes} from './career.js'

export function createGarage() {
  const showroom=new T.Scene()
  const camera=new T.PerspectiveCamera(32,1.86,.1,42)
  camera.position.set(-4.8,2.59,4.17)
  camera.lookAt(0,.72,0)
  const renderer=new T.WebGLRenderer({alpha:true,antialias:false})
  renderer.setSize(536,288,false)
  let rig,selection,paint,phase=.04,drag,key=()=>false
  const holder=renderer.domElement
  holder.setAttribute('aria-label','선택한 차량의 3D 미리보기')
  holder.onpointerdown=e=>{
    holder.setPointerCapture(e.pointerId)
    drag=e.clientX
  }
  holder.onpointermove=e=>{
    if(drag==null)return
    phase+=(e.clientX-drag)*.018
    drag=e.clientX
    draw(performance.now())
  }
  holder.onlostpointercapture=()=>{drag=null}
  function model(){
    if(rig)showroom.remove(rig.root)
    rig=makeCar(selection.kind,paint)
    showroom.add(rig.root)
  }
  function draw(t){
    if(!rig)return
    rig.root.rotation.y=phase+Math.sin(t*.00059)*.31
    rig.pose(0,.12,false,t*.001,selection.kind==='patrol')
    renderer.render(showroom,camera)
  }
  function display(container,game,close) {
    const {save}=game.career
    selection=catalog.find(c=>c.kind===save.kind)
    paint=save.paint
    const locked=game.traffic.heat>0||!!game.career.active||!!game.taxi.current
    function choose(i){
      selection=catalog[(i+catalog.length)%catalog.length]
      const color=({comet:0,sedan:5,classic:1,van:4,taxi:2,patrol:6})[selection.kind]
      paint=selection.kind===save.kind?save.paint:paints[color]
      render()
    }
    key=k=>{
      if(k==='ArrowUp'||k==='ArrowDown')choose(catalog.indexOf(selection)+(k==='ArrowUp'?-1:1))
      else if(k==='ArrowLeft'||k==='ArrowRight'){
        const i=(paints.indexOf(paint)+paints.length+(k==='ArrowLeft'?-1:1))%paints.length
        paint=paints[i]
        render()
      }else if(k==='Enter')container.querySelector('[data-equip]').click()
      else return false
      return true
    }
    function render(){
      const has=save.owned.includes(selection.kind)
      const cost=selection.price
      const reason=locked?'추격이나 임무, 택시 영업이 끝나면 출고할 수 있어요':!has&&selection.kind==='patrol'?'카세트 '+tapes.length+'개를 모으면 열립니다':!has&&cost>save.balance?'보유 금액이 부족합니다':''
      const note=selection.kind==='taxi'?'출고 후 노란 택시 영업 버튼이나 J 키로 승객을 태우세요.':'차를 드래그해 돌려 보세요. 도색은 무료입니다.'
      const stats=fleet[selection.kind]
      const options=catalog.map(({kind,price},i)=>{
        const value=save.owned.includes(kind)?'보유':kind==='patrol'?save.tapes.length+' / '+tapes.length:'$'+price
        return '<button class="choice" aria-pressed="'+(kind===selection.kind)+'" data-car="'+i+'"><em>0'+(i+1)+'</em><strong>'+fleet[kind].name+'</strong><b>'+value+'</b></button>'
      })
      const swatches=paints.map((code,i)=>'<button class="swatch" style="background:#'+code.toString(16).padStart(6,'0')+'" data-paint="'+i+'" aria-label="도색 '+(i+1)+'" aria-pressed="'+(paint===code)+'"></button>')
      container.innerHTML='<section class="showroom"><div class="strap">PORT AZURE &nbsp; / &nbsp; CUSTOMS</div><div class="vehicle"></div><h2>'+stats.name+'</h2><p>최고 속도 '+Math.round(stats.vmax*3.6)+' km/h &nbsp; · &nbsp; 니트로 '+Math.round((stats.vmax+12)*3.6)+' km/h</p><div class="swatches">'+swatches.join('')+'</div></section>'+
        '<section><div class="strap">GARAGE <span>$'+save.balance.toLocaleString('en-US')+'</span></div><div class="choices">'+options.join('')+'</div>'+
        '<div class="menu-note">'+(reason||note)+'</div><button class="go" data-equip '+(reason?'disabled':'')+'>'+(has?'이 차로 출발':'구매 후 출발  ·  $'+cost)+'</button></section>'
      container.querySelector('.vehicle').appendChild(holder)
      model()
      draw(performance.now())
      for(const button of container.querySelectorAll('[data-car]'))button.onclick=()=>choose(Number(button.dataset.car))
      for(const button of container.querySelectorAll('[data-paint]'))button.onclick=()=>{
        paint=paints[Number(button.dataset.paint)]
        render()
      }
      container.querySelector('[data-equip]').onclick=()=>{
        if(game.equip(selection.kind,paint))close()
      }
    }
    render()
  }
  function detach(){
    holder.remove()
    key=()=>false
    drag=null
  }
  return {draw,display,detach,key:k=>key(k)}
}
