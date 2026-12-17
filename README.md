# Sunset Rush · 잃어버린 주파수

배달원 리오 베가의 이야기를 따라가며 도시를 탐험하세요. 일해서 번 돈으로 차를 튜닝하거나 집을 살 수 있습니다.

[브라우저에서 세 버전 플레이하기](https://bivr.dev/rush/)

## 내 컴퓨터에서 실행하기

Node.js 22 이상과 WebGL 2를 지원하는 브라우저를 권장합니다.

~~~sh
npm ci
npm start
~~~

터미널에 표시된 로컬 주소를 여세요. `npm run build`로 만든 `index.html`은 오프라인에서도 열 수 있습니다. 테스트는 `npm test`로 실행합니다.

게임은 [src/main.js](src/main.js)에서 시작합니다. [scripts/build.mjs](scripts/build.mjs)가 Three.js와 게임 리소스를 한 파일로 묶습니다.

비즈니스 및 이용 문의 · [hello@bivr.dev](mailto:hello@bivr.dev)
