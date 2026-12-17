# 포트 애저 외곽 재질

세 이미지 파일의 원본은 Poly Haven이 [CC0로 공개](https://polyhaven.com/license)했다. 상업적 이용과 재배포가 허용된다.

- [Rocky Terrain](https://polyhaven.com/a/rocky_terrain)에서 Amal Kumar가 만든 색상 및 OpenGL 노멀 맵을 내려받아 `shale.webp`와 `shale-normal.webp`로 변환했다. 외곽 산악 지형, 바위, 터널 옆 비탈과 제방에 사용한다.
- [Pine Tree 01](https://polyhaven.com/a/pine_tree_01)의 나뭇가지 텍스처에서 사진과 알파 마스크 일부를 잘라 `sprig.webp`로 합쳤다. Rico Cilliers가 모델을 제작했고 Rob Tuytel이 사진을 촬영했다. 게임은 가지 사진으로 잔가지를 조합하고 입체 가지와 줄기를 직접 생성한다.
- 잔디와 줄기, 콘크리트 재질은 [해안 재질 목록](../shore/CREDITS.md)에 수록된 Leafy Grass, Palm Tree Bark, Concrete Floor 02와 파일을 공유한다.

원본 URL, 변환 후 파일 크기와 SHA-256은 [재질 기록](../../../YouTube-03/workshop/boundary/materials.json)에 보존했다. 재생성 도구는 [materials.mjs](../../../scripts/v3/boundary/materials.mjs)다. 고가도로, 송전탑, 화물차, 입간판과 광고판 그래픽은 이 게임을 위해 직접 만들었다.

2096년판 금속 패널은 [생성 스크립트](../../../scripts/v3/facades/armor.mjs)가 만든 `../facades/plating.webp`를 쓴다. 자율 운송 화물차 세 종류의 그래픽, 열교환기와 회전 날개, 터널 지시등, 송전 설비, 세 종류 전광판의 도형과 문안은 이 게임용으로 제작했다. 노바 방송 광고는 해안 아케이드에 쓰인 독립 캐릭터 원화 일부를 공유한다. [제작 기록과 원화](../../../YouTube-03/workshop/2096/neon/README.md)에 출처를 정리했다.
