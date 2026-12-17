// One package per vehicle. Previously purchased kits stay with its garage record.
const stock={id:'base',name:'순정 사양',price:0,turn:1,brake:1,slip:1,slide:1,hold:1,fuel:1,pull:1,vmax:1,damage:1,boost:1,
  hint:'출고 당시의 제동, 조향과 니트로 성능으로 복원합니다.',stats:[['조향',.5,'기본'],['제동',.5,'기본']]}
export const packages=[
  stock,
  {...stock,id:'coast',name:'코스트 랠리',price:220,turn:1.17,brake:1.32,slip:.7,vmax:.98,
    hint:'조향 +17% · 제동 +32% · 평상시 미끄러짐 −30% · 최고 속도 −2%',stats:[['조향',.78,'+17%'],['제동',.97,'+32%']]},
  {...stock,id:'rocket',name:'스타파이어',price:370,fuel:.65,boost:1.25,turn:.94,
    hint:'니트로 소모 −35% · 분사 가속 +25% · 평소 조향 −6%',stats:[['분사 가속',.88,'+25%'],['소모율',.65,'−35%']]},
  {...stock,id:'guard',name:'아이언 가드',price:460,damage:.62,pull:.87,vmax:.93,
    hint:'충격과 총격에 받는 차체 피해 −38% · 가속 −13% · 최고 속도 −7%',stats:[['차체 피해',.62,'−38%'],['가속력',.87,'−13%']]},
  {...stock,id:'slide',name:'사이드와인더',price:310,slide:1.22,hold:.72,brake:.91,
    hint:'드리프트 각도 +22% · 횡미끄럼 감속 −28% · 평소 제동 −9%',stats:[['회전각',.83,'+22%'],['횡감속',.72,'−28%']]}
]
const byId=new Map(packages.map(p=>[p.id,p]))
export const kitFor=car=>car?.kit?byId.get(car.kit)||stock:stock
export function unpackParts(record,kind){
  const kits=packages.filter(p=>p===stock||kind!=='boat'&&Array.isArray(record.kits)&&record.kits.includes(p.id)).map(p=>p.id)
  return {kits,kit:kits.includes(record.kit)?record.kit:stock.id}
}
