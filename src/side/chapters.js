const point=(x,z,name)=>({x,z,name})
const guard=(x,z,yaw,weapon='fists',hp=44)=>({x,z,yaw,weapon,hp})
export const marks=[
  {name:'레몬색',token:'별',color:0xffd543,x:-157,z:-144},
  {name:'분홍색',token:'하트',color:0xff5180,x:-144,z:-148.4},
  {name:'민트색',token:'달',color:0x40ebc9,x:-131,z:-144}
]

export const chapters=[
  {
    name:'야간 하역',region:'인디고 화물항',clock:1347,rain:false,reward:390,bonus:140,
    briefing:'리오, 난 항만신문의 소라야. 베넷이 안전 검사관에게 돈을 건네는 장면을 찍었어. 필름은 기중기 아래 있어. 차단기를 내리면 탐조등이 꺼져.',
    entry:'야간 화물항으로 이동',quiet:'C로 몸을 낮추고 왼쪽 차단기를 끄세요.',
    loud:'경비를 돌파해 북쪽 기중기 밑의 필름을 바로 꺼낼 수도 있습니다.',
    result:'봉투에 시청 도장이 찍혔어. 검사를 통과한 배들이 왜 자꾸 가라앉나 했더니. 분수대에서 목격자를 만나 줘.',
    spawn:point(-432,367,'남문'),center:point(-432,338,'화물항'),
    switch:point(-436.4,356.5,'차단기'),case:point(-429.5,320,'기중기 아래 필름'),
    finish:point(-448,334,'신문사 공중전화'),
    guards:[guard(-440,343,Math.PI*.5),guard(-424,340,-Math.PI*.5,'pistol',49),guard(-423,321,-Math.PI*.5)],
    scanner:{x:-428.7,z:342,y:3.87,yaw:Math.PI,span:16.8}
  },{
    name:'비가 오면',region:'분수 공원',clock:1193,rain:true,reward:610,bonus:180,
    briefing:'당시 화물 무게를 기록한 검수원 에디가 증언하겠대. 그런데 베넷이 미끼를 보냈어. 남쪽 계단의 빨간 수첩에 약속한 우산 색을 적어 뒀어.',
    entry:'비 내리는 분수 공원으로 이동',quiet:'수첩을 읽고 우산을 확인하세요. 에디와 서쪽 길로 빠져나가세요.',
    loud:'엉뚱한 사람에게 말을 걸면 추적자가 알아챕니다. 에디 곁을 지키세요.',
    result:'에디의 장부랑 사진 날짜가 딱 맞아. 내 기사만 막으면 묻힐 줄 알았겠지? 자동차 극장에 오늘 밤 빈 상영 시간이 하나 있어.',
    spawn:point(-144,-110,'남쪽 계단'),center:point(-144,-144,'세 개의 우산'),
    note:point(-144,-121,'빨간 수첩'),finish:point(-175,-144,'서쪽 공중전화'),
    guards:[guard(-154,-131,Math.PI*.5),guard(-136,-132,-Math.PI*.5),guard(-166,-154,0,'pistol',50)]
  },{
    name:'심야 상영',region:'코럴 자동차 극장',clock:1375,rain:false,reward:900,bonus:250,
    briefing:'베넷이 영사기를 부수러 왔어. 서쪽 스피커에서 예고편을 틀어 시선을 끌어 줘. 그사이 필름을 걸고 초점만 맞추면 모두가 진실을 보게 돼.',
    entry:'심야 자동차 극장으로 이동',quiet:'스피커로 경비를 유인한 뒤 영사기에 필름을 거세요.',
    loud:'경비와 직접 싸워도 됩니다. 영사기 근처에 적이 없을 때만 필름이 돌아갑니다.',
    result:'오늘 여기 있던 사람들 모두가 증인이야. 에디도 무사히 집에 갔대. 내일 신문 1면엔 네가 되살린 그 장면을 실을 거야.',
    spawn:point(-529,-211,'극장 입구'),center:point(-528,-240,'자동차 극장'),
    switch:point(-539,-227,'예고편 스피커'),case:point(-524,-224,'영사기'),
    finish:point(-538,-247,'소라와 합류'),screen:point(-528,-263,'극장 스크린'),
    guards:[guard(-537,-241,Math.PI),guard(-520,-242,Math.PI,'pistol',45),guard(-545,-252,Math.PI,'fists',48)],
    scanner:{x:-527,z:-242,y:3.87,yaw:Math.PI,span:18}
  }
]
